// =========================================================================
// js/world.js — Three.js Scene, Kamera, ToneMapping, Fog, 4 Zona & Interior Y=-500
// =========================================================================
window.Priangan = window.Priangan || {};


function bindWorldDomRefs() {
  canvas = document.getElementById('game-canvas');
  fallbackEl = document.getElementById('webgl-fallback');
  pointerHintEl = document.getElementById('pointer-hint');
  crosshairEl = document.getElementById('crosshair');
  fpsCounterEl = document.getElementById('fps-counter');
  interiorExitHudBtn = document.getElementById('interior-exit-hud-btn');
}
// Variabel & Referensi Three.js Dunia (diinisialisasi di initWorldScene setelah THREE siap)
let renderer = null;
let scene = null;
let camera = null;
let hemiLight = null;
let sunLight = null;
let isSoftwareGl = false;
let interiorAmbientLight = null;
let interiorPointLightA = null;
let interiorPointLightB = null;
let MAT = null;
let FLOATING_ENTER_DOOR_TEX = null;
let FLOATING_EXIT_DOOR_TEX = null;
let FLOATING_ENTER_DOOR_MAT = null;
let FLOATING_EXIT_DOOR_MAT = null;
let surfaceWorldGroup = null;
let dynamicWorldGroup = null;
let undergroundInteriorsGroup = null;
let cloudsGroup = null;
let skyDome = null;
let skyUniforms = null;
let moonSprite = null;
let starPoints = null;
let streetLampPositions = [];
let streetLampLightPool = [];
let lastLampPoolUpdateMs = 0;
let HOUSE_ROOF_MATS = null;
let HOUSE_GEO = null;
let DYN_MARKER_GEO = null;
let DAY_NIGHT_KEYFRAMES = [];
let _dnSkyColor = null;
let _dnSkyTopColor = null;
let _dnSkyHorizonColor = null;
let _dnSkyBottomColor = null;
let _dnFogColor = null;
let _dnHemiSky = null;
let _dnHemiGround = null;
let _dnSunColor = null;
let _dnCloudColor = null;
let localJacketMat = null;
let CHAR_GEO = null;
let player = null;
let localRpBubble = null;
let localSpeakingCanvas = null;
let localSpeakingTex = null;
let localSpeakingMat = null;
let localSpeakingSprite = null;
let sirkuitRaceBeaconGroup = null;
let activeWaypointGroup = null;
let wpRing = null;
let wpPillar = null;
let playerWaypointArrow = null;
let wpArrowMat = null;
let wpArrowShaft = null;
let wpArrowHead = null;
let medicEmergencyBeacon = null;
let medRing = null;
let medPillar = null;
let worldProgCanvas = null;
let worldProgTex = null;
let worldProgSprite = null;

// =========================================================================
// 1. INISIALISASI RENDERER RINGAN (OPTIMASI INTEL HD GRAPHICS)
// =========================================================================
let canvas = null;
let fallbackEl = null;
let pointerHintEl = null;
let crosshairEl = null;
let fpsCounterEl = null;

function mergeGeometriesLocal(geometries) {
  if (!geometries || geometries.length === 0) return null;
  if (geometries.length === 1) return geometries[0].clone();

  const firstAttrs = Object.keys(geometries[0].attributes);
  const commonAttrs = firstAttrs.filter((name) =>
    geometries.every((geo) => Boolean(geo.attributes[name]))
  );
  if (!commonAttrs.includes('position')) return null;

  let totalVerts = 0;
  for (let i = 0; i < geometries.length; i++) {
    totalVerts += geometries[i].attributes.position.count;
  }

  const merged = new THREE.BufferGeometry();
  for (let a = 0; a < commonAttrs.length; a++) {
    const attrName = commonAttrs[a];
    const sampleAttr = geometries[0].attributes[attrName];
    const itemSize = sampleAttr.itemSize;
    const ArrayCtor = sampleAttr.array.constructor;
    const out = new ArrayCtor(totalVerts * itemSize);
    let offset = 0;
    for (let i = 0; i < geometries.length; i++) {
      const attr = geometries[i].attributes[attrName];
      const count = geometries[i].attributes.position.count;
      const len = count * itemSize;
      if (attr.array.length === len) {
        out.set(attr.array, offset);
      } else {
        for (let v = 0; v < count; v++) {
          for (let k = 0; k < itemSize; k++) {
            out[offset + v * itemSize + k] = attr.array[v * itemSize + k] || 0;
          }
        }
      }
      offset += len;
    }
    merged.setAttribute(attrName, new THREE.BufferAttribute(out, itemSize, sampleAttr.normalized));
  }
  return merged;
}

function mergeStaticParts(parent, parts) {
  const byMat = new Map();
  const matList = [];
  const mat4 = new THREE.Matrix4();
  const posVec = new THREE.Vector3();
  const quat = new THREE.Quaternion();
  const euler = new THREE.Euler();
  const scaleVec = new THREE.Vector3();

  for (let i = 0; i < parts.length; i++) {
    const p = parts[i];
    if (!p || !p.geo || !p.mat) continue;
    let bucket = byMat.get(p.mat);
    if (!bucket) {
      bucket = [];
      byMat.set(p.mat, bucket);
      matList.push(p.mat);
    }
    const g = p.geo.index ? p.geo.toNonIndexed() : p.geo.clone();
    posVec.set(p.x || 0, p.y || 0, p.z || 0);
    euler.set(p.rx || 0, p.ry || 0, p.rz || 0);
    quat.setFromEuler(euler);
    scaleVec.set(p.sx ?? 1, p.sy ?? 1, p.sz ?? 1);
    mat4.compose(posVec, quat, scaleVec);
    g.applyMatrix4(mat4);
    if (!g.getAttribute('normal')) g.computeVertexNormals();
    bucket.push(g);
  }

  for (let i = 0; i < matList.length; i++) {
    const mat = matList[i];
    const geos = byMat.get(mat);
    if (!geos || geos.length === 0) continue;
    const merged = mergeGeometriesLocal(geos);
    geos.forEach((g) => g.dispose());
    if (merged) {
      merged.computeBoundingSphere();
      const mesh = new THREE.Mesh(merged, mat);
      mesh.frustumCulled = true;
      parent.add(mesh);
    }
  }
}

function createFloatingMarkerLabelTexture(text, bgColor = '#0f172a', borderColor = '#facc15', textColor = '#ffffff') {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 112;
  const ctx = c.getContext('2d');
  ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
  ctx.beginPath();
  ctx.roundRect(12, 12, c.width - 24, c.height - 24, 22);
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = borderColor;
  ctx.stroke();

  ctx.fillStyle = bgColor;
  ctx.beginPath();
  ctx.roundRect(22, 22, c.width - 44, c.height - 44, 16);
  ctx.fill();

  ctx.fillStyle = textColor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  drawAutoFitCanvasText(ctx, text, c.width / 2, c.height / 2 + 1, c.width * 0.82, 40, 22, 'bold');

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

let publicInfoBoardState = {
  material: null,
  latestNews: 'Belum ada siaran berita terbaru. Jurnalis dapat menyiarkan berita lewat Menu Kerja [J].',
  latestAuthor: 'Redaksi Priangan Baru'
};

function drawAutoFitCanvasText(ctx, text, x, y, maxWidth, startFontSize, minFontSize = 16, fontWeight = 'bold') {
  const content = String(text || '');
  let fontSize = startFontSize;
  while (fontSize > minFontSize) {
    ctx.font = `${fontWeight} ${fontSize}px sans-serif`;
    if (ctx.measureText(content).width <= maxWidth) break;
    fontSize -= 2;
  }
  ctx.font = `${fontWeight} ${fontSize}px sans-serif`;
  ctx.fillText(content, x, y, maxWidth);
}

function buildSignboardCanvasTexture(title, subtitle, bgColor = '#0f172a', accentColor = '#facc15') {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 256;
  const ctx = c.getContext('2d');

  // Latar belakang papan dengan gradasi halus agar tampak seperti papan akrilik/aluminium kota
  const bgGrad = ctx.createLinearGradient(0, 0, 0, c.height);
  bgGrad.addColorStop(0, bgColor);
  bgGrad.addColorStop(1, '#090d16');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, c.width, c.height);

  // Lapisan kilap atas sangat lembut
  const sheen = ctx.createLinearGradient(0, 0, 0, c.height * 0.48);
  sheen.addColorStop(0, 'rgba(255,255,255,0.14)');
  sheen.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, c.width, c.height * 0.48);

  // Bingkai luar & aksen sudut
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 14;
  ctx.strokeRect(10, 10, c.width - 20, c.height - 20);
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 3;
  ctx.strokeRect(24, 24, c.width - 48, c.height - 48);

  // Garis pemisah tipis antara judul dan subjudul
  if (subtitle) {
    ctx.fillStyle = accentColor;
    ctx.globalAlpha = 0.55;
    ctx.fillRect(c.width * 0.14, 144, c.width * 0.72, 3);
    ctx.globalAlpha = 1.0;
  }

  const safeMaxWidth = c.width * 0.86;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Bayangan tipis agar huruf tetap terbaca tajam di siang & malam
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  drawAutoFitCanvasText(ctx, title, c.width / 2 + 2, (subtitle ? 90 : c.height / 2) + 3, safeMaxWidth, 72, 22, '800');
  ctx.fillStyle = '#ffffff';
  drawAutoFitCanvasText(ctx, title, c.width / 2, subtitle ? 90 : c.height / 2, safeMaxWidth, 72, 22, '800');

  if (subtitle) {
    ctx.fillStyle = accentColor;
    drawAutoFitCanvasText(ctx, subtitle, c.width / 2, 188, safeMaxWidth, 40, 18, '700');
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, renderer?.capabilities?.getMaxAnisotropy?.() || 1);
  return tex;
}

function updatePublicInfoBoardCanvas() {
  if (!publicInfoBoardState.material) return;
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 14;
  ctx.strokeRect(10, 10, c.width - 20, c.height - 20);

  ctx.fillStyle = '#1e3a8a';
  ctx.fillRect(24, 24, c.width - 48, 84);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fde047';
  drawAutoFitCanvasText(ctx, 'PAPAN INFORMASI PUBLIK · KOTA PRIANGAN BARU', c.width / 2, 66, c.width * 0.88, 38, 20, 'bold');

  let progMeta = { name: 'Program Reguler Kota' };
  let secMeta = { shortLabel: 'HIJAU · NORMAL' };
  let taxVal = 5;
  let tresVal = 5000000;
  let mayorVal = 'Pemerintah Kota Priangan Baru';
  try {
    progMeta = POLICY_PROGRAM_META[cityPolicyState?.priorityProgram] || progMeta;
    secMeta = SECURITY_LEVEL_META[cityPolicyState?.securityLevel] || secMeta;
    if (typeof cityPolicyState?.salesTax === 'number') taxVal = cityPolicyState.salesTax;
    tresVal = getCityTreasuryBalance();
    mayorVal = getActiveMayorDisplayName();
  } catch {
    // Fallback default sebelum blok kebijakan kota diinisialisasi di awal skrip
  }

  ctx.fillStyle = '#e2e8f0';
  drawAutoFitCanvasText(ctx, `Wali Kota: ${mayorVal}   |   Kas Kota: Rp ${Number(tresVal).toLocaleString('id-ID')}`, c.width / 2, 162, c.width * 0.88, 30, 18, 'bold');
  ctx.fillStyle = '#86efac';
  drawAutoFitCanvasText(ctx, `Pajak Belanja: ${taxVal}%   |   Program: ${progMeta.name}   |   Siaga: ${secMeta.shortLabel}`, c.width / 2, 224, c.width * 0.88, 28, 16, '600');

  ctx.fillStyle = '#1e293b';
  ctx.fillRect(42, 276, c.width - 84, 152);
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 4;
  ctx.strokeRect(42, 276, c.width - 84, 152);

  ctx.fillStyle = '#38bdf8';
  drawAutoFitCanvasText(ctx, `BERITA KOTA TERKINI (${publicInfoBoardState.latestAuthor})`, c.width / 2, 314, c.width * 0.84, 24, 16, 'bold');
  ctx.fillStyle = '#ffffff';
  drawAutoFitCanvasText(ctx, publicInfoBoardState.latestNews, c.width / 2, 376, c.width * 0.84, 28, 16, '600');

  ctx.fillStyle = '#facc15';
  drawAutoFitCanvasText(ctx, 'Tekan [E] di depan papan untuk membaca detail berita & kebijakan', c.width / 2, 466, c.width * 0.88, 24, 16, 'bold');

  if (publicInfoBoardState.material.map) {
    publicInfoBoardState.material.map.dispose();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(4, renderer?.capabilities?.getMaxAnisotropy?.() || 1);
  publicInfoBoardState.material.map = tex;
  publicInfoBoardState.material.needsUpdate = true;
  if (interiorTreasuryBoardState.material) {
    interiorTreasuryBoardState.material.map = tex;
    interiorTreasuryBoardState.material.needsUpdate = true;
  }
}

const interiorTreasuryBoardState = { material: null };

function createSignboardMaterial(title, subtitle, bgColor = '#0f172a', accentColor = '#facc15') {
  const tex = buildSignboardCanvasTexture(title, subtitle, bgColor, accentColor);
  return new THREE.MeshBasicMaterial({ map: tex });
}

function createMountedSignboard(
  w, h, backingDepth, title, subtitle,
  bgColor = '#0f172a', accentColor = '#facc15',
  _unusedDynamic = false, bothSides = false
) {
  const grp = new THREE.Group();
  const depth = Math.max(0.08, backingDepth);
  const backMat = new THREE.MeshStandardMaterial({ color: bgColor, roughness: 0.85, metalness: 0.02 });
  const backing = new THREE.Mesh(new THREE.BoxGeometry(w + 0.08, h + 0.08, depth), backMat);
  grp.add(backing);

  const faceMat = createSignboardMaterial(title, subtitle, bgColor, accentColor);
  faceMat.side = THREE.FrontSide;
  const faceOffset = depth * 0.5 + 0.012;

  const frontFace = new THREE.Mesh(new THREE.PlaneGeometry(w, h), faceMat);
  frontFace.position.z = faceOffset;
  grp.add(frontFace);

  if (bothSides) {
    const backFace = new THREE.Mesh(new THREE.PlaneGeometry(w, h), faceMat);
    backFace.rotation.y = Math.PI;
    backFace.position.z = -faceOffset;
    grp.add(backFace);
  }
  return grp;
}

// =========================================================================
// 4. SISTEM KOLISI AKURAT & DISTANCE CULLING (4 ZONA PRIANGAN BARU)
// =========================================================================
const colliders = [];
const walkableSurfaces = [];
const cullableInteriors = [];
const interiorZones = [];
const staticHalteStops = [];
const dynColliders = [];
const dynWalkableSurfaces = [];
const dynRoadRects = [];
const dynInteractables = [];
const dynCullableInteriors = [];
const dynInteriorZones = [];
const dynChunks = [];
const dynHalteStops = [];
const houseStatusRefsMap = new Map();
const dynHouseLabelAnchors = [];
const undergroundRoomGroups = new Map();
let currentInterior = null; // { id, name, buildingName, returnPos: { x, y, z, rotY } }
let activeInteriorState = null;

const INTERIOR_ROOMS = {
  balai_kota: { id: 'balai_kota', title: 'Balai Kota & Ruang Rapat Wali Kota', x: 0, y: -500, z: 0, spawnZ: 4.2, spawnRotY: Math.PI },
  polres: { id: 'polres', title: 'Kantor Polres & Ruang Tahanan', x: 200, y: -500, z: 0, spawnZ: 3.8, spawnRotY: Math.PI },
  rumah_sakit: { id: 'rumah_sakit', title: 'Ruang IGD Rumah Sakit EMS', x: 400, y: -500, z: 0, spawnZ: 3.8, spawnRotY: Math.PI },
  rumah_warga: { id: 'rumah_warga', title: 'Interior Rumah Griya Priangan', x: 600, y: -500, z: 0, spawnZ: 2.4, spawnRotY: Math.PI },
  museum: { id: 'museum', title: 'Museum Asia Afrika', x: 800, y: -500, z: 0, spawnZ: 3.3, spawnRotY: Math.PI },
  pasar_baru: { id: 'pasar_baru', title: 'Butik Pasar Baru Fashion', x: 1000, y: -500, z: 0, spawnZ: 3.3, spawnRotY: Math.PI },
  bank_keuangan: { id: 'bank_keuangan', title: 'Bank Priangan & Ruang Brankas', x: 1200, y: -500, z: 0, spawnZ: 3.8, spawnRotY: Math.PI },
  masjid_raya: { id: 'masjid_raya', title: 'Masjid Raya Priangan Baru', x: 1400, y: -500, z: 0, spawnZ: 4.2, spawnRotY: Math.PI },
  warung_kafe: { id: 'warung_kafe', title: 'Warung, Minimarket & Kafe Priangan', x: 1600, y: -500, z: 0, spawnZ: 3.3, spawnRotY: Math.PI },
  showroom_dealer: { id: 'showroom_dealer', title: 'Showroom Dealer Otomotif', x: 1800, y: -500, z: 0, spawnZ: 3.3, spawnRotY: Math.PI },
  gudang_logistik: { id: 'gudang_logistik', title: 'Kantor Logistik & Ekspedisi Kota', x: 2000, y: -500, z: 0, spawnZ: 3.0, spawnRotY: Math.PI },
  pos_pengepul: { id: 'pos_pengepul', title: 'Pos Pengepul Hasil Alam', x: 2200, y: -500, z: 0, spawnZ: 2.4, spawnRotY: Math.PI },
  chop_shop: { id: 'chop_shop', title: 'Markas Penadah & Chop Shop', x: 2400, y: -500, z: 0, spawnZ: 2.4, spawnRotY: Math.PI }
};

const WORLD_LIMIT_X = 205.0;
const WORLD_LIMIT_Z = 95.0;
let dynamicWorldLimitX = 245.0;
let dynamicWorldLimitZ = 140.0;
let outerGroundMesh = null;
let eastHorizonMt = null;
let southHorizonMt = null;


const HOUSE_ROOF_KEYS = ['roofSlate', 'roofSage', 'roofOchre', 'roofTerracotta'];

const dynMarkerMatCache = new Map();
function getDynMarkerMaterials(colorHex = 0xfacc15) {
  const key = Number(colorHex) || 0xfacc15;
  if (!dynMarkerMatCache.has(key)) {
    dynMarkerMatCache.set(key, {
      ring: new THREE.MeshBasicMaterial({
        color: key,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.9,
        depthWrite: false
      }),
      fill: new THREE.MeshBasicMaterial({
        color: key,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.22,
        depthWrite: false
      })
    });
  }
  return dynMarkerMatCache.get(key);
}

function updateHouseStatusVisuals(targetHouseId = null) {
  const applyOne = (houseId) => {
    const refs = houseStatusRefsMap.get(houseId);
    const house = housesMap.get(houseId);
    if (!refs || !house) return;
    const isMine = Boolean(house.ownerUid && myPlayerId && house.ownerUid === myPlayerId);
    const beaconMat = house.ownerUid
      ? (isMine ? MAT.houseStatusMine : MAT.houseStatusOwned)
      : MAT.houseStatusFree;
    if (refs.beaconHead) refs.beaconHead.material = beaconMat;
    if (refs.markerEntry) {
      const colHex = house.ownerUid ? (isMine ? 0xfacc15 : 0x38bdf8) : 0x22c55e;
      const mats = getDynMarkerMaterials(colHex);
      if (refs.markerEntry.ringMesh) refs.markerEntry.ringMesh.material = mats.ring;
      if (refs.markerEntry.fillMesh) refs.markerEntry.fillMesh.material = mats.fill;
      refs.markerEntry.label = house.ownerUid
        ? (isMine
            ? `Tekan [E] untuk Kelola Rumah Anda (${house.name})`
            : `Tekan [E] untuk Info Rumah (${house.name} · Milik ${house.ownerName || 'Warga'})`)
        : `Tekan [E] untuk Beli ${house.name} (${formatRupiah(house.price)})`;
    }
  };
  if (targetHouseId) {
    applyOne(targetHouseId);
  } else {
    houseStatusRefsMap.forEach((_, hId) => applyOne(hId));
  }
}


const ASPHALT_ROAD_RECTS = [
  // 1. Lingkar Pusat Alun-Alun (-38..38, -30..30)
  { minX: -38, maxX: 38, minZ: -30, maxZ: 30 },
  // 2. Perpanjangan Jalan Utara (Polres Barat & Bengkel Timur): bebas tumpang tindih dengan pusat
  { minX: -58, maxX: -38, minZ: -30, maxZ: -20 },
  { minX: 38, maxX: 58, minZ: -30, maxZ: -20 },
  // 3. Jalan Raya Barat (ke Masjid, Danau Pemancingan & Bukit Tambang): -106..-38, -5..5
  { minX: -106, maxX: -38, minZ: -5, maxZ: 5 },
  // 4. Jalan Akses Barat-Selatan (Danau & Bukit Tambang): -62..-54, 5..76
  { minX: -62, maxX: -54, minZ: 5, maxZ: 76 },
  // 5. Jalan Penghubung Selatan (Bukit Tambang <-> Gang Penadah <-> Jalan Selatan): -54..-5, 68..76
  { minX: -54, maxX: -5, minZ: 68, maxZ: 76 },
  // 6. Jalan Raya Selatan (Pusat <-> Zona Selatan): -5..5, 30..76
  { minX: -5, maxX: 5, minZ: 30, maxZ: 76 },
  // 7. Jalan Raya Timur (Warung, Showroom, Gudang Logistik, Pengepul): 38..112, -5..5
  { minX: 38, maxX: 112, minZ: -5, maxZ: 5 },
  // 8. Jalan Penghubung Timur (Utara <-> Jalan Timur <-> Komplek Priangan Indah)
  { minX: 45, maxX: 54, minZ: -20, maxZ: -5 },
  { minX: 45, maxX: 54, minZ: 5, maxZ: 47 },
  // 9. Jalan Komplek Priangan Indah Timur: 54..112, 38..47
  { minX: 54, maxX: 112, minZ: 38, maxZ: 47 },
  // 10. Jalan Penghubung Taman Hutan Kota & Rest Area (Sudut Selatan): x=-62..-54, z=76..112
  { minX: -62, maxX: -54, minZ: 76, maxZ: 112 },
  { minX: -68, maxX: -54, minZ: 96, maxZ: 112 },
  // 11. Jalan Akses & Sirkuit Balap / Arena Touring Pinggiran (Sudut Barat)
  { minX: -134, maxX: -106, minZ: -5, maxZ: 5 },
  { minX: -188, maxX: -128, minZ: -4, maxZ: 6 },
  { minX: -188, maxX: -128, minZ: 50, maxZ: 60 },
  { minX: -188, maxX: -178, minZ: -4, maxZ: 60 },
  { minX: -138, maxX: -128, minZ: -4, maxZ: 60 }
];

function localToWorldXZ(cx, cz, rotY, lx, lz) {
  const cos = Math.cos(rotY);
  const sin = Math.sin(rotY);
  return {
    x: cx + lx * cos + lz * sin,
    z: cz - lx * sin + lz * cos
  };
}

function addCollider(minX, maxX, minZ, maxZ, maxY = 10, minY = -10, propId = null) {
  colliders.push({ minX, maxX, minZ, maxZ, maxY, minY, propId });
}

function addBoxCollider(cx, cz, width, depth, maxY = 10, minY = -10, propId = null) {
  addCollider(cx - width * 0.5, cx + width * 0.5, cz - depth * 0.5, cz + depth * 0.5, maxY, minY, propId);
}

function addLocalCollider(cx, cz, rotY, lx, lz, lw, ld, maxY = 10, minY = -10, propId = null) {
  const pos = localToWorldXZ(cx, cz, rotY, lx, lz);
  const rotated = Math.abs(Math.sin(rotY)) > 0.7;
  addBoxCollider(pos.x, pos.z, rotated ? ld : lw, rotated ? lw : ld, maxY, minY, propId);
}

function addWalkableFloor(minX, maxX, minZ, maxZ, y) {
  walkableSurfaces.push({ type: 'flat', minX, maxX, minZ, maxZ, y });
}

function addLocalWalkableFloor(cx, cz, rotY, lx, lz, lw, ld, y) {
  const pos = localToWorldXZ(cx, cz, rotY, lx, lz);
  const rotated = Math.abs(Math.sin(rotY)) > 0.7;
  const hw = (rotated ? ld : lw) * 0.5;
  const hd = (rotated ? lw : ld) * 0.5;
  addWalkableFloor(pos.x - hw, pos.x + hw, pos.z - hd, pos.z + hd, y);
}

function addWalkableRamp(minX, maxX, minZ, maxZ, axis, v0, v1, y0, y1) {
  walkableSurfaces.push({ type: 'ramp', minX, maxX, minZ, maxZ, axis, v0, v1, y0, y1 });
}

function registerInteriorCulling(group, x, z, rangeMeters = 35) {
  cullableInteriors.push({ group, x, z, rangeSq: rangeMeters * rangeMeters });
}

function registerInteriorZone(cx, cz, rotY, lw, ld, minY, maxY, roofGroup, camDist = 3.2, hideRoof = true, ceilingY = null) {
  const rotated = Math.abs(Math.sin(rotY)) > 0.7;
  const hw = (rotated ? ld : lw) * 0.5;
  const hd = (rotated ? lw : ld) * 0.5;
  interiorZones.push({
    minX: cx - hw,
    maxX: cx + hw,
    minZ: cz - hd,
    maxZ: cz + hd,
    minY,
    maxY,
    roofGroup,
    camDist,
    hideRoof,
    ceilingY
  });
}

function evaluateSurfaceHeight(surfaces, x, z, maxStepUp, bestY) {
  for (let i = 0; i < surfaces.length; i++) {
    const s = surfaces[i];
    if (x < s.minX || x > s.maxX || z < s.minZ || z > s.maxZ) continue;
    let sy;
    if (s.type === 'flat') {
      sy = s.y;
    } else {
      const val = s.axis === 'x' ? x : z;
      const denom = s.v1 - s.v0;
      const t = Math.abs(denom) > 1e-5 ? THREE.MathUtils.clamp((val - s.v0) / denom, 0, 1) : 0;
      sy = s.y0 + t * (s.y1 - s.y0);
    }
    if (sy <= maxStepUp && sy > bestY) {
      bestY = sy;
    }
  }
  return bestY;
}

function getGroundHeight(x, z, currentY = 0) {
  if (currentY < -50) {
    const maxStepUp = currentY + 0.85;
    let bestUnderY = evaluateSurfaceHeight(walkableSurfaces, x, z, maxStepUp, -502.0);
    bestUnderY = evaluateSurfaceHeight(dynWalkableSurfaces, x, z, maxStepUp, bestUnderY);
    return bestUnderY > -501.5 ? bestUnderY : -500.0;
  }

  const ax = Math.abs(x);
  const az = Math.abs(z);

  let baseY = 0.14;
  if (ax <= 24 && az <= 16) {
    baseY = 0.16;
  } else if (ax <= 28 && az <= 20) {
    baseY = 0.14;
  } else {
    let onRoad = false;
    for (let i = 0; i < ASPHALT_ROAD_RECTS.length; i++) {
      const r = ASPHALT_ROAD_RECTS[i];
      if (x >= r.minX && x <= r.maxX && z >= r.minZ && z <= r.maxZ) {
        baseY = 0.0;
        onRoad = true;
        break;
      }
    }
    if (!onRoad) {
      for (let i = 0; i < dynRoadRects.length; i++) {
        const r = dynRoadRects[i];
        if (x >= r.minX && x <= r.maxX && z >= r.minZ && z <= r.maxZ) {
          baseY = 0.0;
          break;
        }
      }
    }
  }

  const maxStepUp = currentY + 0.85;
  let bestY = evaluateSurfaceHeight(walkableSurfaces, x, z, maxStepUp, baseY);
  bestY = evaluateSurfaceHeight(dynWalkableSurfaces, x, z, maxStepUp, bestY);
  return bestY;
}


const interactables = [];
let _sbMarkerGeo = null;

function getSmoothBlockyMarkerGeo() {
  if (!_sbMarkerGeo) {
    _sbMarkerGeo = {
      fill: new THREE.BoxGeometry(1.06, 0.025, 1.06),
      barNS: new THREE.BoxGeometry(1.30, 0.045, 0.12),
      barEW: new THREE.BoxGeometry(0.12, 0.045, 1.06),
      beacon: new THREE.BoxGeometry(0.24, 0.24, 0.24)
    };
  }
  return _sbMarkerGeo;
}

function addInteractionMarker(x, z, type, label, colorHex = null, extra = null, y = 0.165) {
  const isAtm = type === 'atm';
  const baseColor = colorHex !== null ? colorHex : (isAtm ? 0x22c55e : 0xfacc15);
  const safeGround = (typeof getGroundHeight === 'function' && y >= -50)
    ? getGroundHeight(x, z, y)
    : y;
  const safeY = y >= -50 ? Math.max(y, safeGround + 0.028) : y;

  const geo = getSmoothBlockyMarkerGeo();
  const markerGroup = new THREE.Group();

  const frameMat = new THREE.MeshBasicMaterial({
    color: baseColor,
    transparent: true,
    opacity: 0.92,
    depthWrite: false
  });
  const fillMat = new THREE.MeshBasicMaterial({
    color: baseColor,
    transparent: true,
    opacity: 0.24,
    depthWrite: false
  });
  const beaconMat = new THREE.MeshStandardMaterial({
    color: baseColor,
    emissive: baseColor,
    emissiveIntensity: 0.55,
    roughness: 0.45,
    metalness: 0.08
  });

  const fill = new THREE.Mesh(geo.fill, fillMat);
  const nBar = new THREE.Mesh(geo.barNS, frameMat);
  nBar.position.set(0, 0.01, -0.59);
  const sBar = new THREE.Mesh(geo.barNS, frameMat);
  sBar.position.set(0, 0.01, 0.59);
  const eBar = new THREE.Mesh(geo.barEW, frameMat);
  eBar.position.set(0.59, 0.01, 0);
  const wBar = new THREE.Mesh(geo.barEW, frameMat);
  wBar.position.set(-0.59, 0.01, 0);

  const beacon = new THREE.Mesh(geo.beacon, beaconMat);
  beacon.position.set(0, 0.72, 0);
  beacon.rotation.set(Math.PI * 0.25, Math.PI * 0.25, 0);

  markerGroup.add(fill, nBar, sBar, eBar, wBar, beacon);
  markerGroup.userData.beacon = beacon;
  markerGroup.userData.baseBeaconY = 0.72;
  markerGroup.position.set(x, safeY, z);
  scene.add(markerGroup);

  interactables.push({
    x,
    y: safeY,
    z,
    type,
    label,
    radius: 2.45,
    mesh: markerGroup,
    extra
  });
}

function addLocalInteractionMarker(cx, cz, rotY, lx, lz, y, type, label, colorHex = null, extra = null) {
  const pos = localToWorldXZ(cx, cz, rotY, lx, lz);
  addInteractionMarker(pos.x, pos.z, type, label, colorHex, extra, y);
}

function addFloatingDoorMarker(x, z, type, label, isExit = false, colorHex = 0x38bdf8, extra = null, y = 0.165, parentGroup = scene) {
  const mats = getDynMarkerMaterials(colorHex);
  const markerGroup = new THREE.Group();
  const ring = new THREE.Mesh(DYN_MARKER_GEO.ring, mats.ring);
  ring.rotation.x = -Math.PI / 2;
  const fill = new THREE.Mesh(DYN_MARKER_GEO.fill, mats.fill);
  fill.rotation.x = -Math.PI / 2;
  markerGroup.add(fill, ring);

  if (isExit) {
    const beamMat = new THREE.MeshBasicMaterial({
      color: 0xfacc15,
      transparent: true,
      opacity: 0.24,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.72, 1.35, 16, 1, true), beamMat);
    beam.position.y = 0.68;
    ring.scale.setScalar(1.22);
    fill.scale.setScalar(1.22);
    markerGroup.add(beam);
  }

  if (type === 'enter_interior' || isExit) {
    const labelSprite = new THREE.Sprite(isExit ? FLOATING_EXIT_DOOR_MAT : FLOATING_ENTER_DOOR_MAT);
    labelSprite.position.set(0, isExit ? 1.55 : 1.32, 0);
    labelSprite.scale.set(isExit ? 2.5 : 2.2, isExit ? 0.58 : 0.52, 1);
    markerGroup.add(labelSprite);
  }

  const targetParent = parentGroup || scene;
  const pxOffset = targetParent.position ? targetParent.position.x : 0;
  const pyOffset = targetParent.position ? targetParent.position.y : 0;
  const pzOffset = targetParent.position ? targetParent.position.z : 0;
  markerGroup.position.set(x - pxOffset, y - pyOffset, z - pzOffset);
  targetParent.add(markerGroup);

  const isStaticOrUnderground = (
    targetParent === scene ||
    targetParent === undergroundInteriorsGroup ||
    targetParent.parent === undergroundInteriorsGroup
  );
  const entry = {
    x,
    y,
    z,
    type,
    label,
    radius: isExit ? 3.5 : 2.35,
    mesh: markerGroup,
    chunkGroup: isStaticOrUnderground ? null : targetParent,
    extra,
    ringMesh: ring,
    fillMesh: fill
  };
  if (isStaticOrUnderground) {
    interactables.push(entry);
  } else {
    dynInteractables.push(entry);
  }
  return entry;
}

function buildEnvironment() {
  const worldGroup = surfaceWorldGroup;
  streetLampPositions.length = 0;

  // A. Tanah luar dasar (dinamis mengikuti pemekaran tak terbatas)
  outerGroundMesh = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000), MAT.outerGround);
  outerGroundMesh.rotation.x = -Math.PI / 2;
  outerGroundMesh.position.y = -0.02;
  worldGroup.add(outerGroundMesh);

  // B. Jaringan Jalan Raya Aspal Terhubung untuk 4 Zona (top y = 0.0)
  function createAsphaltBlock(cx, cz, w, d) {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, d), MAT.asphalt);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(cx, 0.0, cz);
    mesh.receiveShadow = true;
    worldGroup.add(mesh);
  }
  ASPHALT_ROAD_RECTS.forEach((r) => {
    createAsphaltBlock((r.minX + r.maxX) * 0.5, (r.minZ + r.maxZ) * 0.5, r.maxX - r.minX, r.maxZ - r.minZ);
  });

  // C. Trotoar & Plaza Non-Tumpang-Tindih (top y = SIDEWALK_HEIGHT = 0.14)
  const SIDEWALK_HEIGHT = 0.14;
  const KANSTIN_HEIGHT = SIDEWALK_HEIGHT;
  const KANSTIN_DEPTH = 0.24;
  function createSidewalkBlock(cx, cz, w, d) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, SIDEWALK_HEIGHT, d), MAT.sidewalk);
    mesh.position.set(cx, SIDEWALK_HEIGHT * 0.5, cz);
    mesh.receiveShadow = true;
    worldGroup.add(mesh);
  }
  // Trotoar Dalam Alun-Alun
  createSidewalkBlock(0, -18, 56, 4);
  createSidewalkBlock(0, 18, 56, 4);
  createSidewalkBlock(-26, 0, 4, 32);
  createSidewalkBlock(26, 0, 4, 32);

  // Trotoar 4 Zona Terstruktur (nol Z-fighting dengan jalan aspal)
  createSidewalkBlock(0, -43, 116, 26);     // Zona Utara (Polres, Balai Kota, EMS, Bengkel): -58..58, -56..-30
  createSidewalkBlock(-21.5, 40, 33, 20);   // Zona Pusat Selatan Barat (Museum): -38..-5, 30..50
  createSidewalkBlock(21.5, 40, 33, 20);    // Zona Pusat Selatan Timur (Butik Pasar Baru): 5..38, 30..50
  createSidewalkBlock(41.5, 40, 7, 20);     // Sudut Tenggara Pusat: 38..45, 30..50
  createSidewalkBlock(-46, 17.5, 16, 25);   // Masjid Raya Barat Alun-Alun: -54..-38, 5..30
  createSidewalkBlock(-48, -12.5, 20, 15);  // Buffer Taman Barat-Utara: -58..-38, -20..-5
  createSidewalkBlock(41.5, -12.5, 7, 15);  // Kiri Jalan Penghubung Timur (Utara): 38..45, -20..-5
  createSidewalkBlock(41.5, 17.5, 7, 25);   // Kiri Jalan Penghubung Timur (Selatan): 38..45, 5..30
  createSidewalkBlock(83, -14.5, 58, 19);   // Zona Timur Utara (Warung & Kafe + Showroom Dealer): 54..112, -24..-5
  createSidewalkBlock(83, 11.5, 58, 13);    // Zona Timur Selatan (Gudang Logistik + Pengepul): 54..112, 5..18
  createSidewalkBlock(83, 28, 58, 20);      // Komplek Priangan Indah Utara (Rumah 1-3): 54..112, 18..38
  createSidewalkBlock(83, 59.5, 58, 25);    // Komplek Priangan Indah Selatan (Rumah 4-6): 54..112, 47..72
  createSidewalkBlock(-29.5, 59, 49, 18);   // Zona Selatan (Gang Penadah / Chop Shop): -54..-5, 50..68

  // D. Area Lapang Alun-Alun Priangan Baru (Rumput Sintetis + Pola Garis Geometris Khas)
  const lawnBase = new THREE.Mesh(new THREE.BoxGeometry(48, 0.16, 32), MAT.grassMain);
  lawnBase.position.set(0, 0.08, 0);
  lawnBase.receiveShadow = true;
  worldGroup.add(lawnBase);

  const stripGeo = new THREE.BoxGeometry(3.2, 0.02, 29);
  for (let i = -5; i <= 5; i++) {
    if (i === 0) continue;
    const mat = Math.abs(i) % 2 === 1 ? MAT.grassLight : MAT.grassDark;
    const strip = new THREE.Mesh(stripGeo, mat);
    strip.position.set(i * 4.0, 0.17, 0);
    worldGroup.add(strip);
  }

  const innerFrameN = new THREE.Mesh(new THREE.BoxGeometry(44, 0.025, 0.7), MAT.grassLight);
  innerFrameN.position.set(0, 0.175, -13.6);
  const innerFrameS = innerFrameN.clone();
  innerFrameS.position.z = 13.6;
  worldGroup.add(innerFrameN, innerFrameS);

  const pathNS = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.03, 32), MAT.plazaTile);
  pathNS.position.set(0, 0.175, 0);
  const pathEW = new THREE.Mesh(new THREE.BoxGeometry(48, 0.03, 2.8), MAT.plazaTile);
  pathEW.position.set(0, 0.175, 0);
  worldGroup.add(pathNS, pathEW);

  const centerCircle = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 5.6, 0.035, 16), MAT.plazaTile);
  centerCircle.position.set(0, 0.18, 0);
  const centerRing = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 3.6, 0.04, 16), MAT.grassLight);
  centerRing.position.set(0, 0.185, 0);
  const centerCore = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.045, 12), MAT.grassDark);
  centerCore.position.set(0, 0.19, 0);
  worldGroup.add(centerCircle, centerRing, centerCore);

  // Papan nama "ALUN-ALUN PRIANGAN BARU" (Papan dua sisi + teks auto-fit)
  const signGroup = new THREE.Group();
  const signBase = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.35, 0.68), MAT.decoBase);
  signBase.position.y = 0.175;
  const alunSignBoard = createMountedSignboard(
    7.0, 1.15, 0.36,
    'ALUN-ALUN PRIANGAN BARU', 'ZONA PUSAT KOTA PRIANGAN BARU', '#1e3a8a', '#facc15', false, true
  );
  alunSignBoard.position.y = 0.94;
  const signTrim = new THREE.Mesh(new THREE.BoxGeometry(7.3, 0.14, 0.46), MAT.cartYellow);
  signTrim.position.y = 1.62;
  signGroup.add(signBase, alunSignBoard, signTrim);
  signGroup.position.set(-5.0, 0.14, 16.5);
  worldGroup.add(signGroup);
  addBoxCollider(-5.0, 16.5, 7.6, 0.78, 2.2);

  // Papan Informasi Publik Dinamis (Kebijakan Wali Kota, Berita Jurnalis & Saldo Kas Kota)
  (function createPublicInfoBoard(x, z) {
    const bg = new THREE.Group();
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.32, 0.9), MAT.decoBase);
    plinth.position.y = 0.16;
    const postL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.6, 0.24), MAT.poleIron);
    postL.position.set(-3.1, 1.9, 0);
    const postR = postL.clone();
    postR.position.x = 3.1;
    const backing = new THREE.Mesh(new THREE.BoxGeometry(6.2, 3.1, 0.22), MAT.warehouseWall);
    backing.position.y = 2.15;
    const cap = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.22, 0.42), MAT.cartYellow);
    cap.position.y = 3.78;

    publicInfoBoardState.material = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const faceFront = new THREE.Mesh(new THREE.PlaneGeometry(5.9, 2.85), publicInfoBoardState.material);
    faceFront.position.set(0, 2.15, 0.14);
    const faceBack = new THREE.Mesh(new THREE.PlaneGeometry(5.9, 2.85), publicInfoBoardState.material);
    faceBack.rotation.y = Math.PI;
    faceBack.position.set(0, 2.15, -0.14);

    bg.add(plinth, postL, postR, backing, cap, faceFront, faceBack);
    bg.position.set(x, 0.14, z);
    worldGroup.add(bg);
    addBoxCollider(x, z, 6.8, 1.0, 3.9);
    updatePublicInfoBoardCanvas();
    addInteractionMarker(
      x, z + 2.2, 'public_info',
      'Tekan [E] untuk Membuka Papan Informasi Publik (Kebijakan, Berita & Kas Kota)',
      0xfacc15, null, 0.165
    );
  })(0.0, -16.8);

  // E. Marka Jalan Raya 4 Zona (InstancedMesh)
  const dashPositions = [];
  for (let x = -30; x <= 30; x += 4.2) {
    if (Math.abs(x) < 3.0) continue;
    dashPositions.push({ x, z: 25, rot: 0 });
    dashPositions.push({ x, z: -25, rot: 0 });
  }
  for (let x = -54; x <= -40; x += 4.2) dashPositions.push({ x, z: -25, rot: 0 });
  for (let x = 40; x <= 54; x += 4.2) dashPositions.push({ x, z: -25, rot: 0 });
  for (let z = -18; z <= 18; z += 4.2) {
    if (Math.abs(z) < 3.0) continue;
    dashPositions.push({ x: 33, z, rot: Math.PI / 2 });
    dashPositions.push({ x: -33, z, rot: Math.PI / 2 });
  }
  // Jalan Raya Barat (-102..-40, z=0) & Jalan Tambang/Danau (x=-58, z=8..66)
  for (let x = -102; x <= -41; x += 4.5) {
    if (Math.abs(x + 58) < 3.5) continue;
    dashPositions.push({ x, z: 0, rot: 0 });
  }
  for (let z = 9; z <= 66; z += 4.5) {
    dashPositions.push({ x: -58, z, rot: Math.PI / 2 });
  }
  // Jalan Raya Selatan (x=0, z=33..66) & Jalan Penghubung Selatan (z=72, x=-52..-8)
  for (let z = 33; z <= 66; z += 4.5) {
    dashPositions.push({ x: 0, z, rot: Math.PI / 2 });
  }
  for (let x = -52; x <= -8; x += 4.5) {
    dashPositions.push({ x, z: 72, rot: 0 });
  }
  // Jalan Raya Timur (40..108, z=0), Jalan Penghubung Timur (x=49.5) & Jalan Komplek (55..107, z=42.5)
  for (let x = 41; x <= 108; x += 4.5) {
    if (Math.abs(x - 49.5) < 3.5) continue;
    dashPositions.push({ x, z: 0, rot: 0 });
  }
  for (let z = -18; z <= 40; z += 4.5) {
    if (Math.abs(z) < 3.5) continue;
    dashPositions.push({ x: 49.5, z, rot: Math.PI / 2 });
  }
  for (let x = 55; x <= 107; x += 4.5) {
    dashPositions.push({ x, z: 42.5, rot: 0 });
  }

  const dashGeo = new THREE.PlaneGeometry(2.1, 0.22);
  const dashMesh = new THREE.InstancedMesh(dashGeo, MAT.roadLine, dashPositions.length);
  const dummy = new THREE.Object3D();
  dashPositions.forEach((p, idx) => {
    dummy.position.set(p.x, 0.02, p.z);
    dummy.rotation.set(-Math.PI / 2, 0, p.rot);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    dashMesh.setMatrixAt(idx, dummy.matrix);
  });
  dashMesh.computeBoundingSphere();
  worldGroup.add(dashMesh);

  // Zebra Cross di 4 akses Alun-Alun + Utara + Timur + Barat
  const zebraPositions = [];
  for (let i = -2; i <= 2; i++) {
    zebraPositions.push({ x: i * 0.9, z: 22.0, rot: 0 });
    zebraPositions.push({ x: i * 0.9, z: 28.0, rot: 0 });
    zebraPositions.push({ x: i * 0.9, z: -22.0, rot: 0 });
    zebraPositions.push({ x: i * 0.9, z: -28.0, rot: 0 });
    zebraPositions.push({ x: 30.0, z: i * 0.9, rot: Math.PI / 2 });
    zebraPositions.push({ x: 36.0, z: i * 0.9, rot: Math.PI / 2 });
    zebraPositions.push({ x: -30.0, z: i * 0.9, rot: Math.PI / 2 });
    zebraPositions.push({ x: -36.0, z: i * 0.9, rot: Math.PI / 2 });
    zebraPositions.push({ x: 64.5 + i * 0.9, z: -3.2, rot: 0 });
    zebraPositions.push({ x: -26.0 + i * 0.9, z: -28.2, rot: 0 });
  }
  const zebraGeo = new THREE.PlaneGeometry(0.45, 2.4);
  const zebraMesh = new THREE.InstancedMesh(zebraGeo, MAT.roadLine, zebraPositions.length);
  zebraPositions.forEach((p, idx) => {
    dummy.position.set(p.x, 0.022, p.z);
    dummy.rotation.set(-Math.PI / 2, 0, p.rot);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    zebraMesh.setMatrixAt(idx, dummy.matrix);
  });
  zebraMesh.computeBoundingSphere();
  worldGroup.add(zebraMesh);

  // Kanstin / Tepi Trotoar Belang Rapi (dasar rata aspal y=0, atas sejajar trotoar y=0.14, repeat proporsional)
  const getKanstinMaterials = (() => {
    const cache = new Map();
    const tApi = window.Priangan?.Textures;
    const capMat = MAT.sidewalkCurb || MAT.sidewalk;
    return (variant, segLen) => {
      const targetBlockW = 0.60; // lebar target 1 blok warna kanstin (~0.6m; 1 siklus 4 blok = 2.4m)
      const blocks = Math.max(2, Math.round(segLen / targetBlockW));
      const repeatX = blocks / 4;
      const key = `${variant}:${blocks}`;
      if (cache.has(key)) return { mats: cache.get(key), blocks, repeatX };

      let stripeMat = variant === 'black' ? MAT.curbStripeBWY : MAT.curbStripeRWY;
      if (tApi && typeof tApi.createStandardMaterial === 'function') {
        stripeMat = tApi.createStandardMaterial(`curbStripeMat:${key}`, {
          color: 0xffffff,
          roughness: 0.84,
          metalness: 0.02,
          textureName: 'curbStripe',
          textureOptions: { variant, repeatX, repeatY: 1 }
        }) || stripeMat;
      }
      // Hanya sisi vertikal panjang (+z, -z) yang belang; atas/bawah/ujung memakai beton polos tanpa z-fighting
      const mats = stripeMat ? [capMat, capMat, capMat, capMat, stripeMat, stripeMat] : capMat;
      cache.set(key, mats);
      return { mats, blocks, repeatX };
    };
  })();

  function addKanstinSpan(x1, z1, x2, z2, variant = 'red') {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const segLen = Math.hypot(dx, dz);
    if (segLen < 0.2) return null;
    const cx = (x1 + x2) * 0.5;
    const cz = (z1 + z2) * 0.5;
    const rotY = Math.abs(dz) > Math.abs(dx) ? Math.PI / 2 : 0;
    const { mats, blocks, repeatX } = getKanstinMaterials(variant, segLen);
    // Tinggi sedikit minus 0.002 hanya pada sisi atas kanstin agar tidak z-fighting dengan bidang trotoar
    const curbH = Math.max(0.08, KANSTIN_HEIGHT - 0.002);
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(segLen, curbH, KANSTIN_DEPTH),
      mats
    );
    mesh.position.set(cx, curbH * 0.5, cz);
    mesh.rotation.y = rotY;
    mesh.receiveShadow = true;
    mesh.userData = { isKanstin: true, variant, segLen, repeatX, blocks };
    worldGroup.add(mesh);
    return mesh;
  }

  const curbHalf = KANSTIN_DEPTH * 0.5;
  // Tepi luar Alun-Alun (sudut dipangkas KANSTIN_DEPTH agar tidak saling menumpuk / clipping)
  addKanstinSpan(-38 + KANSTIN_DEPTH, 30 - curbHalf, -5, 30 - curbHalf, 'red');
  addKanstinSpan(5, 30 - curbHalf, 38 - KANSTIN_DEPTH, 30 - curbHalf, 'red');
  addKanstinSpan(-38 + KANSTIN_DEPTH, -30 + curbHalf, -5, -30 + curbHalf, 'red');
  addKanstinSpan(5, -30 + curbHalf, 38 - KANSTIN_DEPTH, -30 + curbHalf, 'red');
  // Sisi timur & barat Alun-Alun (berhenti sebelum bukaan jalan utara z=-30..-20)
  addKanstinSpan(38 - curbHalf, 5, 38 - curbHalf, 30 - KANSTIN_DEPTH, 'red');
  addKanstinSpan(38 - curbHalf, -20, 38 - curbHalf, -5, 'red');
  addKanstinSpan(-38 + curbHalf, 5, -38 + curbHalf, 30 - KANSTIN_DEPTH, 'red');
  addKanstinSpan(-38 + curbHalf, -20, -38 + curbHalf, -5, 'red');

  // Tepi dalam Alun-Alun (menempel presisi di tepi aspal mengelilingi plaza tengah)
  addKanstinSpan(-28, 20 + curbHalf, -4.5, 20 + curbHalf, 'black');
  addKanstinSpan(4.5, 20 + curbHalf, 28, 20 + curbHalf, 'black');
  addKanstinSpan(-28, -20 - curbHalf, -4.5, -20 - curbHalf, 'black');
  addKanstinSpan(4.5, -20 - curbHalf, 28, -20 - curbHalf, 'black');
  addKanstinSpan(28 + curbHalf, 4.5, 28 + curbHalf, 20, 'black');
  addKanstinSpan(28 + curbHalf, -20, 28 + curbHalf, -4.5, 'black');
  addKanstinSpan(-28 - curbHalf, 4.5, -28 - curbHalf, 20, 'black');
  addKanstinSpan(-28 - curbHalf, -20, -28 - curbHalf, -4.5, 'black');

  // Jalan Raya Timur (sejajar trotoar x=54..112, z=±5)
  addKanstinSpan(54, -5 + curbHalf, 112, -5 + curbHalf, 'red');
  addKanstinSpan(54, 5 - curbHalf, 112, 5 - curbHalf, 'red');
  // Jalan Raya Barat (sejajar tepi aspal x=-106..-62, z=±5)
  addKanstinSpan(-106, -5 + curbHalf, -62, -5 + curbHalf, 'black');
  addKanstinSpan(-106, 5 - curbHalf, -62, 5 - curbHalf, 'black');

  // F. Bola-Bola Batu Hias Trotoar Alun-Alun (InstancedMesh)
  const ballCoords = [];
  for (let x = -34; x <= 34; x += 5.5) {
    if (Math.abs(x) < 5.5) continue;
    ballCoords.push([x, 30.7]);
    if (Math.abs(x) <= 25) ballCoords.push([x, 19.3]);
  }
  for (let x = -34; x <= 34; x += 6.5) {
    if (Math.abs(x) < 5.5) continue;
    ballCoords.push([x, -30.7]);
    if (Math.abs(x) <= 25) ballCoords.push([x, -19.3]);
  }
  for (let z = -18; z <= 18; z += 6.5) {
    if (Math.abs(z) < 3.0) continue;
    ballCoords.push([38.7, z]);
    ballCoords.push([-38.7, z]);
  }

  const plinthGeo = new THREE.BoxGeometry(0.56, 0.2, 0.56);
  const ballGeo = new THREE.SphereGeometry(0.32, 10, 8);
  const plinthInst = new THREE.InstancedMesh(plinthGeo, MAT.stonePedestal, ballCoords.length);
  const ballInst = new THREE.InstancedMesh(ballGeo, MAT.stoneBall, ballCoords.length);

  ballCoords.forEach(([bx, bz], idx) => {
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.position.set(bx, 0.24, bz);
    dummy.updateMatrix();
    plinthInst.setMatrixAt(idx, dummy.matrix);
    dummy.position.set(bx, 0.62, bz);
    dummy.updateMatrix();
    ballInst.setMatrixAt(idx, dummy.matrix);
    addBoxCollider(bx, bz, 0.68, 0.68, 1.1);
  });
  plinthInst.computeBoundingSphere();
  ballInst.computeBoundingSphere();
  worldGroup.add(plinthInst, ballInst);

  // =====================================================================
  // HELPER PERABOTAN & KONSTRUKSI RUANG WALK-IN BERONGGA (ANTI-TEMBUS)
  // =====================================================================
  const wallThick = 0.34;

  function createHollowBoxShell(cfg) {
    const {
      x, z, w, d, h, rotY = 0, baseY = 0.14,
      wallMat = MAT.decoCream,
      floorMat = MAT.floorTile,
      roofMat = MAT.decoTrim,
      doorWidth = 2.8,
      doorHeight = 2.8,
      doorOffsetX = 0,
      minY = 0,
      camDist = 3.2,
      hideRoof = true
    } = cfg;

    const g = new THREE.Group();
    const roofGroup = new THREE.Group();

    // Lantai dalam bangunan (top y = baseY + 0.08 = 0.22)
    const floorMesh = new THREE.Mesh(new THREE.BoxGeometry(w - 0.1, 0.08, d - 0.1), floorMat);
    floorMesh.position.y = 0.04;
    g.add(floorMesh);
    addLocalWalkableFloor(x, z, rotY, 0, 0, w - 0.2, d - 0.2, baseY + 0.08);

    // Dinding belakang (-Z lokal)
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(w, h, wallThick), wallMat);
    backWall.position.set(0, 0.08 + h * 0.5, -d * 0.5 + wallThick * 0.5);
    backWall.castShadow = true;
    backWall.receiveShadow = true;
    g.add(backWall);
    addLocalCollider(x, z, rotY, 0, -d * 0.5 + wallThick * 0.5, w, wallThick, minY + h + 0.5, minY);

    // Dinding kiri (-X lokal) & kanan (+X lokal)
    const sideLen = d - wallThick * 2;
    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(wallThick, h, sideLen), wallMat);
    leftWall.position.set(-w * 0.5 + wallThick * 0.5, 0.08 + h * 0.5, 0);
    leftWall.castShadow = true;
    leftWall.receiveShadow = true;
    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(wallThick, h, sideLen), wallMat);
    rightWall.position.set(w * 0.5 - wallThick * 0.5, 0.08 + h * 0.5, 0);
    rightWall.castShadow = true;
    rightWall.receiveShadow = true;
    g.add(leftWall, rightWall);
    addLocalCollider(x, z, rotY, -w * 0.5 + wallThick * 0.5, 0, wallThick, sideLen, minY + h + 0.5, minY);
    addLocalCollider(x, z, rotY, w * 0.5 - wallThick * 0.5, 0, wallThick, sideLen, minY + h + 0.5, minY);

    // Dinding depan (+Z lokal) terbelah di kiri & kanan celah pintu
    const doorLeftEdge = doorOffsetX - doorWidth * 0.5;
    const doorRightEdge = doorOffsetX + doorWidth * 0.5;
    const leftFrontLen = Math.max(0.2, doorLeftEdge - (-w * 0.5));
    const rightFrontLen = Math.max(0.2, w * 0.5 - doorRightEdge);
    const frontZ = d * 0.5 - wallThick * 0.5;

    const frontLeft = new THREE.Mesh(new THREE.BoxGeometry(leftFrontLen, h, wallThick), wallMat);
    frontLeft.position.set(-w * 0.5 + leftFrontLen * 0.5, 0.08 + h * 0.5, frontZ);
    frontLeft.castShadow = true;
    frontLeft.receiveShadow = true;
    const frontRight = new THREE.Mesh(new THREE.BoxGeometry(rightFrontLen, h, wallThick), wallMat);
    frontRight.position.set(w * 0.5 - rightFrontLen * 0.5, 0.08 + h * 0.5, frontZ);
    frontRight.castShadow = true;
    frontRight.receiveShadow = true;
    g.add(frontLeft, frontRight);
    addLocalCollider(x, z, rotY, -w * 0.5 + leftFrontLen * 0.5, frontZ, leftFrontLen, wallThick, minY + h + 0.5, minY);
    addLocalCollider(x, z, rotY, w * 0.5 - rightFrontLen * 0.5, frontZ, rightFrontLen, wallThick, minY + h + 0.5, minY);

    // Ambang atas pintu (Lintel)
    const lintelH = Math.max(0.3, h - doorHeight);
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(doorWidth + 0.1, lintelH, wallThick), wallMat);
    lintel.position.set(doorOffsetX, 0.08 + doorHeight + lintelH * 0.5, frontZ);
    lintel.castShadow = true;
    lintel.receiveShadow = true;
    g.add(lintel);

    // Atap & plafon solid tebal 0.46m (menutup rapat seluruh sisi dinding tanpa celah)
    const roofSlab = new THREE.Mesh(new THREE.BoxGeometry(w + 0.8, 0.46, d + 0.8), roofMat);
    roofSlab.position.y = 0.08 + h + 0.17;
    roofSlab.castShadow = true;
    roofSlab.receiveShadow = true;
    roofGroup.add(roofSlab);
    g.add(roofGroup);

    g.position.set(x, baseY, z);
    g.rotation.y = rotY;
    worldGroup.add(g);

    const ceilingWorldY = baseY + 0.08 + h - 0.06;
    registerInteriorZone(x, z, rotY, w - 0.5, d - 0.5, minY - 0.5, minY + h + 0.2, roofGroup, camDist, hideRoof, ceilingWorldY);

    return { group: g, roofGroup };
  }

  // =====================================================================
  // HELPER ARSITEKTUR BERLAPIS KHAS JAWA BARAT (SHARED GEOMETRI HEMAT FPS)
  // Plint pondasi, kusen jendela menjorok, pintu berbingkai, lisplang,
  // pipa talang air, unit AC outdoor, kanopi bertopang & pot tanaman.
  // =====================================================================
  const ARCH_GEO = {
    acBody: new THREE.BoxGeometry(0.76, 0.52, 0.30),
    acFan: new THREE.CylinderGeometry(0.19, 0.19, 0.04, 10),
    acBracket: new THREE.BoxGeometry(0.06, 0.18, 0.34),
    pipeMain: new THREE.CylinderGeometry(0.065, 0.065, 1.0, 7),
    pipeClamp: new THREE.BoxGeometry(0.16, 0.06, 0.16),
    pipeElbow: new THREE.BoxGeometry(0.15, 0.14, 0.22),
    potBase: new THREE.CylinderGeometry(0.28, 0.20, 0.42, 8),
    potRim: new THREE.CylinderGeometry(0.32, 0.30, 0.08, 8),
    potSoil: new THREE.CylinderGeometry(0.26, 0.26, 0.04, 8),
    potLeafA: new THREE.DodecahedronGeometry(0.28, 0),
    potLeafB: new THREE.DodecahedronGeometry(0.20, 0),
    strut: new THREE.BoxGeometry(0.08, 0.08, 1.4),
    handleBar: new THREE.BoxGeometry(0.06, 0.42, 0.08)
  };

  function createOutdoorAcUnit(lx, ly, lz, rotY = 0) {
    const ac = new THREE.Group();
    const body = new THREE.Mesh(ARCH_GEO.acBody, MAT.acUnitBody);
    body.castShadow = true;
    const fan = new THREE.Mesh(ARCH_GEO.acFan, MAT.acFanGrille);
    fan.rotation.x = Math.PI / 2;
    fan.position.set(-0.14, 0.0, 0.16);
    const grilleBox = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.36, 0.03), MAT.acFanGrille);
    grilleBox.position.set(0.22, 0.0, 0.155);
    const brL = new THREE.Mesh(ARCH_GEO.acBracket, MAT.poleIron);
    brL.position.set(-0.26, -0.32, -0.02);
    const brR = brL.clone();
    brR.position.x = 0.26;
    ac.add(body, fan, grilleBox, brL, brR);
    ac.position.set(lx, ly, lz);
    ac.rotation.y = rotY;
    return ac;
  }

  function createDownspoutPipe(lx, lz, height, baseOffsetY = 0.08) {
    const pg = new THREE.Group();
    const h = Math.max(2.0, height);
    const pipe = new THREE.Mesh(ARCH_GEO.pipeMain, MAT.pipePvc);
    pipe.scale.set(1, h, 1);
    pipe.position.y = baseOffsetY + h * 0.5;
    pipe.castShadow = true;
    const clampLow = new THREE.Mesh(ARCH_GEO.pipeClamp, MAT.poleIron);
    clampLow.position.y = baseOffsetY + h * 0.28;
    const clampHigh = new THREE.Mesh(ARCH_GEO.pipeClamp, MAT.poleIron);
    clampHigh.position.y = baseOffsetY + h * 0.78;
    const funnel = new THREE.Mesh(ARCH_GEO.pipeElbow, MAT.pipePvc);
    funnel.position.set(0, baseOffsetY + h - 0.04, 0.05);
    pg.add(pipe, clampLow, clampHigh, funnel);
    pg.position.set(lx, 0, lz);
    return pg;
  }

  function createStringBulbRow(width, ly, lz, count = 7) {
    const sg = new THREE.Group();
    const wire = new THREE.Mesh(
      new THREE.BoxGeometry(width, 0.025, 0.025),
      MAT.poleIron
    );
    wire.position.set(0, ly, lz);
    sg.add(wire);
    const bulbGeo = new THREE.SphereGeometry(0.068, 6, 5);
    const n = Math.max(3, count);
    for (let i = 0; i < n; i++) {
      const t = n === 1 ? 0.5 : i / (n - 1);
      const bx = -width * 0.46 + t * width * 0.92;
      const sag = Math.sin(t * Math.PI) * 0.14;
      const bulb = new THREE.Mesh(bulbGeo, MAT.bulbWarmGlow || MAT.streetLampBulb);
      bulb.position.set(bx, ly - 0.07 - sag, lz);
      sg.add(bulb);
    }
    return sg;
  }

  function createShrubPlanterBox(lx, ly, lz, lenX = 1.9, rotY = 0) {
    const pg = new THREE.Group();
    const box = new THREE.Mesh(new THREE.BoxGeometry(lenX, 0.44, 0.62), MAT.sidewalkCurb);
    box.position.y = 0.22;
    box.castShadow = true;
    box.receiveShadow = true;
    const cap = new THREE.Mesh(new THREE.BoxGeometry(lenX + 0.08, 0.07, 0.70), MAT.decoTrim);
    cap.position.y = 0.45;
    const soil = new THREE.Mesh(new THREE.BoxGeometry(lenX - 0.16, 0.06, 0.48), MAT.quarryDirt);
    soil.position.y = 0.44;
    pg.add(box, cap, soil);
    const shrubCount = Math.max(2, Math.round(lenX / 0.62));
    for (let i = 0; i < shrubCount; i++) {
      const sx = -lenX * 0.34 + (shrubCount === 1 ? 0 : (i / (shrubCount - 1)) * (lenX * 0.68));
      const leaf = new THREE.Mesh(
        ARCH_GEO.potLeafA,
        i % 2 === 0 ? MAT.treeLeafA : MAT.treeLeafB
      );
      leaf.position.set(sx, 0.68 + (i % 2) * 0.08, (i % 2 === 0 ? 0.04 : -0.04));
      leaf.scale.set(0.92, 0.78 + (i % 2) * 0.16, 0.82);
      leaf.castShadow = true;
      leaf.receiveShadow = true;
      pg.add(leaf);
    }
    pg.position.set(lx, ly, lz);
    pg.rotation.y = rotY;
    return pg;
  }

  function createRecessedWindow(winW, winH, glassMat = MAT.decoWindow, frameMat = MAT.warmWoodTrim || MAT.decoTrim) {
    const wg = new THREE.Group();
    const frameThick = 0.12;
    const frameDepth = 0.28;
    const glass = new THREE.Mesh(new THREE.BoxGeometry(winW, winH, 0.05), glassMat);
    glass.position.z = -0.02;
    const topBar = new THREE.Mesh(new THREE.BoxGeometry(winW + frameThick * 2 + 0.08, frameThick + 0.05, frameDepth + 0.08), frameMat);
    topBar.position.set(0, winH * 0.5 + frameThick * 0.5, 0.07);
    topBar.castShadow = true;
    const botSill = new THREE.Mesh(new THREE.BoxGeometry(winW + frameThick * 2 + 0.16, frameThick + 0.04, frameDepth + 0.18), MAT.decoBase);
    botSill.position.set(0, -winH * 0.5 - frameThick * 0.5, 0.11);
    botSill.castShadow = true;
    const leftBar = new THREE.Mesh(new THREE.BoxGeometry(frameThick, winH, frameDepth), frameMat);
    leftBar.position.set(-winW * 0.5 - frameThick * 0.5, 0, 0.06);
    const rightBar = leftBar.clone();
    rightBar.position.x = winW * 0.5 + frameThick * 0.5;
    const mullionV = new THREE.Mesh(new THREE.BoxGeometry(0.045, winH, 0.08), frameMat);
    mullionV.position.set(0, 0, 0.03);
    const mullionH = new THREE.Mesh(new THREE.BoxGeometry(winW, 0.045, 0.08), frameMat);
    mullionH.position.set(0, 0.12, 0.03);
    wg.add(glass, topBar, botSill, leftBar, rightBar, mullionV, mullionH);
    return wg;
  }

  function createFramedDoor(doorW, doorH, frameMat = MAT.decoTrim) {
    const fg = new THREE.Group();
    const jambW = 0.16;
    const jambD = 0.26;
    const jL = new THREE.Mesh(new THREE.BoxGeometry(jambW, doorH, jambD), frameMat);
    jL.position.set(-doorW * 0.5 - jambW * 0.4, doorH * 0.5 + 0.08, 0.06);
    const jR = jL.clone();
    jR.position.x = doorW * 0.5 + jambW * 0.4;
    const head = new THREE.Mesh(new THREE.BoxGeometry(doorW + jambW * 2 + 0.18, 0.20, jambD + 0.12), frameMat);
    head.position.set(0, doorH + 0.14, 0.08);
    head.castShadow = true;
    const hL = new THREE.Mesh(ARCH_GEO.handleBar, MAT.scooterChrome);
    hL.position.set(-0.22, doorH * 0.48, 0.16);
    const hR = hL.clone();
    hR.position.x = 0.22;
    fg.add(jL, jR, head, hL, hR);
    return fg;
  }

  function createPlanterPot(lx, ly, lz, scale = 1.0) {
    const pg = new THREE.Group();
    const pot = new THREE.Mesh(ARCH_GEO.potBase, MAT.planterPot);
    pot.position.y = 0.21;
    pot.castShadow = true;
    const rim = new THREE.Mesh(ARCH_GEO.potRim, MAT.planterPot);
    rim.position.y = 0.42;
    const soil = new THREE.Mesh(ARCH_GEO.potSoil, MAT.quarryDirt);
    soil.position.y = 0.42;
    const leafA = new THREE.Mesh(ARCH_GEO.potLeafA, MAT.treeLeafA);
    leafA.position.set(0, 0.68, 0);
    leafA.castShadow = true;
    const leafB = new THREE.Mesh(ARCH_GEO.potLeafB, MAT.treeLeafB);
    leafB.position.set(0.14, 0.88, -0.06);
    const leafC = new THREE.Mesh(ARCH_GEO.potLeafB, MAT.grassLight);
    leafC.position.set(-0.14, 0.82, 0.08);
    pg.add(pot, rim, soil, leafA, leafB, leafC);
    pg.position.set(lx, ly, lz);
    pg.scale.setScalar(scale);
    return pg;
  }

  function createHipRoofCap(w, d, roofMat, peakH = 1.55) {
    const rGrp = new THREE.Group();
    const eaveW = w + 1.05;
    const eaveD = d + 1.05;
    const lisplang = new THREE.Mesh(new THREE.BoxGeometry(eaveW + 0.14, 0.22, eaveD + 0.14), MAT.roofLisplang);
    lisplang.position.y = 0.11;
    lisplang.castShadow = true;
    // Gunakan Cone 4 sisi diputar 45 derajat lalu diskalakan sesuai rasio lebar/panjang gedung
    const hip = new THREE.Mesh(new THREE.ConeGeometry(Math.SQRT1_2, peakH, 4), roofMat);
    hip.rotation.y = Math.PI / 4;
    hip.scale.set(eaveW, 1, eaveD);
    hip.position.y = 0.22 + peakH * 0.5;
    hip.castShadow = true;
    hip.receiveShadow = true;
    const ridgeCap = new THREE.Mesh(new THREE.BoxGeometry(Math.max(1.2, eaveW * 0.18), 0.18, 0.26), MAT.roofLisplang);
    ridgeCap.position.y = 0.22 + peakH + 0.04;
    rGrp.add(lisplang, hip, ridgeCap);
    return rGrp;
  }

  function addLayeredBuildingDetails(parent, w, d, h, opts = {}) {
    const plinthH = opts.plinthH || 0.42;
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(w + 0.24, plinthH, d + 0.24), opts.plinthMat || MAT.decoBase);
    plinth.position.y = 0.08 + plinthH * 0.5;
    plinth.castShadow = false;
    plinth.receiveShadow = true;
    parent.add(plinth);

    // Pilaster sudut bangunan untuk kesan kedalaman arsitektur kolonial/modern Priangan
    if (opts.pilasters !== false) {
      const pMat = opts.pilasterMat || MAT.decoTrim;
      const pilGeo = new THREE.BoxGeometry(0.32, h, 0.32);
      [
        [-w * 0.5 + 0.06, d * 0.5 - 0.06],
        [w * 0.5 - 0.06, d * 0.5 - 0.06],
        [-w * 0.5 + 0.06, -d * 0.5 + 0.06],
        [w * 0.5 - 0.06, -d * 0.5 + 0.06]
      ].forEach(([px, pz]) => {
        const pil = new THREE.Mesh(pilGeo, pMat);
        pil.position.set(px, 0.08 + h * 0.5, pz);
        pil.castShadow = true;
        pil.receiveShadow = true;
        parent.add(pil);
      });
    }

    // Lisplang atas mengelilingi atap
    const fascia = new THREE.Mesh(new THREE.BoxGeometry(w + 0.92, 0.20, d + 0.92), opts.lisplangMat || MAT.roofLisplang);
    fascia.position.y = 0.08 + h + 0.06;
    fascia.castShadow = true;
    parent.add(fascia);

    // Pipa talang air hujan di sisi depan-kiri & belakang-kanan
    if (opts.pipes !== false) {
      parent.add(createDownspoutPipe(-w * 0.5 - 0.04, d * 0.5 - 0.28, h));
      parent.add(createDownspoutPipe(w * 0.5 + 0.04, -d * 0.5 + 0.28, h));
    }

    // Unit AC outdoor di dinding samping
    if (opts.acCount !== 0) {
      const acSide = opts.acSide || 1;
      parent.add(createOutdoorAcUnit(acSide * (w * 0.5 + 0.16), Math.min(h - 0.9, 2.75), -d * 0.12, acSide * Math.PI * 0.5));
      if ((opts.acCount || 1) >= 2) {
        parent.add(createOutdoorAcUnit(acSide * (w * 0.5 + 0.16), Math.min(h - 0.9, 2.75), d * 0.18, acSide * Math.PI * 0.5));
      }
    }

    // Pot tanaman di kiri/kanan pintu masuk
    if (opts.planters && opts.doorWidth) {
      const px = opts.doorWidth * 0.5 + 0.72;
      parent.add(createPlanterPot(-px, 0.08, d * 0.5 + 0.58, 0.95));
      parent.add(createPlanterPot(px, 0.08, d * 0.5 + 0.58, 0.95));
    }

    // Penyangga besi miring untuk kanopi/awning toko
    if (opts.awningStrutsY && opts.awningWidth) {
      const sx = Math.min(opts.awningWidth * 0.42, w * 0.40);
      [-sx, sx].forEach((xPos) => {
        const s = new THREE.Mesh(ARCH_GEO.strut, MAT.poleIron);
        s.position.set(xPos, opts.awningStrutsY, d * 0.5 + 0.58);
        s.rotation.x = 0.48;
        parent.add(s);
      });
    }
  }

  function addFurnitureBed(parent, lx, ly, lz, rotY = 0, blanketMat = MAT.bedBlanket) {
    const bg = new THREE.Group();
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.28, 2.05), MAT.woodFurniture);
    frame.position.y = 0.14;
    const mattress = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.18, 1.95), MAT.bedSheet);
    mattress.position.y = 0.37;
    const blanket = new THREE.Mesh(new THREE.BoxGeometry(1.27, 0.12, 1.15), blanketMat);
    blanket.position.set(0, 0.42, 0.35);
    const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.12, 0.42), MAT.pillow);
    pillow.position.set(0, 0.5, -0.68);
    const headboard = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.58, 0.1), MAT.woodFurniture);
    headboard.position.set(0, 0.54, -0.98);
    bg.add(frame, mattress, blanket, pillow, headboard);
    bg.position.set(lx, ly, lz);
    bg.rotation.y = rotY;
    parent.add(bg);
  }

  function addFurnitureWardrobe(parent, lx, ly, lz, rotY = 0) {
    const wg = new THREE.Group();
    const box = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.95, 0.62), MAT.woodFurniture);
    box.position.y = 0.975;
    const trim = new THREE.Mesh(new THREE.BoxGeometry(1.16, 1.75, 0.06), MAT.woodFloor);
    trim.position.set(0, 0.975, 0.3);
    const handleL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.22, 0.06), MAT.scooterChrome);
    handleL.position.set(-0.09, 1.0, 0.34);
    const handleR = handleL.clone();
    handleR.position.x = 0.09;
    wg.add(box, trim, handleL, handleR);
    wg.position.set(lx, ly, lz);
    wg.rotation.y = rotY;
    parent.add(wg);
  }

  function addFurnitureDeskChair(parent, lx, ly, lz, rotY = 0, withMonitor = false) {
    const dg = new THREE.Group();
    const top = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.08, 0.72), MAT.woodFloor);
    top.position.y = 0.74;
    const legGeo = new THREE.BoxGeometry(0.08, 0.72, 0.08);
    [[-0.58, -0.28], [0.58, -0.28], [-0.58, 0.28], [0.58, 0.28]].forEach(([px, pz]) => {
      const leg = new THREE.Mesh(legGeo, MAT.woodFurniture);
      leg.position.set(px, 0.36, pz);
      dg.add(leg);
    });
    const chairSeat = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.08, 0.46), MAT.woodFurniture);
    chairSeat.position.set(0, 0.44, 0.58);
    const chairBack = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.48, 0.07), MAT.woodFurniture);
    chairBack.position.set(0, 0.7, 0.78);
    dg.add(top, chairSeat, chairBack);
    if (withMonitor) {
      const mon = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.36, 0.06), MAT.atmScreen);
      mon.position.set(0, 0.98, -0.14);
      dg.add(mon);
    }
    dg.position.set(lx, ly, lz);
    dg.rotation.y = rotY;
    parent.add(dg);
  }

  function addFurnitureCeilingLamp(parent, lx, lyCeiling, lz) {
    const lg = new THREE.Group();
    const rod = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.32, 0.06), MAT.poleIron);
    rod.position.y = -0.16;
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.18, 8), MAT.decoTrim);
    shade.position.y = -0.34;
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), MAT.lampWarm);
    bulb.position.y = -0.44;
    lg.add(rod, shade, bulb);
    lg.position.set(lx, lyCeiling, lz);
    parent.add(lg);
  }

  function addFurnitureRack(parent, lx, ly, lz, rotY = 0, itemMat = MAT.pasarAccent) {
    const rg = new THREE.Group();
    const frame = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.85, 0.65), MAT.metalRack);
    frame.position.y = 0.925;
    const boxA = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.34, 0.5), itemMat);
    boxA.position.set(-0.5, 1.4, 0.1);
    const boxB = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.34, 0.5), MAT.cartYellow);
    boxB.position.set(0.45, 0.85, 0.1);
    rg.add(frame, boxA, boxB);
    rg.position.set(lx, ly, lz);
    rg.rotation.y = rotY;
    parent.add(rg);
  }

  function addFurnitureCounter(parent, lx, ly, lz, rotY = 0, frontMat = MAT.decoAwningBlue) {
    const cg = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.95, 0.78), frontMat);
    body.position.y = 0.475;
    const top = new THREE.Mesh(new THREE.BoxGeometry(2.72, 0.08, 0.86), MAT.floorTile);
    top.position.y = 0.98;
    const reg = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.3, 0.32), MAT.wheelDark);
    reg.position.set(0.6, 1.15, 0);
    cg.add(body, top, reg);
    cg.position.set(lx, ly, lz);
    cg.rotation.y = rotY;
    parent.add(cg);
  }

  // G. Ruko & Gedung Art Deco (Eksterior Ringan + Pintu Teleport Interior Y = -500)
  function createArtDecoBuilding(cfg) {
    const {
      x, z, w, h, d, rotY = 0,
      wallMat = MAT.decoCream,
      trimMat = MAT.decoTrim,
      awningMat = MAT.decoAwningGreen,
      hasTower = false,
      doorWidth = 2.8,
      interiorId = 'bank_keuangan',
      buildingTitle = 'Gedung Priangan',
      markerColor = 0x38bdf8,
      signboard = null
    } = cfg;

    const groundFloorH = Math.min(h, 5.2);
    const buildingDepth = d;
    const doorHeight = 2.9;

    const shell = createHollowBoxShell({
      x, z, w, d: buildingDepth, h: groundFloorH, rotY, baseY: 0.14,
      wallMat, floorMat: MAT.floorTile, roofMat: trimMat,
      doorWidth, doorHeight, camDist: 3.5, hideRoof: false
    });
    const g = shell.group;
    const rg = shell.roofGroup;

    // Detail arsitektur berlapis khas Art Deco & Ruko Priangan
    addLayeredBuildingDetails(g, w, buildingDepth, groundFloorH, {
      plinthH: 0.48,
      pilasters: true,
      pilasterMat: trimMat,
      lisplangMat: MAT.roofLisplang,
      pipes: true,
      acCount: 2,
      doorWidth,
      planters: true,
      awningWidth: w * 0.9,
      awningStrutsY: Math.max(2.4, groundFloorH - 2.15)
    });

    if (h > groundFloorH) {
      const upperH = h - groundFloorH;
      const upperBox = new THREE.Mesh(new THREE.BoxGeometry(w, upperH, buildingDepth), cfg.upperWallMat || wallMat);
      upperBox.position.y = groundFloorH + 0.08 + upperH * 0.5;
      upperBox.castShadow = true;
      upperBox.receiveShadow = true;
      rg.add(upperBox);
      const upperFascia = new THREE.Mesh(new THREE.BoxGeometry(w + 0.72, 0.24, buildingDepth + 0.72), MAT.roofLisplang);
      upperFascia.position.y = 0.08 + h + 0.04;
      upperFascia.castShadow = true;
      rg.add(upperFascia);
    }
    const crown1 = new THREE.Mesh(new THREE.BoxGeometry(w * 0.72, 1.0, buildingDepth * 0.88), wallMat);
    crown1.position.y = 0.3 + h + 0.5;
    crown1.castShadow = true;
    const crown2 = new THREE.Mesh(new THREE.BoxGeometry(w * 0.42, 0.8, buildingDepth * 0.78), trimMat);
    crown2.position.y = 0.3 + h + 1.4;
    crown2.castShadow = true;
    rg.add(crown1, crown2);

    const belt = new THREE.Mesh(new THREE.BoxGeometry(w + 0.38, 0.28, buildingDepth + 0.38), trimMat);
    belt.position.y = groundFloorH - 1.35;
    belt.castShadow = true;
    g.add(belt);

    const awningDepth = 1.7;
    const awningTiltX = 0.16;
    const awningCenterY = groundFloorH - 1.75;
    const awningCenterZ = buildingDepth * 0.5 + awningDepth * 0.5 - 0.07;
    const awningTrimH = 0.12;
    const awningTrimD = 0.12;
    const awningTrimY = awningCenterY - (awningDepth * 0.5) * Math.sin(awningTiltX) - 0.015;
    const awningTrimZ = awningCenterZ + (awningDepth * 0.5) * Math.cos(awningTiltX);
    const awningFrontZ = awningTrimZ + awningTrimD * 0.5;

    const awning = new THREE.Mesh(new THREE.BoxGeometry(w * 0.9, 0.20, awningDepth), awningMat);
    awning.position.set(0, awningCenterY, awningCenterZ);
    awning.rotation.x = awningTiltX;
    awning.castShadow = true;
    awning.receiveShadow = true;
    const awningTrim = new THREE.Mesh(new THREE.BoxGeometry(w * 0.91, awningTrimH, awningTrimD), MAT.warmWoodTrim || MAT.roofLisplang);
    awningTrim.position.set(0, awningTrimY, awningTrimZ);
    const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(Math.max(1.8, doorWidth - 0.05), doorHeight - 0.05, 0.22), MAT.doorLeafGlass);
    doorLeaf.position.set(0, doorHeight * 0.5 + 0.05, buildingDepth * 0.5 - 0.17);
    const doorFrame = createFramedDoor(doorWidth, doorHeight, MAT.warmWoodTrim || trimMat);
    doorFrame.position.set(0, 0, buildingDepth * 0.5 - 0.06);
    const awningBulbs = createStringBulbRow(w * 0.84, awningTrimY - 0.14, awningTrimZ - 0.14, Math.max(5, Math.floor(w / 1.8)));
    g.add(awning, awningTrim, doorLeaf, doorFrame, awningBulbs);

    const hasBalcony = h >= 7;
    const balcSlabH = 0.16;
    const balcDepth = 1.38;
    const balcY = groundFloorH - 0.55;
    const balcZ = buildingDepth * 0.5 + balcDepth * 0.5 + 0.03;
    const balcBottomY = balcY - balcSlabH * 0.5;
    const balcFrontZ = balcZ + balcDepth * 0.5;

    if (hasBalcony) {
      const balcW = w * 0.86;
      const balcSlab = new THREE.Mesh(new THREE.BoxGeometry(balcW, balcSlabH, balcDepth), trimMat);
      balcSlab.position.set(0, balcY, balcZ);
      balcSlab.castShadow = true;
      balcSlab.receiveShadow = true;
      const railTop = new THREE.Mesh(new THREE.BoxGeometry(balcW, 0.06, 0.06), MAT.poleIron);
      railTop.position.set(0, balcY + 0.92, balcFrontZ - 0.05);
      const railMid = new THREE.Mesh(new THREE.BoxGeometry(balcW, 0.04, 0.04), MAT.poleIron);
      railMid.position.set(0, balcY + 0.48, balcFrontZ - 0.05);
      rg.add(balcSlab, railTop, railMid);
      const postCount = Math.max(3, Math.floor(balcW / 1.8));
      for (let pi = 0; pi < postCount; pi++) {
        const px = -balcW * 0.48 + (pi / (postCount - 1)) * (balcW * 0.96);
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.92, 0.05), MAT.poleIron);
        post.position.set(px, balcY + 0.46, balcFrontZ - 0.05);
        rg.add(post);
      }
      const sideRailL = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.06, 1.32), MAT.poleIron);
      sideRailL.position.set(-balcW * 0.49, balcY + 0.92, balcZ);
      const sideRailR = sideRailL.clone();
      sideRailR.position.x = balcW * 0.49;
      rg.add(sideRailL, sideRailR);
    }

    // Papan nama ruko presisi relatif terhadap groundFloorH, buildingDepth, kanopi & balkon (bebas tumpang-tindih)
    if (signboard && signboard.title) {
      const signDepth = Math.max(0.08, Number(signboard.depth) || 0.14);
      const signFramePad = 0.04;
      const signW = Math.min(Number(signboard.w) || (w * 0.72), w * 0.90);
      const ceilingRefY = hasBalcony ? balcBottomY : groundFloorH;
      const floorClearY = Math.max(doorHeight + 0.14, awningTrimY + 0.08);
      const maxClearH = Math.max(0.72, ceilingRefY - floorClearY - signFramePad * 2 - 0.10);
      const signH = Math.min(Number(signboard.h) || 1.08, maxClearH);
      const signHalfTotalH = signH * 0.5 + signFramePad;
      const forwardOffset = 0.09;
      const signZ = Math.max(awningFrontZ, hasBalcony ? balcFrontZ : awningFrontZ) + signDepth * 0.5 + forwardOffset;
      const maxSignY = ceilingRefY - signHalfTotalH - 0.07;
      const minSignY = doorHeight + signHalfTotalH + 0.12;
      const signY = Math.min(maxSignY, Math.max(minSignY, awningTrimY + signHalfTotalH + 0.08));

      const signMesh = createMountedSignboard(
        signW, signH, signDepth,
        signboard.title,
        signboard.subtitle || '',
        signboard.bgColor || '#0f172a',
        signboard.accentColor || '#facc15',
        false,
        false
      );
      signMesh.position.set(0, signY, signZ);
      signMesh.userData = {
        isRukoSignboard: true,
        interiorId,
        groundFloorH,
        buildingDepth,
        awningFrontZ,
        balcBottomY: hasBalcony ? balcBottomY : null,
        balcFrontZ: hasBalcony ? balcFrontZ : null,
        doorHeight,
        signBackZ: signZ - signDepth * 0.5,
        signBottomY: signY - signHalfTotalH,
        signTopY: signY + signHalfTotalH
      };
      g.add(signMesh);

      // Braket penyangga flush dari dinding/kanopi ke belakang papan nama
      const bracketLen = Math.max(0.06, (signZ - signDepth * 0.5) - awningTrimZ);
      const bracketY = Math.min(signY, Math.max(awningTrimY, signY - signHalfTotalH + 0.12));
      const bracketGeo = new THREE.BoxGeometry(0.07, 0.07, bracketLen);
      const bx = signW * 0.34;
      [-bx, bx].forEach((posX) => {
        const bracket = new THREE.Mesh(bracketGeo, MAT.poleIron);
        bracket.position.set(posX, bracketY, awningTrimZ + bracketLen * 0.5);
        g.add(bracket);
      });
    }

    const cols = Math.max(2, Math.floor(w / 3.2));
    for (let c = 0; c < cols; c++) {
      const wx = -w * 0.36 + (cols === 1 ? 0 : (c / (cols - 1)) * (w * 0.72));
      if (Math.abs(wx) > doorWidth * 0.6) {
        const shopWin = createRecessedWindow(1.28, 1.95, MAT.decoWindow, MAT.warmWoodTrim || trimMat);
        shopWin.position.set(wx, 1.88, buildingDepth * 0.5 + 0.02);
        g.add(shopWin);
      }
      if (hasBalcony) {
        const upWin = createRecessedWindow(1.12, 1.38, MAT.decoWindow, MAT.warmWoodTrim || trimMat);
        upWin.position.set(wx, groundFloorH + 0.55, buildingDepth * 0.5 + 0.02);
        rg.add(upWin);
      }
    }

    if (hasTower) {
      const tower = new THREE.Mesh(new THREE.BoxGeometry(3.2, 4.0, 3.2), wallMat);
      tower.position.set(0, 0.3 + h + 2.0, buildingDepth * 0.15);
      const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.7, 2.0, 6), trimMat);
      spire.position.set(0, 0.3 + h + 4.9, buildingDepth * 0.15);
      rg.add(tower, spire);
    }

    addLocalCollider(x, z, rotY, 0, buildingDepth * 0.5 - 0.17, doorWidth, 0.34, 3.5);
    const entryPos = localToWorldXZ(x, z, rotY, 0, buildingDepth * 0.5 + 1.05);
    const exitPos = localToWorldXZ(x, z, rotY, 0, buildingDepth * 0.5 + 2.0);
    addFloatingDoorMarker(
      entryPos.x,
      entryPos.z,
      'enter_interior',
      `Tekan [E] untuk Masuk ${buildingTitle}`,
      false,
      markerColor,
      {
        interiorId,
        buildingName: buildingTitle,
        returnPos: { x: exitPos.x, y: 0.14, z: exitPos.z, rotY }
      },
      0.22
    );
  }

  // =====================================================================
  // 1. ZONA PUSAT (TENGAH PETA): Museum Asia Afrika, Butik Pasar Baru, Bank & Masjid Raya
  // =====================================================================
  createArtDecoBuilding({
    x: -18.5, z: 40.5, w: 15.0, h: 10.5, d: 10.5, rotY: Math.PI,
    wallMat: MAT.decoTerracotta || MAT.decoWhite, upperWallMat: MAT.decoCream,
    awningMat: MAT.awningRed || MAT.decoAwningRed, hasTower: true, doorWidth: 3.4,
    interiorId: 'museum', buildingTitle: 'Museum Asia Afrika', markerColor: 0xfacc15,
    signboard: {
      w: 8.2, h: 1.35, depth: 0.14,
      title: 'MUSEUM ASIA AFRIKA', subtitle: 'GEDUNG MERDEKA · ZONA PUSAT',
      bgColor: '#7f1d1d', accentColor: '#fde047'
    }
  });

  createArtDecoBuilding({
    x: 18.5, z: 40.5, w: 15.5, h: 9.8, d: 10.5, rotY: Math.PI,
    wallMat: MAT.decoMint || MAT.rukoCeramic, upperWallMat: MAT.decoWhite,
    awningMat: MAT.awningMint || MAT.pasarAccent, doorWidth: 3.6,
    interiorId: 'pasar_baru', buildingTitle: 'Butik Pasar Baru Fashion', markerColor: 0xf472b6,
    signboard: {
      w: 9.4, h: 1.35, depth: 0.14,
      title: 'BUTIK PASAR BARU FASHION', subtitle: 'TEKSTIL, HIJAB & DISTRO PRIANGAN',
      bgColor: '#831843', accentColor: '#fbcfe8'
    }
  });

  createArtDecoBuilding({
    x: 32.5, z: 40.5, w: 9.5, h: 8.5, d: 9.5, rotY: Math.PI,
    wallMat: MAT.decoSeaBlue || MAT.decoCream, upperWallMat: MAT.decoCream,
    awningMat: MAT.awningBlue || MAT.decoAwningBlue,
    interiorId: 'bank_keuangan', buildingTitle: 'Bank Priangan & Keuangan', markerColor: 0x38bdf8,
    signboard: {
      w: 6.2, h: 1.1, depth: 0.14,
      title: 'BANK PRIANGAN & KEUANGAN', subtitle: 'TELLER, ATM & RUANG BRANKAS',
      bgColor: '#1e3a8a', accentColor: '#93c5fd'
    }
  });

  // Masjid Raya Priangan Baru (Eksterior Ringan + Pintu Teleport Interior Y = -500)
  (function createMasjidRaya(x, z) {
    const w = 16;
    const d = 10;
    const h = 5.8;
    const shell = createHollowBoxShell({
      x, z, w, d, h, rotY: Math.PI / 2, baseY: 0.14,
      wallMat: MAT.decoWhite, floorMat: MAT.floorTile, roofMat: MAT.decoCream,
      doorWidth: 3.6, doorHeight: 3.2, camDist: 3.6, hideRoof: false
    });
    const g = shell.group;
    const rg = shell.roofGroup;

    addLayeredBuildingDetails(g, w, d, h, {
      plinthH: 0.52,
      pilasterMat: MAT.mosqueGold,
      lisplangMat: MAT.decoTrim,
      pipes: true,
      acCount: 0,
      doorWidth: 3.6,
      planters: true
    });

    const mDome = new THREE.Mesh(new THREE.SphereGeometry(4.0, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), MAT.mosqueDome);
    mDome.position.set(0, h + 0.3, 0);
    mDome.castShadow = true;
    const mDrum = new THREE.Mesh(new THREE.CylinderGeometry(4.15, 4.25, 0.72, 16), MAT.decoCream);
    mDrum.position.set(0, h + 0.55, 0);
    const mFinial = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.25, 1.8, 6), MAT.mosqueGold);
    mFinial.position.set(0, h + 4.8, 0);
    rg.add(mDrum, mDome, mFinial);

    [-5.2, 5.2].forEach((wx) => {
      const mWin = createRecessedWindow(1.35, 2.35, MAT.decoWindow, MAT.mosqueDome);
      mWin.position.set(wx, 2.5, d * 0.5 + 0.02);
      g.add(mWin);
    });

    [-9.2, 9.2].forEach((tx) => {
      const towerBase = new THREE.Mesh(new THREE.BoxGeometry(2.6, 15.5, 2.6), MAT.decoCream);
      towerBase.position.set(tx, 7.75, 2.2);
      towerBase.castShadow = true;
      towerBase.receiveShadow = true;
      const towerPlinth = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.75, 3.0), MAT.decoBase);
      towerPlinth.position.set(tx, 0.38, 2.2);
      const towerCornice = new THREE.Mesh(new THREE.BoxGeometry(3.05, 0.32, 3.05), MAT.mosqueGold);
      towerCornice.position.set(tx, 15.35, 2.2);
      const towerRoof = new THREE.Mesh(new THREE.ConeGeometry(1.8, 3.2, 8), MAT.mosqueDome);
      towerRoof.position.set(tx, 17.0, 2.2);
      towerRoof.castShadow = true;
      g.add(towerBase, towerPlinth, towerCornice, towerRoof);
      addLocalCollider(x, z, Math.PI / 2, tx, 2.2, 2.7, 2.7, 16);
    });
    const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(3.55, 3.15, 0.22), MAT.doorLeafWood);
    doorLeaf.position.set(0, 1.66, d * 0.5 - 0.17);
    const doorFrame = createFramedDoor(3.6, 3.2, MAT.mosqueGold);
    doorFrame.position.set(0, 0, d * 0.5 - 0.06);
    const masjidSign = createMountedSignboard(
      7.0, 1.15, 0.14,
      'MASJID RAYA PRIANGAN BARU', 'TEMPAT IBADAH & PUSAT UMAT', '#064e3b', '#fde047', false, false
    );
    masjidSign.position.set(0, 4.75, d * 0.5 + 0.26);
    g.add(doorLeaf, doorFrame, masjidSign);
    addLocalCollider(x, z, Math.PI / 2, 0, d * 0.5 - 0.17, 3.6, 0.34, 3.6);
    const entryPos = localToWorldXZ(x, z, Math.PI / 2, 0, d * 0.5 + 1.05);
    const exitPos = localToWorldXZ(x, z, Math.PI / 2, 0, d * 0.5 + 2.0);
    addFloatingDoorMarker(
      entryPos.x,
      entryPos.z,
      'enter_interior',
      'Tekan [E] untuk Masuk ke Masjid Raya Priangan Baru',
      false,
      0x22c55e,
      {
        interiorId: 'masjid_raya',
        buildingName: 'Masjid Raya Priangan Baru',
        returnPos: { x: exitPos.x, y: 0.14, z: exitPos.z, rotY: Math.PI / 2 }
      },
      0.22
    );
  })(-47.5, 17.5);

  // =====================================================================
  // 2. ZONA UTARA (MENGHADAP ALUN-ALUN — KAWASAN INSTANSI & LAYANAN PUBLIK)
  //    Kiri ke Kanan: Parkir Patroli (-41.5) | Polres (-26) | Balai Kota (0) | EMS (26) | Bengkel Resmi (49.5)
  // =====================================================================
  // 2A. Kantor Polres Priangan Baru (Eksterior Ringan + Pintu Masuk Interior Y=-500)
  (function createPolresBuilding(x, z) {
    const w = 16.0;
    const d = 10.5;
    const h = 5.0;
    const shell = createHollowBoxShell({
      x, z, w, d, h, rotY: 0, baseY: 0.14,
      wallMat: MAT.decoWhite, floorMat: MAT.floorTile, roofMat: MAT.polresBlue,
      doorWidth: 3.2, doorHeight: 3.0, camDist: 3.5, hideRoof: false
    });
    const g = shell.group;
    addLayeredBuildingDetails(g, w, d, h, {
      plinthH: 0.45,
      pilasterMat: MAT.polresBlue,
      lisplangMat: MAT.polresBlue,
      pipes: true,
      acCount: 2,
      doorWidth: 3.2,
      planters: true,
      awningWidth: 6.8,
      awningStrutsY: 3.05
    });
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.28, 2.0), MAT.polresBlue);
    canopy.position.set(0, 3.45, d * 0.5 + 0.95);
    canopy.castShadow = true;
    const steps = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.14, 1.5), MAT.sidewalkCurb);
    steps.position.set(0, 0.07, d * 0.5 + 0.75);
    steps.receiveShadow = true;
    const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(3.15, 2.95, 0.22), MAT.doorLeafGlass);
    doorLeaf.position.set(0, 1.56, d * 0.5 - 0.17);
    const doorFrame = createFramedDoor(3.2, 3.0, MAT.polresBlue);
    doorFrame.position.set(0, 0, d * 0.5 - 0.06);
    const badgePlate = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 0.12, 8), MAT.mosqueGold);
    badgePlate.rotation.x = Math.PI / 2;
    badgePlate.position.set(0, 4.95, d * 0.5 + 0.22);
    [-5.2, -3.2, 3.2, 5.2].forEach((wx) => {
      const win = createRecessedWindow(1.18, 1.68, MAT.decoWindow, MAT.decoTrim);
      win.position.set(wx, 2.0, d * 0.5 + 0.02);
      g.add(win);
    });
    const sign = createMountedSignboard(
      9.4, 1.35, 0.14,
      'POLRES PRIANGAN BARU', 'KEAMANAN, PATROLI & SEL TAHANAN', '#1e3a8a', '#facc15', false, false
    );
    sign.position.set(0, 4.3, d * 0.5 + 0.28);
    g.add(canopy, steps, doorLeaf, doorFrame, badgePlate, sign);
    addLocalCollider(x, z, 0, 0, d * 0.5 - 0.17, 3.2, 0.34, 3.5);
    addFloatingDoorMarker(
      x, z + d * 0.5 + 1.05,
      'enter_interior',
      'Tekan [E] untuk Masuk ke Kantor Polres & Ruang Tahanan',
      false,
      0x38bdf8,
      { interiorId: 'polres', returnPos: { x, y: 0.14, z: z + d * 0.5 + 1.9, rotY: 0 }, buildingName: 'Kantor Polres Priangan Baru' },
      0.22
    );
  })(-26.0, -43.5);

  // Area Parkir Patroli Polres (Sebelah kiri gedung Polres, x: -42.5, z: -42.0)
  (function createPatrolParkingLot(x, z) {
    const pg = new THREE.Group();
    const pad = new THREE.Mesh(new THREE.BoxGeometry(11.0, 0.04, 11.0), MAT.asphalt);
    pad.position.y = 0.02;
    pg.add(pad);
    [-3.4, 0, 3.4].forEach((lx) => {
      const line = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 7.6), MAT.roadLine);
      line.rotation.x = -Math.PI / 2;
      line.position.set(lx, 0.05, 0.4);
      pg.add(line);
    });
    const lotSign = createMountedSignboard(
      5.6, 0.9, 0.12,
      'PARKIR PATROLI POLRES', 'KHUSUS KENDARAAN DINAS POLISI', '#1e3a8a', '#93c5fd', false, false
    );
    const pL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.6, 0.14), MAT.poleIron);
    pL.position.set(-2.5, 1.3, -4.9);
    const pR = pL.clone();
    pR.position.x = 2.5;
    lotSign.position.set(0, 2.4, -4.9);
    pg.add(pL, pR, lotSign);
    addBoxCollider(x - 2.5, z - 4.9, 0.3, 0.3, 2.8);
    addBoxCollider(x + 2.5, z - 4.9, 0.3, 0.3, 2.8);

    // Mobil Patroli Polisi 3D Terparkir
    const car = new THREE.Group();
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.65, 4.2), MAT.decoWhite);
    chassis.position.y = 0.62;
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.24, 4.22), MAT.polresBlue);
    stripe.position.y = 0.64;
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.65, 2.1), MAT.polresBlue);
    cabin.position.set(0, 1.25, -0.1);
    const winFront = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.48, 2.14), MAT.carGlass);
    winFront.position.set(0, 1.25, -0.1);
    const barRed = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.18, 0.26), MAT.taillightGlow);
    barRed.position.set(-0.32, 1.66, 0.1);
    const barBlue = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.18, 0.26), MAT.atmScreen);
    barBlue.position.set(0.32, 1.66, 0.1);
    const wheelGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.22, 10);
    [[-0.95, 1.25], [0.95, 1.25], [-0.95, -1.25], [0.95, -1.25]].forEach(([wx, wz]) => {
      const w = new THREE.Mesh(wheelGeo, MAT.wheelDark);
      w.rotation.z = Math.PI / 2;
      w.position.set(wx, 0.36, wz);
      car.add(w);
    });
    car.add(chassis, stripe, cabin, winFront, barRed, barBlue);
    car.position.set(-1.6, 0.04, 0.4);
    pg.add(car);
    addBoxCollider(x - 1.6, z + 0.4, 2.2, 4.4, 1.9);

    pg.position.set(x, 0.14, z);
    worldGroup.add(pg);
  })(-42.5, -42.0);

  // 2B. BALAI KOTA PRIANGAN BARU (Eksterior Ringan + Pintu Masuk Interior Y=-500)
  (function createBalaiKota(x, z) {
    const w = 18.0;
    const d = 11.0;
    const h = 5.6;
    const shell = createHollowBoxShell({
      x, z, w, d, h, rotY: 0, baseY: 0.14,
      wallMat: MAT.decoWhite, floorMat: MAT.floorTile, roofMat: MAT.roofTerracotta,
      doorWidth: 3.6, doorHeight: 3.2, camDist: 3.6, hideRoof: false
    });
    const g = shell.group;
    const rg = shell.roofGroup;

    addLayeredBuildingDetails(g, w, d, h, {
      plinthH: 0.52,
      pilasterMat: MAT.decoTrim,
      lisplangMat: MAT.roofLisplang,
      pipes: true,
      acCount: 2,
      doorWidth: 3.6,
      planters: true
    });

    // Atap genteng limas bertingkat khas gedung pemerintahan Jawa Barat
    const balaiRoof = createHipRoofCap(w, d, MAT.roofTerracotta, 2.05);
    balaiRoof.position.y = h + 0.28;
    rg.add(balaiRoof);

    const steps = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.18, 2.0), MAT.sidewalk);
    steps.position.set(0, 0.09, d * 0.5 + 0.9);
    steps.receiveShadow = true;
    const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(3.55, 3.15, 0.22), MAT.doorLeafWood);
    doorLeaf.position.set(0, 1.66, d * 0.5 - 0.17);
    const doorFrame = createFramedDoor(3.6, 3.2, MAT.decoTrim);
    doorFrame.position.set(0, 0, d * 0.5 - 0.06);
    const porticoRoof = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.42, 2.4), MAT.decoCream);
    porticoRoof.position.set(0, 4.2, d * 0.5 + 1.0);
    porticoRoof.castShadow = true;
    const porticoTrim = new THREE.Mesh(new THREE.BoxGeometry(7.85, 0.18, 2.65), MAT.roofLisplang);
    porticoTrim.position.set(0, 4.44, d * 0.5 + 1.0);
    const pillarGeo = new THREE.CylinderGeometry(0.22, 0.26, 4.0, 10);
    [-3.0, -2.1, 2.1, 3.0].forEach((px) => {
      const pil = new THREE.Mesh(pillarGeo, MAT.decoWhite);
      pil.position.set(px, 2.1, d * 0.5 + 1.75);
      pil.castShadow = true;
      const pilCap = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.16, 0.62), MAT.decoTrim);
      pilCap.position.set(px, 3.98, d * 0.5 + 1.75);
      g.add(pil, pilCap);
    });
    [-6.4, -4.4, 4.4, 6.4].forEach((wx) => {
      const wLow = createRecessedWindow(1.18, 1.78, MAT.decoWindow, MAT.decoTrim);
      wLow.position.set(wx, 2.1, d * 0.5 + 0.02);
      g.add(wLow);
    });

    const tower = new THREE.Mesh(new THREE.BoxGeometry(3.4, 3.6, 3.4), MAT.decoWhite);
    tower.position.set(0, h + 3.0, 0.4);
    tower.castShadow = true;
    const cupola = new THREE.Mesh(new THREE.ConeGeometry(2.1, 2.0, 4), MAT.mosqueDome);
    cupola.rotation.y = Math.PI / 4;
    cupola.position.set(0, h + 5.75, 0.4);
    cupola.castShadow = true;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 3.6, 6), MAT.scooterChrome);
    pole.position.set(0, h + 7.6, 0.4);
    const flagRed = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.35, 0.05), MAT.taillightGlow);
    flagRed.position.set(0.55, h + 9.05, 0.4);
    const flagWhite = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.35, 0.05), MAT.cloud);
    flagWhite.position.set(0.55, h + 8.7, 0.4);
    const sign = createMountedSignboard(
      10.4, 1.45, 0.14,
      'BALAI KOTA PRIANGAN BARU', 'RUANG WALI KOTA & BURSA KERJA TERPADU', '#0f172a', '#fde047', false, false
    );
    sign.position.set(0, 5.2, d * 0.5 + 0.35);
    g.add(steps, doorLeaf, doorFrame, porticoRoof, porticoTrim, sign);
    rg.add(tower, cupola, pole, flagRed, flagWhite);
    addLocalCollider(x, z, 0, 0, d * 0.5 - 0.17, 3.6, 0.34, 3.6);
    addFloatingDoorMarker(
      x, z + d * 0.5 + 1.15,
      'enter_interior',
      'Tekan [E] untuk Masuk ke Balai Kota & Ruang Rapat Wali Kota',
      false,
      0xfacc15,
      { interiorId: 'balai_kota', returnPos: { x, y: 0.14, z: z + d * 0.5 + 2.1, rotY: 0 }, buildingName: 'Balai Kota Priangan Baru' },
      0.24
    );
  })(0.0, -44.5);

  // Papan & Loket Job Center / Bursa Kerja Terpadu (Di halaman depan Balai Kota, x: -13.5, z: -36.5)
  (function createJobCenterBoard(x, z) {
    const g = new THREE.Group();
    const base = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.26, 0.65), MAT.decoBase);
    base.position.y = 0.13;
    const pL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.6, 0.18), MAT.poleIron);
    pL.position.set(-2.05, 1.42, 0);
    const pR = pL.clone();
    pR.position.x = 2.05;
    const boardFace = createMountedSignboard(
      4.3, 1.5, 0.16,
      'JOB CENTER · BURSA KERJA', 'TEKAN [E] LAMAR PEKERJAAN / RESIGN', '#0f172a', '#facc15', false, true
    );
    boardFace.position.set(0, 2.05, 0);
    g.add(base, pL, pR, boardFace);
    g.position.set(x, 0.14, z);
    worldGroup.add(g);
    addBoxCollider(x, z, 4.6, 0.75, 2.9);
    addInteractionMarker(x, z + 1.5, 'job_center', 'Tekan [E] untuk Membuka Job Center / Bursa Kerja Terpadu', 0xffffff);
  })(-13.5, -36.5);

  // 2C. Puskesmas / Rumah Sakit EMS (Eksterior Ringan + Pintu Masuk Interior IGD Y=-500)
  (function createEmsHospital(x, z) {
    const w = 16.0;
    const d = 10.5;
    const h = 5.0;
    const shell = createHollowBoxShell({
      x, z, w, d, h, rotY: 0, baseY: 0.14,
      wallMat: MAT.decoWhite, floorMat: MAT.floorTile, roofMat: MAT.emsEmerald,
      doorWidth: 3.4, doorHeight: 3.0, camDist: 3.5, hideRoof: false
    });
    const g = shell.group;
    addLayeredBuildingDetails(g, w, d, h, {
      plinthH: 0.45,
      pilasterMat: MAT.emsEmerald,
      lisplangMat: MAT.emsEmerald,
      pipes: true,
      acCount: 2,
      acSide: -1,
      doorWidth: 3.4,
      planters: true,
      awningWidth: 7.2,
      awningStrutsY: 3.05
    });
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.26, 2.2), MAT.emsEmerald);
    canopy.position.set(0, 3.45, d * 0.5 + 1.0);
    canopy.castShadow = true;
    const steps = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.14, 1.5), MAT.sidewalkCurb);
    steps.position.set(0, 0.07, d * 0.5 + 0.75);
    steps.receiveShadow = true;
    const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(3.35, 2.95, 0.22), MAT.doorLeafGlass);
    doorLeaf.position.set(0, 1.56, d * 0.5 - 0.17);
    const doorFrame = createFramedDoor(3.4, 3.0, MAT.emsEmerald);
    doorFrame.position.set(0, 0, d * 0.5 - 0.06);
    // Lambang Palang Merah EMS di atas kanopi
    const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.38, 1.25, 0.16), MAT.taillightGlow);
    crossV.position.set(-5.8, 3.85, d * 0.5 + 0.18);
    const crossH = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.38, 0.16), MAT.taillightGlow);
    crossH.position.set(-5.8, 3.85, d * 0.5 + 0.18);
    [-4.8, -3.0, 3.0, 4.8].forEach((wx) => {
      const win = createRecessedWindow(1.18, 1.68, MAT.decoWindow, MAT.decoTrim);
      win.position.set(wx, 2.0, d * 0.5 + 0.02);
      g.add(win);
    });
    const sign = createMountedSignboard(
      9.6, 1.35, 0.14,
      'PUSKESMAS & RS EMS PRIANGAN', 'LAYANAN MEDIS & DARURAT 24 JAM', '#064e3b', '#6ee7b7', false, false
    );
    sign.position.set(0, 4.45, d * 0.5 + 0.28);
    g.add(canopy, steps, doorLeaf, doorFrame, crossV, crossH, sign);
    addLocalCollider(x, z, 0, 0, d * 0.5 - 0.17, 3.4, 0.34, 3.5);
    addFloatingDoorMarker(
      x, z + d * 0.5 + 1.05,
      'enter_interior',
      'Tekan [E] untuk Masuk ke Ruang IGD Rumah Sakit EMS',
      false,
      0x38bdf8,
      { interiorId: 'rumah_sakit', returnPos: { x, y: 0.14, z: z + d * 0.5 + 1.9, rotY: 0 }, buildingName: 'Puskesmas & RS EMS (IGD)' },
      0.22
    );
  })(26.0, -43.5);

  // 2D. Bengkel Resmi & Derek (PENGECUALIAN KHUSUS: Tetap Area Terbuka / Open-Bay Outdoor)
  (function createBengkelResmi(x, z) {
    const w = 13.0;
    const d = 10.5;
    const h = 4.6;
    const shell = createHollowBoxShell({
      x, z, w, d, h, rotY: 0, baseY: 0.14,
      wallMat: MAT.decoIvory, floorMat: MAT.sidewalkCurb, roofMat: MAT.bengkelOrange,
      doorWidth: 7.4, doorHeight: 3.5, camDist: 3.8
    });
    const g = shell.group;
    addLayeredBuildingDetails(g, w, d, h, {
      plinthH: 0.38,
      pilasterMat: MAT.bengkelOrange,
      lisplangMat: MAT.roofLisplang,
      pipes: true,
      acCount: 1,
      awningWidth: 11.6,
      awningStrutsY: 3.22
    });
    const awning = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.24, 2.1), MAT.bengkelOrange);
    awning.position.set(0, 3.65, d * 0.5 + 0.95);
    awning.rotation.x = 0.14;
    awning.castShadow = true;
    const sign = createMountedSignboard(
      9.4, 1.35, 0.14,
      'BENGKEL RESMI & DEREK KOTA', 'AREA TERBUKA · KENDARAAN LANGSUNG MASUK', '#7c2d12', '#fde047', false, false
    );
    sign.position.set(0, 4.45, d * 0.5 + 0.28);
    const tireGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.24, 10);
    const t1 = new THREE.Mesh(tireGeo, MAT.wheelDark);
    t1.position.set(-4.9, 0.22, d * 0.5 + 0.8);
    const t2 = t1.clone();
    t2.position.y = 0.48;
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.65, 8), MAT.coneOrange);
    cone.position.set(4.9, 0.33, d * 0.5 + 0.8);
    g.add(awning, sign, t1, t2, cone);

    const furnGroup = new THREE.Group();
    addFurnitureCeilingLamp(furnGroup, 0, h, 0);
    addFurnitureDeskChair(furnGroup, -3.5, 0.08, -2.8, 0, true);
    addLocalCollider(x, z, 0, -3.5, -2.8, 1.45, 0.9, 1.2);
    addFurnitureCounter(furnGroup, 3.2, 0.08, -1.6, -0.35, MAT.bengkelOrange);
    addLocalCollider(x, z, 0, 3.2, -1.6, 2.6, 0.85, 1.3);
    addFurnitureRack(furnGroup, 0.2, 0.08, -4.0, 0, MAT.bengkelOrange);
    addLocalCollider(x, z, 0, 0.2, -4.0, 2.15, 0.7, 1.9);
    g.add(furnGroup);
    registerInteriorCulling(furnGroup, x, z, 35);
  })(49.5, -43.5);

  // =====================================================================
  // 3. ZONA TIMUR (KAWASAN BISNIS, LOGISTIK & PENGEPUL): x = 56..104
  // =====================================================================
  // 3A. Warung, Minimarket & Kafe Priangan (Eksterior Ringan + Pintu Teleport Interior Y=-500)
  (function createWarungKafeBuilding(x, z) {
    const w = 12.0;
    const d = 9.0;
    const h = 4.3;
    const shell = createHollowBoxShell({
      x, z, w, d, h, rotY: 0, baseY: 0.14,
      wallMat: MAT.decoCream, floorMat: MAT.woodFloor, roofMat: MAT.roofTerracotta,
      doorWidth: 3.2, doorHeight: 2.9, camDist: 3.3, hideRoof: false
    });
    const g = shell.group;
    const rg = shell.roofGroup;
    addLayeredBuildingDetails(g, w, d, h, {
      plinthH: 0.42,
      plinthMat: MAT.rukoBrick,
      pilasterMat: MAT.decoTrim,
      lisplangMat: MAT.roofLisplang,
      pipes: true,
      acCount: 1,
      doorWidth: 3.2,
      planters: true,
      awningWidth: 10.8,
      awningStrutsY: 2.86
    });
    // Atap genteng limas khas warkop/minimarket Jawa Barat
    const warkopRoof = createHipRoofCap(w, d, MAT.roofTerracotta, 1.55);
    warkopRoof.position.y = h + 0.28;
    rg.add(warkopRoof);
    const awning = new THREE.Mesh(new THREE.BoxGeometry(11.0, 0.20, 2.25), MAT.awningTerracotta || MAT.decoAwningRed);
    awning.position.set(0, 3.26, d * 0.5 + 1.02);
    awning.rotation.x = 0.16;
    awning.castShadow = true;
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(11.0, 0.13, 0.16), MAT.warmWoodTrim || MAT.cartYellow);
    stripe.position.set(0, 3.06, d * 0.5 + 2.10);
    // Tiang kayu penyangga kanopi depan warkop
    const postGeo = new THREE.CylinderGeometry(0.065, 0.075, 2.96, 7);
    [-5.1, 5.1].forEach((px) => {
      const post = new THREE.Mesh(postGeo, MAT.warmWoodTrim || MAT.benchWood);
      post.position.set(px, 1.56, d * 0.5 + 1.98);
      post.castShadow = true;
      g.add(post);
    });
    // Lampu gantung bohlam hangat di bawah kanopi warkop
    const warkopBulbs = createStringBulbRow(10.2, 2.96, d * 0.5 + 1.88, 9);
    const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(3.15, 2.85, 0.22), MAT.doorLeafGlass);
    doorLeaf.position.set(0, 1.5, d * 0.5 - 0.17);
    const doorFrame = createFramedDoor(3.2, 2.9, MAT.warmWoodTrim || MAT.decoTrim);
    doorFrame.position.set(0, 0, d * 0.5 - 0.06);
    const sign = createMountedSignboard(
      9.2, 1.3, 0.14,
      'WARUNG & KAFE PRIANGAN', 'MINIMARKET, KOPI & POS PENGUSAHA', '#7c2d12', '#fde047', false, false
    );
    sign.position.set(0, 4.15, d * 0.5 + 0.28);
    // Bar counter kayu panjang + bangku/stool nongkrong luar di depan jendela
    const leftBar = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.92, 0.62), MAT.benchWood);
    leftBar.position.set(-3.8, 0.54, d * 0.5 + 0.62);
    leftBar.castShadow = true;
    leftBar.receiveShadow = true;
    const leftBarTop = new THREE.Mesh(new THREE.BoxGeometry(2.98, 0.08, 0.78), MAT.warmWoodTrim || MAT.roofLisplang);
    leftBarTop.position.set(-3.8, 1.02, d * 0.5 + 0.65);
    const rightBar = leftBar.clone();
    rightBar.position.set(3.8, 0.54, d * 0.5 + 0.62);
    const rightBarTop = leftBarTop.clone();
    rightBarTop.position.set(3.8, 1.02, d * 0.5 + 0.65);
    // Stool kayu bundar kecil di depan meja bar
    const stoolTopGeo = new THREE.CylinderGeometry(0.19, 0.19, 0.06, 8);
    const stoolLegGeo = new THREE.CylinderGeometry(0.035, 0.045, 0.58, 6);
    [-4.55, -3.75, -2.95, 2.95, 3.75, 4.55].forEach((sx) => {
      const seat = new THREE.Mesh(stoolTopGeo, MAT.benchWood);
      seat.position.set(sx, 0.66, d * 0.5 + 1.32);
      seat.castShadow = true;
      const leg = new THREE.Mesh(stoolLegGeo, MAT.poleIron);
      leg.position.set(sx, 0.36, d * 0.5 + 1.32);
      g.add(seat, leg);
    });
    [-3.8, 3.8].forEach((wx) => {
      const win = createRecessedWindow(1.85, 1.58, MAT.decoWindow, MAT.warmWoodTrim || MAT.decoTrim);
      win.position.set(wx, 1.92, d * 0.5 + 0.02);
      g.add(win);
    });
    g.add(createShrubPlanterBox(-5.3, 0.08, d * 0.5 + 0.55, 1.35, 0));
    g.add(createShrubPlanterBox(5.3, 0.08, d * 0.5 + 0.55, 1.35, 0));
    g.add(awning, stripe, warkopBulbs, doorLeaf, doorFrame, sign, leftBar, leftBarTop, rightBar, rightBarTop);
    addLocalCollider(x, z, 0, 0, d * 0.5 - 0.17, 3.2, 0.34, 3.4);
    addLocalCollider(x, z, 0, -3.8, d * 0.5 + 0.72, 2.9, 1.1, 1.3);
    addLocalCollider(x, z, 0, 3.8, d * 0.5 + 0.72, 2.9, 1.1, 1.3);

    addFloatingDoorMarker(
      x, z + d * 0.5 + 1.05,
      'enter_interior',
      'Tekan [E] untuk Masuk ke Warung, Minimarket & Kafe Priangan',
      false,
      0xfbbf24,
      { interiorId: 'warung_kafe', returnPos: { x, y: 0.14, z: z + d * 0.5 + 2.0, rotY: 0 }, buildingName: 'Warung & Kafe Priangan' },
      0.22
    );
    addInteractionMarker(
      x + 4.4, z + 6.4, 'warung',
      'Tekan [E] untuk Membeli Makanan & Perbekalan Warung Priangan',
      0xfbbf24, null, 0.165
    );
  })(64.5, -14.5);

  // 3B. Showroom Dealer Otomotif (Eksterior Ringan + Pintu Teleport Interior Y=-500)
  (function createShowroomDealer(x, z) {
    const w = 18.0;
    const d = 11.0;
    const h = 4.9;
    const shell = createHollowBoxShell({
      x, z, w, d, h, rotY: 0, baseY: 0.14,
      wallMat: MAT.decoWhite, floorMat: MAT.floorTile, roofMat: MAT.dealerAccent,
      doorWidth: 4.4, doorHeight: 3.1, camDist: 3.6, hideRoof: false
    });
    const g = shell.group;
    addLayeredBuildingDetails(g, w, d, h, {
      plinthH: 0.45,
      pilasterMat: MAT.dealerAccent,
      lisplangMat: MAT.dealerAccent,
      pipes: true,
      acCount: 2,
      doorWidth: 4.4,
      planters: true,
      awningWidth: 16.6,
      awningStrutsY: 3.18
    });
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(16.6, 0.28, 2.4), MAT.dealerAccent);
    canopy.position.set(0, 3.6, d * 0.5 + 1.1);
    canopy.castShadow = true;
    const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(4.35, 3.05, 0.22), MAT.doorLeafGlass);
    doorLeaf.position.set(0, 1.58, d * 0.5 - 0.17);
    const doorFrame = createFramedDoor(4.4, 3.1, MAT.dealerAccent);
    doorFrame.position.set(0, 0, d * 0.5 - 0.06);
    const sign = createMountedSignboard(
      11.6, 1.45, 0.16,
      'DEALER & SHOWROOM PRIANGAN', 'MOTOR, MOBIL, ANGKOT, VAN & SPORT', '#0c4a6e', '#7dd3fc', false, false
    );
    sign.position.set(0, 4.95, d * 0.5 + 0.34);
    [-6.6, -4.2, 4.2, 6.6].forEach((wx) => {
      const glass = createRecessedWindow(1.75, 2.35, MAT.decoWindow, MAT.dealerAccent);
      glass.position.set(wx, 1.78, d * 0.5 + 0.02);
      g.add(glass);
    });
    g.add(canopy, doorLeaf, doorFrame, sign);
    addLocalCollider(x, z, 0, 0, d * 0.5 - 0.17, 4.4, 0.34, 3.5);

    // Display pad Smooth Blocky di kiri & kanan halaman depan showroom (jalur pintu tetap lapang)
    const addDisplayPad = (px, pz) => {
      const pad = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.10, 4.7), MAT.decoBase);
      pad.position.set(px, 0.19, pz);
      const trim = new THREE.Mesh(new THREE.BoxGeometry(3.22, 0.05, 4.82), MAT.dealerAccent);
      trim.position.set(px, 0.165, pz);
      worldGroup.add(pad, trim);
    };
    addDisplayPad(82.4, -7.2);
    addDisplayPad(95.6, -7.2);

    addFloatingDoorMarker(
      x, z + d * 0.5 + 1.05,
      'enter_interior',
      'Tekan [E] untuk Masuk ke Showroom Dealer Otomotif',
      false,
      0x38bdf8,
      { interiorId: 'showroom_dealer', returnPos: { x, y: 0.14, z: z + d * 0.5 + 2.0, rotY: 0 }, buildingName: 'Showroom Dealer Otomotif' },
      0.22
    );
    addInteractionMarker(
      x, z + 8.3, 'vehicle',
      'Tekan [F] / [E] Membuka Dealer & Garasi Kendaraan [G]',
      0x38bdf8, null, 0.165
    );
  })(89.0, -15.5);

  // 3B2. Garasi Kota Priangan (Titik Spawn & Simpan Kendaraan Pribadi di Samping Timur Showroom)
  (function createGarasiKota(gx, gz) {
    const g = new THREE.Group();
    g.position.set(gx, 0.14, gz);
    worldGroup.add(g);

    // Lahan parkir beton rata Smooth Blocky dengan garis slot 1 & slot 2
    const pad = new THREE.Mesh(
      new THREE.BoxGeometry(10.2, 0.04, 9.6),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.9, metalness: 0.04 })
    );
    pad.position.set(0, 0.02, 0);
    pad.receiveShadow = true;
    g.add(pad);

    const lineMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.72, metalness: 0.05 });
    const bayBorderMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.6, metalness: 0.08 });
    [-4.85, 0.05, 4.85].forEach((lx) => {
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.02, 6.2), lineMat);
      stripe.position.set(lx, 0.05, 0.6);
      g.add(stripe);
    });
    const frontEdge = new THREE.Mesh(new THREE.BoxGeometry(10.2, 0.025, 0.22), bayBorderMat);
    frontEdge.position.set(0, 0.048, 4.68);
    g.add(frontEdge);

    // Stopper roda di ujung utara kedua slot parkir
    [-2.0, 2.1].forEach((sx) => {
      const stopBlock = new THREE.Mesh(
        new THREE.BoxGeometry(1.75, 0.14, 0.24),
        new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.85, metalness: 0.05 })
      );
      stopBlock.position.set(sx, 0.09, -2.85);
      stopBlock.castShadow = true;
      g.add(stopBlock);
    });

    // Dua tiang rangka + papan nama Garasi Kota Priangan di sisi utara (jalur keluar tetap terbuka lebar)
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55, metalness: 0.35 });
    [-3.95, 3.95].forEach((px) => {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.32, 3.85, 0.32), steelMat);
      pillar.position.set(px, 1.925, -4.5);
      pillar.castShadow = true;
      g.add(pillar);
      addBoxCollider(gx + px, gz - 4.5, 0.38, 0.38, 3.9);
    });
    const beam = new THREE.Mesh(new THREE.BoxGeometry(8.5, 0.24, 0.28), steelMat);
    beam.position.set(0, 3.72, -4.5);
    g.add(beam);

    const sign = createMountedSignboard(
      7.4, 1.15, 0.16,
      'GARASI KOTA PRIANGAN', 'AMBIL & SIMPAN KENDARAAN [F]', '#0369a1', '#e0f2fe', false, false
    );
    sign.position.set(0, 3.2, -4.34);
    g.add(sign);

    // Kios Terminal Garasi di sisi barat daya lahan (x=100.8, z=-8.5)
    const kx = 100.8;
    const kz = -8.5;
    const kioskBase = new THREE.Mesh(
      new THREE.BoxGeometry(1.05, 1.75, 0.65),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.6, metalness: 0.25 })
    );
    kioskBase.position.set(kx, 0.14 + 0.875, kz);
    kioskBase.castShadow = true;
    const kioskScreen = new THREE.Mesh(
      new THREE.BoxGeometry(0.76, 0.58, 0.06),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.65, roughness: 0.35 })
    );
    kioskScreen.position.set(kx, 0.14 + 1.26, kz + 0.34);
    const kioskCap = new THREE.Mesh(
      new THREE.BoxGeometry(1.25, 0.12, 0.85),
      new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.65 })
    );
    kioskCap.position.set(kx, 0.14 + 1.81, kz);
    worldGroup.add(kioskBase, kioskScreen, kioskCap);
    addBoxCollider(kx, kz, 1.1, 0.72, 1.9);

    addInteractionMarker(
      kx, kz + 1.05, 'garage',
      'Tekan [F] / [E] untuk Membuka Garasi Kota Priangan',
      0x0ea5e9, null, 0.165
    );
  })(105.5, -12.0);

  // 3B3. Papan Pengumuman Kota (Smooth Blocky — Alun-Alun & Dekat Showroom/Garasi)
  function createPapanPengumumanKota(x, z, rotY = 0) {
    const g = new THREE.Group();
    g.position.set(x, 0.14, z);
    g.rotation.y = rotY;
    worldGroup.add(g);

    const woodMat = new THREE.MeshStandardMaterial({ color: 0x5c3d2e, roughness: 0.88, metalness: 0.04 });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.65, metalness: 0.25 });
    const corkMat = new THREE.MeshStandardMaterial({ color: 0xd6b98c, roughness: 0.92, metalness: 0.02 });
    const roofMat = new THREE.MeshStandardMaterial({ color: 0x0c4a6e, roughness: 0.78, metalness: 0.08 });

    // Dua tiang penyangga kayu matte & dudukan kotak kecil
    [-1.18, 1.18].forEach((px) => {
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.34), trimMat);
      foot.position.set(px, 0.08, 0);
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.35, 0.18), woodMat);
      post.position.set(px, 1.24, 0);
      post.castShadow = true;
      g.add(foot, post);
    });

    // Bingkai papan & kanopi atap pelindung Smooth Blocky
    const backing = new THREE.Mesh(new THREE.BoxGeometry(2.55, 1.48, 0.16), woodMat);
    backing.position.set(0, 1.56, 0);
    backing.castShadow = true;
    const corkFront = new THREE.Mesh(new THREE.BoxGeometry(2.30, 1.22, 0.04), corkMat);
    corkFront.position.set(0, 1.56, 0.09);
    const corkBack = new THREE.Mesh(new THREE.BoxGeometry(2.30, 1.22, 0.04), corkMat);
    corkBack.position.set(0, 1.56, -0.09);

    const roof = new THREE.Mesh(new THREE.BoxGeometry(2.92, 0.14, 0.72), roofMat);
    roof.position.set(0, 2.46, 0);
    roof.castShadow = true;
    const roofTrim = new THREE.Mesh(new THREE.BoxGeometry(2.98, 0.05, 0.78), trimMat);
    roofTrim.position.set(0, 2.38, 0);

    // Papan judul atas
    const header = createMountedSignboard(
      2.36, 0.36, 0.08,
      'PAPAN PENGUMUMAN', 'INFO RESMI KOTA PRIANGAN', '#0c4a6e', '#fde047', false, false
    );
    header.position.set(0, 2.22, 0.11);

    g.add(backing, corkFront, corkBack, roof, roofTrim, header);

    // Poster tempel kertas warna-warni rapi di sisi depan & belakang
    const posters = [
      { px: -0.72, py: 1.72, pw: 0.56, ph: 0.44, col: 0xfef9c3, rot: -0.04 },
      { px: -0.02, py: 1.66, pw: 0.62, ph: 0.52, col: 0xe0f2fe, rot: 0.03 },
      { px: 0.72, py: 1.70, pw: 0.54, ph: 0.46, col: 0xfee2e2, rot: -0.02 },
      { px: -0.58, py: 1.20, pw: 0.68, ph: 0.38, col: 0xdcfce7, rot: 0.02 },
      { px: 0.34, py: 1.18, pw: 0.78, ph: 0.38, col: 0xffffff, rot: -0.03 }
    ];
    const pinMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.5 });
    const pinGeo = new THREE.BoxGeometry(0.05, 0.05, 0.04);
    posters.forEach((p) => {
      const sheetMat = new THREE.MeshStandardMaterial({ color: p.col, roughness: 0.92 });
      const sheet = new THREE.Mesh(new THREE.BoxGeometry(p.pw, p.ph, 0.025), sheetMat);
      sheet.position.set(p.px, p.py, 0.118);
      sheet.rotation.z = p.rot;
      const pin = new THREE.Mesh(pinGeo, pinMat);
      pin.position.set(p.px, p.py + p.ph * 0.36, 0.135);
      const backSheet = new THREE.Mesh(new THREE.BoxGeometry(p.pw, p.ph, 0.025), sheetMat);
      backSheet.position.set(-p.px, p.py, -0.118);
      backSheet.rotation.z = -p.rot;
      g.add(sheet, pin, backSheet);
    });

    const rotated = Math.abs(Math.sin(rotY)) > 0.7;
    addBoxCollider(x, z, rotated ? 0.55 : 2.65, rotated ? 2.65 : 0.55, 2.6);

    const mx = x + Math.sin(rotY) * 1.45;
    const mz = z + Math.cos(rotY) * 1.45;
    addInteractionMarker(
      mx, mz, 'noticeboard',
      'Tekan [F] untuk Baca Papan Pengumuman Kota',
      0xf59e0b, null, 0.165
    );
  }
  createPapanPengumumanKota(5.2, 16.5, 0);
  createPapanPengumumanKota(98.9, -10.8, 0);

  // 3C. Gudang Logistik & Kantor Ekspedisi Kota (Eksterior Ringan + Pintu Teleport Interior Y=-500)
  (function createGudangLogistik(x, z) {
    const w = 16.0;
    const d = 9.5;
    const h = 5.0;
    const shell = createHollowBoxShell({
      x, z, w, d, h, rotY: Math.PI, baseY: 0.14,
      wallMat: MAT.warehouseWall, floorMat: MAT.sidewalkCurb, roofMat: MAT.bengkelOrange,
      doorWidth: 4.4, doorHeight: 3.3, camDist: 3.6, hideRoof: false
    });
    const g = shell.group;
    addLayeredBuildingDetails(g, w, d, h, {
      plinthH: 0.42,
      pilasterMat: MAT.warehouseWall,
      lisplangMat: MAT.roofLisplang,
      pipes: true,
      acCount: 1,
      awningWidth: 14.0,
      awningStrutsY: 3.18
    });
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(14.0, 0.28, 2.2), MAT.bengkelOrange);
    canopy.position.set(0, 3.6, d * 0.5 + 1.0);
    canopy.castShadow = true;
    const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(4.35, 3.25, 0.22), MAT.doorLeafWood);
    doorLeaf.position.set(0, 1.68, d * 0.5 - 0.17);
    const doorFrame = createFramedDoor(4.4, 3.3, MAT.bengkelOrange);
    doorFrame.position.set(0, 0, d * 0.5 - 0.06);
    const sign = createMountedSignboard(
      10.2, 1.35, 0.14,
      'GUDANG LOGISTIK & EKSPEDISI', 'KANTOR TUGAS & KARGO SOPIR', '#1e293b', '#f97316', false, false
    );
    sign.position.set(0, 4.65, d * 0.5 + 0.3);
    const c1 = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.9, 1.0), MAT.boxCardboard);
    c1.position.set(-5.0, 0.45, d * 0.5 + 0.9);
    const c2 = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.75, 0.9), MAT.boxCardboard);
    c2.position.set(-5.0, 1.28, d * 0.5 + 0.9);
    const c3 = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.85, 1.0), MAT.boxCardboard);
    c3.position.set(5.2, 0.42, d * 0.5 + 0.9);
    g.add(canopy, doorLeaf, doorFrame, sign, c1, c2, c3);
    addLocalCollider(x, z, Math.PI, 0, d * 0.5 - 0.17, 4.4, 0.34, 3.6);

    const entryPos = localToWorldXZ(x, z, Math.PI, 0, d * 0.5 + 1.05);
    const exitPos = localToWorldXZ(x, z, Math.PI, 0, d * 0.5 + 2.0);
    addFloatingDoorMarker(
      entryPos.x,
      entryPos.z,
      'enter_interior',
      'Tekan [E] untuk Masuk ke Kantor Logistik & Ekspedisi',
      false,
      0xf97316,
      { interiorId: 'gudang_logistik', returnPos: { x: exitPos.x, y: 0.14, z: exitPos.z, rotY: Math.PI }, buildingName: 'Kantor Logistik & Ekspedisi' },
      0.22
    );
  })(66.5, 13.0);

  // 3D. Pos Pengepul Hasil Alam (Eksterior Ringan + Pintu Teleport Interior Y=-500)
  (function createPosPengepul(x, z) {
    const w = 14.0;
    const d = 9.5;
    const h = 4.4;
    const shell = createHollowBoxShell({
      x, z, w, d, h, rotY: Math.PI, baseY: 0.14,
      wallMat: MAT.decoIvory, floorMat: MAT.woodFloor, roofMat: MAT.roofOchre,
      doorWidth: 3.6, doorHeight: 3.0, camDist: 3.4, hideRoof: false
    });
    const g = shell.group;
    const rg = shell.roofGroup;
    addLayeredBuildingDetails(g, w, d, h, {
      plinthH: 0.42,
      plinthMat: MAT.rukoBrick,
      pilasterMat: MAT.decoTrim,
      lisplangMat: MAT.roofLisplang,
      pipes: true,
      acCount: 1,
      doorWidth: 3.6,
      planters: true,
      awningWidth: 12.2,
      awningStrutsY: 2.90
    });
    const pengepulRoof = createHipRoofCap(w, d, MAT.roofOchre, 1.55);
    pengepulRoof.position.y = h + 0.28;
    rg.add(pengepulRoof);
    const awning = new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.24, 2.0), MAT.roofOchre);
    awning.position.set(0, 3.3, d * 0.5 + 0.9);
    awning.castShadow = true;
    const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(3.55, 2.95, 0.22), MAT.doorLeafWood);
    doorLeaf.position.set(0, 1.54, d * 0.5 - 0.17);
    const doorFrame = createFramedDoor(3.6, 3.0, MAT.decoTrim);
    doorFrame.position.set(0, 0, d * 0.5 - 0.06);
    const sign = createMountedSignboard(
      9.6, 1.3, 0.14,
      'POS PENGEPUL HASIL ALAM', 'JUAL IKAN DANAU & BIJIH TAMBANG', '#713f12', '#fde047', false, false
    );
    sign.position.set(0, 4.15, d * 0.5 + 0.28);
    const fishCrate = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.75, 0.9), MAT.dealerAccent);
    fishCrate.position.set(-4.2, 0.38, d * 0.5 + 0.85);
    const oreBin = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.75, 0.9), MAT.quarryRock);
    oreBin.position.set(4.2, 0.38, d * 0.5 + 0.85);
    const oreNugget = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 0), MAT.oreGoldGlow);
    oreNugget.position.set(4.2, 0.88, d * 0.5 + 0.85);
    g.add(awning, doorLeaf, doorFrame, sign, fishCrate, oreBin, oreNugget);
    addLocalCollider(x, z, Math.PI, 0, d * 0.5 - 0.17, 3.6, 0.34, 3.5);

    const entryPos = localToWorldXZ(x, z, Math.PI, 0, d * 0.5 + 1.05);
    const exitPos = localToWorldXZ(x, z, Math.PI, 0, d * 0.5 + 2.0);
    addFloatingDoorMarker(
      entryPos.x,
      entryPos.z,
      'enter_interior',
      'Tekan [E] untuk Masuk ke Pos Pengepul Hasil Alam',
      false,
      0xf59e0b,
      { interiorId: 'pos_pengepul', returnPos: { x: exitPos.x, y: 0.14, z: exitPos.z, rotY: Math.PI }, buildingName: 'Pos Pengepul Hasil Alam' },
      0.22
    );
    addInteractionMarker(
      x + 4.0, z - 6.2, 'pengepul',
      'Tekan [E] untuk Menjual Hasil Ikan & Tambang ke Pengepul',
      0xf59e0b, null, 0.165
    );
  })(91.5, 13.0);

  // =====================================================================
  // 4. ZONA SELATAN & BARAT (DANAU PEMANCINGAN, BUKIT TAMBANG & GANG PENADAH)
  // =====================================================================
  // 4A. Danau Pemancingan Low-Poly + Dermaga Kayu (Zona Barat, cx: -84.0, cz: 24.0)
  (function createFishingLake(x, z) {
    const lg = new THREE.Group();
    // Lantai tepian berbatu & pasir (top y = 0.14)
    const shoreOuter = new THREE.Mesh(new THREE.BoxGeometry(34.0, 0.16, 28.0), MAT.lakeShore);
    shoreOuter.position.y = 0.06;
    // Cekungan air biru low-poly (y = 0.12)
    const waterMain = new THREE.Mesh(new THREE.BoxGeometry(27.0, 0.10, 21.0), MAT.lakeWater);
    waterMain.position.set(-1.5, 0.10, 0);
    const waterExt = new THREE.Mesh(new THREE.CylinderGeometry(8.5, 8.5, 0.10, 8), MAT.lakeWater);
    waterExt.position.set(-8.5, 0.10, 4.0);
    lg.add(shoreOuter, waterMain, waterExt);

    // Dermaga kayu menjorok ke Danau (x: -73.5..-64.5, z: 22..26, walkable y = 0.28)
    const pierDeck = new THREE.Mesh(new THREE.BoxGeometry(9.0, 0.14, 4.0), MAT.benchWood);
    pierDeck.position.set(15.0, 0.21, 0);
    [11.2, 14.5, 17.8].forEach((px) => {
      [-1.7, 1.7].forEach((pz) => {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.72, 6), MAT.woodFurniture);
        post.position.set(px, 0.36, pz);
        lg.add(post);
      });
    });
    const lakeSign = createMountedSignboard(
      6.8, 1.1, 0.14,
      'DANAU PEMANCINGAN PRIANGAN', 'SPOT FISHING · SIMPAN IKAN KE TAS', '#0c4a6e', '#7dd3fc', false, true
    );
    const sPL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.5, 0.16), MAT.poleIron);
    sPL.position.set(18.5, 1.25, -3.2);
    const sPR = sPL.clone();
    sPR.position.z = 3.2;
    lakeSign.rotation.y = Math.PI / 2;
    lakeSign.position.set(18.5, 2.25, 0);
    lg.add(sPL, sPR); // wait - let's orient sign facing road (+X) cleanly above edge
    sPL.position.set(18.2, 1.25, -5.8);
    sPR.position.set(18.2, 1.25, -2.0);
    lakeSign.position.set(18.2, 2.25, -3.9);
    lg.add(pierDeck, lakeSign);

    // Batu tepi danau low-poly
    [[-14, -10], [-14, 10], [-4, -11.5], [8, 11.5], [-15, 2]].forEach(([rx, rz], idx) => {
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(1.4 + (idx % 2) * 0.5, 0), MAT.quarryRock);
      rock.position.set(rx, 0.7, rz);
      lg.add(rock);
      addBoxCollider(x + rx, z + rz, 2.4, 2.4, 2.0);
    });

    lg.position.set(x, 0.0, z);
    worldGroup.add(lg);

    // Dermaga walkable + kolider air bagian dalam agar pemain tidak jatuh di tengah kolam
    addWalkableFloor(x + 10.5, x + 19.5, z - 2.0, z + 2.0, 0.28);
    addBoxCollider(x - 4.0, z, 21.0, 18.0, 2.5);
    addBoxCollider(x + 18.2, z - 3.9, 0.4, 4.2, 2.8);
  })(-84.0, 24.0);

  // 4B. Bukit Tambang Batu & Bijih Mineral (Zona Barat-Selatan, cx: -84.0, cz: 61.0)
  (function createMiningQuarry(x, z) {
    const qg = new THREE.Group();
    const dirtPad = new THREE.Mesh(new THREE.BoxGeometry(36.0, 0.14, 26.0), MAT.quarryDirt);
    dirtPad.position.y = 0.07;
    qg.add(dirtPad);

    // Bukit batu & tebing tambang bertingkat di sisi Barat (-16..-4)
    const rockClusters = [
      { lx: -12.0, lz: -5.5, r: 5.8, h: 8.5, coll: 7.5 },
      { lx: -12.5, lz: 4.5, r: 6.2, h: 9.2, coll: 8.0 },
      { lx: -5.5, lz: -8.5, r: 4.2, h: 5.8, coll: 5.4 },
      { lx: -5.5, lz: 8.5, r: 4.5, h: 6.0, coll: 5.6 },
      { lx: -4.2, lz: 0.0, r: 3.6, h: 4.8, coll: 4.4 }
    ];
    rockClusters.forEach((rc) => {
      const mound = new THREE.Mesh(new THREE.ConeGeometry(rc.r, rc.h, 6), MAT.quarryRock);
      mound.position.set(rc.lx, rc.h * 0.48, rc.lz);
      qg.add(mound);
      addBoxCollider(x + rc.lx, z + rc.lz, rc.coll, rc.coll, rc.h);
    });

    // Urat Emas & Bijih Besi Berkilau di sisi galian (-1.5..+3.5)
    [
      { lx: -1.2, lz: -4.2, mat: MAT.oreGoldGlow },
      { lx: -1.5, lz: 0.4, mat: MAT.oreCyanGlow },
      { lx: -0.8, lz: 4.8, mat: MAT.oreGoldGlow }
    ].forEach((ore) => {
      const boulder = new THREE.Mesh(new THREE.DodecahedronGeometry(1.15, 0), MAT.quarryRock);
      boulder.position.set(ore.lx, 0.72, ore.lz);
      const vein = new THREE.Mesh(new THREE.DodecahedronGeometry(0.55, 0), ore.mat);
      vein.position.set(ore.lx + 0.55, 0.85, ore.lz);
      qg.add(boulder, vein);
      addBoxCollider(x + ore.lx, z + ore.lz, 2.0, 2.0, 1.8);
    });

    // Kereta tambang & papan nama BUKIT TAMBANG BATU
    const cartBox = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.85, 1.1), MAT.warehouseWall);
    cartBox.position.set(8.5, 0.65, -4.5);
    const quarrySign = createMountedSignboard(
      6.8, 1.1, 0.14,
      'BUKIT TAMBANG BATU', 'GALIAN BATU, BESI & BIJIH EMAS', '#451a03', '#facc15', false, true
    );
    const qPL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.5, 0.16), MAT.poleIron);
    qPL.position.set(15.5, 1.25, -7.2);
    const qPR = qPL.clone();
    qPR.position.z = -3.4;
    quarrySign.rotation.y = Math.PI / 2;
    quarrySign.position.set(15.5, 2.25, -5.3);
    qg.add(cartBox, qPL, qPR, quarrySign);
    addBoxCollider(x + 8.5, z - 4.5, 1.8, 1.3, 1.4);
    addBoxCollider(x + 15.5, z - 5.3, 0.4, 4.2, 2.8);

    qg.position.set(x, 0.0, z);
    worldGroup.add(qg);
  })(-84.0, 61.0);

  // 4C. Gang Belakang / Area Penadah (Chop Shop) — Eksterior Ringan + Pintu Teleport Interior Y=-500
  (function createChopShop(x, z) {
    const w = 13.5;
    const d = 8.5;
    const h = 4.1;
    const shell = createHollowBoxShell({
      x, z, w, d, h, rotY: 0, baseY: 0.14,
      wallMat: MAT.chopShopBrick, floorMat: MAT.asphalt, roofMat: MAT.warehouseWall,
      doorWidth: 3.8, doorHeight: 2.9, camDist: 3.3, hideRoof: false
    });
    const g = shell.group;
    addLayeredBuildingDetails(g, w, d, h, {
      plinthH: 0.40,
      pilasterMat: MAT.warehouseWall,
      lisplangMat: MAT.roofLisplang,
      pipes: true,
      acCount: 1,
      awningWidth: 12.0,
      awningStrutsY: 2.82
    });
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(12.0, 0.2, 1.8), MAT.warehouseWall);
    canopy.position.set(0, 3.2, d * 0.5 + 0.8);
    canopy.rotation.x = 0.15;
    canopy.castShadow = true;
    const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(3.75, 2.85, 0.22), MAT.warehouseWall);
    doorLeaf.position.set(0, 1.48, d * 0.5 - 0.17);
    const doorFrame = createFramedDoor(3.8, 2.9, MAT.warehouseWall);
    doorFrame.position.set(0, 0, d * 0.5 - 0.06);
    const sign = createMountedSignboard(
      8.6, 1.2, 0.14,
      'GANG PENADAH · CHOP SHOP', 'MARKAS KRIMINAL & TADAH KENDARAAN', '#450a0a', '#fca5a5', false, false
    );
    sign.position.set(0, 3.95, d * 0.5 + 0.26);
    const drumGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.95, 8);
    const d1 = new THREE.Mesh(drumGeo, MAT.decoAwningRed);
    d1.position.set(-5.2, 0.48, d * 0.5 + 0.8);
    const d2 = new THREE.Mesh(drumGeo, MAT.warehouseWall);
    d2.position.set(-4.3, 0.48, d * 0.5 + 0.8);
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.26, 10), MAT.wheelDark);
    tire.position.set(5.1, 0.14, d * 0.5 + 0.85);
    g.add(canopy, doorLeaf, doorFrame, sign, d1, d2, tire);
    addLocalCollider(x, z, 0, -4.75, d * 0.5 + 0.8, 1.7, 0.9, 1.2);
    addLocalCollider(x, z, 0, 0, d * 0.5 - 0.17, 3.8, 0.34, 3.4);

    addFloatingDoorMarker(
      x, z + d * 0.5 + 1.05,
      'enter_interior',
      'Tekan [E] untuk Masuk ke Markas Gang Penadah & Chop Shop',
      false,
      0xef4444,
      { interiorId: 'chop_shop', returnPos: { x, y: 0.14, z: z + d * 0.5 + 1.9, rotY: 0 }, buildingName: 'Markas Penadah & Chop Shop' },
      0.22
    );
    addInteractionMarker(
      x, z + 10.0, 'black_market',
      'Tekan [E] Masuk Pasar Gelap Penadah (Butuh Reputasi Jalanan >= 10)',
      0xa855f7, null, 0.165
    );
  })(-22.0, 59.5);

  // Motor Pelanggan Bengkel (dideklarasikan di scope global modul di atas buildEnvironment)

  // =====================================================================
  // 3. GAPURA MASUK PERUMAHAN GRIYA PRIANGAN (ZONA HUNIAN SELATAN)
  // =====================================================================
  // Gapura Utama "PERUMAHAN GRIYA PRIANGAN" di mulut jalan masuk komplek (x = 0, z = 79.5)
  (function createGriyaPrianganGate(x, z) {
    const gg = new THREE.Group();
    const pillarGeo = new THREE.BoxGeometry(1.15, 5.75, 1.15);
    const baseGeo = new THREE.BoxGeometry(1.55, 0.65, 1.55);
    const capGeo = new THREE.BoxGeometry(1.4, 0.25, 1.4);

    const pillarL = new THREE.Mesh(pillarGeo, MAT.decoWhite);
    pillarL.position.set(-6.1, 2.875, 0);
    const pillarR = new THREE.Mesh(pillarGeo, MAT.decoWhite);
    pillarR.position.set(6.1, 2.875, 0);

    const baseL = new THREE.Mesh(baseGeo, MAT.decoBase);
    baseL.position.set(-6.1, 0.325, 0);
    const baseR = new THREE.Mesh(baseGeo, MAT.decoBase);
    baseR.position.set(6.1, 0.325, 0);

    const capL = new THREE.Mesh(capGeo, MAT.decoTrim);
    capL.position.set(-6.1, 5.8, 0);
    const capR = new THREE.Mesh(capGeo, MAT.decoTrim);
    capR.position.set(6.1, 5.8, 0);

    // Balok penghubung (palang atas) melintang tepat di puncak kedua pilar (y = 6.0m)
    const beam = new THREE.Mesh(new THREE.BoxGeometry(13.8, 1.12, 1.0), MAT.roofTerracotta);
    beam.position.set(0, 6.0, 0);
    const trimTop = new THREE.Mesh(new THREE.BoxGeometry(14.1, 0.2, 1.16), MAT.cartYellow);
    trimTop.position.set(0, 6.64, 0);

    // Papan nama menempel rapi di sisi depan (-Z, menghadap Alun-Alun / arah kedatangan) & sisi dalam (+Z)
    const signFront = createMountedSignboard(
      11.4, 0.96, 0.08,
      'PERUMAHAN GRIYA PRIANGAN', 'KLASTER HUNIAN WARGA KOTA PRIANGAN BARU', '#14532d', '#fde047', false, false
    );
    signFront.rotation.y = Math.PI;
    signFront.position.set(0, 6.0, -0.55);

    const signBack = createMountedSignboard(
      11.4, 0.96, 0.08,
      'PERUMAHAN GRIYA PRIANGAN', 'SELAMAT JALAN · KOTA PRIANGAN BARU', '#14532d', '#fde047', false, false
    );
    signBack.position.set(0, 6.0, 0.55);

    gg.add(pillarL, pillarR, baseL, baseR, capL, capR, beam, trimTop, signFront, signBack);
    gg.position.set(x, 0.0, z);
    worldGroup.add(gg);
    addBoxCollider(x - 6.1, z, 1.5, 1.5, 6.5);
    addBoxCollider(x + 6.1, z, 1.5, 1.5, 6.5);
  })(0.0, 79.5);

  // Seluruh unit rumah klaster (Blok A, B, C...) dirender dinamis di rebuildDynamicWorld()
  // dengan shared HOUSE_GEO, jalan komplek 11m di tengah, & sinkronisasi Firebase houses.

  // H. Gerobak Kaki Lima Khas Priangan Baru
  function createGerobak(x, z, rotY, primaryMat, accentMat, withShopMarker = true, signTitle = null) {
    const g = new THREE.Group();
    const bodyLower = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.85, 0.95), primaryMat);
    bodyLower.position.y = 0.65;
    g.add(bodyLower);

    const wheelGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.1, 10);
    [-0.72, 0.72].forEach((wx) => {
      [-0.48, 0.48].forEach((wz) => {
        const wheel = new THREE.Mesh(wheelGeo, MAT.wheelDark);
        wheel.rotation.x = Math.PI / 2;
        wheel.position.set(wx, 0.24, wz);
        g.add(wheel);
      });
    });

    const counter = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.1, 1.05), accentMat);
    counter.position.y = 1.1;
    const showcase = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.65, 0.84), MAT.cartGlass);
    showcase.position.set(-0.35, 1.48, 0);
    const frameTop = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.12, 0.98), accentMat);
    frameTop.position.y = 2.28;
    g.add(counter, showcase, frameTop);

    const postGeo = new THREE.BoxGeometry(0.08, 1.15, 0.08);
    [[-0.9, -0.42], [0.9, -0.42], [-0.9, 0.42], [0.9, 0.42]].forEach(([px, pz]) => {
      const post = new THREE.Mesh(postGeo, accentMat);
      post.position.set(px, 1.72, pz);
      g.add(post);
    });

    const roof = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.08, 1.3), primaryMat);
    roof.position.y = 2.4;
    roof.rotation.x = 0.1;
    g.add(roof);

    if (signTitle) {
      const cartSign = createMountedSignboard(
        2.1, 0.46, 0.10,
        signTitle, 'POS KERJA BARISTA', '#713f12', '#fde047', false, false
      );
      cartSign.position.set(0, 2.72, 0.56);
      g.add(cartSign);
    }

    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.22, 0.35, 10), MAT.cartSteel);
    pot.position.set(0.55, 1.32, 0);
    const stool = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.38, 0.34), MAT.cartWood);
    stool.position.set(0, 0.19, 0.95);
    g.add(pot, stool);

    g.position.set(x, 0.14, z);
    g.rotation.y = rotY;
    worldGroup.add(g);

    const rotated = Math.abs(Math.sin(rotY)) > 0.7;
    addBoxCollider(x, z, rotated ? 1.5 : 2.3, rotated ? 2.3 : 1.5, 2.5);

    if (withShopMarker) {
      const markerDist = 1.65;
      const mx = x + Math.sin(rotY) * markerDist;
      const mz = z + Math.cos(rotY) * markerDist;
      addInteractionMarker(mx, mz, 'cart', 'Tekan [E] untuk Membeli Jajanan Priangan Baru');
    }
  }

  createGerobak(-31.0, 33.5, Math.PI, MAT.cartBlue, MAT.cartYellow);
  createGerobak(-21.5, 17.5, 0, MAT.cartYellow, MAT.cartBlue);
  createGerobak(20.5, -17.5, Math.PI, MAT.cartBlue, MAT.cartYellow);

  // H2. Mesin ATM (Publik di 4 Zona — Target Bank & Aksi Kriminal)
  function createAtmMachine(x, z, rotY) {
    const g = new THREE.Group();
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.14, 0.95), MAT.atmTrim);
    plinth.position.y = 0.07;
    const cabinet = new THREE.Mesh(new THREE.BoxGeometry(0.92, 1.95, 0.78), MAT.atmBody);
    cabinet.position.y = 1.11;
    const bezel = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.05, 0.1), MAT.atmTrim);
    bezel.position.set(0, 1.25, 0.37);
    const screen = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.42, 0.04), MAT.atmScreen);
    screen.position.set(0, 1.44, 0.42);
    const keypad = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.12, 0.24), MAT.wheelDark);
    keypad.position.set(0, 0.96, 0.42);
    const topSign = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.28, 0.86), MAT.atmTrim);
    topSign.position.y = 2.22;
    g.add(plinth, cabinet, bezel, screen, keypad, topSign);
    g.position.set(x, 0.14, z);
    g.rotation.y = rotY;
    worldGroup.add(g);
    addBoxCollider(x, z, 1.1, 1.0, 2.4);

    const mx = x + Math.sin(rotY) * 1.45;
    const mz = z + Math.cos(rotY) * 1.45;
    addInteractionMarker(mx, mz, 'atm', 'Tekan [E] untuk Menggunakan Mesin ATM');
  }
  createAtmMachine(-9.5, 32.8, Math.PI);
  createAtmMachine(9.5, 32.8, Math.PI);
  createAtmMachine(-12.5, -42.5, 0);
  createAtmMachine(56.5, -8.5, 0);

  // Pos Pangkalan Taksi & Pers + Pos Kurir Makanan & Kebersihan di Trotoar Alun-Alun
  (function createTaxiJournalistStand(x, z) {
    const g = new THREE.Group();
    const postL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.5, 0.14), MAT.poleIron);
    postL.position.set(-1.6, 1.25, 0);
    const postR = postL.clone();
    postR.position.x = 1.6;
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.18, 1.5), MAT.grassMain);
    canopy.position.set(0, 2.5, 0);
    const taxiBeacon = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.28, 0.44), MAT.cartYellow);
    taxiBeacon.position.set(0, 2.75, 0);
    const bench = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.44, 0.65), MAT.benchWood);
    bench.position.set(0, 0.22, 0.08);
    const sign = createMountedSignboard(
      3.4, 0.78, 0.12,
      'PANGKALAN TAKSI & PERS', 'ALUN-ALUN · JURNALIS KOTA', '#14532d', '#fde047', false, false
    );
    sign.position.set(0, 2.1, 0.26);
    g.add(postL, postR, canopy, taxiBeacon, bench, sign);
    g.position.set(x, 0.14, z);
    worldGroup.add(g);
    addBoxCollider(x, z, 3.6, 1.2, 2.9);
  })(15.0, 16.4);

  (function createCourierCleanStation(x, z) {
    const g = new THREE.Group();
    const bin1 = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.28, 0.85, 8), MAT.grassMain);
    bin1.position.set(-0.65, 0.425, 0);
    const bin2 = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.28, 0.85, 8), MAT.cartYellow);
    bin2.position.set(0.15, 0.425, 0);
    const crate = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.68, 0.72), MAT.boxCardboard);
    crate.position.set(1.05, 0.34, 0);
    const pole = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.25, 0.14), MAT.poleIron);
    pole.position.set(0, 1.12, -0.35);
    const sign = createMountedSignboard(
      3.2, 0.76, 0.12,
      'POS KURIR & KEBERSIHAN', 'ALUN-ALUN PRIANGAN BARU', '#365314', '#bef264', false, false
    );
    sign.position.set(0, 2.08, -0.18);
    g.add(bin1, bin2, crate, pole, sign);
    g.position.set(x, 0.14, z);
    worldGroup.add(g);
    addBoxCollider(x, z, 2.6, 0.95, 2.4);
  })(-14.0, 16.4);

  JOB_CONFIG.forEach((job) => {
    addInteractionMarker(
      job.station.x,
      job.station.z,
      'job_pos',
      job.station.label,
      job.markerColor,
      { jobId: job.id },
      job.station.y ?? 0.165
    );
  });

  // Loket Layanan Mandiri (Self-Service 2x Harga saat Pegawai Instansi Offline)
  function createSelfServiceKiosk(x, z, rotY, kioskId, titleText, subText, markerLabel, accentHex = 0x38bdf8) {
    const kg = new THREE.Group();
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.12, 0.65), MAT.decoBase);
    base.position.y = 0.06;
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.38, 0.44), MAT.cartSteel);
    body.position.y = 0.81;
    const screen = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.42, 0.05), MAT.dishubBlue);
    screen.position.set(0, 1.12, 0.22);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.1, 0.56), MAT.cartYellow);
    cap.position.y = 1.54;
    const miniSign = createMountedSignboard(
      1.45, 0.38, 0.08,
      titleText, subText, '#0f172a', '#fde047', false, false
    );
    miniSign.position.set(0, 1.86, 0.05);
    kg.add(base, body, screen, cap, miniSign);
    kg.position.set(x, 0.14, z);
    kg.rotation.y = rotY;
    worldGroup.add(kg);
    addBoxCollider(x, z, 0.9, 0.65, 1.9);
    const front = localToWorldXZ(x, z, rotY, 0, 1.15);
    addInteractionMarker(front.x, front.z, 'self_service_kiosk', markerLabel, accentHex, { kioskId }, 0.165);
  }

  createSelfServiceKiosk(
    32.5, -36.5, 0, 'dinkes',
    'LOKET MANDIRI EMS', 'LAYANAN MEDIS (2X)',
    'Tekan [E] untuk Loket Layanan Mandiri Puskesmas & EMS', 0x10b981
  );
  createSelfServiceKiosk(
    -32.5, -36.5, 0, 'keamanan',
    'LOKET MANDIRI POLRES', 'IZIN KERAMAIAN (2X)',
    'Tekan [E] untuk Loket Layanan Mandiri Polres', 0x3b82f6
  );
  createSelfServiceKiosk(
    39.0, -36.5, 0, 'dishub',
    'LOKET MANDIRI SIM', 'KARTU SIM & DEREK (2X)',
    'Tekan [E] untuk Loket Layanan Mandiri SIM & Jalan Raya', 0x38bdf8
  );
  createSelfServiceKiosk(
    54.5, -36.5, 0, 'bengkel',
    'LOKET MANDIRI BENGKEL', 'SERVIS & OLI/BAN (2X)',
    'Tekan [E] untuk Loket Layanan Mandiri Bengkel Resmi', 0xf97316
  );

  // I. Lampu Jalan Melengkung Klasik Jawa Barat (Shared Geometry hemat draw call)
  const LAMP_GEO = {
    baseFoot: new THREE.CylinderGeometry(0.24, 0.30, 0.22, 8),
    baseShaft: new THREE.CylinderGeometry(0.16, 0.22, 0.62, 8),
    ring: new THREE.CylinderGeometry(0.18, 0.18, 0.08, 8),
    pole: new THREE.CylinderGeometry(0.065, 0.11, 4.15, 8),
    curveArm: (() => {
      if (typeof THREE.CatmullRomCurve3 === 'function' && typeof THREE.TubeGeometry === 'function') {
        const curve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(0, 4.82, 0),
          new THREE.Vector3(0, 5.42, 0.25),
          new THREE.Vector3(0, 5.55, 0.78),
          new THREE.Vector3(0, 5.20, 1.18)
        ]);
        return new THREE.TubeGeometry(curve, 12, 0.055, 7, false);
      }
      return new THREE.BoxGeometry(0.1, 0.1, 1.18);
    })(),
    cap: new THREE.ConeGeometry(0.28, 0.22, 8),
    bulb: new THREE.SphereGeometry(0.17, 8, 6)
  };

  function createStreetLamp(x, z, rotY) {
    const g = new THREE.Group();
    const baseFoot = new THREE.Mesh(LAMP_GEO.baseFoot, MAT.poleIron);
    baseFoot.position.y = 0.11;
    baseFoot.castShadow = true;
    const baseShaft = new THREE.Mesh(LAMP_GEO.baseShaft, MAT.poleIron);
    baseShaft.position.y = 0.52;
    baseShaft.castShadow = true;
    const ring = new THREE.Mesh(LAMP_GEO.ring, MAT.brassGold);
    ring.position.y = 0.84;
    const pole = new THREE.Mesh(LAMP_GEO.pole, MAT.poleIron);
    pole.position.y = 2.86;
    pole.castShadow = true;
    const arm = new THREE.Mesh(LAMP_GEO.curveArm, MAT.poleIron);
    arm.castShadow = true;
    const isTubeArm = Boolean(typeof THREE.TubeGeometry === 'function' && LAMP_GEO.curveArm instanceof THREE.TubeGeometry);
    if (!isTubeArm) {
      arm.position.set(0, 5.1, 0.58);
    }
    const cap = new THREE.Mesh(LAMP_GEO.cap, MAT.poleIron);
    cap.position.set(0, isTubeArm ? 5.10 : 4.98, isTubeArm ? 1.18 : 1.08);
    const bulbLocalY = isTubeArm ? 4.94 : 4.82;
    const bulbLocalZ = isTubeArm ? 1.18 : 1.08;
    const bulb = new THREE.Mesh(LAMP_GEO.bulb, MAT.streetLampBulb);
    bulb.position.set(0, bulbLocalY, bulbLocalZ);
    g.add(baseFoot, baseShaft, ring, pole, arm, cap, bulb);
    g.position.set(x, 0.14, z);
    g.rotation.y = rotY;
    worldGroup.add(g);
    const bulbWorld = localToWorldXZ(x, z, rotY, 0, bulbLocalZ);
    streetLampPositions.push({ x: bulbWorld.x, y: 0.14 + bulbLocalY - 0.12, z: bulbWorld.z });
    addBoxCollider(x, z, 0.45, 0.45, 5.2);
  }

  [-28, -14, 14, 28].forEach((lx) => {
    createStreetLamp(lx, 30.8, Math.PI);
    createStreetLamp(lx, -30.8, 0);
  });
  [-16, 0, 16].forEach((lz) => {
    createStreetLamp(38.8, lz, -Math.PI / 2);
    createStreetLamp(-38.8, lz, Math.PI / 2);
  });
  // Lampu Zona Utara, Timur, Barat & Perumahan
  [-48, 44].forEach((lx) => createStreetLamp(lx, -30.8, 0));
  [62, 82, 100].forEach((lx) => {
    createStreetLamp(lx, -5.8, 0);
    createStreetLamp(lx, 5.8, Math.PI);
    createStreetLamp(lx, 37.3, 0);
    createStreetLamp(lx, 47.7, Math.PI);
  });
  [-70, -90].forEach((lx) => createStreetLamp(lx, -5.8, 0));

  // J. Pohon Palem Tropis, Pohon Peneduh & Bak Semak Trotoar (InstancedMesh untuk FPS tinggi)
  const palmCoords = [
    [-26.2, -14], [-26.2, 14], [26.2, -14], [26.2, 14],
    [-8.0, 34.2], [8.0, 34.2], [56.5, -20.5], [75.0, -20.5],
    [102.5, -20.5], [-19.0, -33.5], [19.0, -33.5]
  ];
  const shadeTreeCoords = [
    [-35.5, 33.8], [35.5, 34.2], [37.0, -33.5], [-52.0, -33.5],
    [-74.0, -14.0], [-92.0, -14.0], [-65.0, 40.0], [-52.0, 44.0],
    [56.0, 35.0], [73.0, 25.0], [91.0, 35.0], [56.0, 50.0], [73.0, 50.0], [91.0, 50.0]
  ];

  const planterRingGeo = new THREE.CylinderGeometry(1.12, 1.22, 0.26, 8);
  const soilDiskGeo = new THREE.CylinderGeometry(0.98, 0.98, 0.28, 8);

  // Palem Tropis (batang bercincin melengkung + mahkota daun melengkung + kelapa)
  const palmTrunkGeo = (typeof THREE.TubeGeometry === 'function' && typeof THREE.CatmullRomCurve3 === 'function')
    ? new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(0.22, 2.0, 0.06),
        new THREE.Vector3(0.45, 4.1, 0.12),
        new THREE.Vector3(0.55, 5.7, 0.08)
      ]), 10, 0.22, 7, false)
    : new THREE.CylinderGeometry(0.18, 0.29, 5.6, 8);
  const palmFrondGeo = new THREE.BoxGeometry(0.58, 0.06, 2.85);
  palmFrondGeo.translate(0, 0, 1.38);
  const coconutGeo = new THREE.SphereGeometry(0.18, 6, 5);
  const palmMatTrunk = MAT.palmBark || MAT.treeTrunk;
  const palmMatFrond = MAT.palmFrond || MAT.treeLeafB;

  const palmFrondPerTree = 7;
  const palmPlanterInst = new THREE.InstancedMesh(planterRingGeo, MAT.stonePedestal, palmCoords.length);
  const palmSoilInst = new THREE.InstancedMesh(soilDiskGeo, MAT.quarryDirt, palmCoords.length);
  const palmTrunkInst = new THREE.InstancedMesh(palmTrunkGeo, palmMatTrunk, palmCoords.length);
  const palmFrondInst = new THREE.InstancedMesh(palmFrondGeo, palmMatFrond, palmCoords.length * palmFrondPerTree);
  const coconutInst = new THREE.InstancedMesh(coconutGeo, MAT.roofLisplang, palmCoords.length * 3);
  palmTrunkInst.castShadow = true;
  palmFrondInst.castShadow = true;
  palmFrondInst.receiveShadow = true;
  palmPlanterInst.receiveShadow = true;

  let frondIdx = 0;
  let cocoIdx = 0;
  const isTubePalm = Boolean(typeof THREE.TubeGeometry === 'function' && palmTrunkGeo instanceof THREE.TubeGeometry);
  palmCoords.forEach(([tx, tz], idx) => {
    const s = 0.92 + (idx % 3) * 0.12;
    const rot = idx * 1.45;
    dummy.rotation.set(0, rot, 0);
    dummy.scale.set(1, 1, 1);
    dummy.position.set(tx, 0.14 + 0.13, tz);
    dummy.updateMatrix();
    palmPlanterInst.setMatrixAt(idx, dummy.matrix);
    dummy.position.set(tx, 0.14 + 0.14, tz);
    dummy.updateMatrix();
    palmSoilInst.setMatrixAt(idx, dummy.matrix);

    dummy.scale.set(s, s, s);
    dummy.position.set(tx, isTubePalm ? 0.14 : 0.14 + 2.8 * s, tz);
    dummy.updateMatrix();
    palmTrunkInst.setMatrixAt(idx, dummy.matrix);

    const cosR = Math.cos(rot);
    const sinR = Math.sin(rot);
    const topOffX = isTubePalm ? 0.55 * s : 0;
    const topOffZ = isTubePalm ? 0.08 * s : 0;
    const topX = tx + topOffX * cosR + topOffZ * sinR;
    const topZ = tz - topOffX * sinR + topOffZ * cosR;
    const topY = 0.14 + (isTubePalm ? 5.65 : 5.55) * s;

    for (let f = 0; f < palmFrondPerTree; f++) {
      const fAngle = rot + (f / palmFrondPerTree) * Math.PI * 2;
      const pitch = f % 2 === 0 ? 0.22 : 0.56;
      dummy.position.set(topX, topY, topZ);
      dummy.rotation.set(pitch, fAngle, 0);
      dummy.scale.set(s * (f % 2 === 0 ? 1.05 : 0.92), s, s * (f % 2 === 0 ? 1.05 : 0.88));
      dummy.updateMatrix();
      palmFrondInst.setMatrixAt(frondIdx++, dummy.matrix);
    }
    for (let c = 0; c < 3; c++) {
      const ca = rot + (c / 3) * Math.PI * 2;
      dummy.position.set(topX + Math.cos(ca) * 0.24 * s, topY - 0.18 * s, topZ + Math.sin(ca) * 0.24 * s);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      coconutInst.setMatrixAt(cocoIdx++, dummy.matrix);
    }
    addBoxCollider(tx, tz, 0.72, 0.72, 5.4);
  });
  palmPlanterInst.computeBoundingSphere();
  palmSoilInst.computeBoundingSphere();
  palmTrunkInst.computeBoundingSphere();
  palmFrondInst.computeBoundingSphere();
  coconutInst.computeBoundingSphere();
  worldGroup.add(palmPlanterInst, palmSoilInst, palmTrunkInst, palmFrondInst, coconutInst);

  // Pohon Kota Smooth Blocky Berlapis (batang kotak + tajuk daun 3 tingkat BoxGeometry, hijau hangat)
  const trunkGeo = new THREE.BoxGeometry(0.46, 2.8, 0.46);
  const crownGeoA = new THREE.BoxGeometry(2.65, 1.05, 2.55);
  const crownGeoB = new THREE.BoxGeometry(2.05, 0.95, 1.98);
  const crownGeoC = new THREE.BoxGeometry(1.28, 0.72, 1.24);

  const trunkInst = new THREE.InstancedMesh(trunkGeo, MAT.treeTrunk, shadeTreeCoords.length);
  const planterInst = new THREE.InstancedMesh(planterRingGeo, MAT.stonePedestal, shadeTreeCoords.length);
  const soilInst = new THREE.InstancedMesh(soilDiskGeo, MAT.quarryDirt, shadeTreeCoords.length);
  const crownAInst = new THREE.InstancedMesh(crownGeoA, MAT.treeLeafA, shadeTreeCoords.length);
  const crownBInst = new THREE.InstancedMesh(crownGeoB, MAT.treeLeafB, shadeTreeCoords.length);
  const crownCInst = new THREE.InstancedMesh(crownGeoC, MAT.treeLeafC || MAT.treeLeafB, shadeTreeCoords.length);
  trunkInst.castShadow = true;
  crownAInst.castShadow = true;
  crownAInst.receiveShadow = true;
  crownBInst.castShadow = true;
  crownBInst.receiveShadow = true;
  crownCInst.castShadow = true;
  planterInst.receiveShadow = true;

  shadeTreeCoords.forEach(([tx, tz], idx) => {
    const s = 0.92 + (idx % 3) * 0.12;
    const rot = (idx % 4) * (Math.PI / 2) * 0.25;
    dummy.rotation.set(0, rot, 0);
    dummy.scale.set(1, 1, 1);
    dummy.position.set(tx, 0.14 + 0.13, tz);
    dummy.updateMatrix();
    planterInst.setMatrixAt(idx, dummy.matrix);
    dummy.position.set(tx, 0.14 + 0.14, tz);
    dummy.updateMatrix();
    soilInst.setMatrixAt(idx, dummy.matrix);

    // Batang kotak berdiri di atas permukaan trotoar/planter
    dummy.scale.set(s, s, s);
    dummy.rotation.set(0, rot, 0);
    dummy.position.set(tx, 0.14 + 1.40 * s, tz);
    dummy.updateMatrix();
    trunkInst.setMatrixAt(idx, dummy.matrix);

    // Tajuk tingkat 1 (paling lebar, hijau hangat tua)
    dummy.position.set(tx, 0.14 + 3.05 * s, tz);
    dummy.updateMatrix();
    crownAInst.setMatrixAt(idx, dummy.matrix);

    // Tajuk tingkat 2 (sedang, rotasi halus 45° variasi siluet)
    dummy.rotation.set(0, rot + 0.25, 0);
    dummy.position.set(tx, 0.14 + 3.92 * s, tz);
    dummy.updateMatrix();
    crownBInst.setMatrixAt(idx, dummy.matrix);

    // Tajuk tingkat 3 (puncak kotak kecil, hijau cerah hangat)
    dummy.rotation.set(0, rot + 0.5, 0);
    dummy.position.set(tx, 0.14 + 4.62 * s, tz);
    dummy.updateMatrix();
    crownCInst.setMatrixAt(idx, dummy.matrix);

    addBoxCollider(tx, tz, 0.85, 0.85, 4.8);
  });
  planterInst.computeBoundingSphere();
  soilInst.computeBoundingSphere();
  trunkInst.computeBoundingSphere();
  crownAInst.computeBoundingSphere();
  crownBInst.computeBoundingSphere();
  crownCInst.computeBoundingSphere();
  worldGroup.add(planterInst, soilInst, trunkInst, crownAInst, crownBInst, crownCInst);

  // Bak semak hijau trotoar sepanjang Alun-Alun & koridor utama
  [
    [-19, 31.2, 0], [-9, 31.2, 0], [9, 31.2, 0], [19, 31.2, 0],
    [-19, -31.2, 0], [19, -31.2, 0],
    [39.4, -10, Math.PI / 2], [39.4, 10, Math.PI / 2],
    [-39.4, -10, Math.PI / 2], [-39.4, 10, Math.PI / 2]
  ].forEach(([bx, bz, brot]) => {
    worldGroup.add(createShrubPlanterBox(bx, 0.14, bz, 2.2, brot));
  });

  // Bangku Taman Alun-Alun Klasik (Bilah Kayu Jati + Kaki Besi Cor + Sandaran Tangan)
  const BENCH_GEO = {
    slat: new THREE.BoxGeometry(2.05, 0.06, 0.14),
    backSlat: new THREE.BoxGeometry(2.05, 0.15, 0.06),
    leg: new THREE.BoxGeometry(0.10, 0.44, 0.56),
    upright: new THREE.BoxGeometry(0.08, 0.56, 0.08),
    armrest: new THREE.BoxGeometry(0.08, 0.06, 0.52)
  };
  function createParkBench(x, z, rotY) {
    const g = new THREE.Group();
    [-0.18, 0, 0.18].forEach((sz) => {
      const slat = new THREE.Mesh(BENCH_GEO.slat, MAT.benchWood);
      slat.position.set(0, 0.44, sz);
      slat.castShadow = true;
      slat.receiveShadow = true;
      g.add(slat);
    });
    [0.64, 0.84].forEach((by, idx) => {
      const bSlat = new THREE.Mesh(BENCH_GEO.backSlat, MAT.benchWood);
      bSlat.position.set(0, by, -0.25 - idx * 0.03);
      bSlat.rotation.x = -0.16;
      bSlat.castShadow = true;
      g.add(bSlat);
    });
    [-0.86, 0.86].forEach((lx) => {
      const leg = new THREE.Mesh(BENCH_GEO.leg, MAT.poleIron);
      leg.position.set(lx, 0.22, 0);
      leg.castShadow = true;
      const upright = new THREE.Mesh(BENCH_GEO.upright, MAT.poleIron);
      upright.position.set(lx, 0.68, -0.26);
      upright.rotation.x = -0.16;
      const arm = new THREE.Mesh(BENCH_GEO.armrest, MAT.poleIron);
      arm.position.set(lx, 0.64, -0.02);
      g.add(leg, upright, arm);
    });
    g.position.set(x, 0.14, z);
    g.rotation.y = rotY;
    worldGroup.add(g);
    const rotated = Math.abs(Math.sin(rotY)) > 0.7;
    addBoxCollider(x, z, rotated ? 0.7 : 2.15, rotated ? 2.15 : 0.7, 1.0);
  }

  createParkBench(5.5, 16.8, Math.PI);
  createParkBench(9.5, 16.8, Math.PI);
  createParkBench(-9.5, -16.8, 0);
  createParkBench(9.5, -16.8, 0);

  // J2. Halte Angkot Priangan Baru (Fast Travel Antar 4 Zona)
  function createStaticHalteAngkot(stopId, name, subtitle, x, z, rotY) {
    const g = new THREE.Group();
    const pad = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.1, 1.8), MAT.sidewalkCurb);
    pad.position.set(0, 0.05, 0);
    const postGeo = new THREE.BoxGeometry(0.12, 2.5, 0.12);
    [[-1.65, -0.65], [1.65, -0.65], [-1.65, 0.65], [1.65, 0.65]].forEach(([px, pz]) => {
      const post = new THREE.Mesh(postGeo, MAT.poleIron);
      post.position.set(px, 1.25, pz);
      g.add(post);
    });
    const backPanel = new THREE.Mesh(new THREE.BoxGeometry(3.3, 1.45, 0.08), MAT.decoAwningGreen);
    backPanel.position.set(0, 1.3, -0.66);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.18, 2.2), MAT.grassMain);
    roof.position.set(0, 2.58, 0);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(4.14, 0.16, 2.24), MAT.cartYellow);
    stripe.position.set(0, 2.40, 0);
    const bench = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.42, 0.55), MAT.benchWood);
    bench.position.set(0, 0.28, -0.15);
    const bracketGeo = new THREE.BoxGeometry(0.10, 0.18, 0.10);
    const bracketL = new THREE.Mesh(bracketGeo, MAT.poleIron);
    bracketL.position.set(-1.35, 2.74, 0.55);
    const bracketR = new THREE.Mesh(bracketGeo, MAT.poleIron);
    bracketR.position.set(1.35, 2.74, 0.55);
    const sign = createMountedSignboard(
      3.9, 0.80, 0.12,
      'HALTE ANGKOT PRIANGAN BARU', subtitle, '#14532d', '#facc15', false, false
    );
    sign.position.set(0, 3.18, 0.55);
    const poleSign = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.8, 0.1), MAT.poleIron);
    poleSign.position.set(2.45, 1.4, 0.4);
    const badge = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.65, 0.10), MAT.cartYellow);
    badge.position.set(2.45, 2.55, 0.56);
    g.add(pad, backPanel, roof, stripe, bench, bracketL, bracketR, sign, poleSign, badge);
    g.position.set(x, 0.14, z);
    g.rotation.y = rotY;
    worldGroup.add(g);

    const rotated = Math.abs(Math.sin(rotY)) > 0.7;
    addBoxCollider(x, z, rotated ? 1.8 : 3.8, rotated ? 3.8 : 1.8, 3.4);

    const front = localToWorldXZ(x, z, rotY, 0, 1.55);
    staticHalteStops.push({
      id: stopId,
      name,
      subtitle,
      x: front.x,
      y: 0.14,
      z: front.z
    });
    addInteractionMarker(
      front.x, front.z, 'angkot',
      `Tekan [E] untuk Naik Angkot (${name} · Rp 3.000)`,
      0x22c55e, { halteId: stopId }, 0.165
    );
  }

  createStaticHalteAngkot('halte_alun', 'Halte Alun-Alun Priangan Baru', 'ZONA PUSAT · ALUN-ALUN', 23.5, 17.5, 0);
  createStaticHalteAngkot('halte_utara', 'Halte Balai Kota & RS EMS', 'ZONA UTARA · INSTANSI PUBLIK', 13.5, -33.2, 0);
  createStaticHalteAngkot('halte_timur', 'Halte Niaga & Logistik Timur', 'ZONA TIMUR · BISNIS & PENGEPUL', 79.5, 9.0, Math.PI);
  createStaticHalteAngkot('halte_barat_selatan', 'Halte Danau & Bukit Tambang', 'ZONA BARAT-SELATAN · ALAM', -51.5, 36.0, -Math.PI / 2);
  createStaticHalteAngkot('halte_komplek', 'Halte Perumahan Griya Priangan', 'KLASTER HUNIAN SELATAN', 8.6, 86.5, -Math.PI / 2);

  // J3. LANDMARK AREA NONGKRONG PINGGIRAN (HEMAT DRAW CALL VIA MERGED & INSTANCED MESH)
  // 1) Taman Hutan Kota & Rest Area Priangan (Sudut Selatan-Barat, cx: -82.0, cz: 104.0)
  (function createTamanHutanRestArea(cx, cz) {
    const pg = new THREE.Group();
    const staticParts = [];

    // Lapangan rumput taman + plaza keramik tengah + jalur setapak + area parkir Rest Area
    staticParts.push(
      { geo: new THREE.BoxGeometry(36.0, 0.14, 38.0), mat: MAT.grassMain, x: 0, y: 0.07, z: 0 },
      { geo: new THREE.BoxGeometry(15.0, 0.18, 15.0), mat: MAT.plazaTile, x: 2.0, y: 0.09, z: 0 },
      { geo: new THREE.BoxGeometry(10.0, 0.17, 2.6), mat: MAT.plazaTile, x: 14.0, y: 0.085, z: 0 },
      { geo: new THREE.CylinderGeometry(3.2, 3.4, 0.24, 10), mat: MAT.decoCream, x: 2.0, y: 0.22, z: 0 }
    );

    // Bangku Taman Kayu mengelilingi plaza tengah (5 unit digabung)
    const benchSpecs = [
      { lx: 2.0, lz: -5.4, ry: 0 },
      { lx: 2.0, lz: 5.4, ry: Math.PI },
      { lx: -3.4, lz: 0, ry: Math.PI / 2 },
      { lx: 7.4, lz: -3.5, ry: -Math.PI / 2 },
      { lx: 7.4, lz: 3.5, ry: -Math.PI / 2 }
    ];
    benchSpecs.forEach((b) => {
      staticParts.push(
        { geo: new THREE.BoxGeometry(2.1, 0.1, 0.58), mat: MAT.benchWood, x: b.lx, y: 0.52, z: b.lz, ry: b.ry },
        { geo: new THREE.BoxGeometry(2.1, 0.45, 0.09), mat: MAT.benchWood, x: b.lx - Math.sin(b.ry) * 0.24, y: 0.78, z: b.lz - Math.cos(b.ry) * 0.24, ry: b.ry },
        { geo: new THREE.BoxGeometry(1.75, 0.34, 0.48), mat: MAT.poleIron, x: b.lx, y: 0.3, z: b.lz, ry: b.ry }
      );
      const rot = Math.abs(Math.sin(b.ry)) > 0.7;
      addBoxCollider(cx + b.lx, cz + b.lz, rot ? 0.75 : 2.2, rot ? 2.2 : 0.75, 1.1);
    });

    // Lampu Taman Hangat (4 unit digabung)
    [[-5.0, -5.0], [9.0, -5.0], [-5.0, 5.0], [9.0, 5.0]].forEach(([lx, lz]) => {
      staticParts.push(
        { geo: new THREE.CylinderGeometry(0.1, 0.14, 3.8, 6), mat: MAT.poleIron, x: lx, y: 2.05, z: lz },
        { geo: new THREE.SphereGeometry(0.24, 8, 6), mat: MAT.streetLampBulb, x: lx, y: 4.05, z: lz }
      );
      addBoxCollider(cx + lx, cz + lz, 0.45, 0.45, 4.2);
    });

    // Papan Nama Taman Hutan Kota & Rest Area
    staticParts.push(
      { geo: new THREE.BoxGeometry(0.18, 2.7, 0.18), mat: MAT.poleIron, x: 16.0, y: 1.35, z: -4.6 },
      { geo: new THREE.BoxGeometry(0.18, 2.7, 0.18), mat: MAT.poleIron, x: 16.0, y: 1.35, z: -0.8 }
    );
    addBoxCollider(cx + 16.0, cz - 2.7, 0.45, 4.2, 3.0);

    mergeStaticParts(pg, staticParts);

    const parkSign = createMountedSignboard(
      6.8, 1.15, 0.14,
      'TAMAN HUTAN KOTA & REST AREA', 'NONGKRONG, KOPI & HUTAN PINUS SELATAN', '#14532d', '#fde047', false, true
    );
    parkSign.rotation.y = Math.PI / 2;
    parkSign.position.set(16.0, 2.45, -2.7);
    pg.add(parkSign);

    // Pohon Hutan Smooth Blocky Berlapis (batang kotak + tajuk 3 tingkat BoxGeometry)
    const forestTrees = [
      [-14, -15], [-7, -15], [0, -15], [7, -15], [14, -14],
      [-14, -8], [-14, 0], [-14, 8], [-14, 15],
      [-7, 15], [0, 15], [7, 15], [14, 14],
      [-9, -10], [-9, 10], [11, -10], [11, 10], [2.0, 0.0]
    ];
    const fTrunkGeo = new THREE.BoxGeometry(0.48, 2.9, 0.48);
    const fTierAGeo = new THREE.BoxGeometry(2.85, 1.15, 2.85);
    const fTierBGeo = new THREE.BoxGeometry(2.05, 1.05, 2.05);
    const fTierCGeo = new THREE.BoxGeometry(1.18, 0.85, 1.18);
    const fTrunkInst = new THREE.InstancedMesh(fTrunkGeo, MAT.treeTrunk, forestTrees.length);
    const fCrownAInst = new THREE.InstancedMesh(fTierAGeo, MAT.treeLeafA, forestTrees.length);
    const fCrownBInst = new THREE.InstancedMesh(fTierBGeo, MAT.treeLeafB, forestTrees.length);
    const fCrownCInst = new THREE.InstancedMesh(fTierCGeo, MAT.treeLeafC || MAT.treeLeafB, forestTrees.length);
    forestTrees.forEach(([tx, tz], idx) => {
      const s = 0.95 + (idx % 3) * 0.14;
      dummy.rotation.set(0, (idx % 4) * 0.22, 0);
      dummy.scale.set(s, s, s);
      dummy.position.set(tx, 1.45 * s, tz);
      dummy.updateMatrix();
      fTrunkInst.setMatrixAt(idx, dummy.matrix);
      dummy.position.set(tx, 3.10 * s, tz);
      dummy.updateMatrix();
      fCrownAInst.setMatrixAt(idx, dummy.matrix);
      dummy.position.set(tx, 4.05 * s, tz);
      dummy.updateMatrix();
      fCrownBInst.setMatrixAt(idx, dummy.matrix);
      dummy.position.set(tx, 4.85 * s, tz);
      dummy.updateMatrix();
      fCrownCInst.setMatrixAt(idx, dummy.matrix);
      addBoxCollider(cx + tx, cz + tz, 0.78, 0.78, 5.0);
    });
    fTrunkInst.computeBoundingSphere();
    fCrownAInst.computeBoundingSphere();
    fCrownBInst.computeBoundingSphere();
    fCrownCInst.computeBoundingSphere();
    pg.add(fTrunkInst, fCrownAInst, fCrownBInst, fCrownCInst);

    pg.position.set(cx, 0.0, cz);
    worldGroup.add(pg);

    // Gerobak Kopi & Jajanan Rest Area (dapat dibeli [E] langsung oleh pemain)
    createGerobak(cx + 12.0, cz - 7.0, -Math.PI / 2, MAT.cartBlue, MAT.cartYellow, true, 'KOPI REST AREA');
  })(-82.0, 104.0);

  // 2) Sirkuit Balap / Arena Touring Pinggiran (Sudut Barat, cx: -158.0, cz: 28.0)
  (function createWestRacingCircuit(cx, cz) {
    const cg = new THREE.Group();
    const parts = [];

    // Hamparan rumput tengah sirkuit (infield) + area paddock
    parts.push(
      { geo: new THREE.BoxGeometry(38.0, 0.12, 42.0), mat: MAT.grassMain, x: 0, y: 0.06, z: 0 },
      { geo: new THREE.BoxGeometry(12.0, 0.16, 7.0), mat: MAT.plazaTile, x: 0, y: 0.08, z: -16.0 }
    );

    // Pembatas jalan (Road Barriers Merah-Putih) di pinggir dalam & sudut luar lintasan (digabung!)
    const barrierSpecs = [];
    for (let bx = -18; bx <= 18; bx += 4.5) {
      barrierSpecs.push({ x: bx, z: -21.2, len: 4.2, rot: 0, red: Math.abs(Math.round(bx)) % 2 === 0 });
      barrierSpecs.push({ x: bx, z: 21.2, len: 4.2, rot: 0, red: Math.abs(Math.round(bx)) % 2 === 1 });
    }
    for (let bz = -18; bz <= 18; bz += 4.5) {
      barrierSpecs.push({ x: -19.2, z: bz, len: 4.2, rot: Math.PI / 2, red: Math.abs(Math.round(bz)) % 2 === 0 });
      barrierSpecs.push({ x: 19.2, z: bz, len: 4.2, rot: Math.PI / 2, red: Math.abs(Math.round(bz)) % 2 === 1 });
    }
    // Pagar luar di sisi Utara, Barat, Selatan lintasan
    for (let bx = -28; bx <= 28; bx += 7.0) {
      barrierSpecs.push({ x: bx, z: -32.6, len: 6.4, rot: 0, red: Math.abs(Math.round(bx)) % 2 === 0 });
      barrierSpecs.push({ x: bx, z: 32.6, len: 6.4, rot: 0, red: Math.abs(Math.round(bx)) % 2 === 1 });
    }
    for (let bz = -27; bz <= 27; bz += 6.75) {
      barrierSpecs.push({ x: -30.6, z: bz, len: 6.2, rot: Math.PI / 2, red: Math.abs(Math.round(bz)) % 2 === 0 });
    }
    barrierSpecs.forEach((b) => {
      parts.push({
        geo: new THREE.BoxGeometry(b.len, 0.72, 0.55),
        mat: b.red ? MAT.barrierRed : MAT.barrierWhite,
        x: b.x,
        y: 0.36,
        z: b.z,
        ry: b.rot
      });
    });

    // Collider sederhana untuk pembatas infield & luar sirkuit (4 segmen besar = jauh lebih cepat!)
    addBoxCollider(cx, cz - 21.2, 39.0, 0.7, 1.2);
    addBoxCollider(cx, cz + 21.2, 39.0, 0.7, 1.2);
    addBoxCollider(cx - 19.2, cz, 0.7, 42.0, 1.2);
    addBoxCollider(cx + 19.2, cz, 0.7, 42.0, 1.2);
    addBoxCollider(cx, cz - 32.6, 60.0, 0.7, 1.2);
    addBoxCollider(cx, cz + 32.6, 60.0, 0.7, 1.2);
    addBoxCollider(cx - 30.6, cz, 0.7, 65.0, 1.2);

    // Garis Start / Finish Kotak-Kotak (Checkerboard di lintasan Utara lx = 0, lz = -27)
    for (let row = 0; row < 2; row++) {
      for (let col = -4; col <= 4; col++) {
        const isBlack = (row + col + 10) % 2 === 0;
        parts.push({
          geo: new THREE.BoxGeometry(0.9, 0.015, 0.9),
          mat: isBlack ? MAT.checkerBlack : MAT.checkerWhite,
          x: -0.45 + row * 0.9,
          y: 0.012,
          z: -27.0 + col * 1.0
        });
      }
    }

    // Gapura Start / Finish melintang lintasan Utara (lx = 0, lz = -27)
    parts.push(
      { geo: new THREE.BoxGeometry(0.65, 5.2, 0.65), mat: MAT.barrierRed, x: 0, y: 2.6, z: -32.2 },
      { geo: new THREE.BoxGeometry(0.65, 5.2, 0.65), mat: MAT.barrierRed, x: 0, y: 2.6, z: -21.8 },
      { geo: new THREE.BoxGeometry(0.85, 1.1, 11.4), mat: MAT.poleIron, x: 0, y: 5.3, z: -27.0 }
    );
    addBoxCollider(cx, cz - 32.2, 0.85, 0.85, 5.5);
    addBoxCollider(cx, cz - 21.8, 0.85, 0.85, 5.5);

    // Kanopi Paddock Meetup & Bangku Istirahat di infield Utara
    parts.push(
      { geo: new THREE.BoxGeometry(0.18, 2.8, 0.18), mat: MAT.poleIron, x: -4.8, y: 1.4, z: -18.2 },
      { geo: new THREE.BoxGeometry(0.18, 2.8, 0.18), mat: MAT.poleIron, x: 4.8, y: 1.4, z: -18.2 },
      { geo: new THREE.BoxGeometry(10.6, 0.2, 4.4), mat: MAT.bengkelOrange, x: 0, y: 2.9, z: -16.5 },
      { geo: new THREE.BoxGeometry(2.8, 0.44, 0.62), mat: MAT.benchWood, x: -2.4, y: 0.38, z: -16.2 },
      { geo: new THREE.BoxGeometry(2.8, 0.44, 0.62), mat: MAT.benchWood, x: 2.4, y: 0.38, z: -16.2 }
    );
    addBoxCollider(cx - 2.4, cz - 16.2, 2.9, 0.7, 1.0);
    addBoxCollider(cx + 2.4, cz - 16.2, 2.9, 0.7, 1.0);

    mergeStaticParts(cg, parts);

    const gantrySign = createMountedSignboard(
      9.6, 0.95, 0.12,
      'ARENA TOURING & SIRKUIT PRIANGAN', 'START / FINISH · JALUR BALAP RINGAN', '#111827', '#facc15', false, true
    );
    gantrySign.rotation.y = Math.PI / 2;
    gantrySign.position.set(0, 5.3, -27.0);
    cg.add(gantrySign);

    cg.position.set(cx, 0.0, cz);
    worldGroup.add(cg);
    addInteractionMarker(
      cx, cz - 27.0, 'sirkuit_race',
      'Tekan [E] Mulai Balap Time Trial Sirkuit Priangan (+Hadiah & Rep. Jalanan)',
      0xfacc15, null, 0.16
    );
  })(-158.0, 28.0);

  // K. Pegunungan Latar Belakang Priangan Baru (gunung Timur & Selatan digeser otomatis saat pemekaran)
  const mountainPositions = [
    { x: -85, z: -105, r: 34, h: 24, role: null },
    { x: 0, z: -110, r: 42, h: 28, role: null },
    { x: 95, z: -102, r: 36, h: 23, role: null },
    { x: 240, z: 42, r: 42, h: 26, role: 'east' },
    { x: -235, z: 28, r: 40, h: 24, role: null },
    { x: 49.5, z: 165, r: 44, h: 24, role: 'south' }
  ];
  mountainPositions.forEach((m) => {
    const mt = new THREE.Mesh(new THREE.ConeGeometry(m.r, m.h, 7), MAT.mountain);
    mt.position.set(m.x, m.h * 0.45, m.z);
    worldGroup.add(mt);
    if (m.role === 'east') eastHorizonMt = mt;
    if (m.role === 'south') southHorizonMt = mt;
  });

  // L. Sky Dome Gradasi + Bulan Sabit + Bintang + Awan Lembut Bulat
  if (skyDome) { scene.remove(skyDome); skyDome = null; }
  if (moonSprite) { scene.remove(moonSprite); moonSprite = null; }
  if (starPoints) { scene.remove(starPoints); starPoints = null; }

  const skyGeo = new THREE.SphereGeometry(205, 24, 16);
  if (typeof THREE.ShaderMaterial === 'function') {
    skyUniforms = {
      uTopColor: { value: new THREE.Color(0x3fa3f2) },
      uHorizonColor: { value: new THREE.Color(0xbfe7ff) },
      uBottomColor: { value: new THREE.Color(0xcab89d) }
    };
    const skyMat = new THREE.ShaderMaterial({
      uniforms: skyUniforms,
      vertexShader: [
        'varying vec3 vWorldPos;',
        'void main() {',
        '  vec4 wp = modelMatrix * vec4(position, 1.0);',
        '  vWorldPos = wp.xyz;',
        '  gl_Position = projectionMatrix * viewMatrix * wp;',
        '}'
      ].join('\n'),
      fragmentShader: [
        'uniform vec3 uTopColor;',
        'uniform vec3 uHorizonColor;',
        'uniform vec3 uBottomColor;',
        'varying vec3 vWorldPos;',
        'void main() {',
        '  float h = normalize(vWorldPos).y;',
        '  vec3 col = h >= 0.0',
        '    ? mix(uHorizonColor, uTopColor, pow(clamp(h, 0.0, 1.0), 0.58))',
        '    : mix(uHorizonColor, uBottomColor, clamp(-h * 3.0, 0.0, 1.0));',
        '  gl_FragColor = vec4(col, 1.0);',
        '}'
      ].join('\n'),
      side: THREE.BackSide,
      depthWrite: false,
      fog: false
    });
    skyDome = new THREE.Mesh(skyGeo, skyMat);
  } else {
    skyUniforms = null;
    skyDome = new THREE.Mesh(skyGeo, new THREE.MeshBasicMaterial({ color: SKY_COLOR, side: THREE.BackSide, depthWrite: false, fog: false }));
  }
  scene.add(skyDome);

  // Bulan Sabit Bercahaya (tampil halus saat malam)
  const moonTex = window.Priangan?.Textures?.getCachedTexture?.('crescentMoon') || null;
  const moonMat = new THREE.SpriteMaterial({
    map: moonTex,
    color: 0xe6f0ff,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    fog: false
  });
  moonSprite = new THREE.Sprite(moonMat);
  moonSprite.position.set(-72, 92, -135);
  moonSprite.scale.set(28, 28, 1);
  scene.add(moonSprite);

  // Bintang Malam (THREE.Points ringan di belahan langit atas)
  if (typeof THREE.Points === 'function' && typeof THREE.PointsMaterial === 'function' && typeof THREE.Float32BufferAttribute === 'function') {
    const starCount = 420;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const u = ((i * 73.137) % 1000) / 1000;
      const v = ((i * 29.713 + 0.19) % 1000) / 1000;
      const theta = u * Math.PI * 2;
      const phi = Math.acos(0.14 + v * 0.86);
      const r = 192;
      starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPositions[i * 3 + 1] = r * Math.cos(phi);
      starPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPositions, 3));
    const starMat = new THREE.PointsMaterial({
      color: 0xe2ecff,
      size: 1.45,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      fog: false
    });
    starPoints = new THREE.Points(starGeo, starMat);
    scene.add(starPoints);
  }

  // Awan Lembut Bulat Semi-Realistic Stylized
  const cloudsGroup = new THREE.Group();
  const cloudSeeds = [
    [-75, 42, -62, 1.3],
    [22, 46, -78, 1.55],
    [88, 39, -24, 1.15],
    [-82, 44, 38, 1.35],
    [52, 48, 66, 1.25],
    [-12, 50, 8, 1.18],
    [12, 41, 78, 1.1]
  ];
  const puffGeo = new THREE.SphereGeometry(2.6, 10, 7);
  cloudSeeds.forEach(([cx, cy, cz, scale]) => {
    const cg = new THREE.Group();
    const p1 = new THREE.Mesh(puffGeo, MAT.cloud);
    p1.scale.set(1.55, 0.56, 0.95);
    const p2 = new THREE.Mesh(puffGeo, MAT.cloud);
    p2.position.set(2.4, 0.55, 0.3);
    p2.scale.set(1.05, 0.62, 0.85);
    const p3 = new THREE.Mesh(puffGeo, MAT.cloud);
    p3.position.set(-2.5, 0.25, -0.3);
    p3.scale.set(1.0, 0.52, 0.8);
    const p4 = new THREE.Mesh(puffGeo, MAT.cloud);
    p4.position.set(0.3, 0.95, -0.15);
    p4.scale.set(0.95, 0.58, 0.78);
    cg.add(p1, p2, p3, p4);
    cg.position.set(cx, cy, cz);
    cg.scale.setScalar(scale);
    cloudsGroup.add(cg);
  });
  scene.add(cloudsGroup);

  return cloudsGroup;
}

// cloudsGroup dibangun saat Priangan.initWorldScene()

function buildUndergroundInteriors() {
  const BASE_Y = -500.0;

  function createClosedInteriorShell(roomId, cx, w, d, h, wallMat, floorMat, trimMat) {
    const rg = new THREE.Group();
    rg.position.set(cx, BASE_Y, 0);
    undergroundInteriorsGroup.add(rg);
    undergroundRoomGroups.set(roomId, { group: rg, x: cx, z: 0 });

    const wt = 0.36;
    const shellParts = [
      // Lantai & Plafon tertutup rapat
      { geo: new THREE.BoxGeometry(w, 0.16, d), mat: floorMat, x: 0, y: -0.08, z: 0 },
      { geo: new THREE.BoxGeometry(w + 0.6, 0.24, d + 0.6), mat: MAT.interiorCeiling, x: 0, y: h + 0.12, z: 0 },
      // 4 Dinding tertutup penuh
      { geo: new THREE.BoxGeometry(w, h, wt), mat: wallMat, x: 0, y: h * 0.5, z: -d * 0.5 + wt * 0.5 },
      { geo: new THREE.BoxGeometry(w, h, wt), mat: wallMat, x: 0, y: h * 0.5, z: d * 0.5 - wt * 0.5 },
      { geo: new THREE.BoxGeometry(wt, h, d - wt * 2), mat: wallMat, x: -w * 0.5 + wt * 0.5, y: h * 0.5, z: 0 },
      { geo: new THREE.BoxGeometry(wt, h, d - wt * 2), mat: wallMat, x: w * 0.5 - wt * 0.5, y: h * 0.5, z: 0 },
      // Lis Plafon & Pintu Keluar Dekoratif di dinding Selatan (+Z)
      { geo: new THREE.BoxGeometry(w - wt * 2, 0.18, 0.12), mat: trimMat, x: 0, y: h - 0.1, z: -d * 0.5 + wt + 0.04 },
      { geo: new THREE.BoxGeometry(2.5, 2.7, 0.12), mat: MAT.doorLeafWood, x: 0, y: 1.35, z: d * 0.5 - wt - 0.04 },
      // Panel Lampu Plafon Cerah (MeshBasicMaterial)
      { geo: new THREE.BoxGeometry(2.6, 0.08, 0.65), mat: MAT.lampGlow, x: -w * 0.24, y: h - 0.04, z: -d * 0.16 },
      { geo: new THREE.BoxGeometry(2.6, 0.08, 0.65), mat: MAT.lampGlow, x: w * 0.24, y: h - 0.04, z: -d * 0.16 },
      { geo: new THREE.BoxGeometry(2.6, 0.08, 0.65), mat: MAT.lampGlow, x: 0, y: h - 0.04, z: d * 0.2 }
    ];
    mergeStaticParts(rg, shellParts);

    addWalkableFloor(cx - w * 0.5 + 0.2, cx + w * 0.5 - 0.2, -d * 0.5 + 0.2, d * 0.5 - 0.2, BASE_Y);
    addBoxCollider(cx, -d * 0.5 + wt * 0.5, w, wt, BASE_Y + h + 1, BASE_Y - 2);
    addBoxCollider(cx, d * 0.5 - wt * 0.5, w, wt, BASE_Y + h + 1, BASE_Y - 2);
    addBoxCollider(cx - w * 0.5 + wt * 0.5, 0, wt, d, BASE_Y + h + 1, BASE_Y - 2);
    addBoxCollider(cx + w * 0.5 - wt * 0.5, 0, wt, d, BASE_Y + h + 1, BASE_Y - 2);
    registerInteriorZone(cx, 0, 0, w - 0.6, d - 0.6, BASE_Y - 3, BASE_Y + h + 2, null, 3.05, false, BASE_Y + h - 0.22);

    const roomCfg = INTERIOR_ROOMS[roomId];
    const exitZ = roomCfg ? roomCfg.spawnZ + 2.5 : d * 0.5 - 1.2;
    addFloatingDoorMarker(
      cx, exitZ,
      'exit_interior',
      'Tekan [E] atau [X] untuk Keluar ke Kota',
      true,
      0xef4444,
      { interiorId: roomId },
      BASE_Y + 0.04,
      rg
    );
    return rg;
  }

  function addPottedPlant(parts, px, pz) {
    parts.push(
      { geo: new THREE.CylinderGeometry(0.28, 0.2, 0.42, 7), mat: MAT.foliagePot, x: px, y: 0.21, z: pz },
      { geo: new THREE.CylinderGeometry(0.24, 0.24, 0.05, 7), mat: MAT.treeTrunk, x: px, y: 0.42, z: pz },
      { geo: new THREE.CylinderGeometry(0.05, 0.06, 0.45, 5), mat: MAT.treeTrunk, x: px, y: 0.65, z: pz },
      { geo: new THREE.BoxGeometry(0.56, 0.4, 0.56), mat: MAT.treeLeafA, x: px, y: 0.96, z: pz, ry: 0.35 },
      { geo: new THREE.BoxGeometry(0.4, 0.34, 0.4), mat: MAT.treeLeafB, x: px, y: 1.24, z: pz, ry: 0.95 }
    );
  }

  function addOfficeChair(parts, x, z, rotY = 0, seatMat = MAT.sofaFabric) {
    const sin = Math.sin(rotY);
    const cos = Math.cos(rotY);
    parts.push(
      { geo: new THREE.CylinderGeometry(0.06, 0.22, 0.42, 6), mat: MAT.poleIron, x, y: 0.21, z },
      { geo: new THREE.BoxGeometry(0.52, 0.09, 0.52), mat: seatMat, x, y: 0.46, z, ry: rotY },
      { geo: new THREE.BoxGeometry(0.5, 0.54, 0.09), mat: seatMat, x: x - sin * 0.22, y: 0.74, z: z - cos * 0.22, ry: rotY }
    );
  }

  function addPcStation(parts, x, z, deskTopY = 1.08, rotY = 0) {
    const sin = Math.sin(rotY);
    const cos = Math.cos(rotY);
    parts.push(
      { geo: new THREE.BoxGeometry(0.14, 0.14, 0.12), mat: MAT.poleIron, x, y: deskTopY + 0.07, z, ry: rotY },
      { geo: new THREE.BoxGeometry(0.62, 0.38, 0.06), mat: MAT.poleIron, x, y: deskTopY + 0.3, z, ry: rotY },
      { geo: new THREE.BoxGeometry(0.54, 0.3, 0.02), mat: MAT.atmScreen, x: x + sin * 0.03, y: deskTopY + 0.3, z: z + cos * 0.03, ry: rotY },
      { geo: new THREE.BoxGeometry(0.46, 0.03, 0.18), mat: MAT.poleIron, x: x + sin * 0.24, y: deskTopY + 0.018, z: z + cos * 0.24, ry: rotY }
    );
  }

  function createCityCrestMaterial() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 10;
    ctx.strokeRect(10, 10, 236, 236);
    ctx.fillStyle = '#1e3a8a';
    ctx.beginPath();
    ctx.moveTo(46, 38);
    ctx.lineTo(210, 38);
    ctx.lineTo(210, 148);
    ctx.quadraticCurveTo(128, 224, 46, 148);
    ctx.closePath();
    ctx.fill();
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#fde047';
    ctx.stroke();
    // Siluet gunung Priangan & matahari emas
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(128, 86, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#15803d';
    ctx.beginPath();
    ctx.moveTo(56, 148);
    ctx.lineTo(106, 94);
    ctx.lineTo(144, 126);
    ctx.lineTo(174, 98);
    ctx.lineTo(200, 148);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('PRIANGAN BARU', 128, 228);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = Math.min(4, renderer?.capabilities?.getMaxAnisotropy?.() || 1);
    return new THREE.MeshBasicMaterial({ map: tex });
  }

  function createPatrolScheduleMaterial() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, 512, 256);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 8;
    ctx.strokeRect(8, 8, 496, 240);
    ctx.fillStyle = '#1e3a8a';
    ctx.fillRect(16, 16, 480, 48);
    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 24px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('JADWAL PATROLI & PIKET SPKT POLRES', 256, 48);
    ctx.textAlign = 'left';
    ctx.font = 'bold 19px sans-serif';
    ctx.fillStyle = '#e2e8f0';
    ctx.fillText('06:00 - 14:00  |  Regu Alpha  |  Alun-Alun & Balai Kota', 28, 98);
    ctx.fillText('14:00 - 22:00  |  Regu Bravo  |  Bank, Pasar Baru & Danau', 28, 138);
    ctx.fillText('22:00 - 06:00  |  Regu Charlie |  Tambang & Griya Priangan', 28, 178);
    ctx.fillStyle = '#4ade80';
    ctx.fillText('HOTLINE DARURAT POLRES: 110  ·  PATROLI AKTIF 24 JAM', 28, 222);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = Math.min(4, renderer?.capabilities?.getMaxAnisotropy?.() || 1);
    return new THREE.MeshBasicMaterial({ map: tex });
  }

  // 1) INTERIOR BALAI KOTA & RUANG RAPAT WALI KOTA (X = 0, Y = -500, Z = 0)
  (function buildBalaiKotaInterior() {
    const cx = 0, w = 22, d = 16, h = 5.2;
    const rg = createClosedInteriorShell('balai_kota', cx, w, d, h, MAT.interiorWallCream, MAT.marbleFloor, MAT.roofTerracotta);
    const parts = [
      // Karpet Merah Panjang menuju Podium Utama
      { geo: new THREE.BoxGeometry(3.0, 0.025, 10.6), mat: MAT.carpetRed, x: 0, y: 0.015, z: 0.9 },
      { geo: new THREE.BoxGeometry(3.2, 0.02, 10.8), mat: MAT.mosqueGold, x: 0, y: 0.01, z: 0.9 },
      // Panggung Podium Wali Kota di sisi Utara
      { geo: new THREE.BoxGeometry(6.2, 0.24, 3.0), mat: MAT.decoTrim, x: 0, y: 0.12, z: -5.5 },
      { geo: new THREE.BoxGeometry(1.55, 1.18, 0.78), mat: MAT.warmWood, x: 0, y: 0.82, z: -4.45 },
      { geo: new THREE.BoxGeometry(1.68, 0.08, 0.86), mat: MAT.mosqueGold, x: 0, y: 1.42, z: -4.45 },
      // Bendera Merah Putih di sebelah Podium
      { geo: new THREE.CylinderGeometry(0.18, 0.22, 0.16, 8), mat: MAT.brassGold, x: -2.4, y: 0.32, z: -5.8 },
      { geo: new THREE.CylinderGeometry(0.04, 0.045, 3.1, 8), mat: MAT.brassGold, x: -2.4, y: 1.9, z: -5.8 },
      { geo: new THREE.SphereGeometry(0.09, 8, 6), mat: MAT.oreGoldGlow, x: -2.4, y: 3.5, z: -5.8 },
      { geo: new THREE.BoxGeometry(1.25, 0.42, 0.05), mat: MAT.barrierRed, x: -1.75, y: 3.14, z: -5.8 },
      { geo: new THREE.BoxGeometry(1.25, 0.42, 0.05), mat: MAT.barrierWhite, x: -1.75, y: 2.72, z: -5.8 },
      // Meja Kerja Wali Kota di belakang Podium
      { geo: new THREE.BoxGeometry(2.4, 0.78, 0.92), mat: MAT.woodFurniture, x: 0, y: 0.62, z: -6.15 },
      // Meja Rapat Panjang Sidang Kabinet (Sayap Kiri)
      { geo: new THREE.BoxGeometry(2.5, 0.78, 7.2), mat: MAT.warmWood, x: -6.2, y: 0.39, z: -0.8 },
      { geo: new THREE.BoxGeometry(2.3, 0.04, 6.8), mat: MAT.carpetGreen, x: -6.2, y: 0.79, z: -0.8 },
      // Loket Pelayanan Kependudukan (Sayap Kanan)
      { geo: new THREE.BoxGeometry(3.8, 1.02, 0.92), mat: MAT.polresBlue, x: 6.4, y: 0.51, z: -2.2 },
      { geo: new THREE.BoxGeometry(3.96, 0.08, 1.04), mat: MAT.floorTile, x: 6.4, y: 1.06, z: -2.2 },
      { geo: new THREE.BoxGeometry(3.75, 0.86, 0.08), mat: MAT.cartGlass, x: 6.4, y: 1.52, z: -1.78 },
      // Kursi Tunggu Warga di depan Loket Kependudukan
      { geo: new THREE.BoxGeometry(2.4, 0.44, 0.58), mat: MAT.sofaAccent, x: 6.4, y: 0.22, z: 0.9 },
      { geo: new THREE.BoxGeometry(2.4, 0.48, 0.12), mat: MAT.sofaAccent, x: 6.4, y: 0.6, z: 1.13 }
    ];
    // Kursi Rapat Berjejer (kiri, kanan, ujung kepala meja)
    [-3.2, -1.6, 0.0, 1.6].forEach((cz) => {
      addOfficeChair(parts, -7.85, cz, Math.PI / 2, MAT.sofaFabric);
      addOfficeChair(parts, -4.55, cz, -Math.PI / 2, MAT.sofaFabric);
    });
    addOfficeChair(parts, -6.2, -4.85, 0, MAT.carpetRed);
    addOfficeChair(parts, 0, -6.9, 0, MAT.carpetRed);
    // Komputer Low-Poly di Meja Wali Kota & Loket KTP/SIM
    addPcStation(parts, 0, -6.15, 1.02, 0);
    addPcStation(parts, 5.5, -2.25, 1.1, 0);
    addPcStation(parts, 7.2, -2.25, 1.1, 0);
    addPottedPlant(parts, -9.6, -6.6);
    addPottedPlant(parts, 9.6, -6.6);
    mergeStaticParts(rg, parts);

    addBoxCollider(cx, -5.5, 6.3, 3.1, BASE_Y + 2.5, BASE_Y - 2);
    addBoxCollider(cx - 6.2, -0.8, 3.8, 7.8, BASE_Y + 2.5, BASE_Y - 2);
    addBoxCollider(cx + 6.4, -2.2, 4.0, 1.2, BASE_Y + 2.5, BASE_Y - 2);
    addBoxCollider(cx + 6.4, 0.95, 2.5, 0.75, BASE_Y + 1.5, BASE_Y - 2);

    // Lambang Kota Priangan Baru di Podium & Papan Informasi Digital Real-Time
    const crestMat = createCityCrestMaterial();
    const podiumCrest = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 0.75), crestMat);
    podiumCrest.position.set(0, 0.88, -4.04);
    const wallCrest = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 1.15), crestMat);
    wallCrest.position.set(2.4, 2.2, -5.95);

    interiorTreasuryBoardState.material = new THREE.MeshBasicMaterial({
      map: publicInfoBoardState.material?.map || null,
      color: 0xffffff
    });
    const boardFrame = new THREE.Mesh(new THREE.BoxGeometry(6.8, 3.25, 0.14), MAT.poleIron);
    boardFrame.position.set(0, 2.9, -d * 0.5 + 0.44);
    const boardFace = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 2.95), interiorTreasuryBoardState.material);
    boardFace.position.set(0, 2.9, -d * 0.5 + 0.52);
    const loketSign = createMountedSignboard(
      4.0, 0.76, 0.1,
      'LOKET PELAYANAN KEPENDUDUKAN', 'PEMBUATAN KTP, SIM & KEUANGAN WARGA', '#1e3a8a', '#facc15', false, false
    );
    loketSign.position.set(6.4, 2.55, -2.2);
    const rapatSign = createMountedSignboard(
      4.4, 0.76, 0.1,
      'RUANG RAPAT SIDANG KABINET', 'MUSYAWARAH & KEBIJAKAN KOTA PRIANGAN', '#7c2d12', '#fde047', false, false
    );
    rapatSign.rotation.y = Math.PI / 2;
    rapatSign.position.set(-w * 0.5 + 0.45, 2.8, -0.8);
    rg.add(podiumCrest, wallCrest, boardFrame, boardFace, loketSign, rapatSign);

    addFloatingDoorMarker(
      cx, -3.2, 'balaikota',
      'Tekan [E] untuk Panel Pemerintahan Wali Kota & Status Kas Kota',
      false, 0xfde047, null, BASE_Y + 0.04, rg
    );
    addFloatingDoorMarker(
      cx + 6.4, -0.4, 'self_service_kiosk',
      'Tekan [E] Buat KTP / SIM & Layanan Kependudukan',
      false, 0x38bdf8, { kioskId: 'dishub' }, BASE_Y + 0.04, rg
    );
    addFloatingDoorMarker(
      cx + 6.4, 2.8, 'finance_desk',
      'Tekan [E] untuk Panel Manajemen Keuangan Daerah [O]',
      false, 0xfbbf24, null, BASE_Y + 0.04, rg
    );

    // Meja Pendaftaran Paguyuban Warga & Donasi Kas Kota di Balai Kota
    const pgyDesk = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.92, 0.86), MAT.warmWood);
    pgyDesk.position.set(-3.2, 0.46, 3.0);
    const pgyTop = new THREE.Mesh(new THREE.BoxGeometry(2.74, 0.08, 0.96), MAT.mosqueGold);
    pgyTop.position.set(-3.2, 0.96, 3.0);
    const pgySign = createMountedSignboard(
      2.6, 0.6, 0.08,
      'MEJA PAGUYUBAN WARGA', 'DAFTAR KOMUNITAS & KAS KOTA', '#065f46', '#fde047', false, false
    );
    pgySign.position.set(-3.2, 1.85, 2.6);
    rg.add(pgyDesk, pgyTop, pgySign);
    addBoxCollider(cx - 3.2, 3.0, 2.8, 1.05, BASE_Y + 2.2, BASE_Y - 2);
    addFloatingDoorMarker(
      cx - 3.2, 4.3, 'paguyuban_desk',
      'Tekan [E] Meja Pendaftaran Paguyuban & Kontribusi Kas Kota',
      false, 0x34d399, null, BASE_Y + 0.04, rg
    );
  })();

  // 2) INTERIOR KANTOR POLRES & 2 SEL TAHANAN (X = 200, Y = -500, Z = 0)
  (function buildPolresInterior() {
    const cx = 200, w = 20, d = 15, h = 4.8;
    const rg = createClosedInteriorShell('polres', cx, w, d, h, MAT.interiorWallCool, MAT.floorTile, MAT.polresBlue);
    const parts = [
      // Meja Piket SPKT di Bagian Depan Kiri
      { geo: new THREE.BoxGeometry(4.6, 1.0, 0.96), mat: MAT.polresBlue, x: -4.8, y: 0.5, z: -0.6 },
      { geo: new THREE.BoxGeometry(4.76, 0.08, 1.08), mat: MAT.floorTile, x: -4.8, y: 1.04, z: -0.6 },
      { geo: new THREE.BoxGeometry(4.4, 0.55, 0.08), mat: MAT.cartGlass, x: -4.8, y: 1.36, z: -0.14 },
      // Meja Petugas Piket & Rak Arsip di Belakang SPKT
      { geo: new THREE.BoxGeometry(1.7, 0.74, 0.8), mat: MAT.woodFurniture, x: -4.8, y: 0.37, z: -3.2 },
      { geo: new THREE.BoxGeometry(1.0, 2.2, 0.65), mat: MAT.metalRack, x: -8.6, y: 1.1, z: -5.4 },
      { geo: new THREE.BoxGeometry(1.0, 2.2, 0.65), mat: MAT.metalRack, x: -8.6, y: 1.1, z: -3.6 },
      { geo: new THREE.BoxGeometry(0.92, 0.06, 0.05), mat: MAT.cartSteel, x: -8.1, y: 1.55, z: -5.4 },
      { geo: new THREE.BoxGeometry(0.92, 0.06, 0.05), mat: MAT.cartSteel, x: -8.1, y: 1.55, z: -3.6 },
      // Kursi Tunggu Warga di Area Pelayanan
      { geo: new THREE.BoxGeometry(2.8, 0.44, 0.6), mat: MAT.polresBlue, x: -4.8, y: 0.22, z: 2.8 },
      { geo: new THREE.BoxGeometry(2.8, 0.5, 0.12), mat: MAT.polresBlue, x: -4.8, y: 0.6, z: 3.04 },
      // 2 Ruang Sel Tahanan Berjeruji Besi Vertikal (Sisi Kanan/Belakang)
      { geo: new THREE.BoxGeometry(0.3, 3.6, 5.7), mat: MAT.cellConcrete, x: 1.4, y: 1.8, z: -4.25 },
      { geo: new THREE.BoxGeometry(0.28, 3.6, 5.7), mat: MAT.cellConcrete, x: 5.5, y: 1.8, z: -4.25 },
      { geo: new THREE.BoxGeometry(8.2, 0.28, 0.28), mat: MAT.poleIron, x: 5.5, y: 3.45, z: -1.4 },
      // Bangku Beton di dalam Sel Tahanan 01 & Sel Tahanan 02
      { geo: new THREE.BoxGeometry(2.6, 0.44, 0.72), mat: MAT.cellConcrete, x: 3.45, y: 0.22, z: -6.2 },
      { geo: new THREE.BoxGeometry(2.6, 0.44, 0.72), mat: MAT.cellConcrete, x: 7.55, y: 0.22, z: -6.2 },
      { geo: new THREE.BoxGeometry(0.55, 0.42, 0.55), mat: MAT.cartSteel, x: 2.2, y: 0.21, z: -4.6 },
      { geo: new THREE.BoxGeometry(0.55, 0.42, 0.55), mat: MAT.cartSteel, x: 6.3, y: 0.21, z: -4.6 }
    ];
    // Jeruji Besi Vertikal untuk Sel 01 & Sel 02 (disisakan celah pintu sel di tengah masing-masing)
    for (let bx = 1.75; bx <= 9.35; bx += 0.38) {
      if ((bx > 2.9 && bx < 4.0) || (bx > 7.0 && bx < 8.1) || Math.abs(bx - 5.5) < 0.2) continue;
      parts.push({ geo: new THREE.CylinderGeometry(0.045, 0.045, 3.35, 6), mat: MAT.poleIron, x: bx, y: 1.68, z: -1.4 });
    }
    addPcStation(parts, -5.8, -0.65, 1.08, 0);
    addPcStation(parts, -3.8, -0.65, 1.08, 0);
    addOfficeChair(parts, -4.8, -2.0, 0, MAT.sofaFabric);
    mergeStaticParts(rg, parts);

    addBoxCollider(cx - 4.8, -0.6, 4.8, 1.2, BASE_Y + 2.5, BASE_Y - 2);
    addBoxCollider(cx - 4.8, -3.2, 1.85, 0.95, BASE_Y + 2.5, BASE_Y - 2);
    addBoxCollider(cx - 8.6, -4.5, 1.15, 3.1, BASE_Y + 2.5, BASE_Y - 2);
    addBoxCollider(cx - 4.8, 2.85, 2.95, 0.75, BASE_Y + 1.5, BASE_Y - 2);
    addBoxCollider(cx + 1.4, -4.25, 0.45, 5.8, BASE_Y + 3.8, BASE_Y - 2);
    addBoxCollider(cx + 5.5, -4.25, 0.42, 5.8, BASE_Y + 3.8, BASE_Y - 2);
    addBoxCollider(cx + 2.35, -1.4, 1.5, 0.35, BASE_Y + 3.8, BASE_Y - 2);
    addBoxCollider(cx + 4.65, -1.4, 1.5, 0.35, BASE_Y + 3.8, BASE_Y - 2);
    addBoxCollider(cx + 6.45, -1.4, 1.5, 0.35, BASE_Y + 3.8, BASE_Y - 2);
    addBoxCollider(cx + 8.75, -1.4, 1.5, 0.35, BASE_Y + 3.8, BASE_Y - 2);
    addBoxCollider(cx + 3.45, -6.2, 2.75, 0.85, BASE_Y + 2.0, BASE_Y - 2);
    addBoxCollider(cx + 7.55, -6.2, 2.75, 0.85, BASE_Y + 2.0, BASE_Y - 2);

    const patrolBoard = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 2.1), createPatrolScheduleMaterial());
    patrolBoard.position.set(-4.8, 2.55, -d * 0.5 + 0.45);
    const deskSign = createMountedSignboard(
      4.4, 0.74, 0.1,
      'MEJA PIKET SPKT POLRES', 'PELAYANAN LAPORAN WARGA & IZIN ACARA', '#1e3a8a', '#93c5fd', false, false
    );
    deskSign.position.set(-4.8, 2.45, -0.6);
    const cellSign1 = createMountedSignboard(
      3.1, 0.65, 0.1,
      'SEL TAHANAN 01', 'RUANG PENAHANAN SEMENTARA', '#7f1d1d', '#fde047', false, false
    );
    cellSign1.position.set(3.45, 3.85, -1.35);
    const cellSign2 = createMountedSignboard(
      3.1, 0.65, 0.1,
      'SEL TAHANAN 02', 'RUANG PENAHANAN SEMENTARA', '#7f1d1d', '#fde047', false, false
    );
    cellSign2.position.set(7.55, 3.85, -1.35);
    rg.add(patrolBoard, deskSign, cellSign1, cellSign2);

    addFloatingDoorMarker(
      cx - 4.8, 1.0, 'self_service_kiosk',
      'Tekan [E] untuk Layanan Meja Piket SPKT & Izin Acara',
      false, 0x3b82f6, { kioskId: 'keamanan' }, BASE_Y + 0.04, rg
    );
  })();

  // 3) INTERIOR RUMAH SAKIT / IGD (X = 400, Y = -500, Z = 0)
  (function buildHospitalInterior() {
    const cx = 400, w = 22, d = 15, h = 4.8;
    const rg = createClosedInteriorShell('rumah_sakit', cx, w, d, h, MAT.interiorWallMint, MAT.floorTile, MAT.emsEmerald);
    const parts = [
      // Aksen Dinding Hijau/Biru Medis
      { geo: new THREE.BoxGeometry(w - 0.8, 0.24, 0.08), mat: MAT.dealerAccent, x: 0, y: 1.25, z: -d * 0.5 + 0.42 },
      // Meja Resepsionis IGD (Kiri)
      { geo: new THREE.BoxGeometry(4.0, 1.0, 0.95), mat: MAT.emsEmerald, x: -6.6, y: 0.5, z: -0.8 },
      { geo: new THREE.BoxGeometry(4.15, 0.08, 1.05), mat: MAT.floorTile, x: -6.6, y: 1.04, z: -0.8 },
      { geo: new THREE.BoxGeometry(0.55, 0.16, 0.08), mat: MAT.taillightGlow, x: -6.6, y: 0.58, z: -0.3 },
      { geo: new THREE.BoxGeometry(0.16, 0.55, 0.08), mat: MAT.taillightGlow, x: -6.6, y: 0.58, z: -0.3 },
      // Lemari Obat Berkaca Transparan (Dinding Kiri & Utara)
      { geo: new THREE.BoxGeometry(2.6, 2.2, 0.68), mat: MAT.cartSteel, x: -6.6, y: 1.1, z: -6.4 },
      { geo: new THREE.BoxGeometry(2.42, 1.85, 0.06), mat: MAT.cartGlass, x: -6.6, y: 1.15, z: -6.04 },
      { geo: new THREE.BoxGeometry(0.55, 0.34, 0.42), mat: MAT.emsEmerald, x: -7.2, y: 1.55, z: -6.35 },
      { geo: new THREE.BoxGeometry(0.55, 0.34, 0.42), mat: MAT.dealerAccent, x: -6.6, y: 1.05, z: -6.35 },
      { geo: new THREE.BoxGeometry(0.55, 0.34, 0.42), mat: MAT.taillightGlow, x: -6.0, y: 1.55, z: -6.35 },
      // Kursi Tunggu Pasien IGD
      { geo: new THREE.BoxGeometry(2.6, 0.44, 0.58), mat: MAT.dealerAccent, x: -6.6, y: 0.22, z: 2.8 },
      { geo: new THREE.BoxGeometry(2.6, 0.48, 0.12), mat: MAT.dealerAccent, x: -6.6, y: 0.6, z: 3.04 }
    ];
    addPcStation(parts, -7.4, -0.85, 1.08, 0);
    addPcStation(parts, -5.8, -0.85, 1.08, 0);
    addOfficeChair(parts, -6.6, -2.1, 0, MAT.sofaFabric);

    // 4 Ranjang Pasien + Tiang Infus + Tirai Pemisah Antar-Bilik
    [-1.4, 1.8, 5.0, 8.2].forEach((bx, idx) => {
      parts.push(
        { geo: new THREE.BoxGeometry(1.4, 0.32, 2.25), mat: MAT.cartSteel, x: bx, y: 0.24, z: -3.6 },
        { geo: new THREE.BoxGeometry(1.3, 0.16, 2.1), mat: MAT.bedSheet, x: bx, y: 0.48, z: -3.6 },
        { geo: new THREE.BoxGeometry(1.32, 0.11, 1.25), mat: MAT.bedBlanketGreen, x: bx, y: 0.54, z: -3.2 },
        { geo: new THREE.BoxGeometry(0.88, 0.12, 0.42), mat: MAT.pillow, x: bx, y: 0.6, z: -4.38 },
        // Tiang Infus di samping kepala ranjang
        { geo: new THREE.CylinderGeometry(0.18, 0.22, 0.06, 6), mat: MAT.cartSteel, x: bx + 0.92, y: 0.03, z: -4.45 },
        { geo: new THREE.CylinderGeometry(0.03, 0.03, 2.05, 6), mat: MAT.scooterChrome, x: bx + 0.92, y: 1.05, z: -4.45 },
        { geo: new THREE.BoxGeometry(0.18, 0.26, 0.1), mat: MAT.cartGlass, x: bx + 0.82, y: 1.82, z: -4.45 }
      );
      if (idx < 3) {
        const curtainX = bx + 1.6;
        parts.push(
          { geo: new THREE.CylinderGeometry(0.025, 0.025, 2.7, 6), mat: MAT.scooterChrome, x: curtainX, y: 2.55, z: -3.6, rx: Math.PI / 2 },
          { geo: new THREE.BoxGeometry(0.06, 1.95, 2.5), mat: MAT.curtainBlue, x: curtainX, y: 1.55, z: -3.6 }
        );
      }
      addBoxCollider(cx + bx, -3.6, 1.55, 2.35, BASE_Y + 2.0, BASE_Y - 2);
    });
    mergeStaticParts(rg, parts);

    addBoxCollider(cx - 6.6, -0.8, 4.2, 1.2, BASE_Y + 2.5, BASE_Y - 2);
    addBoxCollider(cx - 6.6, -6.4, 2.7, 0.8, BASE_Y + 2.5, BASE_Y - 2);
    addBoxCollider(cx - 6.6, 2.85, 2.7, 0.75, BASE_Y + 1.5, BASE_Y - 2);

    const igdSign = createMountedSignboard(
      6.4, 0.85, 0.1,
      'UNIT GAWAT DARURAT (IGD) EMS', 'RESEPSIONIS, FARMASI & 4 BILIK PERAWATAN PASIEN', '#064e3b', '#6ee7b7', false, false
    );
    igdSign.position.set(0, 3.15, -d * 0.5 + 0.48);
    rg.add(igdSign);

    addFloatingDoorMarker(
      cx - 6.6, 0.9, 'self_service_kiosk',
      'Tekan [E] untuk Resepsionis & Farmasi Obat IGD',
      false, 0x10b981, { kioskId: 'dinkes' }, BASE_Y + 0.04, rg
    );
    addFloatingDoorMarker(
      cx + 3.4, -0.9, 'hospital_bed',
      'Tekan [E] Berobat / Pulihkan Darah (Ranjang Pasien IGD)',
      false, 0x38bdf8, null, BASE_Y + 0.04, rg
    );
  })();

  // 4) INTERIOR RUMAH WARGA / GRIYA PRIANGAN (X = 600, Y = -500, Z = 0)
  (function buildHomeInterior() {
    const cx = 600, w = 15, d = 12, h = 4.2;
    const rg = createClosedInteriorShell('rumah_warga', cx, w, d, h, MAT.interiorWallCream, MAT.woodFloor, MAT.woodFurniture);
    const parts = [
      // Sekat Terbuka Tanpa Pintu Sempit (Dapur <-> Ruang Tamu <-> Kamar Tidur)
      { geo: new THREE.BoxGeometry(4.4, 2.8, 0.2), mat: MAT.interiorWallCream, x: -4.9, y: 1.4, z: -1.1 },
      { geo: new THREE.BoxGeometry(0.2, 2.8, 5.0), mat: MAT.interiorWallCream, x: 0.8, y: 1.4, z: -3.2 },
      // A. RUANG TAMU (Depan-Kiri): Karpet, Sofa L, Meja Kopi & TV Dinding
      { geo: new THREE.BoxGeometry(4.6, 0.025, 3.6), mat: MAT.carpetGreen, x: -3.8, y: 0.015, z: 2.0 },
      { geo: new THREE.BoxGeometry(2.7, 0.42, 0.88), mat: MAT.sofaFabric, x: -3.6, y: 0.21, z: 0.45 },
      { geo: new THREE.BoxGeometry(2.7, 0.5, 0.2), mat: MAT.sofaAccent, x: -3.6, y: 0.62, z: 0.11 },
      { geo: new THREE.BoxGeometry(0.88, 0.42, 2.0), mat: MAT.sofaFabric, x: -5.45, y: 0.21, z: 1.9 },
      { geo: new THREE.BoxGeometry(0.2, 0.5, 2.0), mat: MAT.sofaAccent, x: -5.79, y: 0.62, z: 1.9 },
      { geo: new THREE.BoxGeometry(1.45, 0.42, 0.82), mat: MAT.warmWood, x: -3.6, y: 0.21, z: 2.15 },
      // Rak & TV Dinding
      { geo: new THREE.BoxGeometry(2.2, 0.44, 0.56), mat: MAT.woodFurniture, x: -4.7, y: 0.22, z: -0.68 },
      { geo: new THREE.BoxGeometry(1.8, 1.0, 0.08), mat: MAT.poleIron, x: -4.7, y: 1.65, z: -0.94 },
      { geo: new THREE.BoxGeometry(1.66, 0.86, 0.04), mat: MAT.atmScreen, x: -4.7, y: 1.65, z: -0.88 },
      // B. AREA DAPUR MINI (Belakang-Kiri): Meja Dapur, Kompor & Kulkas Kecil
      { geo: new THREE.BoxGeometry(3.8, 0.9, 0.85), mat: MAT.woodFurniture, x: -3.4, y: 0.45, z: -5.15 },
      { geo: new THREE.BoxGeometry(3.9, 0.06, 0.92), mat: MAT.floorTile, x: -3.4, y: 0.93, z: -5.15 },
      { geo: new THREE.BoxGeometry(0.7, 0.05, 0.52), mat: MAT.cartSteel, x: -4.4, y: 0.95, z: -5.15 }, // Bak cuci piring
      { geo: new THREE.BoxGeometry(0.95, 0.08, 0.62), mat: MAT.poleIron, x: -2.6, y: 0.97, z: -5.15 }, // Kompor 2 tungku
      { geo: new THREE.CylinderGeometry(0.18, 0.18, 0.16, 8), mat: MAT.cartSteel, x: -2.8, y: 1.09, z: -5.15 },
      { geo: new THREE.BoxGeometry(0.82, 1.58, 0.78), mat: MAT.bedSheet, x: -6.4, y: 0.79, z: -5.15 }, // Kulkas kecil
      { geo: new THREE.BoxGeometry(0.76, 0.04, 0.06), mat: MAT.cartSteel, x: -6.4, y: 1.02, z: -4.74 },
      { geo: new THREE.BoxGeometry(1.5, 0.76, 0.72), mat: MAT.warmWood, x: -3.8, y: 0.38, z: -2.8 }, // Meja makan mini
      // C. KAMAR TIDUR (Kanan): Tempat Tidur, Lemari Pakaian & Meja Kerja
      { geo: new THREE.BoxGeometry(1.7, 0.3, 2.25), mat: MAT.woodFurniture, x: 5.2, y: 0.15, z: -4.2 },
      { geo: new THREE.BoxGeometry(1.58, 0.18, 2.1), mat: MAT.bedSheet, x: 5.2, y: 0.39, z: -4.2 },
      { geo: new THREE.BoxGeometry(1.6, 0.12, 1.25), mat: MAT.bedBlanket, x: 5.2, y: 0.45, z: -3.8 },
      { geo: new THREE.BoxGeometry(1.05, 0.12, 0.42), mat: MAT.pillow, x: 5.2, y: 0.54, z: -4.98 },
      { geo: new THREE.BoxGeometry(0.55, 0.48, 0.5), mat: MAT.woodFurniture, x: 6.6, y: 0.24, z: -5.0 },
      { geo: new THREE.CylinderGeometry(0.14, 0.16, 0.24, 6), mat: MAT.lampWarm, x: 6.6, y: 0.64, z: -5.0 },
      // Lemari Pakaian
      { geo: new THREE.BoxGeometry(1.45, 2.15, 0.68), mat: MAT.woodFurniture, x: 6.3, y: 1.075, z: 0.6 },
      { geo: new THREE.BoxGeometry(1.25, 1.82, 0.05), mat: MAT.woodFloor, x: 6.3, y: 1.075, z: 0.25 },
      // Brankas / Lemari Penyimpanan Rumah (Stash)
      { geo: new THREE.BoxGeometry(0.76, 1.08, 0.72), mat: MAT.poleIron, x: 6.5, y: 0.54, z: -2.5 },
      { geo: new THREE.BoxGeometry(0.05, 0.86, 0.56), mat: MAT.cartSteel, x: 6.11, y: 0.54, z: -2.5 },
      { geo: new THREE.CylinderGeometry(0.08, 0.08, 0.08, 8), mat: MAT.mosqueGold, x: 6.07, y: 0.58, z: -2.38, rotZ: Math.PI / 2 },
      // Meja Kerja + Kursi + Laptop
      { geo: new THREE.BoxGeometry(1.55, 0.74, 0.78), mat: MAT.warmWood, x: 2.3, y: 0.37, z: -4.95 }
    ];
    addPcStation(parts, 2.3, -5.05, 0.74, 0);
    addOfficeChair(parts, 2.3, -3.95, 0, MAT.sofaFabric);
    addPottedPlant(parts, -6.5, 4.9);
    mergeStaticParts(rg, parts);

    addBoxCollider(cx - 4.9, -1.1, 4.5, 0.3, BASE_Y + 3.0, BASE_Y - 2);
    addBoxCollider(cx + 0.8, -3.2, 0.3, 5.1, BASE_Y + 3.0, BASE_Y - 2);
    addBoxCollider(cx - 3.6, 0.45, 2.85, 1.0, BASE_Y + 2.0, BASE_Y - 2);
    addBoxCollider(cx - 5.45, 1.9, 1.0, 2.1, BASE_Y + 2.0, BASE_Y - 2);
    addBoxCollider(cx - 3.6, 2.15, 1.6, 0.95, BASE_Y + 1.5, BASE_Y - 2);
    addBoxCollider(cx - 4.7, -0.68, 2.3, 0.68, BASE_Y + 2.0, BASE_Y - 2);
    addBoxCollider(cx - 3.4, -5.15, 3.95, 0.98, BASE_Y + 2.2, BASE_Y - 2);
    addBoxCollider(cx - 6.4, -5.15, 0.95, 0.9, BASE_Y + 2.2, BASE_Y - 2);
    addBoxCollider(cx - 3.8, -2.8, 1.6, 0.85, BASE_Y + 1.8, BASE_Y - 2);
    addBoxCollider(cx + 5.2, -4.2, 1.85, 2.35, BASE_Y + 2.0, BASE_Y - 2);
    addBoxCollider(cx + 6.3, 0.6, 1.55, 0.78, BASE_Y + 2.5, BASE_Y - 2);
    addBoxCollider(cx + 6.5, -2.5, 0.88, 0.84, BASE_Y + 2.0, BASE_Y - 2);
    addBoxCollider(cx + 2.3, -4.95, 1.65, 0.9, BASE_Y + 2.0, BASE_Y - 2);

    addFloatingDoorMarker(
      cx + 5.0, 0.6, 'wardrobe',
      'Tekan [E] untuk Membuka Lemari Pakaian & Ganti Avatar',
      false, 0xc084fc, { label: 'Lemari Rumah Griya Priangan' }, BASE_Y + 0.04, rg
    );
    addFloatingDoorMarker(
      cx - 2.6, -3.7, 'home_kitchen',
      'Tekan [E] untuk Memasak di Dapur Rumah',
      false, 0xf97316, null, BASE_Y + 0.04, rg
    );
    addFloatingDoorMarker(
      cx + 3.6, -4.0, 'home_bed',
      'Tekan [E] untuk Istirahat di Kasur (Pulih HP & Stamina 100%)',
      false, 0x38bdf8, null, BASE_Y + 0.04, rg
    );
    addFloatingDoorMarker(
      cx + 5.1, -2.5, 'home_stash',
      'Tekan [E] untuk Membuka Brankas / Lemari Penyimpanan Rumah',
      false, 0xfacc15, null, BASE_Y + 0.04, rg
    );
  })();

  // 5) INTERIOR MUSEUM ASIA AFRIKA (X = 800, Y = -500, Z = 0)
  (function buildMuseumInterior() {
    const cx = 800, w = 20, d = 14, h = 5.0;
    const rg = createClosedInteriorShell('museum', cx, w, d, h, MAT.interiorWallCream, MAT.floorTile, MAT.decoTrim);
    const parts = [
      // Karpet Merah Galeri Tengah & Podium Kurator
      { geo: new THREE.BoxGeometry(3.4, 0.025, 10.6), mat: MAT.carpetRed, x: 0, y: 0.015, z: -0.2 },
      { geo: new THREE.BoxGeometry(2.8, 1.05, 0.9), mat: MAT.woodFurniture, x: 0, y: 0.525, z: -5.2 },
      { geo: new THREE.BoxGeometry(2.95, 0.08, 1.0), mat: MAT.mosqueGold, x: 0, y: 1.08, z: -5.2 }
    ];
    // 4 Etalase Kaca Artefak Sejarah Priangan & Asia Afrika
    [
      { x: -6.2, z: -3.2, artMat: MAT.mosqueGold },
      { x: -3.0, z: -0.2, artMat: MAT.oreGoldGlow },
      { x: 3.0, z: -0.2, artMat: MAT.oreCyanGlow },
      { x: 6.2, z: -3.2, artMat: MAT.decoTrim }
    ].forEach((ped) => {
      parts.push(
        { geo: new THREE.BoxGeometry(1.5, 0.95, 1.5), mat: MAT.decoBase, x: ped.x, y: 0.475, z: ped.z },
        { geo: new THREE.BoxGeometry(0.55, 0.55, 0.55), mat: ped.artMat, x: ped.x, y: 1.25, z: ped.z },
        { geo: new THREE.BoxGeometry(1.36, 0.95, 1.36), mat: MAT.cartGlass, x: ped.x, y: 1.42, z: ped.z }
      );
      addBoxCollider(cx + ped.x, ped.z, 1.65, 1.65, BASE_Y + 2.4, BASE_Y - 2);
    });
    mergeStaticParts(rg, parts);
    addBoxCollider(cx, -5.2, 3.0, 1.1, BASE_Y + 2.2, BASE_Y - 2);

    const museumSign = createMountedSignboard(
      6.8, 0.9, 0.1,
      'MUSEUM KONFERENSI ASIA AFRIKA', 'GALERI SEJARAH & WARISAN PRIANGAN BARU', '#451a03', '#fde047', false, false
    );
    museumSign.position.set(0, 3.1, -d * 0.5 + 0.48);
    rg.add(museumSign);
  })();

  // 6) INTERIOR BUTIK PASAR BARU FASHION (X = 1000, Y = -500, Z = 0)
  (function buildPasarBaruInterior() {
    const cx = 1000, w = 20, d = 14, h = 4.8;
    const rg = createClosedInteriorShell('pasar_baru', cx, w, d, h, MAT.interiorWallCream, MAT.woodFloor, MAT.boutiquePink);
    const parts = [
      // Karpet Butik & Meja Kasir Fashion
      { geo: new THREE.BoxGeometry(4.6, 0.025, 8.2), mat: MAT.carpetRed, x: 0, y: 0.015, z: -0.6 },
      { geo: new THREE.BoxGeometry(4.2, 1.0, 0.95), mat: MAT.boutiquePink, x: 0, y: 0.5, z: -4.4 },
      { geo: new THREE.BoxGeometry(4.35, 0.08, 1.05), mat: MAT.floorTile, x: 0, y: 1.04, z: -4.4 }
    ];
    // Rak Gantungan Pakaian & Manekin di Sisi Kiri & Kanan
    [
      { x: -6.2, z: -3.0, clothMat: MAT.boutiquePink },
      { x: -6.2, z: 0.8, clothMat: MAT.dealerAccent },
      { x: 6.2, z: -3.0, clothMat: MAT.cartYellow },
      { x: 6.2, z: 0.8, clothMat: MAT.emsEmerald }
    ].forEach((rk) => {
      parts.push(
        { geo: new THREE.BoxGeometry(2.6, 0.22, 0.9), mat: MAT.woodFurniture, x: rk.x, y: 0.11, z: rk.z },
        { geo: new THREE.BoxGeometry(2.4, 1.65, 0.1), mat: MAT.poleIron, x: rk.x, y: 1.04, z: rk.z },
        { geo: new THREE.BoxGeometry(2.0, 0.95, 0.52), mat: rk.clothMat, x: rk.x, y: 1.18, z: rk.z }
      );
      addBoxCollider(cx + rk.x, rk.z, 2.75, 1.05, BASE_Y + 2.2, BASE_Y - 2);
    });
    mergeStaticParts(rg, parts);
    addBoxCollider(cx, -4.4, 4.4, 1.15, BASE_Y + 2.4, BASE_Y - 2);

    const butikSign = createMountedSignboard(
      6.4, 0.85, 0.1,
      'BUTIK PASAR BARU FASHION', 'KOLEKSI BUSANA, HIJAB & AKSESORIS WARGA', '#831843', '#fbcfe8', false, false
    );
    butikSign.position.set(0, 3.0, -d * 0.5 + 0.48);
    rg.add(butikSign);

    addFloatingDoorMarker(
      cx, -2.5, 'fashion_shop',
      'Tekan [E] untuk Belanja Baju, Celana, Hijab & Topi',
      false, 0xf472b6, null, BASE_Y + 0.04, rg
    );
  })();

  // 7) INTERIOR BANK PRIANGAN & RUANG BRANKAS (X = 1200, Y = -500, Z = 0)
  (function buildBankInterior() {
    const cx = 1200, w = 22, d = 15, h = 4.8;
    const rg = createClosedInteriorShell('bank_keuangan', cx, w, d, h, MAT.interiorWallCool, MAT.marbleFloor, MAT.dishubBlue);
    const parts = [
      // 3 Bilik Teller Bersekat Kaca & Mesin Penghitung Uang
      { geo: new THREE.BoxGeometry(9.0, 1.05, 0.98), mat: MAT.dishubBlue, x: -4.8, y: 0.525, z: -2.0 },
      { geo: new THREE.BoxGeometry(9.18, 0.08, 1.1), mat: MAT.marbleFloor, x: -4.8, y: 1.09, z: -2.0 },
      { geo: new THREE.BoxGeometry(8.8, 1.0, 0.08), mat: MAT.cartGlass, x: -4.8, y: 1.62, z: -1.55 },
      // Sekat Kaca Pembatas Antar-3 Bilik Teller
      { geo: new THREE.BoxGeometry(0.1, 1.1, 1.1), mat: MAT.cartSteel, x: -6.3, y: 1.62, z: -2.0 },
      { geo: new THREE.BoxGeometry(0.1, 1.1, 1.1), mat: MAT.cartSteel, x: -3.3, y: 1.62, z: -2.0 },
      // Mesin ATM Dalam Ruangan
      { geo: new THREE.BoxGeometry(0.95, 1.85, 0.72), mat: MAT.atmBody, x: -9.8, y: 0.925, z: 0.8 },
      { geo: new THREE.BoxGeometry(0.62, 0.42, 0.06), mat: MAT.atmScreen, x: -9.38, y: 1.25, z: 0.8, ry: Math.PI / 2 },
      // Sofa Tunggu Nasabah + Meja Tunggu
      { geo: new THREE.BoxGeometry(3.2, 0.44, 0.88), mat: MAT.sofaAccent, x: -5.4, y: 0.22, z: 2.6 },
      { geo: new THREE.BoxGeometry(3.2, 0.52, 0.18), mat: MAT.sofaFabric, x: -5.4, y: 0.64, z: 2.95 },
      { geo: new THREE.BoxGeometry(1.5, 0.4, 0.75), mat: MAT.woodFurniture, x: -5.4, y: 0.2, z: 1.35 },
      // Ruang Brankas Berdinding Baja & Pintu Brankas Besi Besar
      { geo: new THREE.BoxGeometry(0.38, 3.8, 5.9), mat: MAT.darkSteelVault, x: 1.6, y: 1.9, z: -4.15 },
      { geo: new THREE.BoxGeometry(2.6, 3.8, 0.4), mat: MAT.darkSteelVault, x: 2.9, y: 1.9, z: -1.2 },
      { geo: new THREE.BoxGeometry(2.6, 3.8, 0.4), mat: MAT.darkSteelVault, x: 9.3, y: 1.9, z: -1.2 },
      { geo: new THREE.BoxGeometry(3.8, 1.15, 0.4), mat: MAT.darkSteelVault, x: 6.1, y: 3.22, z: -1.2 },
      // Pintu Brankas Besi Besar dengan Kunci Roda Emas
      { geo: new THREE.BoxGeometry(2.2, 2.55, 0.26), mat: MAT.darkSteelVault, x: 6.1, y: 1.275, z: -1.16 },
      { geo: new THREE.CylinderGeometry(0.68, 0.68, 0.14, 12), mat: MAT.cartSteel, x: 6.1, y: 1.38, z: -0.98, rx: Math.PI / 2 },
      { geo: new THREE.CylinderGeometry(0.32, 0.32, 0.16, 10), mat: MAT.brassGold, x: 6.1, y: 1.38, z: -0.9, rx: Math.PI / 2 },
      // Tumpukan Emas & Uang Tunai di dalam Ruang Brankas
      { geo: new THREE.BoxGeometry(2.4, 0.52, 1.25), mat: MAT.woodFurniture, x: 6.1, y: 0.26, z: -5.1 },
      { geo: new THREE.BoxGeometry(1.05, 0.4, 0.72), mat: MAT.oreGoldGlow, x: 5.4, y: 0.72, z: -5.1 },
      { geo: new THREE.BoxGeometry(0.95, 0.38, 0.72), mat: MAT.emsEmerald, x: 6.75, y: 0.71, z: -5.1 }
    ];
    [-7.8, -4.8, -1.8].forEach((tx) => {
      addPcStation(parts, tx - 0.38, -2.05, 1.13, 0);
      addOfficeChair(parts, tx, -3.25, 0, MAT.sofaFabric);
      // Mesin Penghitung Uang + Layar Hijau di setiap bilik teller
      parts.push(
        { geo: new THREE.BoxGeometry(0.34, 0.24, 0.3), mat: MAT.poleIron, x: tx + 0.52, y: 1.25, z: -1.95 },
        { geo: new THREE.BoxGeometry(0.24, 0.1, 0.04), mat: MAT.posScreenGreen, x: tx + 0.52, y: 1.32, z: -1.78 },
        { geo: new THREE.BoxGeometry(0.24, 0.06, 0.14), mat: MAT.emsEmerald, x: tx + 0.52, y: 1.16, z: -1.76 }
      );
    });
    addPottedPlant(parts, -9.9, -6.4);
    addPottedPlant(parts, -9.9, 6.2);
    addPottedPlant(parts, 9.9, 6.2);
    mergeStaticParts(rg, parts);

    addBoxCollider(cx - 4.8, -2.0, 9.2, 1.25, BASE_Y + 2.6, BASE_Y - 2);
    addBoxCollider(cx - 9.8, 0.8, 1.1, 0.9, BASE_Y + 2.2, BASE_Y - 2);
    addBoxCollider(cx - 5.4, 2.65, 3.35, 1.0, BASE_Y + 1.8, BASE_Y - 2);
    addBoxCollider(cx - 5.4, 1.35, 1.65, 0.9, BASE_Y + 1.4, BASE_Y - 2);
    addBoxCollider(cx + 1.6, -4.15, 0.5, 6.0, BASE_Y + 3.8, BASE_Y - 2);
    addBoxCollider(cx + 6.1, -1.2, 9.0, 0.55, BASE_Y + 3.8, BASE_Y - 2);

    const tellerSign = createMountedSignboard(
      7.6, 0.8, 0.1,
      'TELLER BANK PRIANGAN (3 BILIK LAYANAN)', 'SETOR TUNAI, REKENING & MANAJEMEN KEUANGAN', '#1e3a8a', '#7dd3fc', false, false
    );
    tellerSign.position.set(-4.8, 2.95, -d * 0.5 + 0.48);
    const vaultSign = createMountedSignboard(
      5.2, 0.8, 0.1,
      'PINTU BRANKAS UTAMA BANK', 'CADANGAN EMAS & TARGET SKENARIO RP', '#713f12', '#fde047', false, false
    );
    vaultSign.position.set(6.1, 3.9, -0.95);
    rg.add(tellerSign, vaultSign);

    addFloatingDoorMarker(
      cx - 4.8, -0.35, 'atm',
      'Tekan [E] untuk Layanan Teller & ATM Bank Priangan',
      false, 0x38bdf8, null, BASE_Y + 0.04, rg
    );
    addFloatingDoorMarker(
      cx - 1.8, -0.35, 'finance_desk',
      'Tekan [E] untuk Panel Manajemen Keuangan & Pajak [O]',
      false, 0xfbbf24, null, BASE_Y + 0.04, rg
    );
    addFloatingDoorMarker(
      cx + 6.1, 0.45, 'bank_vault',
      'Tekan [E] Periksa Brankas Besi / Skenario RP Perampokan Bank',
      false, 0xef4444, null, BASE_Y + 0.04, rg
    );
  })();

  // 8) INTERIOR MASJID RAYA PRIANGAN BARU (X = 1400, Y = -500, Z = 0)
  (function buildMasjidInterior() {
    const cx = 1400, w = 20, d = 16, h = 5.4;
    const rg = createClosedInteriorShell('masjid_raya', cx, w, d, h, MAT.interiorWallCream, MAT.floorTile, MAT.mosqueDome);
    const parts = [
      // Karpet Shalat Hijau Utama & Garis Saf Keemasan
      { geo: new THREE.BoxGeometry(15.6, 0.03, 11.4), mat: MAT.carpetGreen, x: 0, y: 0.015, z: -0.6 },
      { geo: new THREE.BoxGeometry(15.2, 0.036, 0.12), mat: MAT.mosqueGold, x: 0, y: 0.02, z: -4.2 },
      { geo: new THREE.BoxGeometry(15.2, 0.036, 0.12), mat: MAT.mosqueGold, x: 0, y: 0.02, z: -1.6 },
      { geo: new THREE.BoxGeometry(15.2, 0.036, 0.12), mat: MAT.mosqueGold, x: 0, y: 0.02, z: 1.0 },
      // Mihrab & Mimbar Utama di Dinding Utara
      { geo: new THREE.BoxGeometry(4.4, 3.8, 0.45), mat: MAT.mosqueDome, x: 0, y: 1.9, z: -7.45 },
      { geo: new THREE.BoxGeometry(3.2, 3.2, 0.3), mat: MAT.mosqueGold, x: 0, y: 1.6, z: -7.2 },
      { geo: new THREE.BoxGeometry(1.3, 1.35, 1.0), mat: MAT.woodFurniture, x: 2.2, y: 0.675, z: -6.4 },
      // 4 Pilar Besar Masjid
      { geo: new THREE.CylinderGeometry(0.42, 0.48, h, 10), mat: MAT.decoWhite, x: -6.2, y: h * 0.5, z: -3.8 },
      { geo: new THREE.CylinderGeometry(0.42, 0.48, h, 10), mat: MAT.decoWhite, x: 6.2, y: h * 0.5, z: -3.8 },
      { geo: new THREE.CylinderGeometry(0.42, 0.48, h, 10), mat: MAT.decoWhite, x: -6.2, y: h * 0.5, z: 2.2 },
      { geo: new THREE.CylinderGeometry(0.42, 0.48, h, 10), mat: MAT.decoWhite, x: 6.2, y: h * 0.5, z: 2.2 }
    ];
    mergeStaticParts(rg, parts);
    [[-6.2, -3.8], [6.2, -3.8], [-6.2, 2.2], [6.2, 2.2]].forEach(([px, pz]) => {
      addBoxCollider(cx + px, pz, 1.0, 1.0, BASE_Y + h, BASE_Y - 2);
    });
    addBoxCollider(cx + 2.2, -6.4, 1.45, 1.15, BASE_Y + 2.4, BASE_Y - 2);

    const masjidSign = createMountedSignboard(
      6.4, 0.85, 0.1,
      'MASJID RAYA PRIANGAN BARU', 'RUANG IBADAH & KAJIAN WARGA KOTA', '#065f46', '#fde047', false, false
    );
    masjidSign.position.set(0, 4.25, -d * 0.5 + 0.52);
    rg.add(masjidSign);
  })();

  // 9) INTERIOR WARUNG, MINIMARKET & KAFE PRIANGAN (X = 1600, Y = -500, Z = 0)
  (function buildWarungKafeInterior() {
    const cx = 1600, w = 18, d = 14, h = 4.4;
    const rg = createClosedInteriorShell('warung_kafe', cx, w, d, h, MAT.interiorWallCream, MAT.woodFloor, MAT.pasarAccent);
    const parts = [
      // A. AREA MINIMARKET (Kiri): Lemari Pendingin Neon, Rak Produk & Meja Kasir POS
      { geo: new THREE.BoxGeometry(3.8, 2.25, 0.82), mat: MAT.cartSteel, x: -5.4, y: 1.125, z: -6.1 },
      { geo: new THREE.BoxGeometry(3.55, 0.14, 0.1), mat: MAT.neonCooler, x: -5.4, y: 2.1, z: -5.66 }, // Lampu neon kulkas minuman
      { geo: new THREE.BoxGeometry(3.5, 1.65, 0.06), mat: MAT.cartGlass, x: -5.4, y: 1.1, z: -5.65 },
      { geo: new THREE.BoxGeometry(0.9, 0.36, 0.35), mat: MAT.cartBlue, x: -6.4, y: 1.42, z: -6.0 },
      { geo: new THREE.BoxGeometry(0.9, 0.36, 0.35), mat: MAT.emsEmerald, x: -5.4, y: 1.42, z: -6.0 },
      { geo: new THREE.BoxGeometry(0.9, 0.36, 0.35), mat: MAT.barrierRed, x: -4.4, y: 1.42, z: -6.0 },
      // Meja Kasir & Mesin POS
      { geo: new THREE.BoxGeometry(2.8, 0.98, 0.88), mat: MAT.pasarAccent, x: -2.8, y: 0.49, z: 1.8 },
      { geo: new THREE.BoxGeometry(2.94, 0.08, 0.98), mat: MAT.woodFurniture, x: -2.8, y: 1.02, z: 1.8 },
      { geo: new THREE.BoxGeometry(0.54, 0.34, 0.06), mat: MAT.poleIron, x: -2.8, y: 1.28, z: 1.78 },
      { geo: new THREE.BoxGeometry(0.46, 0.26, 0.02), mat: MAT.posScreenGreen, x: -2.8, y: 1.28, z: 1.82 },
      { geo: new THREE.BoxGeometry(0.48, 0.14, 0.38), mat: MAT.poleIron, x: -2.15, y: 1.12, z: 1.8 },
      // B. AREA KAFE & BAR BARISTA (Kanan): Bar, Mesin Kopi, Rak Gelas & 3 Meja Kayu
      { geo: new THREE.BoxGeometry(5.2, 1.02, 0.95), mat: MAT.warmWood, x: 5.0, y: 0.51, z: -4.4 },
      { geo: new THREE.BoxGeometry(5.36, 0.08, 1.08), mat: MAT.marbleFloor, x: 5.0, y: 1.06, z: -4.4 },
      // Mesin Kopi Espresso & Display Kue
      { geo: new THREE.BoxGeometry(0.95, 0.62, 0.58), mat: MAT.cartSteel, x: 3.8, y: 1.4, z: -4.4 },
      { geo: new THREE.BoxGeometry(0.18, 0.14, 0.12), mat: MAT.lampWarm, x: 3.8, y: 1.54, z: -4.08 },
      { geo: new THREE.BoxGeometry(1.45, 0.64, 0.65), mat: MAT.cartGlass, x: 6.0, y: 1.42, z: -4.4 },
      // Rak Gelas & Botol Kopi di Dinding Belakang Bar
      { geo: new THREE.BoxGeometry(4.4, 1.75, 0.45), mat: MAT.woodFurniture, x: 5.0, y: 1.35, z: -6.28 },
      { geo: new THREE.CylinderGeometry(0.1, 0.1, 0.22, 6), mat: MAT.bedSheet, x: 3.6, y: 1.72, z: -6.22 },
      { geo: new THREE.CylinderGeometry(0.1, 0.1, 0.22, 6), mat: MAT.bedSheet, x: 4.2, y: 1.72, z: -6.22 },
      { geo: new THREE.CylinderGeometry(0.1, 0.1, 0.22, 6), mat: MAT.bedSheet, x: 4.8, y: 1.72, z: -6.22 },
      { geo: new THREE.CylinderGeometry(0.1, 0.1, 0.22, 6), mat: MAT.mosqueGold, x: 5.8, y: 1.72, z: -6.22 },
      { geo: new THREE.CylinderGeometry(0.1, 0.1, 0.22, 6), mat: MAT.mosqueGold, x: 6.4, y: 1.72, z: -6.22 }
    ];
    // 2 Lorong Rak Display Produk Berwarna-Warni
    [-7.0, -4.4].forEach((rx) => {
      parts.push(
        { geo: new THREE.BoxGeometry(0.95, 1.85, 4.2), mat: MAT.metalRack, x: rx, y: 0.925, z: -1.4 },
        { geo: new THREE.BoxGeometry(1.02, 0.28, 1.1), mat: MAT.barrierRed, x: rx, y: 1.45, z: -2.6 },
        { geo: new THREE.BoxGeometry(1.02, 0.28, 1.1), mat: MAT.cartYellow, x: rx, y: 1.45, z: -1.4 },
        { geo: new THREE.BoxGeometry(1.02, 0.28, 1.1), mat: MAT.cartBlue, x: rx, y: 1.45, z: -0.2 },
        { geo: new THREE.BoxGeometry(1.02, 0.28, 1.1), mat: MAT.emsEmerald, x: rx, y: 0.92, z: -2.6 },
        { geo: new THREE.BoxGeometry(1.02, 0.28, 1.1), mat: MAT.pasarAccent, x: rx, y: 0.92, z: -0.2 }
      );
      addBoxCollider(cx + rx, -1.4, 1.15, 4.35, BASE_Y + 2.4, BASE_Y - 2);
    });
    // 3 Set Meja-Kursi Kayu Tempat Warga Nongkrong
    [[3.2, -1.2], [6.8, -1.2], [5.0, 2.2]].forEach(([tx, tz]) => {
      parts.push(
        { geo: new THREE.BoxGeometry(1.45, 0.08, 1.05), mat: MAT.warmWood, x: tx, y: 0.72, z: tz },
        { geo: new THREE.CylinderGeometry(0.08, 0.14, 0.7, 6), mat: MAT.poleIron, x: tx, y: 0.35, z: tz },
        { geo: new THREE.CylinderGeometry(0.08, 0.07, 0.14, 6), mat: MAT.bedSheet, x: tx - 0.28, y: 0.83, z: tz },
        { geo: new THREE.BoxGeometry(1.15, 0.42, 0.44), mat: MAT.benchWood, x: tx, y: 0.21, z: tz - 0.95 },
        { geo: new THREE.BoxGeometry(1.15, 0.42, 0.44), mat: MAT.benchWood, x: tx, y: 0.21, z: tz + 0.95 }
      );
      addBoxCollider(cx + tx, tz, 1.65, 2.35, BASE_Y + 2.0, BASE_Y - 2);
    });
    addPottedPlant(parts, 8.1, 5.9);
    mergeStaticParts(rg, parts);

    addBoxCollider(cx - 5.4, -6.1, 3.95, 0.95, BASE_Y + 2.5, BASE_Y - 2);
    addBoxCollider(cx - 2.8, 1.8, 3.0, 1.1, BASE_Y + 2.4, BASE_Y - 2);
    addBoxCollider(cx + 5.0, -4.4, 5.4, 1.15, BASE_Y + 2.4, BASE_Y - 2);
    addBoxCollider(cx + 5.0, -6.28, 4.5, 0.6, BASE_Y + 2.4, BASE_Y - 2);

    const miniSign = createMountedSignboard(
      4.2, 0.76, 0.1,
      'MINIMARKET PRIANGAN', 'BELANJA BEKAL, MINUMAN & P3K', '#1e3a8a', '#67e8f9', false, false
    );
    miniSign.position.set(-5.4, 3.05, -d * 0.5 + 0.48);
    const kafeSign = createMountedSignboard(
      4.8, 0.76, 0.1,
      'KAFE & BAR BARISTA PRIANGAN', 'KOPI HANGAT & AREA NONGKRONG WARGA', '#78350f', '#fde68a', false, false
    );
    kafeSign.position.set(5.0, 3.05, -d * 0.5 + 0.48);
    rg.add(miniSign, kafeSign);

    addFloatingDoorMarker(
      cx - 2.8, 3.3, 'warung',
      'Tekan [E] untuk Belanja di Kasir Minimarket & Kafe',
      false, 0xf97316, null, BASE_Y + 0.04, rg
    );
  })();

  // 10) INTERIOR SHOWROOM DEALER OTOMOTIF (X = 1800, Y = -500, Z = 0)
  (function buildShowroomInterior() {
    const cx = 1800, w = 20, d = 14, h = 4.8;
    const rg = createClosedInteriorShell('showroom_dealer', cx, w, d, h, MAT.interiorWallCool, MAT.floorTile, MAT.dealerAccent);
    const parts = [
      // Meja Sales Showroom
      { geo: new THREE.BoxGeometry(3.8, 0.98, 0.9), mat: MAT.dealerAccent, x: 0, y: 0.49, z: -4.6 },
      { geo: new THREE.BoxGeometry(3.95, 0.08, 1.0), mat: MAT.floorTile, x: 0, y: 1.02, z: -4.6 },
      { geo: new THREE.BoxGeometry(0.65, 0.4, 0.07), mat: MAT.atmScreen, x: 0, y: 1.26, z: -4.6 }
    ];
    // 2 Mobil Pajangan Dalam Showroom
    [
      { px: -5.4, pz: -1.4, bodyMat: MAT.scooterBody },
      { px: 5.4, pz: -1.4, bodyMat: MAT.dealerAccent }
    ].forEach((car) => {
      parts.push(
        { geo: new THREE.BoxGeometry(3.4, 0.12, 4.8), mat: MAT.decoBase, x: car.px, y: 0.06, z: car.pz },
        { geo: new THREE.BoxGeometry(1.9, 0.62, 3.8), mat: car.bodyMat, x: car.px, y: 0.72, z: car.pz },
        { geo: new THREE.BoxGeometry(1.65, 0.56, 1.9), mat: MAT.carGlass, x: car.px, y: 1.3, z: car.pz - 0.15 },
        { geo: new THREE.BoxGeometry(2.02, 0.56, 0.65), mat: MAT.wheelDark, x: car.px, y: 0.42, z: car.pz + 1.15 },
        { geo: new THREE.BoxGeometry(2.02, 0.56, 0.65), mat: MAT.wheelDark, x: car.px, y: 0.42, z: car.pz - 1.15 }
      );
      addBoxCollider(cx + car.px, car.pz, 2.3, 4.1, BASE_Y + 2.2, BASE_Y - 2);
    });
    mergeStaticParts(rg, parts);
    addBoxCollider(cx, -4.6, 4.0, 1.1, BASE_Y + 2.4, BASE_Y - 2);

    const dealerSign = createMountedSignboard(
      6.4, 0.85, 0.1,
      'SHOWROOM DEALER OTOMOTIF', 'KONSULTASI SALES, BELI MOBIL & MOTOR', '#0c4a6e', '#7dd3fc', false, false
    );
    dealerSign.position.set(0, 3.0, -d * 0.5 + 0.48);
    rg.add(dealerSign);

    addFloatingDoorMarker(
      cx, -2.8, 'vehicle',
      'Tekan [E] untuk Membuka Katalog Showroom & Garasi [G]',
      false, 0x38bdf8, null, BASE_Y + 0.04, rg
    );
  })();

  // 11) INTERIOR KANTOR LOGISTIK & EKSPEDISI (X = 2000, Y = -500, Z = 0)
  (function buildLogistikInterior() {
    const cx = 2000, w = 18, d = 14, h = 4.8;
    const rg = createClosedInteriorShell('gudang_logistik', cx, w, d, h, MAT.interiorWallCool, MAT.floorTile, MAT.warehouseWall);
    const parts = [
      // Meja Administrasi Pengiriman
      { geo: new THREE.BoxGeometry(4.0, 0.98, 0.95), mat: MAT.warehouseWall, x: 0, y: 0.49, z: -4.5 },
      { geo: new THREE.BoxGeometry(4.15, 0.08, 1.05), mat: MAT.cartYellow, x: 0, y: 1.02, z: -4.5 }
    ];
    // Rak Paket & Kardus Ekspedisi
    [[-5.8, -2.8], [-5.8, 1.0], [5.8, -2.8], [5.8, 1.0]].forEach(([rx, rz]) => {
      parts.push(
        { geo: new THREE.BoxGeometry(2.2, 2.6, 1.15), mat: MAT.metalRack, x: rx, y: 1.3, z: rz },
        { geo: new THREE.BoxGeometry(0.9, 0.68, 0.85), mat: MAT.boxCardboard, x: rx - 0.5, y: 1.05, z: rz },
        { geo: new THREE.BoxGeometry(0.9, 0.68, 0.85), mat: MAT.boxCardboard, x: rx + 0.5, y: 1.85, z: rz }
      );
      addBoxCollider(cx + rx, rz, 2.35, 1.3, BASE_Y + 2.8, BASE_Y - 2);
    });
    mergeStaticParts(rg, parts);
    addBoxCollider(cx, -4.5, 4.2, 1.15, BASE_Y + 2.4, BASE_Y - 2);

    const logSign = createMountedSignboard(
      6.0, 0.85, 0.1,
      'KANTOR LOGISTIK & EKSPEDISI', 'PUSAT MANIFES KARGO & DISTRIBUSI KOTA', '#334155', '#facc15', false, false
    );
    logSign.position.set(0, 3.0, -d * 0.5 + 0.48);
    rg.add(logSign);

    addFloatingDoorMarker(
      cx, -2.8, 'job_center',
      'Tekan [E] untuk Papan Lowongan Kerja & Kurir [J]',
      false, 0xfacc15, null, BASE_Y + 0.04, rg
    );
  })();

  // 12) INTERIOR POS PENGEPUL HASIL ALAM (X = 2200, Y = -500, Z = 0)
  (function buildPengepulInterior() {
    const cx = 2200, w = 16, d = 12, h = 4.4;
    const rg = createClosedInteriorShell('pos_pengepul', cx, w, d, h, MAT.interiorWallCream, MAT.woodFloor, MAT.cartWood);
    const parts = [
      // Meja Timbangan & Loket Pengepul
      { geo: new THREE.BoxGeometry(4.0, 0.96, 0.95), mat: MAT.cartWood, x: 0, y: 0.48, z: -3.9 },
      { geo: new THREE.BoxGeometry(4.15, 0.08, 1.05), mat: MAT.cartSteel, x: 0, y: 1.0, z: -3.9 },
      // Boks Ikan Segar (Kiri) & Peti Bijih Tambang (Kanan)
      { geo: new THREE.BoxGeometry(1.7, 0.72, 1.25), mat: MAT.dealerAccent, x: -4.8, y: 0.36, z: -2.2 },
      { geo: new THREE.BoxGeometry(1.7, 0.72, 1.25), mat: MAT.dealerAccent, x: -4.8, y: 0.36, z: 0.2 },
      { geo: new THREE.BoxGeometry(1.5, 0.78, 1.2), mat: MAT.quarryDirt, x: 4.8, y: 0.39, z: -2.2 },
      { geo: new THREE.BoxGeometry(0.5, 0.42, 0.5), mat: MAT.oreGoldGlow, x: 4.8, y: 0.96, z: -2.2 },
      { geo: new THREE.BoxGeometry(1.5, 0.78, 1.2), mat: MAT.quarryRock, x: 4.8, y: 0.39, z: 0.2 },
      { geo: new THREE.BoxGeometry(0.5, 0.42, 0.5), mat: MAT.oreCyanGlow, x: 4.8, y: 0.96, z: 0.2 }
    ];
    mergeStaticParts(rg, parts);
    addBoxCollider(cx, -3.9, 4.2, 1.15, BASE_Y + 2.4, BASE_Y - 2);
    addBoxCollider(cx - 4.8, -1.0, 1.85, 3.8, BASE_Y + 2.0, BASE_Y - 2);
    addBoxCollider(cx + 4.8, -1.0, 1.7, 3.8, BASE_Y + 2.0, BASE_Y - 2);

    const pengepulSign = createMountedSignboard(
      5.8, 0.8, 0.1,
      'POS PENGEPUL HASIL ALAM', 'TERIMA HASIL TANGKAPAN IKAN & TAMBANG', '#0e7490', '#fde047', false, false
    );
    pengepulSign.position.set(0, 2.85, -d * 0.5 + 0.48);
    rg.add(pengepulSign);

    addFloatingDoorMarker(
      cx, -2.3, 'pengepul',
      'Tekan [E] untuk Menjual Ikan & Bijih Tambang di Loket',
      false, 0x06b6d4, null, BASE_Y + 0.04, rg
    );
  })();

  // 13) INTERIOR MARKAS PENADAH & CHOP SHOP (X = 2400, Y = -500, Z = 0)
  (function buildChopShopInterior() {
    const cx = 2400, w = 16, d = 12, h = 4.2;
    const rg = createClosedInteriorShell('chop_shop', cx, w, d, h, MAT.chopShopBrick, MAT.warehouseWall, MAT.coneOrange);
    const parts = [
      // Meja Penadah & Brankas Onderdil Gelap
      { geo: new THREE.BoxGeometry(3.8, 0.96, 0.95), mat: MAT.poleIron, x: 0, y: 0.48, z: -3.9 },
      { geo: new THREE.BoxGeometry(3.95, 0.08, 1.05), mat: MAT.cartSteel, x: 0, y: 1.0, z: -3.9 },
      // Tumpukan Ban & Drum Oli Bengkel Gelap
      { geo: new THREE.CylinderGeometry(0.42, 0.42, 0.95, 10), mat: MAT.barrierRed, x: -5.2, y: 0.475, z: -2.6 },
      { geo: new THREE.CylinderGeometry(0.42, 0.42, 0.95, 10), mat: MAT.coneOrange, x: -4.2, y: 0.475, z: -2.6 },
      { geo: new THREE.CylinderGeometry(0.55, 0.55, 0.8, 10), mat: MAT.wheelDark, x: 5.0, y: 0.4, z: -2.4 },
      { geo: new THREE.CylinderGeometry(0.55, 0.55, 0.8, 10), mat: MAT.wheelDark, x: 5.0, y: 0.4, z: 0.2 },
      { geo: new THREE.BoxGeometry(2.2, 2.0, 0.85), mat: MAT.metalRack, x: -5.0, y: 1.0, z: 0.6 }
    ];
    mergeStaticParts(rg, parts);
    addBoxCollider(cx, -3.9, 4.0, 1.15, BASE_Y + 2.4, BASE_Y - 2);
    addBoxCollider(cx - 4.7, -2.6, 2.2, 1.1, BASE_Y + 2.0, BASE_Y - 2);
    addBoxCollider(cx - 5.0, 0.6, 2.35, 1.0, BASE_Y + 2.4, BASE_Y - 2);
    addBoxCollider(cx + 5.0, -1.1, 1.25, 3.8, BASE_Y + 2.0, BASE_Y - 2);

    const chopSign = createMountedSignboard(
      5.8, 0.8, 0.1,
      'MARKAS PENADAH & CHOP SHOP', 'AREA PENYIMPANAN KOMPONEN & ARSIP RAHASIA', '#7f1d1d', '#fca5a5', false, false
    );
    chopSign.position.set(0, 2.8, -d * 0.5 + 0.48);
    rg.add(chopSign);
  })();
}

// buildUndergroundInteriors dipanggil saat Priangan.initWorldScene()

function setInteriorVisualEnvironment(isUnderground, currentPx = 0) {
  undergroundInteriorsGroup.visible = isUnderground;
  surfaceWorldGroup.visible = !isUnderground;
  dynamicWorldGroup.visible = !isUnderground;
  if (cloudsGroup) cloudsGroup.visible = !isUnderground;
  if (skyDome) skyDome.visible = !isUnderground;
  if (moonSprite) moonSprite.visible = !isUnderground;
  if (starPoints) starPoints.visible = !isUnderground;
  if (isUnderground) {
    streetLampLightPool.forEach((l) => { l.intensity = 0; });
    scene.background.setHex(0x0f172a);
    sunLight.intensity = 0.28;
    hemiLight.intensity = 0.42;
    let activeRoomId = '';
    let activeRoomX = Math.round(currentPx / 200) * 200;
    undergroundRoomGroups.forEach((rm, rId) => {
      const isMatch = Math.abs(currentPx - rm.x) < 60;
      rm.group.visible = isMatch;
      if (isMatch) {
        activeRoomId = rId;
        activeRoomX = rm.x;
      }
    });

    // Optimasi render: 1 AmbientLight lokal + maks 2 PointLight per interior aktif (tanpa castShadow)
    if (activeRoomId === 'polres') {
      interiorAmbientLight.color.setHex(0xdbeafe);
      interiorAmbientLight.intensity = 0.48;
      interiorPointLightA.color.setHex(0xe2e8f0);
      interiorPointLightA.intensity = 1.05;
      interiorPointLightA.position.set(activeRoomX - 4.5, -496.0, 0.5);
      interiorPointLightB.color.setHex(0x93c5fd);
      interiorPointLightB.intensity = 0.48; // Pencahayaan sel tahanan lebih redup untuk suasana RP
      interiorPointLightB.position.set(activeRoomX + 5.5, -496.3, -4.2);
    } else if (activeRoomId === 'rumah_sakit') {
      interiorAmbientLight.color.setHex(0xffffff);
      interiorAmbientLight.intensity = 0.82;
      interiorPointLightA.color.setHex(0xf8fafc);
      interiorPointLightA.intensity = 1.45;
      interiorPointLightA.position.set(activeRoomX - 4.5, -495.8, 0.0);
      interiorPointLightB.color.setHex(0xecfeff);
      interiorPointLightB.intensity = 1.45;
      interiorPointLightB.position.set(activeRoomX + 4.8, -495.8, -2.5);
    } else if (activeRoomId === 'warung_kafe') {
      interiorAmbientLight.color.setHex(0xfffbeb);
      interiorAmbientLight.intensity = 0.65;
      interiorPointLightA.color.setHex(0xe0f2fe);
      interiorPointLightA.intensity = 0.95; // Area minimarket terang
      interiorPointLightA.position.set(activeRoomX - 4.8, -496.1, -1.0);
      interiorPointLightB.color.setHex(0xfde68a);
      interiorPointLightB.intensity = 1.45; // Pencahayaan kuning hangat area kafe nongkrong
      interiorPointLightB.position.set(activeRoomX + 4.8, -496.1, -1.2);
    } else if (activeRoomId === 'rumah_warga') {
      interiorAmbientLight.color.setHex(0xfff7ed);
      interiorAmbientLight.intensity = 0.65;
      interiorPointLightA.color.setHex(0xfef3c7);
      interiorPointLightA.intensity = 1.25;
      interiorPointLightA.position.set(activeRoomX - 3.2, -496.3, 0.2);
      interiorPointLightB.color.setHex(0xfde68a);
      interiorPointLightB.intensity = 1.0;
      interiorPointLightB.position.set(activeRoomX + 4.2, -496.3, -1.8);
    } else if (activeRoomId === 'chop_shop') {
      interiorAmbientLight.color.setHex(0xfed7aa);
      interiorAmbientLight.intensity = 0.42;
      interiorPointLightA.color.setHex(0xfdba74);
      interiorPointLightA.intensity = 0.95;
      interiorPointLightA.position.set(activeRoomX, -496.3, -0.5);
      interiorPointLightB.intensity = 0;
    } else {
      interiorAmbientLight.color.setHex(0xf8fafc);
      interiorAmbientLight.intensity = 0.72;
      interiorPointLightA.color.setHex(0xfffbeb);
      interiorPointLightA.intensity = 1.3;
      interiorPointLightA.position.set(activeRoomX - 3.5, -495.6, -0.5);
      interiorPointLightB.color.setHex(0xfef3c7);
      interiorPointLightB.intensity = 1.15;
      interiorPointLightB.position.set(activeRoomX + 4.5, -495.6, -0.5);
    }

    if (activeRoomId === 'balai_kota' && typeof updatePublicInfoBoardCanvas === 'function') {
      updatePublicInfoBoardCanvas();
    }
  } else {
    interiorAmbientLight.intensity = 0;
    interiorPointLightA.intensity = 0;
    interiorPointLightB.intensity = 0;
    updateDayNightCycle(true, false);
  }
}

// =========================================================================
// 5C. SIKLUS SIANG-MALAM TERSINKRONISASI SERVER (Date.now(), 1 JAM = 1 MENIT)
// =========================================================================
const GAME_MINUTES_PER_DAY = 1440;
const REAL_MS_PER_GAME_MINUTE = 1000; // 1 jam game (60 mnt) = 1 menit nyata (60.000ms) -> 1 hari = 24 menit

let lastNightLampState = null;
let lastRenderedCityClockStr = '';
let lastDayNightSampleMs = 0;

function getPrianganServerTime(nowEpochMs = Date.now()) {
  const totalGameMinutes = Math.floor(nowEpochMs / REAL_MS_PER_GAME_MINUTE) % GAME_MINUTES_PER_DAY;
  const hour = Math.floor(totalGameMinutes / 60);
  const minute = totalGameMinutes % 60;
  const timeFloat = (nowEpochMs % (GAME_MINUTES_PER_DAY * REAL_MS_PER_GAME_MINUTE)) / (60 * REAL_MS_PER_GAME_MINUTE);
  const isNight = timeFloat >= 18.0 || timeFloat < 6.0;
  const isLightsOn = timeFloat >= 17.5 || timeFloat < 6.0;
  const hh = String(hour).padStart(2, '0');
  const mm = String(minute).padStart(2, '0');
  let phaseLabel = 'Malam';
  if (hour >= 5 && hour < 10) phaseLabel = 'Pagi';
  else if (hour >= 10 && hour < 15) phaseLabel = 'Siang';
  else if (hour >= 15 && hour < 18) phaseLabel = 'Sore';
  else if (hour >= 18 && hour < 20) phaseLabel = 'Petang';
  return { hour, minute, timeFloat, isNight, isLightsOn, hhmm: `${hh}:${mm}`, phaseLabel };
}

function applyNightBuildingAndLampState(isLightsOn) {
  window.Priangan._isNightLightsOn = isLightsOn;
  if (lastNightLampState === isLightsOn) return;
  lastNightLampState = isLightsOn;
  if (isLightsOn) {
    MAT.streetLampBulb.color.setHex(0xffe07d);
    if (MAT.bulbWarmGlow) MAT.bulbWarmGlow.color.setHex(0xffc857);
    MAT.decoWindow.color.setHex(0xfff3c4);
    MAT.decoWindow.emissive.setHex(0xffc15e);
    MAT.decoWindow.emissiveIntensity = 1.22;
    MAT.headlightGlow.color.setHex(0xfef08a);
    MAT.taillightGlow.color.setHex(0xff3b3b);
    if (MAT.vehicleHeadlight) MAT.vehicleHeadlight.color.setHex(0xfff5d6);
    if (MAT.vehicleTaillight) MAT.vehicleTaillight.color.setHex(0xff3636);
    if (MAT.vehicleBeam) MAT.vehicleBeam.opacity = 0.22;
  } else {
    MAT.streetLampBulb.color.setHex(0xdbe2ea);
    if (MAT.bulbWarmGlow) MAT.bulbWarmGlow.color.setHex(0xd6cfc2);
    MAT.decoWindow.color.setHex(0xffffff);
    MAT.decoWindow.emissive.setHex(0x000000);
    MAT.decoWindow.emissiveIntensity = 0;
    MAT.headlightGlow.color.setHex(0xdbeafe);
    MAT.taillightGlow.color.setHex(0xb91c1c);
    if (MAT.vehicleHeadlight) MAT.vehicleHeadlight.color.setHex(0xdbeafe);
    if (MAT.vehicleTaillight) MAT.vehicleTaillight.color.setHex(0x991b1b);
    if (MAT.vehicleBeam) MAT.vehicleBeam.opacity = 0;
    streetLampLightPool.forEach((l) => { l.intensity = 0; });
  }
  lastLampPoolUpdateMs = 0;
  if (typeof window.Priangan?.updateVehicleNightLights === 'function') {
    window.Priangan.updateVehicleNightLights(isLightsOn);
  }
}

function updateStreetLampLightPool(isLightsOn, isUndergroundNow, nowEpoch, forceApply = false) {
  if (!streetLampLightPool.length) return;
  const playerPos = player?.root?.position || player?.position;
  // Mode grafis Low mematikan dynamic PointLight lampu jalan demi FPS maksimal (bohlam emissive tetap menyala hangat!)
  if (!isLightsOn || isUndergroundNow || !streetLampPositions.length || !playerPos || gameSettings.quality === 'low') {
    for (let i = 0; i < streetLampLightPool.length; i++) {
      streetLampLightPool[i].intensity = 0;
    }
    return;
  }
  if (!forceApply && (nowEpoch - lastLampPoolUpdateMs) < 350) return;
  lastLampPoolUpdateMs = nowEpoch;
  const px = playerPos.x;
  const pz = playerPos.z;
  const ranked = streetLampPositions
    .map((lp) => ({
      lp,
      d2: (lp.x - px) * (lp.x - px) + (lp.z - pz) * (lp.z - pz)
    }))
    .sort((a, b) => a.d2 - b.d2);
  for (let i = 0; i < streetLampLightPool.length; i++) {
    const light = streetLampLightPool[i];
    const item = ranked[i];
    if (item && item.d2 < 64 * 64) {
      light.position.set(item.lp.x, item.lp.y, item.lp.z);
      light.intensity = 1.65;
    } else {
      light.intensity = 0;
    }
  }
}

function updateDayNightCycle(forceApply = false, isUndergroundNow = false) {
  const nowEpoch = Date.now();
  if (!forceApply && (nowEpoch - lastDayNightSampleMs) < 120) return;
  lastDayNightSampleMs = nowEpoch;

  const tInfo = getPrianganServerTime(nowEpoch);
  applyNightBuildingAndLampState(tInfo.isLightsOn);
  updateStreetLampLightPool(tInfo.isLightsOn, isUndergroundNow, nowEpoch, forceApply);

  const clockStr = `${tInfo.hhmm} · ${tInfo.phaseLabel}`;
  if (clockStr !== lastRenderedCityClockStr) {
    lastRenderedCityClockStr = clockStr;
    const hudClockEl = document.getElementById('hud-city-clock');
    if (hudClockEl) hudClockEl.textContent = `${tInfo.isNight ? '🌙' : '☀️'} ${clockStr}`;
    const phoneTimeEl = document.getElementById('phone-status-time');
    if (phoneTimeEl) phoneTimeEl.textContent = `${tInfo.hhmm} WIB · ${tInfo.phaseLabel}`;
  }

  if (isUndergroundNow) return;

  const h = tInfo.timeFloat;
  let kfA = DAY_NIGHT_KEYFRAMES[0];
  let kfB = DAY_NIGHT_KEYFRAMES[DAY_NIGHT_KEYFRAMES.length - 1];
  for (let i = 0; i < DAY_NIGHT_KEYFRAMES.length - 1; i++) {
    if (h >= DAY_NIGHT_KEYFRAMES[i].hour && h <= DAY_NIGHT_KEYFRAMES[i + 1].hour) {
      kfA = DAY_NIGHT_KEYFRAMES[i];
      kfB = DAY_NIGHT_KEYFRAMES[i + 1];
      break;
    }
  }
  const span = Math.max(0.0001, kfB.hour - kfA.hour);
  const alpha = THREE.MathUtils.clamp((h - kfA.hour) / span, 0, 1);

  _dnSkyColor.copy(kfA.sky).lerp(kfB.sky, alpha);
  _dnFogColor.copy(kfA.fog).lerp(kfB.fog, alpha);
  _dnHemiSky.copy(kfA.hemiSky).lerp(kfB.hemiSky, alpha);
  _dnHemiGround.copy(kfA.hemiGround).lerp(kfB.hemiGround, alpha);
  _dnSunColor.copy(kfA.sun).lerp(kfB.sun, alpha);
  _dnCloudColor.copy(kfA.cloud).lerp(kfB.cloud, alpha);

  if (_dnSkyTopColor && kfA.skyTop && kfB.skyTop) {
    _dnSkyTopColor.copy(kfA.skyTop).lerp(kfB.skyTop, alpha);
    _dnSkyHorizonColor.copy(kfA.skyHorizon).lerp(kfB.skyHorizon, alpha);
    _dnSkyBottomColor.copy(kfA.skyBottom).lerp(kfB.skyBottom, alpha);
    if (skyUniforms) {
      skyUniforms.uTopColor.value.copy(_dnSkyTopColor);
      skyUniforms.uHorizonColor.value.copy(_dnSkyHorizonColor);
      skyUniforms.uBottomColor.value.copy(_dnSkyBottomColor);
    }
  }

  scene.background.copy(_dnSkyColor);
  if (scene.fog) scene.fog.color.copy(_dnFogColor);
  hemiLight.color.copy(_dnHemiSky);
  hemiLight.groundColor.copy(_dnHemiGround);
  hemiLight.intensity = THREE.MathUtils.lerp(kfA.hemiInt, kfB.hemiInt, alpha);
  sunLight.color.copy(_dnSunColor);
  sunLight.intensity = THREE.MathUtils.lerp(kfA.sunInt, kfB.sunInt, alpha);
  MAT.cloud.color.copy(_dnCloudColor);

  // Transisi lembut bulan sabit & bintang (muncul 17:15–19:00, pudar 04:45–06:15)
  let nightFade = 0;
  if (h >= 19.0 || h <= 4.75) {
    nightFade = 1;
  } else if (h > 17.25 && h < 19.0) {
    nightFade = (h - 17.25) / 1.75;
  } else if (h > 4.75 && h < 6.25) {
    nightFade = 1 - (h - 4.75) / 1.5;
  }
  if (moonSprite && moonSprite.material) {
    moonSprite.material.opacity = nightFade * 0.92;
  }
  if (starPoints && starPoints.material) {
    starPoints.material.opacity = nightFade * 0.88;
  }

  // Sudut matahari miring di siang hari untuk bayangan diagonal panjang, bulan lembut di malam hari
  if (!tInfo.isNight) {
    const sunArcAngle = ((h - 6) / 12) * Math.PI;
    const elev = Math.max(22, Math.sin(sunArcAngle) * 62);
    const horizX = Math.cos(sunArcAngle) * 76 + 18;
    sunLight.position.set(horizX, elev, 44);
  } else {
    const moonArc = ((h >= 18 ? h - 18 : h + 6) / 12) * Math.PI;
    const mElev = Math.max(26, Math.sin(moonArc) * 58);
    sunLight.position.set(-Math.cos(moonArc) * 56, mElev, -48);
  }

  if (hasEnteredGame && tInfo.isNight && gameSettings.ambientAudio && typeof playNightAmbiencePulse === 'function') {
    playNightAmbiencePulse();
  }
}

let interiorExitHudBtn = null;
function updateInteriorExitHudButton() {
  if (!interiorExitHudBtn) return;
  if (currentInterior && hasEnteredGame) {
    const bName = currentInterior.name || currentInterior.buildingName || 'Gedung';
    interiorExitHudBtn.textContent = isMobileTouchMode
      ? `🚪 Keluar dari ${bName}`
      : `🚪 Keluar dari ${bName} [X]`;
    interiorExitHudBtn.classList.add('is-visible');
  } else {
    interiorExitHudBtn.classList.remove('is-visible');
  }
}

function getLocalInteriorKey() {
  const loc = currentInterior || activeInteriorState;
  if (!loc || !loc.id) return '';
  if (loc.id === 'rumah_warga' && loc.houseId) {
    return `rumah_warga:${loc.houseId}`;
  }
  return String(loc.id);
}

function isSameWorldInstance(remoteInteriorKey) {
  const localKey = getLocalInteriorKey();
  const remoteKey = typeof remoteInteriorKey === 'string' ? remoteInteriorKey : '';
  return localKey === remoteKey;
}

function teleportToInterior(interiorId, returnPos = null, buildingName = '', houseId = null) {
  const room = INTERIOR_ROOMS[interiorId];
  if (!room) return;
  if (isDriving) {
    showToast('Turun dari kendaraan [F] terlebih dahulu sebelum masuk gedung.', true);
    return;
  }
  if (rpState.isDowned || Number(rpState.cuffedUntil || 0) > Date.now()) {
    showToast('Tidak bisa memasuki gedung dalam kondisi saat ini.', true);
    return;
  }
  if (activeModal) closeModal();

  const fallbackReturn = {
    x: player.root.position.x,
    y: Math.max(0.14, player.root.position.y),
    z: player.root.position.z,
    rotY: player.root.rotation.y
  };
  const resolvedName = buildingName || room.title;
  currentInterior = {
    id: room.id,
    houseId: houseId || null,
    name: resolvedName,
    buildingName: resolvedName,
    returnPos: returnPos || fallbackReturn
  };
  activeInteriorState = currentInterior;

  player.root.position.set(room.x, room.y, room.spawnZ);
  player.root.rotation.y = room.spawnRotY;
  currentFacing = room.spawnRotY;
  cameraYaw = 0;
  cameraPitch = 0.22;
  velocityY = 0;
  isGrounded = true;
  player.shadowDisc.position.y = 0.02;
  player.shadowDisc.scale.setScalar(1);
  setInteriorVisualEnvironment(true, room.x);
  updateInteriorExitHudButton();
  syncLocalPlayer(performance.now(), true);
  if (typeof evaluateVoiceProximity === 'function') evaluateVoiceProximity();
  showToast(`🚪 Memasuki ${currentInterior.name}.`);
}

function teleportExitInterior() {
  if (isDriving) toggleScooterMount();
  const activeLoc = currentInterior || activeInteriorState;
  const ret = activeLoc?.returnPos || { x: 0.0, y: 0.14, z: -36.0, rotY: 0 };
  const exitedName = activeLoc?.name || activeLoc?.buildingName || 'Gedung';
  currentInterior = null;
  activeInteriorState = null;

  player.root.position.set(ret.x, ret.y ?? 0.14, ret.z);
  const nextRot = Number.isFinite(ret.rotY) ? ret.rotY : 0;
  player.root.rotation.y = nextRot;
  currentFacing = nextRot;
  velocityY = 0;
  isGrounded = true;
  player.shadowDisc.position.y = 0.02;
  player.shadowDisc.scale.setScalar(1);
  setInteriorVisualEnvironment(false, ret.x);
  updateInteriorExitHudButton();
  syncLocalPlayer(performance.now(), true);
  if (typeof evaluateVoiceProximity === 'function') evaluateVoiceProximity();
  showToast(`🏙️ Keluar dari ${exitedName} kembali ke kota.`);
}

function rebuildDynamicWorld() {
  while (dynamicWorldGroup.children.length > 0) {
    dynamicWorldGroup.remove(dynamicWorldGroup.children[0]);
  }
  dynColliders.length = 0;
  dynWalkableSurfaces.length = 0;
  dynRoadRects.length = 0;
  dynInteractables.length = 0;
  dynCullableInteriors.length = 0;
  dynInteriorZones.length = 0;
  dynChunks.length = 0;
  dynHalteStops.length = 0;
  houseStatusRefsMap.clear();
  dynHouseLabelAnchors.length = 0;

  const addDynCollider = (minX, maxX, minZ, maxZ, maxY = 10, minY = -10, propId = null) => {
    dynColliders.push({ minX, maxX, minZ, maxZ, maxY, minY, propId });
  };
  const addDynBoxCollider = (cx, cz, width, depth, maxY = 10, minY = -10, propId = null) => {
    addDynCollider(cx - width * 0.5, cx + width * 0.5, cz - depth * 0.5, cz + depth * 0.5, maxY, minY, propId);
  };
  const addDynLocalCollider = (cx, cz, rotY, lx, lz, lw, ld, maxY = 10, minY = -10, propId = null) => {
    const pos = localToWorldXZ(cx, cz, rotY, lx, lz);
    const rotated = Math.abs(Math.sin(rotY)) > 0.7;
    addDynBoxCollider(pos.x, pos.z, rotated ? ld : lw, rotated ? lw : ld, maxY, minY, propId);
  };
  const addDynWalkableFloor = (minX, maxX, minZ, maxZ, y) => {
    dynWalkableSurfaces.push({ type: 'flat', minX, maxX, minZ, maxZ, y });
  };
  const addDynLocalWalkableFloor = (cx, cz, rotY, lx, lz, lw, ld, y) => {
    const pos = localToWorldXZ(cx, cz, rotY, lx, lz);
    const rotated = Math.abs(Math.sin(rotY)) > 0.7;
    const hw = (rotated ? ld : lw) * 0.5;
    const hd = (rotated ? lw : ld) * 0.5;
    addDynWalkableFloor(pos.x - hw, pos.x + hw, pos.z - hd, pos.z + hd, y);
  };
  const addDynMarker = (chunkGroup, x, z, type, label, colorHex = 0xfacc15, extra = null, y = 0.165) => {
    const mats = getDynMarkerMaterials(colorHex);
    const markerGroup = new THREE.Group();
    const ring = new THREE.Mesh(DYN_MARKER_GEO.ring, mats.ring);
    ring.rotation.x = -Math.PI / 2;
    const fill = new THREE.Mesh(DYN_MARKER_GEO.fill, mats.fill);
    fill.rotation.x = -Math.PI / 2;
    markerGroup.add(fill, ring);
    markerGroup.position.set(x, y, z);
    chunkGroup.add(markerGroup);
    const entry = { x, y, z, type, label, radius: 2.35, mesh: markerGroup, chunkGroup, extra, ringMesh: ring, fillMesh: fill };
    dynInteractables.push(entry);
    return entry;
  };

  const buildSharedHouseUnit = (chunkGroup, house) => {
    const x = Number(house.x);
    const z = Number(house.z);
    const rotY = Number(house.rotY || 0);
    const roofMat = HOUSE_ROOF_MATS[house.roofKey] || MAT.roofSlate;
    const w = 9.0;
    const d = 7.4;
    const h = 3.8;
    const wt = 0.34;

    const g = new THREE.Group();
    const roofGroup = new THREE.Group();
    const floor = new THREE.Mesh(HOUSE_GEO.floor, MAT.woodFloor);
    floor.position.y = 0.04;
    g.add(floor);
    addDynLocalWalkableFloor(x, z, rotY, 0, 0, w - 0.2, d - 0.2, 0.22);

    const back = new THREE.Mesh(HOUSE_GEO.wallBack, MAT.decoWhite);
    back.position.set(0, 0.08 + h * 0.5, -d * 0.5 + wt * 0.5);
    back.castShadow = true;
    back.receiveShadow = true;
    const left = new THREE.Mesh(HOUSE_GEO.wallSide, MAT.decoWhite);
    left.position.set(-w * 0.5 + wt * 0.5, 0.08 + h * 0.5, 0);
    left.castShadow = true;
    left.receiveShadow = true;
    const right = new THREE.Mesh(HOUSE_GEO.wallSide, MAT.decoWhite);
    right.position.set(w * 0.5 - wt * 0.5, 0.08 + h * 0.5, 0);
    right.castShadow = true;
    right.receiveShadow = true;
    const fL = new THREE.Mesh(HOUSE_GEO.wallFrontSeg, MAT.decoWhite);
    fL.position.set(-w * 0.5 + 1.75, 0.08 + h * 0.5, d * 0.5 - wt * 0.5);
    fL.castShadow = true;
    fL.receiveShadow = true;
    const fR = new THREE.Mesh(HOUSE_GEO.wallFrontSeg, MAT.decoWhite);
    fR.position.set(w * 0.5 - 1.75, 0.08 + h * 0.5, d * 0.5 - wt * 0.5);
    fR.castShadow = true;
    fR.receiveShadow = true;
    const lintel = new THREE.Mesh(HOUSE_GEO.wallLintel, MAT.decoWhite);
    lintel.position.set(0, 0.08 + 2.55 + 0.625, d * 0.5 - wt * 0.5);
    lintel.castShadow = true;
    const plinth = new THREE.Mesh(HOUSE_GEO.plinth, MAT.decoBase);
    plinth.position.y = 0.28;
    plinth.receiveShadow = true;
    g.add(back, left, right, fL, fR, lintel, plinth);

    addDynLocalCollider(x, z, rotY, 0, -d * 0.5 + wt * 0.5, w, wt, 4.2);
    addDynLocalCollider(x, z, rotY, -w * 0.5 + wt * 0.5, 0, wt, d - wt * 2, 4.2);
    addDynLocalCollider(x, z, rotY, w * 0.5 - wt * 0.5, 0, wt, d - wt * 2, 4.2);
    addDynLocalCollider(x, z, rotY, -w * 0.5 + 1.75, d * 0.5 - wt * 0.5, 3.5, wt, 4.2);
    addDynLocalCollider(x, z, rotY, w * 0.5 - 1.75, d * 0.5 - wt * 0.5, 3.5, wt, 4.2);

    const roofSlab = new THREE.Mesh(HOUSE_GEO.roofSlab, roofMat);
    roofSlab.position.y = 0.08 + h + 0.14;
    roofSlab.castShadow = true;
    const lisplang = new THREE.Mesh(HOUSE_GEO.lisplang, MAT.roofLisplang);
    lisplang.position.y = 0.08 + h + 0.04;
    const gable = new THREE.Mesh(HOUSE_GEO.roofGable, roofMat);
    gable.rotation.y = Math.PI / 4;
    gable.position.set(0, h + 1.15, 0);
    gable.castShadow = true;
    gable.receiveShadow = true;
    roofGroup.add(lisplang, roofSlab, gable);
    g.add(roofGroup);

    const winL = new THREE.Mesh(HOUSE_GEO.win, MAT.decoWindow);
    winL.position.set(-2.8, 1.85, d * 0.5 + 0.04);
    const winR = new THREE.Mesh(HOUSE_GEO.win, MAT.decoWindow);
    winR.position.set(2.8, 1.85, d * 0.5 + 0.04);
    const winFrameL = new THREE.Mesh(HOUSE_GEO.winFrame, MAT.decoTrim);
    winFrameL.position.set(-2.8, 1.85, d * 0.5 + 0.02);
    const winFrameR = new THREE.Mesh(HOUSE_GEO.winFrame, MAT.decoTrim);
    winFrameR.position.set(2.8, 1.85, d * 0.5 + 0.02);
    const winSillL = new THREE.Mesh(HOUSE_GEO.winSill, MAT.decoBase);
    winSillL.position.set(-2.8, 1.18, d * 0.5 + 0.10);
    const winSillR = new THREE.Mesh(HOUSE_GEO.winSill, MAT.decoBase);
    winSillR.position.set(2.8, 1.18, d * 0.5 + 0.10);
    const awning = new THREE.Mesh(HOUSE_GEO.porchAwning, roofMat);
    awning.position.set(0, 2.95, d * 0.5 + 0.72);
    awning.rotation.x = 0.16;
    awning.castShadow = true;
    const pipe = new THREE.Mesh(HOUSE_GEO.downspout, MAT.pipePvc);
    pipe.position.set(w * 0.5 + 0.04, 1.98, d * 0.5 - 0.28);
    const acBox = new THREE.Mesh(HOUSE_GEO.acBox, MAT.acUnitBody);
    acBox.position.set(w * 0.5 + 0.15, 2.35, -0.5);
    g.add(winFrameL, winFrameR, winL, winR, winSillL, winSillR, awning, pipe, acBox);

    const porch = new THREE.Mesh(HOUSE_GEO.porch, MAT.sidewalkCurb);
    porch.position.set(0, 0.05, d * 0.5 + 0.8);
    addDynLocalWalkableFloor(x, z, rotY, 0, d * 0.5 + 0.8, 3.6, 1.6, 0.22);

    const yard = new THREE.Mesh(HOUSE_GEO.yard, MAT.yardGrass);
    yard.position.set(0, 0.02, d * 0.5 + 3.8);
    const stonePath = new THREE.Mesh(HOUSE_GEO.stonePath, MAT.plazaTile);
    stonePath.position.set(0, 0.025, d * 0.5 + 3.8);
    const fenceL = new THREE.Mesh(HOUSE_GEO.fenceHalf, MAT.fenceWhite);
    fenceL.position.set(-3.95, 0.36, d * 0.5 + 6.5);
    const fenceR = new THREE.Mesh(HOUSE_GEO.fenceHalf, MAT.fenceWhite);
    fenceR.position.set(3.95, 0.36, d * 0.5 + 6.5);
    g.add(porch, yard, stonePath, fenceL, fenceR);
    addDynLocalCollider(x, z, rotY, -3.95, d * 0.5 + 6.5, 4.7, 0.26, 1.4);
    addDynLocalCollider(x, z, rotY, 3.95, d * 0.5 + 6.5, 4.7, 0.26, 1.4);

    const isMine = house.ownerUid && house.ownerUid === myPlayerId;
    const beaconMat = house.ownerUid
      ? (isMine ? MAT.houseStatusMine : MAT.houseStatusOwned)
      : MAT.houseStatusFree;
    const beaconPost = new THREE.Mesh(HOUSE_GEO.beaconPost, MAT.poleIron);
    beaconPost.position.set(-1.6, 0.58, d * 0.5 + 6.55);
    const beaconHead = new THREE.Mesh(HOUSE_GEO.beaconHead, beaconMat);
    beaconHead.position.set(-1.6, 1.24, d * 0.5 + 6.55);
    g.add(beaconPost, beaconHead);

    const doorLeaf = new THREE.Mesh(HOUSE_GEO.doorPanel, MAT.doorLeafWood);
    doorLeaf.position.set(0, 1.35, d * 0.5 - wt * 0.5);
    g.add(doorLeaf);
    addDynLocalCollider(x, z, rotY, 0, d * 0.5 - wt * 0.5, 2.1, wt, 4.2);

    g.position.set(x, 0.14, z);
    g.rotation.y = rotY;
    chunkGroup.add(g);

    const doorEntryPos = localToWorldXZ(x, z, rotY, 0, d * 0.5 + 0.95);
    const doorExitPos = localToWorldXZ(x, z, rotY, 0, d * 0.5 + 2.25);
    addFloatingDoorMarker(
      doorEntryPos.x,
      doorEntryPos.z,
      'enter_interior',
      `Tekan [E] untuk Masuk ke Dalam ${house.name}`,
      false,
      0x38bdf8,
      {
        interiorId: 'rumah_warga',
        houseId: house.id,
        buildingName: house.name,
        returnPos: { x: doorExitPos.x, y: 0.14, z: doorExitPos.z, rotY }
      },
      0.24,
      chunkGroup
    );

    const frontPos = localToWorldXZ(x, z, rotY, 0, d * 0.5 + 5.6);
    const houseColor = house.ownerUid ? (isMine ? 0xfacc15 : 0x38bdf8) : 0x22c55e;
    const housePrompt = house.ownerUid
      ? (isMine
          ? `Tekan [E] untuk Kelola Rumah Anda (${house.name})`
          : `Tekan [E] untuk Info Rumah (${house.name} · Milik ${house.ownerName || 'Warga'})`)
      : `Tekan [E] untuk Beli ${house.name} (${formatRupiah(house.price)})`;
    const houseMarkerEntry = addDynMarker(
      chunkGroup, frontPos.x, frontPos.z, 'house',
      housePrompt, houseColor, { houseId: house.id }, 0.18
    );
    houseStatusRefsMap.set(house.id, { beaconHead, markerEntry: houseMarkerEntry });
    const labelAnchorPos = localToWorldXZ(x, z, rotY, -1.6, d * 0.5 + 6.55);
    dynHouseLabelAnchors.push({
      houseId: house.id,
      x: labelAnchorPos.x,
      z: labelAnchorPos.z
    });
  };
  const buildSimpleDynHouse = (chunkGroup, cx, cz, rotY, plotId, label, isLarge) => {
    const w = isLarge ? 10.6 : 8.6;
    const d = isLarge ? 8.2 : 7.0;
    const h = 3.7;
    const wt = 0.34;
    const g = new THREE.Group();
    const roofGroup = new THREE.Group();
    const floor = new THREE.Mesh(new THREE.BoxGeometry(w - 0.1, 0.08, d - 0.1), MAT.woodFloor);
    floor.position.y = 0.04;
    g.add(floor);
    addDynLocalWalkableFloor(cx, cz, rotY, 0, 0, w - 0.2, d - 0.2, 0.22);

    const back = new THREE.Mesh(new THREE.BoxGeometry(w, h, wt), MAT.decoWhite);
    back.position.set(0, 0.08 + h * 0.5, -d * 0.5 + wt * 0.5);
    const left = new THREE.Mesh(new THREE.BoxGeometry(wt, h, d - wt * 2), MAT.decoWhite);
    left.position.set(-w * 0.5 + wt * 0.5, 0.08 + h * 0.5, 0);
    const right = new THREE.Mesh(new THREE.BoxGeometry(wt, h, d - wt * 2), MAT.decoWhite);
    right.position.set(w * 0.5 - wt * 0.5, 0.08 + h * 0.5, 0);
    const segW = (w - 2.0) * 0.5;
    const fL = new THREE.Mesh(new THREE.BoxGeometry(segW, h, wt), MAT.decoWhite);
    fL.position.set(-w * 0.5 + segW * 0.5, 0.08 + h * 0.5, d * 0.5 - wt * 0.5);
    const fR = new THREE.Mesh(new THREE.BoxGeometry(segW, h, wt), MAT.decoWhite);
    fR.position.set(w * 0.5 - segW * 0.5, 0.08 + h * 0.5, d * 0.5 - wt * 0.5);
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(2.1, h - 2.5, wt), MAT.decoWhite);
    lintel.position.set(0, 0.08 + 2.5 + (h - 2.5) * 0.5, d * 0.5 - wt * 0.5);
    g.add(back, left, right, fL, fR, lintel);

    addDynLocalCollider(cx, cz, rotY, 0, -d * 0.5 + wt * 0.5, w, wt, 4.2);
    addDynLocalCollider(cx, cz, rotY, -w * 0.5 + wt * 0.5, 0, wt, d - wt * 2, 4.2);
    addDynLocalCollider(cx, cz, rotY, w * 0.5 - wt * 0.5, 0, wt, d - wt * 2, 4.2);
    addDynLocalCollider(cx, cz, rotY, -w * 0.5 + segW * 0.5, d * 0.5 - wt * 0.5, segW, wt, 4.2);
    addDynLocalCollider(cx, cz, rotY, w * 0.5 - segW * 0.5, d * 0.5 - wt * 0.5, segW, wt, 4.2);

    const roofMat = isLarge ? MAT.roofOchre : MAT.roofSage;
    const roofSlab = new THREE.Mesh(new THREE.BoxGeometry(w + 0.7, 0.42, d + 0.7), roofMat);
    roofSlab.position.y = 0.08 + h + 0.16;
    roofSlab.castShadow = true;
    const lisplang = new THREE.Mesh(new THREE.BoxGeometry(w + 0.88, 0.18, d + 0.88), MAT.roofLisplang);
    lisplang.position.y = 0.08 + h + 0.02;
    const hipPeak = new THREE.Mesh(new THREE.ConeGeometry(Math.SQRT1_2, 1.55, 4), roofMat);
    hipPeak.rotation.y = Math.PI / 4;
    hipPeak.scale.set(w + 0.8, 1, d + 0.8);
    hipPeak.position.y = 0.08 + h + 1.12;
    hipPeak.castShadow = true;
    roofGroup.add(lisplang, roofSlab, hipPeak);
    g.add(roofGroup);

    const doorLeaf = new THREE.Mesh(HOUSE_GEO.doorPanel, MAT.doorLeafWood);
    doorLeaf.position.set(0, 1.35, d * 0.5 - wt * 0.5);
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(w + 0.2, 0.36, d + 0.2), MAT.decoBase);
    plinth.position.y = 0.26;
    const awning = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.16, 1.25), roofMat);
    awning.position.set(0, 2.85, d * 0.5 + 0.58);
    awning.rotation.x = 0.16;
    const winL = new THREE.Mesh(HOUSE_GEO.win, MAT.decoWindow);
    winL.position.set(-w * 0.30, 1.85, d * 0.5 + 0.04);
    const winR = new THREE.Mesh(HOUSE_GEO.win, MAT.decoWindow);
    winR.position.set(w * 0.30, 1.85, d * 0.5 + 0.04);
    g.add(plinth, doorLeaf, awning, winL, winR);
    addDynLocalCollider(cx, cz, rotY, 0, d * 0.5 - wt * 0.5, 2.1, wt, 4.2);

    g.position.set(cx, 0.14, cz);
    g.rotation.y = rotY;
    chunkGroup.add(g);

    const houseTitle = `${isLarge ? 'Rumah Besar' : 'Rumah'} ${label}`;
    const doorEntryPos = localToWorldXZ(cx, cz, rotY, 0, d * 0.5 + 0.95);
    const doorExitPos = localToWorldXZ(cx, cz, rotY, 0, d * 0.5 + 2.1);
    addFloatingDoorMarker(
      doorEntryPos.x,
      doorEntryPos.z,
      'enter_interior',
      `Tekan [E] untuk Masuk ke Dalam ${houseTitle}`,
      false,
      0x38bdf8,
      {
        interiorId: 'rumah_warga',
        houseId: plotId,
        buildingName: houseTitle,
        returnPos: { x: doorExitPos.x, y: 0.14, z: doorExitPos.z, rotY }
      },
      0.24,
      chunkGroup
    );
  };

  // 1. Blok Perumahan Dinamis ke Timur (Blok A, B, C...)
  for (let b = 0; b < cityConfig.totalHousingBlocks; b++) {
    const startX = 112 + b * 64;
    const blockLbl = getHousingBlockLabel(b);
    const chunkGroup = new THREE.Group();
    dynamicWorldGroup.add(chunkGroup);
    dynChunks.push({ group: chunkGroup, x: startX + 32, z: 42.5 });

    const road = new THREE.Mesh(new THREE.PlaneGeometry(64, 9), MAT.asphalt);
    road.rotation.x = -Math.PI / 2;
    road.position.set(startX + 32, 0.004, 42.5);
    const swN = new THREE.Mesh(new THREE.BoxGeometry(64, 0.14, 22), MAT.sidewalk);
    swN.position.set(startX + 32, 0.07, 27);
    const swS = new THREE.Mesh(new THREE.BoxGeometry(64, 0.14, 22), MAT.sidewalk);
    swS.position.set(startX + 32, 0.07, 58);
    chunkGroup.add(road, swN, swS);

    // Halte Angkot per Blok Perumahan
    const halteX = startX + 5.5;
    const halteZ = 36.2;
    const hGrp = new THREE.Group();
    const hPad = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.1, 1.6), MAT.sidewalkCurb);
    hPad.position.y = 0.05;
    const hRoof = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.16, 1.9), MAT.grassMain);
    hRoof.position.y = 2.55;
    const hBack = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.4, 0.08), MAT.decoAwningGreen);
    hBack.position.set(0, 1.3, -0.65);
    const hSign = createMountedSignboard(3.6, 0.72, 0.1, `HALTE BLOK ${blockLbl}`, 'ANGKOT PRIANGAN BARU', '#14532d', '#facc15', false, false);
    hSign.position.set(0, 3.05, 0.5);
    hGrp.add(hPad, hRoof, hBack, hSign);
    hGrp.position.set(halteX, 0.14, halteZ);
    chunkGroup.add(hGrp);
    addDynBoxCollider(halteX, halteZ, 3.6, 1.6, 3.2);
    const hStopId = `halte_blok_${blockLbl.toLowerCase()}`;
    dynHalteStops.push({ id: hStopId, name: `Halte Perumahan Blok ${blockLbl}`, subtitle: `KAWASAN TIMUR · BLOK ${blockLbl}`, x: halteX, y: 0.14, z: halteZ + 1.5 });
    addDynMarker(chunkGroup, halteX, halteZ + 1.5, 'angkot', `Tekan [E] untuk Naik Angkot (Halte Blok ${blockLbl} · Rp 3.000)`, 0x22c55e, { halteId: hStopId }, 0.165);

    for (let p = 0; p < 8; p++) {
      const isNorth = p < 4;
      const colIdx = isNorth ? p : p - 4;
      const px = startX + 8 + colIdx * 16;
      const pz = isNorth ? 27.5 : 57.5;
      const plotId = `h_${blockLbl}_${p + 1}`;
      const plotLabel = `Perumahan Blok ${blockLbl}-${p + 1}`;
      const pData = urbanPlotsMap.get(plotId);
      const defaultRot = isNorth ? 0 : Math.PI;
      const rotY = pData && Number.isFinite(pData.rotY) ? pData.rotY : defaultRot;

      const pad = new THREE.Mesh(new THREE.BoxGeometry(13.5, 0.05, 13.5), MAT.yardGrass);
      pad.position.set(px, 0.155, pz);
      chunkGroup.add(pad);

      const markerPos = localToWorldXZ(px, pz, defaultRot, -5.2, 6.4);
      addDynMarker(chunkGroup, markerPos.x, markerPos.z, 'urban_plot', `Tekan [E] untuk Tata Ruang Kavling ${plotLabel}`, 0xf59e0b, { plotId, plotKind: 'housing', label: plotLabel }, 0.18);

      if (pData && pData.buildingType) {
        if (pData.buildingType === 'rumah_minimalis' || pData.buildingType === 'rumah_besar') {
          buildSimpleDynHouse(chunkGroup, px, pz, rotY, plotId, plotLabel, pData.buildingType === 'rumah_besar');
        } else if (pData.buildingType === 'taman') {
          const gazebo = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.8, 0.25, 8), MAT.plazaTile);
          gazebo.position.set(px, 0.28, pz);
          const gRoof = new THREE.Mesh(new THREE.ConeGeometry(3.2, 1.3, 8), MAT.roofSage);
          gRoof.position.set(px, 3.3, pz);
          chunkGroup.add(gazebo, gRoof);
          addDynWalkableFloor(px - 2.6, px + 2.6, pz - 2.6, pz + 2.6, 0.4);
        } else if (pData.buildingType === 'pos_ronda') {
          const posBox = new THREE.Mesh(new THREE.BoxGeometry(3.6, 2.4, 3.2), MAT.decoCream);
          posBox.position.set(px, 1.35, pz);
          const posRoof = new THREE.Mesh(new THREE.ConeGeometry(3.0, 1.2, 4), MAT.roofTerracotta);
          posRoof.rotation.y = Math.PI / 4;
          posRoof.position.set(px, 3.15, pz);
          chunkGroup.add(posBox, posRoof);
          addDynBoxCollider(px, pz, 3.6, 3.2, 3.5);
        }
      }
    }
  }

  // 2. Klaster Perumahan Griya Priangan (Grid 2D Blok A, B, C... 8 Unit Berhadapan per Blok)
  const allHouses = getHousesSortedList();
  let maxClusterBlockIdx = 0;
  const clusterBlockChunks = new Map();

  allHouses.forEach((house) => {
    if (house.rowIdx >= 0) {
      maxClusterBlockIdx = Math.max(maxClusterBlockIdx, house.rowIdx);
    }
  });

  for (let r = 0; r <= maxClusterBlockIdx; r++) {
    const roadZ = CLUSTER_BLOCK_START_ROAD_Z + r * CLUSTER_BLOCK_STEP_Z;
    const rowChunk = new THREE.Group();
    dynamicWorldGroup.add(rowChunk);
    dynChunks.push({ group: rowChunk, x: 0, z: roadZ });
    clusterBlockChunks.set(r, rowChunk);

    // Jalan poros Utara-Selatan (x: -5..5, memanjang otomatis sesuai jumlah blok)
    const spineMinZ = r === 0 ? 76.0 : (CLUSTER_BLOCK_START_ROAD_Z + (r - 1) * CLUSTER_BLOCK_STEP_Z + 5.5);
    const spineMaxZ = roadZ + 5.5;
    const spineMesh = new THREE.Mesh(
      r === 0 ? HOUSE_GEO.southSpineEntry : HOUSE_GEO.southSpineStep,
      MAT.asphalt
    );
    spineMesh.rotation.x = -Math.PI / 2;
    spineMesh.position.set(0, 0.002, (spineMinZ + spineMaxZ) * 0.5);
    dynRoadRects.push({ minX: -5, maxX: 5, minZ: spineMinZ, maxZ: spineMaxZ });

    // Jalan komplek Barat-Timur selebar 11m di tengah antara 2 baris rumah (x: -46..46)
    const streetMesh = new THREE.Mesh(HOUSE_GEO.southRoadEW, MAT.asphalt);
    streetMesh.rotation.x = -Math.PI / 2;
    streetMesh.position.set(0, 0.004, roadZ);
    dynRoadRects.push({ minX: -46, maxX: 46, minZ: roadZ - 5.5, maxZ: roadZ + 5.5 });

    rowChunk.add(spineMesh, streetMesh);

    // Marka jalan putus-putus kuning di tengah jalan komplek (shared geometry & material)
    [-38, -28, -18, -9, 9, 18, 28, 38].forEach((dx) => {
      const dash = new THREE.Mesh(HOUSE_GEO.roadCenterDash, MAT.yellowLine);
      dash.position.set(dx, 0.011, roadZ);
      rowChunk.add(dash);
    });

    // Trotoar kavling Utara & Selatan jalan (terpotong bersih di x: -5..5 agar nol Z-fighting)
    const swNW = new THREE.Mesh(HOUSE_GEO.southSidewalkWing, MAT.sidewalk);
    swNW.position.set(-25.5, 0.07, roadZ - 13.75);
    const swNE = new THREE.Mesh(HOUSE_GEO.southSidewalkWing, MAT.sidewalk);
    swNE.position.set(25.5, 0.07, roadZ - 13.75);
    const swSW = new THREE.Mesh(HOUSE_GEO.southSidewalkWing, MAT.sidewalk);
    swSW.position.set(-25.5, 0.07, roadZ + 13.75);
    const swSE = new THREE.Mesh(HOUSE_GEO.southSidewalkWing, MAT.sidewalk);
    swSE.position.set(25.5, 0.07, roadZ + 13.75);
    rowChunk.add(swNW, swNE, swSW, swSE);

    // Lampu penerangan jalan klaster (shared geometry & material)
    [-27, 27].forEach((lx) => {
      const poleN = new THREE.Mesh(HOUSE_GEO.lampPole, MAT.poleIron);
      poleN.position.set(lx, 2.34, roadZ - 6.1);
      const bulbN = new THREE.Mesh(HOUSE_GEO.lampBulb, MAT.streetLampBulb);
      bulbN.position.set(lx, 4.55, roadZ - 5.95);
      rowChunk.add(poleN, bulbN);
      addDynBoxCollider(lx, roadZ - 6.1, 0.45, 0.45, 4.8);
    });

    // Papan penunjuk Blok A, Blok B, Blok C... di persimpangan jalan komplek
    const blkChar = getHousingBlockLabel(r);
    const blkSign = createMountedSignboard(
      4.8, 0.9, 0.12,
      `GRIYA PRIANGAN · BLOK ${blkChar}`, 'NO. 01 - 08 · KLASTER HUNIAN', '#14532d', '#fde047', false, true
    );
    blkSign.position.set(-9.2, 2.1, roadZ - 6.6);
    rowChunk.add(blkSign);
    addDynBoxCollider(-9.2, roadZ - 6.6, 4.9, 0.4, 2.8);
  }

  allHouses.forEach((house) => {
    const targetChunk = clusterBlockChunks.get(Math.max(0, house.rowIdx || 0));
    if (targetChunk) buildSharedHouseUnit(targetChunk, house);
  });

  dynamicWorldLimitX = Math.max(WORLD_LIMIT_X, 112 + cityConfig.totalHousingBlocks * 64 + 18);
  dynamicWorldLimitZ = Math.max(
    WORLD_LIMIT_Z,
    CLUSTER_BLOCK_START_ROAD_Z + maxClusterBlockIdx * CLUSTER_BLOCK_STEP_Z + 38.0
  );

  if (eastHorizonMt) eastHorizonMt.position.x = dynamicWorldLimitX + 45;
  if (southHorizonMt) southHorizonMt.position.z = dynamicWorldLimitZ + 45;
  if (outerGroundMesh) {
    outerGroundMesh.position.x = Math.max(0, (dynamicWorldLimitX - WORLD_LIMIT_X) * 0.4);
    outerGroundMesh.position.z = Math.max(0, (dynamicWorldLimitZ - WORLD_LIMIT_Z) * 0.4);
  }
}

// rebuildDynamicWorld dipanggil saat Priangan.initWorldScene()



// =========================================================================
// 6. KARAKTER PEMAIN LOW-POLY, PEMAIN LAIN & FLOATING NAMETAG SPRITE
// =========================================================================
function createPlayerCharacter(jacketMaterial = localJacketMat) {
  const root = new THREE.Group();
  const pantsMat = MAT.pants.clone();
  const skinMat = MAT.skin.clone();
  const hairMat = MAT.hair.clone();
  const shoeMat = MAT.shoes.clone();

  // Material Smooth Matte: 0.80 untuk baju/celana/sepatu, 0.65 untuk kulit, 0.82 untuk rambut
  if (jacketMaterial && jacketMaterial.isMeshStandardMaterial) {
    jacketMaterial.roughness = 0.80;
    jacketMaterial.metalness = 0.02;
  }
  pantsMat.roughness = 0.80;
  pantsMat.metalness = 0.02;
  shoeMat.roughness = 0.80;
  shoeMat.metalness = 0.02;
  skinMat.roughness = 0.65;
  skinMat.metalness = 0.02;
  hairMat.roughness = 0.82;
  hairMat.metalness = 0.02;

  const soleMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.80, metalness: 0.02 });
  const accentMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.80, metalness: 0.02 });
  const hijabMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.80, metalness: 0.02 });
  const hatMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.80, metalness: 0.02 });
  const visorMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.16, metalness: 0.32, transparent: true, opacity: 0.82, side: THREE.DoubleSide });
  const glassFrameMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.32, metalness: 0.62 });
  const glassLensMat = new THREE.MeshStandardMaterial({ color: 0xbae6fd, roughness: 0.10, metalness: 0.22, transparent: true, opacity: 0.36 });
  const slingBagMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.78, metalness: 0.04 });
  const zipperMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.34, metalness: 0.72 });
  const jeansSeamMat = new THREE.MeshStandardMaterial({ color: 0xd69e2e, roughness: 0.80, metalness: 0.02 });

  // Sisi depan (+Z, index 4) kepala menggunakan CanvasTexture 256x256 di atas warna kulit solid
  const faceMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.65,
    metalness: 0.02
  });
  const headMaterials = [skinMat, skinMat, skinMat, skinMat, faceMat, skinMat];

  const darkLensMat = new THREE.MeshStandardMaterial({
    color: 0x090b10,
    roughness: 0.10,
    metalness: 0.30,
    transparent: true,
    opacity: 0.94
  });
  const vintageFrameMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.30, metalness: 0.72 });
  const thinFrameMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.32, metalness: 0.65 });
  const darkFrameMat = new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.25, metalness: 0.55 });
  const hairTieMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.80, metalness: 0.04 });
  const shirtInnerMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.80, metalness: 0.02 });
  const goldBtnMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.34, metalness: 0.78 });

  // Bayangan kontak di bawah kaki agar karakter membumi
  const shadowDisc = new THREE.Mesh(CHAR_GEO.shadowDisc, MAT.shadowBlob);
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = 0.02;
  root.add(shadowDisc);

  // Grup tubuh utama (untuk lompat, duduk, berkendara, & pingsan)
  const bodyRig = new THREE.Group();
  root.add(bodyRig);

  // =========================================================================
  // PELVIS / PINGGUL SMOOTH BLOCKY (Pivot pinggang & pangkal paha y = 0.90)
  // =========================================================================
  const basePelvisY = 0.90;
  const pelvisGroup = new THREE.Group();
  pelvisGroup.position.set(0, basePelvisY, 0);
  bodyRig.add(pelvisGroup);

  const pelvisMesh = new THREE.Mesh(CHAR_GEO.pelvis, pantsMat);
  pelvisMesh.position.set(0, -0.02, 0);
  pelvisGroup.add(pelvisMesh);

  // Detail jahitan jeans
  const jeansPelvisDetail = new THREE.Group();
  const jeansFly = new THREE.Mesh(CHAR_GEO.jeansFly, jeansSeamMat);
  jeansFly.position.set(0, -0.025, 0.132);
  const jeansPocketL = new THREE.Mesh(CHAR_GEO.jeansPocket, jeansSeamMat);
  jeansPocketL.position.set(-0.13, 0.01, 0.131);
  const jeansPocketR = new THREE.Mesh(CHAR_GEO.jeansPocket, jeansSeamMat);
  jeansPocketR.position.set(0.13, 0.01, 0.131);
  jeansPelvisDetail.add(jeansFly, jeansPocketL, jeansPocketR);
  jeansPelvisDetail.visible = false;
  pelvisGroup.add(jeansPelvisDetail);

  // Sabuk formal (celana bahan)
  const beltGroup = new THREE.Group();
  const beltBand = new THREE.Mesh(CHAR_GEO.waistBelt, shoeMat);
  beltBand.position.set(0, 0.048, 0);
  const beltBuckle = new THREE.Mesh(CHAR_GEO.beltBuckle, zipperMat);
  beltBuckle.position.set(0, 0.048, 0.138);
  beltGroup.add(beltBand, beltBuckle);
  beltGroup.visible = false;
  pelvisGroup.add(beltGroup);

  // Rok boxy rapi
  const rokMesh = new THREE.Mesh(CHAR_GEO.rokMesh, pantsMat);
  rokMesh.position.set(0, -0.34, 0);
  rokMesh.visible = false;
  pelvisGroup.add(rokMesh);

  // =========================================================================
  // TORSO SMOOTH BLOCKY 2-SEGMEN (Pinggang ramping female / lurus bidang male)
  // =========================================================================
  const baseTorsoY = 0.04;
  const torsoGroup = new THREE.Group();
  torsoGroup.position.set(0, baseTorsoY, 0);
  pelvisGroup.add(torsoGroup);

  const torsoLower = new THREE.Mesh(CHAR_GEO.torsoLower, jacketMaterial);
  torsoLower.position.set(0, 0.125, 0);

  const torsoUpper = new THREE.Mesh(CHAR_GEO.torsoUpper, jacketMaterial);
  torsoUpper.position.set(0, 0.365, 0);

  // Lis bawah jaket/kaus (hem)
  const jacketHem = new THREE.Mesh(CHAR_GEO.jacketHem, jacketMaterial);
  jacketHem.position.set(0, 0.02, 0);

  // Kerah & kaus dalam
  const innerShirtFront = new THREE.Mesh(CHAR_GEO.innerShirtFront, shirtInnerMat);
  innerShirtFront.position.set(0, 0.36, 0.128);
  const shirtCollar = new THREE.Mesh(CHAR_GEO.collar, shirtInnerMat);
  shirtCollar.position.set(0, 0.52, 0);

  // Kerah jaket berdiri rapi
  const jacketCollarGroup = new THREE.Group();
  const collarBack = new THREE.Mesh(CHAR_GEO.jacketCollar, jacketMaterial);
  collarBack.position.set(0, 0.525, -0.055);
  const collarFlapL = new THREE.Mesh(CHAR_GEO.collarFlap, jacketMaterial);
  collarFlapL.position.set(-0.088, 0.515, 0.095);
  const collarFlapR = new THREE.Mesh(CHAR_GEO.collarFlap, jacketMaterial);
  collarFlapR.position.set(0.088, 0.515, 0.095);
  jacketCollarGroup.add(collarBack, collarFlapL, collarFlapR);

  // Resleting & kancing
  const zipperGroup = new THREE.Group();
  const zipperTrack = new THREE.Mesh(CHAR_GEO.zipperTrack, zipperMat);
  zipperTrack.position.set(0, 0.255, 0.132);
  const zipperPull = new THREE.Mesh(CHAR_GEO.zipperPull, zipperMat);
  zipperPull.position.set(0, 0.44, 0.138);
  zipperGroup.add(zipperTrack, zipperPull);

  // Saku depan boxy
  const pocketWeltL = new THREE.Mesh(CHAR_GEO.pocketWelt, jacketMaterial);
  pocketWeltL.position.set(-0.135, 0.145, 0.130);
  const pocketWeltR = new THREE.Mesh(CHAR_GEO.pocketWelt, jacketMaterial);
  pocketWeltR.position.set(0.135, 0.145, 0.130);

  // Ransel blocky (default tersembunyi; hanya muncul saat dipilih manual atau misi kurir/ojol aktif)
  const backpack = new THREE.Mesh(CHAR_GEO.backpack, MAT.bag);
  backpack.position.set(0, 0.27, -0.19);
  backpack.visible = false;

  torsoGroup.add(
    torsoLower, torsoUpper, jacketHem,
    innerShirtFront, shirtCollar, jacketCollarGroup, zipperGroup,
    pocketWeltL, pocketWeltR, backpack
  );

  // Variasi Atasan: Flanel
  const flanelGroup = new THREE.Group();
  const flBandH1 = new THREE.Mesh(CHAR_GEO.flanelBandH, accentMat);
  flBandH1.position.set(0, 0.37, 0);
  const flBandH2 = new THREE.Mesh(CHAR_GEO.flanelBandH, accentMat);
  flBandH2.position.set(0, 0.15, 0);
  const flBandVL = new THREE.Mesh(CHAR_GEO.flanelBandV, accentMat);
  flBandVL.position.set(-0.12, 0.26, 0);
  const flBandVR = new THREE.Mesh(CHAR_GEO.flanelBandV, accentMat);
  flBandVR.position.set(0.12, 0.26, 0);
  const flPlacket = new THREE.Mesh(CHAR_GEO.flanelPlacket, shirtInnerMat);
  flPlacket.position.set(0, 0.26, 0.132);
  flanelGroup.add(flBandH1, flBandH2, flBandVL, flBandVR, flPlacket);
  flanelGroup.visible = false;
  torsoGroup.add(flanelGroup);

  // Variasi Atasan: Hoodie
  const hoodieGroup = new THREE.Group();
  const hoodBack = new THREE.Mesh(CHAR_GEO.hoodBack, jacketMaterial);
  hoodBack.position.set(0, 0.51, -0.14);
  const hoodPocket = new THREE.Mesh(CHAR_GEO.hoodPocket, accentMat);
  hoodPocket.position.set(0, 0.115, 0.132);
  const hoodStrL = new THREE.Mesh(CHAR_GEO.hoodString, shirtInnerMat);
  hoodStrL.position.set(-0.055, 0.38, 0.138);
  const hoodStrR = new THREE.Mesh(CHAR_GEO.hoodString, shirtInnerMat);
  hoodStrR.position.set(0.055, 0.38, 0.138);
  hoodieGroup.add(hoodBack, hoodPocket, hoodStrL, hoodStrR);
  hoodieGroup.visible = false;
  torsoGroup.add(hoodieGroup);

  // Variasi Atasan: Jas Formal Pemkot
  const jasGroup = new THREE.Group();
  const jasVShirt = new THREE.Mesh(CHAR_GEO.jasVShirt, shirtInnerMat);
  jasVShirt.position.set(0, 0.34, 0.129);
  const jasTie = new THREE.Mesh(CHAR_GEO.jasTie, accentMat);
  jasTie.position.set(0, 0.31, 0.138);
  const jasLapelL = new THREE.Mesh(CHAR_GEO.jasLapel, accentMat);
  jasLapelL.position.set(-0.095, 0.35, 0.135);
  jasLapelL.rotation.z = -0.14;
  const jasLapelR = new THREE.Mesh(CHAR_GEO.jasLapel, accentMat);
  jasLapelR.position.set(0.095, 0.35, 0.135);
  jasLapelR.rotation.z = 0.14;
  const jasBtn1 = new THREE.Mesh(CHAR_GEO.jasBtn, goldBtnMat);
  jasBtn1.position.set(0, 0.14, 0.138);
  const jasBtn2 = new THREE.Mesh(CHAR_GEO.jasBtn, goldBtnMat);
  jasBtn2.position.set(0, 0.05, 0.138);
  jasGroup.add(jasVShirt, jasTie, jasLapelL, jasLapelR, jasBtn1, jasBtn2);
  jasGroup.visible = false;
  torsoGroup.add(jasGroup);

  // Variasi Atasan: Jaket Ojol / Rider
  const ojolGroup = new THREE.Group();
  const ojolStripeH = new THREE.Mesh(CHAR_GEO.ojolStripeH, accentMat);
  ojolStripeH.position.set(0, 0.17, 0);
  const ojolStripeVL = new THREE.Mesh(CHAR_GEO.ojolStripeV, accentMat);
  ojolStripeVL.position.set(-0.14, 0.27, 0);
  const ojolStripeVR = new THREE.Mesh(CHAR_GEO.ojolStripeV, accentMat);
  ojolStripeVR.position.set(0.14, 0.27, 0);
  ojolGroup.add(ojolStripeH, ojolStripeVL, ojolStripeVR);
  ojolGroup.visible = false;
  torsoGroup.add(ojolGroup);

  // Variasi Atasan: Gamis / Tunik
  const gamisGroup = new THREE.Group();
  const gamisSkirt = new THREE.Mesh(CHAR_GEO.gamisSkirt, jacketMaterial);
  gamisSkirt.position.set(0, -0.34, 0);
  const gamisDrape = new THREE.Mesh(CHAR_GEO.gamisDrape, hijabMat);
  gamisDrape.position.set(0, 0.34, 0.132);
  gamisDrape.visible = false;
  gamisGroup.add(gamisSkirt, gamisDrape);
  gamisGroup.visible = false;
  torsoGroup.add(gamisGroup);

  // Shawl Bahu Hijab (disimpan non-aktif, headwear: 'none')
  const hijabShawlMesh = new THREE.Mesh(CHAR_GEO.hijabShawl, hijabMat);
  hijabShawlMesh.position.set(0, 0.46, 0);
  hijabShawlMesh.visible = false;
  torsoGroup.add(hijabShawlMesh);

  // Tas Selempang boxy
  const slingBagGroup = new THREE.Group();
  const slingStrapMesh = new THREE.Mesh(CHAR_GEO.slingStrap, slingBagMat);
  slingStrapMesh.position.set(0.01, 0.26, 0);
  slingStrapMesh.rotation.z = 0.52;
  const slingPouchMesh = new THREE.Mesh(CHAR_GEO.slingPouch, slingBagMat);
  slingPouchMesh.position.set(-0.24, 0.03, 0.04);
  slingBagGroup.add(slingStrapMesh, slingPouchMesh);
  slingBagGroup.visible = false;
  torsoGroup.add(slingBagGroup);

  // =========================================================================
  // LEHER & KEPALA SMOOTH BLOCKY (BoxGeometry 6-Material Array)
  // =========================================================================
  const neckGroup = new THREE.Group();
  neckGroup.position.set(0, 0.505, 0);
  const neckMesh = new THREE.Mesh(CHAR_GEO.neck, skinMat);
  neckMesh.position.set(0, 0.042, 0);
  neckGroup.add(neckMesh);
  torsoGroup.add(neckGroup);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.585, 0);

  // Kepala utama Smooth Blocky dengan wajah 256x256 di sisi depan (+Z = index 4)
  const head = new THREE.Mesh(CHAR_GEO.head, headMaterials);
  head.position.set(0, 0.165, 0);

  // Rahang bawah halus (opsional sesuai headShape)
  const jaw = new THREE.Mesh(CHAR_GEO.jaw, skinMat);
  jaw.position.set(0, 0.045, 0.008);
  jaw.visible = false;

  // Tulang pipi halus (khusus diamond)
  const cheekL = new THREE.Mesh(CHAR_GEO.cheek, skinMat);
  cheekL.position.set(-0.158, 0.145, 0.06);
  cheekL.visible = false;
  const cheekR = new THREE.Mesh(CHAR_GEO.cheek, skinMat);
  cheekR.position.set(0.158, 0.145, 0.06);
  cheekR.visible = false;

  // Telinga boxy kecil kiri & kanan
  const earL = new THREE.Mesh(CHAR_GEO.ear, skinMat);
  earL.position.set(-0.172, 0.162, -0.01);
  const earR = new THREE.Mesh(CHAR_GEO.ear, skinMat);
  earR.position.set(0.172, 0.162, -0.01);

  // 5 Kacamata Blocky (none, square_thin, round_vintage, sunglasses, half_frame)
  const glassesGroup = new THREE.Group();
  glassesGroup.position.set(0, 0.184, 0.166);

  const addBlockyTemples = (target, mat, halfW = 0.160) => {
    const tL = new THREE.Mesh(CHAR_GEO.glassesTemple, mat);
    tL.position.set(-halfW, 0.012, -0.09);
    const tR = new THREE.Mesh(CHAR_GEO.glassesTemple, mat);
    tR.position.set(halfW, 0.012, -0.09);
    const br = new THREE.Mesh(CHAR_GEO.glassesBridge, mat);
    br.position.set(0, 0.014, 0.002);
    target.add(tL, tR, br);
  };

  // 1) square_thin (Kotak Tipis)
  const glassesSquareThinGroup = new THREE.Group();
  [-0.068, 0.068].forEach((gx) => {
    const top = new THREE.Mesh(CHAR_GEO.glassesThinBar, thinFrameMat);
    top.position.set(gx, 0.030, 0.002);
    const bot = new THREE.Mesh(CHAR_GEO.glassesThinBar, thinFrameMat);
    bot.position.set(gx, -0.026, 0.002);
    const sideL = new THREE.Mesh(CHAR_GEO.glassesThinSide, thinFrameMat);
    sideL.position.set(gx - 0.046, 0.002, 0.002);
    const sideR = new THREE.Mesh(CHAR_GEO.glassesThinSide, thinFrameMat);
    sideR.position.set(gx + 0.046, 0.002, 0.002);
    const lens = new THREE.Mesh(CHAR_GEO.glassesLens, glassLensMat);
    lens.position.set(gx, 0.002, 0);
    glassesSquareThinGroup.add(top, bot, sideL, sideR, lens);
  });
  addBlockyTemples(glassesSquareThinGroup, thinFrameMat, 0.160);
  glassesSquareThinGroup.visible = false;

  // 2) round_vintage (Bingkai Vintage Octagon/Boxy Rapi)
  const glassesRoundVintageGroup = new THREE.Group();
  [-0.068, 0.068].forEach((gx) => {
    const top = new THREE.Mesh(CHAR_GEO.glassesRoundBar, vintageFrameMat);
    top.position.set(gx, 0.032, 0.003);
    const bot = new THREE.Mesh(CHAR_GEO.glassesRoundBar, vintageFrameMat);
    bot.position.set(gx, -0.028, 0.003);
    const sideL = new THREE.Mesh(CHAR_GEO.glassesRoundSide, vintageFrameMat);
    sideL.position.set(gx - 0.040, 0.002, 0.003);
    const sideR = new THREE.Mesh(CHAR_GEO.glassesRoundSide, vintageFrameMat);
    sideR.position.set(gx + 0.040, 0.002, 0.003);
    const lens = new THREE.Mesh(CHAR_GEO.glassesRoundLens, glassLensMat);
    lens.position.set(gx, 0.002, 0);
    glassesRoundVintageGroup.add(top, bot, sideL, sideR, lens);
  });
  addBlockyTemples(glassesRoundVintageGroup, vintageFrameMat, 0.160);
  glassesRoundVintageGroup.visible = false;

  // 3) sunglasses (Kacamata Hitam Blocky)
  const glassesSunglassesGroup = new THREE.Group();
  [-0.070, 0.070].forEach((gx) => {
    const fr = new THREE.Mesh(CHAR_GEO.glassesFrame, darkFrameMat);
    fr.position.set(gx, 0.002, 0);
    const lens = new THREE.Mesh(CHAR_GEO.glassesSunLens, darkLensMat);
    lens.position.set(gx, 0.002, 0.006);
    glassesSunglassesGroup.add(fr, lens);
  });
  addBlockyTemples(glassesSunglassesGroup, darkFrameMat, 0.162);
  glassesSunglassesGroup.visible = false;

  // 4) half_frame (Bingkai Atas Tebal)
  const glassesHalfFrameGroup = new THREE.Group();
  [-0.068, 0.068].forEach((gx) => {
    const brow = new THREE.Mesh(CHAR_GEO.glassesHalfBar, darkFrameMat);
    brow.position.set(gx, 0.030, 0.004);
    const lens = new THREE.Mesh(CHAR_GEO.glassesLens, glassLensMat);
    lens.position.set(gx, 0.002, 0);
    glassesHalfFrameGroup.add(brow, lens);
  });
  addBlockyTemples(glassesHalfFrameGroup, darkFrameMat, 0.160);
  glassesHalfFrameGroup.visible = false;

  glassesGroup.add(
    glassesSquareThinGroup,
    glassesRoundVintageGroup,
    glassesSunglassesGroup,
    glassesHalfFrameGroup
  );
  glassesGroup.visible = false;

  headGroup.add(head, jaw, cheekL, cheekR, earL, earR, glassesGroup);

  // =========================================================================
  // 14 MODEL RAMBUT UNISEX SMOOTH BLOCKY (100% BoxGeometry berlapis rapi)
  // =========================================================================
  const hairGroups = {};
  const registerHair = (id) => {
    const g = new THREE.Group();
    g.visible = false;
    headGroup.add(g);
    hairGroups[id] = g;
    return g;
  };
  const hBox = (target, sx, sy, sz, x, y, z, rx = 0, ry = 0, rz = 0, mat = hairMat) => {
    const m = new THREE.Mesh(CHAR_GEO.hairBlock, mat);
    m.scale.set(sx, sy, sz);
    m.position.set(x, y, z);
    if (rx || ry || rz) m.rotation.set(rx, ry, rz);
    target.add(m);
    return m;
  };

  // 1) bald (Botak Licin)
  registerHair('bald');

  // 2) buzz (Cepak Pendek Tipis)
  {
    const g = registerHair('buzz');
    hBox(g, 0.34, 0.075, 0.33, 0, 0.312, -0.008);
    hBox(g, 0.33, 0.17, 0.06, 0, 0.225, -0.145);
    hBox(g, 0.04, 0.13, 0.25, -0.16, 0.245, -0.02);
    hBox(g, 0.04, 0.13, 0.25, 0.16, 0.245, -0.02);
  }

  // 3) short_crop (Pendek Rapi)
  {
    const g = registerHair('short_crop');
    hBox(g, 0.36, 0.11, 0.35, 0, 0.325, -0.01);
    hBox(g, 0.35, 0.22, 0.08, 0, 0.205, -0.145);
    hBox(g, 0.055, 0.18, 0.27, -0.168, 0.235, -0.015);
    hBox(g, 0.055, 0.18, 0.27, 0.168, 0.235, -0.015);
    hBox(g, 0.34, 0.07, 0.085, 0, 0.295, 0.132);
    hBox(g, 0.16, 0.05, 0.055, -0.06, 0.27, 0.155, 0, 0, -0.08);
  }

  // 4) side_part (Belah Samping Klasik)
  {
    const g = registerHair('side_part');
    hBox(g, 0.36, 0.10, 0.35, 0, 0.322, -0.01);
    hBox(g, 0.35, 0.22, 0.08, 0, 0.205, -0.145);
    hBox(g, 0.055, 0.18, 0.27, -0.168, 0.232, -0.015);
    hBox(g, 0.055, 0.18, 0.27, 0.168, 0.232, -0.015);
    // Jambul miring kanan + belahan tipis kiri
    hBox(g, 0.23, 0.085, 0.16, 0.065, 0.335, 0.105, -0.08, 0, -0.08);
    hBox(g, 0.12, 0.065, 0.14, -0.115, 0.305, 0.095, 0, 0, 0.14);
    hBox(g, 0.018, 0.016, 0.16, -0.052, 0.368, 0.055, 0, 0, 0, skinMat);
  }

  // 5) undercut (Undercut Bervolume)
  {
    const g = registerHair('undercut');
    // Samping & belakang tipis
    hBox(g, 0.33, 0.17, 0.055, 0, 0.215, -0.145);
    hBox(g, 0.036, 0.14, 0.24, -0.16, 0.24, -0.02);
    hBox(g, 0.036, 0.14, 0.24, 0.16, 0.24, -0.02);
    // Atas tebal bervolume
    hBox(g, 0.28, 0.135, 0.34, 0, 0.345, 0.015);
    hBox(g, 0.24, 0.095, 0.12, 0, 0.355, 0.135, -0.22, 0, 0);
  }

  // 6) slick_back (Sisir Belakang)
  {
    const g = registerHair('slick_back');
    hBox(g, 0.355, 0.105, 0.36, 0, 0.326, -0.02);
    hBox(g, 0.28, 0.06, 0.28, 0, 0.365, -0.03, 0.08, 0, 0);
    hBox(g, 0.35, 0.23, 0.09, 0, 0.195, -0.15);
    hBox(g, 0.05, 0.17, 0.28, -0.166, 0.235, -0.02);
    hBox(g, 0.05, 0.17, 0.28, 0.166, 0.235, -0.02);
  }

  // 7) curtain (Belah Tengah / Curtain)
  {
    const g = registerHair('curtain');
    hBox(g, 0.37, 0.11, 0.35, 0, 0.325, -0.01);
    hBox(g, 0.36, 0.24, 0.09, 0, 0.195, -0.145);
    hBox(g, 0.06, 0.22, 0.28, -0.172, 0.205, -0.01);
    hBox(g, 0.06, 0.22, 0.28, 0.172, 0.205, -0.01);
    // Poni belah tengah
    hBox(g, 0.135, 0.135, 0.065, -0.10, 0.255, 0.152, 0, 0, 0.16);
    hBox(g, 0.135, 0.135, 0.065, 0.10, 0.255, 0.152, 0, 0, -0.16);
  }

  // 8) curly_short (Ikal Pendek Boxy Cluster)
  {
    const g = registerHair('curly_short');
    hBox(g, 0.36, 0.105, 0.35, 0, 0.322, -0.01);
    hBox(g, 0.35, 0.22, 0.085, 0, 0.205, -0.145);
    const cubes = [
      [-0.12, 0.36, 0.07], [0, 0.37, 0.08], [0.12, 0.36, 0.07],
      [-0.14, 0.35, -0.06], [0, 0.38, -0.04], [0.14, 0.35, -0.06],
      [-0.175, 0.26, 0.02], [0.175, 0.26, 0.02],
      [-0.08, 0.31, 0.135], [0.08, 0.31, 0.135],
      [0, 0.28, -0.16]
    ];
    cubes.forEach(([cx, cy, cz]) => hBox(g, 0.115, 0.105, 0.115, cx, cy, cz));
  }

  // 9) afro_medium (Afro Medium Boxy Rounded)
  {
    const g = registerHair('afro_medium');
    hBox(g, 0.44, 0.28, 0.42, 0, 0.335, -0.025);
    hBox(g, 0.38, 0.12, 0.34, 0, 0.45, -0.025);
    hBox(g, 0.46, 0.16, 0.28, 0, 0.28, -0.04);
    hBox(g, 0.40, 0.20, 0.14, 0, 0.23, -0.185);
  }

  // 10) bob (Sebahu Rata / Bob)
  {
    const g = registerHair('bob');
    hBox(g, 0.38, 0.11, 0.36, 0, 0.326, -0.01);
    hBox(g, 0.38, 0.33, 0.10, 0, 0.145, -0.145);
    hBox(g, 0.068, 0.33, 0.29, -0.178, 0.148, -0.01);
    hBox(g, 0.068, 0.33, 0.29, 0.178, 0.148, -0.01);
    // Poni rapi
    hBox(g, 0.32, 0.075, 0.065, 0, 0.285, 0.148);
  }

  // 11) shaggy_medium (Gondrong Tanggung / Mullet)
  {
    const g = registerHair('shaggy_medium');
    hBox(g, 0.37, 0.115, 0.36, 0, 0.326, -0.01);
    hBox(g, 0.36, 0.28, 0.11, 0, 0.155, -0.148);
    hBox(g, 0.38, 0.18, 0.11, 0, -0.02, -0.168, 0.10, 0, 0);
    hBox(g, 0.065, 0.28, 0.27, -0.174, 0.175, -0.015);
    hBox(g, 0.065, 0.28, 0.27, 0.174, 0.175, -0.015);
    hBox(g, 0.17, 0.07, 0.075, -0.06, 0.292, 0.145, 0, 0, 0.10);
    hBox(g, 0.15, 0.068, 0.075, 0.075, 0.282, 0.145, 0, 0, -0.12);
  }

  // 12) man_bun (Cepol / Ikat Atas)
  {
    const g = registerHair('man_bun');
    hBox(g, 0.355, 0.10, 0.35, 0, 0.322, -0.012);
    hBox(g, 0.345, 0.22, 0.085, 0, 0.205, -0.145);
    hBox(g, 0.052, 0.17, 0.26, -0.166, 0.232, -0.02);
    hBox(g, 0.052, 0.17, 0.26, 0.166, 0.232, -0.02);
    hBox(g, 0.125, 0.115, 0.125, 0, 0.355, -0.145);
    hBox(g, 0.095, 0.036, 0.095, 0, 0.33, -0.122, 0, 0, 0, hairTieMat);
  }

  // 13) long_straight (Panjang Lurus Terurai)
  {
    const g = registerHair('long_straight');
    hBox(g, 0.38, 0.11, 0.36, 0, 0.326, -0.01);
    hBox(g, 0.37, 0.56, 0.10, 0, 0.035, -0.148);
    hBox(g, 0.07, 0.44, 0.12, -0.176, 0.085, 0.035);
    hBox(g, 0.07, 0.44, 0.12, 0.176, 0.085, 0.035);
    hBox(g, 0.068, 0.26, 0.22, -0.176, 0.185, -0.04);
    hBox(g, 0.068, 0.26, 0.22, 0.176, 0.185, -0.04);
    hBox(g, 0.15, 0.07, 0.065, -0.07, 0.285, 0.148, 0, 0, 0.08);
    hBox(g, 0.15, 0.07, 0.065, 0.07, 0.285, 0.148, 0, 0, -0.08);
  }

  // 14) long_wavy (Panjang Bergelombang / Ponytail)
  {
    const g = registerHair('long_wavy');
    hBox(g, 0.38, 0.115, 0.36, 0, 0.326, -0.01);
    hBox(g, 0.38, 0.42, 0.105, 0, 0.09, -0.148);
    hBox(g, 0.085, 0.045, 0.085, 0, 0.215, -0.19, 0, 0, 0, hairTieMat);
    // Ekor kuda bergelombang bertingkat
    hBox(g, 0.125, 0.20, 0.11, 0, 0.115, -0.225, 0.16, 0, 0);
    hBox(g, 0.15, 0.20, 0.12, 0, -0.065, -0.25, 0.10, 0, 0);
    hBox(g, 0.072, 0.42, 0.13, -0.180, 0.095, 0.032, 0, 0, 0.04);
    hBox(g, 0.072, 0.42, 0.13, 0.180, 0.095, 0.032, 0, 0, -0.04);
    hBox(g, 0.155, 0.072, 0.068, -0.072, 0.286, 0.148, 0, 0, 0.10);
    hBox(g, 0.155, 0.072, 0.068, 0.072, 0.286, 0.148, 0, 0, -0.10);
  }

  const hairShortGroup = hairGroups.short_crop;
  const hairLongGroup = hairGroups.long_straight;

  // Hijab Kepala (disimpan non-aktif, headwear: 'none')
  const hijabHeadGroup = new THREE.Group();
  const hjCrown = new THREE.Mesh(CHAR_GEO.hijabCrown, hijabMat);
  hjCrown.position.set(0, 0.20, -0.008);
  hijabHeadGroup.add(hjCrown);
  hijabHeadGroup.visible = false;
  headGroup.add(hijabHeadGroup);

  // Topi Baseball Blocky
  const hatCapGroup = new THREE.Group();
  const capCrown = new THREE.Mesh(CHAR_GEO.capCrown, hatMat);
  capCrown.position.set(0, 0.305, -0.008);
  const capBrim = new THREE.Mesh(CHAR_GEO.capBrim, hatMat);
  capBrim.position.set(0, 0.268, 0.19);
  hatCapGroup.add(capCrown, capBrim);
  hatCapGroup.visible = false;
  headGroup.add(hatCapGroup);

  // Kupluk / Beanie Blocky
  const hatBeanieGroup = new THREE.Group();
  const beanieRim = new THREE.Mesh(CHAR_GEO.beanieRim, hatMat);
  beanieRim.position.set(0, 0.285, -0.006);
  const beanieCrown = new THREE.Mesh(CHAR_GEO.beanieCrown, hatMat);
  beanieCrown.position.set(0, 0.345, -0.008);
  const beaniePom = new THREE.Mesh(CHAR_GEO.beaniePom, accentMat);
  beaniePom.position.set(0, 0.415, -0.008);
  hatBeanieGroup.add(beanieRim, beanieCrown, beaniePom);
  hatBeanieGroup.visible = false;
  headGroup.add(hatBeanieGroup);

  // Helm Motor Matic Blocky
  const hatHelmetGroup = new THREE.Group();
  const helmetShell = new THREE.Mesh(CHAR_GEO.helmetShell, hatMat);
  helmetShell.position.set(0, 0.185, -0.01);
  const helmetVisor = new THREE.Mesh(CHAR_GEO.helmetVisor, visorMat);
  helmetVisor.position.set(0, 0.19, 0.198);
  const helmetChin = new THREE.Mesh(CHAR_GEO.helmetChin, hatMat);
  helmetChin.position.set(0, 0.06, 0.145);
  hatHelmetGroup.add(helmetShell, helmetVisor, helmetChin);
  hatHelmetGroup.visible = false;
  headGroup.add(hatHelmetGroup);

  torsoGroup.add(headGroup);

  // =========================================================================
  // LENGAN SMOOTH BLOCKY BERSENDI (Pivot Bahu -> Lengan Atas -> Siku -> Tangan)
  // =========================================================================
  const baseArmX = 0.285;
  function makeArm(side) {
    const pivot = new THREE.Group();
    pivot.position.set(side * baseArmX, 0.468, 0);

    const upperArm = new THREE.Mesh(CHAR_GEO.upperArm, jacketMaterial);
    upperArm.position.set(0, -0.125, 0);

    const forearmGroup = new THREE.Group();
    forearmGroup.position.set(0, -0.25, 0);

    const forearm = new THREE.Mesh(CHAR_GEO.forearm, jacketMaterial);
    forearm.position.set(0, -0.118, 0);

    const sleeveCuff = new THREE.Mesh(CHAR_GEO.sleeveCuff, jacketMaterial);
    sleeveCuff.position.set(0, -0.222, 0);

    const handGroup = new THREE.Group();
    handGroup.position.set(0, -0.265, 0);
    const palm = new THREE.Mesh(CHAR_GEO.handPalm, skinMat);
    palm.position.set(0, -0.02, 0);
    handGroup.add(palm);

    forearmGroup.add(forearm, sleeveCuff, handGroup);
    pivot.add(upperArm, forearmGroup);
    pivot.userData.forearmGroup = forearmGroup;
    pivot.userData.upperArmMesh = upperArm;
    torsoGroup.add(pivot);
    return { pivot, forearmGroup };
  }
  const leftArmObj = makeArm(-1);
  const rightArmObj = makeArm(1);
  const leftArm = leftArmObj.pivot;
  const rightArm = rightArmObj.pivot;
  const leftForearm = leftArmObj.forearmGroup;
  const rightForearm = rightArmObj.forearmGroup;

  // =========================================================================
  // KAKI SMOOTH BLOCKY BERSENDI (Pivot Pinggul -> Paha -> Lutut -> Sepatu)
  // =========================================================================
  function makeLeg(side) {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.112, -0.04, 0);

    const thigh = new THREE.Mesh(CHAR_GEO.thigh, pantsMat);
    thigh.position.set(0, -0.195, 0);

    const calfGroup = new THREE.Group();
    calfGroup.position.set(0, -0.39, 0);

    const calf = new THREE.Mesh(CHAR_GEO.calf, pantsMat);
    calf.position.set(0, -0.185, 0);

    const cuff = new THREE.Mesh(CHAR_GEO.legCuff, accentMat);
    cuff.position.set(0, -0.34, 0);
    cuff.visible = false;

    // Sepatu sneakers boxy rapi (upper + sol putih + lidah sepatu)
    const shoeGroup = new THREE.Group();
    shoeGroup.position.set(0, -0.405, 0.015);
    const shoeSole = new THREE.Mesh(CHAR_GEO.shoeSole, soleMat);
    shoeSole.position.set(0, -0.046, 0.028);
    const shoeUpper = new THREE.Mesh(CHAR_GEO.shoeUpper, shoeMat);
    shoeUpper.position.set(0, 0.002, 0.022);
    const shoeAnkle = new THREE.Mesh(CHAR_GEO.shoeAnkle, shoeMat);
    shoeAnkle.position.set(0, 0.032, -0.022);
    const shoeLace = new THREE.Mesh(CHAR_GEO.shoeLace, soleMat);
    shoeLace.position.set(0, 0.048, 0.044);
    shoeGroup.add(shoeSole, shoeUpper, shoeAnkle, shoeLace);

    calfGroup.add(calf, cuff, shoeGroup);
    pivot.add(thigh, calfGroup);
    pivot.userData.legMesh = thigh;
    pivot.userData.calfMesh = calf;
    pivot.userData.calfGroup = calfGroup;
    pivot.userData.cuffMesh = cuff;
    pelvisGroup.add(pivot);
    return { pivot, calfGroup };
  }
  const leftLegObj = makeLeg(-1);
  const rightLegObj = makeLeg(1);
  const leftLeg = leftLegObj.pivot;
  const rightLeg = rightLegObj.pivot;
  const leftCalf = leftLegObj.calfGroup;
  const rightCalf = rightLegObj.calfGroup;

  // Properti Barang Bawaan 3D (Kardus & Nampan)
  const carryBoxGroup = new THREE.Group();
  const carryBoxMesh = new THREE.Mesh(CHAR_GEO.carryBox, MAT.boxCardboard);
  const carryTapeMesh = new THREE.Mesh(CHAR_GEO.carryTape, MAT.cartYellow);
  carryTapeMesh.position.y = 0.16;
  carryBoxGroup.add(carryBoxMesh, carryTapeMesh);
  carryBoxGroup.position.set(0, 0.98, 0.38);
  carryBoxGroup.visible = false;
  bodyRig.add(carryBoxGroup);

  const carryTrayGroup = new THREE.Group();
  const carryTrayBase = new THREE.Mesh(CHAR_GEO.carryTray, MAT.cartSteel);
  const carryCupL = new THREE.Mesh(CHAR_GEO.carryCup, MAT.decoAwningRed);
  carryCupL.position.set(-0.12, 0.105, 0);
  const carryCupR = new THREE.Mesh(CHAR_GEO.carryCup, MAT.cartYellow);
  carryCupR.position.set(0.12, 0.105, 0);
  carryTrayGroup.add(carryTrayBase, carryCupL, carryCupR);
  carryTrayGroup.position.set(0, 0.96, 0.40);
  carryTrayGroup.visible = false;
  bodyRig.add(carryTrayGroup);

  return {
    root,
    bodyRig,
    pelvisGroup,
    torsoGroup,
    neckGroup,
    headGroup,
    leftArm,
    rightArm,
    leftForearm,
    rightForearm,
    leftLeg,
    rightLeg,
    leftCalf,
    rightCalf,
    basePelvisY,
    baseTorsoY,
    baseArmX,
    idlePhase: Math.random() * Math.PI * 2,
    shadowDisc,
    carryBoxGroup,
    carryTrayGroup,
    jacketMat: jacketMaterial,
    mats: {
      jacketMat: jacketMaterial,
      pantsMat,
      skinMat,
      hairMat,
      shoeMat,
      soleMat,
      accentMat,
      hijabMat,
      hatMat,
      visorMat,
      glassFrameMat,
      glassLensMat,
      darkLensMat,
      vintageFrameMat,
      thinFrameMat,
      darkFrameMat,
      hairTieMat,
      faceMat,
      slingBagMat,
      zipperMat,
      jeansSeamMat
    },
    renderedFaceKey: '',
    parts: {
      pelvisMesh,
      torsoLower,
      torsoUpper,
      jacketHem,
      shirtCollar,
      innerShirtFront,
      jacketCollarGroup,
      zipperGroup,
      backpack,
      flanelGroup,
      hoodieGroup,
      jasGroup,
      ojolGroup,
      gamisGroup,
      gamisDrape,
      hijabShawlMesh,
      beltGroup,
      jeansPelvisDetail,
      rokMesh,
      head,
      jaw,
      cheekL,
      cheekR,
      facePatch: null,
      earL,
      earR,
      glassesGroup,
      glassesVariants: {
        square_thin: glassesSquareThinGroup,
        round_vintage: glassesRoundVintageGroup,
        sunglasses: glassesSunglassesGroup,
        half_frame: glassesHalfFrameGroup
      },
      slingBagGroup,
      hairGroups,
      hairShortGroup,
      hairLongGroup,
      hijabHeadGroup,
      hatCapGroup,
      hatBeanieGroup,
      hatHelmetGroup
    }
  };
}

function updateCharacterCarryProp(characterMesh, carryProp, driving = false) {
  if (!characterMesh || !characterMesh.carryBoxGroup || !characterMesh.carryTrayGroup) return;
  const mode = carryProp === 'box' || carryProp === 'tray' ? carryProp : 'none';
  characterMesh.carryBoxGroup.visible = mode === 'box';
  characterMesh.carryTrayGroup.visible = mode === 'tray';
  if (mode === 'box') {
    if (driving) {
      characterMesh.carryBoxGroup.position.set(0, 1.02, -0.44);
    } else {
      characterMesh.carryBoxGroup.position.set(0, 0.98, 0.38);
    }
  } else if (mode === 'tray') {
    characterMesh.carryTrayGroup.position.set(0, 0.96, 0.40);
  }
}


function updateCharacterAppearance(characterMesh, appearanceData) {
  if (!characterMesh || !characterMesh.parts || !characterMesh.mats) return;
  const data = appearanceData || {};
  const app = typeof extractAppearanceFromEntity === 'function'
    ? extractAppearanceFromEntity(data)
    : (typeof normalizeAppearance === 'function' ? normalizeAppearance(data.appearance || data, data) : {});

  const gender = app.gender === 'female' ? 'female' : 'male';
  const isFemale = gender === 'female';
  const hairStyle = app.hairStyle || 'short_crop';
  const glasses = app.glasses || 'none';
  const headShape = app.headShape || 'oval';
  const skinEntry = (typeof SKIN_TONE_MAP !== 'undefined' && SKIN_TONE_MAP[app.skinTone]) || null;
  const hairEntry = (typeof HAIR_COLOR_MAP !== 'undefined' && HAIR_COLOR_MAP[app.hairColor]) || null;
  const skinColor = skinEntry ? skinEntry.hex : sanitizeHexColor(data.skinColor, '#ecc19e');
  const hairColor = hairEntry ? hairEntry.hex : '#1a1716';

  const outfitId = ['kaos', 'flanel', 'hoodie', 'jas', 'ojol', 'gamis'].includes(data.outfitId)
    ? data.outfitId
    : 'kaos';
  const bottomId = ['default', 'jeans', 'bahan', 'rok'].includes(data.bottomId)
    ? data.bottomId
    : 'default';
  const hatType = ['none', 'cap', 'beanie', 'helmet'].includes(data.hatType)
    ? data.hatType
    : 'none';

  const topColor = sanitizeHexColor(data.topColor || data.shirtColor, '#1e3a8a');
  const bottomColor = sanitizeHexColor(data.bottomColor, '#18181b');
  const shoeColor = sanitizeHexColor(data.shoeColor, (typeof DEFAULT_SHOE_COLOR !== 'undefined' ? DEFAULT_SHOE_COLOR : '#1e293b'));
  const hijabColor = sanitizeHexColor(data.hijabColor, '#f8fafc');
  const bagType = (data.bagType === 'sling' || data.bagType === 'backpack') ? data.bagType : 'none';

  const { mats, parts, torsoGroup, headGroup, leftArm, rightArm, leftLeg, rightLeg } = characterMesh;

  // 1. Proporsi Tubuh Smooth Blocky Gender
  // Laki-laki: torso bidang lurus, bahu lebih lebar, lengan/kaki tegap
  // Perempuan: pinggang lebih ramping (2 segmen atas-bawah), bahu lebih sempit
  const torsoWidthScale = isFemale ? 0.92 : 1.04;
  torsoGroup.scale.set(torsoWidthScale, 1, 1);
  if (parts.torsoUpper) parts.torsoUpper.scale.set(isFemale ? 0.94 : 1.04, 1.0, isFemale ? 0.92 : 1.0);
  if (parts.torsoLower) parts.torsoLower.scale.set(isFemale ? 0.78 : 0.98, 1.0, isFemale ? 0.88 : 0.98);
  if (parts.jacketHem) parts.jacketHem.scale.set(isFemale ? 0.84 : 1.02, 1.0, isFemale ? 0.90 : 1.0);
  if (parts.pelvisMesh) parts.pelvisMesh.scale.set(isFemale ? 1.02 : 0.98, 1.0, isFemale ? 0.98 : 0.96);

  // Counter-scale lengan & kepala agar proporsi tetap bersih
  const counterX = 1 / torsoWidthScale;
  if (headGroup) headGroup.scale.set(counterX, 1, 1);
  const armThick = isFemale ? 0.88 : 1.02;
  leftArm.scale.set(counterX * armThick, 1, armThick);
  rightArm.scale.set(counterX * armThick, 1, armThick);
  const armOffset = isFemale ? 0.258 : 0.292;
  leftArm.position.x = -armOffset;
  rightArm.position.x = armOffset;
  characterMesh.baseArmX = armOffset;

  // 2. Warna Material Smooth Matte
  mats.jacketMat.color.set(topColor);
  mats.pantsMat.color.set(bottomColor);
  if (mats.shoeMat) mats.shoeMat.color.set(shoeColor);
  mats.hijabMat.color.set(hijabColor);
  if (mats.skinMat) mats.skinMat.color.set(skinColor);
  if (mats.hairMat) mats.hairMat.color.set(hairColor);
  if (mats.hairTieMat) mats.hairTieMat.color.set(topColor).lerp(new THREE.Color('#0f172a'), 0.45);

  // 3. Bentuk Kepala Smooth Blocky (5 headShape: round, oval, square, heart, diamond)
  let hsx = 1.0, hsy = 1.0, hsz = 1.0;
  let showJaw = false;
  let jsx = 0.86, jsy = 1.0, jsz = 0.96;
  let showCheeks = false;
  switch (headShape) {
    case 'round':
      hsx = 1.06; hsy = 0.96; hsz = 1.02;
      break;
    case 'oval':
      hsx = 0.96; hsy = 1.06; hsz = 1.0;
      break;
    case 'square':
      hsx = 1.05; hsy = 1.00; hsz = 1.02;
      showJaw = !isFemale;
      jsx = 1.06; jsy = 1.1; jsz = 1.0;
      break;
    case 'heart':
      hsx = 1.02; hsy = 1.02; hsz = 1.0;
      showJaw = true;
      jsx = isFemale ? 0.72 : 0.78; jsy = 0.95; jsz = 0.92;
      break;
    case 'diamond':
      hsx = 0.96; hsy = 1.04; hsz = 1.0;
      showJaw = true;
      jsx = 0.76; jsy = 0.95; jsz = 0.94;
      showCheeks = true;
      break;
  }
  if (parts.head) parts.head.scale.set(hsx, hsy, hsz);
  if (parts.jaw) {
    parts.jaw.visible = showJaw;
    parts.jaw.scale.set(jsx, jsy, jsz);
  }
  if (parts.cheekL) {
    parts.cheekL.visible = showCheeks;
    parts.cheekL.position.x = -0.158 * hsx;
  }
  if (parts.cheekR) {
    parts.cheekR.visible = showCheeks;
    parts.cheekR.position.x = 0.158 * hsx;
  }
  if (parts.earL) parts.earL.position.x = -0.172 * hsx;
  if (parts.earR) parts.earR.position.x = 0.172 * hsx;
  if (parts.glassesGroup) parts.glassesGroup.position.z = 0.162 * hsz + 0.006;

  // 4. Tekstur Wajah 256x256 (sisi depan +Z index 4, termasuk skinTone di key cache)
  const faceKey = [
    gender, app.skinTone, app.eyeStyle, app.eyeColor, app.browStyle,
    app.mouthStyle, app.facialHair, app.hairColor
  ].join('|');
  if (mats.faceMat && characterMesh.renderedFaceKey !== faceKey) {
    characterMesh.renderedFaceKey = faceKey;
    const faceTexFn = (window.Priangan && typeof window.Priangan.createFaceTexture === 'function')
      ? window.Priangan.createFaceTexture
      : (typeof createFaceTexture === 'function' ? createFaceTexture : null);
    if (faceTexFn) {
      const tex = faceTexFn(app);
      if (mats.faceMat.map !== tex) {
        mats.faceMat.map = tex;
        mats.faceMat.needsUpdate = true;
      }
    }
  }

  if (outfitId === 'flanel') {
    mats.accentMat.color.set('#111827');
  } else if (outfitId === 'hoodie') {
    mats.accentMat.color.set(topColor).multiplyScalar(0.78);
  } else if (outfitId === 'jas') {
    mats.accentMat.color.set('#b91c1c');
  } else if (outfitId === 'ojol') {
    mats.accentMat.color.set('#a3e635');
  } else {
    mats.accentMat.color.set('#e2e8f0');
  }

  if (hatType === 'cap') {
    mats.hatMat.color.set(topColor).lerp(new THREE.Color('#0f172a'), 0.35);
  } else if (hatType === 'beanie') {
    mats.hatMat.color.set(topColor);
  } else if (hatType === 'helmet') {
    mats.hatMat.color.set(topColor === '#f8fafc' ? '#dc2626' : topColor);
  }

  // 5. Visibilitas Atasan & Tas Selempang
  parts.flanelGroup.visible = outfitId === 'flanel';
  parts.hoodieGroup.visible = outfitId === 'hoodie';
  parts.jasGroup.visible = outfitId === 'jas';
  parts.ojolGroup.visible = outfitId === 'ojol';
  parts.gamisGroup.visible = outfitId === 'gamis';
  parts.gamisDrape.visible = false;
  parts.shirtCollar.visible = outfitId === 'kaos' || outfitId === 'flanel';
  if (parts.innerShirtFront) parts.innerShirtFront.visible = outfitId === 'kaos' || outfitId === 'ojol';
  if (parts.jacketCollarGroup) parts.jacketCollarGroup.visible = outfitId !== 'gamis';
  if (parts.zipperGroup) parts.zipperGroup.visible = outfitId === 'kaos' || outfitId === 'ojol' || outfitId === 'hoodie';
  if (parts.slingBagGroup) parts.slingBagGroup.visible = bagType === 'sling';
  const isCourierMissionActive = Boolean(data.onDuty) && (
    data.activeMissionFlow === 'courier' ||
    data.activeMissionFlow === 'ojol' ||
    data.carryProp === 'box' ||
    (typeof rpState !== 'undefined' && data === rpState && typeof activeMission !== 'undefined' && activeMission && (activeMission.flow === 'courier' || activeMission.flow === 'ojol'))
  );
  if (parts.backpack) parts.backpack.visible = (bagType === 'backpack') || (bagType === 'none' && isCourierMissionActive);

  // 6. Visibilitas Bawahan & Ketegasan Kaki
  const isSkirt = bottomId === 'rok';
  parts.rokMesh.visible = isSkirt;
  parts.beltGroup.visible = bottomId === 'bahan' && outfitId !== 'gamis';
  if (parts.jeansPelvisDetail) parts.jeansPelvisDetail.visible = bottomId === 'jeans' && !isSkirt && outfitId !== 'gamis';
  leftLeg.userData.cuffMesh.visible = bottomId === 'jeans' && !isSkirt;
  rightLeg.userData.cuffMesh.visible = bottomId === 'jeans' && !isSkirt;
  const legBase = isFemale ? 0.88 : 1.0;
  const legScale = isSkirt ? 0.72 : legBase;
  leftLeg.userData.legMesh.scale.set(legScale, 1, legScale);
  rightLeg.userData.legMesh.scale.set(legScale, 1, legScale);
  const calfScale = isSkirt ? 0.78 : legBase;
  if (leftLeg.userData.calfMesh) leftLeg.userData.calfMesh.scale.set(calfScale, 1, calfScale);
  if (rightLeg.userData.calfMesh) rightLeg.userData.calfMesh.scale.set(calfScale, 1, calfScale);

  // 7. 14 Model Rambut Unisex, 5 Kacamata & Topi / Helm (headwear: "none")
  const isHelmet = hatType === 'helmet';
  if (parts.hairGroups) {
    Object.entries(parts.hairGroups).forEach(([id, grp]) => {
      if (grp) grp.visible = (id === hairStyle) && !isHelmet;
    });
  }
  if (parts.hijabHeadGroup) parts.hijabHeadGroup.visible = false;
  if (parts.hijabShawlMesh) parts.hijabShawlMesh.visible = false;

  if (parts.glassesGroup) {
    const showGlasses = glasses !== 'none' && !isHelmet;
    parts.glassesGroup.visible = showGlasses;
    if (parts.glassesVariants) {
      Object.entries(parts.glassesVariants).forEach(([gid, gGroup]) => {
        if (gGroup) gGroup.visible = showGlasses && gid === glasses;
      });
    }
  }

  parts.hatCapGroup.visible = hatType === 'cap';
  parts.hatBeanieGroup.visible = hatType === 'beanie';
  parts.hatHelmetGroup.visible = hatType === 'helmet';
}

function drawRpBubbleCanvas(canvasEl, text) {
  const ctx = canvasEl.getContext('2d');
  const cw = canvasEl.width;
  const ch = canvasEl.height;
  ctx.clearRect(0, 0, cw, ch);
  const rawTxt = String(text || '').trim().slice(0, 80);
  if (!rawTxt) return;

  const isMeAction = /^\/me\s+/i.test(rawTxt);
  const clean = isMeAction ? rawTxt.replace(/^\/me\s+/i, '').trim() : rawTxt;
  if (!clean) return;

  ctx.font = isMeAction ? 'italic bold 21px sans-serif' : 'bold 21px sans-serif';
  const maxTextW = cw - 60;
  const words = clean.split(/\s+/);
  const lines = [];
  let cur = '';
  for (let i = 0; i < words.length; i++) {
    const test = cur ? `${cur} ${words[i]}` : words[i];
    if (ctx.measureText(test).width <= maxTextW) {
      cur = test;
    } else {
      if (cur) lines.push(cur);
      cur = words[i];
      if (lines.length >= 1) break;
    }
  }
  if (cur && lines.length < 2) lines.push(cur);
  if (lines.length === 0) lines.push(clean);

  const lineWidths = lines.map((ln) => ctx.measureText(ln).width);
  const boxW = Math.min(cw - 14, Math.max(180, Math.max(...lineWidths) + 42));
  const boxH = lines.length > 1 ? 66 : 48;
  const boxX = (cw - boxW) * 0.5;
  const boxY = lines.length > 1 ? 6 : 16;
  const r = 13;

  ctx.fillStyle = isMeAction ? 'rgba(30, 27, 15, 0.94)' : 'rgba(15, 23, 42, 0.93)';
  ctx.beginPath();
  ctx.moveTo(boxX + r, boxY);
  ctx.lineTo(boxX + boxW - r, boxY);
  ctx.quadraticCurveTo(boxX + boxW, boxY, boxX + boxW, boxY + r);
  ctx.lineTo(boxX + boxW, boxY + boxH - r);
  ctx.quadraticCurveTo(boxX + boxW, boxY + boxH, boxX + boxW - r, boxY + boxH);
  ctx.lineTo(cw * 0.5 + 9, boxY + boxH);
  ctx.lineTo(cw * 0.5, boxY + boxH + 10);
  ctx.lineTo(cw * 0.5 - 9, boxY + boxH);
  ctx.lineTo(boxX + r, boxY + boxH);
  ctx.quadraticCurveTo(boxX, boxY + boxH, boxX, boxY + boxH - r);
  ctx.lineTo(boxX, boxY + r);
  ctx.quadraticCurveTo(boxX, boxY, boxX + r, boxY);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = isMeAction ? '#facc15' : '#34d399';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = isMeAction ? '#fde047' : '#f8fafc';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (lines.length === 1) {
    ctx.fillText(lines[0], cw * 0.5, boxY + boxH * 0.5 + 1, boxW - 24);
  } else {
    ctx.fillText(lines[0], cw * 0.5, boxY + 21, boxW - 24);
    ctx.fillText(lines[1], cw * 0.5, boxY + 46, boxW - 24);
  }
}

function createFloatingRpBubbleSprite() {
  const canvasEl = document.createElement('canvas');
  canvasEl.width = 512;
  canvasEl.height = 92;
  const texture = new THREE.CanvasTexture(canvasEl);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearFilter;
  const material = new THREE.SpriteMaterial({ map: texture, transparent: true, depthWrite: false });
  const sprite = new THREE.Sprite(material);
  sprite.scale.set(2.95, 0.54, 1);
  sprite.position.set(0, 2.55, 0);
  sprite.visible = false;
  return { canvas: canvasEl, texture, material, sprite, renderedKey: '' };
}

function getDisplayRolePrefix(data) {
  const rankLevel = Number(data?.rankLevel || 0);
  const rankTitle = typeof data?.rankTitle === 'string' ? data.rankTitle.trim() : '';
  if (rankLevel >= 1 && rankTitle) {
    return rankTitle.slice(0, 22);
  }
  const cleanJob = (data?.job && data.job !== 'Belum Bekerja' && data.job !== 'Warga') ? data.job : '';
  return cleanJob ? cleanJob.slice(0, 22) : 'Warga';
}

// Helper Sprite Nametag Ringan (dibuat 1x per pemain, hanya update jika teks/jabatan/status berubah)
function drawNametagCanvas(canvasEl, playerData) {
  const ctx = canvasEl.getContext('2d');
  ctx.clearRect(0, 0, canvasEl.width, canvasEl.height);

  const cleanName = (playerData.name || 'Warga').slice(0, 22);
  const isPlayerAdmin = Boolean(playerData.isAdmin);
  const isDuty = Boolean(playerData.onDuty);
  const isCuffed = Number(playerData.cuffedUntil || 0) > Date.now();
  const isUrgentMed = Boolean(playerData.isDowned) || Number(playerData.hp ?? 100) < 30;
  const rolePrefix = getDisplayRolePrefix(playerData);
  const isLeader = Number(playerData.rankLevel || 0) >= 2;
  const displayMain = `[${rolePrefix}] ${cleanName}`;

  const badges = [];
  if (isPlayerAdmin) badges.push({ text: 'ADMIN', bg: '#dc2626', fg: '#fde047', border: '#fde047', w: 90 });
  if (isDuty) badges.push({ text: 'ON DUTY', bg: '#065f46', fg: '#a7f3d0', border: '#34d399', w: 110 });
  if (isCuffed) badges.push({ text: 'DIBORGOL', bg: '#7f1d1d', fg: '#fecaca', border: '#f87171', w: 122 });
  else if (isUrgentMed) badges.push({ text: 'DARURAT', bg: '#991b1b', fg: '#fef08a', border: '#f87171', w: 112 });

  ctx.font = 'bold 23px sans-serif';
  const mainWidth = ctx.measureText(displayMain).width;
  const totalBadgeW = badges.reduce((sum, b) => sum + b.w + 8, 0);
  const measured = Math.min(504, Math.max(200, mainWidth + totalBadgeW + 44));

  const boxX = (canvasEl.width - measured) * 0.5;
  const boxY = 40;
  const boxW = measured;
  const boxH = 62;
  const r = 14;

  if (playerData.isSpeaking) {
    const spkW = 48;
    const spkH = 28;
    const spkX = (canvasEl.width - spkW) * 0.5;
    const spkY = 6;
    const sr = 9;
    ctx.fillStyle = 'rgba(6, 95, 70, 0.95)';
    ctx.beginPath();
    ctx.moveTo(spkX + sr, spkY);
    ctx.lineTo(spkX + spkW - sr, spkY);
    ctx.quadraticCurveTo(spkX + spkW, spkY, spkX + spkW, spkY + sr);
    ctx.lineTo(spkX + spkW, spkY + spkH - sr);
    ctx.quadraticCurveTo(spkX + spkW, spkY + spkH, spkX + spkW - sr, spkY + spkH);
    ctx.lineTo(spkX + sr, spkY + spkH);
    ctx.quadraticCurveTo(spkX, spkY + spkH, spkX, spkY + spkH - sr);
    ctx.lineTo(spkX, spkY + sr);
    ctx.quadraticCurveTo(spkX, spkY, spkX + sr, spkY);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = '#ecfdf5';
    ctx.font = 'bold 18px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🔊', canvasEl.width * 0.5, spkY + spkH * 0.5 + 1);
  }

  ctx.fillStyle = isPlayerAdmin
    ? 'rgba(69, 10, 10, 0.92)'
    : isCuffed || isUrgentMed
    ? 'rgba(69, 10, 10, 0.88)'
    : isDuty
    ? 'rgba(6, 46, 38, 0.90)'
    : isLeader
    ? 'rgba(30, 41, 59, 0.92)'
    : 'rgba(15, 23, 42, 0.84)';
  ctx.beginPath();
  ctx.moveTo(boxX + r, boxY);
  ctx.lineTo(boxX + boxW - r, boxY);
  ctx.quadraticCurveTo(boxX + boxW, boxY, boxX + boxW, boxY + r);
  ctx.lineTo(boxX + boxW, boxY + boxH - r);
  ctx.quadraticCurveTo(boxX + boxW, boxY + boxH, boxX + boxW - r, boxY + boxH);
  ctx.lineTo(boxX + r, boxY + boxH);
  ctx.quadraticCurveTo(boxX, boxY + boxH, boxX, boxY + boxH - r);
  ctx.lineTo(boxX, boxY + r);
  ctx.quadraticCurveTo(boxX, boxY, boxX + r, boxY);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = isCuffed || isUrgentMed
    ? '#f87171'
    : isDuty
    ? '#34d399'
    : (isPlayerAdmin || isLeader ? '#facc15' : 'rgba(255, 255, 255, 0.32)');
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.textBaseline = 'middle';
  if (badges.length > 0) {
    let curX = boxX + 12;
    const by = boxY + 14;
    const bh = 34;
    badges.forEach((b) => {
      ctx.fillStyle = b.bg;
      ctx.fillRect(curX, by, b.w, bh);
      ctx.strokeStyle = b.border;
      ctx.lineWidth = 2;
      ctx.strokeRect(curX, by, b.w, bh);
      ctx.fillStyle = b.fg;
      ctx.font = 'bold 17px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(b.text, curX + b.w * 0.5, by + bh * 0.5 + 1);
      curX += b.w + 8;
    });

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 23px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(displayMain, curX + 2, boxY + boxH * 0.5 + 1, Math.max(80, boxX + boxW - curX - 14));
  } else {
    ctx.fillStyle = isLeader ? '#fef08a' : '#f8fafc';
    ctx.font = 'bold 23px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(displayMain, canvasEl.width * 0.5, boxY + boxH * 0.5 + 1, boxW - 24);
  }
}

function getNametagKey(data) {
  const n = (data.name || 'Warga').slice(0, 22);
  const r = getDisplayRolePrefix(data);
  const a = data.isAdmin ? '1' : '0';
  const rl = Number(data.rankLevel || 0);
  const d = data.onDuty ? '1' : '0';
  const cf = Number(data.cuffedUntil || 0) > Date.now() ? '1' : '0';
  const em = (Boolean(data.isDowned) || Number(data.hp ?? 100) < 30) ? '1' : '0';
  const spk = data.isSpeaking ? '1' : '0';
  return `${a}|${rl}|${d}|${cf}|${em}|${spk}|${r}|${n}`;
}


const remotePlayers = new Map(); // playerId -> entry

function getAppearanceKey(data) {
  const d = data || {};
  const app = typeof extractAppearanceFromEntity === 'function'
    ? extractAppearanceFromEntity(d)
    : (typeof normalizeAppearance === 'function' ? normalizeAppearance(d.appearance || d, d) : {});
  const o = d.outfitId || 'kaos';
  const b = d.bottomId || 'default';
  const tc = sanitizeHexColor(d.topColor || d.shirtColor, '#1e3a8a');
  const bc = sanitizeHexColor(d.bottomColor, '#18181b');
  const ht = d.hatType || 'none';
  const bg = d.bagType || 'none';
  return [
    app.gender, app.skinTone, app.headShape, app.eyeStyle, app.eyeColor,
    app.browStyle, app.mouthStyle, app.facialHair, app.hairStyle, app.hairColor,
    app.glasses, app.headwear || 'none',
    o, b, tc, bc, ht, bg
  ].join('|');
}

function createRemotePlayerEntry(id, data) {
  const shirtHex = sanitizeHexColor(data.topColor || data.shirtColor, '#1e3a8a');
  const jacketMat = new THREE.MeshStandardMaterial({ color: shirtHex, roughness: 0.85, metalness: 0.02 });
  const rig = createPlayerCharacter(jacketMat);
  const appKey = getAppearanceKey(data);
  updateCharacterAppearance(rig, data);

  syncRemoteVehicleEntry(id, data, false);

  const tagCanvas = document.createElement('canvas');
  tagCanvas.width = 512;
  tagCanvas.height = 132;
  const tagKey = getNametagKey(data);
  drawNametagCanvas(tagCanvas, data);

  const tagTexture = new THREE.CanvasTexture(tagCanvas);
  tagTexture.colorSpace = THREE.SRGBColorSpace;
  tagTexture.minFilter = THREE.LinearFilter;
  const tagMat = new THREE.SpriteMaterial({ map: tagTexture, transparent: true });
  const tagSprite = new THREE.Sprite(tagMat);
  tagSprite.scale.set(2.65, 0.68, 1);
  tagSprite.position.set(0, 2.38, 0);
  tagSprite.visible = gameSettings.showNametags;
  rig.root.add(tagSprite);

  const rpBubble = createFloatingRpBubbleSprite();
  rpBubble.sprite.position.set(0, 2.86, 0);
  rig.root.add(rpBubble.sprite);

  const startX = Number.isFinite(data.x) ? data.x : 0;
  const startY = Number.isFinite(data.y) ? data.y : 0.14;
  const startZ = Number.isFinite(data.z) ? data.z : 18.2;
  const startRotY = Number.isFinite(data.rotY) ? data.rotY : Math.PI;
  rig.root.position.set(startX, startY, startZ);
  rig.root.rotation.y = startRotY;
  scene.add(rig.root);

  const entry = {
    id,
    rig,
    tagCanvas,
    tagTexture,
    tagMat,
    tagSprite,
    rpBubble,
    rpEmoteText: typeof data.rpEmoteText === 'string' ? data.rpEmoteText.slice(0, 80) : '',
    rpEmoteUntil: Number(data.rpEmoteUntil || 0),
    lastData: data,
    renderedTag: tagKey,
    renderedAppearance: appKey,
    targetPos: new THREE.Vector3(startX, startY, startZ),
    targetRotY: startRotY,
    isDriving: Boolean(data.isDriving),
    carryProp: data.carryProp || 'none',
    emotePose: EMOTE_POSES.some((p) => p.id === data.emotePose) ? data.emotePose : 'none',
    onDuty: Boolean(data.onDuty),
    isDowned: Boolean(data.isDowned),
    hp: Number(data.hp ?? 100),
    cuffedUntil: Number(data.cuffedUntil || 0),
    interiorKey: typeof data.interiorKey === 'string' ? data.interiorKey : '',
    walkPhase: 0
  };
  updateCharacterCarryProp(rig, entry.carryProp, entry.isDriving);
  remotePlayers.set(id, entry);
  return entry;
}

function updateRemotePlayerData(id, data) {
  if (!data) return;
  let entry = remotePlayers.get(id);
  if (!entry) {
    entry = createRemotePlayerEntry(id, data);
  }

  entry.lastData = data;
  if (Number.isFinite(data.x) && Number.isFinite(data.y) && Number.isFinite(data.z)) {
    entry.targetPos.set(data.x, data.y, data.z);
  }
  if (Number.isFinite(data.rotY)) {
    entry.targetRotY = data.rotY;
  }
  entry.isDriving = Boolean(data.isDriving);
  syncRemoteVehicleEntry(id, data, false);
  entry.carryProp = data.carryProp || 'none';
  const nextPose = EMOTE_POSES.some((p) => p.id === data.emotePose) ? data.emotePose : 'none';
  if (entry.emotePose !== nextPose) {
    entry.emotePose = nextPose;
    if (nextPose !== 'none') entry.walkPhase = 0;
  }
  entry.onDuty = Boolean(data.onDuty);
  entry.isDowned = Boolean(data.isDowned);
  entry.hp = Number(data.hp ?? 100);
  entry.cuffedUntil = Number(data.cuffedUntil || 0);
  entry.interiorKey = typeof data.interiorKey === 'string' ? data.interiorKey : '';
  const syncedEmoteUntil = Number(data.rpEmoteUntil || 0);
  if (syncedEmoteUntil > Date.now() && typeof data.rpEmoteText === 'string' && data.rpEmoteText.trim()) {
    entry.rpEmoteText = data.rpEmoteText.slice(0, 80);
    entry.rpEmoteUntil = Math.max(entry.rpEmoteUntil || 0, syncedEmoteUntil);
  } else if (!entry.rpEmoteUntil || entry.rpEmoteUntil <= Date.now()) {
    entry.rpEmoteText = typeof data.rpEmoteText === 'string' ? data.rpEmoteText.slice(0, 80) : '';
    entry.rpEmoteUntil = syncedEmoteUntil;
  }

  updateCharacterCarryProp(entry.rig, entry.carryProp, entry.isDriving);

  const nextAppKey = getAppearanceKey(data);
  if (entry.renderedAppearance !== nextAppKey) {
    entry.renderedAppearance = nextAppKey;
    updateCharacterAppearance(entry.rig, data);
  }

  const nextTagKey = getNametagKey(data);
  if (entry.renderedTag !== nextTagKey) {
    entry.renderedTag = nextTagKey;
    drawNametagCanvas(entry.tagCanvas, data);
    entry.tagTexture.needsUpdate = true;
  }
}

function removeRemotePlayer(id) {
  const entry = remotePlayers.get(id);
  removeRemoteVehicle(id);
  if (!entry) return;
  scene.remove(entry.rig.root);
  if (entry.rig.mats) {
    Object.values(entry.rig.mats).forEach((m) => {
      if (m && typeof m.dispose === 'function') m.dispose();
    });
  } else if (entry.rig.jacketMat) {
    entry.rig.jacketMat.dispose();
  }
  entry.tagTexture.dispose();
  entry.tagMat.dispose();
  if (entry.rpBubble) {
    entry.rpBubble.texture.dispose();
    entry.rpBubble.material.dispose();
  }
  if (entry.speakingSprite) {
    if (entry.speakingSprite.material?.map) entry.speakingSprite.material.map.dispose();
    if (entry.speakingSprite.material) entry.speakingSprite.material.dispose();
    if (entry.speakingSprite.parent) entry.speakingSprite.parent.remove(entry.speakingSprite);
  }
  remotePlayers.delete(id);
}

// --- NPC CADANGAN OTOMATIS (SMART SHIFT) & BEACON SIRKUIT RINGAN ---
const backupNpcEntries = [];
function createBackupNpc(roleKey, x, z, rotY, shirtHex, hatType, nameplateText, markerType, markerLabel, markerColor) {
  const jacketMat = new THREE.MeshStandardMaterial({ color: shirtHex, roughness: 0.85, metalness: 0.02 });
  const rig = createPlayerCharacter(jacketMat);
  const npcGender = roleKey === 'ems' ? 'female' : 'male';
  const npcApp = typeof generateDeterministicAppearance === 'function'
    ? {
        ...generateDeterministicAppearance(`backup_npc_${roleKey}`, npcGender),
        hairStyle: roleKey === 'ems' ? 'bob' : (roleKey === 'warung' ? 'short_crop' : 'undercut'),
        glasses: roleKey === 'ems' ? 'square_thin' : 'none',
        headwear: 'none'
      }
    : {
        gender: npcGender,
        skinTone: roleKey === 'warung' ? 'tan' : 'light',
        headShape: 'oval',
        eyeStyle: 0,
        eyeColor: 'dark_brown',
        browStyle: 0,
        mouthStyle: 1,
        facialHair: roleKey === 'warung' ? 'thin_mustache' : 'none',
        hairStyle: roleKey === 'ems' ? 'bob' : 'short_crop',
        hairColor: 'black',
        glasses: roleKey === 'ems' ? 'square_thin' : 'none',
        headwear: 'none'
      };
  updateCharacterAppearance(rig, {
    appearance: npcApp,
    gender: npcApp.gender,
    hairStyle: npcApp.hairStyle,
    topColor: shirtHex,
    bottomColor: '#1e293b',
    hatType: hatType || 'none',
    glassesType: npcApp.glasses,
    bagType: 'none'
  });
  rig.root.position.set(x, 0.14, z);
  rig.root.rotation.y = rotY;

  const c = document.createElement('canvas');
  c.width = 448;
  c.height = 84;
  const ctx = c.getContext('2d');
  ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
  ctx.fillRect(10, 10, c.width - 20, c.height - 20);
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 4;
  ctx.strokeRect(10, 10, c.width - 20, c.height - 20);
  ctx.fillStyle = '#e0f2fe';
  ctx.font = 'bold 22px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(nameplateText, c.width * 0.5, c.height * 0.5 + 1, c.width - 36);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearFilter;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
  sprite.scale.set(2.45, 0.48, 1);
  sprite.position.set(0, 2.35, 0);
  rig.root.add(sprite);

  surfaceWorldGroup.add(rig.root);
  const markerEntry = addInteractionMarker(x, z + 1.55, markerType, markerLabel, markerColor, null, 0.16);
  const npcRec = { roleKey, rig, markerEntry };
  backupNpcEntries.push(npcRec);
  return npcRec;
}

function countOnDutyForBackupRole(roleKey) {
  let count = 0;
  const seenUids = new Set();
  const matchesRole = (p) => {
    if (!p || !p.onDuty) return false;
    const job = p.activeJobId || '';
    const org = p.orgId || '';
    if (roleKey === 'ems') return job === 'ems' || org === 'ems' || org === 'bidang_kesehatan';
    if (roleKey === 'warung') return job === 'warung_kafe' || job === 'barista' || org === 'warung_kafe' || org === 'usaha_kuliner';
    if (roleKey === 'mekanik') return job === 'mekanik' || org === 'mekanik' || org === 'bengkel_pusat';
    return false;
  };
  onlinePlayersMap.forEach((p, uid) => {
    if (!uid) return;
    seenUids.add(uid);
    if (uid === myPlayerId) return;
    if (matchesRole(p)) count += 1;
  });
  if (hasEnteredGame && matchesRole(rpState)) count += 1;
  return count;
}

function refreshBackupNpcsVisibility() {
  backupNpcEntries.forEach((npc) => {
    const shouldShow = countOnDutyForBackupRole(npc.roleKey) === 0;
    if (npc.rig?.root) npc.rig.root.visible = shouldShow;
    if (npc.markerEntry?.mesh) npc.markerEntry.mesh.visible = shouldShow;
  });
}



let lastWorldProgKey = '';
function drawWorldProgressBar(label, ratio, barColor = '#34d399') {
  const pct = THREE.MathUtils.clamp(ratio, 0, 1);
  const stepKey = `${label}|${Math.floor(pct * 50)}|${barColor}`;
  if (stepKey === lastWorldProgKey) return;
  lastWorldProgKey = stepKey;

  const ctx = worldProgCanvas.getContext('2d');
  ctx.clearRect(0, 0, worldProgCanvas.width, worldProgCanvas.height);

  ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
  ctx.fillRect(16, 12, 480, 88);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.lineWidth = 3;
  ctx.strokeRect(16, 12, 480, 88);

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 24px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${label} (${Math.round(pct * 100)}%)`, 256, 36, 440);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.fillRect(36, 60, 440, 22);
  ctx.fillStyle = barColor;
  ctx.fillRect(36, 60, Math.max(8, Math.round(440 * pct)), 22);
  worldProgTex.needsUpdate = true;
}


function getAllHalteStops() {
  return [...staticHalteStops, ...dynHalteStops];
}


function updateRendererPixelRatio() {
  if (!renderer) return;
  const preset = QUALITY_PRESETS[gameSettings.quality] || QUALITY_PRESETS.medium;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, preset.pixelRatio || 1.5, 1.5));
}

function applyWorldGraphicsQuality(qualityKey) {
  const safeKey = QUALITY_PRESETS[qualityKey] ? qualityKey : (QUALITY_PRESETS[gameSettings.quality] ? gameSettings.quality : 'medium');
  const preset = QUALITY_PRESETS[safeKey] || QUALITY_PRESETS.medium;

  if (renderer) {
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, preset.pixelRatio || 1.5, 1.5));
    const enableShadows = !isSoftwareGl && preset.shadowsEnabled !== false;
    renderer.shadowMap.enabled = enableShadows;
    if (enableShadows) {
      if (preset.shadowType === 'pcfSoft' && THREE.PCFSoftShadowMap !== undefined) {
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      } else if (THREE.PCFShadowMap !== undefined) {
        renderer.shadowMap.type = THREE.PCFShadowMap;
      }
    }
    renderer.shadowMap.needsUpdate = true;
  }

  if (sunLight) {
    const enableShadows = !isSoftwareGl && preset.shadowsEnabled !== false;
    sunLight.castShadow = enableShadows;
    if (sunLight.shadow && sunLight.shadow.mapSize) {
      const targetSize = Math.max(512, Number(preset.shadowMapSize) || 1024);
      if (sunLight.shadow.mapSize.x !== targetSize || sunLight.shadow.mapSize.y !== targetSize) {
        if (sunLight.shadow.map && typeof sunLight.shadow.map.dispose === 'function') {
          sunLight.shadow.map.dispose();
          sunLight.shadow.map = null;
        }
        if (typeof sunLight.shadow.mapSize.set === 'function') {
          sunLight.shadow.mapSize.set(targetSize, targetSize);
        } else {
          sunLight.shadow.mapSize.x = targetSize;
          sunLight.shadow.mapSize.y = targetSize;
        }
      }
    }
  }

  if (scene && scene.fog) {
    if ('density' in scene.fog && typeof preset.fogDensity === 'number') {
      scene.fog.density = preset.fogDensity;
    } else {
      scene.fog.near = preset.fogNear;
      scene.fog.far = preset.fogFar;
    }
  }

  if (typeof activeChunkCullRadiusSq !== 'undefined') {
    activeChunkCullRadiusSq = preset.cullRadius * preset.cullRadius;
  }
  lastLampPoolUpdateMs = 0;
  if (typeof updateStreetLampLightPool === 'function') {
    updateStreetLampLightPool(Boolean(window.Priangan?._isNightLightsOn), Boolean(currentInterior), Date.now(), true);
  }
}

function initWorldScene() {
  bindWorldDomRefs();
  if (!canvas) {
    console.error("[Priangan] Elemen #game-canvas tidak ditemukan.");
    return;
  }
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance'
    });
  } catch (err) {
    if (fallbackEl) fallbackEl.classList.add('is-visible');
    throw err;
  }
  
  
  // Deteksi WebGL software renderer agar bayangan lembut tetap ringan di perangkat low-spec/SwiftShader
  isSoftwareGl = false;
  try {
    const gl = renderer.getContext?.();
    const dbg = gl?.getExtension?.('WEBGL_debug_renderer_info');
    if (dbg) {
      const rStr = String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '');
      if (/SwiftShader|llvmpipe|Software/i.test(rStr)) isSoftwareGl = true;
    }
  } catch { /* abaikan */ }

  applyWorldGraphicsQuality(gameSettings.quality);
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  if (THREE.ACESFilmicToneMapping !== undefined) {
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
  }

  // Set anisotropi maksimum untuk tekstur prosedural agar tajam di sudut jalan miring
  if (window.Priangan?.Textures?.setMaxAnisotropy) {
    window.Priangan.Textures.setMaxAnisotropy(renderer?.capabilities?.getMaxAnisotropy?.() || 4);
  }

  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
  });

  // =========================================================================
  // 2. SCENE, LANGIT CERAH, KABUT (THREE.FogExp2) & IBL ENVIRONMENT PROSEDURAL
  // =========================================================================
  scene = new THREE.Scene();
  scene.background = new THREE.Color(SKY_COLOR);
  const initialFogPreset = QUALITY_PRESETS[gameSettings.quality] || QUALITY_PRESETS.medium;
  scene.fog = (typeof THREE.FogExp2 === 'function')
    ? new THREE.FogExp2(SKY_COLOR, initialFogPreset.fogDensity || 0.0062)
    : new THREE.Fog(SKY_COLOR, initialFogPreset.fogNear, initialFogPreset.fogFar);

  // Environment reflection ringan (tanpa file HDR/addon eksternal) untuk kaca jendela & logam realistis
  try {
    if (typeof THREE.PMREMGenerator === 'function') {
      const pmrem = new THREE.PMREMGenerator(renderer);
      const envScene = new THREE.Scene();
      const skyBox = new THREE.Mesh(
        new THREE.BoxGeometry(20, 20, 20),
        new THREE.MeshBasicMaterial({ color: 0x9bd0f5, side: THREE.BackSide })
      );
      const groundPad = new THREE.Mesh(
        new THREE.PlaneGeometry(20, 20),
        new THREE.MeshBasicMaterial({ color: 0x6b7760 })
      );
      groundPad.rotation.x = -Math.PI / 2;
      groundPad.position.y = -4;
      const sunCard = new THREE.Mesh(
        new THREE.PlaneGeometry(8, 8),
        new THREE.MeshBasicMaterial({ color: 0xfff5db })
      );
      sunCard.position.set(5, 6, 5);
      sunCard.lookAt(0, 0, 0);
      envScene.add(skyBox, groundPad, sunCard);
      const envRt = pmrem.fromScene(envScene, 0.04);
      if (envRt?.texture) scene.environment = envRt.texture;
      if (typeof pmrem.dispose === 'function') pmrem.dispose();
    }
  } catch { /* fallback aman jika envMap tidak didukung */ }

  camera = new THREE.PerspectiveCamera(
    60,
    window.innerWidth / window.innerHeight,
    0.1,
    230
  );

  // Pencahayaan luar ruangan: HemisphereLight langit-tanah + DirectionalLight matahari dengan bayangan lembut
  hemiLight = new THREE.HemisphereLight(0xeef8ff, 0x5c6b57, 0.85);
  hemiLight.position.set(0, 60, 0);
  scene.add(hemiLight);

  sunLight = new THREE.DirectionalLight(0xfff4d6, 1.2);
  sunLight.position.set(45, 75, 38);
  const initPreset = QUALITY_PRESETS[gameSettings.quality] || QUALITY_PRESETS.medium;
  sunLight.castShadow = !isSoftwareGl && initPreset.shadowsEnabled !== false;
  if (sunLight.shadow) {
    const smSize = Math.max(512, Number(initPreset.shadowMapSize) || 1024);
    if (sunLight.shadow.mapSize?.set) sunLight.shadow.mapSize.set(smSize, smSize);
    if (sunLight.shadow.camera) {
      sunLight.shadow.camera.near = 10;
      sunLight.shadow.camera.far = 240;
      sunLight.shadow.camera.left = -78;
      sunLight.shadow.camera.right = 78;
      sunLight.shadow.camera.top = 78;
      sunLight.shadow.camera.bottom = -78;
      sunLight.shadow.camera.updateProjectionMatrix?.();
    }
    sunLight.shadow.bias = -0.0005;
    sunLight.shadow.normalBias = 0.03;
    sunLight.shadow.radius = 2.5;
  }
  scene.add(sunLight);
  
  // Pencahayaan lokal interior Y = -500 (ringan: 1 AmbientLight + maks 2 PointLight tanpa castShadow)
  interiorAmbientLight = new THREE.AmbientLight(0xf8fafc, 0);
  scene.add(interiorAmbientLight);
  interiorPointLightA = new THREE.PointLight(0xfff7ed, 0, 28, 1.4);
  interiorPointLightA.castShadow = false;
  scene.add(interiorPointLightA);
  interiorPointLightB = new THREE.PointLight(0xe0f2fe, 0, 22, 1.6);
  interiorPointLightB.castShadow = false;
  scene.add(interiorPointLightB);

  // Pool ringan 6 PointLight jarak pendek untuk lampu jalan terdekat pemain saat malam
  streetLampLightPool = [];
  for (let i = 0; i < 6; i++) {
    const lampPt = new THREE.PointLight(0xffb85c, 0, 18, 1.6);
    lampPt.castShadow = false;
    scene.add(lampPt);
    streetLampLightPool.push(lampPt);
  }
  
  // =========================================================================
  // 3. KUMPULAN MATERIAL PBR PROSEDURAL KHAS JAWA BARAT (Priangan.Textures)
  // =========================================================================
  const TApi = window.Priangan?.Textures;
  const pbrMat = (key, opts) => {
    if (TApi && typeof TApi.createStandardMaterial === 'function') {
      return TApi.createStandardMaterial(key, opts);
    }
    const Ctor = THREE.MeshStandardMaterial || THREE.MeshLambertMaterial;
    return new Ctor({ color: opts.color !== undefined ? opts.color : 0xffffff, side: opts.side });
  };

  MAT = {
    outerGround: pbrMat('outerGround', {
      color: 0x8ea07c, roughness: 0.96, metalness: 0.0,
      textureName: 'grass', textureOptions: { baseColor: '#7a8a6e', repeatX: 60, repeatY: 60 }
    }),
    asphalt: pbrMat('asphalt', {
      color: 0xffffff, roughness: 0.94, metalness: 0.02, envMapIntensity: 0.22,
      textureName: 'asphalt', textureOptions: { baseColor: '#5c554f', repeatX: 2.5, repeatY: 2.5 },
      bumpTextureName: 'asphaltBump', bumpScale: 0.03,
      roughnessTextureName: 'asphaltRoughness'
    }),
    sidewalk: pbrMat('sidewalk', {
      color: 0xffffff, roughness: 0.85, metalness: 0.02, envMapIntensity: 0.24,
      textureName: 'sidewalk', textureOptions: { baseColor: '#e2d7c5', repeatX: 3.0, repeatY: 3.0 },
      bumpTextureName: 'sidewalkBump', bumpScale: 0.022
    }),
    sidewalkCurb: pbrMat('sidewalkCurb', {
      color: 0xcabfae, roughness: 0.85, metalness: 0.02,
      textureName: 'concrete', textureOptions: { baseColor: '#c2b6a6', repeatX: 2, repeatY: 2 }
    }),
    curbStripeRWY: pbrMat('curbStripeRWY', {
      color: 0xffffff, roughness: 0.85, metalness: 0.02,
      textureName: 'curbStripe', textureOptions: { variant: 'red', repeatX: 1, repeatY: 1 }
    }),
    curbStripeBWY: pbrMat('curbStripeBWY', {
      color: 0xffffff, roughness: 0.85, metalness: 0.02,
      textureName: 'curbStripe', textureOptions: { variant: 'black', repeatX: 1, repeatY: 1 }
    }),
    roadLine: new THREE.MeshBasicMaterial({ color: 0xf1f5f9 }),
    yellowLine: new THREE.MeshBasicMaterial({ color: 0xf6c945 }),

    // Rumput sintetis Alun-Alun Priangan Baru (hijau terang + variasi pola geometris)
    grassMain: pbrMat('grassMain', {
      color: 0xffffff, roughness: 0.95, metalness: 0.0,
      textureName: 'grass', textureOptions: { baseColor: '#2fb344', repeatX: 4, repeatY: 3 }
    }),
    grassLight: pbrMat('grassLight', {
      color: 0xffffff, roughness: 0.92, metalness: 0.0,
      textureName: 'grass', textureOptions: { baseColor: '#4fd15c', repeatX: 2, repeatY: 2, seed: 205 }
    }),
    grassDark: pbrMat('grassDark', {
      color: 0xffffff, roughness: 0.96, metalness: 0.0,
      textureName: 'grass', textureOptions: { baseColor: '#218c33', repeatX: 2, repeatY: 2, seed: 211 }
    }),
    plazaTile: pbrMat('plazaTile', {
      color: 0xffffff, roughness: 0.84, metalness: 0.04,
      textureName: 'plazaTile', textureOptions: { baseColor: '#d7d1c4', repeatX: 3, repeatY: 3 }
    }),

    // Bola-bola batu hias trotoar Pusat Kota
    stoneBall: pbrMat('stoneBall', {
      color: 0x9aa0a8, roughness: 0.80, metalness: 0.05,
      textureName: 'concrete', textureOptions: { baseColor: '#8d9299', repeatX: 1, repeatY: 1 }
    }),
    stonePedestal: pbrMat('stonePedestal', {
      color: 0x6b7077, roughness: 0.88, metalness: 0.04,
      textureName: 'concrete', textureOptions: { baseColor: '#62676e', repeatX: 1, repeatY: 1 }
    }),

    // Gedung Art Deco & Ruko Smooth Blocky Matte (roughness: 0.85 serasi karakter)
    decoCream: pbrMat('decoCream', {
      color: 0xffffff, roughness: 0.85, metalness: 0.02, side: THREE.DoubleSide,
      textureName: 'plaster', textureOptions: { baseColor: '#f2e8d4', repeatX: 1, repeatY: 1, weathering: 0.14 },
      bumpTextureName: 'plasterBump', bumpScale: 0.01
    }),
    decoWhite: pbrMat('decoWhite', {
      color: 0xffffff, roughness: 0.85, metalness: 0.02, side: THREE.DoubleSide,
      textureName: 'plaster', textureOptions: { baseColor: '#f7f4ec', repeatX: 1, repeatY: 1, seed: 309, weathering: 0.12 },
      bumpTextureName: 'plasterBump', bumpScale: 0.01
    }),
    decoIvory: pbrMat('decoIvory', {
      color: 0xffffff, roughness: 0.85, metalness: 0.02, side: THREE.DoubleSide,
      textureName: 'plaster', textureOptions: { baseColor: '#e9dcc6', repeatX: 1, repeatY: 1, seed: 317, weathering: 0.10 },
      bumpTextureName: 'plasterBump', bumpScale: 0.01
    }),
    decoTerracotta: pbrMat('decoTerracotta', {
      color: 0xffffff, roughness: 0.85, metalness: 0.02, side: THREE.DoubleSide,
      textureName: 'plaster', textureOptions: { baseColor: '#d48266', repeatX: 1, repeatY: 1, seed: 329, weathering: 0.10 },
      bumpTextureName: 'plasterBump', bumpScale: 0.01
    }),
    decoMint: pbrMat('decoMint', {
      color: 0xffffff, roughness: 0.85, metalness: 0.02, side: THREE.DoubleSide,
      textureName: 'plaster', textureOptions: { baseColor: '#a8d8c2', repeatX: 1, repeatY: 1, seed: 337, weathering: 0.10 },
      bumpTextureName: 'plasterBump', bumpScale: 0.01
    }),
    decoSeaBlue: pbrMat('decoSeaBlue', {
      color: 0xffffff, roughness: 0.85, metalness: 0.02, side: THREE.DoubleSide,
      textureName: 'plaster', textureOptions: { baseColor: '#98c2dc', repeatX: 1, repeatY: 1, seed: 349, weathering: 0.10 },
      bumpTextureName: 'plasterBump', bumpScale: 0.01
    }),
    warmWoodTrim: pbrMat('warmWoodTrim', {
      color: 0xffffff, roughness: 0.82, metalness: 0.02, side: THREE.DoubleSide,
      textureName: 'wood', textureOptions: { baseColor: '#8d5935', repeatX: 2, repeatY: 1 }
    }),
    decoTrim: pbrMat('decoTrim', {
      color: 0xc8bca6, roughness: 0.85, metalness: 0.02, side: THREE.DoubleSide,
      textureName: 'concrete', textureOptions: { baseColor: '#c2b6a0', repeatX: 2, repeatY: 1 }
    }),
    decoBase: pbrMat('decoBase', {
      color: 0x8f887d, roughness: 0.85, metalness: 0.02,
      textureName: 'concrete', textureOptions: { baseColor: '#7d776d', repeatX: 2, repeatY: 1 }
    }),
    rukoCeramic: pbrMat('rukoCeramic', {
      color: 0xffffff, roughness: 0.85, metalness: 0.02, envMapIntensity: 0.35, side: THREE.DoubleSide,
      textureName: 'brickRuko', textureOptions: { variant: 'ceramic', baseColor: '#e3d8c5', repeatX: 2, repeatY: 1 },
      bumpTextureName: 'brickRukoBump', bumpTextureOptions: { variant: 'ceramic', repeatX: 2, repeatY: 1 }, bumpScale: 0.012
    }),
    rukoBrick: pbrMat('rukoBrick', {
      color: 0xffffff, roughness: 0.85, metalness: 0.02, side: THREE.DoubleSide,
      textureName: 'brickRuko', textureOptions: { variant: 'brick', baseColor: '#8d4632', repeatX: 2, repeatY: 1 },
      bumpTextureName: 'brickRukoBump', bumpTextureOptions: { variant: 'brick', repeatX: 2, repeatY: 1 }, bumpScale: 0.018
    }),
    acUnitBody: pbrMat('acUnitBody', {
      color: 0xe6e8eb, roughness: 0.44, metalness: 0.32,
      textureName: 'metal', textureOptions: { baseColor: '#e2e5e9' }
    }),
    acFanGrille: pbrMat('acFanGrille', {
      color: 0x1e293b, roughness: 0.42, metalness: 0.62
    }),
    pipePvc: pbrMat('pipePvc', {
      color: 0xcbd5e1, roughness: 0.40, metalness: 0.14
    }),
    roofLisplang: pbrMat('roofLisplang', {
      color: 0x3b2a20, roughness: 0.66, metalness: 0.10,
      textureName: 'wood', textureOptions: { baseColor: '#453125', repeatX: 2, repeatY: 1 }
    }),
    planterPot: pbrMat('planterPot', {
      color: 0x9c4a2d, roughness: 0.86, metalness: 0.02,
      textureName: 'concrete', textureOptions: { baseColor: '#99472b' }
    }),

    // Kaca jendela reflektif dengan pantulan langit & glow malam hangat per panel
    decoWindow: pbrMat('decoWindow', {
      color: 0xffffff, roughness: 0.14, metalness: 0.58, envMapIntensity: 1.25,
      emissive: 0x000000, emissiveIntensity: 0,
      textureName: 'windowGlass',
      emissiveTextureName: 'windowGlassEmissive'
    }),
    carGlass: pbrMat('carGlass', {
      color: 0x1e293b, roughness: 0.12, metalness: 0.72, envMapIntensity: 1.2
    }),
    decoAwningRed: pbrMat('decoAwningRed', {
      color: 0xb5443a, roughness: 0.80, metalness: 0.05,
      textureName: 'metal', textureOptions: { baseColor: '#b5443a', corrugated: true }
    }),
    decoAwningGreen: pbrMat('decoAwningGreen', {
      color: 0x2c6e58, roughness: 0.80, metalness: 0.05,
      textureName: 'metal', textureOptions: { baseColor: '#2c6e58', corrugated: true }
    }),
    decoAwningBlue: pbrMat('decoAwningBlue', {
      color: 0x2f5b88, roughness: 0.80, metalness: 0.05,
      textureName: 'metal', textureOptions: { baseColor: '#2f5b88', corrugated: true }
    }),
    awningRed: pbrMat('awningRed', {
      color: 0xffffff, roughness: 0.82, metalness: 0.02,
      textureName: 'stripedAwning', textureOptions: { colorA: '#c2493b', colorB: '#f7eee0', repeatX: 2 }
    }),
    awningTerracotta: pbrMat('awningTerracotta', {
      color: 0xffffff, roughness: 0.82, metalness: 0.02,
      textureName: 'stripedAwning', textureOptions: { colorA: '#cc673d', colorB: '#faf1e2', repeatX: 2 }
    }),
    awningMint: pbrMat('awningMint', {
      color: 0xffffff, roughness: 0.82, metalness: 0.02,
      textureName: 'stripedAwning', textureOptions: { colorA: '#3d8f73', colorB: '#f5f2e8', repeatX: 2 }
    }),
    awningBlue: pbrMat('awningBlue', {
      color: 0xffffff, roughness: 0.82, metalness: 0.02,
      textureName: 'stripedAwning', textureOptions: { colorA: '#3a72a6', colorB: '#f4f6fa', repeatX: 2 }
    }),
    mosqueDome: pbrMat('mosqueDome', {
      color: 0x2b8256, roughness: 0.34, metalness: 0.25, envMapIntensity: 0.9
    }),
    mosqueGold: pbrMat('mosqueGold', {
      color: 0xdca533, roughness: 0.26, metalness: 0.82, envMapIntensity: 1.2
    }),

    // Gerobak Kaki Lima Priangan Baru
    cartBlue: pbrMat('cartBlue', { color: 0x1967b2, roughness: 0.45, metalness: 0.20 }),
    cartYellow: pbrMat('cartYellow', { color: 0xf5c518, roughness: 0.42, metalness: 0.18 }),
    cartRoof: pbrMat('cartRoof', {
      color: 0xdbe2ea, roughness: 0.46, metalness: 0.36,
      textureName: 'metal', textureOptions: { baseColor: '#dbe2ea', corrugated: true }
    }),
    cartWood: pbrMat('cartWood', {
      color: 0xffffff, roughness: 0.74, metalness: 0.02,
      textureName: 'wood', textureOptions: { baseColor: '#8d5b34' }
    }),
    cartSteel: pbrMat('cartSteel', {
      color: 0xc0c8d2, roughness: 0.28, metalness: 0.82, envMapIntensity: 1.1
    }),
    cartGlass: pbrMat('cartGlass', {
      color: 0xa8d5e5, roughness: 0.10, metalness: 0.35, envMapIntensity: 1.15, transparent: true, opacity: 0.52
    }),
    wheelDark: pbrMat('wheelDark', { color: 0x22262b, roughness: 0.88, metalness: 0.05 }),

    // Lampu Jalan & Pohon & Bangku
    poleIron: pbrMat('poleIron', { color: 0x20302a, roughness: 0.38, metalness: 0.72, envMapIntensity: 0.9 }),
    lampGlow: new THREE.MeshBasicMaterial({ color: 0xffe89e }),
    streetLampBulb: new THREE.MeshBasicMaterial({ color: 0xdbe2ea }),
    bulbWarmGlow: new THREE.MeshBasicMaterial({ color: 0xd6cfc2 }),
    palmBark: pbrMat('palmBark', {
      color: 0xffffff, roughness: 0.92, metalness: 0.0,
      textureName: 'palmBark', textureOptions: { baseColor: '#8d6e53', repeatX: 1, repeatY: 3 }
    }),
    palmFrond: pbrMat('palmFrond', { color: 0x3b8c42, roughness: 0.78, metalness: 0.0, side: THREE.DoubleSide }),
    treeTrunk: pbrMat('treeTrunk', {
      color: 0x7c583a, roughness: 0.85, metalness: 0.02,
      textureName: 'wood', textureOptions: { baseColor: '#6d4c33', repeatX: 1, repeatY: 2 }
    }),
    treeLeafA: pbrMat('treeLeafA', { color: 0x3b8c40, roughness: 0.85, metalness: 0.0 }),
    treeLeafB: pbrMat('treeLeafB', { color: 0x52a64a, roughness: 0.85, metalness: 0.0 }),
    treeLeafC: pbrMat('treeLeafC', { color: 0x72be58, roughness: 0.85, metalness: 0.0 }),
    benchWood: pbrMat('benchWood', {
      color: 0xffffff, roughness: 0.72, metalness: 0.02,
      textureName: 'wood', textureOptions: { baseColor: '#9c6638', repeatX: 2, repeatY: 1 }
    }),

    // Awan & Pegunungan Jauh
    cloud: new THREE.MeshLambertMaterial({ color: 0xffffff }),
    mountain: new THREE.MeshLambertMaterial({ color: 0x7698a8 }),

    // Mesin ATM & Marker Interaksi Bercahaya
    atmBody: pbrMat('atmBody', { color: 0x1d4ed8, roughness: 0.36, metalness: 0.35 }),
    atmTrim: pbrMat('atmTrim', { color: 0x94a3b8, roughness: 0.32, metalness: 0.68 }),
    atmScreen: new THREE.MeshBasicMaterial({ color: 0x7dd3fc }),
    markerRingCart: new THREE.MeshBasicMaterial({
      color: 0xfacc15,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.85,
      depthWrite: false
    }),
    markerFillCart: new THREE.MeshBasicMaterial({
      color: 0xfef08a,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.22,
      depthWrite: false
    }),
    markerRingAtm: new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.85,
      depthWrite: false
    }),
    markerFillAtm: new THREE.MeshBasicMaterial({
      color: 0xbae6fd,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.22,
      depthWrite: false
    }),

    // Bangunan 4 Zona & Kendaraan
    polresBlue: pbrMat('polresBlue', { color: 0x1e3a8a, roughness: 0.62, metalness: 0.14, side: THREE.DoubleSide }),
    emsEmerald: pbrMat('emsEmerald', { color: 0x059669, roughness: 0.56, metalness: 0.12, side: THREE.DoubleSide }),
    dealerAccent: pbrMat('dealerAccent', { color: 0x0284c7, roughness: 0.42, metalness: 0.32, side: THREE.DoubleSide }),
    boutiquePink: pbrMat('boutiquePink', { color: 0xbe185d, roughness: 0.58, metalness: 0.08, side: THREE.DoubleSide }),
    dishubBlue: pbrMat('dishubBlue', { color: 0x1d4ed8, roughness: 0.58, metalness: 0.16, side: THREE.DoubleSide }),
    bengkelOrange: pbrMat('bengkelOrange', {
      color: 0xffffff, roughness: 0.68, metalness: 0.18, side: THREE.DoubleSide,
      textureName: 'metal', textureOptions: { baseColor: '#d97706', corrugated: true }
    }),
    warehouseWall: pbrMat('warehouseWall', {
      color: 0xffffff, roughness: 0.72, metalness: 0.26, side: THREE.DoubleSide,
      textureName: 'metal', textureOptions: { baseColor: '#4c5b6e', corrugated: true }
    }),
    chopShopBrick: pbrMat('chopShopBrick', {
      color: 0xffffff, roughness: 0.90, metalness: 0.02, side: THREE.DoubleSide,
      textureName: 'brickRuko', textureOptions: { variant: 'brick', baseColor: '#663f31', repeatX: 2, repeatY: 1 },
      bumpTextureName: 'brickRukoBump', bumpTextureOptions: { variant: 'brick', repeatX: 2, repeatY: 1 }, bumpScale: 0.036
    }),
    lakeWater: pbrMat('lakeWater', {
      color: 0x0ea5e9, roughness: 0.12, metalness: 0.35, envMapIntensity: 1.2, transparent: true, opacity: 0.86
    }),
    lakeShore: pbrMat('lakeShore', {
      color: 0x9fa8b2, roughness: 0.92, metalness: 0.0,
      textureName: 'concrete', textureOptions: { baseColor: '#94a3b8', repeatX: 4, repeatY: 4 }
    }),
    quarryRock: pbrMat('quarryRock', { color: 0x64748b, roughness: 0.94, metalness: 0.04 }),
    quarryDirt: pbrMat('quarryDirt', { color: 0x705338, roughness: 0.96, metalness: 0.0 }),
    oreGoldGlow: new THREE.MeshBasicMaterial({ color: 0xfacc15 }),
    oreCyanGlow: new THREE.MeshBasicMaterial({ color: 0x38bdf8 }),
    boxCardboard: pbrMat('boxCardboard', { color: 0xc2935b, roughness: 0.90, metalness: 0.0 }),
    coneOrange: pbrMat('coneOrange', { color: 0xf97316, roughness: 0.55, metalness: 0.05 }),

    scooterBody: pbrMat('scooterBody', { color: 0xdc2626, roughness: 0.30, metalness: 0.32 }),
    scooterTrim: pbrMat('scooterTrim', { color: 0xf8fafc, roughness: 0.38, metalness: 0.15 }),
    scooterSeat: pbrMat('scooterSeat', { color: 0x1e293b, roughness: 0.78, metalness: 0.04 }),
    scooterChrome: pbrMat('scooterChrome', { color: 0xe2e8f0, roughness: 0.18, metalness: 0.92, envMapIntensity: 1.25 }),
    headlightGlow: new THREE.MeshBasicMaterial({ color: 0xfef9c3 }),
    taillightGlow: new THREE.MeshBasicMaterial({ color: 0xef4444 }),
    vehicleHeadlight: new THREE.MeshBasicMaterial({ color: 0xdbeafe }),
    vehicleTaillight: new THREE.MeshBasicMaterial({ color: 0x991b1b }),
    vehicleBeam: new THREE.MeshBasicMaterial({
      color: 0xfff5cc,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false
    }),
    houseStatusFree: new THREE.MeshBasicMaterial({ color: 0x22c55e }),
    houseStatusMine: new THREE.MeshBasicMaterial({ color: 0xfacc15 }),
    houseStatusOwned: new THREE.MeshBasicMaterial({ color: 0x38bdf8 }),

    // Karakter Pemain Proporsional (Material Kain Doff MeshStandardMaterial)
    skin: new THREE.MeshStandardMaterial({ color: 0xf1c29b, roughness: 0.64, metalness: 0.02 }),
    hair: new THREE.MeshStandardMaterial({ color: 0x262322, roughness: 0.72, metalness: 0.04 }),
    jacket: new THREE.MeshStandardMaterial({ color: 0x1f5f8b, roughness: 0.85, metalness: 0.02 }),
    shirt: new THREE.MeshStandardMaterial({ color: 0xf4f4f5, roughness: 0.85, metalness: 0.02 }),
    pants: new THREE.MeshStandardMaterial({ color: 0x2d3748, roughness: 0.85, metalness: 0.02 }),
    shoes: new THREE.MeshStandardMaterial({ color: 0x1a202c, roughness: 0.56, metalness: 0.08 }),
    bag: new THREE.MeshStandardMaterial({ color: 0xc05621, roughness: 0.78, metalness: 0.04 }),
    shadowBlob: new THREE.MeshBasicMaterial({
      color: 0x0f172a,
      transparent: true,
      opacity: 0.28,
      depthWrite: false
    }),

    // Interior Walk-In & Furnitur + Genteng Khas Jawa Barat
    floorTile: pbrMat('floorTile', {
      color: 0xffffff, roughness: 0.72, metalness: 0.04,
      textureName: 'plazaTile', textureOptions: { baseColor: '#e7e2d8', repeatX: 2, repeatY: 2 }
    }),
    woodFloor: pbrMat('woodFloor', {
      color: 0xffffff, roughness: 0.68, metalness: 0.04,
      textureName: 'wood', textureOptions: { baseColor: '#b7885a', repeatX: 3, repeatY: 3 }
    }),
    woodFurniture: pbrMat('woodFurniture', {
      color: 0xffffff, roughness: 0.70, metalness: 0.02,
      textureName: 'wood', textureOptions: { baseColor: '#6f4324' }
    }),
    pillow: pbrMat('pillow', { color: 0xffffff, roughness: 0.90, metalness: 0.0 }),
    lampWarm: new THREE.MeshBasicMaterial({ color: 0xfef08a }),
    metalRack: pbrMat('metalRack', { color: 0x64748b, roughness: 0.34, metalness: 0.72 }),
    carpetGreen: pbrMat('carpetGreen', { color: 0x15803d, roughness: 0.94, metalness: 0.0 }),
    carpetRed: pbrMat('carpetRed', { color: 0x991b1b, roughness: 0.94, metalness: 0.0 }),
    roofSlate: pbrMat('roofSlate', {
      color: 0xffffff, roughness: 0.74, metalness: 0.06, side: THREE.DoubleSide,
      textureName: 'roofTile', textureOptions: { baseColor: '#3f4d60', repeatX: 3, repeatY: 2 },
      bumpTextureName: 'roofTileBump', bumpTextureOptions: { repeatX: 3, repeatY: 2 }, bumpScale: 0.04
    }),
    roofSage: pbrMat('roofSage', {
      color: 0xffffff, roughness: 0.74, metalness: 0.06, side: THREE.DoubleSide,
      textureName: 'roofTile', textureOptions: { baseColor: '#2f6e58', repeatX: 3, repeatY: 2, seed: 605 },
      bumpTextureName: 'roofTileBump', bumpTextureOptions: { repeatX: 3, repeatY: 2 }, bumpScale: 0.04
    }),
    roofOchre: pbrMat('roofOchre', {
      color: 0xffffff, roughness: 0.74, metalness: 0.06, side: THREE.DoubleSide,
      textureName: 'roofTile', textureOptions: { baseColor: '#b45309', repeatX: 3, repeatY: 2, seed: 613 },
      bumpTextureName: 'roofTileBump', bumpTextureOptions: { repeatX: 3, repeatY: 2 }, bumpScale: 0.04
    }),
    bedBlanket: pbrMat('bedBlanket', { color: 0x3b82f6, roughness: 0.92, metalness: 0.0 }),
    bedBlanketGreen: pbrMat('bedBlanketGreen', { color: 0x16a34a, roughness: 0.92, metalness: 0.0 }),
    bedSheet: pbrMat('bedSheet', { color: 0xf8fafc, roughness: 0.92, metalness: 0.0 }),
    pasarAccent: pbrMat('pasarAccent', {
      color: 0xffffff, roughness: 0.68, metalness: 0.14,
      textureName: 'metal', textureOptions: { baseColor: '#ea580c', corrugated: true }
    }),
    roofTerracotta: pbrMat('roofTerracotta', {
      color: 0xffffff, roughness: 0.72, metalness: 0.04, side: THREE.DoubleSide,
      textureName: 'roofTile', textureOptions: { baseColor: '#a63824', repeatX: 3, repeatY: 2, seed: 619 },
      bumpTextureName: 'roofTileBump', bumpTextureOptions: { repeatX: 3, repeatY: 2 }, bumpScale: 0.045
    }),
    yardGrass: pbrMat('yardGrass', {
      color: 0xffffff, roughness: 0.94, metalness: 0.0,
      textureName: 'grass', textureOptions: { baseColor: '#4ade80', repeatX: 2, repeatY: 1, seed: 223 }
    }),
    fenceWhite: pbrMat('fenceWhite', { color: 0xf1f5f9, roughness: 0.80, metalness: 0.02 }),

    // Interior Y=-500 & Landmark Pinggiran
    interiorWallCream: pbrMat('interiorWallCream', {
      color: 0xffffff, roughness: 0.90, metalness: 0.0, side: THREE.DoubleSide,
      textureName: 'plaster', textureOptions: { baseColor: '#f5efe4', weathering: 0.10 }
    }),
    interiorWallCool: pbrMat('interiorWallCool', {
      color: 0xffffff, roughness: 0.90, metalness: 0.0, side: THREE.DoubleSide,
      textureName: 'plaster', textureOptions: { baseColor: '#e2e8f0', weathering: 0.08 }
    }),
    interiorWallMint: pbrMat('interiorWallMint', {
      color: 0xffffff, roughness: 0.90, metalness: 0.0, side: THREE.DoubleSide,
      textureName: 'plaster', textureOptions: { baseColor: '#ecfdf5', weathering: 0.08 }
    }),
    interiorCeiling: pbrMat('interiorCeiling', { color: 0xf8fafc, roughness: 0.94, metalness: 0.0, side: THREE.DoubleSide }),
    sofaFabric: pbrMat('sofaFabric', { color: 0x334155, roughness: 0.92, metalness: 0.0 }),
    sofaAccent: pbrMat('sofaAccent', { color: 0x0f766e, roughness: 0.92, metalness: 0.0 }),
    doorLeafWood: pbrMat('doorLeafWood', {
      color: 0xffffff, roughness: 0.66, metalness: 0.04,
      textureName: 'wood', textureOptions: { baseColor: '#7c4a27' }
    }),
    doorLeafGlass: pbrMat('doorLeafGlass', {
      color: 0x93c5fd, roughness: 0.12, metalness: 0.42, envMapIntensity: 1.2, transparent: true, opacity: 0.72
    }),
    barrierRed: pbrMat('barrierRed', { color: 0xdc2626, roughness: 0.60, metalness: 0.05 }),
    barrierWhite: pbrMat('barrierWhite', { color: 0xf8fafc, roughness: 0.60, metalness: 0.05 }),
    checkerBlack: new THREE.MeshBasicMaterial({ color: 0x111827 }),
    checkerWhite: new THREE.MeshBasicMaterial({ color: 0xf8fafc }),
    darkSteelVault: pbrMat('darkSteelVault', { color: 0x334155, roughness: 0.34, metalness: 0.78 }),
    curtainBlue: pbrMat('curtainBlue', { color: 0x7dd3fc, roughness: 0.88, metalness: 0.0, side: THREE.DoubleSide }),
    foliagePot: pbrMat('foliagePot', { color: 0x7c2d12, roughness: 0.86, metalness: 0.02 }),
    neonCooler: new THREE.MeshBasicMaterial({ color: 0x67e8f9 }),
    warmWood: pbrMat('warmWood', {
      color: 0xffffff, roughness: 0.70, metalness: 0.02,
      textureName: 'wood', textureOptions: { baseColor: '#92400e' }
    }),
    posScreenGreen: new THREE.MeshBasicMaterial({ color: 0x4ade80 }),
    brassGold: pbrMat('brassGold', { color: 0xd9a134, roughness: 0.28, metalness: 0.84, envMapIntensity: 1.15 }),
    cellConcrete: pbrMat('cellConcrete', {
      color: 0x707c8c, roughness: 0.90, metalness: 0.04,
      textureName: 'concrete', textureOptions: { baseColor: '#64748b' }
    }),
    marbleFloor: pbrMat('marbleFloor', {
      color: 0xffffff, roughness: 0.28, metalness: 0.06, envMapIntensity: 0.7,
      textureName: 'marble', textureOptions: { baseColor: '#f1ede4', repeatX: 5, repeatY: 4 }
    })
  };
  
  

  FLOATING_ENTER_DOOR_TEX = createFloatingMarkerLabelTexture('[E] Masuk Gedung', '#1e3a8a', '#facc15', '#fde047');
  FLOATING_EXIT_DOOR_TEX = createFloatingMarkerLabelTexture('🚪 [E / X] Keluar ke Kota', '#991b1b', '#facc15', '#fffbeb');
  FLOATING_ENTER_DOOR_MAT = new THREE.SpriteMaterial({
    map: FLOATING_ENTER_DOOR_TEX,
    transparent: true,
    depthTest: true,
    depthWrite: false
  });
  FLOATING_EXIT_DOOR_MAT = new THREE.SpriteMaterial({
    map: FLOATING_EXIT_DOOR_TEX,
    transparent: true,
    depthTest: true,
    depthWrite: false
  });
  
  

  surfaceWorldGroup = new THREE.Group();
  scene.add(surfaceWorldGroup);
  dynamicWorldGroup = new THREE.Group();
  scene.add(dynamicWorldGroup);
  undergroundInteriorsGroup = new THREE.Group();
  undergroundInteriorsGroup.visible = false;
  scene.add(undergroundInteriorsGroup);
  

  HOUSE_ROOF_MATS = {
    roofSlate: MAT.roofSlate,
    roofSage: MAT.roofSage,
    roofOchre: MAT.roofOchre,
    roofTerracotta: MAT.roofTerracotta
  };
  
  // Geometri shared low-poly untuk seluruh rumah dinamis agar ratusan unit tetap 60 FPS di laptop & HP
  HOUSE_GEO = {
    floor: new THREE.BoxGeometry(8.9, 0.08, 7.3),
    plinth: new THREE.BoxGeometry(9.26, 0.40, 7.66),
    lisplang: new THREE.BoxGeometry(9.84, 0.18, 8.24),
    wallBack: new THREE.BoxGeometry(9.0, 3.8, 0.34),
    wallSide: new THREE.BoxGeometry(0.34, 3.8, 6.72),
    wallFrontSeg: new THREE.BoxGeometry(3.5, 3.8, 0.34),
    wallLintel: new THREE.BoxGeometry(2.1, 1.25, 0.34),
    roofSlab: new THREE.BoxGeometry(9.6, 0.28, 8.0),
    roofGable: new THREE.ConeGeometry(6.3, 1.9, 4),
    win: new THREE.BoxGeometry(1.36, 1.18, 0.08),
    winFrame: new THREE.BoxGeometry(1.56, 1.38, 0.18),
    winSill: new THREE.BoxGeometry(1.70, 0.12, 0.28),
    porchAwning: new THREE.BoxGeometry(3.6, 0.16, 1.35),
    downspout: new THREE.CylinderGeometry(0.055, 0.055, 3.8, 6),
    acBox: new THREE.BoxGeometry(0.28, 0.48, 0.68),
    porch: new THREE.BoxGeometry(3.6, 0.14, 1.6),
    yard: new THREE.BoxGeometry(12.6, 0.04, 5.6),
    stonePath: new THREE.BoxGeometry(2.4, 0.05, 5.6),
    fenceHalf: new THREE.BoxGeometry(4.7, 0.72, 0.18),
    beaconPost: new THREE.BoxGeometry(0.14, 1.15, 0.14),
    beaconHead: new THREE.BoxGeometry(0.46, 0.34, 0.28),
    southRoadEW: new THREE.PlaneGeometry(92, 11),
    southSidewalkWing: new THREE.BoxGeometry(41, 0.14, 16.5),
    southSpineEntry: new THREE.PlaneGeometry(10, 33.5),
    southSpineStep: new THREE.PlaneGeometry(10, 44.0),
    roadCenterDash: new THREE.BoxGeometry(2.8, 0.014, 0.24),
    lampPole: new THREE.CylinderGeometry(0.08, 0.12, 4.4, 6),
    lampBulb: new THREE.BoxGeometry(0.36, 0.16, 0.36),
    bedFrame: new THREE.BoxGeometry(1.3, 0.38, 2.0),
    bedMattress: new THREE.BoxGeometry(1.2, 0.18, 1.88),
    bedPillow: new THREE.BoxGeometry(0.85, 0.12, 0.36),
    wardrobe: new THREE.BoxGeometry(1.25, 2.05, 0.6),
    wardrobeTrim: new THREE.BoxGeometry(1.1, 1.75, 0.05),
    deskTop: new THREE.BoxGeometry(1.35, 0.08, 0.7),
    deskMonitor: new THREE.BoxGeometry(0.55, 0.35, 0.06),
    ceilLampBase: new THREE.BoxGeometry(0.48, 0.08, 0.48),
    ceilLampGlow: new THREE.BoxGeometry(0.36, 0.07, 0.36),
    doorPanel: new THREE.BoxGeometry(2.1, 2.55, 0.16)
  };
  

  DYN_MARKER_GEO = {
    ring: new THREE.RingGeometry(0.55, 0.78, 16),
    fill: new THREE.CircleGeometry(0.55, 16)
  };

  DAY_NIGHT_KEYFRAMES = [
    {
      hour: 0.0,
      sky: new THREE.Color(0x0b1633),
      skyTop: new THREE.Color(0x0b1633),
      skyHorizon: new THREE.Color(0x182b57),
      skyBottom: new THREE.Color(0x0c1428),
      fog: new THREE.Color(0x0e1936),
      hemiSky: new THREE.Color(0x1b2d56),
      hemiGround: new THREE.Color(0x161b26),
      hemiInt: 0.48,
      sun: new THREE.Color(0x8faeff),
      sunInt: 0.34,
      cloud: new THREE.Color(0x283a63)
    },
    {
      hour: 4.8,
      sky: new THREE.Color(0x15254d),
      skyTop: new THREE.Color(0x12224a),
      skyHorizon: new THREE.Color(0x2e3f6e),
      skyBottom: new THREE.Color(0x161c2e),
      fog: new THREE.Color(0x1c2d54),
      hemiSky: new THREE.Color(0x3a4f7a),
      hemiGround: new THREE.Color(0x1e2536),
      hemiInt: 0.50,
      sun: new THREE.Color(0x9cb9ff),
      sunInt: 0.38,
      cloud: new THREE.Color(0x52658d)
    },
    {
      hour: 6.2,
      sky: new THREE.Color(0xf6b992),
      skyTop: new THREE.Color(0x5b95cf),
      skyHorizon: new THREE.Color(0xffc99e),
      skyBottom: new THREE.Color(0xbfa992),
      fog: new THREE.Color(0xf3c3a0),
      hemiSky: new THREE.Color(0xffe7ba),
      hemiGround: new THREE.Color(0x8f7c66),
      hemiInt: 0.72,
      sun: new THREE.Color(0xffd08a),
      sunInt: 0.88,
      cloud: new THREE.Color(0xffefdc)
    },
    {
      hour: 8.5,
      sky: new THREE.Color(0x8fd0f7),
      skyTop: new THREE.Color(0x3fa3f2),
      skyHorizon: new THREE.Color(0xbfe7ff),
      skyBottom: new THREE.Color(0xcab89d),
      fog: new THREE.Color(0xb6e0fa),
      hemiSky: new THREE.Color(0x87ceff),
      hemiGround: new THREE.Color(0xcab89d),
      hemiInt: 0.92,
      sun: new THREE.Color(0xfff2d6),
      sunInt: 1.32,
      cloud: new THREE.Color(0xffffff)
    },
    {
      hour: 12.5,
      sky: new THREE.Color(0x7ac5f4),
      skyTop: new THREE.Color(0x2f95eb),
      skyHorizon: new THREE.Color(0xc7ebff),
      skyBottom: new THREE.Color(0xd2bfa4),
      fog: new THREE.Color(0xbce3fc),
      hemiSky: new THREE.Color(0x87ceff),
      hemiGround: new THREE.Color(0xcab89d),
      hemiInt: 0.98,
      sun: new THREE.Color(0xfff2d6),
      sunInt: 1.48,
      cloud: new THREE.Color(0xffffff)
    },
    {
      hour: 16.5,
      sky: new THREE.Color(0x95cbe9),
      skyTop: new THREE.Color(0x4b9bd6),
      skyHorizon: new THREE.Color(0xf2dcbe),
      skyBottom: new THREE.Color(0xc2aa8c),
      fog: new THREE.Color(0xd2dfd8),
      hemiSky: new THREE.Color(0xdcebff),
      hemiGround: new THREE.Color(0xb8a388),
      hemiInt: 0.84,
      sun: new THREE.Color(0xffdfa1),
      sunInt: 1.18,
      cloud: new THREE.Color(0xfff5de)
    },
    {
      hour: 17.85,
      sky: new THREE.Color(0xf2905c),
      skyTop: new THREE.Color(0x3a4d82),
      skyHorizon: new THREE.Color(0xff9b66),
      skyBottom: new THREE.Color(0x523e3b),
      fog: new THREE.Color(0xe6956c),
      hemiSky: new THREE.Color(0xfab398),
      hemiGround: new THREE.Color(0x473835),
      hemiInt: 0.62,
      sun: new THREE.Color(0xff9a52),
      sunInt: 0.78,
      cloud: new THREE.Color(0xffd7b0)
    },
    {
      hour: 19.0,
      sky: new THREE.Color(0x162447),
      skyTop: new THREE.Color(0x0d1938),
      skyHorizon: new THREE.Color(0x213563),
      skyBottom: new THREE.Color(0x121829),
      fog: new THREE.Color(0x142142),
      hemiSky: new THREE.Color(0x223663),
      hemiGround: new THREE.Color(0x181e2c),
      hemiInt: 0.50,
      sun: new THREE.Color(0x8faeff),
      sunInt: 0.36,
      cloud: new THREE.Color(0x354973)
    },
    {
      hour: 24.0,
      sky: new THREE.Color(0x0b1633),
      skyTop: new THREE.Color(0x0b1633),
      skyHorizon: new THREE.Color(0x182b57),
      skyBottom: new THREE.Color(0x0c1428),
      fog: new THREE.Color(0x0e1936),
      hemiSky: new THREE.Color(0x1b2d56),
      hemiGround: new THREE.Color(0x161b26),
      hemiInt: 0.48,
      sun: new THREE.Color(0x8faeff),
      sunInt: 0.34,
      cloud: new THREE.Color(0x283a63)
    }
  ];

  _dnSkyColor = new THREE.Color();
  _dnSkyTopColor = new THREE.Color();
  _dnSkyHorizonColor = new THREE.Color();
  _dnSkyBottomColor = new THREE.Color();
  _dnFogColor = new THREE.Color();
  _dnHemiSky = new THREE.Color();
  _dnHemiGround = new THREE.Color();
  _dnSunColor = new THREE.Color();
  _dnCloudColor = new THREE.Color();
  

  if (typeof loadLocalExpansionState === "function") loadLocalExpansionState();
  if (typeof loadLocalHousesState === "function") loadLocalHousesState();

  cloudsGroup = buildEnvironment();
  buildUndergroundInteriors();
  rebuildDynamicWorld();

  if (interiorExitHudBtn) {
    interiorExitHudBtn.addEventListener('click', () => {
      if (currentInterior && !activeModal) {
        teleportExitInterior();
      }
    });
  }
  
  

  localJacketMat = MAT.jacket.clone();
  
  const makeCapsule = (r, len, capSeg = 4, radSeg = 8) => (
    typeof THREE.CapsuleGeometry === 'function'
      ? new THREE.CapsuleGeometry(r, len, capSeg, radSeg)
      : new THREE.CylinderGeometry(r, r * 0.96, len + r * 2, radSeg)
  );

  CHAR_GEO = {
    shadowDisc: new THREE.CircleGeometry(0.42, 14),
    // Pelvis & Torso Smooth Blocky (100% BoxGeometry proporsional)
    pelvis: new THREE.BoxGeometry(0.42, 0.16, 0.25),
    jeansFly: new THREE.BoxGeometry(0.014, 0.11, 0.014),
    jeansPocket: new THREE.BoxGeometry(0.09, 0.014, 0.014),
    torsoLower: new THREE.BoxGeometry(0.42, 0.24, 0.24),
    torsoUpper: new THREE.BoxGeometry(0.44, 0.26, 0.25),
    jacketHem: new THREE.BoxGeometry(0.43, 0.042, 0.245),
    innerShirtFront: new THREE.BoxGeometry(0.14, 0.26, 0.014),
    collar: new THREE.BoxGeometry(0.14, 0.045, 0.12),
    jacketCollar: new THREE.BoxGeometry(0.22, 0.055, 0.045),
    collarFlap: new THREE.BoxGeometry(0.072, 0.07, 0.03),
    zipperTrack: new THREE.BoxGeometry(0.016, 0.44, 0.014),
    zipperPull: new THREE.BoxGeometry(0.024, 0.036, 0.018),
    pocketWelt: new THREE.BoxGeometry(0.088, 0.018, 0.016),
    backpack: new THREE.BoxGeometry(0.32, 0.38, 0.14),
    // Detail Atasan Blocky
    flanelBandH: new THREE.BoxGeometry(0.452, 0.052, 0.262),
    flanelBandV: new THREE.BoxGeometry(0.052, 0.46, 0.262),
    flanelPlacket: new THREE.BoxGeometry(0.044, 0.46, 0.016),
    hoodBack: new THREE.BoxGeometry(0.28, 0.14, 0.14),
    hoodPocket: new THREE.BoxGeometry(0.28, 0.13, 0.024),
    hoodString: new THREE.BoxGeometry(0.014, 0.18, 0.014),
    jasVShirt: new THREE.BoxGeometry(0.17, 0.34, 0.016),
    jasTie: new THREE.BoxGeometry(0.05, 0.30, 0.018),
    jasLapel: new THREE.BoxGeometry(0.068, 0.34, 0.022),
    jasBtn: new THREE.BoxGeometry(0.026, 0.026, 0.016),
    ojolStripeH: new THREE.BoxGeometry(0.452, 0.052, 0.262),
    ojolStripeV: new THREE.BoxGeometry(0.052, 0.46, 0.262),
    gamisSkirt: new THREE.BoxGeometry(0.46, 0.72, 0.28),
    gamisDrape: new THREE.BoxGeometry(0.32, 0.30, 0.02),
    // Leher & Kepala Smooth Blocky (6-material array di BoxGeometry kepala)
    neck: new THREE.BoxGeometry(0.13, 0.095, 0.12),
    head: new THREE.BoxGeometry(0.32, 0.32, 0.32),
    jaw: new THREE.BoxGeometry(0.30, 0.075, 0.29),
    cheek: new THREE.BoxGeometry(0.042, 0.08, 0.10),
    ear: new THREE.BoxGeometry(0.036, 0.078, 0.055),
    // Blok dasar 1x1x1 untuk menyusun 14 gaya rambut Smooth Blocky berlapis
    hairBlock: new THREE.BoxGeometry(1, 1, 1),
    // Hijab (disimpan non-aktif)
    hijabCrown: new THREE.BoxGeometry(0.36, 0.36, 0.36),
    hijabShawl: new THREE.BoxGeometry(0.46, 0.12, 0.28),
    // Topi & Helm Blocky
    capCrown: new THREE.BoxGeometry(0.355, 0.13, 0.355),
    capBrim: new THREE.BoxGeometry(0.30, 0.026, 0.17),
    beanieRim: new THREE.BoxGeometry(0.36, 0.075, 0.36),
    beanieCrown: new THREE.BoxGeometry(0.33, 0.105, 0.33),
    beaniePom: new THREE.BoxGeometry(0.085, 0.085, 0.085),
    helmetShell: new THREE.BoxGeometry(0.40, 0.36, 0.40),
    helmetVisor: new THREE.BoxGeometry(0.34, 0.14, 0.026),
    helmetChin: new THREE.BoxGeometry(0.36, 0.10, 0.14),
    // Lengan & Kaki Smooth Blocky Bersendi
    upperArm: new THREE.BoxGeometry(0.145, 0.265, 0.145),
    forearm: new THREE.BoxGeometry(0.135, 0.255, 0.135),
    sleeveCuff: new THREE.BoxGeometry(0.142, 0.034, 0.142),
    handPalm: new THREE.BoxGeometry(0.122, 0.085, 0.122),
    thigh: new THREE.BoxGeometry(0.185, 0.40, 0.185),
    calf: new THREE.BoxGeometry(0.172, 0.39, 0.172),
    legCuff: new THREE.BoxGeometry(0.184, 0.05, 0.184),
    // Sepatu Sneakers Blocky
    shoeSole: new THREE.BoxGeometry(0.188, 0.034, 0.265),
    shoeUpper: new THREE.BoxGeometry(0.178, 0.068, 0.245),
    shoeAnkle: new THREE.BoxGeometry(0.176, 0.052, 0.155),
    shoeLace: new THREE.BoxGeometry(0.095, 0.016, 0.075),
    waistBelt: new THREE.BoxGeometry(0.432, 0.048, 0.262),
    beltBuckle: new THREE.BoxGeometry(0.072, 0.042, 0.022),
    rokMesh: new THREE.BoxGeometry(0.44, 0.68, 0.27),
    // Properti Barang Bawaan Pekerjaan Fisik 3D
    carryBox: new THREE.BoxGeometry(0.46, 0.36, 0.42),
    carryTape: new THREE.BoxGeometry(0.47, 0.06, 0.10),
    carryTray: new THREE.BoxGeometry(0.54, 0.05, 0.38),
    carryCup: new THREE.CylinderGeometry(0.065, 0.05, 0.16, 8),
    // 5 Kacamata Blocky
    glassesFrame: new THREE.BoxGeometry(0.108, 0.068, 0.014),
    glassesBridge: new THREE.BoxGeometry(0.044, 0.014, 0.014),
    glassesTemple: new THREE.BoxGeometry(0.012, 0.014, 0.185),
    glassesLens: new THREE.BoxGeometry(0.088, 0.052, 0.008),
    glassesSunLens: new THREE.BoxGeometry(0.092, 0.054, 0.010),
    glassesThinBar: new THREE.BoxGeometry(0.098, 0.010, 0.012),
    glassesThinSide: new THREE.BoxGeometry(0.010, 0.062, 0.012),
    glassesHalfBar: new THREE.BoxGeometry(0.104, 0.022, 0.016),
    glassesRoundBar: new THREE.BoxGeometry(0.076, 0.011, 0.012),
    glassesRoundSide: new THREE.BoxGeometry(0.011, 0.056, 0.012),
    glassesRoundLens: new THREE.BoxGeometry(0.074, 0.054, 0.008),
    slingStrap: new THREE.BoxGeometry(0.068, 0.68, 0.275),
    slingPouch: new THREE.BoxGeometry(0.18, 0.21, 0.11)
  };
  
  

  player = createPlayerCharacter(localJacketMat);
  // Mulai permainan di trotoar depan Alun-Alun Priangan Baru
  player.root.position.set(0, 0.14, 18.2);
  player.root.rotation.y = Math.PI; // menghadap lapangan & jalan sesuai kamera awal
  scene.add(player.root);
  
  

  localRpBubble = createFloatingRpBubbleSprite();
  player.root.add(localRpBubble.sprite);
  
  localSpeakingCanvas = document.createElement('canvas');
  localSpeakingCanvas.width = 96;
  localSpeakingCanvas.height = 64;
  {
    const sctx = localSpeakingCanvas.getContext('2d');
    sctx.fillStyle = 'rgba(6, 95, 70, 0.94)';
    sctx.beginPath();
    sctx.moveTo(22, 10);
    sctx.lineTo(74, 10);
    sctx.quadraticCurveTo(86, 10, 86, 22);
    sctx.lineTo(86, 42);
    sctx.quadraticCurveTo(86, 54, 74, 54);
    sctx.lineTo(22, 54);
    sctx.quadraticCurveTo(10, 54, 10, 42);
    sctx.lineTo(10, 22);
    sctx.quadraticCurveTo(10, 10, 22, 10);
    sctx.closePath();
    sctx.fill();
    sctx.strokeStyle = '#34d399';
    sctx.lineWidth = 4;
    sctx.stroke();
    sctx.fillStyle = '#ecfdf5';
    sctx.font = 'bold 28px sans-serif';
    sctx.textAlign = 'center';
    sctx.textBaseline = 'middle';
    sctx.fillText('🔊', 48, 33);
  }
  localSpeakingTex = new THREE.CanvasTexture(localSpeakingCanvas);
  localSpeakingTex.colorSpace = THREE.SRGBColorSpace;
  localSpeakingTex.minFilter = THREE.LinearFilter;
  localSpeakingMat = new THREE.SpriteMaterial({ map: localSpeakingTex, transparent: true, depthWrite: false });
  localSpeakingSprite = new THREE.Sprite(localSpeakingMat);
  localSpeakingSprite.scale.set(0.54, 0.36, 1);
  localSpeakingSprite.position.set(0, 2.22, 0);
  localSpeakingSprite.visible = false;
  player.root.add(localSpeakingSprite);
  
  

  createBackupNpc(
    'ems', 22.2, -37.4, 0, '#10b981', 'cap',
    '[NPC JAGA] Perawat IGD RSUD',
    'npc_backup_ems',
    'Tekan [E] Berobat Darurat ke Perawat Jaga (RSUD Cadangan)',
    0x10b981
  );
  createBackupNpc(
    'warung', 71.5, -9.8, 0, '#f59e0b', 'none',
    '[NPC JAGA] Penjaga Warung',
    'npc_backup_warung',
    'Tekan [E] Belanja Kebutuhan ke Penjaga Warung Cadangan',
    0xfbbf24
  );
  createBackupNpc(
    'mekanik', 53.8, -37.4, 0, '#f97316', 'cap',
    '[NPC JAGA] Montir Bengkel',
    'npc_backup_mekanik',
    'Tekan [E] Servis Motor Cepat ke Montir Jaga (Rp 20.000)',
    0xf97316
  );
  
  

  sirkuitRaceBeaconGroup = new THREE.Group();
  {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(1.75, 2.35, 24),
      new THREE.MeshBasicMaterial({ color: 0xfacc15, side: THREE.DoubleSide, transparent: true, opacity: 0.9 })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.06;
    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.65, 5.2, 12, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.34, side: THREE.DoubleSide })
    );
    beam.position.y = 2.6;
    sirkuitRaceBeaconGroup.add(ring, beam);
    sirkuitRaceBeaconGroup.visible = false;
    surfaceWorldGroup.add(sirkuitRaceBeaconGroup);
  }
  

  activeWaypointGroup = new THREE.Group();
  wpRing = new THREE.Mesh(
    new THREE.RingGeometry(0.85, 1.18, 24),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide, transparent: true, opacity: 0.9, depthWrite: false })
  );
  wpRing.rotation.x = -Math.PI / 2;
  wpPillar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.55, 8.0, 12, 1, true),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide, transparent: true, opacity: 0.22, depthWrite: false })
  );
  wpPillar.position.y = 4.0;
  activeWaypointGroup.add(wpRing, wpPillar);
  activeWaypointGroup.visible = false;
  scene.add(activeWaypointGroup);
  
  // Panah Waypoint Melayang 3D di atas kepala karakter mengarah ke target kerja aktif
  playerWaypointArrow = new THREE.Group();
  wpArrowMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.92 });
  wpArrowShaft = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.10, 0.42), wpArrowMat);
  wpArrowShaft.position.z = -0.10;
  wpArrowHead = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.36, 4), wpArrowMat);
  wpArrowHead.rotation.x = Math.PI / 2;
  wpArrowHead.rotation.y = Math.PI / 4;
  wpArrowHead.position.z = 0.24;
  playerWaypointArrow.add(wpArrowShaft, wpArrowHead);
  playerWaypointArrow.visible = false;
  scene.add(playerWaypointArrow);
  
  // Beacon Darurat Medis Merah (Khusus Paramedis On Duty saat ada warga kritis/pingsan)
  medicEmergencyBeacon = new THREE.Group();
  medRing = new THREE.Mesh(
    new THREE.RingGeometry(0.95, 1.32, 24),
    new THREE.MeshBasicMaterial({ color: 0xef4444, side: THREE.DoubleSide, transparent: true, opacity: 0.95, depthWrite: false })
  );
  medRing.rotation.x = -Math.PI / 2;
  medPillar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.52, 10.0, 12, 1, true),
    new THREE.MeshBasicMaterial({ color: 0xef4444, side: THREE.DoubleSide, transparent: true, opacity: 0.28, depthWrite: false })
  );
  medPillar.position.y = 5.0;
  medicEmergencyBeacon.add(medRing, medPillar);
  medicEmergencyBeacon.visible = false;
  scene.add(medicEmergencyBeacon);
  
  // Progress Bar World-Space 3D (Sprite untuk Pengobatan 4s & Servis Motor 5s)
  worldProgCanvas = document.createElement('canvas');
  worldProgCanvas.width = 512;
  worldProgCanvas.height = 112;
  worldProgTex = new THREE.CanvasTexture(worldProgCanvas);
  worldProgTex.colorSpace = THREE.SRGBColorSpace;
  worldProgTex.minFilter = THREE.LinearFilter;
  worldProgSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: worldProgTex, transparent: true, depthTest: false }));
  worldProgSprite.scale.set(2.5, 0.55, 1);
  worldProgSprite.visible = false;
  scene.add(worldProgSprite);
  
  
}

Object.defineProperties(window.Priangan, {
  renderer: { get: () => renderer, configurable: true },
  scene: { get: () => scene, configurable: true },
  camera: { get: () => camera, configurable: true },
  hemiLight: { get: () => hemiLight, configurable: true },
  sunLight: { get: () => sunLight, configurable: true },
  cloudsGroup: { get: () => cloudsGroup, configurable: true },
  player: { get: () => player, configurable: true },
  remotePlayers: { get: () => remotePlayers, configurable: true },
  colliders: { get: () => colliders, configurable: true },
  walkableSurfaces: { get: () => walkableSurfaces, configurable: true },
  interactables: { get: () => interactables, configurable: true },
  dynColliders: { get: () => dynColliders, configurable: true },
  dynWalkableSurfaces: { get: () => dynWalkableSurfaces, configurable: true },
  dynInteractables: { get: () => dynInteractables, configurable: true },
  currentInterior: { get: () => currentInterior, set: (v) => { currentInterior = v; }, configurable: true },
  activeInteriorState: { get: () => activeInteriorState, set: (v) => { activeInteriorState = v; }, configurable: true },
  activeWaypointGroup: { get: () => activeWaypointGroup, configurable: true },
  playerWaypointArrow: { get: () => playerWaypointArrow, configurable: true },
  medicEmergencyBeacon: { get: () => medicEmergencyBeacon, configurable: true },
  worldProgSprite: { get: () => worldProgSprite, configurable: true },
  undergroundInteriorsGroup: { get: () => undergroundInteriorsGroup, configurable: true },
  localRpBubble: { get: () => localRpBubble, configurable: true },
  localSpeakingSprite: { get: () => localSpeakingSprite, configurable: true }
});
Object.assign(window.Priangan, {
  initWorldScene,
  buildEnvironment,
  buildUndergroundInteriors,
  rebuildDynamicWorld,
  updateDayNightCycle,
  teleportToInterior,
  teleportExitInterior,
  createPlayerCharacter,
  updateCharacterAppearance,
  applyWorldGraphicsQuality,
  getGroundHeight
});

window.Priangan.initWorld = initWorldScene;
