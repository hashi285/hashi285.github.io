/* 어느 페이지에서나 여는 검색창. 여는 방법: 돋보기 버튼, / 키, Ctrl+K (맥은 Cmd+K) */
(function() {
  var opener = document.querySelector('.search-open');
  if (!opener) return;
  if (!window.HTMLDialogElement || !window.fetch) { opener.hidden = true; opener.style.display = 'none'; return; }

  var MAX = 20;
  var dialog, input, status, results;
  var posts = null;
  var state = 'none'; // none, loading, ready, failed
  var selected = -1;

  function clean(text) {
    return (text || '').normalize('NFC').replace(/\s+/g, ' ').trim();
  }

  function load() {
    if (state === 'loading' || state === 'ready') return;
    state = 'loading';
    fetch(opener.getAttribute('data-index')).then(function(response) {
      if (!response.ok) throw new Error(response.status);
      return response.json();
    }).then(function(list) {
      var decoder = document.createElement('textarea');
      function decode(html) {
        decoder.innerHTML = html || '';
        return clean(decoder.value);
      }
      posts = list.map(function(post) {
        var entry = { url: post.url, title: decode(post.title), tags: decode(post.tags), excerpt: decode(post.excerpt), text: decode(post.text) };
        entry.head = (entry.title + ' ' + entry.tags).toLowerCase();
        entry.all = (entry.head + ' ' + entry.excerpt + ' ' + entry.text).toLowerCase();
        return entry;
      });
      state = 'ready';
      search();
    }).catch(function() {
      state = 'failed';
      search();
    });
  }

  function highlight(element, text, words) {
    var pattern = words.slice().sort(function(a, b) { return b.length - a.length; }).map(function(word) {
      return word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }).join('|');
    text.split(new RegExp('(' + pattern + ')', 'i')).forEach(function(piece, i) {
      if (i % 2) {
        var mark = document.createElement('mark');
        mark.textContent = piece;
        element.appendChild(mark);
      } else if (piece) {
        element.appendChild(document.createTextNode(piece));
      }
    });
  }

  // 검색어 주변 문장. 본문에 없으면 요약을 보여 준다
  function snippet(post, words) {
    var lower = post.text.toLowerCase();
    var at = -1;
    words.some(function(word) { at = lower.indexOf(word); return at !== -1; });
    if (at === -1) return post.excerpt;
    var start = Math.max(0, at - 30);
    var end = Math.min(post.text.length, at + 90);
    return (start ? '…' : '') + post.text.slice(start, end) + (end < post.text.length ? '…' : '');
  }

  function select(index) {
    var links = results.children;
    if (links[selected]) links[selected].setAttribute('aria-selected', 'false');
    selected = links.length ? (index + links.length) % links.length : -1;
    if (selected === -1) { input.removeAttribute('aria-activedescendant'); return; }
    links[selected].setAttribute('aria-selected', 'true');
    links[selected].scrollIntoView({ block: 'nearest' });
    input.setAttribute('aria-activedescendant', links[selected].id);
  }

  function search() {
    var query = clean(input.value).toLowerCase();
    var words = query ? query.split(' ') : [];
    results.textContent = '';
    selected = -1;
    input.removeAttribute('aria-activedescendant');
    input.setAttribute('aria-expanded', 'false');
    if (!words.length) { status.textContent = ''; return; }
    if (state === 'failed') { status.textContent = '검색 자료를 불러오지 못했어요. 잠시 후 다시 해 주세요.'; return; }
    if (state !== 'ready') { status.textContent = '본문을 검색하고 있어요…'; return; }

    function has(text) {
      return words.every(function(word) { return text.indexOf(word) !== -1; });
    }
    var first = [], rest = [];
    posts.forEach(function(post) {
      if (has(post.head)) first.push(post); else if (has(post.all)) rest.push(post);
    });
    var found = first.concat(rest);
    status.textContent = found.length ? '검색 결과 ' + found.length + '개' : '검색 결과가 없어요.';
    found.slice(0, MAX).forEach(function(post, i) {
      var link = document.createElement('a');
      link.href = post.url;
      link.id = 'search-result-' + i;
      link.tabIndex = -1;
      link.setAttribute('role', 'option');
      link.setAttribute('aria-selected', 'false');
      var title = document.createElement('strong');
      highlight(title, post.title, words);
      var body = document.createElement('span');
      highlight(body, snippet(post, words), words);
      link.appendChild(title);
      link.appendChild(body);
      results.appendChild(link);
    });
    input.setAttribute('aria-expanded', String(found.length > 0));
    if (found.length) select(0);
  }

  function build() {
    dialog = document.createElement('dialog');
    dialog.className = 'search-dialog';
    dialog.setAttribute('aria-label', '글 검색');
    dialog.innerHTML = '<input type="search" class="post-search" placeholder="제목, 본문, 태그로 검색하세요" aria-label="글 검색" autocomplete="off" role="combobox" aria-controls="search-results" aria-expanded="false" aria-autocomplete="list">' +
      '<p class="search-dialog__status" role="status"></p><div class="search-dialog__results" id="search-results" role="listbox" aria-label="글 검색"></div>';
    document.body.appendChild(dialog);
    input = dialog.querySelector('input');
    status = dialog.querySelector('.search-dialog__status');
    results = dialog.querySelector('.search-dialog__results');
    input.addEventListener('input', search);
    input.addEventListener('keydown', function(event) {
      if (event.isComposing) return; // 한글을 조합하는 중에 누른 키는 넘어간다
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        select(selected + (event.key === 'ArrowDown' ? 1 : -1));
      } else if (event.key === 'Enter' && results.children[selected]) {
        event.preventDefault();
        results.children[selected].click();
      }
    });
    // 바깥의 어두운 곳을 누르거나 글을 고르면 닫는다
    dialog.addEventListener('click', function(event) {
      if (event.target === dialog || event.target.closest('a')) dialog.close();
    });
  }

  function open() {
    if (document.querySelector('dialog[open]')) return;
    if (!dialog) build();
    load();
    dialog.showModal();
    input.focus();
    input.select();
  }

  opener.addEventListener('click', open);
  document.addEventListener('keydown', function(event) {
    var combo = (event.ctrlKey || event.metaKey) && !event.altKey && !event.shiftKey && event.key.toLowerCase() === 'k';
    var slash = event.key === '/' && !event.ctrlKey && !event.metaKey && !event.altKey;
    if (!combo && !slash) return;
    if (slash && event.target.closest && event.target.closest('input, textarea, select, [contenteditable]')) return;
    event.preventDefault();
    open();
  });
})();
