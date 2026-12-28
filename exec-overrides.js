// Remote overrides for Eloit CSM Workspace (editable directly via GitHub MCP)
(function () {
  var STYLE_ID = "exec-overrides-style";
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
  setInterval(cleanTasksFrame, 1500);
})();
