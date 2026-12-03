import AboutSection from "@/components/AboutSection";
import ContactCTA from "@/components/ContactCTA";
import GallerySection from "@/components/GallerySection";
import HeroSection from "@/components/HeroSection";
import PageMeta from "@/components/PageMeta";
import ProcessSection from "@/components/ProcessSection";
import ServicesSection from "@/components/ServicesSection";
import WhyChooseUsSection from "@/components/WhyChooseUsSection";

const Index = () => (
  <>
    <PageMeta title="Public Warehouse in Chennai | Sunil International" description="Explore approximately 100,000 sq. ft. of covered warehouse space in operation, open yard storage and cargo handling at Puzhal and Manali, Chennai." />
    <HeroSection />
    <AboutSection />
    <ServicesSection preview />
    <ProcessSection />
    <WhyChooseUsSection />
    <GallerySection preview />
    <ContactCTA />
  </>
);

export default Index;
