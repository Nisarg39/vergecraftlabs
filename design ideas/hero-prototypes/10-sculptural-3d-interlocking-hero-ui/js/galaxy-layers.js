import { GALAXY_VERT, GALAXY_FRAG, STARFIELD_VERT, STARFIELD_FRAG } from "./galaxy-shaders.js";

export function createSpiralGalaxy(THREE) {
  const count = 5200;
  const arms = 3;
  const maxRadius = 13.5;

  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const phases = new Float32Array(count);

  const coreColor = new THREE.Color(0xf4f7fc);
  const mintColor = new THREE.Color(0x34e89e);
  const cyanColor = new THREE.Color(0x38bdf8);
  const outerColor = new THREE.Color(0x1e3a6e);
  const tmpColor = new THREE.Color();

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    const t = Math.pow(Math.random(), 1.55);
    const radius = 0.15 + t * maxRadius;
    const armAngle = ((i % arms) / arms) * Math.PI * 2;
    const spinAngle = radius * 0.58;

    const scatter = (0.28 + radius * 0.16) * (Math.random() - 0.5);
    const angle = armAngle + spinAngle + scatter;

    positions[i3] = Math.cos(angle) * radius + (Math.random() - 0.5) * 0.55;
    positions[i3 + 1] = (Math.random() - 0.5) * (0.85 * (1 - t * 0.65) + 0.12);
    positions[i3 + 2] = Math.sin(angle) * radius + (Math.random() - 0.5) * 0.55;

    if (t < 0.22) {
      tmpColor.lerpColors(coreColor, cyanColor, t / 0.22);
    } else if (t < 0.58) {
      const midTarget = i % 3 === 0 ? mintColor : cyanColor;
      tmpColor.lerpColors(cyanColor, midTarget, (t - 0.22) / 0.36);
    } else {
      tmpColor.lerpColors(i % 4 === 0 ? mintColor : cyanColor, outerColor, (t - 0.58) / 0.42);
    }

    colors[i3] = tmpColor.r;
    colors[i3 + 1] = tmpColor.g;
    colors[i3 + 2] = tmpColor.b;

    sizes[i] = (1.1 + Math.random() * 2.1) * (1.2 - t * 0.45);
    phases[i] = Math.random();
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));
  geometry.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
  geometry.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));

  const material = new THREE.ShaderMaterial({
    vertexShader: GALAXY_VERT,
    fragmentShader: GALAXY_FRAG,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
      uHover: { value: 0 },
      uPulse: { value: 0 },
      uMouseLocal: { value: new THREE.Vector3(99, 0, 99) },
    },
  });

  const points = new THREE.Points(geometry, material);
  const group = new THREE.Group();
  group.add(points);

  return { group, points, geometry, material };
}

export function createStarfield(THREE) {
  const count = 2600;
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const phases = new Float32Array(count);
  const depths = new Float32Array(count);

  const palette = [
    new THREE.Color(0xf4f7fc),
    new THREE.Color(0xcbd5e1),
    new THREE.Color(0x7dd3fc),
    new THREE.Color(0x6ee7b7),
  ];

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    const depth = Math.random();
    const isLowerFill = i >= 1800;
    positions[i3] = (Math.random() - 0.5) * 48;
    positions[i3 + 1] = isLowerFill
      ? -16 + Math.random() * 16
      : (Math.random() - 0.5) * 30;
    positions[i3 + 2] = -28 + depth * 22;

    const c = palette[Math.floor(Math.random() * palette.length)];
    colors[i3] = c.r;
    colors[i3 + 1] = c.g;
    colors[i3 + 2] = c.b;

    sizes[i] = 1.05 + depth * 1.65;
    phases[i] = Math.random();
    depths[i] = depth;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));
  geometry.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
  geometry.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));
  geometry.setAttribute("aDepth", new THREE.BufferAttribute(depths, 1));

  const material = new THREE.ShaderMaterial({
    vertexShader: STARFIELD_VERT,
    fragmentShader: STARFIELD_FRAG,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
      uHover: { value: 0 },
      uPulse: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
    },
  });

  const points = new THREE.Points(geometry, material);
  return { points, geometry, material };
}
