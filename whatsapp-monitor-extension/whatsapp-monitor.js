"use strict";

(function(){
  const GROUP_PREFIX = "edisapp by eloit";
  const DAYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
  const seenRows = new Map();
  let listRoot = null;
  let observer = null;
  let initialized = false;
  let debounceTimer = 0;
  let heartbeatTimer = 0;

  function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  function normalized(value) {
    return String(value || "").replace(/[\u200e\u200f\u202a-\u202e]/g, "")
      .replace(/\s+/g, " ").trim().toLocaleLowerCase();
  }

  function findScrollable(element) {
    let node = element;
    while (node && node !== document.body) {
      const overflow = getComputedStyle(node).overflowY;
      if ((overflow === "auto" || overflow === "scroll") && node.scrollHeight > node.clientHeight) return node;
      node = node.parentElement;
    }
    return element;
  }

  function getRow(titleElement) {
    return titleElement.closest('div[role="row"]') ||
      titleElement.closest('div[role="listitem"]') ||
      titleElement.closest('div[tabindex="-1"]') ||
      (titleElement.parentElement && titleElement.parentElement.parentElement &&
        titleElement.parentElement.parentElement.parentElement);
  }

  function getTimeText(row, title) {
    const lines = row.innerText.split("\n").map(line => line.trim()).filter(Boolean);
    for (const line of lines) {
      if (line === title) continue;
      if (/\d{1,2}[\/.-]\d{1,2}[\/.-]\d{2,4}/.test(line) ||
          /^(yesterday|today|monday|tuesday|wednesday|thursday|friday|saturday|sunday)$/i.test(line) ||
          /\d{1,2}:\d{2}/.test(line)) return line;
    }
    return "";
  }

  function rowSignature(row, name, timeText) {
    const previewLines = row.innerText.split("\n").map(line => line.trim()).filter(line =>
      line && line !== name && line !== timeText && !/^\d+$/.test(line)
    );
    return normalized([timeText].concat(previewLines).join("|"));
  }

  function parsedActivityTime(value) {
    const text = normalized(value);
    if (!text) return null;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const dateMatch = text.match(/(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{2,4})/);
    const dayLabel = text.split(/\s+/)[0];
    let date = null;
    if (dateMatch) {
      let year = Number(dateMatch[3]);
      if (year < 100) year += 2000;
      const month = Number(dateMatch[2]) - 1;
      const day = Number(dateMatch[1]);
      date = new Date(year, month, day);
      if (date.getFullYear() !== year || date.getMonth() !== month || date.getDate() !== day) date = null;
    } else if (dayLabel === "yesterday") {
      date = new Date(today.getTime() - 86400000);
    } else if (dayLabel === "today" || /\d{1,2}:\d{2}/.test(text)) {
      date = today;
    } else {
      const dayIndex = DAYS.indexOf(dayLabel);
      if (dayIndex >= 0) {
        let difference = (today.getDay() - dayIndex + 7) % 7;
        if (difference === 0) difference = 7;
        date = new Date(today.getTime() - difference * 86400000);
      }
    }
    if (!date || Number.isNaN(date.getTime())) return null;
    const timeMatch = text.match(/(\d{1,2}):(\d{2})/);
    if (timeMatch) {
      let hours = Number(timeMatch[1]);
      const minutes = Number(timeMatch[2]);
      const meridiem = text.match(/\b(am|pm)\b/)?.[1];
      if (meridiem === "am" && hours === 12) hours = 0;
      if (meridiem === "pm" && hours < 12) hours += 12;
      date.setHours(hours, minutes, 0, 0);
    }
    return date.getTime();
  }

  function groupRows() {
    return [...listRoot.querySelectorAll("span[title]")].flatMap(titleElement => {
      const name = (titleElement.getAttribute("title") || "").trim();
      if (!name || !normalized(name).startsWith(GROUP_PREFIX)) return [];
      const row = getRow(titleElement);
      if (!row) return [];
      const timeText = getTimeText(row, name);
      return [{
        name,
        row,
        timeText,
        activityAt: parsedActivityTime(timeText),
        signature: rowSignature(row, name, timeText)
      }];
    });
  }

  function send(message) {
    chrome.runtime.sendMessage(message, response => {
      if (chrome.runtime.lastError) console.error("WhatsApp activity monitor:", chrome.runtime.lastError.message);
      else if (response && !response.ok) console.error("WhatsApp activity monitor:", response.error);
    });
  }

  async function discoverGroups() {
    const scroller = findScrollable(listRoot);
    const originalTop = scroller.scrollTop;
    const discovered = new Map();
    let lastTop = -1;
    let attempts = 0;
    scroller.scrollTop = 0;
    await sleep(250);

    while (scroller.scrollTop !== lastTop && attempts < 200) {
      lastTop = scroller.scrollTop;
      groupRows().forEach(item => {
        const key = normalized(item.name);
        seenRows.set(key, item.signature);
        const old = discovered.get(key);
        if (!old || (item.activityAt && (!old.activityAt || item.activityAt > old.activityAt))) {
          discovered.set(key, {name: item.name, activityAt: item.activityAt, lastActive: item.timeText});
        }
      });
      scroller.scrollTop += Math.max(250, Math.floor(scroller.clientHeight * 0.75));
      attempts++;
      await sleep(180);
    }
    groupRows().forEach(item => {
      const key = normalized(item.name);
      seenRows.set(key, item.signature);
      const old = discovered.get(key);
      if (!old || (item.activityAt && (!old.activityAt || item.activityAt > old.activityAt))) {
        discovered.set(key, {name: item.name, activityAt: item.activityAt, lastActive: item.timeText});
      }
    });
    scroller.scrollTop = originalTop;
    await sleep(200);
    groupRows().forEach(item => seenRows.set(normalized(item.name), item.signature));
    initialized = true;
    send({type: "WA_DISCOVER_BATCH", groups: [...discovered.values()]});
    send({type: "WA_HEARTBEAT"});
  }

  function scanForChanges() {
    if (!initialized || !listRoot || !listRoot.isConnected) return;
    groupRows().forEach(item => {
      const key = normalized(item.name);
      const previous = seenRows.get(key);
      seenRows.set(key, item.signature);
      if (previous === undefined) {
        send({
          type: "WA_DISCOVER_BATCH",
          groups: [{name: item.name, activityAt: item.activityAt, lastActive: item.timeText}]
        });
      } else if (previous !== item.signature) {
        if (item.activityAt) {
          send({
            type: "WA_NEW_ACTIVITY",
            group: {name: item.name, activityAt: item.activityAt, lastActive: item.timeText}
          });
        }
      }
    });
  }

  async function attach() {
    if (observer) observer.disconnect();
    if (heartbeatTimer) clearInterval(heartbeatTimer);
    listRoot = document.querySelector("#pane-side");
    if (!listRoot) return false;
    initialized = false;
    await discoverGroups();
    observer = new MutationObserver(() => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(scanForChanges, 400);
    });
    observer.observe(listRoot, {subtree: true, childList: true, characterData: true, attributes: true});
    heartbeatTimer = setInterval(() => send({type: "WA_HEARTBEAT"}), 30000);
    return true;
  }

  async function start() {
    for (let attempt = 0; attempt < 120; attempt++) {
      if (await attach()) break;
      await sleep(1000);
    }
    setInterval(() => {
      if (!listRoot || !listRoot.isConnected) attach();
    }, 5000);
  }

  start();
})();
