/**
 * Permanent Free Email API via Google Apps Script (owned by your Google Account).
 * Deploy once at https://script.google.com -> Deploy -> New deployment -> Web app:
 *   - Execute as: Me
 *   - Who has access: Anyone
 * Paste the resulting /exec URL into .env as VITE_ENQUIRY_ENDPOINT=...
 */

// For testing, temporarily set to a test address. Leave empty ("") in live so enquiries go to Admin Settings (sales@sunil-international.com).
const TEST_OVERRIDE_TO_EMAIL = "";

function doPost(e) {
  try {
    const raw = (e && e.postData && e.postData.contents) ? e.postData.contents : "{}";
    const data = JSON.parse(raw);

    const toEmail = (TEST_OVERRIDE_TO_EMAIL || data.toEmail || "sales@sunil-international.com").trim();
    const name = String(data.fullName || data.name || "Website Visitor").trim();
    const company = String(data.companyName || "Not provided").trim();
    const phone = String(data.phone || "Not provided").trim();
    const email = String(data.email || "").trim();
    const goodsType = String(data.goodsType || "Not provided").trim();
    const storageDuration = String(data.storageDuration || "Not provided").trim();
    const requiredSpace = String(data.requiredSpace || "Not provided").trim();
    const message = String(data.message || "None").trim();

    const subject = "New Warehouse Enquiry — " + company + " (" + name + ")";
    const body = [
      "New Warehouse Enquiry — Sunil International (Public Warehouse)",
      "",
      "Name: " + name,
      "Company: " + company,
      "Mobile Number: " + phone,
      "Email Address: " + (email || "Not provided"),
      "Type of Cargo: " + goodsType,
      "Expected Storage Duration: " + storageDuration,
      "Required Space (sq. ft.): " + requiredSpace,
      "Additional Message: " + message,
    ].join("\n");

    const options = {
      name: "Sunil International Website",
    };
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      options.replyTo = email;
    }

    MailApp.sendEmail(toEmail, subject, body, options);

    return ContentService
      .createTextOutput(JSON.stringify({ success: true, to: toEmail }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ success: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
