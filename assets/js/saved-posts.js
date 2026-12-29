/* 저장한 글 페이지. 목록은 post-actions.js 가 이 브라우저의 localStorage 에 적어 둔다 */
(function() {
  function read(key) {
    try {
      var list = JSON.parse(localStorage.getItem(key));
      return Array.isArray(list) ? list.filter(function(item) {
        return item && typeof item.title === 'string' && /^\/(?!\/)/.test(item.url);
      }) : [];
    } catch (e) { return []; }
  }
  function write(key, list) {
    try { localStorage.setItem(key, JSON.stringify(list)); } catch (e) {}
  }

  function row(item) {
    var li = document.createElement('li');
    var link = document.createElement('a');
    link.className = 'archive__item-title';
    link.href = item.url;
    link.textContent = item.title;
    li.appendChild(link);
    return li;
  }

  var saved = document.getElementById('saved-posts');
  function renderSaved() {
    var posts = read('savedPosts');
    var list = saved.querySelector('ol');
    list.textContent = '';
    posts.forEach(function(item) {
      var li = row(item);
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'saved-remove';
      button.title = '저장 취소';
      button.setAttribute('aria-label', '저장 취소');
      button.innerHTML = '<i class="fas fa-times" aria-hidden="true"></i>';
      button.addEventListener('click', function() {
        write('savedPosts', read('savedPosts').filter(function(other) { return other.url !== item.url; }));
        renderSaved();
      });
      li.appendChild(button);
      list.appendChild(li);
    });
    saved.querySelector('.saved-empty').hidden = posts.length > 0;
  }

  // 글마다 적은 메모. 고치거나 지우는 일은 글에서 한다
  var notes = document.getElementById('post-notes');
  function renderNotes() {
    var items = read('postNotes').filter(function(item) { return typeof item.text === 'string' && item.text; });
    var list = notes.querySelector('ol');
    list.textContent = '';
    items.forEach(function(item) {
      var li = row(item);
      var text = document.createElement('p');
      li.className = 'saved-note-item';
      li.querySelector('a').href = item.url + '#post-note';
      text.textContent = item.text;
      li.appendChild(text);
      list.appendChild(li);
    });
    notes.hidden = !items.length;
  }

  var recent = document.getElementById('recent-posts');
  function renderRecent() {
    var posts = read('recentPosts');
    var list = recent.querySelector('ol');
    list.textContent = '';
    posts.forEach(function(item) { list.appendChild(row(item)); });
    recent.hidden = !posts.length;
  }
  document.getElementById('recent-clear').addEventListener('click', function() {
    write('recentPosts', []);
    renderRecent();
  });

  // 분야별로 다 읽은 글 수. 기록(readPosts)은 글 주소만 담은 배열이다
  var progress = document.getElementById('read-progress');
  function path(url) {
    try { return decodeURI(url).normalize('NFC'); } catch (e) { return url; }
  }
  function renderProgress() {
    var done = {};
    var any = false;
    try {
      JSON.parse(localStorage.getItem('readPosts')).forEach(function(url) {
        if (typeof url === 'string') done[path(url)] = true;
      });
    } catch (e) {}
    Array.prototype.forEach.call(progress.querySelectorAll('[data-posts]'), function(item) {
      var urls = item.getAttribute('data-posts').split('|');
      var count = urls.filter(function(url) { return done[path(url)]; }).length;
      if (count) any = true;
      item.querySelector('.read-progress__count').textContent = urls.length + '편 중 ' + count + '편';
      item.querySelector('.read-progress__bar span').style.width = count / urls.length * 100 + '%';
    });
    progress.hidden = !any;
  }
  document.getElementById('read-clear').addEventListener('click', function() {
    if (!window.confirm(document.documentElement.dataset.language === 'en' ? 'Clear your reading history in this browser?' :
      document.documentElement.dataset.language === 'ja' ? 'このブラウザの読書記録を消去しますか?' : '이 브라우저에 있는 읽은 기록을 지울까요?')) return;
    write('readPosts', []);
    renderProgress();
  });

  // 다른 탭에서 저장하거나 뒤로가기로 돌아와도 최신 목록을 보여 준다
  function render() { renderSaved(); renderNotes(); renderRecent(); renderProgress(); }
  window.addEventListener('storage', render);
  window.addEventListener('pageshow', render);
  render();
})();
