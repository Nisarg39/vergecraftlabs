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
  // 1. Multi-scale organic cellular perforation mask for the outer torus
  const torusAlpha = makeCanvas(THREE, 1024, (ctx, s) => {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, s, s);
    const cols = 22;
    const rows = 9;
    const dx = s / cols;
    const dy = s / rows;
    ctx.fillStyle = "#000000";

    for (let r = 0; r < rows; r++) {
      const vNorm = r / (rows - 1);
      const band = Math.sin(vNorm * Math.PI);
      if (band < 0.22) continue;
      for (let c = 0; c < cols; c++) {
        const jitterX = Math.sin(c * 2.1 + r * 3.7) * dx * 0.12;
        const jitterY = Math.cos(c * 1.7 - r * 2.3) * dy * 0.1;
        const sizeMod = 0.72 + 0.45 * Math.abs(Math.sin(c * 1.3 + r * 2.1));
        const rx = dx * 0.36 * band * sizeMod;
        const ry = dy * 0.38 * band * sizeMod;
        const x = (c + (r % 2) * 0.5) * dx + jitterX;
        const y = (r + 0.5) * dy + jitterY;
        ctx.beginPath();
        ctx.ellipse(x % s, y, rx, ry, (c + r) * 0.3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  });
  torusAlpha.wrapS = THREE.RepeatWrapping;
  torusAlpha.wrapT = THREE.RepeatWrapping;
  torusAlpha.repeat.set(3, 1);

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

  // 2. Bold geodesic triangular cutouts for the central sphere
  const sphereAlpha = makeCanvas(THREE, 1024, (ctx, s) => {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, s, s);
    const cols = 12;
    const rows = 7;
    const dx = s / cols;
    const dy = s / rows;
    ctx.fillStyle = "#000000";

    for (let r = 1; r < rows - 1; r++) {
      const band = Math.sin((r / (rows - 1)) * Math.PI);
      const rad = dx * 0.48 * band;
      for (let c = 0; c < cols; c++) {
        const x = (c + (r % 2) * 0.5) * dx;
        const y = (r + 0.5) * dy;
        ctx.beginPath();
        for (let k = 0; k < 3; k++) {
          const a = (k / 3) * Math.PI * 2 + (r % 2 ? 0 : Math.PI);
          const px = x + Math.cos(a) * rad;
          const py = y + Math.sin(a) * rad;
          if (k === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
      }
    }
  });
  sphereAlpha.wrapS = THREE.RepeatWrapping;

  // 3. Crisp high-contrast holographic HUD visor texture
  const hudTex = makeCanvas(THREE, 1024, (ctx, s) => {
    ctx.clearRect(0, 0, s, s);

    const grad = ctx.createLinearGradient(0, 80, 0, s - 80);
    grad.addColorStop(0, "rgba(52, 232, 158, 0.14)");
    grad.addColorStop(0.5, "rgba(56, 189, 248, 0.06)");
    grad.addColorStop(1, "rgba(52, 232, 158, 0.12)");
    ctx.fillStyle = grad;
    ctx.fillRect(28, 96, s - 56, s - 192);

    ctx.strokeStyle = "rgba(96, 239, 255, 0.85)";
    ctx.lineWidth = 3;
    ctx.strokeRect(28, 96, s - 56, s - 192);

    ctx.strokeStyle = "rgba(96, 239, 255, 0.18)";
    ctx.lineWidth = 1.5;
    for (let x = 80; x < s - 80; x += 72) {
      ctx.beginPath(); ctx.moveTo(x, 110); ctx.lineTo(x, s - 110); ctx.stroke();
    }

    ctx.fillStyle = "rgba(52, 232, 158, 0.92)";
    for (let i = 0; i < 22; i++) {
      const h = 36 + Math.abs(Math.sin(i * 0.6)) * 135;
      ctx.fillRect(72 + i * 24, 440 - h, 12, h);
    }

    ctx.strokeStyle = "rgba(52, 232, 158, 0.95)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(790, 340, 124, 0, Math.PI * 1.55);
    ctx.stroke();

    ctx.strokeStyle = "rgba(96, 239, 255, 0.85)";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(790, 340, 84, 0.4, Math.PI * 1.9);
    ctx.stroke();

    ctx.fillStyle = "rgba(244, 247, 252, 0.95)";
    ctx.font = "600 28px 'JetBrains Mono', monospace";
    ctx.fillText("Q-CORE // COHERENCE 99.8%", 72, 162);
    ctx.fillStyle = "rgba(52, 232, 158, 0.96)";
    ctx.fillText("VERGECRAFT // V0.1 ENGINE", 72, 560);
  }, true);

  return { torusAlpha, ceramicBump, sphereAlpha, hudTex };
}
