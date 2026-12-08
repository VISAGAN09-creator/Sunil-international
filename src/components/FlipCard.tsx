import { useEffect, useRef, useState, type ComponentType, type FocusEvent, type MouseEvent } from "react";
import { ArrowRight, RotateCw, Undo2 } from "lucide-react";
import { Link } from "react-router-dom";
import { prefersReducedMotion } from "@/lib/animations";
import "./FlipCard.css";

export interface FlipCardProps {
  indexLabel?: string;
  eyebrow?: string;
  title: string;
  description: string;
  icon?: ComponentType<{ size?: number; strokeWidth?: number; "aria-hidden"?: boolean }>;
  theme?: "light" | "dark";
  ctaHref?: string;
  ctaLabel?: string;
  headingLevel?: 3 | 4;
  as?: "article" | "li";
  dataGsap?: string;
}

const isHoverDevice = () =>
  typeof window !== "undefined" && Boolean(window.matchMedia?.("(hover: hover) and (pointer: fine)").matches);

const isMobileScrollFlip = () => {
  if (typeof window === "undefined") return false;
  const touchOrCoarse = Boolean(window.matchMedia?.("(hover: none), (pointer: coarse)").matches);
  return touchOrCoarse || window.innerWidth < 768;
};

export default function FlipCard({
  indexLabel,
  eyebrow,
  title,
  description,
  icon: Icon,
  theme = "light",
  ctaHref,
  ctaLabel,
  headingLevel = 3,
  as = "li",
  dataGsap = "stagger-item",
}: FlipCardProps) {
  const innerRef = useRef<HTMLDivElement>(null);
  const [flipped, setFlipped] = useState(false);
  const [unflippedOnHover, setUnflippedOnHover] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    if (!isMobileScrollFlip()) return;
    const el = innerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setFlipped(true);
            observer.disconnect();
            break;
          }
        }
      },
      {
        threshold: 0.35,
        rootMargin: "0px 0px -8% 0px",
      },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const HeadingTag = headingLevel === 4 ? "h4" : "h3";
  const WrapperTag = as;

  const handleSurfaceClick = (event: MouseEvent<HTMLElement>) => {
    const target = event.target as HTMLElement | null;
    if (target?.closest("a, button")) return;
    if (isHoverDevice() && event.currentTarget.matches?.(":hover") && !flipped) {
      setUnflippedOnHover((prev) => !prev);
      return;
    }
    setUnflippedOnHover(false);
    setFlipped((prev) => !prev);
  };

  const handleToggleButton = (event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    const buttonEl = event.currentTarget;
    if (event.detail > 0) {
      buttonEl.blur();
    }
    const cardEl = buttonEl.closest(".flip-card");
    const isHoveredNow = Boolean(cardEl?.matches?.(":hover"));

    if (flipped) {
      setFlipped(false);
      if (isHoverDevice() && isHoveredNow) {
        setUnflippedOnHover(true);
      }
      return;
    }

    if (isHoverDevice() && isHoveredNow) {
      setUnflippedOnHover((prev) => !prev);
      return;
    }

    setUnflippedOnHover(false);
    setFlipped(true);
  };

  const handleMouseLeave = () => {
    if (unflippedOnHover) {
      setUnflippedOnHover(false);
    }
  };

  const handleBlur = (event: FocusEvent<HTMLElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setUnflippedOnHover(false);
    }
  };

  return (
    <WrapperTag
      className={`flip-card flip-card--${theme}${flipped ? " is-flipped" : ""}${unflippedOnHover ? " is-unflipped" : ""}`}
      data-gsap={dataGsap}
      onMouseLeave={handleMouseLeave}
      onBlur={handleBlur}
      onClick={handleSurfaceClick}
    >
      <div ref={innerRef} className="flip-card__inner">
        {/* Front Face */}
        <div className="flip-card__face flip-card__face--front">
          <div className="flip-card__top">
            <div className="flip-card__index-wrap">
              {Icon && (
                <span className={`icon-badge${theme === "light" ? " icon-badge--soft" : ""}`} aria-hidden="true">
                  <Icon size={20} strokeWidth={1.8} />
                </span>
              )}
              {indexLabel && <span className="flip-card__num">{indexLabel}</span>}
            </div>
            {eyebrow && <span className="flip-card__eyebrow">{eyebrow}</span>}
          </div>

          <div className="flip-card__body">
            <HeadingTag className="flip-card__title">{title}</HeadingTag>
            <p className="flip-card__front-summary" aria-hidden="true">
              {description}
            </p>
          </div>

          <div className="flip-card__footer">
            <span className="flip-card__hint" aria-hidden="true">
              <span className="flip-card__dot" />
              <span>Hover or tap for details</span>
            </span>
            <button
              type="button"
              className="flip-card__trigger"
              aria-pressed={flipped}
              aria-label={`Flip card to view ${title} details`}
              onClick={handleToggleButton}
            >
              <RotateCw size={13} aria-hidden="true" />
              <span>Details</span>
            </button>
          </div>
        </div>

        {/* Back Face */}
        <div className="flip-card__face flip-card__face--back">
          <div className="flip-card__top">
            <div className="flip-card__index-wrap">
              {indexLabel && <span className="flip-card__num">{indexLabel}</span>}
              <span className="flip-card__eyebrow">{eyebrow || "SUNIL INTERNATIONAL"}</span>
            </div>
            <button
              type="button"
              className="flip-card__trigger"
              aria-pressed={flipped}
              aria-label={`Flip ${title} card back to front`}
              onClick={handleToggleButton}
            >
              <Undo2 size={13} aria-hidden="true" />
              <span>Front</span>
            </button>
          </div>

          <div className="flip-card__body">
            <HeadingTag className="flip-card__title" aria-hidden="true">
              {title}
            </HeadingTag>
            <p className="flip-card__desc">{description}</p>
          </div>

          <div className="flip-card__footer">
            {ctaHref && ctaLabel ? (
              ctaHref.startsWith("/") ? (
                <Link className="flip-card__cta" to={ctaHref}>
                  <span>{ctaLabel}</span>
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
              ) : (
                <a className="flip-card__cta" href={ctaHref}>
                  <span>{ctaLabel}</span>
                  <ArrowRight size={15} aria-hidden="true" />
                </a>
              )
            ) : (
              <span className="flip-card__eyebrow">Operational Principle</span>
            )}
          </div>
        </div>
      </div>
    </WrapperTag>
  );
}
