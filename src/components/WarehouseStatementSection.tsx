import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import "./WarehouseStatementSection.css";

const STATEMENT_WORDS = [
  { text: "100,000", tone: "blue" },
  { text: "SQ.", tone: "blue" },
  { text: "FT.", tone: "blue" },
  { text: "COVERED", tone: "navy" },
  { text: "STORAGE,", tone: "navy" },
  { text: "4", tone: "amber" },
  { text: "FORKLIFTS,", tone: "amber" },
  { text: "OPEN-YARD", tone: "navy" },
  { text: "CAPACITY,", tone: "navy" },
  { text: "EVERY", tone: "amber" },
  { text: "DAY", tone: "amber" },
  { text: "AT", tone: "navy" },
  { text: "PUZHAL", tone: "blue" },
  { text: "&", tone: "navy" },
  { text: "MANALI,", tone: "blue" },
  { text: "CHENNAI.", tone: "blue" },
] as const;

export default function WarehouseStatementSection() {
  const prefersReducedMotion = useReducedMotion();
  const canAnimate =
    !prefersReducedMotion &&
    typeof window !== "undefined" &&
    typeof IntersectionObserver !== "undefined";

  if (!canAnimate) {
    return (
      <section className="section wss-section" aria-label="Facility scale statement">
        <div className="wrap wss-inner">
          <p className="wss-statement">
            {STATEMENT_WORDS.map((word, index) => (
              <span key={`${word.text}-${index}`} className={`wss-word wss-word--${word.tone}`}>
                {word.text}{" "}
              </span>
            ))}
          </p>
          <div className="wss-cta-wrap">
            <Link className="btn btn--secondary btn--sm" to="/infrastructure">
              <span>Explore infrastructure</span>
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
          <figure className="wss-panorama">
            <img
              src="/frames/stills/still-05.jpg"
              alt="Sunil International wide high-bay storage hall in Chennai"
              loading="lazy"
            />
          </figure>
        </div>
      </section>
    );
  }

  return <AnimatedWarehouseStatement />;
}

function AnimatedWarehouseStatement() {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start 0.85", "end 0.4"],
  });

  const panoScale = useTransform(scrollYProgress, [0.35, 1], [0.95, 1]);

  return (
    <section ref={sectionRef} className="section wss-section" aria-label="Facility scale statement">
      <div className="wrap wss-inner">
        <p className="wss-statement">
          {STATEMENT_WORDS.map((word, index) => {
            const start = index / STATEMENT_WORDS.length;
            const end = Math.min(1, start + 1.8 / STATEMENT_WORDS.length);
            return (
              <AnimatedWord
                key={`${word.text}-${index}`}
                text={word.text}
                tone={word.tone}
                range={[start, end]}
                progress={scrollYProgress}
              />
            );
          })}
        </p>

        <div className="wss-cta-wrap">
          <Link className="btn btn--secondary btn--sm" to="/infrastructure">
            <span>Explore infrastructure</span>
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>

        <motion.figure className="wss-panorama" style={{ scale: panoScale }}>
          <img
            src="/frames/stills/still-05.jpg"
            alt="Sunil International wide high-bay storage hall in Chennai"
            loading="lazy"
          />
        </motion.figure>
      </div>
    </section>
  );
}

function AnimatedWord({
  text,
  tone,
  range,
  progress,
}: {
  text: string;
  tone: "navy" | "blue" | "amber";
  range: [number, number];
  progress: MotionValue<number>;
}) {
  const opacity = useTransform(progress, range, [0.18, 1]);
  return (
    <motion.span className={`wss-word wss-word--${tone}`} style={{ opacity }}>
      {text}{" "}
    </motion.span>
  );
}
