/* "Template or custom build?" checker - OS Dashboard HQ (osdashboardhq.com). Built by scripts/t4_build_tvc.py from listing data (Dec 2026).
   Plain JS, no dependencies, no network requests: nothing a visitor clicks is stored or sent. Mounts into elements with class "osd-tool-tv-checker". */
(function () {
  'use strict';
  var NEEDS = [{"id": "life", "label": "My personal life", "hint": "Goals, tasks, habits", "tpl": {"slug": "life-os-dashboard", "title": "Life OS Dashboard", "price": "Paid", "cover": "https://cdn.get-listable.com/user/307/uploads/VMJRBFkvmonACAamk9GcsKwAlMpEYjkeL43kDSH7.jpg", "why": "A polished Life OS with a written guide and videos."}, "start": {"slug": "essential-life-planner", "title": "Essential Life Planner / Ultimate Life OS", "price": "Pay what you want", "cover": "https://cdn.get-listable.com/user/307/uploads/D5ysGPX4J5Me8FTvyaKfsujHoBE9OptLQqSzMaaa.jpg", "why": "Its free tier is a minimal planner you can cut down or grow."}, "guides": [{"url": "/page/setup-life-os-notion-step-by-step", "text": "How to set up a Life OS in Notion"}, {"url": "/page/connect-goals-projects-tasks-in-notion", "text": "How to connect goals to projects and tasks"}]}, {"id": "notes", "label": "My notes and ideas", "hint": "Reading, research, a second brain", "tpl": {"slug": "second-brain-easlo", "title": "Second Brain (Easlo)", "price": "Paid", "cover": "https://cdn.get-listable.com/user/307/uploads/JjB6oaLWqwZH4yP2U1vDTS740Ulu3L4LJgd6aATO.jpg", "why": "Goals, projects, notes and a reading list on one PARA dashboard."}, "start": {"slug": "notion-second-brain", "title": "Notion Second Brain", "price": "Pay what you want", "cover": "https://cdn.get-listable.com/user/307/uploads/p6LAW9t2BClnpRzBxlkg1ENFLpvTx0T6AvZs1FJt.jpg", "why": "A simple, free second brain to trim to fit."}, "guides": [{"url": "/page/notion-life-os-vs-second-brain", "text": "Life OS vs Second Brain: what each one holds"}, {"url": "/page/how-to-simplify-a-notion-dashboard", "text": "How to simplify a Notion dashboard"}]}, {"id": "study", "label": "School or university", "hint": "Classes, assignments, exams", "tpl": {"slug": "acadashboard-2026", "title": "Acadashboard 2026: Notion Student OS", "price": "Paid", "cover": "https://cdn.get-listable.com/user/307/uploads/6sm2Y7GhgemOF8Re9LnNlPe0YrrjXssrZYoyMXbI.jpg", "why": "A full student OS for classes, assignments and exams."}, "start": {"slug": "notion-student-dashboard-easlo", "title": "Notion Student Dashboard (Easlo)", "price": "Free", "cover": "https://cdn.get-listable.com/user/307/uploads/pOMdFfoZFujA2HRcwejdWuCvPGSfWVOirk8g9BKP.jpg", "why": "Free, with courses, assignments, exams and a grade calculator."}, "guides": [{"url": "/page/build-learning-tracker-in-notion", "text": "How to build a learning tracker in Notion"}, {"url": "/page/notion-student-dashboard-features", "text": "What a Notion student dashboard needs"}]}, {"id": "clients", "label": "Clients and sales", "hint": "Leads, deals, projects, invoices", "tpl": {"slug": "notion-freelancer-pack", "title": "Notion Freelancer Pack", "price": "Paid", "cover": "https://cdn.get-listable.com/user/307/uploads/mKdcKx2HCMP36lqTkbVWoVkWP7MF854mE0mDGmyL.jpg", "why": "A full freelance system with clients, invoices and sales."}, "start": {"slug": "business-crm-notion-template", "title": "Business CRM (Marco Elizalde)", "price": "Free", "cover": "https://cdn.get-listable.com/user/307/uploads/WMg3whG56EEtmWduGIc2NjIhWrdty27jON6oaZ6a.jpg", "why": "A dedicated CRM with a free Starter tier."}, "guides": [{"url": "/page/notion-crm-planner", "text": "Notion CRM Setup Planner (free tool)"}, {"url": "/page/how-to-build-a-notion-crm-for-small-business", "text": "How to build a Notion CRM for a small business"}]}, {"id": "team", "label": "A team or company", "hint": "Departments, SOPs, projects", "tpl": {"slug": "notion-business-os", "title": "Notion Business OS", "price": "Paid", "cover": "https://cdn.get-listable.com/user/307/uploads/9ugkzG9f6A1POCPhQIGqx7XQPAxJF4GkuQlBj6BQ.jpg", "why": "Departments, SOPs, people, projects and meetings in one workspace."}, "start": {"slug": "business-hub-for-notion", "title": "Business Hub for Notion", "price": "Paid", "cover": "https://cdn.get-listable.com/user/307/uploads/9KmfMouVIfVQ0KwaZQY3EAC1tA5v61GHWxp6Sb3r.jpg", "why": "Products, CRM, marketing, OKRs and finance, to trim to your business."}, "guides": [{"url": "/page/track-business-expenses-in-notion", "text": "How to track business expenses in Notion"}, {"url": "/page/client-offboarding-checklist-notion", "text": "Client offboarding checklist in Notion"}]}], QS = [{"q": "How standard is the way you work?", "opts": [{"label": "Much like most people", "w": -2, "why": "Your process is common, so a ready-made structure is likely to fit."}, {"label": "Mostly standard, with a few quirks", "w": 0, "why": "A few quirks are easy to fix by editing a template."}, {"label": "Unusual: templates rarely fit", "w": 2, "why": "Your process is unusual, so templates may keep getting in the way."}]}, {"q": "How big is the job?", "opts": [{"label": "One thing, like a habit list or reading log", "w": 2, "why": "One small job is quick to build yourself."}, {"label": "A few connected parts", "w": 0, "why": "A few connected parts suit a small template you trim."}, {"label": "A whole system: goals, projects, tasks, notes", "w": -2, "why": "A whole system takes a long time to build from scratch."}]}, {"q": "How comfortable are you with Notion databases?", "opts": [{"label": "New to Notion", "w": -2, "why": "A template shows you how databases and views fit together."}, {"label": "I can edit properties and views", "w": 0, "why": "You can adapt a template’s properties and views."}, {"label": "I build relations and formulas", "w": 1, "why": "You can build relations and formulas yourself."}]}, {"q": "How soon do you need it working?", "opts": [{"label": "Today", "w": -1, "why": "A template gets you working today."}, {"label": "This week", "w": 0, "why": "A week is enough to adapt a template."}, {"label": "No rush", "w": 1, "why": "With time to spare, building your own is an option."}]}];
  var VERDICT = {
    tpl: { h: 'Start with a template', p: 'A ready-made system fits how you work. Pick one with a clear preview, then delete the parts you won’t use.' },
    tweak: { h: 'Start with a template, then trim it', p: 'Duplicate a small template, then remove or rename what doesn’t match your process. It’s quicker than starting from a blank page.' },
    custom: { h: 'Build your own', p: 'Your job is small or unusual enough that a template would mostly be in the way. Start with one database and one view.' }
  };
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  /* score: sum of answer weights for questions 2-5; <= -3 template, >= 3 build your own, else template then trim */
  function verdict(ans) { var s = 0; for (var i = 0; i < ans.length; i++) s += QS[i].opts[ans[i]].w; return { score: s, v: s <= -3 ? 'tpl' : (s >= 3 ? 'custom' : 'tweak') }; }
  function card(p, k) {
    return '<p class="osdp-k">' + k + '</p><a class="osdp-card" href="/' + p.slug + '"><img src="' + esc(p.cover) + '" alt="' + esc(p.title) + ' cover" loading="lazy">' +
      '<span class="osdp-cb"><span class="osdp-t">' + esc(p.title) + '</span><span class="osdp-pr">' + esc(p.price) + ' <em>· current price on the listing</em></span>' +
      '<span class="osdp-why">' + esc(p.why) + '</span><span class="osdp-go">View the listing</span></span></a>';
  }
  function guides(n) { return '<ul class="osdc-g">' + n.guides.map(function (x) { return '<li><a href="' + x.url + '">' + esc(x.text) + '</a></li>'; }).join('') + '</ul>'; }
  function result(need, ans) {
    var n = NEEDS[need], r = verdict(ans), V = VERDICT[r.v], why = [];
    for (var i = 0; i < ans.length; i++) { var o = QS[i].opts[ans[i]]; if (o.w) why.push(o.why); }
    var h = '<div class="osdp-res" tabindex="-1"><p class="osdp-k">Our suggestion</p><h3 class="osdc-v">' + esc(V.h) + '</h3><p class="osdc-p">' + esc(V.p) + '</p>';
    if (why.length) h += '<ul class="osdc-why">' + why.map(function (w) { return '<li>' + esc(w) + '</li>'; }).join('') + '</ul>';
    if (r.v === 'tpl') h += card(n.tpl, 'A template to start with') + '<p class="osdp-alt">Or a free way in: <a href="/' + n.start.slug + '">' + esc(n.start.title) + '</a> (' + esc(n.start.price) + ')</p>';
    else if (r.v === 'tweak') h += card(n.start, 'A template to trim') + '<p class="osdp-alt">Want more ready-made? <a href="/' + n.tpl.slug + '">' + esc(n.tpl.title) + '</a> (' + esc(n.tpl.price) + ')</p>' +
      '<p class="osdp-alt">Then: <a href="/page/how-to-simplify-a-notion-dashboard">how to simplify a Notion dashboard</a></p>';
    else h += '<p class="osdp-k">Guides to build it</p>' + guides(n) + '<p class="osdp-alt">To see one way it can be laid out first: <a href="/' + n.start.slug + '">' + esc(n.start.title) + '</a> (' + esc(n.start.price) + ')</p>';
    return h + '<p class="osdp-nav"><button type="button" class="osdp-back" data-back="1">Change last answer</button> <button type="button" class="osdp-back" data-back="0">Start over</button></p></div>';
  }
  function mount(root) {
    root.setAttribute('data-clarity-mask', 'true'); root.setAttribute('data-tool', 'tv-checker');
    if (root.getAttribute('aria-busy') === 'false' && root.querySelector('.osdp')) return;
    var st = { need: null, ans: [] };
    root.innerHTML = ''; var w = document.createElement('div'); w.className = 'osdp osdc'; root.appendChild(w);
    function render(focus) {
      var step = st.need === null ? 0 : st.ans.length + 1, done = step > QS.length, h = '<ol class="osdp-steps" aria-label="Progress">';
      for (var i = 0; i <= QS.length; i++) h += '<li class="' + (i < step ? 'done' : (i === step ? 'on' : '')) + '">' + (i + 1) + '</li>';
      h += '<li class="' + (done ? 'on' : '') + '">Answer</li></ol>';
      if (st.need === null) {
        h += '<h3 class="osdp-h">What do you want Notion to run?</h3><div class="osdp-grid">' + NEEDS.map(function (n, i) {
          return '<button type="button" class="osdp-opt" data-n="' + i + '"><b>' + esc(n.label) + '</b><span>' + esc(n.hint) + '</span></button>'; }).join('') + '</div>';
      } else if (!done) {
        var q = QS[st.ans.length];
        h += '<h3 class="osdp-h">' + esc(q.q) + '</h3><div class="osdp-grid">' + q.opts.map(function (o, i) {
          return '<button type="button" class="osdp-opt" data-a="' + i + '"><b>' + esc(o.label) + '</b></button>'; }).join('') + '</div>' +
          '<p class="osdp-nav"><button type="button" class="osdp-back" data-back="1">Back</button></p>';
      } else h += result(st.need, st.ans);
      w.innerHTML = h;
      if (focus) { var f = w.querySelector('.osdp-res') || w.querySelector('.osdp-h'); if (f) { f.setAttribute('tabindex', '-1'); f.focus({ preventScroll: true }); } }
    }
    w.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('button') : null; if (!b) return;
      if (b.dataset.n != null) { st.need = +b.dataset.n; st.ans = []; }
      else if (b.dataset.a != null) { st.ans.push(+b.dataset.a); }
      else if (b.dataset.back === '0') { st.need = null; st.ans = []; }
      else if (b.dataset.back === '1') { if (st.ans.length) st.ans.pop(); else st.need = null; }
      render(true);
    });
    render(false); root.setAttribute('aria-busy', 'false');
  }
  function run() { document.querySelectorAll('.osd-tool-tv-checker').forEach(mount); }
  window.OSDTVC = { NEEDS: NEEDS, QS: QS, verdict: verdict, run: run, mount: mount };
  run();
})();
