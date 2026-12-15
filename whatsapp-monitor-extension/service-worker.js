"use strict";

const STORAGE_KEY = "eloit_whatsapp_activity_report_v1";
const GROUP_PREFIX = "edisapp by eloit";
const DAY_MS = 86400000;
let writes = Promise.resolve();

function emptyReport() {
  return {groups: [], importedAt: "", fileName: "", updatedAt: "", monitorLastSeenAt: ""};
}

function isDashboardSender(sender) {
  return typeof sender.url === "string" &&
    sender.url.startsWith("https://dibinabku.github.io/Eloit-csm-workspace/");
}

function isWhatsAppSender(sender) {
  return typeof sender.url === "string" && sender.url.startsWith("https://web.whatsapp.com/");
}

function cleanName(value) {
  return typeof value === "string" ? value.trim() : "";
}

function isMonitoredGroup(name) {
  return name.toLocaleLowerCase().startsWith(GROUP_PREFIX);
}

function timestampNow() {
  return new Date().toISOString();
}

function normalizeImport(report, current) {
  if (!report || !Array.isArray(report.groups) || report.groups.length > 500) {
    throw new Error("The imported report is invalid or too large.");
  }
  const seen = new Set();
  const importedAt = Date.parse(report.importedAt) || Date.now();
  const groups = report.groups.map(group => {
    const name = cleanName(group && group.name);
    if (!name || !isMonitoredGroup(name)) throw new Error("The import contains an unsupported group name.");
    const key = name.toLocaleLowerCase();
    if (seen.has(key)) throw new Error("The import contains duplicate group names.");
    seen.add(key);
    const days = group.daysInactive;
    if (days !== null && (!Number.isSafeInteger(days) || days < 0)) {
      throw new Error("The import contains an invalid inactivity value.");
    }
    const lastActiveAt = Number.isFinite(group.lastActiveAt)
      ? group.lastActiveAt
      : days === null ? null : importedAt - days * DAY_MS;
    return {
      name,
      lastActive: typeof group.lastActive === "string" ? group.lastActive.trim() : "",
      daysInactive: days,
      lastActiveAt,
      assignedCsm: typeof group.assignedCsm === "string" ? group.assignedCsm.trim() : ""
    };
  });
  return {
    groups,
    importedAt: typeof report.importedAt === "string" ? report.importedAt : timestampNow(),
    fileName: typeof report.fileName === "string" ? report.fileName.slice(0, 200) : "",
    updatedAt: timestampNow(),
    monitorLastSeenAt: current.monitorLastSeenAt || ""
  };
}

function applyActivity(report, item, isNewMessage) {
  const name = cleanName(item && item.name);
  if (!name || !isMonitoredGroup(name)) return;
  let group = report.groups.find(entry => entry.name.toLocaleLowerCase() === name.toLocaleLowerCase());
  if (!group) {
    group = {name, lastActive: "", daysInactive: null, lastActiveAt: null, assignedCsm: ""};
    report.groups.push(group);
  }
  const activityAt = isNewMessage ? Date.now() : Number(item.activityAt);
  if (Number.isFinite(activityAt) && activityAt > 0 &&
      (group.lastActiveAt === null || !Number.isFinite(group.lastActiveAt) || activityAt > group.lastActiveAt)) {
    group.lastActiveAt = activityAt;
    group.daysInactive = Math.max(0, Math.floor((Date.now() - activityAt) / DAY_MS));
    group.lastActive = typeof item.lastActive === "string" && item.lastActive.trim()
      ? item.lastActive.trim()
      : new Date(activityAt).toLocaleString();
  }
}

function updateReport(mutator, sendResponse) {
  writes = writes.then(() => new Promise(resolve => {
    chrome.storage.local.get(STORAGE_KEY, stored => {
      if (chrome.runtime.lastError) {
        sendResponse({ok: false, error: chrome.runtime.lastError.message});
        resolve();
        return;
      }
      const current = stored[STORAGE_KEY] || emptyReport();
      let next;
      try {
        next = mutator(current);
      } catch (error) {
        sendResponse({ok: false, error: error.message || "Could not update the local report."});
        resolve();
        return;
      }
      chrome.storage.local.set({[STORAGE_KEY]: next}, () => {
        if (chrome.runtime.lastError) {
          sendResponse({ok: false, error: chrome.runtime.lastError.message});
        } else {
          sendResponse({ok: true, report: next});
        }
        resolve();
      });
    });
  }));
  return true;
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === "WA_GET_REPORT") {
    if (!isDashboardSender(sender)) {
      sendResponse({ok: false, error: "Report access is limited to the Eloit dashboard."});
      return;
    }
    chrome.storage.local.get(STORAGE_KEY, stored => {
      if (chrome.runtime.lastError) {
        sendResponse({ok: false, error: chrome.runtime.lastError.message});
      } else {
        sendResponse({ok: true, report: stored[STORAGE_KEY] || emptyReport()});
      }
    });
    return true;
  }

  if (message.type === "WA_IMPORT_REPORT" && isDashboardSender(sender)) {
    return updateReport(current => normalizeImport(message.report, current), sendResponse);
  }

  if (message.type === "WA_CLEAR_REPORT" && isDashboardSender(sender)) {
    return updateReport(current => ({
      ...emptyReport(),
      monitorLastSeenAt: current.monitorLastSeenAt || "",
      updatedAt: timestampNow()
    }), sendResponse);
  }

  if (message.type === "WA_DISCOVER_BATCH" && isWhatsAppSender(sender)) {
    return updateReport(current => {
      const next = {...current, groups: Array.isArray(current.groups) ? current.groups : []};
      (Array.isArray(message.groups) ? message.groups.slice(0, 500) : [])
        .forEach(item => applyActivity(next, item, false));
      next.monitorLastSeenAt = timestampNow();
      next.updatedAt = next.monitorLastSeenAt;
      return next;
    }, sendResponse);
  }

  if (message.type === "WA_NEW_ACTIVITY" && isWhatsAppSender(sender)) {
    return updateReport(current => {
      const next = {...current, groups: Array.isArray(current.groups) ? current.groups : []};
      applyActivity(next, message.group, true);
      next.monitorLastSeenAt = timestampNow();
      next.updatedAt = next.monitorLastSeenAt;
      return next;
    }, sendResponse);
  }

  if (message.type === "WA_HEARTBEAT" && isWhatsAppSender(sender)) {
    return updateReport(current => ({
      ...current,
      groups: Array.isArray(current.groups) ? current.groups : [],
      monitorLastSeenAt: timestampNow(),
      updatedAt: timestampNow()
    }), sendResponse);
  }

  return false;
});
