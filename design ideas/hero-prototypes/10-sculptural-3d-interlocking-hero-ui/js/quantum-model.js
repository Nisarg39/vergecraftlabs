/**
 * High-detail 3D Quantum Supercomputer assembly:
 * - Perforated satin-ceramic torus shell + inner dark titanium core + 2 helical sculpted ribs
 * - Dark mirror quantum well with concentric titanium rings and glowing #34E89E core ring
 * - Levitating geodesic-perforated sphere revealing an inner wireframe lattice & glowing core
 * - Curved translucent holographic HUD visor screens
 */
import { createHologramCore } from "./quantum-hologram.js";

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
    map: tex.torusMap,
    bumpMap: tex.torusBump,
    bumpScale: 0.018,
    roughnessMap: tex.torusRoughness,
    emissiveMap: tex.torusEmissive,
    emissive: 0xffffff,
    emissiveIntensity: 0.65,
    metalness: 0.42,
    roughness: 0.28,
    clearcoat: 0.88,
    clearcoatRoughness: 0.12,
  });

  const ceramicSolid = new THREE.MeshPhysicalMaterial({
    color: 0xd0d9e4,
    bumpMap: tex.ceramicBump,
    bumpScale: 0.006,
    metalness: 0.34,
    roughness: 0.24,
    clearcoat: 0.88,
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

  const quantumCoreMat = new THREE.MeshStandardMaterial({
    color: 0x9efce0,
    emissive: 0x34e89e,
    emissiveIntensity: 4.2,
    roughness: 0.12,
  });

  const hudMat = new THREE.MeshBasicMaterial({
    map: tex.hudTex,
    transparent: true,
    opacity: 0.86,
    blending: THREE.NormalBlending,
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

  // 2. Volumetric Projected Quantum Hologram Core + Electric Crust Arcs
  const holo = createHologramCore(THREE);
  root.add(holo.holoBeam, holo.wellArcsGroup, holo.sphereGroup);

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
  for (const obj of [outerTorus, innerTorus, helixA, helixB, lowerSkirt, innerBezel, wellDisc]) {
    obj.castShadow = true;
    obj.receiveShadow = true;
  }

  return {
    root,
    torusGroup,
    sphereGroup: holo.sphereGroup,
    innerSphereCore: holo.innerSphereCore,
    innerLattice: holo.innerLattice,
    holoRingA: holo.holoRingA,
    holoRingB: holo.holoRingB,
    hologramUniforms: holo.hologramUniforms,
    updateCoreArcs: holo.updateCoreArcs,
    hudGroup,
  };
}
