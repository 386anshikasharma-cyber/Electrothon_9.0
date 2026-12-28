"use client";

import { useEffect } from "react";
import { assetPath } from "@/lib/assetPath";

const MAX_CLONES = 28;
const SPAWN_DISTANCE_PX = 34;
const SPAWN_COOLDOWN_MS = 85;

export default function FireflyCursor() {
    useEffect(() => {
        const media = window.matchMedia(
            "(hover: hover) and (pointer: fine)"
        );

        if (!media.matches) return;

        const reducedMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;

        const fireflySrc = assetPath("/images/firefly.png");

        const cursor = document.createElement("div");
        cursor.className = "firefly-cursor";

        const img = document.createElement("img");
        img.src = fireflySrc;
        img.alt = "";
        img.draggable = false;

        cursor.appendChild(img);
        document.body.appendChild(cursor);

        document.body.classList.add("firefly-cursor-active");

        let mouseX = 0;
        let mouseY = 0;
        let lastSpawnX = 0;
        let lastSpawnY = 0;
        let lastSpawnTime = 0;
        let hasMoved = false;
        let animationFrame = null;
        let disposed = false;

        const activeClones = new Set();
        const activeTimeouts = new Set();

        const removeClone = (el) => {
            if (!activeClones.has(el)) return;
            activeClones.delete(el);
            el.remove();
        };

        const spawnClone = (x, y, forcedDir = null) => {
            if (reducedMotion || disposed) return;
            if (activeClones.size >= MAX_CLONES) return;

            const clone = document.createElement("div");
            clone.className = "firefly-clone";

            const size = 22 + Math.random() * 20;
            const dir = forcedDir ?? (Math.random() < 0.5 ? -1 : 1); // -1 = left, 1 = right
            const facing = dir < 0 ? 1 : -1; // firefly.png naturally faces left

            const driftX = dir * (55 + Math.random() * 95);
            const driftY = -20 + (Math.random() - 0.5) * 90;
            const sway1 = -dir * (12 + Math.random() * 18);
            const sway2 = dir * (14 + Math.random() * 24);
            const waveY = (Math.random() - 0.5) * 32;
            const tilt = 8 + Math.random() * 10;
            const duration = 1100 + Math.random() * 750;
            const startScale = 0.72 + Math.random() * 0.28;

            clone.style.left = `${x}px`;
            clone.style.top = `${y}px`;
            clone.style.width = `${size}px`;
            clone.style.height = `${size}px`;

            const cloneImg = document.createElement("img");
            cloneImg.src = fireflySrc;
            cloneImg.alt = "";
            cloneImg.draggable = false;
            clone.appendChild(cloneImg);

            document.body.appendChild(clone);
            activeClones.add(clone);

            const anim = clone.animate(
                [
                    {
                        opacity: 0,
                        transform: `translate(-50%, -50%) translate3d(0px, 0px, 0) scale(${startScale * facing}, ${startScale}) rotate(0deg)`,
                    },
                    {
                        opacity: 0.95,
                        offset: 0.14,
                        transform: `translate(-50%, -50%) translate3d(${driftX * 0.18 + sway1}px, ${driftY * 0.15 - 10}px, 0) scale(${facing}, 1) rotate(${-dir * tilt}deg)`,
                    },
                    {
                        opacity: 0.9,
                        offset: 0.45,
                        transform: `translate(-50%, -50%) translate3d(${driftX * 0.5 + sway2}px, ${driftY * 0.45 + waveY}px, 0) scale(${0.92 * facing}, 0.92) rotate(${dir * tilt}deg)`,
                    },
                    {
                        opacity: 0.65,
                        offset: 0.76,
                        transform: `translate(-50%, -50%) translate3d(${driftX * 0.8 + sway1 * 0.6}px, ${driftY * 0.78 - waveY * 0.5}px, 0) scale(${0.7 * facing}, 0.7) rotate(${-dir * (tilt * 0.6)}deg)`,
                    },
                    {
                        opacity: 0,
                        transform: `translate(-50%, -50%) translate3d(${driftX}px, ${driftY}px, 0) scale(${0.38 * facing}, 0.38) rotate(${dir * (tilt * 0.5)}deg)`,
                    },
                ],
                {
                    duration,
                    easing: "cubic-bezier(0.25, 0.46, 0.45, 0.94)",
                    fill: "forwards",
                }
            );

            const timeoutId = setTimeout(() => {
                activeTimeouts.delete(timeoutId);
                removeClone(clone);
            }, duration + 120);
            activeTimeouts.add(timeoutId);

            anim.onfinish = () => {
                clearTimeout(timeoutId);
                activeTimeouts.delete(timeoutId);
                removeClone(clone);
            };
        };

        const moveCursor = (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;

            if (!hasMoved) {
                hasMoved = true;
                lastSpawnX = mouseX;
                lastSpawnY = mouseY;
                cursor.style.opacity = "1";
            } else if (cursor.style.opacity !== "1") {
                cursor.style.opacity = "1";
            }

            if (!animationFrame) {
                animationFrame = requestAnimationFrame(() => {
                    cursor.style.left = `${mouseX}px`;
                    cursor.style.top = `${mouseY}px`;
                    animationFrame = null;
                });
            }

            const now = performance.now();
            const dist = Math.hypot(mouseX - lastSpawnX, mouseY - lastSpawnY);

            if (
                dist >= SPAWN_DISTANCE_PX &&
                now - lastSpawnTime >= SPAWN_COOLDOWN_MS
            ) {
                lastSpawnX = mouseX;
                lastSpawnY = mouseY;
                lastSpawnTime = now;
                spawnClone(mouseX, mouseY);
            }
        };

        const createBurst = (e) => {
            const burst = document.createElement("div");
            burst.className = "firefly-burst";

            burst.style.left = `${e.clientX}px`;
            burst.style.top = `${e.clientY}px`;

            const particleCount = 14;

            for (let i = 0; i < particleCount; i++) {
                const particle = document.createElement("span");
                particle.className = "firefly-particle";

                const angle =
                    (Math.PI * 2 * i) / particleCount + Math.random() * 0.35;

                const distance = 25 + Math.random() * 45;
                const x = Math.cos(angle) * distance;
                const y = Math.sin(angle) * distance;
                const size = 2 + Math.random() * 4;

                particle.style.setProperty("--x", `${x}px`);
                particle.style.setProperty("--y", `${y}px`);
                particle.style.setProperty("--size", `${size}px`);
                particle.style.animationDelay = `${Math.random() * 100}ms`;

                burst.appendChild(particle);
            }

            document.body.appendChild(burst);

            const burstTimeout = setTimeout(() => {
                activeTimeouts.delete(burstTimeout);
                burst.remove();
            }, 850);
            activeTimeouts.add(burstTimeout);

            // Release a pair of duplicate fireflies fluttering left and right on click
            if (!reducedMotion) {
                spawnClone(e.clientX, e.clientY, -1);
                spawnClone(e.clientX, e.clientY, 1);
            }
        };

        const handlePointerLeave = () => {
            cursor.style.opacity = "0";
        };

        const handlePointerEnter = () => {
            cursor.style.opacity = "1";
        };

        window.addEventListener("pointermove", moveCursor);
        window.addEventListener("pointerdown", createBurst);
        document.addEventListener("pointerleave", handlePointerLeave);
        document.addEventListener("pointerenter", handlePointerEnter);

        return () => {
            disposed = true;
            window.removeEventListener("pointermove", moveCursor);
            window.removeEventListener("pointerdown", createBurst);
            document.removeEventListener("pointerleave", handlePointerLeave);
            document.removeEventListener("pointerenter", handlePointerEnter);

            if (animationFrame) {
                cancelAnimationFrame(animationFrame);
            }

            activeTimeouts.forEach((id) => clearTimeout(id));
            activeTimeouts.clear();

            activeClones.forEach((el) => el.remove());
            activeClones.clear();

            cursor.remove();
            document.body.classList.remove("firefly-cursor-active");
        };
    }, []);

    return (
        <style jsx global>{`
      @media (hover: hover) and (pointer: fine) {
        body.firefly-cursor-active,
        body.firefly-cursor-active * {
          cursor: none !important;
        }

        .firefly-cursor {
          position: fixed;
          z-index: 999999;
          width: 60px;
          height: 60px;
          pointer-events: none;
          transform: translate(-50%, -50%);
          opacity: 0;
          transition: opacity 0.2s ease;
          will-change: left, top;
          filter: drop-shadow(0 0 9px rgba(255, 220, 120, 0.8));
        }

        .firefly-cursor img {
          display: block;
          width: 100%;
          height: 100%;
          object-fit: contain;
          user-select: none;
          animation: fireflyFloat 2s ease-in-out infinite;
        }

        .firefly-clone {
          position: fixed;
          z-index: 999997;
          pointer-events: none;
          transform: translate(-50%, -50%);
          will-change: transform, opacity;
          filter: drop-shadow(0 0 7px rgba(255, 220, 120, 0.72));
        }

        .firefly-clone img {
          display: block;
          width: 100%;
          height: 100%;
          object-fit: contain;
          user-select: none;
        }

        @keyframes fireflyFloat {
          0%, 100% {
            transform: translateY(0) rotate(-5deg);
          }
          50% {
            transform: translateY(-4px) rotate(5deg);
          }
        }

        .firefly-burst {
          position: fixed;
          z-index: 999998;
          width: 1px;
          height: 1px;
          pointer-events: none;
        }

        .firefly-particle {
          position: absolute;
          left: 0;
          top: 0;
          width: var(--size);
          height: var(--size);
          border-radius: 50%;
          background: #fff2b0;
          box-shadow:
            0 0 5px #fff0a0,
            0 0 12px rgba(255, 205, 100, 0.9);
          animation: fireflyPoof 650ms ease-out forwards;
        }

        @keyframes fireflyPoof {
          0% {
            opacity: 1;
            transform: translate(0, 0) scale(1);
          }

          65% {
            opacity: 0.9;
          }

          100% {
            opacity: 0;
            transform: translate(var(--x), var(--y)) scale(0);
          }
        }
      }

      @media (prefers-reduced-motion: reduce) {
        .firefly-cursor img {
          animation: none;
        }
      }
    `}</style>
    );
}
