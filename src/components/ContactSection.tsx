import { useEffect, useRef, useState, type FormEvent } from "react";
import { Mail, MapPin, MessageCircle, Navigation, Phone } from "lucide-react";
import { csvRow } from "@/lib/csv";
import { firebaseConfigured } from "@/lib/firebase";
import { submitEnquiry } from "@/lib/cms";
import { useSiteSettings } from "@/hooks/useCms";
import { prefersReducedMotion, useGsapSectionAnimations } from "@/lib/animations";

interface FormData {
  fullName: string;
  companyName: string;
  phone: string;
  email: string;
  goodsType: string;
  storageDuration: string;
  durationUnit: "weeks" | "months" | "days" | "years";
  requiredSpace: string;
  message: string;
}

const initialForm: FormData = {
  fullName: "",
  companyName: "",
  phone: "",
  email: "",
  goodsType: "",
  storageDuration: "",
  durationUnit: "weeks",
  requiredSpace: "",
  message: "",
};

function formatDurationValue(raw: string, unit: FormData["durationUnit"]): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  if (/^\d+(?:\.\d+)?$/.test(trimmed)) {
    const singular = unit.slice(0, -1);
    return `${trimmed} ${trimmed === "1" ? singular : unit}`;
  }
  return trimmed;
}

const headers = "Full Name,Company Name,Phone,Email,Type of Goods,Storage Duration,Required Space,Message";
const storageKey = "sunil_enquires";

const readSavedFlag = () => {
  try {
    return typeof window !== "undefined" && typeof window.localStorage?.getItem === "function"
      ? Boolean(window.localStorage.getItem(storageKey))
      : false;
  } catch {
    return false;
  }
};

const ContactSection = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const formWrapRef = useRef<HTMLDivElement>(null);
  const [formVisible, setFormVisible] = useState(() => prefersReducedMotion());
  const [form, setForm] = useState<FormData>(initialForm);
  const [errors, setErrors] = useState<Partial<Record<keyof FormData, string>>>({});
  const [statusMessage, setStatusMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasSaved, setHasSaved] = useState(readSavedFlag);
  const settings = useSiteSettings();
  const endpoint = import.meta.env.VITE_ENQUIRY_ENDPOINT?.trim();
  const phoneHref = `tel:${(settings.phone || "+91 98840 06552").replace(/[^+\d]/g, "")}`;
  const secondaryPhoneHref = `tel:${(settings.secondaryPhone || "+91 63800 39746").replace(/[^+\d]/g, "")}`;
  const whatsappHref = `https://wa.me/${(settings.phone || "919884006552").replace(/\D/g, "")}`;

  useGsapSectionAnimations(sectionRef, []);

  useEffect(() => {
    if (prefersReducedMotion()) {
      setFormVisible(true);
      return;
    }
    const target = formWrapRef.current;
    if (!target || typeof IntersectionObserver === "undefined") {
      setFormVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setFormVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.16, rootMargin: "0px 0px -10% 0px" },
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  const postToWebhook = async (url: string) => {
    const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timeoutId = controller ? window.setTimeout(() => controller.abort(), 12000) : null;
    try {
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        signal: controller?.signal,
        body: JSON.stringify({
          fullName: form.fullName.trim(),
          companyName: form.companyName.trim(),
          phone: form.phone.trim(),
          email: form.email.trim(),
          goodsType: form.goodsType.trim(),
          storageDuration: formatDurationValue(form.storageDuration, form.durationUnit),
          requiredSpace: form.requiredSpace.trim(),
          message: form.message.trim() || "None",
          toEmail: settings.email || "sales@sunil-international.com",
        }),
      });
      if (!response.ok) throw new Error(`Enquiry webhook failed: ${response.status}`);
      const payload = (await response.json().catch(() => null)) as { success?: boolean } | null;
      if (payload && payload.success === false) {
        throw new Error("Enquiry email webhook reported failure.");
      }
    } finally {
      if (timeoutId !== null) window.clearTimeout(timeoutId);
    }
  };

  const handleChange = (field: keyof FormData, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;

    const nextErrors: Partial<Record<keyof FormData, string>> = {};
    if (!form.fullName.trim()) nextErrors.fullName = "Enter your name.";
    if (!form.companyName.trim()) nextErrors.companyName = "Enter your company name.";
    if (
      !/^\+?[0-9\s().-]{8,20}$/.test(form.phone.trim()) ||
      form.phone.replace(/\D/g, "").length < 10 ||
      form.phone.replace(/\D/g, "").length > 15
    ) {
      nextErrors.phone = "Enter a valid mobile number with 10 to 15 digits.";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) nextErrors.email = "Enter a valid email address.";
    if (!form.goodsType.trim()) nextErrors.goodsType = "Describe the goods you need to store.";
    if (!form.storageDuration.trim()) nextErrors.storageDuration = "Enter the expected storage period.";
    const trimmedSpace = form.requiredSpace.trim();
    if (!trimmedSpace || !Number.isInteger(Number(trimmedSpace)) || Number(trimmedSpace) <= 0) {
      nextErrors.requiredSpace = "Enter a positive whole number of square feet.";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      setStatusMessage(
        `Please check ${Object.keys(nextErrors).length} highlighted field${Object.keys(nextErrors).length === 1 ? "" : "s"}.`,
      );
      const firstError = Object.keys(nextErrors)[0];
      document.getElementById(firstError)?.focus();
      return;
    }

    if (firebaseConfigured) {
      setIsSubmitting(true);
      setStatusMessage("Sending enquiry...");
      try {
        try {
          await submitEnquiry({
            ...form,
            name: form.fullName,
            storageDuration: formatDurationValue(form.storageDuration, form.durationUnit),
          });
        } catch (error) {
          console.error("Enquiry submission failed:", error);
          setStatusMessage("The enquiry could not be sent. Your details are still in the form; please try again.");
          return;
        }

        if (endpoint) {
          try {
            await postToWebhook(endpoint);
          } catch (error) {
            console.error("Enquiry email webhook failed:", error);
            setForm(initialForm);
            setStatusMessage("Your enquiry has been saved, though the email notification could not be sent right now.");
            return;
          }
        }

        setForm(initialForm);
        setStatusMessage("Your enquiry has been sent.");
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    if (endpoint) {
      setIsSubmitting(true);
      setStatusMessage("Sending enquiry...");
      try {
        await postToWebhook(endpoint);
        setForm(initialForm);
        setStatusMessage("Your enquiry has been sent.");
      } catch {
        setStatusMessage("The enquiry could not be sent. Your details are still in the form; please try again.");
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    try {
      const values = [
        form.fullName.trim(),
        form.companyName.trim(),
        form.phone.trim(),
        form.email.trim(),
        form.goodsType.trim(),
        formatDurationValue(form.storageDuration, form.durationUnit),
        form.requiredSpace.trim(),
        form.message.trim(),
      ];
      const existing = localStorage.getItem(storageKey);
      const updated = existing ? `${existing.trimEnd()}\n${csvRow(values)}` : `${headers}\n${csvRow(values)}`;
      localStorage.setItem(storageKey, updated);
      setHasSaved(true);
      setStatusMessage("Saved in this browser only. The enquiry has not been sent to Sunil International.");
    } catch {
      setStatusMessage("This browser could not save the enquiry. No information was sent.");
    }
  };

  const downloadCSV = () => {
    const csv =
      typeof window !== "undefined" && typeof window.localStorage?.getItem === "function"
        ? window.localStorage.getItem(storageKey)
        : null;
    if (!csv) return;
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "sunil-international-enquiries.csv";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <section ref={sectionRef} className="section contact-section" id="contact" aria-labelledby="contact-h">
      <div className="wrap contact-layout">
        <div className="contact-intro" data-gsap="fade-up">
          <div className="section-head">
            <span className="section-eyebrow">06 / DIRECT ENQUIRY</span>
            <h2 id="contact-h">Enquire about storage</h2>
            <p>
              Looking for reliable warehouse space in Chennai? Share your cargo, space, and expected storage duration to
              request a quotation.
            </p>
          </div>
          <p className="contact-prompt">
            Our team reviews covered and open-yard availability at Puzhal and Manali and responds promptly with suitable
            options.
          </p>
          <ul className="contact-quick-list">
            <li>
              <Phone size={17} aria-hidden="true" />
              <div>
                <a href={phoneHref}>{settings.phone}</a>
                {settings.secondaryPhone && (
                  <>
                    {" · "}
                    <a href={secondaryPhoneHref}>{settings.secondaryPhone}</a>
                  </>
                )}
              </div>
            </li>
            <li>
              <Mail size={17} aria-hidden="true" />
              <a href={`mailto:${settings.email}`}>{settings.email}</a>
            </li>
            <li>
              <MapPin size={17} aria-hidden="true" />
              <span>{settings.address || settings.locationsText || "Puzhal and Manali, Chennai"}</span>
            </li>
          </ul>
          <div className="contact-intro__actions">
            <a className="btn btn--secondary contact-whatsapp-cta" href={whatsappHref} target="_blank" rel="noreferrer">
              <MessageCircle size={17} aria-hidden="true" />
              <span>WhatsApp enquiry</span>
            </a>
            {settings.mapUrl && (
              <a className="btn btn--secondary" href={settings.mapUrl} target="_blank" rel="noreferrer">
                <Navigation size={16} aria-hidden="true" />
                <span>View on Google Maps</span>
              </a>
            )}
          </div>
        </div>

        <div
          ref={formWrapRef}
          className={`contact-form-wrap contact-form-wrap--reveal${formVisible ? " is-revealed" : ""}`}
        >
          <form className="form enquiry-form" method="post" data-endpoint="" onSubmit={handleSubmit} noValidate>
            <div className="field">
              <label htmlFor="fullName">Name</label>
              <input
                id="fullName"
                name="fullName"
                type="text"
                autoComplete="name"
                required
                value={form.fullName}
                onChange={(e) => handleChange("fullName", e.target.value)}
                aria-invalid={Boolean(errors.fullName)}
                aria-describedby="fullName-err"
              />
              <p className="field__error" id="fullName-err" hidden={!errors.fullName}>
                {errors.fullName}
              </p>
            </div>
            <div className="field">
              <label htmlFor="companyName">Company name</label>
              <input
                id="companyName"
                name="companyName"
                type="text"
                autoComplete="organization"
                required
                value={form.companyName}
                onChange={(e) => handleChange("companyName", e.target.value)}
                aria-invalid={Boolean(errors.companyName)}
                aria-describedby="companyName-err"
              />
              <p className="field__error" id="companyName-err" hidden={!errors.companyName}>
                {errors.companyName}
              </p>
            </div>
            <div className="field">
              <label htmlFor="phone">Mobile number</label>
              <input
                id="phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                inputMode="tel"
                required
                value={form.phone}
                onChange={(e) => handleChange("phone", e.target.value)}
                aria-invalid={Boolean(errors.phone)}
                aria-describedby="phone-err"
              />
              <p className="field__error" id="phone-err" hidden={!errors.phone}>
                {errors.phone}
              </p>
            </div>
            <div className="field">
              <label htmlFor="email">Email address</label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={form.email}
                onChange={(e) => handleChange("email", e.target.value)}
                aria-invalid={Boolean(errors.email)}
                aria-describedby="email-err"
              />
              <p className="field__error" id="email-err" hidden={!errors.email}>
                {errors.email}
              </p>
            </div>
            <div className="field field--full">
              <label htmlFor="goodsType">Type of cargo</label>
              <input
                id="goodsType"
                name="goodsType"
                type="text"
                required
                value={form.goodsType}
                onChange={(e) => handleChange("goodsType", e.target.value)}
                aria-invalid={Boolean(errors.goodsType)}
                aria-describedby="goodsType-err"
              />
              <p className="field__error" id="goodsType-err" hidden={!errors.goodsType}>
                {errors.goodsType}
              </p>
            </div>
            <div className="field">
              <label htmlFor="storageDuration">Expected storage duration</label>
              <div className="duration-field-row">
                <input
                  id="storageDuration"
                  name="storageDuration"
                  type="text"
                  placeholder="e.g. 4"
                  required
                  value={form.storageDuration}
                  onChange={(e) => handleChange("storageDuration", e.target.value)}
                  aria-invalid={Boolean(errors.storageDuration)}
                  aria-describedby="storageDuration-err"
                />
                <select
                  id="storageDurationUnit"
                  name="storageDurationUnit"
                  aria-label="Expected storage duration unit"
                  value={form.durationUnit}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      durationUnit: e.target.value as FormData["durationUnit"],
                    }))
                  }
                >
                  <option value="weeks">Weeks</option>
                  <option value="months">Months</option>
                  <option value="days">Days</option>
                  <option value="years">Years</option>
                </select>
              </div>
              <p className="field__error" id="storageDuration-err" hidden={!errors.storageDuration}>
                {errors.storageDuration}
              </p>
            </div>
            <div className="field">
              <label htmlFor="requiredSpace">Required warehouse space (sq. ft.)</label>
              <input
                id="requiredSpace"
                name="requiredSpace"
                type="number"
                min="1"
                step="1"
                inputMode="numeric"
                required
                value={form.requiredSpace}
                onChange={(e) => handleChange("requiredSpace", e.target.value)}
                aria-invalid={Boolean(errors.requiredSpace)}
                aria-describedby="requiredSpace-err"
              />
              <p className="field__error" id="requiredSpace-err" hidden={!errors.requiredSpace}>
                {errors.requiredSpace}
              </p>
            </div>
            <div className="field field--full">
              <label htmlFor="message">Additional message</label>
              <textarea
                id="message"
                name="message"
                rows={3}
                value={form.message}
                onChange={(e) => handleChange("message", e.target.value)}
              />
            </div>
            <p className="form__note field--full">
              {firebaseConfigured
                ? "Your enquiry will be sent securely to Sunil International."
                : endpoint
                  ? "Your enquiry will be sent to Sunil International when you submit this form."
                  : "Until an enquiry endpoint is connected, entries stay in this browser and are not sent."}
            </p>
            <div className="btn-row field--wide">
              <button className="btn btn--primary" type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Submitting enquiry…" : "Submit Your Enquiry"}
              </button>
              {hasSaved && (
                <button className="btn btn--secondary" type="button" onClick={downloadCSV}>
                  Download CSV
                </button>
              )}
            </div>
            <p className="form__status field--full" data-form-status role="status" aria-live="polite">
              {statusMessage}
            </p>
          </form>
        </div>
      </div>
    </section>
  );
};

export default ContactSection;
