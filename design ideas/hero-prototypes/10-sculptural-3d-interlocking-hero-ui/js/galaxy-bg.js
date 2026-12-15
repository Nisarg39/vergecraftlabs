import { createConcentricChamber, createDarkroomVignette } from "./galaxy-layers.js";
import { createThunderSystem } from "./galaxy-thunder.js";

function supportsWebGL2() {
  try {
    return !!(window.WebGL2RenderingContext && document.createElement("canvas").getContext("webgl2"));
  } catch {
    return false;
  }
}

export async function initGalaxyBackground({ canvas, state, signal }) {
  if (!canvas || !supportsWebGL2()) return null;

  let THREE, RoomEnvironment;
  try {
    THREE = await import("three");
    ({ RoomEnvironment } = await import("three/addons/environments/RoomEnvironment.js"));
  } catch {
    return null;
  }

  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;
  renderer.setClearColor(0x050915, 1);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();

  const scene = new THREE.Scene();
  scene.environment = envTex;
  scene.environmentIntensity = 0.52;
  scene.fog = new THREE.FogExp2(0x050915, 0.046);

  // Match the foreground quantum computer's perspective FOV & camera elevation for seamless 3D unity
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 80);
  camera.position.set(0, 0.45, 14.5);

  // Sculptural studio lighting matching the foreground 3D quantum supercomputer
  const hemi = new THREE.HemisphereLight(0x284b86, 0x040711, 0.65);
  const keyLight = new THREE.DirectionalLight(0xdce8f8, 1.35);
  keyLight.position.set(5.5, 8.0, 6.0);

  const mintRim = new THREE.DirectionalLight(0x34e89e, 1.45);
  mintRim.position.set(-6.5, 3.5, -4.5);

  const cyanRim = new THREE.DirectionalLight(0x38bdf8, 1.1);
  cyanRim.position.set(6.5, -1.5, -4.5);

  const coreLight = new THREE.PointLight(0x34e89e, 18.0, 22.0, 1.6);
  coreLight.position.set(0, 0.4, -2.5);

  // Interactive 3D spotlight gliding along the concentric titanium rings as you hover
  const cursorLight = new THREE.PointLight(0x38bdf8, 22.0, 16.0, 1.5);
  cursorLight.position.set(0, 0.8, 0.5);

  scene.add(hemi, keyLight, mintRim, cyanRim, coreLight, cursorLight);

  const chamber = createConcentricChamber(THREE);
  const thunder = createThunderSystem(THREE, chamber.specs);
  chamber.chamberGroup.add(thunder.group);
  const vignette = createDarkroomVignette(THREE);

  const rootRig = new THREE.Group();
  rootRig.position.set(0, -0.35, -3.2);
  rootRig.rotation.set(0.56, 0, 0);
  rootRig.add(chamber.chamberGroup);
  scene.add(rootRig, vignette.mesh);

  const resize = () => {
    const w = Math.max(1, window.innerWidth);
    const h = Math.max(1, window.innerHeight);
    camera.aspect = w / h;
    camera.position.z = w < 640 ? 21.0 : w < 1040 ? 16.5 : 14.5;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  };

  const ro = new ResizeObserver(resize);
  ro.observe(document.documentElement);
  resize();
  document.documentElement.classList.add("has-galaxy");

  const sm = { x: 0, y: 0, hover: 0, targetHover: 0 };
  const rigSmooth = { rotX: 0.56, rotY: 0, bobY: 0 };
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

    sm.x += (state.pointer.nx - sm.x) * Math.min(1, dt * 4.8);
    sm.y += (state.pointer.ny - sm.y) * Math.min(1, dt * 4.8);
    sm.hover += (sm.targetHover - sm.hover) * Math.min(1, dt * 4.2);

    const pose = state.rigPose || { rotX: 0.56, rotY: 0, bobY: 0, pulse: 0 };

    // Smoothly track the 3D supercomputer's pitch, yaw & breathing so both feel like one unified machine
    rigSmooth.rotX += (pose.rotX - rigSmooth.rotX) * Math.min(1, dt * 4.2);
    rigSmooth.rotY += (pose.rotY - rigSmooth.rotY) * Math.min(1, dt * 3.8);
    rigSmooth.bobY += (pose.bobY - rigSmooth.bobY) * Math.min(1, dt * 4.5);

    camera.position.x = sm.x * 0.55;
    camera.position.y = 0.45 - sm.y * 0.28;
    camera.lookAt(0, -0.2, -3.2);

    rootRig.position.y = -0.35 + rigSmooth.bobY * 0.75;
    rootRig.rotation.x = 0.56 + (rigSmooth.rotX - 0.56) * 0.65;
    rootRig.rotation.y = rigSmooth.rotY * 0.35;

    const activeHover = state.reducedMotion ? 0 : sm.hover;
    const activePulse = state.reducedMotion ? 0 : pose.pulse;

    // Glide interactive specular spotlight across the concentric machined bevels
    cursorLight.position.set(sm.x * 8.5, 1.4 - sm.y * 4.2, 1.2);
    cursorLight.intensity = 10.0 + activeHover * 22.0;
    coreLight.intensity = 17.5 + activePulse * 3.5;

    // Individual spring-damped gyroscopic gimbal lag & majestic counter-rotation per concentric ring
    const stiffness = 18.0;
    const damping = 5.2;

    for (const r of chamber.rings) {
      const targetX = sm.y * 0.16 * r.lag * activeHover;
      const targetZ = -sm.x * 0.16 * r.lag * activeHover;

      r.velRotX += (targetX - r.curRotX) * stiffness * dt;
      r.velRotX *= Math.exp(-damping * dt);
      r.curRotX += r.velRotX * dt;

      r.velRotZ += (targetZ - r.curRotZ) * stiffness * dt;
      r.velRotZ *= Math.exp(-damping * dt);
      r.curRotZ += r.velRotZ * dt;

      r.pivot.rotation.x = r.curRotX;
      r.pivot.rotation.z = r.curRotZ;
      if (!state.reducedMotion) {
        r.spin.rotation.y = t * r.speed;
      }
    }

    thunder.update(dt, state.reducedMotion);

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
      for (const item of chamber.disposables) item.dispose();
      for (const item of thunder.disposables) item.dispose();
      vignette.geometry.dispose();
      vignette.material.dispose();
      envTex.dispose();
      renderer.dispose();
    },
  };
}
