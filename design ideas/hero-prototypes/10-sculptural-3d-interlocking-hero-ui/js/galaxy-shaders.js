export const GALAXY_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uHover;
  uniform float uPulse;
  uniform vec3 uMouseLocal;

  attribute float aSize;
  attribute float aPhase;
  attribute vec3 aColor;

  varying vec3 vColor;
  varying float vTwinkle;
  varying float vHoverBoost;

  void main() {
    vec3 pos = position;

    // Gentle black-hole accretion wave & inward gravitational pull synced to computer pulse
    float radius = length(pos.xz);
    vec2 inward = radius > 0.01 ? -pos.xz / radius : vec2(0.0);
    float gravWave = sin(radius * 0.55 + uTime * 0.85 + aPhase * 6.2831);
    pos.xz += inward * ((0.18 + 0.14 * uPulse) + 0.12 * gravWave);
    pos.y += sin(radius * 0.65 - uTime * 0.65 + aPhase) * 0.11;

    // Interactive mouse hover swirl, lift & radial ripple near cursor
    vec3 toStar = pos - uMouseLocal;
    float dist = length(toStar.xz);
    float influence = smoothstep(3.6, 0.0, dist) * uHover;
    if (influence > 0.001) {
      vec2 dir = dist > 0.0001 ? normalize(toStar.xz) : vec2(0.0, 1.0);
      vec2 tangent = vec2(-dir.y, dir.x);
      pos.xz += (dir * 0.75 + tangent * 1.05) * influence;
      pos.y += (0.28 + sin(uTime * 3.8 + aPhase * 6.2831) * 0.35) * influence;
    }

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float depthScale = clamp(20.0 / max(1.0, -mvPosition.z), 0.55, 3.0);
    gl_PointSize = aSize * uPixelRatio * depthScale * (1.0 + influence * 0.45);

    vColor = aColor;
    vTwinkle = 0.76 + 0.24 * sin(uTime * 1.8 + aPhase * 6.2831);
    vHoverBoost = influence;
  }
`;

export const GALAXY_FRAG = /* glsl */ `
  varying vec3 vColor;
  varying float vTwinkle;
  varying float vHoverBoost;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    if (d > 0.5) discard;

    float core = exp(-d * 6.4) * 1.25;
    float halo = exp(-d * 2.3) * 0.62;
    float alpha = (core + halo) * vTwinkle;

    vec3 hoverTint = vec3(0.204, 0.910, 0.620); // #34E89E
    vec3 col = mix(vColor, hoverTint, vHoverBoost * 0.68) * (1.18 + vHoverBoost * 1.35);
    gl_FragColor = vec4(col, clamp(alpha * (0.92 + vHoverBoost * 0.65), 0.0, 1.0));
  }
`;

export const STARFIELD_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uHover;
  uniform float uPulse;
  uniform vec2 uPointer;

  attribute float aSize;
  attribute float aPhase;
  attribute float aDepth;
  attribute vec3 aColor;

  varying vec3 vColor;
  varying float vTwinkle;
  varying float vHoverGlow;

  void main() {
    vec3 pos = position;
    // Depth-proportional parallax shift on mouse hover
    pos.x += uPointer.x * (1.3 - aDepth) * 2.6;
    pos.y -= uPointer.y * (1.3 - aDepth) * 1.7;

    // Calm inward gravitational pull toward the central black-hole supercomputer, synced to its pulse
    float centerDist = length(pos.xy);
    vec2 toCenter = centerDist > 0.01 ? -pos.xy / centerDist : vec2(0.0);
    float gravTide = sin(centerDist * 0.32 + uTime * 0.75 + aPhase * 6.2831);
    pos.xy += toCenter * (0.14 + 0.14 * uPulse + 0.12 * gravTide) * (0.35 + 0.65 * aDepth);

    vec4 mvPosPre = modelViewMatrix * vec4(pos, 1.0);
    vec4 clipPre = projectionMatrix * mvPosPre;
    vec2 ndcPre = clipPre.xy / max(0.0001, clipPre.w);
    vec2 pointerNdc = vec2(uPointer.x, -uPointer.y);
    vec2 deltaNdc = ndcPre - pointerNdc;
    float screenDist = length(deltaNdc);
    float prox = smoothstep(0.48, 0.0, screenDist) * uHover;

    // Interactive cursor swirl & radial push on nearby background stars
    if (prox > 0.001) {
      vec2 dir = screenDist > 0.0001 ? normalize(deltaNdc) : vec2(0.0, 1.0);
      vec2 tangent = vec2(-dir.y, dir.x);
      float push = (0.65 + aDepth * 0.9) * prox;
      pos.xy += (dir * 0.9 + tangent * 0.75) * push;
      pos.z += 0.35 * prox;
    }

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float depthScale = clamp(24.0 / max(1.0, -mvPosition.z), 0.45, 2.4);
    gl_PointSize = aSize * uPixelRatio * depthScale * (1.0 + prox * 0.45);

    vColor = aColor;
    vTwinkle = 0.68 + 0.32 * sin(uTime * 1.4 + aPhase * 6.2831);
    vHoverGlow = prox;
  }
`;

export const STARFIELD_FRAG = /* glsl */ `
  varying vec3 vColor;
  varying float vTwinkle;
  varying float vHoverGlow;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    if (d > 0.5) discard;

    float core = exp(-d * 5.8) * 1.15;
    float halo = exp(-d * 2.4) * 0.45 * vHoverGlow;
    float alpha = (core + halo) * vTwinkle * (0.9 + vHoverGlow * 0.85);
    vec3 mintHover = vec3(0.204, 0.910, 0.620); // #34E89E
    vec3 col = mix(vColor, mintHover, vHoverGlow * 0.72) * (1.1 + vHoverGlow * 1.1);
    gl_FragColor = vec4(col, clamp(alpha, 0.0, 1.0));
  }
`;
