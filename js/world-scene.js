// =========================================================================
// js/world-scene.js — Three.js Scene, Kamera, Pencahayaan, 4 Zona, Interior Y=-500 & Karakter
// =========================================================================
window.Priangan = window.Priangan || {};

// Variabel & Referensi Three.js Dunia (diinisialisasi di initWorldScene setelah THREE siap)
let renderer = null;
let scene = null;
let camera = null;
let hemiLight = null;
let sunLight = null;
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
let HOUSE_ROOF_MATS = null;
let HOUSE_GEO = null;
let DYN_MARKER_GEO = null;
let DAY_NIGHT_KEYFRAMES = [];
let _dnSkyColor = null;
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
const SKY_COLOR = 0x9ad3f5;

// =========================================================================
// 1. INISIALISASI RENDERER RINGAN (OPTIMASI INTEL HD GRAPHICS)
// =========================================================================
const canvas = document.getElementById('game-canvas');
const fallbackEl = document.getElementById('webgl-fallback');
const pointerHintEl = document.getElementById('pointer-hint');
const crosshairEl = document.getElementById('crosshair');
const fpsCounterEl = document.getElementById('fps-counter');

const isTouchHardware = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
const SETTINGS_STORAGE_KEY = 'bandung_rp_settings';
const QUALITY_PRESETS = {
  low: { pixelRatio: 1.0, fogNear: 28, fogFar: 65, cullRadius: 55 },
  medium: { pixelRatio: 1.25, fogNear: 42, fogFar: 95, cullRadius: 85 },
  high: { pixelRatio: 1.5, fogNear: 56, fogFar: 130, cullRadius: 110 }
};
const DEFAULT_GAME_SETTINGS = {
  quality: 'medium',
  showFps: false,
  showNametags: true,
  ambientAudio: true,
  sensitivity: 1.0,
  touchMode: 'auto',
  cameraPos: 'normal'
};

function loadGameSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_GAME_SETTINGS };
    const parsed = JSON.parse(raw);
    return {
      quality: QUALITY_PRESETS[parsed?.quality] ? parsed.quality : 'medium',
      showFps: Boolean(parsed?.showFps),
      showNametags: parsed?.showNametags === undefined ? true : Boolean(parsed.showNametags),
      ambientAudio: parsed?.ambientAudio === undefined ? true : Boolean(parsed.ambientAudio),
      sensitivity: Math.min(2.5, Math.max(0.2, Number(parsed?.sensitivity) || 1.0)),
      touchMode: ['auto', 'on', 'off'].includes(parsed?.touchMode) ? parsed.touchMode : 'auto',
      cameraPos: parsed?.cameraPos === 'far' ? 'far' : 'normal'
    };
  } catch {
    return { ...DEFAULT_GAME_SETTINGS };
  }
}

const gameSettings = loadGameSettings();
function saveGameSettings() {
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(gameSettings));
  } catch {
    // Abaikan jika penyimpanan lokal dibatasi
  }
}

function resolveTouchModeFromSetting() {
  if (gameSettings.touchMode === 'on') return true;
  if (gameSettings.touchMode === 'off') return false;
  return isTouchHardware;
}

let isMobileTouchMode = resolveTouchModeFromSetting();
let activeChunkCullRadiusSq = QUALITY_PRESETS[gameSettings.quality].cullRadius ** 2;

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
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 14;
  ctx.strokeRect(10, 10, c.width - 20, c.height - 20);

  const safeMaxWidth = c.width * 0.88;
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  drawAutoFitCanvasText(ctx, title, c.width / 2, subtitle ? 92 : c.height / 2, safeMaxWidth, 72, 22, 'bold');

  if (subtitle) {
    ctx.fillStyle = accentColor;
    drawAutoFitCanvasText(ctx, subtitle, c.width / 2, 184, safeMaxWidth, 44, 18, '600');
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(4, renderer?.capabilities?.getMaxAnisotropy?.() || 1);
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
  const backMat = new THREE.MeshLambertMaterial({ color: bgColor });
  const backing = new THREE.Mesh(new THREE.BoxGeometry(w + 0.08, h + 0.08, depth), backMat);
  grp.add(backing);

  const faceMat = createSignboardMaterial(title, subtitle, bgColor, accentColor);
  faceMat.side = THREE.FrontSide;
  const faceOffset = depth * 0.5 + 0.10;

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

function addInteractionMarker(x, z, type, label, colorHex = null, extra = null, y = 0.165) {
  const isAtm = type === 'atm';
  const markerGroup = new THREE.Group();

  const ringMat = colorHex !== null
    ? new THREE.MeshBasicMaterial({
        color: colorHex,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.9,
        depthWrite: false
      })
    : (isAtm ? MAT.markerRingAtm : MAT.markerRingCart);

  const fillMat = colorHex !== null
    ? new THREE.MeshBasicMaterial({
        color: colorHex,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.22,
        depthWrite: false
      })
    : (isAtm ? MAT.markerFillAtm : MAT.markerFillCart);

  const ring = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.78, 18), ringMat);
  ring.rotation.x = -Math.PI / 2;

  const fill = new THREE.Mesh(new THREE.CircleGeometry(0.55, 18), fillMat);
  fill.rotation.x = -Math.PI / 2;

  markerGroup.add(fill, ring);
  markerGroup.position.set(x, y, z);
  scene.add(markerGroup);

  interactables.push({
    x,
    y,
    z,
    type,
    label,
    radius: 2.35,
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
    worldGroup.add(mesh);
  }
  ASPHALT_ROAD_RECTS.forEach((r) => {
    createAsphaltBlock((r.minX + r.maxX) * 0.5, (r.minZ + r.maxZ) * 0.5, r.maxX - r.minX, r.maxZ - r.minZ);
  });

  // C. Trotoar & Plaza Non-Tumpang-Tindih (top y = 0.14)
  function createSidewalkBlock(cx, cz, w, d) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, 0.14, d), MAT.sidewalk);
    mesh.position.set(cx, 0.07, cz);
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
    g.add(backWall);
    addLocalCollider(x, z, rotY, 0, -d * 0.5 + wallThick * 0.5, w, wallThick, minY + h + 0.5, minY);

    // Dinding kiri (-X lokal) & kanan (+X lokal)
    const sideLen = d - wallThick * 2;
    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(wallThick, h, sideLen), wallMat);
    leftWall.position.set(-w * 0.5 + wallThick * 0.5, 0.08 + h * 0.5, 0);
    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(wallThick, h, sideLen), wallMat);
    rightWall.position.set(w * 0.5 - wallThick * 0.5, 0.08 + h * 0.5, 0);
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
    const frontRight = new THREE.Mesh(new THREE.BoxGeometry(rightFrontLen, h, wallThick), wallMat);
    frontRight.position.set(w * 0.5 - rightFrontLen * 0.5, 0.08 + h * 0.5, frontZ);
    g.add(frontLeft, frontRight);
    addLocalCollider(x, z, rotY, -w * 0.5 + leftFrontLen * 0.5, frontZ, leftFrontLen, wallThick, minY + h + 0.5, minY);
    addLocalCollider(x, z, rotY, w * 0.5 - rightFrontLen * 0.5, frontZ, rightFrontLen, wallThick, minY + h + 0.5, minY);

    // Ambang atas pintu (Lintel)
    const lintelH = Math.max(0.3, h - doorHeight);
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(doorWidth + 0.1, lintelH, wallThick), wallMat);
    lintel.position.set(doorOffsetX, 0.08 + doorHeight + lintelH * 0.5, frontZ);
    g.add(lintel);

    // Atap & plafon solid tebal 0.46m (menutup rapat seluruh sisi dinding tanpa celah)
    const roofSlab = new THREE.Mesh(new THREE.BoxGeometry(w + 0.8, 0.46, d + 0.8), roofMat);
    roofSlab.position.y = 0.08 + h + 0.17;
    roofGroup.add(roofSlab);
    g.add(roofGroup);

    g.position.set(x, baseY, z);
    g.rotation.y = rotY;
    worldGroup.add(g);

    const ceilingWorldY = baseY + 0.08 + h - 0.06;
    registerInteriorZone(x, z, rotY, w - 0.5, d - 0.5, minY - 0.5, minY + h + 0.2, roofGroup, camDist, hideRoof, ceilingWorldY);

    return { group: g, roofGroup };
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
      markerColor = 0x38bdf8
    } = cfg;

    const shell = createHollowBoxShell({
      x, z, w, d, h: Math.min(h, 5.2), rotY, baseY: 0.14,
      wallMat, floorMat: MAT.floorTile, roofMat: trimMat,
      doorWidth, doorHeight: 2.9, camDist: 3.5, hideRoof: false
    });
    const g = shell.group;
    const rg = shell.roofGroup;

    if (h > 5.2) {
      const upperH = h - 5.2;
      const upperBox = new THREE.Mesh(new THREE.BoxGeometry(w, upperH, d), wallMat);
      upperBox.position.y = 5.28 + upperH * 0.5;
      rg.add(upperBox);
    }
    const crown1 = new THREE.Mesh(new THREE.BoxGeometry(w * 0.72, 1.0, d * 0.88), wallMat);
    crown1.position.y = 0.3 + h + 0.5;
    const crown2 = new THREE.Mesh(new THREE.BoxGeometry(w * 0.42, 0.8, d * 0.78), trimMat);
    crown2.position.y = 0.3 + h + 1.4;
    rg.add(crown1, crown2);

    const belt = new THREE.Mesh(new THREE.BoxGeometry(w + 0.32, 0.24, d + 0.32), trimMat);
    belt.position.y = 3.85;
    g.add(belt);

    const awning = new THREE.Mesh(new THREE.BoxGeometry(w * 0.9, 0.22, 1.6), awningMat);
    awning.position.set(0, 3.45, d * 0.5 + 0.75);
    awning.rotation.x = 0.14;
    const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(Math.max(1.8, doorWidth - 0.05), 2.85, 0.22), MAT.doorLeafGlass);
    doorLeaf.position.set(0, 1.5, d * 0.5 - 0.17);
    g.add(awning, doorLeaf);

    const cols = Math.max(2, Math.floor(w / 3.2));
    for (let c = 0; c < cols; c++) {
      const wx = -w * 0.36 + (cols === 1 ? 0 : (c / (cols - 1)) * (w * 0.72));
      if (Math.abs(wx) > doorWidth * 0.6) {
        const shopWin = new THREE.Mesh(new THREE.BoxGeometry(1.3, 2.0, 0.12), MAT.decoWindow);
        shopWin.position.set(wx, 1.85, d * 0.5 + 0.04);
        g.add(shopWin);
      }
      if (h >= 7) {
        const upWin = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.4, 0.12), MAT.decoWindow);
        upWin.position.set(wx, 5.7, d * 0.5 + 0.04);
        rg.add(upWin);
      }
    }

    if (hasTower) {
      const tower = new THREE.Mesh(new THREE.BoxGeometry(3.2, 4.0, 3.2), wallMat);
      tower.position.set(0, 0.3 + h + 2.0, d * 0.15);
      const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.7, 2.0, 6), trimMat);
      spire.position.set(0, 0.3 + h + 4.9, d * 0.15);
      rg.add(tower, spire);
    }

    addLocalCollider(x, z, rotY, 0, d * 0.5 - 0.17, doorWidth, 0.34, 3.5);
    const entryPos = localToWorldXZ(x, z, rotY, 0, d * 0.5 + 1.05);
    const exitPos = localToWorldXZ(x, z, rotY, 0, d * 0.5 + 2.0);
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
    wallMat: MAT.decoWhite, awningMat: MAT.decoAwningRed, hasTower: true, doorWidth: 3.4,
    interiorId: 'museum', buildingTitle: 'Museum Asia Afrika', markerColor: 0xfacc15
  });
  const museumSign = createMountedSignboard(
    8.2, 1.35, 0.14,
    'MUSEUM ASIA AFRIKA', 'GEDUNG MERDEKA · ZONA PUSAT', '#7f1d1d', '#fde047', false, false
  );
  museumSign.position.set(-18.5, 4.9, 35.0);
  museumSign.rotation.y = Math.PI;
  worldGroup.add(museumSign);

  createArtDecoBuilding({
    x: 18.5, z: 40.5, w: 15.5, h: 9.8, d: 10.5, rotY: Math.PI,
    wallMat: MAT.decoWhite, awningMat: MAT.pasarAccent, doorWidth: 3.6,
    interiorId: 'pasar_baru', buildingTitle: 'Butik Pasar Baru Fashion', markerColor: 0xf472b6
  });
  const pasarSign = createMountedSignboard(
    9.4, 1.35, 0.14,
    'BUTIK PASAR BARU FASHION', 'TEKSTIL, HIJAB & DISTRO PRIANGAN', '#831843', '#fbcfe8', false, false
  );
  pasarSign.position.set(18.5, 4.9, 35.0);
  pasarSign.rotation.y = Math.PI;
  worldGroup.add(pasarSign);

  createArtDecoBuilding({
    x: 32.5, z: 40.5, w: 9.5, h: 8.5, d: 9.5, rotY: Math.PI,
    wallMat: MAT.decoCream, awningMat: MAT.decoAwningBlue,
    interiorId: 'bank_keuangan', buildingTitle: 'Bank Priangan & Keuangan', markerColor: 0x38bdf8
  });
  const galeriSign = createMountedSignboard(
    6.2, 1.1, 0.14,
    'BANK PRIANGAN & KEUANGAN', 'TELLER, ATM & RUANG BRANKAS', '#1e3a8a', '#93c5fd', false, false
  );
  galeriSign.position.set(32.5, 4.5, 35.5);
  galeriSign.rotation.y = Math.PI;
  worldGroup.add(galeriSign);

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

    const mDome = new THREE.Mesh(new THREE.SphereGeometry(4.0, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), MAT.mosqueDome);
    mDome.position.set(0, h + 0.3, 0);
    const mFinial = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.25, 1.8, 6), MAT.mosqueGold);
    mFinial.position.set(0, h + 4.8, 0);
    rg.add(mDome, mFinial);

    [-9.2, 9.2].forEach((tx) => {
      const towerBase = new THREE.Mesh(new THREE.BoxGeometry(2.6, 15.5, 2.6), MAT.decoCream);
      towerBase.position.set(tx, 7.75, 2.2);
      const towerRoof = new THREE.Mesh(new THREE.ConeGeometry(1.8, 3.2, 8), MAT.mosqueDome);
      towerRoof.position.set(tx, 17.0, 2.2);
      g.add(towerBase, towerRoof);
      addLocalCollider(x, z, Math.PI / 2, tx, 2.2, 2.7, 2.7, 16);
    });
    const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(3.55, 3.15, 0.22), MAT.doorLeafWood);
    doorLeaf.position.set(0, 1.66, d * 0.5 - 0.17);
    const masjidSign = createMountedSignboard(
      7.0, 1.15, 0.14,
      'MASJID RAYA PRIANGAN BARU', 'TEMPAT IBADAH & PUSAT UMAT', '#064e3b', '#fde047', false, false
    );
    masjidSign.position.set(0, 4.75, d * 0.5 + 0.26);
    g.add(doorLeaf, masjidSign);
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
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.28, 2.0), MAT.polresBlue);
    canopy.position.set(0, 3.45, d * 0.5 + 0.95);
    const steps = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.14, 1.5), MAT.sidewalkCurb);
    steps.position.set(0, 0.07, d * 0.5 + 0.75);
    const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(3.15, 2.95, 0.22), MAT.doorLeafGlass);
    doorLeaf.position.set(0, 1.56, d * 0.5 - 0.17);
    const badgePlate = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 0.12, 8), MAT.mosqueGold);
    badgePlate.rotation.x = Math.PI / 2;
    badgePlate.position.set(0, 4.95, d * 0.5 + 0.22);
    [-5.2, -3.2, 3.2, 5.2].forEach((wx) => {
      const win = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.7, 0.14), MAT.decoWindow);
      win.position.set(wx, 2.0, d * 0.5 + 0.04);
      g.add(win);
    });
    const sign = createMountedSignboard(
      9.4, 1.35, 0.14,
      'POLRES PRIANGAN BARU', 'KEAMANAN, PATROLI & SEL TAHANAN', '#1e3a8a', '#facc15', false, false
    );
    sign.position.set(0, 4.3, d * 0.5 + 0.28);
    g.add(canopy, steps, doorLeaf, badgePlate, sign);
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

    const steps = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.18, 2.0), MAT.sidewalk);
    steps.position.set(0, 0.09, d * 0.5 + 0.9);
    const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(3.55, 3.15, 0.22), MAT.doorLeafWood);
    doorLeaf.position.set(0, 1.66, d * 0.5 - 0.17);
    const porticoRoof = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.42, 2.4), MAT.decoCream);
    porticoRoof.position.set(0, 4.2, d * 0.5 + 1.0);
    const pillarGeo = new THREE.CylinderGeometry(0.22, 0.26, 4.0, 10);
    [-3.0, -2.1, 2.1, 3.0].forEach((px) => {
      const pil = new THREE.Mesh(pillarGeo, MAT.decoWhite);
      pil.position.set(px, 2.1, d * 0.5 + 1.75);
      g.add(pil);
    });
    [-6.4, -4.4, 4.4, 6.4].forEach((wx) => {
      const wLow = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.8, 0.14), MAT.decoWindow);
      wLow.position.set(wx, 2.1, d * 0.5 + 0.04);
      g.add(wLow);
    });

    const tower = new THREE.Mesh(new THREE.BoxGeometry(3.4, 3.4, 3.4), MAT.decoWhite);
    tower.position.set(0, h + 2.0, 0.4);
    const cupola = new THREE.Mesh(new THREE.ConeGeometry(2.1, 2.0, 4), MAT.mosqueDome);
    cupola.rotation.y = Math.PI / 4;
    cupola.position.set(0, h + 4.7, 0.4);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 3.6, 6), MAT.scooterChrome);
    pole.position.set(0, h + 6.6, 0.4);
    const flagRed = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.35, 0.05), MAT.taillightGlow);
    flagRed.position.set(0.55, h + 8.05, 0.4);
    const flagWhite = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.35, 0.05), MAT.cloud);
    flagWhite.position.set(0.55, h + 7.7, 0.4);
    const sign = createMountedSignboard(
      10.4, 1.45, 0.14,
      'BALAI KOTA PRIANGAN BARU', 'RUANG WALI KOTA & BURSA KERJA TERPADU', '#0f172a', '#fde047', false, false
    );
    sign.position.set(0, 5.2, d * 0.5 + 0.35);
    g.add(steps, doorLeaf, porticoRoof, sign);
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
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.26, 2.2), MAT.emsEmerald);
    canopy.position.set(0, 3.45, d * 0.5 + 1.0);
    const steps = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.14, 1.5), MAT.sidewalkCurb);
    steps.position.set(0, 0.07, d * 0.5 + 0.75);
    const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(3.35, 2.95, 0.22), MAT.doorLeafGlass);
    doorLeaf.position.set(0, 1.56, d * 0.5 - 0.17);
    // Lambang Palang Merah EMS di atas kanopi
    const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.38, 1.25, 0.16), MAT.taillightGlow);
    crossV.position.set(-5.8, 3.85, d * 0.5 + 0.18);
    const crossH = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.38, 0.16), MAT.taillightGlow);
    crossH.position.set(-5.8, 3.85, d * 0.5 + 0.18);
    [-4.8, -3.0, 3.0, 4.8].forEach((wx) => {
      const win = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.7, 0.14), MAT.decoWindow);
      win.position.set(wx, 2.0, d * 0.5 + 0.04);
      g.add(win);
    });
    const sign = createMountedSignboard(
      9.6, 1.35, 0.14,
      'PUSKESMAS & RS EMS PRIANGAN', 'LAYANAN MEDIS & DARURAT 24 JAM', '#064e3b', '#6ee7b7', false, false
    );
    sign.position.set(0, 4.45, d * 0.5 + 0.28);
    g.add(canopy, steps, doorLeaf, crossV, crossH, sign);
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
    const awning = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.24, 2.1), MAT.bengkelOrange);
    awning.position.set(0, 3.65, d * 0.5 + 0.95);
    awning.rotation.x = 0.14;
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
    const awning = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.22, 2.0), MAT.decoAwningRed);
    awning.position.set(0, 3.25, d * 0.5 + 0.9);
    awning.rotation.x = 0.16;
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.14, 0.35), MAT.cartYellow);
    stripe.position.set(0, 3.08, d * 0.5 + 1.85);
    const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(3.15, 2.85, 0.22), MAT.doorLeafGlass);
    doorLeaf.position.set(0, 1.5, d * 0.5 - 0.17);
    const sign = createMountedSignboard(
      9.2, 1.3, 0.14,
      'WARUNG & KAFE PRIANGAN', 'MINIMARKET, KOPI & POS PENGUSAHA', '#7c2d12', '#fde047', false, false
    );
    sign.position.set(0, 4.15, d * 0.5 + 0.28);
    // Meja saji teras luar agar shift Barista bisa pickup/dropoff tanpa terhalang pintu
    const patioCrate = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.8, 0.7), MAT.benchWood);
    patioCrate.position.set(-3.0, 0.4, d * 0.5 + 0.65);
    const patioCounter = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.85, 0.7), MAT.decoAwningRed);
    patioCounter.position.set(3.0, 0.42, d * 0.5 + 0.65);
    [-4.2, 4.2].forEach((wx) => {
      const win = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.6, 0.14), MAT.decoWindow);
      win.position.set(wx, 1.85, d * 0.5 + 0.04);
      g.add(win);
    });
    g.add(awning, stripe, doorLeaf, sign, patioCrate, patioCounter);
    addLocalCollider(x, z, 0, 0, d * 0.5 - 0.17, 3.2, 0.34, 3.4);
    addLocalCollider(x, z, 0, -3.0, d * 0.5 + 0.65, 1.4, 0.8, 1.2);
    addLocalCollider(x, z, 0, 3.0, d * 0.5 + 0.65, 1.6, 0.8, 1.2);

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
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(16.6, 0.28, 2.4), MAT.dealerAccent);
    canopy.position.set(0, 3.6, d * 0.5 + 1.1);
    const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(4.35, 3.05, 0.22), MAT.doorLeafGlass);
    doorLeaf.position.set(0, 1.58, d * 0.5 - 0.17);
    const sign = createMountedSignboard(
      11.2, 1.4, 0.14,
      'SHOWROOM DEALER OTOMOTIF', 'MOTOR SPORT, SEDAN & PICKUP RESMI', '#0c4a6e', '#7dd3fc', false, false
    );
    sign.position.set(0, 4.65, d * 0.5 + 0.3);
    [-6.6, -4.2, 4.2, 6.6].forEach((wx) => {
      const glass = new THREE.Mesh(new THREE.BoxGeometry(1.8, 2.4, 0.14), MAT.cartGlass);
      glass.position.set(wx, 1.75, d * 0.5 + 0.04);
      g.add(glass);
    });
    g.add(canopy, doorLeaf, sign);
    addLocalCollider(x, z, 0, 0, d * 0.5 - 0.17, 4.4, 0.34, 3.5);

    const buildDisplayCar = (cx, cz, bodyColor) => {
      const dg = new THREE.Group();
      const pad = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.10, 4.8), MAT.decoBase);
      pad.position.y = 0.05;
      const bodyMat = new THREE.MeshLambertMaterial({ color: bodyColor });
      const body = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.62, 3.8), bodyMat);
      body.position.y = 0.65;
      const top = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.58, 1.9), MAT.carGlass);
      top.position.set(0, 1.22, -0.15);
      const wheelGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.2, 10);
      [[-0.88, 1.15], [0.88, 1.15], [-0.88, -1.15], [0.88, -1.15]].forEach(([wx, wz]) => {
        const wh = new THREE.Mesh(wheelGeo, MAT.wheelDark);
        wh.rotation.z = Math.PI / 2;
        wh.position.set(wx, 0.42, wz);
        dg.add(wh);
      });
      dg.add(pad, body, top);
      dg.position.set(cx, 0.14, cz);
      worldGroup.add(dg);
      addBoxCollider(cx, cz, 2.2, 4.0, 1.8);
    };
    buildDisplayCar(85.0, -12.0, 0xdc2626);
    buildDisplayCar(93.0, -12.0, 0x0284c7);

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
      'Tekan [E] untuk Membuka Showroom & Garasi Kendaraan [G]',
      0x38bdf8, null, 0.165
    );
  })(89.0, -15.5);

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
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(14.0, 0.28, 2.2), MAT.bengkelOrange);
    canopy.position.set(0, 3.6, d * 0.5 + 1.0);
    const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(4.35, 3.25, 0.22), MAT.doorLeafWood);
    doorLeaf.position.set(0, 1.68, d * 0.5 - 0.17);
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
    g.add(canopy, doorLeaf, sign, c1, c2, c3);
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
    const awning = new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.24, 2.0), MAT.roofOchre);
    awning.position.set(0, 3.3, d * 0.5 + 0.9);
    const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(3.55, 2.95, 0.22), MAT.doorLeafWood);
    doorLeaf.position.set(0, 1.54, d * 0.5 - 0.17);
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
    g.add(awning, doorLeaf, sign, fishCrate, oreBin, oreNugget);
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
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(12.0, 0.2, 1.8), MAT.warehouseWall);
    canopy.position.set(0, 3.2, d * 0.5 + 0.8);
    canopy.rotation.x = 0.15;
    const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(3.75, 2.85, 0.22), MAT.warehouseWall);
    doorLeaf.position.set(0, 1.48, d * 0.5 - 0.17);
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
    g.add(canopy, doorLeaf, sign, d1, d2, tire);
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

  // I. Lampu Jalan di 4 Zona Utama & Perumahan
  function createStreetLamp(x, z, rotY) {
    const g = new THREE.Group();
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.28, 0.7, 8), MAT.poleIron);
    base.position.y = 0.35;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 4.6, 8), MAT.poleIron);
    pole.position.y = 2.65;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 1.1), MAT.poleIron);
    arm.position.set(0, 4.85, 0.5);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.22, 6), MAT.poleIron);
    cap.position.set(0, 4.78, 0.98);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 6), MAT.streetLampBulb);
    bulb.position.set(0, 4.58, 0.98);
    g.add(base, pole, arm, cap, bulb);
    g.position.set(x, 0.14, z);
    g.rotation.y = rotY;
    worldGroup.add(g);
    addBoxCollider(x, z, 0.45, 0.45, 5.0);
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

  // J. Pohon Peneduh Jalan & Bangku Taman (InstancedMesh untuk FPS tinggi)
  const treeCoords = [
    [-26.2, -14], [-26.2, 14], [26.2, -14], [26.2, 14],
    [-35.5, 33.8], [-8.0, 34.2], [8.0, 34.2], [35.5, 34.2],
    [-19.0, -33.5], [19.0, -33.5], [37.0, -33.5], [-52.0, -33.5],
    [-74.0, -14.0], [-92.0, -14.0], [-65.0, 40.0], [-52.0, 44.0],
    [56.5, -20.5], [75.0, -20.5], [102.5, -20.5],
    [56.0, 35.0], [73.0, 25.0], [91.0, 35.0], [56.0, 50.0], [73.0, 50.0], [91.0, 50.0]
  ];
  const trunkGeo = new THREE.CylinderGeometry(0.24, 0.34, 2.6, 7);
  const crownGeoA = new THREE.DodecahedronGeometry(1.75, 0);
  const crownGeoB = new THREE.DodecahedronGeometry(1.3, 0);

  const trunkInst = new THREE.InstancedMesh(trunkGeo, MAT.treeTrunk, treeCoords.length);
  const crownAInst = new THREE.InstancedMesh(crownGeoA, MAT.treeLeafA, treeCoords.length);
  const crownBInst = new THREE.InstancedMesh(crownGeoB, MAT.treeLeafB, treeCoords.length);

  treeCoords.forEach(([tx, tz], idx) => {
    const s = 0.9 + (idx % 3) * 0.12;
    dummy.rotation.set(0, idx * 0.8, 0);
    dummy.scale.set(s, s, s);
    dummy.position.set(tx, 0.14 + 1.3 * s, tz);
    dummy.updateMatrix();
    trunkInst.setMatrixAt(idx, dummy.matrix);
    dummy.position.set(tx, 0.14 + 3.4 * s, tz);
    dummy.updateMatrix();
    crownAInst.setMatrixAt(idx, dummy.matrix);
    dummy.position.set(tx + 0.55 * s, 0.14 + 4.1 * s, tz - 0.35 * s);
    dummy.updateMatrix();
    crownBInst.setMatrixAt(idx, dummy.matrix);
    addBoxCollider(tx, tz, 0.75, 0.75, 4.5);
  });
  trunkInst.computeBoundingSphere();
  crownAInst.computeBoundingSphere();
  crownBInst.computeBoundingSphere();
  worldGroup.add(trunkInst, crownAInst, crownBInst);

  function createParkBench(x, z, rotY) {
    const g = new THREE.Group();
    const seat = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.1, 0.55), MAT.benchWood);
    seat.position.y = 0.42;
    const back = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.48, 0.09), MAT.benchWood);
    back.position.set(0, 0.72, -0.24);
    back.rotation.x = -0.15;
    const legL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.42, 0.5), MAT.poleIron);
    legL.position.set(-0.82, 0.21, 0);
    const legR = legL.clone();
    legR.position.x = 0.82;
    g.add(seat, back, legL, legR);
    g.position.set(x, 0.14, z);
    g.rotation.y = rotY;
    worldGroup.add(g);
    const rotated = Math.abs(Math.sin(rotY)) > 0.7;
    addBoxCollider(x, z, rotated ? 0.7 : 2.1, rotated ? 2.1 : 0.7, 1.0);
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

    // Pohon Hutan Low-Poly (InstancedMesh: 18 pohon -> 3 draw calls!)
    const forestTrees = [
      [-14, -15], [-7, -15], [0, -15], [7, -15], [14, -14],
      [-14, -8], [-14, 0], [-14, 8], [-14, 15],
      [-7, 15], [0, 15], [7, 15], [14, 14],
      [-9, -10], [-9, 10], [11, -10], [11, 10], [2.0, 0.0]
    ];
    const fTrunkGeo = new THREE.CylinderGeometry(0.24, 0.36, 3.0, 6);
    const fConeAGeo = new THREE.ConeGeometry(1.9, 3.2, 7);
    const fConeBGeo = new THREE.ConeGeometry(1.4, 2.5, 7);
    const fTrunkInst = new THREE.InstancedMesh(fTrunkGeo, MAT.treeTrunk, forestTrees.length);
    const fCrownAInst = new THREE.InstancedMesh(fConeAGeo, MAT.treeLeafA, forestTrees.length);
    const fCrownBInst = new THREE.InstancedMesh(fConeBGeo, MAT.treeLeafB, forestTrees.length);
    forestTrees.forEach(([tx, tz], idx) => {
      const s = 0.95 + (idx % 3) * 0.15;
      dummy.rotation.set(0, idx * 0.6, 0);
      dummy.scale.set(s, s, s);
      dummy.position.set(tx, 1.5 * s, tz);
      dummy.updateMatrix();
      fTrunkInst.setMatrixAt(idx, dummy.matrix);
      dummy.position.set(tx, 3.6 * s, tz);
      dummy.updateMatrix();
      fCrownAInst.setMatrixAt(idx, dummy.matrix);
      dummy.position.set(tx, 4.9 * s, tz);
      dummy.updateMatrix();
      fCrownBInst.setMatrixAt(idx, dummy.matrix);
      addBoxCollider(cx + tx, cz + tz, 0.78, 0.78, 5.0);
    });
    fTrunkInst.computeBoundingSphere();
    fCrownAInst.computeBoundingSphere();
    fCrownBInst.computeBoundingSphere();
    pg.add(fTrunkInst, fCrownAInst, fCrownBInst);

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

  // L. Awan Tipis Low-Poly di Langit Cerah
  const cloudsGroup = new THREE.Group();
  const cloudSeeds = [
    [-65, 38, -55, 1.2],
    [20, 42, -70, 1.4],
    [82, 36, -20, 1.0],
    [-75, 40, 35, 1.3],
    [48, 44, 62, 1.15],
    [-10, 46, 5, 1.1]
  ];
  const puffGeo = new THREE.BoxGeometry(5.5, 1.5, 3.6);
  cloudSeeds.forEach(([cx, cy, cz, scale]) => {
    const cg = new THREE.Group();
    const p1 = new THREE.Mesh(puffGeo, MAT.cloud);
    const p2 = new THREE.Mesh(puffGeo, MAT.cloud);
    p2.position.set(2.4, 0.5, 0.5);
    p2.scale.set(0.75, 0.9, 0.85);
    const p3 = new THREE.Mesh(puffGeo, MAT.cloud);
    p3.position.set(-2.2, 0.3, -0.4);
    p3.scale.set(0.7, 0.85, 0.8);
    cg.add(p1, p2, p3);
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
  if (isUnderground) {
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
  const isNight = hour >= 18 || hour < 6;
  const hh = String(hour).padStart(2, '0');
  const mm = String(minute).padStart(2, '0');
  let phaseLabel = 'Malam';
  if (hour >= 5 && hour < 10) phaseLabel = 'Pagi';
  else if (hour >= 10 && hour < 15) phaseLabel = 'Siang';
  else if (hour >= 15 && hour < 18) phaseLabel = 'Sore';
  else if (hour >= 18 && hour < 20) phaseLabel = 'Petang';
  return { hour, minute, timeFloat, isNight, hhmm: `${hh}:${mm}`, phaseLabel };
}

function applyNightBuildingAndLampState(isNight) {
  if (lastNightLampState === isNight) return;
  lastNightLampState = isNight;
  if (isNight) {
    MAT.streetLampBulb.color.setHex(0xffe066);
    MAT.decoWindow.color.setHex(0xfef08a);
    MAT.decoWindow.emissive.setHex(0xf59e0b);
    MAT.decoWindow.emissiveIntensity = 0.85;
    MAT.headlightGlow.color.setHex(0xfef08a);
    MAT.taillightGlow.color.setHex(0xff3b3b);
  } else {
    MAT.streetLampBulb.color.setHex(0xdbe2ea);
    MAT.decoWindow.color.setHex(0x3b4d5e);
    MAT.decoWindow.emissive.setHex(0x000000);
    MAT.decoWindow.emissiveIntensity = 0;
    MAT.headlightGlow.color.setHex(0xdbeafe);
    MAT.taillightGlow.color.setHex(0xb91c1c);
  }
}

function updateDayNightCycle(forceApply = false, isUndergroundNow = false) {
  const nowEpoch = Date.now();
  if (!forceApply && (nowEpoch - lastDayNightSampleMs) < 120) return;
  lastDayNightSampleMs = nowEpoch;

  const tInfo = getPrianganServerTime(nowEpoch);
  applyNightBuildingAndLampState(tInfo.isNight);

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

  scene.background.copy(_dnSkyColor);
  if (scene.fog) scene.fog.color.copy(_dnFogColor);
  hemiLight.color.copy(_dnHemiSky);
  hemiLight.groundColor.copy(_dnHemiGround);
  hemiLight.intensity = THREE.MathUtils.lerp(kfA.hemiInt, kfB.hemiInt, alpha);
  sunLight.color.copy(_dnSunColor);
  sunLight.intensity = THREE.MathUtils.lerp(kfA.sunInt, kfB.sunInt, alpha);
  MAT.cloud.color.copy(_dnCloudColor);

  const sunArcAngle = tInfo.isNight
    ? ((h >= 18 ? h - 18 : h + 6) / 12) * Math.PI
    : ((h - 6) / 12) * Math.PI;
  const elev = Math.max(18, Math.sin(sunArcAngle) * 78);
  const horiz = Math.cos(sunArcAngle) * 64;
  sunLight.position.set(horiz, elev, 38);

  if (hasEnteredGame && tInfo.isNight && gameSettings.ambientAudio && typeof playNightAmbiencePulse === 'function') {
    playNightAmbiencePulse();
  }
}

const interiorExitHudBtn = document.getElementById('interior-exit-hud-btn');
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
    const left = new THREE.Mesh(HOUSE_GEO.wallSide, MAT.decoWhite);
    left.position.set(-w * 0.5 + wt * 0.5, 0.08 + h * 0.5, 0);
    const right = new THREE.Mesh(HOUSE_GEO.wallSide, MAT.decoWhite);
    right.position.set(w * 0.5 - wt * 0.5, 0.08 + h * 0.5, 0);
    const fL = new THREE.Mesh(HOUSE_GEO.wallFrontSeg, MAT.decoWhite);
    fL.position.set(-w * 0.5 + 1.75, 0.08 + h * 0.5, d * 0.5 - wt * 0.5);
    const fR = new THREE.Mesh(HOUSE_GEO.wallFrontSeg, MAT.decoWhite);
    fR.position.set(w * 0.5 - 1.75, 0.08 + h * 0.5, d * 0.5 - wt * 0.5);
    const lintel = new THREE.Mesh(HOUSE_GEO.wallLintel, MAT.decoWhite);
    lintel.position.set(0, 0.08 + 2.55 + 0.625, d * 0.5 - wt * 0.5);
    g.add(back, left, right, fL, fR, lintel);

    addDynLocalCollider(x, z, rotY, 0, -d * 0.5 + wt * 0.5, w, wt, 4.2);
    addDynLocalCollider(x, z, rotY, -w * 0.5 + wt * 0.5, 0, wt, d - wt * 2, 4.2);
    addDynLocalCollider(x, z, rotY, w * 0.5 - wt * 0.5, 0, wt, d - wt * 2, 4.2);
    addDynLocalCollider(x, z, rotY, -w * 0.5 + 1.75, d * 0.5 - wt * 0.5, 3.5, wt, 4.2);
    addDynLocalCollider(x, z, rotY, w * 0.5 - 1.75, d * 0.5 - wt * 0.5, 3.5, wt, 4.2);

    const roofSlab = new THREE.Mesh(HOUSE_GEO.roofSlab, roofMat);
    roofSlab.position.y = 0.08 + h + 0.14;
    const gable = new THREE.Mesh(HOUSE_GEO.roofGable, roofMat);
    gable.rotation.y = Math.PI / 4;
    gable.position.set(0, h + 1.15, 0);
    roofGroup.add(roofSlab, gable);
    g.add(roofGroup);

    const winL = new THREE.Mesh(HOUSE_GEO.win, MAT.decoWindow);
    winL.position.set(-2.8, 1.85, d * 0.5 + 0.04);
    const winR = new THREE.Mesh(HOUSE_GEO.win, MAT.decoWindow);
    winR.position.set(2.8, 1.85, d * 0.5 + 0.04);
    g.add(winL, winR);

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
    roofGroup.add(roofSlab);
    g.add(roofGroup);

    const doorLeaf = new THREE.Mesh(HOUSE_GEO.doorPanel, MAT.doorLeafWood);
    doorLeaf.position.set(0, 1.35, d * 0.5 - wt * 0.5);
    g.add(doorLeaf);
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
  const accentMat = new THREE.MeshLambertMaterial({ color: 0xf8fafc });
  const hijabMat = new THREE.MeshLambertMaterial({ color: 0xf8fafc });
  const hatMat = new THREE.MeshLambertMaterial({ color: 0x1e293b });
  const visorMat = new THREE.MeshLambertMaterial({ color: 0x0f172a });
  const glassFrameMat = new THREE.MeshLambertMaterial({ color: 0x111827 });
  const glassLensMat = new THREE.MeshLambertMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.48 });
  const slingBagMat = new THREE.MeshLambertMaterial({ color: 0x78350f });

  // Bayangan kontak sederhana di bawah kaki (pengganti shadowMap agar tetap membumi)
  const shadowDisc = new THREE.Mesh(CHAR_GEO.shadowDisc, MAT.shadowBlob);
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = 0.02;
  root.add(shadowDisc);

  // Grup tubuh (diangkat sedikit saat berlari/melangkah)
  const bodyRig = new THREE.Group();
  root.add(bodyRig);

  // Torso & detail pakaian atas
  const torsoGroup = new THREE.Group();
  bodyRig.add(torsoGroup);

  const torso = new THREE.Mesh(CHAR_GEO.torso, jacketMaterial);
  torso.position.y = 1.04;
  const shirtCollar = new THREE.Mesh(CHAR_GEO.collar, MAT.shirt);
  shirtCollar.position.set(0, 1.32, 0);
  const backpack = new THREE.Mesh(CHAR_GEO.backpack, MAT.bag);
  backpack.position.set(0, 1.06, -0.22);
  torsoGroup.add(torso, shirtCollar, backpack);

  // Variasi Atasan: Flanel
  const flanelGroup = new THREE.Group();
  const flBandH1 = new THREE.Mesh(CHAR_GEO.flanelBandH, accentMat);
  flBandH1.position.set(0, 1.16, 0);
  const flBandH2 = new THREE.Mesh(CHAR_GEO.flanelBandH, accentMat);
  flBandH2.position.set(0, 0.90, 0);
  const flBandVL = new THREE.Mesh(CHAR_GEO.flanelBandV, accentMat);
  flBandVL.position.set(-0.14, 1.04, 0);
  const flBandVR = new THREE.Mesh(CHAR_GEO.flanelBandV, accentMat);
  flBandVR.position.set(0.14, 1.04, 0);
  const flPlacket = new THREE.Mesh(CHAR_GEO.flanelPlacket, MAT.shirt);
  flPlacket.position.set(0, 1.04, 0.16);
  flanelGroup.add(flBandH1, flBandH2, flBandVL, flBandVR, flPlacket);
  flanelGroup.visible = false;
  torsoGroup.add(flanelGroup);

  // Variasi Atasan: Hoodie / Bomber
  const hoodieGroup = new THREE.Group();
  const hoodBack = new THREE.Mesh(CHAR_GEO.hoodBack, jacketMaterial);
  hoodBack.position.set(0, 1.33, -0.18);
  const hoodPocket = new THREE.Mesh(CHAR_GEO.hoodPocket, accentMat);
  hoodPocket.position.set(0, 0.84, 0.16);
  const hoodStrL = new THREE.Mesh(CHAR_GEO.hoodString, MAT.shirt);
  hoodStrL.position.set(-0.07, 1.18, 0.17);
  const hoodStrR = new THREE.Mesh(CHAR_GEO.hoodString, MAT.shirt);
  hoodStrR.position.set(0.07, 1.18, 0.17);
  hoodieGroup.add(hoodBack, hoodPocket, hoodStrL, hoodStrR);
  hoodieGroup.visible = false;
  torsoGroup.add(hoodieGroup);

  // Variasi Atasan: Jas Formal Pemkot
  const jasGroup = new THREE.Group();
  const jasVShirt = new THREE.Mesh(CHAR_GEO.jasVShirt, MAT.shirt);
  jasVShirt.position.set(0, 1.14, 0.155);
  const jasTie = new THREE.Mesh(CHAR_GEO.jasTie, accentMat);
  jasTie.position.set(0, 1.12, 0.172);
  const jasLapelL = new THREE.Mesh(CHAR_GEO.jasLapel, accentMat);
  jasLapelL.position.set(-0.12, 1.15, 0.165);
  jasLapelL.rotation.z = -0.18;
  const jasLapelR = new THREE.Mesh(CHAR_GEO.jasLapel, accentMat);
  jasLapelR.position.set(0.12, 1.15, 0.165);
  jasLapelR.rotation.z = 0.18;
  const jasBtn1 = new THREE.Mesh(CHAR_GEO.jasBtn, MAT.mosqueGold);
  jasBtn1.position.set(0, 0.90, 0.17);
  const jasBtn2 = new THREE.Mesh(CHAR_GEO.jasBtn, MAT.mosqueGold);
  jasBtn2.position.set(0, 0.80, 0.17);
  jasGroup.add(jasVShirt, jasTie, jasLapelL, jasLapelR, jasBtn1, jasBtn2);
  jasGroup.visible = false;
  torsoGroup.add(jasGroup);

  // Variasi Atasan: Jaket Ojol / Rompi Lapangan
  const ojolGroup = new THREE.Group();
  const ojolStripeH = new THREE.Mesh(CHAR_GEO.ojolStripeH, accentMat);
  ojolStripeH.position.set(0, 0.92, 0);
  const ojolStripeVL = new THREE.Mesh(CHAR_GEO.ojolStripeV, accentMat);
  ojolStripeVL.position.set(-0.16, 1.04, 0);
  const ojolStripeVR = new THREE.Mesh(CHAR_GEO.ojolStripeV, accentMat);
  ojolStripeVR.position.set(0.16, 1.04, 0);
  ojolGroup.add(ojolStripeH, ojolStripeVL, ojolStripeVR);
  ojolGroup.visible = false;
  torsoGroup.add(ojolGroup);

  // Variasi Atasan: Gamis / Tunik
  const gamisGroup = new THREE.Group();
  const gamisSkirt = new THREE.Mesh(CHAR_GEO.gamisSkirt, jacketMaterial);
  gamisSkirt.position.set(0, 0.54, 0);
  const gamisDrape = new THREE.Mesh(CHAR_GEO.gamisDrape, hijabMat);
  gamisDrape.position.set(0, 1.15, 0.16);
  gamisGroup.add(gamisSkirt, gamisDrape);
  gamisGroup.visible = false;
  torsoGroup.add(gamisGroup);

  // Shawl Bahu Hijab (ikut torso agar leher/bahu tertutupi saat kepala menoleh)
  const hijabShawlMesh = new THREE.Mesh(CHAR_GEO.hijabShawl, hijabMat);
  hijabShawlMesh.position.set(0, 1.32, -0.01);
  hijabShawlMesh.visible = false;
  torsoGroup.add(hijabShawlMesh);

  // Sabuk Formal (khusus celana bahan)
  const beltGroup = new THREE.Group();
  const beltBand = new THREE.Mesh(CHAR_GEO.waistBelt, MAT.shoes);
  beltBand.position.set(0, 0.72, 0);
  const beltBuckle = new THREE.Mesh(CHAR_GEO.beltBuckle, MAT.mosqueGold);
  beltBuckle.position.set(0, 0.72, 0.165);
  beltGroup.add(beltBand, beltBuckle);
  beltGroup.visible = false;
  torsoGroup.add(beltGroup);

  // Tas Selempang (Aksesori Opsional)
  const slingBagGroup = new THREE.Group();
  const slingStrapMesh = new THREE.Mesh(CHAR_GEO.slingStrap, slingBagMat);
  slingStrapMesh.position.set(0.02, 1.03, 0);
  slingStrapMesh.rotation.z = 0.52;
  const slingPouchMesh = new THREE.Mesh(CHAR_GEO.slingPouch, slingBagMat);
  slingPouchMesh.position.set(-0.32, 0.80, 0.05);
  slingBagGroup.add(slingStrapMesh, slingPouchMesh);
  slingBagGroup.visible = false;
  torsoGroup.add(slingBagGroup);

  // Rok Panjang
  const rokMesh = new THREE.Mesh(CHAR_GEO.rokMesh, pantsMat);
  rokMesh.position.set(0, 0.44, 0);
  rokMesh.visible = false;
  bodyRig.add(rokMesh);

  // Kepala, rambut & hijab & topi
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.42, 0);
  const head = new THREE.Mesh(CHAR_GEO.head, skinMat);
  head.position.y = 0.22;
  const eyeL = new THREE.Mesh(CHAR_GEO.eye, MAT.hair);
  eyeL.position.set(-0.09, 0.23, 0.2);
  const eyeR = new THREE.Mesh(CHAR_GEO.eye, MAT.hair);
  eyeR.position.set(0.09, 0.23, 0.2);
  const glassesGroup = new THREE.Group();
  glassesGroup.position.set(0, 0.23, 0.214);
  const glFrameL = new THREE.Mesh(CHAR_GEO.glassesFrame, glassFrameMat);
  glFrameL.position.set(-0.09, 0, 0);
  const glFrameR = new THREE.Mesh(CHAR_GEO.glassesFrame, glassFrameMat);
  glFrameR.position.set(0.09, 0, 0);
  const glBridge = new THREE.Mesh(CHAR_GEO.glassesBridge, glassFrameMat);
  glBridge.position.set(0, 0.015, 0);
  const glLensL = new THREE.Mesh(CHAR_GEO.glassesLens, glassLensMat);
  glLensL.position.set(-0.09, 0, 0.012);
  const glLensR = new THREE.Mesh(CHAR_GEO.glassesLens, glassLensMat);
  glLensR.position.set(0.09, 0, 0.012);
  glassesGroup.add(glFrameL, glFrameR, glBridge, glLensL, glLensR);
  glassesGroup.visible = false;
  headGroup.add(head, eyeL, eyeR, glassesGroup);

  // Rambut Pendek (Laki-laki)
  const hairShortGroup = new THREE.Group();
  const hShortTop = new THREE.Mesh(CHAR_GEO.hairTop, MAT.hair);
  hShortTop.position.set(0, 0.40, -0.01);
  const hShortBack = new THREE.Mesh(CHAR_GEO.hairBackShort, MAT.hair);
  hShortBack.position.set(0, 0.24, -0.17);
  hairShortGroup.add(hShortTop, hShortBack);
  headGroup.add(hairShortGroup);

  // Rambut Panjang (Perempuan)
  const hairLongGroup = new THREE.Group();
  const hLongTop = new THREE.Mesh(CHAR_GEO.hairTop, MAT.hair);
  hLongTop.position.set(0, 0.40, -0.01);
  const hLongBack = new THREE.Mesh(CHAR_GEO.hairBackLong, MAT.hair);
  hLongBack.position.set(0, 0.12, -0.18);
  const hLongSideL = new THREE.Mesh(CHAR_GEO.hairSideLong, MAT.hair);
  hLongSideL.position.set(-0.18, 0.16, 0.08);
  const hLongSideR = new THREE.Mesh(CHAR_GEO.hairSideLong, MAT.hair);
  hLongSideR.position.set(0.18, 0.16, 0.08);
  hairLongGroup.add(hLongTop, hLongBack, hLongSideL, hLongSideR);
  hairLongGroup.visible = false;
  headGroup.add(hairLongGroup);

  // Hijab Kepala (Perempuan Berhijab)
  const hijabHeadGroup = new THREE.Group();
  const hjTop = new THREE.Mesh(CHAR_GEO.hijabTop, hijabMat);
  hjTop.position.set(0, 0.40, -0.01);
  const hjBack = new THREE.Mesh(CHAR_GEO.hijabBack, hijabMat);
  hjBack.position.set(0, 0.22, -0.17);
  const hjSideL = new THREE.Mesh(CHAR_GEO.hijabSide, hijabMat);
  hjSideL.position.set(-0.20, 0.22, 0.01);
  const hjSideR = new THREE.Mesh(CHAR_GEO.hijabSide, hijabMat);
  hjSideR.position.set(0.20, 0.22, 0.01);
  const hjChin = new THREE.Mesh(CHAR_GEO.hijabChin, hijabMat);
  hjChin.position.set(0, 0.03, 0.02);
  hijabHeadGroup.add(hjTop, hjBack, hjSideL, hjSideR, hjChin);
  hijabHeadGroup.visible = false;
  headGroup.add(hijabHeadGroup);

  // Topi Baseball / Snapback
  const hatCapGroup = new THREE.Group();
  const capCrown = new THREE.Mesh(CHAR_GEO.capCrown, hatMat);
  capCrown.position.set(0, 0.42, -0.01);
  const capBrim = new THREE.Mesh(CHAR_GEO.capBrim, hatMat);
  capBrim.position.set(0, 0.36, 0.24);
  hatCapGroup.add(capCrown, capBrim);
  hatCapGroup.visible = false;
  headGroup.add(hatCapGroup);

  // Kupluk / Beanie
  const hatBeanieGroup = new THREE.Group();
  const beanieRim = new THREE.Mesh(CHAR_GEO.beanieRim, hatMat);
  beanieRim.position.set(0, 0.39, 0);
  const beanieCrown = new THREE.Mesh(CHAR_GEO.beanieCrown, hatMat);
  beanieCrown.position.set(0, 0.49, -0.01);
  const beaniePom = new THREE.Mesh(CHAR_GEO.beaniePom, accentMat);
  beaniePom.position.set(0, 0.60, -0.01);
  hatBeanieGroup.add(beanieRim, beanieCrown, beaniePom);
  hatBeanieGroup.visible = false;
  headGroup.add(hatBeanieGroup);

  // Helm Motor Matic
  const hatHelmetGroup = new THREE.Group();
  const helmetShell = new THREE.Mesh(CHAR_GEO.helmetShell, hatMat);
  helmetShell.position.set(0, 0.26, -0.02);
  const helmetVisor = new THREE.Mesh(CHAR_GEO.helmetVisor, visorMat);
  helmetVisor.position.set(0, 0.25, 0.22);
  const helmetChin = new THREE.Mesh(CHAR_GEO.helmetChin, hatMat);
  helmetChin.position.set(0, 0.07, 0.18);
  hatHelmetGroup.add(helmetShell, helmetVisor, helmetChin);
  hatHelmetGroup.visible = false;
  headGroup.add(hatHelmetGroup);

  bodyRig.add(headGroup);

  // Lengan Kiri & Kanan (pivot di bahu y = 1.32)
  function makeArm(side) {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.38, 1.32, 0);
    const sleeve = new THREE.Mesh(CHAR_GEO.sleeve, jacketMaterial);
    sleeve.position.y = -0.23;
    const hand = new THREE.Mesh(CHAR_GEO.hand, skinMat);
    hand.position.y = -0.52;
    pivot.add(sleeve, hand);
    bodyRig.add(pivot);
    return pivot;
  }
  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);

  // Kaki Kiri & Kanan (pivot di pinggul y = 0.70)
  function makeLeg(side) {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.15, 0.70, 0);
    const leg = new THREE.Mesh(CHAR_GEO.leg, pantsMat);
    leg.position.y = -0.28;
    const cuff = new THREE.Mesh(CHAR_GEO.legCuff, accentMat);
    cuff.position.y = -0.53;
    cuff.visible = false;
    const shoe = new THREE.Mesh(CHAR_GEO.shoe, MAT.shoes);
    shoe.position.set(0, -0.63, 0.03);
    pivot.add(leg, cuff, shoe);
    pivot.userData.legMesh = leg;
    pivot.userData.cuffMesh = cuff;
    bodyRig.add(pivot);
    return pivot;
  }
  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);

  // Properti Barang Bawaan 3D (Kardus Paket/Kain & Nampan Kuliner) - Pre-built nol alokasi saat kerja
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
    torsoGroup,
    headGroup,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    shadowDisc,
    carryBoxGroup,
    carryTrayGroup,
    jacketMat: jacketMaterial,
    mats: {
      jacketMat: jacketMaterial,
      pantsMat,
      skinMat,
      accentMat,
      hijabMat,
      hatMat,
      visorMat,
      glassFrameMat,
      glassLensMat,
      slingBagMat
    },
    parts: {
      shirtCollar,
      backpack,
      flanelGroup,
      hoodieGroup,
      jasGroup,
      ojolGroup,
      gamisGroup,
      gamisDrape,
      hijabShawlMesh,
      beltGroup,
      rokMesh,
      glassesGroup,
      slingBagGroup,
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
  const gender = data.gender === 'female' ? 'female' : 'male';
  const rawHair = data.hairStyle;
  const hairStyle = gender === 'male'
    ? (rawHair === 'hijab' ? 'short' : (rawHair === 'long' ? 'long' : 'short'))
    : (rawHair === 'hijab' ? 'hijab' : (rawHair === 'short' ? 'short' : 'long'));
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
  const hijabColor = sanitizeHexColor(data.hijabColor, '#f8fafc');
  const skinColor = sanitizeHexColor(data.skinColor, '#f3cfb2');
  const glassesType = ['none', 'casual', 'sunglasses'].includes(data.glassesType) ? data.glassesType : 'none';
  const bagType = data.bagType === 'sling' ? 'sling' : 'none';

  const { mats, parts, torsoGroup, leftArm, rightArm, leftLeg, rightLeg } = characterMesh;

  // 1. Proporsi Gender (bahu laki-laki lebih lebar, perempuan lebih ramping)
  const torsoWidthScale = gender === 'female' ? 0.90 : 1.05;
  torsoGroup.scale.set(torsoWidthScale, 1, 1);
  const armOffset = gender === 'female' ? 0.34 : 0.40;
  leftArm.position.x = -armOffset;
  rightArm.position.x = armOffset;

  // 2. Warna Bahan Baju, Celana/Rok, Hijab, Kulit & Aksen
  mats.jacketMat.color.set(topColor);
  mats.pantsMat.color.set(bottomColor);
  mats.hijabMat.color.set(hijabColor);
  if (mats.skinMat) mats.skinMat.color.set(skinColor);

  if (outfitId === 'flanel') {
    mats.accentMat.color.set('#111827');
  } else if (outfitId === 'hoodie') {
    mats.accentMat.color.set(topColor).multiplyScalar(0.78);
  } else if (outfitId === 'jas') {
    mats.accentMat.color.set('#b91c1c'); // Dasi maroon formal
  } else if (outfitId === 'ojol') {
    mats.accentMat.color.set('#a3e635'); // Garis reflektor hijau stabilo ojol/lapangan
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

  // 3. Visibilitas Atasan & Tas Selempang
  parts.flanelGroup.visible = outfitId === 'flanel';
  parts.hoodieGroup.visible = outfitId === 'hoodie';
  parts.jasGroup.visible = outfitId === 'jas';
  parts.ojolGroup.visible = outfitId === 'ojol';
  parts.gamisGroup.visible = outfitId === 'gamis';
  parts.gamisDrape.visible = outfitId === 'gamis' && hairStyle === 'hijab';
  parts.shirtCollar.visible = outfitId === 'kaos' || outfitId === 'flanel';
  if (parts.slingBagGroup) parts.slingBagGroup.visible = bagType === 'sling';
  parts.backpack.visible = bagType !== 'sling' && (outfitId === 'kaos' || outfitId === 'hoodie');

  // 4. Visibilitas Bawahan & Rok
  const isSkirt = bottomId === 'rok';
  parts.rokMesh.visible = isSkirt;
  parts.beltGroup.visible = bottomId === 'bahan' && outfitId !== 'gamis';
  leftLeg.userData.cuffMesh.visible = bottomId === 'jeans' && !isSkirt;
  rightLeg.userData.cuffMesh.visible = bottomId === 'jeans' && !isSkirt;
  leftLeg.userData.legMesh.scale.set(isSkirt ? 0.74 : 1, 1, isSkirt ? 0.74 : 1);
  rightLeg.userData.legMesh.scale.set(isSkirt ? 0.74 : 1, 1, isSkirt ? 0.74 : 1);

  // 5. Rambut, Hijab, Kacamata & Topi / Helm
  const isHelmet = hatType === 'helmet';
  const isCapOrBeanie = hatType === 'cap' || hatType === 'beanie';
  parts.hairShortGroup.visible = hairStyle === 'short' && !isHelmet;
  parts.hairLongGroup.visible = hairStyle === 'long' && !isHelmet;
  parts.hijabHeadGroup.visible = hairStyle === 'hijab';
  parts.hijabShawlMesh.visible = hairStyle === 'hijab';
  parts.hijabHeadGroup.scale.setScalar(isHelmet ? 0.94 : (isCapOrBeanie ? 0.97 : 1.0));
  if (parts.glassesGroup) {
    parts.glassesGroup.visible = glassesType !== 'none' && !isHelmet;
    if (mats.glassLensMat && mats.glassFrameMat) {
      if (glassesType === 'sunglasses') {
        mats.glassLensMat.color.set('#0f172a');
        mats.glassLensMat.opacity = 0.92;
        mats.glassFrameMat.color.set('#09090b');
      } else {
        mats.glassLensMat.color.set('#bae6fd');
        mats.glassLensMat.opacity = 0.48;
        mats.glassFrameMat.color.set('#334155');
      }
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
  const g = d.gender === 'female' ? 'female' : 'male';
  const h = d.hairStyle || (g === 'female' ? 'long' : 'short');
  const o = d.outfitId || 'kaos';
  const b = d.bottomId || 'default';
  const tc = sanitizeHexColor(d.topColor || d.shirtColor, '#1e3a8a');
  const bc = sanitizeHexColor(d.bottomColor, '#18181b');
  const hc = sanitizeHexColor(d.hijabColor, '#f8fafc');
  const sk = sanitizeHexColor(d.skinColor, '#f3cfb2');
  const ht = d.hatType || 'none';
  const gl = d.glassesType || 'none';
  const bg = d.bagType || 'none';
  return `${g}|${h}|${o}|${b}|${tc}|${bc}|${hc}|${sk}|${ht}|${gl}|${bg}`;
}

function createRemotePlayerEntry(id, data) {
  const shirtHex = sanitizeHexColor(data.topColor || data.shirtColor, '#1e3a8a');
  const jacketMat = new THREE.MeshLambertMaterial({ color: shirtHex });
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
  remotePlayers.delete(id);
}

// --- NPC CADANGAN OTOMATIS (SMART SHIFT) & BEACON SIRKUIT RINGAN ---
const backupNpcEntries = [];
function createBackupNpc(roleKey, x, z, rotY, shirtHex, hatType, nameplateText, markerType, markerLabel, markerColor) {
  const jacketMat = new THREE.MeshLambertMaterial({ color: shirtHex });
  const rig = createPlayerCharacter(jacketMat);
  updateCharacterAppearance(rig, {
    gender: roleKey === 'ems' ? 'female' : 'male',
    hairStyle: roleKey === 'ems' ? 'hijab' : 'short',
    topColor: shirtHex,
    bottomColor: '#1e293b',
    hijabColor: '#f8fafc',
    skinColor: '#f3cfb2',
    hatType: hatType || 'none',
    glassesType: 'none',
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
  const preset = QUALITY_PRESETS[gameSettings.quality] || QUALITY_PRESETS.medium;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, preset.pixelRatio));
}

function initWorldScene() {
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance'
    });
  } catch (err) {
    fallbackEl.classList.add('is-visible');
    throw err;
  }
  
  
  // Wajib sesuai spesifikasi optimasi performa:
  renderer.shadowMap.enabled = false;
  updateRendererPixelRatio();
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
  });
  
  // =========================================================================
  // 2. SCENE, LANGIT CERAH & KABUT (THREE.FOG)
  // =========================================================================
  scene = new THREE.Scene();
  scene.background = new THREE.Color(SKY_COLOR);
  const initialFogPreset = QUALITY_PRESETS[gameSettings.quality] || QUALITY_PRESETS.medium;
  scene.fog = new THREE.Fog(SKY_COLOR, initialFogPreset.fogNear, initialFogPreset.fogFar);
  
  camera = new THREE.PerspectiveCamera(
    60,
    window.innerWidth / window.innerHeight,
    0.1,
    230
  );
  
  // Pencahayaan hemat GPU: HemisphereLight (langit/tanah) + 1 DirectionalLight tanpa bayangan
  hemiLight = new THREE.HemisphereLight(0xeef8ff, 0x5c6b57, 0.85);
  hemiLight.position.set(0, 60, 0);
  scene.add(hemiLight);
  
  sunLight = new THREE.DirectionalLight(0xfff4d6, 1.15);
  sunLight.position.set(45, 75, 38);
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
  
  // =========================================================================
  // 3. KUMPULAN MATERIAL RINGAN (MeshLambertMaterial / MeshBasicMaterial POLOS)
  // =========================================================================
  MAT = {
    outerGround: new THREE.MeshLambertMaterial({ color: 0x7a8a6e }),
    asphalt: new THREE.MeshLambertMaterial({ color: 0x2f343b }),
    sidewalk: new THREE.MeshLambertMaterial({ color: 0xd1cdc4 }),
    sidewalkCurb: new THREE.MeshLambertMaterial({ color: 0xb6b2a8 }),
    roadLine: new THREE.MeshBasicMaterial({ color: 0xf1f5f9 }),
    yellowLine: new THREE.MeshBasicMaterial({ color: 0xf6c945 }),
  
    // Rumput sintetis Alun-Alun Priangan Baru (hijau terang + variasi pola geometris)
    grassMain: new THREE.MeshLambertMaterial({ color: 0x2fb344 }),
    grassLight: new THREE.MeshLambertMaterial({ color: 0x4fd15c }),
    grassDark: new THREE.MeshLambertMaterial({ color: 0x218c33 }),
    plazaTile: new THREE.MeshLambertMaterial({ color: 0xdad5ca }),
  
    // Bola-bola batu hias trotoar Pusat Kota
    stoneBall: new THREE.MeshLambertMaterial({ color: 0x8d9299 }),
    stonePedestal: new THREE.MeshLambertMaterial({ color: 0x62676e }),
  
    // Gedung Art Deco Krem / Putih
    decoCream: new THREE.MeshLambertMaterial({ color: 0xf3ead8, side: THREE.DoubleSide }),
    decoWhite: new THREE.MeshLambertMaterial({ color: 0xfaf8f2, side: THREE.DoubleSide }),
    decoIvory: new THREE.MeshLambertMaterial({ color: 0xe6dcc8, side: THREE.DoubleSide }),
    decoTrim: new THREE.MeshLambertMaterial({ color: 0xc2b6a0, side: THREE.DoubleSide }),
    decoBase: new THREE.MeshLambertMaterial({ color: 0x9b9284 }),
    decoWindow: new THREE.MeshLambertMaterial({ color: 0x3b4d5e, emissive: 0x000000, emissiveIntensity: 0 }),
    carGlass: new THREE.MeshLambertMaterial({ color: 0x1e293b }),
    decoAwningRed: new THREE.MeshLambertMaterial({ color: 0xb5443a }),
    decoAwningGreen: new THREE.MeshLambertMaterial({ color: 0x2c6e58 }),
    decoAwningBlue: new THREE.MeshLambertMaterial({ color: 0x2f5b88 }),
    mosqueDome: new THREE.MeshLambertMaterial({ color: 0x2f855a }),
    mosqueGold: new THREE.MeshLambertMaterial({ color: 0xd69e2e }),
  
    // Gerobak Kaki Lima Priangan Baru
    cartBlue: new THREE.MeshLambertMaterial({ color: 0x1967b2 }),
    cartYellow: new THREE.MeshLambertMaterial({ color: 0xf5c518 }),
    cartRoof: new THREE.MeshLambertMaterial({ color: 0xdbe2ea }),
    cartWood: new THREE.MeshLambertMaterial({ color: 0x8d5b34 }),
    cartSteel: new THREE.MeshLambertMaterial({ color: 0xa5adb6 }),
    cartGlass: new THREE.MeshLambertMaterial({ color: 0xa8d5e5, transparent: true, opacity: 0.55 }),
    wheelDark: new THREE.MeshLambertMaterial({ color: 0x22262b }),
  
    // Lampu Jalan & Pohon & Bangku
    poleIron: new THREE.MeshLambertMaterial({ color: 0x23332d }),
    lampGlow: new THREE.MeshBasicMaterial({ color: 0xffe89e }),
    streetLampBulb: new THREE.MeshBasicMaterial({ color: 0xdbe2ea }),
    treeTrunk: new THREE.MeshLambertMaterial({ color: 0x6b4c35 }),
    treeLeafA: new THREE.MeshLambertMaterial({ color: 0x379237 }),
    treeLeafB: new THREE.MeshLambertMaterial({ color: 0x4ca64c }),
    benchWood: new THREE.MeshLambertMaterial({ color: 0x9c6638 }),
  
    // Awan & Pegunungan Jauh
    cloud: new THREE.MeshLambertMaterial({ color: 0xffffff }),
    mountain: new THREE.MeshLambertMaterial({ color: 0x7698a8 }),
  
    // Mesin ATM & Marker Interaksi Bercahaya
    atmBody: new THREE.MeshLambertMaterial({ color: 0x1d4ed8 }),
    atmTrim: new THREE.MeshLambertMaterial({ color: 0x94a3b8 }),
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
    polresBlue: new THREE.MeshLambertMaterial({ color: 0x1e3a8a, side: THREE.DoubleSide }),
    emsEmerald: new THREE.MeshLambertMaterial({ color: 0x059669, side: THREE.DoubleSide }),
    dealerAccent: new THREE.MeshLambertMaterial({ color: 0x0284c7, side: THREE.DoubleSide }),
    boutiquePink: new THREE.MeshLambertMaterial({ color: 0xbe185d, side: THREE.DoubleSide }),
    dishubBlue: new THREE.MeshLambertMaterial({ color: 0x1d4ed8, side: THREE.DoubleSide }),
    bengkelOrange: new THREE.MeshLambertMaterial({ color: 0xd97706, side: THREE.DoubleSide }),
    warehouseWall: new THREE.MeshLambertMaterial({ color: 0x475569, side: THREE.DoubleSide }),
    chopShopBrick: new THREE.MeshLambertMaterial({ color: 0x573b2d, side: THREE.DoubleSide }),
    lakeWater: new THREE.MeshLambertMaterial({ color: 0x0ea5e9, transparent: true, opacity: 0.86 }),
    lakeShore: new THREE.MeshLambertMaterial({ color: 0x94a3b8 }),
    quarryRock: new THREE.MeshLambertMaterial({ color: 0x64748b }),
    quarryDirt: new THREE.MeshLambertMaterial({ color: 0x856647 }),
    oreGoldGlow: new THREE.MeshBasicMaterial({ color: 0xfacc15 }),
    oreCyanGlow: new THREE.MeshBasicMaterial({ color: 0x38bdf8 }),
    boxCardboard: new THREE.MeshLambertMaterial({ color: 0xc2935b }),
    coneOrange: new THREE.MeshLambertMaterial({ color: 0xf97316 }),
  
    scooterBody: new THREE.MeshLambertMaterial({ color: 0xdc2626 }),
    scooterTrim: new THREE.MeshLambertMaterial({ color: 0xf8fafc }),
    scooterSeat: new THREE.MeshLambertMaterial({ color: 0x1e293b }),
    scooterChrome: new THREE.MeshLambertMaterial({ color: 0xcbd5e1 }),
    headlightGlow: new THREE.MeshBasicMaterial({ color: 0xfef9c3 }),
    taillightGlow: new THREE.MeshBasicMaterial({ color: 0xef4444 }),
    houseStatusFree: new THREE.MeshBasicMaterial({ color: 0x22c55e }),
    houseStatusMine: new THREE.MeshBasicMaterial({ color: 0xfacc15 }),
    houseStatusOwned: new THREE.MeshBasicMaterial({ color: 0x38bdf8 }),
  
    // Karakter Pemain Low-Poly
    skin: new THREE.MeshLambertMaterial({ color: 0xf1c29b }),
    hair: new THREE.MeshLambertMaterial({ color: 0x262322 }),
    jacket: new THREE.MeshLambertMaterial({ color: 0x1f5f8b }),
    shirt: new THREE.MeshLambertMaterial({ color: 0xf4f4f5 }),
    pants: new THREE.MeshLambertMaterial({ color: 0x2d3748 }),
    shoes: new THREE.MeshLambertMaterial({ color: 0x1a202c }),
    bag: new THREE.MeshLambertMaterial({ color: 0xc05621 }),
    shadowBlob: new THREE.MeshBasicMaterial({
      color: 0x0f172a,
      transparent: true,
      opacity: 0.28,
      depthWrite: false
    }),
  
    // Interior Walk-In & Furnitur
    floorTile: new THREE.MeshLambertMaterial({ color: 0xe7e2d8 }),
    woodFloor: new THREE.MeshLambertMaterial({ color: 0xb7885a }),
    woodFurniture: new THREE.MeshLambertMaterial({ color: 0x6f4324 }),
    pillow: new THREE.MeshLambertMaterial({ color: 0xffffff }),
    lampWarm: new THREE.MeshBasicMaterial({ color: 0xfef08a }),
    metalRack: new THREE.MeshLambertMaterial({ color: 0x64748b }),
    carpetGreen: new THREE.MeshLambertMaterial({ color: 0x15803d }),
    carpetRed: new THREE.MeshLambertMaterial({ color: 0x991b1b }),
    roofSlate: new THREE.MeshLambertMaterial({ color: 0x334155, side: THREE.DoubleSide }),
    roofSage: new THREE.MeshLambertMaterial({ color: 0x2f6e58, side: THREE.DoubleSide }),
    roofOchre: new THREE.MeshLambertMaterial({ color: 0xb45309, side: THREE.DoubleSide }),
    bedBlanket: new THREE.MeshLambertMaterial({ color: 0x3b82f6 }),
    bedBlanketGreen: new THREE.MeshLambertMaterial({ color: 0x16a34a }),
    bedSheet: new THREE.MeshLambertMaterial({ color: 0xf8fafc }),
    pasarAccent: new THREE.MeshLambertMaterial({ color: 0xea580c }),
    roofTerracotta: new THREE.MeshLambertMaterial({ color: 0x991b1b, side: THREE.DoubleSide }),
    yardGrass: new THREE.MeshLambertMaterial({ color: 0x4ade80 }),
    fenceWhite: new THREE.MeshLambertMaterial({ color: 0xf1f5f9 }),
  
    // Interior Y=-500 & Landmark Pinggiran
    interiorWallCream: new THREE.MeshLambertMaterial({ color: 0xf5efe4, side: THREE.DoubleSide }),
    interiorWallCool: new THREE.MeshLambertMaterial({ color: 0xe2e8f0, side: THREE.DoubleSide }),
    interiorWallMint: new THREE.MeshLambertMaterial({ color: 0xecfdf5, side: THREE.DoubleSide }),
    interiorCeiling: new THREE.MeshLambertMaterial({ color: 0xf8fafc, side: THREE.DoubleSide }),
    sofaFabric: new THREE.MeshLambertMaterial({ color: 0x334155 }),
    sofaAccent: new THREE.MeshLambertMaterial({ color: 0x0f766e }),
    doorLeafWood: new THREE.MeshLambertMaterial({ color: 0x7c4a27 }),
    doorLeafGlass: new THREE.MeshLambertMaterial({ color: 0x93c5fd, transparent: true, opacity: 0.72 }),
    barrierRed: new THREE.MeshLambertMaterial({ color: 0xdc2626 }),
    barrierWhite: new THREE.MeshLambertMaterial({ color: 0xf8fafc }),
    checkerBlack: new THREE.MeshBasicMaterial({ color: 0x111827 }),
    checkerWhite: new THREE.MeshBasicMaterial({ color: 0xf8fafc }),
    darkSteelVault: new THREE.MeshLambertMaterial({ color: 0x334155 }),
    curtainBlue: new THREE.MeshLambertMaterial({ color: 0x7dd3fc, side: THREE.DoubleSide }),
    foliagePot: new THREE.MeshLambertMaterial({ color: 0x7c2d12 }),
    neonCooler: new THREE.MeshBasicMaterial({ color: 0x67e8f9 }),
    warmWood: new THREE.MeshLambertMaterial({ color: 0x92400e }),
    posScreenGreen: new THREE.MeshBasicMaterial({ color: 0x4ade80 }),
    brassGold: new THREE.MeshLambertMaterial({ color: 0xd97706 }),
    cellConcrete: new THREE.MeshLambertMaterial({ color: 0x64748b }),
    marbleFloor: (() => {
      const c = document.createElement('canvas');
      c.width = 256;
      c.height = 256;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#f1ede4';
      ctx.fillRect(0, 0, 256, 256);
      for (let ty = 0; ty < 2; ty++) {
        for (let tx = 0; tx < 2; tx++) {
          ctx.fillStyle = (tx + ty) % 2 === 0 ? '#f6f3ec' : '#ebe5d8';
          ctx.fillRect(tx * 128 + 3, ty * 128 + 3, 122, 122);
          ctx.strokeStyle = 'rgba(180, 168, 148, 0.32)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(tx * 128 + 14, ty * 128 + 26);
          ctx.quadraticCurveTo(tx * 128 + 64, ty * 128 + 58, tx * 128 + 114, ty * 128 + 94);
          ctx.stroke();
        }
      }
      ctx.strokeStyle = '#c8bfb0';
      ctx.lineWidth = 4;
      ctx.strokeRect(0, 0, 256, 256);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(5, 4);
      tex.anisotropy = Math.min(4, renderer?.capabilities?.getMaxAnisotropy?.() || 1);
      return new THREE.MeshLambertMaterial({ map: tex });
    })()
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
    wallBack: new THREE.BoxGeometry(9.0, 3.8, 0.34),
    wallSide: new THREE.BoxGeometry(0.34, 3.8, 6.72),
    wallFrontSeg: new THREE.BoxGeometry(3.5, 3.8, 0.34),
    wallLintel: new THREE.BoxGeometry(2.1, 1.25, 0.34),
    roofSlab: new THREE.BoxGeometry(9.6, 0.28, 8.0),
    roofGable: new THREE.ConeGeometry(6.3, 1.9, 4),
    win: new THREE.BoxGeometry(1.4, 1.2, 0.12),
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
      sky: new THREE.Color(0x0b1326),
      fog: new THREE.Color(0x0b1326),
      hemiSky: new THREE.Color(0x1e293b),
      hemiGround: new THREE.Color(0x0f172a),
      hemiInt: 0.36,
      sun: new THREE.Color(0x7aa2e3),
      sunInt: 0.24,
      cloud: new THREE.Color(0x334155)
    },
    {
      hour: 5.0,
      sky: new THREE.Color(0x192344),
      fog: new THREE.Color(0x232d52),
      hemiSky: new THREE.Color(0x475569),
      hemiGround: new THREE.Color(0x1e293b),
      hemiInt: 0.42,
      sun: new THREE.Color(0x93c5fd),
      sunInt: 0.30,
      cloud: new THREE.Color(0x64748b)
    },
    {
      hour: 6.2,
      sky: new THREE.Color(0xf6ad8a),
      fog: new THREE.Color(0xf5b89a),
      hemiSky: new THREE.Color(0xfde68a),
      hemiGround: new THREE.Color(0x4c5848),
      hemiInt: 0.64,
      sun: new THREE.Color(0xffb870),
      sunInt: 0.72,
      cloud: new THREE.Color(0xffedd5)
    },
    {
      hour: 8.5,
      sky: new THREE.Color(0x9ad3f5),
      fog: new THREE.Color(0x9ad3f5),
      hemiSky: new THREE.Color(0xeef8ff),
      hemiGround: new THREE.Color(0x5c6b57),
      hemiInt: 0.86,
      sun: new THREE.Color(0xfff4d6),
      sunInt: 1.15,
      cloud: new THREE.Color(0xffffff)
    },
    {
      hour: 12.5,
      sky: new THREE.Color(0x7cc7f2),
      fog: new THREE.Color(0x88cdf4),
      hemiSky: new THREE.Color(0xf8fcff),
      hemiGround: new THREE.Color(0x66785f),
      hemiInt: 0.94,
      sun: new THREE.Color(0xfffbeb),
      sunInt: 1.28,
      cloud: new THREE.Color(0xffffff)
    },
    {
      hour: 16.5,
      sky: new THREE.Color(0x98c9e8),
      fog: new THREE.Color(0xaed0e4),
      hemiSky: new THREE.Color(0xfef3c7),
      hemiGround: new THREE.Color(0x5c624e),
      hemiInt: 0.80,
      sun: new THREE.Color(0xffe4a0),
      sunInt: 1.02,
      cloud: new THREE.Color(0xfef9c3)
    },
    {
      hour: 17.85,
      sky: new THREE.Color(0xf38754),
      fog: new THREE.Color(0xe97c52),
      hemiSky: new THREE.Color(0xfda4af),
      hemiGround: new THREE.Color(0x3f363c),
      hemiInt: 0.58,
      sun: new THREE.Color(0xff8c42),
      sunInt: 0.72,
      cloud: new THREE.Color(0xfed7aa)
    },
    {
      hour: 19.0,
      sky: new THREE.Color(0x1f254d),
      fog: new THREE.Color(0x1c2246),
      hemiSky: new THREE.Color(0x334155),
      hemiGround: new THREE.Color(0x0f172a),
      hemiInt: 0.40,
      sun: new THREE.Color(0x7aa2e3),
      sunInt: 0.28,
      cloud: new THREE.Color(0x475569)
    },
    {
      hour: 24.0,
      sky: new THREE.Color(0x0b1326),
      fog: new THREE.Color(0x0b1326),
      hemiSky: new THREE.Color(0x1e293b),
      hemiGround: new THREE.Color(0x0f172a),
      hemiInt: 0.36,
      sun: new THREE.Color(0x7aa2e3),
      sunInt: 0.24,
      cloud: new THREE.Color(0x334155)
    }
  ];
  
  _dnSkyColor = new THREE.Color();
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
  
  CHAR_GEO = {
    shadowDisc: new THREE.CircleGeometry(0.42, 12),
    torso: new THREE.BoxGeometry(0.56, 0.68, 0.32),
    collar: new THREE.BoxGeometry(0.24, 0.14, 0.34),
    backpack: new THREE.BoxGeometry(0.38, 0.44, 0.16),
    // Detail Atasan
    flanelBandH: new THREE.BoxGeometry(0.57, 0.08, 0.33),
    flanelBandV: new THREE.BoxGeometry(0.08, 0.68, 0.33),
    flanelPlacket: new THREE.BoxGeometry(0.06, 0.62, 0.03),
    hoodBack: new THREE.BoxGeometry(0.44, 0.24, 0.20),
    hoodPocket: new THREE.BoxGeometry(0.36, 0.20, 0.05),
    hoodString: new THREE.BoxGeometry(0.03, 0.22, 0.03),
    jasVShirt: new THREE.BoxGeometry(0.22, 0.44, 0.03),
    jasTie: new THREE.BoxGeometry(0.07, 0.36, 0.04),
    jasLapel: new THREE.BoxGeometry(0.09, 0.42, 0.04),
    jasBtn: new THREE.BoxGeometry(0.04, 0.04, 0.03),
    ojolStripeH: new THREE.BoxGeometry(0.57, 0.06, 0.335),
    ojolStripeV: new THREE.BoxGeometry(0.07, 0.64, 0.335),
    gamisSkirt: new THREE.BoxGeometry(0.58, 0.50, 0.35),
    gamisDrape: new THREE.BoxGeometry(0.46, 0.36, 0.08),
    // Kepala, Rambut & Hijab
    head: new THREE.BoxGeometry(0.4, 0.4, 0.4),
    eye: new THREE.BoxGeometry(0.06, 0.06, 0.04),
    hairTop: new THREE.BoxGeometry(0.43, 0.14, 0.43),
    hairBackShort: new THREE.BoxGeometry(0.42, 0.26, 0.14),
    hairBackLong: new THREE.BoxGeometry(0.44, 0.60, 0.16),
    hairSideLong: new THREE.BoxGeometry(0.09, 0.44, 0.12),
    hijabTop: new THREE.BoxGeometry(0.46, 0.15, 0.46),
    hijabBack: new THREE.BoxGeometry(0.46, 0.44, 0.16),
    hijabSide: new THREE.BoxGeometry(0.08, 0.35, 0.44),
    hijabChin: new THREE.BoxGeometry(0.38, 0.11, 0.36),
    hijabShawl: new THREE.BoxGeometry(0.56, 0.22, 0.37),
    // Topi & Helm
    capCrown: new THREE.BoxGeometry(0.45, 0.15, 0.45),
    capBrim: new THREE.BoxGeometry(0.42, 0.04, 0.22),
    beanieRim: new THREE.BoxGeometry(0.46, 0.09, 0.46),
    beanieCrown: new THREE.BoxGeometry(0.43, 0.16, 0.43),
    beaniePom: new THREE.BoxGeometry(0.11, 0.10, 0.11),
    helmetShell: new THREE.BoxGeometry(0.50, 0.46, 0.50),
    helmetVisor: new THREE.BoxGeometry(0.44, 0.16, 0.06),
    helmetChin: new THREE.BoxGeometry(0.46, 0.11, 0.12),
    // Lengan, Kaki, Sabuk & Rok
    sleeve: new THREE.BoxGeometry(0.18, 0.46, 0.18),
    hand: new THREE.BoxGeometry(0.15, 0.14, 0.15),
    leg: new THREE.BoxGeometry(0.22, 0.56, 0.24),
    legCuff: new THREE.BoxGeometry(0.235, 0.07, 0.255),
    shoe: new THREE.BoxGeometry(0.23, 0.14, 0.30),
    waistBelt: new THREE.BoxGeometry(0.56, 0.07, 0.33),
    beltBuckle: new THREE.BoxGeometry(0.10, 0.06, 0.04),
    rokMesh: new THREE.BoxGeometry(0.56, 0.56, 0.35),
    // Properti Barang Bawaan Pekerjaan Fisik 3D
    carryBox: new THREE.BoxGeometry(0.46, 0.36, 0.42),
    carryTape: new THREE.BoxGeometry(0.47, 0.06, 0.10),
    carryTray: new THREE.BoxGeometry(0.54, 0.05, 0.38),
    carryCup: new THREE.CylinderGeometry(0.065, 0.05, 0.16, 8),
    // Aksesori Karakter Ringan (Kacamata & Tas Selempang)
    glassesFrame: new THREE.BoxGeometry(0.14, 0.09, 0.035),
    glassesBridge: new THREE.BoxGeometry(0.08, 0.024, 0.03),
    glassesLens: new THREE.BoxGeometry(0.11, 0.062, 0.02),
    slingStrap: new THREE.BoxGeometry(0.085, 0.74, 0.34),
    slingPouch: new THREE.BoxGeometry(0.24, 0.28, 0.14)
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
  updateCharacterAppearance,
  getGroundHeight
});
