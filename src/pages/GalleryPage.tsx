import ContactCTA from "@/components/ContactCTA";
import GallerySection from "@/components/GallerySection";
import PageBanner from "@/components/PageBanner";
import PageMeta from "@/components/PageMeta";

const GalleryPage = () => (
  <>
    <PageMeta title="Warehouse Gallery | Sunil International Chennai" description="Browse categorized warehouse, dock bay, cargo handling, and premises photographs from Sunil International." />
    <PageBanner title="Gallery" description="A glimpse into our warehouse facilities, infrastructure, cargo handling and day-to-day operations." />
    <GallerySection />
    <ContactCTA />
  </>
);

export default GalleryPage;
