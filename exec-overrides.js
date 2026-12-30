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
    repairSdmCharts(win, doc);
    formatSdmTabDecimals(doc);
    updateSdmSyncTime(doc);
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
      "aside.sidebar{grid-column:1!important;grid-row:2!important;position:static!important;display:block!important;width:auto!important;height:auto!important;min-height:0!important;margin:0!important;padding:8px 18px!important;border:0!important;border-bottom:1px solid var(--g-line)!important;border-radius:0!important;box-shadow:none!important;overflow-x:auto!important;scrollbar-width:none}",
      "aside.sidebar::-webkit-scrollbar{display:none}",
      "aside.sidebar .side-nav,aside.sidebar .exec-nav-group{display:flex!important;flex-direction:row!important;align-items:center!important;gap:4px!important;width:max-content!important}",
      "aside.sidebar .exec-nav-group-title,aside.sidebar .sidebar-footer{display:none!important}",
      "aside.sidebar .side-link{width:auto!important;white-space:nowrap!important;padding:8px 13px!important}",
      "aside.sidebar .side-link .side-count:not([hidden]){margin-left:2px!important}",
      "}"
    ].join("\n");
    doc.head.appendChild(st);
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
  }
  var callsFrame = document.getElementById("frame-calls");
  if (callsFrame) {
    callsFrame.addEventListener("load", sortCallsCsmList);
    callsFrame.addEventListener("load", styleCallsFrame);
  }
  var sdmFrame = document.getElementById("frame-sdm");
  if (sdmFrame) {
    sdmFrame.addEventListener("load", styleSdmFrame);
  }
  setInterval(function () {
    syncNavTheme();
    styleCallsFrame();
    cleanTasksFrame();
    styleTasksMenu();
    trimTaskEntry();
    keepSupportOnItsTab();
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
