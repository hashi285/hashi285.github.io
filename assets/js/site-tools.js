/* 모든 페이지에서 쓰는 도구 */
(function() {
  // 맨 위로 버튼: 화면 하나만큼 내려가면 나온다
  var button = document.createElement('button');
  button.type = 'button';
  button.className = 'to-top';
  button.hidden = true;
  button.setAttribute('aria-label', '맨 위로');
  button.title = '맨 위로';
  button.innerHTML = '<i class="fas fa-arrow-up" aria-hidden="true"></i>';
  button.addEventListener('click', function() {
    var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' });
    // 버튼이 사라져도 키보드 초점이 화면 위쪽에서 이어지게 한다
    var title = document.querySelector('.site-title');
    if (title) title.focus({ preventScroll: true });
  });
  document.body.appendChild(button);

  function update() {
    button.hidden = window.pageYOffset < window.innerHeight;
  }
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
})();
