/* Notion CRM Setup Planner — OS Dashboard HQ (osdashboardhq.com). Plain JS, no dependencies, no network requests.
   Everything runs in the browser: nothing a visitor enters leaves the page. The CSV is made locally (Blob, UTF-8 with BOM).
   Mounts into any element with class "osd-tool-crm-planner" (GL strips data-* and id). Pure helpers on window.OSDCRM for tests. */
(function () {
  'use strict';
  var CHECKED = 'Nov 2026';
  var FIELDS = [
    { key: 'company', label: 'Company', type: 'Text', sample: ['Example Co', 'Sample Studio'] },
    { key: 'email', label: 'Email', type: 'Email', sample: ['jane@example.com', 'sam@example.com'] },
    { key: 'phone', label: 'Phone', type: 'Phone', sample: ['555-0100', '555-0101'] },
    { key: 'value', label: 'Deal value', type: 'Number', sample: ['1200', '4500'] },
    { key: 'close', label: 'Expected close', type: 'Date', sample: ['01/15/2027', '02/01/2027'] },
    { key: 'follow', label: 'Next follow-up', type: 'Date', sample: ['12/10/2026', '12/12/2026'] },
    { key: 'source', label: 'Lead source', type: 'Select', sample: ['Referral', 'Website'] },
    { key: 'owner', label: 'Owner', type: 'Person', sample: ['', ''] },
    { key: 'prob', label: 'Probability (%)', type: 'Number', sample: ['50', '25'] },
    { key: 'notes', label: 'Notes', type: 'Text', sample: ['Sample row: delete after import', 'Sample row: delete after import'] }
  ];
  var PRESETS = {
    freelancer: { label: 'Freelancer', stages: ['Lead', 'Contacted', 'Proposal sent', 'Won', 'Lost'], fields: ['company', 'email', 'value', 'follow', 'source', 'notes'] },
    agency: { label: 'Agency', stages: ['Lead', 'Discovery call', 'Proposal', 'Negotiation', 'Won', 'Lost'], fields: ['company', 'email', 'value', 'close', 'follow', 'source', 'owner', 'notes'] },
    consultant: { label: 'Consultant', stages: ['Inquiry', 'Intro call', 'Scoping', 'Proposal', 'Signed', 'Lost'], fields: ['company', 'email', 'phone', 'value', 'close', 'follow', 'notes'] },
    saas: { label: 'SaaS or online business', stages: ['Lead', 'Demo booked', 'Trial', 'Negotiation', 'Customer', 'Churned'], fields: ['company', 'email', 'value', 'close', 'source', 'owner', 'prob', 'notes'] },
    custom: { label: 'Custom', stages: ['New', 'In progress', 'Won', 'Lost'], fields: ['company', 'email', 'notes'] }
  };
  function clean(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim().slice(0, 60); }
  function stagesFrom(list) {
    var out = [], seen = {};
    (list || []).forEach(function (s) { s = clean(s); var k = s.toLowerCase(); if (s && !seen[k]) { seen[k] = 1; out.push(s); } });
    return out.slice(0, 12);
  }
  function buildSchema(stages, fieldKeys) {
    stages = stagesFrom(stages);
    var props = [{ name: 'Name', type: 'Title', note: 'The person or deal' },
                 { name: 'Stage', type: 'Select', note: 'Options: ' + stages.join(', ') }];
    FIELDS.forEach(function (f) { if (fieldKeys.indexOf(f.key) >= 0) props.push({ name: f.label, type: f.type, note: '' }); });
    return { stages: stages, props: props };
  }
  function csvCell(v) { v = String(v == null ? '' : v); return /[",\r\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }
  function toCSV(stages, fieldKeys) {
    var sc = buildSchema(stages, fieldKeys), fs = FIELDS.filter(function (f) { return fieldKeys.indexOf(f.key) >= 0; });
    var head = ['Name', 'Stage'].concat(fs.map(function (f) { return f.label; }));
    var names = ['Jane Example', 'Sample Client'];
    var rows = [head];
    for (var i = 0; i < 2; i++) {
      var st = sc.stages[Math.min(i, sc.stages.length - 1)] || '';
      rows.push([names[i], st].concat(fs.map(function (f) { return f.sample[i]; })));
    }
    return rows.map(function (r) { return r.map(csvCell).join(','); }).join('\r\n') + '\r\n';
  }
  function views(stages, fieldKeys) {
    var v = ['Board view grouped by Stage (your pipeline).'];
    if (fieldKeys.indexOf('follow') >= 0) v.push('Table "Follow up this week": filter Next follow-up is within the next week, sorted by date.');
    if (fieldKeys.indexOf('value') >= 0) v.push('Table "Open deals by value": filter Stage is not ' + (stages[stages.length - 1] || 'Lost') + ', sorted by Deal value, descending.');
    if (fieldKeys.indexOf('close') >= 0) v.push('Calendar view by Expected close.');
    return v;
  }
  window.OSDCRM = { PRESETS: PRESETS, FIELDS: FIELDS, buildSchema: buildSchema, toCSV: toCSV, csvCell: csvCell, views: views, stagesFrom: stagesFrom };

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function mount(root) {
    if (root.getAttribute('aria-busy') === 'false' && root.querySelector('.osdt')) return;
    var state = { preset: 'freelancer', stages: PRESETS.freelancer.stages.slice(), fields: PRESETS.freelancer.fields.slice() };
    root.innerHTML = '';
    var w = document.createElement('div'); w.className = 'osdt'; root.appendChild(w);
    function render() {
      var sc = buildSchema(state.stages, state.fields);
      var h = '<div class="osdt-step"><h3>1. Start from</h3><div class="osdt-chips" role="radiogroup" aria-label="Start from">' +
        Object.keys(PRESETS).map(function (k) { return '<button type="button" role="radio" aria-checked="' + (k === state.preset) + '" data-p="' + k + '" class="osdt-chip' + (k === state.preset ? ' on' : '') + '">' + esc(PRESETS[k].label) + '</button>'; }).join('') + '</div></div>';
      h += '<div class="osdt-step"><h3>2. Your sales stages</h3><p class="osdt-hint">In order, first to last. Up to 12.</p><ol class="osdt-stages">' +
        state.stages.map(function (s, i) { return '<li><input type="text" maxlength="60" aria-label="Stage ' + (i + 1) + '" value="' + esc(s) + '" data-i="' + i + '"><button type="button" class="osdt-x" data-del="' + i + '" aria-label="Remove stage ' + (i + 1) + '">×</button></li>'; }).join('') +
        '</ol>' + (state.stages.length < 12 ? '<button type="button" class="osdt-add">+ Add a stage</button>' : '') + '</div>';
      h += '<div class="osdt-step"><h3>3. What to track</h3><div class="osdt-fields">' +
        FIELDS.map(function (f) { return '<label><input type="checkbox" data-f="' + f.key + '"' + (state.fields.indexOf(f.key) >= 0 ? ' checked' : '') + '> ' + esc(f.label) + '</label>'; }).join('') + '</div></div>';
      h += '<div class="osdt-out" aria-live="polite"><h3>Your Notion CRM database</h3><div class="osdt-tw"><table><thead><tr><th>Property</th><th>Notion type</th><th>Notes</th></tr></thead><tbody>' +
        sc.props.map(function (p) { return '<tr><td>' + esc(p.name) + '</td><td>' + esc(p.type) + '</td><td>' + esc(p.note) + '</td></tr>'; }).join('') + '</tbody></table></div>' +
        '<p><button type="button" class="osdt-dl"' + (sc.stages.length ? '' : ' disabled') + '>Download the CSV</button> <span class="osdt-hint">Two sample rows are included. Delete them after import.</span></p>' +
        '<h3>Views to create</h3><ul>' + views(sc.stages, state.fields).map(function (v) { return '<li>' + esc(v) + '</li>'; }).join('') + '</ul>' +
        '<h3>After you import</h3><ol><li>In Notion, go to Settings → Import → CSV (or type /csv on a page) and choose the file.</li>' +
        '<li>Map each column to a property type as in the table above. Columns with mixed data may come in as Text; change Stage to Select and the dates to Date.</li>' +
        '<li>Check that the Stage options match your stages, in order, and delete the two sample rows.</li>' +
        '<li>Create the views above. Already have a database? Use “Merge with CSV” from its ••• menu instead; it adds rows and doesn’t change existing ones.</li></ol>' +
        '<p class="osdt-hint">Steps checked against Notion’s import help, ' + CHECKED + '. Notion’s menus can change.</p></div>';
      w.innerHTML = h;
    }
    w.addEventListener('click', function (e) {
      var t = e.target;
      if (t.dataset.p) { state.preset = t.dataset.p; state.stages = PRESETS[t.dataset.p].stages.slice(); state.fields = PRESETS[t.dataset.p].fields.slice(); render(); w.querySelector('.osdt-chip.on').focus(); }
      else if (t.dataset.del != null) { state.stages.splice(+t.dataset.del, 1); state.preset = 'custom'; render(); }
      else if (t.classList.contains('osdt-add')) { state.stages.push('New stage'); state.preset = 'custom'; render(); var ins = w.querySelectorAll('.osdt-stages input'); ins[ins.length - 1].select(); }
      else if (t.classList.contains('osdt-dl')) {
        var blob = new Blob(['﻿' + toCSV(state.stages, state.fields)], { type: 'text/csv;charset=utf-8' });
        var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'notion-crm.csv'; document.body.appendChild(a); a.click();
        setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
      }
    });
    w.addEventListener('change', function (e) {
      var t = e.target;
      if (t.dataset.f) { var i = state.fields.indexOf(t.dataset.f); if (t.checked && i < 0) state.fields.push(t.dataset.f); if (!t.checked && i >= 0) state.fields.splice(i, 1);
        state.fields.sort(function (a, b) { return FIELDS.map(function (f) { return f.key; }).indexOf(a) - FIELDS.map(function (f) { return f.key; }).indexOf(b); }); render(); }
      else if (t.dataset.i != null) { state.stages[+t.dataset.i] = clean(t.value); state.preset = 'custom'; render(); }
    });
    render(); root.setAttribute('aria-busy', 'false');
  }
  function run() { document.querySelectorAll('.osd-tool-crm-planner').forEach(mount); }
  window.OSDCRM.mount = mount; window.OSDCRM.run = run;
  run();
})();
