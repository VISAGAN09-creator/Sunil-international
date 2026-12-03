import ContactSection from "@/components/ContactSection";
import PageBanner from "@/components/PageBanner";
import PageMeta from "@/components/PageMeta";
import CompanyContactLinks from "@/components/CompanyContactLinks";
import { useSiteSettings } from "@/hooks/useCms";

const ContactPage = () => {
  const settings = useSiteSettings();
  return <>
    <PageMeta title="Contact Sunil International | Chennai Warehouse Enquiry" description="Request a quotation for warehouse space in Chennai. Contact Sunil International Public Warehouse at Puzhal and Manali." />
    <PageBanner title="Contact Us" description="Let’s build a better logistics partnership. Looking for reliable warehouse space in Chennai?" />
    <section className="section contact-details"><div className="wrap contact-details__grid">
      <div><span className="eyebrow">Warehouse enquiries</span><h2>Let’s build a better logistics partnership.</h2><p>Whether you need short-term or long-term storage, dedicated warehouse space or cargo-handling support, our team can discuss your requirements and suitable options.</p><p><strong>Locations:</strong> Puzhal and Manali, Chennai, Tamil Nadu, India.</p></div>
      <div className="contact-detail-note"><h3>Get in touch</h3><p>{settings.companyName}</p><CompanyContactLinks /><p><strong>Managing Director</strong><br />K. Sunil Karunakaran</p><p><a href="https://www.sunil-international.com" target="_blank" rel="noreferrer">www.sunil-international.com</a></p></div>
    </div></section>
    <ContactSection />
  </>;
};

export default ContactPage;
