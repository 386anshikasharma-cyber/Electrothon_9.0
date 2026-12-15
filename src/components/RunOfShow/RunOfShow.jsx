"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  Noto_Serif_JP,
  Shippori_Mincho_B1,
  Space_Grotesk,
  Yuji_Boku,
} from "next/font/google";
import { RUN_OF_SHOW_CHAPTERS } from "./runOfShowData";
import {
  DryBrushStroke,
  EnsoBrushCircle,
  EntranceMountainsLayer,
  EventWatermarkArtwork,
  HankoSeal,
  KamonMilestoneGlyph,
  LacquerCornerPattern,
  MapleLeafSvg,
  MoonCloudsSvg,
  PagodaAndPinesSvg,
  ShrineLocationIcon,
  StoneLanternSvg,
  SummitSamuraiSvg,
  SunriseCastleSvg,
  TravellingSamuraiSvg,
  VermilionBrushStroke,
  VillageRooftopsSvg,
} from "./RunOfShowArtwork";
import "./run-of-show.css";

const yujiBoku = Yuji_Boku({
  subsets: ["latin"],
  weight: "400",
  display: "swap",
  variable: "--font-yuji",
});

const shipporiB1 = Shippori_Mincho_B1({
  subsets: ["latin"],
  weight: ["700", "800"],
  display: "swap",
  variable: "--font-shippori-b1",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-space-grotesk",
});

const notoSerifJp = Noto_Serif_JP({
  subsets: ["latin"],
  weight: ["500", "700"],
  display: "swap",
  variable: "--font-noto-jp",
});

const MAPLE_LEAVES = [
  { id: "ml-1", x: "9%", y: "15%", size: 21, scale: 1.15, alpha: 0.48, dur: "14.5s", delay: "-2.2s", driftX: "46px", driftY: "112px", rot: "115deg", mobile: true },
  { id: "ml-2", x: "86%", y: "34%", size: 15, scale: 0.82, alpha: 0.3, dur: "19.5s", delay: "-7.4s", driftX: "-38px", driftY: "96px", rot: "-88deg", mobile: false },
  { id: "ml-3", x: "18%", y: "62%", size: 18, scale: 0.96, alpha: 0.4, dur: "16.8s", delay: "-4.6s", driftX: "34px", driftY: "106px", rot: "94deg", mobile: true },
  { id: "ml-4", x: "83%", y: "83%", size: 20, scale: 1.08, alpha: 0.34, dur: "21.5s", delay: "-10.5s", driftX: "-42px", driftY: "98px", rot: "-124deg", mobile: false },
];

const CHAPTER_EMBERS = [
  { id: "ce-1", x: "18%", y: "28%", size: 3.5, dur: "7.2s", delay: "-1.1s", drift: "16px" },
  { id: "ce-2", x: "32%", y: "64%", size: 3, dur: "8.4s", delay: "-3.4s", drift: "-18px" },
  { id: "ce-3", x: "70%", y: "36%", size: 3.5, dur: "7.6s", delay: "-2.3s", drift: "18px" },
  { id: "ce-4", x: "82%", y: "74%", size: 3, dur: "8.1s", delay: "-4.7s", drift: "-14px" },
];

function clamp(value, min = 0, max = 1) {
  return Math.min(max, Math.max(min, value));
}

function buildOrganicPath(points, canvasHeight, isMobile) {
  if (!points.length) {
    return { d: "" };
  }

  const first = points[0];
  const last = points[points.length - 1];
  const entryY = Math.max(0, first.y - (isMobile ? 56 : 74));
  const entryX = isMobile ? first.x : first.x + 10;
  const exitY = Math.min(canvasHeight, last.y + (isMobile ? 54 : 72));
  const exitX = isMobile ? last.x : last.x - 8;

  let d = `M ${entryX.toFixed(1)} ${entryY.toFixed(1)}`;
  const entryDy = first.y - entryY;
  d += ` C ${entryX.toFixed(1)} ${(entryY + entryDy * 0.48).toFixed(1)}, ${first.x.toFixed(1)} ${(first.y - entryDy * 0.48).toFixed(1)}, ${first.x.toFixed(1)} ${first.y.toFixed(1)}`;

  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const dy = p1.y - p0.y;
    const cx1 = p0.x;
    const cy1 = p0.y + dy * 0.48;
    const cx2 = p1.x;
    const cy2 = p1.y - dy * 0.48;
    d += ` C ${cx1.toFixed(1)} ${cy1.toFixed(1)}, ${cx2.toFixed(1)} ${cy2.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
  }

  const exitDy = exitY - last.y;
  d += ` C ${last.x.toFixed(1)} ${(last.y + exitDy * 0.48).toFixed(1)}, ${exitX.toFixed(1)} ${(exitY - exitDy * 0.48).toFixed(1)}, ${exitX.toFixed(1)} ${exitY.toFixed(1)}`;

  return { d };
}

export default function RunOfShow() {
  const sectionRef = useRef(null);
  const headerRef = useRef(null);
  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const svgRef = useRef(null);
  const basePathRef = useRef(null);
  const streamPathRef = useRef(null);
  const trailPathRef = useRef(null);
  const ripplePathRef = useRef(null);
  const tipGroupRef = useRef(null);
  const tipScaleRef = useRef(null);
  const entranceMtnRef = useRef(null);
  const mapleVelRef = useRef(null);
  const lowMistRef = useRef(null);

  const activeChapterRef = useRef(null);
  const chapterArtRef = useRef(null);
  const chapterPropsRef = useRef(null);
  const milestoneAnchorRefs = useRef([]);
  const milestoneItemRefs = useRef([]);
  const milestoneStateRef = useRef([]);
  const pathMeasureRef = useRef({
    totalLength: 0,
    points: [],
    milestoneLengths: [],
  });
  const syncScrollRef = useRef(null);

  const [expandedIds, setExpandedIds] = useState(() => new Set());
  const [activeDay, setActiveDay] = useState("01");

  const activeChapterIndex = Math.max(
    0,
    RUN_OF_SHOW_CHAPTERS.findIndex((c) => c.dayNumber === activeDay)
  );
  const activeChapter = RUN_OF_SHOW_CHAPTERS[activeChapterIndex];

  const toggleEvent = useCallback((id) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const handleCardPointerEnter = useCallback((e) => {
    if (e.pointerType === "touch") return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    e.currentTarget.style.setProperty("--ink-x", `${x.toFixed(1)}%`);
    e.currentTarget.style.setProperty("--ink-y", `${y.toFixed(1)}%`);
  }, []);

  const measureGeometry = useCallback(() => {
    const canvas = canvasRef.current;
    const svg = svgRef.current;
    const basePath = basePathRef.current;
    const streamPath = streamPathRef.current;
    const trailPath = trailPathRef.current;
    const ripplePath = ripplePathRef.current;
    if (!canvas || !svg || !basePath || !streamPath || !trailPath || !ripplePath) return;

    const canvasRect = canvas.getBoundingClientRect();
    const width = Math.max(1, canvas.clientWidth);
    const height = Math.max(1, canvas.scrollHeight);
    const isMobile = window.innerWidth <= 900;

    svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
    svg.setAttribute("width", String(width));
    svg.setAttribute("height", String(height));

    const eventCount = activeChapter.events.length;
    const points = milestoneAnchorRefs.current
      .slice(0, eventCount)
      .map((anchor) => {
        if (!anchor) return null;
        const rect = anchor.getBoundingClientRect();
        return {
          x: rect.left - canvasRect.left + rect.width / 2,
          y: rect.top - canvasRect.top + rect.height / 2,
        };
      })
      .filter(Boolean);

    if (!points.length) return;

    const { d } = buildOrganicPath(points, height, isMobile);
    basePath.setAttribute("d", d);
    streamPath.setAttribute("d", d);
    trailPath.setAttribute("d", d);
    ripplePath.setAttribute("d", d);

    const totalLength = Math.max(1, streamPath.getTotalLength());
    streamPath.style.strokeDasharray = `${totalLength}`;
    trailPath.style.strokeDasharray = `118 ${totalLength}`;
    ripplePath.style.strokeDasharray = `42 ${totalLength}`;

    const sampleStep = Math.max(5, totalLength / 320);
    const samples = [];
    for (let len = 0; len <= totalLength; len += sampleStep) {
      const pt = streamPath.getPointAtLength(len);
      samples.push({ len, x: pt.x, y: pt.y });
    }
    const endPt = streamPath.getPointAtLength(totalLength);
    samples.push({ len: totalLength, x: endPt.x, y: endPt.y });

    const milestoneLengths = points.map((pt) => {
      let bestLen = 0;
      let bestDist = Infinity;
      for (let i = 0; i < samples.length; i++) {
        const s = samples[i];
        const dist = (s.x - pt.x) * (s.x - pt.x) + (s.y - pt.y) * (s.y - pt.y);
        if (dist < bestDist) {
          bestDist = dist;
          bestLen = s.len;
        }
      }
      return bestLen;
    });

    pathMeasureRef.current = {
      totalLength,
      points,
      milestoneLengths,
    };
    syncScrollRef.current?.();
  }, [activeChapter.events.length]);

  // Re-attach ResizeObserver and reset milestone refs whenever activeDay changes
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const eventCount = activeChapter.events.length;
    milestoneAnchorRefs.current = milestoneAnchorRefs.current.slice(0, eventCount);
    milestoneItemRefs.current = milestoneItemRefs.current.slice(0, eventCount);
    milestoneStateRef.current = new Array(eventCount).fill(null);

    let rafMeasure = null;
    const scheduleMeasure = () => {
      if (rafMeasure !== null) window.cancelAnimationFrame(rafMeasure);
      rafMeasure = window.requestAnimationFrame(() => {
        rafMeasure = null;
        measureGeometry();
      });
    };

    const resizeObserver = new ResizeObserver(scheduleMeasure);
    resizeObserver.observe(canvas);
    milestoneItemRefs.current.forEach((el) => {
      if (el) resizeObserver.observe(el);
    });

    scheduleMeasure();
    if (document.fonts?.ready) {
      document.fonts.ready.then(scheduleMeasure).catch(() => {});
    }

    return () => {
      if (rafMeasure !== null) window.cancelAnimationFrame(rafMeasure);
      resizeObserver.disconnect();
    };
  }, [activeDay, activeChapter.events.length, measureGeometry]);

  // Keep SVG stream aligned during card expansion transitions
  useEffect(() => {
    const start = performance.now();
    let frameId = null;
    const step = (now) => {
      measureGeometry();
      if (now - start < 380) {
        frameId = window.requestAnimationFrame(step);
      }
    };
    frameId = window.requestAnimationFrame(step);
    return () => {
      if (frameId !== null) window.cancelAnimationFrame(frameId);
    };
  }, [expandedIds, measureGeometry]);

  // Single coordinated scroll + velocity-responsive animation controller
  useEffect(() => {
    const section = sectionRef.current;
    const header = headerRef.current;
    const canvas = canvasRef.current;
    if (!section || !canvas) return;

    const reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let inView = false;
    let rafId = null;
    let lastTime = null;
    let lastScrollY = window.scrollY;
    let smoothedVelocity = 0;

    const updateFrame = (now) => {
      rafId = null;
      const ts = typeof now === "number" ? now : performance.now();
      const dt = lastTime === null ? 16.67 : Math.min(64, Math.max(1, ts - lastTime));
      lastTime = ts;

      const vh = window.innerHeight || 900;
      const isMobile = window.innerWidth <= 900;
      const currentScrollY = window.scrollY;
      const rawDelta = currentScrollY - lastScrollY;
      lastScrollY = currentScrollY;

      const instantVel = rawDelta / dt;
      const velEase = 1 - Math.exp(-dt / 90);
      smoothedVelocity += (instantVel - smoothedVelocity) * velEase;
      if (Math.abs(smoothedVelocity) < 0.008) smoothedVelocity = 0;

      const velMagnitude = reduceQuery.matches ? 0 : clamp(Math.abs(smoothedVelocity) / 2.2, 0, 1);
      const signedVel = reduceQuery.matches ? 0 : clamp(smoothedVelocity / 2.2, -1, 1);

      const sectionRect = section.getBoundingClientRect();
      const headerRect = header ? header.getBoundingClientRect() : null;
      const canvasRect = canvas.getBoundingClientRect();
      const milestoneRects = milestoneItemRefs.current.map((el) =>
        el ? el.getBoundingClientRect() : null
      );
      const chEl = activeChapterRef.current;
      const chRect = chEl ? chEl.getBoundingClientRect() : null;

      if (header && headerRect) {
        const entranceProgress = reduceQuery.matches
          ? 1
          : clamp((vh * 0.92 - headerRect.top) / (vh * 0.36));
        header.style.setProperty("--ros-entrance", entranceProgress.toFixed(3));
        if (entranceProgress > 0.1) {
          header.setAttribute("data-revealed", "true");
        }
      }

      if (entranceMtnRef.current && !reduceQuery.matches) {
        const shift = clamp((vh - sectionRect.top) / (vh * 1.4), 0, 1);
        entranceMtnRef.current.style.transform = `translate3d(0, ${(1 - shift) * 26}px, 0)`;
      }

      if (!reduceQuery.matches) {
        if (mapleVelRef.current) {
          const leafBoostY = signedVel * (isMobile ? 6 : 18);
          const leafBoostX = signedVel * (isMobile ? 4 : 12);
          mapleVelRef.current.style.transform = `translate3d(${leafBoostX.toFixed(1)}px, ${leafBoostY.toFixed(1)}px, 0)`;
        }
        if (lowMistRef.current) {
          const mistShiftX = signedVel * (isMobile ? 6 : 22);
          lowMistRef.current.style.transform = `translate3d(${mistShiftX.toFixed(1)}px, 0, 0)`;
        }
      }

      const { totalLength, points, milestoneLengths } = pathMeasureRef.current;
      const streamPath = streamPathRef.current;
      const trailPath = trailPathRef.current;
      const ripplePath = ripplePathRef.current;
      const tipGroup = tipGroupRef.current;
      const tipScale = tipScaleRef.current;

      if (streamPath && trailPath && ripplePath && totalLength > 0 && points.length > 0) {
        const focalY = vh * 0.68 - canvasRect.top;

        let targetLength = 0;
        if (reduceQuery.matches) {
          targetLength = totalLength;
        } else if (focalY <= 0) {
          targetLength = 0;
        } else if (focalY >= canvas.scrollHeight) {
          targetLength = totalLength;
        } else {
          const firstPt = points[0];
          const lastPt = points[points.length - 1];
          const firstLen = milestoneLengths[0] ?? 0;
          const lastLen = milestoneLengths[milestoneLengths.length - 1] ?? totalLength;

          if (focalY < firstPt.y) {
            const leadStartY = Math.max(0, firstPt.y - (isMobile ? 56 : 74));
            const t = clamp((focalY - leadStartY) / Math.max(1, firstPt.y - leadStartY));
            targetLength = t * firstLen;
          } else if (focalY >= lastPt.y) {
            const tailEndY = Math.min(canvas.scrollHeight, lastPt.y + (isMobile ? 54 : 72));
            const t = clamp((focalY - lastPt.y) / Math.max(1, tailEndY - lastPt.y));
            targetLength = lastLen + t * (totalLength - lastLen);
          } else {
            for (let i = 0; i < points.length - 1; i++) {
              const p0 = points[i];
              const p1 = points[i + 1];
              if (focalY >= p0.y && focalY <= p1.y) {
                const segT = clamp((focalY - p0.y) / Math.max(1, p1.y - p0.y));
                const l0 = milestoneLengths[i];
                const l1 = milestoneLengths[i + 1];
                targetLength = l0 + segT * (l1 - l0);
                break;
              }
            }
          }
        }

        const dashOffset = Math.max(0, totalLength - targetLength);
        streamPath.style.strokeDashoffset = `${dashOffset.toFixed(1)}`;

        const trailOffset = Math.max(-totalLength, 118 - targetLength);
        trailPath.style.strokeDashoffset = `${trailOffset.toFixed(1)}`;
        trailPath.style.opacity =
          targetLength > 8 && targetLength < totalLength - 2 && !reduceQuery.matches ? "0.92" : "0";

        const rippleOffset = Math.max(-totalLength, 42 - targetLength);
        ripplePath.style.strokeDashoffset = `${rippleOffset.toFixed(1)}`;
        ripplePath.style.opacity =
          targetLength > 10 && targetLength < totalLength - 2 && !reduceQuery.matches ? "0.8" : "0";

        if (tipGroup) {
          if (targetLength > 6 && targetLength < totalLength - 2 && !reduceQuery.matches) {
            const tipPt = streamPath.getPointAtLength(targetLength);
            const prevPt = streamPath.getPointAtLength(Math.max(0, targetLength - 4));
            const angle = (Math.atan2(tipPt.y - prevPt.y, tipPt.x - prevPt.x) * 180) / Math.PI;
            tipGroup.setAttribute(
              "transform",
              `translate(${tipPt.x.toFixed(1)}, ${tipPt.y.toFixed(1)}) rotate(${angle.toFixed(1)})`
            );
            tipGroup.style.opacity = "1";
            if (tipScale) {
              const stretchX = 1 + velMagnitude * 0.68;
              const stretchY = 1 - velMagnitude * 0.22;
              tipScale.setAttribute(
                "transform",
                `scale(${stretchX.toFixed(2)}, ${stretchY.toFixed(2)})`
              );
            }
          } else {
            tipGroup.style.opacity = "0";
          }
        }

        milestoneItemRefs.current.forEach((itemEl, idx) => {
          const rect = milestoneRects[idx];
          if (!itemEl || !rect) return;
          const mLen = milestoneLengths[idx] ?? 0;

          let state = milestoneStateRef.current[idx] || {
            stage: "idle",
            entered: false,
            contacted: false,
          };

          if (reduceQuery.matches) {
            state = { stage: "settled", entered: true, contacted: true };
          } else {
            const leftCompletely = rect.bottom < -40 || rect.top > vh + 40;
            if (leftCompletely) {
              state = { stage: "idle", entered: false, contacted: false };
            } else {
              const isSettled = targetLength >= mLen + 36 || rect.top <= vh * 0.5;
              const isContact = targetLength >= mLen - 16 || rect.top <= vh * 0.72;
              const isApproach = targetLength >= mLen - 105 || rect.top <= vh * 0.88;
              const shouldEnter = targetLength >= mLen - 34 || rect.top <= vh * 0.82;

              if (isSettled) state.stage = "settled";
              else if (isContact) state.stage = "contact";
              else if (isApproach) state.stage = "approach";
              else state.stage = "idle";

              if (isContact) state.contacted = true;
              if (shouldEnter) state.entered = true;
            }
          }

          milestoneStateRef.current[idx] = state;
          itemEl.setAttribute("data-stage", state.stage);
          itemEl.setAttribute("data-entered", state.entered ? "true" : "false");
          itemEl.setAttribute("data-contacted", state.contacted ? "true" : "false");
        });
      }

      if (chEl && chRect) {
        const chLeftCompletely = chRect.bottom < -60 || chRect.top > vh + 60;
        if (reduceQuery.matches || chRect.top <= vh * 0.86) {
          chEl.setAttribute("data-ch-revealed", "true");
        } else if (chLeftCompletely) {
          chEl.setAttribute("data-ch-revealed", "false");
        }

        if (!reduceQuery.matches) {
          const progress = clamp((vh - chRect.top) / (vh + chRect.height), 0, 1);
          if (chapterArtRef.current) {
            const midRange = isMobile ? 14 : 42;
            const py = (progress - 0.5) * -midRange;
            chapterArtRef.current.style.transform = `translate3d(0, ${py.toFixed(1)}px, 0)`;
          }
          if (chapterPropsRef.current) {
            const fgRange = isMobile ? 18 : 58;
            const fy = (progress - 0.5) * -fgRange;
            chapterPropsRef.current.style.transform = `translate3d(0, ${fy.toFixed(1)}px, 0)`;
          }
        }

        const chVis = reduceQuery.matches ? 1 : clamp((vh * 0.94 - chRect.top) / (vh * 0.45));
        chEl.style.setProperty("--ch-reveal", chVis.toFixed(3));
      }

      if (inView && Math.abs(smoothedVelocity) > 0.008 && !reduceQuery.matches) {
        rafId = window.requestAnimationFrame(updateFrame);
      } else {
        lastTime = null;
      }
    };

    const requestTick = () => {
      if (rafId === null && inView) {
        rafId = window.requestAnimationFrame(updateFrame);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        inView = Boolean(entries[0]?.isIntersecting);
        section.setAttribute("data-in-view", inView ? "true" : "false");
        if (inView) {
          lastScrollY = window.scrollY;
          requestTick();
        } else if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
          lastTime = null;
        }
      },
      { rootMargin: "220px 0px" }
    );
    observer.observe(section);

    const onScroll = () => {
      if (inView) requestTick();
    };
    const onResize = () => {
      measureGeometry();
      requestTick();
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    reduceQuery.addEventListener("change", requestTick);

    syncScrollRef.current = () => updateFrame(performance.now());
    inView = true;
    measureGeometry();
    updateFrame(performance.now());
    inView =
      section.getBoundingClientRect().top < window.innerHeight + 220 &&
      section.getBoundingClientRect().bottom > -220;
    section.setAttribute("data-in-view", inView ? "true" : "false");

    return () => {
      syncScrollRef.current = null;
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      reduceQuery.removeEventListener("change", requestTick);
    };
  }, [measureGeometry]);

  const selectDay = useCallback(
    (dayNumber) => {
      if (dayNumber === activeDay) return;
      setExpandedIds(new Set());
      setActiveDay(dayNumber);

      // If user scrolled down inside the current day, gently bring the stage top into view
      const stage = stageRef.current;
      if (stage) {
        const rect = stage.getBoundingClientRect();
        if (rect.top < -24) {
          const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
          const targetTop = Math.max(0, rect.top + window.scrollY - 24);
          window.scrollTo({
            top: targetTop,
            behavior: reduce ? "auto" : "smooth",
          });
        }
      }
    },
    [activeDay]
  );

  const fontVars = `${yujiBoku.variable} ${shipporiB1.variable} ${spaceGrotesk.variable} ${notoSerifJp.variable}`;

  return (
    <section
      ref={sectionRef}
      className={`electrothon-journey run-of-show ${fontVars}`}
      id="run-of-show"
      aria-labelledby="run-of-show-title"
      data-in-view="false"
    >
      <div className="ros-mist-bridge" aria-hidden="true" />

      <header className="ros-entrance" ref={headerRef}>
        <div className="ros-entrance-mountains" ref={entranceMtnRef} aria-hidden="true">
          <EntranceMountainsLayer className="ros-entrance-mtn-svg" />
        </div>

        <div className="ros-entrance-mist" aria-hidden="true" />

        <div className="ros-header-inner">
          <div className="ros-title-lockup">
            <h2 id="run-of-show-title" className="ros-title">
              TIMELINE
            </h2>
            <HankoSeal className="ros-hanko-seal" label="進行" sub="九" />
          </div>

          <p className="ros-jp-subtitle" lang="ja">
            進行予定
          </p>

          <DryBrushStroke className="ros-dry-brush" />

          <p className="ros-lead">
            Forty-eight hours etched across mist, moonlit pines, and dawn.
          </p>
        </div>
      </header>

      <div className="ros-stage" ref={stageRef}>
        <nav className="ros-day-nav" aria-label="Run of Show day selector" role="tablist">
          <div className="ros-day-nav-rail">
            <span className="ros-day-thread" aria-hidden="true" />
            {RUN_OF_SHOW_CHAPTERS.map((chapter) => {
              const isActive = activeDay === chapter.dayNumber;
              return (
                <button
                  key={chapter.id}
                  type="button"
                  role="tab"
                  className="ros-day-bookmark"
                  data-active={isActive ? "true" : "false"}
                  aria-selected={isActive}
                  aria-controls={chapter.id}
                  onClick={() => selectDay(chapter.dayNumber)}
                >
                  <span className="ros-bookmark-node" aria-hidden="true">
                    <span className="ros-bookmark-diamond" />
                  </span>
                  <span className="ros-bookmark-body">
                    {isActive && <VermilionBrushStroke className="ros-vermilion-brush" />}
                    <span className="ros-bookmark-top">
                      <span className="ros-day-num">{chapter.dayLabel}</span>
                      <span className="ros-day-kanji" lang="ja">
                        {chapter.kanjiDay}
                      </span>
                    </span>
                    <span className="ros-day-name">{chapter.title}</span>
                    <time className="ros-day-date" dateTime={chapter.isoDate}>
                      {chapter.shortDateLabel}
                    </time>
                  </span>
                </button>
              );
            })}
          </div>
        </nav>

        <div className="ros-maple-layer" aria-hidden="true">
          <div className="ros-maple-vel-layer" ref={mapleVelRef}>
            {MAPLE_LEAVES.map((leaf) => (
              <span
                key={leaf.id}
                className={`ros-maple-leaf ${leaf.mobile ? "ros-maple-mobile" : ""}`}
                style={{
                  "--ml-x": leaf.x,
                  "--ml-y": leaf.y,
                  "--ml-size": `${leaf.size}px`,
                  "--ml-scale": leaf.scale,
                  "--ml-alpha": leaf.alpha,
                  "--ml-dur": leaf.dur,
                  "--ml-delay": leaf.delay,
                  "--ml-dx": leaf.driftX,
                  "--ml-dy": leaf.driftY,
                  "--ml-rot": leaf.rot,
                }}
              >
                <MapleLeafSvg className="ros-maple-svg" />
              </span>
            ))}
          </div>
        </div>

        <div className="ros-low-mist-wrap" aria-hidden="true">
          <div className="ros-low-mist" ref={lowMistRef} />
        </div>

        {/* Single-Day Timeline Canvas */}
        <div className="ros-timeline-canvas" ref={canvasRef}>
          <svg
            ref={svgRef}
            className="ros-stream-svg"
            aria-hidden="true"
            focusable="false"
          >
            <defs>
              <linearGradient id="rosMoonInkStroke" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#8CA5B4" stopOpacity="0.62" />
                <stop offset="28%" stopColor="#8CA5B4" stopOpacity="0.92" />
                <stop offset="56%" stopColor="#7C96A6" stopOpacity="0.68" />
                <stop offset="82%" stopColor="#8CA5B4" stopOpacity="0.94" />
                <stop offset="100%" stopColor="#BDCDD3" stopOpacity="0.82" />
              </linearGradient>
              <linearGradient id="rosMoonTrail" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#8CA5B4" stopOpacity="0" />
                <stop offset="65%" stopColor="#8CA5B4" stopOpacity="0.48" />
                <stop offset="100%" stopColor="#BDCDD3" stopOpacity="0.92" />
              </linearGradient>
              <linearGradient id="rosMoonRipple" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#8CA5B4" stopOpacity="0" />
                <stop offset="62%" stopColor="#BDCDD3" stopOpacity="0.72" />
                <stop offset="100%" stopColor="#ECE9E0" stopOpacity="0.88" />
              </linearGradient>
            </defs>

            <path ref={basePathRef} className="ros-path-inactive" d="" />
            <path ref={streamPathRef} className="ros-path-active" d="" />
            <path ref={trailPathRef} className="ros-path-trail" d="" />
            <path ref={ripplePathRef} className="ros-path-ripple" d="" />

            <g ref={tipGroupRef} className="ros-stream-tip" style={{ opacity: 0 }}>
              <g ref={tipScaleRef}>
                <path
                  d="M-5 -2 C-1.2 -3, 3.6 -1.5, 5.5 0 C3.6 1.5, -1.2 3, -5 2 C-3.2 0.8, -3.2 -0.8, -5 -2 Z"
                  className="ros-tip-ink"
                />
              </g>
            </g>
          </svg>

          <div
            key={activeChapter.id}
            id={activeChapter.id}
            role="tabpanel"
            aria-label={`${activeChapter.dayLabel} — ${activeChapter.title}`}
            className={`ros-chapter ros-chapter-${activeChapterIndex + 1} ros-chapter-active`}
            data-ch-revealed="false"
            ref={activeChapterRef}
          >
            <div className="ros-chapter-backdrop" aria-hidden="true">
              <div className="ros-chapter-art-wrap" ref={chapterArtRef}>
                <Image
                  src={activeChapter.artworkSrc}
                  alt=""
                  fill
                  sizes="100vw"
                  className="ros-chapter-art"
                  priority={false}
                />
              </div>
              <div className="ros-chapter-veil" />
              <div className="ros-chapter-mist-sweep" />

              <div className="ros-scene-props-wrap" ref={chapterPropsRef}>
                {activeChapterIndex === 0 && (
                  <div className="ros-scene-props ros-props-arrival">
                    <VillageRooftopsSvg className="ros-prop ros-prop-rooftops" />
                    <TravellingSamuraiSvg className="ros-prop ros-prop-samurai-travel" />
                  </div>
                )}

                {activeChapterIndex === 1 && (
                  <div className="ros-scene-props ros-props-trials">
                    <MoonCloudsSvg className="ros-prop ros-prop-moon" />
                    <PagodaAndPinesSvg className="ros-prop ros-prop-pagoda" />
                    <StoneLanternSvg className="ros-prop ros-prop-lantern-left" />
                    <StoneLanternSvg className="ros-prop ros-prop-lantern-right" />
                    <div className="ros-ember-field">
                      {CHAPTER_EMBERS.map((ember) => (
                        <span
                          key={ember.id}
                          className="ros-ember"
                          style={{
                            "--em-x": ember.x,
                            "--em-y": ember.y,
                            "--em-size": `${ember.size}px`,
                            "--em-dur": ember.dur,
                            "--em-delay": ember.delay,
                            "--em-drift": ember.drift,
                          }}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {activeChapterIndex === 2 && (
                  <div className="ros-scene-props ros-props-ascent">
                    <SunriseCastleSvg className="ros-prop ros-prop-sunrise-castle" />
                    <SummitSamuraiSvg className="ros-prop ros-prop-samurai-summit" />
                  </div>
                )}
              </div>
            </div>

            <div className="ros-chapter-header">
              <span className="ros-chapter-tag">
                {activeChapter.chapterTag} ·{" "}
                <time dateTime={activeChapter.isoDate}>{activeChapter.dateLabel}</time>
              </span>
              <h3 className="ros-chapter-title">{activeChapter.title}</h3>
              <p className="ros-chapter-jp" lang="ja">
                {activeChapter.japaneseSubtitle}
              </p>
              <DryBrushStroke className="ros-chapter-brush" />
            </div>

            <ol className="ros-events-list">
              {activeChapter.events.map((evt, idx) => {
                const hasDetails = Boolean(evt.description || evt.note);
                const isExpanded = hasDetails && expandedIds.has(evt.id);

                return (
                  <li
                    key={evt.id}
                    className={`ros-milestone ros-side-${evt.side}`}
                    style={{ "--ros-offset-y": `${evt.offsetY}px` }}
                    data-expanded={isExpanded ? "true" : "false"}
                    data-stage="idle"
                    data-entered="false"
                    data-contacted="false"
                    ref={(el) => {
                      milestoneItemRefs.current[idx] = el;
                    }}
                  >
                    <button
                      type="button"
                      className="ros-milestone-anchor"
                      aria-label={
                        hasDetails
                          ? `${evt.title} at ${evt.time} — ${isExpanded ? "collapse" : "expand"} details`
                          : `${evt.title} at ${evt.time}`
                      }
                      aria-expanded={hasDetails ? isExpanded : undefined}
                      onClick={hasDetails ? () => toggleEvent(evt.id) : undefined}
                      ref={(el) => {
                        milestoneAnchorRefs.current[idx] = el;
                      }}
                    >
                      <span className="ros-milestone-ripple" aria-hidden="true" />
                      <EnsoBrushCircle className="ros-enso-ring" />
                      <span className="ros-milestone-core">
                        <KamonMilestoneGlyph motif={evt.crest} className="ros-kamon-glyph" />
                      </span>
                    </button>

                    <span className="ros-connector-wrap" aria-hidden="true">
                      <svg className="ros-connector-svg" viewBox="0 0 60 8" preserveAspectRatio="none">
                        <path
                          d="M1 4.2 C18 3.2, 40 4.8, 59 4"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          fill="none"
                        />
                      </svg>
                    </span>

                    <article
                      className="ros-event-plate"
                      onPointerEnter={handleCardPointerEnter}
                    >
                      <button
                        type="button"
                        className="ros-event-trigger"
                        aria-expanded={hasDetails ? isExpanded : undefined}
                        aria-controls={hasDetails ? `${evt.id}-panel` : undefined}
                        onClick={hasDetails ? () => toggleEvent(evt.id) : undefined}
                      >
                        <span className="ros-washi-grain" aria-hidden="true" />
                        <span className="ros-ink-diffusion" aria-hidden="true" />
                        <LacquerCornerPattern
                          pattern={evt.pattern}
                          className="ros-card-pattern"
                        />
                        <EventWatermarkArtwork
                          motif={evt.crest}
                          className="ros-card-watermark"
                        />

                        <div className="ros-event-top">
                          <time className="ros-event-time">{evt.time}</time>
                          {evt.category && <span className="ros-event-cat">{evt.category}</span>}
                        </div>

                        <div className="ros-event-main">
                          <h4 className="ros-event-title">{evt.title}</h4>
                          {hasDetails && (
                            <span className="ros-event-indicator" aria-hidden="true">
                              <span className="ros-ind-bar ros-ind-h" />
                              <span className="ros-ind-bar ros-ind-v" />
                            </span>
                          )}
                        </div>

                        {evt.venue && (
                          <p className="ros-event-venue">
                            <ShrineLocationIcon className="ros-venue-icon" />
                            <span>{evt.venue}</span>
                          </p>
                        )}
                      </button>

                      {hasDetails && (
                        <div
                          id={`${evt.id}-panel`}
                          className="ros-event-scroll"
                          aria-hidden={!isExpanded}
                        >
                          <div className="ros-event-scroll-inner">
                            <div className="ros-scroll-content">
                              {evt.description && <p className="ros-scroll-desc">{evt.description}</p>}
                              {evt.note && (
                                <p className="ros-scroll-note">
                                  <span className="ros-note-seal" aria-hidden="true">
                                    記
                                  </span>
                                  <span>{evt.note}</span>
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      )}
                    </article>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
