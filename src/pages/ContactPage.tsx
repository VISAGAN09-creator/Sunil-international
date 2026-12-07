import { useRef } from "react";
import { Mail, MapPin, Navigation, Phone, UserCheck } from "lucide-react";
import ContactSection from "@/components/ContactSection";
import LocationMap from "@/components/LocationMap";
import PageBanner from "@/components/PageBanner";
import PageMeta from "@/components/PageMeta";
import { useSiteSettings } from "@/hooks/useCms";
import { useGsapSectionAnimations } from "@/lib/animations";

const ContactPage = () => {
  const pageRef = useRef<HTMLDivElement>(null);
  const settings = useSiteSettings();
  const phoneHref = `tel:${settings.phone.replace(/[^+\d]/g, "")}`;
  const secondaryPhoneHref = `tel:${settings.secondaryPhone.replace(/[^+\d]/g, "")}`;
  const whatsappHref = `https://wa.me/${settings.phone.replace(/\D/g, "")}`;
  const websiteLabel = settings.websiteUrl || "www.sunil-international.com";
  const websiteHref = /^https?:\/\//i.test(websiteLabel) ? websiteLabel : `https://${websiteLabel}`;
  const locationsLabel = settings.locationsText || "Puzhal and Manali, Chennai, Tamil Nadu, India.";
  const managingDirector = settings.managingDirector || "K. Sunil Karunakaran";

  useGsapSectionAnimations(pageRef, []);

  return (
    <div ref={pageRef}>
      <PageMeta
        title="Contact Sunil International | Chennai Warehouse Enquiry"
        description="Request a quotation for warehouse space in Chennai. Contact Sunil International Public Warehouse at Puzhal and Manali."
      />
      <PageBanner
        eyebrow="Request a quotation"
        title="Contact Us"
        description="Let’s build a better logistics partnership. Share your storage needs with our Chennai warehousing team."
      />
      <ContactSection />
      <section className="section contact-details">
        <div className="wrap contact-details__stack">
          <div className="contact-details__intro" data-gsap="fade-up">
            <span className="section-eyebrow">Warehouse enquiries</span>
            <h2>Visit or contact our Chennai operations</h2>
            <p>
              Whether you need short-term or long-term storage, dedicated warehouse space or cargo-handling support,
              our team can discuss your requirements and suitable options.
            </p>
          </div>
          <div className="contact-details__split">
            <LocationMap />
            <div className="contact-info-cards" data-gsap="stagger-group">
              <article className="contact-info-card" data-gsap="stagger-item">
                <div className="contact-info-label">
                  <MapPin size={16} aria-hidden="true" />
                  <span>Address</span>
                </div>
                <h3>{settings.companyName}</h3>
                {settings.address && <p className="contact-info-text">{settings.address}</p>}
                <div className="contact-info-actions">
                  <a className="btn btn--primary btn--sm" href={settings.mapUrl} target="_blank" rel="noreferrer">
                    <Navigation size={15} aria-hidden="true" />
                    Get directions
                  </a>
                </div>
              </article>

              <div className="contact-info-subgrid">
                <article className="contact-info-card" data-gsap="stagger-item">
                  <div className="contact-info-label">
                    <Phone size={16} aria-hidden="true" />
                    <span>Call &amp; Email</span>
                  </div>
                  <ul className="contact-info-list">
                    <li>
                      <a href={phoneHref}>{settings.phone}</a>
                    </li>
                    <li>
                      <a href={secondaryPhoneHref}>{settings.secondaryPhone}</a>
                    </li>
                    <li>
                      <a className="contact-info-inline-link" href={`mailto:${settings.email}`}>
                        <Mail size={14} aria-hidden="true" />
                        {settings.email}
                      </a>
                    </li>
                  </ul>
                </article>

                <article className="contact-info-card" data-gsap="stagger-item">
                  <div className="contact-info-label">
                    <UserCheck size={16} aria-hidden="true" />
                    <span>Connect &amp; Leadership</span>
                  </div>
                  <ul className="contact-info-list">
                    <li>
                      <strong>Managing Director</strong>
                      <span>{managingDirector}</span>
                    </li>
                    <li>
                      <a href={whatsappHref} target="_blank" rel="noreferrer">
                        WhatsApp enquiry
                      </a>
                    </li>
                    <li>
                      <a href={websiteHref} target="_blank" rel="noreferrer">
                        {websiteLabel}
                      </a>
                    </li>
                  </ul>
                </article>
              </div>
            </div>
          </div>
          <div className="contact-locations-bar" data-gsap="fade-up">
            <span className="contact-locations-label">Locations:</span>
            <span className="contact-location-pill">{locationsLabel}</span>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ContactPage;
