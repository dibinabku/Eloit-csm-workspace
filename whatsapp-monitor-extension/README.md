# Eloit WhatsApp Activity Monitor

This local Chrome/Edge extension watches the WhatsApp Web chat list for groups
whose names start with `edisapp by eloit`. It updates the activity dashboard
while WhatsApp Web is open and logged in. It does not send messages or store
message text; group names, activity timestamps, and assigned CSM names stay in
the browser's extension storage.

## Install

1. Download the repository ZIP from GitHub and extract it.
2. Open `chrome://extensions` in Chrome or `edge://extensions` in Edge.
3. Turn on **Developer mode**, choose **Load unpacked**, and select the
   `whatsapp-monitor-extension` folder.
4. Open or reload WhatsApp Web and sign in. Keep that tab open for monitoring.
5. Open the Eloit CSM Workspace in the same browser profile and choose
   **WhatsApp Activity**.
6. Import the CSV from the existing WhatsApp script once to seed assigned CSM
   names and activity dates. New activity is then updated automatically; CSM
   assignments remain from the imported report and are not recalculated.

The monitor only runs while WhatsApp Web is open and connected. It observes
WhatsApp Web's chat-list UI, so a WhatsApp UI change can interrupt detection.
It is a local, best-effort monitor, not an official WhatsApp API integration.

Groups inactive for 30 or more days are hidden from the dashboard and excluded
from its counts, but their local records are retained so a newly detected
message can make a group active again.
