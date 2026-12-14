import { createFieldBackdrop, createSpacetimeMesh } from "./galaxy-layers.js";

function supportsWebGL2() {
  try {
    return !!(window.WebGL2RenderingContext && document.createElement("canvas").getContext("webgl2"));
  } catch {
    return false;
  }
}

export async function initGalaxyBackground({ canvas, state, signal }) {
  if (!canvas || !supportsWebGL2()) return null;

  let THREE;
  try {
    THREE = await import("three");
  } catch {
    return null;
  }

  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: "high-performance",
  });
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(pixelRatio);
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(46, 1, 0.1, 90);
  camera.position.set(0, 2.2, 14.5);

  const backdrop = createFieldBackdrop(THREE);
  const spacetime = createSpacetimeMesh(THREE);

  spacetime.group.position.set(0, -1.25, -3.6);
  spacetime.group.rotation.set(-1.02, 0, 0);
  scene.add(backdrop.mesh, spacetime.group);

  const resize = () => {
    const w = Math.max(1, window.innerWidth);
    const h = Math.max(1, window.innerHeight);
    camera.aspect = w / h;
    camera.position.z = w < 640 ? 18.5 : 14.5;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    backdrop.material.uniforms.uResolution.value.set(w, h);
  };

  const ro = new ResizeObserver(resize);
  ro.observe(document.documentElement);
  resize();
  document.documentElement.classList.add("has-galaxy");

  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const meshPlane = new THREE.Plane();
  const planeNormal = new THREE.Vector3();
  const hitWorld = new THREE.Vector3();
  const hitLocal = new THREE.Vector3();

  const sm = { x: 0, y: 0, hover: 0, targetHover: 0 };
  let lastNow = performance.now();
  let elapsed = 0;
  let rafId = 0;

  window.addEventListener("pointermove", () => {
    sm.targetHover = 1;
  }, { passive: true, signal });

  document.addEventListener("pointerleave", () => {
    sm.targetHover = 0;
  }, { passive: true, signal });

  const renderStep = (now) => {
    const dt = Math.min(0.05, (now - lastNow) * 0.001);
    lastNow = now;
    if (!state.reducedMotion) elapsed += dt;
    const t = elapsed;

    sm.x += (state.pointer.nx - sm.x) * Math.min(1, dt * 3.8);
    sm.y += (state.pointer.ny - sm.y) * Math.min(1, dt * 3.8);
    sm.hover += (sm.targetHover - sm.hover) * Math.min(1, dt * 4.5);

    const pose = state.rigPose || { rotX: 0.56, rotY: 0, bobY: 0, pulse: 0 };

    // Smooth 3D camera parallax
    camera.position.x = sm.x * 0.9;
    camera.position.y = 2.2 - sm.y * 0.6;
    camera.lookAt(0, -0.4, -3.6);

    // Sync spacetime lattice gently to the central 3D supercomputer orientation & breathing
    spacetime.group.position.y = -1.25 + pose.bobY * 1.1;
    spacetime.group.rotation.x = -1.02 + (pose.rotX - 0.56) * 0.36 + sm.y * 0.05;
    spacetime.group.rotation.z = pose.rotY * 0.14 - sm.x * 0.04;

    // Project pointer ray onto the 3D spacetime plane for interactive gravitational dimple
    planeNormal.set(0, 0, 1).applyQuaternion(spacetime.group.quaternion).normalize();
    meshPlane.setFromNormalAndCoplanarPoint(planeNormal, spacetime.group.position);
    ndc.set(sm.x, -sm.y);
    raycaster.setFromCamera(ndc, camera);
    if (raycaster.ray.intersectPlane(meshPlane, hitWorld)) {
      hitLocal.copy(hitWorld);
      spacetime.group.worldToLocal(hitLocal);
      spacetime.material.uniforms.uMouseLocal.value.copy(hitLocal);
    }

    const activeHover = state.reducedMotion ? 0 : sm.hover;
    const activePulse = state.reducedMotion ? 0 : pose.pulse;

    backdrop.material.uniforms.uTime.value = t;
    backdrop.material.uniforms.uHover.value = activeHover;
    backdrop.material.uniforms.uPulse.value = activePulse;
    backdrop.material.uniforms.uPointer.value.set(sm.x, sm.y);

    spacetime.material.uniforms.uTime.value = t;
    spacetime.material.uniforms.uHover.value = activeHover;
    spacetime.material.uniforms.uPulse.value = activePulse;

    renderer.render(scene, camera);
  };

  const loop = (now) => {
    if (signal.aborted) return;
    if (!document.hidden) renderStep(now);
    else lastNow = now;
    rafId = requestAnimationFrame(loop);
  };
  rafId = requestAnimationFrame(loop);

  return {
    dispose() {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      backdrop.geometry.dispose();
      backdrop.material.dispose();
      spacetime.geometry.dispose();
      spacetime.material.dispose();
      renderer.dispose();
    },
  };
}
