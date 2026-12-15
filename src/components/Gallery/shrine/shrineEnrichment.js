import * as THREE from "three";

function setDummyMatrix(dummy, pos, rot = [0, 0, 0], scale = [1, 1, 1]) {
  dummy.position.set(pos[0], pos[1], pos[2]);
  dummy.rotation.set(rot[0], rot[1], rot[2]);
  if (Array.isArray(scale)) {
    dummy.scale.set(scale[0], scale[1], scale[2]);
  } else {
    dummy.scale.setScalar(scale);
  }
  dummy.updateMatrix();
}

function createTsukubaiBasin(stoneMat, waterMat, bambooMat, disposables) {
  const group = new THREE.Group();
  const bowlGeo = new THREE.CylinderGeometry(0.58, 0.44, 0.56, 12);
  const waterGeo = new THREE.CircleGeometry(0.46, 12);
  const spoutGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.7, 6);
  disposables.push(bowlGeo, waterGeo, spoutGeo);

  const bowl = new THREE.Mesh(bowlGeo, stoneMat);
  bowl.position.y = 0.28;

  const water = new THREE.Mesh(waterGeo, waterMat);
  water.rotation.x = -Math.PI / 2;
  water.position.y = 0.565;

  const spout = new THREE.Mesh(spoutGeo, bambooMat);
  spout.position.set(0.32, 0.72, 0);
  spout.rotation.z = Math.PI * 0.38;

  group.add(bowl, water, spout);
  return group;
}

function createEmaRack(woodMat, plaqueMat, disposables) {
  const group = new THREE.Group();
  const postGeo = new THREE.CylinderGeometry(0.06, 0.07, 2.1, 7);
  const railGeo = new THREE.BoxGeometry(1.85, 0.08, 0.08);
  const roofGeo = new THREE.BoxGeometry(2.1, 0.12, 0.48);
  const plaqueGeo = new THREE.BoxGeometry(0.18, 0.22, 0.03);
  disposables.push(postGeo, railGeo, roofGeo, plaqueGeo);

  [-0.85, 0.85].forEach((px) => {
    const post = new THREE.Mesh(postGeo, woodMat);
    post.position.set(px, 1.05, 0);
    group.add(post);
  });

  const roof = new THREE.Mesh(roofGeo, woodMat);
  roof.position.y = 2.12;
  group.add(roof);

  [1.65, 1.25].forEach((ry) => {
    const rail = new THREE.Mesh(railGeo, woodMat);
    rail.position.y = ry;
    group.add(rail);

    for (let px = -0.64; px <= 0.65; px += 0.26) {
      const plaque = new THREE.Mesh(plaqueGeo, plaqueMat);
      plaque.position.set(px, ry - 0.16, 0.03);
      plaque.rotation.z = (px * 0.12) % 0.15;
      group.add(plaque);
    }
  });

  return group;
}

export function buildShrineEnrichment(scene, disposables) {
  const mats = {
    weatheredStone: new THREE.MeshStandardMaterial({
      color: 0x262228,
      roughness: 0.92,
      metalness: 0.08,
    }),
    darkStone: new THREE.MeshStandardMaterial({
      color: 0x1b171d,
      roughness: 0.94,
      metalness: 0.06,
    }),
    moss: new THREE.MeshStandardMaterial({
      color: 0x273a23,
      roughness: 0.95,
      metalness: 0.02,
    }),
    crimsonCloth: new THREE.MeshStandardMaterial({
      color: 0x701c2a,
      roughness: 0.85,
      metalness: 0.05,
    }),
    cedarWood: new THREE.MeshStandardMaterial({
      color: 0x241715,
      roughness: 0.9,
      metalness: 0.05,
    }),
    cedarLeaf: new THREE.MeshStandardMaterial({
      color: 0x16241b,
      roughness: 0.9,
    }),
    mapleLeaf: new THREE.MeshStandardMaterial({
      color: 0x6e1a24,
      roughness: 0.82,
    }),
    sakuraLeaf: new THREE.MeshStandardMaterial({
      color: 0x8f5666,
      roughness: 0.78,
    }),
    bamboo: new THREE.MeshStandardMaterial({
      color: 0x263a28,
      roughness: 0.72,
    }),
    wisteria: new THREE.MeshStandardMaterial({
      color: 0x4b2f52,
      roughness: 0.85,
    }),
    plaque: new THREE.MeshStandardMaterial({
      color: 0x8a6943,
      roughness: 0.84,
    }),
    water: new THREE.MeshStandardMaterial({
      color: 0x101c24,
      roughness: 0.12,
      metalness: 0.82,
    }),
    toroGlow: new THREE.MeshBasicMaterial({
      color: 0xffb866,
    }),
  };

  Object.values(mats).forEach((m) => disposables.push(m));
  const dummy = new THREE.Object3D();

  // Jizo stone statue groups (instanced clusters)
  const jizoClusters = [
    [5.3, -2.55, -20],
    [-5.4, -2.55, -48],
    [-5.3, -2.55, -92],
  ];
  const jizoBodyGeo = new THREE.CylinderGeometry(0.14, 0.19, 0.52, 8);
  const jizoHeadGeo = new THREE.SphereGeometry(0.14, 8, 6);
  const jizoBibGeo = new THREE.CylinderGeometry(0.15, 0.17, 0.14, 8);
  disposables.push(jizoBodyGeo, jizoHeadGeo, jizoBibGeo);

  const jizoTotal = jizoClusters.length * 3;
  const jizoBodies = new THREE.InstancedMesh(jizoBodyGeo, mats.weatheredStone, jizoTotal);
  const jizoHeads = new THREE.InstancedMesh(jizoHeadGeo, mats.weatheredStone, jizoTotal);
  const jizoBibs = new THREE.InstancedMesh(jizoBibGeo, mats.crimsonCloth, jizoTotal);
  let jIdx = 0;
  jizoClusters.forEach(([cx, cy, cz]) => {
    [
      [-0.32, 0, 0.1],
      [0, 0.05, -0.15],
      [0.34, -0.02, 0.12],
    ].forEach(([ox, oy, oz], k) => {
      const s = 0.85 + k * 0.12;
      setDummyMatrix(dummy, [cx + ox, cy + 0.26 * s + oy, cz + oz], [0, k * 0.4, 0], s);
      jizoBodies.setMatrixAt(jIdx, dummy.matrix);
      setDummyMatrix(dummy, [cx + ox, cy + 0.58 * s + oy, cz + oz], [0, 0, 0], s);
      jizoHeads.setMatrixAt(jIdx, dummy.matrix);
      setDummyMatrix(dummy, [cx + ox, cy + 0.4 * s + oy, cz + oz], [0, 0, 0], s);
      jizoBibs.setMatrixAt(jIdx, dummy.matrix);
      jIdx++;
    });
  });
  scene.add(jizoBodies, jizoHeads, jizoBibs);
  disposables.push(jizoBodies, jizoHeads, jizoBibs);

  // Stone Toro Lanterns (instanced)
  const toroCoords = [
    [-5.0, -2.55, -16],
    [5.0, -2.55, -24],
    [-5.2, -2.55, -55],
    [5.2, -2.55, -66],
    [-5.5, -2.55, -77],
    [5.5, -2.55, -83],
    [-5.0, -2.55, -96],
    [5.0, -2.55, -102],
  ];
  const toroBaseGeo = new THREE.BoxGeometry(0.64, 0.28, 0.64);
  const toroPostGeo = new THREE.CylinderGeometry(0.14, 0.18, 1.15, 8);
  const toroBoxGeo = new THREE.BoxGeometry(0.42, 0.44, 0.42);
  const toroRoofGeo = new THREE.ConeGeometry(0.56, 0.36, 4);
  disposables.push(toroBaseGeo, toroPostGeo, toroBoxGeo, toroRoofGeo);

  const toroBases = new THREE.InstancedMesh(toroBaseGeo, mats.weatheredStone, toroCoords.length);
  const toroPosts = new THREE.InstancedMesh(toroPostGeo, mats.weatheredStone, toroCoords.length);
  const toroBoxes = new THREE.InstancedMesh(toroBoxGeo, mats.toroGlow, toroCoords.length);
  const toroRoofs = new THREE.InstancedMesh(toroRoofGeo, mats.darkStone, toroCoords.length);

  toroCoords.forEach(([x, y, z], idx) => {
    setDummyMatrix(dummy, [x, y + 0.14, z]);
    toroBases.setMatrixAt(idx, dummy.matrix);
    setDummyMatrix(dummy, [x, y + 0.85, z]);
    toroPosts.setMatrixAt(idx, dummy.matrix);
    setDummyMatrix(dummy, [x, y + 1.62, z]);
    toroBoxes.setMatrixAt(idx, dummy.matrix);
    setDummyMatrix(dummy, [x, y + 2.0, z], [0, Math.PI * 0.25, 0]);
    toroRoofs.setMatrixAt(idx, dummy.matrix);
  });
  scene.add(toroBases, toroPosts, toroBoxes, toroRoofs);
  disposables.push(toroBases, toroPosts, toroBoxes, toroRoofs);

  // Stone Water Basins (Tsukubai) & Offering Box
  [
    [-4.8, -2.55, -13],
    [4.9, -2.55, -74.5],
  ].forEach(([x, y, z]) => {
    const basin = createTsukubaiBasin(mats.weatheredStone, mats.water, mats.bamboo, disposables);
    basin.position.set(x, y, z);
    scene.add(basin);
  });

  const saisenGeo = new THREE.BoxGeometry(1.3, 0.72, 0.85);
  disposables.push(saisenGeo);
  const saisen = new THREE.Mesh(saisenGeo, mats.cedarWood);
  saisen.position.set(-4.3, -2.19, -104.5);
  saisen.rotation.y = 0.28;
  scene.add(saisen);

  // Ema Wooden Prayer Plaque Racks
  [
    [-5.2, -2.55, -26, 0.4],
    [5.3, -2.55, -82, -0.35],
  ].forEach(([x, y, z, ry]) => {
    const rack = createEmaRack(mats.cedarWood, mats.plaque, disposables);
    rack.position.set(x, y, z);
    rack.rotation.y = ry;
    scene.add(rack);
  });

  // Ancient Cedar Trees (background silhouettes)
  const cedarCoords = [
    [-11.5, -2.65, -10, 1.15],
    [12.0, -2.65, -16, 1.05],
    [-12.2, -2.65, -36, 1.25],
    [11.8, -2.65, -42, 1.1],
    [-11.5, -2.65, -62, 1.2],
    [12.5, -2.65, -70, 1.3],
    [-12.0, -2.65, -88, 1.15],
    [11.6, -2.65, -96, 1.25],
    [-11.2, -2.65, -108, 1.1],
    [11.2, -2.65, -108, 1.15],
  ];
  const cedarTrunkGeo = new THREE.CylinderGeometry(0.28, 0.52, 11.5, 8);
  const cedarConeGeo = new THREE.ConeGeometry(2.6, 5.2, 8);
  disposables.push(cedarTrunkGeo, cedarConeGeo);

  const cedarTrunks = new THREE.InstancedMesh(cedarTrunkGeo, mats.cedarWood, cedarCoords.length);
  const cedarCones = new THREE.InstancedMesh(cedarConeGeo, mats.cedarLeaf, cedarCoords.length * 2);
  cedarCoords.forEach(([x, y, z, s], idx) => {
    setDummyMatrix(dummy, [x, y + 5.75 * s, z], [0, idx * 0.7, 0], s);
    cedarTrunks.setMatrixAt(idx, dummy.matrix);
    setDummyMatrix(dummy, [x, y + 7.4 * s, z], [0, idx * 0.7, 0], s);
    cedarCones.setMatrixAt(idx * 2, dummy.matrix);
    setDummyMatrix(dummy, [x, y + 10.2 * s, z], [0, idx * 0.9, 0], s * 0.78);
    cedarCones.setMatrixAt(idx * 2 + 1, dummy.matrix);
  });
  scene.add(cedarTrunks, cedarCones);
  disposables.push(cedarTrunks, cedarCones);

  // Japanese Red Maple & Cherry Blossom Canopies
  const mapleCoords = [
    [-7.2, -2.6, -22, 1.05],
    [7.4, -2.6, -28, 1.15],
    [-7.5, -2.6, -74, 1.2],
    [7.6, -2.6, -90, 1.1],
  ];
  const sakuraCoords = [
    [7.2, -2.6, -54, 1.12],
    [-7.4, -2.6, -64, 1.08],
    [7.5, -2.6, -104, 1.16],
  ];
  const broadTrunkGeo = new THREE.CylinderGeometry(0.18, 0.34, 5.2, 7);
  const canopyGeo = new THREE.IcosahedronGeometry(2.1, 1);
  disposables.push(broadTrunkGeo, canopyGeo);

  const allBroad = [...mapleCoords, ...sakuraCoords];
  const broadTrunks = new THREE.InstancedMesh(broadTrunkGeo, mats.cedarWood, allBroad.length);
  allBroad.forEach(([x, y, z, s], idx) => {
    setDummyMatrix(dummy, [x, y + 2.5 * s, z], [0.05, idx * 1.1, 0.04], s);
    broadTrunks.setMatrixAt(idx, dummy.matrix);
  });
  scene.add(broadTrunks);
  disposables.push(broadTrunks);

  const mapleCanopies = new THREE.InstancedMesh(canopyGeo, mats.mapleLeaf, mapleCoords.length * 2);
  mapleCoords.forEach(([x, y, z, s], idx) => {
    setDummyMatrix(dummy, [x, y + 5.2 * s, z], [0.1, idx, 0], [1.2 * s, 0.65 * s, 1.1 * s]);
    mapleCanopies.setMatrixAt(idx * 2, dummy.matrix);
    setDummyMatrix(dummy, [x + 1.1, y + 4.4 * s, z + 0.8], [0, idx + 1, 0.1], [0.85 * s, 0.55 * s, 0.85 * s]);
    mapleCanopies.setMatrixAt(idx * 2 + 1, dummy.matrix);
  });
  scene.add(mapleCanopies);
  disposables.push(mapleCanopies);

  const sakuraCanopies = new THREE.InstancedMesh(canopyGeo, mats.sakuraLeaf, sakuraCoords.length * 2);
  sakuraCoords.forEach(([x, y, z, s], idx) => {
    setDummyMatrix(dummy, [x, y + 5.2 * s, z], [0.1, idx, 0], [1.25 * s, 0.68 * s, 1.15 * s]);
    sakuraCanopies.setMatrixAt(idx * 2, dummy.matrix);
    setDummyMatrix(dummy, [x - 1.0, y + 4.5 * s, z - 0.7], [0, idx + 2, 0.1], [0.9 * s, 0.55 * s, 0.9 * s]);
    sakuraCanopies.setMatrixAt(idx * 2 + 1, dummy.matrix);
  });
  scene.add(sakuraCanopies);
  disposables.push(sakuraCanopies);

  // Bamboo Clusters
  const bambooClusters = [
    [-6.6, -2.65, -32],
    [6.6, -2.65, -38],
    [-6.8, -2.65, -44],
    [6.8, -2.65, -80],
    [-6.8, -2.65, -86],
  ];
  const bambooGeo = new THREE.CylinderGeometry(0.06, 0.08, 7.6, 6);
  disposables.push(bambooGeo);
  const bambooMesh = new THREE.InstancedMesh(bambooGeo, mats.bamboo, bambooClusters.length * 5);
  let bIdx = 0;
  bambooClusters.forEach(([cx, cy, cz]) => {
    for (let k = 0; k < 5; k++) {
      const ox = ((k % 3) - 1) * 0.38;
      const oz = (Math.floor(k / 3) - 0.5) * 0.42;
      setDummyMatrix(
        dummy,
        [cx + ox, cy + 3.6, cz + oz],
        [(k - 2) * 0.03, k, (k % 2 === 0 ? 1 : -1) * 0.04],
        [1, 0.85 + k * 0.08, 1]
      );
      bambooMesh.setMatrixAt(bIdx++, dummy.matrix);
    }
  });
  scene.add(bambooMesh);
  disposables.push(bambooMesh);

  // Hanging Wisteria Clusters
  const wisteriaCoords = [
    [-2.4, 2.7, -34],
    [2.4, 2.65, -40],
    [-2.2, 2.75, -46],
    [5.4, 3.2, -55],
    [-5.5, 3.1, -64],
  ];
  const wisteriaGeo = new THREE.ConeGeometry(0.24, 1.35, 6);
  disposables.push(wisteriaGeo);
  const wisteriaMesh = new THREE.InstancedMesh(wisteriaGeo, mats.wisteria, wisteriaCoords.length * 3);
  let wIdx = 0;
  wisteriaCoords.forEach(([wx, wy, wz]) => {
    [-0.25, 0, 0.25].forEach((ox, k) => {
      setDummyMatrix(dummy, [wx + ox, wy - k * 0.1, wz + ox * 0.5], [Math.PI, 0, 0], 0.85 + k * 0.1);
      wisteriaMesh.setMatrixAt(wIdx++, dummy.matrix);
    });
  });
  scene.add(wisteriaMesh);
  disposables.push(wisteriaMesh);

  // Foreground Moss-Covered Rocks & Bushes
  const rockGeo = new THREE.DodecahedronGeometry(0.65, 0);
  const bushGeo = new THREE.IcosahedronGeometry(0.55, 1);
  disposables.push(rockGeo, bushGeo);

  const rockCount = 34;
  const rocksMesh = new THREE.InstancedMesh(rockGeo, mats.darkStone, rockCount);
  const mossMesh = new THREE.InstancedMesh(rockGeo, mats.moss, rockCount);

  for (let i = 0; i < rockCount; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const z = -6 - i * 3.1;
    const x = side * (2.6 + ((i * 1.37) % 3.4));
    const sy = 0.55 + (i % 3) * 0.2;
    const sx = 0.8 + (i % 4) * 0.28;
    setDummyMatrix(dummy, [x, -2.45, z], [i * 0.3, i * 0.9, 0], [sx, sy, sx * 0.9]);
    rocksMesh.setMatrixAt(i, dummy.matrix);

    setDummyMatrix(
      dummy,
      [x, -2.45 + sy * 0.32, z],
      [i * 0.3, i * 0.9, 0],
      [sx * 0.82, sy * 0.42, sx * 0.78]
    );
    mossMesh.setMatrixAt(i, dummy.matrix);
  }
  scene.add(rocksMesh, mossMesh);
  disposables.push(rocksMesh, mossMesh);

  const bushCount = 40;
  const bushesMesh = new THREE.InstancedMesh(bushGeo, mats.moss, bushCount);
  for (let i = 0; i < bushCount; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const z = -5 - i * 2.65;
    const x = side * (3.1 + ((i * 1.7) % 4.2));
    const s = 0.7 + (i % 4) * 0.25;
    setDummyMatrix(dummy, [x, -2.35, z], [0, i * 0.8, 0], [s * 1.2, s * 0.68, s]);
    bushesMesh.setMatrixAt(i, dummy.matrix);
  }
  scene.add(bushesMesh);
  disposables.push(bushesMesh);
}

