import { VIGNETTE_VERT, VIGNETTE_FRAG } from "./galaxy-shaders.js";

function createMachinedRingBump(THREE) {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, 512, 512);

  // Circumferential brushed titanium micro-grain
  for (let i = 0; i < 1200; i++) {
    const y = (i * 17.3) % 512;
    const x = (i * 97) % 512;
    const w = 40 + (i % 80);
    ctx.fillStyle = i % 2 === 0 ? "#8e8e8e" : "#727272";
    ctx.fillRect(x, y, w, 1.5);
  }

  // Precision panel grooves matching the foreground quantum computer
  ctx.strokeStyle = "#262626";
  ctx.lineWidth = 4;
  for (const x of [128, 256, 384]) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 512); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(0, 256); ctx.lineTo(512, 256); ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 1);
  return tex;
}

export function createConcentricChamber(THREE) {
  const chamberGroup = new THREE.Group();
  const bumpMap = createMachinedRingBump(THREE);

  const obsidianTitanium = new THREE.MeshPhysicalMaterial({
    color: 0x0b152b,
    metalness: 0.92,
    roughness: 0.24,
    clearcoat: 1.0,
    clearcoatRoughness: 0.14,
    bumpMap,
    bumpScale: 0.012,
    envMapIntensity: 0.9,
  });

  const satinSlate = new THREE.MeshPhysicalMaterial({
    color: 0x13223e,
    metalness: 0.84,
    roughness: 0.28,
    clearcoat: 0.92,
    clearcoatRoughness: 0.16,
    bumpMap,
    bumpScale: 0.009,
    envMapIntensity: 0.85,
  });

  const trimCyanMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x38bdf8,
    emissiveIntensity: 1.15,
    roughness: 0.2,
    metalness: 0.5,
  });

  const trimMintMat = new THREE.MeshStandardMaterial({
    color: 0x34e89e,
    emissive: 0x34e89e,
    emissiveIntensity: 1.2,
    roughness: 0.2,
    metalness: 0.5,
  });

  // 5 Concentric stepped 3D machined titanium containment rings extending outward from the computer
  const specs = [
    { r: 3.45, tube: 0.14, y: -0.35, arcs: 3, gap: 0.18, speed: 0.065, trim: "mint", lag: 1.0 },
    { r: 4.85, tube: 0.18, y: -0.75, arcs: 4, gap: 0.16, speed: -0.048, trim: "cyan", lag: 0.82 },
    { r: 6.45, tube: 0.22, y: -1.25, arcs: 3, gap: 0.20, speed: 0.034, trim: "mint", lag: 0.66 },
    { r: 8.35, tube: 0.26, y: -1.85, arcs: 5, gap: 0.14, speed: -0.024, trim: "cyan", lag: 0.50 },
    { r: 10.6, tube: 0.30, y: -2.55, arcs: 4, gap: 0.16, speed: 0.016, trim: "none", lag: 0.36 },
  ];

  const rings = [];
  const disposables = [bumpMap, obsidianTitanium, satinSlate, trimCyanMat, trimMintMat];

  specs.forEach((sp, idx) => {
    const ringPivot = new THREE.Group();
    ringPivot.position.y = sp.y;

    const ringSpin = new THREE.Group();
    const arcStep = (Math.PI * 2) / sp.arcs;
    const arcSpan = arcStep - sp.gap;

    // Segmented machined titanium outer structural ring
    const segGeo = new THREE.TorusGeometry(sp.r, sp.tube, 18, 56, arcSpan);
    disposables.push(segGeo);

    // Subtle recessed inner bevel collar
    const innerCollarGeo = new THREE.TorusGeometry(sp.r - sp.tube * 0.92, sp.tube * 0.28, 12, 48, arcSpan * 0.94);
    disposables.push(innerCollarGeo);

    // Hairline optical fiber trim tucked neatly into the inner bevel
    const trimGeo = sp.trim !== "none"
      ? new THREE.TorusGeometry(sp.r - sp.tube * 0.72, 0.012, 8, 48, arcSpan * 0.78)
      : null;
    if (trimGeo) disposables.push(trimGeo);

    // Machined clamp brackets at each segment seam
    const clampGeo = new THREE.BoxGeometry(sp.tube * 2.35, sp.tube * 1.45, sp.tube * 0.75);
    disposables.push(clampGeo);

    for (let a = 0; a < sp.arcs; a++) {
      const startA = a * arcStep + idx * 0.55;

      const segMesh = new THREE.Mesh(segGeo, idx % 2 === 0 ? obsidianTitanium : satinSlate);
      segMesh.rotation.x = Math.PI / 2;
      segMesh.rotation.z = startA;
      ringSpin.add(segMesh);

      const collarMesh = new THREE.Mesh(innerCollarGeo, idx % 2 === 0 ? satinSlate : obsidianTitanium);
      collarMesh.rotation.x = Math.PI / 2;
      collarMesh.rotation.z = startA + arcSpan * 0.03;
      ringSpin.add(collarMesh);

      if (trimGeo && (a % 2 === 0)) {
        const trimMesh = new THREE.Mesh(trimGeo, sp.trim === "mint" ? trimMintMat : trimCyanMat);
        trimMesh.rotation.x = Math.PI / 2;
        trimMesh.rotation.z = startA + arcSpan * 0.11;
        trimMesh.position.y = sp.tube * 0.45;
        ringSpin.add(trimMesh);
      }

      // Precision titanium clamp right at segment end
      const clampAngle = startA;
      const clamp = new THREE.Mesh(clampGeo, satinSlate);
      clamp.position.set(Math.cos(clampAngle) * sp.r, 0, -Math.sin(clampAngle) * sp.r);
      clamp.rotation.y = clampAngle;
      ringSpin.add(clamp);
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
