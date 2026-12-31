/* Executive Overview, tidier: matching header, Needs attention near the top, shorter cards and tables, exact percentages.
   Everything stays on one page. The page's own code in index.html still draws it and does all the work (filters, alerts,
   reviews, escalations, Word reports, printing). This file only restyles what is drawn and corrects rounded figures.
   Without this file the earlier page shows. The layout is for the screen only: printing shows everything, as before. */
(function () {
  "use strict";
  var view = document.getElementById("view-exec");
  if (!view || document.getElementById("exec-tidy-css")) return;
  var openCards = {}, openTables = {}, ROWS = 5;
  // The four figures each card starts with, by label
  var MAIN = {
    tasks: [/^completed$/i, /^pending$/i, /^in progress$/i, /^overdue/i],
    calls: [/connected$/i, /^not reachable$/i, /^not called$/i, /^overdue$/i],
    sdm: [/^task closure$/i, /^on-time/i, /^high-priority/i, /^data hygiene$/i],
    usage: [/^avg usability/i, /^schools below/i, /newly adopted$/i, /dropped$/i]
  };
  function q(s, r) { return (r || view).querySelector(s); }
  function qa(s, r) { return Array.prototype.slice.call((r || view).querySelectorAll(s)); }
  function txt(e) { return e ? e.textContent.replace(/\s+/g, " ").trim() : ""; }
  function num(s) { var m = String(s || "").replace(/,/g, "").match(/-?\d+(\.\d+)?/); return m ? +m[0] : null; }
  function exact(a, b) { return b ? (a / b * 100).toFixed(2) + "%" : null; }
  function set(e, t) { if (e && t !== null && e.textContent !== t) e.textContent = t; }

  var css = `
@media screen{
#view-exec{--xh:#271538;--xm:#5d5a72;--xe:#e3ddf0;--xc:#fff;--xi:#1c1830;--xk:#5b3fd6}
html[data-glass=dark] #view-exec{--xm:#aab3c9;--xe:#2b3246;--xc:#171c29;--xi:#f3f4fb;--xk:#b9a8ff}
#view-exec:not([hidden]){display:flex;flex-direction:column;padding-top:0}
#view-exec>*{flex:none;order:5}
#view-exec>.xv-head{order:0;align-items:center;margin:0 -18px;padding:12px 22px;background:linear-gradient(100deg,#271538,#41215e);color:#fff}
#view-exec>.xv-head h1{font-size:18px;letter-spacing:0;color:#fff}
#view-exec>.xv-head p{font-size:13px;color:#d9cdea}
#view-exec>.xv-head .xv-btn{min-height:36px;border:1px solid #6d5488;border-radius:9px;background:#4a2f66;color:#fff;font-size:13px;font-weight:600}
#view-exec>.xv-head .xv-btn:hover{background:#5b3d7b}
#view-exec>.xv-head .xv-btn.primary{border-color:#0b7d6b;background:#0b7d6b}#view-exec>.xv-head .xv-btn.primary:hover{background:#096758}
#view-exec>.xv-slicer{order:1;position:sticky;top:0;z-index:30;margin:0 -18px 14px;padding:9px 22px;border-width:0 0 1px;border-radius:0;background:var(--xc);border-color:var(--xe);box-shadow:0 6px 16px rgba(40,25,80,.07)}
#view-exec>.xv-slicer label{font-size:13px;text-transform:none;letter-spacing:0;color:var(--xi)}
#view-exec>.xv-slicer :is(.xv-pill,select,input){min-height:34px;border-radius:9px;font-size:13px}
#view-exec>.xv-slicer .xv-pill.on{border-color:#5b3fd6;background:#5b3fd6;color:#fff}
@media(min-width:1240px) and (max-width:1760px){#view-exec>.xv-slicer>label{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}#view-exec>.xv-slicer{gap:7px}#view-exec .xv-syncbar{gap:6px;flex-wrap:nowrap}#view-exec .xv-sdot{padding:4px 8px;white-space:nowrap}}
#view-exec .xv-slicer input[type=date]{width:128px}
#view-exec>.xv-focusbar{order:1}
#view-exec>.xv-pulse{order:2}
#view-exec>.xv-two:has(.xv-attn){order:3;grid-template-columns:minmax(0,1fr)}
#view-exec>#dashboard-kpi-cards{order:4}
#view-exec>.xv-card{margin-bottom:14px!important}
#view-exec .xm-em{display:none}
#view-exec :is(.xv-btn,.xv-pill,.xv-go,.xm-more,select,input,a):focus-visible{outline:2px solid #7c5cff;outline-offset:2px}
#view-exec .xv-card h3{font-size:16px}#view-exec .xv-card .xv-sub{font-size:13px}
#view-exec .xv-go{color:var(--xk);font-size:13px}
#view-exec .xv-pc b{font-size:14.5px}#view-exec .xv-pc small{font-size:12.5px}

#view-exec .xv-attn{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}
#view-exec .xv-ai{align-items:flex-start;gap:12px;padding:12px 14px;border-radius:14px}
#view-exec .xv-ai:hover{translate:0 -3px;transform:none}
#view-exec .xv-ai .n{flex:none;min-width:44px;font-size:0!important;border-radius:11px;padding:5px 8px}
#view-exec .xv-ai .n::before{content:attr(data-count);font-size:18px;line-height:1.35;font-weight:750}
#view-exec .xv-ai .t{font-size:14px;line-height:1.3}#view-exec .xv-ai .s{margin-top:2px;font-size:12.5px;line-height:1.35}
#view-exec .xv-ai .src{display:none}

#view-exec>#dashboard-kpi-cards{grid-template-columns:repeat(3,minmax(0,1fr))}
#view-exec>#dashboard-kpi-cards>.xv-card{grid-column:auto!important;display:flex;flex-direction:column}
#view-exec .xm-card .xv-kpis{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
#view-exec .xm-card .xv-k .l{font-size:13px;font-weight:600;text-transform:none;letter-spacing:0;color:var(--xm)}
#view-exec .xm-card .xv-k .v{font-size:22px;font-weight:750}#view-exec .xm-card .xv-k .f{font-size:12.5px;line-height:1.35}
#view-exec .xm-card .xm-same{display:none}
#view-exec .xm-card:not(.xm-open) .xm-rest{display:none}
#view-exec .xm-card .xm-main{order:0}#view-exec .xm-card .xm-rest{order:1}
#view-exec .xm-card .xv-leg{font-size:12.5px}
#view-exec .xm-card .xv-br{font-size:13px;min-height:26px}#view-exec .xm-card .xv-usage-bars .xv-br .vl{font-size:12px}#view-exec .xm-card .xv-usage-bars .xv-br .vl small{font-size:11px}
#view-exec .xm-more{align-self:flex-start;min-height:34px;padding:0 14px;border:1px solid var(--xe);border-radius:9px;background:var(--xc);color:var(--xk);font:600 13px/1.2 inherit;font-family:inherit;cursor:pointer}
#view-exec .xm-more:hover{border-color:var(--xk)}
#view-exec .xm-card>.xm-more{margin-top:auto}#view-exec .xm-card>:nth-last-child(2){margin-bottom:12px}

#view-exec .xv-tbl-wrap{max-height:none}
#view-exec .xm-cut .xm-extra{display:none}
#view-exec .xv-tbl-wrap+.xm-more{display:block;margin:10px 0 4px}
#view-exec :is(.xv-tbl,.dtc-history){font-size:13px}#view-exec :is(.xv-tbl,.dtc-history) th{font-size:12.5px;text-transform:none;letter-spacing:0}
#view-exec #xvInsightsPack h4{margin:0 0 4px!important;font-size:14.5px}#view-exec #xvInsightsPack .xv-sub{margin-bottom:8px}
#view-exec #xvInsightsPack.xm-pack{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px 26px;align-items:start}
#view-exec .xm-pack>:is(h3,h3+p){grid-column:1/-1;margin-bottom:-14px}
#view-exec .xm-pack>.xm-sec{min-width:0;margin:0;padding:0;border:0}
#view-exec .xm-pack>.xm-wide{grid-column:1/-1}

#view-exec>.xm-team{grid-template-columns:minmax(0,2fr) minmax(0,1fr)}
#view-exec .xm-time{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 28px;align-content:start}
#view-exec .xm-time>:is(h3,h3+p){grid-column:1/-1}
#view-exec .xm-time>.xv-bars{grid-row:4}#view-exec .xm-time>p:not(h3+p){grid-column:2;grid-row:3;margin:0 0 8px!important}
#view-exec .xm-time::before{content:"Total time logged";grid-column:1;grid-row:3;margin-bottom:8px;font-size:13px;font-weight:700;color:var(--xm)}
#view-exec .xm-team .xv-br{grid-template-columns:78px minmax(0,1fr) auto;font-size:13px;min-height:26px}#view-exec .xm-team .xv-br .vl{white-space:nowrap}
#view-exec .xm-team .xv-br .vl span{font-size:12px!important}

@media(max-width:1240px){#view-exec #xvInsightsPack.xm-pack{grid-template-columns:minmax(0,1fr)}#view-exec .xv-attn{grid-template-columns:repeat(2,minmax(0,1fr))}#view-exec>#dashboard-kpi-cards{grid-template-columns:repeat(2,minmax(0,1fr))}#view-exec>.xm-team{grid-template-columns:minmax(0,1fr)}}
@media(max-width:760px){#view-exec>.xv-slicer{position:static}#view-exec .xv-attn,#view-exec>#dashboard-kpi-cards,#view-exec .xm-time{grid-template-columns:minmax(0,1fr)}#view-exec .xm-time>*{grid-column:1!important;grid-row:auto!important}#view-exec .xm-time::before{grid-row:auto;order:0}#view-exec>.xv-two{grid-template-columns:minmax(0,1fr)}}
}
@media print{#view-exec .xm-more{display:none!important}}`;
  var st = document.createElement("style");
  st.id = "exec-tidy-css"; st.textContent = css;
  document.head.appendChild(st);

  // Decorative icons are only hidden on screen. The text itself stays, because the page finds its place by heading text
  var ICON = /^\s*(?:(?:\p{Extended_Pictographic}|[\u27f3\u2b07\u2190-\u21ff])\ufe0f?\s*)+/u;
  function icons() {
    qa("h3,h4,h4>span,.xv-btn,.xv-go").forEach(function (e) {
      if (e.firstElementChild && e.firstElementChild.className === "xm-em" || e.closest(".xv-focusbar")) return;
      var n = [].filter.call(e.childNodes, function (x) { return x.nodeType === 3 && x.data.trim(); })[0], m = n && n.data.match(ICON);
      if (!m) return;
      var rest = n.splitText(m[0].length), s = document.createElement("span");
      s.className = "xm-em"; s.textContent = m[0];
      e.replaceChild(s, n); if (!rest.data) rest.remove();
    });
  }
  // Insights: each heading with its own table becomes one block, so the blocks can sit two in a row
  function pack() {
    var c = q("#xvInsightsPack"); if (!c || c.classList.contains("xm-pack")) return;
    var sec = null, first = [];
    [].slice.call(c.children).forEach(function (e) {
      if (e.classList.contains("xv-analytics-section")) { sec = null; e.classList.add("xm-sec"); if (/^Adoption/.test(txt(q("h4", e)))) e.classList.add("xm-wide"); return; }
      if (e.tagName === "H4") { sec = document.createElement("div"); sec.className = "xm-sec"; c.insertBefore(sec, e); first.push(sec); }
      if (sec) sec.appendChild(e);
    });
    var by = function (r) { return first.filter(function (d) { return r.test(txt(q("h4", d))); })[0]; }, risk = by(/^At-risk/), quality = by(/^Data quality/), week = by(/^Week/);
    // The two short blocks go under the week table, beside the longer call list
    [risk, quality].forEach(function (d) { if (d && week) { d.style.marginTop = "18px"; week.appendChild(d); } });
    c.classList.add("xm-pack");
  }
  function more(host, key, store, openText, shutText, cls, target, after) {
    var b = after ? target.nextElementSibling : host.lastElementChild;
    if (!b || !b.classList.contains("xm-more")) {
      b = document.createElement("button"); b.type = "button"; b.className = "xm-more";
      if (after) target.insertAdjacentElement("afterend", b); else host.appendChild(b);
    } else if (!after && b !== host.lastElementChild) host.appendChild(b);
    b.setAttribute("data-xm", key); b.setAttribute("data-kind", after ? "table" : "card");
    b.setAttribute("aria-expanded", String(!!store[key]));
    set(b, store[key] ? shutText : openText);
    target.classList.toggle(cls, after ? !store[key] : !!store[key]);
  }
  function figures(card) { var o = {}; qa(".xv-k", card).forEach(function (k) { o[txt(q(".l", k)).toLowerCase()] = [q(".v", k), txt(q(".f", k)), txt(q(".v", k)), q(".l", k)]; }); return o; }
  function cards() {
    var host = q("#dashboard-kpi-cards");
    if (!host) return;
    [].slice.call(host.children).forEach(function (c) {
      if (!c.classList.contains("xv-card")) return;
      var go = q("h3 [data-go]", c), key = c.id || (go && go.getAttribute("data-go")) || "", sub = txt(q(".xv-sub", c)), want = MAIN[c.id === "dashboard-usage-card" ? "usage" : key], rest = 0;
      if (!key) return;
      c.classList.add("xm-card");
      if (key === "csm-usage-status") qa(".xv-br", c).forEach(function (r, i) { r.classList.toggle("xm-rest", i >= 6); if (i >= 6) rest++; });
      else if (key === "wa-exec-card") { var band = q(".wa-band", c), box = band && band.closest(".xv-kpis").parentElement; if (box && box !== c) { box.classList.add("xm-rest"); rest++; } }
      else if (want) qa(".xv-kpis>.xv-k", c).forEach(function (k) {
        var l = txt(q(".l", k)), on = want.some(function (r) { return r.test(l); });
        k.classList.toggle("xm-main", on); k.classList.toggle("xm-rest", !on); if (!on) rest++;
      });
      qa(".xv-k>.f", c).forEach(function (f) { var t = txt(f); f.classList.toggle("xm-same", t === sub || t === "All recorded dates"); });
      if (key === "sdm") { var note = q(".xv-note", c); if (note) note.classList.add("xm-rest"); }
      if (rest) more(c, key, openCards, "Show more", "Show less", "xm-open", c, false);
    });
  }
  function tables() {
    qa(".xv-tbl-wrap").forEach(function (w, i) {
      var rows = qa("tbody>tr", w), h = w.previousElementSibling;
      while (h && !/^H[34]$/.test(h.tagName)) h = h.previousElementSibling;
      var key = (txt(h) || "t") .replace(/[\d,.]+/g, "") + (i && !h ? i : "");
      if (rows.length <= ROWS + 1) return;
      rows.forEach(function (r, n) { r.classList.toggle("xm-extra", n >= ROWS && txt(r.cells[0]) !== "All CSMs"); });
      more(w.parentElement, key, openTables, "Show all " + (rows.length - (txt(rows[rows.length - 1].cells[0]) === "All CSMs" ? 1 : 0)), "Show the first " + ROWS, "xm-cut", w, true);
    });
  }

  // ---- Exact figures. Each is worked out again from the counts shown beside it, and used only if it agrees with the rounded one
  function agree(shown, pct) { var a = num(shown); return a !== null && pct !== null && Math.abs(a - parseFloat(pct)) <= 1; }
  function percents() {
    var host = q("#dashboard-kpi-cards"); if (!host) return;
    var by = function (n) { var b = q('.xv-card>h3 [data-go="' + n + '"]', host); return b ? figures(b.closest(".xv-card")) : {}; };
    var t = by("tasks"), s = by("sdm"), c = by("calls"), P = {}, m;
    var put = function (cell, pct) { if (cell && agree(cell[2], pct)) { set(cell[0], pct); return pct; } return null; };
    if (t["completion rate"] && t.completed && t["total tasks"]) P.task = put(t["completion rate"], exact(num(t.completed[2]), num(t["total tasks"][2])));
    if (s["task closure"] && (m = s["task closure"][1].replace(/,/g, "").match(/(\d+) of (\d+)/))) {
      P.sdm = put(s["task closure"], exact(+m[1], +m[2])); P.total = +m[2];
      if (s["on-time (sla)"]) P.sla = put(s["on-time (sla)"], exact(P.total - (num(s["on-time (sla)"][1]) || 0), P.total));
      if (s["data hygiene"]) put(s["data hygiene"], exact(P.total - (num(s["data hygiene"][1]) || 0), P.total));
    }
    if (s["high-priority closed"] && (m = s["high-priority closed"][1].match(/(\d+)\s*\/\s*(\d+)/))) put(s["high-priority closed"], exact(+m[1], +m[2]));
    if (s["ticket-linked"] && (m = s["ticket-linked"][1].replace(/,/g, "").match(/(\d+) of (\d+)/))) put(s["ticket-linked"], exact(+m[1], +m[2]));
    var done = q('.xv-pulse [data-go="tasks"] .xv-ring text'); // only when the ring could not work out its own decimals
    if (done && P.task && /^\d+\.00%$/.test(txt(done)) && agree(txt(done), P.task)) set(done, P.task);
    var ring = q('.xv-pulse [data-go="calls"] small'); m = txt(ring).replace(/,/g, "").match(/(\d+) of (\d+)/); if (m) P.call = exact(+m[1], +m[2]);
    // The same figures inside sentences
    var say = function (e, list) {
      if (!e) return; var x = e.textContent, y = x;
      list.forEach(function (r) { if (r[1]) y = y.replace(r[0], function (all, a, n, b) { return agree(n, r[1]) ? a + r[1] + b : all; }); });
      if (y !== x) e.textContent = y;
    };
    var L = [[/(closure is )(\d+)%()/, P.sdm], [/(\()(\d+)%( CSM)/, P.task], [/(· )(\d+)%( SDM)/, P.sdm], [/(completion is at )(\d+)%()/, P.task], [/(with )(\d+)%( on-time)/, P.sla], [/(\()(\d+)%( Connect Rate)/, P.call], [/(and )(\d+)%( of dialed)/, P.call], [/(with )(\d+)%( call connection)/, P.call]];
    qa(".xv-note", host).concat(qa(".xv-ci>b,.xv-ci>p")).forEach(function (e) { if (!e.firstElementChild) say(e, L); });
    // Call conversion by CSM: each percentage is a share of the column before it
    qa("#xvInsightsPack .xv-analytics-section").forEach(function (box) {
      if (!/Call conversion/.test(txt(q("h4", box)))) return;
      qa("tbody>tr", box).forEach(function (r) { for (var i = 2; i < r.cells.length; i++) { var z = txt(r.cells[i]).match(/^(\d+) \((\d+)%\)$/), base = num(txt(r.cells[i - 1])); if (z && agree(z[2], exact(+z[1], base))) set(r.cells[i], z[1] + " (" + exact(+z[1], base) + ")"); } });
    });
    qa("#xvInsightsPack p").forEach(function (p) { var b = q("b", p), z = txt(p).replace(/,/g, "").match(/\((\d+) of (\d+) tasks use/); if (b && z && agree(txt(b), exact(z[2] - z[1], +z[2]))) set(b, exact(z[2] - z[1], +z[2])); });
    // The label the user asked for
    qa(".xv-card>h3 [data-go=calls]", host).forEach(function (b) { var k = b.closest(".xv-card"); qa(".xv-k .l", k).forEach(function (l) { if (txt(l) === "Connected") set(l, "Principal connected"); });
      qa(".xv-leg span", k).forEach(function (sp) { var n = sp.lastChild; if (n && n.nodeType === 3 && /^\s*Connected /.test(n.data)) n.data = n.data.replace("Connected", "Principal connected"); }); });
  }

  // ---- Hours in the week-on-week table: 1.30 means 1 hour 30 minutes, so times cannot be added as plain decimals
  function minutes(v) { var m = /^(\d{1,4})(?:([.:])(\d{1,2}))?$/.exec(String(v == null ? "" : v).trim()); if (!m) return 0; var x = m[3] || ""; return +m[1] * 60 + (m[2] === "." && x.length === 1 ? x * 10 : +x); }
  function iso(off) { var d = new Date(); d.setDate(d.getDate() + off); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function clock(m) { return Math.floor(m / 60) + ":" + ("0" + Math.round(m % 60)).slice(-2); }
  function hours() {
    var rows = qa("#xvInsightsPack tbody>tr"), find = function (n) { return rows.filter(function (r) { return txt(r.cells[0]) === n; })[0]; }, h = find("Hours logged"), n = find("Tasks logged"), all;
    if (!h || !n) return;
    try { all = document.getElementById("frame-tasks").contentWindow.__getTasksState().tasks || []; } catch (e) { return; }
    var pick = q("#xvCsm"), who = pick && pick.value ? pick.value.trim().toLowerCase() : "";
    var span = function (l, a, b) { return l.filter(function (t) { var d = String(t && t.date || "").slice(0, 10); return d >= a && d <= b; }); }, same = function (l) { return span(l, iso(-6), iso(0)).length === num(txt(n.cells[1])) && span(l, iso(-13), iso(-7)).length === num(txt(n.cells[2])); };
    if (!same(all) && who) all = all.filter(function (t) { return String(t && t.csm || "").trim().toLowerCase() === who; });
    if (!same(all)) return; // not the same tasks as the table: leave the page's own figure
    var sum = function (l) { return l.reduce(function (a, t) { return a + minutes(t.hours); }, 0); }, a = sum(span(all, iso(-6), iso(0))), b = sum(span(all, iso(-13), iso(-7))), d = a - b, badge = q("span", h.cells[3]);
    set(h.cells[1], clock(a)); set(h.cells[2], clock(b));
    if (badge) { set(badge, (d > 0 ? "▲ " : d < 0 ? "▼ " : "") + clock(Math.abs(d))); badge.className = "xv-b " + (d > 0 ? "xv-b-ok" : d < 0 ? "xv-b-warn" : ""); }
  }

  // ---- SDM daily effort. The page divides everyone's time by the number of dates, so two people look like one very long day.
  // Here each person's own logged days are counted. If the tasks do not match the card, the page's own figure stays.
  function effort() {
    var host = q("#dashboard-kpi-cards"), b = host && q(".xv-card>h3 [data-go=sdm]", host), all;
    if (!b) return;
    var f = figures(b.closest(".xv-card")), a = f["avg daily effort"], per = f["avg per task"], c = f["task closure"], m = c && c[1].replace(/,/g, "").match(/of (\d+)/);
    if (!a || !m) return;
    try { all = document.getElementById("frame-sdm").contentWindow.__getSdmState().tasks || []; } catch (e) { return; }
    var from = (q("#xvFrom") || {}).value || "", to = (q("#xvTo") || {}).value || "", days = {}, people = {}, sum = 0, n = 0;
    var day = function (t) { return String(t && t.date || "").slice(0, 10); };
    all = all.filter(function (t) { var d = day(t); return (!from && !to) || (d && (!from || d >= from) && (!to || d <= to)); });
    if (all.length !== +m[1]) return;
    all.forEach(function (t) {
      var who = String(t.name || "").trim().toLowerCase().replace(/\./g, "").split(/\s+/)[0], d = day(t);
      if (!who || !d) return;
      people[who] = 1; days[who + "|" + d] = 1; sum += minutes(t.timeSpent); n++;
    });
    var k = Object.keys(days).length, p = Object.keys(people).length, avg = k ? Math.round(sum / k) : 0;
    if (!k) return;
    set(a[3], "Avg daily effort per person");
    set(a[0], Math.floor(avg / 60) + "h " + avg % 60 + "m");
    set(q(".f", a[0].parentElement), "Average of " + p + (p === 1 ? " person" : " people") + ", on days they logged time");
    if (per) set(q(".f", per[0].parentElement), (n / k).toFixed(1) + " tasks a day per person");
  }

  var busy = false, watch = new MutationObserver(tidy);
  function tidy() {
    if (busy) return;
    busy = true; watch.disconnect();
    try {
      icons();
      qa(".xv-two").forEach(function (g) { if (g.id || !q(".xv-bars", g)) return; g.classList.add("xm-team"); var f = g.firstElementChild; if (f && qa(".xv-bars", f).length === 2) f.classList.add("xm-time"); });
      pack(); percents(); cards(); tables(); hours(); effort();
    } catch (e) { if (window.console) console.warn("Executive Overview layout", e); }
    watch.observe(view, { childList: true, subtree: true }); busy = false;
  }
  view.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest(".xm-more");
    if (!b) return;
    e.preventDefault(); e.stopPropagation();
    var o = b.getAttribute("data-kind") === "table" ? openTables : openCards, k = b.getAttribute("data-xm"), y = b.getBoundingClientRect().top, shut = o[k];
    o[k] = !shut; tidy();
    if (shut) view.scrollTop += b.getBoundingClientRect().top - y; // closing a long list keeps the button where it was
  }, true);
  tidy();
})();
