import assert from "node:assert/strict";
import test from "node:test";
import {
  findMissingCsms,
  formatDate,
  getIstDate,
  parseDate,
  parseRoster,
  runReminderAudit
} from "./daily-report-reminders.mjs";

test("uses India-local date for the scheduled 5:45 PM run", () => {
  assert.equal(getIstDate(new Date("2026-12-14T12:15:00.000Z")), "2026-12-14");
  assert.equal(getIstDate(new Date("2026-12-13T20:00:00.000Z")), "2026-12-14");
});

test("parses supported task date formats and rejects invalid dates", () => {
  assert.equal(parseDate("2026-12-11T09:30:00Z"), "2026-12-11");
  assert.equal(parseDate("11-Dec-2026"), "2026-12-11");
  assert.equal(parseDate("11/12/2026"), "2026-12-11");
  assert.equal(parseDate("2026-99-99"), "");
  assert.equal(formatDate("2026-12-11"), "11-Dec-2026");
});

test("only treats a roster CSM as complete when a task matches the audit date", () => {
  const roster = parseRoster(JSON.stringify({
    Elvi: { email: "elvi@example.com" },
    Jasmine: { email: "jasmin@example.com", aliases: ["Jasmin"] }
  }));
  const tasks = [
    { csm: "Elvi", date: "2026-12-11" },
    { csm: "Jasmin", date: "2026-12-10" },
    { csm: "Jasmin", date: "2026-12-11" },
    { csm: "Unknown", date: "2026-12-11" }
  ];
  assert.deepEqual(findMissingCsms(tasks, roster, "2026-12-11"), []);
  assert.deepEqual(findMissingCsms(tasks.slice(0, 1), roster, "2026-12-11"), ["Jasmine"]);
});

test("rejects malformed or duplicate CSM recipient configuration", () => {
  assert.throws(() => parseRoster("[]"), /non-empty object/);
  assert.throws(() => parseRoster('{"Elvi":"not-an-email"}'), /valid email/);
  assert.throws(() => parseRoster('{"Elvi":{"email":"elvi@example.com"},"Elvi2":{"email":"elvi2@example.com","aliases":["Elvi"]}}'), /must be unique/);
});

test("dry-run audits only same-day task identities and never calls Graph", async () => {
  const originalFetch = globalThis.fetch;
  const calls = [];
  globalThis.fetch = async (input, init = {}) => {
    const url = new URL(input);
    calls.push({ url, init });
    if (url.hostname === "tasks.example.test") {
      return Response.json([
        { csm: "Elvi", date: "2026-12-11", task: "private details" },
        { csm: "Jasmine", date: "2026-12-10", school: "private school" }
      ]);
    }
    if (url.hostname === "generativelanguage.googleapis.com") {
      const request = JSON.parse(init.body);
      const auditedRows = JSON.parse(request.contents[0].parts[0].text).taskRows;
      assert.deepEqual(auditedRows, [{ csm: "Elvi", date: "2026-12-11" }]);
      return Response.json({
        candidates: [{
          content: {
            parts: [{ text: JSON.stringify({ auditDate: "2026-12-11", missingCsms: ["Jasmine"] }) }]
          }
        }]
      });
    }
    throw new Error("Dry-run unexpectedly contacted a messaging service.");
  };

  try {
    const result = await runReminderAudit({
      TASK_API_URL: "https://tasks.example.test/exec",
      CSM_RECIPIENTS_JSON: JSON.stringify({
        Elvi: "elvi@example.com",
        Jasmine: { email: "jasmin@example.com", aliases: ["Jasmin"] }
      }),
      GEMINI_API_KEY: "test-key"
    }, { date: "2026-12-11", dryRun: true });

    assert.deepEqual(result, { date: "2026-12-11", missingCount: 1, sentCount: 0, dryRun: true });
    assert.equal(calls.length, 2);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("does not proceed when Gemini and deterministic audit disagree", async () => {
  const originalFetch = globalThis.fetch;
  const hosts = [];
  globalThis.fetch = async (input) => {
    const url = new URL(input);
    hosts.push(url.hostname);
    if (url.hostname === "tasks.example.test") {
      return Response.json([{ csm: "Elvi", date: "2026-12-11" }]);
    }
    return Response.json({
      candidates: [{
        content: {
          parts: [{ text: JSON.stringify({ auditDate: "2026-12-11", missingCsms: ["Elvi"] }) }]
        }
      }]
    });
  };

  try {
    await assert.rejects(runReminderAudit({
      TASK_API_URL: "https://tasks.example.test/exec",
      CSM_RECIPIENTS_JSON: JSON.stringify({ Elvi: "elvi@example.com" }),
      GEMINI_API_KEY: "test-key"
    }, { date: "2026-12-11", dryRun: true }), /disagree/);
    assert.deepEqual(hosts, ["tasks.example.test", "generativelanguage.googleapis.com"]);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
