// Remote overrides for Eloit CSM Workspace (editable directly via GitHub MCP)
(function () {
  function hideOverdueCallbacks() {
    var card = document.getElementById("callback-exec-card");
    if (card) card.remove();
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", hideOverdueCallbacks);
  } else {
    hideOverdueCallbacks();
  }
  var exec = document.getElementById("view-exec");
  if (exec) {
    new MutationObserver(hideOverdueCallbacks).observe(exec, { childList: true, subtree: true });
  }
})();
