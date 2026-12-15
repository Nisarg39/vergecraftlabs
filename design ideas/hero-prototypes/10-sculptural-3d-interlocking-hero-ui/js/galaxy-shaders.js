export const VIGNETTE_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

export const VIGNETTE_FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;

  void main() {
    vec2 p = vUv - 0.5;
    float r = length(p * vec2(1.08, 1.24));

    // Clean aerospace darkroom edge vignette protecting header & footer readability
    float edgeDark = smoothstep(0.36, 0.88, r);
    float topSafe = smoothstep(0.80, 0.99, vUv.y) * 0.65;
    float botSafe = smoothstep(0.20, 0.01, vUv.y) * 0.65;
    float mask = clamp(max(edgeDark * 0.86, max(topSafe, botSafe)), 0.0, 0.94);

    vec3 darkroom = vec3(0.020, 0.036, 0.082);
    float dither = (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0;
    gl_FragColor = vec4(darkroom + dither, mask);
  }
`;
