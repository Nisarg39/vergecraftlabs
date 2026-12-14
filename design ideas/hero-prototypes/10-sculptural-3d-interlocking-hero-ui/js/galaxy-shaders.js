export const FIELD_BACKDROP_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.999, 1.0);
  }
`;

export const FIELD_BACKDROP_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uHover;
  uniform float uPulse;
  uniform vec2 uPointer;
  uniform vec2 uResolution;

  varying vec2 vUv;

  float fieldWave(vec2 p, float t) {
    float v = 0.0;
    v += sin(p.x * 1.9 + t * 0.35 + sin(p.y * 1.4 - t * 0.25)) * 0.5;
    v += cos(p.y * 2.2 - t * 0.28 + cos(p.x * 1.6 + t * 0.32)) * 0.5;
    v += sin((p.x + p.y) * 1.35 + t * 0.22) * 0.35;
    return v;
  }

  void main() {
    float aspect = uResolution.x / max(1.0, uResolution.y);
    vec2 p = (vUv - 0.5) * vec2(aspect, 1.0) * 2.0;
    vec2 mouse = vec2(uPointer.x * aspect, -uPointer.y);

    // Subtle gravitational lensing bend around mouse pointer
    vec2 toMouse = p - mouse;
    float mDist = length(toMouse);
    float mInfluence = exp(-mDist * mDist * 2.6) * uHover;
    vec2 warped = p - toMouse * (0.24 * mInfluence);

    // Domain-warped electromagnetic contour field
    float t = uTime * 0.75;
    vec2 q = vec2(fieldWave(warped * 1.15, t), fieldWave(warped * 1.15 + vec2(3.1, 1.7), -t * 0.8));
    float f = fieldWave(warped * 1.35 + q * 0.55, t * 0.9);

    // Crisp anti-aliased topographic contour ridges
    float contourFreq = 7.5;
    float waveVal = f * contourFreq;
    float line = abs(fract(waveVal - 0.5) - 0.5) / max(0.001, fwidth(waveVal));
    float ridge = 1.0 - smoothstep(0.0, 1.65, line);

    // Slow concentric gravitational horizon ripples synced to central computer
    float cDist = length(p * vec2(0.85, 1.05));
    float ringWave = sin(cDist * 11.0 + uTime * 0.85 + uPulse * 0.35);
    float ringLine = smoothstep(0.92, 1.0, ringWave) * exp(-cDist * 0.95);

    // Deep aerospace aurora wash behind contours
    float nebula = smoothstep(-0.6, 1.1, f) * exp(-cDist * 0.65);

    vec3 cyan = vec3(0.18, 0.72, 0.98);
    vec3 mint = vec3(0.20, 0.91, 0.62);
    vec3 deepSlate = vec3(0.06, 0.14, 0.30);

    vec3 ridgeCol = mix(cyan, mint, 0.42 + 0.42 * sin(f * 2.2 + t));
    vec3 col = deepSlate * nebula * 0.55;
    col += ridgeCol * ridge * (0.12 + 0.22 * mInfluence) * exp(-cDist * 0.38);
    col += mix(mint, cyan, 0.5) * ringLine * (0.14 + 0.06 * uPulse);
    col += mix(cyan, mint, 0.6) * mInfluence * 0.16;

    // Soft vignette toward viewport edges
    float edgeFade = smoothstep(1.95, 0.35, cDist);
    float alpha = clamp((nebula * 0.26 + ridge * (0.18 + 0.26 * mInfluence) + ringLine * 0.2 + mInfluence * 0.18) * edgeFade, 0.0, 0.85);

    gl_FragColor = vec4(col, alpha);
  }
`;

export const SPACETIME_MESH_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uHover;
  uniform float uPulse;
  uniform vec3 uMouseLocal;

  varying vec2 vUv;
  varying float vWell;
  varying float vHover;
  varying float vRadius;

  void main() {
    vUv = uv;
    vec3 pos = position;

    // Gravitational spacetime well centered beneath the 3D quantum supercomputer
    float r = length(pos.xy);
    float well = exp(-r * r * 0.038);
    float tide = sin(r * 0.85 + uTime * 0.95) * 0.14 * exp(-r * 0.11);
    pos.z -= well * (2.6 + uPulse * 0.28) - tide;

    // Interactive cursor gravitational dimple across the 3D lattice
    float mDist = length(pos.xy - uMouseLocal.xy);
    float mWave = exp(-mDist * mDist * 0.12) * uHover;
    pos.z += mWave * (0.85 + 0.18 * sin(mDist * 2.2 - uTime * 4.0));

    vWell = well;
    vHover = mWave;
    vRadius = r;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

export const SPACETIME_MESH_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uPulse;

  varying vec2 vUv;
  varying float vWell;
  varying float vHover;
  varying float vRadius;

  float gridFactor(vec2 coord, float thickness) {
    vec2 g = abs(fract(coord - 0.5) - 0.5) / max(vec2(0.0005), fwidth(coord));
    float line = min(g.x, g.y);
    return 1.0 - smoothstep(0.0, thickness, line);
  }

  void main() {
    // Minor & major precision architectural spacetime grid lines
    vec2 minorCoord = vUv * vec2(32.0, 22.0);
    vec2 majorCoord = vUv * vec2(8.0, 5.5);

    float minorGrid = gridFactor(minorCoord, 1.15);
    float majorGrid = gridFactor(majorCoord, 1.55);

    // Subtle glowing precision crosshairs at major intersections
    vec2 majorDist = abs(fract(majorCoord - 0.5) - 0.5) / max(vec2(0.0005), fwidth(majorCoord));
    float node = (1.0 - smoothstep(0.0, 2.6, length(majorDist)));

    // Radial energy pulse traveling inward along the spacetime fabric
    float inwardPulse = smoothstep(0.75, 1.0, sin(vRadius * 1.1 + uTime * 1.15));

    vec3 slateLine = vec3(0.22, 0.45, 0.72);
    vec3 cyan = vec3(0.22, 0.74, 0.97);
    vec3 mint = vec3(0.20, 0.91, 0.62);

    vec3 col = slateLine * minorGrid * 0.42;
    col += mix(cyan, mint, vWell * 0.7 + vHover * 0.8) * majorGrid * (0.38 + vWell * 0.55 + vHover * 0.95);
    col += mint * node * (0.45 + vHover * 1.1);
    col += mix(cyan, mint, 0.5) * minorGrid * inwardPulse * (0.28 + 0.14 * uPulse);
    col += mint * minorGrid * vHover * 0.85;

    // Smooth elliptical fade so the 3D lattice dissolves cleanly into the void
    float fade = smoothstep(17.5, 4.5, vRadius);
    float alpha = clamp((minorGrid * 0.24 + majorGrid * 0.36 + node * 0.35 + vHover * 0.28) * fade, 0.0, 0.88);
    if (alpha < 0.005) discard;

    gl_FragColor = vec4(col, alpha);
  }
`;
