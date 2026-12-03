import ContactCTA from "@/components/ContactCTA";
import GallerySection from "@/components/GallerySection";
import PageBanner from "@/components/PageBanner";
import PageMeta from "@/components/PageMeta";

const GalleryPage = () => (
  <>
    <PageMeta title="Warehouse Gallery | Sunil International Chennai" description="Browse available warehouse reference images and photographs published through the Sunil International gallery." />
    <PageBanner title="Gallery" description="A glimpse into our warehouse facilities, infrastructure, cargo handling and day-to-day operations." />
    <GallerySection />
    <ContactCTA />
  </>
);

export default GalleryPage;
