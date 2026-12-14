import { execFile } from "node:child_process";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { promisify } from "node:util";

const TIME_ZONE = "Asia/Kolkata";
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const CSM_NAMES = ["Elvi", "Jane", "Jasmin", "Jeril", "Jerin", "Merin", "Micheal", "Nestor", "Rajesh", "Seethal", "Vidhya"];
const EXCLUDED_NAMES = ["Naveen", "Jizry", "Anoop", "Nibitha", "Reshma", "Dibin"];
const GRAPH_SCOPES = "https://graph.microsoft.com/Chat.Create https://graph.microsoft.com/ChatMessage.Send https://graph.microsoft.com/Files.Read.All User.Read";
const execFileAsync = promisify(execFile);
const moduleDirectory = dirname(fileURLToPath(import.meta.url));

export function getIstTime(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: TIME_ZONE,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit"
  }).formatToParts(now);
  const values = Object.fromEntries(parts.map(part => [part.type, part.value]));
  return {
    date: `${values.year}-${values.month}-${values.day}`,
    minutes: Number(values.hour) * 60 + Number(values.minute)
  };
}

export function getIstDate(now = new Date()) {
  return getIstTime(now).date;
}

export function parseDate(value) {
  const text = String(value ?? "").trim();
  if (!text) return "";
  const iso = text.match(/^(\d{4}-\d{2}-\d{2})(?:[T\s].*)?$/);
  if (iso) {
    const [year, month, day] = iso[1].split("-").map(Number);
    return makeDate(year, month, day);
  }
  for (const [pattern, order] of [
    [/^(\d{1,2})[-/. ](\d{1,2})[-/. ](\d{2,4})$/, "dmy"],
    [/^(\d{1,2})[-/\s]+([a-zA-Z]{3,9})[-/,\s]+(\d{2,4})$/, "dmy-name"]
  ]) {
    const match = text.match(pattern);
    if (!match) continue;
    let year;
    let month;
    let day;
    if (order === "dmy") {
      day = Number(match[1]);
      month = Number(match[2]);
      year = match[3];
      if (day > 12 && month <= 12) return makeDate(year, month, day);
      if (month > 12 && day <= 12) return makeDate(year, day, month);
      if (day <= 31 && month <= 12) return makeDate(year, month, day);
      return "";
    }
    day = Number(match[1]);
    month = MONTHS.findIndex(item => item.toLowerCase() === match[2].slice(0, 3).toLowerCase()) + 1;
    year = match[3];
    if (month) return makeDate(year, month, day);
  }
  const serial = Number(text);
  if (Number.isFinite(serial) && serial > 30000 && serial < 70000) {
    return new Date(Date.UTC(1899, 11, 30) + serial * 86400000).toISOString().slice(0, 10);
  }
  return "";
}

function makeDate(year, month, day) {
  year = Number(year);
  if (String(year).length === 2) year += year < 50 ? 2000 : 1900;
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return "";
  return `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function formatDate(date) {
  const [year, month, day] = date.split("-").map(Number);
  if (!makeDate(year, month, day)) throw new Error("Invalid audit date.");
  return `${String(day).padStart(2, "0")}-${MONTHS[month - 1]}-${year}`;
}

function normalizeName(value) {
  return String(value ?? "").trim().toLowerCase().replace(/[^a-z0-9]/g, "");
}

export function parseRoster(json) {
  let input;
  try {
    input = JSON.parse(json);
  } catch {
    throw new Error("CSM_RECIPIENTS_JSON must be valid JSON.");
  }
  if (!input || Array.isArray(input) || typeof input !== "object") {
    throw new Error("CSM_RECIPIENTS_JSON must be a JSON object.");
  }
  const provided = Object.keys(input);
  if (provided.length !== CSM_NAMES.length || CSM_NAMES.some(name => !Object.hasOwn(input, name))) {
    throw new Error("CSM_RECIPIENTS_JSON must contain exactly the 11 approved CSMs.");
  }
  if (provided.some(name => !CSM_NAMES.includes(name))) {
    throw new Error("CSM_RECIPIENTS_JSON contains an unapproved recipient.");
  }
  return CSM_NAMES.map(name => {
    const email = String(input[name] ?? "").trim();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      throw new Error("Every approved CSM must have a valid Teams email address.");
    }
    return { name, email };
  });
}

export function parseNameInput(value, roster) {
  const excluded = new Set(EXCLUDED_NAMES.map(normalizeName));
  const byKey = new Map(roster.map(person => [normalizeName(person.name), person.name]));
  const names = new Set();
  for (const item of String(value ?? "").split(/[,\n;]+/).map(entry => entry.trim()).filter(Boolean)) {
    const key = normalizeName(item);
    if (["none", "n/a", "na", "-"].includes(key)) continue;
    if (excluded.has(key)) continue;
    const canonical = byKey.get(key);
    if (!canonical) throw new Error("Skip list contains a name outside the approved CSM roster.");
    names.add(canonical);
  }
  return names;
}

export function buildSkipped(roster, leaveNames, saturdayOffNames, date, saturdayOffProvided = true) {
  const day = new Date(`${date}T00:00:00Z`).getUTCDay();
  if (day !== 6 && saturdayOffNames.size) {
    throw new Error("Saturday off names can only be supplied for a Saturday audit.");
  }
  if (day === 6 && !saturdayOffProvided) {
    throw new Error("On Saturdays, supply the names marked SO (or enter none).");
  }
  const saturdayOff = day === 6 ? saturdayOffNames : new Set();
  return roster
    .filter(person => leaveNames.has(person.name) || saturdayOff.has(person.name))
    .map(person => ({
      name: person.name,
      reason: leaveNames.has(person.name) ? "leave" : "SO"
    }));
}

async function fetchJson(url, options = {}) {
  let response;
  try {
    response = await fetch(url, { ...options, signal: AbortSignal.timeout(45000) });
  } catch {
    throw new Error("A required service could not be reached.");
  }
  if (!response.ok) throw new Error(`A required service returned HTTP ${response.status}.`);
  try {
    return await response.json();
  } catch {
    throw new Error("A required service returned invalid JSON.");
  }
}

function required(env, key) {
  const value = String(env[key] ?? "").trim();
  if (!value) throw new Error(`Missing required Actions secret: ${key}.`);
  return value;
}

async function getGraphAccessToken(env) {
  const form = new URLSearchParams({
    client_id: required(env, "GRAPH_CLIENT_ID"),
    client_secret: required(env, "GRAPH_CLIENT_SECRET"),
    grant_type: "refresh_token",
    refresh_token: required(env, "GRAPH_REFRESH_TOKEN"),
    scope: GRAPH_SCOPES
  });
  const token = await fetchJson(`https://login.microsoftonline.com/${encodeURIComponent(required(env, "GRAPH_TENANT_ID"))}/oauth2/v2.0/token`, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: form
  });
  if (!token.access_token) throw new Error("Microsoft Graph did not issue an access token.");
  return token.access_token;
}

async function graphRequest(token, pathOrUrl, options = {}) {
  const url = pathOrUrl.startsWith("https://")
    ? pathOrUrl
    : `https://graph.microsoft.com/v1.0${pathOrUrl}`;
  if (new URL(url).origin !== "https://graph.microsoft.com") {
    throw new Error("Microsoft Graph returned an unexpected continuation URL.");
  }
  return fetchJson(url, {
    ...options,
    headers: {
      authorization: `Bearer ${token}`,
      "content-type": "application/json",
      ...options.headers
    }
  });
}

function shareIdFromUrl(shareUrl) {
  let parsed;
  try {
    parsed = new URL(shareUrl);
  } catch {
    throw new Error("SHAREPOINT_FOLDER_URL must be a valid HTTPS SharePoint URL.");
  }
  if (parsed.protocol !== "https:" || !parsed.hostname.endsWith(".sharepoint.com")) {
    throw new Error("SHAREPOINT_FOLDER_URL must be an HTTPS SharePoint URL.");
  }
  const encoded = Buffer.from(shareUrl, "utf8").toString("base64")
    .replace(/=+$/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
  return `u!${encoded}`;
}

async function listFolderFiles(token, shareUrl) {
  const shareId = encodeURIComponent(shareIdFromUrl(shareUrl));
  const folder = await graphRequest(token, `/shares/${shareId}/driveItem?$select=id,name,folder,parentReference`);
  const driveId = folder.parentReference?.driveId;
  if (!folder.folder || !folder.id || !driveId) throw new Error("The SharePoint link did not resolve to a readable folder.");
  let next = `https://graph.microsoft.com/v1.0/drives/${encodeURIComponent(driveId)}/items/${encodeURIComponent(folder.id)}/children?$select=id,name,file,folder`;
  const files = [];
  while (next) {
    const page = await graphRequest(token, next);
    if (!Array.isArray(page.value)) throw new Error("SharePoint returned an invalid folder listing.");
    files.push(...page.value.filter(item => item.file));
    next = page["@odata.nextLink"] || "";
  }
  return { driveId, files };
}

async function downloadWorkbook(token, driveId, item, destination) {
  let response;
  try {
    response = await fetch(`https://graph.microsoft.com/v1.0/drives/${encodeURIComponent(driveId)}/items/${encodeURIComponent(item.id)}/content`, {
      headers: { authorization: `Bearer ${token}` },
      redirect: "follow",
      signal: AbortSignal.timeout(45000)
    });
  } catch {
    throw new Error("A CSM workbook could not be downloaded from SharePoint.");
  }
  if (!response.ok) throw new Error("A CSM workbook could not be downloaded from SharePoint.");
  const content = Buffer.from(await response.arrayBuffer());
  if (content.length < 100 || content.length > 25 * 1024 * 1024) {
    throw new Error("A CSM workbook had an unexpected file size.");
  }
  await writeFile(destination, content, { mode: 0o600 });
}

async function inspectWorkbook(filePath, auditDate) {
  try {
    const { stdout } = await execFileAsync("python3", [
      join(moduleDirectory, "read_csm_workbook.py"),
      filePath,
      auditDate
    ], { maxBuffer: 8 * 1024 * 1024, timeout: 30000 });
    return JSON.parse(stdout);
  } catch {
    throw new Error("A CSM workbook could not be safely parsed; no messages were sent.");
  }
}

function expectedWorkbookName(name) {
  return `CSM DAILY REPORT - ${name}.xlsx`.toLowerCase();
}

async function loadWorkbookData(token, roster, skipped, auditDate, sharepointFolderUrl) {
  const { driveId, files } = await listFolderFiles(token, sharepointFolderUrl);
  const tempDirectory = await mkdtemp(join(tmpdir(), "csm-report-audit-"));
  try {
    const workbooks = [];
    for (const person of roster) {
      if (skipped.some(item => item.name === person.name)) continue;
      const expected = expectedWorkbookName(person.name);
      const matches = files.filter(item => String(item.name ?? "").trim().toLowerCase() === expected);
      if (matches.length > 1) throw new Error("SharePoint contains duplicate CSM workbook names.");
      if (!matches.length) {
        workbooks.push({ name: person.name, fileFound: false });
        continue;
      }
      const filePath = join(tempDirectory, `${person.name}.xlsx`);
      await downloadWorkbook(token, driveId, matches[0], filePath);
      const workbook = await inspectWorkbook(filePath, auditDate);
      if (String(workbook.firstSheet?.name ?? "").trim().toUpperCase() !== "DAILY REPORT") {
        throw new Error("A CSM workbook does not have the expected first sheet; no messages were sent.");
      }
      workbooks.push({
        name: person.name,
        fileFound: true,
        firstSheet: workbook.firstSheet,
        otherSheets: workbook.otherSheets
      });
    }
    return workbooks;
  } finally {
    await rm(tempDirectory, { recursive: true, force: true });
  }
}

export async function auditWithGemini(apiKey, model, date, workbooks) {
  const request = {
    systemInstruction: {
      parts: [{
        text: "Audit the supplied CSM Daily Report workbook extracts for the audit date. The first worksheet is the DAILY REPORT sheet. Only rows with the audit date in column A count. If the first sheet's latest date is earlier than the audit date or it has no matching date rows, check the other worksheet for the audit date (the workbook's month sheet). A row counts as updated only when it has real activity: call counts, ticket counts, WhatsApp, other departments, or a substantive call summary. A row containing only a school name, blank cells, zeroes, dashes, or placeholders is not activity. Use the first sheet's context rows only as column labels; evaluate only matching-date rows. Do not infer activity from historical rows. Return one updated boolean per supplied CSM, preserving each exact roster name. Do not include skipped CSMs."
      }]
    },
    contents: [{
      role: "user",
      parts: [{
        text: JSON.stringify({ auditDate: date, workbooks })
      }]
    }],
    generationConfig: {
      temperature: 0,
      responseMimeType: "application/json",
      responseSchema: {
        type: "OBJECT",
        properties: {
          results: {
            type: "ARRAY",
            items: {
              type: "OBJECT",
              properties: {
                name: { type: "STRING" },
                updated: { type: "BOOLEAN" }
              },
              required: ["name", "updated"]
            }
          }
        },
        required: ["results"]
      }
    }
  };
  const result = await fetchJson(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-goog-api-key": apiKey },
    body: JSON.stringify(request)
  });
  const text = result?.candidates?.[0]?.content?.parts?.map(part => part.text || "").join("").trim();
  if (!text) throw new Error("Gemini did not return an audit result; no reminders were sent.");
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error("Gemini returned an invalid audit result; no reminders were sent.");
  }
  if (!Array.isArray(parsed.results)) throw new Error("Gemini returned an incomplete audit result; no reminders were sent.");
  const expected = workbooks.filter(workbook => workbook.fileFound).map(workbook => workbook.name).sort();
  const results = parsed.results;
  if (results.length !== expected.length) throw new Error("Gemini did not audit every workbook; no reminders were sent.");
  const seen = new Set();
  for (const item of results) {
    if (!item || !expected.includes(item.name) || typeof item.updated !== "boolean" || seen.has(item.name)) {
      throw new Error("Gemini returned an invalid CSM audit result; no reminders were sent.");
    }
    seen.add(item.name);
  }
  if (expected.some(name => !seen.has(name))) throw new Error("Gemini omitted a CSM; no reminders were sent.");
  return new Map(results.map(item => [item.name, item.updated]));
}

async function createChat(token, senderId, recipientEmail) {
  const member = idOrUpn => ({
    "@odata.type": "#microsoft.graph.aadUserConversationMember",
    roles: ["owner"],
    "user@odata.bind": `https://graph.microsoft.com/v1.0/users('${String(idOrUpn).replace(/'/g, "''")}')`
  });
  const chat = await graphRequest(token, "/chats", {
    method: "POST",
    body: JSON.stringify({
      chatType: "oneOnOne",
      members: [member(senderId), member(recipientEmail)]
    })
  });
  if (!chat.id) throw new Error("Microsoft Graph did not create a Teams chat.");
  return chat.id;
}

async function sendTeamsMessage(token, senderId, recipientEmail, message) {
  const chatId = await createChat(token, senderId, recipientEmail);
  await graphRequest(token, `/chats/${encodeURIComponent(chatId)}/messages`, {
    method: "POST",
    body: JSON.stringify({ body: { contentType: "text", content: message } })
  });
}

function summaryText(date, result, phase, messageStatuses = new Map()) {
  const displayDate = formatDate(date);
  const updated = result.updated;
  const pending = result.notUpdated;
  const skipped = result.skipped.map(item => `${item.name} (${item.reason})`);
  const messaged = pending.filter(name => messageStatuses.get(name) === "sent");
  const notUpdated = phase === "final" ? messaged : pending;
  const notUpdatedLabel = phase === "final" ? "Not updated (messaged)" : "Not updated (pending until 5:45 PM)";
  const lines = [
    `CSM Daily Report audit · ${displayDate} · ${phase === "preliminary" ? "5:30 PM review" : "5:45 PM result"}`,
    `${notUpdatedLabel}: ${notUpdated.length ? notUpdated.join(", ") : "None"}`,
    `Updated: ${updated.length ? updated.join(", ") : "None"}`,
    `Skipped (SO or leave): ${skipped.length ? skipped.join(", ") : "None"}`
  ];
  if (phase === "final") {
    const failed = notUpdated.filter(name => messageStatuses.get(name) === "failed");
    if (failed.length) lines.push(`Messages not sent: ${failed.join(", ")}`);
  }
  return lines.join("\n");
}

async function audit(date, roster, skipped, env) {
  const token = await getGraphAccessToken(env);
  const workbooks = await loadWorkbookData(token, roster, skipped, date, required(env, "SHAREPOINT_FOLDER_URL"));
  const found = workbooks.filter(workbook => workbook.fileFound);
  const geminiResults = found.length
    ? await auditWithGemini(required(env, "GEMINI_API_KEY"), env.GEMINI_MODEL || "gemini-2.5-flash", date, found)
    : new Map();
  const skippedNames = new Set(skipped.map(item => item.name));
  const updated = [];
  const notUpdated = [];
  for (const person of roster) {
    if (skippedNames.has(person.name)) continue;
    const workbook = workbooks.find(item => item.name === person.name);
    if (workbook?.fileFound && geminiResults.get(person.name) === true) updated.push(person.name);
    else notUpdated.push(person.name);
  }
  return { token, workbooks, updated, notUpdated, skipped };
}

async function requireGitHubContext(env, date) {
  if (env.GITHUB_RUN_ATTEMPT && env.GITHUB_RUN_ATTEMPT !== "1") {
    throw new Error("Workflow reruns are blocked to prevent duplicate reminders.");
  }
  const repo = required(env, "GITHUB_REPOSITORY");
  const runId = required(env, "GITHUB_RUN_ID");
  const token = required(env, "GITHUB_TOKEN");
  const response = await fetchJson(`https://api.github.com/repos/${repo}/actions/workflows/daily-report-reminders.yml/runs?event=workflow_dispatch&per_page=100`, {
    headers: {
      authorization: `Bearer ${token}`,
      accept: "application/vnd.github+json",
      "x-github-api-version": "2022-11-28"
    }
  });
  const currentRun = String(runId);
  const duplicate = (response.workflow_runs || []).some(run =>
    String(run.id) !== currentRun &&
    getIstDate(new Date(run.created_at)) === date &&
    !/dry-run=true/i.test(String(run.display_title ?? ""))
  );
  if (duplicate) throw new Error("A reminder workflow has already started today; refusing to send duplicate Teams messages.");
}

async function sendPhaseSummary(token, senderId, summaryEmail, senderUpn, date, result, phase, statuses) {
  if (summaryEmail.toLowerCase() === senderUpn.toLowerCase()) {
    throw new Error("AUDIT_SUMMARY_EMAIL must be different from the Teams sender account.");
  }
  await sendTeamsMessage(token, senderId, summaryEmail, summaryText(date, result, phase, statuses));
}

async function getSenderId(token) {
  const sender = await graphRequest(token, "/me?$select=id");
  if (!sender.id) throw new Error("Microsoft Graph did not identify the signed-in Teams sender.");
  return sender.id;
}

async function waitUntilSendTime(date) {
  const sendAt = 17 * 60 + 45;
  while (true) {
    const current = getIstTime();
    if (current.date !== date) throw new Error("The audit date changed before reminder delivery.");
    if (current.minutes >= sendAt) return;
    await new Promise(resolve => setTimeout(resolve, Math.min(30000, (sendAt - current.minutes) * 60000)));
  }
}

export async function runReminderWorkflow(env = process.env, options = {}) {
  const date = options.date || getIstDate();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || parseDate(date) !== date) throw new Error("Audit date must be a valid YYYY-MM-DD date.");
  const start = getIstTime(options.now);
  if (start.date !== date || start.minutes >= 17 * 60 + 45) {
    throw new Error("Start the daily audit before 5:45 PM India time on the audit date.");
  }
  const roster = parseRoster(required(env, "CSM_RECIPIENTS_JSON"));
  const leaveNames = parseNameInput(env.LEAVE_NAMES, roster);
  const saturdayOffNames = parseNameInput(env.SATURDAY_OFF_NAMES, roster);
  const skipped = buildSkipped(roster, leaveNames, saturdayOffNames, date, Boolean(String(env.SATURDAY_OFF_NAMES ?? "").trim()));
  const preliminary = await audit(date, roster, skipped, env);

  if (options.dryRun) return {
    date,
    preliminary: { updated: preliminary.updated.length, notUpdated: preliminary.notUpdated.length, skipped: preliminary.skipped.length },
    sentCount: 0,
    dryRun: true
  };

  await requireGitHubContext(env, date);
  const senderId = await getSenderId(preliminary.token);
  const summaryEmail = required(env, "AUDIT_SUMMARY_EMAIL");
  const senderUpn = required(env, "GRAPH_SENDER_UPN");
  await sendPhaseSummary(preliminary.token, senderId, summaryEmail, senderUpn, date, preliminary, "preliminary");
  await waitUntilSendTime(date);

  const finalAudit = await audit(date, roster, skipped, env);
  const finalSenderId = finalAudit.token === preliminary.token ? senderId : await getSenderId(finalAudit.token);
  const statuses = new Map();
  for (const name of finalAudit.notUpdated) {
    const recipient = roster.find(person => person.name === name);
    const message = `Hi ${name}, you have not updated the daily tasks in your CSM Daily Report for ${formatDate(date)}. Kindly update it at the earliest. Thank you.`;
    try {
      await sendTeamsMessage(finalAudit.token, finalSenderId, recipient.email, message);
      statuses.set(name, "sent");
    } catch {
      statuses.set(name, "failed");
    }
  }
  await sendPhaseSummary(
    finalAudit.token,
    finalSenderId,
    summaryEmail,
    senderUpn,
    date,
    finalAudit,
    "final",
    statuses
  );
  return {
    date,
    preliminary: { updated: preliminary.updated.length, notUpdated: preliminary.notUpdated.length, skipped: preliminary.skipped.length },
    final: { updated: finalAudit.updated.length, notUpdated: finalAudit.notUpdated.length, skipped: finalAudit.skipped.length },
    sentCount: [...statuses.values()].filter(status => status === "sent").length,
    failedCount: [...statuses.values()].filter(status => status === "failed").length,
    dryRun: false
  };
}

async function main() {
  const dryRun = process.argv.includes("--dry-run");
  if (!dryRun && !process.argv.includes("--send")) {
    throw new Error("Choose --dry-run or --send explicitly.");
  }
  const result = await runReminderWorkflow(process.env, { dryRun });
  console.log(`Report audit completed for ${formatDate(result.date)}: preliminary missing ${result.preliminary.notUpdated}; final missing ${result.final?.notUpdated ?? "not sent"}; messages sent ${result.sentCount}.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main().catch(error => {
    console.error(`Daily reminder workflow failed: ${error.message}`);
    process.exitCode = 1;
  });
}
