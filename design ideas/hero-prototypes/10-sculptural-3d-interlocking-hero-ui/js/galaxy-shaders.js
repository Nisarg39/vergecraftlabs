export const GALAXY_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uHover;
  uniform vec3 uMouseLocal;

  attribute float aSize;
  attribute float aPhase;
  attribute vec3 aColor;

  varying vec3 vColor;
  varying float vTwinkle;
  varying float vHoverBoost;

  void main() {
    vec3 pos = position;

    // Gentle vertical wave along spiral disk
    float radius = length(pos.xz);
    pos.y += sin(radius * 0.65 - uTime * 0.55 + aPhase) * 0.08;

    // Interactive mouse hover swirl & subtle repulsion near cursor
    vec3 toStar = pos - uMouseLocal;
    float dist = length(toStar.xz);
    float influence = smoothstep(3.4, 0.0, dist) * uHover;
    if (influence > 0.001) {
      vec2 dir = dist > 0.0001 ? normalize(toStar.xz) : vec2(0.0, 1.0);
      vec2 tangent = vec2(-dir.y, dir.x);
      pos.xz += (dir * 0.42 + tangent * 0.58) * influence;
      pos.y += sin(uTime * 3.0 + aPhase) * 0.22 * influence;
    }

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float depthScale = clamp(18.0 / max(1.0, -mvPosition.z), 0.35, 3.2);
    gl_PointSize = aSize * uPixelRatio * depthScale * (1.0 + influence * 1.15);

    vColor = aColor;
    vTwinkle = 0.72 + 0.28 * sin(uTime * 1.6 + aPhase * 6.2831);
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

    float core = exp(-d * 7.2);
    float halo = exp(-d * 2.5) * 0.42;
    float alpha = (core + halo) * vTwinkle;

    vec3 hoverTint = vec3(0.204, 0.910, 0.620); // #34E89E
    vec3 col = mix(vColor, hoverTint, vHoverBoost * 0.55) * (1.0 + vHoverBoost * 0.9);
    gl_FragColor = vec4(col, clamp(alpha * (0.82 + vHoverBoost * 0.5), 0.0, 1.0));
  }
`;

export const STARFIELD_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uHover;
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
    pos.x += uPointer.x * (1.2 - aDepth) * 1.6;
    pos.y -= uPointer.y * (1.2 - aDepth) * 1.0;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    // Screen-space proximity to pointer for subtle hover shimmer
    vec2 ndcPos = gl_Position.xy / max(0.0001, gl_Position.w);
    vec2 pointerNdc = vec2(uPointer.x, -uPointer.y);
    float screenDist = length(ndcPos - pointerNdc);
    float prox = smoothstep(0.42, 0.0, screenDist) * uHover;

    float depthScale = clamp(24.0 / max(1.0, -mvPosition.z), 0.3, 2.4);
    gl_PointSize = aSize * uPixelRatio * depthScale * (1.0 + prox * 0.85);

    vColor = aColor;
    vTwinkle = 0.62 + 0.38 * sin(uTime * 1.2 + aPhase * 6.2831);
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

    float alpha = exp(-d * 6.0) * vTwinkle * (0.75 + vHoverGlow * 0.65);
    vec3 col = mix(vColor, vec3(0.49, 0.83, 0.99), vHoverGlow * 0.5);
    gl_FragColor = vec4(col, clamp(alpha, 0.0, 1.0));
  }
`;
