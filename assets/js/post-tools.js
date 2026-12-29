/* 글 페이지: 코드 복사 버튼과 읽기 진행 막대 */
(function() {
  var content = document.querySelector('.page__content');
  if (!content) return;

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text);
    return Promise.reject(new Error('clipboard unavailable'));
  }

  Array.prototype.forEach.call(content.querySelectorAll('pre'), function(pre) {
    if (pre.parentNode.closest('pre, .code-copy-wrap')) return;
    var block = pre.closest('div.highlighter-rouge, figure.highlight') || pre;
    var wrap = document.createElement('div');
    wrap.className = 'code-copy-wrap';
    block.parentNode.insertBefore(wrap, block);
    wrap.appendChild(block);

    var button = document.createElement('button');
    button.type = 'button';
    button.className = 'code-copy';
    button.textContent = '복사';
    button.setAttribute('aria-live', 'polite');
    var timer;
    button.addEventListener('click', function() {
      // 줄 번호가 있는 코드는 번호를 빼고 복사한다
      var code = block.querySelector('.rouge-code, code') || pre;
      copyText(code.textContent.replace(/\n$/, '')).then(function() {
        button.textContent = '복사됨';
      }, function() {
        button.textContent = '복사 실패';
      }).then(function() {
        clearTimeout(timer);
        timer = setTimeout(function() { button.textContent = '복사'; }, 2000);
      });
    });
    wrap.appendChild(button);
  });

  var bar = document.createElement('div');
  bar.className = 'reading-progress';
  bar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(bar);

  function update() {
    var rect = content.getBoundingClientRect();
    var distance = rect.height - window.innerHeight; // 본문 끝이 화면 아래에 닿으면 100%
    var start = rect.top + window.pageYOffset;
    var end = start + distance;
    var ratio = end > 0 ? Math.min(1, Math.max(0, window.pageYOffset / end)) : 0;
    bar.style.transform = 'scaleX(' + ratio + ')';
  }

  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
})();
