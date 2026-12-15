import * as THREE from "three";
import { SHRINE_COLORS, SHRINE_ZONES } from "./shrineData";
import { buildShrineEnvironment } from "./shrineArchitecture";

const CAMERA_START_Z = 6.2;
const CAMERA_END_Z = -108;

export function mountShrineScene({
  canvas,
  memories,
  getScrollProgress,
  onZoneChange,
  onHoverChange,
  onSelectMemory,
  onContextLost,
}) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: "high-performance",
    });
  } catch {
    return null;
  }

  if (!renderer.getContext()) {
    renderer.dispose();
    return null;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(SHRINE_COLORS.obsidian);
  scene.fog = new THREE.FogExp2(SHRINE_COLORS.obsidian, 0.023);

  const camera = new THREE.PerspectiveCamera(48, 1, 0.2, 110);
  camera.position.set(0, 1.85, CAMERA_START_Z);

  const env = buildShrineEnvironment(scene);

  // Build 20 physical memory panels
  const sharedPlaneGeo = new THREE.PlaneGeometry(1, 1);
  const sharedFrameGeo = new THREE.BoxGeometry(1.06, 1.06, 0.08);
  const sharedRimGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(1.08, 1.08, 0.09));
  const frameMat = new THREE.MeshStandardMaterial({
    color: 0x150e15,
    roughness: 0.72,
    metalness: 0.25,
  });

  const textureLoader = new THREE.TextureLoader();
  const maxAnisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  const panelItems = [];
  const hitMeshes = [];
  const loadedTextures = [];

  memories.forEach((mem) => {
    const group = new THREE.Group();
    group.position.set(mem.pos[0], mem.pos[1], mem.pos[2]);
    group.rotation.set(mem.rot[0], mem.rot[1], mem.rot[2]);

    const baseWidth = 3.9 * mem.scale;
    const baseHeight = 2.92 * mem.scale;

    const backing = new THREE.Mesh(sharedFrameGeo, frameMat);
    backing.scale.set(baseWidth, baseHeight, 1);
    backing.position.z = -0.05;

    const rimMat = new THREE.LineBasicMaterial({
      color: SHRINE_COLORS.gold,
      transparent: true,
      opacity: 0.55,
    });
    const rim = new THREE.LineSegments(sharedRimGeo, rimMat);
    rim.scale.set(baseWidth, baseHeight, 1);
    rim.position.z = -0.04;

    const photoMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(0x221a20),
      transparent: true,
      opacity: 0.96,
    });
    const photoMesh = new THREE.Mesh(sharedPlaneGeo, photoMat);
    photoMesh.scale.set(baseWidth, baseHeight, 1);
    photoMesh.userData.memoryIndex = mem.index;

    group.add(backing, rim, photoMesh);
    scene.add(group);

    hitMeshes.push(photoMesh);
    panelItems.push({
      mem,
      group,
      backing,
      rim,
      rimMat,
      photoMesh,
      photoMat,
      baseWidth,
      baseHeight,
      textureRequested: false,
      textureReady: false,
      hoverMix: 0,
      dimMix: 1,
    });
  });

  const ensureTextureLoaded = (item) => {
    if (item.textureRequested) return;
    item.textureRequested = true;

    textureLoader.load(
      item.mem.src,
      (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = maxAnisotropy;
        loadedTextures.push(tex);

        const imgW = tex.image?.naturalWidth || tex.image?.width || 4;
        const imgH = tex.image?.naturalHeight || tex.image?.height || 3;
        const aspect = Math.max(0.5, Math.min(2.2, imgW / imgH));

        // Preserve natural aspect ratio without cropping — +10% larger linear dimensions
        const area = 11.5 * item.mem.scale * item.mem.scale;
        const width = Math.sqrt(area * aspect);
        const height = width / aspect;

        item.baseWidth = width;
        item.baseHeight = height;
        item.photoMesh.scale.set(width, height, 1);
        item.backing.scale.set(width, height, 1);
        item.rim.scale.set(width, height, 1);

        item.photoMat.map = tex;
        item.photoMat.color.setHex(0xffffff);
        item.photoMat.needsUpdate = true;
        item.textureReady = true;
      },
      undefined,
      () => {
        item.photoMat.color.setHex(0x301820);
      }
    );
  };

  // Raycaster & pointer state
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2(99, 99);
  let pointerTargetX = 0;
  let pointerTargetY = 0;
  let pointerSmoothX = 0;
  let pointerSmoothY = 0;
  let hoveredIndex = -1;
  let pointerInside = false;

  const updatePointer = (e) => {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    pointer.set(nx, ny);
    pointerTargetX = nx * 0.5;
    pointerTargetY = ny * 0.5;
    pointerInside = true;
  };

  const onPointerLeave = () => {
    pointerInside = false;
    pointer.set(99, 99);
    pointerTargetX = 0;
    pointerTargetY = 0;
    if (hoveredIndex !== -1) {
      hoveredIndex = -1;
      onHoverChange(-1);
    }
  };

  const onClick = () => {
    if (hoveredIndex >= 0) {
      onSelectMemory(hoveredIndex);
    }
  };

  canvas.addEventListener("pointermove", updatePointer, { passive: true });
  canvas.addEventListener("pointerleave", onPointerLeave, { passive: true });
  canvas.addEventListener("click", onClick);

  const handleContextLost = (e) => {
    e.preventDefault();
    onContextLost?.();
  };
  canvas.addEventListener("webglcontextlost", handleContextLost);

  // Sizing
  const resize = () => {
    const parent = canvas.parentElement;
    if (!parent) return;
    const w = Math.max(1, parent.clientWidth);
    const h = Math.max(1, parent.clientHeight);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  const resizeObserver = new ResizeObserver(resize);
  if (canvas.parentElement) resizeObserver.observe(canvas.parentElement);
  resize();

  let rafId = null;
  let isActive = false;
  let pausedForViewer = false;
  let lastTime = performance.now();
  let elapsed = 0;
  let smoothProgress = getScrollProgress();
  let lastReportedZone = -1;

  const tick = (now) => {
    rafId = null;
    if (!isActive || pausedForViewer) return;

    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;
    elapsed += dt;

    const targetProgress = getScrollProgress();
    smoothProgress += (targetProgress - smoothProgress) * (1 - Math.exp(-dt * 14));

    // Report active zone
    let activeZoneIdx = 0;
    for (let i = 0; i < SHRINE_ZONES.length; i++) {
      if (smoothProgress >= SHRINE_ZONES[i].startProgress) {
        activeZoneIdx = i;
      }
    }
    if (activeZoneIdx !== lastReportedZone) {
      lastReportedZone = activeZoneIdx;
      onZoneChange(activeZoneIdx, smoothProgress);
    }

    // Smooth cursor parallax
    const pEase = 1 - Math.exp(-dt * 6);
    pointerSmoothX += (pointerTargetX - pointerSmoothX) * pEase;
    pointerSmoothY += (pointerTargetY - pointerSmoothY) * pEase;

    // Camera path through the 5 shrine zones (starts framed high/monumental on entrance, then settles along path)
    const camZ = THREE.MathUtils.lerp(CAMERA_START_Z, CAMERA_END_Z, smoothProgress);
    const introLift = Math.max(0, 1 - smoothProgress / 0.14) * 0.4;
    const pathSwayX = Math.sin(smoothProgress * Math.PI * 3.5) * 0.65;
    const pathSwayY = 1.45 + introLift + Math.cos(smoothProgress * Math.PI * 2.5) * 0.25;

    camera.position.set(
      pathSwayX + pointerSmoothX * 1.35,
      pathSwayY + pointerSmoothY * 0.75,
      camZ
    );

    const lookTargetX = Math.sin((smoothProgress + 0.04) * Math.PI * 3.5) * 0.45 + pointerSmoothX * 0.4;
    const lookTargetY = 0.85 + introLift * 1.2 + pointerSmoothY * 0.25;
    camera.lookAt(lookTargetX, lookTargetY, camZ - 14);
    camera.rotation.z += -pointerSmoothX * 0.025;

    // Raycast hover
    if (pointerInside) {
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(hitMeshes, false);
      const nextHover = hits.length > 0 ? hits[0].object.userData.memoryIndex : -1;
      if (nextHover !== hoveredIndex) {
        hoveredIndex = nextHover;
        onHoverChange(hoveredIndex);
      }
    }

    // Update memory panels + lazy texture loading
    const anyHovered = hoveredIndex >= 0;
    panelItems.forEach((item) => {
      const distToCam = Math.abs(camZ - item.mem.pos[2]);
      if (distToCam < 88) {
        ensureTextureLoaded(item);
      }

      const isHovered = item.mem.index === hoveredIndex;
      const hoverTarget = isHovered ? 1 : 0;
      const dimTarget = anyHovered && !isHovered && distToCam < 45 ? 0.56 : 1;

      item.hoverMix += (hoverTarget - item.hoverMix) * (1 - Math.exp(-dt * 10));
      item.dimMix += (dimTarget - item.dimMix) * (1 - Math.exp(-dt * 8));

      const bob = Math.sin(elapsed * 1.15 + item.mem.index * 0.9) * 0.12 * (1 - item.hoverMix * 0.7);

      item.group.position.set(
        item.mem.pos[0],
        item.mem.pos[1] + bob,
        item.mem.pos[2] + item.hoverMix * 1.25
      );
      item.group.rotation.set(
        item.mem.rot[0] * (1 - item.hoverMix * 0.85),
        item.mem.rot[1] * (1 - item.hoverMix * 0.85),
        item.mem.rot[2] * (1 - item.hoverMix * 0.85)
      );

      item.rimMat.opacity = 0.52 + item.hoverMix * 0.48;
      if (item.textureReady) {
        const brightness = item.dimMix * (1.04 + item.hoverMix * 0.14);
        item.photoMat.color.setRGB(brightness, brightness, brightness);
      }
    });

    env.updateAtmosphere(elapsed, dt, camera.quaternion, smoothProgress);
    renderer.render(scene, camera);

    rafId = window.requestAnimationFrame(tick);
  };

  const setActive = (active) => {
    isActive = active;
    if (isActive && !pausedForViewer && rafId === null) {
      lastTime = performance.now();
      rafId = window.requestAnimationFrame(tick);
    } else if (!isActive && rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
  };

  const setPausedForViewer = (paused) => {
    pausedForViewer = paused;
    if (!paused && isActive && rafId === null) {
      lastTime = performance.now();
      rafId = window.requestAnimationFrame(tick);
    } else if (paused && rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
  };

  return {
    setActive,
    setPausedForViewer,
    dispose: () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      canvas.removeEventListener("pointermove", updatePointer);
      canvas.removeEventListener("pointerleave", onPointerLeave);
      canvas.removeEventListener("click", onClick);
      canvas.removeEventListener("webglcontextlost", handleContextLost);

      env.dispose();
      sharedPlaneGeo.dispose();
      sharedFrameGeo.dispose();
      sharedRimGeo.dispose();
      frameMat.dispose();
      loadedTextures.forEach((t) => t.dispose());
      panelItems.forEach((item) => {
        item.rimMat.dispose();
        item.photoMat.dispose();
      });
      renderer.dispose();
    },
  };
}
