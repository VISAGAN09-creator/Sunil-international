import { useRef } from "react";
import { ArrowRight, Phone } from "lucide-react";
import { Link } from "react-router-dom";
import { useSiteSettings } from "@/hooks/useCms";
import { useGsapSectionAnimations } from "@/lib/animations";

interface ContactCTAProps {
  title?: string;
  description?: string;
  buttonText?: string;
  buttonUrl?: string;
}

const ContactCTA = ({
  title = "Space for What Matters.",
  description = "Looking for reliable warehouse and storage space? Let's discuss your requirements.",
  buttonText = "Get in Touch",
  buttonUrl = "/contact",
}: ContactCTAProps) => {
  const sectionRef = useRef<HTMLElement>(null);
  const settings = useSiteSettings();
  const phoneHref = `tel:${(settings.phone || "+91 98840 06552").replace(/[^+\d]/g, "")}`;

  useGsapSectionAnimations(sectionRef, []);

  return (
    <section ref={sectionRef} className="section contact-cta" aria-labelledby="contact-cta-title">
      <div className="wrap contact-cta__inner">
        <div className="contact-cta__copy" data-gsap="fade-up">
          <span className="contact-cta__eyebrow">SUNIL INTERNATIONAL · PUZHAL &amp; MANALI, CHENNAI</span>
          <h2 id="contact-cta-title">{title}</h2>
          <p>{description}</p>
        </div>
        <div className="contact-cta__actions" data-gsap="fade-up">
          <Link className="btn btn--primary" to={buttonUrl}>
            <span>{buttonText}</span>
            <ArrowRight size={17} aria-hidden="true" />
          </Link>
          <a className="btn btn--cta-ghost" href={phoneHref}>
            <Phone size={16} aria-hidden="true" />
            <span>{settings.phone}</span>
          </a>
        </div>
      </div>
    </section>
  );
};

export default ContactCTA;
