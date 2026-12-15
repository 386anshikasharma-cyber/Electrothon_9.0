"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { IBM_Plex_Mono, Noto_Serif_JP, Shippori_Mincho, Yuji_Syuku } from "next/font/google";
import { playKatanaSlash } from "./katanaAudio";
import "./assorted-prizes.css";

const notoSerifJp = Noto_Serif_JP({ subsets: ["latin"], weight: ["700", "900"], variable: "--font-noto-serif-jp", display: "swap" });
const shippori = Shippori_Mincho({ subsets: ["latin"], weight: ["600", "800"], variable: "--font-shippori", display: "swap" });
const yuji = Yuji_Syuku({ subsets: ["latin"], weight: "400", variable: "--font-yuji", display: "swap" });
const ibmMono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["500", "700"], variable: "--font-ibm-mono", display: "swap" });

const DOSSIERS = [
  {
    tier: "CHAMPION", sealedKanji: "極", sealedSub: "第一席 · 1ST PRIZE DOSSIER", verticalSide: "ハッカソン最優秀賞",
    kanji: "優勝", title: "CHAMPION", sub: "FIRST PLACE OVERALL", slamSub: "CHAMPION · 1ST PLACE OVERALL",
    hanko: "極上", verticalTag: "第一席", cash: "$5,000 / ¥750,000", doubleSlash: true,
    bounties: [
      ["Hardware Arsenal", "Custom Pro Workstation + Spatial VR Dev Kit"],
      ["Sponsor Bounty", "$10,000 Cloud GPU Credits & Fast-Track Partner Demo"],
      ["Title Honor", "Hand-Carved Hinoki Wood Champion Plaque"],
    ],
  },
  {
    tier: "RUNNER_UP", sealedKanji: "弐", sealedSub: "第二席 · 2ND PRIZE DOSSIER", verticalSide: "ハッカソン準優勝",
    kanji: "準優勝", title: "RUNNER-UP", sub: "SECOND PLACE OVERALL", slamSub: "RUNNER-UP · 2ND PLACE OVERALL",
    hanko: "特選", verticalTag: "第二席", cash: "$2,500 / ¥375,000", doubleSlash: false,
    bounties: [
      ["Hardware Arsenal", "Studio Reference Headphones + Custom Mechanical Keyboard"],
      ["Sponsor Bounty", "$5,000 Cloud Credits & 1-on-1 Architecture Mentorship"],
      ["Title Honor", "Silver-Inlaid Sumi Scroll Certificate"],
    ],
  },
  {
    tier: "THIRD", sealedKanji: "参", sealedSub: "第三席 · 3RD PRIZE DOSSIER", verticalSide: "ハッカソン敢闘賞",
    kanji: "三位", title: "THIRD PLACE", sub: "TECHNICAL EXCELLENCE", slamSub: "THIRD PLACE · TECHNICAL EXCELLENCE",
    hanko: "入賞", verticalTag: "第三席", cash: "$1,000 / ¥150,000", doubleSlash: false,
    bounties: [
      ["Hardware Arsenal", "Smart Wearable + High-Speed 2TB Portable NVMe SSD"],
      ["Sponsor Bounty", "$2,000 API Credits & Pro Developer Licenses (1 Year)"],
      ["Title Honor", "Official Bronze Patriarch Commendation"],
    ],
  },
  {
    tier: "TRACK", sealedKanji: "特", sealedSub: "特別席 · TRACK BOUNTY DOSSIER", verticalSide: "部門別特別賞",
    kanji: "特別賞", title: "TRACK BOUNTY", sub: "CATEGORY SPECIALISTS", slamSub: "TRACK BOUNTY · CATEGORY SPECIALISTS",
    hanko: "特別", verticalTag: "特別席", cash: "$750 / ¥110,000", doubleSlash: false,
    bounties: [
      ["Hardware Arsenal", "Retro Handheld Console + Limited Artisan Keycap Set"],
      ["Sponsor Bounty", "Partner Discord Role & Exclusive Hackathon Swag Box"],
      ["Title Honor", "Best Design, Best AI, & Best Craftsmanship Seals"],
    ],
  },
];

export default function AssortedPrizes() {
  const [unlocked, setUnlocked] = useState(() => new Set());
  const [autoScroll, setAutoScroll] = useState(true);
  const [slam, setSlam] = useState({ active: false, key: 0, verticalTag: "賞金首", kanji: "優勝", subtitle: "CHAMPION · FIRST PLACE" });

  const cardRefs = useRef(new Map());
  const unlockedRef = useRef(unlocked);
  const autoScrollRef = useRef(autoScroll);
  const slammingRef = useRef(false);
  const queueRef = useRef([]);
  const timersRef = useRef({ shake: null, end: null, queue: null });

  useEffect(() => { unlockedRef.current = unlocked; }, [unlocked]);
  useEffect(() => { autoScrollRef.current = autoScroll; }, [autoScroll]);

  const clearSlamTimers = useCallback(() => {
    clearTimeout(timersRef.current.shake);
    clearTimeout(timersRef.current.end);
    clearTimeout(timersRef.current.queue);
    timersRef.current.queue = null;
    document.body.classList.remove("freeze-grayscale", "impact-shake");
  }, []);

  const triggerSlam = useCallback((tier, forceReplay = false) => {
    const data = DOSSIERS.find((d) => d.tier === tier) || DOSSIERS[0];
    if (!forceReplay && unlockedRef.current.has(data.tier)) return;
    if (slammingRef.current) return;
    slammingRef.current = true;

    setSlam((prev) => ({ active: true, key: prev.key + 1, verticalTag: data.verticalTag, kanji: data.kanji, subtitle: data.slamSub }));
    document.body.classList.add("freeze-grayscale", "impact-shake");
    playKatanaSlash(data.doubleSlash);

    timersRef.current.shake = setTimeout(() => document.body.classList.remove("impact-shake"), 380);
    timersRef.current.end = setTimeout(() => {
      setUnlocked((prev) => { const next = new Set(prev); next.add(data.tier); return next; });
      document.body.classList.remove("freeze-grayscale");
      setSlam((prev) => ({ ...prev, active: false }));
      slammingRef.current = false;
    }, 1050);
  }, []);

  useEffect(() => {
    const processQueue = () => {
      if (!queueRef.current.length) { timersRef.current.queue = null; return; }
      const tier = queueRef.current.shift();
      if (tier && !unlockedRef.current.has(tier) && !slammingRef.current) triggerSlam(tier, false);
      timersRef.current.queue = setTimeout(processQueue, 1250);
    };

    const observer = new IntersectionObserver((entries) => {
      if (!autoScrollRef.current) return;
      for (const entry of entries) {
        const tier = entry.target.getAttribute("data-tier");
        if (entry.isIntersecting && tier && !unlockedRef.current.has(tier) && !queueRef.current.includes(tier)) {
          queueRef.current.push(tier);
        }
      }
      if (queueRef.current.length && !timersRef.current.queue) {
        timersRef.current.queue = setTimeout(processQueue, 350);
      }
    }, { threshold: 0.65 });

    cardRefs.current.forEach((el) => el && observer.observe(el));
    return () => { observer.disconnect(); clearSlamTimers(); };
  }, [clearSlamTimers, triggerSlam]);

  const handleResetAll = () => {
    queueRef.current.length = 0;
    clearTimeout(timersRef.current.queue);
    timersRef.current.queue = null;
    setUnlocked(new Set());
  };

  return (
    <section
      id="assorted-prizes"
      aria-labelledby="bounty-archives-heading"
      className={`bounty-archives ${notoSerifJp.variable} ${shippori.variable} ${yuji.variable} ${ibmMono.variable}`}
    >
      <svg width="0" height="0" style={{ position: "absolute", pointerEvents: "none" }} aria-hidden="true">
        <defs>
          <filter id="sumi-brush-roughness" x="-15%" y="-15%" width="130%" height="130%">
            <feTurbulence type="fractalNoise" baseFrequency="0.065" numOctaves="4" seed="8" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="4.8" xChannelSelector="R" yChannelSelector="G" />
          </filter>
          <filter id="washi-paper-fiber" x="0%" y="0%" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="5" seed="14" result="paperNoise" />
            <feDiffuseLighting in="paperNoise" lightingColor="#f5efe3" surfaceScale="1.3" result="litPaper">
              <feDistantLight azimuth="45" elevation="65" />
            </feDiffuseLighting>
            <feBlend mode="multiply" in="SourceGraphic" in2="litPaper" />
          </filter>
        </defs>
      </svg>

      <div className="bounty-backdrop-wrap" aria-hidden="true">
        <div className="kamurocho-backdrop" />
        <div className="asanoha-pattern-overlay" />
        <div className="film-grain-overlay" />
      </div>

      <header className="dossier-header">
        <div className="chapter-stamp">
          <div className="chapter-kicker-row">
            <span className="chapter-jp">最終章 · 賞金首御披露目</span>
            <span className="chapter-romaji">FINAL CHAPTER // BOUNTY DOSSIERS</span>
          </div>
          <h1 id="bounty-archives-heading">HACKATHON PRIZE ARCHIVES</h1>
        </div>
        <div className="header-actions">
          <label className="auto-scroll-toggle" title="Automatically trigger Boss Slam when scrolling cards into view">
            <input type="checkbox" id="scrollTriggerToggle" checked={autoScroll} onChange={(e) => setAutoScroll(e.target.checked)} />
            <span>AUTO-SLAM ON SCROLL</span>
          </label>
          <button type="button" className="reset-all-btn" id="resetAllBtn" onClick={handleResetAll}>SEAL ALL · 再封印</button>
        </div>
      </header>

      <div className="bounty-grid" id="bountyGrid">
        {DOSSIERS.map((d) => {
          const isUnlocked = unlocked.has(d.tier);
          return (
            <article
              key={d.tier}
              ref={(el) => (el ? cardRefs.current.set(d.tier, el) : cardRefs.current.delete(d.tier))}
              className={`bounty-card ${isUnlocked ? "unlocked" : "locked"}`}
              data-tier={d.tier}
            >
              <div className="card-monochrome-cover" onClick={() => triggerSlam(d.tier, false)}>
                <div className="kamon-watermark" aria-hidden="true">❖</div>
                <div className="sealed-crest">
                  <span className="sealed-kanji">{d.sealedKanji}</span>
                  <span className="sealed-sub">{d.sealedSub}</span>
                </div>
                <button type="button" className="break-seal-btn">BREAK SEAL · 封印解除</button>
              </div>

              <div className="card-revealed-content">
                <div className="vertical-side-note" aria-hidden="true">{d.verticalSide}</div>
                <div className="revealed-top">
                  <div className="brush-title-lockup">
                    <span className="kanji-hero">{d.kanji}</span>
                    <div className="english-sub"><strong>{d.title}</strong><span>{d.sub}</span></div>
                  </div>
                  <span className="hanko-mark">{d.hanko}</span>
                </div>
                <div className="sumi-divider" />
                <div className="cash-bounty-row">
                  <span className="bounty-label">CASH BOUNTY · 賞金額</span>
                  <strong className="bounty-figure">{d.cash}</strong>
                </div>
                <ul className="sponsor-bounty-list">
                  {d.bounties.map(([label, desc]) => (
                    <li key={label}><strong>{label}:</strong> {desc}</li>
                  ))}
                </ul>
                <button type="button" className="replay-slam-btn" onClick={(e) => { e.stopPropagation(); triggerSlam(d.tier, true); }}>
                  REPLAY TITLE SLAM · 再演
                </button>
              </div>
            </article>
          );
        })}
      </div>

      <div className={`slam-overlay${slam.active ? " active" : ""}`} id="slamOverlay" aria-hidden="true">
        <svg key={`ink-${slam.key}`} className="ink-splatter-svg" viewBox="0 0 640 340" xmlns="http://www.w3.org/2000/svg">
          <path d="M98,162 C125,68 265,42 360,76 C450,38 545,98 522,182 C552,245 450,298 345,266 C245,302 118,266 98,162 Z" fill="#141210" opacity="0.94" />
          <circle cx="68" cy="110" r="13" fill="#141210" />
          <circle cx="555" cy="224" r="17" fill="#141210" />
          <circle cx="512" cy="64" r="9" fill="#9e221b" />
          <circle cx="132" cy="268" r="11" fill="#9e221b" />
          <path d="M28,172 Q315,140 612,168 Q325,202 28,172 Z" fill="#9e221b" opacity="0.9" />
        </svg>
        <div key={`box-${slam.key}`} className="slam-calligraphy-box" id="slamCalligraphyBox">
          <div className="slam-vertical-tag" id="slamVerticalTag">{slam.verticalTag}</div>
          <div className="slam-kanji" id="slamKanji">{slam.kanji}</div>
          <div className="slam-subtitle" id="slamSubtitle">{slam.subtitle}</div>
          <div className="slam-sound-tag">ドン！</div>
        </div>
      </div>
    </section>
  );
}
