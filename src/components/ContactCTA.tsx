import { ArrowRight, Phone } from "lucide-react";
import { Link } from "react-router-dom";
import { useSiteSettings } from "@/hooks/useCms";

interface ContactCTAProps {
  title?: string;
  description?: string;
  buttonText?: string;
  buttonUrl?: string;
}

const ContactCTA = ({
  title = "Discuss your storage requirements",
  description = "Share your cargo profile, required square footage and expected duration to receive a tailored quotation.",
  buttonText = "Request a Warehouse Quotation",
  buttonUrl = "/contact",
}: ContactCTAProps) => {
  const settings = useSiteSettings();
  const phoneHref = `tel:${(settings.phone || "+91 98840 06552").replace(/[^+\d]/g, "")}`;

  return (
    <section className="section contact-cta" aria-labelledby="contact-cta-title">
      <div className="wrap contact-cta__inner">
        <div className="contact-cta__copy">
          <span className="contact-cta__eyebrow">Chennai Public Warehouse</span>
          <h2 id="contact-cta-title">{title}</h2>
          <p>{description}</p>
        </div>
        <div className="contact-cta__actions">
          <Link className="btn btn--primary" to={buttonUrl}>
            {buttonText}
            <ArrowRight size={17} aria-hidden="true" />
          </Link>
          <a className="btn btn--cta-ghost" href={phoneHref}>
            <Phone size={16} aria-hidden="true" />
            {settings.phone}
          </a>
        </div>
      </div>
    </section>
  );
};

export default ContactCTA;
