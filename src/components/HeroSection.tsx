import HeroBannerSlider from "@/components/HeroBannerSlider";
import { defaultHeroSlides } from "@/lib/warehousePhotos";

const HeroSection = () => (
  <HeroBannerSlider
    heading="Your Trusted Warehousing Partner in Chennai"
    subheading="Secure storage, efficient cargo handling and dependable warehouse solutions designed to support your business operations."
    description="Covered storage and open-yard capacity in Puzhal and Manali, backed by over 16 years of operational experience."
    primaryButtonText="Explore Our Facilities"
    primaryButtonUrl="/warehouse-facilities"
    secondaryButtonText="Request a Warehouse Quotation"
    secondaryButtonUrl="/contact"
    slides={defaultHeroSlides}
    headingId="hero-h"
  />
);

export default HeroSection;
