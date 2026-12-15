// Centralized responsive configuration for the Shrine of Memories 3D scene.
// Preserves the approved desktop layout at >= 1024px landscape while adapting
// camera framing, FOV, panel placement, and particle budgets for phones & tablets.

export function getResponsiveShrineConfig(width, height, { reducedMotion = false } = {}) {
  const safeW = Math.max(320, width || 1280);
  const safeH = Math.max(320, height || 720);
  const aspect = safeW / safeH;
  const isPortrait = aspect < 0.95;

  let tier = "desktop";
  if (safeW < 768) {
    tier = "phone";
  } else if (safeW < 1024) {
    tier = "tablet";
  } else if (safeW >= 2000 || aspect >= 2.05) {
    tier = "ultrawide";
  }

  // Adapt vertical FOV so horizontal framing stays wide enough on portrait screens
  // without stretching ultrawide monitors.
  let fov = 48;
  if (isPortrait) {
    // At 375x812 (aspect ~0.46), ~72 deg vertical FOV keeps Torii + Buddha stands + panels in view.
    fov = Math.round(Math.min(76, Math.max(54, 48 + (1.0 - aspect) * 44)));
  } else if (tier === "phone") {
    // Phone landscape (e.g. 812x375)
    fov = 52;
  } else if (tier === "tablet") {
    fov = 50;
  } else if (tier === "ultrawide") {
    fov = 45;
  }

  // Pull starting camera slightly back on narrow/portrait viewports so the entrance
  // Torii and both Buddha stands remain symmetrically framed without edge cropping.
  let cameraStartZ = 6.2;
  let cameraEndZ = -97;
  if (isPortrait) {
    cameraStartZ = tier === "phone" ? 14.5 : 8.6;
    cameraEndZ = -99;
  } else if (tier === "phone") {
    cameraStartZ = 8.2;
  } else if (tier === "tablet") {
    cameraStartZ = 7.4;
  }

  // Pull panels closer to center and scale appropriately on narrower viewports
  // while keeping desktop (>= 1024px landscape) at 1.0x / 11.5 area.
  let panelXFactor = 1.0;
  let panelArea = 11.5;
  let panelRotFactor = 1.0;
  let panelYOffset = 0;

  if (tier === "phone") {
    if (isPortrait) {
      panelXFactor = safeW < 360 ? 0.26 : 0.30;
      panelArea = safeW < 360 ? 2.4 : 2.8;
      panelRotFactor = 0.55;
      panelYOffset = -0.15;
    } else {
      panelXFactor = 0.62;
      panelArea = 5.4;
      panelRotFactor = 0.8;
    }
  } else if (tier === "tablet") {
    if (isPortrait) {
      panelXFactor = 0.58;
      panelArea = 7.6;
      panelRotFactor = 0.75;
    } else {
      panelXFactor = 0.88;
      panelArea = 9.8;
      panelRotFactor = 0.9;
    }
  } else if (isPortrait) {
    // Large portrait tablets (e.g. 1024x1366)
    panelXFactor = 0.66;
    panelArea = 8.6;
    panelRotFactor = 0.8;
  }

  // Adaptive quality & particle budgets based on viewport tier and hardware hints
  const dpr = typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1;
  const cores = typeof navigator !== "undefined" ? navigator.hardwareConcurrency || 4 : 4;
  const isLowPower = cores <= 4 || tier === "phone";

  const maxPixelRatio =
    tier === "phone" ? Math.min(dpr, 1.35) : tier === "tablet" ? Math.min(dpr, 1.6) : Math.min(dpr, 2);

  const leafRatio = reducedMotion ? 0 : tier === "phone" ? 0.45 : tier === "tablet" ? 0.72 : 1;
  const emberRatio = reducedMotion ? 0 : tier === "phone" ? 0.45 : tier === "tablet" ? 0.7 : 1;

  const swayStrength = reducedMotion ? 0 : tier === "phone" ? 0.45 : 1;
  const parallaxStrength = reducedMotion || tier === "phone" ? 0 : tier === "tablet" ? 0.5 : 1;

  return {
    tier,
    aspect,
    isPortrait,
    isLowPower,
    reducedMotion,
    fov,
    cameraStartZ,
    cameraEndZ,
    panelXFactor,
    panelArea,
    panelRotFactor,
    panelYOffset,
    maxPixelRatio,
    leafRatio,
    emberRatio,
    swayStrength,
    parallaxStrength,
  };
}
