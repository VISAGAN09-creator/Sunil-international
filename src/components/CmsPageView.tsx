import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import type { ComponentType } from "react";
import { Mail, MapPin, Navigation, Phone, UserCheck } from "lucide-react";
import GallerySection from "@/components/GallerySection";
import HeroBannerSlider from "@/components/HeroBannerSlider";
import ManagedImage from "@/components/ManagedImage";
import ContactSection from "@/components/ContactSection";
import LocationMap from "@/components/LocationMap";
import PageBanner from "@/components/PageBanner";
import PageMeta from "@/components/PageMeta";
import ScrollReveal from "@/components/ScrollReveal";
import { usePublishedPage, useSiteSettings } from "@/hooks/useCms";
import type { PageFields, SectionData, SectionType, SiteSettings } from "@/lib/cms";
import { resolveHeroSlides } from "@/lib/warehousePhotos";

type Section = { id: string; type: SectionType; [key: string]: unknown };
const safeHref = (value?: string) => value && (value.startsWith("/") || /^https:\/\//i.test(value)) ? value : "";
const safeImage = (value?: string) => value && (value.startsWith("/assets/") || value.startsWith("/images/") || /^https:\/\//i.test(value)) ? value : "";

function ActionLink({ href, children, secondary = false }: { href?: string; children?: string; secondary?: boolean }) {
  const url = safeHref(href);
  if (!url || !children) return null;
  const className = `btn ${secondary ? "btn--secondary" : "btn--primary"}`;
  const inner = (
    <>
      <span>{children}</span>
      {!secondary && <ArrowRight size={17} aria-hidden="true" />}
    </>
  );
  return url.startsWith("/") ? <Link className={className} to={url}>{inner}</Link> : <a className={className} href={url}>{inner}</a>;
}

function CmsSection({ section, settings, isHome, page }: { section: Section; settings: SiteSettings; isHome: boolean; page: PageFields }) {
  const data = section as Section & SectionData;
  if (section.type === "hero") {
    const isLegacyHeroImage = !data.imageStoragePath && data.imageUrl === "/assets/img/photo-f9436500-960.jpg";
    const heroImage = isLegacyHeroImage ? "/images/warehouse/photo-08.webp" : safeImage(data.imageUrl);
    const heroAlt = isLegacyHeroImage
      ? "Clear-span covered warehouse bay with painted floor markings at Sunil International, Chennai"
      : (data.altText ?? "");
    const defaultHeroTitle = "Welcome to Sunil International";
    const heroHeading = isHome && (!data.heading || data.heading === defaultHeroTitle)
      ? page.pageTitle && page.pageTitle !== defaultHeroTitle ? page.pageTitle : "Your Trusted Warehousing Partner in Chennai"
      : data.heading;
    const heroSubheading = isHome && (!data.subheading || data.subheading === defaultHeroTitle)
      ? page.pageDescription && page.pageDescription !== defaultHeroTitle ? page.pageDescription : "Secure storage, efficient cargo handling and dependable warehouse solutions designed to support your business operations."
      : data.subheading;
    const slides = resolveHeroSlides(data.items, heroImage, heroAlt, data.imageStoragePath);
    return (
      <HeroBannerSlider
        heading={heroHeading}
        subheading={heroSubheading}
        description={data.description}
        primaryButtonText={isHome && data.primaryButtonText === "Explore Our Facilities" ? "Explore Our Facilities" : data.primaryButtonText}
        primaryButtonUrl={data.primaryButtonUrl}
        secondaryButtonText={isHome && data.secondaryButtonText === "Request a Warehouse Quotation" ? "Request a Warehouse Quotation" : data.secondaryButtonText}
        secondaryButtonUrl={data.secondaryButtonUrl}
        slides={slides}
        headingId={`cms-${section.id}`}
      />
    );
  }
  if (section.type === "imageGallery") return <GallerySection preview={isHome} heading={data.heading} description={data.description} />;
  if (section.type === "contactInformation") {
    const phoneHref = `tel:${settings.phone.replace(/[^+\d]/g, "")}`;
    const secondaryPhoneHref = `tel:${settings.secondaryPhone.replace(/[^+\d]/g, "")}`;
    const whatsappHref = `https://wa.me/${settings.phone.replace(/\D/g, "")}`;
    const websiteLabel = settings.websiteUrl || "www.sunil-international.com";
    const websiteHref = /^https?:\/\//i.test(websiteLabel) ? websiteLabel : `https://${websiteLabel}`;
    const locationsLabel = settings.locationsText || "Puzhal and Manali, Chennai, Tamil Nadu, India.";
    const managingDirector = settings.managingDirector || "K. Sunil Karunakaran";
    const extraItems = data.items?.filter(
      (item) => !["Address", "Locations", "Managing Director", "Website"].includes(item.title),
    );
    return (
      <section className="section contact-details">
        <div className="wrap contact-details__stack">
          <div className="contact-details__intro">
            <span className="section-eyebrow">{data.heading || "Contact"}</span>
            <h2>{settings.companyName}</h2>
            <p>{data.description || settings.companyDescription}</p>
          </div>
          <div className="contact-details__split">
            <LocationMap />
            <div className="contact-info-cards">
              <article className="contact-info-card">
                <div className="contact-info-label"><MapPin size={16} aria-hidden="true" /><span>Address</span></div>
                <h3>{settings.companyName}</h3>
                {settings.address && <p className="contact-info-text">{settings.address}</p>}
                <div className="contact-info-actions">
                  <a className="btn btn--primary btn--sm" href={settings.mapUrl} target="_blank" rel="noreferrer">
                    <Navigation size={15} aria-hidden="true" />Get directions
                  </a>
                </div>
              </article>
              <div className="contact-info-subgrid">
                <article className="contact-info-card">
                  <div className="contact-info-label"><Phone size={16} aria-hidden="true" /><span>Call &amp; Email</span></div>
                  <ul className="contact-info-list">
                    <li><a href={phoneHref}>{settings.phone}</a></li>
                    <li><a href={secondaryPhoneHref}>{settings.secondaryPhone}</a></li>
                    <li><a className="contact-info-inline-link" href={`mailto:${settings.email}`}><Mail size={14} aria-hidden="true" />{settings.email}</a></li>
                  </ul>
                </article>
                <article className="contact-info-card">
                  <div className="contact-info-label"><UserCheck size={16} aria-hidden="true" /><span>Connect &amp; Leadership</span></div>
                  <ul className="contact-info-list">
                    <li><strong>Managing Director</strong><span>{managingDirector}</span></li>
                    <li><a href={whatsappHref} target="_blank" rel="noreferrer">WhatsApp enquiry</a></li>
                    <li><a href={websiteHref} target="_blank" rel="noreferrer">{websiteLabel}</a></li>
                    {extraItems?.map((item, index) => (
                      <li key={index}><strong>{item.title}</strong><span>{item.description}</span></li>
                    ))}
                  </ul>
                </article>
              </div>
            </div>
          </div>
          <div className="contact-locations-bar">
            <span className="contact-locations-label">Locations:</span>
            <span className="contact-location-pill">{locationsLabel}</span>
          </div>
        </div>
      </section>
    );
  }
  if (section.type === "callToAction") {
    return (
      <section className="section contact-cta">
        <div className="wrap contact-cta__inner">
          <div className="contact-cta__copy">
            <span className="contact-cta__eyebrow">Chennai Public Warehouse</span>
            <h2>{data.heading}</h2>
            {data.description && <p>{data.description}</p>}
          </div>
          <div className="contact-cta__actions">
            <ActionLink href={data.buttonUrl}>{data.buttonText}</ActionLink>
          </div>
        </div>
      </section>
    );
  }
  if (section.type === "textImage") {
    const hasImage = Boolean(safeImage(data.imageUrl) || data.imageStoragePath);
    const imageLeft = data.imageSide === "left";
    return (
      <section className="section about-profile">
        <div className={`wrap about-profile__grid${hasImage ? " has-image" : ""}${imageLeft ? " image-left" : ""}`}>
          {hasImage ? (
            <>
              <ScrollReveal className="about-profile__copy">
                <span className="section-eyebrow">{data.subheading || "Overview"}</span>
                <h2>{data.heading}</h2>
                {data.description?.split("\n\n").map((paragraph, index) => <p key={index}>{paragraph}</p>)}
                <ActionLink href={data.buttonUrl}>{data.buttonText}</ActionLink>
              </ScrollReveal>
              <ScrollReveal delay={0.08}>
                <figure className="about-profile__media media-frame">
                  <ManagedImage path={data.imageStoragePath} src={safeImage(data.imageUrl)} alt={data.altText ?? ""} loading="lazy" />
                </figure>
              </ScrollReveal>
            </>
          ) : (
            <>
              <div>
                <span className="section-eyebrow">{data.subheading || "Overview"}</span>
                <h2>{data.heading}</h2>
                <ActionLink href={data.buttonUrl}>{data.buttonText}</ActionLink>
              </div>
              <div>{data.description?.split("\n\n").map((paragraph, index) => <p key={index}>{paragraph}</p>)}</div>
            </>
          )}
        </div>
      </section>
    );
  }
  if (section.type === "whyChooseUs") {
    return (
      <section className="section why-section">
        <div className="wrap why-layout">
          <div className="why-intro">
            <span className="section-eyebrow">Location &amp; operations</span>
            <h2>{data.heading}</h2>
            {data.description && <p>{data.description}</p>}
          </div>
          <dl className="reason-grid">
            {(data.items ?? []).map((item, index) => (
              <div className="reason" key={index}>
                <dt>{item.title}</dt>
                <dd>{item.description}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    );
  }
  if (section.type === "visionMission") {
    return (
      <section className="section values-section">
        <div className="wrap">
          <div className="section-head">
            <span className="section-eyebrow">Direction</span>
            <h2>{data.heading}</h2>
            {data.description && <p>{data.description}</p>}
          </div>
          <div className="values-grid values-grid--vision">
            {(data.items ?? []).map((item, index) => (
              <article key={index}>
                <span className="eyebrow">{item.value || String(index + 1).padStart(2, "0")}</span>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    );
  }
  if (section.type === "statistics") {
    return (
      <section className="section stats-band">
        <div className="wrap">
          <div className="stats-band__head">
            <span className="section-eyebrow section-eyebrow--light">Operational capacity</span>
            <h2>{data.heading}</h2>
            {data.description && <p className="stats-band__sub">{data.description}</p>}
          </div>
          <dl className="stats-band__grid">
            {(data.items ?? []).map((item, index) => (
              <div className="stats-band__item" key={index}>
                <dt>{item.title}</dt>
                <dd className="stats-band__value">{item.value}</dd>
                {item.description && <dd className="stats-band__detail">{item.description}</dd>}
              </div>
            ))}
          </dl>
        </div>
      </section>
    );
  }
  if (section.type === "featureCards") {
    return (
      <section className="section values-section">
        <div className="wrap">
          <div className="section-head">
            <span className="section-eyebrow">Capabilities</span>
            <h2>{data.heading}</h2>
            {data.description && <p>{data.description}</p>}
          </div>
          <div className="values-grid values-grid--features">
            {(data.items ?? []).map((item, index) => (
              <article key={index}>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    );
  }
  return (
    <section className="section values-section values-section--plain">
      <div className="wrap">
        <div className="section-head">
          <h2>{data.heading}</h2>
        </div>
        {data.description?.split("\n\n").map((paragraph, index) => <p key={index}>{paragraph}</p>)}
        <ActionLink href={data.buttonUrl}>{data.buttonText}</ActionLink>
      </div>
    </section>
  );
}

export default function CmsPageView({ slug, page, sections, preview = false }: { slug: string; page: PageFields; sections: Section[]; preview?: boolean }) {
  const settings = useSiteSettings();
  const ordered = [...sections].sort((a, b) => Number(a.order ?? 0) - Number(b.order ?? 0));
  const isHome = slug === "home";
  const showContactForm = slug === "contact";
  const contactInfoIdx = showContactForm ? ordered.findIndex((s) => s.type === "contactInformation") : -1;

  return (
    <>
      {!preview && <PageMeta title={page.metaTitle} description={page.metaDescription} />}
      {!isHome && <PageBanner title={page.pageTitle} description={page.pageDescription} />}
      {showContactForm && contactInfoIdx !== -1 ? (
        <>
          {ordered.slice(0, contactInfoIdx).map((section) => <CmsSection key={section.id} section={section} settings={settings} isHome={isHome} page={page} />)}
          <ContactSection />
          {ordered.slice(contactInfoIdx).map((section) => <CmsSection key={section.id} section={section} settings={settings} isHome={isHome} page={page} />)}
        </>
      ) : (
        <>
          {ordered.map((section) => <CmsSection key={section.id} section={section} settings={settings} isHome={isHome} page={page} />)}
          {showContactForm && <ContactSection />}
        </>
      )}
    </>
  );
}

export function CmsRoutePage({ slug, fallback: Fallback }: { slug: string; fallback: ComponentType }) {
  const { page } = usePublishedPage(slug);
  return page ? <CmsPageView slug={slug} page={page} sections={page.sections} /> : <Fallback />;
}
