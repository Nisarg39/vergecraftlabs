import {
  FIELD_BACKDROP_VERT,
  FIELD_BACKDROP_FRAG,
  SPACETIME_MESH_VERT,
  SPACETIME_MESH_FRAG,
} from "./galaxy-shaders.js";

export function createFieldBackdrop(THREE) {
  const geometry = new THREE.PlaneGeometry(2, 2);
  const material = new THREE.ShaderMaterial({
    vertexShader: FIELD_BACKDROP_VERT,
    fragmentShader: FIELD_BACKDROP_FRAG,
    transparent: true,
    depthWrite: false,
    depthTest: false,
    uniforms: {
      uTime: { value: 0 },
      uHover: { value: 0 },
      uPulse: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uResolution: { value: new THREE.Vector2(window.innerWidth || 1440, window.innerHeight || 900) },
    },
  });

  const mesh = new THREE.Mesh(geometry, material);
  mesh.frustumCulled = false;
  mesh.renderOrder = 0;

  return { mesh, geometry, material };
}

export function createSpacetimeMesh(THREE) {
  const geometry = new THREE.PlaneGeometry(36, 26, 96, 64);
  const material = new THREE.ShaderMaterial({
    vertexShader: SPACETIME_MESH_VERT,
    fragmentShader: SPACETIME_MESH_FRAG,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uHover: { value: 0 },
      uPulse: { value: 0 },
      uMouseLocal: { value: new THREE.Vector3(99, 99, 0) },
    },
  });

  const mesh = new THREE.Mesh(geometry, material);
  mesh.renderOrder = 1;

  const group = new THREE.Group();
  group.add(mesh);

  return { group, mesh, geometry, material };
}
