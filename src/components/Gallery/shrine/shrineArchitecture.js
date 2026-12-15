import { publicAsset } from "./publicAsset";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";

let sharedGltfLoader = null;
const glbCache = new Map();

function getSharedGltfLoader() {
  if (!sharedGltfLoader) {
    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath("/models/draco/gltf/");
    sharedGltfLoader = new GLTFLoader().setDRACOLoader(dracoLoader);
  }
  return sharedGltfLoader;
}

function loadCachedGlb(url) {
  if (glbCache.has(url)) {
    return glbCache.get(url);
  }
  const promise = getSharedGltfLoader()
    .loadAsync(url)
    .catch((err) => {
      glbCache.delete(url);
      throw err;
    });
  glbCache.set(url, promise);
  return promise;
}

function createSoftGlowTexture(innerColor, midColor, outerColor) {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const grad = ctx.createRadialGradient(32, 32, 1, 32, 32, 32);
  grad.addColorStop(0, innerColor);
  grad.addColorStop(0.35, midColor);
  grad.addColorStop(1, outerColor);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createRayTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, "rgba(196, 154, 82, 0.30)");
  grad.addColorStop(0.55, "rgba(196, 154, 82, 0.08)");
  grad.addColorStop(1, "rgba(196, 154, 82, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 256);

  const sideGrad = ctx.createLinearGradient(0, 0, 128, 0);
  sideGrad.addColorStop(0, "rgba(0,0,0,1)");
  sideGrad.addColorStop(0.3, "rgba(0,0,0,0)");
  sideGrad.addColorStop(0.7, "rgba(0,0,0,0)");
  sideGrad.addColorStop(1, "rgba(0,0,0,1)");
  ctx.globalCompositeOperation = "destination-out";
  ctx.fillStyle = sideGrad;
  ctx.fillRect(0, 0, 128, 256);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function collectGlbDisposables(root, list) {
  root.traverse((obj) => {
    if (obj.isMesh) {
      if (obj.geometry) list.push(obj.geometry);
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      mats.forEach((mat) => {
        if (!mat) return;
        list.push(mat);
        for (const val of Object.values(mat)) {
          if (val && val.isTexture) list.push(val);
        }
      });
    }
  });
}

function disposeObjectResources(root) {
  const items = [];
  collectGlbDisposables(root, items);
  items.forEach((r) => r?.dispose?.());
}

function normalizeModel(root, { targetHeight, targetWidth, topPivot = false }) {
  root.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(root);
  const size = new THREE.Vector3();
  box.getSize(size);
  const scale = targetWidth
    ? targetWidth / Math.max(0.001, size.x)
    : targetHeight / Math.max(0.001, size.y);
  root.scale.multiplyScalar(scale);
  root.updateMatrixWorld(true);

  box.setFromObject(root);
  const center = new THREE.Vector3();
  box.getCenter(center);

  root.position.x -= center.x;
  root.position.z -= center.z;
  root.position.y -= topPivot ? box.max.y : box.min.y;

  const pivot = new THREE.Group();
  pivot.add(root);
  return pivot;
}

export function buildShrineEnvironment(scene, { onEssentialReady, isLowPower = false } = {}) {
  const disposables = [];
  let isDisposed = false;

  const materials = {
    obsidianStone: new THREE.MeshStandardMaterial({
      color: 0x161018,
      roughness: 0.88,
      metalness: 0.14,
    }),
    crimsonTimber: new THREE.MeshStandardMaterial({
      color: 0x261217,
      roughness: 0.82,
      metalness: 0.12,
    }),
  };

  Object.values(materials).forEach((m) => disposables.push(m));

  // Lighting
  const ambient = new THREE.AmbientLight(0x2c202a, 1.55);
  scene.add(ambient);

  const hemi = new THREE.HemisphereLight(0xc49a52, 0x100b10, 0.85);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xe5c488, 1.5);
  keyLight.position.set(6, 14, 10);
  scene.add(keyLight);

  const zoneLightPositions = [
    [0, 3.6, -5.5, 0xd8a65a, 34, 30],
    [0, 4.5, -12, 0xc49a52, 28, 28],
    [0, 3.8, -40, 0xe8bc6b, 36, 36],
    [0, 4.8, -60, 0xc49a52, 28, 30],
    [0, 6.0, -80, 0xd8a85a, 34, 36],
    [0, 5.5, -106, 0xf2cf8a, 46, 44],
  ];
  zoneLightPositions.forEach(([x, y, z, color, intensity, dist]) => {
    const pl = new THREE.PointLight(color, intensity, dist, 1.6);
    pl.position.set(x, y, z);
    scene.add(pl);
  });

  // Ground path & Zone 03 stepping stone slabs
  const stoneSlabGeo = new THREE.BoxGeometry(3.4, 0.28, 3.8);
  disposables.push(stoneSlabGeo);

  const pathPositions = [];
  for (let z = 4; z >= -112; z -= 5.0) {
    if (z <= -50 && z >= -70) continue;
    pathPositions.push(z);
  }

  const pathInstanced = new THREE.InstancedMesh(
    stoneSlabGeo,
    materials.obsidianStone,
    pathPositions.length
  );
  const dummy = new THREE.Object3D();
  pathPositions.forEach((z, idx) => {
    dummy.position.set(Math.sin(z * 0.08) * 0.4, -2.55, z);
    dummy.rotation.set(0, Math.sin(z * 0.1) * 0.04, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    pathInstanced.setMatrixAt(idx, dummy.matrix);
  });
  scene.add(pathInstanced);
  disposables.push(pathInstanced);

  const steppingCoords = [
    [-0.9, -2.48, -54, 0.03],
    [1.0, -2.44, -61, -0.04],
    [0, -2.48, -68, 0.02],
  ];
  steppingCoords.forEach(([x, y, z, rz]) => {
    const slab = new THREE.Mesh(stoneSlabGeo, materials.obsidianStone);
    slab.position.set(x, y, z);
    slab.rotation.set(0.02, rz, rz * 0.4);
    scene.add(slab);
  });

  // Timber overhead beams in Zone 02 (Chochin Corridor) to suspend hanging lanterns
  const beamGeo = new THREE.BoxGeometry(10.6, 0.24, 0.28);
  const postGeo = new THREE.CylinderGeometry(0.14, 0.18, 6.2, 10);
  disposables.push(beamGeo, postGeo);

  [-34, -40, -46].forEach((z) => {
    const beam = new THREE.Mesh(beamGeo, materials.crimsonTimber);
    beam.position.set(0, 3.35, z);
    scene.add(beam);

    [-5.1, 5.1].forEach((x) => {
      const post = new THREE.Mesh(postGeo, materials.crimsonTimber);
      post.position.set(x, 0.35, z);
      scene.add(post);
    });
  });

  // ============================================================================
  // PROGRESSIVE GLB MODEL INTEGRATION (Optimized Draco + WebP assets)
  // Stage 1 (Essential Entrance): tori_gate.glb, japan_statue_buddha_stand.glb
  // Stage 2 (Secondary Environment): chochin, tree, small_shrine, kusunoki
  // ============================================================================
  const swayingLanterns = [];

  const loadTorii = () =>
    loadCachedGlb("/models/optimized/tori_gate.glb")
      .then((gltf) => {
        if (isDisposed) return;
        const root = gltf.scene.clone(true);
        collectGlbDisposables(root, disposables);
        const baseTorii = normalizeModel(root, { targetHeight: 9.2 });

        const placements = [
          { pos: [0, -2.55, -8], scale: 1.12, ry: 0, isFinal: false },
          { pos: [0, -2.55, -30], scale: 0.94, ry: 0, isFinal: false },
          { pos: [0, -2.55, -71], scale: 1.04, ry: 0, isFinal: false },
          { pos: [0, -2.55, -110], scale: 1.18, ry: 0, isFinal: true },
        ];

        placements.forEach(({ pos, scale, ry, isFinal }) => {
          const clone = baseTorii.clone();
          clone.position.set(pos[0], pos[1], pos[2]);
          clone.scale.setScalar(scale);
          clone.rotation.y = ry;
          if (isFinal) {
            clone.traverse((obj) => {
              if (obj.isMesh && obj.material) {
                const goldMat = obj.material.clone();
                goldMat.color = new THREE.Color(0xdcb468);
                goldMat.emissive = new THREE.Color(0x4f3610);
                goldMat.emissiveIntensity = 0.45;
                obj.material = goldMat;
                disposables.push(goldMat);
              }
            });
          }
          scene.add(clone);
        });
      })
      .catch((err) => {
        console.warn("Torii GLB load warning:", err);
      });

  const loadBuddha = () =>
    loadCachedGlb("/models/optimized/japan_statue_buddha_stand.glb")
      .then((gltf) => {
        if (isDisposed) return;
        const root = gltf.scene.clone(true);
        collectGlbDisposables(root, disposables);
        root.traverse((obj) => {
          if (obj.isMesh && obj.material) {
            const mat = obj.material.clone();
            mat.color = new THREE.Color(0xa6988d);
            obj.material = mat;
            disposables.push(mat);
          }
        });

        const baseBuddha = normalizeModel(root, { targetHeight: 4.9 });
        [
          { pos: [-4.65, -2.55, -5.2], ry: 0.26 },
          { pos: [4.65, -2.55, -5.2], ry: -0.26 },
        ].forEach(({ pos, ry }) => {
          const clone = baseBuddha.clone();
          clone.position.set(pos[0], pos[1], pos[2]);
          clone.rotation.y = ry;
          scene.add(clone);
        });
      })
      .catch((err) => {
        console.warn("Buddha Stand GLB load warning:", err);
      });

  const loadChochin = () =>
    loadCachedGlb("/models/optimized/japanese_lamp__chochin.glb")
      .then((gltf) => {
        if (isDisposed) return;
        const root = gltf.scene.clone(true);
        collectGlbDisposables(root, disposables);
        root.traverse((obj) => {
          if (obj.isMesh && obj.material) {
            const mat = obj.material.clone();
            mat.emissive = new THREE.Color(0xff9d3b);
            mat.emissiveIntensity = 0.65;
            obj.material = mat;
            disposables.push(mat);
          }
        });

        const baseLantern = normalizeModel(root, {
          targetHeight: 1.65,
          topPivot: true,
        });

        const lanternPlacements = [
          [-5.6, 3.6, -10],
          [5.6, 3.6, -10],
          [-5.2, 3.35, -34],
          [5.2, 3.35, -34],
          [-5.2, 3.35, -40],
          [5.2, 3.35, -40],
          [-5.2, 3.35, -46],
          [5.2, 3.35, -46],
          [-5.8, 3.5, -51],
          [5.8, 3.5, -69],
          [-5.8, 3.6, -73],
          [5.8, 3.6, -73],
          [-5.6, 3.5, -90],
          [5.6, 3.5, -90],
          [-5.5, 3.5, -109],
          [5.5, 3.5, -109],
        ];

        lanternPlacements.forEach(([x, y, z], idx) => {
          const clone = baseLantern.clone();
          clone.position.set(x, y, z);
          scene.add(clone);
          swayingLanterns.push({
            mesh: clone,
            phase: idx * 0.85,
          });
        });
      })
      .catch((err) => {
        console.warn("Chochin GLB load warning:", err);
      });

  const loadTrees = () =>
    loadCachedGlb("/models/optimized/tree.glb")
      .then((gltf) => {
        if (isDisposed) return;
        const root = gltf.scene.clone(true);
        collectGlbDisposables(root, disposables);
        root.traverse((obj) => {
          if (obj.isMesh && obj.material) {
            const mat = obj.material.clone();
            mat.color = new THREE.Color(0x523e46);
            obj.material = mat;
            disposables.push(mat);
          }
        });

        const baseTree = normalizeModel(root, { targetHeight: 9.5 });

        const treePlacements = [
          { pos: [-7.8, -2.65, -14], scale: 1.05, ry: 0.4 },
          { pos: [8.0, -2.65, -20], scale: 1.15, ry: 2.1 },
          { pos: [-7.4, -2.65, -52], scale: 1.1, ry: 1.3 },
          { pos: [7.6, -2.65, -59], scale: 1.2, ry: 3.8 },
          { pos: [-7.8, -2.65, -66], scale: 0.95, ry: 5.0 },
          { pos: [8.6, -2.65, -77], scale: 1.22, ry: 0.9 },
          { pos: [-8.6, -2.65, -84], scale: 1.15, ry: 2.7 },
          { pos: [8.2, -2.65, -96], scale: 1.08, ry: 4.2 },
          { pos: [-8.2, -2.65, -102], scale: 1.12, ry: 1.8 },
        ];

        treePlacements.forEach(({ pos, scale, ry }) => {
          const clone = baseTree.clone();
          clone.position.set(pos[0], pos[1], pos[2]);
          clone.scale.setScalar(scale);
          clone.rotation.y = ry;
          scene.add(clone);
        });
      })
      .catch((err) => {
        console.warn("Tree GLB load warning:", err);
      });

  const loadSmallShrines = () =>
    loadCachedGlb("/models/optimized/small_japanese_shrine.glb")
      .then((gltf) => {
        if (isDisposed) return;
        const root = gltf.scene.clone(true);
        collectGlbDisposables(root, disposables);
        root.traverse((obj) => {
          if (obj.isMesh && obj.material && obj.material.name === "Paper") {
            const mat = obj.material.clone();
            mat.emissive = new THREE.Color(0xffb563);
            mat.emissiveIntensity = 0.55;
            obj.material = mat;
            disposables.push(mat);
          }
        });

        const baseShrine = normalizeModel(root, { targetHeight: 5.5 });
        [
          { pos: [7.4, -2.55, -48], scale: 0.94, ry: -Math.PI * 0.42 },
          { pos: [-7.4, -2.55, -80], scale: 1.06, ry: Math.PI * 0.38 },
        ].forEach(({ pos, scale, ry }) => {
          const clone = baseShrine.clone();
          clone.position.set(pos[0], pos[1], pos[2]);
          clone.scale.setScalar(scale);
          clone.rotation.y = ry;
          scene.add(clone);
        });
      })
      .catch((err) => {
        console.warn("Small Shrine GLB load warning:", err);
      });

  const loadKusunoki = () =>
    loadCachedGlb("/models/optimized/kusunoki_masashige_takamura_koun.glb")
      .then((gltf) => {
        if (isDisposed) return;
        const root = gltf.scene.clone(true);
        collectGlbDisposables(root, disposables);
        const baseMonument = normalizeModel(root, { targetHeight: 4.3 });
        const plinthGeo = new THREE.BoxGeometry(2.4, 0.75, 1.8);
        disposables.push(plinthGeo);

        [
          { pos: [6.2, -2.55, -78], ry: -0.55, scale: 1.02 },
          { pos: [-6.0, -2.55, -98], ry: 0.55, scale: 0.96 },
        ].forEach(({ pos, ry, scale }) => {
          const plinth = new THREE.Mesh(plinthGeo, materials.obsidianStone);
          plinth.position.set(pos[0], pos[1] + 0.375, pos[2]);
          plinth.rotation.y = ry;
          scene.add(plinth);

          const clone = baseMonument.clone();
          clone.position.set(pos[0], pos[1] + 0.75, pos[2]);
          clone.scale.setScalar(scale);
          clone.rotation.y = ry;
          scene.add(clone);
        });
      })
      .catch((err) => {
        console.warn("Kusunoki Statue GLB load warning:", err);
      });

  // Load essential entrance first, then progressively stream secondary environment
  (async () => {
    await Promise.allSettled([loadTorii(), loadBuddha()]);
    if (isDisposed) return;
    onEssentialReady?.();

    if (isLowPower) {
      for (const step of [loadChochin, loadTrees, loadSmallShrines, loadKusunoki]) {
        if (isDisposed) return;
        await step();
      }
    } else {
      await Promise.allSettled([loadChochin(), loadTrees()]);
      if (isDisposed) return;
      await Promise.allSettled([loadSmallShrines(), loadKusunoki()]);
    }
  })();

  // ============================================================================
  // GLOWING SCROLL-RESPONSIVE PATHWAY (below stepping stones)
  // ============================================================================
  const routePoints = [];
  for (let z = 6; z >= -118; z -= 4) {
    const x = Math.sin(z * 0.08) * 0.55;
    // Always safely above every ground plate (highest slab top is -2.30)
    const y = -2.24;
    routePoints.push(new THREE.Vector3(x, y, z));
  }
  const pathwayCurve = new THREE.CatmullRomCurve3(routePoints, false, "centripetal");
  const PATH_TUBULAR_SEGMENTS = 240;
  const PATH_RADIAL_SEGMENTS = 6;
  const INDICES_PER_SEG = PATH_RADIAL_SEGMENTS * 6;

  const dormantGeo = new THREE.TubeGeometry(
    pathwayCurve,
    PATH_TUBULAR_SEGMENTS,
    0.016,
    PATH_RADIAL_SEGMENTS,
    false
  );
  const dormantMat = new THREE.MeshBasicMaterial({
    color: 0x6b4016,
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
  });
  const dormantMesh = new THREE.Mesh(dormantGeo, dormantMat);
  scene.add(dormantMesh);
  disposables.push(dormantGeo, dormantMat);

  const auraGeo = new THREE.TubeGeometry(
    pathwayCurve,
    PATH_TUBULAR_SEGMENTS,
    0.075,
    PATH_RADIAL_SEGMENTS,
    false
  );
  const auraMat = new THREE.MeshBasicMaterial({
    color: 0xff8c2b,
    transparent: true,
    opacity: 0.28,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const auraMesh = new THREE.Mesh(auraGeo, auraMat);
  scene.add(auraMesh);
  disposables.push(auraGeo, auraMat);

  const coreGeo = new THREE.TubeGeometry(
    pathwayCurve,
    PATH_TUBULAR_SEGMENTS,
    0.020,
    PATH_RADIAL_SEGMENTS,
    false
  );
  const coreVertexCount = coreGeo.attributes.position.count;
  const coreColors = new Float32Array(coreVertexCount * 3);
  const baseCoreColor = new THREE.Color(0xd99e48);
  for (let i = 0; i < coreVertexCount; i++) {
    coreColors[i * 3] = baseCoreColor.r;
    coreColors[i * 3 + 1] = baseCoreColor.g;
    coreColors[i * 3 + 2] = baseCoreColor.b;
  }
  coreGeo.setAttribute("color", new THREE.BufferAttribute(coreColors, 3));

  const coreMat = new THREE.MeshBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0.94,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const coreMesh = new THREE.Mesh(coreGeo, coreMat);
  scene.add(coreMesh);
  disposables.push(coreGeo, coreMat);

  const routeSparkCount = 12;
  const emberGlowTex = createSoftGlowTexture(
    "rgba(255, 240, 200, 1)",
    "rgba(255, 140, 40, 0.55)",
    "rgba(255, 90, 10, 0)"
  );
  const cometHaloGeo = new THREE.PlaneGeometry(0.72, 0.72);
  const cometHaloMat = new THREE.MeshBasicMaterial({
    map: emberGlowTex,
    transparent: true,
    opacity: 0.95,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const cometHalo = new THREE.Mesh(cometHaloGeo, cometHaloMat);
  scene.add(cometHalo);
  disposables.push(cometHaloGeo, cometHaloMat);
  const routeSparkGeo = new THREE.PlaneGeometry(0.16, 0.16);
  const routeSparkMat = new THREE.MeshBasicMaterial({
    map: emberGlowTex,
    transparent: true,
    opacity: 0.9,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const routeSparksMesh = new THREE.InstancedMesh(routeSparkGeo, routeSparkMat, routeSparkCount);
  const routeSparkOffsets = Array.from({ length: routeSparkCount }, (_, i) => i / routeSparkCount);
  scene.add(routeSparksMesh);
  disposables.push(emberGlowTex, routeSparkGeo, routeSparkMat, routeSparksMesh);

  // Volumetric golden light rays
  const rayTex = createRayTexture();
  const rayMat = new THREE.MeshBasicMaterial({
    map: rayTex,
    transparent: true,
    opacity: 0.4,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const rayGeo = new THREE.PlaneGeometry(7.5, 16);
  disposables.push(rayTex, rayMat, rayGeo);

  const rayConfigs = [
    [0, 5.2, -9, 0.18],
    [-2.4, 5.5, -40, -0.2],
    [2.6, 5.8, -60, 0.18],
    [0, 6.2, -82, -0.14],
    [0, 6.5, -108, 0.1],
  ];
  rayConfigs.forEach(([x, y, z, rz]) => {
    const ray = new THREE.Mesh(rayGeo, rayMat);
    ray.position.set(x, y, z);
    ray.rotation.z = rz;
    ray.rotation.x = 0.2;
    scene.add(ray);
  });

  // Instanced Floating Maple Leaves
  const leafCount = 75;
  const leafGeo = new THREE.PlaneGeometry(0.22, 0.28);
  const leafMat = new THREE.MeshBasicMaterial({
    color: 0xa6333d,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.82,
  });
  const leavesMesh = new THREE.InstancedMesh(leafGeo, leafMat, leafCount);
  const leafData = [];
  for (let i = 0; i < leafCount; i++) {
    leafData.push({
      x: (Math.random() - 0.5) * 18,
      y: Math.random() * 10 - 2.5,
      z: -Math.random() * 116,
      rx: Math.random() * Math.PI,
      ry: Math.random() * Math.PI,
      rz: Math.random() * Math.PI,
      speedY: 0.22 + Math.random() * 0.3,
      sway: 0.4 + Math.random() * 0.7,
      phase: Math.random() * Math.PI * 2,
    });
  }
  scene.add(leavesMesh);
  disposables.push(leafGeo, leafMat, leavesMesh);

  // Tiny Fiery Ember Particles
  const emberCount = 150;
  const emberGeo = new THREE.PlaneGeometry(0.065, 0.065);
  const emberMat = new THREE.MeshBasicMaterial({
    map: emberGlowTex,
    transparent: true,
    opacity: 0.92,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const embersMesh = new THREE.InstancedMesh(emberGeo, emberMat, emberCount);
  const emberPalette = [
    new THREE.Color(0xff6b1a),
    new THREE.Color(0xff9e2c),
    new THREE.Color(0xffd27a),
  ];
  const emberData = [];
  for (let i = 0; i < emberCount; i++) {
    const nearPath = i < emberCount * 0.6;
    const xSpread = nearPath ? 5.2 : 14;
    emberData.push({
      x: (Math.random() - 0.5) * xSpread,
      y: Math.random() * 5.8 - 2.35,
      z: -Math.random() * 116,
      speedY: 0.25 + Math.random() * 0.45,
      swayAmp: 0.15 + Math.random() * 0.35,
      swayFreq: 0.7 + Math.random() * 1.1,
      phase: Math.random() * Math.PI * 2,
      lifeFreq: 0.6 + Math.random() * 1.2,
      baseScale: 0.55 + Math.random() * 0.75,
    });
    embersMesh.setColorAt(i, emberPalette[i % emberPalette.length]);
  }
  if (embersMesh.instanceColor) embersMesh.instanceColor.needsUpdate = true;
  scene.add(embersMesh);
  disposables.push(emberGeo, emberMat, embersMesh);

  // Occasional tiny rising ember trails
  const trailCount = 24;
  const trailGeo = new THREE.PlaneGeometry(0.024, 0.18);
  const trailMat = new THREE.MeshBasicMaterial({
    map: emberGlowTex,
    transparent: true,
    opacity: 0.65,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const trailsMesh = new THREE.InstancedMesh(trailGeo, trailMat, trailCount);
  const trailData = [];
  for (let i = 0; i < trailCount; i++) {
    trailData.push({
      x: (Math.random() - 0.5) * 6.5,
      y: Math.random() * 5 - 2.3,
      z: -Math.random() * 114,
      speedY: 0.55 + Math.random() * 0.65,
      phase: Math.random() * Math.PI * 2,
      scale: 0.6 + Math.random() * 0.7,
    });
    trailsMesh.setColorAt(i, emberPalette[i % 2]);
  }
  if (trailsMesh.instanceColor) trailsMesh.instanceColor.needsUpdate = true;
  scene.add(trailsMesh);
  disposables.push(trailGeo, trailMat, trailsMesh);

  const sparkPoint = new THREE.Vector3();
  const VERTS_PER_RING = PATH_RADIAL_SEGMENTS + 1;
  const tipCoreColor = new THREE.Color(0xfffbe8);
  const tempCoreColor = new THREE.Color();

  const updateAtmosphere = (elapsed, dt, cameraQuat, scrollProgress = 0, quality = {}) => {
    const {
      leafRatio = 1,
      emberRatio = 1,
      swayStrength = 1,
      reducedMotion = false,
    } = quality;
    const reveal = THREE.MathUtils.clamp(0.18 + scrollProgress * 0.92, 0, 1);
    const activeSegments = Math.max(1, Math.floor(reveal * PATH_TUBULAR_SEGMENTS));
    const drawCount = activeSegments * INDICES_PER_SEG;
    auraGeo.setDrawRange(0, drawCount);
    coreGeo.setDrawRange(0, drawCount);

    // Smooth vertex-color comet gradient along the leading 26 segments (no sudden step)
    const colorAttr = coreGeo.attributes.color;
    const tailLen = 26;
    const startRing = Math.max(0, activeSegments - tailLen);
    for (let ring = 0; ring <= activeSegments; ring++) {
      const t = ring >= startRing ? Math.pow((ring - startRing) / Math.max(1, activeSegments - startRing), 1.6) : 0;
      tempCoreColor.copy(baseCoreColor).lerp(tipCoreColor, t);
      const ringOffset = ring * VERTS_PER_RING;
      for (let v = 0; v < VERTS_PER_RING; v++) {
        const idx = ringOffset + v;
        if (idx < colorAttr.count) {
          colorAttr.setXYZ(idx, tempCoreColor.r, tempCoreColor.g, tempCoreColor.b);
        }
      }
    }
    colorAttr.needsUpdate = true;

    // Softly dim the pathway as the camera settles at the final sanctuary gate
    const fadeT = THREE.MathUtils.clamp((scrollProgress - 0.88) / 0.12, 0, 1);
    const endFade = 1 - fadeT * fadeT * (3 - 2 * fadeT) * 0.65;

    pathwayCurve.getPointAt(reveal, sparkPoint);
    cometHalo.position.set(sparkPoint.x, sparkPoint.y + 0.03, sparkPoint.z);
    cometHalo.quaternion.copy(cameraQuat);
    cometHalo.scale.setScalar(0.85 + Math.sin(elapsed * 3.6) * 0.15);

    coreMat.opacity = (0.86 + Math.sin(elapsed * 2.2) * 0.08) * endFade;
    auraMat.opacity = (0.24 + Math.sin(elapsed * 2.2) * 0.05) * endFade;
    dormantMat.opacity = 0.22 * endFade;
    cometHaloMat.opacity = 0.95 * endFade;
    routeSparkMat.opacity = 0.9 * endFade;

    const activeSparks = reducedMotion ? 0 : routeSparkCount;
    routeSparksMesh.count = activeSparks;
    for (let i = 0; i < activeSparks; i++) {
      const localT = (routeSparkOffsets[i] + elapsed * 0.045) % 1;
      const curveT = localT * reveal;
      pathwayCurve.getPointAt(curveT, sparkPoint);
      dummy.position.set(sparkPoint.x, sparkPoint.y + 0.05, sparkPoint.z);
      dummy.quaternion.copy(cameraQuat);
      const pulse = 0.7 + Math.sin(elapsed * 4 + i) * 0.3;
      dummy.scale.setScalar(pulse);
      dummy.updateMatrix();
      routeSparksMesh.setMatrixAt(i, dummy.matrix);
    }
    if (activeSparks > 0) routeSparksMesh.instanceMatrix.needsUpdate = true;

    for (let i = 0; i < swayingLanterns.length; i++) {
      const l = swayingLanterns[i];
      l.mesh.rotation.z = Math.sin(elapsed * 1.1 + l.phase) * 0.045 * swayStrength;
      l.mesh.rotation.x = Math.cos(elapsed * 0.8 + l.phase) * 0.025 * swayStrength;
    }

    const activeLeaves = Math.floor(leafCount * leafRatio);
    leavesMesh.count = activeLeaves;
    for (let i = 0; i < activeLeaves; i++) {
      const d = leafData[i];
      d.y -= d.speedY * dt;
      if (d.y < -3.2) d.y = 7.6;
      d.rx += dt * 0.65;
      d.ry += dt * 0.45;
      dummy.position.set(d.x + Math.sin(elapsed * d.sway + d.phase) * 0.55, d.y, d.z);
      dummy.rotation.set(d.rx, d.ry, d.rz);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      leavesMesh.setMatrixAt(i, dummy.matrix);
    }
    if (activeLeaves > 0) leavesMesh.instanceMatrix.needsUpdate = true;

    const activeEmbers = Math.floor(emberCount * emberRatio);
    embersMesh.count = activeEmbers;
    for (let i = 0; i < activeEmbers; i++) {
      const e = emberData[i];
      e.y += e.speedY * dt;
      if (e.y > 4.2) e.y = -2.45;
      const flicker = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(elapsed * e.lifeFreq + e.phase));
      dummy.position.set(
        e.x + Math.sin(elapsed * e.swayFreq + e.phase) * e.swayAmp,
        e.y,
        e.z
      );
      dummy.quaternion.copy(cameraQuat);
      dummy.scale.setScalar(e.baseScale * flicker);
      dummy.updateMatrix();
      embersMesh.setMatrixAt(i, dummy.matrix);
    }
    if (activeEmbers > 0) embersMesh.instanceMatrix.needsUpdate = true;

    const activeTrails = Math.floor(trailCount * emberRatio);
    trailsMesh.count = activeTrails;
    for (let i = 0; i < activeTrails; i++) {
      const t = trailData[i];
      t.y += t.speedY * dt;
      if (t.y > 3.6) t.y = -2.4;
      const pulse = 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(elapsed * 1.8 + t.phase));
      dummy.position.set(t.x + Math.sin(elapsed * 0.9 + t.phase) * 0.2, t.y, t.z);
      dummy.rotation.set(0, 0, Math.sin(elapsed * 0.9 + t.phase) * 0.12);
      dummy.scale.set(t.scale, t.scale * pulse, 1);
      dummy.updateMatrix();
      trailsMesh.setMatrixAt(i, dummy.matrix);
    }
    if (activeTrails > 0) trailsMesh.instanceMatrix.needsUpdate = true;
  };

  return {
    updateAtmosphere,
    dispose: () => {
      isDisposed = true;
      disposables.forEach((res) => res?.dispose?.());
      glbCache.clear();
    },
  };
}
