/* 사이드바 요약(.visitor-summary), 방문자 통계 페이지(#visitor-stats), 홈의 많이 본 글(#popular-posts)을 채운다. */
(function() {
  var summary = document.querySelector('.visitor-summary');
  var page = document.getElementById('visitor-stats');
  var popular = document.getElementById('popular-posts');
  var source = (summary || page || document.body).getAttribute('data-source');
  if (!source || !window.fetch) return;

  var locale = { en: 'en-US', ja: 'ja-JP' }[document.documentElement.getAttribute('data-language')] || 'ko-KR';
  var regionNames = null;
  try { regionNames = new Intl.DisplayNames([locale], { type: 'region' }); } catch (e) {}

  function format(number) {
    return Number(number || 0).toLocaleString(locale);
  }

  function countryName(code) {
    if (!/^[A-Z]{2}$/.test(code) || code === 'ZZ') return '알 수 없음';
    try { return regionNames ? regionNames.of(code) : code; } catch (e) { return code; }
  }

  function setText(root, name, value) {
    var element = root.querySelector('[data-stat="' + name + '"]');
    if (element) element.textContent = value;
  }

  // 사이드바에 넣을 짧은 갱신 시각. 예: 12월 29일 12:44 기준
  function shortUpdated(value) {
    var date = new Date(value);
    if (isNaN(date)) return '';
    var time = ('0' + date.getHours()).slice(-2) + ':' + ('0' + date.getMinutes()).slice(-2);
    var day = date.toLocaleDateString(locale, { month: locale === 'en-US' ? 'short' : 'long', day: 'numeric' });
    if (locale === 'en-US') return 'As of ' + day + ', ' + time;
    return day + ' ' + time + (locale === 'ja-JP' ? ' 時点' : ' 기준');
  }

  function fillTotals(root, stats) {
    setText(root, 'today', format(stats.today));
    setText(root, 'recent', format(stats.recent.users));
    setText(root, 'all', format(stats.all.users));
  }

  function renderCountries(countries) {
    var body = page.querySelector('tbody');
    var max = countries.reduce(function(m, c) { return Math.max(m, c.users); }, 1);
    body.textContent = '';
    countries.forEach(function(country) {
      var row = body.insertRow();
      var name = document.createElement('th');
      name.scope = 'row';
      name.textContent = countryName(country.code);
      row.appendChild(name);

      var barCell = row.insertCell();
      barCell.className = 'country-table__bar';
      barCell.setAttribute('aria-hidden', 'true');
      var bar = document.createElement('span');
      bar.style.width = Math.max(country.users / max * 100, 1) + '%';
      barCell.appendChild(bar);

      row.insertCell().textContent = format(country.users) + '명';
    });
    page.querySelector('.country-table').hidden = countries.length === 0;
    page.querySelector('.country-empty').hidden = countries.length > 0;
  }

  function normalizePath(path) {
    try { path = decodeURIComponent(path); } catch (e) {}
    return path.normalize('NFC').replace(/\.html$/, '').replace(/\/$/, '');
  }

  // 통계의 주소 중 실제로 있는 글만 골라 많이 본 순서로 5개까지 보여 준다
  function renderPopular(pages) {
    var posts = {};
    Array.prototype.forEach.call(document.querySelectorAll('#post-list > [data-url]'), function(item) {
      posts[normalizePath(item.getAttribute('data-url'))] = item;
    });
    var users = {};
    pages.forEach(function(entry) {
      var path = normalizePath(entry.path);
      if (posts.hasOwnProperty(path)) users[path] = (users[path] || 0) + entry.users;
    });
    var top = Object.keys(users).sort(function(a, b) { return users[b] - users[a]; }).slice(0, 5);
    if (top.length < 3) return;
    var list = popular.querySelector('ol');
    top.forEach(function(path) {
      var link = posts[path].querySelector('.archive__item-title a').cloneNode(true); // 제목의 수식까지 그대로 복사
      var row = document.createElement('li');
      row.appendChild(link);
      list.appendChild(row);
    });
    popular.hidden = false;
  }

  fetch(source).then(function(response) {
    if (!response.ok) throw new Error(response.status);
    return response.json();
  }).then(function(stats) {
    if (summary) {
      fillTotals(summary, stats);
      setText(summary, 'updated', shortUpdated(stats.updatedAt));
      summary.hidden = false;
    }
    if (popular) renderPopular(stats.pages || []);
    if (page) {
      fillTotals(page, stats);
      setText(page, 'updated', new Date(stats.updatedAt).toLocaleString(locale, { dateStyle: 'long', timeStyle: 'short' }));
      setText(page, 'since', stats.since);
      var buttons = Array.prototype.slice.call(page.querySelectorAll('[data-period]'));
      buttons.forEach(function(button) {
        button.addEventListener('click', function() {
          buttons.forEach(function(b) { b.setAttribute('aria-pressed', String(b === button)); });
          renderCountries(stats[button.getAttribute('data-period')].countries);
        });
      });
      renderCountries(stats.recent.countries);
      page.querySelector('.stats-body').hidden = false;
      page.querySelector('.stats-message').hidden = true;
    }
  }).catch(function() {
    if (page) page.querySelector('.stats-message').textContent = '아직 통계를 불러올 수 없어요. 잠시 후 다시 확인해 주세요.';
  });
})();
