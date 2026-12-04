import { Link } from "react-router-dom";

const facilities = [
  ["General Storage", "Storage for raw materials, finished goods and industrial products."],
  ["Bulk Cargo Storage", "Facilities for suitable bulk cargo and large-volume material handling."],
  ["Container Cargo Storage", "Storage and handling support for imported and exported container cargo."],
  ["Dedicated Warehouse Space", "Customized storage areas based on client requirements and operational volumes."],
  ["Open Yard Storage", "Outdoor storage for suitable industrial materials and oversized cargo."],
];
const keyServices = [
  ["General warehousing and storage", "Covered storage arrangements for commercial goods."],
  ["Cargo inward and outward management", "Support for goods moving into and out of warehouse storage."],
  ["Container de-stuffing and stuffing", "Container cargo handling support, subject to operational requirements."],
  ["Cross docking", "Cargo transfer support based on the handling requirement."],
  ["Palletization", "Palletization support for suitable cargo."],
  ["Break-bulk conversion", "Break-bulk handling support for suitable cargo."],
  ["Loading and unloading", "Cargo loading and unloading support."],
  ["Stock rework and inventory management", "Stock rework and inventory support based on customer requirements."],
  ["Dedicated and customized warehouse solutions", "Space and service arrangements discussed around operational needs."],
];

interface ServicesSectionProps {
  preview?: boolean;
  heading?: string;
}

const ServicesSection = ({ preview = false, heading = "Our Key Services" }: ServicesSectionProps) => (
  <section className={`section facilities-section${preview ? " facilities-section--preview" : ""}`} id="facilities" aria-labelledby="facilities-h">
    <div className="wrap">
      <div className="section-head facilities-head">
        <h2 id="facilities-h">{heading}</h2>
        <p>{preview ? "Warehousing and cargo-handling services to support business supply chains." : "Approximately 100,000 sq. ft. of covered capacity is in operation, with additional open-yard storage at Puzhal and Manali, Chennai."}</p>
      </div>
      {preview ? (
        <>
          <div className="facility-preview-grid">
            {keyServices.map(([title, detail]) => (
              <div key={title}>
                <h3>{title}</h3>
                <p>{detail}</p>
              </div>
            ))}
          </div>
          <Link className="link" to="/warehouse-facilities">Explore all warehouse facilities</Link>
        </>
      ) : (
        <div className="grid facilities-layout">
          <ul className="rows facility-list span-5">
            {facilities.map(([title, detail]) => (
              <li key={title}><span className="rows__name">{title}<small>{detail}</small></span></li>
            ))}
          </ul>
          <figure className="facility-photo span-6 start-7">
            <img
              src="/images/warehouse/photo-18.webp"
              width={1020}
              height={765}
              alt="Interior steel-truss covered warehouse bay with dock access at Sunil International"
              loading="lazy"
              decoding="async"
              data-source="company"
              data-subject="warehouse"
            />
            <figcaption>Sunil International covered warehouse bay, Chennai.</figcaption>
          </figure>
        </div>
      )}
    </div>
  </section>
);

export default ServicesSection;
