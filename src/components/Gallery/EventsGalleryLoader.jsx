"use client";
import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";

const EventsGallery = dynamic(() => import("./EventsGallery"), { ssr: false });

export default function EventsGalleryLoader() {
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
      { rootMargin: "50px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [shouldLoad]);

  return (
    <div ref={containerRef} style={{ minHeight: shouldLoad ? undefined : "100vh" }}>
      {shouldLoad ? <EventsGallery /> : null}
    </div>
  );
}
