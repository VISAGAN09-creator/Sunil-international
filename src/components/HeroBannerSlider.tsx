import { useEffect, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import ManagedImage from "@/components/ManagedImage";
import type { HeroSlideItem } from "@/lib/warehousePhotos";
import "./HeroBannerSlider.css";

interface HeroBannerSliderProps {
  heading?: string;
  subheading?: string;
  description?: string;
  primaryButtonText?: string;
  primaryButtonUrl?: string;
  secondaryButtonText?: string;
  secondaryButtonUrl?: string;
  slides: HeroSlideItem[];
  headingId?: string;
}

const safeHref = (value?: string) => (value && (value.startsWith("/") || /^https:\/\//i.test(value)) ? value : "");
const safeImage = (value?: string) =>
  value && (value.startsWith("/assets/") || value.startsWith("/images/") || /^https:\/\//i.test(value)) ? value : "";

function HeroAction({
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
  const className = `btn ${secondary ? "btn--hero-ghost" : "btn--primary"}`;
  const content = (
    <>
      <span>{children}</span>
      {!secondary && <ArrowRight size={17} aria-hidden="true" />}
    </>
  );
  return url.startsWith("/") ? (
    <Link className={className} to={url}>
      {content}
    </Link>
  ) : (
    <a className={className} href={url}>
      {content}
    </a>
  );
}

export default function HeroBannerSlider({
  heading,
  subheading,
  description,
  primaryButtonText,
  primaryButtonUrl,
  secondaryButtonText,
  secondaryButtonUrl,
  slides,
  headingId = "hero-h",
}: HeroBannerSliderProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [mountedUpTo, setMountedUpTo] = useState(1);
  const slideCount = slides.length;
  const normalizedIndex = slideCount > 0 ? activeIndex % slideCount : 0;

  useEffect(() => {
    if (slideCount <= 1 || mountedUpTo >= slideCount) return;
    const prefetchTimer = window.setTimeout(() => {
      setMountedUpTo(slideCount);
    }, 800);
    return () => window.clearTimeout(prefetchTimer);
  }, [slideCount, mountedUpTo]);

  useEffect(() => {
    if (slideCount <= 1 || paused) return;
    if (typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      setMountedUpTo(slideCount);
      setActiveIndex((current) => (current + 1) % slideCount);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [slideCount, paused]);

  const goPrev = () => {
    if (slideCount <= 1) return;
    setMountedUpTo(slideCount);
    setActiveIndex((current) => (current - 1 + slideCount) % slideCount);
  };

  const goNext = () => {
    if (slideCount <= 1) return;
    setMountedUpTo(slideCount);
    setActiveIndex((current) => (current + 1) % slideCount);
  };

  const leadText = subheading || description;
  const showSupporting = Boolean(description && subheading && description !== subheading);

  return (
    <section
      className="hero hero--banner"
      data-enter
      aria-labelledby={headingId}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <div className="hero-banner__slides" aria-hidden="true">
        {slides.map((slide, index) => {
          const isActive = index === normalizedIndex;
          const imgSrc = safeImage(slide.imageUrl);
          const shouldLoadImage = index === 0 || index <= mountedUpTo || isActive;
          return (
            <div
              key={`${slide.imageStoragePath || slide.imageUrl || "slide"}-${index}`}
              className={`hero-banner__slide${isActive ? " is-active" : ""}`}
            >
              {shouldLoadImage && (imgSrc || slide.imageStoragePath) && (
                <ManagedImage
                  path={slide.imageStoragePath || undefined}
                  src={imgSrc}
                  alt={slide.altText ?? ""}
                  loading={index === 0 ? "eager" : "lazy"}
                  decoding="async"
                />
              )}
            </div>
          );
        })}
        <div className="hero-banner__scrim" />
      </div>

      <div className="wrap hero-banner__wrap">
        <div className="hero-banner__content">
          <span className="hero-banner__badge">Puzhal &amp; Manali · Chennai</span>
          {heading && <h1 id={headingId}>{heading}</h1>}
          {leadText && <p className="hero__lead hero-banner__lead">{leadText}</p>}
          {showSupporting && <p className="hero__supporting-copy hero-banner__supporting">{description}</p>}
          <div className="btn-row hero-banner__actions">
            <HeroAction href={primaryButtonUrl}>{primaryButtonText}</HeroAction>
            <HeroAction href={secondaryButtonUrl} secondary>
              {secondaryButtonText}
            </HeroAction>
          </div>
        </div>
      </div>

      {slideCount > 1 && (
        <div className="hero-banner__controls">
          <button
            type="button"
            className="hero-banner__arrow"
            onClick={goPrev}
            aria-label="Previous background slide"
          >
            <ChevronLeft size={20} aria-hidden="true" />
          </button>
          <div className="hero-banner__dots" role="tablist" aria-label="Hero slideshow slides">
            {slides.map((slide, index) => (
              <button
                key={`dot-${index}`}
                type="button"
                role="tab"
                aria-selected={index === normalizedIndex}
                aria-label={`Show slide ${index + 1}${slide.title ? `: ${slide.title}` : ""}`}
                className={`hero-banner__dot${index === normalizedIndex ? " is-active" : ""}`}
                onClick={() => setActiveIndex(index)}
              />
            ))}
          </div>
          <button
            type="button"
            className="hero-banner__arrow"
            onClick={goNext}
            aria-label="Next background slide"
          >
            <ChevronRight size={20} aria-hidden="true" />
          </button>
        </div>
      )}
    </section>
  );
}
