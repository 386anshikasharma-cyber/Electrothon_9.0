/* eslint-disable @next/next/no-img-element -- raw image elements are texture sources for the existing WebGL renderer. */
"use client";
import { useEffect, useState } from "react";
import shrine from "../../../public/images/forgotten-shrine.webp";
import courtyard from "../../../public/images/temple-courtyard.webp";

export default function Atmosphere() {
  const [courtyardSrc, setCourtyardSrc] = useState(undefined);

  useEffect(() => {
    let loaded = false;
    const loadCourtyard = () => {
      if (loaded) return;
      loaded = true;
      setCourtyardSrc(courtyard.src);
    };

    if (window.scrollY > 10) {
      loadCourtyard();
      return;
    }

    const onScroll = () => {
      if (window.scrollY > 10) {
        loadCourtyard();
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    let observer;
    const aboutEl = document.getElementById("about");
    if (aboutEl && typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            loadCourtyard();
            observer.disconnect();
          }
        },
        { rootMargin: "300px" }
      );
      observer.observe(aboutEl);
    }

    return () => {
      window.removeEventListener("scroll", onScroll);
      if (observer) observer.disconnect();
    };
  }, []);

  return (
    <>
      <div className="scene" aria-hidden="true">
        <img id="base" src={shrine.src} alt="" fetchPriority="high" decoding="async" />
        <canvas id="depth" />
        <canvas id="fx" />
      </div>
      <div className="about-scene" id="aboutScene" aria-hidden="true">
        <img id="aboutArt" src={courtyardSrc} alt="" decoding="async" />
        <div className="courtyard-haze" />
        <canvas id="courtyardCanvas" aria-hidden="true" />
      </div>
      <div className="shade" />
      <div className="mist-transition" id="mistTransition" aria-hidden="true" />
    </>
  );
}
