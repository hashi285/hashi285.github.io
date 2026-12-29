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
