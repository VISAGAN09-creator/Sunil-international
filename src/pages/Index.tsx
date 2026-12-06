import AboutSection from "@/components/AboutSection";
import ContactCTA from "@/components/ContactCTA";
import GallerySection from "@/components/GallerySection";
import HeroSection from "@/components/HeroSection";
import PageMeta from "@/components/PageMeta";
import SecuritySection from "@/components/SecuritySection";
import ServicesSection from "@/components/ServicesSection";
import SolutionsSection from "@/components/SolutionsSection";
import StatsSection from "@/components/StatsSection";
import Warehouse3DExplorer from "@/components/Warehouse3DExplorer";
import WarehouseCollageSection from "@/components/WarehouseCollageSection";
import WarehouseStatementSection from "@/components/WarehouseStatementSection";
import WarehouseWalkthroughCanvas from "@/components/WarehouseWalkthroughCanvas";
import WhyChooseSection from "@/components/WhyChooseSection";
import WhyChooseUsSection from "@/components/WhyChooseUsSection";

const Index = () => (
  <>
    <PageMeta
      title="Sunil International Public Warehouse | Chennai Warehousing & Cargo Handling"
      description="Explore approximately 100,000 sq. ft. of covered warehouse space in operation, open yard storage and cargo handling at Puzhal and Manali, Chennai."
    />
    <WarehouseWalkthroughCanvas />
    <WarehouseCollageSection />
    <WarehouseStatementSection />
    <Warehouse3DExplorer />
    <HeroSection headingLevel={2} />
    <AboutSection />
    <StatsSection />
    <SolutionsSection />
    <ServicesSection preview />
    <SecuritySection showLink />
    <WhyChooseSection />
    <GallerySection preview />
    <WhyChooseUsSection />
    <ContactCTA
      title="Ready to discuss your warehouse requirements in Chennai?"
      description="Share your cargo profile, required square footage and storage duration with our team."
    />
  </>
);

export default Index;
