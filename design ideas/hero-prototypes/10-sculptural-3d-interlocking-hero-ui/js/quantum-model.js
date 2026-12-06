/**
 * High-detail 3D Quantum Supercomputer assembly:
 * - Perforated satin-ceramic torus shell + inner dark titanium core + 2 helical sculpted ribs
 * - Dark mirror quantum well with concentric titanium rings and glowing #34E89E core ring
 * - Levitating geodesic-perforated sphere revealing an inner wireframe lattice & glowing core
 * - Curved translucent holographic HUD visor screens
 */
function createHelicalRib(THREE, R, rTube, turns, tubeRadius, mat) {
  const pts = [];
  const steps = 160;
  for (let i = 0; i <= steps; i++) {
    const u = (i / steps) * Math.PI * 2;
    const v = u * turns;
    const x = (R + rTube * Math.cos(v)) * Math.cos(u);
    const z = (R + rTube * Math.cos(v)) * Math.sin(u);
    const y = rTube * Math.sin(v);
    pts.push(new THREE.Vector3(x, y, z));
  }
  const curve = new THREE.CatmullRomCurve3(pts, true);
  return new THREE.Mesh(new THREE.TubeGeometry(curve, 160, tubeRadius, 12, true), mat);
}

export function createQuantumComputer3D(THREE, tex) {
  const root = new THREE.Group();

  const ceramicShell = new THREE.MeshPhysicalMaterial({
    color: 0xe3e8ef,
    bumpMap: tex.ceramicBump,
    bumpScale: 0.005,
    metalness: 0.16,
    roughness: 0.2,
    clearcoat: 0.94,
    clearcoatRoughness: 0.08,
    alphaMap: tex.torusAlpha,
    alphaTest: 0.45,
    side: THREE.DoubleSide,
  });

  const ceramicSolid = new THREE.MeshPhysicalMaterial({
    color: 0xd8dfe8,
    bumpMap: tex.ceramicBump,
    bumpScale: 0.004,
    metalness: 0.22,
    roughness: 0.22,
    clearcoat: 0.9,
  });

  const darkTitanium = new THREE.MeshStandardMaterial({
    color: 0x101828,
    metalness: 0.9,
    roughness: 0.24,
  });

  const mirrorWell = new THREE.MeshPhysicalMaterial({
    color: 0x070e1c,
    metalness: 0.96,
    roughness: 0.07,
    clearcoat: 1.0,
  });

  const sphereShellMat = new THREE.MeshPhysicalMaterial({
    color: 0xbac6d6,
    bumpMap: tex.ceramicBump,
    bumpScale: 0.006,
    metalness: 0.36,
    roughness: 0.28,
    clearcoat: 0.85,
    clearcoatRoughness: 0.14,
    alphaMap: tex.sphereAlpha,
    alphaTest: 0.45,
    side: THREE.DoubleSide,
  });

  const quantumCoreMat = new THREE.MeshStandardMaterial({
    color: 0x9efce0,
    emissive: 0x34e89e,
    emissiveIntensity: 4.2,
    roughness: 0.12,
  });

  const innerGlowMat = new THREE.MeshBasicMaterial({
    color: 0x34e89e,
    transparent: true,
    opacity: 0.52,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const latticeMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    metalness: 0.85,
    roughness: 0.2,
    wireframe: true,
  });

  const hudMat = new THREE.MeshBasicMaterial({
    map: tex.hudTex,
    transparent: true,
    opacity: 0.82,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  // 1. Perforated Torus + Helical Sculpted Ribs + Inner Dark Titanium Core
  const torusGroup = new THREE.Group();
  const outerTorus = new THREE.Mesh(new THREE.TorusGeometry(1.78, 0.48, 40, 112), ceramicShell);
  outerTorus.rotation.x = Math.PI / 2;
  const innerTorus = new THREE.Mesh(new THREE.TorusGeometry(1.76, 0.36, 32, 84), darkTitanium);
  innerTorus.rotation.x = Math.PI / 2;

  const helixA = createHelicalRib(THREE, 1.78, 0.49, 3, 0.055, ceramicSolid);
  const helixB = createHelicalRib(THREE, 1.78, 0.47, -2, 0.038, darkTitanium);

  const lowerSkirt = new THREE.Mesh(new THREE.TorusGeometry(2.14, 0.1, 20, 96), ceramicSolid);
  lowerSkirt.rotation.x = Math.PI / 2;
  lowerSkirt.position.y = -0.18;

  const innerBezel = new THREE.Mesh(new THREE.TorusGeometry(1.38, 0.06, 18, 84), darkTitanium);
  innerBezel.rotation.x = Math.PI / 2;
  innerBezel.position.y = 0.22;

  const wellDisc = new THREE.Mesh(new THREE.CylinderGeometry(1.38, 1.38, 0.08, 64), mirrorWell);
  wellDisc.position.y = -0.24;

  const energyRing = new THREE.Mesh(new THREE.TorusGeometry(1.04, 0.02, 12, 72), quantumCoreMat);
  energyRing.rotation.x = Math.PI / 2;
  energyRing.position.y = -0.19;

  torusGroup.add(outerTorus, innerTorus, helixA, helixB, lowerSkirt, innerBezel, wellDisc, energyRing);
  root.add(torusGroup);

  // 2. Levitating Geodesic-Perforated Sphere + Glowing Quantum Core
  const sphereGroup = new THREE.Group();
  sphereGroup.position.y = 0.62;
  const outerSphere = new THREE.Mesh(new THREE.SphereGeometry(0.72, 56, 42), sphereShellMat);
  const innerGlowShell = new THREE.Mesh(new THREE.SphereGeometry(0.65, 32, 24), innerGlowMat);
  const innerLattice = new THREE.Mesh(new THREE.IcosahedronGeometry(0.62, 1), latticeMat);
  const innerSphereCore = new THREE.Mesh(new THREE.IcosahedronGeometry(0.56, 2), quantumCoreMat);
  const coreLight = new THREE.PointLight(0x34e89e, 5.2, 7.5, 1.4);
  sphereGroup.add(outerSphere, innerGlowShell, innerLattice, innerSphereCore, coreLight);
  root.add(sphereGroup);

  // 3. Curved Translucent Holographic HUD Visor Screens
  const hudGroup = new THREE.Group();
  const hudArc1 = new THREE.Mesh(
    new THREE.CylinderGeometry(2.42, 2.42, 1.08, 48, 1, true, Math.PI * 0.68, Math.PI * 0.64),
    hudMat
  );
  hudArc1.position.y = 0.76;

  const hudArc2 = new THREE.Mesh(
    new THREE.CylinderGeometry(2.62, 2.62, 0.76, 40, 1, true, -Math.PI * 0.42, Math.PI * 0.36),
    hudMat
  );
  hudArc2.position.y = 0.58;

  const hudArc3 = new THREE.Mesh(
    new THREE.CylinderGeometry(2.56, 2.56, 0.72, 40, 1, true, Math.PI * 0.14, Math.PI * 0.32),
    hudMat
  );
  hudArc3.position.y = 0.54;

  hudGroup.add(hudArc1, hudArc2, hudArc3);
  root.add(hudGroup);

  // Enable realistic shadows on solid/perforated hardware meshes
  for (const obj of [outerTorus, innerTorus, helixA, helixB, lowerSkirt, innerBezel, wellDisc, outerSphere]) {
    obj.castShadow = true;
    obj.receiveShadow = true;
  }

  return { root, torusGroup, sphereGroup, innerSphereCore, innerLattice, hudGroup };
}
