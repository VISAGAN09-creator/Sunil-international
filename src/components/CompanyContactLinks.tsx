import { useSiteSettings } from "@/hooks/useCms";

const CompanyContactLinks = () => (
  <ContactLinks />
);

function ContactLinks() {
  const settings = useSiteSettings();
  return <ul className="company-contact-links">
    <li><a href={`tel:${settings.phone.replace(/[^+\d]/g, "")}`}>{settings.phone}</a></li>
    <li><a href={`tel:${settings.secondaryPhone.replace(/[^+\d]/g, "")}`}>{settings.secondaryPhone}</a></li>
    <li><a href={`https://wa.me/${settings.phone.replace(/\D/g, "")}`} target="_blank" rel="noreferrer">WhatsApp enquiry</a></li>
    <li><a href={`mailto:${settings.email}`}>{settings.email}</a></li>
    {settings.address && <li>{settings.address}</li>}
    <li><a href={settings.mapUrl} target="_blank" rel="noreferrer">View location on Google Maps</a></li>
  </ul>;
}

export default CompanyContactLinks;
