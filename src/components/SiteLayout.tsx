import { useEffect } from "react";
import { createPortal } from "react-dom";
import { Outlet, useLocation, Link } from "react-router-dom";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";

const KIT_SCRIPTS = ["/assets/system.js", "/assets/motion/motion.js", "/assets/layout/layout.js", "/assets/moments/moments.js"];

const SiteLayout = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    const loadScripts = async () => {
      for (const src of KIT_SCRIPTS) {
        if (document.querySelector(`script[data-kit-src="${src}"]`)) continue;
        await new Promise<void>((resolve) => {
          const script = document.createElement("script");
          script.type = "module";
          script.src = src;
          script.dataset.kitSrc = src;
          script.onload = () => resolve();
          script.onerror = () => resolve();
          document.body.appendChild(script);
        });
      }
    };
    void loadScripts();
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <>
      <Navbar />
      <main id="main-content"><Outlet /></main>
      <Footer />
      {createPortal(
        <nav className="actionbar" aria-label="Quick actions">
          <Link className="btn btn--primary" to="/contact">Enquire about storage</Link>
        </nav>,
        document.body,
      )}
    </>
  );
};

export default SiteLayout;
