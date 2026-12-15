/**
 * Subtle automatic 3D electric-thunder arcs jumping between and along the concentric titanium rings,
 * paired with localized PBR PointLights so each discharge casts real reflections on the metal bevels.
 */
const SEGMENTS = 26;

function writeJaggedArc(posAttr, pStart, pEnd, amp, seed) {
  const arr = posAttr.array;
  for (let i = 0; i <= SEGMENTS; i++) {
    const t = i / SEGMENTS;
    const envelope = Math.sin(t * Math.PI);

    // Base interpolation with slight upward arc
    let x = pStart.x + (pEnd.x - pStart.x) * t;
    let y = pStart.y + (pEnd.y - pStart.y) * t + envelope * 0.14;
    let z = pStart.z + (pEnd.z - pStart.z) * t;

    // Multi-frequency jagged plasma displacement (zero at endpoints)
    if (i > 0 && i < SEGMENTS) {
      const n1 = Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453;
      const r1 = (n1 - Math.floor(n1)) * 2 - 1;
      const n2 = Math.sin(i * 39.346 + seed * 11.135) * 24634.6345;
      const r2 = (n2 - Math.floor(n2)) * 2 - 1;
      const n3 = Math.sin(i * 73.156 + seed * 47.921) * 19532.1234;
      const r3 = (n3 - Math.floor(n3)) * 2 - 1;

      x += r1 * amp * envelope;
      y += r2 * amp * 0.65 * envelope;
      z += r3 * amp * envelope;
    }

    arr[i * 3] = x;
    arr[i * 3 + 1] = y;
    arr[i * 3 + 2] = z;
  }
  posAttr.needsUpdate = true;
}

export function createThunderSystem(THREE, ringSpecs) {
  const group = new THREE.Group();
  const disposables = [];
  const slots = [];

  const slotCount = 3;
  const pStart = new THREE.Vector3();
  const pEnd = new THREE.Vector3();
  const pMid = new THREE.Vector3();

  for (let s = 0; s < slotCount; s++) {
    const coreGeo = new THREE.BufferGeometry();
    coreGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array((SEGMENTS + 1) * 3), 3));

    const branchGeo = new THREE.BufferGeometry();
    branchGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array((SEGMENTS + 1) * 3), 3));

    const isMint = s % 2 === 1;
    const coreMat = new THREE.LineBasicMaterial({
      color: isMint ? 0xbefae0 : 0xdbf4ff,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const branchMat = new THREE.LineBasicMaterial({
      color: isMint ? 0x34e89e : 0x38bdf8,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const coreLine = new THREE.Line(coreGeo, coreMat);
    const branchLine = new THREE.Line(branchGeo, branchMat);
    coreLine.frustumCulled = false;
    branchLine.frustumCulled = false;

    // Localized PBR flash light illuminating the machined titanium rings around each discharge
    const flashLight = new THREE.PointLight(isMint ? 0x34e89e : 0x38bdf8, 0, 8.5, 1.8);

    group.add(coreLine, branchLine, flashLight);
    disposables.push(coreGeo, branchGeo, coreMat, branchMat);

    slots.push({
      coreLine,
      branchLine,
      coreMat,
      branchMat,
      flashLight,
      active: false,
      age: 0,
      duration: 0.28,
      cooldown: 0.6 + s * 1.15 + Math.random() * 1.2,
      jitterTimer: 0,
      seed: s * 17.3,
      start: new THREE.Vector3(),
      end: new THREE.Vector3(),
      branchEnd: new THREE.Vector3(),
      amp: 0.22,
    });
  }

  const triggerBolt = (slot) => {
    slot.active = true;
    slot.age = 0;
    slot.duration = 0.22 + Math.random() * 0.18;
    slot.jitterTimer = 0;
    slot.seed = Math.random() * 1000;

    // Randomly pick either an inter-ring plasma jump (60%) or an along-ring electric crack (40%)
    const isJump = Math.random() < 0.62;
    const idx = Math.floor(Math.random() * (ringSpecs.length - 1));
    const rA = ringSpecs[idx];
    const rB = ringSpecs[idx + 1];
    const angle = Math.random() * Math.PI * 2;

    if (isJump) {
      const angle2 = angle + (Math.random() - 0.5) * 0.28;
      slot.start.set(Math.cos(angle) * rA.r, rA.y + rA.tube * 0.6, Math.sin(angle) * rA.r);
      slot.end.set(Math.cos(angle2) * rB.r, rB.y + rB.tube * 0.6, Math.sin(angle2) * rB.r);
      slot.amp = 0.22;
    } else {
      const span = (0.35 + Math.random() * 0.42) * (Math.random() < 0.5 ? 1 : -1);
      const target = Math.random() < 0.5 ? rA : rB;
      slot.start.set(Math.cos(angle) * target.r, target.y + target.tube * 0.7, Math.sin(angle) * target.r);
      slot.end.set(Math.cos(angle + span) * target.r, target.y + target.tube * 0.7, Math.sin(angle + span) * target.r);
      slot.amp = 0.26;
    }

    // Subtle secondary forked branch off the midpoint
    pMid.lerpVectors(slot.start, slot.end, 0.45);
    slot.branchEnd.copy(slot.end).add(
      new THREE.Vector3((Math.random() - 0.5) * 0.9, (Math.random() - 0.3) * 0.45, (Math.random() - 0.5) * 0.9)
    );

    slot.flashLight.position.copy(pMid);
    writeJaggedArc(slot.coreLine.geometry.attributes.position, slot.start, slot.end, slot.amp, slot.seed);
    writeJaggedArc(slot.branchLine.geometry.attributes.position, pMid, slot.branchEnd, slot.amp * 0.8, slot.seed + 5.1);
  };

  const update = (dt, reducedMotion) => {
    if (reducedMotion) {
      for (const slot of slots) {
        slot.coreMat.opacity = 0;
        slot.branchMat.opacity = 0;
        slot.flashLight.intensity = 0;
      }
      return;
    }

    for (const slot of slots) {
      if (!slot.active) {
        slot.cooldown -= dt;
        slot.coreMat.opacity = 0;
        slot.branchMat.opacity = 0;
        slot.flashLight.intensity = 0;
        if (slot.cooldown <= 0) triggerBolt(slot);
        continue;
      }

      slot.age += dt;
      const u = slot.age / slot.duration;
      if (u >= 1) {
        slot.active = false;
        slot.cooldown = 1.4 + Math.random() * 2.4;
        slot.coreMat.opacity = 0;
        slot.branchMat.opacity = 0;
        slot.flashLight.intensity = 0;
        continue;
      }

      // Realistic double-flicker thunder envelope (sharp snap -> brief dip -> restrike -> fast fade)
      const snap1 = Math.exp(-Math.pow((u - 0.12) * 11.0, 2.0));
      const snap2 = Math.exp(-Math.pow((u - 0.44) * 7.5, 2.0)) * 0.85;
      const tail = Math.pow(1.0 - u, 2.2) * 0.32;
      const flicker = Math.min(1.0, snap1 + snap2 + tail);

      slot.coreMat.opacity = flicker * 0.72;
      slot.branchMat.opacity = flicker * 0.46;
      slot.flashLight.intensity = flicker * 14.5;

      // Crackle vertex jitter ~22fps while active
      slot.jitterTimer += dt;
      if (slot.jitterTimer > 0.045) {
        slot.jitterTimer = 0;
        slot.seed += 1.37;
        pStart.copy(slot.start);
        pEnd.copy(slot.end);
        pMid.lerpVectors(pStart, pEnd, 0.45);
        writeJaggedArc(slot.coreLine.geometry.attributes.position, pStart, pEnd, slot.amp, slot.seed);
        writeJaggedArc(slot.branchLine.geometry.attributes.position, pMid, slot.branchEnd, slot.amp * 0.75, slot.seed + 5.1);
      }
    }
  };

  return { group, update, disposables };
}
