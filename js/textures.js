// =========================================================================
// js/textures.js — Generator Tekstur Prosedural PBR (CanvasTexture) & Helper Material
// Khas arsitektur & jalanan Jawa Barat (Priangan) — 100% prosedural, ringan & ter-cache
// =========================================================================
window.Priangan = window.Priangan || {};

(function initPrianganTextures() {
  const textureCache = new Map();
  const materialCache = new Map();
  let maxAnisotropy = 4;

  function setMaxAnisotropy(val) {
    const n = Number(val);
    if (Number.isFinite(n) && n >= 1) {
      maxAnisotropy = Math.min(8, Math.max(1, Math.floor(n)));
      textureCache.forEach((tex) => {
        if (tex && typeof tex === 'object' && 'anisotropy' in tex) {
          tex.anisotropy = maxAnisotropy;
        }
      });
    }
    return maxAnisotropy;
  }

  function getMaxAnisotropy() {
    return maxAnisotropy;
  }

  function drawRoundedRect(ctx, x, y, w, h, r) {
    const rad = Math.max(0, Math.min(r, w * 0.5, h * 0.5));
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
    ctx.lineTo(x + w, y + h - rad);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    ctx.lineTo(x + rad, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
    ctx.lineTo(x, y + rad);
    ctx.quadraticCurveTo(x, y, x + rad, y);
    ctx.closePath();
  }

  function createCanvas(size = 256, height = size) {
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = height;
    return canvas;
  }

  function seededRand(seed) {
    let s = (Number(seed) || 1) >>> 0;
    return () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  function parseHexRgb(hexStr, fallback = [220, 220, 220]) {
    if (typeof hexStr !== 'string') return fallback;
    const clean = hexStr.trim().replace('#', '');
    if (clean.length === 3) {
      const r = parseInt(clean[0] + clean[0], 16);
      const g = parseInt(clean[1] + clean[1], 16);
      const b = parseInt(clean[2] + clean[2], 16);
      if ([r, g, b].every(Number.isFinite)) return [r, g, b];
    } else if (clean.length === 6) {
      const r = parseInt(clean.slice(0, 2), 16);
      const g = parseInt(clean.slice(2, 4), 16);
      const b = parseInt(clean.slice(4, 6), 16);
      if ([r, g, b].every(Number.isFinite)) return [r, g, b];
    }
    return fallback;
  }

  function shadeHex(hexStr, delta) {
    const [r, g, b] = parseHexRgb(hexStr);
    const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));
    return `rgb(${clamp(r + delta)},${clamp(g + delta)},${clamp(b + delta)})`;
  }

  function configureTexture(tex, repeatX = 1, repeatY = 1, srgb = true, clampEdges = false) {
    const T = window.THREE;
    if (!T || !tex) return tex;
    const wrapMode = clampEdges ? (T.ClampToEdgeWrapping || T.RepeatWrapping) : T.RepeatWrapping;
    tex.wrapS = wrapMode;
    tex.wrapT = wrapMode;
    if (tex.repeat && typeof tex.repeat.set === 'function') {
      tex.repeat.set(repeatX, repeatY);
    }
    if (srgb && T.SRGBColorSpace) {
      tex.colorSpace = T.SRGBColorSpace;
    } else if (!srgb && T.NoColorSpace !== undefined) {
      tex.colorSpace = T.NoColorSpace;
    }
    if ('anisotropy' in tex) {
      tex.anisotropy = maxAnisotropy;
    }
    tex.needsUpdate = true;
    return tex;
  }

  function createCanvasTexture(drawFn, options = {}) {
    const T = window.THREE;
    if (!T) return null;
    const width = Number(options.width || options.size || 256);
    const height = Number(options.height || options.size || width);
    const canvas = createCanvas(width, height);
    const ctx = canvas.getContext('2d');
    if (ctx && typeof drawFn === 'function') {
      drawFn(ctx, width, height);
    }
    const tex = new T.CanvasTexture(canvas);
    return configureTexture(
      tex,
      Number(options.repeatX || 1),
      Number(options.repeatY || 1),
      options.srgb !== false,
      Boolean(options.clampEdges)
    );
  }

  function drawAsphaltCracks(ctx, w, h, rand, strokeStyle, lineWidth, count = 4) {
    ctx.strokeStyle = strokeStyle;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (let c = 0; c < count; c++) {
      let px = rand() * w;
      let py = rand() * h;
      const segs = 5 + Math.floor(rand() * 6);
      let angle = rand() * Math.PI * 2;
      ctx.lineWidth = lineWidth * (0.7 + rand() * 0.6);
      ctx.beginPath();
      ctx.moveTo(px, py);
      for (let s = 0; s < segs; s++) {
        angle += (rand() - 0.5) * 1.15;
        const len = 10 + rand() * 20;
        px += Math.cos(angle) * len;
        py += Math.sin(angle) * len;
        ctx.lineTo(px, py);
        if (s === 2 && rand() > 0.45) {
          const bAngle = angle + (rand() > 0.5 ? 0.6 : -0.6);
          ctx.lineTo(px + Math.cos(bAngle) * 12, py + Math.sin(bAngle) * 12);
          ctx.moveTo(px, py);
        }
      }
      ctx.stroke();
    }
  }

  // Koleksi generator tekstur prosedural PBR (Albedo sRGB + Roughness/Bump Linear)
  const GENERATORS = {
    // 1. Aspal matte berpori halus (abu-abu kecokelatan hangat, bukan hitam pekat) + marka putih tajam
    asphalt: (opts = {}) => createCanvasTexture((ctx, w, h) => {
      const rand = seededRand(opts.seed || 101);
      ctx.fillStyle = opts.baseColor || '#5c554f';
      ctx.fillRect(0, 0, w, h);

      // Tambalan variasi nada hangat lembut agar tidak datar
      for (let i = 0; i < 16; i++) {
        const px = rand() * w;
        const py = rand() * h;
        const rad = 22 + rand() * 44;
        const dark = rand() > 0.48;
        const grad = ctx.createRadialGradient(px, py, 2, px, py, rad);
        grad.addColorStop(0, dark ? 'rgba(54,48,44,0.14)' : 'rgba(134,124,114,0.12)');
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = grad;
        ctx.fillRect(px - rad, py - rad, rad * 2, rad * 2);
      }

      // Jejak ban tipis memanjang (natural & ringan)
      ctx.fillStyle = 'rgba(46,41,38,0.08)';
      ctx.fillRect(w * 0.22, 0, w * 0.14, h);
      ctx.fillRect(w * 0.64, 0, w * 0.14, h);

      // Pori-pori & butiran agregat aspal halus
      for (let i = 0; i < 2000; i++) {
        const x = Math.floor(rand() * w);
        const y = Math.floor(rand() * h);
        const light = rand() > 0.52;
        const a = light ? (0.04 + rand() * 0.08) : (0.05 + rand() * 0.10);
        ctx.fillStyle = light
          ? `rgba(218,208,196,${a.toFixed(3)})`
          : `rgba(38,34,30,${a.toFixed(3)})`;
        ctx.fillRect(x, y, rand() > 0.72 ? 2 : 1, rand() > 0.78 ? 2 : 1);
      }

      // Retakan mikro halus (sangat tipis agar tetap bersih stylized)
      drawAsphaltCracks(ctx, w, h, seededRand((opts.seed || 101) + 77), 'rgba(42,36,32,0.28)', 0.9, 3);

      if (opts.edgeLines) {
        ctx.fillStyle = 'rgba(250,250,248,0.92)';
        ctx.fillRect(0, 0, 7, h);
        ctx.fillRect(w - 7, 0, 7, h);
      }
      if (opts.centerDash) {
        ctx.fillStyle = 'rgba(250,250,248,0.94)';
        ctx.fillRect(w * 0.5 - 4, h * 0.08, 8, h * 0.34);
        ctx.fillRect(w * 0.5 - 4, h * 0.58, 8, h * 0.34);
      }
    }, { size: 256, repeatX: opts.repeatX || 1, repeatY: opts.repeatY || 1, srgb: true }),

    asphaltBump: (opts = {}) => createCanvasTexture((ctx, w, h) => {
      const rand = seededRand(opts.seed || 101);
      ctx.fillStyle = '#808080';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 1800; i++) {
        const v = Math.floor(96 + rand() * 68);
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fillRect(Math.floor(rand() * w), Math.floor(rand() * h), rand() > 0.7 ? 2 : 1, 1);
      }
      drawAsphaltCracks(ctx, w, h, seededRand((opts.seed || 101) + 77), '#424242', 1.1, 3);
    }, { size: 256, repeatX: opts.repeatX || 1, repeatY: opts.repeatY || 1, srgb: false }),

    asphaltRoughness: (opts = {}) => createCanvasTexture((ctx, w, h) => {
      const rand = seededRand((opts.seed || 101) + 5);
      ctx.fillStyle = '#eaeaea'; // matte halus (~0.92)
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 18; i++) {
        const px = rand() * w;
        const py = rand() * h;
        const r = 18 + rand() * 34;
        ctx.fillStyle = rand() > 0.6 ? 'rgba(205,205,205,0.22)' : 'rgba(248,248,248,0.22)';
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.fill();
      }
      for (let i = 0; i < 700; i++) {
        const v = Math.floor(215 + rand() * 38);
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fillRect(Math.floor(rand() * w), Math.floor(rand() * h), 2, 2);
      }
    }, { size: 256, repeatX: opts.repeatX || 1, repeatY: opts.repeatY || 1, srgb: false }),

    // 2. Trotoar Ubin Beton Besar Krem Hangat (nat halus + variasi terang-gelap per ubin, matte)
    sidewalk: (opts = {}) => createCanvasTexture((ctx, w, h) => {
      const rand = seededRand(opts.seed || 404);
      const baseHex = opts.baseColor || '#e2d7c5';
      ctx.fillStyle = '#a89c8a'; // warna nat semen halus hangat
      ctx.fillRect(0, 0, w, h);

      const cols = 4;
      const rows = 4;
      const bw = w / cols;
      const bh = h / rows;
      const gap = 3;

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = c * bw;
          const y = r * bh;
          const tone = Math.floor((rand() - 0.5) * 18);
          ctx.fillStyle = shadeHex(baseHex, tone);
          drawRoundedRect(ctx, x + gap * 0.5, y + gap * 0.5, bw - gap, bh - gap, 2);
          ctx.fill();

          // Sapuan tekstur beton halus per ubin
          for (let p = 0; p < 26; p++) {
            const px = x + gap + rand() * (bw - gap * 2);
            const py = y + gap + rand() * (bh - gap * 2);
            ctx.fillStyle = rand() > 0.48 ? 'rgba(255,250,240,0.12)' : 'rgba(110,98,82,0.08)';
            ctx.fillRect(px, py, 2 + rand() * 3, 1 + rand() * 2);
          }

          // Highlight bevel atas-kiri tiap ubin besar
          ctx.strokeStyle = 'rgba(255,252,245,0.34)';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(x + gap, y + bh - gap);
          ctx.lineTo(x + gap, y + gap);
          ctx.lineTo(x + bw - gap, y + gap);
          ctx.stroke();

          // Bayangan lembut sisi bawah-kanan
          ctx.strokeStyle = 'rgba(105,94,78,0.22)';
          ctx.beginPath();
          ctx.moveTo(x + bw - gap, y + gap);
          ctx.lineTo(x + bw - gap, y + bh - gap);
          ctx.lineTo(x + gap, y + bh - gap);
          ctx.stroke();
        }
      }
    }, { size: 256, repeatX: opts.repeatX || 1, repeatY: opts.repeatY || 1, srgb: true }),

    sidewalkBump: (opts = {}) => createCanvasTexture((ctx, w, h) => {
      ctx.fillStyle = '#4a4a4a'; // nat cekung halus
      ctx.fillRect(0, 0, w, h);
      const cols = 4;
      const rows = 4;
      const bw = w / cols;
      const bh = h / rows;
      const gap = 3;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          ctx.fillStyle = '#d4d4d4';
          drawRoundedRect(ctx, c * bw + gap * 0.5, r * bh + gap * 0.5, bw - gap, bh - gap, 2);
          ctx.fill();
        }
      }
    }, { size: 256, repeatX: opts.repeatX || 1, repeatY: opts.repeatY || 1, srgb: false }),

    // 2B. Kanstin / Tepi Trotoar Beton Belang Rapi (merah-putih-kuning atau hitam-putih-kuning)
    curbStripe: (opts = {}) => createCanvasTexture((ctx, w, h) => {
      const rand = seededRand(opts.seed || 455);
      const palette = opts.variant === 'black'
        ? ['#242830', '#f4efe6', '#eab308', '#f4efe6']
        : ['#c94038', '#f4efe6', '#eab308', '#f4efe6'];
      const segW = w / palette.length;
      palette.forEach((col, i) => {
        const x = i * segW;
        ctx.fillStyle = col;
        ctx.fillRect(x, 0, segW, h);
        // Tekstur beton halus
        for (let p = 0; p < 45; p++) {
          ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.08)' : 'rgba(25,22,20,0.09)';
          ctx.fillRect(x + rand() * segW, rand() * h, 2, 2);
        }
        // Garis nat antar-balok kanstin
        ctx.fillStyle = 'rgba(40,36,32,0.40)';
        ctx.fillRect(x, 0, 2, h);
      });
      // Gradasi tipis di bagian bawah (pertemuan dengan aspal)
      const bg = ctx.createLinearGradient(0, h * 0.65, 0, h);
      bg.addColorStop(0, 'rgba(30,26,22,0)');
      bg.addColorStop(1, 'rgba(30,26,22,0.28)');
      ctx.fillStyle = bg;
      ctx.fillRect(0, h * 0.65, w, h * 0.35);
    }, { width: 256, height: 64, repeatX: opts.repeatX || 1, repeatY: 1, srgb: true }),

    // 2C. Kanopi Kain/Kayu Bergaris (Awning Ruko & Warkop)
    stripedAwning: (opts = {}) => createCanvasTexture((ctx, w, h) => {
      const rand = seededRand(opts.seed || 488);
      const colA = opts.colorA || '#c85a3a';
      const colB = opts.colorB || '#f8efe0';
      const stripes = opts.stripes || 8;
      const sw = w / stripes;
      for (let i = 0; i < stripes; i++) {
        ctx.fillStyle = i % 2 === 0 ? colA : colB;
        ctx.fillRect(i * sw, 0, sw + 0.5, h);
      }
      // Serat kain kanvas halus
      for (let i = 0; i < 380; i++) {
        ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(30,20,15,0.06)';
        ctx.fillRect(rand() * w, rand() * h, 2, 1);
      }
      // Bayangan lipatan bawah awning
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, 'rgba(255,255,255,0.12)');
      grad.addColorStop(0.75, 'rgba(0,0,0,0)');
      grad.addColorStop(1, 'rgba(30,18,12,0.22)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    }, { size: 128, repeatX: opts.repeatX || 2, repeatY: 1, srgb: true }),

    // 2D. Batang Pohon Palem Bercincin Tekstur Tropis
    palmBark: (opts = {}) => createCanvasTexture((ctx, w, h) => {
      const rand = seededRand(opts.seed || 722);
      const base = opts.baseColor || '#8c6e52';
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, w, h);
      const rings = 10;
      const rh = h / rings;
      for (let r = 0; r < rings; r++) {
        const y = r * rh;
        ctx.fillStyle = shadeHex(base, Math.floor((rand() - 0.5) * 18));
        ctx.fillRect(0, y, w, rh - 2);
        ctx.fillStyle = 'rgba(48,34,22,0.42)';
        ctx.fillRect(0, y + rh - 3, w, 3);
        ctx.fillStyle = 'rgba(220,198,168,0.18)';
        ctx.fillRect(0, y + 1, w, 2);
      }
      for (let i = 0; i < 240; i++) {
        ctx.fillStyle = rand() > 0.5 ? 'rgba(255,240,210,0.07)' : 'rgba(35,24,16,0.10)';
        ctx.fillRect(rand() * w, rand() * h, 2, 5);
      }
    }, { width: 128, height: 256, repeatX: 1, repeatY: opts.repeatY || 2, srgb: true }),

    // 2E. Bulan Sabit Bercahaya Lembut (untuk langit malam biru hangat)
    crescentMoon: () => createCanvasTexture((ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      const cx = w * 0.5;
      const cy = h * 0.5;
      // Halo cahaya lembut bulan
      const glow = ctx.createRadialGradient(cx, cy, w * 0.14, cx, cy, w * 0.48);
      glow.addColorStop(0, 'rgba(235,242,255,0.52)');
      glow.addColorStop(0.42, 'rgba(170,205,255,0.18)');
      glow.addColorStop(1, 'rgba(120,165,255,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      // Bulan sabit menggunakan destination-out pada canvas sementara
      const off = document.createElement('canvas');
      off.width = w;
      off.height = h;
      const octx = off.getContext('2d');
      octx.fillStyle = '#f8f4dc';
      octx.beginPath();
      octx.arc(cx, cy, w * 0.24, 0, Math.PI * 2);
      octx.fill();
      octx.globalCompositeOperation = 'destination-out';
      octx.beginPath();
      octx.arc(cx + w * 0.11, cy - w * 0.055, w * 0.21, 0, Math.PI * 2);
      octx.fill();
      ctx.drawImage(off, 0, 0);
    }, { size: 256, repeatX: 1, repeatY: 1, srgb: true, clampEdges: true }),

    // 3. Ubin Plaza Andesit Alun-Alun
    plazaTile: (opts = {}) => createCanvasTexture((ctx, w, h) => {
      const rand = seededRand(opts.seed || 419);
      const baseHex = opts.baseColor || '#d7d1c4';
      ctx.fillStyle = '#8b8477';
      ctx.fillRect(0, 0, w, h);
      const cells = 4;
      const step = w / cells;
      for (let r = 0; r < cells; r++) {
        for (let c = 0; c < cells; c++) {
          ctx.fillStyle = shadeHex(baseHex, Math.floor((rand() - 0.5) * 14));
          ctx.fillRect(c * step + 2, r * step + 2, step - 4, step - 4);
          for (let i = 0; i < 36; i++) {
            ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.08)' : 'rgba(90,82,70,0.08)';
            ctx.fillRect(c * step + 2 + rand() * (step - 6), r * step + 2 + rand() * (step - 6), 2, 2);
          }
        }
      }
    }, { size: 256, repeatX: opts.repeatX || 1, repeatY: opts.repeatY || 1, srgb: true }),

    // 4. Dinding Plester/Cat dengan gradasi kotor/lembap halus di bagian bawah
    plaster: (opts = {}) => createCanvasTexture((ctx, w, h) => {
      const rand = seededRand(opts.seed || 303);
      const baseHex = opts.baseColor || '#f3ead8';
      ctx.fillStyle = baseHex;
      ctx.fillRect(0, 0, w, h);

      // Tekstur sapuan plester halus
      for (let i = 0; i < 520; i++) {
        const x = rand() * w;
        const y = rand() * h;
        const rw = 6 + rand() * 18;
        const rh = 2 + rand() * 6;
        ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.065)' : 'rgba(110,96,76,0.045)';
        ctx.fillRect(x, y, rw, rh);
      }

      // Garis samar air hujan vertikal di bagian atas dinding
      for (let s = 0; s < 14; s++) {
        const sx = rand() * w;
        const sl = 24 + rand() * 64;
        const sGrad = ctx.createLinearGradient(sx, 0, sx, sl);
        sGrad.addColorStop(0, 'rgba(92,82,68,0.09)');
        sGrad.addColorStop(1, 'rgba(92,82,68,0)');
        ctx.fillStyle = sGrad;
        ctx.fillRect(sx, 0, 3 + rand() * 6, sl);
      }

      // Gradasi kotor/bayangan dasar halus (bersih & semi-realistis stylized)
      const dirtStrength = opts.weathering !== undefined ? opts.weathering : 0.14;
      const bGrad = ctx.createLinearGradient(0, h * 0.68, 0, h);
      bGrad.addColorStop(0, 'rgba(84,72,58,0)');
      bGrad.addColorStop(0.65, `rgba(74,64,52,${(dirtStrength * 0.42).toFixed(3)})`);
      bGrad.addColorStop(1, `rgba(58,50,40,${dirtStrength.toFixed(3)})`);
      ctx.fillStyle = bGrad;
      ctx.fillRect(0, h * 0.68, w, h * 0.32);

      // Garis lis bayangan sangat halus di atas (bawah atap)
      const tGrad = ctx.createLinearGradient(0, 0, 0, h * 0.10);
      tGrad.addColorStop(0, 'rgba(40,36,30,0.09)');
      tGrad.addColorStop(1, 'rgba(40,36,30,0)');
      ctx.fillStyle = tGrad;
      ctx.fillRect(0, 0, w, h * 0.10);
    }, { size: 256, repeatX: opts.repeatX || 1, repeatY: opts.repeatY || 1, srgb: true }),

    plasterBump: (opts = {}) => createCanvasTexture((ctx, w, h) => {
      const rand = seededRand(opts.seed || 303);
      ctx.fillStyle = '#808080';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 1400; i++) {
        const v = Math.floor(108 + rand() * 44);
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fillRect(rand() * w, rand() * h, 2 + rand() * 4, 2);
      }
    }, { size: 256, repeatX: opts.repeatX || 1, repeatY: opts.repeatY || 1, srgb: false }),

    // 5. Dinding Bata Ekspos / Keramik Fasad Ruko Khas Jawa Barat
    brickRuko: (opts = {}) => createCanvasTexture((ctx, w, h) => {
      const isCeramic = opts.variant === 'ceramic';
      const rand = seededRand(opts.seed || (isCeramic ? 507 : 501));

      if (isCeramic) {
        const baseHex = opts.baseColor || '#dfd5c3';
        ctx.fillStyle = '#9c9282'; // nat keramik
        ctx.fillRect(0, 0, w, h);
        const cols = 4;
        const rows = 8;
        const cw = w / cols;
        const ch = h / rows;
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const x = c * cw;
            const y = r * ch;
            ctx.fillStyle = shadeHex(baseHex, Math.floor((rand() - 0.5) * 14));
            ctx.fillRect(x + 2, y + 2, cw - 4, ch - 4);
            // Kilap lembut keramik
            const g = ctx.createLinearGradient(x, y, x, y + ch);
            g.addColorStop(0, 'rgba(255,255,255,0.16)');
            g.addColorStop(0.5, 'rgba(255,255,255,0.0)');
            g.addColorStop(1, 'rgba(60,50,40,0.08)');
            ctx.fillStyle = g;
            ctx.fillRect(x + 2, y + 2, cw - 4, ch - 4);
          }
        }
      } else {
        const baseHex = opts.baseColor || '#8c4430';
        ctx.fillStyle = '#b4a998'; // adukan semen bata
        ctx.fillRect(0, 0, w, h);
        const cols = 4;
        const rows = 10;
        const bw = w / cols;
        const bh = h / rows;
        for (let r = 0; r < rows; r++) {
          const shift = (r % 2 === 1) ? bw * 0.5 : 0;
          for (let c = -1; c <= cols; c++) {
            const x = c * bw + shift;
            const y = r * bh;
            ctx.fillStyle = shadeHex(baseHex, Math.floor((rand() - 0.5) * 30));
            ctx.fillRect(x + 2, y + 2, bw - 4, bh - 4);
            for (let p = 0; p < 12; p++) {
              ctx.fillStyle = rand() > 0.5 ? 'rgba(255,220,190,0.08)' : 'rgba(30,14,10,0.16)';
              ctx.fillRect(x + 2 + rand() * (bw - 6), y + 2 + rand() * (bh - 6), 3, 2);
            }
          }
        }
      }

      // Gradasi kotor halus di bagian bawah
      const bGrad = ctx.createLinearGradient(0, h * 0.68, 0, h);
      bGrad.addColorStop(0, 'rgba(52,42,34,0)');
      bGrad.addColorStop(1, isCeramic ? 'rgba(62,56,46,0.20)' : 'rgba(38,26,20,0.28)');
      ctx.fillStyle = bGrad;
      ctx.fillRect(0, h * 0.68, w, h * 0.32);
    }, { size: 256, repeatX: opts.repeatX || 1, repeatY: opts.repeatY || 1, srgb: true }),

    brickRukoBump: (opts = {}) => createCanvasTexture((ctx, w, h) => {
      const isCeramic = opts.variant === 'ceramic';
      ctx.fillStyle = '#383838';
      ctx.fillRect(0, 0, w, h);
      const cols = 4;
      const rows = isCeramic ? 8 : 10;
      const bw = w / cols;
      const bh = h / rows;
      for (let r = 0; r < rows; r++) {
        const shift = (!isCeramic && r % 2 === 1) ? bw * 0.5 : 0;
        for (let c = -1; c <= cols; c++) {
          ctx.fillStyle = isCeramic ? '#bcbcbc' : '#d2d2d2';
          ctx.fillRect(c * bw + shift + 2.5, r * bh + 2.5, bw - 5, bh - 5);
        }
      }
    }, { size: 256, repeatX: opts.repeatX || 1, repeatY: opts.repeatY || 1, srgb: false }),

    // 6. Kaca Jendela Reflektif (gradasi pantulan langit + kusen aluminium)
    windowGlass: (opts = {}) => createCanvasTexture((ctx, w, h) => {
      const bg = ctx.createLinearGradient(0, 0, w, h);
      bg.addColorStop(0, opts.topColor || '#32516e');
      bg.addColorStop(0.45, opts.midColor || '#4d7698');
      bg.addColorStop(0.55, '#2b435a');
      bg.addColorStop(1, opts.botColor || '#1c2d3d');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Pita refleksi langit diagonal
      ctx.save();
      ctx.fillStyle = 'rgba(205,235,255,0.28)';
      ctx.beginPath();
      ctx.moveTo(w * 0.06, 0);
      ctx.lineTo(w * 0.34, 0);
      ctx.lineTo(w * 0.0, h * 0.52);
      ctx.lineTo(0, h * 0.24);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = 'rgba(220,242,255,0.18)';
      ctx.beginPath();
      ctx.moveTo(w * 0.52, 0);
      ctx.lineTo(w * 0.72, 0);
      ctx.lineTo(w * 0.22, h);
      ctx.lineTo(w * 0.04, h);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Tirai/siluet interior samar
      ctx.fillStyle = 'rgba(15,23,42,0.26)';
      ctx.fillRect(0, h * 0.62, w, h * 0.38);

      // Garis kusen aluminium dalam (mullion)
      const frameColor = opts.frameColor || '#1e293b';
      ctx.strokeStyle = frameColor;
      ctx.lineWidth = Math.round(w * 0.07);
      ctx.strokeRect(0, 0, w, h);
      ctx.lineWidth = Math.round(w * 0.035);
      ctx.beginPath();
      ctx.moveTo(w * 0.5, 0);
      ctx.lineTo(w * 0.5, h);
      ctx.moveTo(0, h * 0.52);
      ctx.lineTo(w, h * 0.52);
      ctx.stroke();

      // Highlight tipis tepi kusen dalam
      ctx.strokeStyle = 'rgba(226,232,240,0.28)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(w * 0.04, h * 0.04, w * 0.92, h * 0.92);
    }, { size: 128, repeatX: 1, repeatY: 1, srgb: true, clampEdges: true }),

    windowGlassEmissive: () => createCanvasTexture((ctx, w, h) => {
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, w, h);
      // 4 panel jendela menyala hangat sebagian (realistis seperti ruangan berpenghuni)
      const panes = [
        { x: w * 0.06, y: h * 0.06, pw: w * 0.42, ph: h * 0.43, c: '#ffe8a3' },
        { x: w * 0.52, y: h * 0.06, pw: w * 0.42, ph: h * 0.43, c: '#f9d47d' },
        { x: w * 0.06, y: h * 0.55, pw: w * 0.42, ph: h * 0.39, c: '#e5b25b' },
        { x: w * 0.52, y: h * 0.55, pw: w * 0.42, ph: h * 0.39, c: '#ffd984' }
      ];
      panes.forEach((p) => {
        const g = ctx.createLinearGradient(p.x, p.y, p.x, p.y + p.ph);
        g.addColorStop(0, p.c);
        g.addColorStop(1, '#b87624');
        ctx.fillStyle = g;
        ctx.fillRect(p.x, p.y, p.pw, p.ph);
      });
    }, { size: 128, repeatX: 1, repeatY: 1, srgb: true, clampEdges: true }),

    // Alias lama
    windowFacade: (opts = {}) => GENERATORS.windowGlass(opts),

    // 7. Genteng Tanah Liat / Beton Khas Priangan (gelombang berundak)
    roofTile: (opts = {}) => createCanvasTexture((ctx, w, h) => {
      const rand = seededRand(opts.seed || 601);
      const baseHex = opts.baseColor || '#a83c26';
      ctx.fillStyle = shadeHex(baseHex, -22);
      ctx.fillRect(0, 0, w, h);

      const cols = 8;
      const rows = 8;
      const tw = w / cols;
      const th = h / rows;

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = c * tw;
          const y = r * th;
          const tone = Math.floor((rand() - 0.5) * 26);
          const colGrad = ctx.createLinearGradient(x, y, x + tw, y);
          colGrad.addColorStop(0, shadeHex(baseHex, tone - 28));
          colGrad.addColorStop(0.45, shadeHex(baseHex, tone + 22));
          colGrad.addColorStop(0.82, shadeHex(baseHex, tone - 8));
          colGrad.addColorStop(1, shadeHex(baseHex, tone - 34));
          ctx.fillStyle = colGrad;
          ctx.fillRect(x, y, tw, th - 2);

          // Garis bayangan tumpukan genteng bawah
          ctx.fillStyle = 'rgba(20,10,8,0.38)';
          ctx.fillRect(x, y + th - 3, tw, 3);
        }
      }
    }, { size: 256, repeatX: opts.repeatX || 1, repeatY: opts.repeatY || 1, srgb: true }),

    roofTileBump: (opts = {}) => createCanvasTexture((ctx, w, h) => {
      ctx.fillStyle = '#404040';
      ctx.fillRect(0, 0, w, h);
      const cols = 8;
      const rows = 8;
      const tw = w / cols;
      const th = h / rows;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = c * tw;
          const y = r * th;
          const g = ctx.createLinearGradient(x, y, x + tw, y);
          g.addColorStop(0, '#303030');
          g.addColorStop(0.5, '#e8e8e8');
          g.addColorStop(1, '#303030');
          ctx.fillStyle = g;
          ctx.fillRect(x, y, tw, th - 2);
          ctx.fillStyle = '#141414';
          ctx.fillRect(x, y + th - 2, tw, 2);
        }
      }
    }, { size: 256, repeatX: opts.repeatX || 1, repeatY: opts.repeatY || 1, srgb: false }),

    // 8. Beton Pondasi / Plint & Dak Beton
    concrete: (opts = {}) => createCanvasTexture((ctx, w, h) => {
      const rand = seededRand(opts.seed || 701);
      const baseHex = opts.baseColor || '#8c8880';
      ctx.fillStyle = baseHex;
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 950; i++) {
        const px = rand() * w;
        const py = rand() * h;
        ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(30,28,26,0.09)';
        ctx.fillRect(px, py, 2 + rand() * 3, 2);
      }
      // Garis cetakan bekisting beton
      ctx.strokeStyle = 'rgba(45,42,38,0.16)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, h * 0.5);
      ctx.lineTo(w, h * 0.5);
      ctx.moveTo(w * 0.5, 0);
      ctx.lineTo(w * 0.5, h);
      ctx.stroke();
    }, { size: 128, repeatX: opts.repeatX || 1, repeatY: opts.repeatY || 1, srgb: true }),

    // 9. Rumput Alun-Alun Tropis
    grass: (opts = {}) => createCanvasTexture((ctx, w, h) => {
      const rand = seededRand(opts.seed || 202);
      ctx.fillStyle = opts.baseColor || '#2fb344';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 20; i++) {
        ctx.fillStyle = rand() > 0.5 ? 'rgba(134,239,172,0.09)' : 'rgba(20,83,45,0.09)';
        ctx.beginPath();
        ctx.arc(rand() * w, rand() * h, 14 + rand() * 24, 0, Math.PI * 2);
        ctx.fill();
      }
      for (let i = 0; i < 950; i++) {
        const x = Math.floor(rand() * w);
        const y = Math.floor(rand() * h);
        ctx.fillStyle = rand() > 0.5 ? 'rgba(148,242,162,0.22)' : 'rgba(18,74,38,0.22)';
        ctx.fillRect(x, y, 2, 3 + Math.floor(rand() * 3));
      }
    }, { size: 256, repeatX: opts.repeatX || 1, repeatY: opts.repeatY || 1, srgb: true }),

    // 10. Kayu Jati / Timber (Pintu, Bangku Taman, Teras Warkop)
    wood: (opts = {}) => createCanvasTexture((ctx, w, h) => {
      const rand = seededRand(opts.seed || 801);
      const baseHex = opts.baseColor || '#8d5b34';
      ctx.fillStyle = baseHex;
      ctx.fillRect(0, 0, w, h);
      const planks = 4;
      const ph = h / planks;
      for (let p = 0; p < planks; p++) {
        ctx.fillStyle = shadeHex(baseHex, Math.floor((rand() - 0.5) * 18));
        ctx.fillRect(0, p * ph, w, ph - 2);
        for (let y = p * ph + 2; y < (p + 1) * ph - 2; y += 3) {
          ctx.fillStyle = rand() > 0.5 ? 'rgba(255,220,175,0.06)' : 'rgba(42,20,8,0.11)';
          ctx.fillRect(0, y, w, 1.5);
        }
        ctx.fillStyle = 'rgba(28,14,6,0.34)';
        ctx.fillRect(0, (p + 1) * ph - 2, w, 2);
      }
    }, { size: 128, repeatX: opts.repeatX || 1, repeatY: opts.repeatY || 1, srgb: true }),

    // 11. Logam Brushed / Seng & Rolling Door
    metal: (opts = {}) => createCanvasTexture((ctx, w, h) => {
      const rand = seededRand(opts.seed || 901);
      ctx.fillStyle = opts.baseColor || '#94a3b8';
      ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 2) {
        const light = rand() > 0.45;
        ctx.fillStyle = light ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.08)';
        ctx.fillRect(0, y, w, 1);
      }
      if (opts.corrugated) {
        for (let y = 0; y < h; y += 16) {
          ctx.fillStyle = 'rgba(255,255,255,0.08)';
          ctx.fillRect(0, y, w, 4);
          ctx.fillStyle = 'rgba(15,23,42,0.16)';
          ctx.fillRect(0, y + 10, w, 4);
        }
      }
    }, { size: 128, repeatX: opts.repeatX || 1, repeatY: opts.repeatY || 1, srgb: true }),

    // 12. Marmer Interior Halus
    marble: (opts = {}) => createCanvasTexture((ctx, w, h) => {
      const base = opts.baseColor || '#f1ede4';
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, w, h);
      for (let ty = 0; ty < 2; ty++) {
        for (let tx = 0; tx < 2; tx++) {
          ctx.fillStyle = (tx + ty) % 2 === 0 ? shadeHex(base, 5) : shadeHex(base, -6);
          ctx.fillRect(tx * 128 + 3, ty * 128 + 3, 122, 122);
          ctx.strokeStyle = 'rgba(170,158,138,0.34)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(tx * 128 + 14, ty * 128 + 26);
          ctx.quadraticCurveTo(tx * 128 + 64, ty * 128 + 58, tx * 128 + 114, ty * 128 + 94);
          ctx.stroke();
        }
      }
      ctx.strokeStyle = '#c8bfb0';
      ctx.lineWidth = 4;
      ctx.strokeRect(0, 0, w, h);
    }, { size: 256, repeatX: opts.repeatX || 5, repeatY: opts.repeatY || 4, srgb: true })
  };

  function getCachedTexture(name, options = {}) {
    const key = `${name}:${JSON.stringify(options)}`;
    if (textureCache.has(key)) return textureCache.get(key);
    const gen = GENERATORS[name];
    if (typeof gen !== 'function') return null;
    const tex = gen(options);
    if (tex) textureCache.set(key, tex);
    return tex;
  }

  function createStandardMaterial(cacheKey, options = {}) {
    const T = window.THREE;
    if (!T) return null;
    if (cacheKey && materialCache.has(cacheKey)) {
      return materialCache.get(cacheKey);
    }
    const matOpts = {
      color: options.color !== undefined ? options.color : 0xffffff,
      roughness: options.roughness !== undefined ? options.roughness : 0.80,
      metalness: options.metalness !== undefined ? options.metalness : 0.05
    };
    if (options.side !== undefined) matOpts.side = options.side;
    if (options.envMapIntensity !== undefined) matOpts.envMapIntensity = options.envMapIntensity;
    if (options.flatShading !== undefined) matOpts.flatShading = options.flatShading;
    if (options.transparent) {
      matOpts.transparent = true;
      matOpts.opacity = options.opacity !== undefined ? options.opacity : 1;
    }
    if (options.depthWrite !== undefined) matOpts.depthWrite = options.depthWrite;
    if (options.emissive !== undefined) {
      matOpts.emissive = options.emissive;
      matOpts.emissiveIntensity = options.emissiveIntensity !== undefined ? options.emissiveIntensity : 0;
    }

    const texOpts = options.textureOptions || {};
    if (options.textureName) {
      const map = getCachedTexture(options.textureName, texOpts);
      if (map) matOpts.map = map;
    } else if (options.map) {
      matOpts.map = options.map;
    }

    if (options.bumpTextureName) {
      const bump = getCachedTexture(options.bumpTextureName, options.bumpTextureOptions || texOpts);
      if (bump) {
        matOpts.bumpMap = bump;
        matOpts.bumpScale = options.bumpScale !== undefined ? options.bumpScale : 0.03;
      }
    } else if (options.bumpMap) {
      matOpts.bumpMap = options.bumpMap;
      if (options.bumpScale !== undefined) matOpts.bumpScale = options.bumpScale;
    }

    if (options.roughnessTextureName) {
      const rm = getCachedTexture(options.roughnessTextureName, options.roughnessTextureOptions || texOpts);
      if (rm) matOpts.roughnessMap = rm;
    } else if (options.roughnessMap) {
      matOpts.roughnessMap = options.roughnessMap;
    }

    if (options.emissiveTextureName) {
      const em = getCachedTexture(options.emissiveTextureName, options.emissiveTextureOptions || {});
      if (em) matOpts.emissiveMap = em;
    } else if (options.emissiveMap) {
      matOpts.emissiveMap = options.emissiveMap;
    }

    const MaterialCtor = T.MeshStandardMaterial || T.MeshLambertMaterial;
    const mat = new MaterialCtor(matOpts);
    if (cacheKey) materialCache.set(cacheKey, mat);
    return mat;
  }

  function createTextSpriteTexture(text, options = {}) {
    const T = window.THREE;
    if (!T) return null;
    const width = Number(options.width || 512);
    const height = Number(options.height || 128);
    const canvas = createCanvas(width, height);
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.clearRect(0, 0, width, height);
    if (options.bg) {
      drawRoundedRect(ctx, 8, 8, width - 16, height - 16, options.radius || 18);
      ctx.fillStyle = options.bg;
      ctx.fill();
    }
    if (options.borderColor) {
      drawRoundedRect(ctx, 8, 8, width - 16, height - 16, options.radius || 18);
      ctx.strokeStyle = options.borderColor;
      ctx.lineWidth = options.borderWidth || 4;
      ctx.stroke();
    }
    ctx.font = options.font || 'bold 34px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = options.color || '#f8fafc';
    ctx.fillText(String(text || ''), width / 2, height / 2);
    const tex = new T.CanvasTexture(canvas);
    if (T.SRGBColorSpace) tex.colorSpace = T.SRGBColorSpace;
    tex.minFilter = T.LinearFilter;
    tex.needsUpdate = true;
    return tex;
  }

  // =========================================================================
  // GENERATOR TEKSTUR WAJAH 256x256 (TRANSPARAN RGBA) — MALE / FEMALE TERPISAH
  // =========================================================================
  const faceTextureCache = new Map();

  function parseHexToRgb(hex, fb = '#3b2416') {
    const clean = /^#[0-9a-fA-F]{6}$/.test(hex || '') ? hex : fb;
    return [
      parseInt(clean.slice(1, 3), 16),
      parseInt(clean.slice(3, 5), 16),
      parseInt(clean.slice(5, 7), 16)
    ];
  }

  function rgbaStr(rgb, a) {
    return `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${a})`;
  }

  function drawFaceCanvas(canvas, rawAppearance, options = {}) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const W = canvas.width || 256;
    const H = canvas.height || 256;
    const s = W / 256;
    ctx.clearRect(0, 0, W, H);

    const app = (typeof window.Priangan?.normalizeAppearance === 'function')
      ? window.Priangan.normalizeAppearance(rawAppearance)
      : (rawAppearance || {});
    const isFemale = app.gender === 'female';
    const eyeStyle = Number(app.eyeStyle || 0) % 8;
    const browStyle = Number(app.browStyle || 0) % 6;
    const mouthStyle = Number(app.mouthStyle || 0) % 8;
    const facialHair = isFemale ? 'none' : (app.facialHair || 'none');

    const eyeColorEntry = window.Priangan?.EYE_COLOR_MAP?.[app.eyeColor];
    const irisHex = eyeColorEntry ? eyeColorEntry.hex : '#3f2616';
    const irisRgb = parseHexToRgb(irisHex, '#3f2616');
    const hairEntry = window.Priangan?.HAIR_COLOR_MAP?.[app.hairColor];
    const hairHex = hairEntry ? hairEntry.hex : '#1a1716';
    const hairRgb = parseHexToRgb(hairHex, '#1a1716');
    const browColor = rgbaStr(hairRgb.map((v) => Math.max(0, Math.round(v * 0.85))), 0.94);

    // Latar warna kulit solid agar menyatu mulus di sisi depan (+Z) BoxGeometry kepala (index 4)
    const skEntry = window.Priangan?.SKIN_TONE_MAP?.[app.skinTone];
    const skinHex = skEntry ? skEntry.hex : '#ecc19e';
    const isPortraitPreview = Boolean(canvas.dataset && canvas.dataset.previewBg === '1');
    const transparentBg = Boolean(options && options.transparentBg);
    if (!transparentBg) {
      ctx.fillStyle = skinHex;
      ctx.fillRect(0, 0, W, H);
      if (isPortraitPreview) {
        const vg = ctx.createRadialGradient(W * 0.5, H * 0.44, W * 0.14, W * 0.5, H * 0.5, W * 0.58);
        vg.addColorStop(0, 'rgba(255,245,235,0.16)');
        vg.addColorStop(1, 'rgba(30,15,5,0.20)');
        ctx.fillStyle = vg;
        ctx.fillRect(0, 0, W, H);
      }
    }

    const eyeCX = [78 * s, 178 * s];
    const eyeY = (isFemale ? 114 : 112) * s;
    const browY = (isFemale ? 86 : 89) * s;
    const mouthY = (isFemale ? 182 : 185) * s;

    // 1. Perona pipi lembut (khusus perempuan lebih terasa, laki-laki bayangan rahang samar)
    if (isFemale) {
      for (const bx of [54 * s, 202 * s]) {
        const bg = ctx.createRadialGradient(bx, 150 * s, 2 * s, bx, 150 * s, 26 * s);
        bg.addColorStop(0, 'rgba(235, 118, 128, 0.28)');
        bg.addColorStop(1, 'rgba(235, 118, 128, 0)');
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.arc(bx, 150 * s, 26 * s, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 2. Bayangan hidung halus agar selaras dengan nose 3D
    const noseG = ctx.createLinearGradient(128 * s, 108 * s, 128 * s, 154 * s);
    noseG.addColorStop(0, 'rgba(60, 32, 18, 0)');
    noseG.addColorStop(1, 'rgba(60, 32, 18, 0.14)');
    ctx.fillStyle = noseG;
    ctx.beginPath();
    ctx.ellipse(128 * s, 146 * s, 14 * s, 8 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(42, 20, 12, 0.34)';
    ctx.beginPath();
    ctx.ellipse(119 * s, 151 * s, 4.2 * s, 2.6 * s, 0.25, 0, Math.PI * 2);
    ctx.ellipse(137 * s, 151 * s, 4.2 * s, 2.6 * s, -0.25, 0, Math.PI * 2);
    ctx.fill();

    // 3. MATA (8 preset terpisah total untuk male & female)
    function drawOneEye(cx, side) {
      // side: -1 kiri layar, +1 kanan layar
      ctx.save();
      ctx.translate(cx, eyeY);

      let w = (isFemale ? 25 : 23) * s;
      let h = (isFemale ? 13 : 10) * s;
      let tilt = 0; // radian, positif = sudut luar naik
      let topLidThickness = (isFemale ? 3.4 : 2.6) * s;
      let wingLen = 0;
      let droopOuter = false;
      let deepShadow = false;
      let halfClosed = false;
      let lashesCount = isFemale ? 3 : 0;

      if (!isFemale) {
        switch (eyeStyle) {
          case 0: w = 24 * s; h = 6.2 * s; tilt = 0.08; topLidThickness = 3.2 * s; break; // Sipit tegas
          case 1: w = 22 * s; h = 11.5 * s; tilt = 0; topLidThickness = 2.4 * s; break; // Bulat natural
          case 2: w = 25 * s; h = 8.0 * s; tilt = 0.14; topLidThickness = 3.6 * s; break; // Tajam/serius
          case 3: w = 23 * s; h = 9.0 * s; tilt = -0.09; droopOuter = true; topLidThickness = 2.2 * s; break; // Sayu santai
          case 4: w = 24 * s; h = 9.2 * s; tilt = 0.05; topLidThickness = 2.6 * s; break; // Almond rapi
          case 5: w = 23 * s; h = 8.5 * s; tilt = 0.02; deepShadow = true; topLidThickness = 3.4 * s; break; // Deep-set
          case 6: w = 25 * s; h = 13.0 * s; tilt = 0.01; topLidThickness = 2.3 * s; break; // Lebar ramah
          case 7: w = 24 * s; h = 5.6 * s; tilt = 0.03; halfClosed = true; topLidThickness = 3.3 * s; break; // Setengah terpejam cool
        }
      } else {
        switch (eyeStyle) {
          case 0: w = 26 * s; h = 14.5 * s; tilt = 0.04; topLidThickness = 3.8 * s; wingLen = 5 * s; lashesCount = 4; break; // Besar lentik
          case 1: w = 25 * s; h = 11.2 * s; tilt = 0.06; topLidThickness = 3.2 * s; wingLen = 3 * s; lashesCount = 3; break; // Almond lembut
          case 2: w = 26 * s; h = 9.8 * s; tilt = 0.15; topLidThickness = 3.8 * s; wingLen = 9 * s; lashesCount = 3; break; // Cat-eye tipis
          case 3: w = 24 * s; h = 14.0 * s; tilt = 0; topLidThickness = 3.0 * s; lashesCount = 3; break; // Bulat manis
          case 4: w = 25 * s; h = 10.6 * s; tilt = -0.07; droopOuter = true; topLidThickness = 2.8 * s; wingLen = 2 * s; lashesCount = 3; break; // Sayu anggun
          case 5: w = 25 * s; h = 13.2 * s; tilt = -0.10; droopOuter = true; topLidThickness = 3.1 * s; lashesCount = 3; break; // Puppy-eye imut
          case 6: w = 27 * s; h = 10.2 * s; tilt = 0.16; topLidThickness = 4.2 * s; wingLen = 13 * s; lashesCount = 4; break; // Winged eyeliner
          case 7: w = 23 * s; h = 10.4 * s; tilt = 0.03; topLidThickness = 2.2 * s; lashesCount = 1; break; // Natural minimalis
        }
      }

      if (deepShadow) {
        const sg = ctx.createRadialGradient(0, -3 * s, 4 * s, 0, -2 * s, w * 1.25);
        sg.addColorStop(0, 'rgba(35, 18, 10, 0.36)');
        sg.addColorStop(1, 'rgba(35, 18, 10, 0)');
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.ellipse(0, -2 * s, w * 1.25, h * 1.9, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Bentuk kelopak mata
      ctx.rotate(side * -tilt);
      ctx.beginPath();
      ctx.moveTo(-w, 0);
      ctx.quadraticCurveTo(0, -h * (halfClosed ? 0.95 : 1.38), w, droopOuter ? 2 * s : 0);
      ctx.quadraticCurveTo(0, h * (halfClosed ? 1.05 : 1.18), -w, 0);
      ctx.closePath();

      // Sklera putih hangat natural
      ctx.save();
      ctx.clip();
      ctx.fillStyle = '#f8f6f2';
      ctx.fillRect(-w - 2 * s, -h * 1.6, w * 2 + 4 * s, h * 3.2);
      // Bayangan halus kelopak atas di atas bola mata
      ctx.fillStyle = 'rgba(30, 20, 20, 0.18)';
      ctx.fillRect(-w - 2 * s, -h * 1.5, w * 2 + 4 * s, h * 0.72);

      // Iris & pupil
      const irisR = Math.min(w * 0.56, Math.max(h * (isFemale ? 1.06 : 0.98), 8.2 * s));
      const irisShiftY = halfClosed ? 2.5 * s : 0.5 * s;
      const ig = ctx.createRadialGradient(0, irisShiftY, irisR * 0.18, 0, irisShiftY, irisR);
      ig.addColorStop(0, rgbaStr(irisRgb.map((v) => Math.max(0, Math.round(v * 0.5))), 1));
      ig.addColorStop(0.55, rgbaStr(irisRgb, 1));
      ig.addColorStop(0.9, rgbaStr(irisRgb.map((v) => Math.max(0, Math.round(v * 0.35))), 1));
      ig.addColorStop(1, '#121010');
      ctx.fillStyle = ig;
      ctx.beginPath();
      ctx.arc(0, irisShiftY, irisR, 0, Math.PI * 2);
      ctx.fill();

      // Pupil gelap
      ctx.fillStyle = '#0d0b0a';
      ctx.beginPath();
      ctx.arc(0, irisShiftY, irisR * (isFemale ? 0.50 : 0.44), 0, Math.PI * 2);
      ctx.fill();

      // Highlight kilau mata
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      ctx.beginPath();
      ctx.arc(-irisR * 0.34, irisShiftY - irisR * 0.32, Math.max(1.8 * s, irisR * (isFemale ? 0.28 : 0.20)), 0, Math.PI * 2);
      ctx.fill();
      if (isFemale) {
        ctx.fillStyle = 'rgba(255,255,255,0.68)';
        ctx.beginPath();
        ctx.arc(irisR * 0.30, irisShiftY + irisR * 0.26, irisR * 0.13, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Garis kelopak / eyeliner atas
      ctx.strokeStyle = isFemale ? '#151013' : '#1f1814';
      ctx.lineWidth = topLidThickness;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-w, 0);
      ctx.quadraticCurveTo(0, -h * (halfClosed ? 0.95 : 1.38), w, droopOuter ? 2 * s : 0);
      ctx.stroke();

      // Winged eyeliner & bulu mata perempuan
      if (wingLen > 0) {
        ctx.lineWidth = topLidThickness * 0.78;
        ctx.beginPath();
        ctx.moveTo(side * (w - 1 * s), droopOuter ? 1.5 * s : 0);
        ctx.quadraticCurveTo(
          side * (w + wingLen * 0.5),
          droopOuter ? 0 : -wingLen * 0.15,
          side * (w + wingLen),
          droopOuter ? -wingLen * 0.22 : -wingLen * 0.55
        );
        ctx.stroke();
      }
      if (lashesCount > 0) {
        ctx.lineWidth = 1.7 * s;
        for (let k = 0; k < lashesCount; k++) {
          const lx = side * (w * (0.35 + k * 0.20));
          const ly = -h * (0.72 - k * 0.14);
          ctx.beginPath();
          ctx.moveTo(lx, ly);
          ctx.lineTo(lx + side * (4.5 + k * 1.4) * s, ly - (4.8 + k * 0.8) * s);
          ctx.stroke();
        }
      }

      // Garis tipis kelopak bawah & lipatan atas
      ctx.strokeStyle = isFemale ? 'rgba(50,30,30,0.42)' : 'rgba(50,30,20,0.28)';
      ctx.lineWidth = 1.3 * s;
      ctx.beginPath();
      ctx.moveTo(-w * 0.75, 1.5 * s);
      ctx.quadraticCurveTo(0, h * (halfClosed ? 1.05 : 1.18), w * 0.78, droopOuter ? 2.5 * s : 1 * s);
      ctx.stroke();
      // Lipatan mata (double eyelid)
      ctx.strokeStyle = 'rgba(40,20,12,0.28)';
      ctx.lineWidth = 1.1 * s;
      ctx.beginPath();
      ctx.moveTo(-w * 0.65, -h * 1.05);
      ctx.quadraticCurveTo(0, -h * 1.78, w * 0.68, -h * 1.02);
      ctx.stroke();

      ctx.restore();
    }
    drawOneEye(eyeCX[0], -1);
    drawOneEye(eyeCX[1], 1);

    // 4. ALIS (6 preset terpisah total male & female)
    function drawOneBrow(cx, side) {
      ctx.save();
      ctx.translate(cx, browY);
      ctx.strokeStyle = browColor;
      ctx.fillStyle = browColor;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      let thick = (isFemale ? 4.2 : 6.2) * s;
      let innerY = 0;
      let midY = -3 * s;
      let outerY = 1 * s;
      let span = 27 * s;

      if (!isFemale) {
        switch (browStyle) {
          case 0: thick = 7.4 * s; innerY = 1 * s; midY = -1 * s; outerY = 1 * s; span = 29 * s; break; // Tebal lurus
          case 1: thick = 6.6 * s; innerY = 4 * s; midY = -4 * s; outerY = -2 * s; span = 28 * s; break; // Tegas menukik
          case 2: thick = 5.4 * s; innerY = 0; midY = -3.5 * s; outerY = 2 * s; span = 26 * s; break; // Natural berjarak
          case 3: thick = 3.6 * s; innerY = 1 * s; midY = -2 * s; outerY = 1 * s; span = 26 * s; break; // Tipis rapi
          case 4: thick = 7.6 * s; innerY = 2 * s; midY = -2 * s; outerY = 1 * s; span = 30 * s; break; // Lebat bersambung
          case 5: thick = 5.8 * s; innerY = 1 * s; midY = -6 * s; outerY = -4 * s; span = 28 * s; break; // Sedikit naik confident
        }
      } else {
        switch (browStyle) {
          case 0: thick = 4.4 * s; innerY = 2 * s; midY = -5 * s; outerY = 2 * s; span = 28 * s; break; // Melengkung rapi
          case 1: thick = 2.8 * s; innerY = 1 * s; midY = -3.5 * s; outerY = 2 * s; span = 26 * s; break; // Tipis natural
          case 2: thick = 4.2 * s; innerY = 1 * s; midY = -1.2 * s; outerY = 0.5 * s; span = 27 * s; break; // Lurus lembut
          case 3: thick = 5.4 * s; innerY = 1 * s; midY = -4 * s; outerY = 1.5 * s; span = 28 * s; break; // Bulu tebal feathered
          case 4: thick = 3.8 * s; innerY = 3.5 * s; midY = -9 * s; outerY = 1.5 * s; span = 27 * s; break; // Lengkungan tinggi
          case 5: thick = 3.6 * s; innerY = 1 * s; midY = -2.2 * s; outerY = 1.5 * s; span = 21 * s; break; // Lembut pendek
        }
      }

      const xIn = -side * (span * 0.85);
      const xOut = side * span;
      const xMid = side * (span * 0.16);
      ctx.lineWidth = thick;
      ctx.beginPath();
      ctx.moveTo(xIn, innerY);
      ctx.quadraticCurveTo(xMid, midY * 1.65, xOut, outerY);
      ctx.stroke();

      // Efek bulu tipis untuk alis feathered perempuan
      if (isFemale && browStyle === 3) {
        ctx.lineWidth = 1.3 * s;
        for (let i = -3; i <= 3; i++) {
          const hx = side * (i * 5.2 * s);
          ctx.beginPath();
          ctx.moveTo(hx, midY * 0.2);
          ctx.lineTo(hx + side * 2 * s, midY - 4 * s);
          ctx.stroke();
        }
      }
      ctx.restore();
    }
    drawOneBrow(eyeCX[0], -1);
    drawOneBrow(eyeCX[1], 1);
    // Jembatan tipis untuk male browStyle 4 (lebat bersambung tipis)
    if (!isFemale && browStyle === 4) {
      ctx.strokeStyle = rgbaStr(hairRgb, 0.42);
      ctx.lineWidth = 3.6 * s;
      ctx.beginPath();
      ctx.moveTo(106 * s, browY + 2 * s);
      ctx.quadraticCurveTo(128 * s, browY + 3.5 * s, 150 * s, browY + 2 * s);
      ctx.stroke();
    }

    // 5. KUMIS / JENGGOT / BREWOK (khusus male — 7 opsi)
    if (facialHair !== 'none') {
      const fColor = rgbaStr(hairRgb.map((v) => Math.max(0, Math.round(v * 0.86))), 0.86);
      const sColor = rgbaStr(hairRgb.map((v) => Math.max(0, Math.round(v * 0.86))), 0.36);
      ctx.save();
      ctx.fillStyle = fColor;
      ctx.strokeStyle = fColor;
      ctx.lineCap = 'round';

      if (facialHair === 'thin_mustache' || facialHair === 'thick_mustache' || facialHair === 'goatee' || facialHair === 'full_beard') {
        const mw = facialHair === 'thin_mustache' ? 4.2 * s : 7.8 * s;
        ctx.lineWidth = mw;
        ctx.beginPath();
        ctx.moveTo(103 * s, mouthY - 12 * s);
        ctx.quadraticCurveTo(128 * s, mouthY - 22 * s, 153 * s, mouthY - 12 * s);
        ctx.stroke();
      }
      if (facialHair === 'chin_beard') {
        ctx.beginPath();
        ctx.ellipse(128 * s, mouthY + 22 * s, 17 * s, 12 * s, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      if (facialHair === 'goatee') {
        ctx.beginPath();
        ctx.ellipse(128 * s, mouthY + 22 * s, 21 * s, 14 * s, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.lineWidth = 4.5 * s;
        ctx.beginPath();
        ctx.moveTo(106 * s, mouthY - 10 * s);
        ctx.lineTo(108 * s, mouthY + 18 * s);
        ctx.moveTo(150 * s, mouthY - 10 * s);
        ctx.lineTo(148 * s, mouthY + 18 * s);
        ctx.stroke();
      }
      if (facialHair === 'short_stubble') {
        ctx.fillStyle = sColor;
        ctx.beginPath();
        ctx.moveTo(54 * s, 150 * s);
        ctx.quadraticCurveTo(128 * s, 250 * s, 202 * s, 150 * s);
        ctx.quadraticCurveTo(186 * s, 204 * s, 128 * s, 210 * s);
        ctx.quadraticCurveTo(70 * s, 204 * s, 54 * s, 150 * s);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(128 * s, mouthY - 16 * s, 26 * s, 6 * s, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      if (facialHair === 'full_beard') {
        ctx.beginPath();
        ctx.moveTo(50 * s, 136 * s);
        ctx.quadraticCurveTo(52 * s, 224 * s, 128 * s, 240 * s);
        ctx.quadraticCurveTo(204 * s, 224 * s, 206 * s, 136 * s);
        ctx.quadraticCurveTo(188 * s, 178 * s, 152 * s, 198 * s);
        ctx.quadraticCurveTo(128 * s, 206 * s, 104 * s, 198 * s);
        ctx.quadraticCurveTo(68 * s, 178 * s, 50 * s, 136 * s);
        ctx.closePath();
        ctx.fill();
        // Jaga area bibir tetap jelas di tengah brewok (pakai warna kulit agar tidak bolong transparan)
        ctx.fillStyle = transparentBg ? 'rgba(0,0,0,0)' : skinHex;
        if (transparentBg) ctx.globalCompositeOperation = 'destination-out';
        ctx.beginPath();
        ctx.ellipse(128 * s, mouthY + 1 * s, 23 * s, 11 * s, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 6. MULUT & BIBIR (8 preset terpisah total male & female)
    ctx.save();
    ctx.translate(128 * s, mouthY);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (!isFemale) {
      const mLine = '#5b3026';
      const lipFill = 'rgba(155, 86, 72, 0.56)';
      switch (mouthStyle) {
        case 0: // Netral tegas
          ctx.strokeStyle = mLine; ctx.lineWidth = 3.2 * s;
          ctx.beginPath(); ctx.moveTo(-21 * s, 0); ctx.lineTo(21 * s, 0); ctx.stroke();
          break;
        case 1: // Senyum tipis
          ctx.strokeStyle = mLine; ctx.lineWidth = 3.0 * s;
          ctx.beginPath(); ctx.moveTo(-20 * s, -1 * s); ctx.quadraticCurveTo(0, 8 * s, 20 * s, -1 * s); ctx.stroke();
          break;
        case 2: // Senyum lebar
          ctx.fillStyle = '#f8fafc'; ctx.strokeStyle = mLine; ctx.lineWidth = 2.8 * s;
          ctx.beginPath(); ctx.moveTo(-24 * s, -3 * s); ctx.quadraticCurveTo(0, 19 * s, 24 * s, -3 * s); ctx.quadraticCurveTo(0, 2 * s, -24 * s, -3 * s);
          ctx.fill(); ctx.stroke();
          break;
        case 3: // Bibir tebal santai
          ctx.fillStyle = lipFill;
          ctx.beginPath(); ctx.ellipse(0, 2 * s, 22 * s, 8 * s, 0, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = mLine; ctx.lineWidth = 2.4 * s;
          ctx.beginPath(); ctx.moveTo(-21 * s, 1 * s); ctx.lineTo(21 * s, 1 * s); ctx.stroke();
          break;
        case 4: // Bibir tipis serius
          ctx.strokeStyle = '#47251d'; ctx.lineWidth = 2.2 * s;
          ctx.beginPath(); ctx.moveTo(-18 * s, 1 * s); ctx.quadraticCurveTo(0, -1.5 * s, 18 * s, 1 * s); ctx.stroke();
          break;
        case 5: // Smirk
          ctx.strokeStyle = mLine; ctx.lineWidth = 3.0 * s;
          ctx.beginPath(); ctx.moveTo(-18 * s, 2 * s); ctx.quadraticCurveTo(6 * s, 3 * s, 22 * s, -6 * s); ctx.stroke();
          break;
        case 6: // Sedikit terbuka ramah
          ctx.fillStyle = '#4b1f1b';
          ctx.beginPath(); ctx.ellipse(0, 2 * s, 17 * s, 7 * s, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#f1f5f9';
          ctx.fillRect(-12 * s, -2 * s, 24 * s, 3.6 * s);
          ctx.strokeStyle = mLine; ctx.lineWidth = 2.0 * s;
          ctx.beginPath(); ctx.ellipse(0, 2 * s, 17 * s, 7 * s, 0, 0, Math.PI * 2); ctx.stroke();
          break;
        case 7: // Netral santai
          ctx.fillStyle = 'rgba(155,86,72,0.34)';
          ctx.beginPath(); ctx.ellipse(0, 3 * s, 18 * s, 4.5 * s, 0, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = mLine; ctx.lineWidth = 2.6 * s;
          ctx.beginPath(); ctx.moveTo(-19 * s, 0); ctx.quadraticCurveTo(0, 3.5 * s, 19 * s, 0); ctx.stroke();
          break;
      }
    } else {
      const lipPalettes = [
        '#c96f6b', // 0 Tipis merona
        '#c8646a', // 1 Senyum manis
        '#d9826c', // 2 Peach penuh
        '#d45d6d', // 3 Senyum ceria
        '#e27c98', // 4 Pink glossy
        '#cc5866', // 5 Cupid's bow
        '#b06452', // 6 Nude/terracotta
        '#cb7476'  // 7 Malu-malu
      ];
      const lipColor = lipPalettes[mouthStyle] || '#c96f6b';
      const lipLine = '#7f3536';

      if (mouthStyle === 0 || mouthStyle === 4) {
        const lw = mouthStyle === 4 ? 19 * s : 20 * s;
        ctx.fillStyle = lipColor;
        ctx.beginPath();
        ctx.moveTo(-lw, 0);
        ctx.quadraticCurveTo(-lw * 0.4, -7 * s, 0, -4 * s);
        ctx.quadraticCurveTo(lw * 0.4, -7 * s, lw, 0);
        ctx.quadraticCurveTo(0, 10 * s, -lw, 0);
        ctx.fill();
        ctx.strokeStyle = lipLine; ctx.lineWidth = 1.6 * s;
        ctx.beginPath(); ctx.moveTo(-lw + 2 * s, 0); ctx.quadraticCurveTo(0, 2 * s, lw - 2 * s, 0); ctx.stroke();
        if (mouthStyle === 4) {
          ctx.fillStyle = 'rgba(255,255,255,0.58)';
          ctx.beginPath(); ctx.ellipse(0, 4.5 * s, 7 * s, 2.0 * s, 0, 0, Math.PI * 2); ctx.fill();
        }
      } else if (mouthStyle === 1) {
        ctx.fillStyle = lipColor;
        ctx.beginPath(); ctx.moveTo(-22 * s, -2 * s); ctx.quadraticCurveTo(0, 14 * s, 22 * s, -2 * s); ctx.quadraticCurveTo(0, 2 * s, -22 * s, -2 * s); ctx.fill();
        ctx.strokeStyle = lipLine; ctx.lineWidth = 1.8 * s;
        ctx.beginPath(); ctx.moveTo(-22 * s, -2 * s); ctx.quadraticCurveTo(0, 10 * s, 22 * s, -2 * s); ctx.stroke();
      } else if (mouthStyle === 2 || mouthStyle === 6) {
        const w = mouthStyle === 2 ? 22 * s : 21 * s;
        const h = mouthStyle === 2 ? 12 * s : 9.5 * s;
        ctx.fillStyle = lipColor;
        ctx.beginPath();
        ctx.moveTo(-w, 0);
        ctx.quadraticCurveTo(-w * 0.42, -h * 0.9, 0, -h * 0.45);
        ctx.quadraticCurveTo(w * 0.42, -h * 0.9, w, 0);
        ctx.quadraticCurveTo(0, h * 1.25, -w, 0);
        ctx.fill();
        ctx.strokeStyle = lipLine; ctx.lineWidth = 1.8 * s;
        ctx.beginPath(); ctx.moveTo(-w + 2 * s, 0.5 * s); ctx.quadraticCurveTo(0, 2 * s, w - 2 * s, 0.5 * s); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.28)';
        ctx.beginPath(); ctx.ellipse(0, h * 0.48, 8 * s, 2.2 * s, 0, 0, Math.PI * 2); ctx.fill();
      } else if (mouthStyle === 3) {
        ctx.fillStyle = '#f8fafc'; ctx.strokeStyle = lipColor; ctx.lineWidth = 3.2 * s;
        ctx.beginPath(); ctx.moveTo(-23 * s, -3 * s); ctx.quadraticCurveTo(0, 19 * s, 23 * s, -3 * s); ctx.quadraticCurveTo(0, 1 * s, -23 * s, -3 * s);
        ctx.fill(); ctx.stroke();
      } else if (mouthStyle === 5) {
        // Bibir mungil cupid's bow
        ctx.fillStyle = lipColor;
        ctx.beginPath();
        ctx.moveTo(-15 * s, 1 * s);
        ctx.quadraticCurveTo(-7 * s, -9.5 * s, 0, -3.5 * s);
        ctx.quadraticCurveTo(7 * s, -9.5 * s, 15 * s, 1 * s);
        ctx.quadraticCurveTo(0, 12.5 * s, -15 * s, 1 * s);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.42)';
        ctx.beginPath(); ctx.ellipse(0, 5.2 * s, 5 * s, 1.8 * s, 0, 0, Math.PI * 2); ctx.fill();
      } else if (mouthStyle === 7) {
        // Senyum malu-malu
        ctx.strokeStyle = lipColor; ctx.lineWidth = 3.0 * s;
        ctx.beginPath(); ctx.moveTo(-14 * s, -1 * s); ctx.quadraticCurveTo(0, 7 * s, 14 * s, -1 * s); ctx.stroke();
      }
    }
    ctx.restore();
  }

  function createFaceTexture(appearance) {
    const app = (typeof window.Priangan?.normalizeAppearance === 'function')
      ? window.Priangan.normalizeAppearance(appearance)
      : (appearance || {});
    const cacheKey = [
      app.gender, app.skinTone, app.eyeStyle, app.eyeColor, app.browStyle,
      app.mouthStyle, app.facialHair, app.hairColor
    ].join('|');
    if (faceTextureCache.has(cacheKey)) return faceTextureCache.get(cacheKey);
    if (faceTextureCache.size > 128) {
      const oldestKey = faceTextureCache.keys().next().value;
      const oldTex = faceTextureCache.get(oldestKey);
      try { if (oldTex && typeof oldTex.dispose === 'function') oldTex.dispose(); } catch {}
      faceTextureCache.delete(oldestKey);
    }
    const T = (typeof THREE !== 'undefined' ? THREE : window.THREE);
    if (!T || !T.CanvasTexture) return null;
    const canvas = createCanvas(256, 256);
    drawFaceCanvas(canvas, app);
    const tex = new T.CanvasTexture(canvas);
    if (T.SRGBColorSpace) tex.colorSpace = T.SRGBColorSpace;
    tex.minFilter = T.LinearFilter;
    tex.magFilter = T.LinearFilter;
    tex.anisotropy = Math.min(4, maxAnisotropy);
    tex.needsUpdate = true;
    faceTextureCache.set(cacheKey, tex);
    return tex;
  }

  function disposeAllTextures() {
    textureCache.forEach((tex) => {
      try { if (tex && typeof tex.dispose === 'function') tex.dispose(); } catch {}
    });
    textureCache.clear();
    faceTextureCache.forEach((tex) => {
      try { if (tex && typeof tex.dispose === 'function') tex.dispose(); } catch {}
    });
    faceTextureCache.clear();
    materialCache.forEach((mat) => {
      try { if (mat && typeof mat.dispose === 'function') mat.dispose(); } catch {}
    });
    materialCache.clear();
  }

  const TexturesApi = {
    generators: GENERATORS,
    setMaxAnisotropy,
    getMaxAnisotropy,
    drawRoundedRect,
    createCanvasTexture,
    getCachedTexture,
    createStandardMaterial,
    createPbrMaterial: createStandardMaterial,
    createTextSpriteTexture,
    drawFaceCanvas,
    createFaceTexture,
    disposeAllTextures
  };

  window.Priangan.Textures = TexturesApi;
  window.Priangan.createStandardMaterial = createStandardMaterial;
  window.Priangan.getCachedTexture = getCachedTexture;
  window.Priangan.createFaceTexture = createFaceTexture;
  window.Priangan.drawFaceCanvas = drawFaceCanvas;
})();
