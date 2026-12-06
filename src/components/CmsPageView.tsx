import {
  Anchor,
  ArrowRight,
  Boxes,
  Building2,
  Cctv,
  ClipboardList,
  Container,
  Eye,
  Forklift,
  Layers,
  Mail,
  MapPin,
  Navigation,
  PackageCheck,
  Phone,
  RefreshCw,
  Route,
  ShieldCheck,
  Target,
  Truck,
  UserCheck,
  Warehouse,
} from "lucide-react";
import { Link } from "react-router-dom";
import type { ComponentType } from "react";
import AnimatedCounter from "@/components/AnimatedCounter";
import ContactSection from "@/components/ContactSection";
import GallerySection from "@/components/GallerySection";
import HeroBannerSlider from "@/components/HeroBannerSlider";
import LocationMap from "@/components/LocationMap";
import ManagedImage from "@/components/ManagedImage";
import PageBanner from "@/components/PageBanner";
import PageMeta from "@/components/PageMeta";
import ScrollReveal from "@/components/ScrollReveal";
import Warehouse3DExplorer from "@/components/Warehouse3DExplorer";
import WarehouseCollageSection from "@/components/WarehouseCollageSection";
import WarehouseStatementSection from "@/components/WarehouseStatementSection";
import WarehouseWalkthroughCanvas from "@/components/WarehouseWalkthroughCanvas";
import { usePublishedPage, useSiteSettings } from "@/hooks/useCms";
import { usePublishedGalleryPhotos } from "@/hooks/useGalleryAssets";
import type { PageFields, SectionData, SectionType, SiteSettings } from "@/lib/cms";
import { firebaseConfigured } from "@/lib/firebase";
import { pickLiveWarehousePhoto, resolveHeroSlides, type LiveGalleryAsset } from "@/lib/warehousePhotos";

type Section = { id: string; type: SectionType; [key: string]: unknown };
const safeHref = (value?: string) => (value && (value.startsWith("/") || /^https:\/\//i.test(value)) ? value : "");
const safeImage = (value?: string) =>
  value && (value.startsWith("/assets/") || value.startsWith("/images/") || /^https:\/\//i.test(value)) ? value : "";

function pickFeatureIcon(title: string) {
  const lower = title.toLowerCase();
  if (lower.includes("port")) return Anchor;
  if (lower.includes("cfs") || lower.includes("container")) return Container;
  if (lower.includes("forklift") || lower.includes("loading")) return Forklift;
  if (lower.includes("cross")) return RefreshCw;
  if (lower.includes("pallet") || lower.includes("open yard")) return Boxes;
  if (lower.includes("bulk") || lower.includes("break-bulk")) return Layers;
  if (lower.includes("stock") || lower.includes("inventory")) return PackageCheck;
  if (lower.includes("inward") || lower.includes("record") || lower.includes("dedicated")) return ClipboardList;
  if (lower.includes("cctv") || lower.includes("security") || lower.includes("guard") || lower.includes("safety")) return Cctv;
  if (lower.includes("road") || lower.includes("truck") || lower.includes("vehicle")) return Route;
  if (lower.includes("industrial") || lower.includes("hub")) return Building2;
  if (lower.includes("trust") || lower.includes("integrity") || lower.includes("commitment")) return ShieldCheck;
  return Warehouse;
}

function renderAnimatedMetric(raw?: string) {
  if (!raw) return null;
  const trimmed = raw.trim();
  const match = trimmed.match(/^([~+]?)([\d,]+)(.*)$/);
  if (!match) return trimmed;
  const end = Number(match[2].replace(/,/g, ""));
  if (!Number.isFinite(end) || end <= 0) return trimmed;
  return <AnimatedCounter end={end} prefix={match[1]} suffix={match[3]} />;
}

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

function CmsSection({
  section,
  slug,
  settings,
  isHome,
  page,
  galleryAssets,
}: {
  section: Section;
  slug: string;
  settings: SiteSettings;
  isHome: boolean;
  page: PageFields;
  galleryAssets: LiveGalleryAsset[];
}) {
  const data = section as Section & SectionData;

  if (section.type === "hero") {
    const isLegacyHeroImage = !data.imageStoragePath && data.imageUrl === "/assets/img/photo-f9436500-960.jpg";
    const fallbackHero = pickLiveWarehousePhoto(
      galleryAssets,
      "si-covered-main-hall",
      "Clear-span covered warehouse bay with painted floor markings at Sunil International, Chennai",
      firebaseConfigured,
    );
    const heroImage = isLegacyHeroImage ? fallbackHero.src : safeImage(data.imageUrl);
    const heroStoragePath = isLegacyHeroImage ? fallbackHero.storagePath : data.imageStoragePath;
    const heroAlt = isLegacyHeroImage ? fallbackHero.alt : (data.altText ?? "");
    const defaultHeroTitle = "Welcome to Sunil International";
    const heroHeading = isHome && (!data.heading || data.heading === defaultHeroTitle)
      ? page.pageTitle && page.pageTitle !== defaultHeroTitle ? page.pageTitle : "Your Trusted Warehousing Partner in Chennai"
      : data.heading;
    const heroSubheading = isHome && (!data.subheading || data.subheading === defaultHeroTitle)
      ? page.pageDescription && page.pageDescription !== defaultHeroTitle ? page.pageDescription : "Secure storage, efficient cargo handling and dependable warehouse solutions designed to support your business operations."
      : data.subheading;
    const slides = resolveHeroSlides(
      data.items,
      heroImage,
      heroAlt,
      heroStoragePath,
      galleryAssets,
      firebaseConfigured,
    );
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
        headingLevel={isHome ? 2 : 1}
      />
    );
  }

  if (section.type === "imageGallery") {
    return <GallerySection preview={isHome} heading={data.heading} description={data.description} />;
  }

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
          <ScrollReveal className="contact-details__intro">
            <span className="section-eyebrow">{data.heading || "Contact"}</span>
            <h2>{settings.companyName}</h2>
            <p>{data.description || settings.companyDescription}</p>
          </ScrollReveal>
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
    const fallbackPhoto = isHome || slug === "about"
      ? pickLiveWarehousePhoto(
          galleryAssets,
          isHome ? "si-ops-office-bay" : "si-covered-bay-north",
          isHome
            ? "Warehouse supervisor office cabin and organized storage aisles at Sunil International"
            : "Clear-span covered warehouse bay at Sunil International, Chennai",
          firebaseConfigured,
        )
      : null;
    const resolvedSrc = safeImage(data.imageUrl) || fallbackPhoto?.src || "";
    const resolvedStoragePath = data.imageStoragePath || (!safeImage(data.imageUrl) ? fallbackPhoto?.storagePath : undefined);
    const hasImage = Boolean(resolvedSrc || resolvedStoragePath);
    const imageLeft = data.imageSide === "left";
    const ctaHref = data.buttonUrl || (isHome ? "/about" : undefined);
    const ctaLabel = data.buttonText || (isHome ? "About the company" : undefined);

    return (
      <section className="section about-profile">
        <div className={`wrap about-profile__grid${hasImage ? " has-image" : ""}${imageLeft ? " image-left" : ""}`}>
          {hasImage ? (
            <>
              <ScrollReveal className="about-profile__copy">
                <span className="section-eyebrow">{data.subheading || "Overview"}</span>
                <h2>{data.heading}</h2>
                {data.description?.split("\n\n").map((paragraph, index) => <p key={index}>{paragraph}</p>)}
                <ActionLink href={ctaHref}>{ctaLabel}</ActionLink>
              </ScrollReveal>
              <ScrollReveal delay={0.08}>
                <figure className="about-profile__media media-frame">
                  <ManagedImage
                    path={resolvedStoragePath}
                    src={resolvedSrc}
                    alt={data.altText || fallbackPhoto?.alt || ""}
                    loading="eager"
                  />
                </figure>
              </ScrollReveal>
            </>
          ) : (
            <>
              <div>
                <span className="section-eyebrow">{data.subheading || "Overview"}</span>
                <h2>{data.heading}</h2>
                <ActionLink href={ctaHref}>{ctaLabel}</ActionLink>
              </div>
              <div>{data.description?.split("\n\n").map((paragraph, index) => <p key={index}>{paragraph}</p>)}</div>
            </>
          )}
        </div>
      </section>
    );
  }

  if (section.type === "whyChooseUs") {
    const showVisualStrip = isHome || slug === "infrastructure";
    const visualPhoto = pickLiveWarehousePhoto(
      galleryAssets,
      slug === "infrastructure" ? "si-covered-high-bay-lighting" : "si-exterior-bay-corridor",
      slug === "infrastructure"
        ? "High-bay warehouse surveillance cameras and LED lighting at Sunil International"
        : "Bay-side truck transport corridor and loading platforms at Sunil International",
      firebaseConfigured,
    );

    return (
      <section className="section why-section">
        <div className="wrap why-layout">
          <ScrollReveal className="why-intro">
            <span className="section-eyebrow">{slug === "infrastructure" ? "Safety and security" : "Location and operations"}</span>
            <h2>{data.heading}</h2>
            {data.description && <p>{data.description}</p>}
            {showVisualStrip && (
              <figure className="media-frame why-media-frame">
                <ManagedImage
                  path={visualPhoto.storagePath}
                  src={visualPhoto.src}
                  width={960}
                  height={720}
                  alt={visualPhoto.alt}
                  loading="eager"
                  decoding="async"
                />
              </figure>
            )}
          </ScrollReveal>
          <ScrollReveal delay={0.08}>
            <dl className="reason-grid">
              {(data.items ?? []).map((item, index) => {
                const Icon = pickFeatureIcon(item.title);
                return (
                  <div className="reason" key={index}>
                    <dt>
                      <span className="icon-badge icon-badge--soft" aria-hidden="true">
                        <Icon size={20} strokeWidth={1.8} />
                      </span>
                      <span>{item.title}</span>
                    </dt>
                    <dd>{item.description}</dd>
                  </div>
                );
              })}
            </dl>
          </ScrollReveal>
        </div>
      </section>
    );
  }

  if (section.type === "visionMission") {
    return (
      <section className="section values-section">
        <div className="wrap">
          <ScrollReveal className="section-head">
            <span className="section-eyebrow">Direction</span>
            <h2>{data.heading}</h2>
            {data.description && <p>{data.description}</p>}
          </ScrollReveal>
          <ScrollReveal delay={0.06}>
            <div className="values-grid values-grid--vision">
              {(data.items ?? []).map((item, index) => {
                const Icon = index === 0 ? Eye : Target;
                return (
                  <article key={index}>
                    <span className="icon-badge icon-badge--soft" aria-hidden="true">
                      <Icon size={20} strokeWidth={1.8} />
                    </span>
                    <h3>{item.title}</h3>
                    <p>{item.description}</p>
                  </article>
                );
              })}
            </div>
          </ScrollReveal>
        </div>
      </section>
    );
  }

  if (section.type === "statistics") {
    return (
      <section className="section stats-band">
        <div className="wrap">
          <ScrollReveal className="stats-band__head">
            <span className="section-eyebrow section-eyebrow--light">Operational capacity</span>
            <h2>{data.heading}</h2>
            {data.description && <p className="stats-band__sub">{data.description}</p>}
          </ScrollReveal>
          <ScrollReveal delay={0.06}>
            <dl className="stats-band__grid">
              {(data.items ?? []).map((item, index) => (
                <div className="stats-band__item" key={index}>
                  <dt>{item.title}</dt>
                  <dd className="stats-band__value">{renderAnimatedMetric(item.value)}</dd>
                  {item.description && <dd className="stats-band__detail">{item.description}</dd>}
                </div>
              ))}
            </dl>
          </ScrollReveal>
        </div>
      </section>
    );
  }

  if (section.type === "featureCards") {
    const showFacilityPhotos = slug === "warehouse-facilities" && section.id === "solutions";
    const coveredPhoto = showFacilityPhotos
      ? pickLiveWarehousePhoto(galleryAssets, "si-covered-main-hall", "Clear-span steel-truss covered warehouse bay at Sunil International", firebaseConfigured)
      : null;
    const yardPhoto = showFacilityPhotos
      ? pickLiveWarehousePhoto(galleryAssets, "si-exterior-ramp-entry", "Open-yard compound lane and loading ramp apron at Sunil International", firebaseConfigured)
      : null;
    return (
      <section className="section values-section">
        <div className="wrap">
          <ScrollReveal className="section-head section-head--split">
            <div>
              <span className="section-eyebrow">Capabilities</span>
              <h2>{data.heading}</h2>
              {data.description && <p>{data.description}</p>}
            </div>
            {isHome && (
              <Link className="btn-link" to="/warehouse-facilities">
                <span>Explore all warehouse facilities</span>
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            )}
          </ScrollReveal>
          {showFacilityPhotos && coveredPhoto && yardPhoto && (
            <ScrollReveal className="facility-photo-strip" delay={0.04}>
              <figure className="media-frame">
                <ManagedImage
                  path={coveredPhoto.storagePath}
                  src={coveredPhoto.src}
                  width={1020}
                  height={765}
                  alt={coveredPhoto.alt}
                  loading="eager"
                  decoding="async"
                />
              </figure>
              <figure className="media-frame">
                <ManagedImage
                  path={yardPhoto.storagePath}
                  src={yardPhoto.src}
                  width={1020}
                  height={765}
                  alt={yardPhoto.alt}
                  loading="eager"
                  decoding="async"
                />
              </figure>
            </ScrollReveal>
          )}
          <div className="values-grid values-grid--features">
            {(data.items ?? []).map((item, index) => {
              const Icon = pickFeatureIcon(item.title);
              return (
                <ScrollReveal key={index} delay={Math.min(index * 0.04, 0.24)}>
                  <article className="feature-card">
                    <div className="feature-card__top">
                      <span className="icon-badge icon-badge--soft" aria-hidden="true">
                        <Icon size={20} strokeWidth={1.8} />
                      </span>
                      <span className="service-card__num" aria-hidden="true">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <h3>{item.title}</h3>
                    <p>{item.description}</p>
                  </article>
                </ScrollReveal>
              );
            })}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="section values-section values-section--plain">
      <div className="wrap">
        <ScrollReveal className="section-head">
          <h2>{data.heading}</h2>
          {data.description?.split("\n\n").map((paragraph, index) => <p key={index}>{paragraph}</p>)}
          <ActionLink href={data.buttonUrl}>{data.buttonText}</ActionLink>
        </ScrollReveal>
      </div>
    </section>
  );
}

export default function CmsPageView({ slug, page, sections, preview = false }: { slug: string; page: PageFields; sections: Section[]; preview?: boolean }) {
  const settings = useSiteSettings();
  const galleryAssets = usePublishedGalleryPhotos();
  const ordered = [...sections].sort((a, b) => Number(a.order ?? 0) - Number(b.order ?? 0));
  const isHome = slug === "home";
  const showContactForm = slug === "contact";
  const contactInfoIdx = showContactForm ? ordered.findIndex((s) => s.type === "contactInformation") : -1;
  const heroSection = ordered.find((s) => s.type === "hero") as (Section & SectionData) | undefined;
  const defaultHeroTitle = "Welcome to Sunil International";
  const homeWalkthroughTitle =
    page.pageTitle && page.pageTitle !== defaultHeroTitle
      ? page.pageTitle
      : heroSection?.heading && heroSection.heading !== defaultHeroTitle
        ? heroSection.heading
        : "Your Trusted Warehousing Partner in Chennai";

  return (
    <>
      {!preview && <PageMeta title={page.metaTitle} description={page.metaDescription} />}
      {!isHome && <PageBanner title={page.pageTitle} description={page.pageDescription} />}
      {isHome && !preview && (
        <>
          <WarehouseWalkthroughCanvas heading={homeWalkthroughTitle} headingId="home-walkthrough-h" />
          <WarehouseCollageSection />
          <WarehouseStatementSection />
          <Warehouse3DExplorer />
        </>
      )}
      {showContactForm && contactInfoIdx !== -1 ? (
        <>
          {ordered.slice(0, contactInfoIdx).map((section) => (
            <CmsSection
              key={section.id}
              section={section}
              slug={slug}
              settings={settings}
              isHome={isHome}
              page={page}
              galleryAssets={galleryAssets}
            />
          ))}
          <ContactSection />
          {ordered.slice(contactInfoIdx).map((section) => (
            <CmsSection
              key={section.id}
              section={section}
              slug={slug}
              settings={settings}
              isHome={isHome}
              page={page}
              galleryAssets={galleryAssets}
            />
          ))}
        </>
      ) : (
        <>
          {ordered.map((section) => (
            <CmsSection
              key={section.id}
              section={section}
              slug={slug}
              settings={settings}
              isHome={isHome}
              page={page}
              galleryAssets={galleryAssets}
            />
          ))}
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
