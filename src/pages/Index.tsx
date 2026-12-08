import AboutSection from "@/components/AboutSection";
import ContactCTA from "@/components/ContactCTA";
import ContactSection from "@/components/ContactSection";
import GallerySection from "@/components/GallerySection";
import HeroSection from "@/components/HeroSection";
import PageMeta from "@/components/PageMeta";
import StorageFacilitiesSection from "@/components/StorageFacilitiesSection";
import WarehouseShowcaseSection from "@/components/WarehouseShowcaseSection";
import WhyChooseSection from "@/components/WhyChooseSection";

const Index = () => (
  <>
    <PageMeta
      title="Sunil International Public Warehouse | Chennai Warehousing & Cargo Handling"
      description="Explore approximately 100,000 sq. ft. of covered warehouse space in operation, open-yard storage, and cargo handling at Puzhal and Manali, Chennai."
    />
    <HeroSection headingLevel={1} />
    <AboutSection />
    <WarehouseShowcaseSection />
    <StorageFacilitiesSection />
    <WhyChooseSection />
    <GallerySection preview />
    <ContactCTA
      title="Ready to discuss your warehouse requirements in Chennai?"
      description="Looking for reliable warehouse and storage space? Let's discuss your requirements."
      buttonText="Request a Warehouse Quotation"
      buttonUrl="/contact"
    />
    <ContactSection />
  </>
);

export default Index;
