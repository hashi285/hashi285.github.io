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
})();
