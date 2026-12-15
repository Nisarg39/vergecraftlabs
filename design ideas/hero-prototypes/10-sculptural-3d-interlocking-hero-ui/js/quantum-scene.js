import { createQuantumTextures } from "./quantum-textures.js";
import { createQuantumComputer3D } from "./quantum-model.js";

function supportsWebGL2() {
  try {
    return !!(window.WebGL2RenderingContext && document.createElement("canvas").getContext("webgl2"));
  } catch {
    return false;
  }
}

export async function initQuantumScene({ canvas, state, onHoverLabel, signal }) {
  if (!canvas || !supportsWebGL2()) return null;

  let THREE, RoomEnvironment;
  try {
    THREE = await import("three");
    ({ RoomEnvironment } = await import("three/addons/environments/RoomEnvironment.js"));
  } catch {
    return null;
  }

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setClearColor(0x000000, 0);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();

  const scene = new THREE.Scene();
  scene.environment = envTex;
  scene.environmentIntensity = 0.72;

  const keyLight = new THREE.DirectionalLight(0xf4f7fc, 2.6);
  keyLight.position.set(4.2, 6.8, 4.8);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.near = 2;
  keyLight.shadow.camera.far = 16;
  keyLight.shadow.camera.left = keyLight.shadow.camera.bottom = -3.2;
  keyLight.shadow.camera.right = keyLight.shadow.camera.top = 3.2;
  keyLight.shadow.bias = -0.0005;
  keyLight.shadow.normalBias = 0.02;

  const mintRim = new THREE.DirectionalLight(0x34e89e, 1.9);
  mintRim.position.set(-5.0, 3.2, -3.5);
  const cyanFill = new THREE.DirectionalLight(0x38bdf8, 1.1);
  cyanFill.position.set(4.5, -1.5, -3.2);
  const hemi = new THREE.HemisphereLight(0xdce6f5, 0x070c18, 0.75);
  scene.add(keyLight, mintRim, cyanFill, hemi);

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 60);
  camera.position.set(0, 0.45, 11.2);

  const tex = createQuantumTextures(THREE);
  const qModel = createQuantumComputer3D(THREE, tex);
  const rig = new THREE.Group();
  rig.add(qModel.root);
  scene.add(rig);

  const resize = () => {
    const w = Math.max(1, window.innerWidth);
    const h = Math.max(1, window.innerHeight);
    camera.aspect = w / h;
    camera.position.z = w < 640 ? 15.8 : w < 1040 ? 12.6 : 11.2;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  };

  const ro = new ResizeObserver(resize);
  ro.observe(document.documentElement);
  resize();
  document.documentElement.classList.add("has-gl");

  const ray = new THREE.Raycaster();
  const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
  const mouseWorld = new THREE.Vector3(99, 99, 0);
  const ndc = new THREE.Vector2();
  const sm = { x: 0, y: 0 };
  const drag = { active: false, lastX: 0, lastY: 0, targetX: 0.56, targetY: 0, curX: 0.56, curY: 0 };
  let lastNow = performance.now();
  let elapsed = 0;
  let rafId = 0;
  let lastLabel = "";
  let isOverModel = false;

  window.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 || e.target.closest("button, a, input, textarea, aside")) return;
    if (!isOverModel) return;
    drag.active = true;
    drag.lastX = e.clientX;
    drag.lastY = e.clientY;
  }, { signal });

  window.addEventListener("pointermove", (e) => {
    if (!drag.active) return;
    const dx = e.clientX - drag.lastX;
    const dy = e.clientY - drag.lastY;
    drag.lastX = e.clientX;
    drag.lastY = e.clientY;
    drag.targetY += dx * 0.0085;
    // Clamp pitch strictly between 0.14 rad (eye-level) and 0.92 rad (top-down) so bottom is never exposed
    drag.targetX = Math.max(0.14, Math.min(0.92, drag.targetX + dy * 0.006));
  }, { passive: true, signal });

  const endDrag = () => { drag.active = false; };
  window.addEventListener("pointerup", endDrag, { signal });
  window.addEventListener("pointercancel", endDrag, { signal });

  const renderStep = (now) => {
    const dt = Math.min(0.05, (now - lastNow) * 0.001);
    lastNow = now;
    if (!state.reducedMotion) elapsed += dt;
    const t = elapsed;

    const enter = state.heroEnter;
    sm.x += (state.pointer.nx - sm.x) * Math.min(1, dt * 4.0);
    sm.y += (state.pointer.ny - sm.y) * Math.min(1, dt * 4.0);
    drag.curX += (drag.targetX - drag.curX) * Math.min(1, dt * 8.5);
    drag.curY += (drag.targetY - drag.curY) * Math.min(1, dt * 8.5);

    const mobile = window.innerWidth < 760;
    camera.position.x = sm.x * 0.32;
    camera.position.y = 0.45 - sm.y * 0.18;
    camera.lookAt(0, mobile ? -0.1 : -0.05, 0);

    const baseScale = (mobile ? 0.50 : 0.62) * Math.max(0.001, enter);
    rig.scale.setScalar(baseScale);
    const pulse = Math.sin(t * 1.1);
    const bobY = pulse * 0.05;
    // Position remains locked at center (x: 0, z: 0); drag only rotates around center
    rig.position.set(0, (mobile ? -0.10 : -0.14) + bobY, 0);
    const rotX = Math.max(0.12, Math.min(0.95, drag.curX + sm.y * 0.08));
    const rotY = drag.curY + sm.x * 0.18;
    rig.rotation.set(rotX, rotY, 0);

    if (state.rigPose) {
      state.rigPose.rotX = rotX;
      state.rigPose.rotY = rotY;
      state.rigPose.bobY = bobY;
      state.rigPose.pulse = pulse;
    }

    // Subtle intentional internal rotations & hologram scanlines
    qModel.torusGroup.rotation.y = t * 0.14;
    qModel.sphereGroup.position.y = 0.62 + Math.sin(t * 1.6) * 0.05;
    qModel.sphereGroup.rotation.y = -t * 0.28;
    qModel.innerSphereCore.rotation.x = t * 0.45;
    qModel.holoRingA.rotation.z = t * 0.35;
    qModel.holoRingB.rotation.z = -t * 0.28;
    qModel.hologramUniforms.uTime.value = t;
    qModel.updateCoreArcs?.(dt, state.reducedMotion, qModel.sphereGroup.position.y);
    qModel.hudGroup.rotation.y = Math.sin(t * 0.45) * 0.16;

    ndc.set(state.pointer.nx, -state.pointer.ny);
    ray.setFromCamera(ndc, camera);
    isOverModel = false;
    if (ray.ray.intersectPlane(plane, mouseWorld)) {
      if (Math.hypot(mouseWorld.x - rig.position.x, mouseWorld.y - rig.position.y) < 2.2 * baseScale) {
        isOverModel = true;
      }
    }
    const activeLabel = drag.active ? "ROTATING 3D" : isOverModel ? "DRAG TO ROTATE" : "";
    if (activeLabel !== lastLabel) {
      lastLabel = activeLabel;
      onHoverLabel?.(activeLabel);
    }

    renderer.render(scene, camera);
  };

  const loop = (now) => {
    if (signal.aborted) return;
    if (!document.hidden) renderStep(now);
    else lastNow = now;
    rafId = requestAnimationFrame(loop);
  };

  if (state.reducedMotion) {
    state.heroEnter = 1;
    renderStep(performance.now());
  } else {
    rafId = requestAnimationFrame(loop);
  }

  return {
    dispose() {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      envTex.dispose();
      renderer.dispose();
    },
  };
}
