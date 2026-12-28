// Remote overrides for Eloit CSM Workspace (editable directly via GitHub MCP)
(function () {
  var STYLE_ID = "exec-overrides-style";
  var PINNED_TOP = ["abin", "anoop"];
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

  function csmSortBucket(name) {
    var key = (name || "").trim().toLowerCase();
    var pIdx = PINNED_TOP.indexOf(key);
    if (pIdx !== -1) return pIdx; // 0: Abin, 1: Anoop
    if (CORE_CSMS.indexOf(key) !== -1) return 3; // existing CSMs
    return 2; // newly added CSMs always directly below Anoop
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
    if (rows.length < 2) return;

    var currentNames = rows.map(function (r) {
      var n = r.querySelector(".n");
      return n ? n.textContent.trim() : "";
    });

    var sorted = rows.slice().sort(function (a, b) {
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
  setInterval(function () {
    cleanTasksFrame();
    sortCallsCsmList();
  }, 1500);
})();
