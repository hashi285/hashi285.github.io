/* 글 속에서 다른 글로 가는 링크에 마우스를 올리거나 초점을 두면 제목과 요약을 보여 준다 */
(function() {
  var content = document.querySelector('.page__content');
  var opener = document.querySelector('.search-open');
  if (!content || !opener || !window.fetch) return;
  // 손가락으로 쓰는 기기에서는 누르면 바로 이동하므로 쓰지 않는다
  if (window.matchMedia && !window.matchMedia('(hover: hover)').matches) return;

  var posts = null;
  var card = null;
  var current = null;
  var timer;

  function path(url) {
    try { return decodeURI(url).normalize('NFC').replace(/\/$/, ''); } catch (e) { return url; }
  }

  function load() {
    if (!posts) {
      posts = fetch(opener.getAttribute('data-index')).then(function(response) {
        if (!response.ok) throw new Error(response.status);
        return response.json();
      }).then(function(list) {
        var decoder = document.createElement('textarea');
        var map = {};
        list.forEach(function(post) {
          decoder.innerHTML = post.title || '';
          var title = decoder.value;
          decoder.innerHTML = post.excerpt || '';
          map[path(post.url)] = { title: title, excerpt: decoder.value };
        });
        return map;
      });
      posts.catch(function() { posts = null; });
    }
    return posts;
  }

  function hide() {
    clearTimeout(timer);
    if (current) current.removeAttribute('aria-describedby');
    current = null;
    if (card) card.hidden = true;
  }

  function show(link, post) {
    if (!card) {
      card = document.createElement('div');
      card.className = 'link-preview';
      card.id = 'link-preview';
      card.setAttribute('role', 'tooltip');
      card.innerHTML = '<strong></strong><span></span>';
      document.body.appendChild(card);
    }
    card.firstChild.textContent = post.title;
    card.lastChild.textContent = post.excerpt;
    card.hidden = false;
    link.setAttribute('aria-describedby', 'link-preview');

    // 줄이 바뀐 링크는 첫 줄을 기준으로 한다. 아래에 자리가 없으면 위에 놓는다
    var line = link.getClientRects()[0];
    var left = Math.min(Math.max(16, line.left), document.documentElement.clientWidth - card.offsetWidth - 16);
    var top = line.bottom + 8;
    if (top + card.offsetHeight > window.innerHeight - 8) top = line.top - card.offsetHeight - 8;
    card.style.left = left + 'px';
    card.style.top = top + 'px';
  }

  function start(event) {
    var link = event.target.closest('a[href]');
    if (!link || link === current) return;
    hide();
    if (link.origin !== location.origin || path(link.pathname) === path(location.pathname)) return;
    if (link.closest('.toc') || link.querySelector('img')) return;
    current = link;
    timer = setTimeout(function() {
      load().then(function(map) {
        var post = map[path(link.pathname)];
        if (post && current === link) show(link, post);
      }).catch(function() {});
    }, 250);
  }

  content.addEventListener('mouseover', start);
  content.addEventListener('focusin', start);
  content.addEventListener('mouseout', function(event) {
    if (current && !current.contains(event.relatedTarget)) hide();
  });
  content.addEventListener('focusout', hide);
  window.addEventListener('scroll', hide, { passive: true });
  window.addEventListener('pagehide', hide);
  document.addEventListener('keydown', function(event) { if (event.key === 'Escape') hide(); });
})();
