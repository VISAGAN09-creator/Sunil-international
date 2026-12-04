const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Escapes HTML special characters in user-supplied enquiry values before email rendering.
 */
export function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Picks the notification recipient address: explicit env override first (useful during testing),
 * then Admin Dashboard Site Settings (`siteSettings/general.email`), then fallback sales inbox.
 */
export function resolveRecipientEmail(settingsData, envOverride = "") {
  const candidates = [
    envOverride,
    typeof settingsData?.email === "string" ? settingsData.email : "",
    "sales@sunil-international.com",
  ];
  for (const candidate of candidates) {
    const trimmed = String(candidate ?? "").trim();
    if (EMAIL_PATTERN.test(trimmed)) return trimmed;
  }
  return "sales@sunil-international.com";
}

/**
 * Formats subject, reply-to, plain text, and HTML payload for a warehouse enquiry email.
 */
export function buildEnquiryEmail({ enquiryId, enquiry, recipientEmail }) {
  const name = String(enquiry?.name ?? "").trim() || "Website Visitor";
  const company = String(enquiry?.companyName ?? "").trim() || "Not provided";
  const phone = String(enquiry?.phone ?? "").trim() || "Not provided";
  const customerEmail = String(enquiry?.email ?? "").trim();
  const goodsType = String(enquiry?.goodsType ?? "").trim() || "Not provided";
  const storageDuration = String(enquiry?.storageDuration ?? "").trim() || "Not provided";
  const requiredSpace = String(enquiry?.requiredSpace ?? "").trim() || "Not provided";
  const message = String(enquiry?.message ?? "").trim() || "None";

  const subject = `New Warehouse Enquiry — ${company} (${name})`;
  const replyTo = EMAIL_PATTERN.test(customerEmail) ? customerEmail : undefined;

  const text = [
    "New Warehouse Enquiry — Sunil International (Public Warehouse)",
    "",
    `Enquiry ID: ${enquiryId}`,
    `Name: ${name}`,
    `Company: ${company}`,
    `Phone: ${phone}`,
    `Email: ${customerEmail || "Not provided"}`,
    `Type of Cargo: ${goodsType}`,
    `Storage Duration: ${storageDuration}`,
    `Required Space (sq. ft.): ${requiredSpace}`,
    `Additional Message: ${message}`,
    "",
    `Sent to: ${recipientEmail}`,
  ].join("\n");

  const rows = [
    ["Enquiry ID", enquiryId],
    ["Name", name],
    ["Company", company],
    ["Mobile Number", phone],
    ["Email Address", customerEmail || "Not provided"],
    ["Type of Cargo", goodsType],
    ["Expected Storage Duration", storageDuration],
    ["Required Space (sq. ft.)", requiredSpace],
    ["Additional Message", message],
  ]
    .map(
      ([label, val]) =>
        `<tr><th style="padding:8px 12px;text-align:left;background:#f4f7fb;border:1px solid #dce4ee;width:210px;color:#243b53;">${escapeHtml(label)}</th><td style="padding:8px 12px;border:1px solid #dce4ee;color:#102a43;white-space:pre-line;">${escapeHtml(val)}</td></tr>`,
    )
    .join("");

  const html = `
    <div style="font-family:Arial,Helvetica,sans-serif;max-width:640px;margin:0 auto;color:#102a43;">
      <h2 style="margin:0 0 8px;color:#0d5da6;">New Warehouse Enquiry</h2>
      <p style="margin:0 0 16px;color:#486581;">Submitted through the Sunil International website enquiry form.</p>
      <table style="border-collapse:collapse;width:100%;font-size:14px;">${rows}</table>
    </div>
  `.trim();

  return { subject, replyTo, text, html };
}
