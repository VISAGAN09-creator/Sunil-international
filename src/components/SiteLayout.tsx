import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Outlet, useLocation, Link } from "react-router-dom";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import RouteCurtain from "@/components/RouteCurtain";
import WhatsAppButton from "@/components/WhatsAppButton";
import CookieConsent from "@/components/CookieConsent";
import { useSiteSettings } from "@/hooks/useCms";

const SiteLayout = () => {
  const { pathname } = useLocation();
  const [showActionBar, setShowActionBar] = useState(false);
  const settings = useSiteSettings();
  const actionLabel = settings.actionBarText || "Enquire about storage";
  const ctaUrl = settings.navCtaUrl && (settings.navCtaUrl.startsWith("/") || /^https:\/\//i.test(settings.navCtaUrl)) ? settings.navCtaUrl : "/contact";

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
  }, [pathname]);

  useEffect(() => {
    if (pathname === "/contact") {
      setShowActionBar(false);
      return;
    }

    const update = () => {
      const heroCta = document.querySelector("main .hero .btn--primary");
      const footerCta = document.querySelector("footer.closing .btn--primary");
      const contactCta = document.querySelector("main .contact-cta .btn--primary");
      const inView = (el: Element | null) => {
        if (!el) return false;
        const rect = el.getBoundingClientRect();
        return rect.bottom > 0 && rect.top < window.innerHeight - 64;
      };
      const pastHero = heroCta ? heroCta.getBoundingClientRect().bottom < 0 : window.scrollY > 180;
      const duplicateVisible = inView(heroCta) || inView(footerCta) || inView(contactCta);
      setShowActionBar(pastHero && !duplicateVisible);
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [pathname]);

  return (
    <>
      <RouteCurtain pathname={pathname} logoSrc={settings.logoUrl || "/images/sunillogo.png"} />
      <Navbar />
      <main id="main-content" className={pathname === "/" ? "home-page" : "sub-page"}>
        <Outlet />
      </main>
      <Footer />
      <WhatsAppButton />
      <CookieConsent />
      {createPortal(
        <nav
          className="actionbar"
          aria-label="Quick actions"
          data-bar={showActionBar ? "shown" : "hidden"}
          aria-hidden={!showActionBar}
        >
          {ctaUrl.startsWith("/") ? (
            <Link className="btn btn--primary" to={ctaUrl} tabIndex={showActionBar ? 0 : -1}>
              {actionLabel}
            </Link>
          ) : (
            <a className="btn btn--primary" href={ctaUrl} tabIndex={showActionBar ? 0 : -1}>
              {actionLabel}
            </a>
          )}
        </nav>,
        document.body,
      )}
    </>
  );
};

export default SiteLayout;
