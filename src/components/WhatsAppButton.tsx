import { Phone } from "lucide-react";
import { useSiteSettings } from "@/hooks/useCms";

export default function WhatsAppButton() {
  const settings = useSiteSettings();
  const rawPhone = settings.phone || "+91 98840 06552";
  const digits = rawPhone.replace(/\D/g, "");
  if (!digits) return null;

  const telHref = `tel:${rawPhone.replace(/[^+\d]/g, "")}`;
  const text = encodeURIComponent("Hello Sunil International, I would like to enquire about warehouse space.");
  const whatsappHref = `https://wa.me/${digits}?text=${text}`;

  return (
    <div className="fab-stack">
      <a
        className="phone-fab"
        href={telHref}
        aria-label={`Call ${rawPhone}`}
        title={`Call ${rawPhone}`}
      >
        <Phone size={22} strokeWidth={2} aria-hidden="true" />
      </a>
      <a
        className="whatsapp-fab"
        href={whatsappHref}
        target="_blank"
        rel="noreferrer"
        aria-label="Chat on WhatsApp"
        title="Chat on WhatsApp"
      >
        <svg className="whatsapp-fab__icon" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
          <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38c1.45.79 3.08 1.21 4.79 1.21 5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2Zm5.8 14.02c-.24.69-1.41 1.32-1.95 1.4-.5.08-1.13.11-1.83-.11-.42-.13-.96-.31-1.66-.61-2.92-1.26-4.82-4.21-4.96-4.41-.15-.2-1.19-1.58-1.19-3.02 0-1.44.75-2.14 1.02-2.43.27-.29.58-.36.78-.36h.56c.18 0 .42-.07.66.5.24.58.83 2.02.9 2.16.07.15.12.32.02.52-.1.2-.15.32-.3.5-.15.17-.31.38-.44.51-.15.15-.3.31-.13.6.17.29.77 1.27 1.65 2.05 1.13 1.01 2.09 1.32 2.38 1.47.29.15.46.12.63-.07.17-.2.73-.85.92-1.14.2-.29.39-.24.66-.15.27.1 1.7.8 1.99.95.29.15.49.22.56.34.07.12.07.7-.17 1.39Z" />
        </svg>
      </a>
    </div>
  );
}
