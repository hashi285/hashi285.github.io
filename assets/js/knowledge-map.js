/* 지식 지도: 글을 점으로, 글 사이의 연결을 선으로 그린다. 자료는 검색용 search.json 을 쓴다 */
(function() {
  var box = document.getElementById('map-box');
  var status = document.getElementById('map-status');
  var opener = document.querySelector('.search-open');
  var chips = Array.prototype.slice.call(document.querySelectorAll('#map-legend button'));
  var WIDTH = 1040, HEIGHT = 900;
  var SVG = 'http://www.w3.org/2000/svg';

  function make(tag, attributes, parent) {
    var node = document.createElementNS(SVG, tag);
    for (var key in attributes) node.setAttribute(key, attributes[key]);
    if (parent) parent.appendChild(node);
    return node;
  }

  // 자동 링크와 같은 규칙: 영문/숫자로 시작하거나 끝나는 핵심어는 단어 단위로만 찾는다
  function matcher(keyword) {
    if (!keyword || keyword.trim().length < 2) return null;
    var before = /^[A-Za-z0-9]/.test(keyword) ? '(^|[^A-Za-z0-9])' : '';
    var after = /[A-Za-z0-9]$/.test(keyword) ? '(?![A-Za-z0-9])' : '';
    return new RegExp(before + keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + after, 'i');
  }

  function connect(posts) {
    var links = {};
    function add(a, b, kind) {
      if (a === b) return;
      var key = Math.min(a, b) + '-' + Math.max(a, b);
      if (!links[key]) links[key] = { a: a, b: b, kind: kind };
    }
    posts.forEach(function(target, t) {
      var pattern = matcher(target.keyword);
      if (!pattern) return;
      posts.forEach(function(post, p) {
        if ([].concat(post.skip || []).indexOf(target.keyword) === -1 && pattern.test(post.text)) add(p, t, 'mention');
      });
    });
    // 여러 글에 붙은 흔한 태그는 선이 너무 많아져서 뺀다
    var tags = {};
    posts.forEach(function(post, p) {
      (post.tagList || []).forEach(function(tag) { (tags[tag] = tags[tag] || []).push(p); });
    });
    Object.keys(tags).forEach(function(tag) {
      var list = tags[tag];
      if (list.length > 4) return;
      list.forEach(function(a, i) { list.slice(i + 1).forEach(function(b) { add(a, b, 'tag'); }); });
    });
    return Object.keys(links).map(function(key) { return links[key]; });
  }

  // 점끼리 밀고 선은 당기는 힘으로 자리를 정한다. 난수를 쓰지 않아 늘 같은 그림이 나온다
  function arrange(nodes, links) {
    var groups = [];
    nodes.forEach(function(node) { if (groups.indexOf(node.category) === -1) groups.push(node.category); });
    nodes.forEach(function(node, i) {
      var angle = groups.indexOf(node.category) / groups.length * Math.PI * 2;
      node.x = WIDTH / 2 + Math.cos(angle) * 330 + Math.cos(i * 2.4) * (20 + i);
      node.y = HEIGHT / 2 + Math.sin(angle) * 280 + Math.sin(i * 2.4) * (20 + i);
      node.homeX = WIDTH / 2 + Math.cos(angle) * 330;
      node.homeY = HEIGHT / 2 + Math.sin(angle) * 280;
    });
    for (var step = 0; step < 400; step++) {
      var heat = 1 - step / 400;
      nodes.forEach(function(node) {
        node.dx = (node.homeX - node.x) * 0.035;
        node.dy = (node.homeY - node.y) * 0.035;
      });
      for (var i = 0; i < nodes.length; i++) {
        for (var j = i + 1; j < nodes.length; j++) {
          var a = nodes[i], b = nodes[j];
          // 이름이 가로로 길어 세로보다 가로를 더 벌린다
          var x = (a.x - b.x) * 0.55, y = a.y - b.y;
          var square = Math.max(x * x + y * y, 25);
          var push = 260 / square;
          a.dx += x * push * 0.09; a.dy += y * push * 0.05;
          b.dx -= x * push * 0.09; b.dy -= y * push * 0.05;
        }
      }
      links.forEach(function(link) {
        var a = nodes[link.a], b = nodes[link.b];
        var pull = link.kind === 'mention' ? 0.02 : 0.012;
        a.dx += (b.x - a.x) * pull; a.dy += (b.y - a.y) * pull;
        b.dx += (a.x - b.x) * pull; b.dy += (a.y - b.y) * pull;
      });
      nodes.forEach(function(node) {
        node.x = Math.max(70, Math.min(WIDTH - 70, node.x + Math.max(-20, Math.min(20, node.dx)) * heat));
        node.y = Math.max(24, Math.min(HEIGHT - 30, node.y + Math.max(-20, Math.min(20, node.dy)) * heat));
      });
    }

    // 점과 이름이 차지하는 네모가 겹치면 덜 겹친 방향으로 떼어 놓는다
    for (var round = 0; round < 600; round++) {
      var moved = false;
      for (var m = 0; m < nodes.length; m++) {
        for (var n = m + 1; n < nodes.length; n++) {
          var p = nodes[m], q = nodes[n];
          var gapX = (p.width + q.width) / 2 - Math.abs(p.x - q.x);
          var gapY = 42 - Math.abs(p.y - q.y);
          if (gapX <= 0 || gapY <= 0) continue;
          moved = true;
          if (gapX * 0.5 < gapY) {
            var sideX = p.x < q.x ? -1 : 1;
            p.x += sideX * gapX * 0.3; q.x -= sideX * gapX * 0.3;
          } else {
            var sideY = p.y < q.y ? -1 : 1;
            p.y += sideY * gapY * 0.3; q.y -= sideY * gapY * 0.3;
          }
          [p, q].forEach(function(node) {
            node.x = Math.max(node.width / 2 + 4, Math.min(WIDTH - node.width / 2 - 4, node.x));
            node.y = Math.max(20, Math.min(HEIGHT - 34, node.y));
          });
        }
      }
      if (!moved) break;
    }
  }

  function draw(posts) {
    var links = connect(posts);
    posts.forEach(function(post) {
      var name = post.keyword.replace(/^\[[^\]]*\]\s*/, '');
      post.name = name.length > 16 ? name.slice(0, 15) + '…' : name;
      // 한글은 영문보다 넓다
      post.width = post.name.split('').reduce(function(sum, letter) { return sum + (/[ㄱ-힣]/.test(letter) ? 11.5 : 7); }, 12);
    });
    arrange(posts, links);
    var svg = make('svg', { viewBox: '0 0 ' + WIDTH + ' ' + HEIGHT }, box);
    var neighbors = posts.map(function(_, i) { var own = {}; own[i] = true; return own; });
    links.forEach(function(link) {
      var a = posts[link.a], b = posts[link.b];
      neighbors[link.a][link.b] = neighbors[link.b][link.a] = true;
      link.node = make('line', { x1: a.x, y1: a.y, x2: b.x, y2: b.y, 'class': 'map-link map-link--' + link.kind }, svg);
    });
    var categories = chips.map(function(chip) { return chip.getAttribute('data-category'); });
    var picked = '';

    function focusOn(index) {
      posts.forEach(function(post, i) {
        var dim = index !== null ? !neighbors[index][i] : !!picked && post.category !== picked;
        post.node.classList.toggle('is-dim', dim);
      });
      links.forEach(function(link) {
        var dim = index !== null ? link.a !== index && link.b !== index : !!picked && posts[link.a].category !== picked && posts[link.b].category !== picked;
        link.node.classList.toggle('is-dim', dim);
      });
    }

    posts.forEach(function(post, i) {
      var degree = Object.keys(neighbors[i]).length - 1;
      var link = post.node = make('a', { href: post.url, 'class': 'map-node map-color-' + categories.indexOf(post.category) }, svg);
      make('title', {}, link).textContent = post.title;
      make('circle', { cx: post.x, cy: post.y, r: 5 + Math.min(7, degree) }, link);
      make('text', { x: post.x, y: post.y + 20 + Math.min(7, degree), 'text-anchor': 'middle' }, link).textContent = post.name;
      link.addEventListener('mouseenter', function() { focusOn(i); });
      link.addEventListener('mouseleave', function() { focusOn(null); });
      link.addEventListener('focus', function() { focusOn(i); });
      link.addEventListener('blur', function() { focusOn(null); });
    });

    chips.forEach(function(chip, c) {
      chip.querySelector('i').className = 'map-color-' + c;
      chip.addEventListener('click', function() {
        picked = picked === categories[c] ? '' : categories[c];
        chips.forEach(function(other) { other.setAttribute('aria-pressed', String(!!picked && other === chip)); });
        focusOn(null);
      });
    });
    status.textContent = '글 ' + posts.length + '개, 연결 ' + links.length + '개';
    // 좁은 화면에서는 가운데부터 보여 준다
    box.scrollLeft = (box.scrollWidth - box.clientWidth) / 2;
  }

  fetch(opener.getAttribute('data-index')).then(function(response) {
    if (!response.ok) throw new Error(response.status);
    return response.json();
  }).then(function(list) {
    var decoder = document.createElement('textarea');
    function decode(html) { decoder.innerHTML = html || ''; return decoder.value.normalize('NFC'); }
    draw(list.map(function(post) {
      return { url: post.url, title: decode(post.title), text: decode(post.text), keyword: (post.keyword || '').normalize('NFC').replace(/\$/g, ''), category: post.category, skip: post.skip, tagList: post.tagList };
    }));
  }).catch(function() {
    status.textContent = '지도를 불러오지 못했어요. 잠시 후 다시 해 주세요.';
  });
})();
