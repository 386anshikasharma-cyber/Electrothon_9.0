import optimizedManifest from "./eventsGalleryManifest.json";

const COLUMN_CONFIG = [
  { id: "col-1", direction: -1, parallaxMultiplier: 0.95, idleSpeed: 15 },
  { id: "col-2", direction: 1, parallaxMultiplier: 1.2, idleSpeed: 19 },
  { id: "col-3", direction: -1, parallaxMultiplier: 1.05, idleSpeed: 16 },
  { id: "col-4", direction: 1, parallaxMultiplier: 1.3, idleSpeed: 20 },
];

// Fallback SVG placeholders used only when public/events/optimized/ has no images yet.
const FALLBACK_PLACEHOLDERS = [
  [
    { id: "p-01", src: "/images/gallery/placeholder-01.svg", alt: "Electrothon event photograph placeholder 01" },
    { id: "p-02", src: "/images/gallery/placeholder-02.svg", alt: "Electrothon event photograph placeholder 02" },
    { id: "p-03", src: "/images/gallery/placeholder-03.svg", alt: "Electrothon event photograph placeholder 03" },
    { id: "p-04", src: "/images/gallery/placeholder-04.svg", alt: "Electrothon event photograph placeholder 04" },
    { id: "p-05", src: "/images/gallery/placeholder-05.svg", alt: "Electrothon event photograph placeholder 05" },
    { id: "p-06", src: "/images/gallery/placeholder-06.svg", alt: "Electrothon event photograph placeholder 06" },
    { id: "p-07", src: "/images/gallery/placeholder-07.svg", alt: "Electrothon event photograph placeholder 07" },
  ],
  [
    { id: "p-08", src: "/images/gallery/placeholder-08.svg", alt: "Electrothon event photograph placeholder 08" },
    { id: "p-09", src: "/images/gallery/placeholder-09.svg", alt: "Electrothon event photograph placeholder 09" },
    { id: "p-10", src: "/images/gallery/placeholder-10.svg", alt: "Electrothon event photograph placeholder 10" },
    { id: "p-11", src: "/images/gallery/placeholder-11.svg", alt: "Electrothon event photograph placeholder 11" },
    { id: "p-12", src: "/images/gallery/placeholder-12.svg", alt: "Electrothon event photograph placeholder 12" },
    { id: "p-13", src: "/images/gallery/placeholder-13.svg", alt: "Electrothon event photograph placeholder 13" },
    { id: "p-14", src: "/images/gallery/placeholder-14.svg", alt: "Electrothon event photograph placeholder 14" },
  ],
  [
    { id: "p-15", src: "/images/gallery/placeholder-15.svg", alt: "Electrothon event photograph placeholder 15" },
    { id: "p-16", src: "/images/gallery/placeholder-16.svg", alt: "Electrothon event photograph placeholder 16" },
    { id: "p-17", src: "/images/gallery/placeholder-17.svg", alt: "Electrothon event photograph placeholder 17" },
    { id: "p-18", src: "/images/gallery/placeholder-18.svg", alt: "Electrothon event photograph placeholder 18" },
    { id: "p-19", src: "/images/gallery/placeholder-19.svg", alt: "Electrothon event photograph placeholder 19" },
    { id: "p-20", src: "/images/gallery/placeholder-20.svg", alt: "Electrothon event photograph placeholder 20" },
    { id: "p-21", src: "/images/gallery/placeholder-21.svg", alt: "Electrothon event photograph placeholder 21" },
  ],
  [
    { id: "p-22", src: "/images/gallery/placeholder-22.svg", alt: "Electrothon event photograph placeholder 22" },
    { id: "p-23", src: "/images/gallery/placeholder-23.svg", alt: "Electrothon event photograph placeholder 23" },
    { id: "p-24", src: "/images/gallery/placeholder-24.svg", alt: "Electrothon event photograph placeholder 24" },
    { id: "p-25", src: "/images/gallery/placeholder-25.svg", alt: "Electrothon event photograph placeholder 25" },
    { id: "p-26", src: "/images/gallery/placeholder-26.svg", alt: "Electrothon event photograph placeholder 26" },
    { id: "p-27", src: "/images/gallery/placeholder-27.svg", alt: "Electrothon event photograph placeholder 27" },
    { id: "p-28", src: "/images/gallery/placeholder-28.svg", alt: "Electrothon event photograph placeholder 28" },
  ],
];

function buildGalleryColumns() {
  if (!Array.isArray(optimizedManifest) || optimizedManifest.length === 0) {
    return COLUMN_CONFIG.map((col, idx) => ({
      ...col,
      items: FALLBACK_PLACEHOLDERS[idx],
    }));
  }

  const buckets = COLUMN_CONFIG.map(() => []);
  optimizedManifest.forEach((item, index) => {
    buckets[index % COLUMN_CONFIG.length].push(item);
  });

  return COLUMN_CONFIG.map((col, idx) => ({
    ...col,
    items: buckets[idx].length > 0 ? buckets[idx] : [optimizedManifest[idx % optimizedManifest.length]],
  }));
}

export const GALLERY_COLUMNS = buildGalleryColumns();
