import { GALAXY_VERT, GALAXY_FRAG, STARFIELD_VERT, STARFIELD_FRAG } from "./galaxy-shaders.js";

export function createNebulaTexture(THREE) {
  const size = 256;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0.0, "rgba(244, 247, 252, 0.95)");
  g.addColorStop(0.24, "rgba(52, 232, 158, 0.55)");
  g.addColorStop(0.56, "rgba(56, 189, 248, 0.22)");
  g.addColorStop(1.0, "rgba(7, 12, 24, 0.0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createSpiralGalaxy(THREE, nebulaTex) {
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

    sizes[i] = (0.7 + Math.random() * 2.1) * (1.15 - t * 0.45);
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
      uMouseLocal: { value: new THREE.Vector3(99, 0, 99) },
    },
  });

  const points = new THREE.Points(geometry, material);
  const group = new THREE.Group();
  group.add(points);

  const nebulaSprites = [];
  for (let i = 0; i < 14; i++) {
    const isCore = i < 3;
    const mat = new THREE.SpriteMaterial({
      map: nebulaTex,
      color: isCore ? 0x7dd3fc : i % 2 === 0 ? 0x34e89e : 0x38bdf8,
      transparent: true,
      opacity: isCore ? 0.14 : 0.075,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const sprite = new THREE.Sprite(mat);
    if (isCore) {
      sprite.position.set((Math.random() - 0.5) * 1.2, (Math.random() - 0.5) * 0.3, (Math.random() - 0.5) * 1.2);
      sprite.scale.setScalar(5.8 + Math.random() * 2.4);
    } else {
      const r = 2.4 + Math.random() * 6.5;
      const a = ((i % arms) / arms) * Math.PI * 2 + r * 0.56;
      sprite.position.set(Math.cos(a) * r, (Math.random() - 0.5) * 0.4, Math.sin(a) * r);
      sprite.scale.setScalar(3.4 + Math.random() * 3.0);
    }
    group.add(sprite);
    nebulaSprites.push(sprite);
  }

  return { group, points, geometry, material, nebulaSprites };
}

export function createStarfield(THREE) {
  const count = 1800;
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
    positions[i3] = (Math.random() - 0.5) * 48;
    positions[i3 + 1] = (Math.random() - 0.5) * 30;
    positions[i3 + 2] = -28 + depth * 22;

    const c = palette[Math.floor(Math.random() * palette.length)];
    colors[i3] = c.r;
    colors[i3 + 1] = c.g;
    colors[i3 + 2] = c.b;

    sizes[i] = 0.65 + depth * 1.45;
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
      uPointer: { value: new THREE.Vector2(0, 0) },
    },
  });

  const points = new THREE.Points(geometry, material);
  return { points, geometry, material };
}
