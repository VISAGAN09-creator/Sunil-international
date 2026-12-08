import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { prefersReducedMotion } from "@/lib/animations";
import "./RouteCurtain.css";

const ROUTE_TITLES: Record<string, string> = {
  "/": "PUBLIC WAREHOUSE · CHENNAI",
  "/about": "ABOUT US",
  "/warehouse-facilities": "WAREHOUSE FACILITIES",
  "/infrastructure": "INFRASTRUCTURE",
  "/gallery": "FACILITY GALLERY",
  "/contact": "CONTACT & QUOTATION",
};

function labelForPath(pathname: string): string {
  return ROUTE_TITLES[pathname] || "SUNIL INTERNATIONAL";
}

/**
 * Mercedes-Benz inspired "garage-door" architectural wipe rendered in the company logo blue
 * (#004DB2 / #003885) across public routes inside SiteLayout. Never blocks pointer events
 * and automatically skips in reduced-motion or jsdom test environments.
 */
export default function RouteCurtain({
  pathname,
  logoSrc,
}: {
  pathname: string;
  logoSrc?: string;
}) {
  const curtainRef = useRef<HTMLDivElement>(null);
  const brandRef = useRef<HTMLDivElement>(null);
  const prevPathRef = useRef(pathname);
  const routeLabel = labelForPath(pathname);

  useLayoutEffect(() => {
    if (prevPathRef.current === pathname) return;
    prevPathRef.current = pathname;

    if (prefersReducedMotion()) return;
    const curtain = curtainRef.current;
    if (!curtain) return;

    const mainEl = document.getElementById("main-content");
    const brandEl = brandRef.current;

    gsap.killTweensOf([curtain, brandEl, mainEl].filter(Boolean));

    const tl = gsap.timeline({
      onComplete: () => {
        gsap.set(curtain, { autoAlpha: 0, clearProps: "transform" });
      },
    });

    tl.set(curtain, { yPercent: 0, autoAlpha: 1 });
    if (brandEl) {
      tl.set(brandEl, { y: 0, opacity: 1 });
    }

    // Hold briefly over instant scroll reset so destination layout is settled beneath
    tl.to(
      curtain,
      {
        yPercent: -106,
        duration: 0.64,
        delay: 0.08,
        ease: "power4.inOut",
      },
      0,
    );

    if (brandEl) {
      tl.to(
        brandEl,
        {
          y: -26,
          opacity: 0,
          duration: 0.36,
          delay: 0.08,
          ease: "power2.in",
        },
        0,
      );
    }

    if (mainEl) {
      tl.fromTo(
        mainEl,
        { y: 18 },
        {
          y: 0,
          duration: 0.62,
          ease: "power3.out",
          clearProps: "transform",
        },
        0.16,
      );
    }

    return () => {
      tl.kill();
    };
  }, [pathname]);

  if (prefersReducedMotion()) return null;

  return (
    <div ref={curtainRef} className="route-curtain" aria-hidden="true">
      <div ref={brandRef} className="route-curtain__brand">
        <div className="route-curtain__logo-frame">
          <img src={logoSrc || "/images/sunillogo.png"} alt="" width={52} height={52} />
        </div>
        <span className="route-curtain__eyebrow">SUNIL INTERNATIONAL</span>
        <span className="route-curtain__route">{routeLabel}</span>
      </div>
      <div className="route-curtain__sill" />
    </div>
  );
}
