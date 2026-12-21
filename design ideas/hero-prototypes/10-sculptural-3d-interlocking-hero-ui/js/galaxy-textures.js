/**
 * High-detail procedural PBR textures for the concentric cryo-conduit pipes:
 * - pipeMap: Anodized dark-titanium armor plates, machined grooves, ribs & technical markings
 * - pipeBump: Deeply grooved bellows, panel seams & recessed micro-fasteners
 * - pipeRoughness: Satin armor vs brushed joints vs matte recessed channels
 * - pipeEmissive: Subtle recessed mint/cyan micro-LED telemetry traces
 */
function makeTex(THREE, w, h, draw, isSRGB = false) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  draw(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  if (isSRGB) tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(5, 1);
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

export function createPipeTextures(THREE) {
  const pipeMap = makeTex(THREE, 1024, 512, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0.0, "#0b1428");
    grad.addColorStop(0.35, "#192b4c");
    grad.addColorStop(0.5, "#233960");
    grad.addColorStop(0.65, "#172745");
    grad.addColorStop(1.0, "#091122");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Fine directional metallic brushing along pipe length
    for (let i = 0; i < 1800; i++) {
      const x = (i * 113) % w;
      const y = (i * 29.7) % h;
      const len = 28 + (i % 74);
      ctx.fillStyle = i % 2 === 0 ? "rgba(186, 220, 255, 0.06)" : "rgba(4, 8, 18, 0.14)";
      ctx.fillRect(x, y, len, 1.5);
    }

    // Segmented longitudinal conduit rails
    ctx.strokeStyle = "#060b16";
    ctx.lineWidth = 4;
    for (const y of [h * 0.24, h * 0.5, h * 0.76]) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }
    ctx.strokeStyle = "rgba(148, 197, 255, 0.22)";
    ctx.lineWidth = 1.5;
    for (const y of [h * 0.24 + 3, h * 0.5 + 3, h * 0.76 + 3]) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }

    // Precision circumferential expansion ribs & armor joints
    for (let s = 0; s < 4; s++) {
      const bx = s * 256;
      // Armor joint seam
      ctx.fillStyle = "#070c18";
      ctx.fillRect(bx, 0, 8, h);
      ctx.fillStyle = "#4b648a";
      ctx.fillRect(bx + 8, 0, 3, h);

      // Machined expansion bellows grooves near joint
      for (let r = 0; r < 5; r++) {
        const rx = bx + 20 + r * 11;
        ctx.fillStyle = "#0a1224";
        ctx.fillRect(rx, h * 0.12, 4, h * 0.76);
        ctx.fillStyle = "#344b70";
        ctx.fillRect(rx + 4, h * 0.12, 2, h * 0.76);
      }

      // Recessed cooling louver ports along mid-plate
      for (let v = 0; v < 3; v++) {
        const vx = bx + 112 + v * 36;
        ctx.fillStyle = "#050914";
        ctx.beginPath();
        ctx.roundRect(vx, h * 0.31, 22, 42, 4);
        ctx.roundRect(vx, h * 0.58, 22, 42, 4);
        ctx.fill();
        ctx.strokeStyle = "#3f5880";
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      // Micro-fastener bolts around armor plates
      ctx.fillStyle = "#6c86ad";
      for (const fy of [h * 0.18, h * 0.82]) {
        for (const fx of [bx + 96, bx + 236]) {
          ctx.beginPath();
          ctx.arc(fx, fy, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }, true);

  const pipeBump = makeTex(THREE, 1024, 512, (ctx, w, h) => {
    ctx.fillStyle = "#848484";
    ctx.fillRect(0, 0, w, h);

    for (let i = 0; i < 1400; i++) {
      const x = (i * 113) % w;
      const y = (i * 29.7) % h;
      ctx.fillStyle = i % 2 === 0 ? "#929292" : "#767676";
      ctx.fillRect(x, y, 42, 1.5);
    }

    ctx.strokeStyle = "#1c1c1c";
    ctx.lineWidth = 5;
    for (const y of [h * 0.24, h * 0.5, h * 0.76]) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }

    for (let s = 0; s < 4; s++) {
      const bx = s * 256;
      ctx.fillStyle = "#161616";
      ctx.fillRect(bx, 0, 8, h);
      for (let r = 0; r < 5; r++) {
        ctx.fillStyle = "#222222";
        ctx.fillRect(bx + 20 + r * 11, h * 0.12, 4, h * 0.76);
        ctx.fillStyle = "#a8a8a8";
        ctx.fillRect(bx + 24 + r * 11, h * 0.12, 3, h * 0.76);
      }
      for (let v = 0; v < 3; v++) {
        const vx = bx + 112 + v * 36;
        ctx.fillStyle = "#141414";
        ctx.beginPath();
        ctx.roundRect(vx, h * 0.31, 22, 42, 4);
        ctx.roundRect(vx, h * 0.58, 22, 42, 4);
        ctx.fill();
      }
    }
  }, false);

  const pipeRoughness = makeTex(THREE, 1024, 512, (ctx, w, h) => {
    ctx.fillStyle = "#363636"; // satin anodized titanium
    ctx.fillRect(0, 0, w, h);

    for (let s = 0; s < 4; s++) {
      const bx = s * 256;
      ctx.fillStyle = "#909090"; // rougher expansion bellows
      ctx.fillRect(bx + 18, 0, 60, h);
      for (let v = 0; v < 3; v++) {
        const vx = bx + 112 + v * 36;
        ctx.fillStyle = "#d0d0d0"; // matte dark cooling ports
        ctx.beginPath();
        ctx.roundRect(vx, h * 0.31, 22, 42, 4);
        ctx.roundRect(vx, h * 0.58, 22, 42, 4);
        ctx.fill();
      }
    }
  }, false);

  const pipeEmissive = makeTex(THREE, 1024, 512, (ctx, w, h) => {
    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, w, h);

    // Hairline recessed power channels
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(0, h * 0.24); ctx.lineTo(w, h * 0.24); ctx.stroke();

    ctx.strokeStyle = "#34e89e";
    ctx.lineWidth = 2.0;
    ctx.beginPath(); ctx.moveTo(0, h * 0.5); ctx.lineTo(w, h * 0.5); ctx.stroke();

    // Crisp diagnostic LED dashes along each armor plate
    for (let s = 0; s < 4; s++) {
      const bx = s * 256;
      ctx.fillStyle = s % 2 === 0 ? "#34e89e" : "#38bdf8";
      ctx.fillRect(bx + 92, h * 0.485, 16, 6);
      ctx.fillStyle = "#38bdf8";
      ctx.fillRect(bx + 224, h * 0.228, 12, 4);
    }
  }, true);

  return { pipeMap, pipeBump, pipeRoughness, pipeEmissive };
}
