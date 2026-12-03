/**
 * Google Apps Script — Paste into Extensions > Apps Script on your RSVP Google Sheet.
 * Deploy as Web App (Execute as: Me, Who has access: Anyone), then set
 * GOOGLE_SHEET_WEBHOOK_URL in .env.local to the deployed Web App URL.
 */
function doPost(e) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  var data = JSON.parse(e.postData.contents);

  if (sheet.getLastRow() === 0) {
    sheet.appendRow([
      "Submitted At",
      "Invite Version",
      "Name",
      "WhatsApp",
      "Attending",
      "Haldi + Mehendi",
      "Sangeet",
      "Wedding",
      "Reception",
    ]);
  }

  sheet.appendRow([
    data.submittedAt || new Date().toISOString(),
    data.inviteVersion || "",
    data.name || "",
    data.whatsapp || "",
    data.attending || "",
    data.haldiGuests || 0,
    data.sangeetGuests || 0,
    data.weddingGuests || 0,
    data.receptionGuests || 0,
  ]);

  return ContentService.createTextOutput(
    JSON.stringify({ ok: true })
  ).setMimeType(ContentService.MimeType.JSON);
}
