// Bitrix Tasks: a page in the left menu. View only. It reads tasks through the owner's Google script, which keeps the Bitrix link.
// Nothing private is in this file: the script link and access code are typed once and stay in that browser.
// Two places use it: the workspace menu, and the individual SDM logins (as a tab, loaded by sdm/index.html).
(function start(tries) {
  if (document.getElementById("view-bitrix")) return;
  var tabs = document.getElementById("sl-tabs"), me = tabs && typeof loggedInRole === "string" ? loggedInRole : "";
  if (me === "EXEC") return;
  if (document.getElementById("sl-title") === null && !document.querySelector("#app .seg") || tabs && !me) { if (tries < 60) setTimeout(function () { start(tries + 1); }, 250); return; }
  var sdm = !!me, seg = sdm ? tabs : document.querySelector("#app .seg"), main = sdm ? document.body : document.querySelector("#app .frames"), tasksTab = document.getElementById("tab-tasks");
  if (!seg || !main || !tasksTab) return;
  var mine_ = sdm ? "_" + me.toLowerCase().replace(/[^a-z]+/g, "-") : ""; // each SDM keeps a connection of her own
  var KEY = "eloit_bitrix_connect_v1" + mine_, OPEN = "eloit_bitrix_open_v1" + mine_, THEME = "csm_sheet_theme_bitrix", DAY = 86400000;
  var MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var ROLES = [["", "All tasks"], ["responsible", "I am responsible"], ["creator", "I created"], ["participant", "I take part"], ["observer", "I observe"]];
  if (sdm) ROLES = [["", "All tasks"], ["responsible", "Dibin is responsible"], ["creator", "Dibin created"], ["participant", "Dibin takes part"], ["observer", "Dibin observes"]];
  var data = null, more = false, base = "", since = null, syncedAt = 0, busy = false, error = "", shown = 50, view = "open", due = "", timer = 0, allProj = false, timeBy = "proj", pickM = -1, loadedAt = 0, allTime = false, fresh = true, startedAt = 0, back = 0, took = 0, details = false, texts = {}, NONE = "(no project)";
  var get = function (s, k) { try { return s.getItem(k) || ""; } catch (e) { return ""; } }, put = function (s, k, v) { try { if (v) s.setItem(k, v); else s.removeItem(k); return true; } catch (e) { return false; } };
  var conn = function () { try { var c = JSON.parse(get(localStorage, KEY)); return c && c.url && c.code ? c : null; } catch (e) { return null; } };
  var esc = function (v) { return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var n0 = function (v) { return Math.round(v).toLocaleString("en-IN"); };

  var st = document.createElement("style");
  st.textContent = [
    "#view-bitrix{--c:#fff;--e:#e6e0f0;--l:#eeeaf5;--i:#1c1830;--m:#5d5a72;--s:#f3f0fa;--k:#5b3fd6;--sh:0 8px 24px rgba(60,40,110,.08);position:absolute;inset:0;z-index:2;overflow:auto;background:#f8f7fc;color:var(--i);font:400 14px/1.45 Inter,system-ui,-apple-system,'Segoe UI',sans-serif}",
    "html[data-glass=dark] #view-bitrix{--c:#171c29;--e:#2b3246;--l:#262d3e;--i:#f3f4fb;--m:#aab3c9;--s:#222a3c;--k:#b9a8ff;--sh:none;background:#0f141d;color-scheme:dark}",
    "#view-bitrix[hidden],#view-bitrix [hidden]{display:none!important}#view-bitrix *{box-sizing:border-box}#view-bitrix :is(h1,h2,h3,p){margin:0}",
    "#view-bitrix :is(button,input,select){font:inherit;color:inherit}#view-bitrix :is(button,a,input,select):focus-visible{outline:2px solid var(--k);outline-offset:2px}",
    "#view-bitrix .bt-top{position:sticky;top:0;z-index:5;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;padding:12px 22px;background:linear-gradient(100deg,#271538,#41215e);color:#fff;border-bottom:3px solid #7c5cff}",
    "#view-bitrix .bt-top h1{font-size:17px;font-weight:700;color:#fff}#view-bitrix .bt-top p{font-size:12.5px;color:#d9cdea}#view-bitrix .bt-act{display:flex;align-items:center;gap:8px;flex-wrap:wrap}",
    "#view-bitrix .bt-pill{padding:5px 12px;border-radius:99px;background:#0b7d6b;color:#fff;font-size:12.5px;font-weight:650}#view-bitrix .bt-pill.bad{background:#b83240}#view-bitrix .bt-pill.wait{background:#5d4a78}",
    "#view-bitrix .bt-top :is(button,a){min-height:34px;display:inline-flex;align-items:center;padding:0 13px;border:1px solid #6d5488;border-radius:9px;background:#4a2f66;color:#fff;font-size:13px;font-weight:600;text-decoration:none;cursor:pointer}#view-bitrix .bt-top :is(button,a):hover{background:#5b3d7b}#view-bitrix button:disabled{opacity:.6;cursor:default}",
    "#view-bitrix .bt-body{display:flex;flex-direction:column;gap:14px;max-width:1700px;padding:16px 22px 30px}",
    "#view-bitrix .bt-hero{padding:11px 20px;border:1px solid var(--e);border-radius:16px;box-shadow:var(--sh);background:linear-gradient(110deg,#e9e2ff 0%,#dff1ff 52%,#d9f7ee 100%)}html[data-glass=dark] #view-bitrix .bt-hero{background:linear-gradient(110deg,#2c2352 0%,#17324a 52%,#12403a 100%)}#view-bitrix .bt-hero{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px 16px}#view-bitrix .bt-hero h2{font-size:19px;line-height:1.3;font-weight:750;letter-spacing:-.01em}#view-bitrix .bt-note{color:var(--m);font-size:13px}",
    "#view-bitrix .bt-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}",
    "#view-bitrix .bt-stat{--t:#e0f1ff;--q:#1267a8;padding:12px 16px;border:1px solid var(--e);border-radius:15px;box-shadow:var(--sh);background:linear-gradient(135deg,var(--t),var(--c) 130%);text-align:left;cursor:pointer}#view-bitrix .bt-stat:nth-child(2){--t:#ffe5e6;--q:#b83240}#view-bitrix .bt-stat:nth-child(3){--t:#fff4dd;--q:#955600}#view-bitrix .bt-stat:nth-child(4){--t:#dcf7ef;--q:#0a7564}",
    "html[data-glass=dark] #view-bitrix .bt-stat{--t:#143450;--q:#8fd0fa}html[data-glass=dark] #view-bitrix .bt-stat:nth-child(2){--t:#43202a;--q:#ff9d9d}html[data-glass=dark] #view-bitrix .bt-stat:nth-child(3){--t:#3b2e14;--q:#ffc861}html[data-glass=dark] #view-bitrix .bt-stat:nth-child(4){--t:#12392f;--q:#5fe0c6}",
    "#view-bitrix .bt-stat span{display:block;font-weight:650;color:var(--q)}#view-bitrix .bt-stat b{display:block;font-size:26px;line-height:1.25;font-weight:750}#view-bitrix .bt-stat small{color:var(--m);font-size:12.5px}",
    "#view-bitrix .bt-two{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}#view-bitrix .bt-card{min-width:0;padding:16px 18px;border:1px solid var(--e);border-radius:16px;box-shadow:var(--sh);background:var(--c)}#view-bitrix .bt-card h3{font-size:16px;font-weight:700}",
    "#view-bitrix .bt-bar{display:grid;grid-template-columns:130px minmax(0,1fr) 40px;gap:12px;align-items:center;width:100%;min-height:32px;padding:0 6px;border:0;border-radius:8px;background:none;text-align:left;font-size:13.5px;cursor:pointer}#view-bitrix .bt-bar:hover,#view-bitrix .bt-bar[aria-pressed=true]{background:var(--s)}#view-bitrix .bt-bar[aria-pressed=true] span{font-weight:700;color:var(--k)}#view-bitrix .bt-bar span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#view-bitrix .bt-bar i{display:block;height:13px;min-width:0;border-radius:0 7px 7px 0}#view-bitrix .bt-bar b{text-align:right}",
    "#view-bitrix .red{background:linear-gradient(90deg,#f0605f,#ff938a)}#view-bitrix .amb{background:linear-gradient(90deg,#f5a524,#ffc861)}#view-bitrix .grn{background:linear-gradient(90deg,#0fa58e,#3fcfb4)}#view-bitrix .sky{background:linear-gradient(90deg,#2b9be6,#7cc9f8)}#view-bitrix .gry{background:#b9b4cb}#view-bitrix .pur{background:linear-gradient(90deg,#7c5cff,#a893ff)}",
    "#view-bitrix .bt-tools{display:flex;gap:8px 10px;flex-wrap:wrap;align-items:center;margin-top:12px}#view-bitrix .bt-tabs{display:flex;gap:4px;padding:4px;border-radius:12px;background:var(--s);overflow-x:auto}#view-bitrix .bt-tabs button{min-height:34px;padding:0 13px;border:0;border-radius:9px;background:none;color:var(--m);font-size:13px;font-weight:650;white-space:nowrap;cursor:pointer}#view-bitrix .bt-tabs button[aria-pressed=true]{background:#5b3fd6;color:#fff}",
    "#view-bitrix :is(.bt-tools,.bt-form) :is(input,select){min-height:40px;padding:0 12px;border:1px solid var(--e);border-radius:10px;background:var(--c)}#view-bitrix .bt-tools input{flex:1 1 200px;min-width:0}#view-bitrix .bt-tools select{max-width:230px}",
    "#view-bitrix .bt-btn{min-height:40px;padding:0 16px;border:1px solid var(--e);border-radius:10px;background:var(--c);font-size:13px;font-weight:650;cursor:pointer}#view-bitrix .bt-btn:hover{background:var(--s)}#view-bitrix .bt-btn.main{border-color:#0b7d6b;background:#0b7d6b;color:#fff}#view-bitrix .bt-btn.main:hover{background:#096758}",
    "#view-bitrix .bt-wrap{overflow-x:auto;margin-top:12px;border:1px solid var(--e);border-radius:13px}#view-bitrix table{width:100%;border-collapse:collapse;font-size:13.5px}#view-bitrix :is(th,td){padding:10px 12px;border-bottom:1px solid var(--l);text-align:left;vertical-align:top}#view-bitrix th{background:var(--s);color:var(--m);font-size:12.5px;font-weight:650;white-space:nowrap}#view-bitrix tr:last-child td{border-bottom:0}#view-bitrix td:first-child{min-width:240px}#view-bitrix td a{color:var(--k);font-weight:650;text-decoration:none;overflow-wrap:anywhere}#view-bitrix td a:hover{text-decoration:underline}",
    "#view-bitrix .bt-tag{display:inline-block;padding:2px 10px;border-radius:99px;font-size:12.5px;font-weight:650;white-space:nowrap;background:#eeecf4;color:#5d5a72}#view-bitrix .bt-tag.s3{background:#e9e2ff;color:#5b3fd6}#view-bitrix .bt-tag.s4{background:#fff0d2;color:#8a5000}#view-bitrix .bt-tag.s5{background:#d9f5ec;color:#0a6656}#view-bitrix .bt-tag.late{background:#ffe5e6;color:#a82536}",
    "#view-bitrix .bt-form{max-width:560px;margin:10px auto 0;padding:24px}#view-bitrix .bt-form label{display:block;margin:14px 0 5px;font-weight:650}#view-bitrix .bt-form input{width:100%}#view-bitrix .bt-form .bt-btn{margin-top:18px;width:100%}#view-bitrix .bt-err{margin-top:12px;padding:10px 14px;border-radius:10px;background:#ffe5e6;color:#8f1d2c;font-weight:550}",
    "#view-bitrix .bt-ps{display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:12px;margin-top:12px}#view-bitrix .bt-p{display:block;min-width:0;padding:13px 15px;border:1px solid var(--e);border-radius:14px;background:var(--c);text-align:left;cursor:pointer}#view-bitrix .bt-p:hover{background:var(--s)}#view-bitrix .bt-p[aria-pressed=true]{border-color:var(--k);box-shadow:inset 0 0 0 1px var(--k);background:var(--s)}",
    "#view-bitrix .bt-p>b{display:block;font-size:14.5px;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#view-bitrix .bt-p .sp{display:flex;gap:2px;height:11px;margin:9px 0 8px;border-radius:7px;overflow:hidden;background:var(--l)}#view-bitrix .bt-p .sp i{display:block;height:100%}#view-bitrix .bt-p small{display:flex;flex-wrap:wrap;gap:2px 14px;font-size:12.5px;color:var(--m)}#view-bitrix .bt-p small b{color:var(--i)}",
    "#view-bitrix .bt-key{display:flex;flex-wrap:wrap;gap:4px 16px;margin-top:6px;font-size:12.5px;color:var(--m)}#view-bitrix .bt-key span{display:flex;align-items:center;gap:6px}#view-bitrix .bt-key i{width:10px;height:10px;border-radius:3px}",
    "#view-bitrix .bt-head{display:flex;align-items:flex-start;justify-content:space-between;gap:8px 14px;flex-wrap:wrap}#view-bitrix .bt-lists{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px 28px;margin-top:12px}#view-bitrix .bt-lists h4{display:flex;align-items:center;gap:8px;margin:0;font-size:14px;font-weight:700}#view-bitrix .bt-lists h4 i{width:10px;height:10px;border-radius:50%}",
    "#view-bitrix .bt-need{margin:6px 0 10px;padding:0;list-style:none}#view-bitrix .bt-need li{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 12px;align-items:center;padding:8px 0;border-bottom:1px solid var(--l)}#view-bitrix .bt-need li:last-child{border-bottom:0}#view-bitrix .bt-need :is(a,.nm){display:block;color:var(--k);font-weight:650;text-decoration:none;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#view-bitrix .bt-need a:hover{text-decoration:underline}#view-bitrix .bt-need .bt-note{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
    "#view-bitrix .bt-say{min-height:21px;margin-top:8px;font-size:13.5px}#view-bitrix .bt-plot{position:relative;height:190px;margin:12px 0 0 38px;border-bottom:1px solid var(--e)}#view-bitrix .bt-plot .ln{position:absolute;left:0;right:0;border-top:1px solid var(--l)}#view-bitrix .bt-plot .ln span{position:absolute;right:100%;top:-9px;padding-right:7px;font-size:11.5px;color:var(--m)}#view-bitrix .bt-cols{position:absolute;inset:0;display:grid;grid-template-columns:repeat(12,minmax(0,1fr))}",
    "#view-bitrix .bt-m{position:relative;display:flex;align-items:flex-end;justify-content:center;gap:2px;height:100%;padding:0 3px;border:0;border-radius:8px 8px 0 0;background:none;cursor:pointer}#view-bitrix .bt-m:hover,#view-bitrix .bt-m[aria-pressed=true]{background:var(--s)}#view-bitrix .bt-m i{flex:0 1 15px;border-radius:4px 4px 0 0}#view-bitrix .bt-m .a{background:#7c5cff}#view-bitrix .bt-m .b{background:#0fa58e}#view-bitrix .bt-m span{position:absolute;top:calc(100% + 5px);left:0;right:0;text-align:center;font-size:11.5px;color:var(--m)}#view-bitrix .bt-foot{margin-top:30px}",
    "#view-bitrix .bt-track i{flex:none;border-radius:0!important}#view-bitrix .bt-big{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;margin:8px 0 4px}#view-bitrix .bt-big b{font-size:26px;font-weight:750}#view-bitrix .bt-bar.t{grid-template-columns:130px minmax(0,1fr) 128px}#view-bitrix .bt-bar.t>b{font-variant-numeric:tabular-nums}#view-bitrix .bt-bar.t small{color:var(--m);font-weight:400}#view-bitrix .bt-track{display:flex;height:13px;border-radius:0 7px 7px 0;background:var(--l);overflow:hidden}",
    "#view-bitrix :is(.bt-stat,.bt-p){transition:transform .16s ease,box-shadow .16s ease}#view-bitrix :is(.bt-stat,.bt-p):hover{transform:translateY(-2px);box-shadow:0 10px 24px rgba(60,40,110,.14)}",
    "@keyframes btUp{from{opacity:0;transform:translateY(16px)}}@keyframes btGrow{from{transform:scaleX(0)}}@keyframes btRise{from{transform:scaleY(0)}}@keyframes btRing{from{box-shadow:0 0 0 0 rgba(240,96,95,.55)}to{box-shadow:0 0 0 10px rgba(240,96,95,0)}}@keyframes btSlide{from{background-position:130% 0}to{background-position:-130% 0}}@keyframes btBlink{50%{opacity:.55}}@keyframes btGo{from{left:-35%}to{left:100%}}",
    "@media screen and (prefers-reduced-motion:no-preference){#view-bitrix .bt-wait{opacity:0}#view-bitrix .bt-in:not(.bt-stats){animation:btUp .5s cubic-bezier(.22,.9,.3,1) backwards}#view-bitrix .bt-in.bt-stats>*{animation:btUp .5s cubic-bezier(.22,.9,.3,1) backwards}#view-bitrix .bt-in.bt-stats>:nth-child(2){animation-delay:.07s}#view-bitrix .bt-in.bt-stats>:nth-child(3){animation-delay:.14s}#view-bitrix .bt-in.bt-stats>:nth-child(4){animation-delay:.21s}#view-bitrix .bt-in :is(.bt-bar i,.sp){transform-origin:left;animation:btGrow .75s cubic-bezier(.22,.9,.3,1) .15s backwards}#view-bitrix .bt-in .bt-m i{transform-origin:bottom;animation:btRise .7s cubic-bezier(.22,.9,.3,1) calc(.1s + var(--n,0)*.04s) backwards}#view-bitrix .bt-in .bt-need li{animation:btUp .4s ease calc(.1s + var(--n,0)*.05s) backwards}#view-bitrix .bt-in .bt-need li .late{animation:btRing 1.1s ease-out .9s 2}#view-bitrix .bt-in .bt-p{animation:btUp .45s ease calc(.05s + var(--n,0)*.05s) backwards}#view-bitrix .bt-pill.busy{animation:btBlink 1.4s ease-in-out infinite}#view-bitrix .bt-sk{background-size:220% 100%;animation:btSlide 1.5s linear infinite}#view-bitrix .bt-load i{animation:btGo 1.6s ease-in-out infinite}}@media(prefers-reduced-motion:reduce){#view-bitrix *{transition:none!important}#view-bitrix :is(.bt-stat,.bt-p):hover{transform:none}}",
    "#view-bitrix .bt-load{position:relative;height:7px;margin:14px 0 8px;border-radius:7px;overflow:hidden;background:var(--l)}#view-bitrix .bt-load i{position:absolute;top:0;left:32%;width:35%;height:100%;border-radius:7px;background:linear-gradient(90deg,#7c5cff,#3fcfb4)}#view-bitrix .bt-sk{border-radius:15px;background-color:var(--c);background-image:linear-gradient(100deg,transparent 30%,var(--s) 50%,transparent 70%);border:1px solid var(--e)}",
    "#view-bitrix .bt-shade{position:fixed;inset:0;z-index:20;background:rgba(20,14,40,.42)}#view-bitrix .bt-pane{position:fixed;top:0;right:0;bottom:0;z-index:21;display:flex;flex-direction:column;width:min(560px,100vw);background:var(--c);box-shadow:-14px 0 40px rgba(30,18,70,.25)}#view-bitrix .bt-ph{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;padding:16px 20px;background:linear-gradient(100deg,#271538,#41215e);color:#fff}#view-bitrix .bt-ph h2{font-size:17px;line-height:1.35;font-weight:700;color:#fff;overflow-wrap:anywhere}#view-bitrix .bt-ph p{margin-top:2px;font-size:12.5px;color:#d9cdea}#view-bitrix .bt-ph button{flex:none;min-height:34px;padding:0 13px;border:1px solid #6d5488;border-radius:9px;background:#4a2f66;color:#fff;font-size:13px;font-weight:600;cursor:pointer}",
    "#view-bitrix .bt-pb{flex:1;overflow:auto;padding:16px 20px 24px}#view-bitrix .bt-pb dl{display:grid;grid-template-columns:112px minmax(0,1fr);gap:7px 12px;margin:0;padding:14px 16px;border-radius:13px;background:var(--s)}#view-bitrix .bt-pb dt{color:var(--m)}#view-bitrix .bt-pb dd{margin:0;font-weight:600;overflow-wrap:anywhere}#view-bitrix .bt-pb h3{margin:18px 0 6px;font-size:15px;font-weight:700}#view-bitrix .bt-desc{white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.6}#view-bitrix .bt-desc a{color:var(--k)}#view-bitrix .bt-pf{padding:12px 20px;border-top:1px solid var(--e)}#view-bitrix .bt-pf a{display:flex;align-items:center;justify-content:center;min-height:42px;border-radius:10px;background:#0b7d6b;color:#fff;font-weight:650;text-decoration:none}@media screen and (prefers-reduced-motion:no-preference){#view-bitrix .bt-pane{animation:btSide .24s ease}#view-bitrix .bt-shade{animation:btFade .24s ease}}@media(max-width:700px){#view-bitrix .bt-pane{width:calc(100vw - 64px)}#view-bitrix .bt-ph,#view-bitrix .bt-pb,#view-bitrix .bt-pf{padding-left:14px;padding-right:14px}#view-bitrix .bt-pb dl{grid-template-columns:92px minmax(0,1fr);padding:12px}}@keyframes btSide{from{transform:translateX(40px);opacity:0}}@keyframes btFade{from{opacity:0}}",
    "@media(max-width:1000px){#view-bitrix .bt-lists{grid-template-columns:minmax(0,1fr)}}@media(max-width:600px){#view-bitrix .bt-bar.t{grid-template-columns:92px minmax(0,1fr) 112px}#view-bitrix .bt-plot{margin-left:32px}}",
    "@media(max-width:1000px){#view-bitrix .bt-stats{grid-template-columns:1fr 1fr}#view-bitrix .bt-two{grid-template-columns:minmax(0,1fr)}}@media(max-width:600px){#view-bitrix .bt-body{padding:12px 10px 24px}#view-bitrix .bt-top{padding:12px}#view-bitrix .bt-tools select{flex:1 1 130px;min-width:0}#view-bitrix .bt-card{padding:14px 12px}#view-bitrix .bt-bar{grid-template-columns:104px minmax(0,1fr) 34px;gap:8px}}",
    "html.bt-sdm.bt-on{overflow:hidden}#view-bitrix.bt-in-sdm{position:fixed;top:var(--bt-top,122px);z-index:30}#view-bitrix.bt-in-sdm .bt-pane,#view-bitrix.bt-in-sdm .bt-shade{top:var(--bt-top,122px)}#view-bitrix.bt-in-sdm .bt-top{background:var(--c);color:var(--i);border-bottom:1px solid var(--e)}#view-bitrix.bt-in-sdm .bt-top h1{color:var(--i)}#view-bitrix.bt-in-sdm .bt-top p{color:var(--m)}#view-bitrix.bt-in-sdm .bt-top :is(button,a){border-color:var(--e);background:var(--c);color:var(--i)}#view-bitrix.bt-in-sdm .bt-top :is(button,a):hover{background:var(--s)}@media print{html.bt-sdm.bt-on body>:not(#view-bitrix){display:none!important}}",
    "#tab-bitrix{position:relative}.bt-new{display:inline-grid;place-items:center;min-width:22px;height:20px;margin-left:8px;padding:0 6px;border-radius:99px;background:#d92d43;color:#fff;font:700 12px/1 Inter,system-ui,sans-serif}.bt-new[hidden]{display:none!important}#app .seg .tab .bt-new{margin-left:auto}.nav-collapsed #app .seg .tab .bt-new{position:absolute;top:2px;right:2px;min-width:18px;height:17px;padding:0 4px;font-size:10.5px}",
    ".bt-toasts{position:fixed;right:0;bottom:0;z-index:9999;box-sizing:border-box;display:flex;flex-direction:column;gap:12px;width:min(400px,100vw);max-height:100vh;padding:20px;overflow-y:auto;pointer-events:none}.bt-toast{pointer-events:auto;flex:none;padding:15px 18px;border:1px solid #d9d2ea;border-left:5px solid #5b3fd6;border-radius:14px;background:#fff;color:#1c1830;box-shadow:0 5px 16px rgba(30,18,70,.24);font:400 14px/1.45 Inter,system-ui,sans-serif}html[data-glass=dark] .bt-toast{border-color:#39415a;border-left-color:#a893ff;background:#1b2130;color:#f3f4fb}.bt-toast b{font-weight:700}.bt-toast p{margin:3px 0 0;font-weight:600;overflow-wrap:anywhere}.bt-toast small{display:block;margin-top:2px;font-size:12.5px;opacity:.75}.bt-toast div{display:flex;gap:8px;margin-top:11px}.bt-toast button{min-height:34px;padding:0 14px;border:1px solid #cfc7e4;border-radius:9px;background:none;color:inherit;font:600 13px/1 inherit;font-family:inherit;cursor:pointer}.bt-toast .go{border-color:#0b7d6b;background:#0b7d6b;color:#fff}.bt-toast button:focus-visible{outline:2px solid #7c5cff;outline-offset:2px}@media screen and (prefers-reduced-motion:no-preference){.bt-toast{animation:btToast .35s cubic-bezier(.2,.9,.3,1)}}@keyframes btToast{from{opacity:0;transform:translateY(22px)}}@media print{.bt-toast,.bt-new{display:none!important}}",
    "#view-bitrix .bt-pfind{width:100%;min-height:42px;padding:0 13px;border:1px solid var(--e);border-radius:10px;background:var(--c)}#view-bitrix .bt-plist{margin-top:10px}#view-bitrix .bt-tick{display:flex;align-items:center;gap:12px;padding:9px 10px;border-bottom:1px solid var(--l);cursor:pointer}#view-bitrix .bt-tick:hover{background:var(--s)}#view-bitrix .bt-tick input{flex:none;width:19px;height:19px;margin:0;accent-color:#5b3fd6}#view-bitrix .bt-tick b{display:block;font-weight:650;overflow-wrap:anywhere}#view-bitrix .bt-tick small{font-size:12.5px;color:var(--m)}#view-bitrix .bt-pf2{display:flex;gap:10px}#view-bitrix .bt-pf2 .main{flex:1}",
    "#view-bitrix .bt-say2{margin-top:10px;padding:11px 14px;border-radius:12px;background:var(--s)}#view-bitrix .bt-say2>div{display:flex;flex-wrap:wrap;justify-content:space-between;gap:2px 12px}#view-bitrix .bt-say2 b{font-weight:650}#view-bitrix .bt-say2 p{margin-top:4px;white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.55}#view-bitrix .bt-say2 a{color:var(--k)}",
    "#view-bitrix .bt-act2{display:flex;gap:8px;flex-wrap:wrap}",
    "@media print{html.bt-on #view-bitrix{position:static;overflow:visible;background:#fff}}"
  ].join("\n");
  document.head.appendChild(st);

  var tab = document.createElement("button");
  tab.type = "button"; tab.id = "tab-bitrix"; tab.className = sdm ? "nav-tab" : "tab"; tab.title = "Bitrix Tasks";
  if (!sdm) { tab.setAttribute("role", "tab"); tab.setAttribute("aria-selected", "false"); }
  tab.innerHTML = '<svg class="nav-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6l1.500 1.500L8 5M4 12.500L5.500 14 8 11.500M4 19l1.500 1.500L8 18M12 6h8M12 12.500h8M12 19h8"/></svg><span class="nav-tx">Bitrix Tasks</span>';
  if (sdm) { tab.textContent = "Bitrix Tasks"; tab.style.cssText = "flex:none;white-space:nowrap"; seg.appendChild(tab); document.documentElement.classList.add("bt-sdm"); } else tasksTab.insertAdjacentElement("afterend", tab);
  var box = document.createElement("section");
  box.id = "view-bitrix"; box.hidden = true; box.setAttribute("aria-label", "Bitrix Tasks");
  box.innerHTML = '<div class="bt-top"><div><h1>Bitrix Tasks</h1><p>View only. Select a task to see it, or change it in Bitrix.</p></div><div class="bt-act"></div></div><div class="bt-body"></div>';
  if (sdm) box.className = "bt-in-sdm";
  main.appendChild(box);
  var body = box.querySelector(".bt-body"), act = box.querySelector(".bt-act"), themeBtn = document.getElementById("themeBtn"), on = false;

  // ---- Opening and closing. The workspace's own menu keeps working as before
  function theme(t) {
    document.documentElement.setAttribute("data-glass", t);
    if (themeBtn) { themeBtn.hidden = false; themeBtn.textContent = t === "dark" ? "☀️ Light" : "🌙 Dark"; themeBtn.title = "Switch Bitrix Tasks to " + (t === "dark" ? "light" : "dark") + " mode"; }
  }
  var others = function () { return [].filter.call(seg.querySelectorAll(sdm ? ".nav-tab" : ".tab"), function (t) { return t !== tab; }); };
  // In the SDM login the page sits under the header, follows that app's light or dark mode, and steps aside when another tab is opened
  if (sdm) {
    themeBtn = null;
    var head = document.querySelector("header.sticky"), root = document.documentElement, was = window.switchTab;
    var fit = function () { box.style.setProperty("--bt-top", Math.max(0, Math.round(head.getBoundingClientRect().bottom)) + "px"); }, shade = function () { root.setAttribute("data-glass", root.classList.contains("dark") ? "dark" : "light"); };
    new MutationObserver(shade).observe(root, { attributes: true, attributeFilter: ["class"] }); shade();
    window.addEventListener("resize", fit); if (window.ResizeObserver) new ResizeObserver(fit).observe(head);
    window.switchTab = function () { close(); return was.apply(this, arguments); };
  }
  function openSdm() {
    window.scrollTo(0, 0); fit();
    others().forEach(function (t) { t.classList.remove("bg-emerald-50"); });
    tab.classList.add("bg-emerald-50"); tab.setAttribute("aria-current", "page");
    box.hidden = false; root.classList.add("bt-on");
  }
  function open() {
    if (on) return;
    on = true;
    if (sdm) openSdm(); else {
    others().forEach(function (t) { t.setAttribute("aria-selected", "false"); });
    [].forEach.call(main.children, function (e) { if (e !== box && (e.tagName === "IFRAME" || /^view-/.test(e.id))) e.hidden = true; });
    tab.setAttribute("aria-selected", "true");
    box.hidden = false;
    document.documentElement.classList.add("bt-on");
    theme(get(localStorage, THEME) === "dark" ? "dark" : "light");
    }
    put(sessionStorage, OPEN, "1");
    if (news.length) put(localStorage, SEEN, String(Math.max(+get(localStorage, SEEN), top_(news))));
    news = [];
    badge();
    draw();
    if (conn()) { if (!data || Date.now() - loadedAt > (get(localStorage, CAN) ? 1790000 : 60000)) load(); else look(); }
  }
  function close() {
    if (!on) return;
    on = false; fresh = true; want = ""; shut(); rest();
    box.hidden = true;
    if (sdm) { tab.classList.remove("bg-emerald-50"); tab.removeAttribute("aria-current"); } else tab.setAttribute("aria-selected", "false");
    document.documentElement.classList.remove("bt-on");
    put(sessionStorage, OPEN, "");
  }
  tab.addEventListener("click", open);
  // Whenever the workspace opens one of its own pages, by a click, a card or the address, this page steps aside
  if (!sdm) new MutationObserver(function () { if (on && others().some(function (t) { return t.getAttribute("aria-selected") === "true"; })) close(); }).observe(seg, { subtree: true, attributes: true, attributeFilter: ["aria-selected"] });
  if (themeBtn) themeBtn.addEventListener("click", function (e) {
    if (!on) return;
    e.stopImmediatePropagation();
    var t = document.documentElement.getAttribute("data-glass") === "dark" ? "light" : "dark";
    put(localStorage, THEME, t); theme(t);
  }, true);

  // ---- New tasks: a number on the menu item or tab, and a small message
  var SEEN = KEY + "_seen", TOLD = KEY + "_told", CAN = KEY + "_news", ALERTS = KEY + "_alerts", news = [], note = null;
  var top_ = function (l) { return l.reduce(function (n, t) { return Math.max(n, +t.id || 0); }, 0); };
  var fresher = function (l) { var n = +get(localStorage, SEEN); return l.filter(function (t) { return +t.id > n; }); }; // every new task, whoever created it
  function badge() {
    var b = tab.querySelector(".bt-new"), n = on ? 0 : news.length;
    if (!b) { b = document.createElement("span"); b.className = "bt-new"; tab.appendChild(b); }
    b.hidden = !n; b.textContent = n > 99 ? "99+" : n; tab.classList.toggle("bt-has", !!n);
    tab.setAttribute("aria-label", "Bitrix Tasks" + (n ? ", " + n + (n === 1 ? " new task" : " new tasks") : ""));
  }
  function told(l) { // one message for each task, shown once, even with the dashboard open in two windows
    var last = +get(localStorage, TOLD) || +get(localStorage, SEEN), add = l.filter(function (t) { return +t.id > last; }).sort(function (a, b) { return +b.id - +a.id; }), MANY = 5;
    if (!add.length) return;
    put(localStorage, TOLD, String(top_(add)));
    if (!note || !note.isConnected) { note = document.createElement("div"); note.className = "bt-toasts"; note.setAttribute("role", "status"); document.body.appendChild(note); }
    // After a long break there can be many: the newest five get a message each, and one line counts the rest
    add.slice(0, MANY).reverse().forEach(function (t) {
      var by = [t.by && "Created by " + t.by, t.who && "for " + t.who, t.project].filter(Boolean).join(", "), e = document.createElement("div"); e.className = "bt-toast";
      e.innerHTML = "<b>New Bitrix task</b><p>" + esc(t.title) + "</p>" + (by ? "<small>" + esc(by) + "</small>" : "") + '<div><button type="button" class="go">View</button><button type="button">Close</button></div>';
      var hide = function () { clearTimeout(w8); e.remove(); }, view_ = function () { hide(); want = t.id; open(); seek(); }, w8 = setTimeout(hide, 30000);
      e.lastChild.firstChild.addEventListener("click", view_); e.lastChild.lastChild.addEventListener("click", hide);
      note.insertBefore(e, note.firstChild);
      if (get(localStorage, ALERTS) && window.Notification && Notification.permission === "granted") try {
        var w = new Notification("New Bitrix task", { body: t.title + (by ? "\n" + by : ""), tag: "eloit-bitrix-" + t.id });
        w.onclick = function () { window.focus(); view_(); w.close(); };
      } catch (x) {}
    });
    if (add.length > MANY) {
      var m = document.createElement("div"); m.className = "bt-toast"; m.innerHTML = "<b>And " + n0(add.length - MANY) + ' more new tasks</b><div><button type="button" class="go">View all</button><button type="button">Close</button></div>';
      var gone = setTimeout(function () { m.remove(); }, 30000);
      m.lastChild.firstChild.addEventListener("click", function () { clearTimeout(gone); note.textContent = ""; open(); }); m.lastChild.lastChild.addEventListener("click", function () { clearTimeout(gone); m.remove(); });
      note.appendChild(m);
    }
  }
  // "View" opens the task as soon as the page has it, also when the tasks are still loading
  var want = "";
  function seek() { if (want && on && data && details && show(want, tab)) want = ""; }
  var signedIn = function () { var a = document.getElementById("app"); return sdm || !!a && !a.hidden; };
  // Every 2 minutes: new tasks, and changes to existing ones (completed, new deadline, another person), without a full read
  var lastLook = Date.now();
  function look() {
    var c = conn();
    if (!c || !get(localStorage, CAN) || !get(localStorage, SEEN) || busy || !signedIn()) return;
    if (data && Date.now() - lastLook > 5400000) { lastLook = Date.now(); return load(); } // the computer was asleep for long: read everything again
    fetch(c.url, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ code: c.code, newest: true }) }).then(function (r) { return r.json(); }).then(function (d) {
      if (!d || !d.ok || !d.newest || !signedIn()) return;
      lastLook = Date.now();
      var l = d.newest.map(tidy), moved = false;
      if (data && !busy) {
        var at = {}, fresh_ = [];
        data.forEach(function (t, i) { at[t.id] = i; });
        var late_ = {}, ch = (d.changed || []).map(tidy);
        ch.forEach(function (t) { late_[t.id] = 1; });
        l.filter(function (t) { return !late_[t.id]; }).concat(ch).forEach(function (t) { // the changed list wins
          var i = at[t.id];
          if (i === undefined) { at[t.id] = -1; fresh_.push(t); moved = true; }
          else if (i >= 0 && JSON.stringify(data[i]) !== JSON.stringify(t)) { data[i] = t; delete texts[t.id]; moved = true; }
        });
        if (fresh_.length) data = fresh_.concat(data);
        if (d.changed) { syncedAt = +when(d.at) || Date.now(); error = ""; if (on) bar(); }
      }
      arrive(l, moved); seek();
    }).catch(function () {}); // quiet: it looks again in 2 minutes
  }
  document.addEventListener("visibilitychange", function () { if (!document.hidden && Date.now() - lastLook > 120000) look(); });
  function arrive(l, redraw) {
    var f = fresher(l), ids = {}; news.forEach(function (t) { ids[t.id] = 1; });
    var more_ = f.filter(function (t) { return !ids[t.id]; });
    news = on ? [] : more_.concat(news);
    if (more_.length) told(more_);
    if (on) { put(localStorage, SEEN, String(Math.max(+get(localStorage, SEEN), top_(l)))); if (data && (redraw || more_.length) && body.querySelector(".bt-list")) fill(); }
    badge();
  }
  // Offered in the header until this browser allows alerts outside the page
  var canAsk = function () { return !!window.Notification && Notification.permission !== "denied" && !(get(localStorage, ALERTS) && Notification.permission === "granted"); };

  // ---- Reading tasks
  function load(after, fresh_) {
    var c = conn();
    if (!c || busy) return;
    busy = true; startedAt = Date.now(); bar();
    var stop = window.AbortController ? new AbortController() : null, t = setTimeout(function () { if (stop) stop.abort(); }, 330000), began = Date.now();
    fetch(c.url, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(fresh_ ? { code: c.code, fresh: true } : { code: c.code }), signal: stop ? stop.signal : undefined })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (!d || !d.ok) throw { said: (d && d.error) || "No answer from the Google script" };
        data = (d.tasks || []).map(tidy); since = when(d.since); more = !!d.more; details = !!d.details; put(localStorage, CAN, d.news ? "1" : ""); texts = {}; base = /^https:\/\//.test(d.base || "") ? d.base : ""; loadedAt = Date.now(); syncedAt = +when(d.at) || loadedAt; took = loadedAt - began; error = "";
      })
      .catch(function (e) { error = e && e.said ? e.said : "Could not reach the Google script. Check the link and that it is deployed for Anyone."; })
      .then(function () {
        clearTimeout(t); busy = false; if (after) after(!error);
        if (!error && data) { if (!get(localStorage, SEEN)) put(localStorage, SEEN, String(top_(data))); else arrive(data, false); }
        draw(true);
        seek();
        if (!error) look(); // the shared copy can be up to 30 minutes old: bring in what changed since
      });
  }
  var when = function (v) { var d = v ? new Date(v) : null; return d && !isNaN(d) ? d : null; };
  var STATUS = { 1: "Not started", 2: "Not started", 3: "In progress", 4: "Waiting for review", 5: "Completed", 6: "Deferred", 7: "Declined" };
  function tidy(t) {
    var s = +t.status || 2;
    return { id: String(t.id), title: t.title || "Untitled task", s: s < 1 || !STATUS[s] ? 2 : s, high: String(t.priority) === "2", dl: when(t.deadline), made: when(t.created), closed: when(t.closed), who: t.responsible || "", by: t.creator || "", project: t.project || "", roles: t.roles || [] };
  }
  var midnight = function () { var d = new Date(); d.setHours(0, 0, 0, 0); return d.getTime(); };
  var isOpen = function (t) { return t.s !== 5 && t.s !== 7; };
  var late = function (t) { return isOpen(t) && t.dl && t.dl.getTime() < Date.now(); };
  function dueOf(t) {
    if (!t.dl) return "none";
    var d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + 1); var tm = d.getTime(); d.setDate(d.getDate() + 6);
    return late(t) ? "late" : t.dl.getTime() < tm ? "today" : t.dl.getTime() < d.getTime() ? "week" : "later";
  }
  var DUE = [["late", "Overdue", "red"], ["today", "Due today", "amb"], ["week", "Next 6 days", "sky"], ["later", "Later", "grn"], ["none", "No deadline", "gry"]];
  var dmy = function (d) { return d ? d.getDate() + " " + MON[d.getMonth()] + (d.getFullYear() === new Date().getFullYear() ? "" : " " + d.getFullYear()) : "–"; };
  var hm = function (d) { var h = d.getHours(), m = d.getMinutes(); return (h % 12 || 12) + ":" + (m < 10 ? "0" : "") + m + (h < 12 ? " am" : " pm"); };
  var ago = function (d) { var n = Math.floor((midnight() + DAY - 1 - d.getTime()) / DAY); return n < 1 ? "late today" : n + (n === 1 ? " day late" : " days late"); };

  // ---- Drawing
  function bar() {
    var c = conn();
    act.innerHTML = !c ? '<span class="bt-pill wait">Not connected</span>' :
      '<span class="bt-pill' + (busy ? " wait busy" : error ? " bad" : "") + '" role="status">' + (busy ? "Updating…" : error ? "Not updated" : syncedAt ? "Synced " + hm(new Date(syncedAt)) : "Connected") + '</span><button type="button" data-do="refresh"' + (busy ? " disabled" : "") + '>Refresh</button>' + (canAsk() ? '<button type="button" data-do="alerts" title="Show new Bitrix tasks as computer alerts, even when you work in another window">Turn on alerts</button>' : "") + (base ? '<a href="' + esc(base.replace(/task\/view\/$/, "")) + '" target="_blank" rel="noopener noreferrer">Open Bitrix</a>' : "") + '<button type="button" data-do="forget" title="Remove the saved link and code from this browser">Disconnect</button>';
  }
  function form(msg) {
    body.innerHTML = '<form class="bt-card bt-form"><h3>Connect to Bitrix</h3><p class="bt-note" style="margin-top:4px">You need to do this only once on this browser. Your Bitrix link stays in your Google script and is never kept here.' + (sdm ? " Ask Dibin for the link and your own access code." : "") + '</p><label for="btUrl">Google script link</label><input id="btUrl" type="url" required autocomplete="off" placeholder="https://script.google.com/macros/s/…/exec"><label for="btCode">Access code</label><input id="btCode" type="password" required autocomplete="off">' + (msg ? '<div class="bt-err" role="alert">' + esc(msg) + "</div>" : "") + '<button class="bt-btn main" type="submit">Connect</button></form>';
  }
  function draw(keep) {
    bar();
    if (!on) return;
    if (!conn()) { if (!keep || !body.querySelector("form")) form(""); return; }
    if (!data) {
      if (!error && body.querySelector(".bt-load")) return;
      body.innerHTML = '<div class="bt-card"><h3>' + (error ? "Tasks could not be loaded" : "Loading your Bitrix tasks…") + "</h3>" + (error ? '<div class="bt-err" role="alert">' + esc(error) + "</div>" : '<div class="bt-load"><i></i></div><div class="bt-note bt-sec">This can take a minute or two</div>') + "</div>" + (error ? "" : '<div class="bt-stats">' + new Array(5).join('<div class="bt-sk" style="height:98px"></div>') + '</div><div class="bt-two"><div class="bt-sk" style="height:230px"></div><div class="bt-sk" style="height:230px"></div></div>');
      return;
    }
    if (!body.querySelector(".bt-list")) {
      body.innerHTML = '<div class="bt-err" role="alert" style="margin:0" hidden></div><div class="bt-hero"><div><h2></h2><div class="bt-note"></div></div><div class="bt-act2"></div></div><div class="bt-stats"></div><div class="bt-card bt-att"></div><div class="bt-two"><div class="bt-card"><h3>When open tasks are due</h3><div class="bt-note" style="margin-bottom:8px">Select a bar to see its tasks</div><div class="bt-due"></div></div><div class="bt-card"><h3></h3><div class="bt-note" style="margin-bottom:8px">Open tasks. Select a bar to see its tasks</div><div class="bt-proj"></div></div></div>' +
        '<div class="bt-two"><div class="bt-card bt-months"></div><div class="bt-card bt-time"></div></div><div class="bt-card bt-pcard"></div><div class="bt-card bt-list"><h3>Tasks</h3><div class="bt-tools"><div class="bt-tabs" role="group" aria-label="Show"></div><input type="search" id="btFind" placeholder="Search task, person or project" aria-label="Search tasks"><select id="btRole" aria-label="My role">' + ROLES.map(function (r) { return '<option value="' + r[0] + '">' + r[1] + "</option>"; }).join("") + '</select><select id="btProj" aria-label="Project"></select><select id="btWho" aria-label="Responsible person"></select><button type="button" class="bt-btn" data-do="clear">Reset</button></div><div class="bt-out"></div></div>';
    }
    fill(); enter();
  }
  var val = function (id) { var e = document.getElementById(id); return e ? e.value : ""; };
  function options(id, first, list) {
    var e = document.getElementById(id), v = e.value, seen = {};
    list.forEach(function (x) { if (x) seen[x] = 1; });
    var h = '<option value="">' + first + "</option>" + Object.keys(seen).sort(function (a, b) { return a.localeCompare(b); }).map(function (x) { return '<option value="' + esc(x) + '">' + esc(x) + "</option>"; }).join("");
    if (e.__h !== h) { e.__h = h; e.innerHTML = h; e.value = seen[v] ? v : ""; }
  }
  // Redraws the page. When a filter or an update changes a number, its bar moves from the old size to the new one
  var calm = function () { return !box.animate || (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches); };
  function sizes() {
    var o = {};
    [].forEach.call(body.querySelectorAll(".bt-bar,.bt-m,.bt-p"), function (b) {
      var home = b.parentNode.className, k = [home, b.getAttribute("data-due"), b.getAttribute("data-who"), b.getAttribute("data-proj"), b.getAttribute("data-month")].join("|");
      [].forEach.call(b.querySelectorAll("i"), function (i) { o[k + "|" + i.className] = [i, i.style.width ? "width" : "height", i.style.width || i.style.height]; });
    });
    [].forEach.call(body.querySelectorAll(".bt-stat"), function (b) { o["stat|" + b.getAttribute("data-view")] = [b.querySelector("b"), "", b.querySelector("b").getAttribute("data-n") || b.querySelector("b").textContent]; });
    return o;
  }
  function count(e, from, ms) {
    var end = e.textContent, n = +end.replace(/,/g, ""), t0 = performance.now();
    if (n === from) return;
    e.setAttribute("data-n", end);
    (function go(t) { var x = Math.min(1, Math.max(0, (t - t0) / ms)); e.textContent = x < 1 ? n0(from + (n - from) * (1 - Math.pow(1 - x, 3))) : end; if (x < 1) requestAnimationFrame(go); })(t0);
    setTimeout(function () { e.textContent = end; }, ms + 200); // the real number always wins
  }
  // The projects this person chose to follow, kept on this browser. None chosen means all
  var PICK = KEY + "_projects", picks = [];
  try { picks = JSON.parse(get(localStorage, PICK)) || []; } catch (e) {}
  if (!Array.isArray(picks)) picks = [];
  var nameOf = function (t) { return t.project || NONE; }, chosen = function () { return picks.length ? data.filter(function (t) { return picks.indexOf(nameOf(t)) >= 0; }) : data; };
  function choose(from) {
    var g = {}, held = {};
    data.forEach(function (t) { var k = nameOf(t), x = g[k] || (g[k] = { k: k, n: 0, open: 0 }); x.n++; if (isOpen(t)) x.open++; });
    picks.forEach(function (k) { held[k] = 1; if (!g[k]) g[k] = { k: k, n: 0, open: 0 }; });
    var all = Object.keys(g).map(function (k) { return g[k]; }).sort(function (a, b) { return (held[b.k] || 0) - (held[a.k] || 0) || (a.k === NONE) - (b.k === NONE) || a.k.localeCompare(b.k); });
    shut(); came = from;
    pane = document.createElement("div"); pane.setAttribute("data-id", "projects");
    pane.innerHTML = '<div class="bt-shade" data-shut></div><div class="bt-pane" role="dialog" aria-modal="true" aria-labelledby="btName"><div class="bt-ph"><div><h2 id="btName">Choose projects</h2><p>The whole page will show only the projects you tick</p></div><button type="button" data-shut>Close</button></div><div class="bt-pb"><input type="search" class="bt-pfind" placeholder="Find a project" aria-label="Find a project"><div class="bt-plist">' + all.map(function (x) {
      return '<label class="bt-tick"><input type="checkbox" value="' + esc(x.k) + '"' + (held[x.k] ? " checked" : "") + "><span><b>" + esc(x.k === NONE ? "No project" : x.k) + "</b><small>" + n0(x.open) + " open, " + n0(x.n) + (x.n === 1 ? " task" : " tasks") + " in all</small></span></label>";
    }).join("") + '</div></div><div class="bt-pf bt-pf2"><button type="button" class="bt-btn main" data-pick="save"></button><button type="button" class="bt-btn" data-pick="none">Clear ticks</button></div></div>';
    box.appendChild(pane);
    var mine = pane, ticks = function () { return [].slice.call(mine.querySelectorAll(".bt-tick input")); }, save = mine.querySelector("[data-pick=save]");
    var tell = function () { var n = ticks().filter(function (i) { return i.checked; }).length; save.textContent = n ? "Show " + (n === 1 ? "this project" : "these " + n0(n) + " projects") : "Show all projects"; };
    tell();
    mine.addEventListener("input", function (e) {
      if (!e.target.classList.contains("bt-pfind")) return tell();
      var f = e.target.value.trim().toLowerCase();
      ticks().forEach(function (i) { i.closest(".bt-tick").hidden = !!f && i.closest(".bt-tick").textContent.toLowerCase().indexOf(f) < 0; });
    });
    mine.addEventListener("click", function (e) {
      var b = e.target.closest("[data-pick]"); if (!b) return;
      if (b.getAttribute("data-pick") === "none") { ticks().forEach(function (i) { i.checked = false; }); return tell(); }
      follow(ticks().filter(function (i) { return i.checked; }).map(function (i) { return i.value; }));
      shut();
    });
    mine.querySelector(".bt-pfind").focus({ preventScroll: true });
  }
  function follow(l) { picks = l; put(localStorage, PICK, l.length ? JSON.stringify(l) : ""); var p = document.getElementById("btProj"); if (p) p.value = ""; due = ""; shown = 50; allProj = false; fill(); }
  var lastList = "";
  function fill() {
    var old = on && !fresh && !calm() ? sizes() : null;
    paint(chosen());
    var rows = body.querySelectorAll(".bt-out tbody tr"), mark = [view, due, val("btProj"), val("btWho"), val("btRole")].join("|"), turned = mark !== lastList;
    lastList = mark;
    if (!old) return;
    var now = sizes();
    Object.keys(now).forEach(function (k) {
      var a = old[k], b = now[k];
      if (!a || a[2] === b[2]) return;
      if (!b[1]) return count(b[0], +a[2].replace(/,/g, "") || 0, 450);
      if (a[1] !== b[1]) return;
      var f = {}, t = {}; f[b[1]] = a[2]; t[b[1]] = b[2];
      b[0].animate([f, t], { duration: 450, easing: "cubic-bezier(.22,.9,.3,1)" });
    });
    if (turned) [].slice.call(rows, 0, 14).forEach(function (e, n) { e.animate([{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }], { duration: 260, delay: n * 22, easing: "ease-out", fill: "backwards" }); });
  }
  function paint(data) { // only the chosen projects
    var q = function (s) { return body.querySelector(s); }, er = q(".bt-err");
    er.hidden = !error; er.textContent = error ? error.replace(/\.$/, "") + ". Showing the tasks from " + hm(new Date(syncedAt)) + "." : "";
    options("btProj", "All projects", data.map(function (t) { return t.project || NONE; })); options("btWho", "Everyone", data.map(function (t) { return t.who; }));
    [].forEach.call(document.getElementById("btRole").options, function (o) { o.hidden = !!o.value && !data.some(function (t) { return t.roles.indexOf(o.value) >= 0; }); });
    var find = val("btFind").trim().toLowerCase(), role = val("btRole"), proj = val("btProj"), who = val("btWho");
    // The search, role, project and person filters apply to the whole page, so every number agrees
    var sift = function (skipProj, skipWho) { return data.filter(function (t) { return (!role || t.roles.indexOf(role) >= 0) && (skipWho || !who || t.who === who) && (skipProj || !proj || (t.project || NONE) === proj) && (!find || [t.title, t.who, t.by, t.project, t.id].join(" ").toLowerCase().indexOf(find) >= 0); }); };
    var rest = sift(true), list = proj ? sift() : rest;
    var op = list.filter(isOpen), lt = op.filter(late), soon = op.filter(function (t) { var d = dueOf(t); return d === "today" || d === "week"; }), done = list.filter(function (t) { return t.s === 5; }), month = done.filter(function (t) { return t.closed && t.closed.getTime() >= midnight() - 29 * DAY; });
    q(".bt-hero h2").textContent = !list.length ? "No tasks match" : !op.length ? "Nothing open. All tasks here are completed" : lt.length ? n0(lt.length) + (lt.length === 1 ? " task is" : " tasks are") + " past the deadline" : "Nothing is past its deadline";
    q(".bt-hero .bt-act2").innerHTML = '<button type="button" class="bt-btn" data-do="choose">' + (picks.length ? "Change projects" : "Choose projects") + "</button>" + (picks.length ? '<button type="button" class="bt-btn" data-do="everything">Show all projects</button>' : "");
    q(".bt-hero .bt-note").textContent = (picks.length ? "Only " + (picks.length === 1 ? (picks[0] === NONE ? "tasks with no project" : picks[0]) : "your " + n0(picks.length) + " chosen projects") + ": " : "") + n0(list.length) + (list.length === 1 ? " task" : " tasks") + " from Bitrix" + (since ? ", created since " + since.getDate() + " " + MON[since.getMonth()] + " " + since.getFullYear() : "") + (more ? ". Only the newest tasks are shown, older ones are left out" : "");
    q(".bt-stats").innerHTML = [["open", "Open tasks", op.length, n0(op.filter(function (t) { return t.s === 3; }).length) + " in progress"], ["late", "Overdue", lt.length, lt.length ? "Oldest: " + dmy(lt.slice().sort(function (a, b) { return a.dl - b.dl; })[0].dl) : "Nothing overdue"], ["soon", "Due in 7 days", soon.length, n0(soon.filter(function (t) { return dueOf(t) === "today"; }).length) + " due today"], ["done", "Completed", done.length, n0(month.length) + " in the last 30 days"]]
      .map(function (x) { return '<button type="button" class="bt-stat" data-view="' + x[0] + '"><span>' + x[1] + "</span><b>" + n0(x[2]) + "</b><small>" + x[3] + "</small></button>"; }).join("");
    var one = function (attr, key, label, n, max, cl, sel) { return '<button type="button" class="bt-bar" ' + attr + '="' + esc(key) + '" aria-pressed="' + sel + '" title="' + esc(label) + '"><span>' + esc(label) + '</span><i class="' + cl + '" style="width:' + (n / (max || 1) * 100).toFixed(1) + '%"></i><b>' + n0(n) + "</b></button>"; };
    var cnt = DUE.map(function (d) { return op.filter(function (t) { return dueOf(t) === d[0]; }).length; }), mx = Math.max.apply(null, cnt);
    q(".bt-due").innerHTML = DUE.map(function (d, i) { return one("data-due", d[0], d[1], cnt[i], mx, d[2], view === "open" && due === d[0]); }).join("");
    // By person when several people hold tasks, otherwise by project
    var people = {}; data.forEach(function (t) { if (t.who) people[t.who] = 1; });
    var byWho = Object.keys(people).length > 2, g = {};
    op.forEach(function (t) { var k = byWho ? t.who || "Nobody" : t.project || NONE; g[k] = (g[k] || 0) + 1; });
    var top = Object.keys(g).sort(function (a, b) { return g[b] - g[a] || a.localeCompare(b); }).slice(0, 5);
    q(".bt-two .bt-card:last-child h3").textContent = byWho ? "Who has the most open tasks" : "Projects with the most open tasks";
    q(".bt-proj").innerHTML = top.length ? top.map(function (k) { return one(byWho ? "data-who" : "data-proj", k, k === NONE ? "No project" : k, g[k], g[top[0]], "pur", (byWho ? who : proj) === k); }).join("") : '<p class="bt-note">No open tasks here.</p>';
    attention(q(".bt-att"), lt, op);
    months(q(".bt-months"), list);
    onTime(q(".bt-time"), list, timeBy === "who" ? sift(false, true) : rest, timeBy === "who" ? who : proj);
    // Every project stays listed when one is picked, so it is easy to move between them
    var P = {};
    rest.forEach(function (t) { var k = t.project || NONE, x = P[k] || (P[k] = { k: k, n: 0, open: 0, late: 0, done: 0 }); x.n++; if (isOpen(t)) { x.open++; if (late(t)) x.late++; } else if (t.s === 5) x.done++; });
    var ps = Object.keys(P).map(function (k) { return P[k]; }).sort(function (a, b) { return (a.k === NONE) - (b.k === NONE) || b.open - a.open || b.n - a.n || a.k.localeCompare(b.k); }), named = ps.filter(function (x) { return x.k !== NONE; }).length;
    var few = allProj || picks.length || ps.length <= 12 ? ps : ps.slice(0, 12).concat(ps.slice(12).filter(function (x) { return x.k === proj; }));
    q(".bt-pcard").innerHTML = "<h3>Projects" + (named ? ": " + n0(named) : "") + '</h3><div class="bt-note">Most open tasks first. Select a project to see its tasks, select it again to see all</div><div class="bt-key"><span><i class="red"></i>Overdue</span><span><i class="sky"></i>Open, not overdue</span><span><i class="grn"></i>Completed</span></div><div class="bt-ps">' + few.map(function (x) {
      var w = function (n, c) { return n ? '<i class="' + c + '" style="width:' + (n / x.n * 100).toFixed(1) + '%"></i>' : ""; };
      return '<button type="button" class="bt-p" data-proj="' + esc(x.k) + '" aria-pressed="' + (proj === x.k) + '" title="' + esc(x.k) + '"><b>' + esc(x.k === NONE ? "No project" : x.k) + '</b><span class="sp">' + w(x.late, "red") + w(x.open - x.late, "sky") + w(x.done, "grn") + "</span><small><span><b>" + n0(x.open) + "</b> open</span><span><b>" + n0(x.late) + "</b> overdue</span><span><b>" + n0(x.done) + "</b> of " + n0(x.n) + " completed</span></small></button>";
    }).join("") + "</div>" + (ps.length > 12 && !picks.length ? '<button type="button" class="bt-btn" data-do="projects" style="margin-top:12px">' + (allProj ? "Show fewer projects" : "Show all " + n0(ps.length)) + "</button>" : "");
    var V = { open: op, late: lt, soon: soon, done: done, all: list };
    q(".bt-list .bt-tabs").innerHTML = [["open", "Open"], ["late", "Overdue"], ["soon", "Due in 7 days"], ["done", "Completed"], ["all", "All"]].map(function (v) { return '<button type="button" data-view="' + v[0] + '" aria-pressed="' + (view === v[0]) + '">' + v[1] + " " + n0(V[v[0]].length) + "</button>"; }).join("");
    var rows = V[view].slice();
    if (view === "open" && due) rows = rows.filter(function (t) { return dueOf(t) === due; });
    var far = 8.64e15;
    rows.sort(view === "done" || view === "all" ? function (a, b) { return +b.id - +a.id; } : function (a, b) { return (a.dl ? a.dl.getTime() : far) - (b.dl ? b.dl.getTime() : far) || +b.id - +a.id; });
    if (view === "done") rows.sort(function (a, b) { return (b.closed ? b.closed.getTime() : 0) - (a.closed ? a.closed.getTime() : 0); });
    q(".bt-out").innerHTML = !rows.length ? '<p class="bt-note" style="padding:22px 4px 8px">No tasks to show here.</p>' :
      (due && view === "open" ? '<p class="bt-note" style="margin-top:10px">Showing: ' + DUE.filter(function (d) { return d[0] === due; })[0][1] + '. <button type="button" class="bt-btn" data-due="" style="min-height:30px;padding:0 10px">Show all open</button></p>' : "") +
      '<div class="bt-wrap"><table><thead><tr><th>Task</th><th>Status</th><th>Deadline</th><th>Responsible</th><th>Created by</th><th>Project</th><th>' + (view === "done" ? "Completed" : "Created") + "</th></tr></thead><tbody>" + rows.slice(0, shown).map(function (t) {
        var name = esc(t.title), l = late(t);
        return "<tr><td>" + (base ? '<a data-task="' + esc(t.id) + '" href="' + esc(base + encodeURIComponent(t.id) + "/") + '" target="_blank" rel="noopener noreferrer">' + name + "</a>" : "<b>" + name + "</b>") + '<div class="bt-note">No. ' + esc(t.id) + (t.high ? ", high priority" : "") + '</div></td><td><span class="bt-tag s' + t.s + '">' + STATUS[t.s] + "</span></td><td style=\"white-space:nowrap\">" + dmy(t.dl) + (l ? '<br><span class="bt-tag late">' + ago(t.dl) + "</span>" : "") + "</td><td>" + esc(t.who || "–") + "</td><td>" + esc(t.by || "–") + "</td><td>" + esc(t.project || "–") + '</td><td style="white-space:nowrap">' + dmy(view === "done" ? t.closed : t.made) + "</td></tr>";
      }).join("") + "</tbody></table></div>" + (rows.length > shown ? '<button type="button" class="bt-btn" data-do="more" style="margin-top:12px">Show 50 more of ' + n0(rows.length) + "</button>" : "");
  }

  var link = function (t) { return base ? '<a data-task="' + esc(t.id) + '" href="' + esc(base + encodeURIComponent(t.id) + "/") + '" target="_blank" rel="noopener noreferrer" title="' + esc(t.title) + '">' + esc(t.title) + "</a>" : '<span class="nm" title="' + esc(t.title) + '">' + esc(t.title) + "</span>"; };
  // ---- Needs attention: what to act on first
  function attention(e, lt, op) {
    var a = lt.slice().sort(function (x, y) { return x.dl - y.dl; }), b = op.filter(function (t) { return !t.dl; }).sort(function (x, y) { return (x.made || 0) - (y.made || 0); }), day = midnight() + DAY - 1;
    var li = function (t, tag) { return "<li><div style=\"min-width:0\">" + link(t) + '<div class="bt-note">' + esc([t.who || "Nobody", t.project].filter(Boolean).join(", ")) + "</div></div>" + tag + "</li>"; };
    e.innerHTML = '<h3>Needs attention</h3><div class="bt-lists"><div><h4><i class="red"></i>Most overdue</h4>' + (a.length ? '<ul class="bt-need">' + a.slice(0, 10).map(function (t) { return li(t, '<span class="bt-tag late">' + ago(t.dl) + "</span>"); }).join("") + "</ul>" + (a.length > 10 ? '<button type="button" class="bt-btn" data-view="late" data-jump>See all ' + n0(a.length) + " overdue</button>" : "") : '<p class="bt-note" style="margin-top:6px">Nothing is overdue.</p>') +
      '</div><div><h4><i class="gry"></i>Open the longest with no deadline</h4>' + (b.length ? '<ul class="bt-need">' + b.slice(0, 10).map(function (t) { var n = t.made ? Math.max(0, Math.floor((day - t.made.getTime()) / DAY)) : 0; return li(t, '<span class="bt-tag">' + (n < 1 ? "created today" : "open " + n0(n) + (n === 1 ? " day" : " days")) + "</span>"); }).join("") + "</ul>" + (b.length > 10 ? '<button type="button" class="bt-btn" data-due="none" data-keep data-jump>See all ' + n0(b.length) + " with no deadline</button>" : "") : '<p class="bt-note" style="margin-top:6px">Every open task has a deadline.</p>') + "</div></div>";
  }
  // ---- Created and completed, month by month
  function months(e, list) {
    var now = new Date(), M = [], at = {}, early = new Date(now.getFullYear(), now.getMonth() - 11, 1), older = since && since < new Date(early.getFullYear(), early.getMonth() - 1, 1);
    if (!older) back = 0;
    for (var i = 11; i >= 0; i--) { var d = new Date(now.getFullYear(), now.getMonth() - i - back, 1); at[d.getFullYear() * 12 + d.getMonth()] = M.length; M.push({ d: d, a: 0, b: 0 }); }
    var put_ = function (d, k) { var x = d && M[at[d.getFullYear() * 12 + d.getMonth()]]; if (x) x[k]++; };
    list.forEach(function (t) { put_(t.made, "a"); if (t.s === 5) put_(t.closed, "b"); });
    var mx = Math.max.apply(null, M.map(function (x) { return Math.max(x.a, x.b); })) || 1, step = Math.pow(10, Math.floor(Math.log(mx) / Math.LN10));
    step = Math.max(1, mx / step <= 2 ? step / 2 : mx / step <= 5 ? step : step * 2);
    var top = Math.ceil(mx / step) * step, lines = "", A = 0, B = 0, pick = pickM >= 0 ? pickM : 11;
    for (var v = step; v <= top; v += step) lines += '<div class="ln" style="bottom:' + (v / top * 100).toFixed(2) + '%"><span>' + n0(v) + "</span></div>";
    (back ? M : M.slice(9)).forEach(function (x) { A += x.a; B += x.b; });
    var name = function (x) { return MON[x.d.getMonth()] + " " + x.d.getFullYear(); }, say = function (n) { var x = M[n]; return "<b>" + name(x) + (n === 11 && !back ? " so far" : "") + ":</b> " + n0(x.a) + " created, " + n0(x.b) + " completed"; };
    e.innerHTML = '<div class="bt-head"><div><h3>Created and completed each month</h3><div class="bt-note">' + (A === B ? "As many tasks were completed as created" : A > B ? n0(A - B) + " more created than completed" : n0(B - A) + " more completed than created") + (back ? " from " + name(M[0]) + " to " + name(M[11]) : " since " + name(M[9])) + "</div></div>" + (older ? '<div class="bt-tabs" role="group" aria-label="Period">' + [[12, "Year before"], [0, "Last 12 months"]].map(function (x) { return '<button type="button" data-back="' + x[0] + '" aria-pressed="' + (back === x[0]) + '">' + x[1] + "</button>"; }).join("") + "</div>" : "") + '</div><div class="bt-key"><span><i style="background:#7c5cff"></i>Created</span><span><i style="background:#0fa58e"></i>Completed</span></div><div class="bt-say" aria-live="polite">' + say(pick) + '</div><div class="bt-plot">' + lines + '<div class="bt-cols">' + M.map(function (x, n) {
      var h = function (v, c) { return '<i class="' + c + '" style="height:' + (v / top * 100).toFixed(2) + '%"></i>'; }, t = name(x) + ": " + n0(x.a) + " created, " + n0(x.b) + " completed";
      return '<button type="button" class="bt-m" data-month="' + n + '" aria-pressed="' + (n === pick) + '" aria-label="' + t + '" title="' + t + '">' + h(x.a, "a") + h(x.b, "b") + "<span>" + MON[x.d.getMonth()] + "</span></button>";
    }).join("") + '</div></div><div class="bt-note bt-foot">' + (since ? "Older tasks completed in these months are not counted. " : "") + "Select a month to see its numbers.</div>";
  }
  // ---- Finished by the deadline: completed tasks that had one
  function onTime(e, list, wide, sel) {
    var fit = function (t) { return t.s === 5 && t.dl && t.closed; }, ok = function (t) { return t.closed.getTime() <= t.dl.getTime(); }, L = list.filter(fit), good = L.filter(ok).length, bad = L.filter(function (t) { return !ok(t); }), pc = function (a, b) { return (a / b * 100).toFixed(2) + "%"; };
    var avg = bad.length ? bad.reduce(function (n, t) { return n + (t.closed - t.dl) / DAY; }, 0) / bad.length : 0, g = {}, who = timeBy === "who", skip = list.filter(function (t) { return t.s === 5; }).length - L.length;
    wide.filter(fit).forEach(function (t) { var k = who ? t.who : t.project || NONE; if (!k) return; var x = g[k] || (g[k] = { k: k, n: 0, y: 0 }); x.n++; if (ok(t)) x.y++; });
    var all = Object.keys(g).map(function (k) { return g[k]; }), few = all.filter(function (x) { return x.n >= 5; }).sort(function (a, b) { return a.y / a.n - b.y / b.n || b.n - a.n; }), rows = allTime ? few : few.slice(0, 6);
    if (!allTime) few.slice(6).forEach(function (x) { if (x.k === sel) rows.push(x); });
    e.innerHTML = '<div class="bt-head"><div><h3>Finished by the deadline</h3><div class="bt-note">Completed tasks that had a deadline</div></div><div class="bt-tabs" role="group" aria-label="Show by">' + [["proj", "Project"], ["who", "Person"]].map(function (x) { return '<button type="button" data-time="' + x[0] + '" aria-pressed="' + (timeBy === x[0]) + '">' + x[1] + "</button>"; }).join("") + "</div></div>" +
      (!L.length ? '<p class="bt-note" style="padding:16px 0">No completed tasks with a deadline here.</p>' : '<div class="bt-big"><b>' + pc(good, L.length) + '</b><span class="bt-note">' + n0(good) + " of " + n0(L.length) + " on time" + (bad.length ? ". Late ones took " + (avg < 1 ? "less than a day" : n0(avg) + (Math.round(avg) === 1 ? " day" : " days")) + " extra on average" : "") + "</span></div>") +
      (rows.length ? '<div class="bt-key" style="margin:4px 0 6px"><span><i class="grn"></i>On time</span><span><i class="red"></i>Late</span></div>' : "") +
      rows.map(function (x) { var l = x.k === NONE ? "No project" : x.k; return '<button type="button" class="bt-bar t" ' + (who ? "data-who" : "data-proj") + '="' + esc(x.k) + '" data-to="done" aria-pressed="' + (sel === x.k) + '" title="' + esc(l + ": " + n0(x.y) + " on time, " + n0(x.n - x.y) + " late") + '"><span>' + esc(l) + '</span><div class="bt-track"><i class="grn" style="width:' + (x.y / x.n * 100).toFixed(1) + '%"></i><i class="red" style="width:' + (100 - x.y / x.n * 100).toFixed(1) + '%"></i></div><b>' + pc(x.y, x.n) + " <small>of " + n0(x.n) + "</small></b></button>"; }).join("") +
      '<div class="bt-note" style="margin-top:8px">' + (rows.length ? "Lowest first" + (few.length > 6 && !allTime ? ", 6 of " + n0(few.length) + " shown" : "") + ". Only those with 5 or more such tasks. " : L.length ? "No " + (who ? "person" : "project") + " has 5 or more such tasks yet. " : "") + (skip ? n0(skip) + " completed without a deadline " + (skip === 1 ? "is" : "are") + " left out." : "") + "</div>" + (few.length > 6 ? '<button type="button" class="bt-btn" data-do="alltime" style="margin-top:10px">' + (allTime ? "Show only the 6 lowest" : "Show all " + n0(few.length)) + "</button>" : "");
  }
  // ---- One task: its details, and its description read from Bitrix when it is opened
  var pane = null, came = null;
  function plain(v, bb) {
    var s = String(v || "").replace(/\r\n?/g, "\n");
    if (bb) {
      s = s.replace(/\[url=([^\]]+)\]([\s\S]*?)\[\/url\]/gi, function (m, u, t) { return t.trim() === u.trim() || !t.trim() ? u : t + " (" + u + ")"; })
        .replace(/\[img[^\]]*\][\s\S]*?\[\/img\]/gi, "(picture: see Bitrix)").replace(/\[disk file[^\]]*\]/gi, "(file: see Bitrix)").replace(/\[video[^\]]*\][\s\S]*?\[\/video\]/gi, "(video: see Bitrix)")
        .replace(/\[\*\]\s*/g, "\n• ").replace(/\[\/(p|tr|quote|list)\]/gi, "\n").replace(/\[\/t[dh]\]/gi, "   ").replace(/\[\/?(b|i|u|s|p|url|user|project|department|list|quote|code|color|size|font|table|tr|td|th|left|right|center|justify|spoiler|background|email|sub|sup|heading\d?)(=[^\]]*)?\]/gi, "");
      var e = document.createElement("textarea"); e.innerHTML = s.replace(/</g, "&lt;"); s = e.value; // &quot; and the like become plain characters
    } else s = new DOMParser().parseFromString(s.replace(/<br\s*\/?>|<\/(p|div|li|tr|h\d)>/gi, "\n").replace(/<li[^>]*>/gi, "• "), "text/html").body.textContent;
    return s.replace(/[ \t]+\n/g, "\n").replace(/\n{2,}•/g, "\n•").replace(/\n{3,}/g, "\n\n").trim();
  }
  var linked = function (s) { return s.split(/(https?:\/\/[^\s<>"')]+)/).map(function (x, i) { return i % 2 ? '<a href="' + esc(x) + '" target="_blank" rel="noopener noreferrer">' + esc(x) + "</a>" : esc(x); }).join(""); };
  function shut() { if (!pane) return; pane.remove(); pane = null; if (came && came.isConnected) came.focus({ preventScroll: true }); came = null; }
  function talk(l) {
    if (l === undefined) return ""; // the Google script does not send comments yet
    if (!l) return '<h3>Comments</h3><p class="bt-note">Comments could not be read. You can see them in Bitrix.</p>';
    return "<h3>Comments" + (l.length ? " (" + n0(l.length) + ")" : "") + "</h3>" + (!l.length ? '<p class="bt-note">No comments yet.</p>' : l.map(function (c) {
      var d = when(c.at);
      return '<div class="bt-say2"><div><b>' + esc(c.by || "Bitrix") + '</b><span class="bt-note">' + (d ? dmy(d) + ", " + hm(d) : "") + "</span></div>" + (c.text ? "<p>" + linked(c.text) + "</p>" : "") + (c.files.length ? '<p class="bt-note">Attached: ' + esc(c.files.join(", ")) + ". Open in Bitrix to see " + (c.files.length === 1 ? "it" : "them") + "</p>" : "") + "</div>";
    }).join(""));
  }
  function describe(id) {
    var mine = function () { return pane && pane.getAttribute("data-id") === id; }, out = function (h, t) { if (!mine()) return; pane.querySelector(".bt-desc").innerHTML = h; pane.querySelector(".bt-talk").innerHTML = t || ""; };
    var kept = texts[id], c = conn();
    if (kept) out(kept.text ? linked(kept.text) : '<span class="bt-note">This task has no description.</span>', talk(kept.comments));
    if (kept && Date.now() - kept.at < 60000) return;
    if (!kept) out('<span class="bt-note" role="status">Loading the description and comments…</span>');
    if (!c) return shut();
    var fail = function (m) { if (!kept) out('<div class="bt-err" role="alert" style="margin:0;white-space:normal">' + esc(m) + '</div><button type="button" class="bt-btn" data-again style="margin-top:10px">Try again</button>'); };
    var stop = window.AbortController ? new AbortController() : null, t = setTimeout(function () { if (stop) stop.abort(); }, 45000);
    fetch(c.url, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ code: c.code, task: id }), signal: stop ? stop.signal : undefined }).then(function (r) { return r.json(); }).then(function (d) {
      if (!d || !d.ok || !d.task || String(d.task.id) !== id) throw { said: d && d.error };
      var l = d.task.comments;
      texts[id] = { at: Date.now(), text: plain(d.task.text, d.task.bb), comments: l && l.map(function (c) { return { by: c.by, at: c.at, text: plain(c.text, true), files: c.files || [] }; }) };
      describe(id);
    }).catch(function (e) { fail((e && e.said) || "The description could not be loaded. You can still open the task in Bitrix."); }).then(function () { clearTimeout(t); });
  }
  function show(id, from) {
    var t = data && data.filter(function (x) { return x.id === id; })[0];
    if (!t) return false;
    shut(); came = from;
    pane = document.createElement("div"); pane.setAttribute("data-id", id);
    var row = function (k, v) { return "<dt>" + k + "</dt><dd>" + v + "</dd>"; };
    pane.innerHTML = '<div class="bt-shade" data-shut></div><div class="bt-pane" role="dialog" aria-modal="true" aria-labelledby="btName"><div class="bt-ph"><div><h2 id="btName">' + esc(t.title) + "</h2><p>No. " + esc(t.id) + (t.high ? ", high priority" : "") + '</p></div><button type="button" data-shut>Close</button></div><div class="bt-pb"><dl>' +
      row("Status", '<span class="bt-tag s' + t.s + '">' + STATUS[t.s] + "</span>") + row("Deadline", dmy(t.dl) + (late(t) ? ' <span class="bt-tag late">' + ago(t.dl) + "</span>" : "")) + row("Responsible", esc(t.who || "–")) + row("Created by", esc(t.by || "–")) + row("Project", esc(t.project || "–")) + row("Created", dmy(t.made)) + (t.s === 5 ? row("Completed", dmy(t.closed)) : "") +
      '</dl><h3>Description</h3><div class="bt-desc"></div><div class="bt-talk"></div></div>' + (base ? '<div class="bt-pf"><a href="' + esc(base + encodeURIComponent(t.id) + "/") + '" target="_blank" rel="noopener noreferrer">Open in Bitrix</a></div>' : "") + "</div>";
    box.appendChild(pane);
    pane.querySelector("button[data-shut]").focus({ preventScroll: true });
    describe(id);
    return true;
  }
  box.addEventListener("click", function (e) {
    if (e.target.closest("[data-shut]")) return shut();
    if (pane && e.target.closest("[data-again]")) return describe(pane.getAttribute("data-id"));
    var a = e.target.closest("a[data-task]");
    // Ctrl or middle click still opens Bitrix in a new tab, as does any click until the Google script can send descriptions
    if (a && details && !e.ctrlKey && !e.metaKey && !e.shiftKey && show(a.getAttribute("data-task"), a)) e.preventDefault();
  });
  document.addEventListener("keydown", function (e) {
    if (!pane) return;
    if (e.key === "Escape") return shut();
    if (e.key !== "Tab") return;
    var f = pane.querySelectorAll("button,a[href],input"), a = f[0], z = f[f.length - 1], now = document.activeElement;
    if (!pane.contains(now) || (e.shiftKey && now === a)) { e.preventDefault(); (e.shiftKey ? z : a).focus(); } else if (!e.shiftKey && now === z) { e.preventDefault(); a.focus(); }
  });
  // Entrance: each card plays once, when it first comes into view, each time the page is opened
  var eye = null;
  function rest() { if (eye) eye.disconnect(); eye = null; [].forEach.call(body.querySelectorAll(".bt-wait"), function (e) { e.classList.remove("bt-wait"); }); }
  function enter() {
    if (!fresh || !on || !data || !body.querySelector(".bt-list")) return;
    fresh = false;
    if (calm() || !window.IntersectionObserver) return;
    rest();
    var play = function (e) {
      e.classList.remove("bt-wait");
      [".bt-m", ".bt-need li", ".bt-p"].forEach(function (q) { [].forEach.call(e.querySelectorAll(q), function (x) { x.style.setProperty("--n", Math.min([].indexOf.call(x.parentNode.children, x), 14)); }); });
      e.classList.add("bt-in"); setTimeout(function () { e.classList.remove("bt-in"); }, 3400);
      if (e.classList.contains("bt-stats")) [].forEach.call(e.querySelectorAll(".bt-stat>b"), function (b) { count(b, 0, 800); });
      var big = e.querySelector(".bt-big b"), v = big && parseFloat(big.textContent), end = big && big.textContent, t0 = performance.now();
      if (v) { (function go(t) { var x = Math.min(1, Math.max(0, (t - t0) / 800)); big.textContent = x < 1 ? (v * (1 - Math.pow(1 - x, 3))).toFixed(2) + "%" : end; if (x < 1) requestAnimationFrame(go); })(t0); setTimeout(function () { big.textContent = end; }, 1000); }
    };
    var watch = eye = new IntersectionObserver(function (l) { l.forEach(function (x) { if (x.isIntersecting) { watch.unobserve(x.target); play(x.target); } }); }, { root: box, rootMargin: "0px 0px -8% 0px" });
    [].forEach.call(body.querySelectorAll(".bt-hero,.bt-stats,.bt-card:not([hidden])"), function (e) { e.classList.add("bt-wait"); eye.observe(e); });
  }
  // Shows how long the first load has been running
  setInterval(function () {
    var e = on && busy && !data && body.querySelector(".bt-sec"), n = Math.round((Date.now() - startedAt) / 1000);
    if (e) e.textContent = (n < 20 ? "This can take a minute or two" : n < 90 ? "Reading your tasks from Bitrix" : "Still reading, there are many tasks") + (n < 5 ? "" : ". " + (n < 60 ? n + " seconds" : Math.floor(n / 60) + " min " + n % 60 + " sec") + " so far");
  }, 1000);

  box.addEventListener("click", function (e) {
    var t = e.target.closest("button");
    if (!t) return;
    var a = t.getAttribute("data-do"), jump = t.classList.contains("bt-stat") || t.classList.contains("bt-bar") || t.classList.contains("bt-p") || t.hasAttribute("data-jump");
    if (a === "refresh") return load(null, true);
    if (a === "forget") { if (window.confirm("Disconnect Bitrix on this browser? You will need the Google script link and access code to connect again.")) { shut(); [KEY, SEEN, TOLD, CAN].forEach(function (k) { put(localStorage, k, ""); }); news = []; badge(); data = null; texts = {}; base = ""; syncedAt = loadedAt = 0; error = ""; draw(); } return; }
    if (a === "alerts") { Notification.requestPermission().then(function (p) { put(localStorage, ALERTS, p === "granted" ? "1" : ""); bar(); }); return; }
    if (a === "alltime") { allTime = !allTime; return fill(); }
    if (a === "choose") return choose(t);
    if (a === "everything") return follow([]);
    if (a === "projects") { allProj = !allProj; return fill(); }
    if (t.hasAttribute("data-time") || t.hasAttribute("data-month") || t.hasAttribute("data-back")) {
      var at = ["data-time", "data-month", "data-back"].filter(function (x) { return t.hasAttribute(x); })[0], v = t.getAttribute(at);
      if (at === "data-time") timeBy = v; else if (at === "data-back") { back = +v; pickM = -1; } else pickM = +v;
      fill();
      var again = body.querySelector("[" + at + '="' + v + '"]'); if (again) again.focus({ preventScroll: true });
      return;
    }
    if (a === "more") { shown += 50; return fill(); }
    if (a === "clear") { ["btFind", "btRole", "btProj", "btWho"].forEach(function (i) { document.getElementById(i).value = ""; }); view = "open"; due = ""; }
    else if (t.hasAttribute("data-view")) { view = t.getAttribute("data-view"); due = ""; }
    else if (t.hasAttribute("data-due")) { var d = t.getAttribute("data-due"); due = view === "open" && due === d && !t.hasAttribute("data-keep") ? "" : d; view = "open"; }
    else if (t.hasAttribute("data-who") || t.hasAttribute("data-proj")) {
      var w = t.hasAttribute("data-who"), s = document.getElementById(w ? "btWho" : "btProj"), k = t.getAttribute(w ? "data-who" : "data-proj"), has = [].some.call(s.options, function (o) { return o.value === k; });
      if (!has) return;
      s.value = s.value === k ? "" : k; view = t.getAttribute("data-to") || "open"; due = "";
    } else return;
    shown = 50; fill();
    if (jump) body.querySelector(".bt-list").scrollIntoView({ block: "nearest", behavior: "smooth" });
  });
  box.addEventListener("input", function (e) { if (/^bt(Find|Role|Proj|Who)$/.test(e.target.id)) { shown = 50; fill(); } });
  box.addEventListener("submit", function (e) {
    e.preventDefault();
    if (busy) return;
    var url = val("btUrl").trim(), code = val("btCode").trim();
    if (!/^https:\/\/script\.google\.com\/(a\/)?macros\/.+\/exec$/.test(url)) return form("That is not a Google script link. It starts with https://script.google.com/macros/ and ends with /exec. Do not paste the Bitrix link here.");
    if (!put(localStorage, KEY, JSON.stringify({ url: url, code: code }))) return form("This browser does not allow saving. Turn off private browsing and try again.");
    draw();
    load(function (ok) { if (!ok) { var m = error; put(localStorage, KEY, ""); error = ""; form(m); } });
  });
  // The 2-minute look keeps the page current. A full read every 30 minutes also drops deleted tasks
  timer = setInterval(function () { if (on && !document.hidden && conn() && Date.now() - loadedAt > (get(localStorage, CAN) ? 1790000 : 290000)) load(); }, 300000);
  setTimeout(look, 6000); setInterval(look, 120000); // every 2 minutes, whichever page is open
  if (sdm) { if (get(sessionStorage, OPEN)) open(); }
  else if (get(sessionStorage, OPEN)) { var app = document.getElementById("app"), tries = 0, wait = setInterval(function () { if (app.hidden && ++tries < 40) return; clearInterval(wait); if (!app.hidden) open(); }, 250); }
})(0);
