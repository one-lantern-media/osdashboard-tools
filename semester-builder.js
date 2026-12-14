/* Notion Semester Planner Builder - OS Dashboard HQ (osdashboardhq.com). Built by scripts/t8_build_semester.py (Dec 2026).
   Plain JS, no dependencies, no network requests: nothing a visitor enters leaves the page. The CSV is made locally (Blob, UTF-8 with BOM).
   Mounts into elements with class "osd-tool-semester-builder" (GL strips data-* and id). Pure helpers on window.OSDSEM for tests.
   Dates are calendar dates (year, month, day) built with new Date(y, m, d): no millisecond maths, so daylight-saving changes can't shift a day. */
(function () {
  'use strict';
  var READY = [{"slug": "notion-student-dashboard-easlo", "title": "Notion Student Dashboard (Easlo)", "price": "Free", "why": "Courses, assignments and exams, notes and an upcoming-work view."}, {"slug": "student-os", "title": "Student OS", "price": "Pay what you want, from $0", "why": "Classes, assignments, exams and notes in one free dashboard."}, {"slug": "notion-study-scheduler-basic", "title": "Notion Study Scheduler (Basic)", "price": "Pay what you want, from $0", "why": "A minimal class and assignment calendar with a weekly plan."}, {"slug": "student-planner", "title": "Student Planner", "price": "Pay what you want, from $0", "why": "Subjects, a class schedule, weekly to-dos and school documents."}], CHECKED = "14 Dec 2026", FORMULA = "if(prop(\"Done\"), \"Done\", if(empty(prop(\"Due\")), \"\", if(dateBetween(prop(\"Due\"), today(), \"days\") < 0, \"Overdue\", if(dateBetween(prop(\"Due\"), today(), \"days\") == 0, \"Today\", if(dateBetween(prop(\"Due\"), today(), \"days\") == 1, \"1 day\", format(dateBetween(prop(\"Due\"), today(), \"days\")) + \" days\")))))", GRADES = "This tool doesn’t work out grades. A weighted grade needs a separate Courses database linked to this one with relations and rollups, which a single CSV can’t set up. The Weight % column keeps the numbers ready if you build that later.", TIMES = "Class meeting times aren’t included: they repeat on a timetable rather than fall due, so they fit better in a calendar of their own.";
  var MAX_COURSES = 8, MAX_RULES = 6, MAX_ITEMS = 60, MAX_WEEKS = 26, MAX_ROWS = 300;
  var TYPES = ['Homework', 'Reading', 'Essay', 'Project', 'Lab', 'Quiz', 'Exam'];
  var DOW = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function day(y, m, d) { return new Date(y, m, d); }
  function addDays(dt, n) { return new Date(dt.getFullYear(), dt.getMonth(), dt.getDate() + n); }      /* calendar maths (B1) */
  function parseISO(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || '')); if (!m) return null;
    var dt = day(+m[1], +m[2] - 1, +m[3]); return dt.getMonth() === +m[2] - 1 && dt.getDate() === +m[3] ? dt : null;
  }
  function iso(dt) { return dt.getFullYear() + '-' + pad(dt.getMonth() + 1) + '-' + pad(dt.getDate()); }
  function us(dt) { return pad(dt.getMonth() + 1) + '/' + pad(dt.getDate()) + '/' + dt.getFullYear(); }
  function short(dt) { return MON[dt.getMonth()] + ' ' + dt.getDate(); }
  /* whole days from a to b, counted on the calendar (UTC of each date's y/m/d, so a 23- or 25-hour day still counts as 1) */
  function daysBetween(a, b) { return Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 864e5); }
  function nextMonday(today) { var n = (8 - today.getDay()) % 7; return addDays(today, n === 0 ? 7 : n); }
  function defaults(today) { var s = nextMonday(today); return { start: s, end: addDays(s, 15 * 7 - 3) }; }
  function rangeError(start, end) {
    if (!start || !end) return 'Pick a start date and an end date.';
    if (daysBetween(start, end) < 0) return 'The end date is before the start date.';
    if (daysBetween(start, end) >= MAX_WEEKS * 7) return 'That is longer than ' + MAX_WEEKS + ' weeks. Pick an end date closer to the start.';
    return '';
  }
  function weekNo(start, dt) { return Math.floor(daysBetween(start, dt) / 7) + 1; }
  function weeks(start, end) { return weekNo(start, end); }
  /* names: trimmed, single spaces, no double quotes or backslashes, capped */
  function cleanName(s, max) { return String(s == null ? '' : s).replace(/[\u0000-\u001f"\\]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max || 40); }
  function coursesFrom(list) {
    var out = [], seen = {};
    (list || []).forEach(function (s) { s = cleanName(s, 40); var k = s.toLowerCase(); if (s && !seen[k]) { seen[k] = 1; out.push(s); } });
    return out.slice(0, MAX_COURSES);
  }
  /* every <dow> from start to end, inclusive; steps with setDate-style +7 calendar days (B1) */
  function expandRule(rule, start, end) {
    var out = [], d = addDays(start, (rule.dow - start.getDay() + 7) % 7);
    while (daysBetween(d, end) >= 0) { out.push(d); d = addDays(d, 7); }
    return out;
  }
  /* all rows, sorted by Due, then course, then name; one-offs outside the semester are left out and counted */
  function buildItems(st) {
    var courses = coursesFrom(st.courses), lc = courses.map(function (c) { return c.toLowerCase(); }), rows = [], outside = 0;
    function course(c) { var i = lc.indexOf(String(c || '').toLowerCase()); return i < 0 ? null : courses[i]; }
    if (rangeError(st.start, st.end)) return { rows: [], outside: 0, capped: false };
    (st.rules || []).slice(0, MAX_RULES).forEach(function (r) {
      var c = course(r.course), n = cleanName(r.name, 60); if (!c || !n || TYPES.indexOf(r.type) < 0) return;
      expandRule(r, st.start, st.end).forEach(function (d) { rows.push({ name: n, course: c, type: r.type, due: d, weight: null }); });
    });
    (st.items || []).slice(0, MAX_ITEMS).forEach(function (x) {
      var c = course(x.course), n = cleanName(x.name, 60), d = x.due instanceof Date ? x.due : parseISO(x.due); if (!c || !n || !d || TYPES.indexOf(x.type) < 0) return;
      if (daysBetween(st.start, d) < 0 || daysBetween(d, st.end) < 0) { outside++; return; }
      var w = x.weight === '' || x.weight == null ? null : Number(x.weight);
      rows.push({ name: n, course: c, type: x.type, due: d, weight: isFinite(w) && w >= 0 && w <= 100 ? w : null });
    });
    rows.sort(function (a, b) { return daysBetween(b.due, a.due) || (a.course < b.course ? -1 : a.course > b.course ? 1 : 0) || (a.name < b.name ? -1 : a.name > b.name ? 1 : 0); });
    rows.forEach(function (r) { r.week = weekNo(st.start, r.due); });
    return { rows: rows.slice(0, MAX_ROWS), outside: outside, capped: rows.length > MAX_ROWS };
  }
  /* CSV cells: quoted when needed; text that a spreadsheet could run as a formula (= + - @, tab, CR) gets a leading apostrophe (B2) */
  function safeText(v) { v = String(v == null ? '' : v); return /^[=+\-@\t\r]/.test(v) ? "'" + v : v; }
  function csvCell(v) { v = String(v == null ? '' : v); return /[",\r\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }
  function toCSV(rows) {
    var out = [['Name', 'Course', 'Type', 'Due', 'Week', 'Weight %', 'Done']];
    rows.forEach(function (r) { out.push([safeText(r.name), safeText(r.course), r.type, us(r.due), 'Week ' + r.week, r.weight == null ? '' : String(r.weight), '']); });
    return out.map(function (r) { return r.map(csvCell).join(','); }).join('\r\n') + '\r\n';
  }
  /* weeks down, courses across; each cell lists that week's items */
  function grid(rows, courses, start, end) {
    var n = weeks(start, end), out = [];
    for (var w = 1; w <= n; w++) out.push({ week: w, from: addDays(start, (w - 1) * 7), cells: courses.map(function () { return []; }) });
    rows.forEach(function (r) { var ci = courses.indexOf(r.course); if (ci >= 0 && out[r.week - 1]) out[r.week - 1].cells[ci].push(r); });
    return out;
  }
  function schema() {
    return [{ name: 'Name', type: 'Title', note: 'What is due, such as "Reading" or "Midterm exam"' },
      { name: 'Course', type: 'Select', note: 'Change to Select after import' }, { name: 'Type', type: 'Select', note: 'Homework, Reading, Essay, Project, Lab, Quiz or Exam' },
      { name: 'Due', type: 'Date', note: 'Change to Date after import' }, { name: 'Week', type: 'Select', note: 'Week 1 is the week your semester starts' },
      { name: 'Weight %', type: 'Number', note: 'Share of the course grade, if you know it' }, { name: 'Done', type: 'Checkbox', note: 'Change to Checkbox after import' },
      { name: 'Days left', type: 'Formula', note: 'Paste the formula below' }];
  }
  window.OSDSEM = { TYPES: TYPES, READY: READY, FORMULA: FORMULA, MAX_COURSES: MAX_COURSES, MAX_RULES: MAX_RULES, MAX_ITEMS: MAX_ITEMS, MAX_WEEKS: MAX_WEEKS,
    parseISO: parseISO, iso: iso, us: us, addDays: addDays, daysBetween: daysBetween, nextMonday: nextMonday, defaults: defaults, rangeError: rangeError,
    weekNo: weekNo, weeks: weeks, cleanName: cleanName, coursesFrom: coursesFrom, expandRule: expandRule, buildItems: buildItems,
    safeText: safeText, csvCell: csvCell, toCSV: toCSV, grid: grid, schema: schema };

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function opts(list, sel) { return list.map(function (v) { return '<option' + (v === sel ? ' selected' : '') + '>' + esc(v) + '</option>'; }).join(''); }
  function mount(root) {
    root.setAttribute('data-clarity-mask', 'true'); root.setAttribute('data-tool', 'semester-builder');
    if (root.getAttribute('aria-busy') === 'false' && root.querySelector('.osds')) return;
    var dft = defaults(new Date());
    var st = { start: dft.start, end: dft.end, courses: ['Biology', 'History'], rules: [{ dow: 1, course: 'Biology', type: 'Reading', name: 'Chapter reading' }],
      items: [{ course: 'History', type: 'Exam', name: 'Midterm exam', due: addDays(dft.start, 7 * 7 + 2), weight: 25 }], msg: '' };
    root.innerHTML = ''; var w = document.createElement('div'); w.className = 'osdt osds'; root.appendChild(w);
    function render(focusSel) {
      var cs = coursesFrom(st.courses), err = rangeError(st.start, st.end), b = buildItems(st), noC = !cs.length;
      var h = '<div class="osdt-step"><h3>1. Semester dates</h3><div class="osds-row">' +
        '<div class="osds-f"><label for="osds-start">First day</label><input id="osds-start" type="date" value="' + (st.start ? iso(st.start) : '') + '"></div>' +
        '<div class="osds-f"><label for="osds-end">Last day</label><input id="osds-end" type="date" value="' + (st.end ? iso(st.end) : '') + '"></div></div>' +
        '<p class="osdt-hint" role="status">' + esc(err || (weeks(st.start, st.end) + ' weeks, starting ' + DOW[st.start.getDay()] + ' ' + short(st.start) + '.')) + '</p></div>';
      h += '<div class="osdt-step"><h3>2. Your courses</h3><p class="osdt-hint">Up to ' + MAX_COURSES + '.</p><ul class="osds-list">' +
        cs.map(function (c) { return '<li><span>' + esc(c) + '</span><button type="button" class="osdt-x" data-rmc="' + esc(c) + '" aria-label="Remove ' + esc(c) + '">×</button></li>'; }).join('') + '</ul>' +
        '<div class="osds-row"><div class="osds-f osds-grow"><label for="osds-course">Add a course</label><input id="osds-course" type="text" maxlength="40" placeholder="For example: Chemistry"' + (cs.length >= MAX_COURSES ? ' disabled' : '') + '></div>' +
        '<button type="button" class="osdt-add osds-addc"' + (cs.length >= MAX_COURSES ? ' disabled' : '') + '>Add course</button></div></div>';
      h += '<div class="osdt-step"><h3>3. Weekly work</h3><p class="osdt-hint">Something due every week, such as a Monday reading. Up to ' + MAX_RULES + '.</p><ul class="osds-list">' +
        st.rules.map(function (r, i) { return '<li><span>' + esc(r.name) + ' (' + esc(r.type) + ') every ' + DOW[r.dow] + ' for ' + esc(r.course) + '</span><button type="button" class="osdt-x" data-rmr="' + i + '" aria-label="Remove ' + esc(r.name) + ' every ' + DOW[r.dow] + '">×</button></li>'; }).join('') + '</ul>' +
        (noC ? '<p class="osdt-hint">Add a course first.</p>' : '<div class="osds-row">' +
        '<div class="osds-f"><label for="osds-rd">Every</label><select id="osds-rd">' + DOW.map(function (d, i) { return '<option value="' + i + '"' + (i === 1 ? ' selected' : '') + '>' + d + '</option>'; }).join('') + '</select></div>' +
        '<div class="osds-f"><label for="osds-rc">Course</label><select id="osds-rc">' + opts(cs) + '</select></div>' +
        '<div class="osds-f"><label for="osds-rt">Type</label><select id="osds-rt">' + opts(TYPES, 'Homework') + '</select></div>' +
        '<div class="osds-f osds-grow"><label for="osds-rn">Name</label><input id="osds-rn" type="text" maxlength="60" placeholder="For example: Problem set"></div>' +
        '<button type="button" class="osdt-add osds-addr"' + (st.rules.length >= MAX_RULES ? ' disabled' : '') + '>Add weekly</button></div>') + '</div>';
      h += '<div class="osdt-step"><h3>4. One-off dates</h3><p class="osdt-hint">Essays, projects and exams from your syllabus. Up to ' + MAX_ITEMS + '.</p><ul class="osds-list">' +
        st.items.map(function (x, i) { return '<li><span>' + esc(x.name) + ' (' + esc(x.type) + ', ' + esc(x.course) + ') due ' + short(x.due) + (x.weight != null && x.weight !== '' ? ', ' + esc(x.weight) + '%' : '') + '</span><button type="button" class="osdt-x" data-rmi="' + i + '" aria-label="Remove ' + esc(x.name) + '">×</button></li>'; }).join('') + '</ul>' +
        (noC ? '<p class="osdt-hint">Add a course first.</p>' : '<div class="osds-row">' +
        '<div class="osds-f"><label for="osds-ic">Course</label><select id="osds-ic">' + opts(cs) + '</select></div>' +
        '<div class="osds-f"><label for="osds-it">Type</label><select id="osds-it">' + opts(TYPES, 'Essay') + '</select></div>' +
        '<div class="osds-f osds-grow"><label for="osds-in">Name</label><input id="osds-in" type="text" maxlength="60" placeholder="For example: Final essay"></div>' +
        '<div class="osds-f"><label for="osds-id">Due</label><input id="osds-id" type="date"></div>' +
        '<div class="osds-f osds-w"><label for="osds-iw">Weight %</label><input id="osds-iw" type="number" min="0" max="100" step="1" inputmode="numeric"></div>' +
        '<button type="button" class="osdt-add osds-addi"' + (st.items.length >= MAX_ITEMS ? ' disabled' : '') + '>Add date</button></div>') +
        '<p class="osdt-hint" role="status">' + esc(st.msg) + '</p></div>';
      h += '<div class="osdt-out" aria-live="polite"><h3>Your semester at a glance</h3>';
      if (err) h += '<p class="osdt-hint">Fix the dates above to see your semester.</p>';
      else if (!cs.length) h += '<p class="osdt-hint">Add at least one course to see your semester.</p>';
      else {
        var gr = grid(b.rows, cs, st.start, st.end);
        h += '<div class="osdt-tw osds-grid" tabindex="0" role="region" aria-label="Semester grid, weeks down and courses across"><table><thead><tr><th>Week</th>' + cs.map(function (c) { return '<th>' + esc(c) + '</th>'; }).join('') + '</tr></thead><tbody>' +
          gr.map(function (r) { return '<tr><th scope="row">Week ' + r.week + '<br><span class="osdt-hint">' + short(r.from) + '</span></th>' + r.cells.map(function (cell) {
            return '<td>' + cell.map(function (x) { return '<div>' + esc(x.type) + ': ' + esc(x.name) + ' <span class="osdt-hint">' + short(x.due) + (x.weight != null ? ', ' + x.weight + '%' : '') + '</span></div>'; }).join('') + '</td>'; }).join('') + '</tr>'; }).join('') +
          '</tbody></table></div>' +
          (b.outside ? '<p class="osdt-hint">' + b.outside + ' one-off date' + (b.outside > 1 ? 's fall' : ' falls') + ' outside your semester dates, so ' + (b.outside > 1 ? 'they are' : 'it is') + ' left out.</p>' : '') +
          (b.capped ? '<p class="osdt-hint">The CSV stops at ' + MAX_ROWS + ' rows.</p>' : '') +
          '<p><button type="button" class="osdt-dl"' + (b.rows.length ? '' : ' disabled') + '>Download the CSV</button> <span class="osdt-hint">' + b.rows.length + ' rows, one per thing that is due.</span></p>' +
          '<h3>Your Notion database</h3><div class="osdt-tw"><table><thead><tr><th>Property</th><th>Notion type</th><th>Notes</th></tr></thead><tbody>' +
          schema().map(function (p) { return '<tr><td>' + esc(p.name) + '</td><td>' + esc(p.type) + '</td><td>' + esc(p.note) + '</td></tr>'; }).join('') + '</tbody></table></div>' +
          '<h3>Days left formula</h3><p class="osdt-hint">Shows Overdue, Today, 1 day or the number of days, and Done once you tick it.</p><pre class="osds-code" tabindex="0">' + esc(FORMULA) + '</pre>' +
          '<button type="button" class="osdt-add osds-copy">Copy</button>' +
          '<h3>After you import</h3><ol><li>In Notion, go to Settings → Import → CSV and choose the file.</li>' +
          '<li>Check the column types: Course, Type and Week as Select, Due as Date, Weight % as Number and Done as Checkbox. You can change a column’s type after import from its column menu.</li>' +
          '<li>Add a Formula property named Days left and paste the formula.</li><li>Create the views below.</li></ol>' +
          '<h3>Views to create</h3><ul><li>Board “Semester grid”: group by Week, sub-group by Course, show Type and Weight %.</li>' +
          '<li>Table “This week”: filter Due is within this week, sorted by Due.</li><li>Board by Course.</li><li>Calendar by Due.</li>' +
          '<li>Table “Exams”: filter Type is Exam.</li><li>Table “Overdue”: filter Done is unchecked and Due is before today.</li></ul>' +
          '<p class="osdt-hint">' + esc(GRADES) + ' ' + esc(TIMES) + ' Notion’s menus can change.</p>';
      }
      h += '<h3>Prefer ready-made?</h3><ul class="osds-ready">' + READY.map(function (r) { return '<li><a href="/' + r.slug + '">' + esc(r.title) + '</a> (' + esc(r.price) + ', when we checked ' + esc(CHECKED) + '): ' + esc(r.why) + '</li>'; }).join('') +
        '</ul><p class="osdt-hint">More options: <a href="/page/best-notion-templates-for-students">Best Notion templates for students</a></p></div>';
      w.innerHTML = h;
      if (focusSel) { var el = w.querySelector(focusSel); if (el) el.focus(); }
    }
    function val(id) { var e = w.querySelector('#' + id); return e ? e.value : ''; }
    function addCourse() {
      var n = cleanName(val('osds-course'), 40), cs = coursesFrom(st.courses);
      if (!n) st.msg = 'Type a course name first.';
      else if (cs.map(function (c) { return c.toLowerCase(); }).indexOf(n.toLowerCase()) >= 0) st.msg = '“' + n + '” is already on your list.';
      else if (cs.length >= MAX_COURSES) st.msg = 'You have ' + MAX_COURSES + ' courses, the most this tool makes.';
      else { st.courses.push(n); st.msg = 'Added “' + n + '”.'; }
      render('#osds-course');
    }
    function addRule() {
      var n = cleanName(val('osds-rn'), 60);
      if (!n) st.msg = 'Give the weekly work a name.';
      else if (st.rules.length >= MAX_RULES) st.msg = 'You have ' + MAX_RULES + ' weekly items, the most this tool makes.';
      else { st.rules.push({ dow: +val('osds-rd'), course: val('osds-rc'), type: val('osds-rt'), name: n }); st.msg = 'Added “' + n + '” every ' + DOW[+val('osds-rd')] + '.'; }
      render('#osds-rn');
    }
    function addItem() {
      var n = cleanName(val('osds-in'), 60), d = parseISO(val('osds-id')), wt = val('osds-iw');
      if (!n) st.msg = 'Give the date a name.';
      else if (!d) st.msg = 'Pick the due date.';
      else if (wt !== '' && !(Number(wt) >= 0 && Number(wt) <= 100)) st.msg = 'Weight % should be between 0 and 100.';
      else if (st.items.length >= MAX_ITEMS) st.msg = 'You have ' + MAX_ITEMS + ' dates, the most this tool makes.';
      else { st.items.push({ course: val('osds-ic'), type: val('osds-it'), name: n, due: d, weight: wt === '' ? null : Number(wt) }); st.msg = 'Added “' + n + '”.'; }
      render('#osds-in');
    }
    w.addEventListener('change', function (e) {
      if (e.target.id === 'osds-start' || e.target.id === 'osds-end') { var d = parseISO(e.target.value); if (e.target.id === 'osds-start') st.start = d; else st.end = d; render('#' + e.target.id); }
    });
    w.addEventListener('click', function (e) {
      var t = e.target.closest ? e.target.closest('button') : null; if (!t) return;
      if (t.dataset.rmc) { st.courses = st.courses.filter(function (c) { return cleanName(c, 40) !== t.dataset.rmc; }); st.msg = 'Removed “' + t.dataset.rmc + '”.'; render('#osds-course'); }
      else if (t.dataset.rmr != null) { st.rules.splice(+t.dataset.rmr, 1); st.msg = 'Removed a weekly item.'; render('#osds-rn'); }
      else if (t.dataset.rmi != null) { st.items.splice(+t.dataset.rmi, 1); st.msg = 'Removed a date.'; render('#osds-in'); }
      else if (t.classList.contains('osds-addc')) addCourse();
      else if (t.classList.contains('osds-addr')) addRule();
      else if (t.classList.contains('osds-addi')) addItem();
      else if (t.classList.contains('osds-copy')) {
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(FORMULA).then(function () { t.textContent = 'Copied'; }, function () { t.textContent = 'Select and copy'; });
        else t.textContent = 'Select and copy';
      }
      else if (t.classList.contains('osdt-dl')) {
        var blob = new Blob(['\ufeff' + toCSV(buildItems(st).rows)], { type: 'text/csv;charset=utf-8' });
        var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'notion-semester-planner-' + iso(st.start) + '.csv'; document.body.appendChild(a); a.click();
        setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
      }
    });
    w.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter') return; var id = e.target.id;
      if (id === 'osds-course') { e.preventDefault(); addCourse(); } else if (id === 'osds-rn') { e.preventDefault(); addRule(); } else if (id === 'osds-in' || id === 'osds-id' || id === 'osds-iw') { e.preventDefault(); addItem(); }
    });
    render(); root.setAttribute('aria-busy', 'false');
  }
  function run() { document.querySelectorAll('.osd-tool-semester-builder').forEach(mount); }
  window.OSDSEM.mount = mount; window.OSDSEM.run = run;
  run();
})();
