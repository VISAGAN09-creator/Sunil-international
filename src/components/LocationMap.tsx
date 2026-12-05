import { ExternalLink, Navigation } from "lucide-react";
import { useSiteSettings } from "@/hooks/useCms";

interface LocationMapProps {
  variant?: "contact" | "footer";
}

const DEFAULT_ADDRESS = "Shed A2/A3, Puzhal Village, Madhavaram, Chennai – 600066.";
const safeHttpUrl = (value?: string) => (value && /^https?:\/\//i.test(value) ? value : "");

const LocationMap = ({ variant = "contact" }: LocationMapProps) => {
  const settings = useSiteSettings();
  const address = settings.address || DEFAULT_ADDRESS;
  const placeName = settings.companyName || "Sunil International Public Warehouse";
  const cleanPlaceName = placeName.replace(/[()]/g, " ").replace(/\s+/g, " ").trim();
  const mapQuery = `${cleanPlaceName}, ${address}`;
  const zoom = variant === "footer" ? 15 : 14;
  const embedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(mapQuery)}&t=&z=${zoom}&ie=UTF8&iwloc=&output=embed`;
  const openMapsUrl = safeHttpUrl(settings.mapUrl) || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}`;
  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(mapQuery)}`;

  if (variant === "footer") {
    return (
      <div className="footer-map">
        <iframe
          className="footer-map__frame"
          title={`${placeName} location map`}
          src={embedUrl}
          loading="eager"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
        <div className="footer-map__bar">
          <div className="footer-map__meta">
            <strong>{placeName}</strong>
            <span>{address}</span>
          </div>
          <div className="footer-map__actions">
            <a
              className="footer-map__btn"
              href={openMapsUrl}
              target="_blank"
              rel="noreferrer"
            >
              <ExternalLink size={14} aria-hidden="true" />
              <span>Open in Maps</span>
            </a>
            <a
              className="footer-map__icon-btn"
              href={directionsUrl}
              target="_blank"
              rel="noreferrer"
              aria-label={`Route directions to ${placeName}`}
              title="Route directions"
            >
              <Navigation size={15} aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    );
  }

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
