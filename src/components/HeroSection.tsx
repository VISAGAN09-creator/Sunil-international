import HeroBannerSlider from "@/components/HeroBannerSlider";
import { defaultHeroSlides } from "@/lib/warehousePhotos";

const HeroSection = () => (
  <HeroBannerSlider
    heading="Warehousing & cargo handling in Chennai"
    subheading="Covered warehouse space and cargo-handling support in Puzhal and Manali."
    description="Reliable Warehousing. Efficient Operations. Seamless Logistics."
    primaryButtonText="Explore Our Facilities"
    primaryButtonUrl="/warehouse-facilities"
    secondaryButtonText="Request a quotation"
    secondaryButtonUrl="/contact"
    slides={defaultHeroSlides}
    headingId="hero-h"
  />
);

export default HeroSection;
