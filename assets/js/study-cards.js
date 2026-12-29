/* 개념 카드: 핵심어 → 설명. "다시 볼래요"를 고른 카드는 끝난 뒤 다시 나온다 */
(function() {
  var box = document.getElementById('study-card');
  var progress = document.getElementById('card-progress');
  var buttons = document.getElementById('card-buttons');
  var chips = Array.prototype.slice.call(document.querySelectorAll('#card-filter button'));
  var decoder = document.createElement('textarea');
  function decode(html) { decoder.innerHTML = html; return decoder.value; }
  var all = JSON.parse(document.getElementById('card-data').textContent);
  all.forEach(function(card) {
    ['keyword', 'title', 'answer'].forEach(function(key) { card[key] = decode(card[key]); });
  });

  var queue = [];
  var again = [];
  var total = 0;
  var known = 0;
  var open = false;

  function shuffle(list) {
    for (var i = list.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var temp = list[i]; list[i] = list[j]; list[j] = temp;
    }
    return list;
  }

  function start(cards) {
    queue = shuffle(cards.slice());
    again = [];
    total = queue.length;
    known = 0;
    show();
  }

  function byCategory() {
    var category = chips.filter(function(chip) { return chip.getAttribute('aria-pressed') === 'true'; })[0].getAttribute('data-category');
    return all.filter(function(card) { return !category || card.category === category; });
  }

  function element(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    node.textContent = text;
    return node;
  }

  function show() {
    open = false;
    box.textContent = '';
    if (!queue.length) { finish(); return; }
    buttons.hidden = false;
    progress.textContent = (total - queue.length + 1) + ' / ' + total;
    var card = queue[0];
    var face = element('button', 'study-card__face', '');
    face.type = 'button';
    face.setAttribute('aria-expanded', 'false');
    face.appendChild(element('strong', '', card.keyword));
    face.appendChild(element('span', '', '눌러서 설명 보기'));
    face.addEventListener('click', flip);
    box.appendChild(face);
  }

  function flip() {
    if (open || !queue.length) return;
    open = true;
    var card = queue[0];
    var face = box.querySelector('.study-card__face');
    face.setAttribute('aria-expanded', 'true');
    face.lastChild.textContent = card.answer;
    face.lastChild.className = 'study-card__answer';
    face.disabled = true;
    var link = element('a', 'study-card__link', '글 읽기');
    link.href = card.url;
    link.title = card.title;
    box.appendChild(link);
  }

  function answer(kind) {
    if (!queue.length) return;
    var card = queue.shift();
    if (kind === 'known') known++; else again.push(card);
    show();
    var face = box.querySelector('.study-card__face');
    if (face) face.focus({ preventScroll: true });
  }

  function finish() {
    buttons.hidden = true;
    progress.textContent = '';
    var end = element('div', 'study-card__face', '');
    end.appendChild(element('strong', '', '끝까지 봤어요'));
    end.appendChild(element('span', '', '알아요 ' + known + '개, 다시 볼 카드 ' + again.length + '개'));
    box.appendChild(end);
    var retry = again.slice();
    var next = element('button', 'post-more', retry.length ? '다시 볼 카드만 보기' : '처음부터 다시');
    next.type = 'button';
    next.addEventListener('click', function() { start(retry.length ? retry : byCategory()); });
    box.appendChild(next);
    next.focus({ preventScroll: true });
  }

  buttons.addEventListener('click', function(event) {
    var button = event.target.closest('[data-answer]');
    if (button) answer(button.getAttribute('data-answer'));
  });
  chips.forEach(function(chip) {
    chip.addEventListener('click', function() {
      chips.forEach(function(other) { other.setAttribute('aria-pressed', String(other === chip)); });
      start(byCategory());
    });
  });
  // ← 다시 볼래요, → 알아요
  document.addEventListener('keydown', function(event) {
    if (event.ctrlKey || event.metaKey || event.altKey || document.querySelector('dialog[open]')) return;
    if (event.target.closest && event.target.closest('input, textarea, #card-filter')) return;
    if (event.key === 'ArrowLeft') answer('again');
    else if (event.key === 'ArrowRight') answer('known');
  });

  start(byCategory());
})();
