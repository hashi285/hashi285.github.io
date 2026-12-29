/* 화면 문구를 영어/일본어로 바꾼다. 글 제목, 본문, 태그는 원문 그대로 둔다.
   원문은 한국어이고, 새 문구를 추가하면 아래 표에 "한국어": ["영어", "일본어"]로 적는다. 표에 없으면 한국어로 나온다. */
(function() {
  var words = {
    // 상단 메뉴, 사이드바
    '홈': ['Home', 'ホーム'],
    '태그': ['Tags', 'タグ'],
    '글 모음': ['Archive', '記事一覧'],
    '시리즈': ['Series', 'シリーズ'],
    '방문 통계': ['Stats', '訪問統計'],
    '메뉴 열기': ['Toggle menu', 'メニューを開く'],
    '다크 모드': ['Dark mode', 'ダークモード'],
    '다크/라이트 모드 전환': ['Switch dark/light mode', 'ダーク/ライトモード切り替え'],
    '언어 선택': ['Choose language', '言語を選択'],
    '이메일': ['Email', 'メール'],
    '방문자': ['Visitors', '訪問者'],
    '국가별 보기': ['By country', '国別に見る'],
    '오늘': ['Today', '今日'],
    '전체': ['All', '全体'],
    '건너뛰기 링크': ['Skip links', 'スキップリンク'],
    '메뉴로 건너뛰기': ['Skip to navigation', 'メニューへ移動'],
    '본문으로 건너뛰기': ['Skip to content', '本文へ移動'],
    '맨 아래로 건너뛰기': ['Skip to footer', 'ページ下部へ移動'],
    '팔로우:': ['Follow:', 'フォロー:'],
    '피드': ['Feed', 'フィード'],
    // 카테고리, 시리즈
    '카테고리': ['Categories', 'カテゴリー'],
    '확률과 통계': ['Probability & Statistics', '確率と統計'],
    '딥러닝': ['Deep Learning', 'ディープラーニング'],
    '논문 리뷰': ['Paper Reviews', '論文レビュー'],
    '컴퓨터 지식': ['Computer Science', 'コンピューター知識'],
    '알고리즘': ['Algorithms', 'アルゴリズム'],
    '미적분': ['Calculus', '微分積分'],
    '선형대수학': ['Linear Algebra', '線形代数'],
    'AI 보안': ['AI Security', 'AIセキュリティ'],
    'LLM 보안': ['LLM Security', 'LLMセキュリティ'],
    '딥러닝 기초': ['Deep Learning Basics', 'ディープラーニング基礎'],
    '미적분 기초': ['Calculus Basics', '微分積分の基礎'],
    'AI 보안 공격': ['AI Security Attacks', 'AIセキュリティ攻撃'],
    // 글 목록, 검색
    '많이 본 글': ['Popular posts', '人気の記事'],
    '전체 글': ['All posts', 'すべての記事'],
    '최근 글': ['Recent posts', '最近の記事'],
    '최신순': ['Newest', '新しい順'],
    '최근 수정순': ['Recently updated', '更新順'],
    '더보기': ['Show more', 'もっと見る'],
    '검색': ['Search', '検索'],
    '글 검색 ( / )': ['Search posts ( / )', '記事を検索 ( / )'],
    '검색 자료를 불러오지 못했어요. 잠시 후 다시 해 주세요.': ['Could not load the search data. Please try again later.', '検索データを読み込めませんでした。しばらくしてからお試しください。'],
    '글 검색': ['Search posts', '記事を検索'],
    '제목, 본문, 태그로 검색하세요': ['Search titles, text and tags', 'タイトル・本文・タグで検索'],
    '검색 결과가 없어요.': ['No results.', '検索結果がありません。'],
    '본문을 검색하고 있어요…': ['Searching post text…', '本文を検索しています…'],
    '맨 위로 ↑': ['Back to top ↑', 'トップへ ↑'],
    // 태그 페이지
    '태그 목록': ['Tag list', 'タグ一覧'],
    '태그를 고르면 글이 나와요.': ['Pick a tag to see its posts.', 'タグを選ぶと記事が表示されます。'],
    '없는 태그예요. 위에서 다시 골라 주세요.': ['No such tag. Please pick another one above.', 'このタグはありません。上から選び直してください。'],
    // 글 페이지
    '목차': ['Contents', '目次'],
    '태그:': ['Tags:', 'タグ:'],
    '카테고리:': ['Categories:', 'カテゴリー:'],
    '업데이트:': ['Updated:', '更新日:'],
    '관련 글': ['Related posts', '関連記事'],
    '이전 편': ['Previous part', '前の回'],
    '다음 편': ['Next part', '次の回'],
    '이전': ['Previous', '前へ'],
    '다음': ['Next', '次へ'],
    '공유하기': ['Share', '共有'],
    '댓글 남기기': ['Leave a comment', 'コメントする'],
    '복사': ['Copy', 'コピー'],
    '실행': ['Run', '実行'],
    '중지': ['Stop', '停止'],
    '고칠 수 있는 파이썬 코드': ['Editable Python code', '編集できるPythonコード'],
    '코드를 고쳐서 실행할 수 있어요.': ['You can edit the code and run it.', 'コードを編集して実行できます。'],
    '파이썬을 준비하고 있어요. 처음에는 조금 걸려요…': ['Getting Python ready. The first run takes a moment…', 'Pythonを準備しています。初回は少し時間がかかります…'],
    '실행하고 있어요…': ['Running…', '実行しています…'],
    '실행이 끝났어요.': ['Finished.', '実行が終わりました。'],
    '중지했어요.': ['Stopped.', '停止しました。'],
    '오류가 났어요.': ['There was an error.', 'エラーが発生しました。'],
    '파이썬을 불러오지 못했어요.': ['Could not load Python.', 'Pythonを読み込めませんでした。'],
    '재생 속도': ['Playback speed', '再生速度'],
    '음성 파일을 불러오지 못했어요.': ['Could not load the audio file.', '音声ファイルを読み込めませんでした。'],
    '복사됨': ['Copied', 'コピーしました'],
    '복사 실패': ['Copy failed', 'コピー失敗'],
    '맨 위로': ['Back to top', 'トップへ'],
    '저장': ['Save', '保存'],
    '저장한 글': ['Saved posts', '保存した記事'],
    '최근 본 글': ['Recently viewed', '最近見た記事'],
    '내 메모': ['My notes', '自分用メモ'],
    '이 글에서 기억할 내용을 적어 보세요.': ['Write down what you want to remember from this post.', 'この記事で覚えておきたいことを書いてみましょう。'],
    '이 브라우저에만 저장되고, 다른 사람에게는 보이지 않아요.': ['Kept only in this browser. Nobody else can see it.', 'このブラウザにのみ保存され、他の人には見えません。'],
    '저장했어요.': ['Saved.', '保存しました。'],
    '기록 옮기기': ['Move your records', '記録を移す'],
    '저장한 글, 메모, 읽은 기록을 파일로 받아 다른 기기에서 불러올 수 있어요.': ['Save your posts, notes and reading history to a file and load it on another device.', '保存した記事、メモ、読書記録をファイルに書き出し、別の端末で読み込めます。'],
    '파일로 내보내기': ['Export to a file', 'ファイルに書き出す'],
    '파일 불러오기': ['Load a file', 'ファイルを読み込む'],
    '파일로 내보냈어요.': ['Exported to a file.', 'ファイルに書き出しました。'],
    '기록을 불러왔어요.': ['Your records were loaded.', '記録を読み込みました。'],
    '불러올 수 없는 파일이에요. 이 페이지에서 내보낸 파일을 골라 주세요.': ['This file cannot be loaded. Choose a file exported from this page.', '読み込めないファイルです。このページで書き出したファイルを選んでください。'],
    '읽은 글': ['Your reading', '読んだ記事の数'],
    '읽은 기록 지우기': ['Clear reading history', '読書記録を消去'],
    '최근 본 글 지우기': ['Clear recently viewed', '最近見た記事を消去'],
    '저장 취소': ['Remove', '保存を取り消す'],
    '저장했어요. 사이드바의 저장한 글에서 볼 수 있어요.': ['Saved. Find it under Saved posts in the sidebar.', '保存しました。サイドバーの「保存した記事」で見られます。'],
    '저장을 취소했어요.': ['Removed from saved posts.', '保存を取り消しました。'],
    '이 브라우저에는 저장할 수 없어요.': ['This browser does not allow saving.', 'このブラウザーには保存できません。'],
    '이 브라우저에만 저장되고, 다른 기기에서는 보이지 않아요.': ['Kept in this browser only, not on your other devices.', 'このブラウザーにのみ保存され、他の端末では表示されません。'],
    '아직 저장한 글이 없어요. 글 제목 아래의 저장 버튼을 눌러 보세요.': ['No saved posts yet. Use the Save button under a post title.', '保存した記事はまだありません。記事タイトルの下の保存ボタンを押してみてください。'],
    '듣기': ['Listen', '聞く'],
    '그만 듣기': ['Stop', '停止'],
    '이 브라우저에서는 읽어 줄 수 없어요.': ['This browser cannot read the post aloud.', 'このブラウザーでは読み上げできません。'],
    '글자 크기': ['Text size', '文字サイズ'],
    '글자 크기: 보통': ['Text size: normal', '文字サイズ: 標準'],
    '글자 크기: 크게': ['Text size: large', '文字サイズ: 大'],
    '글자 크기: 아주 크게': ['Text size: extra large', '文字サイズ: 特大'],
    '이어서 읽기': ['Continue reading', '続きを読む'],
    '아무 글이나 읽기': ['Read a random post', 'ランダムに読む'],
    '다 읽은 글': ['Read', '読んだ記事'],
    '링크 복사': ['Copy link', 'リンクをコピー'],
    '공유': ['Share', '共有'],
    '링크를 복사했어요.': ['Link copied.', 'リンクをコピーしました。'],
    '링크를 복사하지 못했어요.': ['Could not copy the link.', 'リンクをコピーできませんでした。'],
    '이 위치의 링크 복사': ['Copy link to this section', 'この位置のリンクをコピー'],
    '닫기': ['Close', '閉じる'],
    // 개념 카드
    '개념 카드': ['Concept cards', '概念カード'],
    '핵심어를 보고 내용을 떠올린 뒤 카드를 눌러 확인해 보세요.': ['Recall what you know about the keyword, then press the card to check.', 'キーワードの内容を思い出してから、カードを押して確認しましょう。'],
    '눌러서 설명 보기': ['Press to see the description', '押して説明を見る'],
    '글 읽기': ['Read the post', '記事を読む'],
    '다시 볼래요': ['Show again', 'もう一度'],
    '알아요': ['I know it', '覚えた'],
    '끝까지 봤어요': ['All done', 'すべて見ました'],
    '다시 볼 카드만 보기': ['Review the rest', 'もう一度見るカードだけ'],
    '처음부터 다시': ['Start over', '最初から'],
    // 지식 지도
    '지식 지도': ['Knowledge map', '知識マップ'],
    '진한 선은 글에서 다른 글의 핵심어를 다룬 경우, 옅은 선은 태그가 같은 경우예요. 점을 누르면 글로 이동해요.': ['Dark lines mean a post mentions the topic of another; light lines mean they share a tag. Press a dot to open the post.', '濃い線は別の記事のキーワードを扱っている場合、薄い線はタグが同じ場合です。点を押すと記事に移動します。'],
    '지도를 그리고 있어요…': ['Drawing the map…', '地図を描いています…'],
    '지도를 불러오지 못했어요. 잠시 후 다시 해 주세요.': ['Could not load the map. Please try again later.', '地図を読み込めませんでした。しばらくしてからお試しください。'],
    '글 모음에서 목록으로 보기': ['See the posts as a list', '記事一覧で見る'],
    '인쇄, PDF로 저장': ['Print or save as PDF', '印刷・PDFで保存'],
    '틀린 내용 알리기': ['Report a mistake', '間違いを知らせる'],
    // 방문 통계
    '방문자 통계': ['Visitor stats', '訪問者統計'],
    '통계를 불러오는 중이에요.': ['Loading stats…', '統計を読み込んでいます。'],
    '아직 통계를 불러올 수 없어요. 잠시 후 다시 확인해 주세요.': ['Stats are not available right now. Please try again later.', '統計を読み込めません。しばらくしてからもう一度お試しください。'],
    '최근 28일': ['Last 28 days', '過去28日間'],
    '국가별 방문자': ['Visitors by country', '国別の訪問者'],
    '국가': ['Country', '国'],
    '방문자 수': ['Visitors', '訪問者数'],
    '알 수 없음': ['Unknown', '不明'],
    '이 기간에는 방문 기록이 없어요.': ['No visits in this period.', 'この期間の訪問記録はありません。'],
    'Google Analytics 기준 활성 사용자 수이며': ['Active users from Google Analytics, counted since', 'Google Analytics のアクティブユーザー数です。集計開始日:'],
    '부터 집계했어요.': ['.', ''],
    '마지막 갱신:': ['Last updated:', '最終更新:'],
    // 404
    '페이지를 찾을 수 없어요': ['Page not found', 'ページが見つかりません'],
    '주소가 바뀌었거나 삭제된 글이에요. 찾는 내용을 검색해 보세요.': ['This post was moved or deleted. Try searching for it.', '記事のアドレスが変わったか、削除されました。検索してみてください。'],
    '홈으로 가기': ['Go to home', 'ホームへ戻る']
  };

  // 숫자가 들어가는 문구
  var months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var patterns = [
    [/^(\d+)년 (\d+)월 (\d+)일$/, function(m) { return [months[m[2] - 1] + ' ' + m[3] + ', ' + m[1], m[1] + '年' + m[2] + '月' + m[3] + '日']; }],
    [/^· 약 (\d+)분$/, function(m) { return ['· ' + m[1] + ' min read', '· 約' + m[1] + '分']; }],
    [/^(\d+)\/(\d+)편$/, function(m) { return ['Part ' + m[1] + ' of ' + m[2], m[1] + '/' + m[2] + '回']; }],
    [/^(\d+)년$/, function(m) { return [m[1], m[1] + '年']; }],
    [/^(\d+)편$/, function(m) { return [m[1] === '1' ? '1 post' : m[1] + ' posts', m[1] + '件']; }],
    [/^시리즈: (.+)$/, function(m) { var name = words[m[1]] || [m[1], m[1]]; return ['Series: ' + name[0], 'シリーズ: ' + name[1]]; }],
    [/^알아요 (\d+)개, 다시 볼 카드 (\d+)개$/, function(m) { return ['Known: ' + m[1] + ', to review: ' + m[2], '覚えた ' + m[1] + '枚、もう一度 ' + m[2] + '枚']; }],
    [/^글 (\d+)개, 연결 (\d+)개$/, function(m) { return ['Posts: ' + m[1] + ', links: ' + m[2], '記事 ' + m[1] + '件、つながり ' + m[2] + '件']; }],
    [/^(\d+)편 중 (\d+)편$/, function(m) { return [m[2] + ' of ' + m[1], m[1] + '件中 ' + m[2] + '件']; }],
    [/^(\d+)편 읽음$/, function(m) { return [m[1] + ' read', m[1] + '件読了']; }],
    [/^([\d,]+)명$/, function(m) { return [m[1], m[1] + '人']; }],
    [/^검색 결과 (\d+)개$/, function(m) { return ['Results: ' + m[1], '検索結果 ' + m[1] + '件']; }],
    [/^본문을 불러오지 못해 제목에서만 찾았어요\. (\d+)개$/, function(m) { return ['Could not load post text, so only titles were searched. Results: ' + m[1], '本文を読み込めず、タイトルのみ検索しました。' + m[1] + '件']; }],
    [/^글이 하나인 태그 (\d+)개$/, function(m) { return ['Tags with one post: ' + m[1], '記事が1件のタグ ' + m[1] + '個']; }],
    [/^(#.+) 글 (\d+)개$/, function(m) { return [m[1] + ' · Posts: ' + m[2], m[1] + ' 記事 ' + m[2] + '件']; }]
  ];

  // 원문으로 두는 곳과, 그 안에서도 바꾸는 곳
  var original = 'script, style, .page__content, .archive__item-title, .archive__item-excerpt, .saved-note-item p, #popular-posts li, .search-dialog__results, .link-preview, .study-card__answer, .map-node, .tag-index .chip, .page__taxonomy-item[href*="/tags/"], .lang-menu button';
  var interfaceInside = '[data-ui], #visitor-stats, .toc .nav__title, .code-copy, .code-run, .audio-speed, .audio-error, .header-link, .search-dialog__status';
  var attributes = ['aria-label', 'placeholder', 'title'];

  var root = document.documentElement;
  var language = null;
  try { language = localStorage.getItem('language'); } catch (e) {}
  if (language !== 'en' && language !== 'ja') language = 'ko';
  root.setAttribute('data-language', language);

  document.addEventListener('DOMContentLoaded', function() {
    var box = document.querySelector('.lang-switch');
    if (!box) return;
    var button = box.querySelector('.lang-switch__button');
    var menu = box.querySelector('.lang-menu');
    var items = Array.prototype.slice.call(menu.querySelectorAll('[data-value]'));

    function toggle(open) {
      menu.hidden = !open;
      button.setAttribute('aria-expanded', String(open));
    }

    items.forEach(function(item) {
      var value = item.getAttribute('data-value');
      item.setAttribute('aria-checked', String(value === language));
      item.addEventListener('click', function() {
        toggle(false);
        button.focus();
        if (value === language) return;
        try { localStorage.setItem('language', value); } catch (e) { return; }
        location.reload();
      });
    });

    button.addEventListener('click', function(event) {
      toggle(menu.hidden);
      // 키보드로 열면 지금 언어로 초점을 옮긴다
      if (!menu.hidden && event.detail === 0) menu.querySelector('[aria-checked="true"]').focus();
    });

    box.addEventListener('keydown', function(event) {
      if (menu.hidden) return;
      if (event.key === 'Escape') {
        toggle(false);
        button.focus();
      } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        var at = items.indexOf(document.activeElement);
        var step = event.key === 'ArrowDown' ? 1 : -1;
        items[at === -1 ? (step === 1 ? 0 : items.length - 1) : (at + step + items.length) % items.length].focus();
      }
    });
    document.addEventListener('click', function(event) {
      if (!box.contains(event.target)) toggle(false);
    });
    box.addEventListener('focusout', function(event) {
      if (event.relatedTarget && !box.contains(event.relatedTarget)) toggle(false);
    });
  });

  if (language === 'ko' || !window.MutationObserver) return;
  var index = language === 'en' ? 0 : 1;

  function translate(text) {
    var key = text.replace(/\s+/g, ' ').trim();
    if (!/[가-힣]/.test(key)) return null;
    if (words.hasOwnProperty(key)) return words[key][index];
    for (var i = 0; i < patterns.length; i++) {
      var match = key.match(patterns[i][0]);
      if (match) return patterns[i][1](match)[index];
    }
    return null;
  }

  function isInterface(element) {
    return !element.closest(original) || (!!element.closest(interfaceInside) && !element.closest('script, style'));
  }

  // 아직 내려받는 중이라 뒤가 잘렸을 수 있는 글자
  function isUnfinished(node) {
    if (document.readyState !== 'loading') return false;
    for (; node && node !== root; node = node.parentNode) if (node.nextSibling) return false;
    return true;
  }

  var waiting = [];
  function translateText(node) {
    var parent = node.parentElement;
    if (!parent) return;
    if (isUnfinished(node)) { waiting.push(node); return; }
    var result = translate(node.nodeValue);
    if (result === null || !isInterface(parent)) return;
    node.nodeValue = node.nodeValue.match(/^\s*/)[0] + result + node.nodeValue.match(/\s*$/)[0];
    parent.lang = language;
  }

  function translateAttributes(element) {
    attributes.forEach(function(name) {
      if (!element.hasAttribute(name)) return;
      var result = translate(element.getAttribute(name));
      if (result !== null && isInterface(element)) element.setAttribute(name, result);
    });
  }

  function translateTree(node) {
    if (node.nodeType === 3) { translateText(node); return; }
    if (node.nodeType !== 1) return;
    translateAttributes(node);
    var walker = document.createTreeWalker(node, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      if (walker.currentNode.nodeType === 3) translateText(walker.currentNode);
      else translateAttributes(walker.currentNode);
    }
  }

  function flush() {
    var nodes = waiting;
    waiting = [];
    nodes.forEach(translateText);
  }

  // 화면에 그려지기 전에 바꿔 깜빡임을 막고, 나중에 스크립트가 넣는 문구도 바꾼다
  new MutationObserver(function(records) {
    flush();
    records.forEach(function(record) {
      if (record.type === 'characterData') translateText(record.target);
      else Array.prototype.forEach.call(record.addedNodes, translateTree);
    });
  }).observe(root, { childList: true, characterData: true, subtree: true });
  document.addEventListener('DOMContentLoaded', flush);
})();
