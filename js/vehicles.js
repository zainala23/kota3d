// =========================================================================
// js/vehicles.js — Katalog 11 Kendaraan Smooth Blocky, Garasi Pribadi, Kunci,
// Showroom Dealer & Sinkronisasi Firebase RTDB
// =========================================================================
window.Priangan = window.Priangan || {};

let VEH_GEO = null;
let scooter = null;
let bengkelBayBikeMesh = null;
let _angkotRouteTex = null;

// Koordinat Showroom Dealer Otomotif (Tepi Jalan Raya Timur)
const SHOWROOM_POS = { x: 89.0, y: 0.14, z: -15.5, interactX: 89.0, interactZ: -7.2, interactRadius: 5.2 };

// Koordinat Garasi Kota Priangan (sebelah timur Showroom Dealer, akses langsung ke Jalan Raya Timur)
const GARAGE_POS = {
  x: 105.5,
  y: 0.14,
  z: -12.0,
  kioskX: 100.8,
  kioskZ: -8.5,
  interactRadius: 4.8,
  storeRadius: 12.0,
  vehicleStoreRadius: 16.0,
  exitSlots: [
    { x: 103.5, y: 0.14, z: -11.6, rotY: 0, label: 'Slot 1' },
    { x: 107.6, y: 0.14, z: -11.6, rotY: 0, label: 'Slot 2' },
    { x: 105.5, y: 0.14, z: -2.8, rotY: -Math.PI * 0.5, label: 'Slot 3 (Tepi Jalan)' },
    { x: 99.0, y: 0.14, z: -2.8, rotY: -Math.PI * 0.5, label: 'Slot 4 (Tepi Jalan)' }
  ]
};

// Dimensi Oriented Bounding Box (setengah lebar, setengah panjang, tinggi bodi) akurat sesuai BoxGeometry tiap tipe
const VEHICLE_OBB_SPECS = {
  bicycle:   { halfWidth: 0.34, halfLength: 0.72, bodyHeight: 1.15 },
  motor:     { halfWidth: 0.38, halfLength: 0.96, bodyHeight: 1.38 },
  bebek:     { halfWidth: 0.38, halfLength: 0.96, bodyHeight: 1.28 },
  hatchback: { halfWidth: 0.94, halfLength: 1.72, bodyHeight: 1.48 },
  sedan:     { halfWidth: 0.98, halfLength: 2.12, bodyHeight: 1.42 },
  mpv:       { halfWidth: 1.02, halfLength: 2.40, bodyHeight: 1.62 },
  suv:       { halfWidth: 1.06, halfLength: 2.26, bodyHeight: 1.92 },
  pickup:    { halfWidth: 1.00, halfLength: 2.08, bodyHeight: 1.56 },
  angkot:    { halfWidth: 0.98, halfLength: 2.08, bodyHeight: 2.08 },
  van:       { halfWidth: 1.06, halfLength: 2.52, bodyHeight: 2.14 },
  sport:     { halfWidth: 1.06, halfLength: 2.24, bodyHeight: 1.22 }
};

function getVehicleObbSpec(vehicleType) {
  return VEHICLE_OBB_SPECS[vehicleType] || VEHICLE_OBB_SPECS.sedan;
}

const displayVehicles = [];
let _dealerModalMode = 'dealer'; // 'dealer' | 'garage'

function setDealerModalMode(mode) {
  _dealerModalMode = mode === 'garage' ? 'garage' : 'dealer';
}

// Kategori filter untuk Dealer / Showroom
const VEHICLE_CATEGORIES = [
  { id: 'all', label: 'SEMUA' },
  { id: 'motor', label: 'MOTOR' },
  { id: 'mobil', label: 'MOBIL' },
  { id: 'kerja', label: 'KERJA/VAN' },
  { id: 'sport', label: 'SPORT' }
];

// Katalog 11 Kendaraan Smooth Blocky (100% Prosedural BoxGeometry)
const VEHICLE_CATALOG = [
  // --- RODA DUA & STARTER (MOTOR) ---
  {
    id: 'sepeda',
    vehicleType: 'bicycle',
    category: 'motor',
    defaultColor: '#22c55e',
    name: 'Sepeda Santai',
    price: 15000,
    rentPrice: 2000,
    speedMul: 0.62,
    accelMul: 0.72,
    maxSpeedKmh: 28,
    seats: 1,
    badge: 'Sepeda Starter',
    desc: 'Sepeda santai hemat & ringan untuk keliling Alun-Alun.'
  },
  {
    id: 'matic',
    vehicleType: 'motor',
    category: 'motor',
    defaultColor: '#dc2626',
    name: 'Motor Matic',
    price: 0,
    rentPrice: 0,
    speedMul: 1.0,
    accelMul: 1.0,
    maxSpeedKmh: 74,
    seats: 2,
    badge: 'Matic Harian',
    desc: 'Skuter matic lincah & ekonomis bawaan warga Priangan Baru.'
  },
  {
    id: 'bebek',
    vehicleType: 'bebek',
    category: 'motor',
    defaultColor: '#0284c7',
    name: 'Motor Bebek / Klasik',
    price: 68000,
    rentPrice: 8000,
    speedMul: 1.12,
    accelMul: 1.08,
    maxSpeedKmh: 82,
    seats: 2,
    badge: 'Bebek Klasik',
    desc: 'Kecepatan sedang dan nyaman buat santai keliling kota.'
  },

  // --- MOBIL HARIAN & KELUARGA (MOBIL) ---
  {
    id: 'hatchback',
    vehicleType: 'hatchback',
    category: 'mobil',
    defaultColor: '#f59e0b',
    name: 'Bintang Compact',
    price: 165000,
    rentPrice: 18000,
    speedMul: 1.18,
    accelMul: 1.12,
    maxSpeedKmh: 88,
    seats: 4,
    badge: 'Hatchback LCGC',
    desc: 'Mobil kompak kecil, lincah, dan ramah kantong untuk pemula.'
  },
  {
    id: 'sedan_retro',
    vehicleType: 'sedan',
    category: 'mobil',
    defaultColor: '#64748b',
    name: 'Priangan Retro',
    price: 245000,
    rentPrice: 26000,
    speedMul: 1.26,
    accelMul: 1.18,
    maxSpeedKmh: 94,
    seats: 4,
    badge: 'Sedan 90-an',
    desc: 'Sedan klasik kotak bergaya 90-an dengan suspensi rendah.'
  },
  {
    id: 'mpv',
    vehicleType: 'mpv',
    category: 'mobil',
    defaultColor: '#f8fafc',
    name: 'Nusantara MPV',
    price: 310000,
    rentPrice: 32000,
    speedMul: 1.22,
    accelMul: 1.06,
    maxSpeedKmh: 90,
    seats: 7,
    badge: 'MPV 7-Kursi',
    desc: 'Mobil keluarga panjang 7 penumpang cocok untuk konvoi warga.'
  },
  {
    id: 'suv',
    vehicleType: 'suv',
    category: 'mobil',
    defaultColor: '#3f6212',
    name: 'Tangkuban 4x4',
    price: 385000,
    rentPrice: 38000,
    speedMul: 1.30,
    accelMul: 1.16,
    maxSpeedKmh: 96,
    seats: 5,
    badge: 'SUV / Jeep 4x4',
    desc: 'Ground clearance tinggi & ban besar untuk segala medan Priangan.'
  },

  // --- KENDARAAN KERJA & NIAGA (KERJA/VAN) ---
  {
    id: 'pickup',
    vehicleType: 'pickup',
    category: 'kerja',
    defaultColor: '#0f766e',
    name: 'Lembang Pick-Up',
    price: 225000,
    rentPrice: 24000,
    speedMul: 1.15,
    accelMul: 1.04,
    maxSpeedKmh: 85,
    seats: 2,
    badge: 'Pick-Up Bak',
    desc: 'Bak belakang terbuka untuk RP kurir, petani, dan kargo berat.'
  },
  {
    id: 'angkot',
    vehicleType: 'angkot',
    category: 'kerja',
    defaultColor: '#16a34a',
    name: 'Angkot Priangan',
    price: 260000,
    rentPrice: 22000,
    speedMul: 1.10,
    accelMul: 0.98,
    maxSpeedKmh: 81,
    seats: 10,
    badge: 'Angkot Trayek',
    desc: 'Angkot hijau ikonik Jawa Barat lengkap dengan papan trayek atap.'
  },
  {
    id: 'van',
    vehicleType: 'van',
    category: 'kerja',
    defaultColor: '#0284c7',
    name: 'Express Van',
    price: 295000,
    rentPrice: 28000,
    speedMul: 1.16,
    accelMul: 1.02,
    maxSpeedKmh: 86,
    seats: 4,
    badge: 'Van Kargo',
    desc: 'Mobil boks tertutup tinggi andalan logistik & ekspedisi kota.'
  },

  // --- SPORT & SUPER (SPORT) ---
  {
    id: 'sport_gt',
    vehicleType: 'sport',
    category: 'sport',
    defaultColor: '#dc2626',
    name: 'Siliwangi GT',
    price: 680000,
    rentPrice: 65000,
    speedMul: 1.56,
    accelMul: 1.48,
    maxSpeedKmh: 118,
    seats: 2,
    badge: 'Sport Coupe',
    desc: 'Coupe rendah aerodinamis dengan spoiler belakang — tercepat di kota.'
  }
];

const VEHICLE_MAP = new Map(VEHICLE_CATALOG.map((v) => [v.id, v]));

// Kompatibilitas ID kendaraan lama dari save Firebase/localStorage sebelumnya
const VEHICLE_LEGACY_ALIAS = {
  vario_tour: 'bebek',
  sport_priangan: 'sport_gt',
  sedan_kota: 'sedan_retro',
  pickup_logistik: 'pickup'
};

const VEHICLE_COLOR_SWATCHES = [
  { hex: '#dc2626', label: 'Merah Priangan' },
  { hex: '#0284c7', label: 'Biru Laut' },
  { hex: '#16a34a', label: 'Hijau Angkot' },
  { hex: '#eab308', label: 'Kuning Sport' },
  { hex: '#f59e0b', label: 'Oranye Senja' },
  { hex: '#0f766e', label: 'Tosca Niaga' },
  { hex: '#3f6212', label: 'Hijau Army' },
  { hex: '#64748b', label: 'Abu Retro' },
  { hex: '#f8fafc', label: 'Putih Mutiara' },
  { hex: '#18181b', label: 'Hitam Elegan' }
];

const VEHICLE_ID_TYPE_FALLBACK = {
  sepeda: 'bicycle',
  matic: 'motor',
  bebek: 'bebek',
  hatchback: 'hatchback',
  sedan_retro: 'sedan',
  mpv: 'mpv',
  suv: 'suv',
  pickup: 'pickup',
  angkot: 'angkot',
  van: 'van',
  sport_gt: 'sport',
  // Legacy aliases
  vario_tour: 'bebek',
  sport_priangan: 'sport',
  sedan_kota: 'sedan',
  pickup_logistik: 'pickup'
};

const VEHICLE_ID_COLOR_FALLBACK = {
  sepeda: '#22c55e',
  matic: '#dc2626',
  bebek: '#0284c7',
  hatchback: '#f59e0b',
  sedan_retro: '#64748b',
  mpv: '#f8fafc',
  suv: '#3f6212',
  pickup: '#0f766e',
  angkot: '#16a34a',
  van: '#0284c7',
  sport_gt: '#dc2626',
  vario_tour: '#0284c7',
  sport_priangan: '#eab308',
  sedan_kota: '#334155',
  pickup_logistik: '#0f766e'
};

const VALID_VEHICLE_TYPES = new Set([
  'bicycle', 'motor', 'bebek', 'hatchback', 'sedan', 'mpv', 'suv', 'pickup', 'angkot', 'van', 'sport'
]);

function resolveVehicleId(rawId) {
  if (typeof rawId !== 'string') return 'matic';
  const trimmed = rawId.trim();
  if (VEHICLE_MAP.has(trimmed)) return trimmed;
  if (VEHICLE_LEGACY_ALIAS[trimmed]) return VEHICLE_LEGACY_ALIAS[trimmed];
  return 'matic';
}

function normalizeVehicleType(rawType) {
  if (typeof rawType === 'string' && VALID_VEHICLE_TYPES.has(rawType)) return rawType;
  return 'sedan';
}

function getVehicleTypeLabel(vType) {
  switch (vType) {
    case 'bicycle': return 'Sepeda';
    case 'motor': return 'Motor Matic';
    case 'bebek': return 'Motor Bebek';
    case 'hatchback': return 'Hatchback';
    case 'sedan': return 'Sedan';
    case 'mpv': return 'MPV';
    case 'suv': return 'SUV 4x4';
    case 'pickup': return 'Pick-Up';
    case 'angkot': return 'Angkot';
    case 'van': return 'Van Kargo';
    case 'sport': return 'Sport GT';
    default: return 'Mobil';
  }
}

function generatePlateNumber(seedStr = '') {
  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  let hash = 0;
  const s = `${seedStr || 'PB'}:${Date.now()}:${Math.floor(Math.random() * 9999)}`;
  for (let i = 0; i < s.length; i++) {
    hash = ((hash << 5) - hash) + s.charCodeAt(i);
    hash |= 0;
  }
  const abs = Math.abs(hash);
  const num = 1000 + (abs % 8999);
  const l1 = letters[(abs >> 3) % letters.length];
  const l2 = letters[(abs >> 7) % letters.length];
  return `D ${num} ${l1}${l2}`;
}

function normalizeVehicleMeta(rawMeta, ownedArr) {
  const out = {};
  if (rawMeta && typeof rawMeta === 'object') {
    Object.keys(rawMeta).forEach((k) => {
      const resolvedId = resolveVehicleId(k);
      const src = rawMeta[k];
      if (!src || typeof src !== 'object') return;
      const metaDef = VEHICLE_MAP.get(resolvedId) || VEHICLE_CATALOG[1];
      out[resolvedId] = {
        color: sanitizeHexColor(src.color, metaDef.defaultColor || '#dc2626'),
        plate: typeof src.plate === 'string' && src.plate.trim()
          ? src.plate.trim().toUpperCase().slice(0, 12)
          : generatePlateNumber(resolvedId),
        acquiredAt: Number(src.acquiredAt || Date.now())
      };
    });
  }
  if (Array.isArray(ownedArr)) {
    ownedArr.forEach((rawItem) => {
      const isObj = rawItem && typeof rawItem === 'object';
      const rawId = isObj ? rawItem.id || rawItem.type : rawItem;
      const id = resolveVehicleId(rawId);
      const metaDef = VEHICLE_MAP.get(id) || VEHICLE_CATALOG[1];
      if (!out[id]) {
        out[id] = {
          color: sanitizeHexColor(isObj ? rawItem.color : null, metaDef.defaultColor || '#dc2626'),
          plate: (isObj && typeof rawItem.plate === 'string' && rawItem.plate.trim())
            ? rawItem.plate.trim().toUpperCase().slice(0, 12)
            : generatePlateNumber(id),
          acquiredAt: (isObj && Number(rawItem.acquiredAt)) || Date.now()
        };
      }
    });
  }
  return out;
}

function normalizeOwnedVehicles(rawArr, activeId) {
  const set = new Set(['matic']);
  if (Array.isArray(rawArr)) {
    rawArr.forEach((v) => {
      if (typeof v === 'string' && v.trim()) {
        set.add(resolveVehicleId(v));
      } else if (v && typeof v === 'object' && (v.id || v.type)) {
        set.add(resolveVehicleId(v.id || v.type));
      }
    });
  }
  if (activeId && typeof activeId === 'string') {
    set.add(resolveVehicleId(activeId));
  }
  return Array.from(set);
}

// =========================================================================
// Helper Material Smooth Matte & Tekstur Papan Trayek Angkot (Di-cache 1x)
// =========================================================================
function createSmoothBodyMat(hexColor, roughness = 0.80, metalness = 0.10) {
  return new THREE.MeshStandardMaterial({
    color: hexColor,
    roughness,
    metalness
  });
}

function createBrakeLightMat() {
  const isNight = Boolean(window.Priangan?._isNightLightsOn);
  return new THREE.MeshStandardMaterial({
    color: isNight ? 0xef4444 : 0x991b1b,
    emissive: 0xff1e1e,
    emissiveIntensity: isNight ? 0.45 : 0.0,
    roughness: 0.35,
    metalness: 0.05
  });
}

function getAngkotRouteTexture() {
  if (_angkotRouteTex) return _angkotRouteTex;
  if (typeof document === 'undefined' || !document.createElement) return null;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 64;
  const ctx = c.getContext('2d');
  if (!ctx) return null;
  ctx.fillStyle = '#fef9c3';
  ctx.fillRect(0, 0, 256, 64);
  ctx.strokeStyle = '#15803d';
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, 250, 58);
  ctx.fillStyle = '#14532d';
  ctx.font = 'bold 26px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('CAHEUM - LEDENG', 128, 34);
  const tex = new THREE.CanvasTexture(c);
  if ('colorSpace' in tex && THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  _angkotRouteTex = tex;
  return tex;
}

function getDarkTrimMat() {
  return MAT.wheelDark || new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85, metalness: 0.05 });
}

function getGlassMat() {
  return MAT.carGlass || new THREE.MeshStandardMaterial({
    color: 0x93c5fd, transparent: true, opacity: 0.56, roughness: 0.2, metalness: 0.35
  });
}

function getChromeMat() {
  return MAT.scooterChrome || new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.24, metalness: 0.82 });
}

function getHeadlightMat() {
  return (MAT && MAT.vehicleHeadlight) ? MAT.vehicleHeadlight : (MAT.headlightGlow || new THREE.MeshBasicMaterial({ color: 0xfef9c3 }));
}

function addNightBeams(root, positions, scaleX = 1.0, scaleY = 1.0, y = 0.42, z = 3.85) {
  const nightBeams = [];
  const isLow = typeof gameSettings !== 'undefined' && gameSettings && gameSettings.quality === 'low';
  if (VEH_GEO.headlightBeam && MAT && MAT.vehicleBeam && !isLow) {
    positions.forEach((bx) => {
      const beam = new THREE.Mesh(VEH_GEO.headlightBeam, MAT.vehicleBeam);
      beam.rotation.x = -Math.PI / 2 + 0.13;
      beam.position.set(bx, y, z);
      beam.scale.set(scaleX, scaleY, 1.0);
      beam.visible = Boolean(window.Priangan?._isNightLightsOn);
      nightBeams.push(beam);
      root.add(beam);
    });
  }
  return nightBeams;
}

function createVehicleWheelPivot(tireGeo, rimGeo, x, y, z) {
  const pivot = new THREE.Group();
  pivot.position.set(x, y, z);
  const tire = new THREE.Mesh(tireGeo, getDarkTrimMat());
  tire.rotation.z = Math.PI / 2;
  const rim = new THREE.Mesh(rimGeo, getChromeMat());
  rim.rotation.z = Math.PI / 2;
  pivot.add(tire, rim);
  return pivot;
}

function setMeshBrakeState(meshData, isBraking) {
  if (!meshData || !meshData.brakeLightMat) return;
  const isNight = Boolean(window.Priangan?._isNightLightsOn);
  const braking = Boolean(isBraking);
  if (meshData._lastBrakeState === braking && meshData._lastBrakeNight === isNight) return;
  meshData._lastBrakeState = braking;
  meshData._lastBrakeNight = isNight;
  const bm = meshData.brakeLightMat;
  if (braking) {
    bm.color.setHex(0xff2b2b);
    bm.emissiveIntensity = 1.85;
  } else if (isNight) {
    bm.color.setHex(0xef4444);
    bm.emissiveIntensity = 0.48;
  } else {
    bm.color.setHex(0x991b1b);
    bm.emissiveIntensity = 0.0;
  }
}

// Helper cepat bikin kotak Smooth Blocky
function addBox(parent, w, h, d, mat, x, y, z, rx = 0, ry = 0, rz = 0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  if (rx) m.rotation.x = rx;
  if (ry) m.rotation.y = ry;
  if (rz) m.rotation.z = rz;
  parent.add(m);
  return m;
}

// =========================================================================
// Builder 3D Smooth Blocky untuk Seluruh 11 Tipe Kendaraan
// =========================================================================
function createVehicleMesh(type = 'sedan', color = '#dc2626') {
  if (!VEH_GEO) {
    initVehicleGeometries();
  }
  const vType = normalizeVehicleType(type);
  const defaultHex = VEHICLE_ID_COLOR_FALLBACK[vType] || (vType === 'motor' ? '#dc2626' : '#334155');
  const vColor = sanitizeHexColor(color, defaultHex);

  // Material smooth matte selaras dengan karakter & dunia kota Smooth Blocky
  const bodyMat = createSmoothBodyMat(vColor, vType === 'sport' ? 0.62 : 0.80, vType === 'sport' ? 0.22 : 0.08);
  const brakeLightMat = createBrakeLightMat();
  const hlMat = getHeadlightMat();
  const darkMat = getDarkTrimMat();
  const glassMat = getGlassMat();
  const chromeMat = getChromeMat();
  const seatMat = MAT.scooterSeat || darkMat;
  const trimMat = MAT.scooterTrim || chromeMat;

  const root = new THREE.Group();
  const wheels = [];
  let shadowDisc = null;
  let nightBeams = [];
  let seatZOffset = -0.10;
  let seatYOffset = 0.04;
  let driverPose = 'car';
  let collisionRadius = 1.25;
  let extraMats = [];

  if (vType === 'bicycle') {
    shadowDisc = new THREE.Mesh(VEH_GEO.motorShadow, MAT.shadowBlob);
    shadowDisc.rotation.x = -Math.PI / 2;
    shadowDisc.position.y = 0.02;
    root.add(shadowDisc);

    const fw = createVehicleWheelPivot(VEH_GEO.bikeWheel, VEH_GEO.bikeRim, 0, 0.30, 0.56);
    const rw = createVehicleWheelPivot(VEH_GEO.bikeWheel, VEH_GEO.bikeRim, 0, 0.30, -0.56);
    wheels.push(fw, rw);
    root.add(fw, rw);

    // Rangka kotak tipis gaya Smooth Blocky
    addBox(root, 0.08, 0.09, 0.78, bodyMat, 0, 0.64, 0.02, -0.12);
    addBox(root, 0.08, 0.54, 0.08, bodyMat, 0, 0.52, -0.26, 0.16);
    addBox(root, 0.08, 0.58, 0.08, bodyMat, 0, 0.55, 0.44, -0.24);
    addBox(root, 0.08, 0.08, 0.66, bodyMat, 0, 0.45, 0.06, -0.45);
    addBox(root, 0.08, 0.44, 0.08, bodyMat, 0, 0.46, -0.44, -0.42);
    // Sadle & Keranjang depan
    addBox(root, 0.22, 0.08, 0.30, seatMat, 0, 0.84, -0.32);
    addBox(root, 0.60, 0.05, 0.05, chromeMat, 0, 1.00, 0.42);
    addBox(root, 0.06, 0.20, 0.06, chromeMat, 0, 0.90, 0.42);
    const gripL = addBox(root, 0.14, 0.06, 0.06, darkMat, -0.28, 1.00, 0.42);
    const gripR = addBox(root, 0.14, 0.06, 0.06, darkMat, 0.28, 1.00, 0.42);
    void gripL; void gripR;
    const basketMat = createSmoothBodyMat('#b45309', 0.86, 0.02);
    extraMats.push(basketMat);
    addBox(root, 0.34, 0.22, 0.24, basketMat, 0, 0.84, 0.56);
    addBox(root, 0.12, 0.08, 0.06, hlMat, 0, 0.84, 0.69);
    addBox(root, 0.12, 0.07, 0.05, brakeLightMat, 0, 0.66, -0.60);
    nightBeams = addNightBeams(root, [0], 0.55, 0.65, 0.42, 1.85);
    seatZOffset = -0.26;
    seatYOffset = 0.14;
    driverPose = 'motor';
    collisionRadius = 0.62;
  } else if (vType === 'motor') {
    shadowDisc = new THREE.Mesh(VEH_GEO.motorShadow, MAT.shadowBlob);
    shadowDisc.rotation.x = -Math.PI / 2;
    shadowDisc.position.y = 0.02;
    root.add(shadowDisc);

    const fw = createVehicleWheelPivot(VEH_GEO.motorWheel, VEH_GEO.motorRim, 0, 0.28, 0.66);
    const rw = createVehicleWheelPivot(VEH_GEO.motorWheel, VEH_GEO.motorRim, 0, 0.28, -0.66);
    wheels.push(fw, rw);
    root.add(fw, rw);

    const ff = new THREE.Mesh(VEH_GEO.motorFender, bodyMat); ff.position.set(0, 0.50, 0.68); ff.rotation.x = 0.16;
    const rf = new THREE.Mesh(VEH_GEO.motorFender, bodyMat); rf.position.set(0, 0.50, -0.72); rf.rotation.x = -0.18;
    const deck = new THREE.Mesh(VEH_GEO.motorDeck, seatMat); deck.position.set(0, 0.34, 0.08);
    const body = new THREE.Mesh(VEH_GEO.motorBody, bodyMat); body.position.set(0, 0.56, -0.36);
    const seat = new THREE.Mesh(VEH_GEO.motorSeat, seatMat); seat.position.set(0, 0.78, -0.30);
    const shield = new THREE.Mesh(VEH_GEO.motorShield, bodyMat); shield.position.set(0, 0.72, 0.50); shield.rotation.x = -0.18;
    const trim = new THREE.Mesh(VEH_GEO.motorTrim, trimMat); trim.position.set(0, 0.76, 0.63); trim.rotation.x = -0.18;
    const stem = new THREE.Mesh(VEH_GEO.motorStem, chromeMat); stem.position.set(0, 1.02, 0.45);
    const hb = new THREE.Mesh(VEH_GEO.motorHandlebar, seatMat); hb.position.set(0, 1.22, 0.44);
    const mL = new THREE.Mesh(VEH_GEO.motorMirror, chromeMat); mL.position.set(-0.27, 1.35, 0.45);
    const mR = mL.clone(); mR.position.x = 0.27;
    addBox(root, 0.14, 0.07, 0.07, darkMat, -0.33, 1.22, 0.44);
    addBox(root, 0.14, 0.07, 0.07, darkMat, 0.33, 1.22, 0.44);
    addBox(root, 0.24, 0.13, 0.07, hlMat, 0, 0.90, 0.66);
    const tl = new THREE.Mesh(VEH_GEO.motorTaillight, brakeLightMat); tl.position.set(0, 0.66, -0.90);
    nightBeams = addNightBeams(root, [0], 0.90, 0.95, 0.46, 2.35);
    root.add(ff, rf, deck, body, seat, shield, trim, stem, hb, mL, mR, tl);
    seatZOffset = -0.24;
    seatYOffset = 0.12;
    driverPose = 'motor';
    collisionRadius = 0.78;
  } else if (vType === 'bebek') {
    shadowDisc = new THREE.Mesh(VEH_GEO.motorShadow, MAT.shadowBlob);
    shadowDisc.rotation.x = -Math.PI / 2;
    shadowDisc.position.y = 0.02;
    root.add(shadowDisc);

    const fw = createVehicleWheelPivot(VEH_GEO.motorWheel, VEH_GEO.motorRim, 0, 0.30, 0.70);
    const rw = createVehicleWheelPivot(VEH_GEO.motorWheel, VEH_GEO.motorRim, 0, 0.30, -0.70);
    wheels.push(fw, rw);
    root.add(fw, rw);

    // Siluet bebek klasik lebih panjang & ramping dengan sayap depan + knalpot krom
    addBox(root, 0.42, 0.28, 1.25, bodyMat, 0, 0.56, -0.22);
    addBox(root, 0.68, 0.54, 0.14, trimMat, 0, 0.64, 0.44, -0.14); // Sayap legshield klasik
    addBox(root, 0.24, 0.10, 0.46, bodyMat, 0, 0.56, 0.70, 0.12);
    addBox(root, 0.38, 0.12, 0.94, seatMat, 0, 0.76, -0.32);
    addBox(root, 0.12, 0.12, 0.88, chromeMat, 0.27, 0.38, -0.44); // Knalpot krom
    addBox(root, 0.08, 0.40, 0.08, chromeMat, 0, 1.00, 0.46);
    addBox(root, 0.68, 0.08, 0.10, bodyMat, 0, 1.18, 0.46);
    addBox(root, 0.26, 0.12, 0.08, hlMat, 0, 1.18, 0.53);
    addBox(root, 0.20, 0.10, 0.07, brakeLightMat, 0, 0.64, -0.88);
    nightBeams = addNightBeams(root, [0], 0.92, 0.95, 0.48, 2.45);
    seatZOffset = -0.22;
    seatYOffset = 0.11;
    driverPose = 'motor';
    collisionRadius = 0.80;
  } else if (vType === 'hatchback') {
    shadowDisc = new THREE.Mesh(VEH_GEO.compactShadow, MAT.shadowBlob);
    shadowDisc.rotation.x = -Math.PI / 2; shadowDisc.position.y = 0.02; root.add(shadowDisc);
    const fl = createVehicleWheelPivot(VEH_GEO.sedanWheel, VEH_GEO.sedanRim, -0.84, 0.32, 1.08);
    const fr = createVehicleWheelPivot(VEH_GEO.sedanWheel, VEH_GEO.sedanRim, 0.84, 0.32, 1.08);
    const rl = createVehicleWheelPivot(VEH_GEO.sedanWheel, VEH_GEO.sedanRim, -0.84, 0.32, -1.08);
    const rr = createVehicleWheelPivot(VEH_GEO.sedanWheel, VEH_GEO.sedanRim, 0.84, 0.32, -1.08);
    wheels.push(fl, fr, rl, rr); root.add(fl, fr, rl, rr);

    addBox(root, 1.78, 0.50, 3.35, bodyMat, 0, 0.54, 0);
    addBox(root, 1.66, 0.14, 0.95, bodyMat, 0, 0.84, 1.15);
    addBox(root, 1.56, 0.52, 1.88, glassMat, 0, 1.05, -0.34);
    addBox(root, 1.60, 0.10, 1.84, bodyMat, 0, 1.35, -0.36);
    addBox(root, 1.82, 0.16, 0.16, darkMat, 0, 0.33, 1.68);
    addBox(root, 1.82, 0.16, 0.16, darkMat, 0, 0.33, -1.68);
    addBox(root, 0.90, 0.14, 0.06, darkMat, 0, 0.56, 1.69);
    addBox(root, 0.30, 0.13, 0.06, hlMat, -0.58, 0.58, 1.69);
    addBox(root, 0.30, 0.13, 0.06, hlMat, 0.58, 0.58, 1.69);
    addBox(root, 0.32, 0.16, 0.06, brakeLightMat, -0.58, 0.62, -1.69);
    addBox(root, 0.32, 0.16, 0.06, brakeLightMat, 0.58, 0.62, -1.69);
    nightBeams = addNightBeams(root, [-0.58, 0.58], 1.05, 1.05, 0.38, 3.45);
    seatZOffset = -0.14; seatYOffset = 0.02; collisionRadius = 1.16;
  } else if (vType === 'mpv') {
    shadowDisc = new THREE.Mesh(VEH_GEO.longShadow, MAT.shadowBlob);
    shadowDisc.rotation.x = -Math.PI / 2; shadowDisc.position.y = 0.02; root.add(shadowDisc);
    const fl = createVehicleWheelPivot(VEH_GEO.sedanWheel, VEH_GEO.sedanRim, -0.92, 0.35, 1.50);
    const fr = createVehicleWheelPivot(VEH_GEO.sedanWheel, VEH_GEO.sedanRim, 0.92, 0.35, 1.50);
    const rl = createVehicleWheelPivot(VEH_GEO.sedanWheel, VEH_GEO.sedanRim, -0.92, 0.35, -1.50);
    const rr = createVehicleWheelPivot(VEH_GEO.sedanWheel, VEH_GEO.sedanRim, 0.92, 0.35, -1.50);
    wheels.push(fl, fr, rl, rr); root.add(fl, fr, rl, rr);

    // MPV panjang 7-kursi dengan atap tinggi rata
    addBox(root, 1.96, 0.58, 4.65, bodyMat, 0, 0.58, 0);
    addBox(root, 1.84, 0.16, 1.06, bodyMat, 0, 0.92, 1.72);
    addBox(root, 1.76, 0.58, 3.05, glassMat, 0, 1.15, -0.45);
    addBox(root, 1.80, 0.11, 3.02, bodyMat, 0, 1.48, -0.46);
    addBox(root, 1.98, 0.18, 0.18, darkMat, 0, 0.34, 2.34);
    addBox(root, 1.98, 0.18, 0.18, darkMat, 0, 0.34, -2.34);
    addBox(root, 1.06, 0.18, 0.06, chromeMat, 0, 0.62, 2.34);
    addBox(root, 0.34, 0.14, 0.06, hlMat, -0.68, 0.64, 2.34);
    addBox(root, 0.34, 0.14, 0.06, hlMat, 0.68, 0.64, 2.34);
    addBox(root, 0.34, 0.22, 0.06, brakeLightMat, -0.68, 0.68, -2.34);
    addBox(root, 0.34, 0.22, 0.06, brakeLightMat, 0.68, 0.68, -2.34);
    addBox(root, 0.12, 0.08, 0.12, darkMat, -1.02, 1.02, 1.00);
    addBox(root, 0.12, 0.08, 0.12, darkMat, 1.02, 1.02, 1.00);
    nightBeams = addNightBeams(root, [-0.68, 0.68], 1.12, 1.12, 0.42, 4.15);
    seatZOffset = 0.28; seatYOffset = 0.08; collisionRadius = 1.38;
  } else if (vType === 'suv') {
    shadowDisc = new THREE.Mesh(VEH_GEO.carShadow, MAT.shadowBlob);
    shadowDisc.rotation.x = -Math.PI / 2; shadowDisc.position.y = 0.02; root.add(shadowDisc);
    const fl = createVehicleWheelPivot(VEH_GEO.suvWheel, VEH_GEO.suvRim, -1.00, 0.46, 1.36);
    const fr = createVehicleWheelPivot(VEH_GEO.suvWheel, VEH_GEO.suvRim, 1.00, 0.46, 1.36);
    const rl = createVehicleWheelPivot(VEH_GEO.suvWheel, VEH_GEO.suvRim, -1.00, 0.46, -1.36);
    const rr = createVehicleWheelPivot(VEH_GEO.suvWheel, VEH_GEO.suvRim, 1.00, 0.46, -1.36);
    wheels.push(fl, fr, rl, rr); root.add(fl, fr, rl, rr);

    // SUV 4x4 tinggi dengan ban serep di pintu belakang & roof rack
    addBox(root, 2.04, 0.62, 4.28, bodyMat, 0, 0.78, 0);
    addBox(root, 1.88, 0.18, 1.30, bodyMat, 0, 1.15, 1.38);
    addBox(root, 1.84, 0.58, 2.38, glassMat, 0, 1.38, -0.58);
    addBox(root, 1.88, 0.12, 2.36, bodyMat, 0, 1.72, -0.60);
    addBox(root, 1.56, 0.06, 1.85, darkMat, 0, 1.81, -0.62); // Roof rack
    addBox(root, 2.08, 0.22, 0.22, darkMat, 0, 0.48, 2.16);
    addBox(root, 2.08, 0.22, 0.22, darkMat, 0, 0.48, -2.16);
    // Ban serep kotak-silinder di belakang
    const spare = new THREE.Mesh(VEH_GEO.suvWheel, darkMat);
    spare.rotation.x = Math.PI / 2;
    spare.position.set(0, 1.06, -2.24);
    root.add(spare);
    addBox(root, 1.10, 0.22, 0.06, darkMat, 0, 0.80, 2.15);
    addBox(root, 0.30, 0.18, 0.06, hlMat, -0.72, 0.82, 2.15);
    addBox(root, 0.30, 0.18, 0.06, hlMat, 0.72, 0.82, 2.15);
    addBox(root, 0.28, 0.22, 0.06, brakeLightMat, -0.76, 0.86, -2.15);
    addBox(root, 0.28, 0.22, 0.06, brakeLightMat, 0.76, 0.86, -2.15);
    nightBeams = addNightBeams(root, [-0.72, 0.72], 1.18, 1.18, 0.48, 4.0);
    seatZOffset = 0.04; seatYOffset = 0.24; collisionRadius = 1.35;
  } else if (vType === 'pickup') {
    shadowDisc = new THREE.Mesh(VEH_GEO.carShadow, MAT.shadowBlob);
    shadowDisc.rotation.x = -Math.PI / 2; shadowDisc.position.y = 0.02; root.add(shadowDisc);
    const fl = createVehicleWheelPivot(VEH_GEO.pickupWheel, VEH_GEO.pickupRim, -0.94, 0.40, 1.30);
    const fr = createVehicleWheelPivot(VEH_GEO.pickupWheel, VEH_GEO.pickupRim, 0.94, 0.40, 1.30);
    const rl = createVehicleWheelPivot(VEH_GEO.pickupWheel, VEH_GEO.pickupRim, -0.94, 0.40, -1.28);
    const rr = createVehicleWheelPivot(VEH_GEO.pickupWheel, VEH_GEO.pickupRim, 0.94, 0.40, -1.28);
    wheels.push(fl, fr, rl, rr); root.add(fl, fr, rl, rr);

    const cabBody = new THREE.Mesh(VEH_GEO.pickupCabBody, bodyMat); cabBody.position.set(0, 0.64, 1.20);
    const cabGlass = new THREE.Mesh(VEH_GEO.pickupCabGlass, glassMat); cabGlass.position.set(0, 1.15, 1.06);
    const cabRoof = new THREE.Mesh(VEH_GEO.pickupCabRoof, bodyMat); cabRoof.position.set(0, 1.44, 1.06);
    const frontBumper = new THREE.Mesh(VEH_GEO.pickupBumper, darkMat); frontBumper.position.set(0, 0.39, 2.02);
    const grill = new THREE.Mesh(VEH_GEO.pickupGrill, darkMat); grill.position.set(0, 0.64, 2.01);
    const mirrorL = new THREE.Mesh(VEH_GEO.sedanMirror, darkMat); mirrorL.position.set(-0.98, 0.98, 1.36);
    const mirrorR = mirrorL.clone(); mirrorR.position.x = 0.98;
    const bedFloor = new THREE.Mesh(VEH_GEO.pickupBedFloor, bodyMat); bedFloor.position.set(0, 0.48, -0.80);
    const bedLiner = new THREE.Mesh(VEH_GEO.pickupBedLiner, darkMat); bedLiner.position.set(0, 0.58, -0.80);
    const bedWallL = new THREE.Mesh(VEH_GEO.pickupBedWallSide, bodyMat); bedWallL.position.set(-0.885, 0.75, -0.80);
    const bedWallR = bedWallL.clone(); bedWallR.position.x = 0.885;
    const bedTailgate = new THREE.Mesh(VEH_GEO.pickupBedWallBack, bodyMat); bedTailgate.position.set(0, 0.75, -1.945);
    const rearBumper = new THREE.Mesh(VEH_GEO.pickupBumper, darkMat); rearBumper.position.set(0, 0.39, -2.01);
    const hlL = new THREE.Mesh(VEH_GEO.pickupHeadlight, hlMat); hlL.position.set(-0.66, 0.66, 2.01);
    const hlR = hlL.clone(); hlR.position.x = 0.66;
    const tlL = new THREE.Mesh(VEH_GEO.pickupTaillight, brakeLightMat); tlL.position.set(-0.74, 0.68, -2.01);
    const tlR = tlL.clone(); tlR.position.x = 0.74;
    nightBeams = addNightBeams(root, [-0.66, 0.66], 1.15, 1.15, 0.44, 3.85);
    root.add(cabBody, cabGlass, cabRoof, frontBumper, grill, mirrorL, mirrorR, bedFloor, bedLiner, bedWallL, bedWallR, bedTailgate, rearBumper, hlL, hlR, tlL, tlR);
    seatZOffset = 1.04; seatYOffset = 0.04; collisionRadius = 1.25;
  } else if (vType === 'angkot') {
    shadowDisc = new THREE.Mesh(VEH_GEO.carShadow, MAT.shadowBlob);
    shadowDisc.rotation.x = -Math.PI / 2; shadowDisc.position.y = 0.02; root.add(shadowDisc);
    const fl = createVehicleWheelPivot(VEH_GEO.sedanWheel, VEH_GEO.sedanRim, -0.86, 0.34, 1.32);
    const fr = createVehicleWheelPivot(VEH_GEO.sedanWheel, VEH_GEO.sedanRim, 0.86, 0.34, 1.32);
    const rl = createVehicleWheelPivot(VEH_GEO.sedanWheel, VEH_GEO.sedanRim, -0.86, 0.34, -1.25);
    const rr = createVehicleWheelPivot(VEH_GEO.sedanWheel, VEH_GEO.sedanRim, 0.86, 0.34, -1.25);
    wheels.push(fl, fr, rl, rr); root.add(fl, fr, rl, rr);

    // Bodi kotak khas Angkot Priangan dengan garis strip kuning & papan trayek di atap
    const stripeMat = createSmoothBodyMat('#facc15', 0.82, 0.05);
    extraMats.push(stripeMat);
    addBox(root, 1.88, 0.72, 4.00, bodyMat, 0, 0.68, 0);
    addBox(root, 1.92, 0.14, 4.04, stripeMat, 0, 0.78, 0); // Strip kuning khas angkot
    addBox(root, 1.78, 0.62, 3.65, glassMat, 0, 1.32, -0.05);
    addBox(root, 1.84, 0.12, 3.85, bodyMat, 0, 1.68, -0.02);
    // Papan Trayek Atap (CanvasTexture)
    const routeTex = getAngkotRouteTexture();
    const signMat = routeTex
      ? new THREE.MeshStandardMaterial({ map: routeTex, roughness: 0.65, metalness: 0.05 })
      : createSmoothBodyMat('#fef08a', 0.75, 0.02);
    extraMats.push(signMat);
    addBox(root, 1.24, 0.28, 0.12, signMat, 0, 1.88, 1.35);
    addBox(root, 1.92, 0.18, 0.18, darkMat, 0, 0.34, 2.02);
    addBox(root, 1.92, 0.18, 0.18, darkMat, 0, 0.34, -2.02);
    addBox(root, 0.30, 0.15, 0.06, hlMat, -0.62, 0.62, 2.02);
    addBox(root, 0.30, 0.15, 0.06, hlMat, 0.62, 0.62, 2.02);
    addBox(root, 0.28, 0.18, 0.06, brakeLightMat, -0.66, 0.66, -2.02);
    addBox(root, 0.28, 0.18, 0.06, brakeLightMat, 0.66, 0.66, -2.02);
    nightBeams = addNightBeams(root, [-0.62, 0.62], 1.08, 1.08, 0.42, 3.85);
    seatZOffset = 0.86; seatYOffset = 0.10; collisionRadius = 1.28;
  } else if (vType === 'van') {
    shadowDisc = new THREE.Mesh(VEH_GEO.longShadow, MAT.shadowBlob);
    shadowDisc.rotation.x = -Math.PI / 2; shadowDisc.position.y = 0.02; root.add(shadowDisc);
    const fl = createVehicleWheelPivot(VEH_GEO.pickupWheel, VEH_GEO.pickupRim, -0.96, 0.38, 1.48);
    const fr = createVehicleWheelPivot(VEH_GEO.pickupWheel, VEH_GEO.pickupRim, 0.96, 0.38, 1.48);
    const rl = createVehicleWheelPivot(VEH_GEO.pickupWheel, VEH_GEO.pickupRim, -0.96, 0.38, -1.45);
    const rr = createVehicleWheelPivot(VEH_GEO.pickupWheel, VEH_GEO.pickupRim, 0.96, 0.38, -1.45);
    wheels.push(fl, fr, rl, rr); root.add(fl, fr, rl, rr);

    // Kabin depan + boks kargo kotak tinggi tertutup
    const boxMat = createSmoothBodyMat('#f1f5f9', 0.84, 0.06);
    extraMats.push(boxMat);
    addBox(root, 2.00, 0.62, 1.72, bodyMat, 0, 0.66, 1.45);
    addBox(root, 1.84, 0.56, 1.18, glassMat, 0, 1.24, 1.28);
    addBox(root, 1.88, 0.12, 1.22, bodyMat, 0, 1.56, 1.28);
    // Boks Kargo Belakang
    addBox(root, 2.04, 1.66, 3.05, boxMat, 0, 1.22, -0.94);
    addBox(root, 2.08, 0.14, 3.08, bodyMat, 0, 0.92, -0.94);
    addBox(root, 2.06, 0.20, 0.20, darkMat, 0, 0.36, 2.34);
    addBox(root, 2.06, 0.20, 0.20, darkMat, 0, 0.36, -2.48);
    addBox(root, 0.32, 0.16, 0.06, hlMat, -0.68, 0.66, 2.34);
    addBox(root, 0.32, 0.16, 0.06, hlMat, 0.68, 0.66, 2.34);
    addBox(root, 0.28, 0.24, 0.06, brakeLightMat, -0.78, 0.72, -2.48);
    addBox(root, 0.28, 0.24, 0.06, brakeLightMat, 0.78, 0.72, -2.48);
    nightBeams = addNightBeams(root, [-0.68, 0.68], 1.15, 1.15, 0.44, 4.10);
    seatZOffset = 1.22; seatYOffset = 0.08; collisionRadius = 1.42;
  } else if (vType === 'sport') {
    shadowDisc = new THREE.Mesh(VEH_GEO.carShadow, MAT.shadowBlob);
    shadowDisc.rotation.x = -Math.PI / 2; shadowDisc.position.y = 0.02; root.add(shadowDisc);
    const fl = createVehicleWheelPivot(VEH_GEO.sportWheel, VEH_GEO.sportRim, -0.94, 0.32, 1.32);
    const fr = createVehicleWheelPivot(VEH_GEO.sportWheel, VEH_GEO.sportRim, 0.94, 0.32, 1.32);
    const rl = createVehicleWheelPivot(VEH_GEO.sportWheel, VEH_GEO.sportRim, -0.94, 0.32, -1.32);
    const rr = createVehicleWheelPivot(VEH_GEO.sportWheel, VEH_GEO.sportRim, 0.94, 0.32, -1.32);
    wheels.push(fl, fr, rl, rr); root.add(fl, fr, rl, rr);

    // Coupe aerodinamis rendah + side skirt + spoiler belakang besar
    addBox(root, 2.04, 0.38, 4.35, bodyMat, 0, 0.44, 0);
    addBox(root, 1.88, 0.12, 1.48, bodyMat, 0, 0.67, 1.34, 0.04);
    addBox(root, 1.62, 0.38, 1.62, glassMat, 0, 0.85, -0.18);
    addBox(root, 1.64, 0.08, 1.28, bodyMat, 0, 1.07, -0.24);
    // Diffuser / Side skirt & Wing Spoiler
    addBox(root, 2.08, 0.12, 0.24, darkMat, 0, 0.24, 2.12);
    addBox(root, 2.08, 0.14, 0.22, darkMat, 0, 0.26, -2.12);
    addBox(root, 0.10, 0.30, 0.18, darkMat, -0.68, 0.78, -1.94);
    addBox(root, 0.10, 0.30, 0.18, darkMat, 0.68, 0.78, -1.94);
    addBox(root, 1.94, 0.08, 0.38, darkMat, 0, 0.96, -1.98, 0.08);
    // Lampu LED pipih
    addBox(root, 0.42, 0.09, 0.06, hlMat, -0.66, 0.48, 2.19);
    addBox(root, 0.42, 0.09, 0.06, hlMat, 0.66, 0.48, 2.19);
    addBox(root, 0.56, 0.09, 0.06, brakeLightMat, -0.58, 0.52, -2.19);
    addBox(root, 0.56, 0.09, 0.06, brakeLightMat, 0.58, 0.52, -2.19);
    nightBeams = addNightBeams(root, [-0.66, 0.66], 1.18, 1.18, 0.34, 4.10);
    seatZOffset = -0.18; seatYOffset = -0.14; collisionRadius = 1.28;
  } else {
    // Default: 'sedan' (Priangan Retro kotak 90-an)
    shadowDisc = new THREE.Mesh(VEH_GEO.carShadow, MAT.shadowBlob);
    shadowDisc.rotation.x = -Math.PI / 2; shadowDisc.position.y = 0.02; root.add(shadowDisc);
    const fl = createVehicleWheelPivot(VEH_GEO.sedanWheel, VEH_GEO.sedanRim, -0.88, 0.34, 1.28);
    const fr = createVehicleWheelPivot(VEH_GEO.sedanWheel, VEH_GEO.sedanRim, 0.88, 0.34, 1.28);
    const rl = createVehicleWheelPivot(VEH_GEO.sedanWheel, VEH_GEO.sedanRim, -0.88, 0.34, -1.28);
    const rr = createVehicleWheelPivot(VEH_GEO.sedanWheel, VEH_GEO.sedanRim, 0.88, 0.34, -1.28);
    wheels.push(fl, fr, rl, rr); root.add(fl, fr, rl, rr);

    const chassis = new THREE.Mesh(VEH_GEO.sedanChassis, bodyMat); chassis.position.set(0, 0.55, 0);
    const hoodStep = new THREE.Mesh(VEH_GEO.sedanHoodStep, bodyMat); hoodStep.position.set(0, 0.82, 1.42);
    const trunkStep = new THREE.Mesh(VEH_GEO.sedanTrunkStep, bodyMat); trunkStep.position.set(0, 0.81, -1.52);
    const frontBumper = new THREE.Mesh(VEH_GEO.sedanBumper, darkMat); frontBumper.position.set(0, 0.33, 2.06);
    const rearBumper = new THREE.Mesh(VEH_GEO.sedanBumper, darkMat); rearBumper.position.set(0, 0.33, -2.06);
    const grill = new THREE.Mesh(VEH_GEO.sedanGrill, darkMat); grill.position.set(0, 0.56, 2.06);
    const cabinGlass = new THREE.Mesh(VEH_GEO.sedanCabinGlass, glassMat); cabinGlass.position.set(0, 1.03, -0.08);
    const cabinRoof = new THREE.Mesh(VEH_GEO.sedanCabinRoof, bodyMat); cabinRoof.position.set(0, 1.30, -0.10);
    const mirrorL = new THREE.Mesh(VEH_GEO.sedanMirror, darkMat); mirrorL.position.set(-0.96, 0.88, 0.62);
    const mirrorR = mirrorL.clone(); mirrorR.position.x = 0.96;
    const hlL = new THREE.Mesh(VEH_GEO.sedanHeadlight, hlMat); hlL.position.set(-0.64, 0.58, 2.06);
    const hlR = hlL.clone(); hlR.position.x = 0.64;
    const tlL = new THREE.Mesh(VEH_GEO.sedanTaillight, brakeLightMat); tlL.position.set(-0.64, 0.58, -2.06);
    const tlR = tlL.clone(); tlR.position.x = 0.64;
    nightBeams = addNightBeams(root, [-0.64, 0.64], 1.12, 1.12, 0.38, 3.85);
    root.add(chassis, hoodStep, trunkStep, frontBumper, rearBumper, grill, cabinGlass, cabinRoof, mirrorL, mirrorR, hlL, hlR, tlL, tlR);
    seatZOffset = -0.08; seatYOffset = 0.04; collisionRadius = 1.25;
  }

  const isClosedRoof = driverPose === 'car';
  const obbSpec = getVehicleObbSpec(vType);

  return {
    root,
    bodyMat,
    brakeLightMat,
    extraMats,
    vehicleType: vType,
    color: vColor,
    wheels,
    frontWheel: wheels[0] || null,
    rearWheel: wheels[wheels.length - 1] || null,
    shadowDisc,
    nightBeams,
    seatZOffset,
    seatYOffset,
    driverPose,
    isClosedRoof,
    collisionRadius,
    halfWidth: obbSpec.halfWidth,
    halfLength: obbSpec.halfLength,
    bodyHeight: obbSpec.bodyHeight,
    _lastBrakeState: false,
    _lastBrakeNight: Boolean(window.Priangan?._isNightLightsOn),
    _lastLightsOn: Boolean(window.Priangan?._isNightLightsOn)
  };
}

let _localHeadlightsManual = null; // null = otomatis siang/malam, true = ON paksa, false = OFF paksa
let _isHandbrakeActive = false;
let _lastHornMs = 0;
let _hornAudioCtx = null;
const driveTouchState = { left: false, right: false, gas: false, brake: false, handbrake: false };

function areLocalHeadlightsOn() {
  if (_localHeadlightsManual !== null) return Boolean(_localHeadlightsManual);
  return Boolean(window.Priangan?._isNightLightsOn);
}

function applyMeshHeadlights(meshData, isOn) {
  if (!meshData) return;
  const isLow = typeof gameSettings !== 'undefined' && gameSettings && gameSettings.quality === 'low';
  const showBeams = Boolean(isOn) && !isLow;
  if (Array.isArray(meshData.nightBeams)) {
    for (let i = 0; i < meshData.nightBeams.length; i++) {
      meshData.nightBeams[i].visible = showBeams;
    }
  }
  meshData._lastLightsOn = Boolean(isOn);
}

function updateVehicleNightLights(isLightsOn) {
  const localOn = _localHeadlightsManual !== null ? Boolean(_localHeadlightsManual) : Boolean(isLightsOn);
  applyMeshHeadlights(scooter, localOn);
  if (scooter) setMeshBrakeState(scooter, Boolean(scooter._lastBrakeState));
  applyMeshHeadlights(bengkelBayBikeMesh, Boolean(isLightsOn));
  if (bengkelBayBikeMesh) setMeshBrakeState(bengkelBayBikeMesh, Boolean(bengkelBayBikeMesh._lastBrakeState));
  remoteVehicles.forEach((rv) => {
    const rOn = typeof rv.lightsOn === 'boolean' ? rv.lightsOn : Boolean(isLightsOn);
    applyMeshHeadlights(rv?.meshData, rOn);
    if (rv?.meshData) setMeshBrakeState(rv.meshData, Boolean(rv.meshData._lastBrakeState));
  });
}

function toggleLocalHeadlights() {
  const next = !areLocalHeadlightsOn();
  _localHeadlightsManual = next;
  applyMeshHeadlights(scooter, next);
  if (scooter) setMeshBrakeState(scooter, Boolean(_isLocalBraking || _isHandbrakeActive));
  if (typeof syncVehicleNodeToFirebase === 'function') syncVehicleNodeToFirebase(true);
  if (typeof updateDrivingHudPanel === 'function') updateDrivingHudPanel();
  if (typeof showToast === 'function') {
    showToast(next ? '💡 Lampu depan dinyalakan.' : 'Lampu depan dimatikan.');
  }
  return next;
}

function playVehicleHorn() {
  if (window.PrianganAudio && typeof window.PrianganAudio.playHorn === 'function') {
    return window.PrianganAudio.playHorn(scooter?.vehicleType, scooter?.driverPose);
  }
  const nowMs = Date.now();
  if (nowMs - _lastHornMs < 280) return false;
  _lastHornMs = nowMs;
  try {
    const AudioCtx = (typeof window !== 'undefined') && (window.AudioContext || window.webkitAudioContext);
    if (!AudioCtx) return true;
    if (!_hornAudioCtx) _hornAudioCtx = new AudioCtx();
    if (_hornAudioCtx.state === 'suspended') _hornAudioCtx.resume().catch(() => {});
    const ctx = _hornAudioCtx;
    const t0 = ctx.currentTime;
    const isCar = Boolean(scooter && scooter.driverPose === 'car');
    const freqs = isCar ? [392, 494] : (scooter?.vehicleType === 'bicycle' ? [880] : [587, 740]);
    freqs.forEach((freq) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = isCar ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.001, t0);
      gain.gain.exponentialRampToValueAtTime(isCar ? 0.08 : 0.09, t0 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.24);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.26);
    });
    return true;
  } catch {
    return false;
  }
}

function resetDriveTouchState() {
  driveTouchState.left = false;
  driveTouchState.right = false;
  driveTouchState.gas = false;
  driveTouchState.brake = false;
  driveTouchState.handbrake = false;
}

function setDriveTouchControl(action, pressed) {
  if (!(action in driveTouchState)) return;
  driveTouchState[action] = Boolean(pressed);
}

function applyDrivingBodyState(drivingNow) {
  if (typeof document !== 'undefined' && document.body && document.body.classList) {
    document.body.classList.toggle('is-driving', Boolean(drivingNow));
  }
  const hudPanel = typeof document !== 'undefined' ? document.getElementById('driving-hud-panel') : null;
  if (hudPanel) hudPanel.classList.toggle('is-visible', Boolean(drivingNow));
  if (drivingNow && typeof setEmotePickerOpen === 'function') {
    setEmotePickerOpen(false);
  }
}

function updateDrivingHudPanel() {
  if (typeof document === 'undefined') return;
  const panel = document.getElementById('driving-hud-panel');
  if (!panel || !isDriving || !scooter) return;
  const activeVeh = getActiveVehicleMeta();
  const kmh = Math.round(Math.abs(scooterSpeed) * 3.2);
  const kmhEl = document.getElementById('drv-speed-val');
  const nameEl = document.getElementById('drv-veh-name');
  const lampEl = document.getElementById('drv-ind-light');
  const brakeEl = document.getElementById('drv-ind-brake');
  const handEl = document.getElementById('drv-ind-hand');
  const lockEl = document.getElementById('drv-ind-lock');
  const camEl = document.getElementById('drv-ind-cam');
  const lightBtn = document.getElementById('mdrv-btn-light');
  const lightsOn = areLocalHeadlightsOn();
  const brakeOn = Boolean(_isLocalBraking);
  const handOn = Boolean(_isHandbrakeActive);
  const locked = Boolean(rpState.vehicleLocked);

  if (kmhEl) kmhEl.textContent = String(kmh);
  if (nameEl) nameEl.textContent = `${activeVeh.name} · ${rpState.vehiclePlate || getVehicleTypeLabel(scooter.vehicleType)}`;
  if (camEl && typeof window.getDriveCameraModeLabel === 'function') camEl.textContent = window.getDriveCameraModeLabel();
  if (lampEl) lampEl.classList.toggle('is-on', lightsOn);
  if (brakeEl) brakeEl.classList.toggle('is-on', brakeOn);
  if (handEl) handEl.classList.toggle('is-on', handOn);
  if (lockEl) {
    lockEl.classList.toggle('is-on', locked);
    lockEl.textContent = locked ? '🔒' : '🔓';
  }
  if (lightBtn) lightBtn.classList.toggle('is-active', lightsOn);
}

function disposeVehicleMesh(meshData) {
  if (!meshData) return;
  if (meshData.root && meshData.root.parent) {
    meshData.root.parent.remove(meshData.root);
  }
  if (meshData.bodyMat && typeof meshData.bodyMat.dispose === 'function') {
    meshData.bodyMat.dispose();
  }
  if (meshData.brakeLightMat && typeof meshData.brakeLightMat.dispose === 'function') {
    meshData.brakeLightMat.dispose();
  }
  if (Array.isArray(meshData.extraMats)) {
    meshData.extraMats.forEach((m) => {
      if (m && typeof m.dispose === 'function') m.dispose();
    });
  }
}

const remoteVehicles = new Map();

function resolveVehicleTypeAndColor(data) {
  const d = data || {};
  const rawVid = typeof d.vehicleId === 'string' && d.vehicleId
    ? d.vehicleId
    : (typeof d.activeVehicleId === 'string' ? d.activeVehicleId : '');
  const vid = rawVid ? resolveVehicleId(rawVid) : '';
  const rawType = d.vehicleType || (vid ? VEHICLE_ID_TYPE_FALLBACK[vid] : null) || 'sedan';
  const vehicleType = normalizeVehicleType(rawType);
  const fallbackColor = (vid && VEHICLE_ID_COLOR_FALLBACK[vid]) || VEHICLE_ID_COLOR_FALLBACK[vehicleType] || '#334155';
  const color = sanitizeHexColor(d.color || d.vehicleColor, fallbackColor);
  return { vehicleType, color };
}

function syncRemoteVehicleEntry(uid, data, fromVehicleNode = false) {
  if (!uid || !data || !scene) return null;
  const resolved = resolveVehicleTypeAndColor(data);
  let rv = remoteVehicles.get(uid);
  if (rv && (rv.vehicleType !== resolved.vehicleType || rv.color !== resolved.color)) {
    const prevVisible = Boolean(rv.meshData?.root?.visible);
    const prevPos = rv.meshData?.root?.position ? rv.meshData.root.position.clone() : null;
    const prevRotY = rv.meshData?.root?.rotation ? rv.meshData.root.rotation.y : 0;
    disposeVehicleMesh(rv.meshData);
    const nextMesh = createVehicleMesh(resolved.vehicleType, resolved.color);
    if (prevPos) nextMesh.root.position.copy(prevPos);
    nextMesh.root.rotation.y = prevRotY;
    nextMesh.root.visible = prevVisible;
    scene.add(nextMesh.root);
    rv.meshData = nextMesh;
    rv.vehicleType = resolved.vehicleType;
    rv.color = resolved.color;
  } else if (!rv) {
    const meshData = createVehicleMesh(resolved.vehicleType, resolved.color);
    const sx = Number.isFinite(data.vehicleX) ? data.vehicleX : (Number.isFinite(data.x) ? data.x : -3.6);
    const sy = Number.isFinite(data.vehicleY) ? data.vehicleY : (Number.isFinite(data.y) ? data.y : 0.14);
    const sz = Number.isFinite(data.vehicleZ) ? data.vehicleZ : (Number.isFinite(data.z) ? data.z : 18.6);
    const sRotY = Number.isFinite(data.vehicleRotY) ? data.vehicleRotY : (Number.isFinite(data.rotY) ? data.rotY : 0);
    meshData.root.position.set(sx, sy, sz);
    meshData.root.rotation.y = sRotY;
    meshData.root.visible = false;
    scene.add(meshData.root);
    rv = {
      uid,
      ownerId: typeof data.ownerId === 'string' ? data.ownerId : uid,
      meshData,
      vehicleType: resolved.vehicleType,
      color: resolved.color,
      targetPos: new THREE.Vector3(sx, sy, sz),
      targetRotY: sRotY,
      isDriving: Boolean(data.isDriving),
      isLocked: Boolean(data.isLocked),
      isStored: Boolean(data.isStored),
      isBraking: Boolean(data.isBraking),
      plate: typeof data.plate === 'string' ? data.plate : '',
      interiorKey: typeof data.interiorKey === 'string' ? data.interiorKey : '',
      hasVehicleNode: Boolean(fromVehicleNode)
    };
    remoteVehicles.set(uid, rv);
  }

  if (fromVehicleNode) rv.hasVehicleNode = true;
  if (typeof data.ownerId === 'string') rv.ownerId = data.ownerId;
  if (typeof data.isDriving === 'boolean') rv.isDriving = data.isDriving;
  if (typeof data.isLocked === 'boolean') rv.isLocked = data.isLocked;
  if (typeof data.isStored === 'boolean') rv.isStored = data.isStored;
  if (typeof data.isBraking === 'boolean') {
    rv.isBraking = data.isBraking;
    setMeshBrakeState(rv.meshData, rv.isBraking);
  }
  if (typeof data.lightsOn === 'boolean') {
    rv.lightsOn = data.lightsOn;
    applyMeshHeadlights(rv.meshData, rv.lightsOn);
  }
  if (typeof data.plate === 'string') rv.plate = data.plate;
  if (typeof data.interiorKey === 'string') rv.interiorKey = data.interiorKey;

  const tx = Number.isFinite(data.vehicleX) ? data.vehicleX : (fromVehicleNode && Number.isFinite(data.x) ? data.x : null);
  const ty = Number.isFinite(data.vehicleY) ? data.vehicleY : (fromVehicleNode && Number.isFinite(data.y) ? data.y : null);
  const tz = Number.isFinite(data.vehicleZ) ? data.vehicleZ : (fromVehicleNode && Number.isFinite(data.z) ? data.z : null);
  if (tx !== null && ty !== null && tz !== null) {
    rv.targetPos.set(tx, ty, tz);
  }
  const trot = Number.isFinite(data.vehicleRotY) ? data.vehicleRotY : (fromVehicleNode && Number.isFinite(data.rotY) ? data.rotY : null);
  if (trot !== null) rv.targetRotY = trot;
  return rv;
}

function removeRemoteVehicle(uid) {
  const rv = remoteVehicles.get(uid);
  if (!rv) return;
  disposeVehicleMesh(rv.meshData);
  remoteVehicles.delete(uid);
}

function canMountRemoteVehicle(rv) {
  if (!rv) return false;
  if (rv.isStored) return false;
  const ownerId = rv.ownerId || rv.uid;
  const me = typeof myPlayerId !== 'undefined' ? myPlayerId : '';
  if (ownerId && me && ownerId === me) return true;
  if (rv.isLocked) return false;
  return true;
}

function getActiveVehicleMeta() {
  const hasValidRental = rpState.rentedVehicleId && Number(rpState.rentedVehicleUntil || 0) > Date.now() && VEHICLE_MAP.has(resolveVehicleId(rpState.rentedVehicleId));
  const rawActive = hasValidRental && rpState.activeVehicleId === rpState.rentedVehicleId
    ? rpState.rentedVehicleId
    : rpState.activeVehicleId;
  const activeId = resolveVehicleId(rawActive);
  return VEHICLE_MAP.get(activeId) || VEHICLE_CATALOG[1];
}

function ensureLocalVehicleMeta(vehId) {
  const id = resolveVehicleId(vehId);
  const def = VEHICLE_MAP.get(id) || VEHICLE_CATALOG[1];
  if (!rpState.vehicleMeta || typeof rpState.vehicleMeta !== 'object') {
    rpState.vehicleMeta = {};
  }
  if (!rpState.vehicleMeta[id]) {
    rpState.vehicleMeta[id] = {
      color: sanitizeHexColor(rpState.activeVehicleId === id ? rpState.vehicleColor : null, def.defaultColor || '#dc2626'),
      plate: generatePlateNumber(id),
      acquiredAt: Date.now()
    };
  }
  return rpState.vehicleMeta[id];
}

function syncLocalVehicleMeshFromState() {
  if (!scene) return;
  const meta = getActiveVehicleMeta();
  rpState.activeVehicleId = meta.id;
  const savedRec = ensureLocalVehicleMeta(meta.id);
  const targetType = normalizeVehicleType(rpState.vehicleType || meta.vehicleType || 'motor');
  const targetColor = sanitizeHexColor(rpState.vehicleColor || savedRec.color, meta.defaultColor || '#dc2626');
  rpState.vehicleType = targetType;
  rpState.vehicleColor = targetColor;
  rpState.vehiclePlate = savedRec.plate || generatePlateNumber(meta.id);
  savedRec.color = targetColor;

  if (!scooter || scooter.vehicleType !== targetType || scooter.color !== targetColor) {
    const prevPos = scooter?.root?.position ? scooter.root.position.clone() : new THREE.Vector3(-3.6, 0.14, 18.6);
    const prevRotY = scooter?.root?.rotation ? scooter.root.rotation.y : Math.PI * 0.75;
    disposeVehicleMesh(scooter);
    scooter = createVehicleMesh(targetType, targetColor);
    scooter.root.position.copy(prevPos);
    scooter.root.rotation.y = prevRotY;
    scene.add(scooter.root);
  }
  if (scooter && scooter.root) {
    scooter.root.visible = !rpState.vehicleStored;
  }
}

let _isLocalBraking = false;

function buildLocalVehiclePayload() {
  const activeMeta = getActiveVehicleMeta();
  const vType = normalizeVehicleType(rpState.vehicleType || activeMeta.vehicleType || 'motor');
  const vColor = sanitizeHexColor(rpState.vehicleColor, activeMeta.defaultColor || '#dc2626');
  const posX = scooter?.root?.position?.x ?? -3.6;
  const posY = scooter?.root?.position?.y ?? 0.14;
  const posZ = scooter?.root?.position?.z ?? 18.6;
  const rotY = scooter?.root?.rotation?.y ?? 0;
  return {
    ownerId: (typeof myPlayerId !== 'undefined' && myPlayerId) ? myPlayerId : '',
    vehicleId: activeMeta.id,
    vehicleType: vType,
    color: vColor,
    plate: rpState.vehiclePlate || ensureLocalVehicleMeta(activeMeta.id).plate,
    isLocked: Boolean(rpState.vehicleLocked),
    isStored: Boolean(rpState.vehicleStored),
    isBraking: Boolean(_isLocalBraking || _isHandbrakeActive),
    lightsOn: areLocalHeadlightsOn(),
    x: Math.round(posX * 1000) / 1000,
    y: Math.round(posY * 1000) / 1000,
    z: Math.round(posZ * 1000) / 1000,
    rotY: Math.round(rotY * 1000) / 1000,
    isDriving: Boolean(isDriving),
    condition: Math.round(rpState.scooterCondition),
    ownerName: rpState.playerName || 'Warga',
    interiorKey: getLocalInteriorKey(),
    updatedAt: Date.now()
  };
}

function syncVehicleNodeToFirebase(force = false, nowMs = performance.now()) {
  if (!hasEnteredGame || !isOnlineConnected || !fbApi || !myVehicleRef) return;
  if (rpState.vehicleStored || !scooter || !scooter.root || !scooter.root.visible) {
    if (lastSyncedVehiclePayload !== null || force) {
      lastSyncedVehiclePayload = null;
      lastVehicleSyncTimeMs = nowMs;
      fbApi.remove(myVehicleRef).catch(() => {});
    }
    return;
  }
  if (!force && nowMs - lastVehicleSyncTimeMs < 100) return;
  const nextVeh = buildLocalVehiclePayload();
  if (!force && lastSyncedVehiclePayload) {
    const dx = nextVeh.x - lastSyncedVehiclePayload.x;
    const dy = nextVeh.y - lastSyncedVehiclePayload.y;
    const dz = nextVeh.z - lastSyncedVehiclePayload.z;
    const dRot = Math.abs(nextVeh.rotY - lastSyncedVehiclePayload.rotY);
    const moved = (dx * dx + dy * dy + dz * dz) > 0.0004 || dRot > 0.015;
    const changed =
      nextVeh.vehicleId !== lastSyncedVehiclePayload.vehicleId ||
      nextVeh.vehicleType !== lastSyncedVehiclePayload.vehicleType ||
      nextVeh.color !== lastSyncedVehiclePayload.color ||
      nextVeh.isDriving !== lastSyncedVehiclePayload.isDriving ||
      nextVeh.isLocked !== lastSyncedVehiclePayload.isLocked ||
      nextVeh.isStored !== lastSyncedVehiclePayload.isStored ||
      nextVeh.isBraking !== lastSyncedVehiclePayload.isBraking ||
      nextVeh.plate !== lastSyncedVehiclePayload.plate ||
      nextVeh.condition !== lastSyncedVehiclePayload.condition ||
      nextVeh.interiorKey !== lastSyncedVehiclePayload.interiorKey ||
      nextVeh.ownerName !== lastSyncedVehiclePayload.ownerName;
    if (!moved && !changed) return;
  }
  lastVehicleSyncTimeMs = nowMs;
  lastSyncedVehiclePayload = nextVeh;
  fbApi.update(myVehicleRef, nextVeh).catch(() => {});
}

// =========================================================================
// Garasi Kota & Utilitas Posisi / Kolisi Kendaraan Aktif
// =========================================================================
function getActiveVehicleColliders(ignoreRoot = null) {
  const list = [];
  const pushMesh = (meshData) => {
    if (!meshData || !meshData.root || !meshData.root.visible) return;
    if (ignoreRoot && meshData.root === ignoreRoot) return;
    const spec = getVehicleObbSpec(meshData.vehicleType);
    list.push({
      root: meshData.root,
      x: meshData.root.position.x,
      y: meshData.root.position.y,
      z: meshData.root.position.z,
      rotY: meshData.root.rotation.y || 0,
      halfWidth: Number(meshData.halfWidth || spec.halfWidth),
      halfLength: Number(meshData.halfLength || spec.halfLength),
      bodyHeight: Number(meshData.bodyHeight || spec.bodyHeight)
    });
  };
  if (scooter && scooter.root && scooter.root.visible && !rpState.vehicleStored) {
    pushMesh(scooter);
  }
  remoteVehicles.forEach((rv) => {
    if (!rv || rv.isStored || !rv.meshData?.root?.visible) return;
    pushMesh(rv.meshData);
  });
  if (bengkelBayBikeMesh && bengkelBayBikeMesh.root && bengkelBayBikeMesh.root.visible) {
    pushMesh(bengkelBayBikeMesh);
  }
  for (let i = 0; i < displayVehicles.length; i++) {
    pushMesh(displayVehicles[i]);
  }
  return list;
}

function isPlayerNearGarage() {
  if (!player || !player.root || player.root.position.y < -50) return false;
  const dx = player.root.position.x - GARAGE_POS.x;
  const dz = player.root.position.z - GARAGE_POS.z;
  const dKiosk = Math.hypot(player.root.position.x - GARAGE_POS.kioskX, player.root.position.z - GARAGE_POS.kioskZ);
  return Math.hypot(dx, dz) <= GARAGE_POS.storeRadius || dKiosk <= GARAGE_POS.interactRadius + 1.2;
}

function isVehicleNearGarage() {
  if (rpState.vehicleStored || !scooter || !scooter.root || !scooter.root.visible) return false;
  const dx = scooter.root.position.x - GARAGE_POS.x;
  const dz = scooter.root.position.z - GARAGE_POS.z;
  return Math.hypot(dx, dz) <= GARAGE_POS.vehicleStoreRadius;
}

function isGarageSlotClear(slot, vehType, ignoreRoot = null) {
  const spec = getVehicleObbSpec(vehType);
  const slotRadius = Math.hypot(spec.halfWidth, spec.halfLength);
  const others = getActiveVehicleColliders(ignoreRoot);
  for (let i = 0; i < others.length; i++) {
    const o = others[i];
    if (Math.abs(o.y - slot.y) > 2.0) continue;
    const otherRadius = Math.hypot(o.halfWidth, o.halfLength);
    // Pastikan cukup jarak aman antar bodi kendaraan supaya tidak bertumpuk
    const minCenterDist = Math.max(2.3, (spec.halfWidth + o.halfWidth) * 1.15);
    const dx = slot.x - o.x;
    const dz = slot.z - o.z;
    const d = Math.hypot(dx, dz);
    if (d < minCenterDist) return false;
    // Cek separasi OBB ketat saat sangat berdekatan
    if (d < (slotRadius + otherRadius) * 0.92) {
      const cosO = Math.cos(o.rotY);
      const sinO = Math.sin(o.rotY);
      const localX = dx * cosO - dz * sinO;
      const localZ = dx * sinO + dz * cosO;
      if (
        Math.abs(localX) < o.halfWidth + spec.halfWidth + 0.28 &&
        Math.abs(localZ) < o.halfLength + spec.halfLength + 0.28
      ) {
        return false;
      }
    }
  }
  return true;
}

function findFreeGarageExitSlot(vehType, ignoreRoot = null) {
  for (let i = 0; i < GARAGE_POS.exitSlots.length; i++) {
    const slot = GARAGE_POS.exitSlots[i];
    if (isGarageSlotClear(slot, vehType, ignoreRoot)) {
      return slot;
    }
  }
  return null;
}

function navigateGpsToGarage() {
  if (typeof navGuide !== 'undefined') {
    navGuide = {
      x: GARAGE_POS.kioskX,
      z: GARAGE_POS.kioskZ,
      label: 'Garasi Kota Priangan',
      colorHex: 0x0ea5e9,
      arrivalText: '📍 Anda telah tiba di Garasi Kota Priangan!'
    };
  }
  if (typeof closeModal === 'function') closeModal();
  if (typeof showToast === 'function') showToast('GPS diarahkan ke Garasi Kota Priangan (sebelah timur Showroom).');
}

function toggleVehicleLock() {
  rpState.vehicleLocked = !Boolean(rpState.vehicleLocked);
  saveRpState(true);
  if (!rpState.vehicleStored) syncVehicleNodeToFirebase(true);
  if (typeof syncLocalPlayer === 'function') syncLocalPlayer(performance.now(), true);
  if (window.PrianganAudio && typeof window.PrianganAudio.playVehicleLockSfx === 'function') {
    window.PrianganAudio.playVehicleLockSfx(Boolean(rpState.vehicleLocked));
  } else if (typeof playSfxChime === 'function') {
    playSfxChime('click');
  }
  const activeVeh = getActiveVehicleMeta();
  showToast(
    rpState.vehicleLocked
      ? `🔒 ${activeVeh.name} dikunci. Pemain lain tidak bisa mengendarainya.`
      : `🔓 ${activeVeh.name} dibuka kuncinya.`
  );
  if (typeof renderDealerModal === 'function') renderDealerModal();
  if (typeof renderVehicleModal === 'function') renderVehicleModal();
  return rpState.vehicleLocked;
}

function storePersonalVehicle(options = {}) {
  const silent = Boolean(options?.silent);
  const force = Boolean(options?.force);
  if (!force && !rpState.vehicleStored && !isPlayerNearGarage() && !isVehicleNearGarage()) {
    if (!silent) {
      showToast('Bawa kendaraan ke area Garasi Kota (dekat Showroom Timur) untuk menyimpannya.', true);
    }
    return false;
  }
  if (isDriving) toggleScooterMount();
  if (window.PrianganAudio && typeof window.PrianganAudio.stopVehicleEngineAudio === 'function') {
    window.PrianganAudio.stopVehicleEngineAudio(true);
  }
  rpState.vehicleStored = true;
  if (scooter && scooter.root) scooter.root.visible = false;
  saveRpState(!force);
  if (fbApi && myVehicleRef && isOnlineConnected) {
    lastSyncedVehiclePayload = null;
    try { Promise.resolve(fbApi.remove(myVehicleRef)).catch(() => {}); } catch {}
  }
  if (!force && typeof syncLocalPlayer === 'function') syncLocalPlayer(performance.now(), true);
  if (!silent) {
    const activeVeh = getActiveVehicleMeta();
    showToast(`🏠 ${activeVeh.name} berhasil disimpan ke Garasi Kota.`);
  }
  if (typeof renderDealerModal === 'function') renderDealerModal();
  if (typeof renderVehicleModal === 'function') renderVehicleModal();
  return true;
}

function spawnVehicleAtGarage(vehId = null) {
  if (!player || !player.root) return false;
  if (player.root.position.y < -50) {
    showToast('Keluar ke area luar lalu datangi Garasi Kota untuk mengeluarkan kendaraan.', true);
    return false;
  }
  if (!isPlayerNearGarage()) {
    showToast('📍 Kendaraan hanya bisa diambil di Garasi Kota (sebelah timur Showroom)!', true);
    return false;
  }
  if (isDriving) toggleScooterMount();

  let targetVehId = rpState.activeVehicleId;
  if (vehId) {
    const resolvedId = resolveVehicleId(vehId);
    const meta = VEHICLE_MAP.get(resolvedId);
    const isOwned = Array.isArray(rpState.ownedVehicles) && rpState.ownedVehicles.includes(resolvedId);
    const isRented = rpState.rentedVehicleId === resolvedId && Number(rpState.rentedVehicleUntil || 0) > Date.now();
    if (!meta || (!isOwned && !isRented)) {
      showToast('Kendaraan belum ada di garasi Anda.', true);
      return false;
    }
    targetVehId = resolvedId;
  }

  const targetMeta = VEHICLE_MAP.get(resolveVehicleId(targetVehId)) || getActiveVehicleMeta();
  const targetType = normalizeVehicleType(targetMeta.vehicleType || 'motor');
  const ignoreOwnRoot = (!rpState.vehicleStored && scooter?.root?.visible) ? scooter.root : null;
  const freeSlot = findFreeGarageExitSlot(targetType, ignoreOwnRoot);
  if (!freeSlot) {
    showToast('Semua slot keluar Garasi Kota sedang terisi. Tunggu sebentar lalu coba lagi.', true);
    return false;
  }

  const rec = ensureLocalVehicleMeta(targetMeta.id);
  const isOwnedNow = Array.isArray(rpState.ownedVehicles) && rpState.ownedVehicles.includes(targetMeta.id);
  rpState.activeVehicleId = targetMeta.id;
  rpState.vehicleType = targetType;
  rpState.vehicleColor = sanitizeHexColor(rec.color, targetMeta.defaultColor || '#dc2626');
  rpState.vehiclePlate = rec.plate;
  if (isOwnedNow) {
    rpState.rentedVehicleId = null;
    rpState.rentedVehicleUntil = 0;
  }

  rpState.vehicleStored = false;
  syncLocalVehicleMeshFromState();

  if (scooter && scooter.root) {
    const sy = typeof getGroundHeight === 'function' ? getGroundHeight(freeSlot.x, freeSlot.z, freeSlot.y) : freeSlot.y;
    scooter.root.position.set(freeSlot.x, sy, freeSlot.z);
    scooter.root.rotation.y = freeSlot.rotY;
    scooter.root.visible = true;
  }

  saveRpState(true);
  if (typeof syncUserProfileToFirebase === 'function') syncUserProfileToFirebase(true);
  syncVehicleNodeToFirebase(true);
  if (typeof syncLocalPlayer === 'function') syncLocalPlayer(performance.now(), true);
  if (typeof playSfxChime === 'function') playSfxChime('click');
  showToast(`🚗 ${targetMeta.name} (${rpState.vehiclePlate}) dikeluarkan di ${freeSlot.label} Garasi Kota! Tekan [F] untuk naik.`);
  if (typeof renderDealerModal === 'function') renderDealerModal();
  if (typeof renderVehicleModal === 'function') renderVehicleModal();
  return true;
}

// Alias kompatibilitas untuk panggilan lama — tetap wajib lewat Garasi Kota
function spawnPersonalVehicleNearPlayer(vehId = null) {
  return spawnVehicleAtGarage(vehId);
}

let _vehicleTxBusy = false;

async function buyVehicleFromDealer(vehId, chosenColorHex = null) {
  if (_vehicleTxBusy) return false;
  if (!checkActionCooldown('vehicle_tx', 900)) return false;
  const resolvedId = resolveVehicleId(vehId);
  const veh = VEHICLE_MAP.get(resolvedId);
  if (!veh) return false;
  if (Array.isArray(rpState.ownedVehicles) && rpState.ownedVehicles.includes(resolvedId)) {
    showToast(`${veh.name} sudah ada di garasi Anda.`);
    return false;
  }
  const pricing = typeof applySalesTaxPrice === 'function'
    ? applySalesTaxPrice(veh.price)
    : { totalPrice: veh.price, taxAmt: 0, taxRate: 0 };
  if (rpState.cash < pricing.totalPrice) {
    showToast(`Uang tunai tidak cukup! Butuh ${formatRupiah(pricing.totalPrice)}.`, true);
    return false;
  }

  _vehicleTxBusy = true;
  try {
    const tx = typeof executeMoneyTransaction === 'function'
      ? await executeMoneyTransaction({
          account: 'cash',
          delta: -pricing.totalPrice,
          reason: `dealer_buy:${resolvedId}`,
          txKey: `dealer_buy_${resolvedId}`,
          cooldownMs: 800
        })
      : { ok: rpState.cash >= pricing.totalPrice };
    if (!tx.ok) {
      showToast(`Uang tunai tidak cukup! Butuh ${formatRupiah(pricing.totalPrice)}.`, true);
      return false;
    }
    if (typeof executeMoneyTransaction !== 'function') {
      rpState.cash -= pricing.totalPrice;
    }

    const finalColor = sanitizeHexColor(chosenColorHex, veh.defaultColor || '#dc2626');
    const plate = generatePlateNumber(`${myPlayerId || 'PB'}_${resolvedId}`);

    if (pricing.taxAmt > 0 && typeof addOrgTreasury === 'function') addOrgTreasury('pemkot', pricing.taxAmt);
    if (typeof addBusinessTreasury === 'function') addBusinessTreasury('dealer', Math.round(veh.price * 0.25));

    rpState.ownedVehicles = normalizeOwnedVehicles([...(rpState.ownedVehicles || []), resolvedId], resolvedId);
    if (!rpState.vehicleMeta || typeof rpState.vehicleMeta !== 'object') rpState.vehicleMeta = {};
    rpState.vehicleMeta[resolvedId] = { color: finalColor, plate, acquiredAt: Date.now() };

    // Kendaraan baru disimpan rapi ke Garasi Kota terlebih dahulu
    rpState.activeVehicleId = resolvedId;
    rpState.vehicleType = veh.vehicleType;
    rpState.vehicleColor = finalColor;
    rpState.vehiclePlate = plate;
    rpState.vehicleStored = true;
    rpState.rentedVehicleId = null;
    rpState.rentedVehicleUntil = 0;

    syncLocalVehicleMeshFromState();
    saveRpState(true);
    if (typeof updateRpHud === 'function') updateRpHud(true);
    if (fbApi && myVehicleRef && isOnlineConnected) {
      lastSyncedVehiclePayload = null;
      try { Promise.resolve(fbApi.remove(myVehicleRef)).catch(() => {}); } catch {}
    }
    if (typeof syncLocalPlayer === 'function') syncLocalPlayer(performance.now(), true);
    if (typeof playSfxChime === 'function') playSfxChime('cash');
    showToast(`Selamat! Membeli ${veh.name} (${plate}) seharga ${formatRupiah(pricing.totalPrice)}. Ambil di Garasi Kota (timur Showroom)!`);
    if (typeof renderDealerModal === 'function') renderDealerModal();
    if (typeof renderVehicleModal === 'function') renderVehicleModal();
    return true;
  } finally {
    _vehicleTxBusy = false;
  }
}

// =========================================================================
// Kontrol Mengemudi, Lampu Rem, Safe Dismount & Emote Auto-Cancel
// =========================================================================
let isDriving = false;
let scooterSpeed = 0;

function findSafeDismountPos(vehRoot, exitDist) {
  const curY = vehRoot.position.y;
  const ry = vehRoot.rotation.y;
  const candidates = [
    // Samping kiri, kanan, belakang
    { x: vehRoot.position.x - Math.cos(ry) * exitDist, z: vehRoot.position.z + Math.sin(ry) * exitDist },
    { x: vehRoot.position.x + Math.cos(ry) * exitDist, z: vehRoot.position.z - Math.sin(ry) * exitDist },
    { x: vehRoot.position.x - Math.sin(ry) * (exitDist + 0.9), z: vehRoot.position.z - Math.cos(ry) * (exitDist + 0.9) }
  ];
  for (let i = 0; i < candidates.length; i++) {
    const c = candidates[i];
    const probe = { x: c.x, y: getGroundHeight(c.x, c.z, curY), z: c.z };
    resolveCollisions(probe, probe.y, 0.42);
    const drift = Math.hypot(probe.x - c.x, probe.z - c.z);
    if (drift < 0.35) {
      probe.y = getGroundHeight(probe.x, probe.z, curY);
      return probe;
    }
  }
  const fallback = { x: candidates[0].x, y: getGroundHeight(candidates[0].x, candidates[0].z, curY), z: candidates[0].z };
  resolveCollisions(fallback, fallback.y, 0.42);
  fallback.y = getGroundHeight(fallback.x, fallback.z, curY);
  return fallback;
}

function toggleScooterMount() {
  if (!scooter || !scooter.root || !player || !player.root) return;
  if (
    rpState.rentedVehicleId &&
    rpState.activeVehicleId === rpState.rentedVehicleId &&
    !rpState.ownedVehicles.includes(rpState.rentedVehicleId) &&
    Date.now() >= Number(rpState.rentedVehicleUntil || 0)
  ) {
    rpState.activeVehicleId = rpState.ownedVehicles[0] || 'matic';
    const fallbackMeta = VEHICLE_MAP.get(rpState.activeVehicleId) || VEHICLE_CATALOG[1];
    rpState.vehicleType = fallbackMeta.vehicleType;
    rpState.vehicleColor = ensureLocalVehicleMeta(fallbackMeta.id).color;
    rpState.vehiclePlate = ensureLocalVehicleMeta(fallbackMeta.id).plate;
    rpState.rentedVehicleId = null;
    rpState.rentedVehicleUntil = 0;
    syncLocalVehicleMeshFromState();
    saveRpState(true);
    if (isDriving) showToast('Masa sewa kendaraan 15 menit telah habis.', true);
  }

  const activeVeh = getActiveVehicleMeta();
  const vehTypeLabel = getVehicleTypeLabel(scooter?.vehicleType || activeVeh.vehicleType);
  if (isDriving) {
    isDriving = false;
    scooterSpeed = 0;
    _isLocalBraking = false;
    _isHandbrakeActive = false;
    resetDriveTouchState();
    setMeshBrakeState(scooter, false);
    const halfW = Number(scooter?.halfWidth || (scooter?.driverPose === 'car' ? 1.0 : 0.38));
    const exitDist = scooter?.driverPose === 'car' ? Math.max(1.9, halfW + 0.88) : Math.max(1.2, halfW + 0.78);
    const safePos = findSafeDismountPos(scooter.root, exitDist);
    player.root.position.set(safePos.x, safePos.y, safePos.z);
    player.root.visible = true;
    if (player.bodyRig) {
      player.bodyRig.visible = true;
      player.bodyRig.position.y = 0;
      player.bodyRig.rotation.x = 0;
    }
    if (player.torsoGroup) {
      player.torsoGroup.rotation.set(0, 0, 0);
      player.torsoGroup.position.y = player.baseTorsoY ?? 0.04;
    }
    if (player.pelvisGroup) {
      player.pelvisGroup.position.y = player.basePelvisY ?? 0.90;
      player.pelvisGroup.rotation.set(0, 0, 0);
    }
    player.leftLeg.rotation.x = 0;
    player.rightLeg.rotation.x = 0;
    if (player.leftCalf) player.leftCalf.rotation.x = 0;
    if (player.rightCalf) player.rightCalf.rotation.x = 0;
    player.leftArm.rotation.x = 0;
    player.rightArm.rotation.x = 0;
    if (player.leftForearm) player.leftForearm.rotation.x = 0;
    if (player.rightForearm) player.rightForearm.rotation.x = 0;
    if (player.headGroup) player.headGroup.rotation.set(0, 0, 0);
    player.shadowDisc.visible = true;
    if (vehicleBadgeEl) vehicleBadgeEl.classList.remove('is-visible', 'is-warn', 'is-crit');
    applyDrivingBodyState(false);
    if (window.PrianganAudio && typeof window.PrianganAudio.stopVehicleEngineAudio === 'function') {
      window.PrianganAudio.stopVehicleEngineAudio(true);
    }
    updateCharacterCarryProp(player, rpState.carryProp, false);
    showToast(`Turun dari ${activeVeh.name} (${vehTypeLabel}).`);
    syncVehicleNodeToFirebase(true);
    syncLocalPlayer(performance.now(), true);
    return;
  }

  if (rpState.isDowned) {
    showToast('Tidak bisa berkendara saat sedang pingsan.', true);
    return;
  }
  if (Number(rpState.cuffedUntil || 0) > Date.now()) {
    showToast('Tidak bisa mengemudi saat sedang diborgol!', true);
    return;
  }
  if (activeAction) {
    showToast('Selesaikan tindakan terlebih dahulu.', true);
    return;
  }
  if (isFlyMode) {
    showToast('Matikan Mode Terbang terlebih dahulu untuk berkendara.', true);
    return;
  }
  if (player.root.position.y < -50) {
    showToast('Tidak bisa mengendarai kendaraan di dalam ruangan gedung.', true);
    return;
  }

  // Cek apakah dekat kendaraan pribadi yang tidak disimpan
  const mountRadius = scooter?.driverPose === 'car' ? 4.0 : 3.2;
  const dx = player.root.position.x - scooter.root.position.x;
  const dz = player.root.position.z - scooter.root.position.z;
  if (!rpState.vehicleStored && scooter.root.visible && dx * dx + dz * dz <= mountRadius * mountRadius) {
    isDriving = true;
    scooterSpeed = 0;
    _isLocalBraking = false;
    _isHandbrakeActive = false;
    resetDriveTouchState();
    velocityY = 0;
    isGrounded = true;
    player.shadowDisc.visible = false;
    // Sembunyikan seluruh mesh karakter saat masuk mobil beratap tertutup agar kepala tidak pernah menembus atap
    if (player.bodyRig) {
      player.bodyRig.visible = !Boolean(scooter.isClosedRoof);
    }
    applyMeshHeadlights(scooter, areLocalHeadlightsOn());
    applyDrivingBodyState(true);
    updateDrivingHudPanel();
    if (vehicleBadgeEl) vehicleBadgeEl.classList.remove('is-visible');
    updateCharacterCarryProp(player, rpState.carryProp, true);
    showToast(`Mengendarai ${activeVeh.name} (${rpState.vehiclePlate || vehTypeLabel})! [L] Lampu · [H] Klakson · [Space] Rem Tangan · [F] Turun`);
    syncVehicleNodeToFirebase(true);
    syncLocalPlayer(performance.now(), true);
    return;
  }

  // Jika tidak di dekat kendaraan sendiri, beri peringatan jika dekat kendaraan pemain lain yang terkunci
  let hitLockedOther = false;
  remoteVehicles.forEach((rv) => {
    if (!rv?.meshData?.root?.visible || rv.isStored) return;
    const rdx = player.root.position.x - rv.meshData.root.position.x;
    const rdz = player.root.position.z - rv.meshData.root.position.z;
    const rRad = rv.meshData.driverPose === 'car' ? 3.8 : 3.0;
    if (rdx * rdx + rdz * rdz <= rRad * rRad && !canMountRemoteVehicle(rv)) {
      hitLockedOther = true;
    }
  });
  if (hitLockedOther) {
    showToast('🔒 Kendaraan ini terkunci oleh pemiliknya.', true);
  }
}

function updateScooter(delta) {
  if (!scooter || !scooter.root || !player || !player.root) return;
  if (
    rpState.rentedVehicleId &&
    rpState.activeVehicleId === rpState.rentedVehicleId &&
    !rpState.ownedVehicles.includes(rpState.rentedVehicleId) &&
    Date.now() >= Number(rpState.rentedVehicleUntil || 0)
  ) {
    toggleScooterMount();
    return;
  }
  if (rpState.isDowned || Number(rpState.cuffedUntil || 0) > Date.now()) {
    toggleScooterMount();
    return;
  }
  const kbThrottle = (keys['KeyW'] || keys['ArrowUp'] ? 1 : 0) - (keys['KeyS'] || keys['ArrowDown'] ? 1 : 0);
  const kbSteer = (keys['KeyA'] || keys['ArrowLeft'] ? 1 : 0) - (keys['KeyD'] || keys['ArrowRight'] ? 1 : 0);
  const mThrottle = (driveTouchState.gas ? 1 : 0) - (driveTouchState.brake ? 1 : 0);
  const mSteer = (driveTouchState.left ? 1 : 0) - (driveTouchState.right ? 1 : 0);
  const handbrake = Boolean(keys['Space'] || driveTouchState.handbrake);
  const throttle = THREE.MathUtils.clamp(kbThrottle + mThrottle, -1, 1);
  const steer = THREE.MathUtils.clamp(kbSteer + mSteer, -1, 1);

  const activeVeh = getActiveVehicleMeta();
  const speedMul = Number(activeVeh.speedMul || 1.0);
  const accelMul = Number(activeVeh.accelMul || speedMul);
  const isBrokenBike = rpState.scooterCondition < 30;
  const MAX_SPEED = (isBrokenBike ? 11.5 : 23.5) * speedMul;
  const MAX_REV = -6.8 * speedMul;

  if (handbrake) {
    scooterSpeed *= Math.exp(-10.5 * delta);
    if (Math.abs(scooterSpeed) < 0.14) scooterSpeed = 0;
  } else if (throttle > 0.05) {
    scooterSpeed = Math.min(MAX_SPEED, scooterSpeed + 26.0 * accelMul * throttle * delta);
  } else if (throttle < -0.05) {
    scooterSpeed = Math.max(MAX_REV, scooterSpeed + 30.0 * accelMul * throttle * delta);
  } else {
    const drag = Math.exp(-4.5 * delta);
    scooterSpeed *= drag;
    if (Math.abs(scooterSpeed) < 0.08) scooterSpeed = 0;
  }

  // Lampu rem merah otomatis menyala terang saat mengerem / mundur / rem tangan
  _isHandbrakeActive = handbrake;
  const isBrakingNow = handbrake || throttle < -0.05 || scooterSpeed < -0.2;
  _isLocalBraking = isBrakingNow;
  setMeshBrakeState(scooter, isBrakingNow);

  if (Math.abs(scooterSpeed) > 0.2 && Math.abs(steer) > 0.05) {
    const turnDir = scooterSpeed >= 0 ? 1 : -1;
    const speedFactor = Math.min(1, Math.abs(scooterSpeed) / 4.5);
    const driftBoost = handbrake ? 1.32 : 1.0;
    scooter.root.rotation.y += steer * turnDir * 2.35 * driftBoost * speedFactor * delta;
  }

  const sinY = Math.sin(scooter.root.rotation.y);
  const cosY = Math.cos(scooter.root.rotation.y);
  const prevSX = scooter.root.position.x;
  const prevSZ = scooter.root.position.z;
  const stepDx = sinY * scooterSpeed * delta;
  const stepDz = cosY * scooterSpeed * delta;
  scooter.root.position.x += stepDx;
  scooter.root.position.z += stepDz;

  const colRadius = Number(scooter.collisionRadius || 0.78);
  resolveCollisions(scooter.root.position, scooter.root.position.y, colRadius, { ignoreVehicleRoot: scooter.root });
  scooter.root.position.y = getGroundHeight(scooter.root.position.x, scooter.root.position.z, scooter.root.position.y);

  const actualDx = scooter.root.position.x - prevSX;
  const actualDz = scooter.root.position.z - prevSZ;
  const impactDiff = Math.hypot(stepDx - actualDx, stepDz - actualDz);
  if (Math.abs(scooterSpeed) > 1.2) {
    rpState.scooterCondition = Math.max(0, rpState.scooterCondition - 0.16 * delta);
  }
  if (Math.abs(scooterSpeed) > 7.5 && impactDiff > 0.045) {
    const dmg = Math.min(14, Math.abs(scooterSpeed) * 0.42);
    rpState.scooterCondition = Math.max(0, rpState.scooterCondition - dmg);
    if (Math.abs(scooterSpeed) > 16.0 && impactDiff > 0.08) {
      rpState.hp = Math.max(0, rpState.hp - 8);
      showToast('Tabrakan keras! Kondisi kendaraan dan HP berkurang.', true);
    }
    scooterSpeed *= 0.25;
  }

  const wheelSpin = scooterSpeed * delta * (scooter.driverPose === 'car' ? 2.4 : 3.2);
  if (Array.isArray(scooter.wheels)) {
    for (let w = 0; w < scooter.wheels.length; w++) {
      scooter.wheels[w].rotation.x += wheelSpin;
    }
  }

  const seatZ = Number(scooter.seatZOffset ?? -0.24);
  const seatY = Number(scooter.seatYOffset ?? 0.12);
  player.root.position.set(
    scooter.root.position.x + sinY * seatZ,
    scooter.root.position.y + seatY,
    scooter.root.position.z + cosY * seatZ
  );
  currentFacing = scooter.root.rotation.y;
  player.root.rotation.y = currentFacing;

  // Pastikan karakter selalu tersembunyi di dalam mobil beratap tertutup, dan tampil rapi di motor/sepeda
  if (player.bodyRig) {
    player.bodyRig.visible = !Boolean(scooter.isClosedRoof);
  }
  if (!scooter.isClosedRoof) {
    player.bodyRig.position.y = 0.04;
    player.bodyRig.rotation.x = 0;
    if (player.torsoGroup) player.torsoGroup.rotation.set(0.14, 0, 0);
    if (player.headGroup) player.headGroup.rotation.set(-0.12, 0, 0);
    player.leftLeg.rotation.x = -0.92;
    player.rightLeg.rotation.x = -0.92;
    if (player.leftCalf) player.leftCalf.rotation.x = 1.05;
    if (player.rightCalf) player.rightCalf.rotation.x = 1.05;
    player.leftArm.rotation.x = -0.78;
    player.rightArm.rotation.x = -0.78;
    if (player.leftForearm) player.leftForearm.rotation.x = -0.45;
    if (player.rightForearm) player.rightForearm.rotation.x = -0.45;
    player.leftArm.rotation.z = 0;
    player.rightArm.rotation.z = 0;
  }

  if (vehicleBadgeEl) vehicleBadgeEl.classList.remove('is-visible');
  updateDrivingHudPanel();

  const targetFov = 60 + Math.min(10, Math.abs(scooterSpeed) * 0.42);
  if (camera && Math.abs(camera.fov - targetFov) > 0.08) {
    camera.fov = THREE.MathUtils.damp(camera.fov, targetFov, 7, delta);
    camera.updateProjectionMatrix();
  }
}

// =========================================================================
// Dark Glassmorphism Dealer / Showroom & Garasi UI
// =========================================================================
let _dealerActiveCategory = 'all';
let _dealerSelectedColors = {};

function renderVehicleModal() {
  // Redirect seamless ke modal Dealer Dark Glassmorphism bila sudah terpasang
  if (document.getElementById('dealer-modal')) {
    renderDealerModal();
  }
  if (!vehicleModalEl || !vehicleListEl) return;
  const nowMs = Date.now();
  rpState.ownedVehicles = normalizeOwnedVehicles(rpState.ownedVehicles, rpState.activeVehicleId);
  const currentVeh = getActiveVehicleMeta();
  const curType = normalizeVehicleType(rpState.vehicleType || currentVeh.vehicleType || 'motor');
  const curColor = sanitizeHexColor(rpState.vehicleColor, currentVeh.defaultColor || '#dc2626');
  if (vehicleCashTextEl) vehicleCashTextEl.textContent = formatRupiah(rpState.cash);
  if (vehicleActiveTextEl) {
    vehicleActiveTextEl.textContent = `${currentVeh.name} (${getVehicleTypeLabel(curType)}) · ${rpState.vehiclePlate || '-'}${rpState.vehicleStored ? ' · Di Garasi' : ''}`;
  }
  if (vehicleColorBarEl) {
    vehicleColorBarEl.innerHTML = '';
    VEHICLE_COLOR_SWATCHES.forEach((sw) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.title = sw.label;
      btn.style.cssText = `width:22px;height:22px;border-radius:999px;background:${sw.hex};cursor:pointer;border:${curColor.toLowerCase() === sw.hex.toLowerCase() ? '3px solid #facc15' : '2px solid rgba(255,255,255,0.35)'};`;
      btn.addEventListener('click', () => {
        rpState.vehicleColor = sw.hex;
        ensureLocalVehicleMeta(currentVeh.id).color = sw.hex;
        syncLocalVehicleMeshFromState();
        saveRpState(true);
        syncVehicleNodeToFirebase(true);
        if (typeof syncLocalPlayer === 'function') syncLocalPlayer(performance.now(), true);
        renderVehicleModal();
      });
      vehicleColorBarEl.appendChild(btn);
    });
  }
  vehicleListEl.innerHTML = '';
  VEHICLE_CATALOG.forEach((veh) => {
    const owned = rpState.ownedVehicles.includes(veh.id);
    const rented = rpState.rentedVehicleId === veh.id && Number(rpState.rentedVehicleUntil || 0) > nowMs;
    const isActive = rpState.activeVehicleId === veh.id;
    const row = document.createElement('div');
    row.className = 'menu-row';
    const info = document.createElement('div');
    info.className = 'menu-info';
    const nm = document.createElement('div');
    nm.className = 'menu-name';
    nm.textContent = `${veh.name} · ${veh.badge}${isActive ? ' [Aktif]' : (owned ? ' [Milik Anda]' : '')}`;
    const eff = document.createElement('div');
    eff.className = 'menu-effect';
    eff.textContent = `${veh.desc} · Maks ${veh.maxSpeedKmh} km/j · ${veh.seats} kursi`;
    info.append(nm, eff);
    const action = document.createElement('div');
    action.className = 'menu-action';
    if (isActive) {
      const bLock = document.createElement('button');
      bLock.type = 'button'; bLock.className = 'btn-secondary';
      bLock.textContent = rpState.vehicleLocked ? '🔒 Buka' : '🔓 Kunci';
      bLock.addEventListener('click', () => toggleVehicleLock());
      const bStore = document.createElement('button');
      bStore.type = 'button'; bStore.className = rpState.vehicleStored ? 'btn-primary' : 'btn-secondary';
      bStore.textContent = rpState.vehicleStored ? 'Spawn' : 'Simpan';
      bStore.addEventListener('click', () => { if (rpState.vehicleStored) spawnPersonalVehicleNearPlayer(veh.id); else storePersonalVehicle(); });
      action.append(bLock, bStore);
    } else if (owned || rented) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'btn-primary'; b.textContent = 'Panggil';
      b.addEventListener('click', () => spawnPersonalVehicleNearPlayer(veh.id));
      action.appendChild(b);
    } else {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'btn-gold'; b.textContent = `Beli (${formatRupiah(veh.price)})`;
      b.addEventListener('click', () => buyVehicleFromDealer(veh.id, veh.defaultColor));
      action.appendChild(b);
    }
    row.append(info, action);
    vehicleListEl.appendChild(row);
  });
}

function renderDealerModal() {
  const modal = document.getElementById('dealer-modal');
  if (!modal) return;
  const cashEl = document.getElementById('dealer-cash-val');
  const activeSummaryEl = document.getElementById('dealer-active-summary');
  const garageBarEl = document.getElementById('dealer-garage-bar');
  const tabsEl = document.getElementById('dealer-category-tabs');
  const gridEl = document.getElementById('dealer-vehicle-grid');
  if (!gridEl) return;

  const nowMs = Date.now();
  rpState.ownedVehicles = normalizeOwnedVehicles(rpState.ownedVehicles, rpState.activeVehicleId);
  const currentVeh = getActiveVehicleMeta();
  const curRec = ensureLocalVehicleMeta(currentVeh.id);
  const nearGarage = isPlayerNearGarage();
  const canStoreNow = !rpState.vehicleStored && (nearGarage || isVehicleNearGarage());

  const titleEl = modal.querySelector('.dealer-title');
  if (titleEl) {
    titleEl.textContent = _dealerModalMode === 'garage'
      ? 'Garasi Kota Priangan'
      : 'Showroom Dealer & Garasi Kota';
  }
  if (cashEl) cashEl.textContent = formatRupiah(rpState.cash);
  if (activeSummaryEl) {
    const locNote = nearGarage
      ? 'Di area Garasi Kota · Siap Ambil/Simpan'
      : 'Di luar Garasi Kota · Datangi Garasi untuk keluar/simpan';
    activeSummaryEl.textContent = `${currentVeh.name} · ${curRec.plate} · ${rpState.vehicleStored ? 'Tersimpan' : 'Di Jalan'} · ${locNote}`;
  }

  // Kontrol Garasi Kota (Keluarkan di Slot Parkir Garasi, Simpan ke Garasi, Kunci, atau Arahkan GPS)
  if (garageBarEl) {
    garageBarEl.innerHTML = '';
    const spawnBtn = document.createElement('button');
    spawnBtn.type = 'button';
    spawnBtn.className = 'dealer-act-btn is-primary';
    spawnBtn.disabled = !nearGarage;
    spawnBtn.textContent = nearGarage ? '🚗 Keluarkan Kendaraan' : '📍 Ambil di Garasi Kota';
    spawnBtn.addEventListener('click', () => spawnVehicleAtGarage(currentVeh.id));

    const storeBtn = document.createElement('button');
    storeBtn.type = 'button';
    storeBtn.className = 'dealer-act-btn';
    storeBtn.disabled = !canStoreNow;
    storeBtn.textContent = rpState.vehicleStored
      ? '✓ Di Dalam Garasi'
      : (canStoreNow ? '🏠 Simpan ke Garasi' : '🏠 Bawa ke Garasi');
    storeBtn.addEventListener('click', () => storePersonalVehicle());

    const lockBtn = document.createElement('button');
    lockBtn.type = 'button';
    lockBtn.className = `dealer-act-btn ${rpState.vehicleLocked ? 'is-locked' : 'is-unlocked'}`;
    lockBtn.textContent = rpState.vehicleLocked ? '🔒 Buka Kunci' : '🔓 Kunci Kendaraan';
    lockBtn.addEventListener('click', () => toggleVehicleLock());

    garageBarEl.append(spawnBtn, storeBtn, lockBtn);

    if (!nearGarage) {
      const gpsBtn = document.createElement('button');
      gpsBtn.type = 'button';
      gpsBtn.className = 'dealer-act-btn';
      gpsBtn.textContent = '🧭 GPS Garasi Kota';
      gpsBtn.addEventListener('click', () => navigateGpsToGarage());
      garageBarEl.appendChild(gpsBtn);
    }
  }

  // Filter Kategori
  if (tabsEl) {
    tabsEl.innerHTML = '';
    VEHICLE_CATEGORIES.forEach((cat) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `dealer-cat-tab${_dealerActiveCategory === cat.id ? ' is-active' : ''}`;
      btn.textContent = cat.label;
      btn.addEventListener('click', () => {
        _dealerActiveCategory = cat.id;
        renderDealerModal();
      });
      tabsEl.appendChild(btn);
    });
  }

  // Kartu Kendaraan
  gridEl.innerHTML = '';
  let list = _dealerActiveCategory === 'all'
    ? [...VEHICLE_CATALOG]
    : VEHICLE_CATALOG.filter((v) => v.category === _dealerActiveCategory);
  if (_dealerModalMode === 'garage') {
    list.sort((a, b) => {
      const ao = rpState.ownedVehicles.includes(a.id) || (rpState.rentedVehicleId === a.id && Number(rpState.rentedVehicleUntil || 0) > nowMs) ? 0 : 1;
      const bo = rpState.ownedVehicles.includes(b.id) || (rpState.rentedVehicleId === b.id && Number(rpState.rentedVehicleUntil || 0) > nowMs) ? 0 : 1;
      return ao - bo;
    });
  }

  list.forEach((veh) => {
    const owned = rpState.ownedVehicles.includes(veh.id);
    const rented = rpState.rentedVehicleId === veh.id && Number(rpState.rentedVehicleUntil || 0) > nowMs;
    const isActive = rpState.activeVehicleId === veh.id;
    const rec = owned ? ensureLocalVehicleMeta(veh.id) : null;
    const selectedColor = _dealerSelectedColors[veh.id] || (rec ? rec.color : veh.defaultColor);

    const card = document.createElement('div');
    card.className = `dealer-card${isActive ? ' is-active' : ''}${owned ? ' is-owned' : ''}`;

    const head = document.createElement('div');
    head.className = 'dealer-card-head';
    const titleWrap = document.createElement('div');
    const title = document.createElement('div');
    title.className = 'dealer-card-title';
    title.textContent = veh.name;
    const sub = document.createElement('div');
    sub.className = 'dealer-card-sub';
    sub.textContent = veh.badge + (rec ? ` · ${rec.plate}` : '');
    titleWrap.append(title, sub);

    const priceEl = document.createElement('div');
    priceEl.className = 'dealer-card-price';
    priceEl.textContent = owned
      ? (isActive && !rpState.vehicleStored ? 'DI LUAR' : 'DI GARASI')
      : formatRupiah(veh.price);
    head.append(titleWrap, priceEl);

    const desc = document.createElement('div');
    desc.className = 'dealer-card-desc';
    desc.textContent = veh.desc;

    // Statistik Visual (Kecepatan Maks, Akselerasi, Kapasitas Kursi)
    const speedPct = Math.min(100, Math.round((veh.maxSpeedKmh / 120) * 100));
    const accelPct = Math.min(100, Math.round(((veh.accelMul || 1) / 1.55) * 100));
    const stats = document.createElement('div');
    stats.className = 'dealer-stats';
    stats.innerHTML = `
      <div class="dealer-stat-row"><span>Maks</span><div class="dealer-stat-track"><div class="dealer-stat-fill" style="width:${speedPct}%"></div></div><strong>${veh.maxSpeedKmh} km/j</strong></div>
      <div class="dealer-stat-row"><span>Aksel</span><div class="dealer-stat-track"><div class="dealer-stat-fill is-amber" style="width:${accelPct}%"></div></div><strong>${Math.round((veh.accelMul || 1) * 100)}%</strong></div>
      <div class="dealer-stat-row"><span>Kursi</span><div class="dealer-stat-track"><div class="dealer-stat-fill is-sky" style="width:${Math.min(100, veh.seats * 10)}%"></div></div><strong>${veh.seats} Orang</strong></div>
    `;

    // Swatch Pilihan Warna sebelum membeli / cat ulang
    const swatchRow = document.createElement('div');
    swatchRow.className = 'dealer-swatch-row';
    VEHICLE_COLOR_SWATCHES.slice(0, 7).forEach((sw) => {
      const sBtn = document.createElement('button');
      sBtn.type = 'button';
      sBtn.className = `dealer-swatch${selectedColor.toLowerCase() === sw.hex.toLowerCase() ? ' is-selected' : ''}`;
      sBtn.style.background = sw.hex;
      sBtn.title = sw.label;
      sBtn.addEventListener('click', () => {
        _dealerSelectedColors[veh.id] = sw.hex;
        if (owned) {
          const r = ensureLocalVehicleMeta(veh.id);
          r.color = sw.hex;
          if (isActive) {
            rpState.vehicleColor = sw.hex;
            syncLocalVehicleMeshFromState();
            if (!rpState.vehicleStored) syncVehicleNodeToFirebase(true);
            if (typeof syncLocalPlayer === 'function') syncLocalPlayer(performance.now(), true);
          }
          saveRpState(true);
        }
        renderDealerModal();
      });
      swatchRow.appendChild(sBtn);
    });

    const footer = document.createElement('div');
    footer.className = 'dealer-card-actions';

    if (owned || rented) {
      if (isActive && !rpState.vehicleStored && canStoreNow) {
        const storeCardBtn = document.createElement('button');
        storeCardBtn.type = 'button';
        storeCardBtn.className = 'dealer-rent-btn';
        storeCardBtn.textContent = 'SIMPAN';
        storeCardBtn.addEventListener('click', () => storePersonalVehicle());
        footer.appendChild(storeCardBtn);
      }
      const spawnCardBtn = document.createElement('button');
      spawnCardBtn.type = 'button';
      spawnCardBtn.className = 'dealer-buy-btn is-spawn';
      spawnCardBtn.disabled = !nearGarage;
      spawnCardBtn.textContent = !nearGarage
        ? 'DI GARASI KOTA'
        : (isActive && !rpState.vehicleStored ? 'PINDAHKAN KE SLOT' : 'KELUARKAN');
      spawnCardBtn.addEventListener('click', () => spawnVehicleAtGarage(veh.id));
      footer.appendChild(spawnCardBtn);
    } else {
      if (veh.rentPrice > 0) {
        const rentBtn = document.createElement('button');
        rentBtn.type = 'button';
        rentBtn.className = 'dealer-rent-btn';
        rentBtn.textContent = `Sewa ${formatRupiah(veh.rentPrice)}`;
        rentBtn.addEventListener('click', async () => {
          if (_vehicleTxBusy) return;
          if (!checkActionCooldown('vehicle_tx', 900)) return;
          if (rpState.cash < veh.rentPrice) {
            showToast(`Uang tidak cukup untuk sewa! Butuh ${formatRupiah(veh.rentPrice)}.`, true);
            return;
          }
          _vehicleTxBusy = true;
          try {
            const tx = typeof executeMoneyTransaction === 'function'
              ? await executeMoneyTransaction({
                  account: 'cash',
                  delta: -veh.rentPrice,
                  reason: `dealer_rent:${veh.id}`,
                  txKey: `dealer_rent_${veh.id}`,
                  cooldownMs: 800
                })
              : { ok: rpState.cash >= veh.rentPrice };
            if (!tx.ok) {
              showToast(`Uang tidak cukup untuk sewa! Butuh ${formatRupiah(veh.rentPrice)}.`, true);
              return;
            }
            if (typeof executeMoneyTransaction !== 'function') {
              rpState.cash -= veh.rentPrice;
            }
            if (typeof addBusinessTreasury === 'function') addBusinessTreasury('dealer', Math.round(veh.rentPrice * 0.5));
            rpState.rentedVehicleId = veh.id;
            rpState.rentedVehicleUntil = Date.now() + 15 * 60 * 1000;
            if (!rpState.vehicleMeta) rpState.vehicleMeta = {};
            rpState.vehicleMeta[veh.id] = { color: selectedColor, plate: generatePlateNumber(veh.id), acquiredAt: Date.now() };
            rpState.activeVehicleId = veh.id;
            rpState.vehicleType = veh.vehicleType;
            rpState.vehicleColor = selectedColor;
            rpState.vehiclePlate = rpState.vehicleMeta[veh.id].plate;
            rpState.vehicleStored = true;
            syncLocalVehicleMeshFromState();
            saveRpState(true);
            if (typeof updateRpHud === 'function') updateRpHud(true);
            if (typeof syncLocalPlayer === 'function') syncLocalPlayer(performance.now(), true);
            if (typeof playSfxChime === 'function') playSfxChime('cash');
            if (isPlayerNearGarage()) {
              spawnVehicleAtGarage(veh.id);
            } else {
              showToast(`Sewa 15 menit ${veh.name} berhasil! Ambil unit di Garasi Kota (timur Showroom).`);
            }
            renderDealerModal();
          } finally {
            _vehicleTxBusy = false;
          }
        });
        footer.appendChild(rentBtn);
      }

      const buyBtn = document.createElement('button');
      buyBtn.type = 'button';
      buyBtn.className = 'dealer-buy-btn';
      buyBtn.textContent = 'BELI';
      buyBtn.addEventListener('click', () => buyVehicleFromDealer(veh.id, selectedColor));
      footer.appendChild(buyBtn);
    }

    card.append(head, desc, stats, swatchRow, footer);
    gridEl.appendChild(card);
  });
}

function initVehicleGeometries() {
  VEH_GEO = {
    // Sepeda Santai
    bikeWheel: new THREE.CylinderGeometry(0.30, 0.30, 0.08, 10),
    bikeRim: new THREE.CylinderGeometry(0.20, 0.20, 0.09, 8),

    // Motor Matic & Bebek
    motorWheel: new THREE.CylinderGeometry(0.28, 0.28, 0.15, 12),
    motorRim: new THREE.CylinderGeometry(0.15, 0.15, 0.16, 10),
    motorFender: new THREE.BoxGeometry(0.22, 0.08, 0.44),
    motorDeck: new THREE.BoxGeometry(0.46, 0.14, 0.68),
    motorBody: new THREE.BoxGeometry(0.54, 0.34, 1.02),
    motorSeat: new THREE.BoxGeometry(0.40, 0.14, 0.90),
    motorShield: new THREE.BoxGeometry(0.56, 0.64, 0.28),
    motorTrim: new THREE.BoxGeometry(0.32, 0.44, 0.07),
    motorStem: new THREE.CylinderGeometry(0.045, 0.055, 0.44, 8),
    motorHandlebar: new THREE.BoxGeometry(0.70, 0.06, 0.07),
    motorMirror: new THREE.BoxGeometry(0.11, 0.07, 0.04),
    motorTaillight: new THREE.BoxGeometry(0.22, 0.10, 0.06),
    motorShadow: new THREE.CircleGeometry(0.78, 12),

    // Sedan / Hatchback / MPV / Sport
    sedanChassis: new THREE.BoxGeometry(1.90, 0.48, 4.10),
    sedanHoodStep: new THREE.BoxGeometry(1.78, 0.14, 1.18),
    sedanTrunkStep: new THREE.BoxGeometry(1.76, 0.12, 0.96),
    sedanBumper: new THREE.BoxGeometry(1.94, 0.16, 0.18),
    sedanGrill: new THREE.BoxGeometry(0.96, 0.15, 0.06),
    sedanCabinGlass: new THREE.BoxGeometry(1.62, 0.46, 1.92),
    sedanCabinRoof: new THREE.BoxGeometry(1.66, 0.09, 1.74),
    sedanMirror: new THREE.BoxGeometry(0.14, 0.09, 0.14),
    sedanWheel: new THREE.CylinderGeometry(0.34, 0.34, 0.22, 12),
    sedanRim: new THREE.CylinderGeometry(0.19, 0.19, 0.23, 10),
    sedanHeadlight: new THREE.BoxGeometry(0.32, 0.13, 0.06),
    sedanTaillight: new THREE.BoxGeometry(0.34, 0.12, 0.06),
    sportWheel: new THREE.CylinderGeometry(0.32, 0.32, 0.26, 12),
    sportRim: new THREE.CylinderGeometry(0.20, 0.20, 0.27, 10),
    suvWheel: new THREE.CylinderGeometry(0.46, 0.46, 0.30, 12),
    suvRim: new THREE.CylinderGeometry(0.25, 0.25, 0.31, 10),
    compactShadow: new THREE.PlaneGeometry(2.05, 3.65),
    carShadow: new THREE.PlaneGeometry(2.25, 4.40),
    longShadow: new THREE.PlaneGeometry(2.35, 5.05),

    // Pick-Up
    pickupCabBody: new THREE.BoxGeometry(1.92, 0.54, 1.60),
    pickupCabGlass: new THREE.BoxGeometry(1.70, 0.48, 1.12),
    pickupCabRoof: new THREE.BoxGeometry(1.74, 0.10, 1.08),
    pickupBumper: new THREE.BoxGeometry(1.96, 0.18, 0.18),
    pickupGrill: new THREE.BoxGeometry(1.04, 0.18, 0.06),
    pickupBedFloor: new THREE.BoxGeometry(1.88, 0.16, 2.40),
    pickupBedLiner: new THREE.BoxGeometry(1.66, 0.04, 2.22),
    pickupBedWallSide: new THREE.BoxGeometry(0.11, 0.38, 2.40),
    pickupBedWallBack: new THREE.BoxGeometry(1.88, 0.38, 0.11),
    pickupWheel: new THREE.CylinderGeometry(0.40, 0.40, 0.26, 12),
    pickupRim: new THREE.CylinderGeometry(0.22, 0.22, 0.27, 10),
    pickupHeadlight: new THREE.BoxGeometry(0.32, 0.15, 0.06),
    pickupTaillight: new THREE.BoxGeometry(0.22, 0.18, 0.06),

    // Kerucut cahaya lampu depan (nonaktif saat mode grafis Low)
    headlightBeam: new THREE.ConeGeometry(0.95, 3.6, 10, 1, true)
  };
}

function initVehicles() {
  if (!scene) return;
  initVehicleGeometries();

  // Default kendaraan pribadi selalu tersimpan di Garasi Kota (tidak auto-spawn saat login/masuk)
  rpState.vehicleStored = true;
  scooter = createVehicleMesh('motor', '#dc2626');
  scooter.root.position.set(GARAGE_POS.exitSlots[0].x, GARAGE_POS.exitSlots[0].y, GARAGE_POS.exitSlots[0].z);
  scooter.root.rotation.y = GARAGE_POS.exitSlots[0].rotY;
  scooter.root.visible = false;
  scene.add(scooter.root);

  bengkelBayBikeMesh = createVehicleMesh('motor', '#f97316');
  bengkelBayBikeMesh.root.position.set(bengkelBaySpot.x, 0.14, bengkelBaySpot.z);
  bengkelBayBikeMesh.root.rotation.y = Math.PI * 0.35;
  scene.add(bengkelBayBikeMesh.root);

  // Unit pajangan Smooth Blocky di halaman Showroom Dealer (pas di atas pad display depan)
  displayVehicles.length = 0;
  const displaySpecs = [
    { x: 82.4, z: -7.2, type: 'sport', color: '#dc2626', rotY: Math.PI * 0.10 },
    { x: 95.6, z: -7.2, type: 'angkot', color: '#16a34a', rotY: -Math.PI * 0.10 }
  ];
  displaySpecs.forEach((sp) => {
    const dm = createVehicleMesh(sp.type, sp.color);
    dm.root.position.set(sp.x, 0.24, sp.z);
    dm.root.rotation.y = sp.rotY;
    scene.add(dm.root);
    displayVehicles.push(dm);
  });

  syncLocalVehicleMeshFromState();
}

Object.defineProperties(window.Priangan, {
  scooter: { get: () => scooter, set: (v) => { scooter = v; }, configurable: true },
  bengkelBayBikeMesh: { get: () => bengkelBayBikeMesh, configurable: true },
  remoteVehicles: { get: () => remoteVehicles, configurable: true },
  displayVehicles: { get: () => displayVehicles, configurable: true },
  isDriving: { get: () => isDriving, set: (v) => { isDriving = v; }, configurable: true },
  scooterSpeed: { get: () => scooterSpeed, set: (v) => { scooterSpeed = v; }, configurable: true }
});
Object.assign(window.Priangan, {
  initVehicles,
  SHOWROOM_POS,
  GARAGE_POS,
  VEHICLE_OBB_SPECS,
  getVehicleObbSpec,
  getActiveVehicleColliders,
  isPlayerNearGarage,
  isVehicleNearGarage,
  isGarageSlotClear,
  findFreeGarageExitSlot,
  navigateGpsToGarage,
  setDealerModalMode,
  VEHICLE_CATEGORIES,
  VEHICLE_CATALOG,
  VEHICLE_COLOR_SWATCHES,
  VEHICLE_ID_TYPE_FALLBACK,
  VEHICLE_LEGACY_ALIAS,
  resolveVehicleId,
  normalizeVehicleType,
  normalizeOwnedVehicles,
  normalizeVehicleMeta,
  generatePlateNumber,
  getVehicleTypeLabel,
  getActiveVehicleMeta,
  ensureLocalVehicleMeta,
  createVehicleMesh,
  disposeVehicleMesh,
  syncLocalVehicleMeshFromState,
  syncRemoteVehicleEntry,
  removeRemoteVehicle,
  canMountRemoteVehicle,
  buildLocalVehiclePayload,
  syncVehicleNodeToFirebase,
  toggleVehicleLock,
  storePersonalVehicle,
  spawnVehicleAtGarage,
  spawnPersonalVehicleNearPlayer,
  buyVehicleFromDealer,
  setMeshBrakeState,
  toggleLocalHeadlights,
  areLocalHeadlightsOn,
  playVehicleHorn,
  setDriveTouchControl,
  resetDriveTouchState,
  applyDrivingBodyState,
  updateDrivingHudPanel,
  toggleScooterMount,
  updateScooter,
  updateVehicleNightLights,
  renderVehicleModal,
  renderDealerModal
});
