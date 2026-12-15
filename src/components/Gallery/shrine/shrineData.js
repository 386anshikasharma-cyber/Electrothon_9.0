import { publicAsset } from "./publicAsset";

// <optimized-images:start>
export const OPTIMIZED_GALLERY_IMAGES = [
  {
    id: "opt-Screenshot 2026-12-14 234220",
    src: "/events/optimized/Screenshot 2026-12-14 234220.webp",
    alt: "Electrothon event — Screenshot 2026 12 14 234220",
  },
  {
    id: "opt-Screenshot 2026-12-14 234249",
    src: "/events/optimized/Screenshot 2026-12-14 234249.webp",
    alt: "Electrothon event — Screenshot 2026 12 14 234249",
  },
  {
    id: "opt-Screenshot 2026-12-14 234354",
    src: "/events/optimized/Screenshot 2026-12-14 234354.webp",
    alt: "Electrothon event — Screenshot 2026 12 14 234354",
  },
  {
    id: "opt-Screenshot 2026-12-14 234416",
    src: "/events/optimized/Screenshot 2026-12-14 234416.webp",
    alt: "Electrothon event — Screenshot 2026 12 14 234416",
  },
  {
    id: "opt-Screenshot 2026-12-14 234433",
    src: "/events/optimized/Screenshot 2026-12-14 234433.webp",
    alt: "Electrothon event — Screenshot 2026 12 14 234433",
  },
  {
    id: "opt-Screenshot 2026-12-14 234501",
    src: "/events/optimized/Screenshot 2026-12-14 234501.webp",
    alt: "Electrothon event — Screenshot 2026 12 14 234501",
  },
  {
    id: "opt-Screenshot 2026-12-14 234510",
    src: "/events/optimized/Screenshot 2026-12-14 234510.webp",
    alt: "Electrothon event — Screenshot 2026 12 14 234510",
  },
  {
    id: "opt-Screenshot 2026-12-14 234519",
    src: "/events/optimized/Screenshot 2026-12-14 234519.webp",
    alt: "Electrothon event — Screenshot 2026 12 14 234519",
  },
  {
    id: "opt-Screenshot 2026-12-14 234526",
    src: "/events/optimized/Screenshot 2026-12-14 234526.webp",
    alt: "Electrothon event — Screenshot 2026 12 14 234526",
  },
  {
    id: "opt-Screenshot 2026-12-14 234534",
    src: "/events/optimized/Screenshot 2026-12-14 234534.webp",
    alt: "Electrothon event — Screenshot 2026 12 14 234534",
  },
  {
    id: "opt-Screenshot 2026-12-14 234547",
    src: "/events/optimized/Screenshot 2026-12-14 234547.webp",
    alt: "Electrothon event — Screenshot 2026 12 14 234547",
  },
  {
    id: "opt-Screenshot 2026-12-14 234618",
    src: "/events/optimized/Screenshot 2026-12-14 234618.webp",
    alt: "Electrothon event — Screenshot 2026 12 14 234618",
  },
  {
    id: "opt-Screenshot 2026-12-14 234704",
    src: "/events/optimized/Screenshot 2026-12-14 234704.webp",
    alt: "Electrothon event — Screenshot 2026 12 14 234704",
  },
  {
    id: "opt-Screenshot 2026-12-14 234718",
    src: "/events/optimized/Screenshot 2026-12-14 234718.webp",
    alt: "Electrothon event — Screenshot 2026 12 14 234718",
  },
  {
    id: "opt-Screenshot 2026-12-14 234732",
    src: "/events/optimized/Screenshot 2026-12-14 234732.webp",
    alt: "Electrothon event — Screenshot 2026 12 14 234732",
  },
  {
    id: "opt-Screenshot 2026-12-14 234814",
    src: "/events/optimized/Screenshot 2026-12-14 234814.webp",
    alt: "Electrothon event — Screenshot 2026 12 14 234814",
  },
  {
    id: "opt-Screenshot 2026-12-14 234827",
    src: "/events/optimized/Screenshot 2026-12-14 234827.webp",
    alt: "Electrothon event — Screenshot 2026 12 14 234827",
  },
  {
    id: "opt-Screenshot 2026-12-14 234853",
    src: "/events/optimized/Screenshot 2026-12-14 234853.webp",
    alt: "Electrothon event — Screenshot 2026 12 14 234853",
  },
  {
    id: "opt-Screenshot 2026-12-14 235437",
    src: "/events/optimized/Screenshot 2026-12-14 235437.webp",
    alt: "Electrothon event — Screenshot 2026 12 14 235437",
  },
  {
    id: "opt-Screenshot 2026-12-14 235449",
    src: "/events/optimized/Screenshot 2026-12-14 235449.webp",
    alt: "Electrothon event — Screenshot 2026 12 14 235449",
  },
];
// <optimized-images:end>

export const SHRINE_COLORS = {
  obsidian: 0x100b10,
  crimson: 0x701c2a,
  gold: 0xc49a52,
  parchment: 0xd9d0c2,
};

export const SHRINE_ZONES = [
  {
    id: "zone-01",
    code: "ZONE 01",
    name: "THE ENTRANCE",
    jp: "鳥居の門",
    startProgress: 0.05,
    endProgress: 0.24,
  },
  {
    id: "zone-02",
    code: "ZONE 02",
    name: "THE LANTERN CORRIDOR",
    jp: "灯籠の回廊",
    startProgress: 0.24,
    endProgress: 0.43,
  },
  {
    id: "zone-03",
    code: "ZONE 03",
    name: "THE FLOATING SANCTUARY",
    jp: "浮遊の聖域",
    startProgress: 0.43,
    endProgress: 0.62,
  },
  {
    id: "zone-04",
    code: "ZONE 04",
    name: "THE SACRED COURTYARD",
    jp: "神聖な中庭",
    startProgress: 0.62,
    endProgress: 0.81,
  },
  {
    id: "zone-05",
    code: "ZONE 05",
    name: "THE FINAL SANCTUARY",
    jp: "終着の聖殿",
    startProgress: 0.81,
    endProgress: 1.0,
  },
];

// Balanced 10-panel layout: prominent (~25-35% viewport width) while keeping the shrine & pathway clear.
const PANEL_LAYOUTS = [
  // Zone 01: The Entrance
  { zoneIndex: 0, pos: [-3.55, 1.55, -16], rot: [0.01, 0.24, -0.01], scale: 1.0 },
  { zoneIndex: 0, pos: [3.65, 1.8, -24], rot: [-0.01, -0.24, 0.01], scale: 1.0 },

  // Zone 02: The Lantern Corridor
  { zoneIndex: 1, pos: [-3.45, 1.65, -36], rot: [0.01, 0.26, 0.01], scale: 1.02 },
  { zoneIndex: 1, pos: [3.45, 1.4, -44], rot: [-0.01, -0.26, -0.01], scale: 1.02 },

  // Zone 03: The Floating Sanctuary
  { zoneIndex: 2, pos: [-3.75, 2.0, -56], rot: [0.03, 0.28, -0.02], scale: 1.04 },
  { zoneIndex: 2, pos: [3.6, 1.25, -64], rot: [-0.02, -0.24, 0.02], scale: 1.04 },

  // Zone 04: The Sacred Courtyard
  { zoneIndex: 3, pos: [-3.7, 1.65, -76], rot: [0.01, 0.22, -0.01], scale: 1.06 },
  { zoneIndex: 3, pos: [3.7, 1.75, -84], rot: [-0.01, -0.22, 0.01], scale: 1.06 },

  // Zone 05: The Final Sanctuary
  { zoneIndex: 4, pos: [-3.5, 1.55, -95], rot: [0.01, 0.18, 0], scale: 1.06 },
  { zoneIndex: 4, pos: [3.5, 1.7, -103], rot: [-0.01, -0.18, 0], scale: 1.06 },
];

function getSelectedGalleryItems() {
  if (!Array.isArray(OPTIMIZED_GALLERY_IMAGES) || OPTIMIZED_GALLERY_IMAGES.length === 0) {
    return [];
  }

  const count = Math.min(10, OPTIMIZED_GALLERY_IMAGES.length);
  const step = OPTIMIZED_GALLERY_IMAGES.length / count;
  const selected = [];
  for (let i = 0; i < count; i++) {
    selected.push(OPTIMIZED_GALLERY_IMAGES[Math.floor(i * step)]);
  }
  return selected;
}

export function buildShrineMemories() {
  const items = getSelectedGalleryItems();
  return items.map((item, index) => {
    const layout = PANEL_LAYOUTS[index % PANEL_LAYOUTS.length];
    return {
      ...item,
      src: publicAsset(item.src),
      index,
      zoneIndex: layout.zoneIndex,
      pos: layout.pos,
      rot: layout.rot,
      scale: layout.scale,
    };
  });
}
