/* Notion Habit Tracker Builder - OS Dashboard HQ (osdashboardhq.com). Built by scripts/t6_build_habit.py (Dec 2026).
   Plain JS, no dependencies, no network requests: nothing a visitor enters leaves the page. The CSV is made locally (Blob, UTF-8 with BOM).
   Mounts into elements with class "osd-tool-habit-builder" (GL strips data-* and id). Pure helpers on window.OSDHABIT for tests. */
(function () {
  'use strict';
  var READY = [{"slug": "habit-tracker", "title": "Habit Tracker", "price": "Pay what you want", "why": "A plain checklist for daily habits and routines."}, {"slug": "minimalist-notion-habit-tracker", "title": "Minimalist Notion Habit Tracker", "price": "Pay what you want", "why": "A minimal tracker, with a tutorial showing how it’s built."}, {"slug": "dynamic-habit-tracker", "title": "Dynamic Habit Tracker", "price": "Pay what you want", "why": "Shows your progress as charts, with a video walkthrough."}, {"slug": "habit-tracker-pro", "title": "Habit Tracker Pro (Habit Core)", "price": "Paid", "why": "Charts, a Focus view for today and a layout made for phones."}];
  var CHIPS = ['Read', 'Exercise', 'Walk', 'Journal', 'Study', 'Drink water', 'No phone after 10 pm', 'Bed by 11', 'Practice an instrument', 'Tidy for 10 minutes'];
  var MAX = 10, RESERVED = ['day', 'date', 'done', 'progress'];
  var MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  /* habit names: trimmed, max 40 chars, no double quotes or backslashes (they would break prop("...") in a formula) */
  function cleanName(s) { return String(s == null ? '' : s).replace(/["\\]/g, '').replace(/\s+/g, ' ').trim().slice(0, 40); }
  function habitsFrom(list) {
    var out = [], seen = {};
    (list || []).forEach(function (s) { s = cleanName(s); var k = s.toLowerCase(); if (s && !seen[k] && RESERVED.indexOf(k) < 0) { seen[k] = 1; out.push(s); } });
    return out.slice(0, MAX);
  }
  function daysIn(y, m) { return new Date(y, m + 1, 0).getDate(); }   /* m is 0-11 */
  function monthsFrom(d) { var out = []; for (var i = 0; i < 4; i++) { var x = new Date(d.getFullYear(), d.getMonth() + i, 1); out.push({ y: x.getFullYear(), m: x.getMonth(), label: MON[x.getMonth()] + ' ' + x.getFullYear() }); } return out; }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function formulas(habits) {
    habits = habitsFrom(habits);
    var done = habits.map(function (h) { return 'toNumber(prop("' + h + '"))'; }).join(' + ');
    return { done: done, progress: habits.length ? 'round(prop("Done") / ' + habits.length + ' * 100) / 100' : '' };
  }
  function csvCell(v) { v = String(v == null ? '' : v); return /[",\r\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }
  function toCSV(habits, y, m) {
    habits = habitsFrom(habits);
    var rows = [['Day', 'Date'].concat(habits)], n = daysIn(y, m);
    for (var d = 1; d <= n; d++) {
      var dt = new Date(y, m, d);
      rows.push([MON[m].slice(0, 3) + ' ' + d + ' (' + DOW[dt.getDay()] + ')', pad(m + 1) + '/' + pad(d) + '/' + y].concat(habits.map(function () { return ''; })));
    }
    return rows.map(function (r) { return r.map(csvCell).join(','); }).join('\r\n') + '\r\n';
  }
  function schema(habits) {
    habits = habitsFrom(habits);
    return [{ name: 'Day', type: 'Title', note: 'One row per day, such as "Dec 1 (Tue)"' }, { name: 'Date', type: 'Date', note: 'Change to Date after import' }]
      .concat(habits.map(function (h) { return { name: h, type: 'Checkbox', note: 'Change to Checkbox after import' }; }))
      .concat(habits.length ? [{ name: 'Done', type: 'Formula', note: 'Counts the habits checked that day' }, { name: 'Progress', type: 'Formula', note: 'Share of habits done; set its number format to Percent' }] : []);
  }
  window.OSDHABIT = { CHIPS: CHIPS, MAX: MAX, READY: READY, cleanName: cleanName, habitsFrom: habitsFrom, daysIn: daysIn, monthsFrom: monthsFrom, formulas: formulas, csvCell: csvCell, toCSV: toCSV, schema: schema };

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function mount(root) {
    root.setAttribute('data-clarity-mask', 'true'); root.setAttribute('data-tool', 'habit-builder');
    if (root.getAttribute('aria-busy') === 'false' && root.querySelector('.osdh')) return;
    var months = monthsFrom(new Date());
    var st = { habits: ['Read', 'Exercise', 'Journal'], month: 0, msg: '' };
    root.innerHTML = ''; var w = document.createElement('div'); w.className = 'osdt osdh'; root.appendChild(w);
    function render(focusSel) {
      var hs = habitsFrom(st.habits), f = formulas(hs), mo = months[st.month], full = hs.length >= MAX;
      var h = '<div class="osdt-step"><h3>1. Pick your habits</h3><p class="osdt-hint">Up to ' + MAX + '. Tap to add or remove.</p><div class="osdt-chips">' +
        CHIPS.map(function (c) { var on = hs.indexOf(c) >= 0; return '<button type="button" class="osdt-chip' + (on ? ' on' : '') + '" aria-pressed="' + on + '" data-c="' + esc(c) + '"' + (!on && full ? ' disabled' : '') + '>' + esc(c) + '</button>'; }).join('') + '</div>' +
        '<div class="osdh-add"><label for="osdh-new" class="osdh-l">Add your own</label><div class="osdh-row"><input id="osdh-new" type="text" maxlength="40" placeholder="For example: Stretch"' + (full ? ' disabled' : '') + '><button type="button" class="osdt-add osdh-addb"' + (full ? ' disabled' : '') + '>Add</button></div>' +
        '<p class="osdt-hint" role="status">' + esc(st.msg) + '</p></div>';
      var own = hs.filter(function (x) { return CHIPS.indexOf(x) < 0; });
      if (own.length) h += '<ul class="osdh-own">' + own.map(function (x) { return '<li>' + esc(x) + ' <button type="button" class="osdt-x" data-rm="' + esc(x) + '" aria-label="Remove ' + esc(x) + '">×</button></li>'; }).join('') + '</ul>';
      h += '</div><div class="osdt-step"><h3>2. Pick the month</h3><div class="osdt-chips">' + months.map(function (x, i) {
        return '<button type="button" class="osdt-chip' + (i === st.month ? ' on' : '') + '" aria-pressed="' + (i === st.month) + '" data-m="' + i + '">' + esc(x.label) + '</button>'; }).join('') + '</div></div>';
      h += '<div class="osdt-out" aria-live="polite"><h3>Your Notion habit tracker</h3>';
      if (!hs.length) h += '<p class="osdt-hint">Pick at least one habit to see your database.</p>';
      else {
        h += '<div class="osdt-tw"><table><thead><tr><th>Property</th><th>Notion type</th><th>Notes</th></tr></thead><tbody>' +
          schema(hs).map(function (p) { return '<tr><td>' + esc(p.name) + '</td><td>' + esc(p.type) + '</td><td>' + esc(p.note) + '</td></tr>'; }).join('') + '</tbody></table></div>' +
          '<p><button type="button" class="osdt-dl">Download the CSV</button> <span class="osdt-hint">' + daysIn(mo.y, mo.m) + ' rows, one per day of ' + esc(mo.label) + '.</span></p>' +
          '<h3>Formulas to paste</h3><p class="osdh-fl">Done</p><pre class="osdh-code" tabindex="0">' + esc(f.done) + '</pre><button type="button" class="osdt-add osdh-copy" data-copy="done">Copy</button>' +
          '<p class="osdh-fl">Progress</p><pre class="osdh-code" tabindex="0">' + esc(f.progress) + '</pre><button type="button" class="osdt-add osdh-copy" data-copy="progress">Copy</button>' +
          '<h3>After you import</h3><ol><li>In Notion, go to Settings → Import → CSV (or type /csv on a page) and choose the file.</li>' +
          '<li>Notion brings the columns in as text. Change Date to Date and each habit column to Checkbox.</li>' +
          '<li>Add a Formula property named Done and paste the Done formula. Add one named Progress, paste its formula and set the number format to Percent.</li>' +
          '<li>Create the views below, then tick habits as you go.</li></ol>' +
          '<h3>Views to create</h3><ul><li>Table “This week”: filter Date is within this week, sorted by Date.</li><li>Calendar view by Date.</li>' +
          '<li>Table “Not finished”: filter Progress is less than 100% and Date is on or before today.</li></ul>' +
          '<p class="osdt-hint">Streaks need a rollup across rows, so this layout doesn’t count them. Notion’s menus can change.</p>';
      }
      h += '<h3>Prefer ready-made?</h3><ul class="osdh-ready">' + READY.map(function (r) { return '<li><a href="/' + r.slug + '">' + esc(r.title) + '</a> (' + esc(r.price) + '): ' + esc(r.why) + '</li>'; }).join('') +
        '</ul><p class="osdt-hint">More free options: <a href="/page/is-there-a-free-notion-habit-tracker-template">Is there a free Notion habit tracker template?</a></p></div>';
      w.innerHTML = h;
      if (focusSel) { var el = w.querySelector(focusSel); if (el) el.focus(); }
    }
    function addOwn() {
      var inp = w.querySelector('#osdh-new'), raw = inp ? inp.value : '', name = cleanName(raw), k = name.toLowerCase();
      if (!name) st.msg = 'Type a habit name first.';
      else if (RESERVED.indexOf(k) >= 0) st.msg = '“' + name + '” is used by the tracker itself. Try another name.';
      else if (habitsFrom(st.habits).map(function (x) { return x.toLowerCase(); }).indexOf(k) >= 0) st.msg = '“' + name + '” is already on your list.';
      else if (habitsFrom(st.habits).length >= MAX) st.msg = 'You have ' + MAX + ' habits, the most this tool makes.';
      else { st.habits.push(name); st.msg = 'Added “' + name + '”.'; }
      render('#osdh-new');
    }
    w.addEventListener('click', function (e) {
      var t = e.target.closest ? e.target.closest('button') : null; if (!t) return;
      if (t.dataset.c) { var i = st.habits.indexOf(t.dataset.c); if (i >= 0) st.habits.splice(i, 1); else if (habitsFrom(st.habits).length < MAX) st.habits.push(t.dataset.c); st.msg = ''; render('[data-c="' + t.dataset.c.replace(/"/g, '') + '"]'); }
      else if (t.dataset.rm) { st.habits = st.habits.filter(function (x) { return cleanName(x) !== t.dataset.rm; }); st.msg = 'Removed “' + t.dataset.rm + '”.'; render('#osdh-new'); }
      else if (t.dataset.m != null) { st.month = +t.dataset.m; render('[data-m="' + st.month + '"]'); }
      else if (t.classList.contains('osdh-addb')) addOwn();
      else if (t.dataset.copy) {
        var txt = formulas(st.habits)[t.dataset.copy];
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function () { t.textContent = 'Copied'; }, function () { t.textContent = 'Select and copy'; });
        else t.textContent = 'Select and copy';
      }
      else if (t.classList.contains('osdt-dl')) {
        var mo = months[st.month], blob = new Blob(['\ufeff' + toCSV(st.habits, mo.y, mo.m)], { type: 'text/csv;charset=utf-8' });
        var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'notion-habit-tracker-' + mo.y + '-' + pad(mo.m + 1) + '.csv'; document.body.appendChild(a); a.click();
        setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
      }
    });
    w.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.id === 'osdh-new') { e.preventDefault(); addOwn(); } });
    render(); root.setAttribute('aria-busy', 'false');
  }
  function run() { document.querySelectorAll('.osd-tool-habit-builder').forEach(mount); }
  window.OSDHABIT.mount = mount; window.OSDHABIT.run = run;
  run();
})();
