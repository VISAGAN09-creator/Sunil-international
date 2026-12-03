import { Link } from "react-router-dom";
import type { ComponentType } from "react";
import GallerySection from "@/components/GallerySection";
import ManagedImage from "@/components/ManagedImage";
import ContactSection from "@/components/ContactSection";
import PageBanner from "@/components/PageBanner";
import PageMeta from "@/components/PageMeta";
import { usePublishedPage, useSiteSettings } from "@/hooks/useCms";
import type { PageFields, SectionData, SectionType } from "@/lib/cms";

type Section = { id: string; type: SectionType; [key: string]: any };
const safeHref = (value?: string) => value && (value.startsWith("/") || /^https:\/\//i.test(value)) ? value : "";
const safeImage = (value?: string) => value && (value.startsWith("/assets/") || /^https:\/\//i.test(value)) ? value : "";

function ActionLink({ href, children, secondary = false }: { href?: string; children?: string; secondary?: boolean }) {
  const url = safeHref(href);
  if (!url || !children) return null;
  const className = `btn ${secondary ? "btn--secondary" : "btn--primary"}`;
  return url.startsWith("/") ? <Link className={className} to={url}>{children}</Link> : <a className={className} href={url}>{children}</a>;
}

function CmsSection({ section, settings }: { section: Section; settings: any }) {
  const data = section as Section & SectionData;
  if (section.type === "hero") return (
    <section className="hero hero--split" data-enter aria-labelledby={`cms-${section.id}`}>
      <div className="wrap"><div className="hero-text grid hero__grid">
        <div className="hero__text span-5"><h1 id={`cms-${section.id}`}>{data.heading}</h1><p className="hero__lead">{data.subheading || data.description}</p>{data.description && data.subheading && <p className="hero__supporting-copy">{data.description}</p>}
          <div className="btn-row"><ActionLink href={data.primaryButtonUrl}>{data.primaryButtonText}</ActionLink><ActionLink href={data.secondaryButtonUrl} secondary>{data.secondaryButtonText}</ActionLink></div>
        </div>
        {(safeImage(data.imageUrl) || data.imageStoragePath) && <figure className="hero__media span-6 start-7"><ManagedImage path={data.imageStoragePath} src={safeImage(data.imageUrl)} alt={data.altText ?? ""} width="960" height="640" data-subject="warehouse" /></figure>}
      </div></div>
    </section>
  );
  if (section.type === "imageGallery") return <GallerySection />;
  if (section.type === "contactInformation") return (
    <section className="section contact-details"><div className="wrap contact-details__grid">
      <div><span className="eyebrow">{data.heading || "Contact"}</span><h2>{settings.companyName}</h2><p>{settings.companyDescription}</p></div>
      <div className="contact-detail-note"><h3>Contact information</h3><ul className="company-contact-links">
        <li><a href={`tel:${settings.phone.replace(/[^+\d]/g, "")}`}>{settings.phone}</a></li>
        <li><a href={`tel:${settings.secondaryPhone.replace(/[^+\d]/g, "")}`}>{settings.secondaryPhone}</a></li>
        <li><a href={`https://wa.me/${settings.phone.replace(/\D/g, "")}`} target="_blank" rel="noreferrer">WhatsApp enquiry</a></li>
        <li><a href={`mailto:${settings.email}`}>{settings.email}</a></li>
        {settings.address && <li>{settings.address}</li>}
        <li><a href={settings.mapUrl} target="_blank" rel="noreferrer">View location on Google Maps</a></li>
      </ul>{data.items?.filter((item) => item.title !== "Address" || item.description !== settings.address).map((item, index) => <p className="contact-extra" key={index}><strong>{item.title}</strong><br />{item.title === "Website" ? <a href="https://www.sunil-international.com" target="_blank" rel="noreferrer">{item.description}</a> : item.description}</p>)}</div>
    </div></section>
  );
  if (section.type === "callToAction") return (
    <section className="section contact-cta"><div className="wrap contact-cta__inner"><div><h2>{data.heading}</h2><p>{data.description}</p></div><ActionLink href={data.buttonUrl}>{data.buttonText}</ActionLink></div></section>
  );
  if (section.type === "textImage") return (
    <section className="section about-profile"><div className="wrap about-profile__grid">
      <div><span className="eyebrow">Company profile</span><h2>{data.heading}</h2><ActionLink href={data.buttonUrl}>{data.buttonText}</ActionLink></div>
      <div>{data.description?.split("\n\n").map((paragraph, index) => <p key={index}>{paragraph}</p>)}</div>
      {(safeImage(data.imageUrl) || data.imageStoragePath) && <figure><ManagedImage path={data.imageStoragePath} src={safeImage(data.imageUrl)} alt={data.altText ?? ""} loading="lazy" /></figure>}
    </div></section>
  );
  if (["featureCards", "visionMission", "statistics", "whyChooseUs"].includes(section.type)) return (
    <section className={`section ${section.type === "whyChooseUs" ? "why-section" : "values-section"}`}><div className="wrap">
      <div className="section-head"><h2>{data.heading}</h2><p>{data.description}</p></div>
      <div className="values-grid">{(data.items ?? []).map((item, index) => <article key={index}>
        {section.type === "statistics" && <span>{item.value}</span>}<h3>{item.title}</h3><p>{item.description}</p>
      </article>)}</div>
    </div></section>
  );
  return (
    <section className="section values-section"><div className="wrap">
      <div className="section-head"><h2>{data.heading}</h2></div>
      {data.description?.split("\n\n").map((paragraph, index) => <p key={index}>{paragraph}</p>)}
    </div></section>
  );
}

export default function CmsPageView({ slug, page, sections, preview = false }: { slug: string; page: PageFields; sections: Section[]; preview?: boolean }) {
  const settings = useSiteSettings();
  const ordered = [...sections].sort((a, b) => Number(a.order ?? 0) - Number(b.order ?? 0));
  const isHome = slug === "home";
  return <>
    {!preview && <PageMeta title={page.metaTitle} description={page.metaDescription} />}
    {!isHome && <PageBanner title={page.pageTitle} description={page.pageDescription} />}
    {ordered.map((section) => <CmsSection key={section.id} section={section} settings={settings} />)}
    {slug === "contact" && !preview && <ContactSection />}
  </>;
}

export function CmsRoutePage({ slug, fallback: Fallback }: { slug: string; fallback: ComponentType }) {
  const { page } = usePublishedPage(slug);
  return page ? <CmsPageView slug={slug} page={page} sections={page.sections} /> : <Fallback />;
}
