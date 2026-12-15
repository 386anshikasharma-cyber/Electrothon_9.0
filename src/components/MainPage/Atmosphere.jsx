/* eslint-disable @next/next/no-img-element -- raw image elements are texture sources for the existing WebGL renderer. */
"use client";
import { useEffect, useState } from "react";
import shrine from "../../../public/images/forgotten-shrine.webp";
import courtyard from "../../../public/images/temple-courtyard.webp";

export default function Atmosphere() {
  const [courtyardSrc, setCourtyardSrc] = useState(undefined);

  useEffect(() => {
    const loadCourtyard = () => setCourtyardSrc(courtyard.src);
    const id =
      typeof window.requestIdleCallback === "function"
        ? window.requestIdleCallback(loadCourtyard, { timeout: 2500 })
        : window.setTimeout(loadCourtyard, 1500);
    return () => {
      if (typeof window.cancelIdleCallback === "function") {
        window.cancelIdleCallback(id);
      } else {
        window.clearTimeout(id);
      }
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
