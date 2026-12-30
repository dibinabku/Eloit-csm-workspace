/* Executive Overview: new look, everything on one page. The buttons at the top jump to a section.
   Loaded by exec-overrides.js. The page's own code in index.html still does all the work: filters, alerts, reviews,
   escalations, CEO digest, Word reports and printing. This file reads what that code draws, shows it in the new layout,
   and passes every click on to the original button. If this file does not load, the earlier page shows. */
(function () {
  "use strict";
  var view = document.getElementById("view-exec");
  if (window.__execLook || !view) return;
  window.__execLook = true;

  var P = "linear-gradient(90deg,#a893ff,#7c5cff)", T = "linear-gradient(90deg,#19b59c,#5fd9c2)", A = "linear-gradient(90deg,#f5a524,#ffc861)", B = "linear-gradient(90deg,#7c5cff,#2b9be6)", RED = "#f0605f";
  var TABS = [["today", "Overview"], ["schools", "Schools"], ["team", "Team"], ["modules", "Modules"], ["reviews", "Reviews and reports"]];
  var showKpi = false, showPack = false, showAll = false, dayPick = "", scroll = 0, acts = [], allTimeNames = null, riskNames = [];

  function $(id) { return document.getElementById(id); }
  function q(s, r) { return (r || view).querySelector(s); }
  function qa(s, r) { return Array.prototype.slice.call((r || view).querySelectorAll(s)); }
  function txt(e) { return e ? e.textContent.replace(/\s+/g, " ").trim() : ""; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function num(s) { var m = String(s == null ? "" : s).replace(/,/g, "").match(/-?\d+(\.\d+)?/); return m ? +m[0] : 0; }
  function low(s) { return String(s || "").trim().toLowerCase(); }
  function pct(a, b) { return b ? (a / b * 100).toFixed(2) + "%" : "0.00%"; }
  function pl(n, one, many) { return n + " " + (n === 1 ? one : many || one + "s"); }
  function hm(h) { var m = Math.round(h * 60); return m >= 60 || !m ? Math.floor(m / 60) + "h" + (m % 60 ? " " + m % 60 + "m" : "") : m + "m"; }
  function clock(s) { var m = String(s || "").match(/(\d+):(\d\d)/); return m ? +m[1] + m[2] / 60 : 0; }
  function taskHours(v) { // same reading as the task pages: 1.30 and 1:30 are both 1 hour 30 minutes
    var m = /^(\d{1,4})(?:([.:])(\d{1,2}))?$/.exec(String(v == null ? "" : v).trim());
    if (!m) return 0;
    var x = m[3] || "";
    return +m[1] + (m[2] === "." && x.length === 1 ? x * 10 : +x) / 60;
  }
  function iso(off) { var d = new Date(); d.setDate(d.getDate() + (off || 0)); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function d10(v) { return String(v || "").slice(0, 10); }
  function nice(d) { var x = new Date(d + "T00:00:00"); return isNaN(x) ? d : x.toLocaleDateString("en-GB", { day: "numeric", month: "short" }); }
  function state(frame, fn) { try { var w = $(frame).contentWindow; return w && w[fn] ? w[fn]() || {} : {}; } catch (e) { return {}; } }
  function store(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }
  function press(sel) { var b = q(sel); if (b) b.click(); }
  function on(fn) { acts.push(fn); return ' data-xl="' + (acts.length - 1) + '"'; }

  // ------------------------------------------------------------------ look
  var css = `
@media print{.xl-part{display:none!important}}
@media screen{
#view-exec.xl{--g:#f5f3f9;--c:#fff;--e:#e6e0f0;--l:#efebf6;--i:#1c1830;--m:#5d5a72;--s:#f3f0fa;--k:#5b3fd6;--ok:#0f9f89;--h1:#e9e2ff;--h2:#dff1ff;--h3:#d9f7ee;--red:#b83240;--amb:#8f5300;--grn:#0a6b5b;--blu:#1267a8;--t0:#e0f1ff;--t1:#e9e2ff;--t2:#dcf7ef;--t3:#fff4dd;--t4:#ffe5e6;--t5:#eeecf4;padding:0;background:var(--g);color:var(--i);font:400 14px/1.45 Inter,system-ui,-apple-system,"Segoe UI",sans-serif}
html[data-glass=dark] #view-exec.xl{--g:#0f141d;--c:#171c29;--e:#2b3246;--l:#262d3e;--i:#f3f4fb;--m:#aab3c9;--s:#222a3c;--k:#b9a8ff;--ok:#22b89f;--h1:#2c2352;--h2:#17324a;--h3:#12403a;--red:#ff9d9d;--amb:#ffc861;--grn:#5fe0c6;--blu:#8fd0fa;--t0:#143450;--t1:#2c2352;--t2:#12392f;--t3:#3b2e14;--t4:#43202a;--t5:#262c3b;color-scheme:dark}
#view-exec.xl:not([hidden]){display:flex;flex-direction:column}
#view-exec.xl>*{display:none;flex:none}
#view-exec.xl>.xl-part{display:block}
#view-exec.xl>.xl-on{display:block}
#view-exec.xl>#dashboard-kpi-cards.xl-on{display:grid}
#view-exec.xl [hidden],#xl-mid[hidden],#xl-end[hidden]{display:none!important}
.xl-part *{box-sizing:border-box}
#view-exec.xl :is(button,select,input,textarea,a):focus-visible{outline:2px solid var(--k)!important;outline-offset:2px}
.xl-part :is(button,select,input){font:600 13px/1.2 Inter,system-ui,sans-serif;color:var(--i)}
.xl-part :is(button,select){cursor:pointer}
#xl-top{position:sticky;top:0;z-index:20}
#xl-bar{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px 14px;padding:11px 24px;background:linear-gradient(115deg,#271538,#41215e);color:#fff}
#xl-bar h1{margin:0;font-size:18px;line-height:1.3;font-weight:700;letter-spacing:0;color:#fff}
#xl-bar p{margin:0;font-size:13px;color:#e2d3f3}
#xl-tools{display:flex;flex-wrap:wrap;align-items:center;gap:8px}
.xl-b{display:inline-flex;align-items:center;justify-content:center;min-height:42px;padding:0 14px;border:1px solid var(--e);border-radius:11px;background:var(--c);white-space:nowrap}
button.xl-b:hover{background:var(--s)}
.xl-part .xl-b.go{background:#0b7d6b;border-color:#0b7d6b;color:#fff}.xl-part .xl-b.go:hover{background:#086456}
.xl-part .xl-b.on{background:#5b3fd6;border-color:#5b3fd6;color:#fff}
#xl-sync{display:flex;flex-wrap:wrap;gap:4px 12px;font-size:13px;font-weight:600;color:#a9f3e2;padding-right:4px}
#xl-sync span{display:inline-flex;align-items:center;gap:6px}#xl-sync i{width:8px;height:8px;border-radius:50%;background:#2dd4bf}
#xl-sync .busy{color:#ffd98a}#xl-sync .busy i{background:#fbbf24}#xl-sync .bad{color:#ffc0c0}#xl-sync .bad i{background:#f87171}
#xl-mw{position:relative}
#xl-menu{position:absolute;right:0;top:48px;z-index:30;width:230px;padding:6px;border:1px solid var(--e);border-radius:13px;background:var(--c);box-shadow:0 16px 36px rgba(20,10,40,.28)}
#xl-menu button{display:block;width:100%;min-height:42px;padding:0 12px;border:0;border-radius:9px;background:transparent;text-align:left}#xl-menu button:hover{background:var(--s)}
#xl-tabs{display:flex;gap:6px;padding:7px 24px;background:var(--c);border-bottom:1px solid var(--e);overflow-x:auto}
#xl-tabs{align-items:center}#xl-tabs>span{padding-right:4px}#xl-tabs button{flex:none;min-height:42px;padding:0 16px;border:0;border-radius:10px;background:transparent;font-size:14px}
#xl-tabs button:hover{background:var(--s)}#xl-tabs button[aria-current=true]{background:#3a1d56;color:#fff}html[data-glass=dark] #xl-tabs button[aria-current=true]{background:#4b2a6e}
#xl-main{padding:14px 24px 13px}
#xl-filter{display:flex;flex-wrap:wrap;justify-content:space-between;gap:10px;margin-bottom:13px}
#xl-filter>div{display:flex;flex-wrap:wrap;gap:8px}
#xl-body,#xl-mid,#xl-end{display:flex!important;flex-direction:column;gap:13px}#xl-mid,#xl-end{padding:0 24px 13px}
#xl-main{order:1}#xvInsightsPack{order:2}#xl-mid{order:3}#dashboard-kpi-cards{order:4}#xl-end{order:5}#view-exec.xl>.xv-card:not(#xvInsightsPack){order:6}#view-exec.xl>.xv-focusbar{order:1}
.xl-sec{display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 12px;margin-top:15px;padding-top:15px;border-top:2px solid var(--e)}.xl-sec h2{margin:0;font-size:20px;line-height:1.3;font-weight:700;letter-spacing:-.02em;color:var(--i)}.xl-sec p{margin:0;font-size:14px;color:var(--m)!important}
.xl-row.four{grid-template-columns:repeat(auto-fit,minmax(min(100%,270px),1fr))}
.xl-hero{display:flex;align-items:center;justify-content:space-between;gap:20px;padding:11px 20px;border:1px solid var(--e);border-radius:18px;background:linear-gradient(110deg,var(--h1),var(--h2) 52%,var(--h3))}
.xl-hero h2{margin:0;font-size:20px;line-height:1.3;font-weight:700;letter-spacing:-.02em}.xl-hero p{margin:2px 0 0;color:var(--m)!important}
.xl-ring{display:flex;align-items:center;gap:11px;flex:none}.xl-ring svg{transform:rotate(-90deg)}.xl-ring b{display:block;font-size:18px;line-height:1.2}.xl-ring span{font-size:12px}
.xl-cards{display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(150px,1fr))}
.xl-cards.eight{grid-template-columns:repeat(4,1fr)}
.xl-part .xl-card{min-width:0;text-align:left;padding:11px 13px;border:1px solid var(--e);border-radius:15px}.xl-part .xl-card:hover{border-color:var(--k)}
.xl-card span,.xl-card b,.xl-card small{display:block}.xl-card span{font-size:13px;line-height:1.4}.xl-card b{font-size:22px;line-height:1.3;font-weight:700;letter-spacing:-.02em;white-space:nowrap}.xl-card small{font-size:12px;line-height:1.4;font-weight:400;color:var(--m)}
.xl-row{display:grid;gap:13px;grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr))}.xl-row.three{grid-template-columns:repeat(auto-fit,minmax(min(100%,330px),1fr))}
.xl-col{display:grid;gap:13px;min-width:0;align-content:start}
.xl-k{min-width:0;padding:19px 21px;border:1px solid var(--e);border-radius:18px;background:var(--c)}
.xl-k h2{margin:0;font-size:17px;line-height:1.35;font-weight:700}.xl-k h3{margin:17px 0 8px;font-size:15px}
.xl-n{font-size:13px;font-weight:400;color:var(--m)!important}
.xl-hd{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px 12px}
.xl-key{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:13px;color:var(--m)}.xl-key span{display:inline-flex;align-items:center;gap:6px}.xl-key i{width:10px;height:10px;border-radius:3px}
.xl-pill{display:inline-block;padding:4px 11px;border-radius:99px;font-size:12px;font-weight:600;white-space:nowrap;text-align:center}
.xl-part .xl-al{display:grid;grid-template-columns:54px minmax(0,1fr) auto;gap:12px;align-items:center;width:100%;min-height:52px;padding:7px 0;border:0;border-bottom:1px solid var(--l);background:transparent;text-align:left;font-size:14px}
.xl-part button.xl-al:hover{background:var(--s)}.xl-al .xl-n{display:block}
.xl-t{overflow-x:auto;margin-top:11px}.xl-t table{display:table!important;width:100%;border-collapse:collapse;font-size:14px}
.xl-t :is(th,td){border:0!important}.xl-t th{padding:9px 12px!important;text-align:left;font-size:12px!important;font-weight:600;letter-spacing:0!important;text-transform:none!important;color:var(--m)!important;background:var(--s)!important;white-space:nowrap}
.xl-t td{padding:9px 12px!important;border-bottom:1px solid var(--l)!important;vertical-align:middle;color:var(--i)}
.xl-part .xl-link{padding:6px 0;border:0;background:none;font-size:14px;font-weight:700;text-align:left}.xl-part .xl-link:hover{color:var(--k)}
.xl-tr{display:flex;height:11px;border-radius:99px;background:var(--s);overflow:hidden}.xl-tr i{display:block;height:100%;border-radius:99px}
.xl-bar{display:grid;grid-template-columns:116px minmax(0,1fr) 46px;gap:10px;align-items:center;min-height:34px;font-size:13px;font-weight:600}.xl-bar>span:last-child{text-align:right}
.xl-sp{display:flex;gap:3px;height:13px;margin-top:9px;border-radius:99px;overflow:hidden;background:var(--s)}
.xl-sm{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:11px 14px;margin-top:11px}.xl-sm b{display:block;font-size:19px;line-height:1.3}
.xl-wk{display:grid;grid-template-columns:minmax(0,1fr) 76px;gap:4px 10px;align-items:center}.xl-wk>:nth-child(even){text-align:right;white-space:nowrap}
.xl-up{color:var(--grn)}.xl-dn{color:var(--red)}
.xl-br{display:grid;gap:4px;padding:11px 0;border-bottom:1px solid var(--l)}.xl-br p{margin:0;color:var(--i)!important}
.xl-chips{display:flex;flex-wrap:wrap;gap:7px}
/* the page's own cards, shown inside the new tabs */
#view-exec.xl>.xv-card{margin:0 24px 13px;padding:19px 21px;border:1px solid var(--e);border-radius:18px;background:var(--c);box-shadow:none;transform:none;animation:none!important}
#view-exec.xl>#dashboard-kpi-cards{margin:0 24px 13px;gap:13px}
#view-exec.xl #dashboard-kpi-cards>.xv-card{border:1px solid var(--e);border-radius:18px;background:var(--c);box-shadow:none;transform:none;padding:17px 19px}
#view-exec.xl .xv-card :is(h3,.xv-review-head h3){font-size:17px;font-weight:700}#view-exec.xl .xv-card h4{font-size:15px}
#view-exec.xl .xv-card :is(.xv-sub,.xv-review-note,small,.f,.s,.xv-review-period){font-size:13px;line-height:1.45;color:var(--m)}
#view-exec.xl .xv-card :is(.l,.xv-review-filter>b,label,.xv-tbl th){font-size:12.5px;font-weight:600;letter-spacing:0;text-transform:none;color:var(--m)}
#view-exec.xl .xv-card :is(.xv-k,.xv-review-kpi,.xv-esc-box,.xv-esc-item,.xv-review-filter,.xv-review-period,.xv-note){background:var(--s);border-color:var(--e);color:var(--i)}
#view-exec.xl .xv-card :is(input,select,textarea){min-height:42px;padding:9px 12px;border:1px solid var(--e);border-radius:11px;background:var(--c);color:var(--i);font:400 14px/1.4 Inter,system-ui,sans-serif}
#view-exec.xl .xv-card :is(.xv-btn,.xv-pill,.xv-esc-del){min-height:40px;padding:0 14px;border:1px solid var(--e);border-radius:11px;background:var(--c);color:var(--i);font:600 13px/1.2 Inter,system-ui,sans-serif}
#view-exec.xl .xv-card .xv-esc-del{color:var(--red)}
#view-exec.xl .xv-card .xv-btn.primary{background:#0b7d6b;border-color:#0b7d6b;color:#fff}#view-exec.xl .xv-card .xv-btn.primary:hover{background:#086456}
#view-exec.xl .xv-card .xv-pill.on{background:#5b3fd6;border-color:#5b3fd6;color:#fff}
#view-exec.xl .xv-card .xv-go{min-height:32px;color:var(--k);font-size:13px}
#view-exec.xl .xv-card :is(.xv-tbl-wrap,.xv-tbl td){border-color:var(--l)}#view-exec.xl .xv-card .xv-tbl{font-size:13.5px}#view-exec.xl .xv-card .xv-tbl th{background:var(--s)}
html[data-glass=dark] #view-exec.xl .wa-pill{background:var(--s)!important;color:var(--i)!important}
#view-exec.xl .xv-badge{padding:3px 10px;font-size:12px}#view-exec.xl .xv-b-crit{background:var(--t4);color:var(--red)}#view-exec.xl .xv-b-warn{background:var(--t3);color:var(--amb)}#view-exec.xl .xv-b-ok{background:var(--t2);color:var(--grn)}
#view-exec.xl>.xv-focusbar{margin:14px 24px 13px}#view-exec.xl>.xv-focusbar.xl-on{display:flex}
#view-exec.xl .xv-focusbar .xv-btn{min-height:42px;border-color:var(--e);background:var(--c);color:var(--i)}
}
@media screen and (min-width:1290px){.xl-cards.eight{grid-template-columns:repeat(8,1fr)}}
@media screen and (max-width:760px){
#xl-top{position:static}#xl-bar,#xl-tabs{padding-left:14px;padding-right:14px}#xl-main{padding:12px 12px}#xl-mid,#xl-end{padding:0 12px 13px}
.xl-cards,.xl-cards.eight{grid-template-columns:repeat(2,minmax(0,1fr))}
.xl-hero{flex-wrap:wrap;gap:10px;padding:12px 15px}.xl-hero h2{font-size:18px}.xl-k{padding:16px 14px}
.xl-part .xl-al{grid-template-columns:46px minmax(0,1fr)}.xl-al>.xl-src{display:none}
#xl-menu{right:auto;left:0}
#view-exec.xl>:is(.xv-card,#dashboard-kpi-cards){margin-left:12px;margin-right:12px}#view-exec.xl>.xv-card{padding:16px 14px}
#view-exec.xl .xv-card select{max-width:100%}
}`;

  // ------------------------------------------------------------------ frame: header, tabs, filters
  var top = document.createElement("div"), main = document.createElement("div"), mid = document.createElement("div"), end = document.createElement("div"), PARTS = [main, mid, end];
  top.id = "xl-top"; main.id = "xl-main"; mid.id = "xl-mid"; end.id = "xl-end";
  [top].concat(PARTS).forEach(function (n) { n.className = "xl-part"; });
  top.innerHTML = '<div id="xl-bar"><div><h1>Executive Overview</h1><p id="xl-sub"></p></div><div id="xl-tools"><div id="xl-sync" role="status"></div>' +
    '<button type="button" class="xl-b" data-p="#xvRefresh">Refresh all</button><div id="xl-mw"><button type="button" class="xl-b" id="xl-mb" aria-expanded="false" aria-controls="xl-menu">Data and settings</button>' +
    '<div id="xl-menu" hidden><button type="button" data-p="#xvCopyDigest">Copy CEO digest</button><button type="button" data-p="#xvEscDb">Google database for escalations</button><button type="button" data-p="#xvOpenNameMapperBtn">Map school names</button></div></div>' +
    '<button type="button" class="xl-b" id="xl-dark">Dark</button><button type="button" class="xl-b go" data-p="#xvPrint">Print report</button></div></div>' +
    '<nav id="xl-tabs" aria-label="Go to a section"><span class="xl-n">Go to</span>' + TABS.map(function (t) { return '<button type="button" data-tab="' + t[0] + '">' + t[1] + "</button>"; }).join("") + "</nav>";
  main.innerHTML = '<div id="xl-filter"><div><select class="xl-b" id="xl-csm" aria-label="CSM"></select></div><div>' +
    [["today", "Today"], ["7d", "7 days"], ["30d", "30 days"], ["all", "All time"]].map(function (x) { return '<button type="button" class="xl-b" data-preset-x="' + x[0] + '">' + x[1] + "</button>"; }).join("") +
    '<input type="date" class="xl-b" id="xl-from" aria-label="From date"><input type="date" class="xl-b" id="xl-to" aria-label="To date"></div></div><div id="xl-body"></div>';

  function menu(open) { var m = q("#xl-menu", top); m.hidden = !open; q("#xl-mb", top).setAttribute("aria-expanded", String(open)); }
  function pass(id, value) { var e = $(id); if (e) { e.value = value; e.dispatchEvent(new Event("change", { bubbles: true })); } }
  function headRoom() { return getComputedStyle(top).position === "sticky" ? top.offsetHeight : 0; }
  function go(name) { // move to a section of the page
    if (q(".xv-focusbar")) press("#xvSdmBack");
    var el = $("xl-s-" + name);
    if (!el) return;
    var y = name === "today" ? 0 : view.scrollTop + el.getBoundingClientRect().top - view.getBoundingClientRect().top - headRoom() - 12;
    view.scrollTo({ top: y, behavior: window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }
  function mark() { // show which section is on screen
    var at = TABS[0][0], line = view.getBoundingClientRect().top + headRoom() + 60;
    TABS.forEach(function (t) { var e = $("xl-s-" + t[0]); if (e && e.offsetParent && e.getBoundingClientRect().top <= line) at = t[0]; });
    if (view.scrollTop + view.clientHeight >= view.scrollHeight - 4 && view.scrollTop > 0) at = TABS[TABS.length - 1][0];
    if (main.hidden) at = "reviews";
    qa("#xl-tabs button", top).forEach(function (b) { var is = b.getAttribute("data-tab") === at; if ((b.getAttribute("aria-current") === "true") !== is) b.setAttribute("aria-current", String(is)); });
  }
  function openTab(name) { var b = $("tab-" + name); if (b) b.click(); }

  top.addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    if (b.id === "xl-mb") { menu(q("#xl-menu", top).hidden); return; }
    menu(false);
    if (b.hasAttribute("data-tab")) go(b.getAttribute("data-tab"));
    else if (b.id === "xl-dark") { $("themeBtn").click(); paint(); }
    else if (b.hasAttribute("data-p")) press(b.getAttribute("data-p"));
  });
  document.addEventListener("click", function (e) { if (!q("#xl-menu", top).hidden && !e.target.closest("#xl-mw")) menu(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !q("#xl-menu", top).hidden) { menu(false); q("#xl-mb", top).focus(); } });
  PARTS.forEach(function (n) { n.addEventListener("click", function (e) {
    var b = e.target.closest("[data-preset-x],[data-xl]");
    if (!b) return;
    if (b.hasAttribute("data-preset-x")) press('.xv-pill[data-preset="' + b.getAttribute("data-preset-x") + '"]');
    else if (b.tagName !== "INPUT") { var fn = acts[+b.getAttribute("data-xl")]; if (fn) fn(b); }
  }); });
  main.addEventListener("change", function (e) {
    if (e.target.id === "xl-csm") pass("xvCsm", e.target.value);
    else if (e.target.id === "xl-from") pass("xvFrom", e.target.value);
    else if (e.target.id === "xl-to") pass("xvTo", e.target.value);
    else if (e.target.id === "xl-day" && e.target.value) { dayPick = e.target.value; paint(); }
  });
  view.addEventListener("scroll", function () { scroll = view.scrollTop; mark(); }, { passive: true });

  // ------------------------------------------------------------------ small building blocks
  function pill(t, c, k) { return '<span class="xl-pill" style="background:var(--t' + c + ");color:var(" + k + ')">' + t + "</span>"; }
  function level(n) { return n > 1 ? pill(n, 4, "--red") : n ? pill(n, 3, "--amb") : pill(0, 2, "--grn"); }
  function hero(h, p, v, l, f) {
    return '<section class="xl-hero" id="xl-s-today"><div><h2>' + h + "</h2><p>" + p + '</p></div><div class="xl-ring"><svg viewBox="0 0 58 58" width="58" height="58" aria-hidden="true"><circle cx="29" cy="29" r="24" fill="none" stroke="#f5a524" stroke-width="7"/><circle cx="29" cy="29" r="24" fill="none" stroke="var(--ok)" stroke-width="7" stroke-dasharray="150.8" stroke-dashoffset="' + (150.8 * (1 - Math.max(0, Math.min(1, f || 0)))).toFixed(1) + '"/></svg><div><b>' + v + "</b><span>" + l + "</span></div></div></section>";
  }
  function section(id, title, line) { return '<div class="xl-sec" id="xl-s-' + id + '"><h2>' + title + "</h2><p>" + line + "</p></div>"; }
  function cards(list) {
    return '<section class="xl-cards' + (list.length === 8 ? " eight" : "") + '">' + list.map(function (c) {
      return '<button type="button" class="xl-card"' + on(c[5]) + ' style="background:linear-gradient(135deg,var(--t' + c[3] + '),var(--c) 130%)"><span style="color:var(' + c[4] + ')">' + c[0] + "</span><b>" + c[1] + "</b><small>" + c[2] + "</small></button>";
    }).join("") + "</section>";
  }
  function table(head, rows, w) { return '<div class="xl-t"><table style="min-width:' + (w || 440) + 'px"><thead><tr>' + head.map(function (h) { return "<th>" + h + "</th>"; }).join("") + "</tr></thead><tbody>" + rows.map(function (r) { return "<tr>" + r.map(function (c) { return "<td>" + c + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table></div>"; }
  function track(v, max, c) { return '<span class="xl-tr"><i style="width:' + (max ? Math.min(100, v / max * 100) : 0).toFixed(1) + "%;background:" + c + '"></i></span>'; }
  function bars(rows) { var m = Math.max.apply(null, [1].concat(rows.map(function (r) { return r[1]; }))); return rows.map(function (r) { return '<div class="xl-bar"><span>' + esc(r[0]) + "</span>" + track(r[1], m, r[2]) + "<span>" + r[1] + "</span></div>"; }).join(""); }
  function none(t) { return '<p class="xl-n" style="margin:10px 0 0">' + t + "</p>"; }

  // ------------------------------------------------------------------ read what the page has worked out
  function card(re) { return qa(".xv-card").filter(function (c) { return re.test(txt(q("h3", c))); })[0] || null; }
  function kpi(c, re) { var k = c && qa(".xv-k", c).filter(function (x) { return re.test(txt(q(".l", x))); })[0]; return k ? { v: txt(q(".v", k)), f: txt(q(".f", k)) } : { v: "", f: "" }; }
  function read() {
    var D = {}, box = q("#dashboard-kpi-cards"), inBox = function (re) { return box ? qa(":scope > .xv-card", box).filter(function (c) { return re.test(txt(q("h3", c))); })[0] : null; };
    D.csm = ($("xvCsm") || {}).value || ""; D.from = ($("xvFrom") || {}).value || ""; D.to = ($("xvTo") || {}).value || "";
    D.range = !!(D.from || D.to);
    D.roster = qa("#xvCsm option").map(function (o) { return o.value; }).filter(Boolean);
    var mine = function (n) { return !D.csm || low(n) === low(D.csm); };
    var inR = function (d) { d = d10(d); return !D.range || (d && (!D.from || d >= D.from) && (!D.to || d <= D.to)); };
    var tk = inBox(/^\W*Task Management/), ck = inBox(/Principal Calls/), sk = inBox(/^\W*SDM Report/), uk = inBox(/Usage Dashboard/);
    D.total = num(kpi(tk, /total tasks/i).v); D.done = num(kpi(tk, /^completed/i).v); D.over = num(kpi(tk, /overdue/i).v); D.open = D.total - D.done;
    D.hours = clock(kpi(tk, /time spent/i).v); D.perCsm = kpi(tk, /tasks \/ csm/i).v || "0";
    D.schools = num(kpi(ck, /^schools/i).v); D.calls = num(kpi(ck, /logged/i).v); D.conn = num(kpi(ck, /^connected/i).v); D.back = num(kpi(ck, /call back/i).v); D.nr = num(kpi(ck, /not reachable/i).v); D.never = num(kpi(ck, /not called/i).v);
    var c = kpi(sk, /closure/i).f.match(/(\d+) of (\d+)/) || [0, 0, 0], hp = kpi(sk, /high-priority/i).f.match(/(\d+)\/(\d+)/) || [0, 0, 0], tl = kpi(sk, /ticket/i).f.match(/(\d+) of (\d+)/) || [0, 0, 0];
    D.sdm = { done: +c[1], all: +c[2], late: num(kpi(sk, /on-time/i).f), hp: +hp[1], hpAll: +hp[2], tick: +tl[1], tickAll: +tl[2] };
    D.active = num(kpi(uk, /active schools/i).v); var ud = kpi(uk, /active schools/i).f;
    D.up = num((ud.match(/(\d+) improved/) || [])[1]); D.down = num((ud.match(/(\d+) declined/) || [])[1]); D.same = num((ud.match(/(\d+) same/) || [])[1]);
    D.low = num(kpi(uk, /below 40/i).v); D.adopt = num(kpi(uk, /adopted/i).v.replace(/[^\d]/g, "")); D.drop = num(kpi(uk, /dropped/i).v.replace(/[^\d]/g, "")); D.dropF = kpi(uk, /dropped/i).f; D.impl = num(kpi(uk, /implementation/i).v);
    var ul = q(".xv-usage-link"); D.use = txt(q(".xv-ring text", ul || document.createElement("i"))); D.useT = txt(q("b", ul || document.createElement("i"))).replace(/^.*·\s*/, ""); D.useC = (txt(ul).match(/([▲▼])\s*[+-]?([\d.]+) pts/) || []);
    var ring = ul && q("[data-count]", ul); if (ring) D.use = ring.getAttribute("data-count") + "%";
    var dig = String(window.__latestCeoDigest || ""); D.risk = num((dig.match(/(\d+) at-risk/) || [])[1]); D.silent = num((dig.match(/(\d+) silent/) || [])[1]);
    // at-risk list (the page keeps the 25 most urgent)
    var rc = card(/At-Risk Register/);
    D.reg = rc ? qa("tbody tr", rc).map(function (r, i) {
      var x = r.children, u = txt(x[4]);
      return { i: i, name: txt(q("b", x[0])), silent: /silent/i.test(txt(x[0])), csm: txt(x[1]), pkg: txt(x[2]), use: u.replace(/\s*\(.*/, ""), open: num(txt(x[5])), call: txt(x[6]), health: num(txt(x[7])) };
    }) : [];
    var usage = state("frame-usage", "__getUsageState").schools || [], owner = {};
    usage.forEach(function (s) { if (s) owner[s.name] = s.csm; }); D.reg.forEach(function (r) { owner[r.name] = r.csm; });
    var snaps = store("eloit_exec_risk_snapshots_v1", {}), names = riskNames, prev = Object.keys(snaps).sort().filter(function (k) { return k <= iso(-6); }).pop();
    D.riskBy = {};
    if (D.csm) D.riskBy[low(D.csm)] = D.risk; else names.forEach(function (n) { var k = low(owner[n]); D.riskBy[k] = (D.riskBy[k] || 0) + 1; });
    if (!D.range && !D.csm && prev) { D.prev = prev; D.fresh = names.filter(function (n) { return snaps[prev].indexOf(n) < 0; }); D.back2 = snaps[prev].filter(function (n) { return names.indexOf(n) < 0; }); }
    // alerts
    D.alerts = qa(".xv-ai[data-alert-key]").map(function (a) { return { el: a, key: a.getAttribute("data-alert-key"), n: num(q(".n", a).getAttribute("data-count")), bad: a.classList.contains("bad"), t: txt(q(".t", a)), s: txt(q(".s", a)) }; });
    var det = window.__latestAlertDetails || {}; D.lateBy = {};
    ((det["overdue-task-followups"] || {}).rows || []).forEach(function (r) { var k = low(r[0]); D.lateBy[k] = (D.lateBy[k] || 0) + 1; });
    // team
    var tasks = (state("frame-tasks", "__getTasksState").tasks || []).filter(function (t) { return t && mine(t.csm); });
    var logs = (state("frame-calls", "__getCallsState").logs || []).filter(function (l) { return l && mine(l.csm); }), callBy = {};
    logs.forEach(function (l) { if (!inR(l.date)) return; var k = low(l.csm), x = callBy[k] || (callBy[k] = [0, 0]); x[0]++; if (l.outcome === "Connected") x[1]++; });
    var hc = card(/Capacity Intensity/), hb = hc ? qa(".xv-bars", hc) : [], hours = {}, per = {};
    if (hb[0]) qa(".xv-br", hb[0]).forEach(function (r) { hours[r.getAttribute("data-csm")] = clock(txt(q(".vl", r))); });
    if (hb[1]) qa(".xv-br", hb[1]).forEach(function (r) { per[r.getAttribute("data-csm")] = clock(txt(q(".vl", r))); });
    var bc = card(/Tasks by CSM/);
    D.team = (bc ? qa(".xv-br[data-csm]", bc) : []).map(function (r) {
      var n = r.getAttribute("data-csm"), v = txt(q(".vl", r)), all = num(v), op = num((v.match(/\((\d+) open/) || [])[1]), k = low(n);
      return { el: r, n: n, all: all, done: all - op, late: D.lateBy[k] || 0, calls: callBy[k] || [0, 0], h: hours[n] || 0, per: per[n] || 0, risk: D.riskBy[k] || 0 };
    }).sort(function (a, b) { return a.n.localeCompare(b.n); });
    var who = D.csm ? D.roster.filter(function (n) { return n === D.csm; }) : D.roster;
    D.logged = function (day) { var s = {}; tasks.forEach(function (t) { if (d10(t.date) === day) s[low(t.csm)] = (s[low(t.csm)] || 0) + 1; }); return who.map(function (n) { return [n, s[low(n)] || 0]; }); };
    var t0 = iso(0), a1 = iso(-6), b0 = iso(-13), b1 = iso(-7), cnt = function (l, f, a, b) { return l.filter(function (x) { var d = d10(x[f]); return d >= a && d <= b; }); }, sum = function (l) { return l.reduce(function (n, x) { return n + taskHours(x.hours); }, 0); };
    D.week = [["Tasks logged", cnt(tasks, "date", a1, t0).length, cnt(tasks, "date", b0, b1).length], ["Tasks completed", cnt(tasks, "completedDate", a1, t0).length, cnt(tasks, "completedDate", b0, b1).length], ["Principal calls", cnt(logs, "date", a1, t0).length, cnt(logs, "date", b0, b1).length], ["Time logged", sum(cnt(tasks, "date", a1, t0)), sum(cnt(tasks, "date", b0, b1)), 1]];
    D.age = [0, 0, 0];
    tasks.forEach(function (t) { if (t.status === "Completed") return; var f = d10(t.followUp); D.age[!f || f >= t0 ? 0 : f >= iso(-7) ? 1 : 2]++; });
    var pk = q("#xvInsightsPack"), pt = txt(pk); D.funnel = pt.match(/(\d+) calls → (\d+) connected → (\d+) with a task within 7 days → (\d+) closed/);
    D.better = [];
    if (pk) qa("h4", pk).forEach(function (h) { if (/Adoption recovery/.test(txt(h))) D.better = qa("tbody tr", h.parentElement).map(function (r) { return qa("td", r).map(txt); }).filter(function (r) { return /^\+/.test(r[4] || ""); }); });
    D.match = (pt.match(/match rate: ([\d.]+%)/) || [])[1] || "";
    // WhatsApp and escalations
    var wa = $("wa-exec-card"); D.wa = wa ? { all: num(kpi(wa, /monitored/i).v), active: num(kpi(wa, /^active/i).v), quiet: num(kpi(wa, /^inactive/i).v), unknown: num(kpi(wa, /unavailable/i).v), bands: qa(".wa-band .v", wa).map(function (x) { return num(txt(x)); }) } : { all: 0, active: 0, quiet: 0, unknown: 0, bands: [] };
    D.esc = store("csm-exec-escalations-v1", []); D.esc = (Array.isArray(D.esc) ? D.esc : []).filter(function (e) { return e && mine(e.csm) && !/resolved/i.test(e.status || ""); });
    D.ready = D.total + D.schools + D.active + tasks.length > 0;
    return D;
  }

  // ------------------------------------------------------------------ the four tabs
  var NAMES = {
    "overdue-task-followups": ["Overdue follow-ups", "Open tasks past their follow-up date", "Task Management"],
    "overdue-call-followups": ["Overdue call follow-ups", "Calls that needed a follow-up by now", "Principal Calls"],
    "silent-active-schools": ["Schools with no calls or tasks", "In the last 30 days", "Schools"],
    "unmatched-task-schools": ["Unknown school names in tasks", "Match them to the right school", "Data to fix"],
    "principals-not-reachable": ["Principals not reachable", "Retry list", "Principal Calls"],
    "schools-never-called": ["Schools never called", "No principal call logged yet", "Principal Calls"],
    "below-40-usage": ["Schools below 40% usage", "In the latest usage report", "Usage"],
    "dropped-modules": ["Modules dropped", "", "Usage"],
    "overdue-sdm-tasks": ["SDM tasks overdue", "Past the due date", "SDM Report"]
  };
  function alertGo(D, key) { return function () { var a = q('.xv-ai[data-alert-key="' + key + '"]'); if (a) a.click(); else go("schools"); }; }
  function healthPill(n) { return n < 50 ? pill(n + " of 100", 4, "--red") : pill(n + " of 100", 3, "--amb"); }
  function lastCall(D, r) { var m = r.call.match(/(\d{4}-\d\d-\d\d)/); return m ? Math.max(0, Math.round((new Date(iso(0)) - new Date(m[1])) / 864e5)) : -1; }
  function callText(D, n) { return n < 0 ? (D.range ? "None in these dates" : "Never") : n === 0 ? "Today" : pl(n, "day") + " ago"; }
  function escalate(r) { return '<button type="button" class="xl-b"' + on(function () { var b = qa(".xv-nudge[data-esc-school]")[r.i]; if (b) b.click(); }) + ' aria-label="Escalate ' + esc(r.name) + '">Escalate</button>'; }
  function change(a, b, time) { return Math.abs(a - b) < 0.01 ? "Same as last week" : '<span style="display:inline;font-size:inherit" class="xl-' + (a > b ? "up" : "dn") + '">' + (a > b ? "up" : "down") + "</span>, was " + (time ? hm(b) : b); }
  function rangeNote(D) { return D.range ? none("Health counts only calls inside the dates you chose. Choose All time for the true score.") : ""; }

  function today(D) {
    var topLate = D.team.slice().sort(function (a, b) { return b.late - a.late; })[0], first = D.reg[0];
    var h = !D.ready ? "Loading your numbers" : D.risk || D.over ? [D.risk ? pl(D.risk, "school is", "schools are") + " at risk" : "", D.over ? pl(D.over, "follow-up is", "follow-ups are") + " overdue" : ""].filter(Boolean).join(", and ") : "Nothing urgent right now";
    var p = !D.ready ? "This takes a few seconds." : [first ? "Start with " + esc(first.name) + " (" + esc(first.csm) + ")." : "", topLate && topLate.late ? esc(topLate.n) + " has the most overdue follow-ups (" + topLate.late + ")." : ""].join(" ").trim() || "All follow-ups are on time.";
    var w = D.week, crit = D.esc.filter(function (e) { return e.severity === "Critical"; }).length;
    var html = hero(h, p, pct(D.done, D.total), "tasks completed", D.total ? D.done / D.total : 0) + cards([
      ["Tasks completed", pct(D.done, D.total), D.done + " of " + D.total, 0, "--blu", function () { openTab("tasks"); }],
      ["Connected", pct(D.conn, D.schools), D.conn + " of " + D.schools + " schools", 4, "--red", function () { openTab("calls"); }],
      ["Usability score", D.use || "Not ready", esc(D.useT) + (D.useC[2] ? ", " + (D.useC[1] === "▲" ? "up " : "down ") + D.useC[2] : ""), 2, "--grn", function () { press(".xv-usage-link"); }],
      ["SDM completed", pct(D.sdm.done, D.sdm.all), D.sdm.done + " of " + D.sdm.all, 3, "--amb", function () { openTab("sdm"); }],
      ["Tasks this week", w[0][1], change(w[0][1], w[0][2]), 1, "--k", function () { go("team"); }],
      ["Time this week", hm(w[3][1]), change(w[3][1], w[3][2], 1), 0, "--blu", function () { go("team"); }],
      ["Calls this week", w[2][1], change(w[2][1], w[2][2]), 2, "--grn", function () { openTab("calls"); }],
      ["Open escalations", D.esc.length, crit ? pl(crit, "is critical", "are critical") : "None are critical", 5, "--m", function () { go("reviews"); }]]);
    var live = D.alerts.filter(function (a) { return a.n > 0; }), clear = D.alerts.length - live.length;
    html += '<section class="xl-row"><div class="xl-k"><div class="xl-hd"><h2>Needs attention</h2><span class="xl-n">Select one to see its list</span></div><div style="margin-top:6px">' + (live.length ? live.map(function (a) {
      var n = NAMES[a.key] || [a.t, a.s, ""], sub = a.key === "dropped-modules" ? D.dropF.replace(/^a/, "A") : a.key === "schools-never-called" && D.range ? "No call in the dates you chose" : n[1];
      return '<button type="button" class="xl-al"' + on(alertGo(D, a.key)) + ">" + pill(a.n, a.bad ? 4 : 3, a.bad ? "--red" : "--amb") + "<span>" + esc(a.key === "schools-never-called" && D.range ? "Schools not called" : n[0]) + '<span class="xl-n">' + esc(sub) + '</span></span><span class="xl-n xl-src">' + esc(n[2]) + "</span></button>";
    }).join("") : none(D.ready ? "Nothing needs attention." : "Loading.")) + (live.length && clear ? none(pl(clear, "other check is", "other checks are") + " clear.") : "") + "</div></div>" +
      week(D) + "</section>";
    return html;
  }
  function week(D) {
    var w = D.week;
    return '<div class="xl-k"><div class="xl-hd"><h2>This week and last week</h2><span class="xl-key"><span><i style="background:#7c5cff"></i>Last 7 days</span><span><i style="background:#c9c5da"></i>7 days before</span></span></div>' + w.map(function (r) {
      var m = Math.max(r[1], r[2], 0.1), d = r[1] - r[2], f = function (v) { return r[3] ? hm(v) : v; };
      return '<div style="margin-top:14px"><div class="xl-hd" style="margin-bottom:5px"><b>' + r[0] + "</b>" + (Math.abs(d) < 0.01 ? '<b class="xl-n">same</b>' : '<b class="xl-' + (d > 0 ? "up" : "dn") + '">' + (d > 0 ? "up " : "down ") + f(Math.abs(d)) + "</b>") + '</div><div class="xl-wk">' + track(r[1], m, P) + "<b>" + f(r[1]) + "</b>" + track(r[2], m, "#c9c5da") + '<span class="xl-n">' + f(r[2]) + "</span></div></div>";
    }).join("") + "</div>";
  }
  function modules(D) {
    var snap = function (t, fn, rows) { return '<div class="xl-k"><div class="xl-hd"><h2>' + t + '</h2><button type="button" class="xl-b"' + on(fn) + ' aria-label="Open ' + t + '">Open</button></div><div class="xl-sm">' + rows.map(function (r) { return '<div><span class="xl-n">' + r[0] + "</span><b>" + r[1] + "</b></div>"; }).join("") + "</div></div>"; };
    return section("modules", "Modules", "The main numbers from each module. Select Open to go there.") + '<section class="xl-row four">' + snap("Task Management", function () { openTab("tasks"); }, [["Open", D.open], ["Overdue", D.over], ["Time logged", hm(D.hours)], ["Tasks per CSM", esc(D.perCsm)]]) +
      snap("Principal Calls", function () { openTab("calls"); }, [["Calls logged", D.calls], ["Call back", D.back], ["Not reachable", D.nr], [D.range ? "Schools not called" : "Never called", D.never]]) +
      snap("SDM Report", function () { openTab("sdm"); }, [["On time", pct(D.sdm.all - D.sdm.late, D.sdm.all)], ["High priority closed", pct(D.sdm.hp, D.sdm.hpAll)], ["Overdue", D.sdm.late], ["Linked to a ticket", pct(D.sdm.tick, D.sdm.tickAll)]]) +
      snap("WhatsApp Activity", function () { openTab("whatsapp"); }, [["Active groups", D.wa.active + " of " + D.wa.all], ["Silent 30+ days", D.wa.quiet], ["No activity date", D.wa.unknown], ["Silent 60+ days", D.wa.bands[3] || 0]]) + "</section>" +
      more("Show every number from each module", "Hide the module numbers", showKpi, function () { showKpi = !showKpi; paint(); });
  }
  function more(a, b, open, fn) { return '<div><button type="button" class="xl-b" aria-expanded="' + open + '"' + on(fn) + ">" + (open ? b : a) + "</button></div>"; }

  function team(D) {
    var td = D.logged(iso(0)), yes = td.filter(function (x) { return x[1]; }), no = td.filter(function (x) { return !x[1]; }).map(function (x) { return esc(x[0]); });
    var late = D.team.slice().sort(function (a, b) { return b.late - a.late; });
    var html = section("team", "Team", (td.length ? yes.length + " of " + pl(td.length, "CSM has", "CSMs have") + " logged tasks today" : "Loading your team") + ". " + (no.length ? (no.length > 5 ? no.length + " CSMs have not logged yet." : "Not logged yet: " + no.join(", ") + ".") : "Everyone has logged.") + (late[0] && late[0].late ? " " + esc(late[0].n) + " has " + pl(late[0].late, "overdue follow-up") + "." : ""));
    var mt = Math.max.apply(null, [1].concat(D.team.map(function (r) { return r.all; }))), S = function (f) { return D.team.reduce(function (n, r) { return n + f(r); }, 0); };
    var tc = [S(function (r) { return r.calls[0]; }), S(function (r) { return r.calls[1]; })];
    html += '<section class="xl-k"><div class="xl-hd"><h2>Every CSM in one table</h2><span class="xl-n">Select a name to open their tasks</span></div>' + (D.team.length ? table(["CSM", "Tasks", "Completed", "Overdue", "Calls connected", "Time logged", "Time per school", "Schools at risk"], D.team.map(function (r) {
      return ['<button type="button" class="xl-link"' + on(function () { var b = qa('.xv-br[data-csm]').filter(function (x) { return x.getAttribute("data-csm") === r.n; })[0]; if (b) b.click(); }) + ">" + esc(r.n) + "</button>",
        '<span style="display:grid;grid-template-columns:44px 100px;gap:8px;align-items:center"><b>' + r.all + "</b>" + track(r.all, mt, P) + "</span>", r.all ? pct(r.done, r.all) : "No tasks", level(r.late), r.calls[0] ? pct(r.calls[1], r.calls[0]) + ' <span class="xl-n">(' + r.calls[1] + " of " + r.calls[0] + ")</span>" : '<span class="xl-n">No calls</span>', hm(r.h), r.per ? hm(r.per) : '<span class="xl-n">None</span>', level(r.risk)];
    }).concat(D.team.length > 1 ? [["<b>Team</b>", "<b>" + D.total + "</b>", "<b>" + pct(D.done, D.total) + "</b>", "<b>" + D.over + "</b>", "<b>" + pct(tc[1], tc[0]) + '</b> <span class="xl-n">(' + tc[1] + " of " + tc[0] + ")</span>", "<b>" + hm(D.hours) + "</b>", "", "<b>" + D.risk + "</b>"]] : []), 940) : none("No tasks in these dates.")) + "</section>";
    var day = dayPick || iso(0), pick = D.logged(day);
    var logged = '<div class="xl-k"><div class="xl-hd"><h2>Who logged tasks</h2><input type="date" class="xl-b" id="xl-day" aria-label="Choose a day" value="' + day + '"></div><div class="xl-chips" style="margin:13px 0 8px">' + pick.map(function (x) { return x[1] ? pill(esc(x[0]) + " " + x[1], 2, "--grn") : pill(esc(x[0]), 4, "--red"); }).join("") + '</div><div class="xl-n">Green: logged, with the number of tasks. Red: nothing logged.</div>' +
      table(["Earlier days", "Logged", "Not logged"], [-1, -2, -3, -4, -5].map(function (o) { var d = iso(o), l = D.logged(d), y = l.filter(function (x) { return x[1]; }).length; return ['<button type="button" class="xl-link"' + on(function () { dayPick = d; paint(); }) + ' aria-label="Show ' + nice(d) + '">' + nice(d) + "</button>", y, y ? level(l.length - y) : '<span class="xl-n">No entries</span>']; }), 280) + "</div>";
    var ag = [["Open, not late", D.age[0], "#7c5cff"], ["1 to 7 days late", D.age[1], "#f5a524"], ["8+ days late", D.age[2], RED]], tot = D.age[0] + D.age[1] + D.age[2], lt = late.filter(function (r) { return r.late; }).slice(0, 5);
    var ages = '<div class="xl-k"><h2>How late open tasks are</h2><div class="xl-n">' + pl(tot, "open task") + ', all dates</div><div class="xl-sp">' + ag.map(function (x) { return x[1] ? '<span style="flex:' + x[1] + ";background:" + x[2] + '"></span>' : ""; }).join("") + '</div><div style="margin-top:12px">' + bars(ag) + "</div><h3>Most overdue</h3>" + (lt.length ? bars(lt.map(function (r) { return [r.n, r.late, A]; })) : none("Nobody has overdue follow-ups.")) + "</div>";
    var f = D.funnel, fun = '<div class="xl-k"><h2>What happens after a call</h2><div class="xl-n">Whole team, calls made 8 to 37 days ago</div>' + (f && +f[1] ? '<div style="margin-top:12px">' + [["Calls made", P], ["Connected", B], ["Task within 7 days", T], ["Follow-up closed", T]].map(function (x, i) { return '<div style="margin-bottom:14px"><div class="xl-hd" style="margin-bottom:5px"><b>' + x[0] + "</b><b>" + f[i + 1] + ' <span class="xl-n">(' + pct(+f[i + 1], +f[1]) + ")</span></b></div>" + track(+f[i + 1], +f[1], x[1]) + "</div>"; }).join("") + '</div><div class="xl-n">' + pl(f[2] - f[3], "connected call has", "connected calls have") + " no follow-up task.</div>" : none("No calls in that period.")) + "</div>";
    return html + '<section class="xl-row three">' + logged + ages + fun + "</section>" + more("Show the detailed team tables", "Hide the detailed team tables", showPack, function () { showPack = !showPack; paint(); });
  }

  function schools(D) {
    var html = section("schools", "Schools", (D.ready ? (D.risk ? pl(D.risk, "school is", "schools are") + " at risk" + (D.prev ? ", " + (D.risk > D.risk - D.fresh.length + D.back2.length ? D.fresh.length - D.back2.length + " more than" : D.fresh.length === D.back2.length ? "the same as" : D.back2.length - D.fresh.length + " fewer than") + " on " + nice(D.prev) : "") : "No school is at risk") : "Loading your schools") + ". " + pl(D.low, "school is", "schools are") + " below 40% usage. " + D.never + (D.range ? " had no principal call in these dates." : " have never had a principal call.")) + cards([
      ["Active schools", D.active, D.impl ? D.impl + " more being set up" : "In the usage report", 0, "--blu", function () { openTab("calls"); }],
      ["At risk", D.risk, D.silent + " with no calls or tasks", 4, "--red", alertGo(D, "silent-active-schools")],
      ["Below 40% usage", D.low, "Latest usage report", 3, "--amb", alertGo(D, "below-40-usage")],
      ["Improved", D.up, D.down + " declined, " + D.same + " same", 2, "--grn", function () { press(".xv-usage-link"); }],
      ["New modules used", D.adopt, D.drop + " dropped", 1, "--k", alertGo(D, "dropped-modules")],
      ["Silent groups", D.wa.quiet, "No WhatsApp for 30+ days", 5, "--m", function () { openTab("whatsapp"); }]]);
    html += '<section class="xl-k"><div class="xl-hd"><h2>Schools at risk</h2><span class="xl-n">' + (D.risk > D.reg.length ? "Top " + D.reg.length + " of " + D.risk + ", m" : "M") + "ost urgent first. Health looks at usage, calls and open tasks.</span></div>" + (D.reg.length ? table(["School", "CSM", "Plan", "Health", "Usage", "Last principal call", "Open tasks", ""], (showAll ? D.reg : D.reg.slice(0, 6)).map(function (r) {
      var n = lastCall(D, r);
      return ["<b>" + esc(r.name) + "</b>" + (r.silent ? '<div class="xl-n">No calls or tasks in 30 days</div>' : ""), esc(r.csm), esc(r.pkg), '<span style="display:grid;grid-template-columns:90px 30px;gap:9px;align-items:center">' + track(r.health, 100, r.health < 50 ? RED : "#f5a524") + "<b>" + r.health + "</b></span>", esc(r.use), n < 0 || n >= 30 ? pill(callText(D, n), 4, "--red") : pill(callText(D, n), 5, "--m"), r.open, escalate(r)];
    }), 900) + (D.reg.length > 6 ? '<div style="margin-top:12px">' + more("Show all " + D.reg.length, "Show the first 6", showAll, function () { showAll = !showAll; paint(); }) + "</div>" : "") + rangeNote(D) : none(D.ready ? "No school is at risk." : "Loading.")) + "</section>";
    var chips = function (l, c, k) { return l.length ? '<div class="xl-chips">' + l.slice(0, 10).map(function (n) { return pill(esc(n), c, k); }).join("") + (l.length > 10 ? '<span class="xl-n">and ' + (l.length - 10) + " more</span>" : "") + "</div>" : '<span class="xl-n">None</span>'; };
    var ch = '<div class="xl-k"><h2>What changed</h2>' + (D.prev ? '<div class="xl-n">Compared with ' + nice(D.prev) + "</div><h3>Newly at risk</h3>" + chips(D.fresh, 4, "--red") + "<h3>Recovered</h3>" + chips(D.back2, 2, "--grn") : none(D.range || D.csm ? "Choose All time and All CSMs to compare with last week." : "The comparison starts once this browser has a saved list that is 6 days old.")) +
      "<h3>Low usage, now improving</h3>" + (D.better.length ? table(["School", "Before", "Now"], D.better.slice(0, 4).map(function (r) { return [esc(r[0]), esc(r[2]), '<b class="xl-up">' + esc(r[3]) + "</b>"]; }), 260) : '<span class="xl-n">None in the latest usage report</span>') + "</div>";
    var b = D.wa.bands, wa = '<div class="xl-k"><div class="xl-hd"><h2>WhatsApp group activity</h2><button type="button" class="xl-b"' + on(function () { openTab("whatsapp"); }) + ' aria-label="Open WhatsApp Activity">Open</button></div><div class="xl-n">' + pl(D.wa.all, "group") + ", by days since the last message</div>" + (D.wa.all ? '<div style="margin-top:12px">' + bars([["0 to 7 days", b[0] || 0, T], ["8 to 29 days", b[1] || 0, B], ["30 to 59 days", b[2] || 0, A], ["60+ days", b[3] || 0, RED], ["No date", D.wa.unknown, "#c9c5da"]]) + "</div>" : none("No WhatsApp report in this browser yet.")) + "</div>";
    var un = D.alerts.filter(function (a) { return a.key === "unmatched-task-schools"; })[0];
    var fix = '<div class="xl-k"><h2>Data to fix</h2><div class="xl-n">These can make the numbers wrong</div><div style="margin-top:6px">' + [
      [un ? un.n : 0, "Unknown school names", "Used in tasks" + (D.match ? ". " + D.match + " of tasks match a school" : ""), "Map names", function () { press("#xvOpenNameMapperBtn"); }],
      [D.silent, "Schools with no calls or tasks", "In the last 30 days", "See list", D.silent ? alertGo(D, "silent-active-schools") : null],
      [D.impl, "Schools being set up", "Not counted in usage", "", null]].map(function (r) { return '<div class="xl-al">' + pill(r[0], r[0] && r[3] ? 3 : 5, r[0] && r[3] ? "--amb" : "--m") + "<span><b>" + r[1] + '</b><span class="xl-n">' + r[2] + "</span></span>" + (r[4] ? '<button type="button" class="xl-b"' + on(r[4]) + ">" + r[3] + "</button>" : "<span></span>") + "</div>"; }).join("") + "</div></div>";
    return html + '<section class="xl-row three">' + ch + wa + fix + "</section>";
  }

  function reviews(D) {
    var crit = D.esc.filter(function (e) { return e.severity === "Critical"; }).length, td = D.logged(iso(0)), no = td.filter(function (x) { return !x[1]; }).length, lowShare = D.active ? D.low / D.active : 0, cr = D.schools ? D.conn / D.schools * 100 : 0, sla = D.sdm.all ? (D.sdm.all - D.sdm.late) / D.sdm.all * 100 : 100;
    var tag = function (n) { return [pill("Good", 2, "--grn"), pill("Watch", 3, "--amb"), pill("Act now", 4, "--red")][n]; };
    var rows = [
      ["Schools", lowShare > 0.15 ? 2 : D.risk ? 1 : 0, D.risk + " of " + D.active + " active schools are at risk, and " + D.low + " are below 40% usage. " + D.silent + " had no calls or tasks in the last 30 days."],
      ["Principal calls", cr < 50 ? 2 : D.never ? 1 : 0, pct(D.conn, D.schools) + " of schools are connected (" + D.conn + " of " + D.schools + "). " + D.never + (D.range ? " had no call in these dates." : " have never been called.")],
      ["Delivery", D.over > 5 || sla < 85 ? 2 : D.over || D.sdm.late ? 1 : 0, "CSMs completed " + pct(D.done, D.total) + " of tasks and SDMs " + pct(D.sdm.done, D.sdm.all) + ". " + pl(D.over, "CSM follow-up is", "CSM follow-ups are") + " overdue, and " + pl(D.sdm.late, "SDM task", "SDM tasks") + "."],
      ["Team", no ? 1 : 0, td.length - no + " of " + pl(td.length, "CSM has", "CSMs have") + " logged tasks today. The team logged " + hm(D.week[3][1]) + " in the last 7 days."]];
    var act = rows.filter(function (r) { return r[1] === 2; }).length;
    return section("reviews", "Reviews and reports", (D.esc.length ? pl(D.esc.length, "escalation is", "escalations are") + " open" + (crit ? ", and " + crit + (crit === 1 ? " is" : " are") + " critical" : "") : "No open escalations") + ". " + (act ? pl(act, "area", "areas") + " of 4 in the CEO brief " + (act === 1 ? "needs" : "need") + " action." : "No area in the CEO brief needs action.")) +
      '<section class="xl-k"><div class="xl-hd"><h2>CEO brief</h2><span style="display:flex;flex-wrap:wrap;gap:7px"><button type="button" class="xl-b"' + on(function () { press("#xvCopyDigest"); }) + '>Copy digest</button><button type="button" class="xl-b go"' + on(function () { press("#xvPrint"); }) + ">Print report</button></span></div>" + (D.ready ? rows.map(function (r) { return '<div class="xl-br"><div class="xl-hd"><b>' + r[0] + "</b>" + tag(r[1]) + "</div><p>" + r[2] + "</p></div>"; }).join("") : none("Loading.")) + "</section>";
  }

  // ------------------------------------------------------------------ draw
  function clean(el) { // plain titles in the page's own cards
    qa("h3,b,button,p", el).forEach(function (n) {
      var t = n.firstChild;
      if (!t || t.nodeType !== 3) return;
      var v = t.nodeValue.replace(/^[\s\p{Extended_Pictographic}\uFE0F\u200D⬇]+(?=\S)/u, "").replace("Manager Escalations & Issues Log", "Escalations").replace("Performance Review", "performance review").replace("Select one CSM in the Executive Filter above", "Choose one CSM at the top of this page").replace("Download Word Report", "Download Word report").replace("Download SDM Word Report", "Download Word report");
      if (v !== t.nodeValue) t.nodeValue = v;
    });
  }
  function layout() {
    var focus = q(":scope > .xv-focusbar");
    Array.prototype.forEach.call(view.children, function (n) {
      if (n === top || PARTS.indexOf(n) > -1) return;
      var h = txt(q("h3", n)), show = focus ? n === focus || /SDM performance review/i.test(h)
        : n.id === "dashboard-kpi-cards" ? showKpi : n.id === "xvInsightsPack" ? showPack
        : n.classList.contains("xv-card") && n.id !== "daily-tasks-calls-panel" && /performance review|escalations/i.test(h);
      n.classList.toggle("xl-on", !!show);
      if (show && !n.__clean) { n.__clean = true; clean(n); }
    });
    PARTS.forEach(function (n) { n.hidden = !!focus; });
  }
  function paint() {
    if (!view.children.length) return;
    if (top.parentNode !== view) { [end, mid, main, top].forEach(function (n) { view.insertBefore(n, view.firstChild); }); }
    view.classList.add("xl");
    layout();
    mark();
    var dark = document.documentElement.getAttribute("data-glass") === "dark", db = q("#xl-dark", top);
    if (db.textContent !== (dark ? "Light" : "Dark")) db.textContent = dark ? "Light" : "Dark";
    var sy = qa(".xv-sdot").map(function (s) {
      var t = txt(s), n = t.split(":")[0], c = (t.match(/(\d{1,2}:\d{2})(?::\d{2})?\s*([ap]m)?/i) || []), bad = /error|fail|offline/i.test(t), busy = /syncing|loading/i.test(t);
      return '<span class="' + (bad ? "bad" : busy ? "busy" : "") + '"><i></i>' + esc(n) + (bad ? " sync error" : busy ? " syncing" : c[1] ? " " + c[1] + (c[2] ? " " + c[2].toUpperCase() : "") : "") + "</span>";
    }).join("");
    if (top.__sy !== sy) { top.__sy = sy; q("#xl-sync", top).innerHTML = sy; }
    if (main.hidden) return;
    var D;
    try { D = read(); } catch (e) { if (window.console) console.error("exec-look", e); return; }
    var sub = "All modules in one place, " + (D.csm || "all CSMs") + (D.range ? ", " + (D.from ? nice(D.from) : "start") + " to " + (D.to ? nice(D.to) : "today") : "");
    if (q("#xl-sub", top).textContent !== sub) q("#xl-sub", top).textContent = sub;
    var sel = q("#xl-csm", main), opts = '<option value="">All CSMs</option>' + D.roster.map(function (n) { return '<option value="' + esc(n) + '">' + esc(n) + "</option>"; }).join("");
    if (sel.__h !== opts) { sel.__h = opts; sel.innerHTML = opts; }
    if (document.activeElement !== sel || sel.value !== D.csm) sel.value = D.csm;
    [["xl-from", D.from], ["xl-to", D.to]].forEach(function (x) { var e = $(x[0]); if (e && document.activeElement !== e) e.value = x[1]; });
    qa("[data-preset-x]", main).forEach(function (b) { var o = q('.xv-slicer .xv-pill[data-preset="' + b.getAttribute("data-preset-x") + '"]'), is = !!o && o.classList.contains("on"); b.classList.toggle("on", is); b.setAttribute("aria-pressed", String(is)); });
    acts = [];
    put($("xl-body"), today(D) + schools(D) + team(D));
    put(mid, modules(D));
    put(end, reviews(D));
    mark();
  }
  function put(body, html) {
    if (body.__h === html) return;
    var f = document.activeElement, at = f && body.contains(f) ? qa("button,input,select", body).indexOf(f) : -1;
    body.__h = html; body.innerHTML = html;
    if (at > -1) { var n = qa("button,input,select", body)[at]; if (n) n.focus({ preventScroll: true }); }
  }
  // The page saves today's at-risk list on every redraw. Only the All time list is right for comparing weeks,
  // so when dates are chosen, use the filtered list on screen but keep the All time one saved.
  function readRisk() {
    if (($("xvCsm") || {}).value) return;
    var key = "eloit_exec_risk_snapshots_v1", s = store(key, {}), t = iso(0), range = ($("xvFrom") || {}).value || ($("xvTo") || {}).value;
    riskNames = Array.isArray(s[t]) ? s[t] : [];
    if (!range) allTimeNames = riskNames;
    else if (allTimeNames) { s[t] = allTimeNames; try { localStorage.setItem(key, JSON.stringify(s)); } catch (e) {} }
  }
  function safePaint() { try { paint(); } catch (e) { view.classList.remove("xl"); if (window.console) console.error("exec-look", e); } }

  var st = document.createElement("style");
  st.id = "exec-look-style"; st.textContent = css;
  document.head.appendChild(st);
  if (!document.querySelector('link[href*="family=Inter"]')) { var ln = document.createElement("link"); ln.rel = "stylesheet"; ln.href = "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap"; document.head.appendChild(ln); }
  // The page redraws itself after each sync: put the new layout back in the same moment, at the same place
  new MutationObserver(function () {
    if (top.parentNode === view) return;
    var keep = scroll;
    readRisk();
    safePaint();
    view.scrollTop = keep;
  }).observe(view, { childList: true });
  readRisk();
  safePaint();
  setInterval(function () { if (!view.hidden && !document.hidden) safePaint(); }, 1500);
})();
