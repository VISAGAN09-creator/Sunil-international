import { useRef, type ComponentType } from "react";
import {
  ArrowRight,
  Eye,
  Mail,
  MapPin,
  Navigation,
  Phone,
  Target,
  UserCheck,
} from "lucide-react";
import { Link } from "react-router-dom";
import AnimatedCounter from "@/components/AnimatedCounter";
import ContactSection from "@/components/ContactSection";
import FlipCard from "@/components/FlipCard";
import GallerySection from "@/components/GallerySection";
import HeroWarehouseReveal from "@/components/HeroWarehouseReveal";
import LocationMap from "@/components/LocationMap";
import ManagedImage from "@/components/ManagedImage";
import PageBanner from "@/components/PageBanner";
import PageMeta from "@/components/PageMeta";
import WarehouseShowcaseSection from "@/components/WarehouseShowcaseSection";
import WordFade from "@/components/WordFade";
import "@/components/StorageFacilitiesSection.css";
import { usePublishedPage, useSiteSettings } from "@/hooks/useCms";
import { usePublishedGalleryPhotos } from "@/hooks/useGalleryAssets";
import { useGsapSectionAnimations } from "@/lib/animations";
import type { PageFields, SectionData, SectionType, SiteSettings } from "@/lib/cms";
import { firebaseConfigured } from "@/lib/firebase";
import { pickFeatureIcon } from "@/lib/icons";
import { localFallbackPhotoFor, pickLiveWarehousePhoto, resolveHeroSlides, type LiveGalleryAsset } from "@/lib/warehousePhotos";

type Section = { id: string; type: SectionType; [key: string]: unknown };
const safeHref = (value?: string) => (value && (value.startsWith("/") || /^https:\/\//i.test(value)) ? value : "");
const safeImage = (value?: string) =>
  value && (value.startsWith("/assets/") || value.startsWith("/images/") || value.startsWith("/frames/") || /^https:\/\//i.test(value))
    ? value
    : "";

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
      <HeroWarehouseReveal
        heading={heroHeading}
        subheading={heroSubheading}
        description={data.description}
        primaryButtonText={data.primaryButtonText}
        primaryButtonUrl={data.primaryButtonUrl}
        secondaryButtonText={data.secondaryButtonText}
        secondaryButtonUrl={data.secondaryButtonUrl}
        slides={slides}
        headingId={`cms-${section.id}`}
        headingLevel={isHome ? 1 : 2}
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
          <div className="contact-details__intro" data-gsap="fade-up">
            <span className="section-eyebrow">{data.heading || "Contact"}</span>
            <h2>{settings.companyName}</h2>
            <p>{data.description || settings.companyDescription}</p>
          </div>
          <div className="contact-details__split">
            <LocationMap />
            <div className="contact-info-cards" data-gsap="stagger-group">
              <article className="contact-info-card" data-gsap="stagger-item">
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
                <article className="contact-info-card" data-gsap="stagger-item">
                  <div className="contact-info-label"><Phone size={16} aria-hidden="true" /><span>Call &amp; Email</span></div>
                  <ul className="contact-info-list">
                    <li><a href={phoneHref}>{settings.phone}</a></li>
                    <li><a href={secondaryPhoneHref}>{settings.secondaryPhone}</a></li>
                    <li><a className="contact-info-inline-link" href={`mailto:${settings.email}`}><Mail size={14} aria-hidden="true" />{settings.email}</a></li>
                  </ul>
                </article>
                <article className="contact-info-card" data-gsap="stagger-item">
                  <div className="contact-info-label"><UserCheck size={16} aria-hidden="true" /><span>Connect &amp; Leadership</span></div>
                  <ul className="contact-info-list">
                    {(() => {
                      const mdItem = extraItems?.find(
                        (item) => /managing director/i.test(item.title) || /managing director/i.test(item.description),
                      );
                      const mdName =
                        mdItem?.title && !/managing director/i.test(mdItem.title)
                          ? mdItem.title
                          : mdItem?.description && !/managing director/i.test(mdItem.description)
                            ? mdItem.description
                            : managingDirector;
                      return (
                        <li>
                          <strong>{mdName}</strong>
                          <span>Managing Director</span>
                        </li>
                      );
                    })()}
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
    );
  }

  if (section.type === "callToAction") {
    const phoneHref = `tel:${(settings.phone || "+91 98840 06552").replace(/[^+\d]/g, "")}`;
    return (
      <section className="section contact-cta">
        <div className="wrap contact-cta__inner">
          <div className="contact-cta__copy" data-gsap="fade-up">
            <span className="contact-cta__eyebrow">SUNIL INTERNATIONAL · PUZHAL &amp; MANALI, CHENNAI</span>
            <h2>{data.heading ? <WordFade text={data.heading} /> : null}</h2>
            {data.description && <p>{data.description}</p>}
          </div>
          <div className="contact-cta__actions" data-gsap="fade-up">
            <ActionLink href={data.buttonUrl}>{data.buttonText}</ActionLink>
            <a className="btn btn--cta-ghost" href={phoneHref}>
              <Phone size={16} aria-hidden="true" />
              <span>{settings.phone}</span>
            </a>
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
              <div className="about-profile__copy" data-gsap="fade-up">
                <span className="section-eyebrow">{data.subheading || "Overview"}</span>
                <h2>{data.heading ? <WordFade text={data.heading} /> : null}</h2>
                {data.description?.split("\n\n").map((paragraph, index) => <p key={index}>{paragraph}</p>)}
                <ActionLink href={ctaHref}>{ctaLabel}</ActionLink>
              </div>
              <div data-gsap="image-unmask">
                <figure className="about-profile__media media-frame">
                  <ManagedImage
                    path={resolvedStoragePath}
                    src={resolvedSrc}
                    fallbackSrc={localFallbackPhotoFor(resolvedSrc, 5)}
                    alt={data.altText || fallbackPhoto?.alt || ""}
                    loading="eager"
                    data-gsap="parallax-img"
                  />
                </figure>
              </div>
            </>
          ) : (
            <>
              <div data-gsap="fade-up">
                <span className="section-eyebrow">{data.subheading || "Overview"}</span>
                <h2>{data.heading}</h2>
                <ActionLink href={ctaHref}>{ctaLabel}</ActionLink>
              </div>
              <div data-gsap="fade-up">{data.description?.split("\n\n").map((paragraph, index) => <p key={index}>{paragraph}</p>)}</div>
            </>
          )}
        </div>
      </section>
    );
  }

  if (section.type === "whyChooseUs") {
    const showVisualStrip = isHome || slug === "infrastructure";
    const isSafetySection = slug === "infrastructure";
    const visualPhoto = pickLiveWarehousePhoto(
      galleryAssets,
      isSafetySection ? "si-covered-high-bay-lighting" : "si-exterior-bay-corridor",
      isSafetySection
        ? "High-bay warehouse surveillance cameras and LED lighting at Sunil International"
        : "Bay-side truck transport corridor and loading platforms at Sunil International",
      firebaseConfigured,
    );

    return (
      <section className="section why-choose-dark">
        <div className="wrap why-dark-shell">
          <div className="why-dark-header" data-gsap="fade-up">
            <div>
              <span className="showcase-eyebrow">
                {isSafetySection ? "SAFETY & SECURITY" : "LOCATION & RELIABILITY"}
              </span>
              <h2>{data.heading ? <WordFade text={data.heading} /> : null}</h2>
            </div>
            {data.description && <p className="why-dark-header__lead">{data.description}</p>}
          </div>

          <div className={`why-dark-body${showVisualStrip ? "" : " why-dark-body--single"}`}>
            {showVisualStrip && (
              <figure className="why-choose-media why-choose-media--square" data-gsap="image-unmask">
                <ManagedImage
                  path={visualPhoto.storagePath}
                  src={visualPhoto.src}
                  fallbackSrc={localFallbackPhotoFor(visualPhoto.src, 3)}
                  width={720}
                  height={720}
                  alt={visualPhoto.alt}
                  loading="eager"
                  decoding="async"
                />
              </figure>
            )}

            <dl className="reason-grid-dark" data-gsap="stagger-group">
              {(data.items ?? []).map((item, index) => {
                const Icon = pickFeatureIcon(item.title);
                return (
                  <div className="reason-dark" key={index} data-gsap="stagger-item">
                    <span className="icon-badge" aria-hidden="true">
                      <Icon size={18} strokeWidth={1.8} />
                    </span>
                    <div className="reason-dark__copy">
                      <dt>{item.title}</dt>
                      <dd>{item.description}</dd>
                    </div>
                  </div>
                );
              })}
            </dl>
          </div>
        </div>
      </section>
    );
  }

  if (section.type === "visionMission") {
    return (
      <section className="section values-section values-section--dark">
        <div className="wrap">
          <div className="section-head" data-gsap="fade-up">
            <span className="section-eyebrow section-eyebrow--light">Direction</span>
            <h2>{data.heading ? <WordFade text={data.heading} /> : null}</h2>
            {data.description && <p>{data.description}</p>}
          </div>
          <div className="flip-grid flip-grid--vision" data-gsap="stagger-group">
            {(data.items ?? []).map((item, index) => {
              const Icon = index === 0 ? Eye : Target;
              return (
                <FlipCard
                  key={index}
                  as="article"
                  theme="dark"
                  indexLabel={String(index + 1).padStart(2, "0")}
                  eyebrow={index === 0 ? "Our vision" : index === 1 ? "Our mission" : "Direction"}
                  icon={Icon}
                  title={item.title}
                  description={item.description}
                  ctaHref={index === 0 ? "/warehouse-facilities" : "/contact"}
                  ctaLabel={index === 0 ? "Explore our facilities" : "Partner with us"}
                />
              );
            })}
          </div>
        </div>
      </section>
    );
  }

  if (section.type === "statistics") {
    return (
      <section className="section facilities-stats-strip">
        <div className="wrap">
          <div className="stats-band__head stats-band__head--light" data-gsap="fade-up">
            <span className="section-eyebrow">Operational capacity</span>
            <h2>{data.heading}</h2>
            {data.description && <p className="stats-band__sub stats-band__sub--light">{data.description}</p>}
          </div>
          <dl className="facilities-stats-grid" data-gsap="stagger-group">
            {(data.items ?? []).map((item, index) => (
              <div className="facilities-stat" key={index} data-gsap="stagger-item">
                <dt>{item.title}</dt>
                <dd className="facilities-stat__value">{renderAnimatedMetric(item.value)}</dd>
                {item.description && <dd className="facilities-stat__detail">{item.description}</dd>}
              </div>
            ))}
          </dl>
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
      <section className="section values-section values-section--plain">
        <div className="wrap">
          <div className="section-head section-head--split" data-gsap="fade-up">
            <div>
              <span className="section-eyebrow">{slug === "about" ? "Principles" : "Capabilities"}</span>
              <h2>{data.heading ? <WordFade text={data.heading} /> : null}</h2>
              {data.description && <p>{data.description}</p>}
            </div>
            {isHome && (
              <Link className="btn-link" to="/warehouse-facilities">
                <span>Explore all warehouse facilities</span>
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            )}
          </div>
          {showFacilityPhotos && coveredPhoto && yardPhoto && (
            <div className="facility-photo-strip" data-gsap="image-unmask">
              <figure className="media-frame">
                <ManagedImage
                  path={coveredPhoto.storagePath}
                  src={coveredPhoto.src}
                  fallbackSrc="/images/warehouse/photo-00.png"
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
                  fallbackSrc="/frames/stills/still-04.jpg"
                  width={1020}
                  height={765}
                  alt={yardPhoto.alt}
                  loading="eager"
                  decoding="async"
                />
              </figure>
            </div>
          )}
          {isHome ? (
            <ol className="flip-grid flip-grid--services" data-gsap="stagger-group">
              {(data.items ?? []).map((item, index) => (
                <FlipCard
                  key={index}
                  as="li"
                  theme="light"
                  indexLabel={String(index + 1).padStart(2, "0")}
                  eyebrow="KEY SERVICE"
                  icon={pickFeatureIcon(item.title)}
                  title={item.title}
                  description={item.description}
                  ctaHref="/contact"
                  ctaLabel="Request quotation"
                />
              ))}
            </ol>
          ) : slug === "about" ? (
            <ul className="flip-grid flip-grid--values" data-gsap="stagger-group">
              {(data.items ?? []).map((item, index) => (
                <FlipCard
                  key={index}
                  as="li"
                  theme="light"
                  indexLabel={String(index + 1).padStart(2, "0")}
                  eyebrow="Core principle"
                  icon={pickFeatureIcon(item.title)}
                  title={item.title}
                  description={item.description}
                  ctaHref="/contact"
                  ctaLabel="Discuss your cargo"
                />
              ))}
            </ul>
          ) : (
            <div className="values-grid values-grid--features" data-gsap="stagger-group">
              {(data.items ?? []).map((item, index) => {
                const Icon = pickFeatureIcon(item.title);
                return (
                  <article className="feature-card" key={index} data-gsap="stagger-item">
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
                );
              })}
            </div>
          )}
        </div>
      </section>
    );
  }

  return (
    <section className="section values-section values-section--plain">
      <div className="wrap">
        <div className="section-head" data-gsap="fade-up">
          <h2>{data.heading}</h2>
          {data.description?.split("\n\n").map((paragraph, index) => <p key={index}>{paragraph}</p>)}
          <ActionLink href={data.buttonUrl}>{data.buttonText}</ActionLink>
        </div>
      </div>
    </section>
  );
}

export default function CmsPageView({ slug, page, sections, preview = false }: { slug: string; page: PageFields; sections: Section[]; preview?: boolean }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const settings = useSiteSettings();
  const galleryAssets = usePublishedGalleryPhotos();
  const ordered = [...sections].sort((a, b) => Number(a.order ?? 0) - Number(b.order ?? 0));
  const isHome = slug === "home";
  const showContactForm = slug === "contact";
  const contactInfoIdx = showContactForm ? ordered.findIndex((s) => s.type === "contactInformation") : -1;
  const introIdx = isHome ? ordered.findIndex((s) => s.type === "textImage") : -1;
  const heroIdx = isHome ? ordered.findIndex((s) => s.type === "hero") : -1;
  const showcaseAnchorIdx = isHome ? (introIdx !== -1 ? introIdx : heroIdx) : -1;
  const hasHomeContactInfo = ordered.some((s) => s.type === "contactInformation");

  useGsapSectionAnimations(rootRef, [slug, ordered.length, galleryAssets.length]);

  return (
    <div ref={rootRef}>
      {!preview && <PageMeta title={page.metaTitle} description={page.metaDescription} />}
      {!isHome && <PageBanner title={page.pageTitle} description={page.pageDescription} />}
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
          {ordered.map((section, idx) => (
            <div key={section.id}>
              <CmsSection
                section={section}
                slug={slug}
                settings={settings}
                isHome={isHome}
                page={page}
                galleryAssets={galleryAssets}
              />
              {isHome && !preview && idx === showcaseAnchorIdx && <WarehouseShowcaseSection />}
            </div>
          ))}
          {isHome && !preview && showcaseAnchorIdx === -1 && <WarehouseShowcaseSection />}
          {isHome && !preview && !hasHomeContactInfo && <ContactSection />}
          {showContactForm && <ContactSection />}
        </>
      )}
    </div>
  );
}

export function CmsRoutePage({ slug, fallback: Fallback }: { slug: string; fallback: ComponentType }) {
  const { page } = usePublishedPage(slug);
  return page ? <CmsPageView slug={slug} page={page} sections={page.sections} /> : <Fallback />;
}
