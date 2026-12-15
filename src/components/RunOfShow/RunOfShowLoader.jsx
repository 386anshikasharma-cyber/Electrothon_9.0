"use client";
import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";

const RunOfShow = dynamic(() => import("./RunOfShow"), { ssr: false });

export default function RunOfShowLoader() {
  const containerRef = useRef(null);
  const [shouldLoad, setShouldLoad] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || shouldLoad) return;

    if (typeof IntersectionObserver === "undefined") {
      setShouldLoad(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldLoad(true);
          observer.disconnect();
        }
      },
      { rootMargin: "150px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [shouldLoad]);

  return (
    <div ref={containerRef} style={{ minHeight: shouldLoad ? undefined : "60vh" }}>
      {shouldLoad ? <RunOfShow /> : null}
    </div>
  );
}
