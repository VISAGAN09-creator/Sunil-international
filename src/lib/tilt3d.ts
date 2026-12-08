import { useEffect } from "react";
import { prefersReducedMotion } from "@/lib/animations";

interface TiltRule {
  selector: string;
  maxTilt: number;
}

const TILT_RULES: ReadonlyArray<TiltRule> = [
  { selector: ".hero-reveal__viewport", maxTilt: 4.5 },
  { selector: ".showcase-feature", maxTilt: 3.2 },
  { selector: ".showcase-card", maxTilt: 6 },
  { selector: ".facilities-stage__figure", maxTilt: 5.5 },
  { selector: ".about-media-frame", maxTilt: 5.5 },
  { selector: ".about-profile__media", maxTilt: 5.5 },
  { selector: ".why-choose-media", maxTilt: 5.5 },
  { selector: ".gallery-photo", maxTilt: 6.5 },
  { selector: ".facilities-stat", maxTilt: 6.5 },
  { selector: ".infra-metric-card", maxTilt: 6.5 },
  { selector: ".values-grid article", maxTilt: 6.5 },
  { selector: ".facility-highlights article", maxTilt: 6.5 },
  { selector: ".protection-list li", maxTilt: 6 },
  { selector: ".reason-dark", maxTilt: 6.5 },
  { selector: ".contact-info-card", maxTilt: 6 },
];

const COMBINED_SELECTOR = TILT_RULES.map((rule) => rule.selector).join(", ");

function maxTiltForElement(el: HTMLElement): number {
  for (const rule of TILT_RULES) {
    if (el.matches(rule.selector)) return rule.maxTilt;
  }
  return 6;
}

function clearTilt(el: HTMLElement | null) {
  if (!el) return;
  el.removeAttribute("data-tilting");
  el.style.removeProperty("--tilt-rx");
  el.style.removeProperty("--tilt-ry");
  el.style.removeProperty("--glare-x");
  el.style.removeProperty("--glare-y");
  el.style.removeProperty("--glare-opacity");
}

/**
 * Delegated 60fps 3D perspective tilt + cursor-tracking specular glare engine.
 * Automatically disables on touch devices, jsdom, and prefers-reduced-motion.
 */
export function useGlobalTilt3D(routeKey: string) {
  useEffect(() => {
    if (prefersReducedMotion()) return;
    if (typeof window === "undefined" || !window.matchMedia?.("(hover: hover) and (pointer: fine)").matches) {
      return;
    }

    let activeCard: HTMLElement | null = null;
    let activeBanner: HTMLElement | null = null;
    let rafId = 0;
    let lastClientX = 0;
    let lastClientY = 0;
    let lastTarget: EventTarget | null = null;

    const applyPointerFrame = () => {
      rafId = 0;
      const targetEl = lastTarget instanceof Element ? lastTarget : null;

      // Update sub-page banner blueprint spotlight
      const bannerEl = targetEl?.closest<HTMLElement>(".page-banner") ?? null;
      if (bannerEl) {
        const rect = bannerEl.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          const px = Math.min(100, Math.max(0, ((lastClientX - rect.left) / rect.width) * 100));
          const py = Math.min(100, Math.max(0, ((lastClientY - rect.top) / rect.height) * 100));
          bannerEl.style.setProperty("--banner-x", `${px.toFixed(1)}%`);
          bannerEl.style.setProperty("--banner-y", `${py.toFixed(1)}%`);
          bannerEl.setAttribute("data-banner-active", "true");
        }
        activeBanner = bannerEl;
      } else if (activeBanner) {
        activeBanner.removeAttribute("data-banner-active");
        activeBanner = null;
      }

      // Update active 3D tilt surface
      const cardEl = targetEl?.closest<HTMLElement>(COMBINED_SELECTOR) ?? null;
      if (activeCard && activeCard !== cardEl) {
        clearTilt(activeCard);
      }

      if (!cardEl) {
        activeCard = null;
        return;
      }

      const rect = cardEl.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const nx = Math.min(1, Math.max(0, (lastClientX - rect.left) / rect.width));
      const ny = Math.min(1, Math.max(0, (lastClientY - rect.top) / rect.height));
      const maxTilt = maxTiltForElement(cardEl);

      // Invert X rotation so top edge tilts toward pointer naturally
      const rotateX = (0.5 - ny) * maxTilt * 2;
      const rotateY = (nx - 0.5) * maxTilt * 2;

      cardEl.setAttribute("data-tilting", "true");
      cardEl.style.setProperty("--tilt-rx", `${rotateX.toFixed(2)}deg`);
      cardEl.style.setProperty("--tilt-ry", `${rotateY.toFixed(2)}deg`);
      cardEl.style.setProperty("--glare-x", `${(nx * 100).toFixed(1)}%`);
      cardEl.style.setProperty("--glare-y", `${(ny * 100).toFixed(1)}%`);
      cardEl.style.setProperty("--glare-opacity", "1");
      activeCard = cardEl;
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType && event.pointerType !== "mouse" && event.pointerType !== "pen") return;
      lastClientX = event.clientX;
      lastClientY = event.clientY;
      lastTarget = event.target;
      if (!rafId) {
        rafId = window.requestAnimationFrame(applyPointerFrame);
      }
    };

    const resetAll = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      clearTilt(activeCard);
      activeCard = null;
      if (activeBanner) {
        activeBanner.removeAttribute("data-banner-active");
        activeBanner = null;
      }
    };

    const onPointerOut = (event: PointerEvent) => {
      if (!event.relatedTarget) {
        resetAll();
      }
    };

    document.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerout", onPointerOut, { passive: true });
    window.addEventListener("blur", resetAll);

    return () => {
      document.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerout", onPointerOut);
      window.removeEventListener("blur", resetAll);
      resetAll();
    };
  }, [routeKey]);
}
