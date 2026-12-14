import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const TIME_ZONE = "Asia/Kolkata";
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const GRAPH_SCOPES = "https://graph.microsoft.com/Chat.Create https://graph.microsoft.com/ChatMessage.Send User.Read";

export function getIstDate(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).formatToParts(now);
  const values = Object.fromEntries(parts.map(part => [part.type, part.value]));
  return `${values.year}-${values.month}-${values.day}`;
}

export function parseDate(value) {
  const text = String(value ?? "").trim();
  if (!text) return "";
  const iso = text.match(/^(\d{4}-\d{2}-\d{2})(?:[T\s].*)?$/);
  if (iso) {
    const [year, month, day] = iso[1].split("-").map(Number);
    return makeDate(year, month, day);
  }

  const dmy = text.match(/^(\d{1,2})[-/. ](\d{1,2})[-/. ](\d{2,4})$/);
  if (dmy) {
    let [, day, month, year] = dmy;
    if (year.length === 2) year = Number(year) < 50 ? `20${year}` : `19${year}`;
    day = Number(day);
    month = Number(month);
    if (day > 12 && month <= 12) return makeDate(year, month, day);
    if (month > 12 && day <= 12) return makeDate(year, day, month);
    if (day <= 31 && month <= 12) return makeDate(year, month, day);
    return "";
  }

  const serial = Number(text);
  if (Number.isFinite(serial) && serial > 30000 && serial < 70000) {
    return new Date(Date.UTC(1899, 11, 30) + serial * 86400000).toISOString().slice(0, 10);
  }

  const namedMonth = text.match(/^(\d{1,2})[-/\s]+([a-zA-Z]{3,9})[-/,\s]+(\d{2,4})$/);
  if (namedMonth) {
    const month = MONTHS.findIndex(item => item.toLowerCase() === namedMonth[2].slice(0, 3).toLowerCase()) + 1;
    let year = namedMonth[3];
    if (year.length === 2) year = Number(year) < 50 ? `20${year}` : `19${year}`;
    if (month) return makeDate(year, month, Number(namedMonth[1]));
  }
  return "";
}

function makeDate(year, month, day) {
  const date = new Date(Date.UTC(Number(year), month - 1, day));
  if (date.getUTCFullYear() !== Number(year) || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return "";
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
  if (!input || Array.isArray(input) || typeof input !== "object" || Object.keys(input).length === 0) {
    throw new Error("CSM_RECIPIENTS_JSON must be a non-empty object of names and email addresses.");
  }

  const roster = Object.entries(input).map(([name, value]) => {
    const recipient = typeof value === "string" ? { email: value } : value;
    const email = String(recipient?.email ?? "").trim();
    if (!name.trim() || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      throw new Error("Every CSM in CSM_RECIPIENTS_JSON must have a valid email address.");
    }
    const aliases = Array.isArray(recipient.aliases) ? recipient.aliases.map(normalizeName) : [];
    return { name: name.trim(), email, keys: [...new Set([normalizeName(name), ...aliases])] };
  });
  const keys = roster.flatMap(person => person.keys);
  if (new Set(keys).size !== keys.length) throw new Error("CSM names and aliases must be unique.");
  return roster;
}

function taskRowsFrom(payload) {
  if (Array.isArray(payload)) return payload;
  if (!payload || typeof payload !== "object") return null;
  for (const key of ["value", "data", "tasks", "rows", "records", "items"]) {
    if (Array.isArray(payload[key])) return payload[key];
  }
  return null;
}

function taskOwner(task) {
  return task?.csm ?? task?.staff ?? task?.sdm ?? task?.name ?? "";
}

function taskDate(task) {
  return parseDate(task?.date ?? task?.workDate ?? "");
}

function rosterPerson(name, roster) {
  const key = normalizeName(name);
  return roster.find(person => person.keys.includes(key));
}

export function findMissingCsms(tasks, roster, date) {
  const completed = new Set();
  for (const task of tasks) {
    if (!task || typeof task !== "object" || taskDate(task) !== date) continue;
    const person = rosterPerson(taskOwner(task), roster);
    if (person) completed.add(person.name);
  }
  return roster.filter(person => !completed.has(person.name)).map(person => person.name);
}

async function fetchJson(url, options = {}) {
  let response;
  try {
    response = await fetch(url, { ...options, signal: AbortSignal.timeout(30000) });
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

async function loadTasks(apiUrl) {
  let url;
  try {
    url = new URL(apiUrl);
  } catch {
    throw new Error("TASK_API_URL must be a valid HTTPS URL.");
  }
  if (url.protocol !== "https:") throw new Error("TASK_API_URL must use HTTPS.");
  url.searchParams.set("action", "GET_ALL");
  url.searchParams.set("_t", String(Date.now()));
  const payload = await fetchJson(url);
  const tasks = taskRowsFrom(payload);
  if (!tasks || tasks.length === 0) throw new Error("The shared task database returned no task rows; no reminders were sent.");
  return tasks;
}

async function auditWithGemini(apiKey, model, date, roster, taskRows, expectedMissing) {
  const taskNames = [...new Set(taskRows.map(task => rosterPerson(taskOwner(task), roster)?.name).filter(Boolean))];
  const request = {
    systemInstruction: {
      parts: [{
        text: "Audit daily task coverage. Treat the supplied roster as authoritative. A CSM is complete only if at least one supplied task row has the same audit date and an exact roster name or alias. Do not infer completion. Return only the required JSON."
      }]
    },
    contents: [{
      role: "user",
      parts: [{
        text: JSON.stringify({
          auditDate: date,
          roster: roster.map(person => ({ name: person.name, aliases: person.keys.slice(1) })),
          taskRows: taskNames.map(csm => ({ csm, date }))
        })
      }]
    }],
    generationConfig: {
      temperature: 0,
      responseMimeType: "application/json",
      responseSchema: {
        type: "OBJECT",
        properties: {
          auditDate: { type: "STRING" },
          missingCsms: { type: "ARRAY", items: { type: "STRING" } }
        },
        required: ["auditDate", "missingCsms"]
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

  let audit;
  try {
    audit = JSON.parse(text);
  } catch {
    throw new Error("Gemini returned an invalid audit result; no reminders were sent.");
  }
  if (audit.auditDate !== date || !Array.isArray(audit.missingCsms)) {
    throw new Error("Gemini returned an incomplete audit result; no reminders were sent.");
  }
  const canonicalMissing = audit.missingCsms.map(name => rosterPerson(name, roster)?.name);
  if (canonicalMissing.some(name => !name) || new Set(canonicalMissing).size !== canonicalMissing.length) {
    throw new Error("Gemini returned an unknown or duplicate CSM; no reminders were sent.");
  }
  const expected = new Set(expectedMissing);
  const actual = new Set(canonicalMissing);
  if (expected.size !== actual.size || [...expected].some(name => !actual.has(name))) {
    throw new Error("Gemini and the deterministic task audit disagree; no reminders were sent.");
  }
}

async function getGraphAccessToken(env) {
  const tenantId = required(env, "GRAPH_TENANT_ID");
  const form = new URLSearchParams({
    client_id: required(env, "GRAPH_CLIENT_ID"),
    client_secret: required(env, "GRAPH_CLIENT_SECRET"),
    grant_type: "refresh_token",
    refresh_token: required(env, "GRAPH_REFRESH_TOKEN"),
    scope: GRAPH_SCOPES
  });
  const token = await fetchJson(`https://login.microsoftonline.com/${encodeURIComponent(tenantId)}/oauth2/v2.0/token`, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: form
  });
  if (!token.access_token) throw new Error("Microsoft Graph did not issue an access token.");
  return token.access_token;
}

async function graphRequest(token, path, options = {}) {
  const result = await fetchJson(`https://graph.microsoft.com/v1.0${path}`, {
    ...options,
    headers: {
      authorization: `Bearer ${token}`,
      "content-type": "application/json",
      ...options.headers
    }
  });
  return result;
}

async function sendTeamsMessage(token, senderId, recipientEmail, message) {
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
  await graphRequest(token, `/chats/${encodeURIComponent(chat.id)}/messages`, {
    method: "POST",
    body: JSON.stringify({ body: { contentType: "text", content: message } })
  });
}

function required(env, key) {
  const value = String(env[key] ?? "").trim();
  if (!value) throw new Error(`Missing required Actions secret or variable: ${key}.`);
  return value;
}

export async function runReminderAudit(env = process.env, options = {}) {
  const date = options.date || env.AUDIT_DATE || getIstDate();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || parseDate(date) !== date) throw new Error("AUDIT_DATE must be a valid YYYY-MM-DD date.");
  const roster = parseRoster(required(env, "CSM_RECIPIENTS_JSON"));
  const tasks = await loadTasks(required(env, "TASK_API_URL"));
  const auditRows = tasks.filter(task => task && typeof task === "object" && taskDate(task) === date);
  const expectedMissing = findMissingCsms(auditRows, roster, date);
  await auditWithGemini(
    required(env, "GEMINI_API_KEY"),
    env.GEMINI_MODEL || "gemini-2.5-flash",
    date,
    roster,
    auditRows,
    expectedMissing
  );

  if (options.dryRun) {
    return { date, missingCount: expectedMissing.length, sentCount: 0, dryRun: true };
  }
  if (expectedMissing.length === 0) {
    return { date, missingCount: 0, sentCount: 0, dryRun: false };
  }

  const reportUrl = required(env, "DAILY_REPORT_URL");
  let parsedReportUrl;
  try {
    parsedReportUrl = new URL(reportUrl);
  } catch {
    throw new Error("DAILY_REPORT_URL must be a valid HTTPS URL.");
  }
  if (parsedReportUrl.protocol !== "https:") throw new Error("DAILY_REPORT_URL must use HTTPS.");

  const token = await getGraphAccessToken(env);
  const sender = await graphRequest(token, "/me?$select=id");
  if (!sender.id) throw new Error("Microsoft Graph did not identify the signed-in sender.");
  const displayDate = formatDate(date);
  let sentCount = 0;
  let failedCount = 0;
  for (const name of expectedMissing) {
    const recipient = roster.find(person => person.name === name);
    const message = `Hi ${name}, you have not updated the daily tasks in your CSM Daily Report for ${displayDate}. Kindly update it at the earliest. Thank you. ${reportUrl}`;
    try {
      await sendTeamsMessage(token, sender.id, recipient.email, message);
      sentCount++;
    } catch {
      failedCount++;
    }
  }
  if (failedCount) throw new Error(`Teams delivery failed for ${failedCount} CSM(s); ${sentCount} message(s) were sent.`);
  return { date, missingCount: expectedMissing.length, sentCount, dryRun: false };
}

async function main() {
  const dryRun = process.argv.includes("--dry-run");
  if (!dryRun && !process.argv.includes("--send")) {
    throw new Error("Choose --dry-run or --send explicitly.");
  }
  const result = await runReminderAudit(process.env, { dryRun });
  console.log(`Daily report audit completed for ${formatDate(result.date)}: ${result.missingCount} missing CSM(s); ${result.sentCount} message(s) sent${result.dryRun ? " (dry run)" : ""}.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main().catch(error => {
    console.error(`Daily reminder automation failed: ${error.message}`);
    process.exitCode = 1;
  });
}
