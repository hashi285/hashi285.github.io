/* 다 읽은 글을 글 모음, 시리즈 목차에 표시한다. 기록은 이 브라우저에만 있다 (post-actions.js 가 적는다) */
(function() {
  var read;
  try { read = JSON.parse(localStorage.getItem('readPosts')); } catch (e) {}
  if (!Array.isArray(read)) read = [];

  function path(url) {
    try { return decodeURI(url).normalize('NFC'); } catch (e) { return url; }
  }
  var done = {};
  read.forEach(function(url) { if (typeof url === 'string') done[path(url)] = true; });

  // 아무 글이나 읽기: 아직 다 읽지 않은 글을 먼저 고른다
  var random = document.getElementById('random-post');
  var links = Array.prototype.slice.call(document.querySelectorAll('.timeline .archive__item-title'));
  if (random && links.length) {
    random.hidden = false;
    random.addEventListener('click', function() {
      var fresh = links.filter(function(link) { return !done[path(link.pathname)]; });
      var pool = fresh.length ? fresh : links;
      location.href = pool[Math.floor(Math.random() * pool.length)].href;
    });
  }
  if (!read.length) return;

  Array.prototype.forEach.call(document.querySelectorAll('.series-box ol, .layout--timeline .timeline ol'), function(list) {
    var count = 0;
    Array.prototype.forEach.call(list.children, function(item) {
      var link = item.querySelector('a');
      if (!done[path(link ? link.pathname : location.pathname)]) return;
      count++;
      var mark = document.createElement('i');
      mark.className = 'fas fa-check read-mark';
      mark.setAttribute('role', 'img');
      mark.setAttribute('aria-label', '다 읽은 글');
      mark.title = '다 읽은 글';
      item.appendChild(mark);
    });
    if (!count) return;
    var place = list.parentNode.querySelector('summary, .section-title');
    if (!place) return;
    var total = document.createElement('span');
    total.className = 'read-count';
    total.textContent = count + '편 읽음';
    place.appendChild(total);
  });
})();
