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

    // Subtle vertical code-indent guides
    ctx.strokeStyle = "rgba(96, 239, 255, 0.14)";
    ctx.lineWidth = 1.5;
    for (const x of [130, 178, 226, 650]) {
      ctx.beginPath(); ctx.moveTo(x, 174); ctx.lineTo(x, s - 120); ctx.stroke();
    }

    // Editor top header bar + red/yellow/mint window dots
    ctx.fillStyle = "rgba(12, 26, 52, 0.65)";
    ctx.fillRect(30, 98, s - 60, 62);
    ctx.strokeStyle = "rgba(96, 239, 255, 0.35)";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(30, 160); ctx.lineTo(s - 30, 160); ctx.stroke();

    const dots = [{ x: 64, col: "#ff4d5a" }, { x: 92, col: "#facc15" }, { x: 120, col: "#34e89e" }];
    for (const d of dots) {
      ctx.save();
      ctx.shadowColor = d.col;
      ctx.shadowBlur = 14;
      ctx.fillStyle = d.col;
      ctx.beginPath();
      ctx.arc(d.x, 129, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.font = "600 22px 'JetBrains Mono', monospace";
    ctx.fillStyle = "#38bdf8";
    ctx.fillText("mvp-core.ts", 156, 137);
    ctx.fillStyle = "rgba(244, 247, 252, 0.55)";
    ctx.fillText("ship.config.ts", 350, 137);
    ctx.fillStyle = "#34e89e";
    ctx.fillText("● LIVE BUILD", 790, 137);

    // Syntax-highlighted code lines with neon glow
    const codeLines = [
      [{ t: "import", c: "#ff4d5a" }, { t: " { ", c: "#f4f7fc" }, { t: "shipMVP", c: "#34e89e" }, { t: " } ", c: "#f4f7fc" }, { t: "from", c: "#ff4d5a" }, { t: " '@vergecraft/core';", c: "#facc15" }],
      [],
      [{ t: "export async function", c: "#38bdf8" }, { t: " buildProduct", c: "#34e89e" }, { t: "(idea: RawIdea) {", c: "#f4f7fc" }],
      [{ t: "  const", c: "#38bdf8" }, { t: " spec", c: "#f4f7fc" }, { t: " = await", c: "#ff4d5a" }, { t: " synthesize", c: "#34e89e" }, { t: "(idea.workflow);", c: "#f4f7fc" }],
      [{ t: "  const", c: "#38bdf8" }, { t: " ui", c: "#f4f7fc" }, { t: "   = ", c: "#f4f7fc" }, { t: "compile3D", c: "#34e89e" }, { t: "(spec, { ", c: "#f4f7fc" }, { t: "days: 5", c: "#facc15" }, { t: " });", c: "#f4f7fc" }],
      [{ t: "  return", c: "#ff4d5a" }, { t: " shipMVP", c: "#34e89e" }, { t: "(ui, { ", c: "#f4f7fc" }, { t: "target: 'v0.1'", c: "#facc15" }, { t: " });", c: "#f4f7fc" }],
      [{ t: "}", c: "#f4f7fc" }],
    ];

    ctx.font = "500 22px 'JetBrains Mono', monospace";
    codeLines.forEach((tokens, row) => {
      const y = 216 + row * 54;
      ctx.fillStyle = "rgba(148, 163, 184, 0.55)";
      ctx.fillText(String(row + 1).padStart(2, "0"), 56, y);

      let x = 110;
      for (const tok of tokens) {
        ctx.save();
        ctx.shadowColor = tok.c;
        ctx.shadowBlur = tok.c === "#f4f7fc" ? 6 : 16;
        ctx.fillStyle = tok.c;
        ctx.fillText(tok.t, x, y);
        ctx.restore();
        x += ctx.measureText(tok.t).width;
      }
    });

    // Glowing code cursor block on line 05
    ctx.save();
    ctx.shadowColor = "#34e89e";
    ctx.shadowBlur = 18;
    ctx.fillStyle = "#34e89e";
    ctx.fillRect(584, 412, 13, 26);
    ctx.restore();

    // Bottom terminal / build output strip
    ctx.fillStyle = "rgba(6, 14, 30, 0.72)";
    ctx.fillRect(46, 628, s - 92, 264);
    ctx.strokeStyle = "rgba(52, 232, 158, 0.48)";
    ctx.lineWidth = 2;
    ctx.strokeRect(46, 628, s - 92, 264);

    const termLines = [
      { txt: "$ vergecraft build --workflow=core --target=v0.1", col: "#38bdf8" },
      { txt: "✓ parsed founder spec  [12ms]", col: "#34e89e" },
      { txt: "✓ generated 3D runtime + API routes  [148ms]", col: "#34e89e" },
      { txt: "✓ SHIPPED V0.1 READY -> 5-7 DAYS", col: "#facc15" },
    ];
    ctx.font = "600 23px 'JetBrains Mono', monospace";
    termLines.forEach((line, i) => {
      const y = 682 + i * 52;
      ctx.save();
      ctx.shadowColor = line.col;
      ctx.shadowBlur = 14;
      ctx.fillStyle = line.col;
      ctx.fillText(line.txt, 74, y);
      ctx.restore();
    });
  }, true);

  return { torusMap, torusBump, torusRoughness, torusEmissive, ceramicBump, hudTex };
}
