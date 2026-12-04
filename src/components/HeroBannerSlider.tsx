import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import ManagedImage from "@/components/ManagedImage";
import type { HeroSlideItem } from "@/lib/warehousePhotos";
import "./HeroBannerSlider.css";

/**
 * Hero tagline-reveal timing constants (in milliseconds):
 * - ICON_STAGGER_MS: delay between each of the 7 pixel-art icons popping in (Stage 1: 0-1.5s)
 * - TYPE_START_DELAY_MS: pause after Stage 1 starts before the headline begins typing
 * - CHAR_DELAY_MS: typewriter cadence per character (~80ms)
 * - GHOST_HOLD_MS: time an eaten icon stays in its dark ghost silhouette before fading
 * - GHOST_FADE_MS: opacity fade duration for ghosted icons
 * - ICON_COLLAPSE_MS: flex width collapse duration after fade so remaining icons close smoothly
 */
const ICON_STAGGER_MS = 160;
const TYPE_START_DELAY_MS = 1500;
const CHAR_DELAY_MS = 80;
const GHOST_HOLD_MS = 140;
const GHOST_FADE_MS = 220;
const ICON_COLLAPSE_MS = 180;

type IconStage = "hidden" | "visible" | "ghost" | "gone" | "collapsed";

interface CharEntry {
  char: string;
  index: number;
}

interface WordEntry {
  chars: CharEntry[];
  startIndex: number;
}

function tokenizeWords(text: string): WordEntry[] {
  const words: WordEntry[] = [];
  let current: CharEntry[] = [];
  let startIndex = 0;

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (ch === " ") {
      if (current.length > 0) {
        words.push({ chars: current, startIndex });
        current = [];
      }
      startIndex = i + 1;
    } else {
      if (current.length === 0) startIndex = i;
      current.push({ char: ch, index: i });
    }
  }
  if (current.length > 0) {
    words.push({ chars: current, startIndex });
  }
  return words;
}

const PIXEL_ICONS = [
  {
    id: "play",
    svg: (
      <svg viewBox="0 0 12 12" shapeRendering="crispEdges" aria-hidden="true">
        <rect className="hero-reveal__px-steel" x="2" y="1" width="8" height="1" />
        <rect className="hero-reveal__px-steel" x="1" y="2" width="10" height="8" />
        <rect className="hero-reveal__px-steel" x="2" y="10" width="8" height="1" />
        <rect className="hero-reveal__px-detail" x="4" y="3" width="1" height="6" />
        <rect className="hero-reveal__px-detail" x="5" y="4" width="2" height="4" />
        <rect className="hero-reveal__px-detail" x="7" y="5" width="2" height="2" />
      </svg>
    ),
  },
  {
    id: "camera",
    svg: (
      <svg viewBox="0 0 12 12" shapeRendering="crispEdges" aria-hidden="true">
        <rect className="hero-reveal__px-steel" x="4" y="2" width="4" height="1" />
        <rect className="hero-reveal__px-steel" x="1" y="3" width="10" height="7" />
        <rect className="hero-reveal__px-detail" x="2" y="4" width="1" height="1" />
        <rect className="hero-reveal__px-detail" x="5" y="4" width="2" height="1" />
        <rect className="hero-reveal__px-detail" x="4" y="5" width="4" height="2" />
        <rect className="hero-reveal__px-detail" x="5" y="7" width="2" height="1" />
      </svg>
    ),
  },
  {
    id: "brackets",
    svg: (
      <svg viewBox="0 0 12 12" shapeRendering="crispEdges" aria-hidden="true">
        <rect className="hero-reveal__px-steel" x="2" y="2" width="3" height="1" />
        <rect className="hero-reveal__px-steel" x="2" y="2" width="1" height="8" />
        <rect className="hero-reveal__px-steel" x="2" y="9" width="3" height="1" />
        <rect className="hero-reveal__px-steel" x="7" y="2" width="3" height="1" />
        <rect className="hero-reveal__px-steel" x="9" y="2" width="1" height="8" />
        <rect className="hero-reveal__px-steel" x="7" y="9" width="3" height="1" />
        <rect className="hero-reveal__px-detail" x="5" y="5" width="2" height="2" />
      </svg>
    ),
  },
  {
    id: "speaker",
    svg: (
      <svg viewBox="0 0 12 12" shapeRendering="crispEdges" aria-hidden="true">
        <rect className="hero-reveal__px-steel" x="1" y="4" width="3" height="4" />
        <rect className="hero-reveal__px-steel" x="4" y="3" width="1" height="6" />
        <rect className="hero-reveal__px-steel" x="5" y="2" width="1" height="8" />
        <rect className="hero-reveal__px-steel" x="6" y="1" width="1" height="10" />
        <rect className="hero-reveal__px-detail" x="8" y="4" width="1" height="4" />
        <rect className="hero-reveal__px-detail" x="10" y="2" width="1" height="2" />
        <rect className="hero-reveal__px-detail" x="11" y="4" width="1" height="4" />
        <rect className="hero-reveal__px-detail" x="10" y="8" width="1" height="2" />
      </svg>
    ),
  },
  {
    id: "bars",
    svg: (
      <svg viewBox="0 0 12 12" shapeRendering="crispEdges" aria-hidden="true">
        <rect className="hero-reveal__px-detail" x="1" y="7" width="2" height="1" />
        <rect className="hero-reveal__px-steel" x="1" y="8" width="2" height="3" />
        <rect className="hero-reveal__px-detail" x="5" y="4" width="2" height="1" />
        <rect className="hero-reveal__px-steel" x="5" y="5" width="2" height="6" />
        <rect className="hero-reveal__px-detail" x="9" y="1" width="2" height="1" />
        <rect className="hero-reveal__px-steel" x="9" y="2" width="2" height="9" />
      </svg>
    ),
  },
  {
    id: "compass",
    svg: (
      <svg viewBox="0 0 12 12" shapeRendering="crispEdges" aria-hidden="true">
        <rect className="hero-reveal__px-peach" x="5" y="1" width="2" height="10" />
        <rect className="hero-reveal__px-peach" x="4" y="2" width="4" height="8" />
        <rect className="hero-reveal__px-peach" x="3" y="3" width="6" height="6" />
        <rect className="hero-reveal__px-peach" x="2" y="4" width="8" height="4" />
        <rect className="hero-reveal__px-peach" x="1" y="5" width="10" height="2" />
        <rect className="hero-reveal__px-detail" x="5" y="5" width="2" height="2" />
      </svg>
    ),
  },
  {
    id: "pin",
    svg: (
      <svg viewBox="0 0 12 12" shapeRendering="crispEdges" aria-hidden="true">
        <rect className="hero-reveal__px-steel" x="4" y="1" width="4" height="1" />
        <rect className="hero-reveal__px-steel" x="3" y="2" width="6" height="3" />
        <rect className="hero-reveal__px-steel" x="4" y="5" width="4" height="1" />
        <rect className="hero-reveal__px-steel" x="5" y="6" width="2" height="2" />
        <rect className="hero-reveal__px-steel" x="2" y="9" width="8" height="2" />
        <rect className="hero-reveal__px-detail" x="5" y="3" width="2" height="2" />
      </svg>
    ),
  },
] as const;

const ICON_COUNT = PIXEL_ICONS.length;
const INITIAL_ICONS: IconStage[] = Array(ICON_COUNT).fill("hidden");
const DONE_ICONS: IconStage[] = Array(ICON_COUNT).fill("collapsed");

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

function HeroAction({ href, children, secondary = false }: { href?: string; children?: string; secondary?: boolean }) {
  const url = safeHref(href);
  if (!url || !children) return null;
  const className = `btn ${secondary ? "btn--hero-ghost" : "btn--primary"}`;
  return url.startsWith("/") ? <Link className={className} to={url}>{children}</Link> : <a className={className} href={url}>{children}</a>;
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

  const headingText = heading ?? "";
  const words = useMemo(() => tokenizeWords(headingText), [headingText]);
  const prefersReducedMotion =
    typeof window !== "undefined" && Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);

  const [typedCount, setTypedCount] = useState(() => (prefersReducedMotion ? headingText.length : 0));
  const [freshIndex, setFreshIndex] = useState(-1);
  const [iconStages, setIconStages] = useState<IconStage[]>(() =>
    prefersReducedMotion ? DONE_ICONS : INITIAL_ICONS,
  );
  const [iconsClosing, setIconsClosing] = useState(prefersReducedMotion);
  const [iconsDone, setIconsDone] = useState(prefersReducedMotion);

  const slideCount = slides.length;
  const normalizedIndex = slideCount > 0 ? activeIndex % slideCount : 0;

  useEffect(() => {
    if (!headingText) return;
    const reduced =
      typeof window !== "undefined" && Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);

    if (reduced) {
      setTypedCount(headingText.length);
      setFreshIndex(-1);
      setIconStages(DONE_ICONS);
      setIconsClosing(true);
      setIconsDone(true);
      return;
    }

    setTypedCount(0);
    setFreshIndex(-1);
    setIconStages(INITIAL_ICONS);
    setIconsClosing(false);
    setIconsDone(false);

    const timers: number[] = [];
    const schedule = (fn: () => void, delayMs: number) => {
      timers.push(window.setTimeout(fn, delayMs));
    };

    const setIconStageAt = (index: number, stage: IconStage) => {
      setIconStages((prev) => {
        if (prev[index] === stage) return prev;
        const next = [...prev];
        next[index] = stage;
        return next;
      });
    };

    // Stage 1: 7 pixel-art icons pop in sequentially with stepped easing
    setIconStageAt(0, "visible");
    for (let i = 1; i < ICON_COUNT; i += 1) {
      schedule(() => setIconStageAt(i, "visible"), i * ICON_STAGGER_MS);
    }

    // Stage 2: headline types in from the left at ~80ms per character
    for (let c = 1; c <= headingText.length; c += 1) {
      schedule(() => {
        setTypedCount(c);
        setFreshIndex(c - 1);
      }, TYPE_START_DELAY_MS + (c - 1) * CHAR_DELAY_MS);
    }

    // Settle the final character from mid-grey to off-white
    schedule(() => setFreshIndex(-1), TYPE_START_DELAY_MS + headingText.length * CHAR_DELAY_MS);

    // Each icon dims to ghost, fades out, and collapses as the growing text reaches it
    let lastCollapseEndMs = TYPE_START_DELAY_MS + headingText.length * CHAR_DELAY_MS;
    for (let i = 0; i < ICON_COUNT; i += 1) {
      const eatAtChar = Math.min(
        headingText.length,
        Math.max(1, Math.round(((i + 0.85) / ICON_COUNT) * headingText.length)),
      );
      const ghostAtMs = TYPE_START_DELAY_MS + (eatAtChar - 1) * CHAR_DELAY_MS;
      const goneAtMs = ghostAtMs + GHOST_HOLD_MS;
      const collapseAtMs = goneAtMs + GHOST_FADE_MS;

      schedule(() => setIconStageAt(i, "ghost"), ghostAtMs);
      schedule(() => setIconStageAt(i, "gone"), goneAtMs);
      schedule(() => {
        setIconStageAt(i, "collapsed");
        if (i === ICON_COUNT - 1) setIconsClosing(true);
      }, collapseAtMs);

      if (i === ICON_COUNT - 1) {
        lastCollapseEndMs = collapseAtMs + ICON_COLLAPSE_MS;
      }
    }

    // Stage 3: hold with only the centered finished tagline
    schedule(() => setIconsDone(true), lastCollapseEndMs);

    return () => {
      for (const timerId of timers) {
        window.clearTimeout(timerId);
      }
    };
  }, [headingText]);

  useEffect(() => {
    if (slideCount <= 1) return;
    if (mountedUpTo >= slideCount) return;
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
    }, 5000);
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
        <div className="hero-banner__content hero-reveal" data-reveal="">
          {heading && (
            <h1 id={headingId} className="hero-reveal__heading" aria-label={heading}>
              <span className="hero-reveal__stage" aria-hidden="true">
                {words.map((word) => {
                  if (word.startIndex >= typedCount) return null;
                  const visibleChars = word.chars.filter((c) => c.index < typedCount);
                  if (visibleChars.length === 0) return null;
                  return (
                    <span key={word.startIndex} className="hero-reveal__word">
                      {visibleChars.map((c) => (
                        <span
                          key={c.index}
                          className={
                            c.index === freshIndex
                              ? "hero-reveal__char is-fresh"
                              : "hero-reveal__char"
                          }
                        >
                          {c.char}
                        </span>
                      ))}
                    </span>
                  );
                })}
                <span
                  className={`hero-reveal__icons${iconsClosing && typedCount > 0 ? " is-closing" : ""}${iconsDone ? " is-done" : ""}`}
                >
                  {PIXEL_ICONS.map((icon, index) => {
                    const stage = iconStages[index];
                    const stageClass = stage === "hidden" ? "" : ` is-${stage}`;
                    return (
                      <span key={icon.id} className={`hero-reveal__icon${stageClass}`}>
                        {icon.svg}
                      </span>
                    );
                  })}
                </span>
              </span>
            </h1>
          )}
          {leadText && <p className="hero__lead hero-banner__lead">{leadText}</p>}
          {showSupporting && <p className="hero__supporting-copy hero-banner__supporting">{description}</p>}
          <div className="btn-row hero-banner__actions">
            <HeroAction href={primaryButtonUrl}>{primaryButtonText}</HeroAction>
            <HeroAction href={secondaryButtonUrl} secondary>{secondaryButtonText}</HeroAction>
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
