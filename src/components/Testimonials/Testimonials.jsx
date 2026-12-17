"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Inter, Noto_Serif_JP } from "next/font/google";
import styles from "./Testimonials.module.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-inter",
});

const notoSerifJp = Noto_Serif_JP({
  subsets: ["latin"],
  weight: ["500", "700"],
  display: "swap",
  variable: "--font-noto-jp",
});

const TESTIMONIALS = [
  {
    name: "Aarav Sharma",
    role: "Participant, Electrothon 8.0",
    quote:
      "48 hours, zero sleep, and one of the best builds of my life. The mentors were always a message away and the energy never dropped.",
  },
  {
    name: "Priya Verma",
    role: "Winner, Electrothon 8.0",
    quote:
      "The problem statements were genuinely challenging. We broke things, fixed them, and walked away with a project we are still building.",
  },
  {
    name: "Rohan Mehta",
    role: "Mentor, Electrothon 7.0",
    quote:
      "Seeing first-years ship working products in two days is why I keep coming back. The organisation was incredibly smooth.",
  },
  {
    name: "Ananya Singh",
    role: "Participant, Electrothon 7.0",
    quote:
      "I came in knowing nobody and left with a team, a demo and a ton of confidence. The whole shrine theme made it feel special.",
  },
  {
    name: "Karan Thakur",
    role: "Sponsor Representative",
    quote:
      "Great talent, great hosting. The quality of projects at the finale was far beyond what we expected from a student-run event.",
  },
];

const STAR_INDICES = [0, 1, 2, 3, 4];

export default function Testimonials() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef(null);
  const count = TESTIMONIALS.length;

  const next = useCallback(() => {
    setActive((prev) => (prev + 1) % count);
  }, [count]);

  const prev = useCallback(() => {
    setActive((prev) => (prev - 1 + count) % count);
  }, [count]);

  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return undefined;
    }

    const id = setInterval(() => {
      if (!paused) {
        next();
      }
    }, 6500);

    return () => clearInterval(id);
  }, [paused, next]);

  const getPosition = (index) => {
    const p = (index - active + count) % count;
    if (p <= 2) return String(p);
    if (count > 3 && p === count - 1) return "out";
    return "far";
  };

  const handleKeyDown = (e) => {
    if (e.key === "ArrowRight") next();
    if (e.key === "ArrowLeft") prev();
  };

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current == null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(dx) > 40) {
      if (dx < 0) next();
      else prev();
    }
    touchStartX.current = null;
  };

  return (
    <section
      className={`${styles.tmSection} ${inter.variable} ${notoSerifJp.variable}`}
      id="testimonials"
      aria-labelledby="testimonials-heading"
    >
      <div className={styles.tmWrap}>
        <div className={styles.tmCopy}>
          <span className={styles.tmEyebrow}>
            <span className={styles.jp}>証言</span> Voices
          </span>
          <h2 id="testimonials-heading" className={styles.tmTitle}>
            What they say <em>about us</em>
          </h2>
          <p className={styles.tmSub}>
            Hear from the builders, winners and mentors who stepped through the
            shrine gates and turned their setbacks into something golden.
          </p>
          <svg
            className={styles.tmDivider}
            viewBox="0 0 220 24"
            aria-hidden="true"
          >
            <path d="M0 12 C12 12 12 2 24 2 S36 12 48 12 S60 22 72 22 S84 12 96 12 S108 2 120 2 S132 12 144 12 S156 22 168 22 S180 12 192 12 S204 2 220 2" />
          </svg>
          <div className={styles.tmControls}>
            <button
              type="button"
              className={styles.tmBtn}
              onClick={prev}
              aria-label="Previous"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <path d="M15 5l-7 7 7 7" />
              </svg>
            </button>
            <button
              type="button"
              className={styles.tmBtn}
              onClick={next}
              aria-label="Next"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <path d="M9 5l7 7-7 7" />
              </svg>
            </button>
            <div className={styles.tmDots}>
              {TESTIMONIALS.map((item, i) => (
                <button
                  key={item.name}
                  type="button"
                  className={`${styles.tmDot} ${i === active ? styles.on : ""}`}
                  onClick={() => setActive(i)}
                  aria-label={`Show ${i + 1}`}
                />
              ))}
            </div>
          </div>
        </div>

        <div
          className={styles.tmDeck}
          tabIndex={0}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onKeyDown={handleKeyDown}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          {TESTIMONIALS.map((item, i) => {
            const pos = getPosition(i);
            return (
              <article
                key={item.name}
                className={styles.tmCard}
                data-pos={pos}
                onClick={() => {
                  if (pos === "0") next();
                }}
              >
                <div className={styles.tmCardBody}>
                  <div className={styles.tmStars} aria-hidden="true">
                    {STAR_INDICES.map((s) => (
                      <svg key={s} viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 2l2.9 6.6 7.1.7-5.3 4.8 1.5 7-6.2-3.7-6.2 3.7 1.5-7L2 9.3l7.1-.7z" />
                      </svg>
                    ))}
                  </div>
                  <p className={styles.tmText}>&ldquo;{item.quote}&rdquo;</p>
                  <div className={styles.tmPerson}>
                    <div className={styles.tmAvatar}>{item.name[0]}</div>
                    <div>
                      <span className={styles.tmName}>{item.name}</span>
                      <span className={styles.tmRole}>{item.role}</span>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
