/**
 * Electric plasma arcs crackling across the central hologram's neon crust,
 * radiating from the inner bulb like a plasma globe, and tethering to the well's energy ring.
 */
const ARC_STEPS = 20;

function randUnit(THREE, out) {
  const u = Math.random() * 2 - 1;
  const theta = Math.random() * Math.PI * 2;
  const s = Math.sqrt(Math.max(0, 1 - u * u));
  return out.set(s * Math.cos(theta), u, s * Math.sin(theta));
}

function writeSphericalCrustArc(posAttr, dirA, dirB, radius, amp, seed, tmp) {
  const arr = posAttr.array;
  for (let i = 0; i <= ARC_STEPS; i++) {
    const t = i / ARC_STEPS;
    const env = Math.sin(t * Math.PI);
    tmp.lerpVectors(dirA, dirB, t).normalize().multiplyScalar(radius);

    if (i > 0 && i < ARC_STEPS) {
      const s1 = Math.sin(i * 19.31 + seed * 43.17) * 43758.5453;
      const r1 = (s1 - Math.floor(s1)) * 2 - 1;
      const s2 = Math.sin(i * 37.91 + seed * 17.83) * 29431.2311;
      const r2 = (s2 - Math.floor(s2)) * 2 - 1;
      const s3 = Math.sin(i * 53.17 + seed * 29.41) * 18423.7193;
      const r3 = (s3 - Math.floor(s3)) * 2 - 1;
      tmp.x += r1 * amp * env;
      tmp.y += r2 * amp * env;
      tmp.z += r3 * amp * env;
      // Keep bolt hugging the neon crust surface tightly
      tmp.normalize().multiplyScalar(radius + r2 * amp * 0.55 * env);
    }

    arr[i * 3] = tmp.x;
    arr[i * 3 + 1] = tmp.y;
    arr[i * 3 + 2] = tmp.z;
  }
  posAttr.needsUpdate = true;
}

function writePointToPointArc(posAttr, pA, pB, amp, seed) {
  const arr = posAttr.array;
  for (let i = 0; i <= ARC_STEPS; i++) {
    const t = i / ARC_STEPS;
    const env = Math.sin(t * Math.PI);
    let x = pA.x + (pB.x - pA.x) * t;
    let y = pA.y + (pB.y - pA.y) * t;
    let z = pA.z + (pB.z - pA.z) * t;

    if (i > 0 && i < ARC_STEPS) {
      const s1 = Math.sin(i * 17.73 + seed * 61.13) * 43758.5453;
      const r1 = (s1 - Math.floor(s1)) * 2 - 1;
      const s2 = Math.sin(i * 31.41 + seed * 23.89) * 28419.1731;
      const r2 = (s2 - Math.floor(s2)) * 2 - 1;
      const s3 = Math.sin(i * 47.29 + seed * 13.57) * 19283.4821;
      const r3 = (s3 - Math.floor(s3)) * 2 - 1;
      x += r1 * amp * env;
      y += r2 * amp * env;
      z += r3 * amp * env;
    }

    arr[i * 3] = x;
    arr[i * 3 + 1] = y;
    arr[i * 3 + 2] = z;
  }
  posAttr.needsUpdate = true;
}

export function createCoreElectricArcs(THREE, coreLight) {
  const localGroup = new THREE.Group(); // lives inside sphereGroup (rotates with hologram crust)
  const wellGroup = new THREE.Group();  // lives in root (bridges energyRing -> hologram crust)
  const tmp = new THREE.Vector3();

  const makeSlot = (type, colorHex, parent) => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array((ARC_STEPS + 1) * 3), 3));
    const mat = new THREE.LineBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const line = new THREE.Line(geo, mat);
    line.renderOrder = 5;
    line.frustumCulled = false;
    parent.add(line);

    return {
      type,
      line,
      mat,
      active: false,
      age: 0,
      duration: 0.24,
      cooldown: 0.35 + Math.random() * 1.4,
      jitter: 0,
      seed: Math.random() * 500,
      vA: new THREE.Vector3(),
      vB: new THREE.Vector3(),
    };
  };

  const slots = [
    makeSlot("crust", 0xd8fff2, localGroup),
    makeSlot("crust", 0x7dd3fc, localGroup),
    makeSlot("tendril", 0x34e89e, localGroup),
    makeSlot("well", 0x9efce0, wellGroup),
  ];

  const trigger = (slot, sphereY) => {
    slot.active = true;
    slot.age = 0;
    slot.duration = 0.18 + Math.random() * 0.18;
    slot.jitter = 0;
    slot.seed = Math.random() * 900;

    if (slot.type === "crust") {
      randUnit(THREE, slot.vA);
      randUnit(THREE, slot.vB);
      // Keep arc span crisp across ~70-120 deg of the neon crust
      slot.vB.lerp(slot.vA, 0.25).normalize();
      writeSphericalCrustArc(slot.line.geometry.attributes.position, slot.vA, slot.vB, 0.70, 0.055, slot.seed, tmp);
    } else if (slot.type === "tendril") {
      randUnit(THREE, slot.vB);
      slot.vA.copy(slot.vB).multiplyScalar(0.19);
      slot.vB.multiplyScalar(0.68);
      writePointToPointArc(slot.line.geometry.attributes.position, slot.vA, slot.vB, 0.065, slot.seed);
    } else {
      // Leap from the glowing well energyRing (r = 1.04, y = -0.19) to the hologram's lower crust
      const a = Math.random() * Math.PI * 2;
      const a2 = a + (Math.random() - 0.5) * 0.35;
      slot.vA.set(Math.cos(a) * 1.04, -0.19, Math.sin(a) * 1.04);
      slot.vB.set(Math.cos(a2) * 0.62, sphereY - 0.30, Math.sin(a2) * 0.62);
      writePointToPointArc(slot.line.geometry.attributes.position, slot.vA, slot.vB, 0.095, slot.seed);
    }
  };

  const update = (dt, reducedMotion, sphereY = 0.62) => {
    if (reducedMotion) {
      for (const s of slots) s.mat.opacity = 0;
      coreLight.intensity = 5.4;
      return;
    }

    let maxFlicker = 0;

    for (const s of slots) {
      if (!s.active) {
        s.cooldown -= dt;
        s.mat.opacity = 0;
        if (s.cooldown <= 0) trigger(s, sphereY);
        continue;
      }

      s.age += dt;
      const u = s.age / s.duration;
      if (u >= 1) {
        s.active = false;
        s.cooldown = s.type === "well" ? (1.1 + Math.random() * 1.9) : (0.55 + Math.random() * 1.45);
        s.mat.opacity = 0;
        continue;
      }

      // Sharp electric double-snap flicker
      const snap1 = Math.exp(-Math.pow((u - 0.14) * 10.5, 2.0));
      const snap2 = Math.exp(-Math.pow((u - 0.52) * 7.8, 2.0)) * 0.82;
      const tail = Math.pow(1.0 - u, 2.2) * 0.25;
      const flicker = Math.min(1.0, snap1 + snap2 + tail);
      if (flicker > maxFlicker) maxFlicker = flicker;

      s.mat.opacity = flicker * (s.type === "crust" ? 0.92 : 0.78);

      s.jitter += dt;
      if (s.jitter > 0.038) {
        s.jitter = 0;
        s.seed += 1.73;
        if (s.type === "crust") {
          writeSphericalCrustArc(s.line.geometry.attributes.position, s.vA, s.vB, 0.70, 0.055, s.seed, tmp);
        } else if (s.type === "tendril") {
          writePointToPointArc(s.line.geometry.attributes.position, s.vA, s.vB, 0.065, s.seed);
        } else {
          s.vB.y = sphereY - 0.30;
          writePointToPointArc(s.line.geometry.attributes.position, s.vA, s.vB, 0.095, s.seed);
        }
      }
    }

    // Subtle real-time light pulse on the inner torus bevels when electric crust arcs fire
    coreLight.intensity = 5.4 + maxFlicker * 3.2;
  };

  return { localGroup, wellGroup, update };
}
