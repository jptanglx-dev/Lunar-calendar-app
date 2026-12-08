(function () {
  'use strict';
  var L = window.Lunar;
  var $ = function (id) { return document.getElementById(id); };
  var WEEK_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var WEEK_ZH = ['日', '一', '二', '三', '四', '五', '六'];
  var MONTHS_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var ORD = function (n) { var s = ['th', 'st', 'nd', 'rd'], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); };

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function iso(d) { return d.year + '-' + pad(d.month) + '-' + pad(d.day); }
  function parseIso(s) { var p = s.split('-').map(Number); return { year: p[0], month: p[1], day: p[2] }; }
  function todayLocal() { var t = new Date(); return { year: t.getFullYear(), month: t.getMonth() + 1, day: t.getDate() }; }
  function addDays(d, n) { var t = new Date(Date.UTC(2000, d.month - 1, d.day + n)); t.setUTCFullYear(d.year); return { year: t.getUTCFullYear(), month: t.getUTCMonth() + 1, day: t.getUTCDate() }; }
  function utc(d) { var t = new Date(Date.UTC(2000, d.month - 1, d.day)); t.setUTCFullYear(d.year); return t.getTime(); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  var current = todayLocal();

  function renderResult() {
    var out = $('result');
    var l;
    try { l = L.toLunar(current.year, current.month, current.day); }
    catch (e) { out.innerHTML = '<p class="error">' + esc(e.message) + '</p>'; return; }

    var y = l.yearGanzhi, d = l.dayGanzhi;
    var monthEn = (l.isLeapMonth ? 'Leap ' : '') + ORD(l.month) + ' month';
    var next = null;
    try {
      var cnyThis = L.newYear(current.year);
      next = utc(cnyThis) > utc(current) ? cnyThis : L.newYear(current.year + 1);
    } catch (e) { /* beyond 2100 */ }
    var daysToCny = next ? Math.round((utc(next) - utc(current)) / 864e5) : null;

    out.innerHTML =
      '<p class="big">' + esc(l.text.month + l.text.day) +
      (l.festival ? '<span class="badge">' + esc(l.festival.zh + ' · ' + l.festival.en) + '</span>' : '') +
      '<br><small>' + esc(l.text.full) + '</small></p>' +
      '<p class="en">' + WEEK_EN[l.weekday] + ', ' + current.day + ' ' + MONTHS_EN[current.month - 1] + ' ' + current.year +
      ' is day <strong>' + l.day + '</strong> of the <strong>' + monthEn + '</strong> in lunar year <strong>' + l.year + '</strong>' +
      ' (Year of the ' + y.elementEn + ' ' + y.animalEn + ').</p>' +
      '<dl class="facts">' +
      fact('Lunar date 农历', l.year + '-' + (l.isLeapMonth ? 'L' : '') + pad(l.month) + '-' + pad(l.day)) +
      fact('Year 年', y.name + ' (' + y.pinyin + ')') +
      fact('Zodiac 生肖', y.animal + ' ' + y.animalEn + ' · ' + y.element + ' ' + y.elementEn + ' · ' + y.yinYang) +
      fact('Day 日柱', d.name + ' (' + d.pinyin + ')') +
      fact('Month length 月', (l.monthDays === 30 ? '大月 30 days' : '小月 29 days')) +
      fact('Leap month this year 闰月', l.leapMonthOfYear ? L.chineseMonth(l.leapMonthOfYear, true) + ' (month ' + l.leapMonthOfYear + ')' : 'None 无') +
      fact('Weekday 星期', WEEK_EN[l.weekday] + ' · 星期' + WEEK_ZH[l.weekday]) +
      (daysToCny !== null ? fact('Next Chinese New Year', iso(next) + ' (in ' + daysToCny + ' day' + (daysToCny === 1 ? '' : 's') + ')') : '') +
      '</dl>';
  }

  function fact(k, v) { return '<div><dt>' + esc(k) + '</dt><dd>' + esc(v) + '</dd></div>'; }

  function renderGrid() {
    var grid = $('grid');
    $('month-title').textContent = MONTHS_EN[current.month - 1] + ' ' + current.year + ' · ' + current.year + '年' + current.month + '月';
    var html = WEEK_ZH.map(function (w, i) { return '<div class="dow"><span class="dow-en">' + WEEK_EN[i].slice(0, 3) + ' </span>' + w + '</div>'; }).join('');
    var first = { year: current.year, month: current.month, day: 1 };
    var lead = new Date(utc(first)).getUTCDay();
    for (var i = 0; i < lead; i++) html += '<div></div>';
    var today = iso(todayLocal());
    for (var day = 1; day <= 31; day++) {
      var g = { year: current.year, month: current.month, day: day };
      if (addDays(first, day - 1).month !== current.month) break;
      var label = '', cls = [];
      try {
        var l = L.toLunar(g.year, g.month, g.day);
        if (l.festival) { label = l.festival.zh; cls.push('fest'); }
        else if (l.day === 1) { label = l.text.month; cls.push('first'); }
        else label = l.text.day;
      } catch (e) { label = '—'; }
      if (day === current.day) cls.push('sel');
      if (iso(g) === today) cls.push('today');
      html += '<button type="button" class="' + cls.join(' ') + '" data-d="' + iso(g) + '" aria-label="' + iso(g) + ' ' + esc(label) + '">' +
        '<span class="g">' + day + '</span><span class="l">' + esc(label) + '</span></button>';
    }
    grid.innerHTML = html;
  }

  function setDate(d, push) {
    current = d;
    $('gdate').value = iso(d);
    renderResult();
    renderGrid();
    if (push !== false) history.replaceState(null, '', '#' + iso(d));
  }

  // Reverse converter
  function fillMonths() {
    var y = +$('ly').value, sel = $('lm'), prev = sel.value;
    sel.innerHTML = '';
    if (!(y >= L.range.firstLunarYear && y <= L.range.lastLunarYear)) return;
    L.monthsOf(y).forEach(function (m) {
      var o = document.createElement('option');
      o.value = m.month + (m.leap ? 'L' : '');
      o.textContent = L.chineseMonth(m.month, m.leap) + ' (' + (m.leap ? 'leap ' : '') + m.month + ')';
      sel.appendChild(o);
    });
    if ([].some.call(sel.options, function (o) { return o.value === prev; })) sel.value = prev;
    fillDays();
  }
  function fillDays() {
    var y = +$('ly').value, v = $('lm').value, sel = $('ld'), prev = sel.value;
    var m = L.monthsOf(y).filter(function (x) { return x.month + (x.leap ? 'L' : '') === v; })[0];
    sel.innerHTML = '';
    for (var i = 1; i <= (m ? m.days : 30); i++) {
      var o = document.createElement('option');
      o.value = i; o.textContent = L.chineseDay(i) + ' (' + i + ')';
      sel.appendChild(o);
    }
    if (prev && +prev <= sel.options.length) sel.value = prev;
  }

  $('gdate').addEventListener('change', function () { if (this.value) setDate(parseIso(this.value)); });
  $('prev').addEventListener('click', function () { setDate(addDays(current, -1)); });
  $('next').addEventListener('click', function () { setDate(addDays(current, 1)); });
  $('today').addEventListener('click', function () { setDate(todayLocal()); });
  $('grid').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-d]');
    if (b) setDate(parseIso(b.getAttribute('data-d')));
  });
  $('ly').addEventListener('input', fillMonths);
  $('lm').addEventListener('change', fillDays);
  $('rev').addEventListener('submit', function (e) {
    e.preventDefault();
    var v = $('lm').value;
    try {
      var g = L.toGregorian(+$('ly').value, parseInt(v, 10), +$('ld').value, /L$/.test(v));
      var l = L.toLunar(g.year, g.month, g.day);
      $('rev-out').innerHTML = esc(l.text.full) + ' = <strong>' + WEEK_EN[l.weekday] + ', ' + g.day + ' ' + MONTHS_EN[g.month - 1] + ' ' + g.year + '</strong> ' +
        '<button type="button" id="show">Show</button>';
      $('show').onclick = function () { setDate(g); window.scrollTo({ top: 0, behavior: 'smooth' }); };
    } catch (err) { $('rev-out').innerHTML = '<span class="error">' + esc(err.message) + '</span>'; }
  });

  var fromHash = /^#(\d{4}-\d{2}-\d{2})$/.exec(location.hash);
  var start = fromHash ? parseIso(fromHash[1]) : todayLocal();
  try { L.toLunar(start.year, start.month, start.day); } catch (e) { start = todayLocal(); }
  setDate(start, false);
  var lt = L.toLunar(current.year, current.month, current.day);
  $('ly').value = lt.year;
  fillMonths();
  $('lm').value = lt.month + (lt.isLeapMonth ? 'L' : '');
  fillDays();
  $('ld').value = lt.day;

  // Installable app: offline cache and the Android/desktop install button
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
  }
  var installEvt = null;
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); installEvt = e; $('install').hidden = false; });
  window.addEventListener('appinstalled', function () { $('install').hidden = true; });
  $('install').addEventListener('click', function () {
    if (!installEvt) return;
    installEvt.prompt();
    installEvt.userChoice.finally(function () { installEvt = null; $('install').hidden = true; });
  });
})();
