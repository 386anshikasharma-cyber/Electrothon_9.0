"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  GALLERY_BG_IMAGE,
  GALLERY_FALLBACK_IMAGE,
  GALLERY_PHOTOS,
  PATHWAY_LANTERNS,
  TORII_GATES,
} from "./galleryData";
import PhotoPanel from "./PhotoPanel";
import styles from "./EventsGallery.module.css";

gsap.registerPlugin(ScrollTrigger);

function ToriiGateSvg({ index }) {
  const gradId = `toriiGrad-${index}`;
  return (
    <svg viewBox="0 0 820 660" fill="none" className={styles.toriiSvg} aria-hidden="true">
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#8a3844" />
          <stop offset="55%" stopColor="#702f3b" />
          <stop offset="100%" stopColor="#3c1b22" />
        </linearGradient>
      </defs>
      {/* Stone Kamebara bases */}
      <path d="M162 618 H254 L264 654 H152 Z" fill="#292d29" stroke="rgba(166, 170, 145, 0.35)" strokeWidth="1.5" />
      <path d="M566 618 H658 L668 654 H556 Z" fill="#292d29" stroke="rgba(166, 170, 145, 0.35)" strokeWidth="1.5" />
      {/* Tapered Hashira pillars */}
      <path d="M188 92 L234 92 L246 618 L170 618 Z" fill={`url(#${gradId})`} stroke="rgba(243, 239, 229, 0.16)" strokeWidth="1.2" />
      <path d="M586 92 L632 92 L650 618 L574 618 Z" fill={`url(#${gradId})`} stroke="rgba(243, 239, 229, 0.16)" strokeWidth="1.2" />
      {/* Nuki crossbeam & wedges */}
      <rect x="86" y="156" width="648" height="30" rx="4" fill="#702f3b" stroke="rgba(243, 239, 229, 0.16)" strokeWidth="1.2" />
      <rect x="174" y="150" width="70" height="42" rx="3" fill="#292d29" opacity="0.82" />
      <rect x="576" y="150" width="70" height="42" rx="3" fill="#292d29" opacity="0.82" />
      {/* Center Gakuzuka strut */}
      <rect x="386" y="96" width="48" height="62" rx="4" fill="#292d29" stroke="rgba(166, 170, 145, 0.45)" strokeWidth="1.6" />
      {/* Shimaki & curved Kasagi top lintel */}
      <path d="M40 60 Q410 96 780 60 L756 104 Q410 122 64 104 Z" fill="#7a323e" stroke="rgba(243, 239, 229, 0.18)" strokeWidth="1.4" />
      <path d="M18 38 Q410 84 802 38 L784 66 Q410 100 36 66 Z" fill="#292d29" stroke="rgba(166, 170, 145, 0.45)" strokeWidth="1.5" />
    </svg>
  );
}

function LanternSvg({ index }) {
  const glowId = `lanternGlow-${index}`;
  return (
    <svg viewBox="0 0 110 190" fill="none" className={styles.lanternSvg} aria-hidden="true">
      <defs>
        <radialGradient id={glowId} cx="50%" cy="50%" r="55%">
          <stop offset="0%" stopColor="#f3efe5" />
          <stop offset="48%" stopColor="#e8b878" />
          <stop offset="100%" stopColor="#702f3b" />
        </radialGradient>
      </defs>
      {/* Stone post & lantern cap */}
      <line x1="55" y1="0" x2="55" y2="28" stroke="#a6aa91" strokeWidth="2.5" />
      <rect x="33" y="26" width="44" height="10" rx="4" fill="#292d29" stroke="rgba(166,170,145,0.5)" strokeWidth="1.2" />
      {/* Glowing paper body */}
      <ellipse cx="55" cy="94" rx="34" ry="56" fill={`url(#${glowId})`} stroke="rgba(243,239,229,0.45)" strokeWidth="1.4" />
      <path d="M24 72 Q55 80 86 72" stroke="rgba(41,45,41,0.45)" strokeWidth="1.5" />
      <path d="M21 94 Q55 102 89 94" stroke="rgba(41,45,41,0.45)" strokeWidth="1.5" />
      <path d="M24 116 Q55 124 86 116" stroke="rgba(41,45,41,0.45)" strokeWidth="1.5" />
      {/* Bottom cap & tassel */}
      <rect x="35" y="146" width="40" height="10" rx="3" fill="#292d29" stroke="rgba(166,170,145,0.5)" strokeWidth="1.2" />
      <line x1="55" y1="156" x2="55" y2="184" stroke="#702f3b" strokeWidth="3.5" strokeLinecap="round" />
    </svg>
  );
}

export default function EventsGallery() {
  const sectionRef = useRef(null);
  const viewportRef = useRef(null);
  const skyRef = useRef(null);
  const stageRef = useRef(null);
  const worldRef = useRef(null);
  const headerRef = useRef(null);
  const gateRefs = useRef([]);
  const lanternRefs = useRef([]);
  const photoRefs = useRef([]);
  const petalLayerRefs = useRef([]);

  const [viewerIndex, setViewerIndex] = useState(null);

  const petals = useMemo(
    () =>
      Array.from({ length: 24 }, (_, i) => ({
        id: i,
        depth: i % 3 === 0 ? "near" : i % 3 === 1 ? "mid" : "far",
        left: `${4 + ((i * 17.3) % 92)}%`,
        delay: `${-((i * 0.95) % 12).toFixed(2)}s`,
        duration: `${(i % 3 === 0 ? 7.5 : i % 3 === 1 ? 10.5 : 14) + (i % 4)}s`,
      })),
    []
  );

  const openViewer = useCallback((idx) => setViewerIndex(idx), []);
  const closeViewer = useCallback(() => setViewerIndex(null), []);
  const stepViewer = useCallback((delta) => {
    setViewerIndex((prev) => {
      if (prev === null) return prev;
      return (prev + delta + GALLERY_PHOTOS.length) % GALLERY_PHOTOS.length;
    });
  }, []);

  useEffect(() => {
    if (viewerIndex === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (e) => {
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
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [viewerIndex, closeViewer, stepViewer]);

  // Single coordinated GSAP ScrollTrigger driving the entire Torii pathway journey
  useEffect(() => {
    const section = sectionRef.current;
    const viewport = viewportRef.current;
    const stage = stageRef.current;
    if (!section || !viewport || !stage) return;

    const reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    let width = viewport.clientWidth || window.innerWidth;
    let height = viewport.clientHeight || window.innerHeight;
    let isMobile = width < 768;
    let isTablet = width >= 768 && width < 1024;

    const TRAVEL_Z = 5330;
    const state = { progress: 0 };
    const targetMouse = { x: 0, y: 0 };
    const smoothMouse = { x: 0, y: 0 };

    const smoothstep = (edge0, edge1, x) => {
      const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
      return t * t * (3 - 2 * t);
    };

    const applyProgress = (p) => {
      const reduced = reduceQuery.matches;
      // Preserve earlier pacing (0 -> 0.78), ease smoothly into final composition (0.78 -> 0.90),
      // and hold the complete final Torii gate + final photos steady (0.90 -> 1.00) before pin release.
      let travelRatio;
      if (p <= 0.78) {
        travelRatio = p / 0.84;
      } else if (p < 0.9) {
        const k = (p - 0.78) / 0.12;
        const base = 0.78 / 0.84;
        travelRatio = base + (1 - base) * (1 - (1 - k) * (1 - k));
      } else {
        travelRatio = 1;
      }
      const camZ = -travelRatio * TRAVEL_Z;

      const exitFade = 1;

      // Keep section heading anchored cleanly above the Torii gates
      if (headerRef.current) {
        headerRef.current.style.opacity = "1";
        headerRef.current.style.visibility = "visible";
      }

      // Subtle sky & sakura depth scroll zoom & parallax
      if (skyRef.current && !reduced) {
        skyRef.current.style.transform = `translate3d(0, ${(travelRatio * -14).toFixed(1)}px, 0) scale(${(
          1 +
          travelRatio * 0.14
        ).toFixed(3)})`;
      }
      const depthRates = [65, 35, 14];
      for (let d = 0; d < 3; d++) {
        const layerEl = petalLayerRefs.current[d];
        if (layerEl) {
          layerEl.style.opacity = exitFade.toFixed(3);
          if (!reduced) {
            layerEl.style.transform = `translate3d(0, ${(-p * depthRates[d]).toFixed(1)}px, 0)`;
          }
        }
      }

      // Torii gates arranged in perspective
      for (let i = 0; i < TORII_GATES.length; i++) {
        const el = gateRefs.current[i];
        if (!el) continue;
        const gate = TORII_GATES[i];

        if (isMobile && !gate.mobileVisible) {
          el.style.visibility = "hidden";
          continue;
        }

        const tz = gate.z - camZ;
        if (tz > 240 || tz < -3400) {
          el.style.visibility = "hidden";
          continue;
        }

        const farFade = smoothstep(-3400, -1850, tz);
        const nearFade = smoothstep(240, -10, tz);
        const op = Math.min(1, farFade * nearFade) * exitFade;

        // Per-gate depth parallax: nearer gates shift more than distant gates
        const depthFactor = 1 - Math.min(1, Math.max(0, -tz / 3000));
        const gx = reduced ? 0 : smoothMouse.x * -58 * depthFactor + Math.sin(p * Math.PI * 2.5 + i * 0.55) * 16 * depthFactor;
        const gy = reduced ? 0 : smoothMouse.y * -28 * depthFactor;

        el.style.visibility = op > 0.01 ? "visible" : "hidden";
        el.style.opacity = op.toFixed(3);
        el.style.zIndex = String(Math.max(1, Math.round(3000 + tz)));
        el.style.transform = `translate3d(calc(-50% + ${gx.toFixed(1)}px), calc(-47% + ${gy.toFixed(
          1
        )}px), ${tz.toFixed(1)}px)`;
      }

      // Flanking Japanese lanterns along the pathway
      for (let i = 0; i < PATHWAY_LANTERNS.length; i++) {
        const el = lanternRefs.current[i];
        if (!el) continue;
        const lantern = PATHWAY_LANTERNS[i];

        if (isMobile && !lantern.mobileVisible) {
          el.style.visibility = "hidden";
          continue;
        }

        const tz = lantern.z - camZ;
        if (tz > 200 || tz < -2800) {
          el.style.visibility = "hidden";
          continue;
        }

        const farFade = smoothstep(-2800, -1550, tz);
        const nearFade = smoothstep(200, -20, tz);
        const op = Math.min(1, farFade * nearFade) * exitFade;

        const depthFactor = 1 - Math.min(1, Math.max(0, -tz / 2800));
        const lx =
          lantern.side * width * (isMobile ? 0.39 : 0.38) +
          (reduced ? 0 : smoothMouse.x * -52 * depthFactor);
        const ly = (isMobile ? -145 : -185) + (reduced ? 0 : smoothMouse.y * -24 * depthFactor);
        const sway = reduced ? 0 : Math.sin(p * Math.PI * 12 + i) * 3.5;

        el.style.visibility = op > 0.02 ? "visible" : "hidden";
        el.style.opacity = op.toFixed(3);
        el.style.zIndex = String(Math.max(2, Math.round(3010 + tz)));
        el.style.transform = `translate3d(calc(-50% + ${lx.toFixed(1)}px), calc(-50% + ${ly.toFixed(
          1
        )}px), ${tz.toFixed(1)}px) rotateZ(${sway.toFixed(2)}deg)`;
      }

      // 20 Event photographs alternating along left & right sides of the pathway
      const nearStart = isMobile ? 70 : 90;
      const nearEnd = isMobile ? 240 : 280;
      for (let i = 0; i < GALLERY_PHOTOS.length; i++) {
        const el = photoRefs.current[i];
        if (!el) continue;
        const photo = GALLERY_PHOTOS[i];
        const tz = photo.z - camZ;

        if (tz > nearEnd || tz < -2900) {
          el.style.visibility = "hidden";
          el.style.pointerEvents = "none";
          continue;
        }

        const farFade = smoothstep(-2900, -1550, tz);
        const nearFade = smoothstep(nearEnd, nearStart, tz);
        const op = Math.min(1, farFade * nearFade) * exitFade;

        const depthFactor = 1 - Math.min(1, Math.max(0, -tz / 2900));
        const xSpread = isMobile ? 0.21 : isTablet ? 0.31 : 0.34;
        const tx = photo.side * width * xSpread + (reduced ? 0 : smoothMouse.x * -44 * depthFactor);
        const ty =
          (isMobile ? (photo.side < 0 ? -78 : 88) : photo.yOffset) +
          (reduced ? 0 : smoothMouse.y * -22 * depthFactor);
        const floatY = reduced ? 0 : Math.sin(p * Math.PI * 10 + i) * 7;
        const rotY = isMobile ? photo.tilt * 0.45 : photo.tilt;

        el.style.visibility = op > 0.02 ? "visible" : "hidden";
        el.style.opacity = op.toFixed(3);
        el.style.pointerEvents = op > 0.25 ? "auto" : "none";
        el.style.zIndex = String(Math.max(2, Math.round(3020 + tz)));
        el.style.transform = `translate3d(calc(-50% + ${tx.toFixed(1)}px), calc(-50% + ${(ty + floatY).toFixed(
          1
        )}px), ${tz.toFixed(1)}px) rotateY(${rotY}deg)`;
      }

    };

    let refreshRaf = 0;
    const syncMetrics = () => {
      const nextW = viewport.clientWidth || window.innerWidth;
      const nextH = viewport.clientHeight || window.innerHeight;
      const changed = nextW !== width || nextH !== height;
      width = nextW;
      height = nextH;
      isMobile = width < 768;
      isTablet = width >= 768 && width < 1024;
      stage.style.perspective = `${isMobile ? 760 : isTablet ? 920 : 1060}px`;
      applyProgress(state.progress);
      if (changed) {
        cancelAnimationFrame(refreshRaf);
        refreshRaf = requestAnimationFrame(() => ScrollTrigger.refresh());
      }
    };
    syncMetrics();

    const ro = new ResizeObserver(syncMetrics);
    ro.observe(viewport);

    const syncFromRect = () => {
      const rect = section.getBoundingClientRect();
      const travel = Math.max(1, section.offsetHeight - viewport.clientHeight);
      const raw = Math.min(1, Math.max(0, -rect.top / travel));
      if (reduceQuery.matches) {
        state.progress = raw;
        applyProgress(raw);
      } else {
        gsap.to(state, {
          progress: raw,
          duration: 0.35,
          ease: "power2.out",
          overwrite: "auto",
          onUpdate: () => applyProgress(state.progress),
        });
      }
    };

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: section,
        start: "top bottom",
        end: "bottom top",
        onUpdate: syncFromRect,
        onRefresh: syncFromRect,
      });

      window.addEventListener("scroll", syncFromRect, { passive: true });
      syncFromRect();

      // Per-gate depth parallax on desktop cursor movement (disabled on touch and reduced-motion)
      const pointerQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
      if (pointerQuery.matches && !reduceQuery.matches && worldRef.current) {
        const worldRx = gsap.quickTo(worldRef.current, "rotationX", { duration: 0.7, ease: "power2.out" });
        const worldRy = gsap.quickTo(worldRef.current, "rotationY", { duration: 0.7, ease: "power2.out" });
        const skyX = skyRef.current
          ? gsap.quickTo(skyRef.current, "x", { duration: 0.9, ease: "power2.out" })
          : null;

        const onTick = () => {
          if (viewport.dataset.active !== "true") return;
          const dx = targetMouse.x - smoothMouse.x;
          const dy = targetMouse.y - smoothMouse.y;
          if (Math.abs(dx) > 0.001 || Math.abs(dy) > 0.001) {
            smoothMouse.x += dx * 0.09;
            smoothMouse.y += dy * 0.09;
            applyProgress(state.progress);
          }
        };
        gsap.ticker.add(onTick);

        const onPointerMove = (e) => {
          const rect = viewport.getBoundingClientRect();
          const nx = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
          const ny = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
          targetMouse.x = nx;
          targetMouse.y = ny;
          worldRx(-ny * 1.8);
          worldRy(nx * 2.4);
          skyX?.(nx * 14);
        };

        const onPointerLeave = () => {
          targetMouse.x = 0;
          targetMouse.y = 0;
          worldRx(0);
          worldRy(0);
          skyX?.(0);
        };

        viewport.addEventListener("pointermove", onPointerMove, { passive: true });
        viewport.addEventListener("pointerleave", onPointerLeave);

        return () => {
          gsap.ticker.remove(onTick);
          viewport.removeEventListener("pointermove", onPointerMove);
          viewport.removeEventListener("pointerleave", onPointerLeave);
        };
      }
      return undefined;
    }, sectionRef);

    // Pause CSS petal animations when gallery is offscreen
    const io = new IntersectionObserver(
      (entries) => {
        viewport.dataset.active = entries[0]?.isIntersecting ? "true" : "false";
      },
      { rootMargin: "150px 0px" }
    );
    io.observe(section);

    const onLoadRefresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", onLoadRefresh);
    document.fonts?.ready?.then(onLoadRefresh);

    return () => {
      window.removeEventListener("scroll", syncFromRect);
      window.removeEventListener("load", onLoadRefresh);
      cancelAnimationFrame(refreshRaf);
      io.disconnect();
      ctx.revert();
      ro.disconnect();
    };
  }, []);

  const activePhoto = viewerIndex !== null ? GALLERY_PHOTOS[viewerIndex] : null;

  return (
    <section
      ref={sectionRef}
      id="events-gallery"
      className={styles.journeySection}
      aria-labelledby="torii-journey-title"
    >
      <div ref={viewportRef} className={styles.journeyViewport} data-active="true">
        {/* Japanese Forest Shrine Background & Atmospheric Mist */}
        <div ref={skyRef} className={styles.springSky} aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element -- full-bleed static-export background */}
          <img
            src={GALLERY_BG_IMAGE}
            alt=""
            className={styles.skyBgImage}
            loading="eager"
            decoding="async"
          />
          <div className={styles.mistHorizon} />
        </div>

        {/* CSS 3D Perspective Pathway */}
        <div ref={stageRef} className={styles.stage}>
          <div ref={worldRef} className={styles.world}>
            {/* Sequence of Torii Gates */}
            {TORII_GATES.map((gate, idx) => (
              <div
                key={gate.id}
                ref={(el) => {
                  gateRefs.current[idx] = el;
                }}
                className={styles.toriiSlot}
              >
                <ToriiGateSvg index={idx} />
              </div>
            ))}

            {/* Flanking Japanese Lanterns */}
            {PATHWAY_LANTERNS.map((lantern, idx) => (
              <div
                key={lantern.id}
                ref={(el) => {
                  lanternRefs.current[idx] = el;
                }}
                className={styles.lanternSlot}
              >
                <LanternSvg index={idx} />
              </div>
            ))}

            {/* 18 Clean Event Photographs Along Left & Right Sides */}
            {GALLERY_PHOTOS.map((photo, idx) => (
              <PhotoPanel
                key={photo.id}
                photo={photo}
                slotRef={(el) => {
                  photoRefs.current[idx] = el;
                }}
                onSelect={openViewer}
              />
            ))}
          </div>
        </div>

        {/* Ambient Drifting Sakura Petals in 3 Parallax Depth Layers */}
        {["near", "mid", "far"].map((depthName, depthIdx) => (
          <div
            key={depthName}
            ref={(el) => {
              petalLayerRefs.current[depthIdx] = el;
            }}
            className={`${styles.petalLayer} ${styles[`petalLayer_${depthName}`]}`}
            aria-hidden="true"
          >
            {petals
              .filter((p) => p.depth === depthName)
              .map((petal) => (
                <span
                  key={petal.id}
                  className={`${styles.sakuraPetal} ${styles[`petal_${petal.depth}`]}`}
                  style={{
                    left: petal.left,
                    animationDelay: petal.delay,
                    animationDuration: petal.duration,
                  }}
                />
              ))}
          </div>
        ))}

        {/* Entrance Title Overlay */}
        <header ref={headerRef} className={styles.journeyHeader}>
          <h2 id="torii-journey-title" className={styles.title}>
            EVENTS GALLERY
          </h2>
          <p className={styles.subtitle}>
            Scroll through the torii pathway to revisit moments of Electrothon.
          </p>
        </header>
      </div>

      {/* Full-Image Viewer Modal */}
      {viewerIndex !== null && activePhoto && (
        <div
          className={styles.lightbox}
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.title}
        >
          <div className={styles.lightboxBackdrop} onClick={closeViewer} />
          <button
            type="button"
            className={styles.lightboxClose}
            onClick={closeViewer}
            aria-label="Close image viewer"
          >
            ✕
          </button>

          <div className={styles.lightboxCard}>
            {/* eslint-disable-next-line @next/next/no-img-element -- full uncropped aspect ratio */}
            <img
              key={activePhoto.id}
              src={activePhoto.src}
              alt={activePhoto.title}
              className={styles.lightboxImage}
              onError={(e) => {
                if (e.currentTarget.dataset.fallbackApplied) return;
                e.currentTarget.dataset.fallbackApplied = "true";
                e.currentTarget.src = GALLERY_FALLBACK_IMAGE;
              }}
            />
            <div className={styles.lightboxFooter}>
              <div>
                <h3 className={styles.lightboxTitle}>{activePhoto.title}</h3>
                <p className={styles.lightboxCaption}>{activePhoto.caption}</p>
              </div>
              <div className={styles.lightboxControls}>
                <button
                  type="button"
                  className={styles.lightboxNavBtn}
                  onClick={() => stepViewer(-1)}
                  aria-label="Previous photograph"
                >
                  ‹
                </button>
                <button
                  type="button"
                  className={styles.lightboxNavBtn}
                  onClick={() => stepViewer(1)}
                  aria-label="Next photograph"
                >
                  ›
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
