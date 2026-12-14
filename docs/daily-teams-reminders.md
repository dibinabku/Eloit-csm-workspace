# Daily Teams reminders

The GitHub Actions workflow runs every day at 5:45 PM India time (12:15 UTC). It reads task rows from the shared task database, sends Gemini only CSM names and dates for that day, and sends a one-to-one Teams message only when Gemini's result matches the deterministic coverage check. If a data source is unavailable or the audits disagree, the run stops without sending reminders.

The message includes the CSM Daily Report SharePoint link. The task text, recipient list, report link, Gemini key, and Microsoft credentials must be stored as GitHub Actions secrets; do not put them in the public repository or workflow logs.

## Required repository secrets

Add these under **Settings → Secrets and variables → Actions**:

| Secret | Value |
| --- | --- |
| `TASK_API_URL` | HTTPS endpoint for the same shared task database used by the Task Management dashboard |
| `CSM_RECIPIENTS_JSON` | JSON object mapping each report CSM to their Teams email |
| `GEMINI_API_KEY` | Google AI Studio API key authorized to call Gemini |
| `DAILY_REPORT_URL` | The CSM Daily Report SharePoint link |
| `GRAPH_TENANT_ID` | Microsoft Entra tenant ID |
| `GRAPH_CLIENT_ID` | Entra app/client ID |
| `GRAPH_CLIENT_SECRET` | Entra app client secret |
| `GRAPH_REFRESH_TOKEN` | Refresh token for the approved reminder sender account |

Optionally set the repository variable `GEMINI_MODEL` to override the default `gemini-2.5-flash` model.

`CSM_RECIPIENTS_JSON` example (replace with the current CSM roster and verified email addresses):

```json
{
  "Elvi": "elvi@company.example",
  "Jasmine": {
    "email": "jasmin@company.example",
    "aliases": ["Jasmin"]
  }
}
```

The recipients in this object define the report roster. Update it when CSMs join, leave, or change email addresses.

## Microsoft and Gemini authorization

An Entra administrator must approve an application with delegated Microsoft Graph permissions to create one-to-one chats and send chat messages (`Chat.Create`, `ChatMessage.Send`, and `User.Read`). Obtain the sender account's refresh token through the organization's approved OAuth process; never paste credentials into chat or source code. The sender account must be licensed and enabled for Teams.

Create a Gemini API key with access to the configured model. The workflow sends Gemini only the audit date, roster names/aliases, and CSM/date task rows for that date—not task descriptions, school names, or hours.

## Verify before enabling sends

1. Run **Actions → Daily CSM report reminders → Run workflow** with `dry_run` checked. This performs both audits and reports only the number of missing CSMs.
2. Verify the roster, data source, Gemini result, sender account, and Teams permissions with the Microsoft 365 administrator.
3. Run a one-time manual send only when ready by unchecking `dry_run`.
4. Scheduled runs send automatically. GitHub-hosted schedules can start late during high load; they are not a guaranteed exact-time delivery service.

The Executive Overview links to the Actions workflow so authorized maintainers can review runs. The scheduled job runs independently of whether the dashboard is open.
