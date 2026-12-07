import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ArrowDown, ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { Link } from "react-router-dom";
import ManagedImage from "@/components/ManagedImage";
import WordFade from "@/components/WordFade";
import { useSiteSettings } from "@/hooks/useCms";
import { ensureGsapRegistered, prefersReducedMotion } from "@/lib/animations";
import { localFallbackPhotoFor, type HeroSlideItem } from "@/lib/warehousePhotos";
import "./HeroWarehouseReveal.css";

export interface HeroWarehouseRevealProps {
  heading?: string;
  subheading?: string;
  description?: string;
  primaryButtonText?: string;
  primaryButtonUrl?: string;
  secondaryButtonText?: string;
  secondaryButtonUrl?: string;
  slides: HeroSlideItem[];
  headingId?: string;
  headingLevel?: 1 | 2;
}

const safeHref = (value?: string) => (value && (value.startsWith("/") || /^https:\/\//i.test(value)) ? value : "");
const safeImage = (value?: string) =>
  value && (value.startsWith("/assets/") || value.startsWith("/images/") || value.startsWith("/frames/") || /^https:\/\//i.test(value))
    ? value
    : "";

function HeroActionButton({
  href,
  children,
  secondary = false,
}: {
  href?: string;
  children?: string;
  secondary?: boolean;
}) {
  const url = safeHref(href);
  if (!url || !children) return null;
  const className = `btn ${secondary ? "btn--secondary hero-reveal__btn-secondary" : "btn--primary hero-reveal__btn-primary"}`;
  const inner = (
    <>
      <span>{children}</span>
      {!secondary && <ArrowRight size={17} aria-hidden="true" />}
    </>
  );
  return url.startsWith("/") ? (
    <Link className={className} to={url}>
      {inner}
    </Link>
  ) : (
    <a className={className} href={url}>
      {inner}
    </a>
  );
}

export default function HeroWarehouseReveal({
  heading = "Your Trusted Warehousing Partner in Chennai",
  subheading = "Secure storage, efficient cargo handling and dependable warehouse solutions designed to support your business operations.",
  description = "Covered storage and open-yard capacity in Puzhal and Manali, backed by over 16 years of operational experience.",
  primaryButtonText = "Explore Our Facilities",
  primaryButtonUrl = "/warehouse-facilities",
  secondaryButtonText = "Request a Warehouse Quotation",
  secondaryButtonUrl = "/contact",
  slides,
  headingId = "hero-h",
  headingLevel = 1,
}: HeroWarehouseRevealProps) {
  const heroRef = useRef<HTMLElement>(null);
  const settings = useSiteSettings();
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [mountedUpTo, setMountedUpTo] = useState(1);

  const slideCount = slides.length;
  const normalizedIndex = slideCount > 0 ? activeIndex % slideCount : 0;
  const isPaused = paused || userPaused;

  useEffect(() => {
    if (slideCount <= 1 || mountedUpTo >= slideCount) return;
    const timer = window.setTimeout(() => setMountedUpTo(slideCount), 700);
    return () => window.clearTimeout(timer);
  }, [slideCount, mountedUpTo]);

  useEffect(() => {
    if (slideCount <= 1 || isPaused) return;
    if (typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      setMountedUpTo(slideCount);
      setActiveIndex((current) => (current + 1) % slideCount);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [slideCount, isPaused]);

  useLayoutEffect(() => {
    if (prefersReducedMotion()) return;
    const root = heroRef.current;
    if (!root) return;

    ensureGsapRegistered();

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

      // 0. Logo-blue Mercedes-inspired garage-door entrance wipe
      tl.fromTo(
        "[data-hero='curtain']",
        { yPercent: 0, autoAlpha: 1 },
        {
          yPercent: -108,
          duration: 0.78,
          ease: "power4.inOut",
          clearProps: "transform",
          onComplete: () => {
            gsap.set("[data-hero='curtain']", { autoAlpha: 0 });
          },
        },
        0.04,
      );

      // 1. Structural framework & overhead gantry girder draw in
      tl.from(
        "[data-hero='gantry-beam']",
        {
          scaleX: 0,
          transformOrigin: "left center",
          duration: 0.55,
          clearProps: "transform",
        },
        0.24,
      )
        .from(
          "[data-hero='pillar']",
          {
            scaleY: 0,
            transformOrigin: "top center",
            duration: 0.45,
            stagger: 0.08,
            clearProps: "transform",
          },
          "<0.05",
        )
        // 2. Gantry trolley slides into position & cables deploy
        .from(
          "[data-hero='trolley']",
          {
            x: -36,
            opacity: 0,
            duration: 0.5,
            clearProps: "transform,opacity",
          },
          "<0.1",
        )
        .from(
          "[data-hero='cable']",
          {
            scaleY: 0.3,
            transformOrigin: "top center",
            duration: 0.55,
            clearProps: "transform",
          },
          "<",
        )
        // 3. Suspended Sunil International warehouse container lowers into architectural lock
        .from(
          "[data-hero='container']",
          {
            y: -44,
            opacity: 0,
            rotation: -1.1,
            duration: 0.78,
            ease: "power3.out",
            clearProps: "transform,opacity",
          },
          "<0.05",
        )
        // 4. Company wordmark & supporting copy reveal (headline animated via WordFade)
        .from(
          "[data-hero='wordmark']",
          {
            yPercent: 105,
            opacity: 0,
            duration: 0.68,
            stagger: 0.08,
            clearProps: "transform,opacity",
          },
          0.32,
        )
        .from(
          "[data-hero='copy'], [data-hero='actions'], [data-hero='specs']",
          {
            y: 18,
            opacity: 0,
            duration: 0.54,
            stagger: 0.08,
            clearProps: "transform,opacity",
          },
          0.52,
        );

      // 5. Subtle desktop scroll-driven hoist lift transitioning into Company Introduction
      if (window.matchMedia?.("(min-width: 1024px)").matches) {
        gsap.to("[data-hero='container']", {
          yPercent: -6,
          ease: "none",
          scrollTrigger: {
            trigger: root,
            start: "top top",
            end: "bottom top",
            scrub: 0.6,
          },
        });
        gsap.to("[data-hero='trolley']", {
          x: 18,
          ease: "none",
          scrollTrigger: {
            trigger: root,
            start: "top top",
            end: "bottom top",
            scrub: 0.6,
          },
        });
      }
    }, root);

    return () => ctx.revert();
  }, []);

  const selectSlide = (index: number) => {
    setMountedUpTo(slideCount);
    setActiveIndex(index);
  };

  const goPrev = () => {
    if (slideCount <= 1) return;
    selectSlide((normalizedIndex - 1 + slideCount) % slideCount);
  };

  const goNext = () => {
    if (slideCount <= 1) return;
    selectSlide((normalizedIndex + 1) % slideCount);
  };

  const leadText = subheading || description;
  const showSupporting = Boolean(description && subheading && description !== subheading);
  const currentSlide = slides[normalizedIndex];

  const scrollToNext = () => {
    const next = heroRef.current?.nextElementSibling;
    if (next) {
      next.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth" });
    }
  };

  return (
    <section
      ref={heroRef}
      className={`hero hero-reveal${isPaused ? " is-paused" : ""}`}
      aria-labelledby={headingId}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Logo-Blue Garage-Door Reveal Curtain */}
      {!prefersReducedMotion() && <div className="hero-reveal__curtain" data-hero="curtain" aria-hidden="true" />}

      {/* Architectural Structural Framework */}
      <div className="hero-reveal__grid-bg" aria-hidden="true">
        <div className="hero-reveal__pillar hero-reveal__pillar--left" data-hero="pillar" />
        <div className="hero-reveal__pillar hero-reveal__pillar--mid" data-hero="pillar" />
        <div className="hero-reveal__pillar hero-reveal__pillar--right" data-hero="pillar" />
      </div>

      {/* Overhead Warehouse Gantry Bridge System */}
      <div className="hero-reveal__gantry" aria-hidden="true">
        <div className="wrap hero-reveal__gantry-inner">
          <div className="hero-reveal__gantry-beam" data-hero="gantry-beam">
            <span className="hero-reveal__gantry-label">GANTRY BAY 01 // CHENNAI PUBLIC WAREHOUSE</span>
            <span className="hero-reveal__gantry-coords">PUZHAL · MANALI · ~100,000 SQ. FT.</span>
          </div>
        </div>
      </div>

      <div className="wrap hero-reveal__wrap">
        <div className="hero-reveal__stage">
          {/* Left Column: Oversized Architectural Wordmark, Headline & Actions */}
          <div className="hero-reveal__copy-col">
            <div className="hero-reveal__eyebrow-row" data-hero="copy">
              <span className="hero-reveal__signal" aria-hidden="true" />
              <span className="hero-reveal__eyebrow">PUBLIC WAREHOUSE &amp; STORAGE · CHENNAI</span>
            </div>

            <div className="hero-reveal__brand-lockup" aria-hidden="true">
              <div className="hero-reveal__mask">
                <span className="hero-reveal__brand-line" data-hero="wordmark">
                  SUNIL
                </span>
              </div>
              <div className="hero-reveal__mask">
                <span className="hero-reveal__brand-line hero-reveal__brand-line--blue" data-hero="wordmark">
                  INTERNATIONAL
                </span>
              </div>
            </div>

            {headingLevel === 2 ? (
              <h2 id={headingId} className="hero-reveal__headline" data-hero="headline">
                <WordFade text={heading} mode="mount" delay={0.38} stagger={0.055} duration={0.76} />
              </h2>
            ) : (
              <h1 id={headingId} className="hero-reveal__headline" data-hero="headline">
                <WordFade text={heading} mode="mount" delay={0.38} stagger={0.055} duration={0.76} />
              </h1>
            )}

            {leadText && (
              <p className="hero-reveal__lead" data-hero="copy">
                {leadText}
              </p>
            )}
            {showSupporting && (
              <p className="hero-reveal__supporting" data-hero="copy">
                {description}
              </p>
            )}

            <div className="btn-row hero-reveal__actions" data-hero="actions">
              <HeroActionButton href={primaryButtonUrl}>{primaryButtonText}</HeroActionButton>
              <HeroActionButton href={secondaryButtonUrl} secondary>
                {secondaryButtonText}
              </HeroActionButton>
            </div>
          </div>

          {/* Right Column: Suspended Warehouse Container Module on Gantry Hoist */}
          <div className="hero-reveal__rig-col">
            <div className="hero-reveal__hoist-rig" aria-hidden="true">
              <div className="hero-reveal__trolley" data-hero="trolley">
                <span className="hero-reveal__trolley-light" />
                <span className="hero-reveal__trolley-code">SI-HOIST</span>
              </div>
              <div className="hero-reveal__cables">
                <span className="hero-reveal__cable" data-hero="cable" />
                <span className="hero-reveal__cable" data-hero="cable" />
              </div>
              <div className="hero-reveal__spreader" data-hero="trolley">
                <span className="hero-reveal__twistlock" />
                <span className="hero-reveal__spreader-bar" />
                <span className="hero-reveal__twistlock" />
              </div>
            </div>

            <div className="hero-reveal__container" data-hero="container">
              {/* Branded Industrial Container Header Strip */}
              <div className="hero-reveal__container-head">
                <div className="hero-reveal__container-brand">
                  <ManagedImage
                    path={settings.logoStoragePath || undefined}
                    src={settings.logoUrl || "/images/sunillogo.png"}
                    alt=""
                    width={32}
                    height={32}
                  />
                  <div>
                    <strong>SUNIL INTERNATIONAL</strong>
                    <span>PUBLIC WAREHOUSE · CHENNAI</span>
                  </div>
                </div>
                <span className="hero-reveal__container-index">
                  {String(normalizedIndex + 1).padStart(2, "0")} / {String(Math.max(slideCount, 1)).padStart(2, "0")}
                </span>
              </div>

              {/* Warehouse Visual Viewport */}
              <div className="hero-reveal__viewport">
                <div className="hero-reveal__slides" aria-hidden="true">
                  {slides.map((slide, index) => {
                    const isActive = index === normalizedIndex;
                    const imgSrc = safeImage(slide.imageUrl);
                    const shouldLoad = index === 0 || index <= mountedUpTo || isActive;
                    return (
                      <div
                        key={`${slide.imageStoragePath || slide.imageUrl || "slide"}-${index}`}
                        className={`hero-banner__slide hero-reveal__slide${isActive ? " is-active" : ""}`}
                      >
                        {shouldLoad && (imgSrc || slide.imageStoragePath) && (
                          <ManagedImage
                            path={slide.imageStoragePath || undefined}
                            src={imgSrc}
                            fallbackSrc={localFallbackPhotoFor(slide.imageUrl, index)}
                            alt={slide.altText ?? "Sunil International warehouse facility in Chennai"}
                            loading={index === 0 ? "eager" : "lazy"}
                            decoding="async"
                          />
                        )}
                      </div>
                    );
                  })}
                  <div className="hero-reveal__viewport-vignette" />
                </div>

                <div className="hero-reveal__corner hero-reveal__corner--tl" aria-hidden="true" />
                <div className="hero-reveal__corner hero-reveal__corner--tr" aria-hidden="true" />
                <div className="hero-reveal__corner hero-reveal__corner--bl" aria-hidden="true" />
                <div className="hero-reveal__corner hero-reveal__corner--br" aria-hidden="true" />

                <div className="hero-reveal__viewport-bar">
                  <span className="hero-reveal__slide-title">{currentSlide?.title || "Covered Warehouse Bay"}</span>
                  {slideCount > 1 && (
                    <div className="hero-reveal__controls">
                      <button
                        type="button"
                        className="hero-reveal__ctrl-btn"
                        onClick={goPrev}
                        aria-label="Previous background slide"
                      >
                        <ChevronLeft size={16} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        className="hero-reveal__ctrl-btn"
                        onClick={() => setUserPaused((p) => !p)}
                        aria-label={userPaused ? "Play background slideshow" : "Pause background slideshow"}
                      >
                        {userPaused ? <Play size={14} aria-hidden="true" /> : <Pause size={14} aria-hidden="true" />}
                      </button>
                      <button
                        type="button"
                        className="hero-reveal__ctrl-btn"
                        onClick={goNext}
                        aria-label="Next background slide"
                      >
                        <ChevronRight size={16} aria-hidden="true" />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Container Base Structural Rib Strip */}
              <div className="hero-reveal__container-foot" aria-hidden="true">
                <span>BAY-READY STORAGE</span>
                <span>COVERED &amp; OPEN-YARD</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Architectural Fact Strip */}
        <div className="hero-reveal__footer-strip" data-hero="specs">
          <dl className="hero-reveal__specs">
            <div>
              <dt>Covered Warehouse</dt>
              <dd>~100,000 sq. ft.</dd>
            </div>
            <div>
              <dt>Open-Yard</dt>
              <dd>Additional hardstand</dd>
            </div>
            <div>
              <dt>Operational Experience</dt>
              <dd>16+ years</dd>
            </div>
            <div>
              <dt>Chennai Locations</dt>
              <dd>Puzhal &amp; Manali</dd>
            </div>
          </dl>

          <button type="button" className="hero-reveal__scroll-cue" onClick={scrollToNext}>
            <span>Scroll to explore</span>
            <ArrowDown size={15} aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
