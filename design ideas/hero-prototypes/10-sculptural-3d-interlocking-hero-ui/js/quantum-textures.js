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
    // Brushed Cryo-Silver / Satin Titanium base (stands out cleanly from dark background rings)
    const base = ctx.createLinearGradient(0, 0, 0, s);
    base.addColorStop(0, "#7c8ea4");
    base.addColorStop(0.5, "#a6b5c8");
    base.addColorStop(1, "#728399");
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, s, s);

    // Subtle circumferential brushed titanium grain
    for (let i = 0; i < 1600; i++) {
      const y = (i * 19.3) % s;
      const x = (i * 137) % s;
      const w = 36 + (i % 90);
      ctx.fillStyle = i % 2 === 0 ? "rgba(255, 255, 255, 0.14)" : "rgba(15, 23, 42, 0.08)";
      ctx.fillRect(x, y, w, 1.5);
    }

    // Precision panel seams (circumferential & radial)
    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 4;
    for (const y of [s * 0.22, s * 0.5, s * 0.78]) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(s, y); ctx.stroke();
    }
    for (const x of [s * 0.25, s * 0.5, s * 0.75]) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, s); ctx.stroke();
    }

    // Crisp silver-white bevel highlights next to seams
    ctx.strokeStyle = "rgba(241, 245, 249, 0.52)";
    ctx.lineWidth = 2;
    for (const y of [s * 0.22 + 3, s * 0.5 + 3, s * 0.78 + 3]) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(s, y); ctx.stroke();
    }

    // Recessed cryo-cooling louver vents
    const slotCols = 8;
    for (let c = 0; c < slotCols; c++) {
      const sx = (c + 0.5) * (s / slotCols) - 24;
      for (const sy of [s * 0.31, s * 0.62]) {
        ctx.fillStyle = "#0b1324";
        ctx.beginPath();
        ctx.roundRect(sx, sy, 48, 22, 6);
        ctx.fill();
        ctx.strokeStyle = "#52637a";
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }

    // Micro-fastener rivets along panel corners
    ctx.fillStyle = "#334155";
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

  // 2. Crisp transparent curved-glass HUD visor texture with optical sheen & neon code
  const hudTex = makeCanvas(THREE, 1024, (ctx, s) => {
    ctx.clearRect(0, 0, s, s);
    const x0 = 28, y0 = 88, bw = s - 56, bh = s - 176;

    // Translucent tinted glass body (preserves clear see-through look)
    const grad = ctx.createLinearGradient(0, y0, 0, y0 + bh);
    grad.addColorStop(0, "rgba(10, 28, 58, 0.36)");
    grad.addColorStop(0.5, "rgba(6, 16, 36, 0.24)");
    grad.addColorStop(1, "rgba(10, 32, 60, 0.36)");
    ctx.fillStyle = grad;
    ctx.fillRect(x0, y0, bw, bh);

    // Diagonal optical glass reflection streaks (makes transparent glass unmistakably visible)
    ctx.save();
    ctx.beginPath();
    ctx.rect(x0, y0, bw, bh);
    ctx.clip();
    const sheen = ctx.createLinearGradient(x0, y0, x0 + bw, y0 + bh);
    sheen.addColorStop(0.0, "rgba(224, 246, 255, 0.0)");
    sheen.addColorStop(0.28, "rgba(224, 246, 255, 0.13)");
    sheen.addColorStop(0.38, "rgba(125, 211, 252, 0.03)");
    sheen.addColorStop(0.66, "rgba(125, 211, 252, 0.09)");
    sheen.addColorStop(0.76, "rgba(224, 246, 255, 0.0)");
    ctx.fillStyle = sheen;
    ctx.fillRect(x0, y0, bw, bh);
    ctx.restore();

    // Glowing optical glass frame + bright top/bottom specular bevel edge
    ctx.save();
    ctx.shadowColor = "#38bdf8";
    ctx.shadowBlur = 22;
    ctx.strokeStyle = "rgba(125, 224, 255, 0.98)";
    ctx.lineWidth = 4.5;
    ctx.strokeRect(x0, y0, bw, bh);
    ctx.restore();

    ctx.fillStyle = "rgba(224, 248, 255, 0.72)";
    ctx.fillRect(x0 + 6, y0 + 2, bw - 12, 3);
    ctx.fillRect(x0 + 6, y0 + bh - 5, bw - 12, 3);

    // Precision glowing #34E89E mint corner reticles
    ctx.save();
    ctx.shadowColor = "#34e89e";
    ctx.shadowBlur = 16;
    ctx.strokeStyle = "#52f7b6";
    ctx.lineWidth = 6;
    const cl = 34;
    for (const [cx, cy, dx, dy] of [[x0, y0, 1, 1], [x0 + bw, y0, -1, 1], [x0, y0 + bh, 1, -1], [x0 + bw, y0 + bh, -1, -1]]) {
      ctx.beginPath();
      ctx.moveTo(cx + dx * cl, cy);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx, cy + dy * cl);
      ctx.stroke();
    }
    ctx.restore();

    // Subtle vertical code-indent guides
    ctx.strokeStyle = "rgba(125, 211, 252, 0.18)";
    ctx.lineWidth = 1.5;
    for (const x of [130, 178, 226, 650]) {
      ctx.beginPath(); ctx.moveTo(x, 168); ctx.lineTo(x, s - 110); ctx.stroke();
    }

    // Translucent frosted editor header bar + glowing window dots
    ctx.fillStyle = "rgba(12, 30, 62, 0.56)";
    ctx.fillRect(x0 + 2, y0 + 2, bw - 4, 66);
    ctx.strokeStyle = "rgba(125, 224, 255, 0.52)";
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(x0 + 2, y0 + 68); ctx.lineTo(x0 + bw - 2, y0 + 68); ctx.stroke();

    const dots = [{ x: 66, col: "#ff4d5a" }, { x: 96, col: "#facc15" }, { x: 126, col: "#34e89e" }];
    for (const d of dots) {
      ctx.save();
      ctx.shadowColor = d.col;
      ctx.shadowBlur = 16;
      ctx.fillStyle = d.col;
      ctx.beginPath();
      ctx.arc(d.x, y0 + 35, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.font = "700 25px 'JetBrains Mono', monospace";
    ctx.save();
    ctx.shadowColor = "#38bdf8";
    ctx.shadowBlur = 12;
    ctx.fillStyle = "#7dd3fc";
    ctx.fillText("mvp-core.ts", 162, y0 + 44);
    ctx.restore();
    ctx.fillStyle = "rgba(244, 247, 252, 0.68)";
    ctx.fillText("ship.config.ts", 374, y0 + 44);
    ctx.save();
    ctx.shadowColor = "#34e89e";
    ctx.shadowBlur = 14;
    ctx.fillStyle = "#52f7b6";
    ctx.fillText("● LIVE BUILD", 772, y0 + 44);
    ctx.restore();

    // Bold, high-contrast syntax-highlighted code lines with neon glow
    const codeLines = [
      [{ t: "import", c: "#ff5e6a" }, { t: " { ", c: "#ffffff" }, { t: "shipMVP", c: "#52f7b6" }, { t: " } ", c: "#ffffff" }, { t: "from", c: "#ff5e6a" }, { t: " '@vergecraft/core';", c: "#fde047" }],
      [],
      [{ t: "export async function", c: "#7dd3fc" }, { t: " buildProduct", c: "#52f7b6" }, { t: "(idea) {", c: "#ffffff" }],
      [{ t: "  const", c: "#7dd3fc" }, { t: " spec", c: "#ffffff" }, { t: " = await", c: "#ff5e6a" }, { t: " synthesize", c: "#52f7b6" }, { t: "(idea);", c: "#ffffff" }],
      [{ t: "  const", c: "#7dd3fc" }, { t: " ui", c: "#ffffff" }, { t: "   = ", c: "#ffffff" }, { t: "compile3D", c: "#52f7b6" }, { t: "(spec, { ", c: "#ffffff" }, { t: "days: 5", c: "#fde047" }, { t: " });", c: "#ffffff" }],
      [{ t: "  return", c: "#ff5e6a" }, { t: " shipMVP", c: "#52f7b6" }, { t: "(ui, { ", c: "#ffffff" }, { t: "v: '0.1'", c: "#fde047" }, { t: " });", c: "#ffffff" }],
      [{ t: "}", c: "#ffffff" }],
    ];

    ctx.font = "700 26px 'JetBrains Mono', monospace";
    codeLines.forEach((tokens, row) => {
      const y = 214 + row * 56;
      ctx.fillStyle = "rgba(186, 210, 240, 0.65)";
      ctx.fillText(String(row + 1).padStart(2, "0"), 54, y);

      let x = 108;
      for (const tok of tokens) {
        ctx.save();
        ctx.shadowColor = tok.c;
        ctx.shadowBlur = tok.c === "#ffffff" ? 10 : 20;
        ctx.fillStyle = tok.c;
        ctx.fillText(tok.t, x, y);
        ctx.restore();
        x += ctx.measureText(tok.t).width;
      }
    });

    // Glowing code cursor block
    ctx.save();
    ctx.shadowColor = "#34e89e";
    ctx.shadowBlur = 20;
    ctx.fillStyle = "#52f7b6";
    ctx.fillRect(722, 412, 15, 28);
    ctx.restore();

    // Translucent bottom terminal / build output pane
    ctx.fillStyle = "rgba(6, 16, 36, 0.54)";
    ctx.fillRect(46, 632, s - 92, 266);
    ctx.strokeStyle = "rgba(82, 247, 182, 0.68)";
    ctx.lineWidth = 2.5;
    ctx.strokeRect(46, 632, s - 92, 266);

    const termLines = [
      { txt: "$ vergecraft build --workflow=core --target=v0.1", col: "#7dd3fc" },
      { txt: "✓ parsed founder spec  [12ms]", col: "#52f7b6" },
      { txt: "✓ generated 3D runtime + API routes  [148ms]", col: "#52f7b6" },
      { txt: "✓ SHIPPED V0.1 READY -> 5-7 DAYS", col: "#fde047" },
    ];
    ctx.font = "700 25px 'JetBrains Mono', monospace";
    termLines.forEach((line, i) => {
      const y = 688 + i * 54;
      ctx.save();
      ctx.shadowColor = line.col;
      ctx.shadowBlur = 18;
      ctx.fillStyle = line.col;
      ctx.fillText(line.txt, 70, y);
      ctx.restore();
    });
  }, true);

  return { torusMap, torusBump, torusRoughness, torusEmissive, ceramicBump, hudTex };
}
