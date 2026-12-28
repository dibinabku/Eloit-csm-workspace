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
      ".dtc-linkbar { display: none !important; }"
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
        ".glass-panel:has(#dashClosureVal),.glass-panel:has(#dashSlaVal),.glass-panel:has(#dashHygieneVal),.glass-panel:has(#dashHighPrioVal){animation:none!important;transition:none!important;transform:none!important;}",
        ".glass-panel:has(#dashClosureVal) *,.glass-panel:has(#dashSlaVal) *,.glass-panel:has(#dashHygieneVal) *,.glass-panel:has(#dashHighPrioVal) *{animation:none!important;transition:none!important;}"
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
