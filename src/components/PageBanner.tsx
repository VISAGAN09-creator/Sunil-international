import { useEffect, useRef } from "react";
import gsap from "gsap";
import { Link } from "react-router-dom";
import WordFade from "@/components/WordFade";
import { prefersReducedMotion } from "@/lib/animations";

interface PageBannerProps {
  title: string;
  description: string;
  eyebrow?: string;
}

const PageBanner = ({ title, description, eyebrow }: PageBannerProps) => {
  const bannerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const root = bannerRef.current;
    if (!root) return;
    const ctx = gsap.context(() => {
      gsap.from("[data-banner='item']", {
        y: 20,
        opacity: 0,
        duration: 0.58,
        stagger: 0.08,
        ease: "power3.out",
        clearProps: "transform,opacity",
      });
    }, root);
    return () => ctx.revert();
  }, [title]);

  return (
    <section ref={bannerRef} className="section page-banner" aria-labelledby="page-title">
      <div className="wrap page-banner__inner">
        <nav className="breadcrumbs" aria-label="Breadcrumb" data-banner="item">
          <ol>
            <li>
              <Link to="/">Home</Link>
            </li>
            <li aria-current="page">{title}</li>
          </ol>
        </nav>
        <div className="page-banner__copy">
          {eyebrow && (
            <span className="page-banner__eyebrow" data-banner="item">
              {eyebrow}
            </span>
          )}
          <h1 id="page-title">
            <WordFade text={title} mode="mount" delay={0.18} stagger={0.06} duration={0.72} />
          </h1>
          <p data-banner="item">{description}</p>
        </div>
      </div>
    </section>
  );
};

export default PageBanner;
