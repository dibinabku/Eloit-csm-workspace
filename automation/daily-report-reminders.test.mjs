import assert from "node:assert/strict";
import test from "node:test";
import {
  auditWithGemini,
  buildSkipped,
  formatDate,
  getIstDate,
  parseDate,
  parseNameInput,
  parseRoster,
  runReminderWorkflow
} from "./daily-report-reminders.mjs";

const names = ["Elvi", "Jane", "Jasmin", "Jeril", "Jerin", "Merin", "Micheal", "Nestor", "Rajesh", "Seethal", "Vidhya"];
const recipients = JSON.stringify(Object.fromEntries(names.map(name => [name, `${name.toLowerCase()}@example.test`])));

test("uses India-local date and formats the requested report date", () => {
  assert.equal(getIstDate(new Date("2026-12-14T12:15:00.000Z")), "2026-12-14");
  assert.equal(getIstDate(new Date("2026-12-13T20:00:00.000Z")), "2026-12-14");
  assert.equal(formatDate("2026-12-11"), "11-Dec-2026");
});

test("parses workbook date formats and rejects invalid dates", () => {
  assert.equal(parseDate("2026-12-11T09:30:00Z"), "2026-12-11");
  assert.equal(parseDate("11-Dec-2026"), "2026-12-11");
  assert.equal(parseDate("11/12/2026"), "2026-12-11");
  assert.equal(parseDate("2026-99-99"), "");
});

test("requires exactly the approved CSM roster and valid recipient emails", () => {
  assert.equal(parseRoster(recipients).length, 11);
  assert.throws(() => parseRoster("[]"), /JSON object/);
  assert.throws(() => parseRoster('{"Elvi":"not-an-email"}'), /exactly the 11 approved CSMs/);
  assert.throws(() => parseRoster(JSON.stringify({ ...Object.fromEntries(names.map(name => [name, "bad"])), Excluded: "x@y.test" })), /exactly the 11 approved CSMs/);
  const invalidRecipients = Object.fromEntries(names.map(name => [name, "bad"]));
  assert.throws(() => parseRoster(JSON.stringify(invalidRecipients)), /valid Teams email/);
});

test("skip lists accept only approved names and ignore explicitly excluded employees", () => {
  const roster = parseRoster(recipients);
  assert.deepEqual([...parseNameInput("Elvi, Naveen, Dibin", roster)], ["Elvi"]);
  assert.throws(() => parseNameInput("Someone Else", roster), /outside the approved CSM roster/);
  assert.deepEqual(
    buildSkipped(roster, new Set(["Elvi"]), new Set(["Jane"]), "2026-11-28"),
    [{ name: "Elvi", reason: "leave" }, { name: "Jane", reason: "SO" }]
  );
  assert.throws(() => buildSkipped(roster, new Set(), new Set(), "2026-11-28", false), /supply the names marked SO/);
  assert.throws(() => buildSkipped(roster, new Set(), new Set(["Jane"]), "2026-11-27"), /only be supplied for a Saturday/);
});

test("rejects incomplete or malformed Gemini workbook audits", async () => {
  const originalFetch = globalThis.fetch;
  const workbooks = [
    { name: "Elvi", fileFound: true, firstSheet: { name: "DAILY REPORT", dateRows: [] }, otherSheets: [] },
    { name: "Jane", fileFound: true, firstSheet: { name: "DAILY REPORT", dateRows: [] }, otherSheets: [] }
  ];
  let requestText = "";
  globalThis.fetch = async (input, init = {}) => {
    assert.match(String(input), /generativelanguage\.googleapis\.com/);
    requestText = JSON.parse(init.body).contents[0].parts[0].text;
    return Response.json({
      candidates: [{
        content: { parts: [{ text: JSON.stringify({ results: [{ name: "Elvi", updated: false }] }) }] }
      }]
    });
  };
  try {
    await assert.rejects(auditWithGemini("test-key", "gemini-test", "2026-12-11", workbooks), /did not audit every workbook/);
    assert.match(requestText, /2026-12-11/);
    assert.match(requestText, /DAILY REPORT/);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("dry-run audits SharePoint without sending Teams messages or exposing names in output", async () => {
  const originalFetch = globalThis.fetch;
  const calls = [];
  globalThis.fetch = async (input, init = {}) => {
    const url = new URL(input);
    calls.push(url.pathname);
    if (url.hostname === "login.microsoftonline.com") return Response.json({ access_token: "test-token" });
    if (url.hostname === "graph.microsoft.com" && url.pathname.endsWith("/driveItem")) {
      return Response.json({ id: "folder-id", folder: {}, parentReference: { driveId: "drive-id" } });
    }
    if (url.hostname === "graph.microsoft.com" && url.pathname.endsWith("/children")) {
      return Response.json({ value: [] });
    }
    throw new Error(`Unexpected request: ${url.hostname}${url.pathname}`);
  };
  try {
    const result = await runReminderWorkflow({
      CSM_RECIPIENTS_JSON: recipients,
      SHAREPOINT_FOLDER_URL: "https://tenant.sharepoint.com/shared?id=folder",
      GRAPH_TENANT_ID: "tenant-id",
      GRAPH_CLIENT_ID: "client-id",
      GRAPH_CLIENT_SECRET: "client-secret",
      GRAPH_REFRESH_TOKEN: "refresh-token"
    }, {
      date: "2026-12-11",
      now: new Date("2026-12-11T03:00:00.000Z"),
      dryRun: true
    });
    assert.deepEqual(result, {
      date: "2026-12-11",
      preliminary: { updated: 0, notUpdated: 11, skipped: 0 },
      sentCount: 0,
      dryRun: true
    });
    assert.equal(calls.some(path => path.includes("/chats")), false);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
