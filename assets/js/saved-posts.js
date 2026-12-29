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

  // 기록 옮기기: 파일로 내보내고, 불러올 때는 지금 기록에 합친다 (같은 글의 메모는 둘 다 남긴다)
  var picker = document.querySelector('#record-move input');
  var moveStatus = document.getElementById('record-status');
  function readUrls() {
    try {
      return JSON.parse(localStorage.getItem('readPosts')).filter(function(url) { return typeof url === 'string'; });
    } catch (e) { return []; }
  }
  document.getElementById('record-export').addEventListener('click', function() {
    var data = { blog: 'hashi285', version: 1, savedPosts: read('savedPosts'), postNotes: read('postNotes'), readPosts: readUrls() };
    var link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
    link.download = 'blog-records.json';
    link.click();
    setTimeout(function() { URL.revokeObjectURL(link.href); }, 1000);
    moveStatus.textContent = '파일로 내보냈어요.';
  });
  document.getElementById('record-import').addEventListener('click', function() { picker.click(); });

  function validPosts(list) {
    return (Array.isArray(list) ? list : []).filter(function(item) {
      return item && typeof item.title === 'string' && typeof item.url === 'string' && /^\/(?!\/)/.test(item.url);
    });
  }
  function byUrl(list, url) {
    return list.filter(function(item) { return item.url === url; })[0];
  }
  function merge(data) {
    var saved = read('savedPosts');
    validPosts(data.savedPosts).forEach(function(item) {
      if (!byUrl(saved, item.url)) saved.push({ url: item.url, title: item.title });
    });
    var notes = read('postNotes');
    validPosts(data.postNotes).forEach(function(item) {
      if (typeof item.text !== 'string' || !item.text) return;
      var mine = byUrl(notes, item.url);
      if (!mine) notes.push({ url: item.url, title: item.title, text: item.text });
      else if (mine.text.indexOf(item.text) === -1) mine.text = item.text.indexOf(mine.text) === -1 ? mine.text + '\n\n' + item.text : item.text;
    });
    var done = readUrls();
    (Array.isArray(data.readPosts) ? data.readPosts : []).forEach(function(url) {
      if (typeof url === 'string' && /^\/(?!\/)/.test(url) && done.indexOf(url) === -1) done.push(url);
    });
    localStorage.setItem('savedPosts', JSON.stringify(saved));
    localStorage.setItem('postNotes', JSON.stringify(notes));
    localStorage.setItem('readPosts', JSON.stringify(done.slice(-1000)));
  }
  picker.addEventListener('change', function() {
    var file = picker.files[0];
    if (!file) return;
    file.text().then(function(text) {
      var data = JSON.parse(text);
      if (!data || data.blog !== 'hashi285') throw new Error('other file');
      merge(data);
      render();
      moveStatus.textContent = '기록을 불러왔어요.';
    }).catch(function() {
      moveStatus.textContent = '불러올 수 없는 파일이에요. 이 페이지에서 내보낸 파일을 골라 주세요.';
    }).then(function() { picker.value = ''; });
  });

  // 다른 탭에서 저장하거나 뒤로가기로 돌아와도 최신 목록을 보여 준다
  function render() { renderSaved(); renderNotes(); renderRecent(); renderProgress(); }
  window.addEventListener('storage', render);
  window.addEventListener('pageshow', render);
  render();
})();
