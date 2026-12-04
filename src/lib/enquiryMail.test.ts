import { describe, expect, it } from "vitest";
import { buildEnquiryEmail, escapeHtml, resolveRecipientEmail } from "../../functions/emailFormatter.js";

describe("enquiry email formatter", () => {
  it("escapes unsafe HTML characters cleanly", () => {
    expect(escapeHtml(`<script>"alert('x')" &</script>`)).toBe(
      "&lt;script&gt;&quot;alert(&#39;x&#39;)&quot; &amp;&lt;/script&gt;",
    );
  });

  it("prefers ENQUIRY_TO_EMAIL override during testing, then Admin settings, then sales fallback", () => {
    expect(
      resolveRecipientEmail({ email: "sales@sunil-international.com" }, "shrivarshancloud01@gmail.com"),
    ).toBe("shrivarshancloud01@gmail.com");

    expect(resolveRecipientEmail({ email: "ops@sunil-international.com" }, "")).toBe(
      "ops@sunil-international.com",
    );

    expect(resolveRecipientEmail({}, "")).toBe("sales@sunil-international.com");
  });

  it("formats HTML and text enquiry notifications with reply-to", () => {
    const mail = buildEnquiryEmail({
      enquiryId: "enq-123",
      recipientEmail: "shrivarshancloud01@gmail.com",
      enquiry: {
        name: "A Customer",
        companyName: "Chennai Logistics <Pvt> Ltd",
        phone: "+91 98765 43210",
        email: "customer@example.com",
        goodsType: "FIBC bulk bags",
        storageDuration: "6 months",
        requiredSpace: "2500",
        message: "Need covered bay near dock.",
      },
    });

    expect(mail.subject).toBe("New Warehouse Enquiry — Chennai Logistics <Pvt> Ltd (A Customer)");
    expect(mail.replyTo).toBe("customer@example.com");
    expect(mail.text).toContain("Required Space (sq. ft.): 2500");
    expect(mail.html).toContain("Chennai Logistics &lt;Pvt&gt; Ltd");
    expect(mail.html).toContain("enq-123");
  });
});
