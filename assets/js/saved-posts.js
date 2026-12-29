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

  // 다른 탭에서 저장하거나 뒤로가기로 돌아와도 최신 목록을 보여 준다
  function render() { renderSaved(); renderRecent(); }
  window.addEventListener('storage', render);
  window.addEventListener('pageshow', render);
  render();
})();
