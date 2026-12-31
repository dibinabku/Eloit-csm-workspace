// Sign-in page look. Only the appearance and words change: profiles, passcode checks, lock-out and "keep me signed in" stay as they are.
(function () {
  var login = document.getElementById("login"), left = login && login.querySelector(".lg-left"), right = login && login.querySelector(".lg-right"), list = document.getElementById("profiles"), go = document.getElementById("lgGo");
  if (!left || !right || !list || !go || document.getElementById("login-look")) return;
  var LAST = "eloit_last_profile_v1", st = document.createElement("style");
  st.id = "login-look";
  st.textContent = [
    "@font-face{font-family:Manrope;src:url(assets/manrope.woff2) format(\"woff2\");font-weight:200 800;font-display:swap}",
    "#login{--i:#f5f8fd;--m:#b9c7dd;--g:#e8d19c;--e:rgba(190,212,245,.17);display:flex;align-items:center;justify-content:center;padding:28px;overflow:auto;isolation:isolate;background:#061330;color:var(--i);color-scheme:dark;font-family:Manrope,'DM Sans',Inter,system-ui,-apple-system,'Segoe UI',sans-serif}#login[hidden]{display:none}",
    "#login .lg-glow{position:fixed;inset:0;z-index:-1;overflow:hidden;pointer-events:none;background:linear-gradient(120deg,#0b2649,#050f27 52%,#081b3e)}#login .lg-glow i{position:absolute;border-radius:50%}",
    "#login .lg-glow i:nth-child(1){left:-16vw;top:-34vh;width:66vw;height:96vh;background:radial-gradient(closest-side,rgba(42,120,190,.82),rgba(42,120,190,0))}#login .lg-glow i:nth-child(2){right:-20vw;bottom:-40vh;width:68vw;height:98vh;background:radial-gradient(closest-side,rgba(26,88,170,.72),rgba(26,88,170,0))}#login .lg-glow i:nth-child(3){left:34vw;top:46vh;width:42vw;height:60vh;background:radial-gradient(closest-side,rgba(20,70,140,.4),rgba(20,70,140,0))}",
    "#login .lg-card{position:relative;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);flex:none;width:min(1060px,100%);min-height:660px;margin:auto;border:1px solid rgba(175,205,245,.24);border-radius:30px;overflow:hidden;background:radial-gradient(90% 90% at 0 0,rgba(62,132,190,.62),rgba(62,132,190,0) 72%),radial-gradient(80% 80% at 100% 100%,rgba(44,98,165,.55),rgba(44,98,165,0) 72%),#19283f;box-shadow:0 40px 100px rgba(1,6,20,.55)}#login .lg-card::before{display:none}",
    "#login .lg-left{position:relative;display:flex;flex-direction:column;gap:0;padding:52px 48px 46px 54px;border:0;border-right:1px solid rgba(175,205,245,.16);background:none;color:var(--i)}",
    "#login .lg-logo{display:block;margin:0}#login .lg-logo :is(.lg-symbol,.lg-wordmark,small){display:none}#login .lg-edis{display:block;width:200px;height:auto}",
    "#login .lg-left h1{max-width:11.5em;margin:auto 0 0;font-family:inherit;font-size:38px;line-height:1.28;font-weight:500;letter-spacing:-.025em;color:var(--i)}#login .lg-left .lg-text{max-width:38ch;margin:20px 0 auto;font-size:16px;line-height:1.65;color:#d3deee}",
    "#login :is(.lg-points,.lg-mobile-logo){display:none}#login .lg-foot{display:block;margin:0;padding:0;border:0;background:none;font-size:13.5px;font-weight:500;letter-spacing:0;text-transform:none;color:var(--m)}",
    "#login .lg-right{position:relative;display:flex;flex-direction:column;justify-content:center;padding:46px 52px 42px;border:0;background:none}",
    "#login .lg-right h2{margin:0;font-size:28px;line-height:1.25;font-weight:700;letter-spacing:-.02em;color:var(--i)}#login .lg-sub{margin:5px 0 20px;font-size:15px;color:var(--m)}",
    "#login .profiles{display:grid;grid-template-columns:minmax(0,1fr);gap:10px;max-height:none;overflow:visible;margin:0 0 24px;padding:0}",
    "#login .profile{position:relative;display:flex;flex-direction:row;align-items:center;gap:14px;width:100%;min-height:66px;padding:11px 54px 11px 16px;border:1px solid var(--e);border-radius:13px;background:rgba(255,255,255,.055);color:var(--i);text-align:left;box-shadow:none}#login .profile:hover{border-color:rgba(232,209,156,.6);background:rgba(255,255,255,.085)}#login .profile[aria-checked=true]{border-color:var(--g);background:rgba(255,255,255,.12)}",
    "#login .profile::before{content:'';position:absolute;top:50%;right:18px;width:20px;height:20px;margin-top:-10px;border:2px solid #9fb1cc;border-radius:50%;box-sizing:border-box}#login .profile[aria-checked=true]::before{border-color:var(--g)}#login .profile[aria-checked=true]::after{content:'';position:absolute;top:50%;right:23px;width:10px;height:10px;margin-top:-5px;border-radius:50%;background:var(--g)}",
    "#login .profile .avatar{flex:none;width:40px;height:40px;border-radius:50%;background:rgba(170,198,235,.2)!important;color:var(--i);font-size:13px;font-weight:750}#login .profile b{font-size:16px;font-weight:700;color:var(--i)}#login .profile small{margin-top:1px;font-size:13.5px;line-height:1.35;color:var(--m)}",
    "#login .lg-label{margin:0 0 9px;font-size:14.5px;font-weight:700;letter-spacing:0;text-transform:none;color:var(--i)}#login .pin-row{gap:12px}#login .pin{height:60px;border:1px solid rgba(190,212,245,.3);border-radius:13px;background:rgba(9,24,50,.62);color:var(--i);font-size:26px;transition:border-color .15s,box-shadow .15s}#login .pin:not(:placeholder-shown){border-color:rgba(232,209,156,.7)}#login .pin:focus{border-color:var(--g);outline:0;box-shadow:0 0 0 4px rgba(232,209,156,.2)}",
    "#login .lg-msg{min-height:21px;margin:8px 0 0;font-size:14px;font-weight:650;color:#ffb3a8}#login .lg-remember{margin:4px 0 20px;gap:11px;font-size:14.5px;font-weight:600;color:var(--i)}#login .lg-remember input{width:19px;height:19px;margin:0;accent-color:var(--g)}",
    "#login .lg-go{position:relative;overflow:hidden;width:100%;min-height:56px;padding:0 20px;border:0;border-radius:14px;background:var(--g);color:#14233f;font-family:inherit;font-size:16px;font-weight:750;box-shadow:0 12px 28px rgba(2,8,24,.3)}#login .lg-go:hover{background:#f1deb2}#login .lg-help{margin:14px 0 0;text-align:center;font-size:13px;color:var(--m)}",
    "#login :is(.profile,.lg-go,.lg-remember input):focus-visible{outline:3px solid #8fc3ff;outline-offset:3px}",
    "#login .lg-glow b{position:absolute;border-radius:50%}#login .lg-glow b:nth-of-type(1){left:max(-30px,calc(50% - 690px));top:calc(50% - 400px);width:330px;height:330px;background:linear-gradient(140deg,#5fc0f5,#1c62b8 60%,#103c82)}#login .lg-glow b:nth-of-type(2){right:max(-40px,calc(50% - 670px));bottom:calc(50% - 420px);width:380px;height:380px;background:linear-gradient(150deg,#3f8fe6,#1a4fa6 55%,#0c2c66)}#login .lg-glow b:nth-of-type(3){right:max(20px,calc(50% - 600px));top:calc(50% - 385px);width:150px;height:150px;background:linear-gradient(140deg,#f3dfae,#b98f45)}",
    "#login .lg-card{border-color:rgba(255,255,255,.26);background:linear-gradient(135deg,rgba(120,175,225,.2),rgba(22,38,66,.52) 46%,rgba(38,78,134,.42));-webkit-backdrop-filter:blur(34px) saturate(135%);backdrop-filter:blur(34px) saturate(135%);box-shadow:inset 0 1px 0 rgba(255,255,255,.34),inset 1px 0 0 rgba(255,255,255,.12),0 40px 100px rgba(1,6,20,.55)}",
    "#login .lg-right{background:rgba(9,22,46,.42)}#login .profile{border-color:rgba(255,255,255,.17);background:linear-gradient(120deg,rgba(255,255,255,.13),rgba(255,255,255,.05));box-shadow:inset 0 1px 0 rgba(255,255,255,.14)}#login .profile[aria-checked=true]{background:linear-gradient(120deg,rgba(255,255,255,.23),rgba(255,255,255,.1))}#login .pin{border-color:rgba(255,255,255,.24);background:rgba(6,18,40,.5);box-shadow:inset 0 2px 8px rgba(2,8,22,.35)}",
    "@supports not ((backdrop-filter:blur(1px)) or (-webkit-backdrop-filter:blur(1px))){#login .lg-card{background:#1b2f4e}}",
    "@media(max-width:860px){#login .lg-glow b:nth-of-type(1){width:220px;height:220px;left:-50px;top:-40px}#login .lg-glow b:nth-of-type(2){width:260px;height:260px;right:-70px;bottom:-60px}#login .lg-glow b:nth-of-type(3){width:110px;height:110px;right:-20px;top:120px}}",
    "@keyframes lgBob{50%{transform:translate(16px,26px)}}@media screen and (prefers-reduced-motion:no-preference){#login .lg-glow b{animation:lgBob 11s ease-in-out infinite}#login .lg-glow b:nth-of-type(2){animation-duration:14s;animation-direction:reverse}#login .lg-glow b:nth-of-type(3){animation-duration:9s}}",
    "@keyframes lgRise{from{opacity:0;transform:translateY(20px)}}@keyframes lgIn{from{opacity:0;transform:scale(.975) translateY(18px)}}@keyframes lgDrift{50%{transform:translate(7vw,8vh) scale(1.12)}}@keyframes lgDrift2{50%{transform:translate(-8vw,-7vh) scale(1.1)}}@keyframes lgPop{40%{transform:scale(1.07)}}@keyframes lgShine{0%,72%{left:-40%}100%{left:130%}}@keyframes lgTick{from{transform:scale(0)}}",
    "#login .lg-go::after{content:'';position:absolute;top:0;left:-40%;width:28%;height:100%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.55),transparent);pointer-events:none}",
    "@media screen and (prefers-reduced-motion:no-preference){#login .lg-glow i:nth-child(1){animation:lgDrift 17s ease-in-out infinite}#login .lg-glow i:nth-child(2){animation:lgDrift2 21s ease-in-out infinite}#login .lg-glow i:nth-child(3){animation:lgDrift 25s ease-in-out infinite reverse}",
    "#login.lg-start .lg-card{animation:lgIn .7s cubic-bezier(.2,.8,.2,1) backwards}#login.lg-start .lg-left>*{animation:lgRise .6s cubic-bezier(.2,.8,.2,1) .25s backwards}#login.lg-start .lg-left>h1{animation-delay:.35s}#login.lg-start .lg-left>.lg-text{animation-delay:.47s}#login.lg-start .lg-left>.lg-foot{animation-delay:.6s}#login.lg-start .profile{animation:lgRise .45s ease .4s backwards}#login.lg-start .profile:nth-child(2){animation-delay:.5s}#login.lg-start .profile:nth-child(3){animation-delay:.6s}",
    "#login .profile[aria-checked=true]::after{animation:lgTick .24s ease-out}#login .pin.lg-pop{animation:lgPop .2s ease-out}#login .lg-go::after{animation:lgShine 6s ease-in-out 1.6s infinite}#login .profile{transition:border-color .16s ease,background-color .16s ease}}",
    "@media(prefers-reduced-motion:reduce){#login *{animation:none!important;transition:none!important}}",
    "@media(max-height:730px) and (min-width:861px){#login{padding:16px}#login .lg-card{min-height:0}#login .lg-left{padding:32px 40px 28px 44px}#login .lg-left h1{font-size:33px}#login .lg-right{padding:24px 44px 20px}#login .lg-right h2{font-size:24px}#login .lg-sub{margin-bottom:13px}#login .profiles{gap:8px;margin-bottom:15px}#login .profile{min-height:56px;padding-top:7px;padding-bottom:7px}#login .pin{height:50px}#login .lg-remember{margin-bottom:13px}#login .lg-go{min-height:48px}#login .lg-help{margin-top:9px}}",
    "@media(max-width:860px){#login .lg-card{grid-template-columns:minmax(0,1fr);max-width:560px;min-height:0}#login .lg-left{padding:32px 36px 26px;border-right:0;border-bottom:1px solid rgba(175,205,245,.16)}#login .lg-left h1{max-width:none;margin:22px 0 0;font-size:26px}#login :is(.lg-left .lg-text,.lg-foot){display:none}#login .lg-right{padding:28px 36px 30px}}",
    "@media(max-width:520px){#login{padding:14px}#login .lg-card{border-radius:22px}#login .lg-left{padding:24px 20px 20px}#login .lg-edis{width:160px}#login .lg-left h1{margin-top:16px;font-size:22px}#login .lg-right{padding:22px 20px 24px}#login .pin-row{gap:9px}#login .pin{height:54px}}",
    // Sign-in box alone in glass, navy blue
    "#login{--g:#a9d4ff;--m:#d3e0f5;background:#050f2b}",
    "#login .lg-glow{background:linear-gradient(125deg,#0d2f6b,#050f2b 48%,#0a2358)}",
    "#login .lg-glow i:nth-child(1){background:radial-gradient(closest-side,rgba(38,108,214,.62),rgba(38,108,214,0))}#login .lg-glow i:nth-child(2){background:radial-gradient(closest-side,rgba(30,86,190,.7),rgba(30,86,190,0))}#login .lg-glow i:nth-child(3){background:radial-gradient(closest-side,rgba(80,120,240,.3),rgba(80,120,240,0))}",
    "#login .lg-glow b:nth-of-type(1){left:calc(50% - 40px);top:calc(50% - 405px);width:310px;height:310px;background:radial-gradient(circle at 32% 26%,#a5dcff,#2f86e0 42%,#0f3f96 80%)}#login .lg-glow b:nth-of-type(2){right:max(-70px,calc(50% - 740px));bottom:calc(50% - 420px);background:radial-gradient(circle at 34% 28%,#86bcff,#2a62d2 45%,#0e2f86 82%)}#login .lg-glow b:nth-of-type(3){left:calc(50% + 0px);right:auto;top:auto;bottom:calc(50% - 385px);width:170px;height:170px;background:radial-gradient(circle at 32% 26%,#d9f1ff,#5fa9ee 48%,#1f5bb4 85%)}",
    "#login .lg-glow u{position:absolute;left:calc(50% + 6px);top:calc(50% - 292px);width:540px;height:590px;border:1px solid rgba(255,255,255,.3);border-radius:36px;background:linear-gradient(140deg,rgba(255,255,255,.17),rgba(255,255,255,.03) 60%);-webkit-backdrop-filter:blur(7px);backdrop-filter:blur(7px);transform:rotate(-6deg);box-shadow:inset 0 1px 0 rgba(255,255,255,.4)}",
    "#login .lg-card{grid-template-columns:minmax(0,1.08fr) minmax(0,1fr);width:min(1180px,100%);border:0;border-radius:0;overflow:visible;background:none;box-shadow:none;-webkit-backdrop-filter:none;backdrop-filter:none}",
    "#login .lg-left{padding:20px 50px 20px 0;border:0}#login .lg-left h1{font-size:46px;line-height:1.2;font-weight:650}#login .lg-left .lg-text{font-size:17.5px;color:#dce7f8}#login .lg-edis{width:230px}#login .lg-foot{color:#c2d1ea}",
    "#login .lg-right{padding:40px 46px 34px;border:1px solid rgba(255,255,255,.42);border-right-color:rgba(255,255,255,.2);border-bottom-color:rgba(255,255,255,.18);border-radius:32px;background:linear-gradient(115deg,rgba(255,255,255,.2) 0,rgba(255,255,255,.05) 34%,rgba(255,255,255,.12) 34.2%,rgba(255,255,255,.03) 62%),rgba(11,32,78,.42);-webkit-backdrop-filter:blur(26px) saturate(165%);backdrop-filter:blur(26px) saturate(165%);box-shadow:inset 0 1px 0 rgba(255,255,255,.65),inset 1px 0 0 rgba(255,255,255,.25),inset 0 -30px 60px rgba(120,175,255,.08),0 44px 90px rgba(1,6,24,.55)}",
    "#login .profile{border-color:rgba(255,255,255,.26);background:linear-gradient(120deg,rgba(255,255,255,.17),rgba(255,255,255,.05));box-shadow:inset 0 1px 0 rgba(255,255,255,.28)}#login .profile:hover{border-color:rgba(255,255,255,.6);background:linear-gradient(120deg,rgba(255,255,255,.24),rgba(255,255,255,.1))}#login .profile[aria-checked=true]{border-color:#c4e1ff;background:linear-gradient(120deg,rgba(255,255,255,.3),rgba(255,255,255,.13));box-shadow:inset 0 1px 0 rgba(255,255,255,.5),0 8px 22px rgba(2,10,34,.25)}#login .profile::before{border-color:#c3d3ec}#login .profile .avatar{background:rgba(255,255,255,.2)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.4)}",
    "#login .pin{border-color:rgba(255,255,255,.36);background:linear-gradient(160deg,rgba(4,14,42,.5),rgba(255,255,255,.07));box-shadow:inset 0 2px 8px rgba(1,6,24,.35)}#login .pin:not(:placeholder-shown){border-color:#a9d4ff}#login .pin:focus{border-color:#c4e1ff;box-shadow:0 0 0 4px rgba(169,212,255,.26)}",
    "#login .lg-go{border:1px solid rgba(255,255,255,.7);background:linear-gradient(180deg,#f3f9ff,#b5d8ff);color:#0a2355}#login .lg-go:hover{background:linear-gradient(180deg,#fff,#cde5ff)}",
    "@supports not ((backdrop-filter:blur(1px)) or (-webkit-backdrop-filter:blur(1px))){#login .lg-right{background:#16336b}}",
    "@media screen and (prefers-reduced-motion:no-preference){@keyframes lgPane{50%{transform:rotate(-4deg) translateY(-10px)}}#login .lg-glow u{animation:lgPane 13s ease-in-out infinite}}",
    "@media(max-height:730px) and (min-width:861px){#login .lg-left h1{font-size:40px}#login .lg-right{padding:22px 40px 18px}#login .lg-glow u{top:calc(50% - 262px);height:530px}}",
    "@media(max-width:1180px){#login .lg-glow u{left:calc(50% - 6px);width:48vw}}",
    "@media(max-width:860px){#login .lg-card{grid-template-columns:minmax(0,1fr);max-width:560px}#login .lg-left{padding:14px 6px 20px}#login .lg-edis{width:160px}#login .lg-left h1{margin-top:12px;font-size:23px}#login .lg-right{padding:22px 22px 20px}#login .lg-glow u{display:none}#login .lg-glow b:nth-of-type(1){left:auto;right:-80px;top:170px;width:210px;height:210px}#login .lg-glow b:nth-of-type(3){left:-40px;bottom:-30px;width:130px;height:130px}#login .lg-help{margin-top:10px}#login .lg-remember{margin-bottom:14px}#login .profiles{margin-bottom:16px}}"
  ].join("\n");
  document.head.appendChild(st);

  var text = left.querySelector("p"), foot = left.querySelector(".lg-foot"), sub = right.querySelector(".lg-sub"), label = right.querySelector(".lg-label span");
  login.insertAdjacentHTML("afterbegin", '<div class="lg-glow" aria-hidden="true"><i></i><i></i><i></i><b></b><b></b><b></b><u></u></div>');
  if (text) text.className = "lg-text";
  if (foot) foot.textContent = "CSM Executive Workspace. Authorised access only.";
  left.querySelector(".lg-logo").insertAdjacentHTML("afterbegin", '<img class="lg-edis" src="assets/edisapp-logo-white.png" alt="Eloit edisapp" width="720" height="230">');
  if (sub) sub.textContent = "Select your profile and enter your passcode.";
  if (label) label.textContent = "Security passcode";
  [].forEach.call(right.querySelectorAll(".pin"), function (p) { p.placeholder = " "; });
  go.textContent = "Enter workspace";
  // Animations: an entrance once, a small pop for each digit, and a soft fade into the workspace
  login.classList.add("lg-start"); setTimeout(function () { login.classList.remove("lg-start"); }, 1900);
  right.addEventListener("input", function (e) { var p = e.target; if (!p.classList.contains("pin") || !p.value) return; p.classList.remove("lg-pop"); void p.offsetWidth; p.classList.add("lg-pop"); });
  var help = document.createElement("p"); help.className = "lg-help"; help.textContent = "On a shared computer, untick “Keep me signed in”."; right.appendChild(help);

  // Start on the person who signed in last on this browser
  var read = function (s) { try { return s.getItem("csm-ws-session"); } catch (e) { return null; } };
  var keep = function () { var n = read(localStorage) || read(sessionStorage); if (n) try { localStorage.setItem(LAST, n); } catch (e) {} };
  if (login.hidden) keep();
  else {
    new MutationObserver(function () { if (!login.hidden) return; keep();
      var app = document.getElementById("app"); if (app && app.animate && !matchMedia("(prefers-reduced-motion: reduce)").matches) app.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 450, easing: "ease-out" }); }).observe(login, { attributes: true, attributeFilter: ["hidden"] });
    var last = null; try { last = localStorage.getItem(LAST); } catch (e) {}
    var typed = [].some.call(right.querySelectorAll(".pin"), function (p) { return p.value; });
    var mine = !typed && [].filter.call(list.children, function (b) { var n = b.querySelector("b"); return n && n.textContent === last; })[0];
    if (mine && mine.getAttribute("aria-checked") !== "true") mine.click();
  }
})();

// Remote overrides for Eloit CSM Workspace (editable directly via GitHub MCP)
(function () {
  var STYLE_ID = "exec-overrides-style";
  var HIDDEN_PORTFOLIO_CSMS = ["abin", "anoop"];
  var CORE_CSMS = [
    "elvi", "jane", "jasmin", "jasmine", "jeril", "jerin",
    "merin", "micheal", "michael", "nestor", "rajesh",
    "seethal", "vidhya", "divya", "nibitha", "reshma"
  ];

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = [
      "#callback-exec-card { display: none !important; }",
      ".dtc-linkbar { display: none !important; }",
      "#view-exec [data-go=\"tasks\"] .xv-ring text, #view-exec [data-go=\"calls\"] .xv-ring text, #view-exec [data-go=\"sdm\"] .xv-ring text { font-size: 13.5px !important; }",
      execPastelCss()
    ].join("\n");
    (document.head || document.documentElement).appendChild(style);
  }

  // Pastel colours for the four Executive Overview headline cards only. Screen only: print/PDF stays white.
  // Each tone: [card, start tint, end tint, border, accent rgb (light), accent rgb (dark)]
  function execPastelCss() {
    var P = "#view-exec .xv-pulse > .xv-card", D = 'html[data-glass="dark"] ';
    var css = ["@media screen {"];
    [
      ['[data-go="tasks"]', "#e4eeff", "#f8fbff", "#bfd3fe", "37,99,235", "96,165,250"],
      ['[data-go="calls"]', "#ffe6ec", "#fff9fa", "#fcc5d3", "225,29,72", "251,113,133"],
      [".xv-usage-link", "#d9f6f0", "#f6fdfb", "#a3e6da", "13,148,136", "45,212,191"],
      ['[data-go="sdm"]', "#ffeed2", "#fffbf4", "#f8d59a", "180,83,9", "251,191,36"]
    ].forEach(function (t) {
      var c = P + t[0];
      css.push(
        c + " { background: linear-gradient(135deg, " + t[1] + ", " + t[2] + "); border-color: " + t[3] + "; }",
        c + ":hover { box-shadow: 0 10px 26px rgba(" + t[4] + ",.18); }",
        c + " .xv-ring .bg { stroke: rgba(" + t[4] + ",.16); }",
        D + c + " { background: linear-gradient(135deg, rgba(" + t[5] + ",.20), rgba(" + t[5] + ",.07)), #151a24; border-color: rgba(" + t[5] + ",.32); }"
      );
    });
    css.push("}");
    return css.join("\n") + execPastelMore();
  }

  // Pastel colours and soft animations for the rest of the Executive Overview. Looks only: layout, order and wording stay the same.
  // Each module keeps the colour of its headline card. Screen only, and still for people who turn animations off.
  function execPastelMore() {
    var V = "#view-exec ", D = 'html[data-glass="dark"] ', css = ["\n@media screen {"];
    var tone = { // light tint, accent rgb (light), accent rgb (dark)
      blue: ["#e4eeff", "37,99,235", "96,165,250"], rose: ["#ffe6ec", "225,29,72", "251,113,133"], amber: ["#ffeed2", "180,83,9", "251,191,36"],
      mint: ["#d9f6f0", "13,148,136", "45,212,191"], lilac: ["#ece6ff", "109,74,255", "167,139,250"], sky: ["#def3ff", "2,132,199", "56,189,248"], grey: ["#eceaf3", "93,90,114", "148,163,184"]
    };
    function paint(sel, name, soft) {
      var t = tone[name], a = soft ? [".07", ".26", ".10"] : [".05", ".22", ".08"];
      css.push(
        V + sel + "{background:linear-gradient(140deg," + t[0] + (soft ? "" : "b3") + ",#ffffff " + (soft ? "95%" : "55%") + ");border-color:rgba(" + t[1] + ",.2)}",
        D + V + sel + "{background:linear-gradient(140deg,rgba(" + t[2] + "," + (soft ? ".20" : ".13") + "),rgba(" + t[2] + ",.04) 70%),#151a24;border-color:rgba(" + t[2] + "," + a[1] + ")}"
      );
    }
    var box = "#dashboard-kpi-cards>";
    [["tasks", "blue"], ["calls", "rose"], ["sdm", "amber"]].forEach(function (x) {
      var c = box + '.xv-card:has(>h3>[data-go="' + x[0] + '"])';
      paint(c, x[1]); paint(c + " .xv-k", x[1], 1);
    });
    paint(box + "#wa-exec-card", "lilac"); paint(box + "#wa-exec-card .xv-k", "lilac", 1);
    ["#dashboard-usage-card", "#csm-usage-status"].forEach(function (c) { paint(box + c, "mint"); });
    paint(box + "#dashboard-usage-card .xv-k", "mint", 1);
    paint("#daily-tasks-calls-panel", "sky"); paint("#daily-tasks-calls-panel .dtc-col:first-child", "mint", 1); paint("#daily-tasks-calls-panel .dtc-col:last-child", "mint", 1); paint("#daily-tasks-calls-panel .dtc-col:last-child:has(.miss)", "rose", 1);
    paint(">#daily-tasks-calls-panel+.xv-card", "lilac");
    paint(">.xv-card:has(.xv-review-head,#xvReviewDownload)", "lilac"); paint(">.xv-card:has(#xvSdmPerson)", "amber"); paint(">.xv-card:has(#xvQuickAddEscalation)", "rose");
    paint(".xv-review-kpi", "lilac", 1); paint(".xv-esc-item", "rose", 1);
    paint(">.xv-card:has(.xv-ceo)", "sky");
    ["rose", "amber", "blue", "mint"].forEach(function (n, i) { paint(".xv-ceo>.xv-ci:nth-child(" + (i + 1) + ")", n, 1); });
    paint(".xv-card:has(>.xv-attn)", "rose"); paint(".xv-ai.bad", "rose", 1); paint(".xv-ai.warn", "amber", 1); paint(".xv-ai.ok", "mint", 1);
    paint(".xv-two:not(#dashboard-kpi-cards)>.xv-card:has(.xv-bars):first-child", "mint"); paint(".xv-two:not(#dashboard-kpi-cards)>.xv-card:has(.xv-bars):last-child", "lilac");
    paint("#xvInsightsPack", "sky"); paint(">.xv-card:has(.xv-nudge[data-esc-school])", "amber");
    css.push(
      V + ".xv-slicer{background:linear-gradient(100deg,#f1ecff,#e9f5ff 50%,#e6f8f2);border-color:#dcd6f0}",
      D + V + ".xv-slicer{background:linear-gradient(100deg,rgba(167,139,250,.14),rgba(56,189,248,.10) 50%,rgba(45,212,191,.12)),#151a24;border-color:rgba(167,139,250,.24)}",
      D + V + ":is(.xv-ai.bad .n,.xv-b-crit,.wa-d3){color:#ffb3bf!important}", D + V + ":is(.xv-ai.warn .n,.xv-b-warn,.wa-d1,.wa-d2){color:#ffd58a!important}", D + V + ":is(.xv-ai.ok .n,.xv-b-ok,.wa-d0,.dtc-chip.ok){color:#8df0d8!important}",
      V + ".xv-ci{border-left-width:1px;border-left-color:rgba(93,90,114,.2)!important}",
      "}",
      // Soft animations
      "@media screen and (prefers-reduced-motion:no-preference) {",
      V + ":is(.xv-card,.xv-k,.xv-ai,.xv-ci,.xv-review-kpi,.dtc-col){transition:translate .28s cubic-bezier(.22,1,.36,1),box-shadow .28s ease,border-color .28s ease}",
      V + ":is(.xv-card,.xv-k,.xv-ai):hover{transform:none}",
      V + ".xv-pulse>.xv-card:hover{translate:0 -5px}",
      V + ":is(.xv-k,.xv-ci,.xv-review-kpi):hover{translate:0 -3px;box-shadow:0 8px 18px -6px rgba(60,40,120,.22)}",
      V + ".xv-ai:hover{translate:5px 0}",
      V + ".xv-pulse .xv-ring{transition:scale .35s cubic-bezier(.22,1,.36,1)}", V + ".xv-pulse>.xv-card:hover .xv-ring{scale:1.07}",
      "@keyframes xvSoft{0%,100%{box-shadow:0 0 0 0 rgba(225,29,72,.28)}60%{box-shadow:0 0 0 7px rgba(225,29,72,0)}}",
      V + ".xv-ai.bad .n{animation:xvSoft 2.6s ease-out infinite}",
      "@supports (animation-timeline:view()) {",
      "@keyframes xvIn{from{opacity:.25;transform:translateY(26px)}to{opacity:1;transform:none}}",
      "#view-exec>.xv-card,#view-exec .xv-two>.xv-card{animation:xvIn linear both!important;animation-timeline:view()!important;animation-range:entry 0px entry 170px!important;animation-delay:0s!important}",
      "}", "}"
    );
    return css.join("\n");
  }

  var lastTasksSyncState = "";
  var lastTasksSyncLabel = "";
  var lastSdmSyncLabel = "";

  function getSdmSyncLabel(sdmDoc) {
    if (!sdmDoc) {
      var f = document.getElementById("frame-sdm");
      try { sdmDoc = f && (f.contentDocument || (f.contentWindow && f.contentWindow.document)); } catch (e) {}
    }
    if (!sdmDoc) return lastSdmSyncLabel;
    var src = sdmDoc.getElementById("gsLastSyncTime");
    if (!src) return lastSdmSyncLabel;
    var m = (src.textContent || "").trim().match(/Last Sync:\s*(.+)/i);
    var t = m ? m[1].trim() : "";
    if (t && !/^never$/i.test(t)) lastSdmSyncLabel = t;
    return lastSdmSyncLabel;
  }

  function updateTasksSyncTime() {
    var frame = document.getElementById("frame-tasks");
    if (!frame) return;
    var doc;
    try {
      doc = frame.contentDocument || (frame.contentWindow && frame.contentWindow.document);
    } catch (e) {
      return;
    }
    if (!doc || !doc.body) return;
    var pill = doc.getElementById("sheetSyncStatus");
    if (!pill) return;

    var baseTxt = "";
    for (var i = 0; i < pill.childNodes.length; i++) {
      var n = pill.childNodes[i];
      if (n.id === "tasksHeaderSyncTime") continue;
      baseTxt += n.textContent || "";
    }
    baseTxt = baseTxt.trim();

    var nativeMatch = baseTxt.match(/(\d{1,2}:\d{2}(?::\d{2})?(?:\s*[AP]M)?)/i);
    if (nativeMatch) {
      lastTasksSyncLabel = nativeMatch[1].trim();
      lastTasksSyncState = "synced";
      var oldSp = doc.getElementById("tasksHeaderSyncTime");
      if (oldSp) oldSp.remove();
      return;
    }

    var isSynced = /synced|live|connected|updated|ready/i.test(baseTxt) && !/syncing|loading|error|fail|offline/i.test(baseTxt);
    if (isSynced && (!lastTasksSyncLabel || lastTasksSyncState !== "synced")) {
      lastTasksSyncLabel = new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit", second: "2-digit" });
    }
    lastTasksSyncState = isSynced ? "synced" : "other";

    var sp = doc.getElementById("tasksHeaderSyncTime");
    if (!sp) {
      sp = doc.createElement("span");
      sp.id = "tasksHeaderSyncTime";
      sp.style.cssText = "font-size:11px;opacity:0.78;font-weight:500;margin-left:5px;white-space:nowrap;";
      pill.appendChild(sp);
    }
    var next = isSynced && lastTasksSyncLabel ? "· " + lastTasksSyncLabel : "";
    if (sp.textContent !== next) sp.textContent = next;
  }

  function fixSyncDots() {
    var sdmTime = getSdmSyncLabel();
    var dots = document.querySelectorAll(".xv-sdot");
    for (var i = 0; i < dots.length; i++) {
      var el = dots[i];
      var dot = el.querySelector("i");
      var baseTxt = "";
      for (var j = 0; j < el.childNodes.length; j++) {
        var n = el.childNodes[j];
        if (n.classList && n.classList.contains("xv-sync-time")) continue;
        baseTxt += n.textContent || "";
      }
      baseTxt = baseTxt.trim();
      if (dot) {
        var color = /error|fail|offline/i.test(baseTxt)
          ? "#ef4444"
          : /syncing|loading/i.test(baseTxt)
            ? "#f59e0b"
            : "#10b981";
        dot.style.background = color;
      }
      if (/\d{1,2}:\d{2}/.test(baseTxt)) {
        var dup = el.querySelector(".xv-sync-time");
        if (dup) dup.remove();
        continue;
      }
      var title = (el.getAttribute("title") || "") + " " + baseTxt;
      var tVal = "";
      if (/task/i.test(title)) tVal = lastTasksSyncLabel;
      else if (/call/i.test(title)) tVal = lastCallsSyncLabel;
      else if (/sdm/i.test(title)) tVal = sdmTime;

      var sp = el.querySelector(".xv-sync-time");
      if (tVal) {
        var shortT = String(tVal).replace(/(\d{1,2}:\d{2}):\d{2}/, "$1");
        if (!sp) {
          sp = document.createElement("span");
          sp.className = "xv-sync-time";
          sp.style.cssText = "white-space:nowrap;";
          el.appendChild(sp);
        }
        var next = " " + shortT;
        if (sp.textContent !== next) sp.textContent = next;
      } else if (sp) {
        sp.remove();
      }
    }
  }

  function cleanTasksFrame() {
    var frame = document.getElementById("frame-tasks");
    if (!frame) return;
    var doc;
    try {
      doc = frame.contentDocument || (frame.contentWindow && frame.contentWindow.document);
    } catch (e) {
      return;
    }
    if (!doc || !doc.body) return;
    if (!doc.getElementById("tasks-overrides-style")) {
      var st = doc.createElement("style");
      st.id = "tasks-overrides-style";
      st.textContent = [
        "article.panel:has(#categorySummary),",
        "article.panel:has(#followupReliability) { display: none !important; }",
        "body { background: #f6f3f8 !important; }",
        "aside.sidebar { background: #ffffff !important; border-right: 1px solid #e4d9ec !important; padding: 14px 12px !important; display: flex !important; flex-direction: column !important; }",
        "aside.sidebar .sidebar-label { display: none !important; }",
        "aside.sidebar .side-nav { display: flex !important; flex-direction: column !important; gap: 14px !important; margin: 0 !important; padding: 0 !important; }",
        "aside.sidebar .exec-nav-group { display: flex !important; flex-direction: column !important; gap: 2px !important; }",
        "aside.sidebar .exec-nav-group-title { font-size: 10px !important; font-weight: 700 !important; letter-spacing: 0.09em !important; text-transform: uppercase !important; color: #9a89a8 !important; padding: 0 10px 5px !important; line-height: 1.2 !important; }",
        "aside.sidebar .side-link { display: flex !important; align-items: center !important; gap: 10px !important; width: 100% !important; box-sizing: border-box !important; padding: 8.5px 10px !important; border-radius: 8px !important; border: none !important; border-left: none !important; background: transparent !important; box-shadow: none !important; color: #4c3b5c !important; font-size: 13.5px !important; font-weight: 500 !important; line-height: 1.3 !important; text-decoration: none !important; transition: background 0.14s ease, color 0.14s ease !important; }",
        "aside.sidebar .side-link::before, aside.sidebar .side-link::after { display: none !important; content: none !important; }",
        "aside.sidebar .side-link:hover { background: #f5effa !important; color: #271538 !important; }",
        "aside.sidebar .side-link.active { background: linear-gradient(135deg, #271538 0%, #41215e 100%) !important; color: #fdf4ff !important; font-weight: 600 !important; box-shadow: none !important; }",
        "aside.sidebar .side-link .side-icon { width: 17px !important; height: 17px !important; min-width: 17px !important; flex: 0 0 17px !important; padding: 0 !important; margin: 0 !important; border: none !important; border-radius: 0 !important; background: transparent !important; box-shadow: none !important; display: inline-flex !important; align-items: center !important; justify-content: center !important; color: currentColor !important; font-size: 0 !important; }",
        "aside.sidebar .side-link .side-icon svg { width: 17px !important; height: 17px !important; stroke: currentColor !important; fill: none !important; stroke-width: 1.9 !important; stroke-linecap: round !important; stroke-linejoin: round !important; display: block !important; }",
        "aside.sidebar .side-link.active .side-icon { background: transparent !important; color: #fdf4ff !important; }",
        "aside.sidebar .side-link .side-count { margin-left: auto !important; font-size: 11px !important; font-weight: 700 !important; background: #db2777 !important; color: #ffffff !important; padding: 1.5px 7px !important; border-radius: 999px !important; line-height: 1.35 !important; }",
        "aside.sidebar .side-link.active .side-count { background: #f472b6 !important; color: #ffffff !important; }",
        "aside.sidebar .sidebar-footer { margin-top: auto !important; padding: 12px 10px 4px !important; border-top: 1px solid #e4d9ec !important; }",
        "header.topbar, header.topbar .topbar-inner, header.topbar .top-actions { overflow: visible !important; }",
        "header.topbar { background: linear-gradient(135deg, #271538 0%, #41215e 100%) !important; border-bottom: 3px solid transparent !important; border-image: linear-gradient(90deg, #9333ea, #ec4899, #f59e0b, #14b8a6) 1 !important; box-shadow: 0 4px 18px rgba(39, 21, 56, 0.2) !important; }",
        "header.topbar .topbar-inner { min-height: 60px !important; padding: 10px 18px !important; gap: 14px !important; }",
        "header.topbar .brand { display: flex !important; align-items: center !important; gap: 11px !important; }",
        "header.topbar .brand-mark { width: 34px !important; height: 34px !important; border-radius: 9px !important; background: linear-gradient(135deg, #c026d3, #f59e0b) !important; color: #ffffff !important; font-size: 11px !important; font-weight: 800 !important; letter-spacing: 0.04em !important; box-shadow: none !important; border: none !important; }",
        "header.topbar .brand h1 { font-size: 14.5px !important; font-weight: 700 !important; color: #fdf4ff !important; letter-spacing: -0.01em !important; line-height: 1.25 !important; }",
        "header.topbar .brand p { font-size: 11.5px !important; color: #e9d5ff !important; line-height: 1.3 !important; }",
        "header.topbar .top-actions { display: flex !important; align-items: center !important; gap: 8px !important; flex-wrap: nowrap !important; }",
        "header.topbar .sheet-sync-status { display: inline-flex !important; align-items: center !important; gap: 6px !important; font-size: 12px !important; font-weight: 600 !important; color: #99f6e4 !important; background: rgba(20, 184, 166, 0.18) !important; border: 1px solid rgba(94, 234, 212, 0.4) !important; padding: 5px 10px !important; border-radius: 999px !important; white-space: nowrap !important; box-shadow: none !important; }",
        "header.topbar .sheet-sync-status .sync-indicator { width: 6.5px !important; height: 6.5px !important; background: #2dd4bf !important; box-shadow: none !important; }",
        "header.topbar .top-actions > .btn, header.topbar .exec-dd-trigger { display: inline-flex !important; align-items: center !important; gap: 6px !important; font-size: 12.5px !important; font-weight: 500 !important; color: #fdf4ff !important; background: rgba(255, 255, 255, 0.12) !important; border: 1px solid rgba(255, 255, 255, 0.22) !important; border-radius: 8px !important; padding: 6.5px 11px !important; box-shadow: none !important; line-height: 1.2 !important; white-space: nowrap !important; cursor: pointer !important; transition: background 0.14s ease, border-color 0.14s ease !important; }",
        "header.topbar .top-actions > .btn:hover, header.topbar .exec-dd-trigger:hover { background: rgba(255, 255, 255, 0.22) !important; border-color: rgba(255, 255, 255, 0.35) !important; color: #ffffff !important; }",
        "header.topbar #refreshDataButton { padding: 6.5px !important; min-width: 32px !important; justify-content: center !important; }",
        "header.topbar #addButton { background: #9333ea !important; border-color: #a855f7 !important; color: #ffffff !important; font-weight: 600 !important; }",
        "header.topbar #addButton:hover { background: #7e22ce !important; border-color: #9333ea !important; color: #ffffff !important; }",
        "header.topbar .exec-hdr-ico { width: 14.5px !important; height: 14.5px !important; stroke: currentColor !important; fill: none !important; stroke-width: 1.9 !important; stroke-linecap: round !important; stroke-linejoin: round !important; flex-shrink: 0 !important; display: block !important; }",
        "header.topbar .exec-hdr-chev { width: 12px !important; height: 12px !important; opacity: 0.8 !important; stroke: currentColor !important; fill: none !important; stroke-width: 2 !important; stroke-linecap: round !important; stroke-linejoin: round !important; }",
        "header.topbar .exec-dd { position: relative !important; display: inline-block !important; }",
        "header.topbar .exec-dd-menu { position: absolute !important; top: calc(100% + 6px) !important; right: 0 !important; min-width: 185px !important; background: #ffffff !important; border: 1px solid #e4d9ec !important; border-radius: 10px !important; padding: 5px !important; box-shadow: 0 12px 32px rgba(39, 21, 56, 0.18), 0 2px 6px rgba(39, 21, 56, 0.08) !important; z-index: 9999 !important; display: none !important; }",
        "header.topbar .exec-dd.open .exec-dd-menu { display: block !important; }",
        "header.topbar .exec-dd-menu .btn { width: 100% !important; display: flex !important; align-items: center !important; justify-content: flex-start !important; gap: 9px !important; padding: 8px 10px !important; border: none !important; border-radius: 7px !important; background: transparent !important; box-shadow: none !important; color: #3b264e !important; font-size: 12.5px !important; font-weight: 500 !important; text-align: left !important; cursor: pointer !important; }",
        "header.topbar .exec-dd-menu .btn:hover { background: #f5effa !important; color: #271538 !important; }",
        "header.topbar .exec-dd-menu #deleteCsmTopBtn:hover { background: #fff1f2 !important; color: #e11d48 !important; }",
        "header.topbar .exec-dd-sep { height: 1px !important; background: #f4eff8 !important; margin: 4px 6px !important; }",
        ".eyebrow { color: #9333ea !important; }",
        ".panel { border-color: #e4d9ec !important; }",
        ".metric::after, .metric::before { display: none !important; content: none !important; }",
        ".metric { transition: translate 0.25s cubic-bezier(0.22,1,0.36,1), scale 0.25s cubic-bezier(0.22,1,0.36,1), box-shadow 0.25s ease, border-color 0.25s ease !important; }",
        ".metric:hover { translate: 0 -4px !important; scale: 1.015 !important; }",
        ".metric:nth-child(4n+1) { background: linear-gradient(135deg,#faf5ff 0%,#ffffff 100%) !important; border: 1px solid #e9d5ff !important; border-top: 3.5px solid #9333ea !important; }",
        ".metric:nth-child(4n+1):hover { border-color: #9333ea !important; box-shadow: 0 14px 28px -8px rgba(147,51,234,0.24), 0 0 0 3px rgba(147,51,234,0.12) !important; }",
        ".metric:nth-child(4n+2) { background: linear-gradient(135deg,#f0fdfa 0%,#ffffff 100%) !important; border: 1px solid #99f6e4 !important; border-top: 3.5px solid #0d9488 !important; }",
        ".metric:nth-child(4n+2):hover { border-color: #0d9488 !important; box-shadow: 0 14px 28px -8px rgba(13,148,136,0.24), 0 0 0 3px rgba(13,148,136,0.12) !important; }",
        ".metric:nth-child(4n+3) { background: linear-gradient(135deg,#fffbeb 0%,#ffffff 100%) !important; border: 1px solid #fde68a !important; border-top: 3.5px solid #d97706 !important; }",
        ".metric:nth-child(4n+3):hover { border-color: #d97706 !important; box-shadow: 0 14px 28px -8px rgba(217,119,6,0.24), 0 0 0 3px rgba(217,119,6,0.12) !important; }",
        ".metric:nth-child(4n+4) { background: linear-gradient(135deg,#fdf2f8 0%,#ffffff 100%) !important; border: 1px solid #fbcfe8 !important; border-top: 3.5px solid #db2777 !important; }",
        ".metric:nth-child(4n+4):hover { border-color: #db2777 !important; box-shadow: 0 14px 28px -8px rgba(219,39,119,0.24), 0 0 0 3px rgba(219,39,119,0.12) !important; }"
      ].join("\n");
      (doc.head || doc.documentElement).appendChild(st);
    }
    var sideNav = doc.querySelector("aside.sidebar .side-nav");
    if (sideNav && !sideNav.getAttribute("data-exec-grouped")) {
      var navIcons = {
        overview: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>',
        analytics: '<svg viewBox="0 0 24 24"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>',
        performance: '<svg viewBox="0 0 24 24"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>',
        "team-summary": '<svg viewBox="0 0 24 24"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
        inactive: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
        "task-log": '<svg viewBox="0 0 24 24"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>',
        support: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>'
      };
      var navGroups = [
        { title: "Insights", pages: ["overview", "analytics"] },
        { title: "Team", pages: ["performance", "team-summary", "inactive"] },
        { title: "Operations", pages: ["task-log", "support"] }
      ];
      var linkMap = {};
      var allLinks = sideNav.querySelectorAll(".side-link[data-page]");
      for (var li = 0; li < allLinks.length; li++) {
        var lnk = allLinks[li];
        var pg = lnk.getAttribute("data-page");
        linkMap[pg] = lnk;
        var icoEl = lnk.querySelector(".side-icon");
        if (icoEl && navIcons[pg] && !icoEl.getAttribute("data-exec-icon")) {
          icoEl.innerHTML = navIcons[pg];
          icoEl.setAttribute("data-exec-icon", "1");
        }
      }
      if (allLinks.length > 0) {
        navGroups.forEach(function (g) {
          var gWrap = doc.createElement("div");
          gWrap.className = "exec-nav-group";
          var gTitle = doc.createElement("div");
          gTitle.className = "exec-nav-group-title";
          gTitle.textContent = g.title;
          gWrap.appendChild(gTitle);
          g.pages.forEach(function (pg) {
            if (linkMap[pg]) {
              gWrap.appendChild(linkMap[pg]);
              delete linkMap[pg];
            }
          });
          sideNav.appendChild(gWrap);
        });
        Object.keys(linkMap).forEach(function (pg) {
          sideNav.appendChild(linkMap[pg]);
        });
        sideNav.setAttribute("data-exec-grouped", "1");
      }
    }
    var topActions = doc.querySelector("header.topbar .top-actions");
    if (topActions && !topActions.getAttribute("data-exec-hdr")) {
      var hIcons = {
        refresh: '<svg class="exec-hdr-ico" viewBox="0 0 24 24"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><polyline points="21 3 21 9 15 9"/></svg>',
        manage: '<svg class="exec-hdr-ico" viewBox="0 0 24 24"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>',
        data: '<svg class="exec-hdr-ico" viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
        chev: '<svg class="exec-hdr-chev" viewBox="0 0 24 24"><polyline points="6 9 12 15 18 9"/></svg>',
        add: '<svg class="exec-hdr-ico" viewBox="0 0 24 24"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>',
        school: '<svg class="exec-hdr-ico" viewBox="0 0 24 24"><path d="M3 21h18"/><path d="M5 21V7l7-4 7 4v14"/></svg>',
        move: '<svg class="exec-hdr-ico" viewBox="0 0 24 24"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>',
        addCsm: '<svg class="exec-hdr-ico" viewBox="0 0 24 24"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" y1="8" x2="19" y2="14"/><line x1="22" y1="11" x2="16" y2="11"/></svg>',
        delCsm: '<svg class="exec-hdr-ico" viewBox="0 0 24 24"><path d="M3 6h18"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>',
        api: '<svg class="exec-hdr-ico" viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.77 1.02 1.51 1H21a2 2 0 1 1 0 4h-.09c-.74.02-1.25.44-1.51 1Z"/></svg>',
        upload: '<svg class="exec-hdr-ico" viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>'
      };
      var setBtnLabel = function (id, icon, txt) {
        var b = doc.getElementById(id);
        if (!b) return null;
        b.innerHTML = icon + (txt ? "<span>" + txt + "</span>" : "");
        return b;
      };
      var refBtn = setBtnLabel("refreshDataButton", hIcons.refresh, "");
      if (refBtn) refBtn.setAttribute("aria-label", "Refresh");
      var addSchool = setBtnLabel("addSchoolTopBtn", hIcons.school, "+ School");
      var moveSchool = setBtnLabel("moveSchoolTopBtn", hIcons.move, "Move School");
      var addCsm = setBtnLabel("addCsmTopBtn", hIcons.addCsm, "+ CSM");
      var delCsm = setBtnLabel("deleteCsmTopBtn", hIcons.delCsm, "- CSM");
      var cfgApi = setBtnLabel("configApiButton", hIcons.api, "API Settings");
      var expBtn = setBtnLabel("exportButton", hIcons.data, "Export CSV");
      var impBtn = setBtnLabel("importCsvButton", hIcons.upload, "Upload CSV");
      var addBtn = setBtnLabel("addButton", hIcons.add, "Add tasks");

      var makeDd = function (label, icon, items) {
        var wrap = doc.createElement("div");
        wrap.className = "exec-dd";
        var trig = doc.createElement("button");
        trig.type = "button";
        trig.className = "exec-dd-trigger";
        trig.innerHTML = icon + "<span>" + label + "</span>" + hIcons.chev;
        var menu = doc.createElement("div");
        menu.className = "exec-dd-menu";
        items.forEach(function (it) {
          if (it === "sep") {
            var sep = doc.createElement("div");
            sep.className = "exec-dd-sep";
            menu.appendChild(sep);
          } else if (it) {
            it.addEventListener("click", function () { wrap.classList.remove("open"); });
            menu.appendChild(it);
          }
        });
        trig.addEventListener("click", function (ev) {
          ev.stopPropagation();
          var wasOpen = wrap.classList.contains("open");
          var all = doc.querySelectorAll("header.topbar .exec-dd.open");
          for (var i = 0; i < all.length; i++) all[i].classList.remove("open");
          if (!wasOpen) wrap.classList.add("open");
        });
        wrap.appendChild(trig);
        wrap.appendChild(menu);
        return wrap;
      };

      var manageDd = makeDd("Manage", hIcons.manage, [addSchool, moveSchool, "sep", addCsm, delCsm, "sep", cfgApi]);
      var dataDd = makeDd("Data", hIcons.data, [expBtn, impBtn]);
      var syncEl = doc.getElementById("sheetSyncStatus");
      if (syncEl && refBtn) {
        syncEl.insertAdjacentElement("afterend", refBtn);
        refBtn.insertAdjacentElement("afterend", manageDd);
        manageDd.insertAdjacentElement("afterend", dataDd);
        if (addBtn) dataDd.insertAdjacentElement("afterend", addBtn);
      }
      doc.addEventListener("click", function () {
        var all = doc.querySelectorAll("header.topbar .exec-dd.open");
        for (var i = 0; i < all.length; i++) all[i].classList.remove("open");
      });
      topActions.setAttribute("data-exec-hdr", "1");
    }
    ["categorySummary", "followupReliability"].forEach(function (id) {
      var el = doc.getElementById(id);
      if (!el) return;
      var panel = el.closest ? el.closest("article.panel") : el.parentElement;
      if (panel) panel.style.display = "none";
    });
  }

  function styleSdmFrame() {
    var frame = document.getElementById("frame-sdm");
    if (!frame) return;
    var win = frame.contentWindow;
    var doc;
    try {
      doc = frame.contentDocument || (win && win.document);
    } catch (e) {
      return;
    }
    if (!doc || !doc.body) return;

    // 1. Inject distinct pastel KPI colors & permanently hide old white login modal
    if (!doc.getElementById("sdm-pastel-kpi-style")) {
      var st = doc.createElement("style");
      st.id = "sdm-pastel-kpi-style";
      st.textContent = [
        "#loginGateOverlay { display: none !important; }",
        "#loggedInUserBadge button[onclick*=\"logoutPortal\"] { display: none !important; }",
        // Clean SDM theme, light and dark. Keep identical to kpiCardColors in sdm/index.html.
        "@media screen{",
        "html:not(.dark) body{background:#f7f8fb!important;}",
        "html:not(.dark) header.sticky{background:#ffffff!important;border-bottom:1px solid #e4e8ef!important;box-shadow:none!important;}",
        "html:not(.dark) .glass-panel{background:#ffffff!important;border:1px solid #e4e8ef!important;box-shadow:0 1px 2px rgba(15,23,42,0.05)!important;}",
        "html:not(.dark) header.sticky h1,html:not(.dark) header.sticky h2{color:#0f172a!important;}",
        "html:not(.dark) header.sticky p,html:not(.dark) header.sticky #sdmHeaderSyncTime{color:#5b6778!important;}",
        "html:not(.dark) header.sticky #gsHeaderStatusBtn{background:#ffffff!important;border-color:#dbe1ea!important;color:#1f2937!important;}",
        "html:not(.dark) header.sticky #gsHeaderStatusBtn:hover{background:#f6f7fa!important;}",
        "html:not(.dark) header.sticky #gsHeaderStatusBtn svg{color:#5b6778!important;}",
        "html:not(.dark) header.sticky #loggedInUserBadge{background:#f1f4f8!important;border-color:#dbe1ea!important;color:#1f2937!important;}",
        "html:not(.dark) header.sticky #loggedInUserBadge button[onclick*=\"logoutPortal\"]{color:#334155!important;}",
        "html.dark body{background:#0b1120!important;}",
        "html.dark header.sticky{background:#0d1320!important;border-bottom:1px solid #1e2737!important;box-shadow:none!important;}",
        "html.dark .glass-panel{background:#151d2c!important;border:1px solid #263145!important;box-shadow:none!important;}",
        "html.dark header.sticky h1,html.dark header.sticky h2{color:#f1f5f9!important;}",
        "html.dark header.sticky p,html.dark header.sticky #sdmHeaderSyncTime{color:#a3b2c8!important;}",
        "html.dark header.sticky #execWorkspaceSwitcherGroup .ws-btn.text-slate-600{color:#cbd5e1!important;}",
        "html.dark header.sticky #execWorkspaceSwitcherGroup .ws-btn.text-slate-600:hover{color:#ffffff!important;background:#1e293b!important;}",
        "html.dark header.sticky #gsHeaderStatusBtn{background:#151d2c!important;border-color:#263145!important;color:#e2e8f0!important;}",
        "html.dark header.sticky #gsHeaderStatusBtn:hover{background:#1e293b!important;}",
        "html.dark header.sticky #gsHeaderStatusBtn svg{color:#a3b2c8!important;}",
        "html.dark header.sticky #loggedInUserBadge{background:#0f2f38!important;border-color:#1f6070!important;color:#a5f3fc!important;}",
        "html.dark header.sticky #loggedInUserBadge button[onclick*=\"logoutPortal\"]{color:#e2e8f0!important;}",
        "header.sticky #loggedInUserBadge button[onclick*=\"logoutPortal\"]:hover{color:#e11d48!important;}",
        "html.dark #view-dashboard .bg-sky-100{background:#0c3448!important;}",
        ".ambient-blob{display:none!important;}",
        "}",
              ".glass-panel:has(#dashClosureVal),.glass-panel:has(#dashSlaVal),.glass-panel:has(#dashHygieneVal),.glass-panel:has(#dashHighPrioVal){transition:translate 0.25s cubic-bezier(0.22,1,0.36,1),scale 0.25s cubic-bezier(0.22,1,0.36,1),box-shadow 0.25s ease,border-color 0.25s ease!important;}",
        ".glass-panel:has(#dashClosureVal):hover,.glass-panel:has(#dashSlaVal):hover,.glass-panel:has(#dashHygieneVal):hover,.glass-panel:has(#dashHighPrioVal):hover{translate:0 -5px!important;scale:1.015!important;}",
        ".glass-panel:has(#dashClosureVal):hover{border-color:#0d9488!important;box-shadow:0 16px 32px -8px rgba(13,148,136,0.26),0 0 0 3px rgba(13,148,136,0.14)!important;}",
        ".glass-panel:has(#dashSlaVal):hover{border-color:#9333ea!important;box-shadow:0 16px 32px -8px rgba(147,51,234,0.26),0 0 0 3px rgba(147,51,234,0.14)!important;}",
        ".glass-panel:has(#dashHygieneVal):hover{border-color:#db2777!important;box-shadow:0 16px 32px -8px rgba(219,39,119,0.26),0 0 0 3px rgba(219,39,119,0.14)!important;}",
        ".glass-panel:has(#dashHighPrioVal):hover{border-color:#b45309!important;box-shadow:0 16px 32px -8px rgba(180,83,9,0.26),0 0 0 3px rgba(180,83,9,0.14)!important;}",
        ".glass-panel:has(#dashClosureVal) .relative,.glass-panel:has(#dashSlaVal) .relative,.glass-panel:has(#dashHygieneVal) .relative,.glass-panel:has(#dashHighPrioVal) .relative{transition:scale 0.25s cubic-bezier(0.22,1,0.36,1)!important;}",
        ".glass-panel:has(#dashClosureVal):hover .relative,.glass-panel:has(#dashSlaVal):hover .relative,.glass-panel:has(#dashHygieneVal):hover .relative,.glass-panel:has(#dashHighPrioVal):hover .relative{scale:1.07!important;}"
        ].join("\n");
      (doc.head || doc.documentElement).appendChild(st);
    }

    try {
      var sessionKey = "eloit_sdm_logged_in_user_v1";
      var currentSession = win.sessionStorage.getItem(sessionKey);
      if (!currentSession) {
        win.sessionStorage.setItem(sessionKey, "EXEC");
        if (typeof win.applyLoginSession === "function") {
          win.applyLoginSession("EXEC");
        }
      }
      var gate = doc.getElementById("loginGateOverlay");
      if (gate) gate.style.display = "none";
      var userBadge = doc.getElementById("loggedInUserBadge");
      if (userBadge && typeof win.applyLoginSession === "function" && userBadge.classList.contains("hidden")) {
        win.applyLoginSession(currentSession || "EXEC");
      }
    } catch (e) {}
    try {
      if (win && !win.__sdmIdTombstonePatched && typeof win.taskFingerprint === "function") {
        win.__sdmIdTombstonePatched = true;
        win.taskFingerprint = function (t) {
          var tid = t && t.id != null ? String(t.id).trim().toLowerCase() : "";
          if (tid) return "id:" + tid;
          var d = typeof win.normalizeDateStr === "function" ? win.normalizeDateStr(t && t.date) : (t && t.date);
          return [d, t && t.taskId, t && t.details, t && t.name].map(function (v) { return String(v || "").trim().toLowerCase(); }).join("|");
        };
        var oldT = JSON.parse(win.localStorage.getItem("eloit_sdm_deleted_v1") || "[]");
        if (Array.isArray(oldT)) {
          var cleanT = oldT.filter(function (f) { return typeof f === "string" && f.indexOf("id:") === 0; });
          if (cleanT.length !== oldT.length) win.localStorage.setItem("eloit_sdm_deleted_v1", JSON.stringify(cleanT));
        }
      }
    } catch (e) {}
    loadSdmLook(win, doc);
    repairSdmCharts(win, doc);
    formatSdmTabDecimals(doc);
    updateSdmSyncTime(doc);
  }

  // New SDM look and layout. The same file (sdm-look.js) is loaded by sdm/index.html, so both pages stay in step.
  function loadSdmLook(win, doc) {
    if (!win || win.__sdmLook || doc.readyState !== "complete" || typeof win.renderAll !== "function") return;
    if (win.__sdmLookAt && Date.now() - win.__sdmLookAt < 15000) return;
    win.__sdmLookAt = Date.now();
    var sc = doc.createElement("script");
    sc.src = new URL("sdm-look.js?v=5", location.href).href;
    sc.onerror = function () { sc.remove(); };
    doc.body.appendChild(sc);
  }

  // SDM charts need Chart.js from a CDN. If that download failed, load our own copy and redraw.
  // Keep in step with chartRepair in sdm/index.html.
  function repairSdmCharts(win, doc) {
    if (!win || win.Chart || doc.readyState !== "complete" || typeof win.renderDashboard !== "function") return;
    if (win.__chartRepairAt && Date.now() - win.__chartRepairAt < 15000) return;
    win.__chartRepairAt = Date.now();
    var sc = doc.createElement("script");
    sc.src = new URL("vendor/chart-4.4.1.umd.js", location.href).href;
    sc.onload = function () {
      var dash = doc.getElementById("view-dashboard");
      if (win.Chart && dash && !dash.classList.contains("hidden")) win.renderDashboard();
    };
    sc.onerror = function () { sc.remove(); };
    doc.head.appendChild(sc);
  }

  function csmSortBucket(name) {
    var key = (name || "").trim().toLowerCase();
    if (CORE_CSMS.indexOf(key) !== -1) return 1; // existing CSMs
    return 0; // newly added CSMs always at top
  }

  function sortCallsCsmList() {
    var frame = document.getElementById("frame-calls");
    if (!frame) return;
    var doc;
    try {
      doc = frame.contentDocument || (frame.contentWindow && frame.contentWindow.document);
    } catch (e) {
      return;
    }
    if (!doc) return;
    var container = doc.getElementById("bycsm");
    if (!container) return;
    var rows = Array.prototype.slice.call(container.querySelectorAll(":scope > .row"));
    if (!rows.length) return;

    var visibleRows = [];
    rows.forEach(function (r) {
      var n = r.querySelector(".n");
      var key = (n ? n.textContent : "").trim().toLowerCase();
      if (HIDDEN_PORTFOLIO_CSMS.indexOf(key) !== -1) {
        r.remove();
      } else {
        visibleRows.push(r);
      }
    });

    if (visibleRows.length < 2) return;

    var currentNames = visibleRows.map(function (r) {
      var n = r.querySelector(".n");
      return n ? n.textContent.trim() : "";
    });

    var sorted = visibleRows.slice().sort(function (a, b) {
      var na = (a.querySelector(".n") ? a.querySelector(".n").textContent : "").trim();
      var nb = (b.querySelector(".n") ? b.querySelector(".n").textContent : "").trim();
      var ba = csmSortBucket(na);
      var bb = csmSortBucket(nb);
      if (ba !== bb) return ba - bb;
      return na.localeCompare(nb, undefined, { sensitivity: "base" });
    });

    var changed = sorted.some(function (r, i) {
      var n = r.querySelector(".n");
      return (n ? n.textContent.trim() : "") !== currentNames[i];
    });
    if (!changed) return;

    sorted.forEach(function (r) {
      container.appendChild(r);
    });
  }

  function parsePairPct(text, re) {
    var m = String(text || "").match(re);
    if (!m) return null;
    var num = parseFloat(m[1].replace(/,/g, ""));
    var den = parseFloat(m[2].replace(/,/g, ""));
    if (!isFinite(num) || !isFinite(den) || den <= 0) return null;
    return (num / den) * 100;
  }

  function getExactTaskCompletionPct() {
    var frame = document.getElementById("frame-tasks");
    if (!frame) return null;
    var doc;
    try {
      doc = frame.contentDocument || (frame.contentWindow && frame.contentWindow.document);
    } catch (e) {
      return null;
    }
    if (!doc) return null;

    // 0. Completed / Total from the cards themselves. Read from their labels, which hold the final numbers while
    //    the visible ones are still counting up. The bars below follow the clicked card (Pending gave 0%).
    var cardCount = function (key) {
      var c = doc.querySelector('#metrics .metric[data-metric="' + key + '"]');
      var m = c && /:\s*([\d.,\s\u00a0\u202f']+)\.\s/.exec(c.getAttribute("aria-label") || "");
      return m ? parseInt(m[1].replace(/\D/g, ""), 10) : NaN;
    };
    var allTasks = cardCount("total"), doneTasks = cardCount("completed");
    if (allTasks > 0 && doneTasks >= 0) return (doneTasks / allTasks) * 100;

    // 1. Primary: sum exact "X completed, Y open" across #taskStatusChart bars
    var titles = doc.querySelectorAll("#taskStatusChart g.chart-bar title");
    var doneSum = 0, totalSum = 0;
    for (var i = 0; i < titles.length; i++) {
      var tm = (titles[i].textContent || "").match(/([\d,]+)\s*completed,\s*([\d,]+)\s*open/i);
      if (tm) {
        var d = parseFloat(tm[1].replace(/,/g, ""));
        var o = parseFloat(tm[2].replace(/,/g, ""));
        if (isFinite(d) && isFinite(o)) {
          doneSum += d;
          totalSum += d + o;
        }
      }
    }
    if (totalSum > 0) return (doneSum / totalSum) * 100;

    // 2. Fallback: parse "X of Y" or "X / Y" from the completion metric card foot
    var metrics = doc.querySelectorAll("#metrics .metric");
    for (var j = 0; j < metrics.length; j++) {
      var lbl = metrics[j].querySelector(".metric-label");
      if (lbl && /completion/i.test(lbl.textContent || "")) {
        var foot = metrics[j].querySelector(".metric-foot");
        var fp = parsePairPct(foot ? foot.textContent : "", /([\d,]+)\s*(?:of|\/)\s*([\d,]+)/i);
        if (fp !== null) return fp;
        var val = metrics[j].querySelector(".metric-value");
        var vm = String(val ? val.textContent : "").match(/(\d+(?:\.\d+)?)/);
        if (vm) return parseFloat(vm[1]);
      }
    }
    return null;
  }

  function applyRingPct(card, pct) {
    if (!card || pct === null || !isFinite(pct)) return;
    var textEl = card.querySelector(".xv-ring text");
    if (!textEl) return;
    var formatted = pct.toFixed(2) + "%";
    if (textEl.hasAttribute("data-count")) textEl.removeAttribute("data-count");
    if (textEl.textContent !== formatted) {
      textEl.textContent = formatted;
    }
    var fg = card.querySelector(".xv-ring circle.fg");
    if (fg) {
      var r = parseFloat(fg.getAttribute("r")) || 34;
      var C = 2 * Math.PI * r;
      var clamped = Math.max(0, Math.min(100, pct));
      var off = C * (1 - clamped / 100);
      fg.setAttribute("data-off", String(off));
    }
  }

  function formatExecPulseDecimals() {
    var exec = document.getElementById("view-exec");
    if (!exec) return;

    // 1. Task completion (exact ratio from #frame-tasks)
    var taskCard = exec.querySelector('.xv-card[data-go="tasks"]');
    if (taskCard) {
      var tPct = getExactTaskCompletionPct();
      if (tPct === null) {
        var tEl = taskCard.querySelector(".xv-ring text");
        var tm = String(tEl ? tEl.textContent : "").match(/(\d+(?:\.\d+)?)/);
        if (tm) tPct = parseFloat(tm[1]);
      }
      applyRingPct(taskCard, tPct);
    }

    // 2. Principal call connect rate (exact "X of Y active schools connected")
    var callsCard = exec.querySelector('.xv-card[data-go="calls"]');
    if (callsCard) {
      var cSub = callsCard.querySelector("small");
      var cPct = parsePairPct(cSub ? cSub.textContent : "", /([\d,]+)\s+of\s+([\d,]+)/i);
      applyRingPct(callsCard, cPct);
    }

    // 3. SDM task closure (exact "X of Y closed")
    var sdmCard = exec.querySelector('.xv-card[data-go="sdm"]');
    if (sdmCard) {
      var sSub = sdmCard.querySelector("small");
      var sPct = parsePairPct(sSub ? sSub.textContent : "", /([\d,]+)\s+of\s+([\d,]+)/i);
      applyRingPct(sdmCard, sPct);
    }
    // Avg usability score is intentionally left untouched.
  }

  function formatTasksTabDecimals() {
    var frame = document.getElementById("frame-tasks");
    if (!frame) return;
    var doc;
    try {
      doc = frame.contentDocument || (frame.contentWindow && frame.contentWindow.document);
    } catch (e) {
      return;
    }
    if (!doc) return;
    var pct = getExactTaskCompletionPct();
    if (pct === null || !isFinite(pct)) return;
    var formatted = pct.toFixed(2) + "%";
    var metrics = doc.querySelectorAll("#metrics .metric");
    for (var i = 0; i < metrics.length; i++) {
      var lbl = metrics[i].querySelector(".metric-label");
      if (lbl && /completion/i.test(lbl.textContent || "")) {
        var val = metrics[i].querySelector(".metric-value");
        if (val && val.textContent.trim() !== formatted) {
          val.textContent = formatted;
        }
      }
    }
  }

  function formatSdmTabDecimals(doc) {
    if (!doc) return;
    var sub = doc.getElementById("dashClosureSub");
    var pct = parsePairPct(sub ? sub.textContent : "", /([\d,]+)\s+of\s+([\d,]+)/i);
    if (pct === null || !isFinite(pct)) return;
    var formatted = pct.toFixed(2) + "%";
    var dashVal = doc.getElementById("dashClosureVal");
    if (dashVal && dashVal.textContent.trim() !== formatted) {
      dashVal.textContent = formatted;
      dashVal.style.fontSize = "11px";
    }
    var kpiPct = doc.getElementById("kpiCompletedPct");
    if (kpiPct && kpiPct.textContent.trim() !== formatted) {
      kpiPct.textContent = formatted;
    }
  }
  function updateSdmSyncTime(doc) {
    if (!doc) return;
    var btn = doc.getElementById("gsHeaderStatusBtn");
    var src = doc.getElementById("gsLastSyncTime");
    if (!btn || !src) return;
    var raw = (src.textContent || "").trim();
    var m = raw.match(/Last Sync:\s*(.+)/i);
    var t = m ? m[1].trim() : "";
    var span = doc.getElementById("sdmHeaderSyncTime");
    if (!span) {
      span = doc.createElement("span");
      span.id = "sdmHeaderSyncTime";
      span.style.cssText = "font-size:11px;color:#64748b;font-weight:500;white-space:nowrap;";
      var gear = btn.querySelector("svg");
      if (gear) btn.insertBefore(span, gear);
      else btn.appendChild(span);
    }
    var next = t && !/^never$/i.test(t) ? "· Synced " + t : "";
    if (span.textContent !== next) span.textContent = next;
  }

  var lastCallsSyncState = "";
  var lastCallsSyncLabel = "";

  function updateCallsSyncTime() {
    var frame = document.getElementById("frame-calls");
    if (!frame) return;
    var doc;
    try {
      doc = frame.contentDocument || (frame.contentWindow && frame.contentWindow.document);
    } catch (e) {
      return;
    }
    if (!doc || !doc.body) return;

    var existing = doc.getElementById("callsHeaderSyncTime");
    var pill = existing ? existing.parentElement : null;
    if (pill && pill.closest && pill.closest("aside, nav")) {
      existing.remove();
      existing = null;
      pill = null;
    }
    if (!pill) {
      var nodes = doc.querySelectorAll("span, div, button");
      var candidates = [];
      for (var i = 0; i < nodes.length; i++) {
        var el = nodes[i];
        var txt = (el.textContent || "").trim();
        if (txt.length > 40) continue;
        if (/Sheets\s+Synced/i.test(txt) && !el.querySelector("div") && !el.querySelector("button")) {
          var rect = el.getBoundingClientRect ? el.getBoundingClientRect() : { top: 9999, width: 0 };
          var inSidebar = !!(el.closest && el.closest("aside, nav"));
          if (!inSidebar && rect.width > 0) {
            candidates.push({ el: el, top: rect.top });
          }
        }
      }
      if (candidates.length) {
        candidates.sort(function (a, b) { return a.top - b.top; });
        pill = candidates[0].el;
      }
    }

    if (!pill) return;

    var baseTxt = "";
    for (var j = 0; j < pill.childNodes.length; j++) {
      var n = pill.childNodes[j];
      if (n.id === "callsHeaderSyncTime") continue;
      baseTxt += n.textContent || "";
    }
    baseTxt = baseTxt.trim();

    var isSynced = /synced|live/i.test(baseTxt) && !/syncing|error|fail|offline/i.test(baseTxt);
    if (isSynced && (!lastCallsSyncLabel || lastCallsSyncState !== "synced")) {
      lastCallsSyncLabel = new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit", second: "2-digit" });
    }
    lastCallsSyncState = isSynced ? "synced" : "other";

    if (!existing) {
      existing = doc.createElement("span");
      existing.id = "callsHeaderSyncTime";
      existing.style.cssText = "font-size:11px;opacity:0.8;font-weight:500;margin-left:5px;white-space:nowrap;";
      pill.appendChild(existing);
    }
    var next = isSynced && lastCallsSyncLabel ? "· " + lastCallsSyncLabel : "";
    if (existing.textContent !== next) existing.textContent = next;
  }
  function applyOverrides() {
    injectStyles();
    var card = document.getElementById("callback-exec-card");
    if (card) card.remove();
    var linkbars = document.querySelectorAll(".dtc-linkbar");
    for (var i = 0; i < linkbars.length; i++) {
      linkbars[i].remove();
    }
    updateTasksSyncTime();
    fixSyncDots();
    cleanTasksFrame();
    sortCallsCsmList();
    updateCallsSyncTime();
    styleSdmFrame();
    formatExecPulseDecimals();
    formatTasksTabDecimals();
  }

  // ---------- Left navigation panel (all screen sizes; on phones it starts collapsed and opens over the page) ----------
  var NAV_COLLAPSED_KEY = "eloit_nav_collapsed_v1";
  var NAV_ICONS = {
    "tab-exec": '<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
    "tab-tasks": '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 11h6M9 15h4"/>',
    "tab-calls": '<path d="M22 16.9v3a2 2 0 0 1-2.2 2A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>',
    "tab-usage": '<path d="M21 12A9 9 0 1 1 12 3v9z"/><path d="M16 3.5A9 9 0 0 1 20.5 8H16z"/>',
    "tab-sdm": '<path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5M9 17v-3M12 17v-6M15 17v-2"/>',
    "tab-whatsapp": '<path d="M21 12a9 9 0 0 1-13.2 7.9L3 21l1.2-4.6A9 9 0 1 1 21 12z"/><path d="M8.5 10.5h7M8.5 14h4"/>',
    "latestUsageLink": '<path d="M5 20v-6M12 20V4M19 20v-9"/>',
    "logoutBtn": '<path d="M4 8h15l-4-4M20 16H5l4 4"/>',
    "navToggle": '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/>'
  };
  function navSvg(id) {
    return '<svg class="nav-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + NAV_ICONS[id] + "</svg>";
  }
  function setNavCollapsed(on) {
    document.documentElement.classList.toggle("nav-collapsed", on);
    var b = document.getElementById("navToggle");
    if (b) {
      b.setAttribute("aria-expanded", String(!on));
      b.title = on ? "Expand menu" : "Collapse menu";
      b.setAttribute("aria-label", b.title);
    }
  }
  function buildLeftPanel() {
    var bar = document.querySelector("#app > .switcher");
    if (!bar || document.getElementById("navToggle")) return;
    Object.keys(NAV_ICONS).forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      var label = (el.textContent || "").replace(/^[^A-Za-z]+/, "").trim();
      el.innerHTML = navSvg(id) + '<span class="nav-tx"></span>';
      el.lastChild.textContent = label;
      if (!el.title) el.title = label;
    });
    var btn = document.createElement("button");
    btn.type = "button";
    btn.id = "navToggle";
    btn.innerHTML = navSvg("navToggle");
    btn.addEventListener("click", function () {
      var on = !document.documentElement.classList.contains("nav-collapsed");
      setNavCollapsed(on);
      try { localStorage.setItem(NAV_COLLAPSED_KEY, on ? "1" : "0"); } catch (e) {}
    });
    var logo = bar.querySelector(".logo");
    if (logo) logo.insertAdjacentElement("afterend", btn);
    else bar.insertBefore(btn, bar.firstChild);
    var st = document.createElement("style");
    st.id = "left-panel-style";
    st.textContent = [
      ".nav-ic{width:18px;height:18px;flex:0 0 auto}",
      "#navToggle,.bar-btn .nav-ic{display:none}",
      "@media screen{",
      ".bar-btn .nav-ic{display:block}",
      "#app{position:relative;flex-direction:row;--nv-bg:#fff;--nv-line:#e4e8ef;--nv-tx:#1f2937;--nv-mute:#5b6778;--nv-hover:#f6f7fa;--nv-on:#eef1f6;--nv-ontx:#0f172a;--nv-onbd:transparent;--nv-ic:#4338ca}",
      'html[data-glass="dark"] #app,html.nav-dark #app{--nv-bg:#0d1320;--nv-line:#1e2737;--nv-tx:#c6d0de;--nv-mute:#94a3b8;--nv-hover:#151d2c;--nv-on:#0f2f38;--nv-ontx:#a5f3fc;--nv-onbd:#1f6070;--nv-ic:#67e8f9}',
      "#app>.switcher{flex:0 0 232px;flex-direction:column;flex-wrap:nowrap;align-items:stretch;gap:4px;margin:0;padding:14px 12px;border:0;border-right:1px solid var(--nv-line);border-radius:0;box-shadow:none;background:var(--nv-bg);animation:none;overflow-y:auto;overflow-x:hidden;position:relative}",
      "#app>.switcher .logo{display:block;margin:0 -12px 10px;padding:4px 44px 14px 14px;border-bottom:1px solid var(--nv-line);font-size:14px;font-weight:700;color:var(--nv-ontx);white-space:nowrap}",
      "#navToggle{display:grid;place-items:center;position:absolute;top:10px;right:10px;width:32px;height:32px;border:0;border-radius:8px;background:none;color:var(--nv-mute);cursor:pointer}",
      "#navToggle:hover{background:var(--nv-hover);color:var(--nv-tx)}",
      "#app .seg{display:flex;flex-direction:column;align-items:stretch;gap:4px;padding:0;border:0;border-radius:0;background:none;overflow:visible;flex:0 0 auto}",
      "#app .seg .ind{display:none}",
      "#app .seg .tab,#app #latestUsageLink{display:flex;align-items:center;gap:11px;min-height:40px;padding:8px 12px;border:1px solid transparent;border-radius:9px;background:transparent;color:var(--nv-tx);font-size:14px;font-weight:550;text-align:left;text-decoration:none;white-space:nowrap;animation:none;transform:none}",
      "#app .seg .tab .nav-ic,#app #latestUsageLink .nav-ic{color:var(--nv-mute)}",
      "#app .seg .tab:hover:not([aria-selected=\"true\"]),#app #latestUsageLink:hover{background:var(--nv-hover)}",
      "#app .seg .tab[aria-selected=\"true\"]{background:var(--nv-on)!important;border-color:var(--nv-onbd)!important;color:var(--nv-ontx)!important;font-weight:650}",
      "#app .seg .tab[aria-selected=\"true\"] .nav-ic{color:var(--nv-ic)}",
      "#app>.switcher .spacer{flex:1 0 12px}",
      "#app>.switcher .user-chip{order:1;margin:0 -12px;padding:14px 14px 8px;border:0;border-top:1px solid var(--nv-line);border-radius:0;background:none;color:var(--nv-tx)}",
      "#app>.switcher .user-chip .avatar{width:34px;height:34px;border-radius:50%}",
      "#app>.switcher .user-chip small{display:block;color:var(--nv-mute);line-height:1.3;margin-top:2px}",
      "#app>.switcher .nav-row{order:2;display:flex;gap:6px}",
      "#app>.switcher .nav-row #themeBtn{flex:1}",
      "#app>.switcher #logoutBtn{order:3}",
      "#app>.switcher #themeBtn,#app>.switcher #pinBtn,#app>.switcher #logoutBtn{display:flex;align-items:center;justify-content:center;gap:8px;min-height:36px;border:1px solid var(--nv-line);border-radius:9px;background:transparent;color:var(--nv-tx);font-size:13px;font-weight:600}",
      "#app>.switcher #themeBtn:hover,#app>.switcher #pinBtn:hover,#app>.switcher #logoutBtn:hover{background:var(--nv-hover)}",
      "#app>.switcher #themeBtn[hidden]+#pinBtn{flex:1}",
      "#app>.switcher #logoutBtn .nav-ic{width:16px;height:16px}",
      "#app>.frames{flex:1 1 0;min-width:0;margin-top:0}",
      "#app>.switcher :focus-visible{outline:2px solid var(--nv-ic);outline-offset:1px}",
      ".nav-collapsed #app>.switcher{flex-basis:64px;padding:14px 10px}",
      ".nav-collapsed #app>.switcher .logo,.nav-collapsed #app .nav-tx,.nav-collapsed #app>.switcher .user-chip>span:last-child{display:none}",
      ".nav-collapsed #app #navToggle{position:static;width:44px;height:36px;margin-bottom:10px}",
      ".nav-collapsed #app .seg .tab,.nav-collapsed #app #latestUsageLink{justify-content:center;padding:8px 0}",
      ".nav-collapsed #app>.switcher .user-chip{justify-content:center;margin:0 -10px;padding:12px 0 6px}",
      ".nav-collapsed #app>.switcher .nav-row{flex-direction:column}",
      ".nav-collapsed #app>.switcher .nav-row #themeBtn{flex:none;justify-content:flex-start;overflow:hidden;padding:0 0 0 13px;letter-spacing:24px}",
      ".nav-collapsed #app>.switcher .nav-row #pinBtn{padding:0}",
      "}",
      "@media screen and (max-width:700px){",
      "#app>.switcher{position:absolute;top:0;bottom:0;left:0;width:232px;z-index:60}",
      "html:not(.nav-collapsed) #app>.switcher{box-shadow:0 0 40px rgba(15,23,42,.35)}",
      ".nav-collapsed #app>.switcher{width:64px}",
      "#app>.frames{margin-left:64px}",
      "}"
    ].join("\n");
    document.head.appendChild(st);
    // Theme and passcode buttons share one row; moving them keeps their click handlers
    var theme = document.getElementById("themeBtn"), pin = document.getElementById("pinBtn");
    if (theme && pin) {
      var row = document.createElement("div");
      row.className = "nav-row";
      bar.insertBefore(row, theme);
      row.appendChild(theme);
      row.appendChild(pin);
    }
    var saved = null;
    try { saved = localStorage.getItem(NAV_COLLAPSED_KEY); } catch (e) {}
    setNavCollapsed(window.innerWidth <= 700 || (saved === null ? window.innerWidth < 1000 : saved === "1"));
    bar.addEventListener("click", function (e) {
      if (window.innerWidth <= 700 && e.target.closest && e.target.closest(".seg .tab")) setNavCollapsed(true);
    });
  }

  // The SDM page has its own Dark button; the panel follows it while that tab is open
  function syncNavTheme() {
    var dark = false;
    try {
      var tab = document.getElementById("tab-sdm"), f = document.getElementById("frame-sdm");
      dark = tab.getAttribute("aria-selected") === "true" && f.contentDocument.documentElement.classList.contains("dark");
    } catch (e) {}
    document.documentElement.classList.toggle("nav-dark", dark);
  }

  // Principal Calls: show its own menu as tabs under the page header, so there is only one side panel
  function styleCallsFrame() {
    var f = document.getElementById("frame-calls"), doc;
    try { doc = f && f.contentDocument; } catch (e) { return; }
    if (!doc || !doc.head || doc.getElementById("calls-tabs-style")) return;
    var st = doc.createElement("style");
    st.id = "calls-tabs-style";
    st.textContent = [
      "@media screen{",
      "body{grid-template-columns:minmax(0,1fr)!important;grid-template-rows:auto auto auto 1fr!important}",
      "body>header{grid-column:1!important;grid-row:1!important}",
      "body>.sidebar{grid-column:1!important;grid-row:2!important;position:static!important;height:auto!important;min-height:0!important;margin:0!important;padding:8px 16px!important;border:0!important;border-bottom:1px solid var(--g-line)!important;border-radius:0!important;box-shadow:none!important;flex-direction:row;overflow-x:auto}",
      "body>.filter-ribbon{grid-column:1!important;grid-row:3!important}",
      "body>main{grid-column:1!important;grid-row:4!important}",
      ".header-inner,.filter-inner,body>main{max-width:none!important;margin-left:0!important;margin-right:0!important}",
      ".school-warn[hidden]{display:none!important}",
      ".sidebar-brand,.sidebar-label,.sidebar-footer,.sidebar .side-icon{display:none!important}",
      ".sidebar nav{flex-direction:row!important}",
      ".sidebar nav button{width:auto!important;white-space:nowrap!important;padding:8px 14px!important}",
      ".sidebar nav button.on{box-shadow:none!important;border-color:var(--g-accent)!important}",
      "}"
    ].join("\n");
    doc.head.appendChild(st);
  }

  // Task Management: same idea, its grouped menu becomes one row of tabs under the header
  function styleTasksMenu() {
    var f = document.getElementById("frame-tasks"), doc;
    try { doc = f && f.contentDocument; } catch (e) { return; }
    if (!doc || !doc.head || !doc.getElementById("tasks-overrides-style") || doc.getElementById("tasks-tabs-style")) return;
    var st = doc.createElement("style");
    st.id = "tasks-tabs-style";
    st.textContent = [
      "@media screen{",
      "body{grid-template-columns:minmax(0,1fr)!important;grid-template-rows:auto auto 1fr!important}",
      "body>header.topbar{grid-column:1!important;grid-row:1!important}",
      "body>main.container{grid-column:1!important;grid-row:3!important;width:100%!important;max-width:none!important;margin:0!important}",
      "aside.sidebar{grid-column:1!important;grid-row:2!important;position:sticky!important;top:var(--tabs-top,63px)!important;z-index:9!important;display:block!important;width:auto!important;height:auto!important;min-height:0!important;margin:0!important;padding:8px 18px!important;border:0!important;border-bottom:1px solid var(--g-line)!important;border-radius:0!important;box-shadow:none!important;overflow-x:auto!important;scrollbar-width:none}",
      "#overview,#metrics,#teamSummary,#hoursChart,#taskPanel,.ta-side{scroll-margin-top:calc(var(--tabs-top,63px) + 66px)!important}",
      "aside.sidebar::-webkit-scrollbar{display:none}",
      "aside.sidebar .side-nav,aside.sidebar .exec-nav-group{display:flex!important;flex-direction:row!important;align-items:center!important;gap:4px!important;width:max-content!important}",
      "aside.sidebar .exec-nav-group-title,aside.sidebar .sidebar-footer{display:none!important}",
      "aside.sidebar .side-link{width:auto!important;white-space:nowrap!important;padding:8px 13px!important}",
      "aside.sidebar .side-link .side-count:not([hidden]){margin-left:2px!important}",
      "}"
    ].join("\n");
    doc.head.appendChild(st);
    // The menu stays just under the header while scrolling, whatever the header's height
    var win = f.contentWindow, head = doc.querySelector("body>header.topbar"), menu = doc.querySelector("aside.sidebar");
    var place = function () { if (head && head.offsetHeight) doc.documentElement.style.setProperty("--tabs-top", head.offsetHeight + "px"); };
    place();
    if (head && win.ResizeObserver) new win.ResizeObserver(place).observe(head);
    // Clicking a tab opens that section from its top (clicks made by the page itself keep their own position)
    if (menu) menu.addEventListener("click", function (e) {
      if (e.isTrusted && e.target.closest(".side-link")) win.scrollTo(0, 0);
    });
  }

  // Task entry tables: hide Remarks and Result. Remarks reappears if an old draft already holds text in it,
  // and a row that fails to save is marked red, because Result was the only place that showed it.
  function trimTaskEntry() {
    var f = document.getElementById("frame-tasks"), doc;
    try { doc = f && f.contentDocument; } catch (e) { return; }
    if (!doc || !doc.head || !doc.getElementById("bulkTaskRows") || doc.getElementById("tasks-entry-style")) return;
    var css = [];
    [["bulkTaskRows", 10, 12], ["inlineBulkRows", 9, 10]].forEach(function (t) {
      var table = "table:has(> #" + t[0] + ")";
      var noText = table + ":not(:has([data-field=\"remarks\"]:not(:placeholder-shown)))";
      css.push(noText + " tr > :nth-child(" + t[1] + ")," + table + " tr > :nth-child(" + t[2] + "){display:none!important}");
      var body = doc.getElementById(t[0]);
      if (!body) return;
      new MutationObserver(function () {
        body.querySelectorAll("tr[data-school]").forEach(function (row) {
          var r = row.querySelector(".bulk-result");
          row.classList.toggle("bulk-row-failed", !!r && r.textContent.trim() === "Failed");
        });
      }).observe(body, { childList: true, subtree: true, characterData: true });
    });
    css.push("tr.bulk-row-failed > td{background:rgba(225,29,72,.10)!important}");
    css.push("tr.bulk-row-failed > .bulk-school::after{content:\"Not saved. Try again.\";display:block;margin-top:4px;color:#e11d48;font-size:11px;font-weight:700}");
    // Slightly larger entry window and text (original text was 11px)
    var G = "#bulkTaskDialog .bulk-task-grid ";
    css.push(
      "#bulkTaskDialog{width:min(1540px,calc(100% - 28px))!important;max-width:none!important}",
      "#bulkTaskDialog .dialog-head p,#bulkTaskDialog .bulk-task-help,#bulkTaskDialog .support-note{font-size:13px!important}",
      "#bulkTaskDialog .bulk-task-controls select,#bulkTaskDialog .bulk-task-controls input{font-size:13.5px!important;min-height:38px!important}",
      "#bulkTaskDialog .bulk-task-grid-wrap{max-height:max(260px,calc(100vh - 320px))!important}",
      G + "th{font-size:10.5px!important}",
      G + "td{padding:7px 5px!important}",
      G + ".bulk-school{font-size:12.5px!important;line-height:1.35!important;min-width:220px!important}",
      G + "input," + G + "select," + G + "textarea{font-size:12.5px!important;min-height:36px!important;padding:7px 9px!important}",
      G + "textarea{min-width:170px!important;height:44px;min-height:44px!important;line-height:1.35!important}",
      G + "[data-field=\"task\"]{min-width:230px!important}",
      G + "[data-field=\"priority\"]{min-width:98px!important}",
      G + "[data-field=\"status\"]{min-width:112px!important}",
      G + "input[type=\"date\"]{min-width:126px!important}",
      G + ".bulk-add-task," + G + ".bulk-remove-task," + G + ".bulk-sub{font-size:11px!important}"
    );
    var st = doc.createElement("style");
    st.id = "tasks-entry-style";
    st.textContent = css.join("\n");
    doc.head.appendChild(st);
  }

  // Task Management un-hides the Support report on every data refresh. Keep it on its own tab only.
  function keepSupportOnItsTab() {
    var f = document.getElementById("frame-tasks"), doc;
    try { doc = f && f.contentDocument; } catch (e) { return; }
    var page = doc && doc.getElementById("page-support");
    if (!page || page.getAttribute("data-tab-guard")) return;
    page.setAttribute("data-tab-guard", "1");
    var check = function () {
      var active = doc.querySelector(".side-link.active");
      if (!page.hidden && active && active.getAttribute("data-page") !== "support") page.hidden = true;
    };
    new MutationObserver(check).observe(page, { attributes: true, attributeFilter: ["hidden"] });
    check();
  }

  // Task Management > Analytics: summary-first page. Reads the app's own task list and filters, never writes anything.
  function buildTaskAnalytics(win, doc) {
    var page = doc && doc.getElementById("page-analytics");
    if (!page || !win.__getTasksState || doc.getElementById("ta-root")) return;
    var BY = [["tasks", "Tasks", "Number of tasks"], ["time", "Time", "Hours logged"], ["per", "Time per task", "Average minutes per task"]];
    var MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    var DAY = 86400000, by = "tasks", open = "", filterCsm = null, last = null, queued = false;

    var st = doc.createElement("style");
    st.id = "ta-style";
    st.textContent = [
      "#page-analytics>.charts-grid,#page-analytics>.analytics-trend{display:none!important}",
      "#ta-root{--c:#fff;--e:#e6e0f0;--l:#eeeaf5;--i:#1c1830;--m:#5d5a72;--s:#f3f0fa;--k:#5b3fd6;--ok:#0fa58e;--ok2:#3fcfb4;--wait:#f5a524;--wait2:#ffc861;--go:#7c5cff;--go2:#a893ff;--red:#f0605f;--red2:#ff938a;--sky:#2b9be6;--sky2:#7cc9f8;--sh:0 8px 24px rgba(60,40,110,.08);display:flex;flex-direction:column;gap:18px;margin:6px 0 18px;color:var(--i);font:400 14px/1.45 Inter,system-ui,-apple-system,'Segoe UI',sans-serif}",
      "html[data-glass=dark] #ta-root{--c:#171c29;--e:#2b3246;--l:#262d3e;--i:#f3f4fb;--m:#aab3c9;--s:#222a3c;--k:#b9a8ff;--sh:none;background:#0f141d;border-radius:18px;padding:18px}",
      "#ta-root *{box-sizing:border-box;letter-spacing:normal}",
      "#ta-root h2,#ta-root h3{margin:0;color:var(--i);font-family:inherit;text-transform:none}",
      "#ta-root button{font-family:inherit;color:inherit;cursor:pointer}#ta-root button:focus-visible{outline:2px solid var(--k);outline-offset:2px}",
      "#ta-root .ta-card,#ta-root .ta-hero,#ta-root .ta-stat{border:1px solid var(--e);border-radius:18px;box-shadow:var(--sh);min-width:0}",
      "#ta-root .ta-card{background:var(--c);padding:22px}#ta-root .ta-card h3{font-size:17px;line-height:1.35;font-weight:700}",
      "#ta-root .ta-note{color:var(--m);font-size:13px}",
      "#ta-root .ta-hero{display:flex;align-items:center;justify-content:space-between;gap:24px;padding:22px 26px;background:linear-gradient(110deg,#e9e2ff 0%,#dff1ff 52%,#d9f7ee 100%)}",
      "html[data-glass=dark] #ta-root .ta-hero{background:linear-gradient(110deg,#2c2352 0%,#17324a 52%,#12403a 100%)}",
      "#ta-root .ta-h{font-size:27px;line-height:1.25;font-weight:750;letter-spacing:-.02em;max-width:820px;text-wrap:balance}",
      "#ta-root .ta-sub{margin:7px 0 0;color:var(--m);font-size:14.5px}html[data-glass=dark] #ta-root .ta-sub{color:#c9d2e6}",
      "#ta-root .ta-ring{position:relative;flex:0 0 112px;width:112px;height:112px;display:grid;place-items:center;text-align:center}#ta-root .ta-ring svg{position:absolute;inset:0;transform:rotate(-90deg)}",
      "#ta-root .ta-ring circle{fill:none;stroke-width:10}#ta-root .ta-ring .a{stroke:var(--wait)}#ta-root .ta-ring.none .a{stroke:var(--e)}#ta-root .ta-ring .b{stroke:var(--ok);stroke-linecap:round;transition:stroke-dashoffset 1s cubic-bezier(.3,.8,.3,1)}",
      "#ta-root .ta-ring b{display:block;font-size:19px;line-height:1.15;font-weight:750}#ta-root .ta-ring span{font-size:12px}",
      "#ta-root .ta-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px}@media(max-width:1000px){#ta-root .ta-stats{grid-template-columns:1fr 1fr}}",
      "#ta-root .ta-stat{--t:#fff4dd;--q:#a35f00;display:flex;gap:14px;align-items:flex-start;padding:18px 20px;background:linear-gradient(135deg,var(--t),var(--c) 130%)}",
      "#ta-root .ta-stat:nth-child(2){--t:#dcf7ef;--q:#0a7564}#ta-root .ta-stat:nth-child(3){--t:#e0f1ff;--q:#1267a8}#ta-root .ta-stat:nth-child(4){--t:#ffe5e6;--q:#b83240}",
      "html[data-glass=dark] #ta-root .ta-stat{--t:#3b2e14;--q:#ffc861}html[data-glass=dark] #ta-root .ta-stat:nth-child(2){--t:#12392f;--q:#5fe0c6}html[data-glass=dark] #ta-root .ta-stat:nth-child(3){--t:#143450;--q:#8fd0fa}html[data-glass=dark] #ta-root .ta-stat:nth-child(4){--t:#43202a;--q:#ff9d9d}",
      "#ta-root .ta-ico{flex:0 0 42px;width:42px;height:42px;border-radius:13px;display:grid;place-items:center;background:var(--c);color:var(--q)}",
      "#ta-root .ta-ico svg{width:21px;height:21px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}",
      "#ta-root .ta-stat div div{font-weight:600;color:var(--q)}#ta-root .ta-stat b{display:block;font-size:31px;line-height:1.3;font-weight:750;letter-spacing:-.02em}",
      "#ta-root .ta-two{display:grid;grid-template-columns:minmax(0,2fr) minmax(300px,1fr);gap:18px}@media(max-width:1000px){#ta-root .ta-two{grid-template-columns:minmax(0,1fr)}}",
      "#ta-root .ta-top{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;margin-bottom:12px}",
      "#ta-root .ta-tabs{display:flex;gap:4px;padding:4px;border-radius:12px;background:var(--s)}",
      "#ta-root .ta-tabs button{min-height:40px;padding:0 15px;border:0;border-radius:9px;background:transparent;color:var(--m);font-size:13px;font-weight:650}",
      "#ta-root .ta-tabs button[aria-pressed=true]{background:#5b3fd6;color:#fff}",
      "#ta-root .ta-key{display:flex;flex-wrap:wrap;gap:6px 16px;font-size:12.5px;color:var(--m);min-height:19px}#ta-root .ta-key span{display:flex;align-items:center;gap:6px}#ta-root .ta-key i{width:10px;height:10px;border-radius:3px}#ta-root .ta-key i.ln{width:18px;height:0;border-top:2.5px solid;border-radius:0}",
      "#ta-root .ta-scroll{overflow-x:auto;overflow-y:hidden}",
      "#ta-root .ta-plot{position:relative;height:300px;margin-top:8px}",
      "#ta-root .ta-lines,#ta-root .ta-cols{position:absolute;left:38px;right:0;top:0;bottom:0}",
      "#ta-root .ta-lines div{position:absolute;left:0;right:0;height:1px;background:var(--l)}#ta-root .ta-lines span{position:absolute;right:calc(100% + 8px);top:-8px;font-size:11px;line-height:16px;color:var(--m);font-variant-numeric:tabular-nums}",
      "#ta-root .ta-avg{position:absolute;left:38px;right:0;bottom:26px;border-top:2px dashed var(--k);opacity:.75;transition:transform .75s cubic-bezier(.4,0,.2,1)}",
      "#ta-root .ta-avg span{position:absolute;right:0;bottom:5px;padding:2px 9px;border-radius:99px;background:var(--k);color:var(--c);font-size:12px;font-weight:650;white-space:nowrap}",
      "#ta-root .ta-row,#ta-root .ta-w{position:absolute;top:0;bottom:0;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;padding:0;border:0;border-radius:10px;background:transparent;transition:left .75s cubic-bezier(.4,0,.2,1),opacity .3s}",
      "#ta-root .ta-row:hover,#ta-root .ta-w:hover{background:linear-gradient(transparent,var(--s))}",
      "#ta-root .ta-val{font-size:13px;font-weight:700;line-height:18px;font-variant-numeric:tabular-nums}#ta-root .ta-row .ta-val,#ta-root .ta-w .ta-val{padding:0 5px;margin-bottom:2px;border-radius:6px;background:var(--c)}",
      "#ta-root .ta-bar{display:flex;flex-direction:column;justify-content:flex-end;width:min(46px,62%);border-radius:9px 9px 3px 3px;overflow:hidden;transition:height .75s cubic-bezier(.4,0,.2,1)}",
      "#ta-root .ta-bar i{display:block;flex:0 0 auto;transition:height .75s cubic-bezier(.4,0,.2,1)}",
      "#ta-root .ok{background:linear-gradient(180deg,var(--ok2),var(--ok))}#ta-root .wait{background:linear-gradient(180deg,var(--wait2),var(--wait))}#ta-root .go{background:linear-gradient(180deg,var(--go2),var(--go))}#ta-root .red{background:linear-gradient(180deg,var(--red2),var(--red))}#ta-root .sky{background:linear-gradient(180deg,var(--sky2),var(--sky))}#ta-root .grey{background:#b9b4cb}",
      "#ta-root .ta-name{height:26px;line-height:26px;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:13px;font-weight:600}",
      "#ta-root .ta-row:hover .ta-name{color:var(--k);text-decoration:underline;text-underline-offset:3px}",
      "#ta-root .ta-pick .ta-row:not([aria-pressed=true]) .ta-bar{opacity:.38}#ta-root .ta-pick .ta-row[aria-pressed=true] .ta-name{color:var(--k);font-weight:750}",
      "#ta-root .ta-look>div{display:flex;gap:12px;align-items:flex-start;padding:11px 0;border-bottom:1px solid var(--l)}#ta-root .ta-look>div:last-child{border:0;padding-bottom:0}",
      "#ta-root .ta-look b{display:block;font-weight:650}#ta-root .ta-look p{margin:0;color:var(--m)}",
      "#ta-root .ta-look .ta-ico{flex-basis:36px;width:36px;height:36px;border-radius:11px;background:var(--t);color:var(--q)}#ta-root .ta-look .ta-ico svg{width:18px;height:18px}",
      "#ta-root .c0{--t:#e9e2ff;--q:#5b3fd6}#ta-root .c1{--t:#d9f5ec;--q:#0a7564}#ta-root .c2{--t:#e0f1ff;--q:#1267a8}#ta-root .c3{--t:#fff0d2;--q:#a35f00}#ta-root .c4{--t:#ffe5e6;--q:#b83240}#ta-root .c5{--t:#eeecf4;--q:#5d5a72}",
      "html[data-glass=dark] #ta-root .ta-look .ta-ico{background:var(--s);color:var(--i)}",
      "#ta-root .ta-btn{min-height:40px;padding:0 15px;border:1px solid var(--e);border-radius:11px;background:var(--c);font-size:13px;font-weight:650}#ta-root .ta-btn:hover{background:var(--s)}#ta-root .ta-btn.main{background:#5b3fd6;border-color:#5b3fd6;color:#fff}#ta-root .ta-btn.main:hover{background:#4a31b8}",
      "#ta-root .ta-ava{flex:0 0 42px;width:42px;height:42px;border-radius:50%;display:grid;place-items:center;background:linear-gradient(135deg,#7c5cff,#2b9be6);color:#fff;font-size:17px;font-weight:700}",
      "#ta-root .ta-cmp{margin-top:15px}#ta-root .ta-cmp>b{display:block;margin-bottom:6px;font-weight:650}",
      "#ta-root .ta-cmp>div{display:grid;grid-template-columns:76px minmax(0,1fr) 62px;gap:10px;align-items:center;font-size:13px;margin-bottom:5px}#ta-root .ta-cmp>div>span:first-child{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#ta-root .ta-cmp>div>i{display:block;height:13px;border-radius:0 7px 7px 0}#ta-root .ta-cmp .ta-val{text-align:right}#ta-root .ta-team{color:var(--m)}",
      "#ta-root .ta-sch{margin:4px 0 0;padding:0;list-style:none}#ta-root .ta-sch li{display:flex;justify-content:space-between;gap:12px;padding:4px 0;font-size:13px}#ta-root .ta-sch li span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
      "#ta-root .ta-w .ta-val{margin-bottom:9px;font-size:12.5px;background:transparent}#ta-root .ta-w .ta-bar{width:min(40px,58%)}#ta-root .ta-w small{height:26px;line-height:26px;font-size:11.5px;color:var(--m);white-space:nowrap}",
      "#ta-root .ta-w u{position:absolute;left:50%;width:10px;height:10px;margin:0 0 -5px -5px;border-radius:50%;background:var(--c);border:2.5px solid var(--k)}",
      "#ta-root .ta-curve{position:absolute;left:38px;right:0;bottom:26px;width:calc(100% - 38px);overflow:visible;pointer-events:none}#ta-root .ta-curve .l{fill:none;stroke:var(--k);stroke-width:2.5;vector-effect:non-scaling-stroke;stroke-linejoin:round}#ta-root .ta-curve .f{fill:url(#taFill)}#ta-root .ta-curve stop{stop-color:var(--k)}",
      "#ta-root .tt-wrap{overflow-x:auto;margin-top:12px;border:1px solid var(--e);border-radius:14px}",
      "#ta-root .tt{width:100%;border-collapse:separate;border-spacing:0;font-size:13.5px;margin:0}",
      "#ta-root .tt :is(th,td){padding:7px 10px;border:0;border-bottom:1px solid var(--l);text-align:center;white-space:nowrap;background:var(--c);color:var(--i)}#ta-root .tt tr:last-child>*{border-bottom:0}",
      "#ta-root .tt thead th{background:var(--s);color:var(--m);font-size:12.5px;font-weight:650;text-transform:none}",
      "#ta-root .tt :is(th,td):first-child{position:sticky;left:0;z-index:1;text-align:left;border-right:1px solid var(--l)}",
      "#ta-root .tt small{display:block;font-size:11.5px;line-height:1.3;font-weight:400;color:var(--m)}#ta-root .tt td b{font-weight:700;font-variant-numeric:tabular-nums}",
      "#ta-root .tt button{padding:2px 0;border:0;background:none;color:var(--i);font-size:13.5px;font-weight:650;text-align:left;white-space:normal;min-width:150px}#ta-root .tt button:hover{color:var(--k);text-decoration:underline;text-underline-offset:3px}",
      "#ta-root .tt .who{text-align:left}#ta-root .tt .who b{display:block}#ta-root .tt .hi{background:#ffe9cf}#ta-root .tt .hi2{background:#ffd3c9}#ta-root .tt .lo{background:#d8f5ea}#ta-root .tt .few b{color:var(--m);font-weight:500}#ta-root .tt .all{background:var(--s)}#ta-root .tt .nil{color:var(--m)}",
      "html[data-glass=dark] #ta-root .tt .hi{background:#46351a}html[data-glass=dark] #ta-root .tt .hi2{background:#542a2a}html[data-glass=dark] #ta-root .tt .lo{background:#153f35}",
      "#ta-root .tt-gap{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px;margin-top:12px}#ta-root .tt-gap>div{padding:10px 14px;border-radius:13px;background:var(--s)}#ta-root .tt-gap b{display:block;font-weight:650}",
      "#ta-root .tt-gap .top{background:#ffe5e1}#ta-root .tt-gap .low{background:#dcf7ef}html[data-glass=dark] #ta-root .tt-gap .top{background:#43202a}html[data-glass=dark] #ta-root .tt-gap .low{background:#12392f}#ta-root .tt-gap em{display:block;font-style:normal;font-size:12.5px;font-weight:650;color:#b83240}#ta-root .tt-gap .low em{color:#0a7564}#ta-root .tt-gap .gap em{color:var(--k)}html[data-glass=dark] #ta-root .tt-gap .top em{color:#ff9d9d}html[data-glass=dark] #ta-root .tt-gap .low em{color:#5fe0c6}",
      "#ta-root .tr{margin:18px 0 20px}#ta-root .tr h4{margin:0 0 6px;font-size:15px;font-weight:700;color:var(--i)}",
      "#ta-root .tr-r{display:grid;grid-template-columns:190px 118px minmax(0,1fr) 118px;gap:0 14px;align-items:center;min-height:36px;border-bottom:1px solid var(--l);font-size:13px}#ta-root .tr-r>b{font-weight:650}#ta-root .tr-r .l{text-align:right}#ta-root .tr-r .l,#ta-root .tr-r .h{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#ta-root .tr-r .none{grid-column:2/-1;color:var(--m)}",
      "#ta-root .tr-t{position:relative;height:36px}#ta-root .tr-t>*{position:absolute;top:50%}#ta-root .tr-t .bar{height:8px;margin-top:-4px;border-radius:8px;background:linear-gradient(90deg,var(--ok2),var(--wait2),var(--red2))}#ta-root .tr-t .d{width:14px;height:14px;margin:-7px 0 0 -7px;border-radius:50%;border:2px solid var(--c)}#ta-root .tr-t .tm{width:3px;height:22px;margin:-11px 0 0 -1.5px;border-radius:3px;background:var(--i);box-shadow:0 0 0 2px var(--c)}#ta-root .tr-t .me{width:14px;height:14px;margin:-7px 0 0 -7px;border-radius:4px;background:var(--k);border:2px solid var(--c)}",
      "#ta-root .tr-x{border:0;min-height:22px;color:var(--m);font-size:11.5px}#ta-root .tr-x .tr-t{height:20px}#ta-root .tr-x .tr-t span{transform:translate(-50%,-50%);white-space:nowrap}",
      "@media(max-width:700px){#ta-root .tr-r{grid-template-columns:1fr 1fr;padding:8px 0}#ta-root .tr-r>b,#ta-root .tr-r .none{grid-column:1/-1}#ta-root .tr-r .tr-t{grid-column:1/-1;grid-row:3;height:28px;margin:0 8px}#ta-root .tr-r .l{text-align:left}#ta-root .tr-r .h{text-align:right}#ta-root .tr-x{display:none}}",
      "#ta-root .tt-det{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:8px 28px;margin-top:14px;padding:16px 18px;border-radius:14px;background:var(--s)}#ta-root .tt-det>div{min-width:0}#ta-root .tt-det h4{margin:0 0 6px;font-size:14px;font-weight:700;color:var(--i)}",
      "#ta-root .tt-b{display:grid;grid-template-columns:84px minmax(0,1fr) 132px;gap:10px;align-items:center;min-height:28px;font-size:13px}#ta-root .tt-b i{display:block;height:12px;border-radius:0 7px 7px 0}#ta-root .tt-b span:last-child{text-align:right}",
      "#ta-root .tt-ex{margin:0;padding:0;list-style:none}#ta-root .tt-ex li{padding:6px 0;border-bottom:1px solid var(--e);font-size:13px;overflow-wrap:anywhere}#ta-root .tt-ex li:last-child{border:0}",
      "@media(max-width:600px){#ta-root .ta-hero{flex-direction:column;align-items:flex-start;padding:18px}#ta-root .ta-h{font-size:22px}#ta-root .ta-stats{gap:10px}#ta-root .ta-stat{flex-direction:column;gap:8px;padding:14px}#ta-root .ta-stat b{font-size:25px}#ta-root .ta-card{padding:18px 14px}#ta-root .ta-tabs button{padding:0 10px}#ta-root .tt button{min-width:92px;font-size:12.5px}#ta-root .tt-det{padding:14px 12px}#ta-root .tt-b{grid-template-columns:62px minmax(0,1fr) 118px;gap:8px}#ta-root .tt :is(th,td){padding:7px 8px}}",
      "@media(min-width:701px){#ta-root{gap:14px}#ta-root .ta-hero{padding:11px 20px}#ta-root .ta-h{font-size:20px}#ta-root .ta-sub{margin-top:2px;font-size:13.5px}#ta-root .ta-ring{flex:none;width:auto;height:58px;grid-template-columns:58px auto;column-gap:11px;text-align:left}#ta-root .ta-ring svg{position:static;width:58px;height:58px}#ta-root .ta-ring circle{stroke-width:13}#ta-root .ta-ring b{font-size:18px}#ta-root .ta-stats{gap:12px}#ta-root .ta-stat{gap:11px;padding:11px 14px 10px;border-radius:15px}#ta-root .ta-stat .ta-ico{flex-basis:34px;width:34px;height:34px;border-radius:11px}#ta-root .ta-stat .ta-ico svg{width:18px;height:18px}#ta-root .ta-stat div div{font-size:13px}#ta-root .ta-stat b{font-size:23px;line-height:1.25}#ta-root .ta-stat .ta-note{font-size:12px}}",
      "@media(min-width:701px){#ta-root{gap:11px;margin-top:0}#ta-root .ta-hero{padding:7px 18px}#ta-root .ta-hero>div:first-child{display:flex;flex-wrap:wrap;align-items:baseline;gap:0 14px}#ta-root .ta-h{font-size:18px}#ta-root .ta-sub{margin:0;font-size:13px}#ta-root .ta-ring{height:42px;grid-template-columns:42px auto;column-gap:9px}#ta-root .ta-ring svg{width:42px;height:42px}#ta-root .ta-ring circle{stroke-width:15}#ta-root .ta-ring .b{stroke-linecap:butt}#ta-root .ta-ring b{font-size:16px}#ta-root .ta-ring span{font-size:11.5px}#ta-root .ta-stats{gap:10px}#ta-root .ta-stat{padding:8px 12px}#ta-root .ta-stat>div{min-width:0}#ta-root .ta-stat b{font-size:21px;line-height:1.2}#ta-root .ta-stat .ta-note{display:block;line-height:1.35}#ta-root .ta-card:not(.ta-stats){padding:17px 20px}}",
      "#page-analytics .analytics-bar-fill{display:block;background:linear-gradient(90deg,#7c5cff,#2b9be6)!important}",
      "@media(prefers-reduced-motion:no-preference){#ta-root.ta-in .ta-plot .ta-bar{animation:taUp .75s cubic-bezier(.22,.9,.3,1) backwards;animation-delay:calc(var(--n)*28ms)}#ta-root.ta-in .ta-curve{animation:taDraw 1.2s ease .35s backwards}#ta-root.ta-in .ta-w u{animation:taPop .3s ease backwards;animation-delay:calc(var(--n)*50ms + 400ms)}#ta-root.ta-in .ta-ring .b{animation:taRing 1.1s ease backwards}}",
      "@keyframes taUp{from{height:0}}@keyframes taDraw{from{clip-path:inset(-20px 100% -20px 0)}to{clip-path:inset(-20px 0 -20px 0)}}@keyframes taPop{from{transform:scale(0)}}@keyframes taRing{from{stroke-dashoffset:290}}",
      "@media(prefers-reduced-motion:reduce){#ta-root *{transition:none!important}}",
      // Boxes that open their list of tasks, and the list itself
      "#ta-root .tt td.pick{padding:0}#ta-root .tt .tb{display:block;width:100%;min-width:0;padding:7px 10px;text-align:center;white-space:nowrap;font-weight:400;line-height:1.35}#ta-root .tt .who .tb{text-align:left}#ta-root .tt .tb:hover{color:inherit;text-decoration:none;box-shadow:inset 0 0 0 2px var(--k)}#ta-root .tt .tb:hover small{color:var(--k);text-decoration:underline;text-underline-offset:2px}#ta-root .tt .tb:focus-visible{outline-offset:-2px}",
      "#ta-fly{--c:#fff;--e:#e6e0f0;--i:#1c1830;--m:#5d5a72;--s:#f3f0fa;--k:#5b3fd6;position:fixed;inset:0;z-index:9000;color:var(--i);font:400 14px/1.45 Inter,system-ui,-apple-system,'Segoe UI',sans-serif}html[data-glass=dark] #ta-fly{--c:#171c29;--e:#2b3246;--i:#f3f4fb;--m:#aab3c9;--s:#222a3c;--k:#b9a8ff;color-scheme:dark}#ta-fly *{box-sizing:border-box;letter-spacing:normal}",
      "#ta-fly .fs{position:absolute;inset:0;background:rgba(24,14,42,.45)}#ta-fly .fp{position:absolute;top:0;right:0;bottom:0;display:flex;flex-direction:column;width:min(620px,100%);background:var(--c);box-shadow:-18px 0 50px rgba(20,10,45,.28)}",
      "#ta-fly .fh{display:flex;align-items:flex-start;justify-content:space-between;gap:14px;padding:16px 20px;background:linear-gradient(100deg,#271538,#41215e);color:#fff}#ta-fly .fh h2{margin:0;font:700 18px/1.3 inherit;font-family:inherit;color:#fff;text-transform:none}#ta-fly .fh p{margin:3px 0 0;font-size:13.5px;color:#dccfec}",
      "#ta-fly button,#ta-fly :is(input,select){min-height:38px;padding:0 13px;border:1px solid var(--e);border-radius:10px;background:var(--c);color:var(--i);font:600 13px/1.3 inherit;font-family:inherit}#ta-fly button{cursor:pointer}#ta-fly button:hover{border-color:var(--k)}#ta-fly .fh button{flex:none;border-color:#6d5488;background:#4a2f66;color:#fff}#ta-fly :is(button,input,select,summary):focus-visible{outline:2px solid #7c5cff;outline-offset:2px}",
      "#ta-fly .ft{display:flex;flex-wrap:wrap;gap:8px;padding:12px 20px;border-bottom:1px solid var(--e)}#ta-fly .ft input{flex:1 1 170px;min-width:0;font-weight:400}#ta-fly .fb{flex:1;overflow:auto;padding:4px 20px 22px}#ta-fly .fn{margin:10px 0 4px;font-size:13px;color:var(--m)}#ta-fly .fb>button{margin-top:14px}",
      "#ta-fly details{border-bottom:1px solid var(--e)}#ta-fly summary{display:grid;grid-template-columns:86px minmax(0,1fr) auto;gap:12px;align-items:start;padding:11px 0;cursor:pointer;list-style:none}#ta-fly summary::-webkit-details-marker{display:none}#ta-fly summary:hover .fx{color:var(--k)}#ta-fly summary>b{font-size:14.5px;font-weight:700;white-space:nowrap;font-variant-numeric:tabular-nums}#ta-fly .fx{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;font-weight:600;overflow-wrap:anywhere}#ta-fly details[open] .fx{display:block;white-space:pre-line}#ta-fly .fm{margin-top:2px;font-size:12.5px;color:var(--m)}",
      "#ta-fly .fg{padding:3px 9px;border-radius:99px;background:#fff0d2;color:#8a5200;font-size:12px;font-weight:650;white-space:nowrap}#ta-fly .fg.d{background:#d9f5ec;color:#0a6a5b}#ta-fly .fg.p{background:#e9e2ff;color:#4a31b8}html[data-glass=dark] #ta-fly .fg{background:#3b2e14;color:#ffc861}html[data-glass=dark] #ta-fly .fg.d{background:#12392f;color:#5fe0c6}html[data-glass=dark] #ta-fly .fg.p{background:#2c2352;color:#c9bcff}",
      "#ta-fly dl{display:grid;grid-template-columns:110px minmax(0,1fr);gap:5px 12px;margin:0 0 14px;padding:12px 14px;border-radius:12px;background:var(--s);font-size:13px}#ta-fly dt{color:var(--m)}#ta-fly dd{margin:0;overflow-wrap:anywhere;white-space:pre-line}",
      "@media(max-width:520px){#ta-fly :is(.fh,.ft,.fb){padding-left:14px;padding-right:14px}#ta-fly summary{grid-template-columns:82px minmax(0,1fr)}#ta-fly .fg{grid-column:2;justify-self:start}}",
      "@media(prefers-reduced-motion:no-preference){@keyframes taFly{from{transform:translateX(40px);opacity:0}}@keyframes taShade{from{opacity:0}}#ta-fly .fp{animation:taFly .24s cubic-bezier(.2,.8,.2,1)}#ta-fly .fs{animation:taShade .2s ease}}"
    ].join("\n");
    doc.head.appendChild(st);

    var root = doc.createElement("div");
    root.id = "ta-root";
    root.innerHTML =
      '<div class="ta-hero"><div><h2 class="ta-h"></h2><p class="ta-sub"></p></div><div class="ta-ring"><svg viewBox="0 0 112 112" aria-hidden="true"><circle class="a" cx="56" cy="56" r="46"></circle><circle class="b" cx="56" cy="56" r="46" stroke-dasharray="289.03"></circle></svg><div><b></b><span>completed</span></div></div></div>' +
      '<div class="ta-stats"></div>' +
      '<div class="ta-two"><div class="ta-card"><div class="ta-top"><div><h3 class="ta-rt"></h3><div class="ta-note ta-by"></div></div><div class="ta-tabs" role="group" aria-label="Compare CSMs by">' +
      BY.map(function (b) { return '<button type="button" data-by="' + b[0] + '">' + b[1] + "</button>"; }).join("") +
      '</div></div><div class="ta-key ta-rk"></div><div class="ta-scroll"><div class="ta-plot ta-rank"><div class="ta-lines"></div><div class="ta-avg"><span></span></div><div class="ta-cols"></div></div></div><div class="ta-note ta-foot" style="margin-top:8px"></div></div>' +
      '<div class="ta-card ta-side" aria-live="polite"></div></div>' +
      '<div class="ta-card"><div class="ta-top" style="margin-bottom:6px"><div><h3 class="ta-wt"></h3><div class="ta-note ta-wn"></div></div><div class="ta-key"><span><i class="ok"></i>Completed</span><span><i class="wait"></i>Pending</span><span><i class="go"></i>In progress</span><span><i class="ln" style="color:var(--k)"></i>Total</span></div></div><div class="ta-scroll"><div class="ta-plot ta-weeks"></div></div></div>' +
      '<div class="ta-card ta-types"></div>';
    page.insertBefore(root, page.firstChild);
    var q = function (s) { return root.querySelector(s); };
    var val = function (id) { var e = doc.getElementById(id); return e ? String(e.value || "").trim() : ""; };
    var esc = function (v) { return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
    var n0 = function (v) { return Math.round(v).toLocaleString("en-IN"); };
    var plural = function (n, w) { return n0(n) + " " + w + (n === 1 ? "" : "s"); };
    var isDate = function (s) { return /^\d{4}-\d{2}-\d{2}$/.test(s || "") && !isNaN(Date.parse(s)); };
    var ms = function (s) { return Date.parse(s + "T00:00:00Z"); };
    var iso = function (t) { return new Date(t).toISOString().slice(0, 10); };
    var dm = function (s) { return +s.slice(8) + " " + MON[+s.slice(5, 7) - 1]; };
    var dmy = function (s) { return dm(s) + " " + s.slice(0, 4); };
    var today = function () { var d = new Date(); return iso(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); };
    // Same rule as the app: 1.30 means 1 hour 30 minutes
    var mins = function (v) {
      var m = /^(\d{1,4})(?:([.:])(\d{1,2}))?$/.exec(String(v == null ? "" : v).trim());
      if (!m) return null;
      var x = m[3] || "", t = +m[1] * 60 + (m[2] === "." && x.length === 1 ? +x * 10 : +(x || 0));
      return t <= 60000 ? t : null;
    };
    var H = 236; // drawing height of the bars; the rest of the plot is for labels
    var ico = function (d) { return '<span class="ta-ico"><svg viewBox="0 0 24 24" aria-hidden="true">' + d + "</svg></span>"; };
    var IC = { open: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', done: '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.7 2.7L16 9.5"/>', time: '<path d="M12 8v5l3 2M9 2h6M12 5a8 8 0 100 16 8 8 0 000-16z"/>', late: '<path d="M6 3v18M6 4h12l-3 4 3 4H6"/>', fast: '<path d="M13 2L5 13h6l-1 9 8-12h-6z"/>', few: '<path d="M5 20v-5M12 20V9M19 20V4"/>', list: '<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>', down: '<path d="M3 7l7 7 4-4 7 7M21 11v6h-6"/>', up: '<path d="M3 17l7-7 4 4 7-7M21 13V7h-6"/>', who: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>' };
    var scale = function (max) {
      var raw = (max || 1) / 4, p = Math.pow(10, Math.floor(Math.log(raw) / Math.LN10)), s = [1, 2, 2.5, 5, 10].map(function (k) { return k * p; }).filter(function (k) { return k >= raw - 1e-9; })[0];
      s = Math.max(1, Math.ceil(s)); return { step: s, top: s * Math.ceil((max || 1) / s) };
    };
    var grid = function (sc) { var h = ""; for (var v = 0; v <= sc.top; v += sc.step) h += '<div style="bottom:' + (26 + v / sc.top * H) + 'px"><span>' + n0(v) + "</span></div>"; return h; };
    // Smooth line that never rises above the real values
    var curve = function (pts) {
      var n = pts.length, d = [], m = [], i, o = "M" + pts[0][0] + "," + pts[0][1];
      for (i = 0; i < n - 1; i++) d.push((pts[i + 1][1] - pts[i][1]) / (pts[i + 1][0] - pts[i][0]));
      for (i = 0; i < n; i++) m.push(i === 0 || i === n - 1 ? 0 : d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]));
      for (i = 0; i < n - 1; i++) { var w = (pts[i + 1][0] - pts[i][0]) / 3; o += "C" + [pts[i][0] + w, pts[i][1] + m[i] * w, pts[i + 1][0] - w, pts[i + 1][1] - m[i + 1] * w, pts[i + 1][0], pts[i + 1][1]].map(function (v) { return v.toFixed(2); }).join(","); }
      return o;
    };
    var hm = function (m) { m = Math.round(m); return (m >= 60 ? n0(Math.floor(m / 60)) + " h " : "") + (m % 60) + " min"; };

    function filtered(all) {
      var from = val("fromDate"), to = val("toDate"), school = val("schoolFilter").toLowerCase(), status = val("statusFilter"),
        pr = val("priorityFilter"), wt = val("workTypeFilter"), s = val("searchFilter").toLowerCase();
      return all.filter(function (t) {
        if (from && t.date && t.date < from || to && t.date && t.date > to) return false;
        if (school && String(t.school || "").trim().replace(/[,;\s]+$/, "").replace(/\s+/g, " ").toLowerCase() !== school) return false;
        if (status && t.status !== status || pr && t.priority !== pr) return false;
        if (wt === "support" && !t.supportFor || wt === "own" && t.supportFor) return false;
        return !s || [t.school, t.task, t.csm, t.supportFor, t.ticket, t.remarks, t.leadRemarks, t.category].join(" ").toLowerCase().indexOf(s) >= 0;
      });
    }

    function sum(list) {
      var o = { tasks: list.length, done: 0, pending: 0, prog: 0, late: 0, min: 0, timed: 0 }, d = today();
      list.forEach(function (t) {
        if (t.status === "Completed") o.done++;
        else { if (t.status === "In Progress") o.prog++; else o.pending++; if (isDate(t.followUp) && t.followUp < d) o.late++; }
        var m = mins(t.hours);
        if (m !== null) { o.min += m; o.timed++; }
      });
      o.open = o.pending + o.prog;
      o.per = o.timed ? o.min / o.timed : 0;
      return o;
    }

    // Days for a short range, weeks (Monday start) for months of data, calendar months beyond that
    function periods(list) {
      var dated = list.filter(function (t) { return isDate(t.date); }), out = { list: [], undated: list.length - dated.length };
      if (!dated.length) return out;
      var a = dated[0].date, b = a, cap = iso(ms(today()) + 60 * DAY);
      dated.forEach(function (t) { if (t.date < a) a = t.date; if (t.date > b && t.date <= cap) b = t.date; });
      var span = (ms(b) - ms(a)) / DAY + 1;
      out.unit = span <= 14 ? "day" : span <= 294 ? "week" : "month";
      var start = function (s) {
        if (out.unit === "month") return s.slice(0, 7) + "-01";
        return out.unit === "day" ? s : iso(ms(s) - (new Date(ms(s)).getUTCDay() + 6) % 7 * DAY);
      };
      var next = function (s) {
        if (out.unit === "month") { var y = +s.slice(0, 4), m = +s.slice(5, 7); return iso(Date.UTC(y, m, 1)); }
        return iso(ms(s) + (out.unit === "day" ? 1 : 7) * DAY);
      };
      var map = {}, k = start(a), i = 0;
      while (k <= b && i++ < 600) {
        var e = iso(ms(next(k)) - DAY);
        map[k] = { from: k, to: e, n: 0, open: 0, prog: 0, now: k <= today() && e >= today(), label: out.unit === "month" ? MON[+k.slice(5, 7) - 1] + " " + k.slice(2, 4) : dm(k) };
        out.list.push(map[k]);
        k = next(k);
      }
      dated.forEach(function (t) { var p = map[start(t.date)]; if (p) { p.n++; if (t.status !== "Completed") p.open++; if (t.status === "In Progress") p.prog++; } });
      out.a = a; out.b = b;
      if (out.list.length > 36) { out.cut = true; out.list = out.list.slice(-36); }
      return out;
    }

    function headline(o, p) {
      if (!o.tasks) return "No tasks match these filters";
      if (!o.open) return o.tasks === 1 ? "The one task here is completed" : "All " + n0(o.tasks) + " tasks here are completed";
      var h = o.open === 1 ? "1 task is still open" : n0(o.open) + " tasks are still open";
      if (p.list.length < 4 || o.open < 5) return h;
      var top = p.list.slice().sort(function (a, b) { return b.open - a.open; });
      var pick = top[0].open > o.open / 2 ? [top[0]] : top[0].open + top[1].open > o.open / 2 ? [top[0], top[1]] : null;
      if (!pick) return h;
      pick.sort(function (a, b) { return a.from < b.from ? -1 : 1; });
      var names = pick.map(function (x, i) { return pick.length === 2 && !i && p.unit !== "month" && x.label.split(" ")[1] === pick[1].label.split(" ")[1] ? x.label.split(" ")[0] : x.label; }).join(" and ");
      return h + ", mostly from " + (p.unit === "week" ? "the week" + (pick.length > 1 ? "s" : "") + " of " : "") + names;
    }

    function lookAt(D) {
      var out = [], r = D.rows, fair = r.filter(function (x) { return x.timed >= 5 && x.tasks >= D.avg.tasks * 0.1; }).sort(function (a, b) { return b.per - a.per; });
      if (fair.length > 2) {
        var hi = fair[0], lo = fair[fair.length - 1], d = Math.round(hi.per) - Math.round(D.avg.per);
        if (d > 0) out.push([hi.name + " spends the longest per task", n0(hi.per) + " min on average, " + d + " min above the team", "time", 0]);
        if (Math.round(lo.per) < Math.round(D.avg.per)) out.push([lo.name + " handles tasks fastest", n0(lo.per) + " min on average, across " + plural(lo.tasks, "task"), "fast", 1]);
      }
      if (r.length > 2) {
        var f = r.slice().sort(function (a, b) { return a.tasks - b.tasks; });
        if (f[0].tasks < f[1].tasks) out.push([f[0].name + " has the fewest tasks", plural(f[0].tasks, "task") + (f[0].timed ? ", at " + n0(f[0].per) + " min each" : ""), "few", 2]);
        var o = r.slice().sort(function (a, b) { return b.open - a.open; });
        if (o[0].open > o[1].open) out.push([o[0].name + " has the most open tasks", n0(o[0].pending) + " pending, " + n0(o[0].prog) + " in progress", "list", 3]);
      }
      var w = D.p.list.filter(function (x) { return x.to < today(); }), a = w[w.length - 2], b = w[w.length - 1];
      if (a && b && w.length > 2 && !(val("toDate") && val("toDate") < b.to) && a.n >= 10 && Math.abs(b.n - a.n) / a.n >= 0.15) {
        out.push([(b.n < a.n ? "Fewer" : "More") + " tasks in the latest full " + D.p.unit, n0(a.n) + (b.n < a.n ? " down to " : " up to ") + n0(b.n) + (D.p.unit === "week" ? " in the week of " : " on ").replace(" on ", D.p.unit === "month" ? " in " : " on ") + b.label, b.n < a.n ? "down" : "up", 4]);
      }
      if (D.none.length) out.push([D.none.length > 3 ? D.none.length + " CSMs have no tasks here" : D.none.join(" and ") + (D.none.length > 1 ? " have" : " has") + " no tasks here", "Left out of the ranking and averages", "who", 5]);
      return out.length ? out : [["Not enough tasks to compare", "Widen the dates or reset the filters", "who", 5]];
    }

    function scorecard(D, x) {
      var word = function (v, a, more, less, same) { return v > a * 1.08 ? more : v < a * 0.92 ? less : same; };
      var say = word(x.tasks, D.avg.tasks, "More tasks than most", "Fewer tasks than most", "A typical number of tasks") +
        (x.timed ? word(x.per, D.avg.per, ", and more time on each one", ", and less time on each one", ", with typical time on each one") : "") + ".";
      var cmp = function (t, k, f, col) {
        var max = Math.max.apply(null, D.rows.map(function (r) { return r[k]; }).concat(D.avg[k])) || 1;
        return '<div class="ta-cmp"><b>' + t + "</b>" + [[x.name, x[k], "", col], ["Team", D.avg[k], "ta-team", "grey"]].map(function (r) {
          return '<div class="' + r[2] + '"><span>' + esc(r[0]) + '</span><i class="' + r[3] + '" style="width:' + (r[1] / max * 100).toFixed(1) + '%"></i><span class="ta-val">' + f(r[1]) + "</span></div>";
        }).join("") + "</div>";
      };
      var sch = {}, names = [];
      x.list.forEach(function (t) { var s = String(t.school || "").trim(), k = s.toLowerCase(); if (!s) return; if (!sch[k]) { sch[k] = { s: s, n: 0 }; names.push(sch[k]); } sch[k].n++; });
      names.sort(function (a, b) { return b.n - a.n || a.s.localeCompare(b.s); });
      return '<div class="ta-top" style="margin-bottom:8px"><div style="display:flex;align-items:center;gap:12px"><span class="ta-ava" aria-hidden="true">' + esc(x.name.charAt(0)) + '</span><h3 style="font-size:21px">' + esc(x.name) + '</h3></div><button type="button" class="ta-btn" data-back>' + (filterCsm ? "Show team notes" : "Close") + "</button></div>" +
        '<div style="color:var(--m)">' + say + "</div>" +
        cmp("Tasks", "tasks", n0, "ok") + cmp("Hours logged", "min", function (v) { return n0(v / 60) + " h"; }, "sky") + cmp("Time per task", "per", function (v) { return n0(v) + " min"; }, "go") +
        '<div class="ta-cmp"><b>Open tasks: ' + n0(x.open) + '</b><span class="ta-note">' + (x.open ? n0(x.pending) + " pending, " + n0(x.prog) + " in progress" : "Everything here is completed") + "</span></div>" +
        (names.length ? '<div class="ta-cmp"><b style="margin:0">Busiest schools</b><ul class="ta-sch">' + names.slice(0, 3).map(function (s) { return '<li><span title="' + esc(s.s) + '">' + esc(s.s) + '</span><b class="ta-val" style="white-space:nowrap">' + plural(s.n, "task") + "</b></li>"; }).join("") + "</ul></div>" : "") +
        '<button type="button" class="ta-btn main chart-bar" data-csm="' + esc(x.name) + '" style="margin-top:14px;width:100%">See ' + esc(x.name) + "'s tasks</button>";
    }

    function drawRank(D) {
      var get = { tasks: function (r) { return r.tasks; }, time: function (r) { return r.min / 60; }, per: function (r) { return r.per; } }[by];
      var fmt = function (v) { return by === "tasks" ? n0(v) : n0(v) + (by === "time" ? " h" : " min"); };
      var avg = by === "tasks" ? D.avg.tasks : by === "time" ? D.avg.min / 60 : D.avg.per;
      var rows = D.rows.slice().sort(function (a, b) { return get(b) - get(a) || a.name.localeCompare(b.name); });
      var sc = scale(rows.length ? Math.max(get(rows[0]), avg) : 1), box = q(".ta-cols"), plot = q(".ta-rank"), keep = {}, n = rows.length || 1;
      plot.style.minWidth = n * 54 + 38 + "px";
      q(".ta-lines").innerHTML = grid(sc);
      plot.classList.toggle("ta-pick", rows.some(function (r) { return r.name === open; }));
      rows.forEach(function (r, i) {
        var el = [].filter.call(box.children, function (e) { return e.getAttribute("data-name") === r.name; })[0], h = get(r) / sc.top * H;
        if (!el) {
          el = doc.createElement("button");
          el.type = "button"; el.className = "ta-row"; el.setAttribute("data-name", r.name);
          el.innerHTML = '<span class="ta-val"></span><span class="ta-bar"><i></i><i></i></span><span class="ta-name"></span>';
          el.lastChild.textContent = r.name;
          box.appendChild(el);
        }
        keep[r.name] = 1;
        el.style.left = i * 100 / n + "%"; el.style.width = 100 / n + "%"; el.style.setProperty("--n", i);
        var bar = el.children[1], late = by === "tasks" ? r.open / (r.tasks || 1) * h : 0;
        bar.style.height = h.toFixed(1) + "px";
        bar.children[0].className = "red"; bar.children[0].style.height = late.toFixed(1) + "px";
        bar.children[1].className = by === "tasks" ? "ok" : by === "time" ? "sky" : "go"; bar.children[1].style.height = (h - late).toFixed(1) + "px";
        el.firstChild.textContent = by === "tasks" ? n0(get(r)) : by === "time" ? n0(get(r)) + " h" : n0(get(r)) + " min";
        el.title = r.name + ": " + plural(r.tasks, "task") + ", " + n0(r.open) + " open, " + n0(r.min / 60) + " h logged";
        el.setAttribute("aria-pressed", r.name === open ? "true" : "false");
        el.setAttribute("aria-label", el.title + ", number " + (i + 1) + ". Open scorecard");
      });
      [].slice.call(box.children).forEach(function (e) { if (!keep[e.getAttribute("data-name")]) e.remove(); });
      // Keyboard order follows the ranking, once the movement has finished
      win.setTimeout(function () {
        if (last !== D || box.contains(doc.activeElement)) return;
        [].slice.call(box.children).sort(function (a, b) { return parseFloat(a.style.left) - parseFloat(b.style.left); }).forEach(function (e, i) { if (box.children[i] !== e) box.insertBefore(e, box.children[i]); });
      }, 1900);
      q(".ta-avg").style.transform = "translateY(" + (-avg / sc.top * H).toFixed(1) + "px)";
      q(".ta-avg").style.display = rows.length > 1 ? "" : "none";
      q(".ta-avg span").textContent = "Team average " + fmt(avg);
      q(".ta-rt").textContent = { tasks: "Task count by CSM", time: "Time spent by CSM", per: "Time per task by CSM" }[by];
      q(".ta-by").textContent = "Highest first. Select a CSM for details.";
      q(".ta-rk").innerHTML = by === "tasks" ? '<span><i class="ok"></i>Completed</span><span><i class="red"></i>Open</span>' : by === "time" ? '<span><i class="sky"></i>Hours logged</span>' : '<span><i class="go"></i>Average minutes per task</span>';
      q(".ta-foot").textContent = !rows.length ? "No CSM has tasks in this view." : D.extra ? plural(D.extra, "task") + " from people not on the current CSM list " + (D.extra === 1 ? "is" : "are") + " not shown here." : "";
      [].forEach.call(root.querySelectorAll("[data-by]"), function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-by") === by ? "true" : "false"); });
    }

    function drawSide(D) {
      var x = D.rows.filter(function (r) { return r.name === open; })[0];
      q(".ta-side").innerHTML = x ? scorecard(D, x) : '<h3>Worth a look</h3><div class="ta-look">' + lookAt(D).map(function (l) { return '<div class="c' + l[3] + '">' + ico(IC[l[2]]) + "<div><b>" + esc(l[0]) + "</b><p>" + esc(l[1]) + "</p></div></div>"; }).join("") + "</div>";
    }

    // ---- Average time for tasks of a similar kind, for each CSM
    // Groups by the words in the task description (first match wins), or by the Category box.
    // RC = report card, HY = half yearly, consolidate = consolidated mark list (told by the user)
    var KINDS = [
      ["Training and demos", /\b(train(ing|ings|ed)?|demos?|demonstration|walk ?through|orientation|onboard\w*)\b/],
      ["Exams and report cards", /\b(exam\w*|report ?cards?|r\.?c\.?s?|hy|half[ -]?yearly|progress ?(cards?|reports?)|hpc|marks?|mark ?(sheet|list|entry)\w*|grade ?(cards?|books?|sheets?|entry|scales?)|gradebook|slip ?tests?|question ?(banks?|papers?)|results?|assessments?|hall ?tickets?|co-?scholastic)\b|^(?![\s\S]*\b(?:fees?|payments?|receipts?|dues?|ledgers?|attend\w*|leaves?|payroll|salar\w*|admissions?)\b)[\s\S]*\bconsolidat\w*/],
      ["Fees and payments", /\b(fees?|payments?|receipts?|invoices?|concessions?|refunds?|challans?|ledgers?|gateway|razorpay|dues?|scholarships?)\b/],
      ["Attendance and leave", /\b(attend\w*|bio-?metrics?|leaves?|absent\w*|punch\w*|rfid)\b/],
      ["Timetable and lessons", /\b(time ?tables?|substitut\w*|lessons?|syllabus)\b/],
      ["Admissions", /\b(admissions?|enquir\w*|inquir\w*|application forms?|enrol\w*)\b/],
      ["Homework and classwork", /\b(home ?works?|assignments?|class ?works?|daily recap|diary|study materials?|online class\w*)\b/],
      ["Transport", /\b(transport\w*|bus|buses|routes?|vehicles?|drivers?|gps)\b/],
      ["ID cards and photos", /\b(id ?cards?|identity cards?|photos?)\b/],
      ["Certificates", /\b(certificates?|tc|bona ?fide)\b/],
      ["Messages and notices", /\b(sms|whats ?app|messages?|notifications?|circulars?|announcements?|e-?mails?|ed ?mail|templates?)\b/],
      ["Login and app access", /\b(log ?in|sign ?in|passwords?|otp|credentials?|access|user ?names?|mobile app|app)\b/],
      ["Staff and payroll", /\b(payroll|salar(y|ies)|staffs?|employees?|teachers?)\b/],
      ["Student and class data", /\b(students?|promotions?|academic year|sections?|roll ?(no|numbers?)|siblings?|parents?|data|excel|bulk|imports?|uploads?|migrations?)\b/],
      ["Library and inventory", /\b(library|books?|inventory|stocks?)\b/],
      ["Calls, meetings and visits", /\b(meetings?|calls?|called|calling|visits?|visited|zoom|discuss\w*)\b/],
      ["Follow-ups", /\bfollow\w*/],
      ["Reports and dashboards", /\b(reports?|dashboards?|analytics|usage)\b/],
      ["New requirements", /\b(requirements?|features?|custom\w*|enhancements?|change requests?)\b/],
      ["Issues and questions", /\b(issues?|errors?|bugs?|not working|problems?|quer(y|ies)|clarif\w*|doubts?|support\w*)\b/]
    ], OTHER = "Other tasks", NOCAT = "No category", kind = "", typeOpen = "", typeAll = false, kindOf = {}, groups = {};
    function wordKind(t) {
      var text = String(t.task || "").toLowerCase(), sc = String(t.school || "").trim().toLowerCase(), key = sc + "|" + text;
      if (kindOf[key]) return kindOf[key];
      if (sc.length > 3) text = text.split(sc).join(" "); // a school's own name must not decide the group
      for (var i = 0; i < KINDS.length; i++) if (KINDS[i][1].test(text)) return (kindOf[key] = KINDS[i][0]);
      return (kindOf[key] = OTHER);
    }
    function catKey(t) { return String(t.category || "").trim().replace(/\s+/g, " "); }
    function drawTypes(D, csm) {
      var box = q(".ta-types"), all = [].concat.apply([], D.rows.map(function (r) { return r.list; })), seen = {}, filled = 0;
      all.forEach(function (t) { var c = catKey(t).toLowerCase(); if (c) { filled++; seen[c] = 1; } });
      var how = kind || (all.length && filled / all.length >= 0.8 && Object.keys(seen).length > 2 ? "cat" : "word"), G = {}, rows = csm ? D.rows.filter(function (r) { return r.name === csm; }) : D.rows, untimed = 0;
      D.rows.forEach(function (r) {
        r.list.forEach(function (t) {
          var m = mins(t.hours), label = how === "cat" ? catKey(t) || NOCAT : wordKind(t), k = label.toLowerCase();
          if (m === null) { untimed++; return; }
          var g = G[k] || (G[k] = { k: k, names: {}, n: 0, min: 0, by: {}, list: [] }), c = g.by[r.name] || (g.by[r.name] = { n: 0, min: 0 });
          g.names[label] = (g.names[label] || 0) + 1; g.n++; g.min += m; c.n++; c.min += m; g.list.push([m, t, r.name]);
        });
      });
      var list = Object.keys(G).map(function (k) { var g = G[k]; g.label = Object.keys(g.names).sort(function (a, b) { return g.names[b] - g.names[a]; })[0]; g.avg = g.min / g.n; g.rest = g.label === OTHER || g.label === NOCAT; return g; })
        .sort(function (a, b) { return a.rest - b.rest || b.n - a.n || a.label.localeCompare(b.label); }), timed = list.reduce(function (n, g) { return n + g.n; }, 0);
      if (csm) list = list.filter(function (g) { return g.by[csm]; });
      var real = list.filter(function (g) { return !g.rest; }), rest = list.filter(function (g) { return g.rest; })[0], shown = typeAll || real.length <= 10 ? list : real.slice(0, 10).concat(rest || []);
      groups = G;
      var pickBtn = function (g, name, inner) { return '<button type="button" class="tb" data-list="' + esc(g.k) + '" data-who="' + esc(name) + '" aria-haspopup="dialog">' + inner + "</button>"; };
      var MINN = 3, cell = function (g, r) {
        var c = g.by[r.name];
        if (!c) return '<td class="nil">–</td>';
        var a = c.min / c.n, x = a / (g.avg || 1), cl = c.n < MINN || g.rest ? "few" : x >= 1.5 ? "hi2" : x >= 1.2 ? "hi" : x <= 0.8 ? "lo" : "";
        return '<td class="pick ' + cl + '" title="' + esc(r.name + ", " + g.label + ": " + n0(a) + " min on average, " + plural(c.n, "task") + ". Team: " + n0(g.avg) + " min. Select to see the tasks") + '">' + pickBtn(g, r.name, "<b>" + n0(a) + " min</b><small>" + plural(c.n, "task") + "</small>") + "</td>";
      };
      // Who takes the most and the least time for each type: at least 3 timed tasks each, so one odd task cannot decide it
      list.forEach(function (g) {
        var e = D.rows.filter(function (x) { return g.by[x.name] && g.by[x.name].n >= MINN; }).map(function (x) { var c = g.by[x.name]; return { name: x.name, a: c.min / c.n, n: c.n }; }).sort(function (a, b) { return b.a - a.a || a.name.localeCompare(b.name); });
        if (e.length > 1 && Math.round(e[0].a) > Math.round(e[e.length - 1].a)) { g.hi = e[0]; g.lo = e[e.length - 1]; }
      });
      // Overall: each CSM against the team's time for the same kinds of tasks, so a CSM with more long tasks is not marked unfairly
      var like = D.rows.map(function (x) { var o = { name: x.name, n: 0, min: 0, exp: 0 }; real.forEach(function (g) { var c = g.by[x.name]; if (c) { o.n += c.n; o.min += c.min; o.exp += g.avg * c.n; } }); o.x = o.exp ? o.min / o.exp : 0; return o; })
        .filter(function (o) { return o.n >= 10 && o.x; }).sort(function (a, b) { return b.x - a.x; });
      var gaps = [];
      real.forEach(function (g) { rows.forEach(function (r) { var c = g.by[r.name]; if (!c || c.n < 5 || g.n - c.n < 5) return; var a = c.min / c.n, o = (g.min - c.min) / (g.n - c.n), extra = (a - o) * c.n; if (a >= o * 1.2 && a - o >= 5) gaps.push([extra, r.name, g.label, a, o, c.n]); }); });
      gaps.sort(function (a, b) { return b[0] - a[0]; });
      var long = real.filter(function (g) { return g.n >= 10; }).sort(function (a, b) { return b.avg - a.avg; })[0];
      var h = '<div class="ta-top" style="margin-bottom:6px"><div><h3>Average time for similar tasks' + (csm ? ": " + esc(csm) : " by CSM") + '</h3><div class="ta-note">' + (!timed ? "No timed tasks in this view." : (long ? esc(long.label) + " take the longest, " + n0(long.avg) + " min on average. " : "") + "Select any box to see its tasks, or a type of task to compare the CSMs.") + '</div></div><div class="ta-tabs" role="group" aria-label="Group similar tasks by">' +
        [["word", "Task description"], ["cat", "Category"]].map(function (b) { return '<button type="button" data-kind="' + b[0] + '" aria-pressed="' + (how === b[0]) + '">' + b[1] + "</button>"; }).join("") + "</div></div>";
      if (timed) {
        var cards = [], card = function (cl, t, o) { var d = Math.round((o.x - 1) * 100); return '<div class="' + cl + '"><em>' + t + "</em><b>" + esc(o.name) + '</b><span class="ta-note">' + (d ? Math.abs(d) + "% " + (d > 0 ? "more" : "less") + " time than the team" : "Same time as the team") + " on similar tasks. " + n0(o.min / o.n) + " min average, " + plural(o.n, "task") + ".</span></div>"; };
        if (!csm && like.length > 1 && like[0].x - like[like.length - 1].x >= 0.02) cards.push(card("top", "Highest time overall", like[0]), card("low", "Lowest time overall", like[like.length - 1]));
        gaps.slice(0, cards.length ? 1 : 3).forEach(function (g) { cards.push('<div class="gap"><em>Biggest difference</em><b>'.replace("Biggest difference", cards.length && !csm ? "Biggest difference" : "Takes longer than others") + esc(g[1]) + ": " + esc(g[2]) + '</b><span class="ta-note">' + n0(g[3]) + " min each, others " + n0(g[4]) + " min. " + hm(g[0]) + " more over " + plural(g[5], "task") + ".</span></div>"); });
        if (cards.length) h += '<div class="tt-gap">' + cards.join("") + "</div>";
        var line = shown.filter(function (g) { return !g.rest; });
        if (line.some(function (g) { return g.hi; })) {
          var sc_ = scale(Math.max.apply(null, line.map(function (g) { return Math.max(g.hi ? g.hi.a : 0, g.avg, csm && g.by[csm] ? g.by[csm].min / g.by[csm].n : 0); }))), at = function (v) { return (v / sc_.top * 100).toFixed(2) + "%"; }, ticks = "";
          for (var tk = 0; tk <= sc_.top; tk += sc_.step) ticks += '<span style="left:' + at(tk) + '">' + n0(tk) + (tk ? "" : " min") + "</span>";
          h += '<div class="tr"><h4>Lowest and highest time for each type</h4><div class="ta-key" style="margin-bottom:4px"><span><i class="ok" style="border-radius:50%"></i>Lowest</span><span><i class="red" style="border-radius:50%"></i>Highest</span><span><i style="width:3px;height:14px;background:var(--i)"></i>Team average</span>' + (csm ? '<span><i style="background:var(--k)"></i>' + esc(csm) + "</span>" : "") + "</div>" + line.map(function (g) {
            var me = csm && g.by[csm] ? g.by[csm].min / g.by[csm].n : null;
            if (!g.hi) return '<div class="tr-r"><b>' + esc(g.label) + '</b><span class="none">Not enough tasks to compare CSMs</span></div>';
            return '<div class="tr-r" title="' + esc(g.label + ": lowest " + g.lo.name + " " + n0(g.lo.a) + " min (" + plural(g.lo.n, "task") + "), highest " + g.hi.name + " " + n0(g.hi.a) + " min (" + plural(g.hi.n, "task") + "), team " + n0(g.avg) + " min") + '"><b>' + esc(g.label) + '</b><span class="l">' + esc(g.lo.name) + ' <b class="ta-val">' + n0(g.lo.a) + ' min</b></span><span class="tr-t"><i class="bar" style="left:' + at(g.lo.a) + ";width:" + at(g.hi.a - g.lo.a) + '"></i><i class="tm" style="left:' + at(g.avg) + '"></i><i class="d ok" style="left:' + at(g.lo.a) + '"></i><i class="d red" style="left:' + at(g.hi.a) + '"></i>' + (me === null ? "" : '<i class="me" style="left:' + at(me) + '"></i>') + '</span><span class="h">' + esc(g.hi.name) + ' <b class="ta-val">' + n0(g.hi.a) + " min</b></span></div>";
          }).join("") + '<div class="tr-r tr-x"><i></i><i></i><span class="tr-t">' + ticks + "</span><i></i></div></div>";
        }
        h += '<div class="ta-key" style="margin-top:14px"><span><i style="background:#8edcc2"></i>20% or more faster than the team</span><span><i style="background:#ffc27a"></i>20% or more slower</span><span><i style="background:#ff9d8a"></i>50% or more slower</span><span>No colour: close to the team, or fewer than 3 tasks</span></div>';
        h += '<div class="tt-wrap"><table class="tt"><thead><tr><th>Type of task</th><th>Team</th><th>Highest</th><th>Lowest</th>' + rows.map(function (r) { return "<th>" + esc(r.name) + "</th>"; }).join("") + "</tr></thead><tbody>" + shown.map(function (g) {
          return '<tr><td><button type="button" data-type="' + esc(g.k) + '" aria-expanded="' + (typeOpen === g.k) + '">' + esc(g.label) + '</button></td><td class="all pick">' + pickBtn(g, "", "<b>" + n0(g.avg) + " min</b><small>" + plural(g.n, "task") + "</small>") + "</td>" + [g.hi, g.lo].map(function (x) { return x ? '<td class="who pick">' + pickBtn(g, x.name, "<b>" + esc(x.name) + "</b><small>" + n0(x.a) + " min</small>") + "</td>" : '<td class="nil">–</td>'; }).join("") + rows.map(function (r) { return cell(g, r); }).join("") + "</tr>";
        }).join("") + "</tbody></table></div>";
        if (real.length > 10) h += '<button type="button" class="ta-btn" data-types style="margin-top:12px">' + (typeAll ? "Show the 10 most common" : "Show all " + real.length + " types") + "</button>";
        var g = shown.filter(function (x) { return x.k === typeOpen; })[0];
        if (g) {
          var who = D.rows.filter(function (r) { return g.by[r.name]; }).map(function (r) { var c = g.by[r.name]; return [r.name, c.min / c.n, c.n]; }).sort(function (a, b) { return b[1] - a[1]; }), max = Math.max(who[0][1], g.avg) || 1, one = function (n, a, c, col) { return '<div class="tt-b"><span>' + esc(n) + '</span><i class="' + col + '" style="width:' + (a / max * 100).toFixed(1) + '%"></i><span><b class="ta-val">' + n0(a) + ' min</b> <span class="ta-note">' + plural(c, "task") + "</span></span></div>"; };
          h += '<div class="tt-det"><div><h4>' + esc(g.label) + ": average time, longest first</h4>" + one("Team", g.avg, g.n, "grey") + who.map(function (w) { return one(w[0], w[1], w[2], "go"); }).join("") + "</div><div><h4>Tasks that took the longest" + (csm ? " for " + esc(csm) : "") + '</h4><ul class="tt-ex">' + g.list.filter(function (x) { return !csm || x[2] === csm; }).sort(function (a, b) { return b[0] - a[0]; }).slice(0, 5).map(function (x) { var d = String(x[1].task || "No description"); return "<li><b>" + hm(x[0]) + "</b> " + esc(d.length > 110 ? d.slice(0, 110) + "…" : d) + '<div class="ta-note">' + esc([x[2], x[1].school, isDate(x[1].date) ? dm(x[1].date) : ""].filter(Boolean).join(", ")) + "</div></li>"; }).join("") + '</ul><button type="button" class="ta-btn" style="margin-top:10px" data-list="' + esc(g.k) + '" data-who="' + esc(csm || "") + '" aria-haspopup="dialog">' + "See all " + plural(csm ? g.by[csm].n : g.n, "task") + "</button></div></div>";
        }
        var notes = [];
        if (rest && !csm) notes.push(pctOf(rest.n, timed) + " of timed tasks are in “" + rest.label + "”" + (rest.label === NOCAT ? " because the Category box is empty." : " because the description did not match a known type."));
        if (untimed) notes.push(plural(untimed, "task") + " without a time " + (untimed === 1 ? "is" : "are") + " left out.");
        if (notes.length) h += '<div class="ta-note" style="margin-top:10px">' + notes.join(" ") + "</div>";
      }
      if (box.__h === h) return;
      var sc = box.querySelector(".tt-wrap"), x = sc ? sc.scrollLeft : 0, f = doc.activeElement, fk = f && box.contains(f) ? ["data-type", "data-kind", "data-types"].filter(function (a) { return f.hasAttribute(a); })[0] : "", fv = fk && f.getAttribute(fk);
      box.__h = h; box.innerHTML = h;
      if (x && box.querySelector(".tt-wrap")) box.querySelector(".tt-wrap").scrollLeft = x;
      if (fk) { var again = [].filter.call(box.querySelectorAll("[" + fk + "]"), function (e) { return e.getAttribute(fk) === fv; })[0]; if (again) again.focus({ preventScroll: true }); }
    }
    // The tasks behind one box: read only, longest first
    function showTasks(k, name) {
      var g = groups[k];
      if (!g) return;
      shutTasks();
      var STEP = 60, count = STEP, all = g.list.filter(function (x) { return !name || x[2] === name; }), total = all.reduce(function (n, x) { return n + x[0]; }, 0), names = Object.keys(g.by).sort();
      var f = doc.createElement("div"); f.id = "ta-fly"; f.__k = [k, name];
      f.innerHTML = '<div class="fs" data-shut></div><div class="fp" role="dialog" aria-modal="true" aria-labelledby="taFlyName"><div class="fh"><div><h2 id="taFlyName">' + esc(g.label) + (name ? ": " + esc(name) : "") + "</h2><p>" + plural(all.length, "task") + ", " + n0(total / (all.length || 1)) + " min on average" + (name ? ". Team average " + n0(g.avg) + " min" : "") + '</p></div><button type="button" data-shut>Close</button></div><div class="ft"><input type="search" placeholder="Find a task or school" aria-label="Find a task or school">' +
        (name || names.length < 2 ? "" : '<select class="fw" aria-label="CSM"><option value="">All CSMs</option>' + names.map(function (n) { return "<option>" + esc(n) + "</option>"; }).join("") + "</select>") +
        '<select class="fo" aria-label="Order"><option value="long">Longest first</option><option value="short">Shortest first</option><option value="new">Newest first</option></select></div><div class="fb"></div></div>';
      doc.body.appendChild(f);
      var body = f.querySelector(".fb"), find = f.querySelector("input"), who = f.querySelector(".fw"), order = f.querySelector(".fo");
      var paint = function () {
        var s = find.value.trim().toLowerCase(), w = who ? who.value : "", o = order.value;
        var l = all.filter(function (x) { return (!w || x[2] === w) && (!s || [x[1].task, x[1].school, x[1].ticket, x[1].remarks, x[1].category, x[2]].join(" ").toLowerCase().indexOf(s) >= 0); })
          .sort(function (a, b) { return o === "new" ? String(b[1].date || "").localeCompare(String(a[1].date || "")) || b[0] - a[0] : (o === "short" ? a[0] - b[0] : b[0] - a[0]) || String(b[1].date || "").localeCompare(String(a[1].date || "")); });
        var sum_ = l.reduce(function (n, x) { return n + x[0]; }, 0);
        body.innerHTML = '<div class="fn" aria-live="polite">' + (l.length ? (l.length > count ? "Showing " + n0(count) + " of " + plural(l.length, "task") : plural(l.length, "task")) + ", " + hm(sum_) + " in total. Select a task for more details." : "No tasks match.") + "</div>" + l.slice(0, count).map(function (x) {
          var t = x[1], st = t.status || "Pending", row = function (a, b) { b = String(b == null ? "" : b).trim(); return b ? "<dt>" + a + "</dt><dd>" + esc(b) + "</dd>" : ""; };
          return "<details><summary><b>" + hm(x[0]) + '</b><div><div class="fx">' + esc(String(t.task || "").trim() || "No description") + '</div><div class="fm">' + esc([name ? "" : x[2], String(t.school || "").trim(), isDate(t.date) ? dmy(t.date) : ""].filter(Boolean).join(", ")) + '</div></div><span class="fg' + (st === "Completed" ? " d" : st === "In Progress" ? " p" : "") + '">' + esc(st) + "</span></summary><dl>" +
            row("CSM", x[2]) + row("School", t.school) + row("Date", isDate(t.date) ? dmy(t.date) : t.date) + row("Time", hm(x[0])) + row("Priority", t.priority) + row("Category", t.category) + row("Ticket", t.ticket) + row("Support for", t.supportFor) + row("Follow-up", isDate(t.followUp) ? dmy(t.followUp) : t.followUp) + row("Remarks", t.remarks) + "</dl></details>";
        }).join("") + (l.length > count ? '<button type="button" data-more>Show ' + n0(Math.min(STEP, l.length - count)) + " more</button>" : "");
      };
      [find, who, order].forEach(function (e) { if (e) e.addEventListener(e === find ? "input" : "change", function () { count = STEP; paint(); body.scrollTop = 0; }); });
      f.addEventListener("click", function (e) {
        var b = e.target.closest("[data-shut],[data-more]");
        if (!b) return;
        if (b.hasAttribute("data-shut")) return shutTasks(true);
        var y = body.scrollTop; count += STEP; paint(); body.scrollTop = y;
      });
      f.addEventListener("keydown", function (e) {
        if (e.key === "Escape") { e.stopPropagation(); return shutTasks(true); }
        if (e.key !== "Tab") return;
        var z = f.querySelectorAll("button,input,select,summary"), a = doc.activeElement;
        if (e.shiftKey && a === z[0]) { e.preventDefault(); z[z.length - 1].focus(); } else if (!e.shiftKey && a === z[z.length - 1]) { e.preventDefault(); z[0].focus(); }
      });
      paint();
      f.querySelector(".fh button").focus({ preventScroll: true });
    }
    function shutTasks(back) {
      var f = doc.getElementById("ta-fly");
      if (!f) return;
      var k = f.__k; f.remove();
      if (back) { var b = [].filter.call(root.querySelectorAll("[data-list]"), function (e) { return e.getAttribute("data-list") === k[0] && e.getAttribute("data-who") === k[1]; })[0]; if (b) b.focus({ preventScroll: true }); }
    }
    function pctOf(a, b) { return (b ? a / b * 100 : 0).toFixed(2) + "%"; }

    function draw() {
      queued = false;
      if (page.hidden) return;
      var s = win.__getTasksState(), team = filtered(s.tasks || []), csm = val("csmFilter");
      if (csm !== filterCsm) { open = csm; filterCsm = csm; }
      var list = csm ? team.filter(function (t) { return t.csm === csm; }) : team, o = sum(list), p = periods(list), D = { p: p, rows: [], none: [], extra: 0 };
      var by_ = {};
      team.forEach(function (t) { (by_[t.csm] = by_[t.csm] || []).push(t); });
      (s.officialCsms || []).forEach(function (n) {
        if (!by_[n]) { D.none.push(n); return; }
        var r = sum(by_[n]); r.name = n; r.list = by_[n]; D.rows.push(r);
      });
      D.team = sum([].concat.apply([], D.rows.map(function (r) { return r.list; })));
      D.extra = team.length - D.team.tasks;
      var c = D.rows.length || 1;
      D.avg = { tasks: D.team.tasks / c, min: D.team.min / c, per: D.team.per };
      if (csm) D.p = periods(team);
      last = D;
      q(".ta-h").textContent = headline(o, p);
      var from = val("fromDate") || p.a, to = val("toDate") || (p.b && p.b > today() ? p.b : today());
      q(".ta-sub").textContent = [csm || "All CSMs", val("schoolFilter"), from ? (from.slice(0, 4) === to.slice(0, 4) ? dm(from) : dmy(from)) + " to " + dmy(to) : ""].filter(Boolean).join(", ");
      var pct = o.tasks ? o.done / o.tasks : 0;
      q(".ta-ring b").textContent = (pct * 100).toFixed(2) + "%";
      q(".ta-ring .b").style.strokeDashoffset = (289.03 * (1 - pct)).toFixed(1);
      q(".ta-ring .b").style.opacity = pct ? 1 : 0;
      q(".ta-ring").classList.toggle("none", !o.tasks);
      q(".ta-stats").innerHTML = [
        ["Open tasks", n0(o.open), n0(o.pending) + " pending, " + n0(o.prog) + " in progress"],
        ["Completed", n0(o.done), "of " + plural(o.tasks, "task") + " logged"],
        ["Average time per task", o.timed ? n0(o.per) + " min" : "–", o.timed ? hm(o.min) + " in total" + (o.timed < o.tasks ? ", " + plural(o.tasks - o.timed, "untimed task") + " left out" : "") : "No time recorded"],
        ["Overdue follow-ups", n0(o.late), o.late ? "Open and past the follow-up date" : "Nothing past its follow-up date"]
      ].map(function (x, i) { return '<div class="ta-stat">' + ico([IC.open, IC.done, IC.time, IC.late][i]) + "<div><div>" + x[0] + "</div><b>" + x[1] + '</b><span class="ta-note">' + x[2] + "</span></div></div>"; }).join("");
      drawRank(D);
      drawSide(D);
      drawTypes(D, csm);
      var sc = scale(Math.max.apply(null, p.list.map(function (w) { return w.n; }).concat(1))), nums = p.list.length <= 26, n = p.list.length;
      q(".ta-wt").textContent = "Tasks logged each " + (p.unit || "week") + (csm ? ": " + csm : "");
      q(".ta-wn").textContent = !p.list.length ? "No dated tasks in this view." : (p.unit === "week" ? "Week starting. " : "") + (p.list.some(function (w) { return w.now; }) && p.unit !== "day" ? "The current " + p.unit + " is lower because it isn't finished. " : "") + "Select a bar to see its tasks." + (p.cut ? " Showing the latest 36 months." : "") + (p.undated ? " " + plural(p.undated, "task") + " without a date not shown." : "");
      var W = q(".ta-weeks");
      W.style.minWidth = n * 46 + 38 + "px";
      var pts = p.list.map(function (w, i) { return [(i + 0.5) / n * 1000, H - w.n / sc.top * H]; });
      var line = n > 1 ? curve(pts) : "", svg = function (inner) { return n > 1 ? '<svg class="ta-curve" height="' + H + '" viewBox="0 0 1000 ' + H + '" preserveAspectRatio="none" aria-hidden="true">' + inner + "</svg>" : ""; };
      W.innerHTML = !n ? "" : '<div class="ta-lines">' + grid(sc) + "</div>" + svg('<defs><linearGradient id="taFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-opacity=".22"></stop><stop offset="1" stop-opacity=".03"></stop></linearGradient></defs><path class="f" d="' + line + (n > 1 ? "L" + pts[n - 1][0] + "," + H + "L" + pts[0][0] + "," + H + "Z" : "") + '"></path>') + '<div class="ta-cols">' + p.list.map(function (w, i) {
        var h = function (v) { return (v / sc.top * H).toFixed(1); }, tip = (p.unit === "week" ? "Week of " : "") + w.label + ": " + plural(w.n, "task") + ", " + n0(w.n - w.open) + " completed, " + n0(w.open - w.prog) + " pending, " + n0(w.prog) + " in progress";
        return '<button type="button" class="ta-w chart-bar" data-trend-from="' + w.from + '" data-trend-to="' + w.to + '" title="' + tip + '" aria-label="' + tip + '. See these tasks" style="left:' + i * 100 / n + "%;width:" + 100 / n + "%;--n:" + i + '"><span class="ta-val">' + (nums ? n0(w.n) : "") + '</span><span class="ta-bar" style="height:' + h(w.n) + 'px"><i class="go" style="height:' + h(w.prog) + 'px"></i><i class="wait" style="height:' + h(w.open - w.prog) + 'px"></i><i class="ok" style="height:' + h(w.n - w.open) + 'px"></i></span><small>' + w.label + "</small></button>";
      }).join("") + "</div>" + svg('<path class="l" d="' + line + '"></path>') +
        '<div class="ta-cols" style="pointer-events:none">' + p.list.map(function (w, i) { return '<span class="ta-w" style="left:' + i * 100 / n + "%;width:" + 100 / n + "%;--n:" + i + '"><u style="bottom:' + (26 + w.n / sc.top * H).toFixed(1) + 'px"></u></span>'; }).join("") + "</div>";
    }
    function later() { if (!queued) { queued = true; win.setTimeout(draw, 0); } }
    function enter() {
      root.classList.remove("ta-in"); draw(); void root.offsetWidth; root.classList.add("ta-in");
      win.setTimeout(function () { root.classList.remove("ta-in"); }, 1700);
    }

    root.addEventListener("click", function (e) {
      var t = e.target.closest("button");
      if (!t || !last) return;
      if (t.hasAttribute("data-list")) showTasks(t.getAttribute("data-list"), t.getAttribute("data-who"));
      else if (t.hasAttribute("data-kind")) { kind = t.getAttribute("data-kind"); typeOpen = ""; drawTypes(last, filterCsm); }
      else if (t.hasAttribute("data-type")) { var ty = t.getAttribute("data-type"); typeOpen = typeOpen === ty ? "" : ty; drawTypes(last, filterCsm); var det = q(".tt-det"); if (det) det.scrollIntoView({ block: "nearest", behavior: "smooth" }); }
      else if (t.hasAttribute("data-types")) { typeAll = !typeAll; drawTypes(last, filterCsm); }
      else if (t.hasAttribute("data-by")) { by = t.getAttribute("data-by"); drawRank(last); }
      else if (t.classList.contains("ta-row")) {
        var n = t.getAttribute("data-name");
        open = open === n ? "" : n;
        drawRank(last); drawSide(last);
        if (open) q(".ta-side").scrollIntoView({ block: "nearest", behavior: "smooth" });
      } else if (t.hasAttribute("data-back")) { open = ""; drawRank(last); drawSide(last); }
      else if (t.classList.contains("chart-bar")) {
        // The app picks the tasks itself; clear any earlier pick first (a repeat click would undo it), then show the Task log
        var c = doc.getElementById("drillClear"), l = doc.querySelector('.side-link[data-page="task-log"]');
        if (c) c.click();
        if (l) win.setTimeout(function () { l.click(); var tp = doc.getElementById("taskPanel"); if (tp) tp.scrollIntoView({ block: "start" }); }, 0);
      }
    });
    // The app redraws this box on every refresh and filter change
    new win.MutationObserver(later).observe(doc.getElementById("backlogAging"), { childList: true });
    new win.MutationObserver(function () { if (!page.hidden) enter(); else shutTasks(); }).observe(page, { attributes: true, attributeFilter: ["hidden"] });
    if (!page.hidden) enter();
  }
  function applyTaskAnalytics() {
    var f = document.getElementById("frame-tasks");
    try { if (f && f.contentDocument) buildTaskAnalytics(f.contentWindow, f.contentDocument); } catch (e) {}
  }

  // Task Management > Overview: cards and panels in the same look as Analytics (styles only)
  function styleTaskOverview() {
    var f = document.getElementById("frame-tasks"), doc;
    try { doc = f && f.contentDocument; } catch (e) { return; }
    if (!doc || !doc.head || !doc.getElementById("tasks-overrides-style") || doc.getElementById("tasks-overview-style")) return;
    var M = "#metrics .metric", css = [];
    var icon = function (d, color) {
      return 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="' + color + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + d + "</svg>") + '")';
    };
    var timer = '<path d="M12 8v5l3 2M9 2h6M12 5a8 8 0 100 16 8 8 0 000-16z"/>', people = '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.6 3-5.5 6.500-5.500s5.900 1.900 6.500 5.500M16 4.800a3.500 3.500 0 010 6.400M18 14.800c2 .7 3.200 2.400 3.500 5.200"/>';
    // key, light tint, light ink, dark tint, dark ink, icon
    [["total", "#e0f1ff", "#1267a8", "#143450", "#8fd0fa", '<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>'],
     ["completed", "#dcf7ef", "#0a7564", "#12392f", "#5fe0c6", '<circle cx="12" cy="12" r="9"/><path d="M8 12.500l2.700 2.700L16 9.500"/>'],
     ["pending", "#fff4dd", "#a35f00", "#3b2e14", "#ffc861", '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'],
     ["in-progress", "#e9e2ff", "#5b3fd6", "#2c2352", "#b9a8ff", '<path d="M20 11a8 8 0 00-14.500-3.500L4 9M4 4v5h5M4 13a8 8 0 0014.500 3.500L20 15M20 20v-5h-5"/>'],
     ["rate", "#dcf7ef", "#0a7564", "#12392f", "#5fe0c6", '<path d="M19 5L5 19"/><circle cx="7" cy="7" r="2.500"/><circle cx="17" cy="17" r="2.500"/>'],
     ["hours", "#d8f3f7", "#0b6b7a", "#103841", "#7fdbe8", '<circle cx="12" cy="12" r="9"/><path d="M12 6.500V12l-3.500 2.500"/>'],
     ["overdue", "#ffe5e6", "#b83240", "#43202a", "#ff9d9d", '<path d="M6 3v18M6 4h12l-3 4 3 4H6"/>'],
     ["average", "#e9e2ff", "#5b3fd6", "#2c2352", "#b9a8ff", people],
     ["average-hours", "#e0f1ff", "#1267a8", "#143450", "#8fd0fa", timer]
    ].forEach(function (c) {
      var s = M + '[data-metric="' + c[0] + '"]';
      css.push(s + "{--t:" + c[1] + ";--q:" + c[2] + "}" + s + "::before{background-image:" + icon(c[5], c[2]) + "!important}",
        "html[data-glass=dark] " + s + "{--t:" + c[3] + ";--q:" + c[4] + "}html[data-glass=dark] " + s + "::before{background-image:" + icon(c[5], c[4]) + "!important}");
    });
    css.push(
      "#metrics{--c:#fff;--e:#e6e0f0;--i:#1c1830;--m:#5d5a72;grid-template-columns:repeat(20,minmax(0,1fr))!important;gap:16px!important;margin:6px 0 18px!important}",
      "html[data-glass=dark] #metrics{--c:#171c29;--e:#2b3246;--i:#f3f4fb;--m:#aab3c9}",
      // five cards on the first row, four wider ones on the second, so no gap is left at the end
      M + "{grid-column:span 4}" + M + ":nth-child(n+6){grid-column:span 5}",
      "@media(max-width:1180px){#metrics{grid-template-columns:repeat(3,minmax(0,1fr))!important}" + M + "," + M + ":nth-child(n+6){grid-column:auto}}",
      "@media(max-width:700px){#metrics{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:10px!important}" + M + ":nth-child(9){grid-column:1/-1}}",
      M + "{display:grid!important;grid-template-columns:42px minmax(0,1fr);column-gap:14px;align-content:start;min-height:112px!important;padding:18px 18px!important;border:1px solid var(--e)!important;border-radius:18px!important;background:linear-gradient(135deg,var(--t),var(--c) 130%)!important;box-shadow:0 8px 24px rgba(60,40,110,.08)!important;font-family:Inter,system-ui,-apple-system,'Segoe UI',sans-serif}",
      "html[data-glass=dark] " + M + "{box-shadow:none!important}",
      M + "::before{display:block!important;content:''!important;position:static!important;grid-column:1;grid-row:1/4;width:42px!important;height:42px!important;border-radius:13px;background-color:var(--c)!important;background-position:center!important;background-repeat:no-repeat!important;background-size:21px 21px!important;transition:none!important}",
      M + ">span{grid-column:2;min-width:0}",
      M + " .metric-label{color:var(--q)!important;font-size:14px!important;line-height:1.45!important;font-weight:600!important}",
      M + " .metric-value{margin:0!important;color:var(--i)!important;font-size:30px!important;line-height:1.35!important;font-weight:750!important;letter-spacing:-.02em!important;font-variant-numeric:tabular-nums}",
      M + " .metric-foot{margin:0!important;color:var(--m)!important;font-size:13px!important;line-height:1.4!important}",
      M + ":hover," + M + "[aria-pressed=true]{border-color:var(--q)!important}" + M + ":hover{box-shadow:0 12px 28px rgba(60,40,110,.16)!important}",
      M + "[aria-pressed=true]:not([data-metric=total]){box-shadow:0 0 0 2px var(--q)!important}" + M + ":focus-visible{outline:2px solid var(--q)!important;outline-offset:2px}",
      "@media(max-width:700px){" + M + "{grid-template-columns:minmax(0,1fr);padding:14px!important;row-gap:2px}" + M + "::before{grid-row:auto;margin-bottom:6px}" + M + ">span{grid-column:1}" + M + " .metric-value{font-size:25px!important}}",
      // compact size: all nine cards in one row on a wide screen, otherwise shorter rows
      "@media(min-width:701px){#metrics{gap:12px!important;margin-bottom:14px!important}" + M + "{min-height:0!important;padding:11px 12px 10px!important;grid-template-columns:34px minmax(0,1fr);column-gap:10px;border-radius:15px!important}" + M + "::before{width:34px!important;height:34px!important;border-radius:11px;background-size:18px 18px!important}" + M + " .metric-label{font-size:13px!important}" + M + " .metric-value{font-size:23px!important;line-height:1.25!important}" + M + " .metric-foot{font-size:12px!important}" + M + "[data-metric=overdue] .metric-foot{font-size:0!important}" + M + "[data-metric=overdue] .metric-foot::after{content:'Past follow-up date';font-size:12px}}",
      "@media(min-width:1650px){#metrics{grid-template-columns:repeat(7,minmax(0,1fr)) 193px 216px!important;gap:8px!important}" + M + "," + M + ":nth-child(n+6){grid-column:auto}" + M + "{padding:10px!important;grid-template-columns:30px minmax(0,1fr);column-gap:8px}" + M + "::before{width:30px!important;height:30px!important;border-radius:10px;background-size:16px 16px!important}" + M + ">span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" + M + "[data-metric=overdue] .metric-label{font-size:0!important}" + M + "[data-metric=overdue] .metric-label::after{content:'Overdue';font-size:13px}" + M + "[data-metric=average-hours] .metric-foot{font-size:11px!important;line-height:17px!important}" +
        [["total", "View all tasks"], ["completed", "View completed"], ["pending", "View pending"], ["in-progress", "View in progress"], ["rate", "View completed"], ["hours", "View timed tasks"], ["overdue", "Past due date"]].map(function (x) {
          var t = M + "[data-metric=" + x[0] + "] .metric-foot"; return t + "{font-size:0!important}" + t + "::after{content:'" + x[1] + "'!important;font-size:12px}";
        }).join("") + "}",
      // tighter top area on every tab: title and its line side by side, all filters and Reset in one row
      "@media(min-width:1101px){main.container{padding-top:12px!important}.page-heading{margin-bottom:8px!important}.page-heading .eyebrow{display:none!important}.page-heading>div:first-child{display:flex;align-items:baseline;gap:12px}.page-heading h2{margin:0!important;font-size:19px!important}.page-heading p{margin:0!important;font-size:12.5px!important}.page-heading .date-note{padding:5px 11px!important}.filters{padding:8px 12px 10px!important;gap:8px!important;margin-bottom:10px!important;border-radius:15px!important}.filters .field{gap:2px}.filters .field label{margin-bottom:1px}.filters .field input,.filters .field select,.filter-actions .btn{min-height:34px!important;height:34px}.filter-actions .btn{padding:0 14px!important;font-size:12.5px!important;white-space:nowrap}}",
      "@media(min-width:1250px){.filters{grid-template-columns:repeat(8,minmax(0,1fr)) auto!important}}",
      "@media(min-width:701px){" + M + "{padding-top:8px!important;padding-bottom:8px!important}" + M + " .metric-value{font-size:21px!important;line-height:1.2!important}}",
      // the panels under the cards
      "@media(max-width:700px){#overviewInsights{display:grid!important;grid-template-columns:minmax(0,1fr)!important}}",
      "#overviewInsights .panel{border-radius:18px!important;padding:22px!important}#overviewInsights h3{font-size:17px!important}#overviewInsights .panel-heading p{font-size:13px!important}",
      "#overviewInsights .priority-table{font-size:14px!important}#overviewInsights .priority-swatch{width:10px!important;height:10px!important}",
      "#overviewInsights .workload-card{border:0!important;border-radius:14px!important;padding:16px 18px!important;background:linear-gradient(110deg,#e9e2ff,#dff1ff)!important}#overviewInsights .workload-card+.workload-card{background:linear-gradient(110deg,#fff4dd,#ffe9e2)!important}",
      "#overviewInsights .workload-label{color:#5d5a72!important;font-size:13px!important}#overviewInsights .workload-name{color:#1c1830!important;font-size:17px!important}#overviewInsights .workload-count{color:#5b3fd6!important;font-size:27px!important}#overviewInsights .workload-card+.workload-card .workload-count{color:#a35f00!important}",
      "html[data-glass=dark] #overviewInsights .workload-card{background:linear-gradient(110deg,#2c2352,#17324a)!important}html[data-glass=dark] #overviewInsights .workload-card+.workload-card{background:linear-gradient(110deg,#3b2e14,#43202a)!important}html[data-glass=dark] #overviewInsights .workload-label{color:#c9d2e6!important}html[data-glass=dark] #overviewInsights .workload-name{color:#f3f4fb!important}html[data-glass=dark] #overviewInsights .workload-count{color:#b9a8ff!important}html[data-glass=dark] #overviewInsights .workload-card+.workload-card .workload-count{color:#ffc861!important}"
    );
    var st = doc.createElement("style");
    st.id = "tasks-overview-style";
    st.textContent = css.join("\n");
    doc.head.appendChild(st);
  }

  // Principal Calls: same look as Task Management (banner, pastel cards, tidier top bar). The page's own buttons and
  // calculations are untouched; this only styles them, moves a few into a menu, and adds a banner that reads the cards.
  function buildCallsLook() {
    var f = document.getElementById("frame-calls"), doc, win;
    try { doc = f && f.contentDocument; win = f && f.contentWindow; } catch (e) { return; }
    if (!doc || !doc.head || !doc.getElementById("calls-tabs-style") || !doc.querySelector(".sidebar") || !doc.querySelector("#kpis .kpi") || doc.getElementById("calls-look-style")) return;
    var svg = function (d, color) {
      return 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="' + color + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + d + "</svg>") + '")';
    };
    var D = ":root[data-theme=dark] ", css = [
      ":root{--g-text:#1c1830;--g-muted:#5d5a72;--g-card:#fff;--g-card-strong:#fff;--g-border:#e6e0f0;--g-line:#eeeaf5;--g-th:#f3f0fa;--g-hover:#f7f4fc;--g-shadow:0 8px 24px rgba(60,40,110,.08);--g-accent:#5b3fd6;--g-accent-soft:#eee9ff;--g-base:#f5f3f9;--g-blob1:transparent;--g-blob2:transparent;--g-blob3:transparent;--g-blob4:transparent;--ok:#0a7564;--ok-bg:#dcf7ef;--wa:#a35f00;--wa-bg:#fff4dd;--er:#b83240;--er-bg:#ffe5e6;--nc:#5d5a72;--nc-bg:#eeecf4;--h1:#e9e2ff;--h2:#dff1ff;--h3:#d9f7ee}",
      ":root[data-theme=dark]{--g-text:#f3f4fb;--g-muted:#aab3c9;--g-card:#171c29;--g-card-strong:#171c29;--g-border:#2b3246;--g-line:#262d3e;--g-input:#111624;--g-th:#222a3c;--g-hover:#1c2232;--g-shadow:none;--g-accent:#b9a8ff;--g-accent-soft:#2c2352;--g-base:#0f141d;--ok:#5fe0c6;--ok-bg:#12392f;--wa:#ffc861;--wa-bg:#3b2e14;--er:#ff9d9d;--er-bg:#43202a;--nc:#aab3c9;--nc-bg:#262c3b;--h1:#2c2352;--h2:#17324a;--h3:#12403a}",
      "body{font-family:Inter,system-ui,-apple-system,'Segoe UI',sans-serif!important}",
      // top bar and tabs, both fixed while scrolling
      "body>header{background:linear-gradient(115deg,#271538,#41215e)!important;border:0!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;z-index:50}",
      ".header-inner{padding:12px 22px!important}body>header h1{color:#fff;font-size:18px}body>header .sub{color:#e2d3f3!important;font-size:13px!important}",
      "body>header .sync-badge{background:rgba(20,184,166,.18)!important;border-color:rgba(94,234,212,.4)!important;box-shadow:none!important;color:#a7f3e4;font-size:12px;padding:7px 12px}",
      "body>header .h-actions{gap:8px}body>header .h-actions .btn{min-height:38px;padding:0 14px!important;font-size:13px!important;box-shadow:none!important}",
      "body>header .h-actions>.btn.s,body>header .calls-menu>.btn{background:rgba(255,255,255,.13)!important;border:1px solid rgba(255,255,255,.24)!important;color:#fff!important}body>header .h-actions>.btn.s:hover,body>header .calls-menu>.btn:hover{background:rgba(255,255,255,.24)!important}",
      ".calls-menu{position:relative}.calls-menu>div{position:absolute;right:0;top:calc(100% + 7px);min-width:225px;padding:6px;border:1px solid var(--g-border);border-radius:13px;background:var(--g-card);box-shadow:0 16px 38px rgba(20,10,40,.3);display:none}.calls-menu.open>div{display:grid;gap:2px}",
      ".calls-menu>div .btn.s{width:100%;justify-content:flex-start;border:0!important;background:transparent!important;color:var(--g-text)!important;font-weight:600!important}.calls-menu>div .btn.s:hover{background:var(--g-hover)!important}",
      "body>.sidebar{position:sticky!important;top:var(--calls-top,63px)!important;z-index:45!important;padding:8px 22px!important;background:var(--g-card)!important}",
      ".sidebar nav button{min-height:40px;padding:0 16px!important;font-size:14px!important;font-weight:600}.sidebar nav button.on{background:linear-gradient(135deg,#271538,#41215e)!important;border-color:transparent!important;color:#fff!important}",
      // filters
      "body>.filter-ribbon{padding:16px 22px 0!important;border:0!important}.filter-inner{padding:0!important}.preset-group{padding:4px!important;gap:4px!important;border-radius:13px!important;box-shadow:none!important}",
      ".preset-btn{min-height:36px;padding:0 13px!important;border-radius:9px!important;font-size:13px!important}.preset-btn.active{background:#5b3fd6!important;color:#fff!important}",
      ".filter-ribbon select,.filter-ribbon .btn{min-height:40px!important;padding:0 12px!important;font-size:13px!important;box-shadow:none!important}.filter-ribbon select{min-width:130px}",
      "body>main{padding:16px 22px 30px!important}#s-dash .grid{gap:18px}#s-dash>.grid.g2,#s-dash>.card{margin-top:18px!important}",
      // banner
      "#calls-hero{display:flex;align-items:center;justify-content:space-between;gap:24px;margin-bottom:18px;padding:22px 28px;border:1px solid var(--g-border);border-radius:18px;background:linear-gradient(110deg,var(--h1),var(--h2) 52%,var(--h3))}",
      "#calls-hero h2{margin:0;font-size:27px;line-height:1.25;font-weight:750;letter-spacing:-.02em;text-wrap:balance}#calls-hero p{margin:7px 0 0;font-size:15px;color:var(--g-muted)}",
      "#calls-hero .ring{position:relative;flex:none;width:116px;height:116px;display:grid;place-items:center;text-align:center}#calls-hero svg{position:absolute;inset:0;transform:rotate(-90deg)}#calls-hero circle{fill:none;stroke-width:10}#calls-hero .a{stroke:var(--g-card)}#calls-hero .b{stroke:#0f9f89;stroke-linecap:round;transition:stroke-dashoffset .9s ease}#calls-hero .ring b{display:block;font-size:19px;line-height:1.2}#calls-hero .ring span{font-size:12px}",
      // cards
      "#kpis{grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:16px!important;margin:0!important}@media(max-width:1000px){#kpis{grid-template-columns:1fr 1fr!important}}",
      "#kpis .kpi{min-height:108px;padding:17px 18px 15px 76px!important;border-radius:18px!important;border:1px solid var(--g-border)!important;background:linear-gradient(135deg,var(--t),var(--g-card) 130%)!important;box-shadow:var(--g-shadow)!important}",
      "#kpis .kpi::before{content:'';position:absolute;left:18px;top:18px;width:42px;height:42px;border-radius:13px;background:var(--g-card) center/21px 21px no-repeat}",
      "#kpis .k-title{color:var(--q)!important;font-size:14px!important;font-weight:600!important;text-transform:none!important;letter-spacing:0!important;margin:0!important;line-height:1.45}#kpis .k-title::first-letter{text-transform:uppercase}",
      "#kpis .k-val{font-size:30px!important;line-height:1.35!important;font-weight:750!important;letter-spacing:-.02em;font-variant-numeric:tabular-nums}#kpis .k-sub{font-size:13px!important;margin:0!important}",
      // the card counts calls, the ring counts schools: say so
      "#kpis .k-red .k-sub{font-size:0!important}#kpis .k-red .k-sub::after{content:'Calls to retry';font-size:13px}",
      // charts
      "#s-dash .card{padding:22px!important;border-radius:18px!important;margin-bottom:0!important}#s-dash .card-hdr{border:0!important;padding:0!important;margin-bottom:14px}#s-dash .card-title{font-size:17px!important;color:var(--g-text)!important}#s-dash .card-hdr .sub{font-size:13px!important}",
      "#donut,#donutLg,#bycsm{--ok:#0f9f89;--wa:#f5a524;--er:#e85655;--nc:#a9a4c0}" + D + "#donutLg," + D + "#donut{--ok:#22b89f;--nc:#6f7793}",
      ".donut-wrap{flex-direction:row!important;gap:26px;justify-content:flex-start!important;padding-top:6px!important}.donut{flex:none;width:164px!important;height:164px!important}.donut-inner{inset:28px!important}.donut-inner b{font-size:27px!important}.donut-inner span{font-size:13px!important;text-transform:none!important}",
      ".donut-lg{grid-template-columns:1fr!important;gap:11px!important;margin:0!important;font-size:14px!important}.donut-lg>div{gap:9px!important}.donut-lg>div>span:first-child{width:11px!important;height:11px!important;border-radius:4px!important}",
      ".days{height:176px!important;gap:6px!important;padding:0!important}.day-col{font-size:12px!important}.day-col span:first-child{font-size:13px!important;color:var(--g-text);margin-bottom:4px}.day-bar{max-width:24px;border-radius:6px 6px 2px 2px!important;background:linear-gradient(180deg,#a893ff,#7c5cff)!important}.day-bar.today{background:linear-gradient(180deg,#5fd9c2,#0f9f89)!important}.days+div{font-size:12px!important}",
      "#bycsm{max-height:206px!important}#bycsm .row{gap:10px;margin:0 0 9px;font-size:14px!important}#bycsm .row .n{width:76px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#bycsm .row .bar{height:11px;background:var(--g-th)!important}#bycsm .row .bar div{border-radius:99px;background:linear-gradient(90deg,#7c5cff,#2b9be6)!important}#bycsm .row>span:last-child{width:86px!important;font-size:13px!important}",
      // tables
      "table{font-size:14px!important}th{padding:10px 12px!important;font-size:12px!important;font-weight:600!important;text-transform:none!important;letter-spacing:0!important}td{padding:11px 12px!important}td>div{font-size:13px!important}td b+div{margin-top:1px}",
      "#retry,#acts{max-height:560px;overflow:auto!important}#retry th,#acts th{position:sticky;top:0;z-index:1}#s-dash .table-container{overflow-x:auto!important}#recentActivity table{min-width:1040px}#recentActivity td:nth-child(6){min-width:220px}@media(max-width:760px){.table-container{overflow-x:auto!important}#retry table,#acts table{min-width:540px}}",
      ".pill{font-size:12px!important;font-weight:600!important;padding:4px 11px!important}.pill-dot{display:none}",
      // buttons
      ".btn{border-radius:11px!important;font-weight:600!important}.btn.ok{background:#0b7d6b!important;box-shadow:none!important}.btn.ok:hover{background:#086456!important}#savePingBtn{background:#1f7a45!important}",
      ".btn:not(.s):not(.ok){background:#5b3fd6!important;color:#fff!important;box-shadow:none!important}#delModal .btn:not(.s){background:#b83240!important}",
      "main .btn.s,.modal .btn.s{box-shadow:none!important}.btn:focus-visible,.preset-btn:focus-visible,nav button:focus-visible,.btn-wa:focus-visible,.btn-em:focus-visible,.fab:focus-visible{outline:2px solid var(--g-accent)!important;outline-offset:2px}",
      "td.col-act .btn.t{min-height:36px;padding:0 13px!important;margin-top:0!important}#s-dash .col-act{width:auto}#st .col-act{white-space:normal;width:270px}#st .col-act .btn.t{margin:2px 0!important}",
      ".btn-wa,.btn-em{min-height:36px;padding:0 11px!important;border-radius:11px!important;font-weight:600!important}.btn-wa{background:var(--ok-bg)!important;color:var(--ok)!important}.btn-em{background:var(--wa-bg)!important;color:var(--wa)!important}",
      "#acts .col-act button,main .btn-ico{width:38px;height:38px;min-height:0;padding:0!important;font-size:0!important;border:0!important;background:var(--g-th) center/18px 18px no-repeat!important}#acts .col-act button:hover{filter:brightness(.95)}" + D + "#acts .col-act button:hover{filter:brightness(1.25)}",
      ".fab{background:#5b3fd6!important;color:#fff!important;box-shadow:0 10px 28px rgba(91,63,214,.4)!important;border-color:rgba(255,255,255,.35)!important;padding:12px 19px!important}",
      ".school-warn{margin-bottom:14px}.card{border-radius:18px!important}#s-log .card,#s-sch .card{padding:20px 22px!important;margin-bottom:18px!important}#s-log .card-title,#s-sch .card-title{font-size:17px!important}#s-log label,#s-sch label,.modal label{font-size:12.5px!important;font-weight:600;text-transform:none!important;margin-bottom:4px}#s-log input:not([type=checkbox]),#s-log select,#s-sch input,#s-sch select{min-height:40px}#escOn{width:auto!important}",
      // compact size: slim banner, and all eight cards in one row on a wide screen (two rows of four on a laptop)
      "@media(min-width:701px){#calls-hero{padding:11px 20px;margin-bottom:14px}#calls-hero h2{font-size:20px}#calls-hero p{margin-top:2px;font-size:13.5px}#calls-hero .ring{width:auto;height:58px;grid-template-columns:58px auto;column-gap:11px;text-align:left}#calls-hero .ring svg{position:static;width:58px;height:58px}#calls-hero circle{stroke-width:13}#calls-hero .ring b{font-size:18px}",
      "#kpis{gap:12px!important}#kpis .kpi{min-height:0;padding:11px 12px 10px 56px!important;border-radius:15px!important}#kpis .kpi::before{left:12px;top:13px;width:34px;height:34px;border-radius:11px;background-size:18px 18px}#kpis .k-title{font-size:13px!important}#kpis .k-val{font-size:23px!important;line-height:1.25!important}#kpis .k-sub,#kpis .k-red .k-sub::after{font-size:12px!important}#s-dash>.grid.g2,#s-dash>.card{margin-top:14px!important}}",
      "@media(min-width:1400px){#kpis{grid-template-columns:repeat(8,minmax(0,1fr))!important}}",
      "body button,body select,body input,body textarea{font-family:inherit!important}body>header .sync-dot.on{background:#2dd4bf!important}#retry td:nth-child(3),#acts td:nth-child(3){white-space:nowrap}",
      "main .btn,.modal .btn{min-height:38px;padding:0 15px!important}#s-dash .g2{grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr))}",
      "@media(max-width:700px){.days{gap:2px!important}.day-col{min-width:0;font-size:10.5px!important}body>header{position:relative!important}body>.sidebar{top:0!important}#calls-hero{flex-direction:column;align-items:flex-start;padding:18px}#calls-hero h2{font-size:22px}#kpis{gap:10px!important}#kpis .kpi{padding:66px 14px 14px!important}#kpis .kpi::before{left:14px;top:14px}#kpis .k-val{font-size:25px!important}.header-inner,.filter-ribbon,body>main{padding-left:14px!important;padding-right:14px!important}.donut-wrap{gap:16px}.donut{width:130px!important;height:130px!important}}"
    ];
    // class, light tint, light ink, dark tint, dark ink, icon
    [["blue", "#e0f1ff", "#1267a8", "#143450", "#8fd0fa", '<path d="M3 21h18M5 21V9l7-5 7 5v12M10 21v-6h4v6"/>'],
     ["indigo", "#e9e2ff", "#5b3fd6", "#2c2352", "#b9a8ff", '<path d="M5 3h4l2 5-2.500 1.500a11 11 0 006 6L16 13l5 2v4a2 2 0 01-2 2A16 16 0 013 5a2 2 0 012-2"/>'],
     ["green", "#dcf7ef", "#0a7564", "#12392f", "#5fe0c6", '<path d="M21 12a9 9 0 11-5-8M8 12l3 3 9-10"/>'],
     ["amber", "#fff4dd", "#a35f00", "#3b2e14", "#ffc861", '<path d="M9 14L4 9l5-5M4 9h10a6 6 0 010 12h-3"/>'],
     ["red", "#ffe5e6", "#b83240", "#43202a", "#ff9d9d", '<circle cx="12" cy="12" r="9"/><path d="M6 6l12 12"/>'],
     ["slate", "#eeecf4", "#5d5a72", "#262c3b", "#aab3c9", '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'],
     ["purple", "#e9e2ff", "#5b3fd6", "#2c2352", "#b9a8ff", '<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>'],
     ["rose", "#ffe5e6", "#b83240", "#43202a", "#ff9d9d", '<path d="M6 3v18M6 4h12l-3 4 3 4H6"/>']
    ].forEach(function (c) {
      var s = "#kpis .k-" + c[0];
      css.push(s + "{--t:" + c[1] + ";--q:" + c[2] + "}" + s + "::before{background-image:" + svg(c[5], c[2]) + "!important}", D + s + "{--t:" + c[3] + ";--q:" + c[4] + "}" + D + s + "::before{background-image:" + svg(c[5], c[4]) + "!important}");
    });
    [['[title="Mark Done"]', "#0a7564", "#5fe0c6", '<path d="M5 13l4 4L19 7"/>'], ['[title="Edit Log"]', "#1c1830", "#f3f4fb", '<path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4"/>'],
     [".btn-wa", "#0a7564", "#5fe0c6", '<path d="M4 20l1.500-4A8 8 0 1112 20a8 8 0 01-4-1zM9 10h6M9 13h4"/>'], [".btn-em", "#a35f00", "#ffc861", '<path d="M3 6h18v12H3zM3 7l9 7 9-7"/>']
    ].forEach(function (b) {
      ["#acts .col-act button" + b[0]].concat(b[0].charAt(0) === "." ? ["main " + b[0] + ".btn-ico"] : []).forEach(function (s) {
        css.push(s + "{background-image:" + svg(b[3], b[1]) + "!important}", D + s + "{background-image:" + svg(b[3], b[2]) + "!important}");
      });
    });
    var st = doc.createElement("style");
    st.id = "calls-look-style";
    st.textContent = css.join("\n");
    doc.head.appendChild(st);

    var q = function (s) { return doc.querySelector(s); }, text = function (e) { return e ? e.textContent.trim() : ""; };
    // The tabs sit just under the header, whatever its height
    var head = q("body>header"), place = function () { if (head.offsetHeight) doc.documentElement.style.setProperty("--calls-top", head.offsetHeight + "px"); };
    place();
    if (win.ResizeObserver) new win.ResizeObserver(place).observe(head);

    // Settings, export, backup and restore move into one menu (the same buttons, not copies)
    var bar = q(".h-actions"), find = function (s) { return [].filter.call(bar.querySelectorAll("button"), function (b) { return (b.getAttribute("onclick") || "").indexOf(s) === 0; })[0]; };
    var items = [find("openSettings"), find("csv("), find("bk("), find("$('imp')")];
    if (items.every(Boolean)) {
      var menu = doc.createElement("div");
      menu.className = "calls-menu";
      menu.innerHTML = '<button type="button" class="btn s" aria-haspopup="true" aria-expanded="false">Data and settings</button><div></div>';
      var trigger = menu.firstChild, openMenu = function (on) { menu.classList.toggle("open", on); trigger.setAttribute("aria-expanded", on ? "true" : "false"); };
      bar.insertBefore(menu, find("logFor"));
      items.forEach(function (b) { b.removeAttribute("style"); menu.lastChild.appendChild(b); });
      items[0].textContent = "Google Sheets settings";
      trigger.addEventListener("click", function (e) { e.stopPropagation(); openMenu(!menu.classList.contains("open")); });
      doc.addEventListener("click", function () { openMenu(false); });
      doc.addEventListener("keydown", function (e) { if (e.key === "Escape" && menu.classList.contains("open")) { openMenu(false); trigger.focus(); } });
      bar.insertBefore(find("openWeeklyPlan"), menu);
    }
    var refresh = find("fetchFromSheets");
    if (refresh) { refresh.removeAttribute("style"); refresh.textContent = "Refresh data"; }
    var feed = doc.getElementById("teamFeedBadge").parentNode.querySelector(".card-title");
    feed.textContent = "Latest calls across the team";

    var hero = doc.createElement("div");
    hero.id = "calls-hero";
    hero.innerHTML = '<div><h2></h2><p></p></div><div class="ring"><svg viewBox="0 0 116 116" aria-hidden="true"><circle class="a" cx="58" cy="58" r="48"></circle><circle class="b" cx="58" cy="58" r="48" stroke-dasharray="301.6"></circle></svg><div><b></b><span>connected</span></div></div>';
    doc.getElementById("s-dash").insertBefore(hero, doc.getElementById("kpis"));

    // After each of the page's own redraws: refresh the banner, scale the 14-day bars, move the action buttons to the end of each row
    function lastCell(id) {
      [].forEach.call(doc.querySelectorAll("#" + id + " tr"), function (tr) { if (!tr.hasAttribute("data-moved")) { tr.setAttribute("data-moved", ""); tr.appendChild(tr.firstElementChild); } });
    }
    function update() {
      var n = {};
      [].forEach.call(doc.querySelectorAll("#kpis .kpi"), function (k) { n[text(k.querySelector(".k-title")).toLowerCase()] = parseInt(text(k.querySelector(".k-val")).replace(/\D/g, ""), 10) || 0; });
      var all = n.schools, wait = n["not called"], late = n.overdue, pct = all ? n.connected / all : 0, csm = doc.getElementById("gf"), sch = doc.getElementById("sf");
      hero.querySelector("h2").textContent = !all ? "No schools to show" : all === 1 ? (wait ? "This school is waiting for its first call" : "This school has had its first call") :
        !wait ? "All " + all + " schools have had a first call" : wait + " of " + all + " schools " + (wait === 1 ? "is" : "are") + " waiting for " + (wait === 1 ? "its" : "their") + " first call";
      lastCell("retry"); lastCell("acts");
      var due = text(doc.querySelector("#acts tbody td"));
      hero.querySelector("p").textContent = (sch && sch.value ? sch.value + ". " : "") + (csm && csm.value ? "CSM: " + csm.value + ". " : "") +
        (!late ? "No follow-ups are overdue." : late === 1 ? "1 follow-up is overdue" + (due ? ", due on " + due : "") + "." : late + " follow-ups are overdue." + (due ? " The oldest was due on " + due + "." : ""));
      hero.querySelector(".ring b").textContent = (pct * 100).toFixed(2) + "%";
      hero.querySelector(".b").style.strokeDashoffset = (301.6 * (1 - pct)).toFixed(1);
      hero.querySelector(".b").style.opacity = pct ? 1 : 0;
      var every = text(doc.getElementById("donutBadge")) === "All Time";
      doc.getElementById("donutBadge").parentNode.querySelector(".card-title").textContent = every ? "Where every school stands" : "Call results";
      q(".donut-inner span").textContent = every ? "schools" : "calls";
      // Buttons that hold only an emoji get a clear icon; ones with a name keep their text
      [].forEach.call(doc.querySelectorAll("main .btn-wa:not(.btn-ico),main .btn-em:not(.btn-ico)"), function (b) { if (!/[a-z]/i.test(b.textContent)) { b.classList.add("btn-ico"); b.setAttribute("aria-label", b.title); } });
      [].forEach.call(doc.querySelectorAll("#days .day-bar"), function (b) { if (!b.hasAttribute("data-s")) { b.setAttribute("data-s", ""); b.style.height = Math.max(4, parseFloat(b.style.height) * 1.6) + "px"; } });
    }
    update();
    var watch = new win.MutationObserver(update);
    ["kpis", "days", "retry", "acts", "recentActivity", "lt"].forEach(function (id) { watch.observe(doc.getElementById(id), { childList: true }); });
  }

  // Edisapp cloud logo: browser tab icon and panel heading
  function applyLogo() {
    var url = new URL("assets/edisapp-cloud.png", location.href).href;
    if (!document.querySelector('link[rel="icon"]')) {
      var link = document.createElement("link");
      link.rel = "icon";
      link.type = "image/png";
      link.href = url;
      document.head.appendChild(link);
    }
    var mark = document.querySelector("#app > .switcher .logo > span");
    if (mark && !mark.querySelector("img")) {
      var img = document.createElement("img");
      img.src = url;
      img.alt = "";
      img.style.cssText = "display:block;width:26px;height:26px";
      mark.textContent = "";
      mark.style.cssText = "vertical-align:middle;margin-right:4px;animation:none";
      mark.appendChild(img);
    }
  }

  buildLeftPanel();
  // Tidier Executive Overview
  if (document.getElementById("view-exec") && !document.getElementById("exec-tidy-js")) {
    var tidyJs = document.createElement("script");
    tidyJs.id = "exec-tidy-js";
    tidyJs.src = "exec-tidy.js?v=2";
    document.head.appendChild(tidyJs);
  }
  // Bitrix Tasks page and its menu item (view only)
  if (document.querySelector("#app .seg") && !document.getElementById("bitrix-tasks-js")) {
    var bitrixJs = document.createElement("script");
    bitrixJs.id = "bitrix-tasks-js";
    bitrixJs.src = "bitrix-tasks.js?v=13";
    document.head.appendChild(bitrixJs);
  }
  applyLogo();
  styleCallsFrame();
  styleTasksMenu();
  trimTaskEntry();
  keepSupportOnItsTab();
  var navSeg = document.querySelector("#app .seg");
  if (navSeg) new MutationObserver(syncNavTheme).observe(navSeg, { attributes: true, subtree: true, attributeFilter: ["aria-selected"] });
  injectStyles();
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", applyOverrides);
  } else {
    applyOverrides();
  }
  var exec = document.getElementById("view-exec");
  if (exec) {
    new MutationObserver(applyOverrides).observe(exec, { childList: true, subtree: true });
  }
  var tasksFrame = document.getElementById("frame-tasks");
  if (tasksFrame) {
    tasksFrame.addEventListener("load", cleanTasksFrame);
    tasksFrame.addEventListener("load", styleTasksMenu);
    tasksFrame.addEventListener("load", trimTaskEntry);
    tasksFrame.addEventListener("load", keepSupportOnItsTab);
    tasksFrame.addEventListener("load", applyTaskAnalytics);
    tasksFrame.addEventListener("load", styleTaskOverview);
  }
  var callsFrame = document.getElementById("frame-calls");
  if (callsFrame) {
    callsFrame.addEventListener("load", sortCallsCsmList);
    callsFrame.addEventListener("load", styleCallsFrame);
    callsFrame.addEventListener("load", buildCallsLook);
  }
  var sdmFrame = document.getElementById("frame-sdm");
  if (sdmFrame) {
    sdmFrame.addEventListener("load", styleSdmFrame);
  }
  setInterval(function () {
    syncNavTheme();
    styleCallsFrame();
    buildCallsLook();
    cleanTasksFrame();
    styleTasksMenu();
    trimTaskEntry();
    keepSupportOnItsTab();
    applyTaskAnalytics();
    styleTaskOverview();
    sortCallsCsmList();
    updateCallsSyncTime();
    styleSdmFrame();
    formatExecPulseDecimals();
    formatTasksTabDecimals();
    updateTasksSyncTime();
    fixSyncDots();
  }, 1500); // Auto-sync SDM Report from Google Sheets every 2 minutes
  function triggerSdmAutoSync() { try { if (document.hidden) return; var f = document.getElementById("frame-sdm"); var win = f && f.contentWindow; if (win && typeof win.autoRefreshShared === "function") { win.autoRefreshShared(); } } catch (e) {} }
  if (!window.__sdmAutoSyncTimer) { window.__sdmAutoSyncTimer = setInterval(triggerSdmAutoSync, 120000); }
})();
