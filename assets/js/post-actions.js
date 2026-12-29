/* 글 제목 아래의 버튼 줄. 버튼마다 addAction 으로 하나씩 넣는다 */
(function() {
  var row = document.querySelector('.post-actions');
  var content = document.querySelector('.page__content');
  if (!row || !content) return;

  // 화면 아래에 잠깐 나오는 안내
  var toast = document.createElement('div');
  toast.className = 'toast';
  toast.setAttribute('role', 'status');
  document.body.appendChild(toast);
  var toastTimer;
  function showToast(message) {
    toast.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function() { toast.classList.remove('is-visible'); }, 2200);
  }

  function addAction(icon, label, onClick) {
    var button = document.createElement('button');
    button.type = 'button';
    button.innerHTML = '<i class="' + icon + '" aria-hidden="true"></i><span></span>';
    button.lastChild.textContent = label;
    button.addEventListener('click', function() { onClick(button); });
    row.appendChild(button);
    row.hidden = false;
    return button;
  }

  // 저장한 글, 최근 본 글: 이 브라우저에만 남고 /saved/ 에서 볼 수 있다
  var post = { url: location.pathname, title: document.querySelector('.page__title').textContent.trim() };
  function readList(key) {
    try {
      var list = JSON.parse(localStorage.getItem(key));
      return Array.isArray(list) ? list : [];
    } catch (e) { return []; }
  }
  function writeList(key, list) {
    try { localStorage.setItem(key, JSON.stringify(list)); return true; } catch (e) { return false; }
  }
  function without(list) {
    return list.filter(function(item) { return item && item.url !== post.url; });
  }
  function isSaved() {
    return readList('savedPosts').some(function(item) { return item && item.url === post.url; });
  }
  writeList('recentPosts', [post].concat(without(readList('recentPosts'))).slice(0, 10));

  var saveButton = addAction('far fa-bookmark', '저장', function() {
    var saving = !isSaved();
    var list = without(readList('savedPosts'));
    if (!writeList('savedPosts', saving ? [post].concat(list) : list)) { showToast('이 브라우저에는 저장할 수 없어요.'); return; }
    updateSave();
    showToast(saving ? '저장했어요. 사이드바의 저장한 글에서 볼 수 있어요.' : '저장을 취소했어요.');
  });
  function updateSave() {
    var saved = isSaved();
    saveButton.setAttribute('aria-pressed', String(saved));
    saveButton.querySelector('i').className = (saved ? 'fas' : 'far') + ' fa-bookmark';
  }
  window.addEventListener('pageshow', updateSave);
  updateSave();

  // "$A$" 같은 짧은 기호는 그대로 읽고, 긴 수식은 "수식"이라고만 읽는다
  var formula = /\$\$[\s\S]*?\$\$|\\\[[\s\S]*?\\\]|\\\([\s\S]*?\\\)|\$[^$]+\$/g;
  function readFormula(source) {
    var inner = source.replace(/^(\$\$?|\\[[(])|(\$\$?|\\[\])])$/g, '').trim();
    return /^[A-Za-z0-9]{1,4}$/.test(inner) ? inner : ' 수식 ';
  }

  // 글 듣기: 브라우저에 있는 음성으로 읽는다. 코드, 표, 수식은 건너뛴다
  var synth = window.speechSynthesis;
  if (synth && window.SpeechSynthesisUtterance) {
    var playing = 0; // 듣기를 새로 시작할 때마다 늘려, 멈춘 뒤 늦게 온 신호를 무시한다
    var reading = null;
    var parts = collectParts(); // 수식이 그림으로 바뀌기 전에 글자를 모아 둔다
    var listenButton = parts.length && addAction('fas fa-volume-up', '듣기', function() {
      if (listenButton.getAttribute('aria-pressed') === 'true') { stopReading(); return; }
      synth.cancel();
      setListening(true);
      readPart(parts, 0, ++playing);
    });
    if (listenButton) listenButton.setAttribute('aria-pressed', 'false');
    // 페이지를 떠나면 소리도 멈춘다
    window.addEventListener('pagehide', stopReading);
  }

  function setListening(on) {
    listenButton.setAttribute('aria-pressed', String(on));
    listenButton.querySelector('i').className = on ? 'fas fa-stop' : 'fas fa-volume-up';
    listenButton.lastChild.textContent = on ? '그만 듣기' : '듣기';
    if (!on) mark(null);
  }

  function stopReading() {
    if (!listenButton || listenButton.getAttribute('aria-pressed') !== 'true') return;
    playing++;
    synth.cancel();
    setListening(false);
  }

  function mark(element) {
    if (reading === element) return;
    if (reading) reading.classList.remove('is-reading');
    reading = element;
    if (!element) return;
    element.classList.add('is-reading');
    var box = element.getBoundingClientRect();
    if (box.top < 80 || box.bottom > window.innerHeight) element.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }

  // 문장마다 나눈다. 길게 한 번에 읽으면 중간에 끊기는 브라우저가 있다
  function collectParts() {
    var parts = [];
    Array.prototype.forEach.call(content.querySelectorAll('h1, h2, h3, h4, h5, h6, p, li'), function(element) {
      if (element.closest('pre, table, .toc, .post-figure, .MathJax, mjx-container')) return;
      var copy = element.cloneNode(true);
      Array.prototype.forEach.call(copy.querySelectorAll('ul, ol, p, pre, table, script, .header-link, mjx-container'), function(child) { child.remove(); });
      var text = copy.textContent.replace(formula, readFormula).replace(/\s+/g, ' ').trim();
      if (!/[0-9A-Za-z\u3131-\uD79D]/.test(text)) return;
      (text.match(/[^.!?]+(?:[.!?]+(?=\s|$)|[.!?]+|$)/g) || [text]).reduce(function(list, piece) {
        // "3.14" 처럼 문장 끝이 아닌 점에서는 나누지 않는다
        var last = list[list.length - 1];
        if (last && !/^\s/.test(piece)) list[list.length - 1] = last + piece; else list.push(piece);
        return list;
      }, []).forEach(function(sentence) {
        if (sentence.trim()) parts.push({ element: element, text: sentence.trim() });
      });
    });
    return parts;
  }

  function readPart(parts, index, turn) {
    if (turn !== playing) return;
    if (index >= parts.length) { setListening(false); return; }
    var speech = new SpeechSynthesisUtterance(parts[index].text);
    speech.lang = 'ko-KR';
    var voice = synth.getVoices().filter(function(item) { return /^ko/i.test(item.lang); })[0];
    if (voice) speech.voice = voice;
    speech.onend = function() { readPart(parts, index + 1, turn); };
    speech.onerror = function() {
      if (turn !== playing) return;
      stopReading();
      showToast('이 브라우저에서는 읽어 줄 수 없어요.');
    };
    mark(parts[index].element);
    synth.speak(speech);
  }

  // 글자 크기: 보통, 크게, 아주 크게를 돌아가며 바꾸고 다음 글에서도 유지한다
  var sizes = ['', 'large', 'larger'];
  var sizeNames = ['보통', '크게', '아주 크게'];
  var size = 0;
  try { size = Math.max(0, sizes.indexOf(localStorage.getItem('textSize') || '')); } catch (e) {}
  function applySize() {
    if (sizes[size]) content.setAttribute('data-text-size', sizes[size]); else content.removeAttribute('data-text-size');
  }
  addAction('fas fa-text-height', '글자 크기', function() {
    size = (size + 1) % sizes.length;
    applySize();
    try { localStorage.setItem('textSize', sizes[size]); } catch (e) {}
    showToast('글자 크기: ' + sizeNames[size]);
  });
  applySize();

  // 링크 복사, 공유
  function copyLink(url) {
    var copied = navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(url) : Promise.reject();
    copied.then(function() {
      showToast('링크를 복사했어요.');
    }, function() {
      showToast('링크를 복사하지 못했어요.');
    });
  }
  var address = location.origin + location.pathname;
  addAction('fas fa-link', '링크 복사', function() { copyLink(address); });
  if (navigator.share) {
    addAction('fas fa-share-alt', '공유', function() {
      navigator.share({ title: document.title, url: address }).catch(function() {});
    });
  }

  // 제목 옆 링크 아이콘은 테마가 나중에 넣으므로 본문에서 한꺼번에 받는다
  content.addEventListener('click', function(event) {
    var link = event.target.closest('.header-link');
    if (link) copyLink(address + link.getAttribute('href'));
  });
  document.addEventListener('DOMContentLoaded', function() {
    setTimeout(function() {
      Array.prototype.forEach.call(content.querySelectorAll('.header-link'), function(link) {
        link.title = '이 위치의 링크 복사';
        link.parentNode.appendChild(link); // 다시 넣어야 language.js 가 번역한다
      });
    });
  });

  // 이어 읽기: 읽던 위치를 이 브라우저에 적어 두고, 다시 왔을 때 그 자리로 가는 버튼을 잠깐 보여 준다
  function readRatio() {
    var box = content.getBoundingClientRect();
    return box.height ? Math.max(0, -box.top / box.height) : 0;
  }
  function remember() {
    var ratio = readRatio();
    var list = without(readList('readPositions'));
    // 거의 안 읽었거나 거의 다 읽은 글은 적지 않는다
    var end = content.getBoundingClientRect().bottom < window.innerHeight * 1.2;
    if (ratio > 0.1 && !end) list.unshift({ url: post.url, ratio: Math.round(ratio * 1000) / 1000 });
    writeList('readPositions', list.slice(0, 30));
  }

  var last = readList('readPositions').filter(function(item) { return item && item.url === post.url; })[0];
  var entry = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
  // 새로고침과 뒤로가기는 브라우저가 위치를 되살리고, # 주소는 갈 곳이 정해져 있다
  if (last && last.ratio > 0.1 && last.ratio < 1 && !location.hash && (!entry || entry.type === 'navigate')) {
    var resume = document.createElement('button');
    resume.type = 'button';
    resume.className = 'resume-reading';
    resume.innerHTML = '<i class="fas fa-book-open" aria-hidden="true"></i><span>이어서 읽기</span>';
    resume.addEventListener('click', function() {
      var box = content.getBoundingClientRect();
      window.scrollTo({ top: window.pageYOffset + box.top + box.height * last.ratio });
      resume.remove();
    });
    document.body.appendChild(resume);
    // 다른 곳을 읽기 시작하면 치운다
    window.addEventListener('scroll', function tidy() {
      if (readRatio() < 0.1) return;
      resume.remove();
      window.removeEventListener('scroll', tidy);
    }, { passive: true });
  }

  // 내 메모: 글마다 하나씩 이 브라우저에 저장하고, /saved/ 에서 모아 본다
  var note = document.getElementById('post-note');
  if (note) {
    var noteInput = note.querySelector('textarea');
    var noteStatus = note.querySelector('.post-note__status');
    var noteTimer;
    var findNote = function() {
      return readList('postNotes').filter(function(item) { return item && item.url === post.url; })[0];
    };
    var saveNote = function() {
      clearTimeout(noteTimer);
      noteTimer = null;
      var text = noteInput.value.trim();
      var list = without(readList('postNotes'));
      if (text) list.unshift({ url: post.url, title: post.title, text: text });
      noteStatus.textContent = writeList('postNotes', list) ? '저장했어요.' : '이 브라우저에는 저장할 수 없어요.';
    };
    var oldNote = findNote();
    if (oldNote && typeof oldNote.text === 'string') {
      noteInput.value = oldNote.text;
      note.open = true;
    }
    note.hidden = false;
    noteInput.addEventListener('input', function() {
      noteStatus.textContent = '';
      clearTimeout(noteTimer);
      noteTimer = setTimeout(saveNote, 600);
    });
    // 쓰자마자 페이지를 떠나도 남도록 한다
    window.addEventListener('pagehide', function() { if (noteTimer) saveNote(); });
  }

  // 다 읽은 글: 본문 끝까지 내려가면 적어 두고, 글 모음과 시리즈 목차에 표시한다 (read-marks.js)
  function finished() {
    if (content.getBoundingClientRect().bottom > window.innerHeight * 1.1) return;
    var list = readList('readPosts');
    if (list.indexOf(post.url) === -1) writeList('readPosts', list.concat(post.url).slice(-1000));
    window.removeEventListener('scroll', finished);
  }
  window.addEventListener('scroll', finished, { passive: true });

  var rememberTimer;
  window.addEventListener('scroll', function() {
    clearTimeout(rememberTimer);
    rememberTimer = setTimeout(remember, 400);
  }, { passive: true });
})();
