// ============================================================================
// THE TORII JOURNEY — CENTRALIZED GALLERY DATA
// ============================================================================
// HOW TO ADD YOUR REAL EVENT PHOTOGRAPHS:
// Place your 18 photographs inside `public/images/gallery/` named sequentially:
//   event-01.jpg, event-02.jpg, event-03.jpg ... event-18.jpg
// Overwrite those files directly without editing any React or animation code.
// ============================================================================

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export function publicAsset(assetPath) {
  return `${BASE_PATH}${assetPath}`;
}

export const GALLERY_FALLBACK_IMAGE = publicAsset(
  "/images/gallery/placeholders/fallback.svg"
);

export const GALLERY_BG_IMAGE = publicAsset("/images/gallery/torii-bg.webp");

const RAW_MEMORIES = [
  { id: "event-01", src: "/images/gallery/event-01.jpg", aspectRatio: "618 / 679", size: "large", title: "Opening Keynote", caption: "Students gathering as Electrothon 9.0 opens." },
  { id: "event-02", src: "/images/gallery/event-02.jpg", aspectRatio: "1280 / 979", size: "medium", title: "Midnight Code", caption: "Focused teams building through the first night." },
  { id: "event-03", src: "/images/gallery/event-03.jpg", aspectRatio: "1280 / 840", size: "small", title: "Team Huddle", caption: "Sketching system architecture before the sprint." },
  { id: "event-04", src: "/images/gallery/event-04.jpg", aspectRatio: "1280 / 864", size: "large", title: "Main Auditorium", caption: "Full house during the opening address." },
  { id: "event-05", src: "/images/gallery/event-05.jpg", aspectRatio: "1272 / 916", size: "medium", title: "Hardware Lab", caption: "Soldering and sensor calibration in the hardware bay." },
  { id: "event-06", src: "/images/gallery/event-06.jpg", aspectRatio: "1279 / 912", size: "small", title: "Festival Lights", caption: "Campus pathways glowing after sunset." },
  { id: "event-07", src: "/images/gallery/event-07.jpg", aspectRatio: "1280 / 930", size: "large", title: "Final Pitch", caption: "Presenting 36 hours of engineering on stage." },
  { id: "event-08", src: "/images/gallery/event-08.jpg", aspectRatio: "1280 / 852", size: "medium", title: "Night Campus", caption: "Quiet lantern light outside the hacking hall." },
  { id: "event-09", src: "/images/gallery/event-09.jpg", aspectRatio: "1276 / 904", size: "medium", title: "Mentor Walk", caption: "Mentors reviewing prototypes with student teams." },
  { id: "event-10", src: "/images/gallery/event-10.jpg", aspectRatio: "1280 / 878", size: "small", title: "Winners Stage", caption: "Celebrating the winning teams." },
  { id: "event-11", src: "/images/gallery/event-11.jpg", aspectRatio: "1280 / 853", size: "large", title: "Cultural Night", caption: "Live performances recharging the crowd." },
  { id: "event-12", src: "/images/gallery/event-12.jpg", aspectRatio: "1280 / 735", size: "small", title: "API Sprint", caption: "Final integration checks before code freeze." },
  { id: "event-13", src: "/images/gallery/event-13.jpg", aspectRatio: "1280 / 651", size: "large", title: "Tech Expo", caption: "Live hardware and software demos at the expo." },
  { id: "event-14", src: "/images/gallery/event-14.jpg", aspectRatio: "1280 / 724", size: "medium", title: "Squad Portrait", caption: "Team smiles after submitting the final build." },
  { id: "event-15", src: "/images/gallery/event-15.jpg", aspectRatio: "856 / 792", size: "medium", title: "Stage Spotlight", caption: "Performers beneath the auditorium lights." },
  { id: "event-16", src: "/images/gallery/event-16.jpg", aspectRatio: "1280 / 1049", size: "small", title: "Whiteboard Session", caption: "Mapping out ideas across every wall." },
  { id: "event-17", src: "/images/gallery/event-17.jpg", aspectRatio: "1280 / 959", size: "large", title: "Demo Booth", caption: "Judges evaluating working prototypes." },
  { id: "event-18", src: "/images/gallery/event-18.jpg", aspectRatio: "1280 / 921", size: "medium", title: "3 AM Coffee", caption: "Late-night chai and quiet determination." },
];

// Position 18 photos alternating left (-1) and right (+1) between the 6 Torii gates
export const GALLERY_PHOTOS = RAW_MEMORIES.map((item, idx) => {
  const side = idx % 2 === 0 ? -1 : 1;
  const z = -520 - idx * 320;
  const yOffset = ((idx % 3) - 1) * 32;
  const tilt = side * -(5 + (idx % 3) * 1.5);

  return {
    ...item,
    index: idx,
    src: publicAsset(item.src),
    side,
    z,
    yOffset,
    tilt,
  };
});

export const TORII_GATES = Array.from({ length: 8 }, (_, idx) => ({
  id: `torii-gate-${idx + 1}`,
  z: -110 - idx * 740,
  mobileVisible: idx % 2 === 0,
}));

export const PATHWAY_LANTERNS = Array.from({ length: 12 }, (_, idx) => {
  const pairIdx = Math.floor(idx / 2);
  const side = idx % 2 === 0 ? -1 : 1;
  return {
    id: `lantern-${idx + 1}`,
    side,
    z: -210 - pairIdx * 860,
    mobileVisible: pairIdx % 2 === 0,
  };
});
