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
  function applyOverrides() {
    injectStyles();
    var card = document.getElementById("callback-exec-card");
    if (card) card.remove();
    var linkbars = document.querySelectorAll(".dtc-linkbar");
    for (var i = 0; i < linkbars.length; i++) {
      linkbars[i].remove();
    }
    fixSyncDots();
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
})();
