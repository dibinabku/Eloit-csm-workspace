// Remote overrides for Eloit CSM Workspace (editable directly via GitHub MCP)
(function () {
  var STYLE_ID = "exec-overrides-style";
  var HIDDEN_PORTFOLIO_CSMS = ["abin", "anoop"];
  var CORE_CSMS = [
    "elvi", "jane", "jasmin", "jasmine", "jeril", "jerin",
    "merin", "micheal", "michael", "nestor", "rajesh",
    "seethal", "vidhya", "divya", "nibitha", "reshma"
  ];

  var SIDEBAR_COLLAPSE_KEY = "eloit_sidebar_collapsed_v1";

  function injectSidebarToggle() {
    var header = document.querySelector("#app > header.switcher");
    if (!header || document.getElementById("exec-sb-toggle")) return;
    var btn = document.createElement("button");
    btn.id = "exec-sb-toggle";
    btn.type = "button";
    btn.className = "bar-btn";
    btn.title = "Collapse / Expand left panel";
    btn.setAttribute("aria-label", "Collapse or expand navigation panel");
    var isCollapsed = false;
    try { isCollapsed = localStorage.getItem(SIDEBAR_COLLAPSE_KEY) === "1"; } catch (e) {}
    if (isCollapsed) document.body.classList.add("exec-sb-collapsed");
    btn.textContent = isCollapsed ? "»" : "« Collapse";
    btn.addEventListener("click", function () {
      var collapsed = document.body.classList.toggle("exec-sb-collapsed");
      btn.textContent = collapsed ? "»" : "« Collapse";
      try { localStorage.setItem(SIDEBAR_COLLAPSE_KEY, collapsed ? "1" : "0"); } catch (e) {}
    });
    var logo = header.querySelector(".logo");
    if (logo && logo.nextSibling) header.insertBefore(btn, logo.nextSibling);
    else header.appendChild(btn);
  }

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = [
      "#callback-exec-card { display: none !important; }",
      ".dtc-linkbar { display: none !important; }",
      "@media (min-width: 781px) {",
      "  #app { flex-direction: row !important; align-items: stretch !important; }",
      "  #app > header.switcher {",
      "    width: 234px !important;",
      "    flex: 0 0 234px !important;",
      "    flex-direction: column !important;",
      "    align-items: stretch !important;",
      "    gap: 6px !important;",
      "    margin: 8px 0 8px 8px !important;",
      "    padding: 14px 10px 12px !important;",
      "    border-radius: 16px !important;",
      "    overflow-y: auto !important;",
      "    overflow-x: hidden !important;",
      "    transition: width 0.22s cubic-bezier(.22,1,.36,1), flex-basis 0.22s cubic-bezier(.22,1,.36,1), padding 0.22s ease !important;",
      "  }",
      "  #app > header.switcher .logo {",
      "    display: flex !important;",
      "    align-items: center !important;",
      "    gap: 6px !important;",
      "    margin: 0 0 4px !important;",
      "    padding: 2px 6px 10px !important;",
      "    border-bottom: 1px solid var(--g-border) !important;",
      "    font-size: 13.5px !important;",
      "    white-space: nowrap !important;",
      "    overflow: hidden !important;",
      "  }",
      "  #exec-sb-toggle {",
      "    width: 100% !important;",
      "    justify-content: center !important;",
      "    font-size: 11.5px !important;",
      "    padding: 5px 8px !important;",
      "    margin-bottom: 4px !important;",
      "    border-radius: 10px !important;",
      "    opacity: 0.85;",
      "  }",
      "  #exec-sb-toggle:hover { opacity: 1; }",
      "  #app > header.switcher .seg {",
      "    display: flex !important;",
      "    flex-direction: column !important;",
      "    align-items: stretch !important;",
      "    gap: 4px !important;",
      "    padding: 0 !important;",
      "    background: transparent !important;",
      "    border: none !important;",
      "    border-radius: 0 !important;",
      "    overflow: visible !important;",
      "  }",
      "  #app > header.switcher .seg .tab {",
      "    width: 100% !important;",
      "    justify-content: flex-start !important;",
      "    text-align: left !important;",
      "    padding: 10px 12px !important;",
      "    border-radius: 11px !important;",
      "    font-size: 13px !important;",
      "    white-space: nowrap !important;",
      "  }",
      "  #app > header.switcher .spacer { flex: 1 1 auto !important; min-height: 10px !important; }",
      "  #app > header.switcher > .bar-btn { width: 100% !important; justify-content: center !important; border-radius: 10px !important; }",
      "  #app > header.switcher .user-chip { width: 100% !important; overflow: hidden !important; }",
      "  #app > header.switcher .user-chip span:last-child { min-width: 0 !important; overflow: hidden !important; }",
      "  #app > header.switcher .user-chip small { display: block !important; overflow: hidden !important; text-overflow: ellipsis !important; white-space: nowrap !important; }",
      "  #app > main.frames { flex: 1 1 auto !important; min-width: 0 !important; min-height: 0 !important; }",
      "  body.exec-sb-collapsed #app > header.switcher { width: 64px !important; flex: 0 0 64px !important; padding: 12px 8px !important; }",
      "  body.exec-sb-collapsed #app > header.switcher .logo { justify-content: center !important; font-size: 0 !important; padding: 2px 0 10px !important; }",
      "  body.exec-sb-collapsed #app > header.switcher .logo span { font-size: 16px !important; }",
      "  body.exec-sb-collapsed #app > header.switcher .seg .tab { font-size: 0 !important; justify-content: center !important; padding: 10px 0 !important; gap: 0 !important; }",
      "  body.exec-sb-collapsed #app > header.switcher .seg .tab::first-letter { font-size: 17px !important; }",
      "  body.exec-sb-collapsed #app > header.switcher .user-chip { justify-content: center !important; padding: 4px !important; }",
      "  body.exec-sb-collapsed #app > header.switcher .user-chip > span:last-child { display: none !important; }",
      "  body.exec-sb-collapsed #app > header.switcher > .bar-btn { font-size: 11px !important; padding: 7px 4px !important; overflow: hidden !important; }",
      "  body.exec-sb-collapsed #app > header.switcher > #latestUsageLink,",
      "  body.exec-sb-collapsed #app > header.switcher > #logoutBtn { font-size: 0 !important; }",
      "  body.exec-sb-collapsed #app > header.switcher > #latestUsageLink::before { content: '↗'; font-size: 14px !important; }",
      "  body.exec-sb-collapsed #app > header.switcher > #logoutBtn::before { content: '↵'; font-size: 14px !important; }",
      "  body.exec-sb-collapsed #app > header.switcher > #themeBtn { font-size: 0 !important; }",
      "  body.exec-sb-collapsed #app > header.switcher > #themeBtn::first-letter { font-size: 15px !important; }",
      "}",
      "@media (max-width: 780px) { #exec-sb-toggle { display: none !important; } }"
    ].join("\n");
    (document.head || document.documentElement).appendChild(style);
  }

  function fixSyncDots() {
    var dots = document.querySelectorAll(".xv-sdot");
    for (var i = 0; i < dots.length; i++) {
      var dot = dots[i].querySelector("i");
      if (!dot) continue;
      var txt = (dots[i].textContent || "").trim();
      var color = /error|fail|offline/i.test(txt)
        ? "#ef4444"
        : /syncing|loading/i.test(txt)
          ? "#f59e0b"
          : "#10b981";
      dot.style.background = color;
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
        "article.panel:has(#followupReliability) { display: none !important; }"
      ].join("\n");
      (doc.head || doc.documentElement).appendChild(st);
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
        ".glass-panel:has(#kpiTotalTasks),.glass-panel:has(#dashClosureVal),.glass-panel:has(#sumKpiTasks){background:linear-gradient(135deg,#d1fae5 0%,#f0fdf4 100%)!important;border-color:#a7f3d0!important;border-top:3px solid #10b981!important;}",
        ".glass-panel:has(#kpiTotalHours),.glass-panel:has(#dashSlaVal),.glass-panel:has(#sumKpiHours){background:linear-gradient(135deg,#dbeafe 0%,#f0f9ff 100%)!important;border-color:#bfdbfe!important;border-top:3px solid #0ea5e9!important;}",
        ".glass-panel:has(#dashHygieneVal){background:linear-gradient(135deg,#ede9fe 0%,#f5f3ff 100%)!important;border-color:#ddd6fe!important;border-top:3px solid #8b5cf6!important;}",
        ".glass-panel:has(#kpiOpenTasks),.glass-panel:has(#sumKpiOpen){background:linear-gradient(135deg,#fef3c7 0%,#fffbeb 100%)!important;border-color:#fde68a!important;border-top:3px solid #f59e0b!important;}",
        ".glass-panel:has(#kpiIncompleteCount),.glass-panel:has(#dashHighPrioVal),.glass-panel:has(#sumKpiAttention){background:linear-gradient(135deg,#ffe4e6 0%,#fff1f2 100%)!important;border-color:#fecdd3!important;border-top:3px solid #f43f5e!important;}",
        ".glass-panel:has(#execAvgDailyHrs){background:linear-gradient(135deg,#ccfbf1 0%,#f0fdfa 100%)!important;border-color:#99f6e4!important;border-top:3px solid #0d9488!important;}",
        ".glass-panel:has(#execAvgMins){background:linear-gradient(135deg,#e0e7ff 0%,#eef2ff 100%)!important;border-color:#c7d2fe!important;border-top:3px solid #4f46e5!important;}",
        ".glass-panel:has(#execTicketRatio){background:linear-gradient(135deg,#fce7f3 0%,#fdf2f8 100%)!important;border-color:#fbcfe8!important;border-top:3px solid #db2777!important;}",
        ".glass-panel:has(#execPeakDay){background:linear-gradient(135deg,#ffedd5 0%,#fff7ed 100%)!important;border-color:#fed7aa!important;border-top:3px solid #ea580c!important;}",
        ".glass-panel:has(#dashClosureVal),.glass-panel:has(#dashSlaVal),.glass-panel:has(#dashHygieneVal),.glass-panel:has(#dashHighPrioVal){transition:translate 0.25s cubic-bezier(0.22,1,0.36,1),scale 0.25s cubic-bezier(0.22,1,0.36,1),box-shadow 0.25s ease,border-color 0.25s ease!important;}",
        ".glass-panel:has(#dashClosureVal):hover,.glass-panel:has(#dashSlaVal):hover,.glass-panel:has(#dashHygieneVal):hover,.glass-panel:has(#dashHighPrioVal):hover{translate:0 -5px!important;scale:1.015!important;}",
        ".glass-panel:has(#dashClosureVal):hover{border-color:#10b981!important;box-shadow:0 16px 32px -8px rgba(16,185,129,0.28),0 0 0 3px rgba(16,185,129,0.16)!important;}",
        ".glass-panel:has(#dashSlaVal):hover{border-color:#0ea5e9!important;box-shadow:0 16px 32px -8px rgba(14,165,233,0.28),0 0 0 3px rgba(14,165,233,0.16)!important;}",
        ".glass-panel:has(#dashHygieneVal):hover{border-color:#8b5cf6!important;box-shadow:0 16px 32px -8px rgba(139,92,246,0.28),0 0 0 3px rgba(139,92,246,0.16)!important;}",
        ".glass-panel:has(#dashHighPrioVal):hover{border-color:#f43f5e!important;box-shadow:0 16px 32px -8px rgba(244,63,94,0.28),0 0 0 3px rgba(244,63,94,0.16)!important;}",
        ".glass-panel:has(#dashClosureVal) .relative,.glass-panel:has(#dashSlaVal) .relative,.glass-panel:has(#dashHygieneVal) .relative,.glass-panel:has(#dashHighPrioVal) .relative{transition:scale 0.25s cubic-bezier(0.22,1,0.36,1)!important;}",
        ".glass-panel:has(#dashClosureVal):hover .relative,.glass-panel:has(#dashSlaVal):hover .relative,.glass-panel:has(#dashHygieneVal):hover .relative,.glass-panel:has(#dashHighPrioVal):hover .relative{scale:1.07!important;}"
      ].join("\n");
      (doc.head || doc.documentElement).appendChild(st);
    }

    // 2. Inside the main Eloit CSM Workspace, leadership is already signed in:
    //    auto-activate EXEC session so the redundant old SDM login box never shows.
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

  function applyOverrides() {
    injectStyles();
    injectSidebarToggle();
    var card = document.getElementById("callback-exec-card");
    if (card) card.remove();
    var linkbars = document.querySelectorAll(".dtc-linkbar");
    for (var i = 0; i < linkbars.length; i++) {
      linkbars[i].remove();
    }
    fixSyncDots();
    cleanTasksFrame();
    sortCallsCsmList();
    styleSdmFrame();
  }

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
  }
  var callsFrame = document.getElementById("frame-calls");
  if (callsFrame) {
    callsFrame.addEventListener("load", sortCallsCsmList);
  }
  var sdmFrame = document.getElementById("frame-sdm");
  if (sdmFrame) {
    sdmFrame.addEventListener("load", styleSdmFrame);
  }
  setInterval(function () {
    cleanTasksFrame();
    sortCallsCsmList();
    styleSdmFrame();
  }, 1500);
})();
