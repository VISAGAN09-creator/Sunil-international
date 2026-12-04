import { useSiteSettings } from "@/hooks/useCms";

const LocationMap = () => {
  const settings = useSiteSettings();
  const address = settings.address || "Shed A2/A3, Puzhal Village, Madhavaram, Chennai – 600066.";
  const mapQuery = `${settings.companyName || "Sunil International Public Warehouse"}, ${address}`;
  const embedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(mapQuery)}&t=&z=14&ie=UTF8&iwloc=&output=embed`;

  return (
    <div className="contact-map-section">
      <div className="contact-map-card">
        <iframe
          className="contact-map-frame"
          title={`${settings.companyName || "Sunil International"} Google Maps location`}
          src={embedUrl}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      </div>
    </div>
  );
};

export default LocationMap;
