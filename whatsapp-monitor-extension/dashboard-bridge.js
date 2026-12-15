"use strict";

const STORAGE_KEY = "eloit_whatsapp_activity_report_v1";
const PAGE_SOURCE = "eloit-wa-dashboard";
const EXTENSION_SOURCE = "eloit-wa-extension";

function publishReport(report) {
  window.postMessage({source: EXTENSION_SOURCE, type: "REPORT", report}, location.origin);
}

function requestReport() {
  chrome.runtime.sendMessage({type: "WA_GET_REPORT"}, response => {
    if (chrome.runtime.lastError) {
      window.postMessage({
        source: EXTENSION_SOURCE,
        type: "ERROR",
        message: "Could not read the local WhatsApp monitor."
      }, location.origin);
    } else if (response && response.ok) {
      publishReport(response.report);
    }
  });
}

window.addEventListener("message", event => {
  if (event.source !== window || event.origin !== location.origin ||
      !event.data || event.data.source !== PAGE_SOURCE) return;

  if (event.data.type === "GET_REPORT") {
    requestReport();
    return;
  }

  if (event.data.type === "IMPORT_REPORT") {
    chrome.runtime.sendMessage({type: "WA_IMPORT_REPORT", report: event.data.report}, response => {
      if (chrome.runtime.lastError) {
        window.postMessage({
          source: EXTENSION_SOURCE,
          type: "ERROR",
          message: "Could not sync the imported report to the local monitor."
        }, location.origin);
      } else if (response && response.ok) {
        publishReport(response.report);
      } else if (response) {
        window.postMessage({source: EXTENSION_SOURCE, type: "ERROR", message: response.error}, location.origin);
      }
    });
    return;
  }

  if (event.data.type === "CLEAR_REPORT") {
    chrome.runtime.sendMessage({type: "WA_CLEAR_REPORT"}, response => {
      if (response && response.ok) publishReport(response.report);
      else if (response) {
        window.postMessage({source: EXTENSION_SOURCE, type: "ERROR", message: response.error}, location.origin);
      }
    });
  }
});

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && changes[STORAGE_KEY]) publishReport(changes[STORAGE_KEY].newValue);
});
