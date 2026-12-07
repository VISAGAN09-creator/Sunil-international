import { useEffect, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

let pluginRegistered = false;

export function ensureGsapRegistered() {
  if (typeof window !== "undefined" && !pluginRegistered) {
    gsap.registerPlugin(ScrollTrigger);
    pluginRegistered = true;
  }
}

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return true;
  if (typeof IntersectionObserver === "undefined") return true;
  if (typeof navigator !== "undefined" && /jsdom/i.test(navigator.userAgent)) return true;
  return Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
}

/**
 * Registers GPU-composited GSAP + ScrollTrigger section motion without hiding content at opacity: 0
 * when users jump-scroll or inspect frames. Cleans up safely on unmount.
 */
export function useGsapSectionAnimations(scopeRef: RefObject<HTMLElement | null>, deps: unknown[] = []) {
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const root = scopeRef.current;
    if (!root) return;

    ensureGsapRegistered();

    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-gsap='fade-up']", root).forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.92) return;
        gsap.from(el, {
          y: 22,
          duration: 0.62,
          ease: "power3.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: el,
            start: "top 96%",
            once: true,
          },
        });
      });

      gsap.utils.toArray<HTMLElement>("[data-gsap='clip-reveal'], [data-gsap='image-unmask']", root).forEach((el) => {
        const isImageUnmask = el.getAttribute("data-gsap") === "image-unmask";
        const imgEl = el.querySelector<HTMLElement>("img");
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.92) {
          if (isImageUnmask && imgEl) {
            gsap.fromTo(
              imgEl,
              { scale: 1.05 },
              { scale: 1, duration: 0.95, ease: "power3.out", clearProps: "transform" },
            );
          }
          return;
        }

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: el,
            start: "top 94%",
            once: true,
            fastScrollEnd: true,
          },
        });

        tl.from(
          el,
          {
            clipPath: isImageUnmask ? "inset(100% 0% 0% 0%)" : "inset(8% 0% 0% 0%)",
            y: isImageUnmask ? 0 : 18,
            duration: isImageUnmask ? 0.92 : 0.72,
            ease: "power3.out",
            clearProps: "clipPath,transform",
          },
          0,
        );

        if (imgEl) {
          tl.from(
            imgEl,
            {
              scale: 1.05,
              duration: 1.06,
              ease: "power3.out",
              clearProps: "scale",
            },
            0,
          );
        }
      });

      gsap.utils.toArray<HTMLElement>("[data-gsap='stagger-group']", root).forEach((group) => {
        const rect = group.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.92) return;
        const items = group.querySelectorAll<HTMLElement>("[data-gsap='stagger-item']");
        if (!items.length) return;
        gsap.from(items, {
          y: 18,
          duration: 0.55,
          stagger: 0.06,
          ease: "power3.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: group,
            start: "top 96%",
            once: true,
          },
        });
      });

      gsap.utils.toArray<HTMLElement>("[data-gsap='rule-draw']", root).forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.95) return;
        gsap.from(el, {
          scaleX: 0,
          transformOrigin: "left center",
          duration: 0.7,
          ease: "power3.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: el,
            start: "top 96%",
            once: true,
          },
        });
      });

      if (window.matchMedia?.("(min-width: 1024px)").matches) {
        gsap.utils.toArray<HTMLElement>("[data-gsap='parallax-img']", root).forEach((el) => {
          gsap.fromTo(
            el,
            { yPercent: -3 },
            {
              yPercent: 3,
              ease: "none",
              scrollTrigger: {
                trigger: el.parentElement ?? el,
                start: "top bottom",
                end: "bottom top",
                scrub: 0.6,
              },
            },
          );
        });
      }
    }, root);

    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
