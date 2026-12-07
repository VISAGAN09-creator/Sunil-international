import ContactCTA from "@/components/ContactCTA";
import GallerySection from "@/components/GallerySection";
import PageBanner from "@/components/PageBanner";
import PageMeta from "@/components/PageMeta";

const GalleryPage = () => (
  <>
    <PageMeta
      title="Warehouse Gallery | Sunil International Chennai"
      description="Browse categorized warehouse, dock bay, cargo handling, and premises photographs from Sunil International."
    />
    <PageBanner
      eyebrow="Operations in focus"
      title="Gallery"
      description="A glimpse into our warehouse facilities, infrastructure, cargo handling and day-to-day operations."
    />
    <GallerySection />
    <ContactCTA
      title="Want to inspect our Chennai facilities in person?"
      description="Schedule a site visit at our Puzhal or Manali warehouses or request a storage quotation."
      buttonText="Request a Warehouse Quotation"
    />
  </>
);

export default GalleryPage;
