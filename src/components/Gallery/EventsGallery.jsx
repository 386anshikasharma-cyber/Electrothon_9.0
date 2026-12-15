"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Cinzel, Lato } from "next/font/google";
import { SHRINE_ZONES, buildShrineMemories } from "./shrine/shrineData";
import { mountShrineScene } from "./shrine/shrineScene";
import "./events-gallery.css";

const cinzel = Cinzel({ subsets: ["latin"], weight: ["600", "700"], display: "swap" });
const lato = Lato({ subsets: ["latin"], weight: ["400", "700"], display: "swap" });

export default function EventsGallery() {
  const sectionRef = useRef(null);
  const stickyRef = useRef(null);
  const canvasRef = useRef(null);
  const progressBarRef = useRef(null);
  const introRef = useRef(null);
  const shrineCtrlRef = useRef(null);
  const savedScrollYRef = useRef(0);

  const memories = useMemo(() => buildShrineMemories(), []);

  const [fallbackMode, setFallbackMode] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);
  const [activeZoneIndex, setActiveZoneIndex] = useState(0);
  const [hoveredIndex, setHoveredIndex] = useState(-1);
  const [viewerIndex, setViewerIndex] = useState(null);

  const openViewer = useCallback((index) => {
    savedScrollYRef.current = window.scrollY;
    shrineCtrlRef.current?.setPausedForViewer(true);
    setViewerIndex(index);
  }, []);

  const closeViewer = useCallback(() => {
    const restoreY = savedScrollYRef.current;
    setViewerIndex(null);
    shrineCtrlRef.current?.setPausedForViewer(false);
    window.requestAnimationFrame(() => {
      window.scrollTo({ top: restoreY, behavior: "instant" });
    });
  }, []);

  const stepViewer = useCallback(
    (delta) => {
      setViewerIndex((prev) => {
        if (prev === null) return prev;
        return (prev + delta + memories.length) % memories.length;
      });
    },
    [memories.length]
  );

  // Keyboard navigation & scroll lock for fullscreen viewer
  useEffect(() => {
    if (viewerIndex === null) return;
    const prevOverflow = document.body.style.overflow;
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
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [viewerIndex, closeViewer, stepViewer]);

  // Mount Three.js 3D Shrine on all devices; only fall back if WebGL is unavailable or context is lost
  useEffect(() => {
    const section = sectionRef.current;
    const sticky = stickyRef.current;
    const canvas = canvasRef.current;
    if (!section || !sticky || !canvas) return;

    const reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const getScrollProgress = () => {
      const rect = section.getBoundingClientRect();
      const maxScroll = Math.max(1, section.offsetHeight - sticky.offsetHeight);
      const raw = -rect.top / maxScroll;
      const p = Math.min(1, Math.max(0, raw));

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${p.toFixed(4)})`;
      }
      if (introRef.current) {
        // Intro title is visible at the opening threshold (0..0.09) and fades smoothly into Zone 01.
        const introOpacity = p < 0.03 ? 1 : Math.max(0, 1 - (p - 0.03) / 0.075);
        introRef.current.style.opacity = introOpacity.toFixed(3);
        introRef.current.style.transform = reduceQuery.matches
          ? "translate3d(0, 0, 0)"
          : `translate3d(0, ${(-p * 120).toFixed(1)}px, 0)`;
        introRef.current.style.pointerEvents = introOpacity > 0.05 ? "auto" : "none";
      }
      return p;
    };

    let ctrl = null;
    let disposed = false;

    const onReduceChange = () => {
      ctrl?.setReducedMotion(reduceQuery.matches);
    };
    reduceQuery.addEventListener("change", onReduceChange);

    const activeIo = new IntersectionObserver(
      (entries) => {
        ctrl?.setActive(Boolean(entries[0]?.isIntersecting));
      },
      { rootMargin: "200px 0px" }
    );

    const initScene = () => {
      if (ctrl || disposed) return;
      ctrl = mountShrineScene({
        canvas,
        memories,
        initialReducedMotion: reduceQuery.matches,
        getScrollProgress,
        onZoneChange: (zoneIdx) => setActiveZoneIndex(zoneIdx),
        onHoverChange: (idx) => setHoveredIndex(idx),
        onSelectMemory: (idx) => openViewer(idx),
        onEssentialReady: () => {
          if (!disposed) setSceneReady(true);
        },
        onContextLost: () => {
          if (process.env.NODE_ENV === "development") {
            console.warn("Shrine of Memories: WebGL context lost; switching to accessible fallback.");
          }
          setFallbackMode(true);
        },
      });

      if (!ctrl) {
        if (process.env.NODE_ENV === "development") {
          console.warn("Shrine of Memories: WebGL unavailable; activating accessible fallback.");
        }
        window.requestAnimationFrame(() => {
          if (!disposed) setFallbackMode(true);
        });
        return;
      }

      shrineCtrlRef.current = ctrl;
      activeIo.observe(section);
    };

    // Defer Three.js initialization and GLB network fetches until the user approaches the gallery
    const preloadIo = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          preloadIo.disconnect();
          initScene();
        }
      },
      { rootMargin: "900px 0px" }
    );
    preloadIo.observe(section);

    return () => {
      disposed = true;
      preloadIo.disconnect();
      activeIo.disconnect();
      reduceQuery.removeEventListener("change", onReduceChange);
      shrineCtrlRef.current = null;
      ctrl?.dispose();
    };
  }, [memories, openViewer]);

  const activeZone = SHRINE_ZONES[activeZoneIndex] || SHRINE_ZONES[0];
  const activeMemory = viewerIndex !== null ? memories[viewerIndex] : null;

  return (
    <section
      ref={sectionRef}
      className={`shrine-gallery ${fallbackMode ? "shrine-gallery--fallback" : ""}`}
      id="events-gallery"
      aria-labelledby="shrine-title"
    >
      {!fallbackMode ? (
        <div className="shrine-sticky" ref={stickyRef}>
          <canvas
            ref={canvasRef}
            className="shrine-canvas"
            data-hovered={hoveredIndex >= 0 ? "true" : "false"}
            aria-label="Interactive 3D Shrine of Memories"
          />

          {/* Opening Title */}
          <header className="shrine-intro" ref={introRef}>
            <p className="shrine-intro-jp" style={{ fontFamily: cinzel.style.fontFamily }}>
              記憶の聖域
            </p>
            <h2
              id="shrine-title"
              className="shrine-intro-title"
              style={{ fontFamily: cinzel.style.fontFamily }}
            >
              THE SHRINE OF MEMORIES
            </h2>
            <div className="shrine-intro-rule" aria-hidden="true" />
          </header>

          {/* Subtle Loading State until essential entrance models finish */}
          <div
            className={`shrine-loading ${sceneReady ? "shrine-loading--ready" : ""}`}
            aria-hidden={sceneReady}
            style={{ fontFamily: lato.style.fontFamily }}
          >
            <span className="shrine-loading-dot" />
            <span>Awakening the shrine...</span>
          </div>

          {/* Restrained Zone & Progress HUD */}
          <div className="shrine-hud" aria-live="polite">
            <div className="shrine-hud-zone" style={{ fontFamily: lato.style.fontFamily }}>
              <span className="shrine-hud-code">{activeZone.code}</span>
              <span className="shrine-hud-sep" aria-hidden="true">
                ·
              </span>
              <span className="shrine-hud-name">{activeZone.name}</span>
              <span className="shrine-hud-jp">{activeZone.jp}</span>
            </div>

            <div className="shrine-hud-track" aria-hidden="true">
              <div className="shrine-hud-fill" ref={progressBarRef} />
            </div>

            <p className="shrine-hud-hint" style={{ fontFamily: lato.style.fontFamily }}>
              {hoveredIndex >= 0
                ? `Memory ${String(hoveredIndex + 1).padStart(2, "0")} — Click to inspect`
                : "Scroll to travel through the shrine"}
            </p>
          </div>
        </div>
      ) : (
        /* 2.5D Shrine Fallback for Mobile, Reduced Motion, or WebGL Unavailable */
        <div className="shrine-fallback">
          <header className="shrine-fallback-header">
            <p className="shrine-intro-jp" style={{ fontFamily: cinzel.style.fontFamily }}>
              記憶の聖域
            </p>
            <h2
              id="shrine-title"
              className="shrine-intro-title"
              style={{ fontFamily: cinzel.style.fontFamily }}
            >
              THE SHRINE OF MEMORIES
            </h2>
            <div className="shrine-intro-rule" aria-hidden="true" />
          </header>

          <div className="shrine-fallback-zones">
            {SHRINE_ZONES.map((zone, zIdx) => {
              const zoneMemories = memories.filter((m) => m.zoneIndex === zIdx);
              return (
                <section className="shrine-zone-block" key={zone.id} aria-label={zone.name}>
                  <div className="shrine-zone-heading">
                    <span className="shrine-hud-code">{zone.code}</span>
                    <h3 style={{ fontFamily: cinzel.style.fontFamily }}>{zone.name}</h3>
                    <span className="shrine-hud-jp">{zone.jp}</span>
                  </div>

                  <div className="shrine-zone-panels">
                    {zoneMemories.map((mem) => (
                      <button
                        type="button"
                        key={mem.id}
                        className="shrine-memory-card"
                        onClick={() => openViewer(mem.index)}
                        aria-label={`Inspect ${mem.alt}`}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element -- preserves each photograph's natural aspect ratio without cropping */}
                        <img
                          src={mem.src}
                          alt={mem.alt}
                          loading="lazy"
                          decoding="async"
                          className="shrine-memory-img"
                        />
                      </button>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        </div>
      )}

      {/* Cinematic Fullscreen Image Viewer */}
      {viewerIndex !== null && activeMemory && (
        <div
          className="shrine-viewer"
          role="dialog"
          aria-modal="true"
          aria-label="Shrine Memory Viewer"
        >
          <div className="shrine-viewer-backdrop" onClick={closeViewer} />

          <button
            type="button"
            className="shrine-viewer-close"
            onClick={closeViewer}
            aria-label="Close memory viewer"
          >
            ✕
          </button>

          <div className="shrine-viewer-stage">
            <div className="shrine-viewer-frame">
              <span className="shrine-viewer-rod shrine-viewer-rod--left" aria-hidden="true" />
              <span className="shrine-viewer-rod shrine-viewer-rod--right" aria-hidden="true" />
              {/* eslint-disable-next-line @next/next/no-img-element -- preserves natural aspect ratio without cropping */}
              <img
                src={activeMemory.src}
                alt={activeMemory.alt}
                className="shrine-viewer-img"
              />
            </div>

            <div className="shrine-viewer-controls" style={{ fontFamily: lato.style.fontFamily }}>
              <button
                type="button"
                className="shrine-viewer-btn"
                onClick={() => stepViewer(-1)}
                aria-label="Previous memory"
              >
                ‹
              </button>
              <span className="shrine-viewer-counter">
                {String(viewerIndex + 1).padStart(2, "0")} /{" "}
                {String(memories.length).padStart(2, "0")}
              </span>
              <button
                type="button"
                className="shrine-viewer-btn"
                onClick={() => stepViewer(1)}
                aria-label="Next memory"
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
