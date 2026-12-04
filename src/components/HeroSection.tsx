import HeroBannerSlider from "@/components/HeroBannerSlider";
import { defaultHeroSlides } from "@/lib/warehousePhotos";

const HeroSection = () => (
  <HeroBannerSlider
    heading="Welcome to Sunil International"
    subheading="Welcome to Sunil International"
    description="Reliable Warehousing. Efficient Operations. Seamless Logistics."
    primaryButtonText="Explore Our Facilities"
    primaryButtonUrl="/warehouse-facilities"
    secondaryButtonText="Request a Warehouse Quotation"
    secondaryButtonUrl="/contact"
    slides={defaultHeroSlides}
    headingId="hero-h"
  />
);

export default HeroSection;
