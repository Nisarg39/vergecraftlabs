/**
 * High-detail procedural textures for the Quantum Supercomputer:
 * - Multi-scale organic Voronoi-like cellular perforation alphaMap + bumpMap
 * - Bold geodesic triangular lattice alphaMap for the levitating sphere
 * - Crisp high-contrast cyan/mint holographic HUD visor telemetry
 */
function makeCanvas(THREE, size, draw, isSRGB = false) {
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");
  draw(ctx, size);
  const tex = new THREE.CanvasTexture(c);
  if (isSRGB) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

export function createQuantumTextures(THREE) {
  // 1. Precision-machined aerospace ceramic/titanium PBR maps for the outer torus
  const setRepeat = (tex, rx = 4, ry = 1) => {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(rx, ry);
    return tex;
  };

  const torusMap = setRepeat(makeCanvas(THREE, 1024, (ctx, s) => {
    // Brushed pearl-titanium base
    const base = ctx.createLinearGradient(0, 0, 0, s);
    base.addColorStop(0, "#cfd8e4");
    base.addColorStop(0.5, "#e2e8f0");
    base.addColorStop(1, "#c5d0de");
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, s, s);

    // Subtle circumferential brushed metal grain
    for (let i = 0; i < 1600; i++) {
      const y = (i * 19.3) % s;
      const x = (i * 137) % s;
      const w = 36 + (i % 90);
      ctx.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.08)" : "rgba(15,23,42,0.045)";
      ctx.fillRect(x, y, w, 1.5);
    }

    // Precision panel seams (circumferential & radial)
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 4;
    for (const y of [s * 0.22, s * 0.5, s * 0.78]) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(s, y); ctx.stroke();
    }
    for (const x of [s * 0.25, s * 0.5, s * 0.75]) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, s); ctx.stroke();
    }

    // Specular bevel highlights next to seams
    ctx.strokeStyle = "rgba(255, 255, 255, 0.55)";
    ctx.lineWidth = 2;
    for (const y of [s * 0.22 + 3, s * 0.5 + 3, s * 0.78 + 3]) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(s, y); ctx.stroke();
    }

    // Recessed cryo-cooling louver vents (clean machined slots, no jagged holes)
    const slotCols = 8;
    for (let c = 0; c < slotCols; c++) {
      const sx = (c + 0.5) * (s / slotCols) - 24;
      for (const sy of [s * 0.31, s * 0.62]) {
        ctx.fillStyle = "#111a2e";
        ctx.beginPath();
        ctx.roundRect(sx, sy, 48, 22, 6);
        ctx.fill();
        ctx.strokeStyle = "#64748b";
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }

    // Micro-fastener rivets along panel corners
    ctx.fillStyle = "#475569";
    for (const x of [s * 0.25, s * 0.5, s * 0.75]) {
      for (const y of [s * 0.22, s * 0.5, s * 0.78]) {
        for (const ox of [-14, 14]) {
          for (const oy of [-14, 14]) {
            ctx.beginPath();
            ctx.arc((x + ox + s) % s, y + oy, 3.2, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
    }
  }, true));

  const torusBump = setRepeat(makeCanvas(THREE, 1024, (ctx, s) => {
    ctx.fillStyle = "#888888";
    ctx.fillRect(0, 0, s, s);

    for (let i = 0; i < 1600; i++) {
      const y = (i * 19.3) % s;
      const x = (i * 137) % s;
      const w = 36 + (i % 90);
      ctx.fillStyle = i % 2 === 0 ? "#969696" : "#7a7a7a";
      ctx.fillRect(x, y, w, 1.5);
    }

    // Deeply grooved seams
    ctx.strokeStyle = "#202020";
    ctx.lineWidth = 5;
    for (const y of [s * 0.22, s * 0.5, s * 0.78]) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(s, y); ctx.stroke();
    }
    for (const x of [s * 0.25, s * 0.5, s * 0.75]) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, s); ctx.stroke();
    }

    // Recessed louver slots
    const slotCols = 8;
    for (let c = 0; c < slotCols; c++) {
      const sx = (c + 0.5) * (s / slotCols) - 24;
      for (const sy of [s * 0.31, s * 0.62]) {
        ctx.fillStyle = "#181818";
        ctx.beginPath();
        ctx.roundRect(sx, sy, 48, 22, 6);
        ctx.fill();
      }
    }
  }, false));

  const torusRoughness = setRepeat(makeCanvas(THREE, 1024, (ctx, s) => {
    ctx.fillStyle = "#343434"; // ~0.20 satin ceramic polish
    ctx.fillRect(0, 0, s, s);

    ctx.strokeStyle = "#787878"; // ~0.47 brushed seam
    ctx.lineWidth = 6;
    for (const y of [s * 0.22, s * 0.5, s * 0.78]) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(s, y); ctx.stroke();
    }

    const slotCols = 8;
    for (let c = 0; c < slotCols; c++) {
      const sx = (c + 0.5) * (s / slotCols) - 24;
      for (const sy of [s * 0.31, s * 0.62]) {
        ctx.fillStyle = "#c8c8c8"; // matte dark vent interior
        ctx.beginPath();
        ctx.roundRect(sx, sy, 48, 22, 6);
        ctx.fill();
      }
    }
  }, false));

  const torusEmissive = setRepeat(makeCanvas(THREE, 1024, (ctx, s) => {
    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, s, s);

    // Hairline neon mint & cyan power traces inside recessed channels
    ctx.strokeStyle = "#34e89e";
    ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(0, s * 0.5); ctx.lineTo(s, s * 0.5); ctx.stroke();

    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(0, s * 0.22); ctx.lineTo(s, s * 0.22); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, s * 0.78); ctx.lineTo(s, s * 0.78); ctx.stroke();
  }, true));

  // Subtle satin ceramic micro-grain bump map
  const ceramicBump = makeCanvas(THREE, 512, (ctx, s) => {
    ctx.fillStyle = "#808080";
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 4000; i++) {
      const x = (i * 73) % s;
      const y = (i * 137) % s;
      const v = 118 + (i % 24);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(x, y, 2, 2);
    }
  }, false);

  // 2. Crisp high-contrast smoked cryo-glass HUD visor texture with neon-glowing graphs
  const hudTex = makeCanvas(THREE, 1024, (ctx, s) => {
    ctx.clearRect(0, 0, s, s);

    // Balanced smoked cryo-glass backing: translucent enough to feel holographic, tinted enough for neon contrast
    const grad = ctx.createLinearGradient(0, 80, 0, s - 80);
    grad.addColorStop(0, "rgba(8, 22, 46, 0.34)");
    grad.addColorStop(0.5, "rgba(6, 14, 32, 0.26)");
    grad.addColorStop(1, "rgba(8, 26, 48, 0.34)");
    ctx.fillStyle = grad;
    ctx.fillRect(28, 96, s - 56, s - 192);

    ctx.save();
    ctx.shadowColor = "#38bdf8";
    ctx.shadowBlur = 18;
    ctx.strokeStyle = "rgba(96, 239, 255, 0.95)";
    ctx.lineWidth = 3.5;
    ctx.strokeRect(28, 96, s - 56, s - 192);
    ctx.restore();

    ctx.strokeStyle = "rgba(96, 239, 255, 0.22)";
    ctx.lineWidth = 1.5;
    for (let x = 80; x < s - 80; x += 72) {
      ctx.beginPath(); ctx.moveTo(x, 110); ctx.lineTo(x, s - 110); ctx.stroke();
    }

    // Neon mint bar graph with outer bloom + bright core
    ctx.save();
    ctx.shadowColor = "#34e89e";
    ctx.shadowBlur = 24;
    ctx.fillStyle = "#34e89e";
    for (let i = 0; i < 22; i++) {
      const h = 36 + Math.abs(Math.sin(i * 0.6)) * 135;
      ctx.fillRect(72 + i * 24, 440 - h, 12, h);
    }
    ctx.shadowBlur = 10;
    ctx.fillStyle = "#a7f3d0";
    for (let i = 0; i < 22; i++) {
      const h = 36 + Math.abs(Math.sin(i * 0.6)) * 135;
      ctx.fillRect(74 + i * 24, 440 - h + 2, 8, Math.max(4, h - 4));
    }
    ctx.restore();

    // Neon mint & cyan circular telemetry gauges
    ctx.save();
    ctx.shadowColor = "#34e89e";
    ctx.shadowBlur = 22;
    ctx.strokeStyle = "#52f7b6";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(790, 340, 124, 0, Math.PI * 1.55);
    ctx.stroke();

    ctx.shadowColor = "#38bdf8";
    ctx.shadowBlur = 20;
    ctx.strokeStyle = "#7dd3fc";
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(790, 340, 84, 0.4, Math.PI * 1.9);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = "rgba(244, 247, 252, 0.95)";
    ctx.font = "600 28px 'JetBrains Mono', monospace";
    ctx.fillText("Q-CORE // COHERENCE 99.8%", 72, 162);
    ctx.fillStyle = "rgba(52, 232, 158, 0.96)";
    ctx.fillText("VERGECRAFT // V0.1 ENGINE", 72, 560);
  }, true);

  return { torusMap, torusBump, torusRoughness, torusEmissive, ceramicBump, hudTex };
}
