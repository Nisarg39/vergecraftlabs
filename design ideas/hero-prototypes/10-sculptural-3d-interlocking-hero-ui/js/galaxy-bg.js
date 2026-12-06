import { createSpiralGalaxy, createStarfield } from "./galaxy-layers.js";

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
    antialias: false,
    powerPreference: "high-performance",
  });
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(pixelRatio);
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 90);
  camera.position.set(0, 1.6, 15.5);

  const galaxy = createSpiralGalaxy(THREE);
  const starfield = createStarfield(THREE);

  galaxy.group.position.set(0, -0.3, -4.8);
  galaxy.group.rotation.set(-0.52, 0.2, 0.18);
  scene.add(starfield.points, galaxy.group);

  const resize = () => {
    const w = Math.max(1, window.innerWidth);
    const h = Math.max(1, window.innerHeight);
    camera.aspect = w / h;
    camera.position.z = w < 640 ? 19.5 : 15.5;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  };

  const ro = new ResizeObserver(resize);
  ro.observe(document.documentElement);
  resize();
  document.documentElement.classList.add("has-galaxy");

  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const diskPlane = new THREE.Plane();
  const diskNormal = new THREE.Vector3();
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

    sm.x += (state.pointer.nx - sm.x) * Math.min(1, dt * 3.2);
    sm.y += (state.pointer.ny - sm.y) * Math.min(1, dt * 3.2);
    sm.hover += (sm.targetHover - sm.hover) * Math.min(1, dt * 4.5);

    const pose = state.rigPose || { rotX: 0.56, rotY: 0, bobY: 0, pulse: 0 };

    // 3D parallax camera drift & galaxy tilt synced gently to the central black-hole computer
    camera.position.x = sm.x * 1.05;
    camera.position.y = 1.6 - sm.y * 0.7;
    camera.lookAt(0, -0.2, -4.8);

    galaxy.group.position.y = -0.3 + pose.bobY * 1.4;
    galaxy.group.rotation.x = -0.52 + (pose.rotX - 0.56) * 0.42 + sm.y * 0.06;
    galaxy.group.rotation.z = 0.14 - sm.x * 0.06;
    if (!state.reducedMotion) {
      // Keep galaxy rotation calm and slow while subtly coupling to computer orientation
      galaxy.group.rotation.y = 0.2 + t * 0.018 + pose.rotY * 0.18;
    }

    // Project pointer ray onto the tilted galactic disk plane for interactive hover ripple
    diskNormal.set(0, 1, 0).applyQuaternion(galaxy.group.quaternion).normalize();
    diskPlane.setFromNormalAndCoplanarPoint(diskNormal, galaxy.group.position);
    ndc.set(sm.x, -sm.y);
    raycaster.setFromCamera(ndc, camera);
    if (raycaster.ray.intersectPlane(diskPlane, hitWorld)) {
      hitLocal.copy(hitWorld);
      galaxy.group.worldToLocal(hitLocal);
      galaxy.material.uniforms.uMouseLocal.value.copy(hitLocal);
    }

    galaxy.material.uniforms.uTime.value = t;
    galaxy.material.uniforms.uHover.value = state.reducedMotion ? 0 : sm.hover;
    galaxy.material.uniforms.uPulse.value = state.reducedMotion ? 0 : pose.pulse;

    starfield.material.uniforms.uTime.value = t;
    starfield.material.uniforms.uHover.value = state.reducedMotion ? 0 : sm.hover;
    starfield.material.uniforms.uPulse.value = state.reducedMotion ? 0 : pose.pulse;
    starfield.material.uniforms.uPointer.value.set(sm.x, sm.y);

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
      galaxy.geometry.dispose();
      galaxy.material.dispose();
      starfield.geometry.dispose();
      starfield.material.dispose();
      renderer.dispose();
    },
  };
}
