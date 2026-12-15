import { createCoreElectricArcs } from "./quantum-core-arcs.js";

const HOLO_SHELL_VERT = /* glsl */ `
  varying vec3 vNormalW;
  varying vec3 vViewDir;
  varying vec3 vLocalPos;

  void main() {
    vLocalPos = position;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vNormalW = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - worldPos.xyz);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const HOLO_SHELL_FRAG = /* glsl */ `
  uniform float uTime;
  varying vec3 vNormalW;
  varying vec3 vViewDir;
  varying vec3 vLocalPos;

  void main() {
    float fresnel = pow(1.0 - abs(dot(normalize(vNormalW), normalize(vViewDir))), 1.65);
    float scan = 0.5 + 0.5 * sin(vLocalPos.y * 42.0 - uTime * 4.5);
    float fineScan = 0.5 + 0.5 * sin(vLocalPos.y * 115.0 + uTime * 7.0);
    float band = smoothstep(0.2, 0.92, scan) * 0.65 + fineScan * 0.25;

    vec3 deepHolo = vec3(0.014, 0.075, 0.135); // rich dark teal-cyan backing
    vec3 cyan = vec3(0.06, 0.64, 0.96);        // saturated #0FA3F5
    vec3 mint = vec3(0.08, 0.86, 0.54);        // saturated #14DB8A
    vec3 glowCol = mix(cyan, mint, 0.45 + 0.35 * sin(vLocalPos.y * 3.0 + uTime * 1.4));
    vec3 col = mix(deepHolo, glowCol, clamp(fresnel * 0.92 + band * 0.52, 0.0, 1.0));

    float alpha = clamp(0.24 + fresnel * 0.66 + band * 0.24, 0.24, 0.94);
    gl_FragColor = vec4(col * (0.86 + fresnel * 0.28), alpha);
  }
`;

const HOLO_BEAM_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const HOLO_BEAM_FRAG = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;

  void main() {
    float vFade = smoothstep(0.0, 0.22, vUv.y) * (1.0 - smoothstep(0.45, 1.0, vUv.y));
    float streaks = 0.55 + 0.45 * sin(vUv.x * 62.8318 + uTime * 1.8);
    float rise = 0.7 + 0.3 * sin(vUv.y * 28.0 - uTime * 5.2);

    vec3 mint = vec3(0.204, 0.910, 0.620);
    vec3 cyan = vec3(0.220, 0.741, 0.973);
    vec3 col = mix(mint, cyan, vUv.y);

    float alpha = vFade * (0.08 + streaks * 0.09) * rise;
    gl_FragColor = vec4(col, alpha);
  }
`;

export function createHologramCore(THREE) {
  const uniforms = { uTime: { value: 0 } };
  const sphereGroup = new THREE.Group();
  sphereGroup.position.y = 0.62;

  const holoShellMat = new THREE.ShaderMaterial({
    vertexShader: HOLO_SHELL_VERT,
    fragmentShader: HOLO_SHELL_FRAG,
    uniforms,
    transparent: true,
    blending: THREE.NormalBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  const holoWireMat = new THREE.MeshBasicMaterial({
    color: 0x34e89e,
    wireframe: true,
    transparent: true,
    opacity: 0.95,
    blending: THREE.NormalBlending,
    depthWrite: false,
  });

  const holoInnerWireMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    wireframe: true,
    transparent: true,
    opacity: 0.92,
    blending: THREE.NormalBlending,
    depthWrite: false,
  });

  const qubitMat = new THREE.MeshBasicMaterial({
    color: 0x10e898,
  });

  const bulbHaloInnerMat = new THREE.MeshBasicMaterial({
    color: 0x0ea5e9,
    transparent: true,
    opacity: 0.24,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const bulbHaloOuterMat = new THREE.MeshBasicMaterial({
    color: 0x10b981,
    transparent: true,
    opacity: 0.14,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const holoShell = new THREE.Mesh(new THREE.SphereGeometry(0.68, 44, 32), holoShellMat);
  holoShell.renderOrder = 2;
  const innerLattice = new THREE.Mesh(new THREE.IcosahedronGeometry(0.62, 1), holoWireMat);
  innerLattice.renderOrder = 3;
  const innerOcta = new THREE.Mesh(new THREE.OctahedronGeometry(0.44, 1), holoInnerWireMat);
  innerOcta.renderOrder = 3;
  const innerSphereCore = new THREE.Mesh(new THREE.SphereGeometry(0.2, 32, 24), qubitMat);
  const bulbHaloInner = new THREE.Mesh(new THREE.SphereGeometry(0.34, 32, 24), bulbHaloInnerMat);
  const bulbHaloOuter = new THREE.Mesh(new THREE.SphereGeometry(0.5, 32, 24), bulbHaloOuterMat);

  // Tilted holographic orbital data rings
  const ringMatA = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.88,
    blending: THREE.NormalBlending,
    depthWrite: false,
  });
  const ringMatB = new THREE.MeshBasicMaterial({
    color: 0x34e89e,
    transparent: true,
    opacity: 0.92,
    blending: THREE.NormalBlending,
    depthWrite: false,
  });

  const holoRingA = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.008, 8, 72), ringMatA);
  holoRingA.rotation.set(Math.PI * 0.38, 0.25, 0);

  const holoRingB = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.007, 8, 72), ringMatB);
  holoRingB.rotation.set(-Math.PI * 0.34, -0.4, 0.2);

  // Holographic data particles orbiting the core
  const pCount = 90;
  const pPos = new Float32Array(pCount * 3);
  for (let i = 0; i < pCount; i++) {
    const r = 0.56 + Math.random() * 0.38;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    pPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    pPos[i * 3 + 1] = r * Math.cos(phi);
    pPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
  const pMat = new THREE.PointsMaterial({
    color: 0x6ee7b7,
    size: 0.028,
    transparent: true,
    opacity: 0.82,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const holoParticles = new THREE.Points(pGeo, pMat);

  const coreLight = new THREE.PointLight(0x34e89e, 5.4, 8.0, 1.3);
  const coreArcs = createCoreElectricArcs(THREE, coreLight);

  sphereGroup.add(
    holoShell,
    innerLattice,
    innerOcta,
    innerSphereCore,
    bulbHaloInner,
    bulbHaloOuter,
    holoRingA,
    holoRingB,
    holoParticles,
    coreArcs.localGroup,
    coreLight
  );

  // Upward volumetric projection beam rising from the central quantum well
  const beamMat = new THREE.ShaderMaterial({
    vertexShader: HOLO_BEAM_VERT,
    fragmentShader: HOLO_BEAM_FRAG,
    uniforms,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const holoBeam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.98, 0.52, 1.32, 48, 1, true),
    beamMat
  );
  holoBeam.position.y = 0.44;

  return {
    sphereGroup,
    innerLattice,
    innerSphereCore,
    holoRingA,
    holoRingB,
    holoBeam,
    wellArcsGroup: coreArcs.wellGroup,
    updateCoreArcs: coreArcs.update,
    hologramUniforms: uniforms,
  };
}
