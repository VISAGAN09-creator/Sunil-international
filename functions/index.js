import { initializeApp, getApps } from "firebase-admin/app";
import { FieldValue, getFirestore } from "firebase-admin/firestore";
import { onDocumentCreated } from "firebase-functions/v2/firestore";
import { logger } from "firebase-functions/v2";
import nodemailer from "nodemailer";
import { buildEnquiryEmail, resolveRecipientEmail } from "./emailFormatter.js";

if (!getApps().length) {
  initializeApp();
}

const database = getFirestore();

function createSmtpTransport() {
  const host = (process.env.SMTP_HOST || "smtp.gmail.com").trim();
  const port = Number.parseInt(process.env.SMTP_PORT || "465", 10);
  const secure = process.env.SMTP_SECURE ? process.env.SMTP_SECURE !== "false" : port === 465;
  const user = (process.env.SMTP_USER || "").trim();
  const pass = (process.env.SMTP_PASS || "").trim();

  if (!user || !pass) {
    throw new Error("Missing SMTP_USER or SMTP_PASS in Cloud Functions configuration.");
  }

  return {
    from: (process.env.SMTP_FROM || `Sunil International Website <${user}>`).trim(),
    transporter: nodemailer.createTransport({
      host,
      port,
      secure,
      auth: { user, pass },
    }),
  };
}

export const sendEnquiryEmail = onDocumentCreated("enquiries/{enquiryId}", async (event) => {
  const snapshot = event.data;
  if (!snapshot) return;

  const enquiry = snapshot.data();
  const enquiryId = event.params.enquiryId;

  try {
    const settingsSnapshot = await database.doc("siteSettings/general").get();
    const recipientEmail = resolveRecipientEmail(
      settingsSnapshot.exists ? settingsSnapshot.data() : undefined,
      process.env.ENQUIRY_TO_EMAIL,
    );

    const { from, transporter } = createSmtpTransport();
    const mail = buildEnquiryEmail({ enquiryId, enquiry, recipientEmail });

    await transporter.sendMail({
      from,
      to: recipientEmail,
      replyTo: mail.replyTo,
      subject: mail.subject,
      text: mail.text,
      html: mail.html,
    });

    await snapshot.ref.set(
      {
        emailStatus: "sent",
        emailSentTo: recipientEmail,
        emailSentAt: FieldValue.serverTimestamp(),
        emailError: FieldValue.delete(),
      },
      { merge: true },
    );
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    logger.error("Failed to send enquiry email", { enquiryId, detail });
    await snapshot.ref.set(
      {
        emailStatus: "failed",
        emailError: detail.slice(0, 500),
      },
      { merge: true },
    );
  }
});
