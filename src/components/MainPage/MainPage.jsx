"use client";
import { useEffect, useRef } from "react";
import Navbar from "./Navbar";
import Hero from "./Hero";
import About from "./About";
import Sponsers from '../Sponsors/Sponsors';
import Atmosphere from "./Atmosphere";
import MotionLab from "./MotionLab";
import { makeScope } from "./effects/scope";
import { startShrine } from "./effects/shrine";
import { startTransition } from "./effects/transition";
import { startCourtyard } from "./effects/courtyard";
import "./journey.css";


export default function MainPage() {
  const root = useRef(null);

  const runtime = useRef({
    progress: 0,
    navigate: null,
  });

  useEffect(() => {
    const scope = makeScope(root.current);
    const state = runtime.current;

    state.progress = 0;

    const initEffects = () => {
      try {
        startShrine(scope, state);
        startTransition(scope, state);
        startCourtyard(scope, state);
      } catch (error) {
        console.error(
          "Electrothon renderer initialisation failed",
          error
        );
      }
    };

    const idleId =
      typeof window.requestIdleCallback === "function"
        ? window.requestIdleCallback(initEffects, { timeout: 1200 })
        : window.setTimeout(initEffects, 100);

    return () => {
      if (typeof window.cancelIdleCallback === "function") {
        window.cancelIdleCallback(idleId);
      } else {
        window.clearTimeout(idleId);
      }
      scope.cleanup();
    };
  }, []);

  return (
    <div ref={root} className="electrothon-journey">
      <main className="journey" id="journey">
        <div className="hero" id="hero">
          <span id="home" />

          <Atmosphere />

          <Navbar
            navigate={(end) => runtime.current.navigate?.(end)}
          />

          <Hero />
          <About />
          <MotionLab />
          <Sponsers />
        </div>
      </main>
    </div>
  );
}
