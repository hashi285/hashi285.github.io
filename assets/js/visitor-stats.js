/* 사이드바 요약(.visitor-summary)과 방문자 통계 페이지(#visitor-stats)를 채운다. */
(function() {
  var summary = document.querySelector('.visitor-summary');
  var page = document.getElementById('visitor-stats');
  var source = (summary || page || document.body).getAttribute('data-source');
  if (!source || !window.fetch) return;

  var regionNames = null;
  try { regionNames = new Intl.DisplayNames(['ko'], { type: 'region' }); } catch (e) {}

  function format(number) {
    return Number(number || 0).toLocaleString('ko-KR');
  }

  function countryName(code) {
    if (!/^[A-Z]{2}$/.test(code) || code === 'ZZ') return '알 수 없음';
    try { return regionNames ? regionNames.of(code) : code; } catch (e) { return code; }
  }

  function setText(root, name, value) {
    var element = root.querySelector('[data-stat="' + name + '"]');
    if (element) element.textContent = value;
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

  fetch(source).then(function(response) {
    if (!response.ok) throw new Error(response.status);
    return response.json();
  }).then(function(stats) {
    if (summary) {
      fillTotals(summary, stats);
      summary.hidden = false;
    }
    if (page) {
      fillTotals(page, stats);
      setText(page, 'updated', new Date(stats.updatedAt).toLocaleString('ko-KR', { dateStyle: 'long', timeStyle: 'short' }));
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
