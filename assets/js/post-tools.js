/* 글 페이지: 코드 복사 버튼과 읽기 진행 막대 */
(function() {
  var content = document.querySelector('.page__content');
  if (!content) return;

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text);
    return Promise.reject(new Error('clipboard unavailable'));
  }

  var languageNames = {
    java: 'Java', python: 'Python', py: 'Python', c: 'C', cpp: 'C++', 'c++': 'C++', csharp: 'C#', cs: 'C#',
    javascript: 'JavaScript', js: 'JavaScript', typescript: 'TypeScript', ts: 'TypeScript', kotlin: 'Kotlin',
    go: 'Go', rust: 'Rust', sql: 'SQL', html: 'HTML', css: 'CSS', json: 'JSON', yaml: 'YAML', yml: 'YAML',
    bash: 'Bash', shell: 'Shell', sh: 'Shell', r: 'R'
  };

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
    // 코드 언어 이름은 복사 버튼 왼쪽에 보여 준다. 언어를 적지 않은 코드에는 붙지 않는다
    var tools = document.createElement('div');
    tools.className = 'code-tools';
    var marked = /language-([\w+#-]+)/.exec(block.className + ' ' + (pre.querySelector('code') || pre).className);
    var name = marked && languageNames[marked[1].toLowerCase()];
    if (name) {
      var label = document.createElement('span');
      label.className = 'code-language';
      label.textContent = name;
      tools.appendChild(label);
    }
    tools.appendChild(button);
    wrap.appendChild(tools);
  });

  // 그림을 누르면 화면에 크게 보여 준다. 링크가 걸린 그림과 아주 작은 그림은 그대로 둔다
  var dialog;
  function openImage(image) {
    if (!dialog) {
      dialog = document.createElement('dialog');
      dialog.className = 'image-zoom';
      dialog.innerHTML = '<button type="button" class="image-zoom__close" aria-label="닫기" title="닫기"><i class="fas fa-times" aria-hidden="true"></i></button><img alt=""><p></p>';
      dialog.addEventListener('click', function() { dialog.close(); });
      document.body.appendChild(dialog);
    }
    var large = dialog.querySelector('img');
    large.src = image.currentSrc || image.src;
    large.alt = image.alt;
    dialog.querySelector('p').textContent = image.alt;
    dialog.showModal();
  }
  if (window.HTMLDialogElement) {
    Array.prototype.forEach.call(content.querySelectorAll('img'), function(image) {
      if (image.closest('a, button')) return;
      function prepare() {
        if (image.naturalWidth < 120) return;
        image.classList.add('is-zoomable');
        image.tabIndex = 0;
        image.setAttribute('role', 'button');
      }
      if (image.complete) prepare(); else image.addEventListener('load', prepare);
      image.addEventListener('click', function() {
        if (image.classList.contains('is-zoomable')) openImage(image);
      });
      image.addEventListener('keydown', function(event) {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        event.preventDefault();
        openImage(image);
      });
    });
  }

  // 음성: 배속 버튼을 달고, 하나를 틀면 다른 것은 멈춘다
  var speeds = [1, 1.25, 1.5, 2, 0.75];
  var players = Array.prototype.slice.call(content.querySelectorAll('audio'));
  players.forEach(function(audio) {
    var button = document.createElement('button');
    var at = 0;
    button.type = 'button';
    button.className = 'audio-speed';
    button.title = '재생 속도';
    button.setAttribute('aria-label', '재생 속도');
    button.textContent = '1x';
    button.addEventListener('click', function() {
      at = (at + 1) % speeds.length;
      audio.playbackRate = speeds[at];
      button.textContent = speeds[at] + 'x';
    });
    audio.parentNode.insertBefore(button, audio.nextSibling);
    audio.addEventListener('play', function() {
      players.forEach(function(other) { if (other !== audio) other.pause(); });
    });
    audio.addEventListener('error', function() {
      var message = document.createElement('p');
      message.className = 'audio-error';
      message.textContent = '음성 파일을 불러오지 못했어요.';
      audio.parentNode.insertBefore(message, button.nextSibling);
    }, { once: true });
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

  // 인쇄: 종이에는 늘 밝은 색으로 찍고, 늦게 불러오는 그림도 미리 받아 둔다
  var printButton = document.getElementById('print-post');
  if (printButton) {
    printButton.addEventListener('click', function() {
      var images = Array.prototype.slice.call(content.querySelectorAll('img[loading="lazy"]'));
      var ready = images.map(function(image) {
        image.loading = 'eager';
        return image.decode ? image.decode().catch(function() {}) : null;
      });
      Promise.all(ready).then(function() { window.print(); });
    });
  }
  var themeBeforePrint = null;
  window.addEventListener('beforeprint', function() {
    themeBeforePrint = document.documentElement.getAttribute('data-theme');
    document.documentElement.setAttribute('data-theme', 'light');
  });
  window.addEventListener('afterprint', function() {
    if (themeBeforePrint) document.documentElement.setAttribute('data-theme', themeBeforePrint);
  });
})();
