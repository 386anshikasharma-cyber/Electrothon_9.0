"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { Cinzel, Lato } from "next/font/google";
import { GALLERY_COLUMNS } from "./eventsGalleryData";
import "./events-gallery.css";

const cinzel = Cinzel({ subsets: ["latin"], weight: "700", display: "swap" });
const lato = Lato({ subsets: ["latin"], weight: "400", display: "swap" });

const IDLE_DELAY_MS = 1200;
const INITIAL_PHASE_FRACTIONS = [0.04, 0.38, 0.18, 0.56];
const DEPTH_FACTORS = [0.25, 1.15, 0.55, 1.45];

const GOLDEN_PARTICLES = [
  { id: "gp-1", x: "6%", y: "24%", size: "4px", dur: "6.2s", delay: "-1.2s", drift: "26px", alpha: "0.78" },
  { id: "gp-2", x: "16%", y: "68%", size: "3px", dur: "7.4s", delay: "-3.6s", drift: "-30px", alpha: "0.65" },
  { id: "gp-3", x: "25%", y: "38%", size: "5px", dur: "5.8s", delay: "-2.1s", drift: "34px", alpha: "0.82" },
  { id: "gp-4", x: "34%", y: "82%", size: "3px", dur: "8.1s", delay: "-5.2s", drift: "-24px", alpha: "0.62" },
  { id: "gp-5", x: "44%", y: "28%", size: "4.5px", dur: "6.8s", delay: "-1.9s", drift: "30px", alpha: "0.75" },
  { id: "gp-6", x: "53%", y: "64%", size: "3.5px", dur: "6.4s", delay: "-4.8s", drift: "-32px", alpha: "0.68" },
  { id: "gp-7", x: "62%", y: "22%", size: "4.5px", dur: "7.9s", delay: "-3.1s", drift: "24px", alpha: "0.78" },
  { id: "gp-8", x: "71%", y: "74%", size: "4px", dur: "6.0s", delay: "-2.7s", drift: "-28px", alpha: "0.72" },
  { id: "gp-9", x: "80%", y: "46%", size: "3px", dur: "7.2s", delay: "-5.6s", drift: "30px", alpha: "0.64" },
  { id: "gp-10", x: "88%", y: "30%", size: "5px", dur: "6.5s", delay: "-0.8s", drift: "-28px", alpha: "0.84" },
  { id: "gp-11", x: "94%", y: "78%", size: "3.5px", dur: "7.6s", delay: "-4.1s", drift: "24px", alpha: "0.68" },
  { id: "gp-12", x: "12%", y: "50%", size: "4px", dur: "7.0s", delay: "-4.9s", drift: "32px", alpha: "0.72" },
  { id: "gp-13", x: "49%", y: "88%", size: "4px", dur: "6.7s", delay: "-2.4s", drift: "-26px", alpha: "0.70" },
  { id: "gp-14", x: "67%", y: "52%", size: "3.5px", dur: "6.3s", delay: "-3.9s", drift: "28px", alpha: "0.74" },
];

function normalizeOffset(value, period) {
  if (period <= 0) return 0;
  return ((value % period) + period) % period - period;
}

export default function EventsGallery() {
  const sectionRef = useRef(null);
  const stickyRef = useRef(null);
  const headerRef = useRef(null);
  const columnRefs = useRef([]);
  const trackRefs = useRef([]);
  const lightboxFrameRef = useRef(null);
  const originRectRef = useRef(null);
  const triggerCardRef = useRef(null);
  const viewerOpenRef = useRef(false);

  const { flatItems, colStartIndices } = useMemo(() => {
    const starts = [];
    let offset = 0;
    for (const col of GALLERY_COLUMNS) {
      starts.push(offset);
      offset += col.items.length;
    }
    return {
      flatItems: GALLERY_COLUMNS.flatMap((col) => col.items),
      colStartIndices: starts,
    };
  }, []);

  const [viewer, setViewer] = useState(null);

  const closeViewer = useCallback(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const frame = lightboxFrameRef.current;

    if (reduceMotion || !frame) {
      setViewer(null);
      viewerOpenRef.current = false;
      triggerCardRef.current?.focus();
      return;
    }

    setViewer((prev) => (prev ? { ...prev, open: false } : null));
    const targetRect = frame.getBoundingClientRect();
    const originRect = triggerCardRef.current?.getBoundingClientRect() || originRectRef.current;

    if (originRect && targetRect.width > 0) {
      const dx =
        originRect.left + originRect.width / 2 - (targetRect.left + targetRect.width / 2);
      const dy =
        originRect.top + originRect.height / 2 - (targetRect.top + targetRect.height / 2);
      const scale = Math.max(0.15, originRect.width / targetRect.width);
      frame.style.transition =
        "transform 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms ease";
      frame.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(${scale})`;
      frame.style.opacity = "0";
    } else {
      frame.style.transition = "transform 220ms ease, opacity 220ms ease";
      frame.style.transform = "scale(0.94)";
      frame.style.opacity = "0";
    }

    window.setTimeout(() => {
      setViewer(null);
      viewerOpenRef.current = false;
      triggerCardRef.current?.focus();
    }, 260);
  }, []);

  const openViewer = useCallback((flatIndex, cardEl) => {
    triggerCardRef.current = cardEl;
    originRectRef.current = cardEl.getBoundingClientRect();
    viewerOpenRef.current = true;
    setViewer({ index: flatIndex, open: false });
  }, []);

  const stepViewer = useCallback(
    (delta) => {
      setViewer((prev) => {
        if (!prev) return prev;
        const nextIndex = (prev.index + delta + flatItems.length) % flatItems.length;
        return { ...prev, index: nextIndex };
      });
    },
    [flatItems.length]
  );

  useEffect(() => {
    if (!viewer) return;
    const frame = lightboxFrameRef.current;
    if (!frame) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const originRect = originRectRef.current;

    if (!reduceMotion && originRect && !viewer.open) {
      const targetRect = frame.getBoundingClientRect();
      if (targetRect.width > 0) {
        const dx =
          originRect.left + originRect.width / 2 - (targetRect.left + targetRect.width / 2);
        const dy =
          originRect.top + originRect.height / 2 - (targetRect.top + targetRect.height / 2);
        const scale = Math.max(0.15, originRect.width / targetRect.width);

        frame.style.transition = "none";
        frame.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(${scale})`;
        frame.style.opacity = "0.85";
        frame.getBoundingClientRect();
      }

      const id = window.requestAnimationFrame(() => {
        frame.style.transition =
          "transform 380ms cubic-bezier(0.22, 1, 0.36, 1), opacity 240ms ease";
        frame.style.transform = "translate3d(0, 0, 0) scale(1)";
        frame.style.opacity = "1";
        setViewer((prev) => (prev ? { ...prev, open: true } : null));
      });
      return () => window.cancelAnimationFrame(id);
    }

    if (!viewer.open) {
      const id = window.requestAnimationFrame(() => {
        setViewer((prev) => (prev ? { ...prev, open: true } : null));
      });
      return () => window.cancelAnimationFrame(id);
    }
  }, [viewer]);

  useEffect(() => {
    if (!viewer) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeViewer();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        stepViewer(-1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        stepViewer(1);
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [viewer, closeViewer, stepViewer]);

  useEffect(() => {
    const section = sectionRef.current;
    const sticky = stickyRef.current;
    if (!section || !sticky) return;

    const reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const tracks = trackRefs.current.filter(Boolean);
    const columns = columnRefs.current;
    if (!tracks.length) return;

    const loopHeights = tracks.map(() => 0);
    const offsets = tracks.map(() => 0);
    let scrollDistance = 1;
    let initialized = false;

    const measureTracks = () => {
      scrollDistance = Math.max(1, section.offsetHeight - sticky.offsetHeight);

      tracks.forEach((track, index) => {
        const firstCard = track.firstElementChild;
        const loopAnchor = track.querySelector('[data-loop-anchor="true"]');
        if (!firstCard || !loopAnchor) return;

        const period = loopAnchor.offsetTop - firstCard.offsetTop;
        if (period > 0) {
          const wasUnset = loopHeights[index] === 0;
          loopHeights[index] = period;
          if (wasUnset && !initialized) {
            offsets[index] = -period * (INITIAL_PHASE_FRACTIONS[index] ?? 0);
          } else {
            offsets[index] = normalizeOffset(offsets[index], period);
          }
          track.style.transform = reduceQuery.matches
            ? "translate3d(0, 0, 0)"
            : `translate3d(0, ${offsets[index].toFixed(2)}px, 0)`;
        }
      });
      initialized = true;
    };

    const resizeObserver = new ResizeObserver(measureTracks);
    resizeObserver.observe(section);
    resizeObserver.observe(sticky);
    tracks.forEach((track) => resizeObserver.observe(track));
    measureTracks();

    // 3D depth parallax cursor tracking (desktop fine pointer only)
    let cursorTargetX = 0;
    let cursorTargetY = 0;
    let cursorX = 0;
    let cursorY = 0;
    let activeTiltCard = null;

    const resetTilt = () => {
      if (activeTiltCard) {
        activeTiltCard.style.setProperty("--tilt-x", "0deg");
        activeTiltCard.style.setProperty("--tilt-y", "0deg");
        activeTiltCard.style.setProperty("--img-px", "0px");
        activeTiltCard.style.setProperty("--img-py", "0px");
        activeTiltCard = null;
      }
    };

    let hasPointer = false;
    const onPointerMove = (e) => {
      if (e.pointerType === "touch" || reduceQuery.matches || viewerOpenRef.current) return;
      hasPointer = true;

      const stickyRect = sticky.getBoundingClientRect();
      if (stickyRect.width > 0 && stickyRect.height > 0) {
        cursorTargetX = (e.clientX - stickyRect.left) / stickyRect.width - 0.5;
        cursorTargetY = (e.clientY - stickyRect.top) / stickyRect.height - 0.5;
      }

      const card = e.target instanceof Element ? e.target.closest(".gallery-card") : null;
      if (card !== activeTiltCard) {
        resetTilt();
        activeTiltCard = card;
      }

      if (card) {
        const rect = card.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          const nx = (e.clientX - rect.left) / rect.width - 0.5;
          const ny = (e.clientY - rect.top) / rect.height - 0.5;
          card.style.setProperty("--tilt-x", `${(-ny * 12).toFixed(2)}deg`);
          card.style.setProperty("--tilt-y", `${(nx * 12).toFixed(2)}deg`);
          card.style.setProperty("--img-px", `${(-nx * 14).toFixed(2)}px`);
          card.style.setProperty("--img-py", `${(-ny * 14).toFixed(2)}px`);
        }
      }
    };

    const onPointerLeave = () => {
      cursorTargetX = 0;
      cursorTargetY = 0;
      resetTilt();
    };

    sticky.addEventListener("pointermove", onPointerMove, { passive: true });
    sticky.addEventListener("pointerleave", onPointerLeave, { passive: true });

    let rafId = null;
    let inView = false;
    let lastTime = null;
    let lastScrollY = window.scrollY;
    let lastScrollTime = performance.now();
    let smoothedScrollDelta = 0;
    let idleBlend = 1;

    const onScroll = () => {
      lastScrollTime = performance.now();
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    const stopLoop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      lastTime = null;
    };

    const tick = (now) => {
      rafId = null;
      if (!inView || reduceQuery.matches) return;

      const dt = lastTime === null ? 16.67 : Math.min(64, Math.max(0, now - lastTime));
      lastTime = now;

      if (!viewerOpenRef.current) {
        const currentScrollY = window.scrollY;
        const rawDelta = currentScrollY - lastScrollY;
        lastScrollY = currentScrollY;

        if (Math.abs(rawDelta) > 0.25) {
          lastScrollTime = now;
        }

        const scrollEase = 1 - Math.exp(-dt / 85);
        smoothedScrollDelta += (rawDelta - smoothedScrollDelta) * scrollEase;

        const isIdle = now - lastScrollTime >= IDLE_DELAY_MS;
        const targetIdle = isIdle ? 1 : 0;
        const idleEase = 1 - Math.exp(-dt / 550);
        idleBlend += (targetIdle - idleBlend) * idleEase;

        if (hasPointer) {
          const depthEase = 1 - Math.exp(-dt / 110);
          cursorX += (cursorTargetX - cursorX) * depthEase;
          cursorY += (cursorTargetY - cursorY) * depthEase;
        }

        tracks.forEach((track, index) => {
          if (track.offsetParent === null) return;
          const period = loopHeights[index];
          if (period <= 0) return;

          const col = GALLERY_COLUMNS[index];
          const scrollFactor = (period / scrollDistance) * col.parallaxMultiplier;
          const scrollMove = smoothedScrollDelta * scrollFactor * col.direction;
          const idleMove = idleBlend * col.idleSpeed * col.direction * (dt / 1000);

          offsets[index] = normalizeOffset(offsets[index] + scrollMove + idleMove, period);
          track.style.transform = `translate3d(0, ${offsets[index].toFixed(2)}px, 0)`;

          const colEl = columns[index];
          if (colEl && hasPointer) {
            const depth = DEPTH_FACTORS[index] ?? 0.5;
            colEl.style.setProperty("--col-px", `${(-cursorX * 28 * depth).toFixed(2)}px`);
            colEl.style.setProperty("--col-py", `${(-cursorY * 24 * depth).toFixed(2)}px`);
            colEl.style.setProperty("--col-rz", `${(cursorX * 1.4 * depth).toFixed(2)}deg`);
          }
        });
      } else {
        lastScrollY = window.scrollY;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (rafId !== null || !inView || reduceQuery.matches) return;
      lastScrollY = window.scrollY;
      lastTime = null;
      rafId = window.requestAnimationFrame(tick);
    };

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        inView = Boolean(entry?.isIntersecting);
        if (inView && !reduceQuery.matches) {
          startLoop();
        } else {
          stopLoop();
        }
      },
      { rootMargin: "180px 0px" }
    );
    intersectionObserver.observe(section);

    const headerEl = headerRef.current;
    const headerObserver = headerEl
      ? new IntersectionObserver(
        (entries) => {
          if (entries[0]?.isIntersecting) {
            headerEl.setAttribute("data-visible", "true");
            headerObserver.disconnect();
          }
        },
        { threshold: 0.25 }
      )
      : null;
    if (headerEl && headerObserver) {
      headerObserver.observe(headerEl);
    }

    const onReduceMotionChange = () => {
      if (reduceQuery.matches) {
        stopLoop();
        resetTilt();
        columns.forEach((colEl) => {
          if (colEl) {
            colEl.style.setProperty("--col-px", "0px");
            colEl.style.setProperty("--col-py", "0px");
          }
        });
        tracks.forEach((track) => {
          track.style.transform = "translate3d(0, 0, 0)";
        });
      } else {
        measureTracks();
        startLoop();
      }
    };
    reduceQuery.addEventListener("change", onReduceMotionChange);

    return () => {
      stopLoop();
      resetTilt();
      window.removeEventListener("scroll", onScroll);
      sticky.removeEventListener("pointermove", onPointerMove);
      sticky.removeEventListener("pointerleave", onPointerLeave);
      reduceQuery.removeEventListener("change", onReduceMotionChange);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      headerObserver?.disconnect();
    };
  }, []);

  const activeItem = viewer ? flatItems[viewer.index] : null;

  return (
    <section
      ref={sectionRef}
      className="events-gallery"
      id="events-gallery"
      aria-labelledby="events-gallery-title"
    >
      <div className="gallery-sticky" ref={stickyRef}>
        <div className="gallery-particles" aria-hidden="true">
          {GOLDEN_PARTICLES.map((p) => (
            <span
              key={p.id}
              className="gallery-particle"
              style={{
                "--p-x": p.x,
                "--p-y": p.y,
                "--p-size": p.size,
                "--p-dur": p.dur,
                "--p-delay": p.delay,
                "--p-drift": p.drift,
                "--p-alpha": p.alpha,
              }}
            />
          ))}
        </div>

        <header className="gallery-header" ref={headerRef}>
          <p className="gallery-eyebrow" style={{ fontFamily: lato.style.fontFamily }}>
            記憶の断片 · MOMENTS &amp; MEMORIES
          </p>
          <h2
            id="events-gallery-title"
            className="gallery-title"
            style={{ fontFamily: cinzel.style.fontFamily, fontWeight: 700 }}
          >
            EVENTS GALLERY
          </h2>
          <div className="gallery-divider" aria-hidden="true">
            <span className="gallery-divider-sparkle" />
          </div>
          <p className="gallery-subtitle" style={{ fontFamily: lato.style.fontFamily }}>
            Echoes of craft and valor forged beyond the shrine gates.
          </p>
        </header>

        <div className="gallery-stage">
          <div className="gallery-columns">
            {GALLERY_COLUMNS.map((column, colIndex) => {
              const colStartIndex = colStartIndices[colIndex];
              const repeatCount =
                column.items.length >= 4 ? 2 : Math.max(2, Math.ceil(8 / column.items.length));
              const loopItems = Array.from({ length: repeatCount }, () => column.items).flat();

              return (
                <div
                  className="gallery-column"
                  key={column.id}
                  ref={(el) => {
                    columnRefs.current[colIndex] = el;
                  }}
                >
                  <div
                    className="gallery-track"
                    ref={(el) => {
                      trackRefs.current[colIndex] = el;
                    }}
                  >
                    {loopItems.map((item, itemIndex) => {
                      const isClone = itemIndex >= column.items.length;
                      const isAnchor = itemIndex === column.items.length;
                      const flatIndex = colStartIndex + (itemIndex % column.items.length);

                      return (
                        <button
                          type="button"
                          className="gallery-card"
                          key={`${column.id}-${item.id}-${isClone ? "clone" : "orig"}`}
                          data-gallery-clone={isClone ? "true" : undefined}
                          data-loop-anchor={isAnchor ? "true" : undefined}
                          aria-hidden={isClone ? "true" : undefined}
                          tabIndex={isClone ? -1 : 0}
                          aria-label={isClone ? undefined : `View ${item.alt}`}
                          onClick={(e) => openViewer(flatIndex, e.currentTarget)}
                        >
                          <span className="gallery-image-wrap">
                            <Image
                              className="gallery-image"
                              src={item.src}
                              alt={isClone ? "" : item.alt}
                              fill
                              sizes="(max-width: 640px) 48vw, (max-width: 1024px) 32vw, 24vw"
                            />
                          </span>
                          <svg
                            className="gallery-border-svg"
                            aria-hidden="true"
                          >
                            <rect
                              className="gallery-border-base"
                              x="0"
                              y="0"
                              width="100%"
                              height="100%"
                              rx="13"
                              ry="13"
                              pathLength="1"
                            />
                            <rect
                              className="gallery-border-comet"
                              x="0"
                              y="0"
                              width="100%"
                              height="100%"
                              rx="13"
                              ry="13"
                              pathLength="1"
                            />
                          </svg>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {viewer && activeItem && (
        <div
          className="gallery-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label="Events Gallery Image Viewer"
          data-open={viewer.open ? "true" : "false"}
        >
          <div className="gallery-lightbox-backdrop" onClick={closeViewer} />

          <button
            type="button"
            className="gallery-lightbox-close"
            onClick={closeViewer}
            aria-label="Close image viewer"
          >
            ✕
          </button>

          <div className="gallery-lightbox-dialog">
            <div className="gallery-lightbox-frame" ref={lightboxFrameRef}>
              <Image
                src={activeItem.src}
                alt={activeItem.alt}
                fill
                sizes="90vw"
                className="gallery-lightbox-img"
              />
            </div>

            <div className="gallery-lightbox-controls">
              <button
                type="button"
                className="gallery-lightbox-btn"
                onClick={() => stepViewer(-1)}
                aria-label="Previous image"
              >
                ‹
              </button>
              <span className="gallery-lightbox-counter">
                {String(viewer.index + 1).padStart(2, "0")} /{" "}
                {String(flatItems.length).padStart(2, "0")}
              </span>
              <button
                type="button"
                className="gallery-lightbox-btn"
                onClick={() => stepViewer(1)}
                aria-label="Next image"
              >
                ›
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
