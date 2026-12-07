import { Fragment, useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ensureGsapRegistered, prefersReducedMotion } from "@/lib/animations";
import "./WordFade.css";

export interface WordFadeProps {
  text: string;
  mode?: "mount" | "scroll";
  delay?: number;
  stagger?: number;
  duration?: number;
  className?: string;
}

/**
 * Mercedes-Benz inspired word-by-word masked vertical reveal.
 * Renders single accessible DOM text so headings retain exact accessible names
 * and renders plain text immediately in reduced-motion or jsdom test environments.
 */
export default function WordFade({
  text,
  mode = "scroll",
  delay = 0,
  stagger = 0.06,
  duration = 0.78,
  className,
}: WordFadeProps) {
  const rootRef = useRef<HTMLSpanElement>(null);
  const reduced = prefersReducedMotion();

  useLayoutEffect(() => {
    if (reduced) return;
    const root = rootRef.current;
    if (!root) return;

    ensureGsapRegistered();

    const words = root.querySelectorAll<HTMLElement>(".wf-word");
    if (!words.length) return;

    const ctx = gsap.context(() => {
      if (mode === "scroll") {
        const rect = root.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.92) {
          gsap.fromTo(
            words,
            { yPercent: 108, opacity: 0 },
            {
              yPercent: 0,
              opacity: 1,
              duration,
              delay,
              stagger,
              ease: "power3.out",
              clearProps: "transform,opacity",
            },
          );
          return;
        }
        gsap.from(words, {
          yPercent: 108,
          duration,
          stagger,
          ease: "power3.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: root,
            start: "top 98%",
            once: true,
            fastScrollEnd: true,
          },
        });
        return;
      }

      gsap.fromTo(
        words,
        { yPercent: 108, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration,
          delay,
          stagger,
          ease: "power3.out",
          clearProps: "transform,opacity",
        },
      );
    }, root);

    return () => ctx.revert();
  }, [text, mode, delay, stagger, duration, reduced]);

  if (reduced) {
    return className ? <span className={className}>{text}</span> : <>{text}</>;
  }

  const parts = text.trim().split(/\s+/);

  return (
    <span ref={rootRef} className={className ? `wf-root ${className}` : "wf-root"}>
      {parts.map((word, index) => (
        <Fragment key={`${word}-${index}`}>
          <span className="wf-mask">
            <span className="wf-word">{word}</span>
          </span>
          {index < parts.length - 1 ? " " : ""}
        </Fragment>
      ))}
    </span>
  );
}
