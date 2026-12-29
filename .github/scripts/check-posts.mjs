// 글(_posts)에서 자주 나는 실수를 찾는다. 설치할 것 없이 실행: node .github/scripts/check-posts.mjs
// 오류가 하나라도 있으면 종료 코드 1, 경고만 있으면 0.
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(process.argv[2] ?? '.');
const inActions = process.env.GITHUB_ACTIONS === 'true';
const counts = { error: 0, warning: 0 };

const esc = (s) => s.replace(/%/g, '%25').replace(/\r/g, '%0D').replace(/\n/g, '%0A');
const escProp = (s) => esc(s).replace(/:/g, '%3A').replace(/,/g, '%2C');
function report(level, file, line, message) {
  counts[level]++;
  console.log(`${level === 'error' ? '오류' : '경고'}  ${file}:${line}  ${message}`);
  if (inActions) console.log(`::${level} file=${escProp(file)},line=${line}::${esc(message)}`);
}

function walk(dir) {
  const full = path.join(root, dir);
  if (!fs.existsSync(full)) return [];
  return fs.readdirSync(full, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(`${dir}/${e.name}`) : [`${dir}/${e.name}`]);
}

// 따옴표로 감싼 값은 안쪽만, 아니면 뒤에 붙은 # 설명을 떼고 쓴다.
const unquote = (s) => {
  const m = s.trim().match(/^(["'])(.*)\1\s*(?:#.*)?$/);
  return m ? m[2] : s.trim().replace(/(^|\s+)#.*$/, '');
};
function parse(file) {
  const lines = fs.readFileSync(path.join(root, file), 'utf8').replace(/^\uFEFF/, '').split(/\r?\n/);
  const end = lines[0].trim() === '---' ? lines.findIndex((l, i) => i > 0 && l.trim() === '---') : -1;
  const meta = {};
  let key;
  for (let i = 1; i < end; i++) {
    const m = lines[i].match(/^([\w-]+):\s*(.*)$/);
    if (m) {
      key = m[1];
      meta[key] = { value: unquote(m[2]), items: [], line: i + 1 };
    } else if (key && /^\s*-\s+\S/.test(lines[i])) {
      meta[key].items.push(unquote(lines[i].replace(/^\s*-\s+/, '')));
    }
  }
  return { file, lines, end, meta };
}

const normalize = (url) => {
  let u = url.split(/[?#]/)[0];
  try { u = decodeURIComponent(u); } catch { /* 잘못된 % 표기는 그대로 비교한다 */ }
  return u.normalize('NFC').replace(/\.html$/, '').replace(/\/$/, '') || '/';
};

const normalizeFile = (url) => {
  const file = url.split(/[?#]/)[0];
  try { return decodeURIComponent(file); } catch { return file; }
};

const posts = walk('_posts').filter((f) => /\.(md|markdown)$/.test(f)).map(parse);
const pages = walk('_pages').filter((f) => /\.(md|html)$/.test(f)).map(parse);
const categories = new Map(pages.filter((p) => p.meta.taxonomy).map((p) => [p.meta.taxonomy.value, p]));
const addresses = new Set(['/']);
for (const p of [...posts, ...pages]) if (p.meta.permalink) addresses.add(normalize(p.meta.permalink.value));

const seen = new Map();
const usedCategories = new Set();
const names = new Set();

function checkMeta({ file, meta }) {
  for (const k of ['title', 'keyword', 'excerpt', 'categories', 'tags', 'permalink', 'date']) {
    if (!meta[k] || (!meta[k].value && !meta[k].items.length)) report('error', file, meta[k]?.line ?? 1, `${k} 값이 없습니다.`);
  }
  names.add(meta.keyword?.value).add(meta.title?.value);
  const length = [...(meta.excerpt?.value ?? '')].length;
  if (length && (length < 30 || length > 100)) report('warning', file, meta.excerpt.line, `설명(excerpt)이 ${length}자입니다. 40~80자를 권합니다.`);
  for (const c of meta.categories?.items ?? []) {
    usedCategories.add(c);
    if (!categories.has(c)) report('error', file, meta.categories.line, `"${c}" 카테고리의 페이지가 _pages/categories 에 없습니다.`);
  }
  if (meta.permalink?.value) {
    const url = normalize(meta.permalink.value);
    if (!meta.permalink.value.startsWith('/')) report('error', file, meta.permalink.line, '글 주소(permalink)는 / 로 시작해야 합니다.');
    if (seen.has(url)) report('error', file, meta.permalink.line, `글 주소가 ${seen.get(url)} 와 같습니다.`);
    else seen.set(url, file);
  }
  const named = path.basename(file).match(/^(\d{4}-\d{2}-\d{2})-./);
  if (!named) report('error', file, 1, '파일 이름이 YYYY-MM-DD-이름.md 형식이 아니라서 글이 만들어지지 않습니다.');
  if (meta.date?.value && !/^\d{4}-\d{2}-\d{2}/.test(meta.date.value)) report('error', file, meta.date.line, '날짜(date)는 YYYY-MM-DD 로 적어야 합니다.');
}

function checkTarget(file, line, raw, isImage) {
  const url = raw.trim().replace(/^<|>$/g, '').replace(/^https?:\/\/hashi285\.github\.io(?=\/|$)/, '') || '/';
  if (!url.startsWith('/') || url.startsWith('//') || url.includes('{{')) return;
  const target = normalize(url);
  let local = url.split(/[?#]/)[0];
  try { local = decodeURIComponent(local); } catch { /* 위와 같다 */ }
  const onDisk = !/^\/[_.]/.test(local) && fs.existsSync(path.join(root, local));
  if (!onDisk && (isImage || !addresses.has(target))) {
    report('error', file, line, `${isImage ? '그림 파일이' : '연결된 주소가'} 없습니다: ${raw}`);
  }
}

function checkBody({ file, lines, end }) {
  let fence = null;
  let level = 0;
  for (let i = end + 1; i < lines.length; i++) {
    const text = lines[i];
    const line = i + 1;
    if (/^\s*(코드 복사|복사|Copy code)\s*$/i.test(text)) report('error', file, line, `붙여 넣을 때 딸려 온 "${text.trim()}" 글자가 있습니다.`);
    const mark = text.match(/^\s*(?:>\s*)*(`{3,}|~{3,})(.*)$/);
    if (fence) {
      if (mark && mark[1][0] === fence.mark[0] && mark[1].length >= fence.mark.length && !mark[2].trim()) fence = null;
      else if (line === fence.line + 1 && fence.lang && text.trim().toLowerCase() === fence.lang) report('error', file, line, `코드 첫 줄에 언어 이름 "${text.trim()}" 이 남아 있습니다.`);
      continue;
    }
    if (mark && !(mark[1][0] === '`' && mark[2].includes('`'))) {
      fence = { mark: mark[1], lang: mark[2].trim().toLowerCase(), line };
      continue;
    }
    // 이 블로그는 제목을 ">## 제목" 처럼 인용 안에도 쓴다.
    const heading = text.match(/^ {0,3}(?:>\s*)*(#{1,6})\s+\S/);
    if (heading) {
      const n = heading[1].length;
      if (n === 1) report('error', file, line, '본문 제목은 ## 부터 써야 합니다. # 하나는 글 제목에만 씁니다.');
      else if (!level && n > 2) report('warning', file, line, '첫 제목은 ## 로 시작하는 것을 권합니다.');
      else if (level && n > level + 1) report('error', file, line, `제목 단계가 건너뛰었습니다. ${'#'.repeat(level + 1)} 를 쓰세요.`);
      level = n;
    }
    const plain = text.replace(/`[^`]*`/g, '');
    // 주소 안의 괄호 한 겹까지 허용한다. 예) /cs/VM(Virtual Machine)
    for (const m of plain.matchAll(/(!?)\[([^\]]*)\]\(((?:[^()]|\([^()]*\))+)\)/g)) {
      const url = m[3].replace(/\s+["'][^"']*["']\s*$/, '');
      if (m[1] && !m[2].trim()) report('error', file, line, '그림 설명이 비어 있습니다. ![설명](주소) 로 적으세요.');
      checkTarget(file, line, url, Boolean(m[1]));
    }
    for (const m of plain.matchAll(/\{%-?\s*include\s+audio\.html\b[^%]*%\}|<(?:audio|source)\b[^>]*>/gi)) {
      const src = m[0].match(/\ssrc=["']([^"']+)/i);
      if (src && src[1].startsWith('/') && !fs.existsSync(path.join(root, normalizeFile(src[1])))) report('error', file, line, `음성 파일이 없습니다: ${src[1]}`);
    }
    for (const m of plain.matchAll(/<(img|a)\b[^>]*>/gi)) {
      const isImage = m[1].toLowerCase() === 'img';
      const url = m[0].match(isImage ? /\ssrc=["']([^"']+)/i : /\shref=["']([^"']+)/i);
      if (isImage && !/\salt=["'][^"']*\S/i.test(m[0])) report('error', file, line, '그림 설명(alt)이 없습니다.');
      if (url) checkTarget(file, line, url[1], isImage);
    }
  }
  if (fence) report('error', file, fence.line, '코드 블록이 닫히지 않았습니다.');
}

for (const post of posts) {
  if (post.end < 0) {
    report('error', post.file, 1, '맨 위 --- 설정 부분이 없거나 닫히지 않았습니다.');
    continue;
  }
  post.lines.forEach((text, i) => {
    if (/\[\[[가-힣Y][^\]]*\]\]/.test(text)) report('error', post.file, i + 1, '새 글 양식의 [[ ]] 부분이 그대로 남아 있습니다.');
  });
  checkMeta(post);
  checkBody(post);
}

for (const [name, page] of categories) {
  if (usedCategories.has(name) && page.meta.sitemap?.value === 'false') report('error', page.file, page.meta.sitemap.line, `"${name}" 카테고리에 글이 생겼으니 sitemap: false 줄을 지우세요.`);
}

const series = '_data/series.yml';
if (fs.existsSync(path.join(root, series))) {
  fs.readFileSync(path.join(root, series), 'utf8').split(/\r?\n/).forEach((text, i) => {
    const m = text.match(/^\s{4,}-\s+(.+)$/);
    if (m && !names.has(unquote(m[1]))) report('warning', series, i + 1, `시리즈에 적힌 글이 없습니다: ${unquote(m[1])}`);
  });
}

if (!posts.length) report('error', '_posts', 1, '검사할 글을 찾지 못했습니다.');
console.log(`글 ${posts.length}개 검사: 오류 ${counts.error}개, 경고 ${counts.warning}개`);
process.exitCode = counts.error ? 1 : 0;
