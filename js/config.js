// =========================================================================
// js/config.js — Namespace Global, Firebase Config, Konstanta Peta/Ekonomi & Kualitas Grafis
// =========================================================================
window.Priangan = window.Priangan || {};
Object.assign(window.Priangan, {
  scene: window.Priangan.scene ?? null,
  camera: window.Priangan.camera ?? null,
  renderer: window.Priangan.renderer ?? null,
  player: window.Priangan.player ?? null,
  currentUser: window.Priangan.currentUser ?? null,
  db: window.Priangan.db ?? null,
  peer: window.Priangan.peer ?? null,
  clock: window.Priangan.clock ?? null,
  firebaseSdk: window.Priangan.firebaseSdk ?? null
});

const SKY_COLOR = 0x9ad3f5;

// --- PENGATURAN KUALITAS GRAFIS (LOW / MEDIUM / HIGH) & PERANGKAT ---
const isTouchHardware = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
const SETTINGS_STORAGE_KEY = 'bandung_rp_settings';
const QUALITY_PRESETS = {
  low: {
    pixelRatio: 1.0,
    shadowsEnabled: false,
    shadowMapSize: 512,
    shadowType: 'simple',
    fogNear: 26,
    fogFar: 62,
    fogDensity: 0.0092,
    cullRadius: 55
  },
  medium: {
    pixelRatio: 1.25,
    shadowsEnabled: true,
    shadowMapSize: 1024,
    shadowType: 'pcf',
    fogNear: 42,
    fogFar: 95,
    fogDensity: 0.0062,
    cullRadius: 85
  },
  high: {
    pixelRatio: 1.5,
    shadowsEnabled: true,
    shadowMapSize: 2048,
    shadowType: 'pcfSoft',
    fogNear: 56,
    fogFar: 130,
    fogDensity: 0.0046,
    cullRadius: 110
  }
};
const DEFAULT_GAME_SETTINGS = {
  quality: 'medium',
  showFps: false,
  showNametags: true,
  ambientAudio: true,
  audioMuted: false,
  sfxVolume: 0.7,
  ambientVolume: 0.45,
  sensitivity: 1.0,
  touchMode: 'auto',
  cameraPos: 'normal'
};

function clampAudioVolSetting(val, fallback) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(1, Math.max(0, n));
}

function loadGameSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_GAME_SETTINGS };
    const parsed = JSON.parse(raw);
    const legacyAmb = parsed?.ambientAudio === undefined ? true : Boolean(parsed.ambientAudio);
    const ambVol = clampAudioVolSetting(parsed?.ambientVolume, legacyAmb ? DEFAULT_GAME_SETTINGS.ambientVolume : 0);
    return {
      quality: QUALITY_PRESETS[parsed?.quality] ? parsed.quality : 'medium',
      showFps: Boolean(parsed?.showFps),
      showNametags: parsed?.showNametags === undefined ? true : Boolean(parsed.showNametags),
      ambientAudio: ambVol > 0.001,
      audioMuted: Boolean(parsed?.audioMuted),
      sfxVolume: clampAudioVolSetting(parsed?.sfxVolume, DEFAULT_GAME_SETTINGS.sfxVolume),
      ambientVolume: ambVol,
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


// --- KONFIGURASI FIREBASE, PETA, PERUMAHAN, EKONOMI & 13 PEKERJAAN ---
// =========================================================================
// 0. KONFIGURASI FIREBASE REALTIME DATABASE (CDN ES MODULE v10+)
// =========================================================================
// Cara mengisi agar Multiplayer & Chat Real-Time aktif:
// 1. Buka Firebase Console (https://console.firebase.google.com) -> Buat / pilih proyek.
// 2. Aktifkan menu "Realtime Database" lalu salin URL databasenya (misal https://xxx-default-rtdb.asia-southeast1.firebasedatabase.app).
// 3. Buka Project Settings -> Your Apps -> Web App (</>) lalu salin apiKey, authDomain, dan projectId ke bawah:
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyDOh1r-41jAYmEzhoiqom7c2CG3sTqJXv0",
  authDomain: "kotabandung-15de1.firebaseapp.com",
  databaseURL: "https://kotabandung-15de1-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "kotabandung-15de1",
  storageBucket: "kotabandung-15de1.firebasestorage.app",
  messagingSenderId: "230961049244",
  appId: "1:230961049244:web:66248cdf1782a0cdd74759",
  measurementId: "G-V0J8FGEHKB"
};

function isValidConfigValue(val) {
  return Boolean(val && !val.includes('ISI_') && !val.includes('YOUR_'));
}

function isFirebaseConfigured() {
  const url = (firebaseConfig.databaseURL || '').trim();
  return isValidConfigValue(url) && url.startsWith('https://');
}

function getSanitizedFirebaseConfig() {
  const cfg = {
    databaseURL: firebaseConfig.databaseURL.trim().replace(/\/+$/, '')
  };
  if (isValidConfigValue(firebaseConfig.apiKey)) cfg.apiKey = firebaseConfig.apiKey.trim();
  if (isValidConfigValue(firebaseConfig.authDomain)) cfg.authDomain = firebaseConfig.authDomain.trim();
  if (isValidConfigValue(firebaseConfig.projectId)) cfg.projectId = firebaseConfig.projectId.trim();
  if (isValidConfigValue(firebaseConfig.storageBucket)) cfg.storageBucket = firebaseConfig.storageBucket.trim();
  if (isValidConfigValue(firebaseConfig.messagingSenderId)) cfg.messagingSenderId = firebaseConfig.messagingSenderId.trim();
  if (isValidConfigValue(firebaseConfig.appId)) cfg.appId = firebaseConfig.appId.trim();
  if (isValidConfigValue(firebaseConfig.measurementId)) cfg.measurementId = firebaseConfig.measurementId.trim();
  return cfg;
}


const EXPANSION_STORAGE_KEY = 'priangan_rp_expansion_v1';
const HOUSES_STORAGE_KEY = 'priangan_rp_houses_v1';
const HOUSING_BLOCK_COST = 150000;
const HOUSING_PAIR_BUILD_COST = 100000;

const DEFAULT_HOUSING_UNITS = 100;
const cityConfig = {
  totalHousingBlocks: 2,
  totalHouseUnits: DEFAULT_HOUSING_UNITS
};
const urbanPlotsMap = new Map();
const housesMap = new Map();


const rupiahFormatter = new Intl.NumberFormat('id-ID');
function formatRupiah(amount) {
  return `Rp ${rupiahFormatter.format(Math.max(0, Math.round(amount)))}`;
}
let myPlayerId = '';

const CLUSTER_COL_XS = [-35.0, -19.0, 19.0, 35.0]; // Jarak samping 16m, mengapit jalan poros x: -5..5
const CLUSTER_BLOCK_START_ROAD_Z = 104.0;
const CLUSTER_BLOCK_STEP_Z = 44.0;
const CLUSTER_ROW_OFFSET_Z = 16.0; // Jalan komplek selebar 11m (roadZ - 5.5 .. roadZ + 5.5)

function getHousingBlockLabel(blockIdx) {
  let n = Math.max(0, Math.floor(Number(blockIdx) || 0));
  let label = '';
  do {
    label = String.fromCharCode(65 + (n % 26)) + label;
    n = Math.floor(n / 26) - 1;
  } while (n >= 0);
  return label;
}

function computeHouseLayoutByIndex(idx) {
  const i = Math.max(0, Math.floor(Number(idx) || 0));
  const row = Math.floor(i / 8); // 1 Blok Jalan Komplek = 2 baris berhadapan x 4 unit (8 unit)
  const slotInBlock = i % 8;
  const isSouthRow = slotInBlock >= 4;
  const col = slotInBlock % 4;
  const x = CLUSTER_COL_XS[col];
  const roadZ = CLUSTER_BLOCK_START_ROAD_Z + row * CLUSTER_BLOCK_STEP_Z;
  const z = isSouthRow ? (roadZ + CLUSTER_ROW_OFFSET_Z) : (roadZ - CLUSTER_ROW_OFFSET_Z);
  const rotY = isSouthRow ? Math.PI : 0; // Baris atas hadap Selatan (+Z), baris bawah hadap Utara (-Z)
  const blockChar = getHousingBlockLabel(row);
  const unitNo = String(slotInBlock + 1).padStart(2, '0');
  const price = 150000 + (col % 2) * 25000 + (row % 3) * 15000;
  return {
    index: i,
    row,
    col,
    x,
    z,
    rotY,
    zoneName: `Griya Priangan Blok ${blockChar}`,
    name: `Blok ${blockChar} No. ${unitNo}`,
    rowIdx: row,
    roadZ,
    price
  };
}

function buildDefaultHouseRecord(idx, overrides = {}) {
  const i = Math.max(0, Math.floor(Number(idx) || 0));
  const layout = computeHouseLayoutByIndex(i);
  const roofKey = overrides.roofKey && HOUSE_ROOF_MATS[overrides.roofKey]
    ? overrides.roofKey
    : HOUSE_ROOF_KEYS[i % HOUSE_ROOF_KEYS.length];
  return {
    id: overrides.id || `rumah_${i + 1}`,
    index: i,
    name: layout.name,
    price: Math.max(50000, Math.round(Number(overrides.price || layout.price))),
    x: layout.x,
    z: layout.z,
    rotY: layout.rotY,
    zoneName: layout.zoneName,
    rowIdx: layout.rowIdx,
    roadZ: layout.roadZ,
    roofKey,
    ownerUid: typeof overrides.ownerUid === 'string' && overrides.ownerUid.trim() ? overrides.ownerUid.trim() : null,
    ownerName: typeof overrides.ownerName === 'string' ? overrides.ownerName.trim() : '',
    purchasedAt: Number(overrides.purchasedAt || 0),
    createdAt: Number(overrides.createdAt || 0)
  };
}

function getHousesSortedList() {
  return [...housesMap.values()].sort((a, b) => Number(a.index || 0) - Number(b.index || 0));
}

function countVacantHouses() {
  let count = 0;
  housesMap.forEach((h) => {
    if (!h.ownerUid) count += 1;
  });
  return count;
}

function saveLocalHousesState() {
  try {
    const out = {};
    housesMap.forEach((v, k) => {
      out[k] = v;
    });
    localStorage.setItem(HOUSES_STORAGE_KEY, JSON.stringify(out));
  } catch {}
}

function ensureInitialHousesSeeded(minTotal = DEFAULT_HOUSING_UNITS) {
  const targetTotal = Math.max(DEFAULT_HOUSING_UNITS, Math.round(Number(minTotal || DEFAULT_HOUSING_UNITS)));
  for (let i = 0; i < targetTotal; i++) {
    const id = `rumah_${i + 1}`;
    if (!housesMap.has(id)) {
      housesMap.set(id, buildDefaultHouseRecord(i));
    }
  }
}

function loadLocalHousesState() {
  housesMap.clear();
  try {
    const raw = localStorage.getItem(HOUSES_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        Object.entries(parsed).forEach(([k, v]) => {
          if (!v || typeof v !== 'object') return;
          const match = /^rumah_(\d+)$/.exec(k);
          const idx = Number.isFinite(Number(v.index)) ? Number(v.index) : (match ? Number(match[1]) - 1 : 0);
          housesMap.set(k, buildDefaultHouseRecord(idx, { ...v, id: k }));
        });
      }
    }
  } catch {}
  ensureInitialHousesSeeded(Math.max(DEFAULT_HOUSING_UNITS, cityConfig.totalHouseUnits, housesMap.size));
  cityConfig.totalHouseUnits = Math.max(DEFAULT_HOUSING_UNITS, housesMap.size);
}


const PLOT_BUILDING_DEFS = {
  rumah_minimalis: { id: 'rumah_minimalis', name: 'Rumah Minimalis Warga', cost: 120000, desc: 'Hunian 1 lantai nyaman dengan halaman depan & lemari.' },
  rumah_besar: { id: 'rumah_besar', name: 'Rumah Keluarga Besar', cost: 220000, desc: 'Rumah luas beratap limas dengan fasilitas lengkap.' },
  taman: { id: 'taman', name: 'Taman Komplek & Gazebo', cost: 45000, desc: 'Ruang terbuka hijau dengan bangku & lampu taman.' },
  pos_ronda: { id: 'pos_ronda', name: 'Pos Ronda & Keamanan Blok', cost: 55000, desc: 'Pos kamling warga menjaga keamanan perumahan.' }
};

function saveLocalExpansionState() {
  try {
    const uObj = {};
    urbanPlotsMap.forEach((v, k) => { uObj[k] = v; });
    localStorage.setItem(EXPANSION_STORAGE_KEY, JSON.stringify({
      totalHousingBlocks: cityConfig.totalHousingBlocks,
      totalHouseUnits: cityConfig.totalHouseUnits,
      urbanPlots: uObj
    }));
  } catch {}
}

function loadLocalExpansionState() {
  try {
    const raw = localStorage.getItem(EXPANSION_STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return;
    cityConfig.totalHousingBlocks = Math.max(2, Math.round(Number(parsed.totalHousingBlocks || 2)));
    cityConfig.totalHouseUnits = Math.max(DEFAULT_HOUSING_UNITS, Math.round(Number(parsed.totalHouseUnits || DEFAULT_HOUSING_UNITS)));
    urbanPlotsMap.clear();
    if (parsed.urbanPlots && typeof parsed.urbanPlots === 'object') {
      Object.entries(parsed.urbanPlots).forEach(([k, v]) => {
        if (v && typeof v === 'object') urbanPlotsMap.set(k, v);
      });
    }
  } catch {}
}

// Dipanggil saat Priangan.initWorldScene()

const ANGKOT_FARE = 3000;
const targetVehiclesList = [];
const bengkelBaySpot = { x: 49.5, z: -34.2 };
let bengkelBayBikeCondition = 42;

// =========================================================================
// 5. KONFIGURASI 13 PEKERJAAN (4 KATEGORI) & MARKER INTERAKSI
// =========================================================================
const JOB_CATEGORY_META = {
  bebas: { id: 'bebas', label: '1. Pekerjaan Bebas (Freelance)', className: '' },
  instansi: { id: 'instansi', label: '2. Instansi & Layanan Publik (Slot Terbatas)', className: 'is-instansi' },
  bisnis: { id: 'bisnis', label: '3. Bisnis & Komunitas (Slot Terbatas)', className: 'is-bisnis' },
  kriminal: { id: 'kriminal', label: '4. Sisi Gelap (Kriminal)', className: 'is-kriminal' }
};

const JOB_CONFIG = [
  // --- 1. PEKERJAAN BEBAS (UNLIMITED) ---
  {
    id: 'logistik',
    category: 'bebas',
    title: 'Sopir Pengantar Logistik',
    shortTitle: 'Sopir Logistik',
    jobFlow: 'courier',
    markerColor: 0xf97316,
    station: { x: 61.5, z: 7.0, label: 'Tekan [E] untuk Mulai Shift / Off Duty Sopir Logistik' },
    locationLabel: 'Gudang Logistik Kota (Zona Timur)',
    salarySummary: 'Rp 9.000 + Rp 165/meter per kargo nyata',
    pickupSpot: { x: 67.5, z: 7.0, y: 0.14, desc: 'Ambil Kardus Kargo di Loading Bay Gudang Logistik [E]' }
  },
  {
    id: 'pemancing',
    category: 'bebas',
    title: 'Pemancing Danau Taman',
    shortTitle: 'Pemancing',
    jobFlow: 'fishing',
    markerColor: 0x0ea5e9,
    station: { x: -64.5, z: 24.0, label: 'Tekan [E] untuk Mulai Shift / Off Duty Pemancing' },
    locationLabel: 'Danau Pemancingan (Zona Barat-Selatan)',
    salarySummary: 'Rp 12.000 - Rp 30.000 per ikan (jual di Pengepul Timur)'
  },
  {
    id: 'penambang',
    category: 'bebas',
    title: 'Penambang Batu & Bijih',
    shortTitle: 'Penambang',
    jobFlow: 'mining',
    markerColor: 0xa16207,
    station: { x: -63.5, z: 58.0, label: 'Tekan [E] untuk Mulai Shift / Off Duty Penambang' },
    locationLabel: 'Bukit Tambang Batu (Zona Barat-Selatan)',
    salarySummary: 'Rp 15.000 - Rp 36.000 per bijih (jual di Pengepul Timur)'
  },
  {
    id: 'kurir_kebersihan',
    category: 'bebas',
    title: 'Kurir Makanan & Kebersihan Kota',
    shortTitle: 'Kurir & Kebersihan',
    jobFlow: 'checkpoints',
    markerColor: 0x84cc16,
    station: { x: -14.0, z: 18.2, label: 'Tekan [E] untuk Mulai Shift / Off Duty Kurir & Kebersihan' },
    locationLabel: 'Pos Kurir & Kebersihan Alun-Alun (Zona Pusat)',
    salarySummary: 'Rp 22.000 / putaran pengiriman & kebersihan 3D',
    reward: 22000,
    checkpoints: [
      { x: -18.0, z: 4.0, y: 0.16, desc: 'Sapuan & Bersihkan Titik Barat Alun-Alun (1/3) [E]' },
      { x: 64.5, z: -8.2, y: 0.14, desc: 'Ambil Paket Bekal di Warung & Kafe Timur (2/3) [E]' },
      { x: 0.0, z: -11.5, y: 0.16, desc: 'Antar Bekal & Cek Taman Utara Alun-Alun (3/3) [E]' }
    ]
  },

  // --- 2. INSTANSI & LAYANAN PUBLIK (LIMITED SLOTS) ---
  {
    id: 'walikota',
    category: 'instansi',
    title: 'Wali Kota Priangan Baru',
    shortTitle: 'Wali Kota',
    jobFlow: 'checkpoints',
    isFormal: true,
    requiredOrgId: 'pemkot',
    maxSlots: 1,
    markerColor: 0xfacc15,
    station: { x: -4.6, z: -37.2, y: 0.165, label: 'Tekan [E] untuk Mulai Shift / Off Duty Wali Kota' },
    locationLabel: 'Balai Kota Priangan Baru (Zona Utara)',
    salarySummary: 'Gaji Pokok Bank/3 Menit + Kendali Pajak & Kebijakan Kota',
    reward: 35000,
    checkpoints: [
      { x: 0.0, z: -36.5, y: 0.14, desc: 'Tinjau Pelayanan Depan Balai Kota (1/3) [E]' },
      { x: 0.0, z: -13.6, y: 0.16, desc: 'Inspeksi Papan Informasi Publik Alun-Alun (2/3) [E]' },
      { x: 64.5, z: -8.2, y: 0.14, desc: 'Blusukan Harga Warung & Niaga Zona Timur (3/3) [E]' }
    ]
  },
  {
    id: 'polres',
    category: 'instansi',
    title: 'Polisi / Aparat Keamanan (Polres)',
    shortTitle: 'Polisi Polres',
    jobFlow: 'police',
    isFormal: true,
    requiredOrgId: 'polres',
    maxSlots: 3,
    markerColor: 0x2563eb,
    station: { x: -29.2, z: -35.8, y: 0.14, label: 'Tekan [E] untuk Mulai Shift / Off Duty Polisi Polres' },
    locationLabel: 'Kantor Polres Priangan Baru (Zona Utara)',
    salarySummary: 'Gaji Pokok Bank/3 Menit + Tilang, Borgol & Tangkap Kriminal',
    reward: 26000,
    checkpoints: [
      { x: 0.0, z: 10.0, y: 0.16, desc: 'Patroli Pusat Alun-Alun Priangan Baru (1/4) [E]' },
      { x: 56.5, z: -7.05, y: 0.14, desc: 'Cek Keamanan ATM & Niaga Zona Timur (2/4) [E]' },
      { x: -9.5, z: 31.35, y: 0.14, desc: 'Cek Keamanan ATM Museum & Pusat Selatan (3/4) [E]' },
      { x: -22.0, z: 66.5, y: 0.14, desc: 'Patroli Rawan Gang Penadah Selatan (4/4) [E]' }
    ]
  },
  {
    id: 'ems',
    category: 'instansi',
    title: 'Tim Medis / Dokter (EMS)',
    shortTitle: 'Medis EMS',
    jobFlow: 'medic',
    isFormal: true,
    requiredOrgId: 'ems',
    maxSlots: 3,
    markerColor: 0x10b981,
    station: { x: 29.2, z: -35.8, y: 0.14, label: 'Tekan [E] untuk Mulai Shift / Off Duty Medis EMS' },
    locationLabel: 'Puskesmas / Rumah Sakit EMS (Zona Utara)',
    salarySummary: 'Gaji Pokok Bank/3 Menit + Rp 30.000 / penyelamatan warga',
    reward: 25000,
    checkpoints: [
      { x: 26.0, z: -36.5, y: 0.16, desc: 'Cek Kesiapan Ambulans & IGD Depan RS EMS (1/3) [E]' },
      { x: 0.0, z: 10.0, y: 0.16, desc: 'Siaga Medis Alun-Alun Pusat (2/3) [E]' },
      { x: -64.5, z: 24.0, y: 0.14, desc: 'Cek Keselamatan Danau & Tambang Barat-Selatan (3/3) [E]' }
    ]
  },
  {
    id: 'mekanik',
    category: 'instansi',
    title: 'Mekanik Bengkel Kota',
    shortTitle: 'Mekanik',
    jobFlow: 'mechanic',
    isFormal: true,
    requiredOrgId: 'mekanik',
    maxSlots: 3,
    markerColor: 0x06b6d4,
    station: { x: 44.5, z: -35.0, y: 0.14, label: 'Tekan [E] untuk Mulai Shift / Off Duty Mekanik' },
    locationLabel: 'Bengkel Resmi & Derek (Zona Utara-Timur)',
    salarySummary: 'Gaji Pokok Bank/3 Menit + Rp 28.000 / servis & derek',
    reward: 28000,
    bizId: 'bengkel',
    bizCut: 12000
  },

  // --- 3. BISNIS & KOMUNITAS (LIMITED SLOTS) ---
  {
    id: 'warung_kafe',
    category: 'bisnis',
    title: 'Pengusaha Warung & Kafe',
    shortTitle: 'Warung & Kafe',
    jobFlow: 'barista_stock',
    isFormal: true,
    requiredOrgId: 'warung_kafe',
    maxSlots: 3,
    markerColor: 0xeab308,
    station: { x: 60.5, z: -8.2, y: 0.14, label: 'Tekan [E] untuk Mulai Shift / Off Duty Warung & Kafe' },
    locationLabel: 'Warung & Kafe Priangan (Zona Timur)',
    salarySummary: 'Rp 18.000 / saji fisik + Jual Makanan/Minuman ke Warga',
    reward: 18000,
    bizId: 'kuliner',
    bizCut: 8000,
    pickupSpot: { x: 61.5, z: -9.3, y: 0.14, desc: 'Ambil Bahan Masakan & Kopi di Meja Dapur Teras Kafe [E]' },
    dropoffSpot: { x: 67.5, z: -9.3, y: 0.14, desc: 'Sajikan Pesanan di Etalase Teras Warung & Kafe [E]' }
  },
  {
    id: 'dealer',
    category: 'bisnis',
    title: 'Dealer Otomotif Kota',
    shortTitle: 'Dealer Otomotif',
    jobFlow: 'checkpoints',
    isFormal: true,
    requiredOrgId: 'dealer',
    maxSlots: 2,
    markerColor: 0x0284c7,
    station: { x: 81.5, z: -8.0, y: 0.14, label: 'Tekan [E] untuk Mulai Shift / Off Duty Dealer' },
    locationLabel: 'Showroom Dealer Otomotif (Zona Timur)',
    salarySummary: 'Komisi Penjualan Kendaraan + Rp 24.000 / inspeksi unit',
    reward: 24000,
    bizId: 'dealer',
    bizCut: 10000,
    checkpoints: [
      { x: 85.0, z: -12.0, y: 0.24, desc: 'Periksa Unit Display Sedan Showroom Timur (1/3) [E]' },
      { x: 93.0, z: -12.0, y: 0.24, desc: 'Periksa Unit Pickup & Motor Sport Showroom (2/3) [E]' },
      { x: 49.5, z: -34.2, y: 0.14, desc: 'Koordinasi Suku Cadang ke Bengkel Resmi Utara (3/3) [E]' }
    ]
  },
  {
    id: 'jurnalis_taksi',
    category: 'bisnis',
    title: 'Jurnalis Media & Sopir Taksi',
    shortTitle: 'Jurnalis & Taksi',
    jobFlow: 'ojol',
    isFormal: true,
    requiredOrgId: 'jurnalis_taksi',
    maxSlots: 3,
    markerColor: 0x22c55e,
    station: { x: 15.0, z: 18.2, y: 0.14, label: 'Tekan [E] untuk Mulai Shift / Off Duty Jurnalis & Taksi' },
    locationLabel: 'Pangkalan Taksi & Pers Alun-Alun (Zona Pusat)',
    salarySummary: 'Rp 8.000 + Rp 145/meter per antar + Siaran Berita via [J]'
  },

  // --- 4. SISI GELAP / KRIMINAL (UNLIMITED) ---
  {
    id: 'pembobol_atm',
    category: 'kriminal',
    title: 'Pembobol ATM & Kasir Warung',
    shortTitle: 'Pembobol ATM',
    jobFlow: 'crime_robbery',
    isCriminal: true,
    markerColor: 0xef4444,
    station: { x: -19.5, z: 66.5, y: 0.14, label: 'Tekan [E] untuk Masuk Mode Kriminal (Pembobol ATM)' },
    locationLabel: 'Gang Penadah / Chop Shop (Zona Selatan)',
    salarySummary: 'Rp 30.000 - Rp 55.000 / aksi bobol (Awas Alarm Polisi!)'
  },
  {
    id: 'pencuri_kendaraan',
    category: 'kriminal',
    title: 'Pencuri Kendaraan (Grand Theft)',
    shortTitle: 'Pencuri Kendaraan',
    jobFlow: 'crime_theft',
    isCriminal: true,
    markerColor: 0xdc2626,
    station: { x: -24.5, z: 66.5, y: 0.14, label: 'Tekan [E] untuk Masuk Mode Kriminal (Pencuri Kendaraan)' },
    locationLabel: 'Gang Penadah / Chop Shop (Zona Selatan)',
    salarySummary: 'Rp 45.000 - Rp 85.000 per mobil curian disetor ke Penadah'
  }
];

const JOB_MAP = Object.fromEntries(JOB_CONFIG.map((j) => [j.id, j]));

// =========================================================================
// MEGA PRESET: GENDER, WARNA KULIT, BENTUK KEPALA, WAJAH & RAMBUT UNISEX
// =========================================================================
const SKIN_TONES = [
  { id: 'ivory', hex: '#fde7d6', label: 'Cerah Gading' },
  { id: 'fair', hex: '#f7d6bb', label: 'Kuning Langsat Terang' },
  { id: 'light', hex: '#ecc19e', label: 'Kuning Langsat' },
  { id: 'warm_light', hex: '#e0ab82', label: 'Sawo Matang Terang' },
  { id: 'tan', hex: '#cc9166', label: 'Sawo Matang Medium' },
  { id: 'caramel', hex: '#b4774c', label: 'Sawo Matang Manis' },
  { id: 'brown', hex: '#945b36', label: 'Cokelat Hangat' },
  { id: 'deep', hex: '#6e3f24', label: 'Cokelat Gelap Eksotis' }
];
const SKIN_TONE_MAP = Object.fromEntries(SKIN_TONES.map((t) => [t.id, t]));

const HEAD_SHAPES = [
  { id: 'round', label: 'Bulat', desc: 'Proporsi pipi membulat dan dagu lembut.' },
  { id: 'oval', label: 'Lonjong', desc: 'Wajah oval proporsional klasik.' },
  { id: 'square', label: 'Kotak / Tegas', desc: 'Rahang lebih lebar dan tegas.' },
  { id: 'heart', label: 'Hati', desc: 'Dahi proporsional dengan dagu meruncing halus.' },
  { id: 'diamond', label: 'Diamond', desc: 'Tulang pipi sedikit menonjol & dagu rapi.' }
];

const EYE_COLORS = [
  { id: 'black', hex: '#171412', label: 'Hitam' },
  { id: 'dark_brown', hex: '#3f2616', label: 'Cokelat Tua' },
  { id: 'light_brown', hex: '#8a5628', label: 'Cokelat Terang' },
  { id: 'gray', hex: '#64748b', label: 'Abu-Abu' },
  { id: 'hazel', hex: '#806a2e', label: 'Hazel' }
];
const EYE_COLOR_MAP = Object.fromEntries(EYE_COLORS.map((c) => [c.id, c]));

const HAIR_COLORS = [
  { id: 'black', hex: '#1a1716', label: 'Hitam Pekat' },
  { id: 'dark_brown', hex: '#3b2416', label: 'Cokelat Tua' },
  { id: 'chestnut', hex: '#7a4928', label: 'Cokelat Chestnut' },
  { id: 'dark_blonde', hex: '#9c7a44', label: 'Pirang Gelap' },
  { id: 'light_blonde', hex: '#d6b66f', label: 'Pirang Terang' },
  { id: 'silver', hex: '#a8adb5', label: 'Abu-Abu Perak' },
  { id: 'maroon', hex: '#641e28', label: 'Merah Marun' },
  { id: 'midnight', hex: '#1d2b4f', label: 'Biru Midnight' },
  { id: 'forest', hex: '#1e3f30', label: 'Hijau Gelap' },
  { id: 'plum', hex: '#462354', label: 'Ungu Gelap' }
];
const HAIR_COLOR_MAP = Object.fromEntries(HAIR_COLORS.map((c) => [c.id, c]));

const HAIR_OPTIONS = [
  { id: 'bald', name: 'Botak Licin', desc: 'Kepala bersih tanpa rambut.' },
  { id: 'buzz', name: 'Cepak Pendek (Buzz)', desc: 'Potongan tipis merata di seluruh kepala.' },
  { id: 'short_crop', name: 'Pendek Rapi (Crop)', desc: 'Pendek bertekstur dengan poni ringan.' },
  { id: 'side_part', name: 'Belah Samping Klasik', desc: 'Rapi disisir miring dengan belahan samping.' },
  { id: 'undercut', name: 'Undercut Bervolume', desc: 'Samping tipis dengan bagian atas bervolume.' },
  { id: 'slick_back', name: 'Sisir Belakang (Slick)', desc: 'Disisir rapi mengarah ke belakang.' },
  { id: 'curtain', name: 'Belah Tengah (Curtain)', desc: 'Poni belah tengah membingkai wajah.' },
  { id: 'curly_short', name: 'Ikal Pendek', desc: 'Rambut keriting/ikal pendek mengembang.' },
  { id: 'afro_medium', name: 'Afro Medium', desc: 'Keriting bulat bervolume ukuran sedang.' },
  { id: 'bob', name: 'Sebahu Rata (Bob)', desc: 'Potongan sebahu simetris dan modern.' },
  { id: 'shaggy_medium', name: 'Gondrong Tanggung / Mullet', desc: 'Berlapis tanggung hingga pangkal leher.' },
  { id: 'man_bun', name: 'Cepol / Ikat Atas (Bun)', desc: 'Rambut diikat rapi membentuk cepol atas.' },
  { id: 'long_straight', name: 'Panjang Lurus Terurai', desc: 'Lurus panjang menjuntai ke punggung.' },
  { id: 'long_wavy', name: 'Panjang Bergelombang / Ponytail', desc: 'Ikal panjang dengan ikatan ekor kuda.' }
];

const GLASSES_OPTIONS = [
  { id: 'none', name: 'Tanpa Kacamata', desc: 'Tampilan wajah natural tanpa kacamata.' },
  { id: 'square_thin', name: 'Kotak Tipis', desc: 'Bingkai kotak ramping modern & rapi.' },
  { id: 'round_vintage', name: 'Bulat Vintage', desc: 'Bingkai bulat retro klasik elegan.' },
  { id: 'sunglasses', name: 'Kacamata Hitam', desc: 'Lensa gelap untuk siang hari terik.' },
  { id: 'half_frame', name: 'Half-Frame', desc: 'Bingkai atas tebal dengan bawah terbuka.' }
];

const FACE_PRESETS = {
  male: {
    eyeStyle: [
      { id: 0, label: 'Sipit Tegas' },
      { id: 1, label: 'Bulat Natural' },
      { id: 2, label: 'Tajam / Serius' },
      { id: 3, label: 'Sayu Santai' },
      { id: 4, label: 'Almond Rapi' },
      { id: 5, label: 'Mata Dalam (Deep-Set)' },
      { id: 6, label: 'Mata Lebar Ramah' },
      { id: 7, label: 'Setengah Terpejam Cool' }
    ],
    browStyle: [
      { id: 0, label: 'Tebal Lurus' },
      { id: 1, label: 'Tegas Menukik' },
      { id: 2, label: 'Natural Berjarak' },
      { id: 3, label: 'Tipis Rapi' },
      { id: 4, label: 'Lebat Bersambung Tipis' },
      { id: 5, label: 'Sedikit Naik (Confident)' }
    ],
    mouthStyle: [
      { id: 0, label: 'Netral Tegas' },
      { id: 1, label: 'Senyum Tipis' },
      { id: 2, label: 'Senyum Lebar' },
      { id: 3, label: 'Bibir Tebal Santai' },
      { id: 4, label: 'Bibir Tipis Serius' },
      { id: 5, label: 'Senyum Miring (Smirk)' },
      { id: 6, label: 'Sedikit Terbuka Ramah' },
      { id: 7, label: 'Netral Santai' }
    ],
    facialHair: [
      { id: 'none', label: 'Tanpa' },
      { id: 'thin_mustache', label: 'Kumis Tipis' },
      { id: 'thick_mustache', label: 'Kumis Tebal Rapi' },
      { id: 'chin_beard', label: 'Jenggot Tipis' },
      { id: 'goatee', label: 'Goatee' },
      { id: 'short_stubble', label: 'Brewok Pendek Rapi' },
      { id: 'full_beard', label: 'Brewok Penuh' }
    ]
  },
  female: {
    eyeStyle: [
      { id: 0, label: 'Besar Lentik' },
      { id: 1, label: 'Almond Lembut' },
      { id: 2, label: 'Cat-Eye Tipis' },
      { id: 3, label: 'Bulat Manis' },
      { id: 4, label: 'Sayu Anggun' },
      { id: 5, label: 'Puppy-Eye Imut' },
      { id: 6, label: 'Tajam Elegan (Winged)' },
      { id: 7, label: 'Natural Minimalis' }
    ],
    browStyle: [
      { id: 0, label: 'Melengkung Rapi' },
      { id: 1, label: 'Tipis Natural' },
      { id: 2, label: 'Lurus Lembut' },
      { id: 3, label: 'Bulu Tebal (Feathered)' },
      { id: 4, label: 'Lengkungan Tinggi' },
      { id: 5, label: 'Lembut Pendek' }
    ],
    mouthStyle: [
      { id: 0, label: 'Tipis Merona Natural' },
      { id: 1, label: 'Senyum Manis' },
      { id: 2, label: 'Bibir Penuh Peach' },
      { id: 3, label: 'Senyum Ceria' },
      { id: 4, label: 'Pink Glossy Tipis' },
      { id: 5, label: "Mungil (Cupid's Bow)" },
      { id: 6, label: 'Nude / Terracotta Elegan' },
      { id: 7, label: 'Senyum Malu-Malu' }
    ],
    facialHair: [
      { id: 'none', label: 'Tanpa' }
    ]
  }
};

function sanitizeAppearanceHex(hex, fallback) {
  return /^#[0-9a-fA-F]{6}$/.test(hex || '') ? String(hex).toLowerCase() : fallback;
}

function resolveSkinToneIdFromHex(hex) {
  const low = sanitizeAppearanceHex(hex, '');
  if (!low) return 'light';
  const exact = SKIN_TONES.find((t) => t.hex.toLowerCase() === low);
  if (exact) return exact.id;
  // Pilih yang terdekat untuk kompatibilitas profil lama
  const toRgb = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const [r, g, b] = toRgb(low);
  let best = SKIN_TONES[2];
  let bestD = Infinity;
  for (const t of SKIN_TONES) {
    const [tr, tg, tb] = toRgb(t.hex);
    const d = (r - tr) ** 2 + (g - tg) ** 2 + (b - tb) ** 2;
    if (d < bestD) { bestD = d; best = t; }
  }
  return best.id;
}

function normalizeHairStyleId(rawHair, gender = 'male') {
  const id = String(rawHair || '').trim();
  if (HAIR_OPTIONS.some((h) => h.id === id)) return id;
  // Pemetaan kompatibilitas profil lama
  if (id === 'short') return 'short_crop';
  if (id === 'long') return 'long_straight';
  if (id === 'hijab') return gender === 'female' ? 'bob' : 'short_crop';
  return gender === 'female' ? 'long_straight' : 'short_crop';
}

function normalizeGlassesId(rawGlasses) {
  const id = String(rawGlasses || '').trim();
  if (GLASSES_OPTIONS.some((g) => g.id === id)) return id;
  if (id === 'casual') return 'square_thin';
  return 'none';
}

function normalizeAppearance(raw = {}, fallbackTop = {}) {
  const src = (raw && typeof raw === 'object') ? raw : {};
  const fb = (fallbackTop && typeof fallbackTop === 'object') ? fallbackTop : {};
  const gender = (src.gender || fb.gender) === 'female' ? 'female' : 'male';
  const preset = FACE_PRESETS[gender];
  const clampIdx = (val, maxLen) => {
    const n = Math.floor(Number(val));
    return Number.isFinite(n) && n >= 0 && n < maxLen ? n : 0;
  };
  const skinTone = SKIN_TONE_MAP[src.skinTone]
    ? src.skinTone
    : resolveSkinToneIdFromHex(src.skinColor || fb.skinColor || SKIN_TONES[2].hex);
  const headShape = HEAD_SHAPES.some((s) => s.id === src.headShape) ? src.headShape : 'oval';
  const eyeColor = EYE_COLOR_MAP[src.eyeColor] ? src.eyeColor : 'dark_brown';
  const hairStyle = normalizeHairStyleId(src.hairStyle || fb.hairStyle, gender);
  const hairColor = HAIR_COLOR_MAP[src.hairColor] ? src.hairColor : 'black';
  const eyeStyle = clampIdx(src.eyeStyle, preset.eyeStyle.length);
  const browStyle = clampIdx(src.browStyle, preset.browStyle.length);
  const mouthStyle = clampIdx(src.mouthStyle, preset.mouthStyle.length);
  const facialHair = gender === 'male' && preset.facialHair.some((f) => f.id === src.facialHair)
    ? src.facialHair
    : 'none';
  const glasses = normalizeGlassesId(src.glasses || src.glassesType || fb.glassesType);

  return {
    gender,
    skinTone,
    headShape,
    eyeStyle,
    eyeColor,
    browStyle,
    mouthStyle,
    facialHair,
    hairStyle,
    hairColor,
    glasses,
    headwear: 'none'
  };
}

function extractAppearanceFromEntity(data) {
  if (!data || typeof data !== 'object') return normalizeAppearance({});
  if (data.appearance && typeof data.appearance === 'object') {
    return normalizeAppearance(data.appearance, data);
  }
  return normalizeAppearance({}, data);
}

function hashSeed32(str) {
  const s = String(str || 'priangan_default');
  let h = 2166136261 >>> 0;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function makeSeededRng(seedStr) {
  let state = hashSeed32(seedStr) || 0x9e3779b9;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pickFromRng(arr, rng) {
  return arr[Math.floor(rng() * arr.length) % arr.length];
}

function generateDeterministicAppearance(seedStr, forcedGender = null) {
  const rng = makeSeededRng(seedStr);
  const gender = forcedGender === 'female' || forcedGender === 'male'
    ? forcedGender
    : (rng() < 0.5 ? 'male' : 'female');
  const preset = FACE_PRESETS[gender];
  const facialHair = gender === 'male' && rng() < 0.55
    ? pickFromRng(preset.facialHair, rng).id
    : 'none';
  const glasses = rng() < 0.32 ? pickFromRng(GLASSES_OPTIONS.slice(1), rng).id : 'none';
  return normalizeAppearance({
    gender,
    skinTone: pickFromRng(SKIN_TONES, rng).id,
    headShape: pickFromRng(HEAD_SHAPES, rng).id,
    eyeStyle: Math.floor(rng() * preset.eyeStyle.length),
    eyeColor: pickFromRng(EYE_COLORS, rng).id,
    browStyle: Math.floor(rng() * preset.browStyle.length),
    mouthStyle: Math.floor(rng() * preset.mouthStyle.length),
    facialHair,
    hairStyle: pickFromRng(HAIR_OPTIONS, rng).id,
    hairColor: pickFromRng(HAIR_COLORS, rng).id,
    glasses,
    headwear: 'none'
  });
}

function generateRandomAppearance(activeGender, keepHairAndSkin = false, prevAppearance = null) {
  const rng = Math.random;
  const gender = activeGender === 'female' ? 'female' : 'male';
  const preset = FACE_PRESETS[gender];
  const prev = prevAppearance ? normalizeAppearance(prevAppearance) : null;
  const facialHair = gender === 'male' && rng() < 0.58
    ? pickFromRng(preset.facialHair, rng).id
    : 'none';
  const glasses = rng() < 0.42 ? pickFromRng(GLASSES_OPTIONS.slice(1), rng).id : 'none';
  return normalizeAppearance({
    gender,
    skinTone: keepHairAndSkin && prev ? prev.skinTone : pickFromRng(SKIN_TONES, rng).id,
    headShape: keepHairAndSkin && prev ? prev.headShape : pickFromRng(HEAD_SHAPES, rng).id,
    eyeStyle: Math.floor(rng() * preset.eyeStyle.length),
    eyeColor: pickFromRng(EYE_COLORS, rng).id,
    browStyle: Math.floor(rng() * preset.browStyle.length),
    mouthStyle: Math.floor(rng() * preset.mouthStyle.length),
    facialHair,
    hairStyle: keepHairAndSkin && prev ? prev.hairStyle : pickFromRng(HAIR_OPTIONS, rng).id,
    hairColor: keepHairAndSkin && prev ? prev.hairColor : pickFromRng(HAIR_COLORS, rng).id,
    glasses,
    headwear: 'none'
  });
}


const DEFAULT_SHOE_COLOR = '#1e293b';
const SHOE_COLORS = [
  { id: 'slate', hex: '#1e293b', label: 'Hitam Arang' },
  { id: 'white', hex: '#f1f5f9', label: 'Putih Bersih' },
  { id: 'navy', hex: '#1e3a8a', label: 'Navy' },
  { id: 'maroon', hex: '#7f1d1d', label: 'Marun' },
  { id: 'tan', hex: '#92400e', label: 'Cokelat Kulit' },
  { id: 'olive', hex: '#3f6212', label: 'Olive' },
  { id: 'stone', hex: '#64748b', label: 'Abu Batu' },
  { id: 'sand', hex: '#d6b892', label: 'Krem Pasir' },
  { id: 'crimson', hex: '#dc2626', label: 'Merah Sport' },
  { id: 'teal', hex: '#0f766e', label: 'Teal' }
];
const SHOE_COLOR_MAP = Object.fromEntries(SHOE_COLORS.map((c) => [c.id, c]));

const STUDIO_TOP_COLORS = [
  { hex: '#1e3a8a', label: 'Biru Navy' },
  { hex: '#0f766e', label: 'Hijau Tosca' },
  { hex: '#b91c1c', label: 'Merah Bata' },
  { hex: '#1f2937', label: 'Hitam Abu' },
  { hex: '#f8fafc', label: 'Putih Bersih' },
  { hex: '#d97706', label: 'Kuning Kunyit' },
  { hex: '#4338ca', label: 'Indigo' },
  { hex: '#166534', label: 'Hijau Ojol' },
  { hex: '#9d174d', label: 'Berry' },
  { hex: '#57534e', label: 'Cokelat Tanah' }
];

const STUDIO_BOTTOM_COLORS = [
  { hex: '#18181b', label: 'Hitam' },
  { hex: '#1e3a5f', label: 'Denim Biru' },
  { hex: '#334155', label: 'Abu Tua' },
  { hex: '#78716c', label: 'Khaki Abu' },
  { hex: '#a16207', label: 'Cokelat Khaki' },
  { hex: '#44403c', label: 'Cokelat Tua' },
  { hex: '#94a3b8', label: 'Abu Terang' },
  { hex: '#e2e8f0', label: 'Putih Tulang' }
];

const CHARACTER_PRESETS = [
  {
    id: 'warga_casual_m',
    label: 'Warga Santai',
    desc: 'Kaus rapi, denim, sneakers putih.',
    gender: 'male',
    appearance: {
      gender: 'male', skinTone: 'warm_light', headShape: 'oval',
      eyeStyle: 4, eyeColor: 'dark_brown', browStyle: 0, mouthStyle: 1,
      facialHair: 'none', hairStyle: 'short_crop', hairColor: 'black',
      glasses: 'none', headwear: 'none'
    },
    outfitId: 'kaos', bottomId: 'jeans', topColor: '#1e3a8a', bottomColor: '#1e3a5f', shoeColor: '#f1f5f9', bagType: 'none'
  },
  {
    id: 'dago_creative_f',
    label: 'Anak Dago',
    desc: 'Flanel hangat, bob rapi, kacamata bulat.',
    gender: 'female',
    appearance: {
      gender: 'female', skinTone: 'fair', headShape: 'heart',
      eyeStyle: 1, eyeColor: 'dark_brown', browStyle: 2, mouthStyle: 0,
      facialHair: 'none', hairStyle: 'bob', hairColor: 'dark_brown',
      glasses: 'round_vintage', headwear: 'none'
    },
    outfitId: 'flanel', bottomId: 'jeans', topColor: '#b91c1c', bottomColor: '#18181b', shoeColor: '#92400e', bagType: 'sling'
  },
  {
    id: 'pejabat_pemkot_m',
    label: 'Staf Pemkot',
    desc: 'Jas formal, sisir belakang, kacamata tipis.',
    gender: 'male',
    appearance: {
      gender: 'male', skinTone: 'light', headShape: 'square',
      eyeStyle: 0, eyeColor: 'black', browStyle: 1, mouthStyle: 0,
      facialHair: 'short_stubble', hairStyle: 'slick_back', hairColor: 'black',
      glasses: 'square_thin', headwear: 'none'
    },
    outfitId: 'jas', bottomId: 'bahan', topColor: '#1f2937', bottomColor: '#18181b', shoeColor: '#1e293b', bagType: 'none'
  },
  {
    id: 'hoodie_street_m',
    label: 'Street Priangan',
    desc: 'Hoodie oversize, undercut, kacamata hitam.',
    gender: 'male',
    appearance: {
      gender: 'male', skinTone: 'tan', headShape: 'diamond',
      eyeStyle: 7, eyeColor: 'hazel', browStyle: 5, mouthStyle: 5,
      facialHair: 'goatee', hairStyle: 'undercut', hairColor: 'chestnut',
      glasses: 'sunglasses', headwear: 'none'
    },
    outfitId: 'hoodie', bottomId: 'jeans', topColor: '#0f766e', bottomColor: '#334155', shoeColor: '#dc2626', bagType: 'sling'
  },
  {
    id: 'anggun_priangan_f',
    label: 'Anggun Kota',
    desc: 'Tunik gamis lembut, rambut panjang lurus.',
    gender: 'female',
    appearance: {
      gender: 'female', skinTone: 'ivory', headShape: 'oval',
      eyeStyle: 0, eyeColor: 'light_brown', browStyle: 0, mouthStyle: 4,
      facialHair: 'none', hairStyle: 'long_straight', hairColor: 'chestnut',
      glasses: 'none', headwear: 'none'
    },
    outfitId: 'gamis', bottomId: 'default', topColor: '#9d174d', bottomColor: '#44403c', shoeColor: '#d6b892', bagType: 'sling'
  },
  {
    id: 'kurir_lincah_m',
    label: 'Rider Kota',
    desc: 'Jaket lapangan, curly short, aktif.',
    gender: 'male',
    appearance: {
      gender: 'male', skinTone: 'caramel', headShape: 'round',
      eyeStyle: 6, eyeColor: 'black', browStyle: 2, mouthStyle: 2,
      facialHair: 'thin_mustache', hairStyle: 'curly_short', hairColor: 'black',
      glasses: 'half_frame', headwear: 'none'
    },
    outfitId: 'ojol', bottomId: 'jeans', topColor: '#166534', bottomColor: '#18181b', shoeColor: '#1e293b', bagType: 'none'
  }
];

Object.assign(window.Priangan, {
  SKY_COLOR,
  QUALITY_PRESETS,
  DEFAULT_GAME_SETTINGS,
  gameSettings,
  loadGameSettings,
  saveGameSettings,
  resolveTouchModeFromSetting,
  isFirebaseConfigured,
  getSanitizedFirebaseConfig,
  formatRupiah,
  JOB_CATEGORY_META,
  JOB_CONFIG,
  JOB_MAP,
  PLOT_BUILDING_DEFS,
  cityConfig,
  housesMap,
  urbanPlotsMap,
  targetVehiclesList,
  bengkelBaySpot,
  SKIN_TONES,
  SKIN_TONE_MAP,
  HEAD_SHAPES,
  EYE_COLORS,
  EYE_COLOR_MAP,
  HAIR_COLORS,
  HAIR_COLOR_MAP,
  HAIR_OPTIONS,
  GLASSES_OPTIONS,
  FACE_PRESETS,
  DEFAULT_SHOE_COLOR,
  SHOE_COLORS,
  SHOE_COLOR_MAP,
  STUDIO_TOP_COLORS,
  STUDIO_BOTTOM_COLORS,
  CHARACTER_PRESETS,
  normalizeAppearance,
  extractAppearanceFromEntity,
  generateDeterministicAppearance,
  generateRandomAppearance
});
window.formatRupiah = formatRupiah;
window.QUALITY_PRESETS = QUALITY_PRESETS;
