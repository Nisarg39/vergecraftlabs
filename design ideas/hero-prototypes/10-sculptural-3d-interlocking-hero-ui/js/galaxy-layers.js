import { VIGNETTE_VERT, VIGNETTE_FRAG } from "./galaxy-shaders.js";
import { createPipeTextures } from "./galaxy-textures.js";

function placeOnRing(obj, r, phi) {
  obj.position.set(Math.cos(phi) * r, 0, Math.sin(phi) * r);
  obj.rotation.y = -phi;
  return obj;
}

export function createConcentricChamber(THREE) {
  const chamberGroup = new THREE.Group();
  const tex = createPipeTextures(THREE);

  const pipeArmorMat = new THREE.MeshPhysicalMaterial({
    map: tex.pipeMap,
    bumpMap: tex.pipeBump,
    bumpScale: 0.022,
    roughnessMap: tex.pipeRoughness,
    emissiveMap: tex.pipeEmissive,
    emissive: 0xffffff,
    emissiveIntensity: 0.55,
    metalness: 0.88,
    roughness: 0.26,
    clearcoat: 0.96,
    clearcoatRoughness: 0.14,
    envMapIntensity: 0.95,
  });

  const cryoSilverMat = new THREE.MeshPhysicalMaterial({
    color: 0x6f84a0,
    metalness: 0.88,
    roughness: 0.22,
    clearcoat: 0.92,
    clearcoatRoughness: 0.14,
    envMapIntensity: 0.95,
  });

  const darkClampMat = new THREE.MeshPhysicalMaterial({
    color: 0x0e192f,
    metalness: 0.86,
    roughness: 0.30,
    clearcoat: 0.8,
    bumpMap: tex.pipeBump,
    bumpScale: 0.01,
  });

  const trimCyanMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x38bdf8,
    emissiveIntensity: 1.35,
    roughness: 0.2,
    metalness: 0.4,
  });

  const trimMintMat = new THREE.MeshStandardMaterial({
    color: 0x34e89e,
    emissive: 0x34e89e,
    emissiveIntensity: 1.4,
    roughness: 0.2,
    metalness: 0.4,
  });

  const ledAmberMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0xfacc15,
    emissiveIntensity: 1.45,
    roughness: 0.2,
    metalness: 0.3,
  });

  // 5 Concentric stepped 3D machined titanium cryo-conduit rings extending outward from the computer
  const specs = [
    { r: 3.45, tube: 0.14, y: -0.35, arcs: 3, gap: 0.18, speed: 0.065, trim: "mint",  lag: 1.0,  collars: 2 },
    { r: 4.85, tube: 0.18, y: -0.75, arcs: 4, gap: 0.16, speed: -0.048, trim: "cyan", lag: 0.82, collars: 2 },
    { r: 6.45, tube: 0.22, y: -1.25, arcs: 3, gap: 0.20, speed: 0.034, trim: "mint",  lag: 0.66, collars: 3 },
    { r: 8.35, tube: 0.26, y: -1.85, arcs: 5, gap: 0.14, speed: -0.024, trim: "cyan", lag: 0.50, collars: 3 },
    { r: 10.6, tube: 0.30, y: -2.55, arcs: 4, gap: 0.16, speed: 0.016, trim: "mint",  lag: 0.36, collars: 3 },
  ];

  const rings = [];
  const disposables = [
    tex.pipeMap, tex.pipeBump, tex.pipeRoughness, tex.pipeEmissive,
    pipeArmorMat, cryoSilverMat, darkClampMat, trimCyanMat, trimMintMat, ledAmberMat,
  ];

  specs.forEach((sp, idx) => {
    const ringPivot = new THREE.Group();
    ringPivot.position.y = sp.y;

    const ringSpin = new THREE.Group();
    const arcStep = (Math.PI * 2) / sp.arcs;
    const arcSpan = arcStep - sp.gap;
    const accentMat = sp.trim === "mint" ? trimMintMat : trimCyanMat;

    // 1. Main armored cryo-conduit pipe arc
    const segGeo = new THREE.TorusGeometry(sp.r, sp.tube, 22, 64, arcSpan);
    // 2. Parallel brushed cryo-silver secondary micro-conduit riding the upper-outer shoulder
    const subPipeGeo = new THREE.TorusGeometry(sp.r + sp.tube * 0.84, sp.tube * 0.22, 12, 56, arcSpan * 0.94);
    // 3. Recessed inner structural rail
    const innerRailGeo = new THREE.TorusGeometry(sp.r - sp.tube * 0.96, sp.tube * 0.26, 12, 56, arcSpan * 0.94);
    // 4. Hairline glowing optical energy bus tucked inside inner bevel
    const trimGeo = new THREE.TorusGeometry(sp.r - sp.tube * 0.72, 0.014, 8, 56, arcSpan * 0.84);

    // 5. End-cap induction flange geometries (caps both cut ends of every pipe arc cleanly)
    const capBulkheadGeo = new THREE.CylinderGeometry(sp.tube * 1.18, sp.tube * 1.18, sp.tube * 0.34, 24);
    capBulkheadGeo.rotateX(Math.PI / 2);
    const capRingGeo = new THREE.TorusGeometry(sp.tube * 1.12, sp.tube * 0.13, 10, 24);
    const capCoreGeo = new THREE.CylinderGeometry(sp.tube * 0.56, sp.tube * 0.56, sp.tube * 0.38, 18);
    capCoreGeo.rotateX(Math.PI / 2);

    // 6. Mid-arc ribbed compression sleeve collar + saddle housing + radial heat-sink fin + LED pip
    const sleeveRingGeo = new THREE.TorusGeometry(sp.tube * 1.07, sp.tube * 0.14, 10, 24);
    const saddleGeo = new THREE.BoxGeometry(sp.tube * 2.55, sp.tube * 0.85, sp.tube * 0.95);
    const finGeo = new THREE.BoxGeometry(sp.tube * 0.9, sp.tube * 0.22, sp.tube * 0.65);
    const ledGeo = new THREE.BoxGeometry(sp.tube * 0.28, sp.tube * 0.16, sp.tube * 0.52);

    disposables.push(
      segGeo, subPipeGeo, innerRailGeo, trimGeo,
      capBulkheadGeo, capRingGeo, capCoreGeo,
      sleeveRingGeo, saddleGeo, finGeo, ledGeo
    );

    for (let a = 0; a < sp.arcs; a++) {
      const startA = a * arcStep + idx * 0.55;
      const endA = startA + arcSpan;

      const segMesh = new THREE.Mesh(segGeo, pipeArmorMat);
      segMesh.rotation.x = Math.PI / 2;
      segMesh.rotation.z = startA;
      ringSpin.add(segMesh);

      const subPipe = new THREE.Mesh(subPipeGeo, cryoSilverMat);
      subPipe.rotation.x = Math.PI / 2;
      subPipe.rotation.z = startA + arcSpan * 0.03;
      subPipe.position.y = sp.tube * 0.46;
      ringSpin.add(subPipe);

      const innerRail = new THREE.Mesh(innerRailGeo, darkClampMat);
      innerRail.rotation.x = Math.PI / 2;
      innerRail.rotation.z = startA + arcSpan * 0.03;
      ringSpin.add(innerRail);

      if (a % 2 === 0 || idx < 2) {
        const trimMesh = new THREE.Mesh(trimGeo, accentMat);
        trimMesh.rotation.x = Math.PI / 2;
        trimMesh.rotation.z = startA + arcSpan * 0.08;
        trimMesh.position.y = sp.tube * 0.44;
        ringSpin.add(trimMesh);
      }

      // Machined induction coupling flanges sealing BOTH cut ends of each pipe segment
      for (const endPhi of [startA, endA]) {
        const flange = new THREE.Group();
        flange.add(
          new THREE.Mesh(capBulkheadGeo, darkClampMat),
          new THREE.Mesh(capRingGeo, cryoSilverMat),
          new THREE.Mesh(capCoreGeo, accentMat)
        );
        placeOnRing(flange, sp.r, endPhi);
        ringSpin.add(flange);
      }

      // Ribbed compression collars + clamp housings + cooling fins spaced evenly along each arc
      for (let c = 1; c <= sp.collars; c++) {
        const phi = startA + (c / (sp.collars + 1)) * arcSpan;
        const collar = new THREE.Group();

        const ribL = new THREE.Mesh(sleeveRingGeo, cryoSilverMat);
        ribL.position.z = -sp.tube * 0.34;
        const ribR = new THREE.Mesh(sleeveRingGeo, cryoSilverMat);
        ribR.position.z = sp.tube * 0.34;

        const saddle = new THREE.Mesh(saddleGeo, darkClampMat);
        saddle.position.y = sp.tube * 0.56;

        // Outer radial cooling fin rib extending from the clamp
        const fin = new THREE.Mesh(finGeo, cryoSilverMat);
        fin.position.set(sp.tube * 1.45, sp.tube * 0.1, 0);

        // Glowing micro-telemetry LED tucked on top of the saddle clamp
        const ledMat = (idx + a + c) % 4 === 0 ? ledAmberMat : accentMat;
        const led = new THREE.Mesh(ledGeo, ledMat);
        led.position.set(0, sp.tube * 0.99, 0);

        collar.add(ribL, ribR, saddle, fin, led);
        placeOnRing(collar, sp.r, phi);
        ringSpin.add(collar);
      }
    }

    ringPivot.add(ringSpin);
    chamberGroup.add(ringPivot);

    rings.push({
      pivot: ringPivot,
      spin: ringSpin,
      baseY: sp.y,
      speed: sp.speed,
      lag: sp.lag,
      curRotX: 0,
      curRotZ: 0,
      velRotX: 0,
      velRotZ: 0,
    });
  });

  return { chamberGroup, rings, specs, disposables };
}

export function createDarkroomVignette(THREE) {
  const geometry = new THREE.PlaneGeometry(2, 2);
  const material = new THREE.ShaderMaterial({
    vertexShader: VIGNETTE_VERT,
    fragmentShader: VIGNETTE_FRAG,
    transparent: true,
    depthWrite: false,
    depthTest: false,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.frustumCulled = false;
  mesh.renderOrder = 10;
  return { mesh, geometry, material };
}
