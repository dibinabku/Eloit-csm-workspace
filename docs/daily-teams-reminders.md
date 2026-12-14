# CSM Daily Report audit and Teams reminders

The **Daily CSM report reminders** GitHub Actions workflow is started manually each workday after the manager enters names on leave/absent and, on Saturdays, names marked SO. Start it early enough to review the preliminary audit by 5:30 PM India time. It reads the SharePoint workbooks without editing them, sends a private preliminary summary to the configured Teams recipient, waits until 5:45 PM, re-reads the workbooks, sends one-to-one reminders for eligible CSMs still missing activity, then sends a final private summary.

The audit is restricted to the 11 CSM workbook names in `CSM_RECIPIENTS_JSON`. It never examines the excluded employees. Leave and Saturday-off names are skipped before workbook access. The audit checks column A for the audit date on the first `DAILY REPORT` worksheet and any matching date rows on other/monthly sheets. Gemini classifies only the extracted date rows and limited first-sheet context. Missing files, invalid workbooks, an incomplete Gemini response, or service errors fail closed; an unavailable workbook is treated as not updated. The reminder text is:

> Hi \<Name>, you have not updated the daily tasks in your CSM Daily Report for \<dd-Mmm-yyyy>. Kindly update it at the earliest. Thank you.

No file is modified. Names and detailed audit results are sent only in Teams messages; the public Actions logs report counts and errors, not the audit lists. Do not add credentials, the SharePoint link, or recipient emails to source files.

## Required repository secrets and variable

Add these under **Settings → Secrets and variables → Actions**:

| Secret | Value |
| --- | --- |
| `CSM_RECIPIENTS_JSON` | JSON object containing exactly the approved 11 names and their verified Teams email addresses |
| `SHAREPOINT_FOLDER_URL` | HTTPS SharePoint link to the CSM Daily Reports folder |
| `AUDIT_SUMMARY_EMAIL` | The manager's Teams email address for private preliminary and final summaries |
| `GRAPH_TENANT_ID` | Microsoft Entra tenant ID |
| `GRAPH_CLIENT_ID` | Entra app/client ID |
| `GRAPH_CLIENT_SECRET` | Entra app client secret |
| `GRAPH_REFRESH_TOKEN` | Refresh token for the Teams sender account |
| `GRAPH_SENDER_UPN` | Teams sender account UPN |
| `GEMINI_API_KEY` | Google AI Studio API key authorized to call Gemini |

Optionally set the repository variable `GEMINI_MODEL` to override `gemini-2.5-flash`.

The recipient object must use these exact keys: `Elvi`, `Jane`, `Jasmin`, `Jeril`, `Jerin`, `Merin`, `Micheal`, `Nestor`, `Rajesh`, `Seethal`, and `Vidhya`. Do not add recipients outside that set. Keep the SharePoint link, email addresses, and all credentials in Actions secrets because this repository is public.

## Microsoft and Gemini authorization

The SharePoint and Teams sender account must have access to the report folder and an enabled Teams account. Configure an Entra application for delegated Graph access to read files and send one-to-one messages (`Files.Read.All`, `Chat.Create`, `ChatMessage.Send`, and `User.Read`), and obtain tenant admin consent and a refresh token through your organization's approved OAuth process.

Use a dedicated Teams sender account that is different from `AUDIT_SUMMARY_EMAIL`; the workflow uses that sender to DM CSMs and the manager. Never paste credentials into chat or source code.

## Daily operation

1. Open **Actions → Daily CSM report reminders → Run workflow** before 5:30 PM IST.
2. Enter leave/absent CSM names. On Saturdays, enter SO names or `none`; the workflow will not proceed on Saturday if the field is empty. Leave the Saturday field empty on other days.
3. Keep `dry_run` checked to audit without sending, or uncheck it for the real two-phase workflow. A dry run does not send reminders or a Teams summary.
4. Review the preliminary summary in Teams. If the run is queued too late or fails, correct the cause and start a new live run only if no other live run has started that day; dry runs do not block a live run.
5. At 5:45 PM, the workflow re-reads the reports before sending, so updates made after the preliminary audit are respected. It then sends the final summary to the manager in Teams.

Workflow reruns are blocked to prevent duplicate reminders. A second live workflow run on the same India-local date is also blocked. GitHub-hosted runners and queueing are not an exact-time delivery guarantee; start the workflow early enough for the first audit to finish before 5:30 PM.
