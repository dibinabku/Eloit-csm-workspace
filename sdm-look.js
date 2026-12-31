/* SDM page look and layout. One file for both places:
   - SDM Report in the workspace (loaded by exec-overrides.js into the SDM frame)
   - the individual SDM login (loaded by sdm/index.html)
   It only changes how the SDM app is shown. Saving, syncing, exporting and storage stay in the app itself.
   If this file does not load, the app shows its earlier look. */
(function () {
  "use strict";
  if (window.__sdmLook || typeof renderAll !== "function" || typeof getWorkspaceTasks !== "function") return;
  window.__sdmLook = true;

  var COLORS = [["#a893ff", "#7c5cff"], ["#5fd9c2", "#19b59c"], ["#ffc861", "#f5a524"], ["#7cc4f7", "#2b9be6"], ["#c9c5da", "#a9a4c0"]];
  var DAY_GOAL = WEEKLY_TARGET_MINS / 5; // the 40-hour week over 5 days
  var acts = {}, firstPaint = true, lastDone = null;

  function $(id) { return document.getElementById(id); }
  function esc(s) { return escapeHtml(s).replace(/'/g, "&#39;"); }
  function person() { return typeof loggedInRole === "string" && loggedInRole && loggedInRole !== "EXEC" ? loggedInRole : ""; }
  function first(n) { return String(n || "").trim().split(/\s+/)[0]; }
  function hm(min) {
    min = Math.round(min);
    var h = Math.floor(min / 60), m = min % 60;
    return h ? h + "h" + (m ? " " + m + "m" : "") : m + "m";
  }
  function pct(a, b) { return (b ? a / b * 100 : 0).toFixed(2) + "%"; }
  function plural(n, one, many) { return n + " " + (n === 1 ? one : many || one + "s"); }
  function low(s) { return String(s || "").trim().toLowerCase(); }
  function done(t) { return t.status === "Completed"; }
  function mins(l) { return sumMinutes(l); }
  function day(t) { return normalizeDateStr(t.date); }
  function isIso(d) { return /^\d{4}-\d{2}-\d{2}$/.test(d); }
  function newestFirst(a, b) { return day(b).localeCompare(day(a)); }

  // Put html in an element only when it changed, so focus and hover are not lost on every sync
  function put(id, html, fns) {
    acts[id] = fns || [];
    var el = $(id);
    if (el && el.__html !== html) { el.__html = html; el.innerHTML = html; }
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-sl]");
    var box = b && b.closest("[data-slbox]");
    var fn = box && acts[box.id] && acts[box.id][+b.getAttribute("data-sl")];
    if (fn) fn(b);
    var menu = $("sl-menu");
    if (menu && !menu.hidden && !(e.target.closest && e.target.closest("#sl-menuwrap") && !e.target.closest("#sl-menu"))) toggleMenu(false);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && $("sl-menu") && !$("sl-menu").hidden) { toggleMenu(false); $("sl-menubtn").focus(); }
  });
  function toggleMenu(open) { $("sl-menu").hidden = !open; $("sl-menubtn").setAttribute("aria-expanded", String(open)); }

  // ---------------------------------------------------------------- styles
  var css = `
#sl-hidden{display:none!important}
@media print{#sl-top,#sl-filter,#sl-dash,#sl-todo{display:none!important}}
@media screen{
html{--g:#f5f3f9;--c:#fff;--e:#e6e0f0;--l:#efebf6;--i:#1c1830;--m:#5d5a72;--s:#f3f0fa;--k:#5b3fd6;--ok:#0f9f89;--h1:#e9e2ff;--h2:#dff1ff;--h3:#d9f7ee;--red:#b83240;--amb:#8f5300;--grn:#0a6b5b;--blu:#1267a8;--t0:#e0f1ff;--t1:#e9e2ff;--t2:#dcf7ef;--t3:#fff4dd;--t4:#ffe5e6;--t5:#eeecf4}
html.dark{--g:#0f141d;--c:#171c29;--e:#2b3246;--l:#262d3e;--i:#f3f4fb;--m:#aab3c9;--s:#222a3c;--k:#b9a8ff;--ok:#22b89f;--h1:#2c2352;--h2:#17324a;--h3:#12403a;--red:#ff9d9d;--amb:#ffc861;--grn:#5fe0c6;--blu:#8fd0fa;--t0:#143450;--t1:#2c2352;--t2:#12392f;--t3:#3b2e14;--t4:#43202a;--t5:#262c3b;--input-bg:#171c29;--input-border:#39425a;--ring-track:#262d3e}
html body.sl{background:var(--g)!important;color:var(--i)}
body.sl [hidden]{display:none!important}
html body.sl .font-mono{font-family:Inter,system-ui,sans-serif;font-variant-numeric:tabular-nums}
html body.sl .text-xs{font-size:13px;line-height:1.45}
html body.sl .text-\\[11px\\],html body.sl .text-\\[10px\\]{font-size:12px;line-height:1.4}
body.sl :is(button,input,select,a):focus-visible{outline:2px solid var(--k)!important;outline-offset:2px}
html body.sl .input-light:focus{border-color:var(--k);box-shadow:0 0 0 3px rgba(124,92,255,.2)}
body.sl main{padding:14px 24px 26px!important}
html body.sl .glass-panel{background:var(--c)!important;border:1px solid var(--e)!important;border-radius:18px;box-shadow:none!important;backdrop-filter:none}
body.sl .glass-panel:hover{transform:none}
/* header */
html body.sl header.sticky{background:linear-gradient(115deg,#271538,#41215e)!important;border-bottom:0!important;backdrop-filter:none}
#sl-bar{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px 14px;padding:11px 24px;color:#fff}
#sl-bar h1{margin:0;font-size:18px;line-height:1.3;font-weight:700}
#sl-bar p{margin:0;font-size:13px;color:#e2d3f3!important}
html body.sl header.sticky #sl-bar h1{color:#fff!important}
#sl-id{display:flex;align-items:center;gap:12px}
#sl-face{width:42px;height:42px;display:grid;place-items:center;border-radius:50%;background:linear-gradient(135deg,#6a49f2,#1f79bd);font-weight:700;color:#fff}
#sl-tools{display:flex;flex-wrap:wrap;align-items:center;gap:8px}
body.sl .sl-b,html body.sl #sl-tools #headerRefreshBtn,html body.sl #sl-tools #themeToggleBtn{display:inline-flex;align-items:center;justify-content:center;gap:7px;min-height:42px;padding:0 14px;border:1px solid var(--e)!important;border-radius:11px;background:var(--c)!important;color:var(--i)!important;font-size:13px;font-weight:600;cursor:pointer;white-space:nowrap}
body.sl .sl-b:hover,html body.sl #sl-tools #headerRefreshBtn:hover,html body.sl #sl-tools #themeToggleBtn:hover{background:var(--s)!important}
body.sl .sl-b.go{background:#0b7d6b!important;border-color:#0b7d6b!important;color:#fff!important}
body.sl .sl-b.go:hover{background:#086456!important}
#sl-sync{display:inline-flex;align-items:center;gap:7px;min-height:42px;padding:0 8px;border:0;border-radius:9px;background:transparent;color:#a9f3e2;font-size:13px;font-weight:600;cursor:pointer}
#sl-sync i{width:8px;height:8px;border-radius:50%;background:#2dd4bf}
#sl-sync[data-s=busy]{color:#ffd98a}#sl-sync[data-s=busy] i{background:#fbbf24}
#sl-sync[data-s=bad]{color:#ffc0c0}#sl-sync[data-s=bad] i{background:#f87171}
#sl-menuwrap{position:relative}
#sl-menu{position:absolute;right:0;top:48px;z-index:60;width:250px;padding:6px;border:1px solid var(--e);border-radius:13px;background:var(--c);box-shadow:0 16px 36px rgba(20,10,40,.28)}
#sl-menu button{display:block;width:100%;min-height:42px;padding:0 12px;border:0;border-radius:9px;background:transparent;color:var(--i);font-size:13px;font-weight:600;text-align:left;cursor:pointer}
#sl-menu button:hover{background:var(--s)}
#sl-tabs{display:flex;gap:6px;padding:7px 24px;margin:0!important;background:var(--c);border-bottom:1px solid var(--e);overflow-x:auto}
html body.sl #sl-tabs .nav-tab{min-height:42px;padding:0 16px;border:0!important;border-radius:10px;background:transparent!important;color:var(--i)!important;font-size:14px;font-weight:600}
html body.sl #sl-tabs .nav-tab:hover{background:var(--s)!important}
html body.sl #sl-tabs .nav-tab.bg-emerald-50{background:#3a1d56!important;color:#fff!important}
html.dark body.sl #sl-tabs .nav-tab.bg-emerald-50{background:#4b2a6e!important}
#sl-tabs .nav-tab svg{display:none}
/* filters */
#sl-filter{display:flex;flex-wrap:wrap;justify-content:space-between;gap:10px;margin-bottom:13px}
#sl-filter #execWorkspaceSwitcherGroup{gap:4px;padding:4px;background:var(--c)!important;border:1px solid var(--e)!important;border-radius:13px}
html body.sl .ws-btn{min-height:38px;padding:0 15px;border:0!important;border-radius:9px;background:transparent!important;color:var(--m)!important;font-weight:600;box-shadow:none!important}
html body.sl .ws-btn:hover{background:var(--s)!important}
html body.sl .ws-btn.bg-white{background:#5b3fd6!important;color:#fff!important}
#sl-dates{display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:0!important;background:none!important;border:0!important}
#sl-dates>svg{display:none}
html body.sl #sl-dates :is(button,input){min-height:42px;padding:0 13px;border:1px solid var(--e)!important;border-radius:11px;background:var(--c)!important;color:var(--i)!important;font-size:13px;font-weight:600}
html body.sl #sl-dates button:hover{background:var(--s)!important}
html body.sl #sl-dates button.on{border-color:var(--k)!important;color:var(--k)!important}
html body.sl #sl-dates .hidden{display:none}
/* banner and cards */
#sl-top{margin-bottom:13px}
.sl-hero{display:flex;align-items:center;justify-content:space-between;gap:20px;padding:11px 20px;border:1px solid var(--e);border-radius:18px;background:linear-gradient(110deg,var(--h1),var(--h2) 52%,var(--h3))}
.sl-hero h2{margin:0;font-size:20px;line-height:1.3;font-weight:700;letter-spacing:-.02em;color:var(--i)}
.sl-hero p{margin:2px 0 0;font-size:14px;color:var(--m)}
.sl-ring{display:flex;align-items:center;gap:11px;flex:none}
.sl-ring svg{transform:rotate(-90deg)}
.sl-ring b{display:block;font-size:18px;line-height:1.2;font-weight:700}
.sl-ring span{font-size:12px}
.sl-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-top:10px}
.sl-cards.eight{grid-template-columns:repeat(4,1fr)}
@media (min-width:1080px){.sl-cards.eight{grid-template-columns:repeat(8,1fr)}}
.sl-card{min-width:0;padding:11px 13px;border:1px solid var(--e);border-radius:15px;text-align:left;color:var(--i);cursor:pointer}
.sl-card:hover{border-color:var(--k)}
.sl-card span{display:block;font-size:13px;line-height:1.4;font-weight:600}
.sl-card b{display:block;font-size:22px;line-height:1.3;font-weight:700;letter-spacing:-.02em;white-space:nowrap}
.sl-card small{display:block;font-size:12px;line-height:1.4;color:var(--m)}
/* panels */
#sl-dash{display:flex;flex-direction:column;gap:13px}
.sl-row{display:grid;gap:13px;grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr))}
.sl-row.three{grid-template-columns:repeat(auto-fit,minmax(min(100%,330px),1fr))}
.sl-k{min-width:0;padding:19px 21px;border:1px solid var(--e);border-radius:18px;background:var(--c)}
.sl-k h2,html body.sl .sl-h2{margin:0;font-size:17px;line-height:1.35;font-weight:700;color:var(--i)}
.sl-n{font-size:13px;color:var(--m)}
.sl-head{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px 12px}
.sl-key{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:13px;color:var(--m)}
.sl-key span{display:inline-flex;align-items:center;gap:6px}.sl-key i{width:10px;height:10px;border-radius:3px}
.sl-days{position:relative;display:flex;align-items:flex-end;gap:7px;height:232px;margin-top:12px}
.sl-day{flex:1;min-width:0;height:100%;padding:0;border:0;background:transparent;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:5px;color:var(--i);cursor:pointer}
.sl-day b{position:relative;padding:0 3px;font-size:12px;font-weight:700;white-space:nowrap;background:var(--c)}
.sl-day i{flex:none;display:block;width:100%;max-width:36px;border-radius:8px 8px 3px 3px;overflow:hidden}
.sl-day i u{display:block}
.sl-day:hover i{filter:brightness(1.08)}
.sl-day small{font-size:12px;color:var(--m);white-space:nowrap}
.sl-goal{position:absolute;left:0;right:0;border-top:2px dashed var(--k);opacity:.6}
.sl-pair{display:grid;gap:14px;margin-top:14px}
.sl-pair .t{display:flex;justify-content:space-between;margin-bottom:5px;font-size:14px;font-weight:600}
.sl-pair .t b:first-child{color:var(--k)}.sl-pair .t b:last-child{color:var(--grn)}
.sl-pair .t{gap:8px}.sl-pair .t span{text-align:center}.sl-pair .t b:last-child{text-align:right}.sl-pair small{font-size:12px;font-weight:500;color:var(--m);white-space:nowrap}
.sl-pair .g{display:flex;gap:3px;height:12px;overflow:hidden;border-radius:99px;background:var(--s)}
.sl-pair .g:has(i+i){background:none}
.sl-pair .g i{min-width:4px}
.sl-bars{display:grid;gap:3px;margin-top:9px}
.sl-bar{display:grid;grid-template-columns:128px minmax(0,1fr) 70px;gap:10px;align-items:center;min-height:36px;padding:0;border:0;background:transparent;color:var(--i);font-size:13px;font-weight:600;text-align:left;cursor:pointer}
.sl-bar:hover>span:first-child{color:var(--k)}
.sl-bar>span:first-child{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sl-bar>span:last-child{text-align:right;white-space:nowrap}
.sl-track{display:flex;height:11px;border-radius:99px;background:var(--s);overflow:hidden}
.sl-track i{display:block;height:100%}
.sl-t{overflow-x:auto;margin-top:11px}
.sl-t table{width:100%;min-width:460px;border-collapse:collapse;font-size:14px}
.sl-t th{padding:9px 12px;text-align:left;font-size:12px;font-weight:600;color:var(--m);background:var(--s);white-space:nowrap}
.sl-t td{padding:10px 12px;border-bottom:1px solid var(--l);vertical-align:middle}
.sl-pill{display:inline-block;padding:4px 11px;border-radius:99px;font-size:12px;font-weight:600;white-space:nowrap}
.sl-clip{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.sl-split{margin-top:15px}
.sl-split .bar{display:flex;gap:3px;height:13px;margin-top:7px;border-radius:99px;overflow:hidden}
.sl-split .bar button{min-width:4px;padding:0;border:0;cursor:pointer}
.sl-week{display:grid;gap:17px;margin-top:18px;font-size:14px}
.sl-week .t{display:flex;justify-content:space-between;margin-bottom:6px}
.sl-week .sl-track{height:12px}
/* my day */
#sl-day{display:flex;flex-wrap:wrap;gap:13px}
#sl-day>.glass-panel{flex:999 1 560px;min-width:0;padding:19px 21px!important}
#sl-todo{flex:1 1 380px;min-width:0}
.sl-do{display:grid;grid-template-columns:42px minmax(0,1fr) auto;gap:9px;align-items:center;padding:7px 0;border-bottom:1px solid var(--l);font-size:14px}
.sl-do .tick{width:42px;height:42px;display:grid;place-items:center;padding:0;border:0;background:transparent;cursor:pointer}
.sl-do .tick i{width:25px;height:25px;display:grid;place-items:center;border:2px solid var(--m);border-radius:50%}
.sl-do .tick svg{opacity:0;color:#fff}.sl-do .tick:hover i{border-color:var(--ok);background:var(--ok)}.sl-do .tick:hover svg{opacity:1}
.sl-do .open{min-width:0;padding:0;border:0;background:transparent;color:var(--i);text-align:left;cursor:pointer}
.sl-do .open b{font-weight:600}.sl-do .open:hover b{color:var(--k)}
.sl-undo{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:10px;padding:6px 6px 6px 13px;border-radius:12px;background:var(--t2);font-size:13px}
/* task form */
html body.sl #quickTaskForm{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px}
html body.sl #quickTaskForm>div{grid-column:auto!important;min-width:0}
html body.sl #quickTaskForm>div.sl-full{grid-column:1/-1!important}
body.sl #quickTaskForm .sl-first{order:-1}
body.sl #quickTaskForm label{margin-bottom:5px;font-size:13px!important;font-weight:600;color:var(--i)!important}
body.sl #quickTaskForm :is(input,select){min-height:42px;border-radius:11px;font-size:14px;font-weight:400}
body.sl #quickTaskForm button[type=submit]{min-height:44px;background:#0b7d6b!important;box-shadow:none!important;font-size:14px;font-weight:600}
body.sl #quickTaskForm button[type=submit]:hover{background:#086456!important}
#sl-quick{display:flex;flex-wrap:wrap;align-items:center;gap:8px}
html body.sl #sl-quick button{min-height:38px;padding:0 13px;border:1px solid var(--e)!important;border-radius:10px;background:var(--c)!important;color:var(--i)!important;font-size:13px;font-weight:600}
html body.sl #sl-quick button:hover{background:var(--s)!important}
html body.sl #timerBox{padding:4px 4px 4px 13px;border:0!important;border-radius:13px;background:var(--s)!important}
body.sl #timerBox button{min-height:38px;padding:0 13px;border-radius:10px;font-size:13px}
html body.sl #timerBox button:not(#timerToggleBtn){background:var(--c)!important;color:var(--i)!important;border:1px solid var(--e)!important}
html body.sl #timerToggleBtn{background:#0b7d6b!important}html body.sl #timerToggleBtn.bg-amber-600{background:#a35400!important}
#sl-day .border-b{border:0!important;padding-bottom:0;margin-bottom:13px}
body.sl #quickTaskForm div:has(>label){margin-bottom:0}
/* task table */
html body.sl #sl-reg :is(th,td){padding-left:9px;padding-right:9px}
html body.sl #sl-reg td:nth-child(2){min-width:190px}html body.sl #sl-reg td:nth-child(3){min-width:110px}
#sl-reg tbody button svg{display:none}
html body.sl .quick-pill{min-height:40px;padding:0 14px;border:1px solid var(--e)!important;border-radius:99px;background:var(--c)!important;color:var(--i)!important;font-weight:600}
html body.sl .quick-pill:hover{background:var(--s)!important}
html body.sl .quick-pill.bg-emerald-50{background:#5b3fd6!important;border-color:#5b3fd6!important;color:#fff!important}
body.sl #sl-reg :is(input,select,.sl-csv){min-height:40px}
body.sl #taskTableBody select,body.sl #summaryDailyRegisterBody select{min-height:34px;border-radius:9px}
html body.sl #sl-reg .overflow-x-auto,html body.sl #view-summary .overflow-x-auto{border-color:var(--e)!important;background:var(--c)!important}
html body.sl thead tr.bg-slate-50{background:var(--s)!important}
html body.sl thead tr.bg-slate-50 th{font-size:12px;font-weight:600;letter-spacing:0;text-transform:none;color:var(--m)!important}
html body.sl .divide-slate-100>:not([hidden])~:not([hidden]),html body.sl :is(.border-slate-100,.border-slate-200){border-color:var(--l)!important}
html body.sl .text-slate-400{color:var(--m)!important}
html body.sl .text-slate-300{color:var(--m)!important}
html body.sl .text-slate-500,html body.sl .text-slate-600{color:var(--m)!important}
html body.sl :is(.text-slate-700,.text-slate-800,.text-slate-900){color:var(--i)!important}
html body.sl .bg-slate-100:not(button),html body.sl .bg-slate-50\\/80,html body.sl .bg-slate-50:not(tr):not(button){background-color:var(--s)!important}
html body.sl .text-amber-700,html body.sl .text-amber-800,html body.sl .text-orange-700{color:var(--amb)!important}
html body.sl .text-emerald-700,html body.sl .text-emerald-800{color:var(--grn)!important}
html body.sl .text-sky-700{color:var(--blu)!important}
html body.sl .text-rose-700,html body.sl .text-rose-600{color:var(--red)!important}
body.sl.sl-me #taskTableBody td:first-child .font-semibold{display:none}
html body.sl.sl-me #taskTableBody td:first-child .font-mono{font-size:13px;color:var(--i)!important}
/* clicked-item list and extra analysis */
html body.sl #drillPanel{border:2px solid var(--k)!important}
#drillPanel .overflow-x-auto{max-height:460px;overflow:auto}
html body.sl #drillTitle{font-size:17px}
#insightsPanel{margin:0!important}
#insightsPanel>h2{margin:4px 0 10px;font-size:17px!important;font-weight:700}
html body.sl #insightsPanel>.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr));gap:13px}
html body.sl #insightsPanel .glass-panel{grid-column:auto!important;min-width:0;padding:19px 21px}
html body.sl #insightsPanel h3{font-size:16px;margin:0}
html body.sl #insightsPanel table{font-size:13px}
html body.sl #insightsPanel table.w-full thead tr{background:var(--s)}
html body.sl #insightsPanel table.w-full :is(th,td){padding:8px 11px}
html body.sl #insightsPanel table:not(.w-full){font-size:12px}html body.sl #insightsPanel table:not(.w-full) td{padding:5px 4px}
/* daily summary */
html body.sl #view-summary>.glass-panel:first-child{background:linear-gradient(110deg,var(--h1),var(--h2) 52%,var(--h3))!important;padding:14px 20px}
html body.sl #view-summary>.glass-panel:first-child h2{font-size:20px;font-weight:700}
html body.sl #view-summary>.glass-panel:first-child :is(p,span){color:var(--m)!important}
html body.sl #view-summary>.glass-panel:first-child .text-purple-700{color:var(--k)!important}
html body.sl #view-summary>.glass-panel:first-child .w-11{display:none}
html body.sl #view-summary .no-print>:is(button,input){min-height:42px;border-radius:11px;border-color:var(--e)!important;background:var(--c)!important;color:var(--i)!important}
html body.sl #view-summary .no-print>button[onclick*=print]{background:#0b7d6b!important}
html body.sl #view-summary .no-print>button[onclick*=print] :is(span,svg){color:#fff!important}
html body.sl #view-summary>.grid:nth-child(2){gap:10px}
html body.sl #view-summary>.grid:nth-child(2)>.glass-panel{padding:11px 14px;border-radius:15px}
html body.sl #view-summary>.grid:nth-child(2)>.glass-panel:nth-child(1){background:linear-gradient(135deg,var(--t2),var(--c) 130%)!important}
html body.sl #view-summary>.grid:nth-child(2)>.glass-panel:nth-child(2){background:linear-gradient(135deg,var(--t0),var(--c) 130%)!important}
html body.sl #view-summary>.grid:nth-child(2)>.glass-panel:nth-child(3){background:linear-gradient(135deg,var(--t3),var(--c) 130%)!important}
html body.sl #view-summary>.grid:nth-child(2)>.glass-panel:nth-child(4){background:linear-gradient(135deg,var(--t4),var(--c) 130%)!important}
html body.sl #view-summary>.grid:nth-child(2) .text-2xl{margin:0;font-size:22px;line-height:1.3;font-weight:700}
html body.sl #view-summary h3{font-size:16px}
html body.sl #view-summary .h-1\\.5{height:9px}
html body.sl #view-summary .bg-emerald-500{background:linear-gradient(90deg,#19b59c,#5fd9c2)}
html body.sl #view-summary .bg-sky-500{background:linear-gradient(90deg,#2b9be6,#7cc4f7)}
html body.sl #view-summary .bg-purple-500{background:linear-gradient(90deg,#7c5cff,#a893ff)}
html body.sl #view-summary .bg-teal-500{background:linear-gradient(90deg,#f5a524,#ffc861)}
}
@media screen and (max-width:760px){
html body.sl header.sticky{position:static}
#sl-bar,#sl-tabs{padding-left:14px;padding-right:14px}body.sl main{padding:12px 14px 22px!important}
.sl-hero{padding:12px 15px}.sl-hero h2{font-size:18px}
.sl-cards,.sl-cards.eight{grid-template-columns:repeat(2,1fr)}
.sl-k{padding:16px 15px}.sl-days{gap:3px}.sl-day b{font-size:10px;padding:0}.sl-day small{font-size:10px}
.sl-bar{grid-template-columns:104px minmax(0,1fr) 62px}
#sl-menu{right:auto;left:0}.sl-pair small{display:block}
#sl-filter #execWorkspaceSwitcherGroup{flex-wrap:wrap}
}`;
  var st = document.createElement("style");
  st.id = "sdm-look-style";
  st.textContent = css;

  // ---------------------------------------------------------------- page frame (the app's own controls are moved, not copied)
  function el(tag, attrs, html) {
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    if (html) n.innerHTML = html;
    return n;
  }
  function build() {
    document.head.appendChild(st);
    document.body.classList.add("sl");
    var header = document.querySelector("header.sticky"), old = header.firstElementChild, main = document.querySelector("main");
    var nav = $("tab-tasks").parentElement, dates = $("globalFromDate").parentElement;
    var bar = el("div", { id: "sl-bar" },
      '<div id="sl-id"><span id="sl-face" aria-hidden="true" hidden></span><div><h1 id="sl-title">SDM Report</h1><p id="sl-sub"></p></div></div>' +
      '<div id="sl-tools"><button type="button" id="sl-sync" title="Google Sheets settings"><i></i><span role="status">Connecting</span></button>' +
      '<div id="sl-menuwrap"><button type="button" class="sl-b" id="sl-menubtn" aria-expanded="false" aria-controls="sl-menu">Data and settings</button><div id="sl-menu" hidden></div></div>' +
      '<button type="button" class="sl-b go" id="sl-add">Add a task</button><button type="button" class="sl-b" id="sl-out" hidden>Log out</button></div>');
    header.insertBefore(bar, old);
    var tools = $("sl-tools");
    tools.insertBefore($("headerRefreshBtn"), $("sl-menuwrap"));
    tools.insertBefore($("themeToggleBtn"), $("sl-add"));
    nav.id = "sl-tabs";
    header.appendChild(nav);
    nav.insertBefore($("tab-dashboard"), $("tab-tasks"));
    old.id = "sl-hidden";

    [["Dropdown lists", openListsModal], ["Google Sheets, backup and import", openSyncModal], ["Export CSV", exportToCSV]].forEach(function (x) {
      var b = el("button", { type: "button" });
      b.textContent = x[0];
      b.addEventListener("click", function () { x[1](); });
      $("sl-menu").appendChild(b);
    });
    $("sl-menubtn").addEventListener("click", function () { toggleMenu($("sl-menu").hidden); });
    $("sl-sync").addEventListener("click", function () { openSyncModal(); });
    $("sl-out").addEventListener("click", function () { logoutPortal(); });
    $("sl-add").addEventListener("click", function () {
      switchTab("tasks");
      $("sl-day").scrollIntoView({ block: "center" });
      $("entryDetails").focus({ preventScroll: true });
    });

    // Filters, banner and cards
    var filter = el("div", { id: "sl-filter" });
    filter.appendChild($("execWorkspaceSwitcherGroup"));
    dates.id = "sl-dates";
    filter.appendChild(dates);
    main.insertBefore(filter, main.firstChild);
    main.insertBefore(el("div", { id: "sl-top", "data-slbox": "" }), filter.nextSibling);
    $("ws-btn-ALL").textContent = "All staff";
    var pb = dates.querySelectorAll('button[onclick*="Preset"]');
    ["Today", "7 days", "This month"].forEach(function (t, i) { if (pb[i]) pb[i].textContent = t; });
    $("globalDateClearBtn").textContent = "Clear dates";

    // Dashboard: earlier blocks stay in the page, out of sight, because the app still writes to them
    var dash = $("view-dashboard"), keep = el("div", { id: "sl-old", hidden: "" }), root = el("div", { id: "sl-dash" });
    while (dash.firstChild) keep.appendChild(dash.firstChild);
    root.appendChild(el("div", { id: "sl-main", "data-slbox": "", style: "display:contents" }));
    root.appendChild(keep.querySelector("#drillPanel"));
    root.appendChild(el("div", { id: "sl-more", "data-slbox": "", style: "display:contents" }));
    root.appendChild(keep.querySelector("#insightsPanel"));
    dash.appendChild(root);
    dash.appendChild(keep);

    // Task page: form next to "Do these next"
    var tasksView = $("view-tasks"), strip = tasksView.firstElementChild, form = $("quickTaskForm"), panel = form.parentElement;
    strip.hidden = true;
    var row = el("div", { id: "sl-day" });
    tasksView.insertBefore(row, panel);
    row.appendChild(panel);
    row.appendChild(el("div", { id: "sl-todo", "class": "sl-k", "data-slbox": "" }));
    var h = panel.querySelector("h2");
    h.className = "sl-h2";
    h.textContent = "Log a task";
    h.nextElementSibling.textContent = "Saved to Google Sheets when connected";
    var cell = function (id) { return $(id).closest("form>div"); };
    cell("entryDetails").classList.add("sl-full", "sl-first");
    cell("entryRemarks").classList.add("sl-full");
    form.lastElementChild.classList.add("sl-full");
    var quick = form.querySelector('button[onclick*="setQuickHours"]').parentElement;
    quick.id = "sl-quick";
    quick.className = "";
    ["15 min", "30 min", "45 min", "1 hour"].forEach(function (t, i) { if (quick.children[i]) quick.children[i].textContent = t; });
    quick.insertBefore(el("span", { "class": "sl-n" }, "Quick time"), quick.firstChild);
    var qrow = el("div", { "class": "sl-full" });
    qrow.appendChild(quick);
    form.insertBefore(qrow, cell("entryRemarks"));
    form.querySelectorAll("label").forEach(function (l) {
      var c = l.closest("#quickTaskForm>div"), f = c && c.querySelector("input,select");
      if (f && f.id) l.htmlFor = f.id;
    });
    cell("entryName").id = "sl-name";
    var fill = document.querySelector('#timerBox button[onclick*="applyTimer"]');
    if (fill) fill.textContent = "Use this time";

    var reg = $("taskTableBody").closest(".glass-panel");
    reg.id = "sl-reg";
    reg.insertBefore(el("h2", { "class": "sl-h2", id: "sl-regtitle" }, "Tasks"), reg.firstChild);
    reg.insertBefore(el("div", { id: "sl-regdates" }), reg.children[1]);
    $("pill-all").textContent = "All";
    $("pill-open").textContent = "Open";
    $("pill-incomplete").firstElementChild.textContent = "Entries to fix";
    $("filterSearch").setAttribute("aria-label", "Search tasks");
    [["filterStatus", "Filter by status"], ["filterProject", "Filter by project"], ["filterPriority", "Filter by priority"], ["pageSizeSelect", "Rows per page"]].forEach(function (x) { $(x[0]).setAttribute("aria-label", x[1]); });

    var mo = new MutationObserver(paintSync);
    [$("gsStatusLabel"), $("gsLastSyncTime")].forEach(function (n) { if (n) mo.observe(n, { childList: true, characterData: true, subtree: true }); });
    paintSync();
  }

  function paintSync() {
    var s = ($("gsStatusLabel") || {}).textContent || "", m = ((($("gsLastSyncTime") || {}).textContent) || "").match(/Last Sync:\s*(.+)/i);
    var t = m && !/never/i.test(m[1]) ? m[1].trim().replace(/(\d{1,2}:\d{2}):\d{2}/, "$1") : "";
    var bad = /error/i.test(s), busy = /syncing/i.test(s), local = /local/i.test(s);
    $("sl-sync").setAttribute("data-s", bad ? "bad" : busy || local ? "busy" : "ok");
    $("sl-sync").lastElementChild.textContent = bad ? "Sync error" : busy ? "Syncing" : local ? "Not connected" : t ? "Synced " + t : "Connected";
  }

  // ---------------------------------------------------------------- who is looking, and which page
  function paintFrame() {
    var me = person(), body = document.body;
    body.classList.toggle("sl-me", !!me);
    $("sl-face").hidden = !me;
    $("sl-face").textContent = me ? me.split(/\s+/).map(function (w) { return w[0]; }).filter(function (c, i, a) { return i === 0 || i === a.length - 1; }).join("").toUpperCase() : "";
    $("sl-title").textContent = me || "SDM Report";
    $("sl-sub").textContent = me ? "SDM portal, " + new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" }) : "Service delivery, " + (currentWorkspace === "ALL" ? "all staff" : currentWorkspace);
    $("sl-out").hidden = !(me && window.top === window);
    $("sl-add").hidden = !!me;
    var label = function (id, t) { var s = $(id).querySelector("span"); if (s.textContent !== t) s.textContent = t; };
    label("tab-tasks", me ? "My day" : "Task log and entry");
    label("tab-dashboard", me ? "My analytics" : "Dashboard");
    label("tab-summary", "Daily summary");
    var nav = $("sl-tabs"), a = me ? $("tab-tasks") : $("tab-dashboard");
    if (nav.firstElementChild !== a) nav.insertBefore(a, nav.firstElementChild);
    $("sl-todo").hidden = !me;
    $("sl-name").hidden = !!me && $("entryName").value === me;
    $("sl-regtitle").textContent = me ? "My tasks" : "Tasks";
    var th = $("sl-reg").querySelector("th");
    if (th) th.textContent = me ? "Date" : "Staff and date";
    placeFilter(me);
    var f = $("globalFromDate").value, t = $("globalToDate").value, today = getTodayDateStr();
    var wk = new Date(today + "T00:00:00");
    wk.setDate(wk.getDate() - 6);
    var starts = [today, wk.getFullYear() + "-" + ("0" + (wk.getMonth() + 1)).slice(-2) + "-" + ("0" + wk.getDate()).slice(-2), today.slice(0, 8) + "01"];
    document.querySelectorAll('#sl-dates button[onclick*="Preset"]').forEach(function (b, i) { b.classList.toggle("on", t === today && f === starts[i]); });
  }
  function placeFilter(me) {
    var f = $("sl-filter"), top = $("sl-top"), main = top.parentElement, sum = activeTab === "summary";
    top.hidden = sum;
    f.hidden = sum && !!me;
    $("sl-dates").hidden = sum;
    if (!me) { if (f.nextElementSibling !== top) main.insertBefore(f, top); }
    else if (activeTab === "tasks") { if (f.parentElement.id !== "sl-regdates") $("sl-regdates").appendChild(f); }
    else if (top.nextElementSibling !== f) main.insertBefore(f, top.nextSibling);
  }

  // ---------------------------------------------------------------- banner and cards
  function ring(value, label, track, color, share) {
    return '<div class="sl-ring"><svg viewBox="0 0 58 58" width="58" height="58" aria-hidden="true"><circle cx="29" cy="29" r="24" fill="none" stroke="' + track + '" stroke-width="7"/><circle cx="29" cy="29" r="24" fill="none" stroke="' + color + '" stroke-width="7" stroke-dasharray="150.8" stroke-dashoffset="' + (150.8 * (1 - Math.min(1, share))).toFixed(1) + '"/></svg><div><b>' + value + "</b><span>" + label + "</span></div></div>";
  }
  function hero(head, sub, r) { return '<section class="sl-hero"><div><h2>' + head + "</h2><p>" + sub + "</p></div>" + r + "</section>"; }
  function cards(list, fns) {
    return '<section class="sl-cards' + (list.length === 8 ? " eight" : "") + '">' + list.map(function (c) {
      fns.push(c[5]);
      return '<button type="button" class="sl-card" data-sl="' + (fns.length - 1) + '" style="background:linear-gradient(135deg,var(--t' + c[3] + '),var(--c) 130%)"><span style="color:var(' + c[4] + ')">' + c[0] + "</span><b>" + c[1] + "</b><small>" + c[2] + "</small></button>";
    }).join("") + "</section>";
  }
  function goList(pill) { return function () { openTaskFilter(pill); paintFrame(); $("sl-reg").scrollIntoView({ behavior: "smooth", block: "start" }); }; }
  function myList(pill) { return function () { clearGlobalDateFilter(); goList(pill)(); }; }
  function drill(title, list) { return function () { if (activeTab !== "dashboard") switchTab("dashboard"); showDrill(title, list); }; }
  function tally(l) {
    var hi = l.filter(function (t) { return t.priority === "High"; });
    return {
      all: l.length, done: l.filter(done).length, open: l.filter(function (t) { return !done(t); }).length, late: l.filter(isTaskOverdue).length,
      fix: l.filter(isEntryIncomplete).length, mins: mins(l), hi: hi, hiDone: hi.filter(done).length,
      tick: l.filter(function (t) { return t.taskId && t.taskId !== "NA"; }).length
    };
  }
  // One entry per person, even if the sheet has both "Nibitha" and "Nibitha Benny"
  function staffList(l) {
    var names = [];
    (lists.staff || []).concat(l.map(function (t) { return t.name; })).forEach(function (n) {
      n = String(n || "").trim();
      if (n && !names.some(function (x) { return staffMatchesWorkspace(n, x); })) names.push(n);
    });
    var busy = names.filter(function (n) { return of(l, n).length; });
    return names.length > 2 ? (busy.length >= 2 ? busy : names.slice(0, 2)) : names;
  }
  function of(l, n) { return l.filter(function (t) { return staffMatchesWorkspace(t.name, n); }); }

  function paintTop() {
    var me = person(), fns = [], html;
    if (me) {
      var own = tasks.filter(function (t) { return staffMatchesWorkspace(t.name, me); }), n = tally(own), today = getTodayDateStr();
      var td = own.filter(function (t) { return day(t) === today; }), tm = mins(td), left = DAY_GOAL - tm;
      var wk = weekStartStr(today), wm = mins(own.filter(function (t) { var d = day(t); return isIso(d) && weekStartStr(d) === wk; }));
      var who = esc(first(me));
      var head = n.late ? (n.late === 1 ? "1 overdue task needs you first, " : n.late + " overdue tasks need you first, ") + who
        : n.open ? "You have " + plural(n.open, "open task") + ", " + who + ". None are overdue" : "All your tasks are closed, " + who;
      var sub = !tm ? "Nothing logged yet today." : left > 0 ? "You have logged " + hm(tm) + " today. " + hm(left) + " to go for a full " + hm(DAY_GOAL).replace("h", " hours") + "." : "You have logged " + hm(tm) + " today. That is a full day.";
      html = hero(head, sub, ring(pct(tm, DAY_GOAL), "of today", "var(--c)", "var(--k)", tm / DAY_GOAL)) + cards([
        ["Logged today", hm(tm), plural(td.length, "task"), 1, "--k", myList("today")],
        ["This week", hm(wm), "of " + WEEKLY_TARGET_MINS / 60 + " hours", 0, "--blu", drill("This week", own.filter(function (t) { var d = day(t); return isIso(d) && weekStartStr(d) === wk; }))],
        ["Open", n.open, "Not completed yet", 3, "--amb", myList("open")],
        ["Overdue", n.late, "Past the due date", 4, "--red", myList("overdue")],
        ["Entries to fix", n.fix, "Missing details", 5, "--m", myList("incomplete")],
        ["Closed", pct(n.done, n.all), n.done + " of " + n.all, 2, "--grn", myList("all")]], fns);
    } else {
      var l = getWorkspaceTasks(), s = tally(l), one = currentWorkspace !== "ALL";
      var name = esc(first(currentWorkspace));
      var h = !s.all ? "No tasks in these dates" : one
        ? (s.open ? name + " has " + plural(s.open, "open task") + (s.late ? ", and " + s.late + (s.late === 1 ? " is" : " are") + " overdue" : ". None are overdue") : name + " has closed every task")
        : (s.open ? (s.open === 1 ? "1 task is" : s.open + " tasks are") + " still open" + (s.late ? ", and " + s.late + (s.late === 1 ? " is" : " are") + " overdue" : ". None are overdue") : "Every task is closed");
      var blank = l.filter(function (t) { return !String(t.name || "").trim(); }).length;
      var b = !s.all ? "Choose other dates to see the report." : one ? hm(s.mins) + " logged across " + plural(s.all, "task") + "."
        : staffList(l).map(function (x) { return [first(x), tally(of(l, x)).open]; }).filter(function (x, i) { return x[1] || i < 2; }).map(function (x) { return esc(x[0]) + " has " + x[1] + " open"; }).join(", ") + "." + (blank ? " " + plural(blank, "entry has", "entries have") + " no staff name." : "");
      html = hero(h, b, ring(pct(s.done, s.all), "closed", s.all ? "#f5a524" : "var(--c)", "var(--ok)", s.all ? s.done / s.all : 0)) + cards([
        ["Tasks logged", s.all, s.done + " closed", 0, "--blu", goList("all")],
        ["Time logged", hm(s.mins), (s.all ? Math.round(s.mins / s.all) : 0) + " min per task", 1, "--k", goList("all")],
        ["Open", s.open, "Not completed yet", 3, "--amb", goList("open")],
        ["Overdue", s.late, "Past the due date", 4, "--red", goList("overdue")],
        ["On time", s.all ? pct(s.all - s.late, s.all) : "100.00%", "Not overdue", 2, "--grn", goList("overdue")],
        ["High priority", s.hi.length ? pct(s.hiDone, s.hi.length) : "100.00%", s.hiDone + " of " + s.hi.length + " closed", 4, "--red", drill("High priority tasks still open", s.hi.filter(function (t) { return !done(t); }))],
        ["Entries to fix", s.fix, "Missing details", 5, "--m", goList("incomplete")],
        ["Linked to a ticket", pct(s.tick, s.all), s.tick + " of " + s.all, 0, "--blu", drill("Tasks with no ticket number", l.filter(function (t) { return !t.taskId || t.taskId === "NA"; }))]], fns);
    }
    put("sl-top", html, fns);
  }

  // ---------------------------------------------------------------- Do these next
  function paintTodo() {
    var me = person();
    if (!me) return;
    var today = getTodayDateStr(), fns = [];
    var open = tasks.filter(function (t) { return staffMatchesWorkspace(t.name, me) && !done(t); });
    open.sort(function (a, b) {
      var x = normalizeDateStr(a.dueDate) || "9999", y = normalizeDateStr(b.dueDate) || "9999";
      return x !== y ? x.localeCompare(y) : (b.priority === "High") - (a.priority === "High") || newestFirst(a, b);
    });
    var html = '<div class="sl-head"><h2>Do these next</h2><span class="sl-n">Overdue first</span></div><div style="margin-top:6px">' + open.slice(0, 6).map(function (t) {
      var d = normalizeDateStr(t.dueDate), c = !d ? ["5", "--m", "No due date"] : d < today ? ["4", "--red", "Due " + formatShortDateLabel(d)] : d === today ? ["3", "--amb", "Due today"] : ["0", "--blu", "Due " + formatShortDateLabel(d)];
      fns.push(function () { finish(t); }, function () { openEditModal(t.id); });
      return '<div class="sl-do"><button type="button" class="tick" data-sl="' + (fns.length - 2) + '" aria-label="Mark as completed: ' + esc(t.details || t.id) + '" title="Mark as completed"><i><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 13l4 4L19 7"/></svg></i></button>' +
        '<button type="button" class="open" data-sl="' + (fns.length - 1) + '" title="Open this task"><b class="sl-clip">' + esc(t.details || "Missing details") + '</b><span class="sl-n sl-clip">' + (t.taskId ? "#" + esc(t.taskId) + ". " : "") + esc(t.remarks || t.status || "No status") + "</span></button>" +
        '<span class="sl-pill" style="background:var(--t' + c[0] + ");color:var(" + c[1] + ')">' + c[2] + "</span></div>";
    }).join("") + (open.length ? "" : '<p class="sl-n" style="padding:14px 0">Nothing open. New tasks you log as open will show here.</p>') + "</div>";
    if (lastDone) {
      fns.push(undo);
      html += '<div class="sl-undo" role="status"><span class="sl-clip">Completed: ' + esc(lastDone.text) + '</span><button type="button" class="sl-b" data-sl="' + (fns.length - 1) + '">Undo</button></div>';
    }
    if (open.length > 6) {
      fns.push(myList("open"));
      html += '<div class="sl-head" style="margin-top:10px"><span class="sl-n">Showing 6 of ' + open.length + ' open tasks</span><button type="button" class="sl-b" data-sl="' + (fns.length - 1) + '">See all open</button></div>';
    }
    put("sl-todo", html, fns);
  }
  function setStatus(id, row, status) { quickUpdateStatus(id, status, row === undefined || row === null || row === "" ? null : row); }
  function finish(t) {
    lastDone = { id: t.id, row: t._rowIndex, was: t.status, text: t.details || t.id };
    setStatus(t.id, t._rowIndex, "Completed");
  }
  function undo() {
    var d = lastDone;
    lastDone = null;
    if (d) setStatus(d.id, d.row, d.was);
  }

  // ---------------------------------------------------------------- dashboard and My analytics
  function group(l, key) {
    var m = {};
    l.forEach(function (t) { var k = String(t[key] || "").trim() || "Not set"; (m[k] = m[k] || []).push(t); });
    return Object.keys(m).map(function (k) { return [k, m[k]]; });
  }
  function bars(title, rows, fns, legend) {
    var max = Math.max.apply(null, [1].concat(rows.map(function (r) { return r.n; })));
    return '<div class="sl-k"><div class="sl-head"><h2>' + title + "</h2>" + (legend || "") + '</div><div class="sl-bars">' + (rows.length ? rows.map(function (r) {
      fns.push(r.go);
      return '<button type="button" class="sl-bar" data-sl="' + (fns.length - 1) + '" title="' + esc(r.t) + ": " + r.v + '"><span>' + esc(r.t) + '</span><span class="sl-track">' + r.parts.map(function (p) { return '<i style="width:' + (p[0] / max * 100).toFixed(2) + "%;background:" + p[1] + '"></i>'; }).join("") + "</span><span>" + r.v + "</span></button>";
    }).join("") : '<p class="sl-n">Nothing in these dates.</p>') + "</div></div>";
  }
  function grad(i, a) { var c = COLORS[Math.min(i, COLORS.length - 1)]; return "linear-gradient(" + (a || "90deg") + "," + c[0] + "," + c[1] + ")"; }
  function key(names) { return '<span class="sl-key">' + names.map(function (n, i) { return '<span><i style="background:' + COLORS[Math.min(i, 4)][1] + '"></i>' + esc(first(n)) + "</span>"; }).join("") + "</span>"; }

  function paintDash() {
    var me = person(), l = getWorkspaceTasks(), fns = [], more = [], all = !me && currentWorkspace === "ALL";
    window.__drillScoped = l;
    var staff = all ? staffList(l) : [me || currentWorkspace];
    var tint = function (n) { var i = staffList(l).findIndex(function (x) { return staffMatchesWorkspace(n, x); }); return me || i < 0 ? 0 : i; };
    var dated = l.filter(function (t) { return isIso(day(t)); });

    // Hours each day
    var dates = Array.from(new Set(dated.map(day))).sort(), total = mins(dated), show = dates.slice(-10);
    var byDay = show.map(function (d) { return dated.filter(function (t) { return day(t) === d; }); });
    var max = Math.max.apply(null, [me ? DAY_GOAL : 60].concat(byDay.map(mins))), H = 172;
    var wd = {};
    dated.forEach(function (t) { var n = new Date(day(t) + "T00:00:00").toLocaleDateString("en-IN", { weekday: "long" }); wd[n] = (wd[n] || 0) + hmMinutes(t.timeSpent); });
    var peak = Object.keys(wd).sort(function (a, b) { return wd[b] - wd[a]; })[0];
    var noName = all ? [""] : [];
    // For everyone together, count each person's own days, so the average is one person's day and not the team's
    var pdays = all ? staff.reduce(function (s, n) { return s + new Set(of(dated, n).map(day)).size; }, 0) || dates.length : dates.length;
    var days = '<div class="sl-k"><div class="sl-head"><h2>' + (me ? "My hours each day" : "Hours logged each day") + "</h2>" + (all ? key(staff) : "") + "</div>" +
      '<div class="sl-n">' + (dates.length ? "Average " + hm(total / pdays) + " and " + (l.length / pdays).toFixed(1) + " tasks a day" + (all ? " per person" : "") + " over " + plural(dates.length, "day") + ". Busiest: " + peak + "." : "Nothing in these dates.") + (me ? " The dashed line is " + hm(DAY_GOAL) + "." : "") + "</div>" +
      '<div class="sl-days">' + (me ? '<span class="sl-goal" aria-hidden="true" style="bottom:' + (23 + DAY_GOAL / max * H).toFixed(0) + 'px"></span>' : "") + show.map(function (d, i) {
        var x = byDay[i], lab = formatShortDateLabel(d).replace(/^0/, "");
        fns.push(function () { showDrill("Tasks on " + lab, x); });
        var parts = staff.concat(noName).map(function (n, j) { return [n ? mins(of(x, n)) : mins(x.filter(function (t) { return !String(t.name || "").trim(); })), n ? grad(all ? j : tint(n), "180deg") : "#a9a4c0"]; });
        return '<button type="button" class="sl-day" data-sl="' + (fns.length - 1) + '" title="' + lab + ": " + hm(mins(x)) + ", " + plural(x.length, "task") + '"><b>' + hm(mins(x)) + "</b><i>" + parts.reverse().map(function (p) { return p[0] ? '<u style="height:' + (p[0] / max * H).toFixed(1) + "px;background:" + p[1] + '"></u>' : ""; }).join("") + "</i><small>" + lab + "</small></button>";
      }).join("") + '</div><div class="sl-n" style="margin-top:8px">Select a day to see its tasks.</div></div>';

    // Second panel: comparison, or weeks against the target
    var today = getTodayDateStr(), now = weekStartStr(today);
    var weeks = Array.from(new Set(dated.map(function (t) { return weekStartStr(day(t)); }))).sort().slice(-5);
    var inWeek = function (n, w) { return of(dated, n).filter(function (t) { return weekStartStr(day(t)) === w; }); };
    var second;
    if (all && staff.length === 2) {
      var A = tally(of(l, staff[0])), B = tally(of(l, staff[1]));
      second = '<div class="sl-k"><h2>' + esc(first(staff[0])) + " and " + esc(first(staff[1])) + ' side by side</h2><div class="sl-n">Same dates for both. Each bar shows how the total is shared.</div><div class="sl-pair">' +
        [["Tasks", A.all, B.all, A.all, B.all], ["Hours", hm(A.mins), hm(B.mins), A.mins, B.mins], ["Tasks completed", pct(A.done, A.all) + " <small>(" + A.done + " of " + A.all + ")</small>", pct(B.done, B.all) + " <small>(" + B.done + " of " + B.all + ")</small>", A.all ? A.done / A.all : 0, B.all ? B.done / B.all : 0, 1], ["Open", A.open, B.open, A.open, B.open], ["Overdue", A.late, B.late, A.late, B.late]].map(function (r) {
          // One full bar per row, split between the two. A percentage can't be split, so it shows the numbers only.
          var bar = r[5] ? "" : '<div class="g">' + (r[3] ? '<i style="flex:' + r[3] + " 0 0;background:" + grad(0) + '"></i>' : "") + (r[4] ? '<i style="flex:' + r[4] + " 0 0;background:" + grad(1, "270deg") + '"></i>' : "") + "</div>";
          return '<div><div class="t"><b>' + r[1] + "</b><span>" + r[0] + "</span><b>" + r[2] + "</b></div>" + bar + "</div>";
        }).join("") + "</div></div>";
    } else if (all) {
      second = '<div class="sl-k"><h2>Staff side by side</h2><div class="sl-t"><table><thead><tr><th>SDM</th><th>Tasks</th><th>Hours</th><th>Closed</th><th>Open</th><th>Overdue</th></tr></thead><tbody>' + staff.map(function (n) {
        var x = tally(of(l, n));
        return "<tr><td><b>" + esc(first(n)) + "</b></td><td>" + x.all + "</td><td>" + hm(x.mins) + "</td><td>" + pct(x.done, x.all) + "</td><td>" + x.open + "</td><td>" + x.late + "</td></tr>";
      }).join("") + "</tbody></table></div></div>";
    } else {
      second = '<div class="sl-k"><h2>' + (me ? "My week" : esc(first(staff[0])) + "'s week") + " against " + WEEKLY_TARGET_MINS / 60 + ' hours</h2><div class="sl-week">' + (weeks.length ? weeks.map(function (w) {
        var m = mins(inWeek(staff[0], w));
        return '<div><div class="t"><span>Week of ' + formatShortDateLabel(w).replace(/^0/, "") + (w === now ? ", this week" : "") + "</span><b>" + hm(m) + '</b></div><div class="sl-track"><i style="border-radius:99px;width:' + Math.min(100, m / WEEKLY_TARGET_MINS * 100).toFixed(1) + "%;background:" + (m >= WEEKLY_TARGET_MINS ? "#19b59c" : "linear-gradient(90deg,#7c5cff,#2b9be6)") + '"></i></div></div>';
      }).join("") : '<p class="sl-n">Nothing in these dates.</p>') + "</div></div>";
    }

    // Projects, work type, contacts
    var proj = group(l, "project").map(function (g) { return { t: g[0], n: mins(g[1]), v: hm(mins(g[1])), parts: [[mins(g[1]), "linear-gradient(90deg,#7c5cff,#2b9be6)"]], go: function () { showDrill("Project: " + g[0], g[1]); } }; }).sort(function (a, b) { return b.n - a.n; }).slice(0, 7);
    var type = group(l, "workType").map(function (g) {
      return { t: g[0], n: g[1].length, v: g[1].length, parts: all ? staff.map(function (n, i) { return [of(g[1], n).length, COLORS[Math.min(i, 4)][1]]; }) : [[g[1].length, grad(1, "270deg")]], go: function () { showDrill("Work type: " + g[0], g[1]); } };
    }).sort(function (a, b) { return b.n - a.n; }).slice(0, 7);
    var ppl = Array.from(document.querySelectorAll("#stakeholderTouchpoints .drill-row")).map(function (r) {
      var n = r.dataset.person, c = parseInt(r.lastElementChild.textContent, 10) || 0;
      return { t: n, n: c, v: c, parts: [[c, "linear-gradient(90deg,#f5a524,#ffc861)"]], go: function () { showDrill("Mentions of " + n, l.filter(function (t) { return low(t.details + " " + t.remarks).indexOf(low(n) === "vidhya" ? "vid" : low(n)) > -1; })); } };
    });
    put("sl-main", '<section class="sl-row">' + days + second + "</section>" + '<section class="sl-row three">' +
      bars(me ? "My projects by hours" : "Projects by hours", proj, fns) + bars(me ? "My work type" : "Work type", type, fns, all ? key(staff) : "") + bars(me ? "Who I work with most" : "Who they work with most", ppl, fns) + "</section>", fns);

    // Follow-up, weekly hours, status and priority
    var late = l.filter(isTaskOverdue).sort(function (a, b) { return String(a.dueDate).localeCompare(String(b.dueDate)); });
    var follow = '<div class="sl-k"><div class="sl-head"><h2>Needs follow-up</h2>' + (late.length ? '<span class="sl-pill" style="background:var(--t4);color:var(--red)">' + late.length + " overdue</span>" : "") + "</div>" + (late.length ? '<div class="sl-t"><table><thead><tr><th>Due</th><th>Task</th>' + (all ? "<th>SDM</th>" : "") + "<th>Priority</th><th></th></tr></thead><tbody>" + late.slice(0, 4).map(function (t) {
      more.push(function () { openEditModal(t.id); });
      return '<tr><td><span class="sl-pill" style="background:var(--t4);color:var(--red)">' + formatShortDateLabel(t.dueDate) + '</span></td><td><b class="sl-clip" style="font-weight:600">' + esc(t.details || "Missing details") + '</b><div class="sl-n sl-clip">' + esc(t.remarks || t.status || "") + "</div></td>" + (all ? "<td>" + esc(first(t.name) || "Not set") + "</td>" : "") + "<td>" + esc(t.priority || "Not set") + '</td><td><button type="button" class="sl-b" data-sl="' + (more.length - 1) + '">Edit</button></td></tr>';
    }).join("") + "</tbody></table></div>" : '<p class="sl-n" style="margin-top:10px">Nothing is overdue in these dates.</p>');
    if (late.length > 4) { more.push(goList("overdue")); follow += '<button type="button" class="sl-b" style="margin-top:11px" data-sl="' + (more.length - 1) + '">See all ' + late.length + "</button>"; }
    follow += "</div>";

    var week = all ? '<h2>Weekly hours against the ' + WEEKLY_TARGET_MINS / 60 + '-hour target</h2><div class="sl-n">Week starting</div><div class="sl-t"><table><thead><tr><th>SDM</th>' + weeks.map(function (w) { return "<th>" + formatShortDateLabel(w) + "</th>"; }).join("") + "</tr></thead><tbody>" + staff.map(function (n) {
      return "<tr><td><b>" + esc(first(n)) + "</b></td>" + weeks.map(function (w) {
        var m = mins(inWeek(n, w)), c = m >= WEEKLY_TARGET_MINS ? ["2", "--grn"] : w === now ? ["5", "--m"] : m < WEEKLY_TARGET_MINS * 0.7 ? ["3", "--amb"] : ["0", "--blu"];
        return '<td><span class="sl-pill" style="background:var(--t' + c[0] + ");color:var(" + c[1] + ')">' + hm(m) + "</span></td>";
      }).join("") + "</tr>";
    }).join("") + '</tbody></table></div><div class="sl-n" style="margin-top:10px">Green: target met. Amber: under 70% of the target. Grey: this week so far.</div>' : "<h2>Status and priority</h2>";
    var SC = { completed: "#19b59c", pending: "#f5a524", "in progress": "#7c5cff", "on hold": "#a9a4c0", escalated: "#f0605f" }, PC = { high: "#f0605f", medium: "#2b9be6", low: "#a9a4c0" };
    var split = function (title, k, order, col) {
      var g = group(l, k).sort(function (a, b) { var i = order.indexOf(low(a[0])), j = order.indexOf(low(b[0])); return (i < 0 ? 99 : i) - (j < 0 ? 99 : j); });
      if (!g.length) return "";
      return '<div class="sl-split"><div class="sl-head"><b>' + title + '</b><span class="sl-key">' + g.map(function (x) { return '<span><i style="background:' + (col[low(x[0])] || "#8b8fa8") + '"></i>' + esc(x[0]) + " " + x[1].length + "</span>"; }).join("") + '</span></div><div class="bar">' + g.map(function (x) {
        more.push(function () { showDrill(title + ": " + x[0], x[1]); });
        return '<button type="button" data-sl="' + (more.length - 1) + '" aria-label="' + esc(x[0]) + ", " + plural(x[1].length, "task") + '" title="' + esc(x[0]) + ": " + x[1].length + '" style="flex:' + x[1].length + ";background:" + (col[low(x[0])] || "#8b8fa8") + '"></button>';
      }).join("") + "</div></div>";
    };
    var s = tally(l);
    var extra = me ? cards([
      ["On time", s.all ? pct(s.all - s.late, s.all) : "100.00%", "Not overdue", 2, "--grn", myList("overdue")],
      ["High priority", s.hi.length ? pct(s.hiDone, s.hi.length) : "100.00%", s.hiDone + " of " + s.hi.length + " closed", 4, "--red", drill("High priority tasks still open", s.hi.filter(function (t) { return !done(t); }))],
      ["Time per task", (s.all ? Math.round(s.mins / s.all) : 0) + " min", hm(s.mins) + " in total", 1, "--k", drill("All tasks in these dates", l)],
      ["Linked to a ticket", pct(s.tick, s.all), s.tick + " of " + s.all, 0, "--blu", drill("Tasks with no ticket number", l.filter(function (t) { return !t.taskId || t.taskId === "NA"; }))]], more) : "";
    put("sl-more", '<section class="sl-row">' + follow + '<div class="sl-k">' + week + split("Status", "status", Object.keys(SC), SC) + split("Priority", "priority", Object.keys(PC), PC) + extra + "</div></section>", more);
  }

  // Show times as "4h 30m" while the app writes these parts
  function withHours(fn, self, args) {
    var old = window.fmtHM;
    window.fmtHM = hm;
    try { return fn.apply(self, args); } finally { window.fmtHM = old; }
  }
  function tidyInsights() {
    var p = $("insightsPanel");
    if (!p || !p.firstElementChild) return;
    p.firstElementChild.textContent = person() ? "More about my work" : "More analysis";
    var first = p.querySelector(".glass-panel");
    if (first && /Weekly Hours/.test(first.textContent)) first.remove(); // shown above
    var name = { "Turnaround Time by Priority": "Turnaround by priority", "Overdue Ageing": "How late the overdue tasks are", "Month-on-Month Effort": "This month and last month", "Repeat Tickets": "Repeat tickets", "Data Quality Score": "Entries filled in completely", "Workload Heatmap": "Busiest days" };
    p.querySelectorAll("h3").forEach(function (h) { h.textContent = name[h.textContent] || h.textContent; });
    var grid = p.querySelector(":scope > .grid"), heat = p.querySelector(":scope > .mt-4");
    if (grid && heat && heat.firstElementChild) { grid.appendChild(heat.firstElementChild); heat.remove(); } // six even cards
    var mon = function (s) { return s.replace(/\b(\d{4})-(\d{2})\b(?!-)/g, function (_, y, m) { return new Date(+y, +m - 1, 1).toLocaleDateString("en-IN", { month: "short" }) + " " + y; }); };
    p.querySelectorAll("th,td,p").forEach(function (n) { if (!n.children.length && /\d{4}-\d{2}/.test(n.textContent)) n.textContent = mon(n.textContent); });
    p.querySelectorAll('td[style*="16, 185, 129"],td[style*="16,185,129"]').forEach(function (n) { n.style.background = n.style.background.replace(/16,\s*185,\s*129/, "124,92,255"); });
  }

  // ---------------------------------------------------------------- adding never changes another entry
  // Rule: "Add task" always makes a new row. It must never look for an earlier entry and change it, not even for the
  // same ticket on the same day. Entries were lost that way twice. Only Edit, the status list and Delete change an
  // existing entry, and only the one that was chosen.
  function field(id) { return String($(id).value || "").trim(); }
  function realTicket(v) { v = low(v); return v && v !== "na" ? v : ""; }
  function sameTicket(ticket, name) { return tasks.filter(function (t) { return low(t.taskId) === ticket && (!name || low(t.name) === low(name)); }).sort(newestFirst); }

  window.prefillExistingTicket = function (value) {
    var ticket = realTicket(value), me = person();
    if (!ticket) return;
    var old = sameTicket(ticket, me || field("entryName"))[0] || sameTicket(ticket)[0];
    if (!old) return;
    if (!me && old.name) ensureOptionAndSelect("entryName", old.name);
    [["entryDetails", "details"], ["entryRemarks", "remarks"]].forEach(function (x) { if (old[x[1]] && !field(x[0])) $(x[0]).value = old[x[1]]; });
    [["entryStatus", "status"], ["entryWorkType", "workType"], ["entryProject", "project"], ["entryPriority", "priority"]].forEach(function (x) { if (old[x[1]]) $(x[0]).value = old[x[1]]; });
    if (old.dueDate) $("entryDueDate").value = normalizeDateStr(old.dueDate);
    showToast("Details filled from ticket #" + old.taskId + " (" + formatShortDateLabel(old.date) + "). This will be saved as its own entry for the date you choose.", "info");
  };

  // Each entry gets an ID that no other open page can also give out (two people may add at the same moment)
  var CH = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  function code(n) { var r = new Uint32Array(n), o = ""; crypto.getRandomValues(r); for (var i = 0; i < n; i++) o += CH[r[i] % CH.length]; return o; }
  window.generateNextTaskId = function () {
    var max = 1000, used = {}, id;
    tasks.forEach(function (t) { var m = String(t.id || "").match(/^SDM-(\d{1,7})/i); if (m) max = Math.max(max, +m[1]); used[low(t.id)] = 1; });
    do { id = "SDM-" + (max + 1) + "-" + code(5); } while (used[low(id)]);
    return id;
  };

  window.handleQuickTaskSubmit = function (e) {
    e.preventDefault();
    var staff = person() || field("entryName") || (currentWorkspace !== "ALL" ? currentWorkspace : lists.staff[0]);
    var number = field("entryTaskId"), ticket = realTicket(number), status = $("entryStatus").value;
    var entry = { id: generateNextTaskId(), name: staff, date: normalizeDateStr(field("entryDate")) || getTodayDateStr(), taskId: number, details: field("entryDetails"), timeSpent: normalizeHoursInput($("entryTimeSpent").value), status: status, workType: field("entryWorkType"), project: field("entryProject"), priority: field("entryPriority") || "Medium", dueDate: normalizeDateStr(field("entryDueDate")), remarks: field("entryRemarks") };
    var open = ticket && status === "Completed" ? sameTicket(ticket, staff).filter(function (t) { return !done(t); }).length : 0;
    tasks.unshift(entry);
    lastHighlightedTaskId = entry.id;
    currentPage = 1;
    saveTasksToStorage();
    pushSingleTaskToGoogleSheet("create", { task: entry });
    ["entryTaskId", "entryDetails", "entryTimeSpent", "entryDueDate", "entryRemarks"].forEach(function (id) { $(id).value = ""; });
    ensureOptionAndSelect("entryName", currentWorkspace !== "ALL" ? currentWorkspace : staff);
    if (!gsWebAppUrl) showToast("Added " + entry.id + " for " + staff + ".", "success");
    if (open) showToast(plural(open, "earlier entry", "earlier entries") + " for ticket #" + number + (open === 1 ? " is" : " are") + " still open. Complete " + (open === 1 ? "it" : "them") + " from the list if the work is finished.", "info");
    renderAll();
  };

  // Older rows can share one ID. The sheet changes the first row with that ID, so an edit could replace the wrong entry.
  // Give each of them its own ID on the page, and remember what the row looked like in the sheet.
  function separateIds() {
    var by = {};
    tasks.forEach(function (t) { var k = low(t.id); (by[k] = by[k] || []).push(t); });
    Object.keys(by).forEach(function (k) {
      if (by[k].length < 2) return;
      by[k].forEach(function (t, i) {
        var was = { id: t.id, name: t.name, date: t.date, taskId: t.taskId, details: t.details, _rowIndex: t._rowIndex };
        Object.defineProperty(t, "__was", { value: was, writable: true, configurable: true });
        was.twin = by[k].some(function (o) { return o !== t && low(o.details) === low(t.details); });
        t.id = was.id + "-R" + (t._rowIndex || i + 1);
      });
    });
  }
  var send = window.pushSingleTaskToGoogleSheet;
  function toSheet(body, blind) { return fetch(gsWebAppUrl, { method: "POST", mode: blind ? "no-cors" : "cors", redirect: "follow", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(body) }); }
  async function ask(body) { var d = await (await toSheet(body)).json(); if (!d || d.status !== "ok") throw new Error("no clear reply"); return d; }
  function told(message, bad) {
    updateGoogleSheetsUIState(bad ? "error" : "connected", message);
    if (!bad && $("gsLastSyncTime")) $("gsLastSyncTime").textContent = "Last Sync: " + new Date().toLocaleTimeString();
    showToast(message, bad ? "error" : "success");
  }
  // The app used to send again whenever the reply was unclear. For a delete that could remove a second, similar entry,
  // and for a new entry it could save it twice. These check before they send again.
  async function sheetAdd(t) {
    updateGoogleSheetsUIState("syncing");
    try { await ask({ action: "create", task: t }); }
    catch (e) {
      var there = null;
      try { var all = JSON.parse(await (await fetch(gsWebAppUrl, { cache: "no-store" })).text()); there = all.tasks.some(function (x) { return low(x.id) === low(t.id); }); } catch (e2) {}
      if (there === false) { try { await ask({ action: "create", task: t }); there = true; } catch (e3) {} }
      if (!there) {
        try { if (there === null) await toSheet({ action: "create", task: t }, true); else throw e; }
        catch (e4) { told("Not saved to the Google Sheet. Check your internet before you refresh, or this entry may be lost.", true); return false; }
        updateGoogleSheetsUIState("connected", "Sent to Google Sheets."); showToast("Sent to the Google Sheet. Press Refresh to check it.", "info"); return false;
      }
    }
    told("Saved " + t.id + " to Google Sheets.");
    return true;
  }
  async function sheetDelete(first, second, victim) {
    updateGoogleSheetsUIState("syncing");
    try {
      var d = await ask({ action: "delete", id: first.id, task: first.task });
      if (!(d.deleted > 0) && second) { // not found by ID: only a row that has no ID in the sheet may be taken instead
        var all = JSON.parse(await (await fetch(gsWebAppUrl, { cache: "no-store" })).text()), hit = all.tasks.filter(function (x) { return !low(x.id) && low(x.name) === low(second.name) && normalizeDateStr(x.date) === normalizeDateStr(second.date) && low(x.taskId) === low(second.taskId) && low(x.details) === low(second.details); })[0];
        if (hit) d = await ask({ action: "delete", id: "none", task: { taskId: hit.taskId, details: hit.details, _rowIndex: hit._rowIndex } });
      }
      if (victim) setTombstones(getTombstones().filter(function (f) { return f !== taskFingerprint(victim); }));
      told(d.deleted > 0 ? "Deleted from Google Sheets." : "This entry was already gone from the Google Sheet.");
      return true;
    } catch (e) { told("The Google Sheet did not confirm the delete. Press Refresh to check it.", true); return false; }
  }
  window.pushSingleTaskToGoogleSheet = async function (action, data) {
    var t = data && data.task, was = t && t.__was;
    if (!gsWebAppUrl || !t) return send(action, data);
    var exact = was || t, row = { name: exact.name, date: exact.date, taskId: exact.taskId, details: exact.details };
    if (action === "create") return sheetAdd(t);
    if (action === "delete" && was) return sheetDelete({ id: "none", task: row }, null, t); // found by staff, date, ticket and text together
    if (action === "delete") return sheetDelete({ id: data.id, task: { details: t.details } }, row, t);
    if (action !== "update" || !was) return send(action, data);
    if (was.twin) {
      showToast("Not saved, to protect your data: another entry has the same ID and the same text. Delete the copy you do not need, or change it in the Google Sheet.", "error");
      return syncFromGoogleSheet(false);
    }
    t.__was = null;
    t.id = generateNextTaskId(); // save the changed entry as its own row first; take away the old row only when that is confirmed
    saveTasksToStorage();
    row._rowIndex = was._rowIndex;
    if (await sheetAdd(t)) return sheetDelete({ id: was.id, task: row }, null, null);
  };

  // A delete that the sheet has not confirmed is remembered. It must match the whole entry, so it can never remove another one.
  window.__sdmIdTombstonePatched = true;
  window.taskFingerprint = function (t) { return "id:" + [t && t.id, normalizeDateStr(t && t.date), t && t.taskId, t && t.details, t && t.name].map(low).join("|"); };

  // "Push All" replaces every row in the sheet with this browser's copy, so it must never happen by one click
  var pushAll = window.pushAllToGoogleSheet;
  window.pushAllToGoogleSheet = function () {
    if (!gsWebAppUrl) return pushAll();
    if (person()) { showToast("Push All is turned off here, because it replaces everyone's entries in the Google Sheet. Your tasks are already saved one by one.", "error"); return; }
    closeSyncModal();
    openConfirmModal("Replace the whole Google Sheet?", "This removes every row in the sheet and puts this browser's " + tasks.length + " entries in its place. Entries that others added since your last refresh will be lost. Press Refresh first, and continue only if you are sure.", function () { pushAll(); });
  };

  // ---------------------------------------------------------------- hook into the app
  function wrap(name, after, around) {
    var old = window[name];
    if (typeof old !== "function") return;
    window[name] = function () {
      var r = around ? around(old, this, arguments) : old.apply(this, arguments);
      try { after && after(); } catch (e) { if (window.console) console.error("sdm-look", e); }
      return r;
    };
  }
  wrap("renderAll", null, function (old, self, args) { try { separateIds(); } catch (e) {} return old.apply(self, args); });
  wrap("renderKPIs", function () {
    paintFrame();
    paintTop();
    paintTodo();
    if (firstPaint && loggedInRole) {
      firstPaint = false;
      if (!person() && activeTab === "tasks") switchTab("dashboard"); // the report opens on the dashboard
    }
  });
  wrap("renderDashboard", paintDash);
  wrap("renderInsights", tidyInsights, withHours);
  wrap("showDrill", function () { $("drillSub").textContent = $("drillSub").textContent.replace(" hrs logged", " logged"); }, withHours);
  wrap("switchTab", function () { paintFrame(); });
  wrap("renderTaskTable", function () {
    document.querySelectorAll("#taskTableBody tr").forEach(function (r) {
      var c = r.children[3];
      r.querySelectorAll("td .font-mono").forEach(function (n) {
        var x = n.textContent.match(/^\s*(Due: )?(\d{4})-\d{2}-\d{2}\s*$/);
        if (x) n.textContent = (x[1] || "") + formatShortDateLabel(n.textContent.replace("Due: ", "").trim()) + " " + x[2];
      });
      if (c && /^\s*\d+\.\d\d\s*$/.test(c.textContent)) c.textContent = hm(hmMinutes(c.textContent.trim()));
    });
  });
  wrap("renderDailySummary", function () {
    var n = $("sumKpiCompletedSub"), m = n && n.textContent.match(/^(\d+) completed/), all = parseInt($("sumKpiTasks").textContent, 10);
    if (m && all) n.textContent = m[1] + " completed (" + pct(+m[1], all) + ")";
  });
  wrap("prefillExistingTicket", paintFrame); // shows the staff name if the ticket belongs to someone else
  wrap("handleQuickTaskSubmit", function () {
    var me = person();
    if (me) { ensureOptionAndSelect("entryName", me); paintFrame(); }
  });

  build();
  // In the workspace the app has already drawn once before this file arrives
  if (loggedInRole) renderAll();
})();
