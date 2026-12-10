// =========================================================================
// js/firebase-core.js — Konfigurasi Firebase, Autentikasi, Sinkronisasi, Ekonomi & Pekerjaan
// =========================================================================
window.Priangan = window.Priangan || {};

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
// 7. SISTEM ROLEPLAY, ORGANISASI, PEMKOT & EKONOMI RUPIAH
// =========================================================================
const ORG_CONFIG = {
  warga: {
    id: 'warga',
    name: 'Warga Kota Priangan Baru',
    defaultTreasury: 0,
    defaultSalaryBonus: 0,
    ranks: { 0: 'Warga' }
  },
  pemkot: {
    id: 'pemkot',
    name: 'Pemkot Priangan Baru',
    isGovernmentDept: true,
    defaultTreasury: 5000000,
    defaultTaxRate: 5,
    defaultSalaryBonus: 6000,
    ranks: { 1: 'Staf Pemkot', 2: 'Sekretaris Kota', 3: 'Wali Kota' }
  },
  polres: {
    id: 'polres',
    name: 'Kepolisian / Polres Priangan Baru',
    isGovernmentDept: true,
    isFormalDept: true,
    defaultTreasury: 1500000,
    defaultSalaryBonus: 5500,
    ranks: { 1: 'Anggota Polres', 2: 'Komandan Regu', 3: 'Kapolres Priangan' }
  },
  ems: {
    id: 'ems',
    name: 'Dinas Kesehatan & Medis EMS',
    isGovernmentDept: true,
    isFormalDept: true,
    defaultTreasury: 1200000,
    defaultSalaryBonus: 5500,
    ranks: { 1: 'Paramedis EMS', 2: 'Dokter Jaga', 3: 'Kepala Medis EMS' }
  },
  mekanik: {
    id: 'mekanik',
    name: 'Bengkel Resmi & Mekanik Kota',
    isGovernmentDept: true,
    isFormalDept: true,
    defaultTreasury: 1000000,
    defaultSalaryBonus: 5000,
    ranks: { 1: 'Mekanik Kota', 2: 'Montir Senior', 3: 'Kepala Bengkel Kota' }
  },
  warung_kafe: {
    id: 'warung_kafe',
    name: 'Pengusaha Warung & Kafe Priangan',
    defaultTreasury: 650000,
    defaultSalaryBonus: 3000,
    ranks: { 1: 'Koki / Barista', 2: 'Manajer Warung', 3: 'Pengusaha Warung & Kafe' }
  },
  dealer: {
    id: 'dealer',
    name: 'Dealer Otomotif Kota Priangan Baru',
    defaultTreasury: 1800000,
    defaultSalaryBonus: 4500,
    ranks: { 1: 'Sales Showroom', 2: 'Manajer Dealer', 3: 'Pemilik Dealer Otomotif' }
  },
  jurnalis_taksi: {
    id: 'jurnalis_taksi',
    name: 'Media Pers & Armada Taksi Kota',
    defaultTreasury: 750000,
    defaultSalaryBonus: 3500,
    ranks: { 1: 'Reporter & Taksi', 2: 'Redaktur Pelaksana', 3: 'Pimpinan Redaksi & Taksi' }
  },
  // Alias kompatibilitas profil lama
  bidang_keuangan: {
    id: 'bidang_keuangan',
    name: 'Dinas Keuangan & Aset Daerah',
    isGovernmentDept: true,
    isFormalDept: true,
    defaultTreasury: 1500000,
    defaultSalaryBonus: 6000,
    ranks: { 1: 'Staf Keuangan', 2: 'Bendahara Daerah', 3: 'Kepala Bidang Keuangan' }
  },
  bidang_kesehatan: {
    id: 'bidang_kesehatan',
    name: 'Dinas Kesehatan Kota Priangan Baru',
    isGovernmentDept: true,
    isFormalDept: true,
    defaultTreasury: 1000000,
    defaultSalaryBonus: 5000,
    ranks: { 1: 'Staf Kesehatan', 2: 'Sekretaris Kesehatan', 3: 'Kepala Bidang Kesehatan' }
  },
  bidang_keamanan: {
    id: 'bidang_keamanan',
    name: 'Dinas Keamanan & Ketertiban',
    isGovernmentDept: true,
    isFormalDept: true,
    defaultTreasury: 1000000,
    defaultSalaryBonus: 5000,
    ranks: { 1: 'Staf Keamanan', 2: 'Komandan Regu', 3: 'Kepala Bidang Keamanan' }
  },
  bidang_tatakota: {
    id: 'bidang_tatakota',
    name: 'Dinas Tata Kota & Kebersihan',
    isGovernmentDept: true,
    isFormalDept: true,
    defaultTreasury: 1000000,
    defaultSalaryBonus: 5000,
    ranks: { 1: 'Staf Tata Kota', 2: 'Koordinator Tata Kota', 3: 'Kepala Bidang Tata Kota' }
  },
  bos_pasar: {
    id: 'bos_pasar',
    name: 'Juragan Pasar Baru',
    defaultTreasury: 1500000,
    defaultSalaryBonus: 4000,
    ranks: { 1: 'Karyawan Tekstil', 2: 'Manajer Toko', 3: 'Bos Pasar Baru' }
  },
  bengkel_pusat: {
    id: 'bengkel_pusat',
    name: 'Bengkel & Servis Pusat',
    defaultTreasury: 800000,
    defaultSalaryBonus: 3000,
    ranks: { 1: 'Mekanik', 2: 'Kepala Bengkel', 3: 'Pemilik Bengkel & Servis' }
  },
  usaha_kuliner: {
    id: 'usaha_kuliner',
    name: 'Usaha Kuliner & Kopi Priangan',
    defaultTreasury: 450000,
    defaultSalaryBonus: 2500,
    ranks: { 1: 'Barista / Staf Kuliner', 2: 'Manajer Kuliner', 3: 'Pemilik Usaha Kuliner' }
  }
};
const ORG_LIST = [
  'pemkot',
  'polres',
  'ems',
  'mekanik',
  'warung_kafe',
  'dealer',
  'jurnalis_taksi'
];
const FORMAL_DEPT_IDS = ['polres', 'ems', 'mekanik'];

const BUSINESS_CONFIG = {
  kuliner: { id: 'kuliner', name: 'Warung & Kafe Priangan Baru', sector: 'Kuliner & Kafe', orgId: 'warung_kafe', defaultTreasury: 650000, taxDue: 15000 },
  dealer: { id: 'dealer', name: 'Showroom Dealer Otomotif Kota', sector: 'Otomotif & Garasi', orgId: 'dealer', defaultTreasury: 1800000, taxDue: 25000 },
  bengkel: { id: 'bengkel', name: 'Bengkel Resmi & Derek Kota', sector: 'Jasa Mekanik', orgId: 'mekanik', defaultTreasury: 1000000, taxDue: 15000 },
  jurnalis_taksi: { id: 'jurnalis_taksi', name: 'Media Pers & Armada Taksi Kota', sector: 'Media & Transportasi', orgId: 'jurnalis_taksi', defaultTreasury: 750000, taxDue: 15000 }
};
const BUSINESS_IDS = Object.keys(BUSINESS_CONFIG);

// Sistem Pencatatan Permanen (Persistent Slot Locking) untuk Instansi & Bisnis Slot Terbatas
const SINGLE_SLOT_DEFS = [
  {
    path: 'organizations/walikota',
    kind: 'org',
    slotId: 'walikota',
    title: 'Wali Kota Priangan Baru',
    orgId: 'pemkot',
    jobId: 'walikota',
    rankLevel: 3,
    maxSlots: 1
  },
  {
    path: 'organizations/polres',
    kind: 'org',
    slotId: 'polres',
    title: 'Kepolisian / Polres Priangan',
    orgId: 'polres',
    jobId: 'polres',
    rankLevel: 2,
    maxSlots: 3
  },
  {
    path: 'organizations/ems',
    kind: 'org',
    slotId: 'ems',
    title: 'Tim Medis / Dokter EMS',
    orgId: 'ems',
    jobId: 'ems',
    rankLevel: 2,
    maxSlots: 3
  },
  {
    path: 'organizations/mekanik',
    kind: 'org',
    slotId: 'mekanik',
    title: 'Mekanik Bengkel Kota',
    orgId: 'mekanik',
    jobId: 'mekanik',
    rankLevel: 2,
    maxSlots: 3
  },
  {
    path: 'businesses/warung_kafe',
    kind: 'biz',
    slotId: 'warung_kafe',
    mirrorBizId: 'kuliner',
    title: 'Pengusaha Warung & Kafe',
    orgId: 'warung_kafe',
    jobId: 'warung_kafe',
    rankLevel: 3,
    maxSlots: 3
  },
  {
    path: 'businesses/dealer',
    kind: 'biz',
    slotId: 'dealer',
    mirrorBizId: 'dealer',
    title: 'Dealer Otomotif Kota',
    orgId: 'dealer',
    jobId: 'dealer',
    rankLevel: 3,
    maxSlots: 2
  },
  {
    path: 'businesses/jurnalis_taksi',
    kind: 'biz',
    slotId: 'jurnalis_taksi',
    mirrorBizId: 'jurnalis_taksi',
    title: 'Jurnalis Media & Sopir Taksi',
    orgId: 'jurnalis_taksi',
    jobId: 'jurnalis_taksi',
    rankLevel: 3,
    maxSlots: 3
  }
];
const SINGLE_SLOT_BY_PATH = new Map(SINGLE_SLOT_DEFS.map((d) => [d.path, d]));
const SINGLE_SLOT_BY_ORG = new Map(SINGLE_SLOT_DEFS.map((d) => [d.orgId, d]));
const SINGLE_SLOT_BY_JOB = new Map(SINGLE_SLOT_DEFS.map((d) => [d.jobId, d]));
const singleSlotsMap = new Map();
SINGLE_SLOT_DEFS.forEach((def) => {
  singleSlotsMap.set(def.path, {
    ...def,
    holderUid: null,
    holderName: '',
    holders: {},
    assignedAt: 0,
    lastSeen: 0,
    vacatedAt: 0
  });
});

function getSingleSlotDefForMembership(orgId, rankLevel) {
  if (Number(rankLevel) < 1 || !orgId || orgId === 'warga') return null;
  const def = SINGLE_SLOT_BY_ORG.get(orgId) || null;
  if (!def) return null;
  if (def.orgId === 'pemkot' && Number(rankLevel) !== 3) return null;
  return def;
}

function getSingleSlotState(slotPath) {
  return singleSlotsMap.get(slotPath) || null;
}

function getSlotHoldersMap(entry) {
  if (!entry || typeof entry !== 'object') return {};
  const out = {};
  if (entry.holders && typeof entry.holders === 'object') {
    Object.entries(entry.holders).forEach(([uid, info]) => {
      if (uid && info && typeof info === 'object') {
        out[uid] = {
          uid,
          name: String(info.name || info.holderName || 'Warga').slice(0, 28),
          rankLevel: Number(info.rankLevel || 1),
          assignedAt: Number(info.assignedAt || 0),
          lastSeen: Number(info.lastSeen || 0)
        };
      }
    });
  }
  if (entry.holderUid && !out[entry.holderUid]) {
    out[entry.holderUid] = {
      uid: entry.holderUid,
      name: String(entry.holderName || 'Warga').slice(0, 28),
      rankLevel: Number(entry.rankLevel || 3),
      assignedAt: Number(entry.assignedAt || 0),
      lastSeen: Number(entry.lastSeen || 0)
    };
  }
  return out;
}

function getSlotHoldersList(entry) {
  return Object.values(getSlotHoldersMap(entry)).sort((a, b) => (a.assignedAt || 0) - (b.assignedAt || 0));
}

function getSlotMaxCount(defOrPath) {
  const def = typeof defOrPath === 'string' ? SINGLE_SLOT_BY_PATH.get(defOrPath) : defOrPath;
  return Math.max(1, Number(def?.maxSlots || 1));
}

function getSlotOccupancyInfo(slotPath) {
  const def = SINGLE_SLOT_BY_PATH.get(slotPath);
  const st = singleSlotsMap.get(slotPath);
  const maxSlots = getSlotMaxCount(def);
  const holders = getSlotHoldersList(st);
  const used = Math.min(maxSlots, holders.length);
  return {
    def,
    state: st,
    maxSlots,
    holders,
    used,
    available: Math.max(0, maxSlots - used),
    isFull: used >= maxSlots
  };
}

function formatSlotLastSeenLabel(ts) {
  const n = Number(ts || 0);
  if (!n) return 'Belum tercatat';
  const diffSec = Math.max(0, Math.floor((Date.now() - n) / 1000));
  if (diffSec < 60) return 'Baru saja';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} mnt lalu`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr} jam lalu`;
  return `${Math.floor(diffHr / 24)} hari lalu`;
}
const businessesMap = new Map();
BUSINESS_IDS.forEach((bid) => {
  const b = BUSINESS_CONFIG[bid];
  businessesMap.set(bid, {
    id: bid,
    name: b.name,
    sector: b.sector,
    orgId: b.orgId,
    treasury: b.defaultTreasury,
    taxDue: b.taxDue,
    active: true,
    lastTaxAt: 0
  });
});

function getRankTitleForOrg(orgId, rankLevel) {
  const cfg = ORG_CONFIG[orgId] || ORG_CONFIG.warga;
  const lvl = Math.max(0, Math.min(3, Math.round(Number(rankLevel) || 0)));
  if (lvl === 0 || orgId === 'warga') return 'Warga';
  return cfg.ranks[lvl] || cfg.ranks[1] || 'Anggota';
}

const STORAGE_KEY = 'bandung_rp_state_v1';
const FABRIC_COLORS = [
  { label: 'Hitam', hex: '#18181b' },
  { label: 'Putih', hex: '#f8fafc' },
  { label: 'Merah Maroon', hex: '#7f1d1d' },
  { label: 'Biru Navy', hex: '#1e3a8a' },
  { label: 'Hijau Army', hex: '#365314' },
  { label: 'Krem / Khaki', hex: '#d6c7a9' },
  { label: 'Kuning Mustard', hex: '#ca8a04' },
  { label: 'Ungu', hex: '#6b21a8' },
  { label: 'Pink Pastel', hex: '#f472b6' },
  { label: 'Abu-abu', hex: '#64748b' }
];
const SHIRT_COLORS = FABRIC_COLORS;

const FASHION_TOPS = [
  { id: 'kaos', name: 'Kaos Polos Warga', price: 0, desc: 'Kaos santai harian khas warga Kota Priangan Baru.' },
  { id: 'flanel', name: 'Kemeja Flanel / Kotak-Kotak Khas Priangan Baru', price: 25000, desc: 'Motif kotak-kotak distro khas Priangan Baru.' },
  { id: 'hoodie', name: 'Jaket Hoodie / Bomber Distro', price: 45000, desc: 'Hoodie hangat dengan tudung & saku depan untuk udara sejuk Priangan Baru.' },
  { id: 'jas', name: 'Jas Formal / Setelan Kantor Pemkot', price: 75000, desc: 'Setelan jas rapi berdasi untuk dinas & rapat Balai Kota.' },
  { id: 'ojol', name: 'Jaket Ojol / Rompi Lapangan', price: 35000, desc: 'Jaket rompi reflektor terang untuk kurir & pengemudi jalanan.' },
  { id: 'gamis', name: "Gamis / Tunik & Hijab Syar'i", price: 40000, desc: 'Potongan tunik/gamis panjang yang anggun dan nyaman dipakai.' }
];
const FASHION_BOTTOMS = [
  { id: 'default', name: 'Celana Dasar Warga', price: 0, desc: 'Celana kain standar bawaan saat tiba di Priangan Baru.', wardrobeOnly: true },
  { id: 'jeans', name: 'Celana Jeans Biru / Hitam', price: 20000, desc: 'Celana denim kasual dengan lipatan bawah rapi.' },
  { id: 'bahan', name: 'Celana Bahan / Formal', price: 30000, desc: 'Celana bahan lengkap dengan sabuk gesper emas.' },
  { id: 'rok', name: 'Rok Panjang', price: 25000, desc: 'Rok panjang modis yang serasi dipadukan dengan tunik atau kemeja.' }
];
const FASHION_HATS = [
  { id: 'none', name: 'Tanpa Topi', price: 0, desc: 'Tampil natural tanpa penutup kepala tambahan.' },
  { id: 'cap', name: 'Topi Baseball / Snapback Distro', price: 15000, desc: 'Topi distro gaya anak muda Priangan Baru.' },
  { id: 'beanie', name: 'Topi Kupluk / Beanie', price: 15000, desc: 'Kupluk rajut hangat cocok untuk malam hari di perbukitan Priangan Baru.' },
  { id: 'helmet', name: 'Helm Motor Matic', price: 25000, desc: 'Helm pelindung standar lengkap dengan kaca visor.' }
];
const HAIR_OPTIONS = [
  { id: 'short', name: 'Rambut Pendek', gender: 'male', desc: 'Potongan rambut pendek rapi.' },
  { id: 'long', name: 'Rambut Panjang', gender: 'female', desc: 'Rambut panjang terurai di bahu.' },
  { id: 'hijab', name: 'Berhijab', gender: 'female', desc: 'Kerudung menutup kepala & bahu dengan warna kain pilihan.' }
];
const SKIN_TONES = [
  { id: 'fair', hex: '#fde0c8', label: 'Cerah' },
  { id: 'light', hex: '#f3cfb2', label: 'Kuning Langsat' },
  { id: 'tan', hex: '#d8a47f', label: 'Sawo Matang' },
  { id: 'brown', hex: '#b67d54', label: 'Cokelat Hangat' },
  { id: 'deep', hex: '#7c4d32', label: 'Gelap Eksotis' }
];
const GLASSES_OPTIONS = [
  { id: 'none', name: 'Tanpa Kacamata', desc: 'Tampilan wajah natural tanpa kacamata.' },
  { id: 'casual', name: 'Kacamata Baca Klasik', desc: 'Bingkai ringan cocok untuk aktivitas kota & kantor.' },
  { id: 'sunglasses', name: 'Kacamata Hitam Gaya', desc: 'Lensa gelap keren untuk berkendara siang hari.' }
];
const BAG_OPTIONS = [
  { id: 'none', name: 'Tanpa Tas Selempang', desc: 'Tampilan ringkas tanpa tas tambahan.' },
  { id: 'sling', name: 'Tas Selempang Harian', desc: 'Tas selempang praktis di bahu & dada.' }
];
const OUTFIT_PRESETS_DEFAULT = [
  { slot: 0, label: 'Santai', saved: false, outfitId: 'kaos', bottomId: 'default', hatType: 'none', topColor: '#1e3a8a', bottomColor: '#18181b', hijabColor: '#f8fafc', glassesType: 'none', bagType: 'none' },
  { slot: 1, label: 'Dinas', saved: false, outfitId: 'jas', bottomId: 'bahan', hatType: 'none', topColor: '#1e293b', bottomColor: '#111827', hijabColor: '#f8fafc', glassesType: 'casual', bagType: 'none' },
  { slot: 2, label: 'Komunitas', saved: false, outfitId: 'hoodie', bottomId: 'jeans', hatType: 'cap', topColor: '#0f766e', bottomColor: '#1e3a8a', hijabColor: '#f8fafc', glassesType: 'sunglasses', bagType: 'sling' }
];
const EMOTE_POSES = [
  { id: 'none', icon: '🧍', label: 'Normal (Berdiri)' },
  { id: 'sit', icon: '🪑', label: 'Duduk Santai' },
  { id: 'wave', icon: '👋', label: 'Lambaikan Tangan' },
  { id: 'salute', icon: '🫡', label: 'Hormat' },
  { id: 'clap', icon: '👏', label: 'Tepuk Tangan' }
];
const COOKING_RECIPES = [
  {
    id: 'cook_ikan_bakar',
    resultId: 'ikan_bakar_priangan',
    name: 'Ikan Bakar Priangan',
    icon: '🐟',
    desc: 'Panggang Ikan Nila segar (+50% Lapar, +35% Stamina).',
    ingredients: [{ id: 'ikan_nila', qty: 1 }, { id: 'beras_lauk', qty: 1 }]
  },
  {
    id: 'cook_kopi_susu',
    resultId: 'kopi_susu_sunda',
    name: 'Kopi Susu Gula Aren',
    icon: '🧋',
    desc: 'Seduh Biji Kopi Mentah, Susu & Gula Aren (+45% Haus, +55% Stamina).',
    ingredients: [{ id: 'biji_kopi_mentah', qty: 1 }, { id: 'susu_segar', qty: 1 }, { id: 'gula_aren', qty: 1 }]
  },
  {
    id: 'cook_nasgor',
    resultId: 'nasgor_spesial',
    name: 'Nasi Goreng Kampung Spesial',
    icon: '🍳',
    desc: 'Olahan Beras & Lauk Segar ala Dapur Rumah (+65% Lapar, +45% Stamina).',
    ingredients: [{ id: 'beras_lauk', qty: 2 }]
  },
  {
    id: 'cook_teh_sereh',
    resultId: 'teh_sereh_hangat',
    name: 'Bandrek Susu Gula Aren',
    icon: '🍵',
    desc: 'Minuman hangat tradisional Sunda (+40% Haus, +45% Stamina, +15 HP).',
    ingredients: [{ id: 'gula_aren', qty: 1 }, { id: 'susu_segar', qty: 1 }]
  }
];
const BLACK_MARKET_CATALOG = [
  { id: 'alat_pembobol', price: 45000, minStreetRep: 10 },
  { id: 'jaket_bayangan', price: 65000, minStreetRep: 10 },
  { id: 'kotak_p3k', price: 28000, minStreetRep: 10 }
];
const MAX_STASH_SLOTS = 24;
const NEWBIE_GUIDE_STORAGE_KEY = 'priangan_rp_guide_v2b';
function sanitizeHexColor(hex, fallbackHex) {
  return /^#[0-9a-fA-F]{6}$/.test(hex || '') ? hex.toLowerCase() : fallbackHex;
}

function normalizeOutfitPresets(rawArr) {
  return OUTFIT_PRESETS_DEFAULT.map((def, idx) => {
    const src = Array.isArray(rawArr) && rawArr[idx] && typeof rawArr[idx] === 'object' ? rawArr[idx] : {};
    return {
      slot: idx,
      label: def.label,
      saved: Boolean(src.saved),
      outfitId: FASHION_TOPS.some((t) => t.id === src.outfitId) ? src.outfitId : def.outfitId,
      bottomId: FASHION_BOTTOMS.some((b) => b.id === src.bottomId) ? src.bottomId : def.bottomId,
      hatType: FASHION_HATS.some((h) => h.id === src.hatType) ? src.hatType : def.hatType,
      topColor: sanitizeHexColor(src.topColor, def.topColor),
      bottomColor: sanitizeHexColor(src.bottomColor, def.bottomColor),
      hijabColor: sanitizeHexColor(src.hijabColor, def.hijabColor),
      glassesType: GLASSES_OPTIONS.some((g) => g.id === src.glassesType) ? src.glassesType : def.glassesType,
      bagType: BAG_OPTIONS.some((b) => b.id === src.bagType) ? src.bagType : def.bagType
    };
  });
}

function normalizeOwnedOutfits(rawArr, currentOutfit, currentBottom, currentHat) {
  const set = new Set(['top:kaos', 'bot:default', 'hat:none']);
  if (Array.isArray(rawArr)) {
    rawArr.forEach((v) => {
      if (typeof v === 'string' && v.trim()) set.add(v.trim());
    });
  }
  if (currentOutfit) set.add(`top:${currentOutfit}`);
  if (currentBottom) set.add(`bot:${currentBottom}`);
  if (currentHat) set.add(`hat:${currentHat}`);
  return Array.from(set);
}

function isOutfitOwned(category, itemId, ownedArr) {
  if (category === 'tops' && itemId === 'kaos') return true;
  if (category === 'bottoms' && itemId === 'default') return true;
  if (category === 'hats' && itemId === 'none') return true;
  const prefix = category === 'tops' ? 'top:' : (category === 'bottoms' ? 'bot:' : 'hat:');
  return Array.isArray(ownedArr) && ownedArr.includes(`${prefix}${itemId}`);
}


const DEFAULT_RP_STATE = {
  hp: 100,
  hunger: 100,
  thirst: 100,
  stamina: 100,
  cash: 50000,
  bank: 250000,
  scooterCondition: 100,
  activeJobId: null,
  onDuty: false,
  carryProp: 'none',
  isDowned: false,
  cuffedUntil: 0,
  playerName: 'Asep Sunandar',
  shirtColor: '#1e3a8a',
  skinColor: '#f3cfb2',
  gender: 'male',
  hairStyle: 'short',
  outfitId: 'kaos',
  bottomId: 'default',
  topColor: '#1e3a8a',
  bottomColor: '#18181b',
  hijabColor: '#f8fafc',
  hatType: 'none',
  glassesType: 'none',
  bagType: 'none',
  outfitPresets: normalizeOutfitPresets(null),
  ownedOutfits: ['top:kaos', 'bot:default', 'hat:none'],
  ownedVehicles: ['matic'],
  activeVehicleId: 'matic',
  vehicleType: 'motor',
  vehicleColor: '#dc2626',
  rentedVehicleId: null,
  rentedVehicleUntil: 0,
  orgId: 'warga',
  rankLevel: 0,
  rankTitle: 'Warga',
  financeAccess: false,
  publicRep: 0,
  streetRep: 0,
  paguyubanId: '',
  paguyubanName: '',
  houseStash: [],
  inventory: []
};

const MAX_INVENTORY_SLOTS = 12;
const INVENTORY_ITEMS_CATALOG = [
  {
    id: 'kopi_hitam',
    name: 'Kopi Hitam Priangan',
    icon: '☕',
    category: 'Konsumsi',
    price: 5000,
    permanent: false,
    warung: true,
    thirstDelta: 20,
    staminaDelta: 35,
    desc: 'Kopi tubruk hangat racikan warung Priangan Baru (+20% Haus, +35% Stamina).',
    rpAction: 'Meminum Kopi Hitam hangat'
  },
  {
    id: 'nasbung',
    name: 'Nasi Bungkus Komplit',
    icon: '🍛',
    category: 'Konsumsi',
    price: 15000,
    permanent: false,
    warung: true,
    hungerDelta: 45,
    staminaDelta: 25,
    desc: 'Paket nasi daun pisang lengkap dengan lauk khas Sunda (+45% Lapar, +25% Stamina).',
    rpAction: 'Menyantap Nasi Bungkus komplit'
  },
  {
    id: 'toolkit',
    name: 'Toolkit Montir',
    icon: '🔧',
    category: 'Alat Kerja',
    price: 50000,
    permanent: false,
    warung: true,
    desc: 'Perkakas kunci pas & obeng untuk pengecekan kendaraan RP.',
    rpAction: 'Menggunakan Toolkit perbaikan mesin'
  },
  {
    id: 'kotak_p3k',
    name: 'Kotak P3K Resmi',
    icon: '🩹',
    category: 'Alat Kerja',
    price: 35000,
    permanent: false,
    warung: true,
    hpDelta: 40,
    desc: 'Perlengkapan perban & antiseptik pertolongan pertama (+40 HP saat digunakan).',
    rpAction: 'Membuka Kotak P3K Medis'
  },
  {
    id: 'handy_talky',
    name: 'Handy Talky (HT)',
    icon: '📻',
    category: 'Alat Kerja',
    price: 100000,
    permanent: true,
    warung: true,
    desc: 'Radio komunikasi warga & petugas (Alat Permanen, tidak habis dipakai).',
    rpAction: 'Berbicara lewat Handy Talky'
  },
  {
    id: 'payung',
    name: 'Payung Lipat',
    icon: '☂️',
    category: 'Umum',
    price: 20000,
    permanent: true,
    warung: false,
    desc: 'Payung lipat praktis untuk cuaca Priangan Baru (Alat Permanen).',
    rpAction: 'Membuka Payung Lipat'
  },
  {
    id: 'batagor',
    name: 'Batagor Priangan Baru',
    icon: '🥟',
    category: 'Konsumsi',
    price: 15000,
    permanent: false,
    warung: false,
    hungerDelta: 35,
    thirstDelta: 0,
    desc: 'Batagor khas Priangan Baru dengan bumbu kacang (+35% Hunger saat digunakan).',
    rpAction: 'Menyantap Batagor Priangan Baru'
  },
  {
    id: 'seblak',
    name: 'Seblak Ceker Pedas',
    icon: '🍲',
    category: 'Konsumsi',
    price: 18000,
    permanent: false,
    warung: false,
    hungerDelta: 45,
    thirstDelta: -5,
    desc: 'Seblak kerupuk & ceker pedas gurih (+45% Hunger, -5% Thirst saat digunakan).',
    rpAction: 'Menyantap Seblak Ceker Pedas'
  },
  {
    id: 'cuanki',
    name: 'Cuanki Serayu',
    icon: '🍜',
    category: 'Konsumsi',
    price: 15000,
    permanent: false,
    warung: false,
    hungerDelta: 30,
    thirstDelta: 15,
    desc: 'Semangkuk cuanki kuah hangat (+30% Hunger, +15% Thirst saat digunakan).',
    rpAction: 'Menyantap Cuanki Serayu hangat'
  },
  {
    id: 'esteh',
    name: 'Es Teh Manis',
    icon: '🧋',
    category: 'Konsumsi',
    price: 5000,
    permanent: false,
    warung: false,
    hungerDelta: 0,
    thirstDelta: 40,
    desc: 'Es teh manis segar pelepas dahaga (+40% Thirst saat digunakan).',
    rpAction: 'Meminum Es Teh Manis segar'
  },
  {
    id: 'obat_pusing',
    name: 'Obat Pusing / Vitamin Energi',
    icon: '💊',
    category: 'Kesehatan',
    price: 15000,
    permanent: false,
    warung: false,
    hpDelta: 25,
    hungerDelta: 15,
    thirstDelta: 10,
    desc: 'Suplemen & pereda sakit kepala resmi Dinkes (+25 HP, +15% Hunger, +10% Thirst).',
    rpAction: 'Meminum Obat Pusing & Vitamin Energi'
  },
  {
    id: 'cairan_infus',
    name: 'Cairan Infus',
    icon: '💉',
    category: 'Kesehatan',
    price: 25000,
    permanent: false,
    warung: false,
    hpDelta: 45,
    thirstDelta: 30,
    desc: 'Cairan infus medis darurat Dinkes (+45 HP, +30% Thirst saat digunakan).',
    rpAction: 'Menggunakan Cairan Infus Medis'
  },
  {
    id: 'formulir_sim',
    name: 'Formulir SIM',
    icon: '📋',
    category: 'Dokumen',
    price: 0,
    permanent: false,
    warung: false,
    desc: 'Blangko formulir penerbitan SIM resmi Dishub.',
    rpAction: 'Memeriksa Formulir SIM Dishub'
  },
  {
    id: 'kartu_sim',
    name: 'Kartu SIM / Izin Mengemudi Resmi',
    icon: '🪪',
    category: 'Dokumen',
    price: 50000,
    permanent: true,
    warung: false,
    desc: 'Kartu Izin Mengemudi resmi dari Dinas Perhubungan Priangan Baru.',
    rpAction: 'Menunjukkan Kartu SIM Resmi Dishub'
  },
  {
    id: 'borgol',
    name: 'Borgol Dinas',
    icon: '⛓️',
    category: 'Alat Kerja',
    price: 0,
    permanent: true,
    warung: false,
    desc: 'Borgol standar operasional Dinas Keamanan & Satpol PP.',
    rpAction: 'Menyiapkan Borgol Dinas Keamanan'
  },
  {
    id: 'surat_tilang',
    name: 'Surat Tilang',
    icon: '🧾',
    category: 'Dokumen',
    price: 0,
    permanent: false,
    warung: false,
    desc: 'Blangko resmi surat tilang pelanggaran lalu lintas & ketertiban.',
    rpAction: 'Memegang Buku Surat Tilang Resmi'
  },
  {
    id: 'izin_keramaian',
    name: 'Surat Izin Keramaian / Acara',
    icon: '🎟️',
    category: 'Dokumen',
    price: 60000,
    permanent: true,
    warung: false,
    desc: 'Dokumen izin resmi acara warga dari Dinas Keamanan & Kepolisian.',
    rpAction: 'Menunjukkan Surat Izin Keramaian Resmi'
  },
  {
    id: 'gorengan',
    name: 'Gorengan Hangat',
    icon: '🍤',
    category: 'Konsumsi',
    price: 5000,
    permanent: false,
    warung: false,
    hungerDelta: 22,
    thirstDelta: -3,
    desc: 'Aneka bala-bala & gehu hangat khas Priangan Baru (+22% Hunger).',
    rpAction: 'Menyantap Gorengan Hangat'
  },
  {
    id: 'ban_oli',
    name: 'Ban Cadangan / Oli Mesin',
    icon: '🛞',
    category: 'Alat Kerja',
    price: 35000,
    permanent: false,
    warung: false,
    repairVehicleDelta: 55,
    desc: 'Paket suku cadang perawatan motor (+55% Kondisi Motor saat digunakan).',
    rpAction: 'Memasang Ban Cadangan & Mengganti Oli Motor'
  },
  {
    id: 'tiket_wisata',
    name: 'Tiket Tur Museum Asia Afrika',
    icon: '🎫',
    category: 'Dokumen',
    price: 15000,
    permanent: false,
    warung: false,
    desc: 'Tiket kunjungan resmi pemandu Museum Asia Afrika.',
    rpAction: 'Menunjukkan Tiket Tur Museum Asia Afrika'
  },
  {
    id: 'ikan_nila',
    name: 'Ikan Nila Danau',
    icon: '🐟',
    category: 'Hasil Panen',
    price: 12000,
    sellPrice: 12000,
    permanent: false,
    warung: false,
    desc: 'Ikan nila segar hasil pancingan Danau Taman Kota. Jual ke Pengepul Timur.',
    rpAction: 'Menimbang Ikan Nila segar hasil pancing'
  },
  {
    id: 'ikan_mas',
    name: 'Ikan Mas Priangan',
    icon: '🐠',
    category: 'Hasil Panen',
    price: 18000,
    sellPrice: 18000,
    permanent: false,
    warung: false,
    desc: 'Ikan mas gemuk tangkapan Danau Taman Kota. Jual ke Pengepul Timur.',
    rpAction: 'Menunjukkan Ikan Mas Priangan tangkapan'
  },
  {
    id: 'ikan_patin',
    name: 'Ikan Patin Jumbo',
    icon: '🐡',
    category: 'Hasil Panen',
    price: 30000,
    sellPrice: 30000,
    permanent: false,
    warung: false,
    desc: 'Ikan patin besar bernilai tinggi dari perairan dalam Danau. Jual ke Pengepul Timur.',
    rpAction: 'Memegang Ikan Patin Jumbo hasil pancing'
  },
  {
    id: 'batu_kali',
    name: 'Batu Kali Tambang',
    icon: '🪨',
    category: 'Hasil Panen',
    price: 15000,
    sellPrice: 15000,
    permanent: false,
    warung: false,
    desc: 'Bongkahan batu kali berkualitas dari Bukit Tambang Barat. Jual ke Pengepul Timur.',
    rpAction: 'Mengangkat bongkahan Batu Kali Tambang'
  },
  {
    id: 'bijih_besi',
    name: 'Bijih Besi Mentah',
    icon: '⛓️',
    category: 'Hasil Panen',
    price: 24000,
    sellPrice: 24000,
    permanent: false,
    warung: false,
    desc: 'Bijih besi berkilau dari galian Bukit Tambang. Jual ke Pengepul Timur.',
    rpAction: 'Memeriksa bongkahan Bijih Besi Mentah'
  },
  {
    id: 'bijih_emas',
    name: 'Bijih Emas Priangan',
    icon: '🪙',
    category: 'Hasil Panen',
    price: 36000,
    sellPrice: 36000,
    permanent: false,
    warung: false,
    desc: 'Urat emas langka dari tebing Bukit Tambang. Jual mahal ke Pengepul Timur.',
    rpAction: 'Memegang bongkahan Bijih Emas Priangan'
  },
  {
    id: 'beras_lauk',
    name: 'Beras & Lauk Segar',
    icon: '🍚',
    category: 'Bahan Masak',
    price: 8000,
    permanent: false,
    warung: true,
    desc: 'Bahan masakan dapur rumah untuk mengolah Nasi Goreng & Ikan Bakar.',
    rpAction: 'Menyiapkan Beras & Lauk Segar'
  },
  {
    id: 'biji_kopi_mentah',
    name: 'Biji Kopi Priangan',
    icon: '🫘',
    category: 'Bahan Masak',
    price: 6000,
    permanent: false,
    warung: true,
    desc: 'Biji kopi sangrai khas Priangan untuk diseduh di Dapur Rumah.',
    rpAction: 'Menggiling Biji Kopi Priangan'
  },
  {
    id: 'susu_segar',
    name: 'Susu Sapi Segar',
    icon: '🥛',
    category: 'Bahan Masak',
    price: 5000,
    permanent: false,
    warung: true,
    thirstDelta: 20,
    staminaDelta: 15,
    desc: 'Susu murni segar (+20% Haus, +15% Stamina) atau bahan Kopi Susu.',
    rpAction: 'Meminum Susu Sapi Segar'
  },
  {
    id: 'gula_aren',
    name: 'Gula Aren Asli',
    icon: '🍯',
    category: 'Bahan Masak',
    price: 4000,
    permanent: false,
    warung: true,
    desc: 'Pemanis alami Sunda untuk racikan Kopi Susu & Bandrek.',
    rpAction: 'Menimbang Gula Aren Asli'
  },
  {
    id: 'ikan_bakar_priangan',
    name: 'Ikan Bakar Priangan',
    icon: '🐟',
    category: 'Bekal Dapur',
    price: 25000,
    permanent: false,
    warung: false,
    hungerDelta: 50,
    staminaDelta: 35,
    desc: 'Masakan rumahan gurih (+50% Lapar, +35% Stamina).',
    rpAction: 'Menyantap bekal Ikan Bakar Priangan'
  },
  {
    id: 'kopi_susu_sunda',
    name: 'Kopi Susu Gula Aren',
    icon: '🧋',
    category: 'Bekal Dapur',
    price: 18000,
    permanent: false,
    warung: false,
    thirstDelta: 45,
    staminaDelta: 55,
    desc: 'Kopi susu rumahan anti-lelah (+45% Haus, +55% Stamina).',
    rpAction: 'Menyeruput Kopi Susu Gula Aren'
  },
  {
    id: 'nasgor_spesial',
    name: 'Nasi Goreng Kampung Spesial',
    icon: '🍳',
    category: 'Bekal Dapur',
    price: 22000,
    permanent: false,
    warung: false,
    hungerDelta: 65,
    staminaDelta: 45,
    desc: 'Nasi goreng porsi besar (+65% Lapar, +45% Stamina).',
    rpAction: 'Menyantap Nasi Goreng Kampung Spesial'
  },
  {
    id: 'teh_sereh_hangat',
    name: 'Bandrek Susu Gula Aren',
    icon: '🍵',
    category: 'Bekal Dapur',
    price: 15000,
    permanent: false,
    warung: false,
    hpDelta: 15,
    thirstDelta: 40,
    staminaDelta: 45,
    desc: 'Minuman rempah penghangat tubuh (+15 HP, +40% Haus, +45% Stamina).',
    rpAction: 'Meminum Bandrek Susu Gula Aren'
  },
  {
    id: 'alat_pembobol',
    name: 'Lockpick Kit Pasar Gelap',
    icon: '🗝️',
    category: 'Pasar Gelap',
    price: 45000,
    permanent: true,
    warung: false,
    desc: 'Perangkat mekanis khusus Gang Penadah untuk skenario pembobolan RP.',
    rpAction: 'Menyiapkan Lockpick Kit'
  },
  {
    id: 'jaket_bayangan',
    name: 'Rompi Penguat Stamina',
    icon: '🦺',
    category: 'Pasar Gelap',
    price: 65000,
    permanent: false,
    warung: false,
    hpDelta: 30,
    staminaDelta: 80,
    desc: 'Perbekalan taktis Pasar Gelap (+30 HP, +80% Stamina).',
    rpAction: 'Menggunakan perlengkapan taktis'
  }
];
const INVENTORY_ITEM_MAP = new Map(INVENTORY_ITEMS_CATALOG.map((it) => [it.id, it]));

function normalizeInventoryArray(rawInv, maxSlots = MAX_INVENTORY_SLOTS) {
  let arr = [];
  if (Array.isArray(rawInv)) {
    arr = rawInv.filter((entry) => entry !== null && entry !== undefined);
  } else if (rawInv && typeof rawInv === 'object') {
    arr = Object.values(rawInv).filter((entry) => entry !== null && entry !== undefined);
  }
  const merged = new Map();
  arr.forEach((entry) => {
    if (!entry || typeof entry !== 'object') return;
    const id = typeof entry.id === 'string' ? entry.id.trim().slice(0, 32) : '';
    if (!id) return;
    const qty = Math.floor(Number(entry.qty || 0));
    if (!Number.isFinite(qty) || qty <= 0) return;
    const def = INVENTORY_ITEM_MAP.get(id);
    const existing = merged.get(id);
    if (existing) {
      existing.qty = Math.min(999, existing.qty + qty);
    } else {
      merged.set(id, {
        id,
        name: def ? def.name : String(entry.name || id).slice(0, 36),
        icon: def ? def.icon : String(entry.icon || '📦').slice(0, 8),
        category: def ? def.category : String(entry.category || 'Umum').slice(0, 20),
        qty: Math.min(999, qty)
      });
    }
  });
  return Array.from(merged.values()).slice(0, maxSlots);
}

const SHOP_MENU = [
  { id: 'batagor', name: 'Batagor Priangan Baru', icon: '🥟', category: 'Konsumsi', price: 15000, hungerDelta: 35, thirstDelta: 0, effectLabel: '+35% Hunger (Masuk Tas [B])' },
  { id: 'seblak', name: 'Seblak Ceker Pedas', icon: '🍲', category: 'Konsumsi', price: 18000, hungerDelta: 45, thirstDelta: -5, effectLabel: '+45% Hunger, -5% Thirst (Masuk Tas [B])' },
  { id: 'cuanki', name: 'Cuanki Serayu', icon: '🍜', category: 'Konsumsi', price: 15000, hungerDelta: 30, thirstDelta: 15, effectLabel: '+30% Hunger, +15% Thirst (Masuk Tas [B])' },
  { id: 'esteh', name: 'Es Teh Manis', icon: '🧋', category: 'Konsumsi', price: 5000, hungerDelta: 0, thirstDelta: 40, effectLabel: '+40% Thirst (Masuk Tas [B])' }
];

function loadRpState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_RP_STATE, ownedOutfits: [...DEFAULT_RP_STATE.ownedOutfits], inventory: [] };
    const parsed = JSON.parse(raw);
    const savedJob = parsed.activeJobId && JOB_MAP[parsed.activeJobId] ? parsed.activeJobId : null;
    const savedGender = parsed.gender === 'female' ? 'female' : 'male';
    const savedHair = savedGender === 'male'
      ? (parsed.hairStyle === 'long' ? 'long' : 'short')
      : (parsed.hairStyle === 'hijab' ? 'hijab' : (parsed.hairStyle === 'short' ? 'short' : 'long'));
    const savedOutfit = FASHION_TOPS.some((t) => t.id === parsed.outfitId) ? parsed.outfitId : 'kaos';
    const savedBottom = FASHION_BOTTOMS.some((b) => b.id === parsed.bottomId) ? parsed.bottomId : 'default';
    const savedHat = FASHION_HATS.some((h) => h.id === parsed.hatType) ? parsed.hatType : 'none';
    const savedTopColor = sanitizeHexColor(parsed.topColor || parsed.shirtColor, DEFAULT_RP_STATE.topColor);
    const savedBottomColor = sanitizeHexColor(parsed.bottomColor, DEFAULT_RP_STATE.bottomColor);
    const savedHijabColor = sanitizeHexColor(parsed.hijabColor, DEFAULT_RP_STATE.hijabColor);
    const savedSkinColor = sanitizeHexColor(parsed.skinColor, DEFAULT_RP_STATE.skinColor);
    const savedGlasses = GLASSES_OPTIONS.some((g) => g.id === parsed.glassesType) ? parsed.glassesType : 'none';
    const savedBag = BAG_OPTIONS.some((b) => b.id === parsed.bagType) ? parsed.bagType : 'none';
    const savedName = typeof parsed.playerName === 'string' && parsed.playerName.trim()
      ? parsed.playerName.trim().slice(0, 24)
      : DEFAULT_RP_STATE.playerName;
    const savedOrg = ORG_CONFIG[parsed.orgId] ? parsed.orgId : 'warga';
    const savedRank = savedOrg === 'warga'
      ? 0
      : THREE.MathUtils.clamp(Math.round(Number(parsed.rankLevel || 0)), 0, 3);
    const savedTitle = typeof parsed.rankTitle === 'string' && parsed.rankTitle.trim() && savedRank > 0
      ? parsed.rankTitle.trim().slice(0, 24)
      : getRankTitleForOrg(savedOrg, savedRank);
    const savedActiveVehicle = typeof parsed.activeVehicleId === 'string' && VEHICLE_MAP.has(parsed.activeVehicleId)
      ? parsed.activeVehicleId
      : 'matic';
    const savedOwnedVehicles = normalizeOwnedVehicles(parsed.ownedVehicles, savedActiveVehicle);
    const savedVehMeta = VEHICLE_MAP.get(savedActiveVehicle) || VEHICLE_CATALOG[0];
    const savedVehicleType = normalizeVehicleType(parsed.vehicleType || savedVehMeta.vehicleType || 'motor');
    const savedVehicleColor = sanitizeHexColor(parsed.vehicleColor, savedVehMeta.defaultColor || '#dc2626');
    return {
      hp: THREE.MathUtils.clamp(Number(parsed.hp ?? DEFAULT_RP_STATE.hp), 1, 100),
      hunger: THREE.MathUtils.clamp(Number(parsed.hunger ?? DEFAULT_RP_STATE.hunger), 0, 100),
      thirst: THREE.MathUtils.clamp(Number(parsed.thirst ?? DEFAULT_RP_STATE.thirst), 0, 100),
      stamina: THREE.MathUtils.clamp(Number(parsed.stamina ?? DEFAULT_RP_STATE.stamina), 0, 100),
      cash: Math.max(0, Number(parsed.cash ?? DEFAULT_RP_STATE.cash)),
      bank: Math.max(0, Number(parsed.bank ?? DEFAULT_RP_STATE.bank)),
      scooterCondition: THREE.MathUtils.clamp(Number(parsed.scooterCondition ?? 100), 0, 100),
      activeJobId: savedJob,
      onDuty: false,
      carryProp: 'none',
      isDowned: false,
      cuffedUntil: 0,
      playerName: savedName,
      shirtColor: savedTopColor,
      skinColor: savedSkinColor,
      gender: savedGender,
      hairStyle: savedHair,
      outfitId: savedOutfit,
      bottomId: savedBottom,
      topColor: savedTopColor,
      bottomColor: savedBottomColor,
      hijabColor: savedHijabColor,
      hatType: savedHat,
      glassesType: savedGlasses,
      bagType: savedBag,
      outfitPresets: normalizeOutfitPresets(parsed.outfitPresets),
      ownedOutfits: normalizeOwnedOutfits(parsed.ownedOutfits, savedOutfit, savedBottom, savedHat),
      ownedVehicles: savedOwnedVehicles,
      activeVehicleId: savedActiveVehicle,
      vehicleType: savedVehicleType,
      vehicleColor: savedVehicleColor,
      rentedVehicleId: null,
      rentedVehicleUntil: 0,
      orgId: savedRank === 0 ? 'warga' : savedOrg,
      rankLevel: savedRank,
      rankTitle: savedTitle,
      financeAccess: Boolean(parsed.financeAccess && (savedOrg === 'pemkot' || savedOrg === 'bidang_keuangan') && savedRank >= 1),
      publicRep: Math.max(0, Math.round(Number(parsed.publicRep || 0))),
      streetRep: Math.max(0, Math.round(Number(parsed.streetRep || 0))),
      paguyubanId: typeof parsed.paguyubanId === 'string' ? parsed.paguyubanId.slice(0, 40) : '',
      paguyubanName: typeof parsed.paguyubanName === 'string' ? parsed.paguyubanName.slice(0, 32) : '',
      houseStash: normalizeInventoryArray(parsed.houseStash, MAX_STASH_SLOTS),
      inventory: normalizeInventoryArray(parsed.inventory)
    };
  } catch {
    return {
      ...DEFAULT_RP_STATE,
      outfitPresets: normalizeOutfitPresets(null),
      ownedOutfits: [...DEFAULT_RP_STATE.ownedOutfits],
      ownedVehicles: [...DEFAULT_RP_STATE.ownedVehicles],
      houseStash: [],
      inventory: []
    };
  }
}

let rpState = { ...DEFAULT_RP_STATE };

let localEmotePose = 'none';
const actionCooldowns = new Map();
function checkActionCooldown(key, cooldownMs = 800, silent = false) {
  const now = Date.now();
  const readyAt = actionCooldowns.get(key) || 0;
  if (now < readyAt) {
    if (!silent) {
      const secLeft = Math.max(1, Math.ceil((readyAt - now) / 1000));
      showToast(`⏳ Tunggu ${secLeft} detik sebelum melakukan aksi ini lagi.`, true);
    }
    return false;
  }
  actionCooldowns.set(key, now + cooldownMs);
  return true;
}
const paguyubansMap = new Map();
let saveTimer = 0;
let userProfileSyncTimer = 0;
let lastSyncedUserProfile = null;
let localRpEmoteText = '';
let localRpEmoteUntil = 0;
let latestRemoteOrganizationsSnapshot = {};
let latestRemoteBusinessesSnapshot = {};
const currentUserData = {
  job: 'Warga Sipil',
  activeJobId: rpState.activeJobId || null,
  orgId: rpState.orgId || 'warga',
  rankLevel: Number(rpState.rankLevel || 0),
  rankTitle: rpState.rankTitle || 'Warga'
};

const GOV_ORG_IDS = new Set(['pemkot', 'polres', 'ems', 'mekanik', 'bidang_keuangan', 'bidang_kesehatan', 'bidang_keamanan', 'bidang_tatakota']);
const GOV_JOB_IDS = new Set(['walikota', 'polres', 'ems', 'mekanik', 'bidang_kesehatan', 'bidang_keamanan', 'bidang_tatakota', 'bidang_keuangan', 'dishub']);
const BIZ_ORG_IDS = new Set(['warung_kafe', 'dealer', 'jurnalis_taksi', 'bos_pasar', 'bengkel_pusat', 'usaha_kuliner']);
const BIZ_JOB_IDS = new Set(['warung_kafe', 'dealer', 'jurnalis_taksi', 'barista', 'pasbaru']);

// =========================================================================
// SISTEM KEBIJAKAN PEMERINTAHAN & TATA KELOLA KOTA (WALI KOTA)
// =========================================================================
const POLICY_PROGRAM_META = {
  none: {
    id: 'none',
    name: 'Program Reguler Kota',
    shortName: 'Reguler',
    badge: '⚖️ Reguler',
    desc: 'Operasional kota berjalan normal tanpa subsidi atau insentif program khusus.'
  },
  sehat: {
    id: 'sehat',
    name: 'Priangan Sehat & Sejahtera',
    shortName: 'Priangan Sehat',
    badge: '🏥 Priangan Sehat',
    desc: 'Subsidi 50% obat, vitamin, dan perawatan Dinkes (APBD menanggung 50% sisanya) + insentif ekstra tenaga medis.'
  },
  umkm: {
    id: 'umkm',
    name: 'Revitalisasi UMKM & Pekerja Lepas',
    shortName: 'Revitalisasi UMKM',
    badge: '🛵 Revitalisasi UMKM',
    desc: 'Bonus penghasilan +25% bagi Pekerja Bebas (Logistik, Pemancing, Penambang, Kurir), Mekanik, Warung, Dealer & Taksi.'
  },
  tertib: {
    id: 'tertib',
    name: 'Tertib Lalu Lintas & Disiplin Kota',
    shortName: 'Tertib Lalu Lintas',
    badge: '🚓 Tertib Lalu Lintas',
    desc: 'Denda tilang Polisi/Satpol PP dikalikan 1.5x (masuk Kas Kota) + Diskon 30% pembuatan Kartu SIM Dishub.'
  },
  festival: {
    id: 'festival',
    name: 'Festival & Car Free Day Alun-Alun',
    shortName: 'Festival Alun-Alun',
    badge: '🎉 Festival & CFD',
    desc: 'Banner Festival aktif di kota; warga yang berkumpul di Alun-Alun Priangan Baru mendapat stimulus +Rp 3.500 tiap 45 detik.'
  }
};

const SECURITY_LEVEL_META = {
  normal: {
    id: 'normal',
    label: 'Hijau (Normal)',
    shortLabel: 'HIJAU · NORMAL',
    desc: 'Warga bebas beraktivitas & berjualan seperti biasa di seluruh Kota Priangan Baru.'
  },
  siaga: {
    id: 'siaga',
    label: 'Kuning (Siaga Patroli)',
    shortLabel: 'KUNING · SIAGA',
    desc: 'Polisi & Satpol PP dapat memeriksa KTP & Kartu SIM di jalan serta mendenda warga tanpa SIM.'
  },
  darurat: {
    id: 'darurat',
    label: 'Merah (Darurat Kota)',
    shortLabel: 'MERAH · DARURAT',
    desc: 'Seluruh aparat dinas siaga penuh dan patroli penertiban kota ditingkatkan.'
  }
};

const SERVICE_TARIFF_META = {
  murah: {
    id: 'murah',
    label: 'Tarif Murah / Sosial',
    prices: {
      kartu_sim: 25000,
      izin_keramaian: 30000
    }
  },
  standar: {
    id: 'standar',
    label: 'Tarif Standar',
    prices: {
      kartu_sim: 50000,
      izin_keramaian: 60000
    }
  },
  komersial: {
    id: 'komersial',
    label: 'Tarif Komersial',
    prices: {
      kartu_sim: 85000,
      izin_keramaian: 100000
    }
  }
};

const DEFAULT_CITY_POLICY = {
  salesTax: 5,
  salaryScale: 1.0,
  priorityProgram: 'none',
  securityLevel: 'normal',
  serviceTariff: 'standar',
  mayorName: 'Pemerintah Kota',
  mayorUid: '',
  updatedAt: 0
};

let cityPolicyState = { ...DEFAULT_CITY_POLICY };
let cityTreasuryBalance = 5000000;
let cityPolicyLogs = [];
let activeBalaikotaTab = 'govern';
let festivalStimulusElapsedMs = 0;

function normalizeCityPolicy(raw) {
  const src = raw && typeof raw === 'object' ? raw : {};
  const salesTaxNum = Number(src.salesTax);
  const salesTax = [0, 5, 12].includes(salesTaxNum) ? salesTaxNum : 5;
  const salNum = Number(src.salaryScale);
  const salaryScale = [0.7, 1.0, 1.3].some((v) => Math.abs(v - salNum) < 0.05)
    ? (salNum < 0.85 ? 0.7 : (salNum > 1.15 ? 1.3 : 1.0))
    : 1.0;
  const priorityProgram = POLICY_PROGRAM_META[src.priorityProgram] ? src.priorityProgram : 'none';
  const securityLevel = SECURITY_LEVEL_META[src.securityLevel] ? src.securityLevel : 'normal';
  const serviceTariff = SERVICE_TARIFF_META[src.serviceTariff] ? src.serviceTariff : 'standar';
  const mayorName = typeof src.mayorName === 'string' && src.mayorName.trim()
    ? src.mayorName.trim().slice(0, 28)
    : 'Pemerintah Kota';
  return {
    salesTax,
    salaryScale,
    priorityProgram,
    securityLevel,
    serviceTariff,
    mayorName,
    mayorUid: typeof src.mayorUid === 'string' ? src.mayorUid : '',
    updatedAt: Number(src.updatedAt || 0)
  };
}

function canGovernCityPolicy() {
  return Boolean((rpState.orgId === 'pemkot' && Number(rpState.rankLevel || 0) === 3) || isAdmin);
}

function getActiveMayorDisplayName() {
  const waliSlot = singleSlotsMap.get('organizations/walikota');
  if (waliSlot && waliSlot.holderName) return waliSlot.holderName;
  if (rpState.orgId === 'pemkot' && rpState.rankLevel === 3 && rpState.playerName) return rpState.playerName;
  if (cityPolicyState.mayorName && cityPolicyState.mayorName !== 'Pemerintah Kota') return cityPolicyState.mayorName;
  return 'Pemerintah Kota Priangan Baru';
}

function getCityTreasuryBalance() {
  const pemkot = typeof orgsMap !== 'undefined' ? orgsMap.get('pemkot') : null;
  if (Number.isFinite(cityTreasuryBalance)) return Math.max(0, Math.round(cityTreasuryBalance));
  return Math.max(0, Math.round(Number(pemkot?.treasury ?? 5000000)));
}

function getEffectiveSalesTaxRate() {
  return [0, 5, 12].includes(Number(cityPolicyState.salesTax)) ? Number(cityPolicyState.salesTax) : 5;
}

function applySalesTaxPrice(basePrice) {
  const base = Math.max(0, Math.round(Number(basePrice || 0)));
  const taxRate = getEffectiveSalesTaxRate();
  const taxAmt = taxRate > 0 ? Math.round(base * (taxRate / 100)) : 0;
  return {
    basePrice: base,
    taxRate,
    taxAmt,
    totalPrice: base + taxAmt
  };
}

function getOfficialDocumentPrice(itemId, isKiosk = false) {
  const tier = SERVICE_TARIFF_META[cityPolicyState.serviceTariff] || SERVICE_TARIFF_META.standar;
  let base = Number(tier.prices[itemId] ?? INVENTORY_ITEM_MAP.get(itemId)?.price ?? 50000);
  if (itemId === 'kartu_sim' && cityPolicyState.priorityProgram === 'tertib') {
    base = Math.round(base * 0.7);
  }
  return isKiosk ? base * 2 : base;
}

function getDinkesSubsidizedPricing(basePrice, isKiosk = false) {
  const fullPrice = Math.max(0, Math.round(Number(basePrice || 0) * (isKiosk ? 2 : 1)));
  if (cityPolicyState.priorityProgram === 'sehat' && fullPrice > 0) {
    const citizenPay = Math.round(fullPrice * 0.5);
    return {
      fullPrice,
      citizenPay,
      subsidyPay: Math.max(0, fullPrice - citizenPay),
      isSubsidized: true
    };
  }
  return {
    fullPrice,
    citizenPay: fullPrice,
    subsidyPay: 0,
    isSubsidized: false
  };
}

function getAppliedFineMultiplier() {
  return cityPolicyState.priorityProgram === 'tertib' ? 1.5 : 1.0;
}

function isFreelanceOrUmkmRole(jobId, bizId = null, orgId = null) {
  if (['logistik', 'pemancing', 'penambang', 'kurir_kebersihan', 'mekanik', 'warung_kafe', 'dealer', 'jurnalis_taksi', 'ojol', 'kurir', 'teknisi', 'wisata', 'barista', 'pasbaru', 'gober'].includes(jobId)) return true;
  if (['kuliner', 'bengkel', 'dealer', 'jurnalis_taksi', 'pasar_baru'].includes(bizId)) return true;
  if (['warung_kafe', 'dealer', 'jurnalis_taksi', 'mekanik', 'usaha_kuliner', 'bengkel_pusat', 'bos_pasar'].includes(orgId)) return true;
  return false;
}

function normalizeJobString(val) {
  return typeof val === 'string' ? val.trim() : '';
}

function isNeutralCitizenJobLabel(val) {
  const s = normalizeJobString(val).toLowerCase();
  return !s || s === 'warga sipil' || s === 'warga' || s === 'pengangguran';
}

function entryHasHolderUid(entry, uid) {
  if (!entry || typeof entry !== 'object' || !uid) return false;
  if (entry.holderUid === uid) return true;
  if (entry.holders && typeof entry.holders === 'object' && entry.holders[uid]) return true;
  return false;
}

function findHeldSlotForUid(uid, orgsSnapVal = null, bizSnapVal = null) {
  if (!uid) return null;
  const orgSrc = orgsSnapVal && typeof orgsSnapVal === 'object'
    ? orgsSnapVal
    : (latestRemoteOrganizationsSnapshot || {});
  const bizSrc = bizSnapVal && typeof bizSnapVal === 'object'
    ? bizSnapVal
    : (latestRemoteBusinessesSnapshot || {});

  for (const def of SINGLE_SLOT_DEFS) {
    const remoteEntry = def.kind === 'org' ? orgSrc[def.slotId] : bizSrc[def.slotId];
    const localEntry = singleSlotsMap.get(def.path);
    if (entryHasHolderUid(remoteEntry, uid) || entryHasHolderUid(localEntry, uid)) {
      const holderInfo = (remoteEntry?.holders?.[uid]) || (localEntry?.holders?.[uid]) || null;
      const rankLevel = Number(holderInfo?.rankLevel || def.rankLevel || 1);
      const rankTitle = getRankTitleForOrg(def.orgId, rankLevel);
      const orgName = ORG_CONFIG[def.orgId]?.name || def.orgId;
      return {
        def,
        path: def.path,
        orgId: def.orgId,
        jobId: def.jobId || null,
        rankLevel,
        rankTitle,
        title: def.title || rankTitle,
        jobLabel: `${rankTitle} (${orgName})`
      };
    }
  }

  for (const [key, entry] of Object.entries(orgSrc)) {
    if (entryHasHolderUid(entry, uid)) {
      const matchedDef = SINGLE_SLOT_DEFS.find((d) => d.kind === 'org' && d.slotId === key) || null;
      const orgId = matchedDef ? matchedDef.orgId : (ORG_CONFIG[key] ? key : (ORG_CONFIG[entry.orgId] ? entry.orgId : 'pemkot'));
      const holderInfo = entry.holders?.[uid] || null;
      const rankLevel = Number(holderInfo?.rankLevel || matchedDef?.rankLevel || entry.rankLevel || 2);
      const rankTitle = getRankTitleForOrg(orgId, rankLevel);
      const orgName = ORG_CONFIG[orgId]?.name || orgId;
      return {
        def: matchedDef,
        path: `organizations/${key}`,
        orgId,
        jobId: matchedDef?.jobId || null,
        rankLevel,
        rankTitle,
        title: entry.title || matchedDef?.title || rankTitle,
        jobLabel: `${rankTitle} (${orgName})`
      };
    }
  }

  for (const [key, entry] of Object.entries(bizSrc)) {
    if (entryHasHolderUid(entry, uid)) {
      const matchedDef = SINGLE_SLOT_DEFS.find((d) => d.kind === 'biz' && d.slotId === key) || null;
      const orgId = matchedDef
        ? matchedDef.orgId
        : (BUSINESS_CONFIG[key]?.orgId || (ORG_CONFIG[entry.orgId] ? entry.orgId : 'warung_kafe'));
      const holderInfo = entry.holders?.[uid] || null;
      const rankLevel = Number(holderInfo?.rankLevel || matchedDef?.rankLevel || entry.rankLevel || 3);
      const rankTitle = getRankTitleForOrg(orgId, rankLevel);
      const orgName = ORG_CONFIG[orgId]?.name || orgId;
      return {
        def: matchedDef,
        path: `businesses/${key}`,
        orgId,
        jobId: matchedDef?.jobId || null,
        rankLevel,
        rankTitle,
        title: entry.title || matchedDef?.title || rankTitle,
        jobLabel: `${rankTitle} (${orgName})`
      };
    }
  }

  return null;
}

function getCurrentHeldJobLabel() {
  if (rpState.rankLevel >= 1 && rpState.orgId !== 'warga') {
    const orgName = ORG_CONFIG[rpState.orgId]?.name || rpState.orgId;
    const rTitle = rpState.rankTitle || getRankTitleForOrg(rpState.orgId, rpState.rankLevel);
    return `${rTitle} (${orgName})`;
  }
  if (myPlayerId) {
    const heldSlot = findHeldSlotForUid(myPlayerId);
    if (heldSlot) return heldSlot.jobLabel;
  }
  if (rpState.activeJobId && JOB_MAP[rpState.activeJobId]) {
    return JOB_MAP[rpState.activeJobId].shortTitle;
  }
  if (!isNeutralCitizenJobLabel(currentUserData.job)) {
    return normalizeJobString(currentUserData.job);
  }
  return null;
}

function syncCurrentUserDataFromState() {
  const resolvedJob = getCurrentHeldJobLabel() || 'Warga Sipil';
  currentUserData.job = resolvedJob;
  currentUserData.activeJobId = rpState.activeJobId || null;
  currentUserData.orgId = rpState.orgId || 'warga';
  currentUserData.rankLevel = Number(rpState.rankLevel || 0);
  currentUserData.rankTitle = rpState.rankTitle || 'Warga';
  return currentUserData;
}

function getActiveJobDisplayTitle() {
  if (rpState.rankLevel >= 1 && rpState.orgId !== 'warga') {
    if (rpState.orgId === 'pemkot' && rpState.rankLevel === 3) return 'Wali Kota';
    return rpState.rankTitle || getRankTitleForOrg(rpState.orgId, rpState.rankLevel);
  }
  if (myPlayerId) {
    const heldSlot = findHeldSlotForUid(myPlayerId);
    if (heldSlot) return heldSlot.rankTitle || heldSlot.title || heldSlot.jobLabel;
  }
  if (!isNeutralCitizenJobLabel(currentUserData.job)) {
    return normalizeJobString(currentUserData.job);
  }
  if (rpState.activeJobId && JOB_MAP[rpState.activeJobId]) {
    return JOB_MAP[rpState.activeJobId].shortTitle;
  }
  return 'Pekerja Aktif';
}

function hasActiveEmployment() {
  return Boolean(
    (rpState.rankLevel >= 1 && rpState.orgId !== 'warga') ||
    (rpState.activeJobId && JOB_MAP[rpState.activeJobId]) ||
    !isNeutralCitizenJobLabel(currentUserData.job) ||
    (myPlayerId && findHeldSlotForUid(myPlayerId))
  );
}

// Validasi Tunggal Anti-Monopoli & Larangan Rangkap Pekerjaan
function canTakeNewJob() {
  if (!isNeutralCitizenJobLabel(currentUserData.job)) {
    return false;
  }
  if (myPlayerId && findHeldSlotForUid(myPlayerId)) {
    return false;
  }
  if ((rpState.rankLevel >= 1 && rpState.orgId !== 'warga') || (rpState.activeJobId && JOB_MAP[rpState.activeJobId])) {
    return false;
  }
  return true;
}

function isAllowedToToggleJobStation(jobId) {
  const job = JOB_MAP[jobId];
  if (!job) return false;
  if (job.isFormal) {
    return hasFormalJobAccess(job);
  }
  if (canTakeNewJob()) return true;
  const holdsOrgOrBiz = Boolean(
    (rpState.rankLevel >= 1 && rpState.orgId !== 'warga') ||
    (myPlayerId && findHeldSlotForUid(myPlayerId))
  );
  if (holdsOrgOrBiz) return false;
  return Boolean(
    rpState.activeJobId === jobId &&
    rpState.orgId === 'warga' &&
    Number(rpState.rankLevel || 0) === 0
  );
}

function getSideJobLockMessage() {
  const heldTitle = getActiveJobDisplayTitle();
  return `⚠️ Anda sedang menjabat sebagai ${heldTitle}. Pejabat & pegawai aktif tidak diperbolehkan merangkap pekerjaan lain. Silakan 'Mengundurkan Diri' terlebih dahulu jika ingin berganti profesi.`;
}

function isPlayerGovernmentStaff() {
  return Boolean(
    (GOV_ORG_IDS.has(rpState.orgId) && rpState.rankLevel >= 1) ||
    GOV_JOB_IDS.has(rpState.activeJobId)
  );
}

function buildUserProfilePayload() {
  return {
    name: rpState.playerName,
    shirtColor: rpState.topColor,
    skinColor: rpState.skinColor || DEFAULT_RP_STATE.skinColor,
    gender: rpState.gender,
    hairStyle: rpState.hairStyle,
    outfitId: rpState.outfitId,
    bottomId: rpState.bottomId,
    topColor: rpState.topColor,
    bottomColor: rpState.bottomColor,
    hijabColor: rpState.hijabColor,
    hatType: rpState.hatType,
    glassesType: rpState.glassesType || 'none',
    bagType: rpState.bagType || 'none',
    outfitPresets: normalizeOutfitPresets(rpState.outfitPresets),
    ownedOutfits: [...rpState.ownedOutfits],
    ownedVehicles: normalizeOwnedVehicles(rpState.ownedVehicles, rpState.activeVehicleId),
    activeVehicleId: rpState.activeVehicleId || 'matic',
    vehicleType: normalizeVehicleType(rpState.vehicleType || getActiveVehicleMeta().vehicleType || 'motor'),
    vehicleColor: sanitizeHexColor(rpState.vehicleColor, getActiveVehicleMeta().defaultColor || '#dc2626'),
    cash: Math.max(0, Math.round(rpState.cash)),
    bank: Math.max(0, Math.round(rpState.bank)),
    scooterCondition: THREE.MathUtils.clamp(Math.round(rpState.scooterCondition), 0, 100),
    hp: THREE.MathUtils.clamp(Math.round(rpState.hp * 10) / 10, 1, 100),
    hunger: THREE.MathUtils.clamp(Math.round(rpState.hunger * 10) / 10, 0, 100),
    thirst: THREE.MathUtils.clamp(Math.round(rpState.thirst * 10) / 10, 0, 100),
    stamina: THREE.MathUtils.clamp(Math.round((rpState.stamina ?? 100) * 10) / 10, 0, 100),
    activeJobId: rpState.activeJobId || null,
    job: getCurrentHeldJobLabel() || 'Warga Sipil',
    orgId: rpState.orgId || 'warga',
    rankLevel: Number(rpState.rankLevel || 0),
    rankTitle: rpState.rankTitle || 'Warga',
    financeAccess: Boolean(rpState.financeAccess),
    publicRep: Math.max(0, Math.round(Number(rpState.publicRep || 0))),
    streetRep: Math.max(0, Math.round(Number(rpState.streetRep || 0))),
    paguyubanId: rpState.paguyubanId || '',
    paguyubanName: rpState.paguyubanName || '',
    houseStash: normalizeInventoryArray(rpState.houseStash, MAX_STASH_SLOTS),
    inventory: normalizeInventoryArray(rpState.inventory)
  };
}


let lastSlotHeartbeatMs = 0;

function touchHeldSingleSlotLastSeen(force = false) {
  if (!myPlayerId || !fbApi || !fbDb) return Promise.resolve();
  const heldDef = getSingleSlotDefForMembership(rpState.orgId, rpState.rankLevel);
  if (!heldDef) return Promise.resolve();
  const nowMs = Date.now();
  if (!force && nowMs - lastSlotHeartbeatMs < 30000) return Promise.resolve();
  lastSlotHeartbeatMs = nowMs;
  const slotRef = fbApi.ref(fbDb, heldDef.path);
  return fbApi.runTransaction(slotRef, (curr) => {
    const base = (curr && typeof curr === 'object') ? curr : {
      title: heldDef.title,
      maxSlots: getSlotMaxCount(heldDef),
      holders: {}
    };
    const holders = getSlotHoldersMap(base);
    if (!holders[myPlayerId]) {
      if (getSlotMaxCount(heldDef) === 1 && base.holderUid && base.holderUid !== myPlayerId) return;
      if (Object.keys(holders).length >= getSlotMaxCount(heldDef)) return;
    }
    holders[myPlayerId] = {
      uid: myPlayerId,
      name: rpState.playerName,
      rankLevel: Number(rpState.rankLevel || heldDef.rankLevel || 1),
      assignedAt: holders[myPlayerId]?.assignedAt || nowMs,
      lastSeen: nowMs
    };
    const next = {
      ...base,
      title: heldDef.title,
      maxSlots: getSlotMaxCount(heldDef),
      holders,
      lastSeen: nowMs
    };
    if (getSlotMaxCount(heldDef) === 1) {
      next.holderUid = myPlayerId;
      next.holderName = rpState.playerName;
      next.assignedAt = base.assignedAt || nowMs;
    }
    return next;
  }).catch(() => {});
}

function syncUserProfileToFirebase(force = false) {
  if (!myPlayerId || !fbApi || !fbDb || (!hasEnteredGame && !force)) return Promise.resolve(false);
  touchHeldSingleSlotLastSeen(force);
  const next = buildUserProfilePayload();
  const diff = {};
  let changedCount = 0;

  if (!lastSyncedUserProfile) {
    Object.assign(diff, next);
    changedCount = Object.keys(diff).length;
  } else {
    for (const key of Object.keys(next)) {
      const same = Array.isArray(next[key])
        ? JSON.stringify(next[key]) === JSON.stringify(lastSyncedUserProfile[key])
        : next[key] === lastSyncedUserProfile[key];
      if (!same) {
        diff[key] = next[key];
        changedCount += 1;
      }
    }
  }

  if (changedCount === 0) return Promise.resolve(true);

  lastSyncedUserProfile = {
    ...next,
    ownedOutfits: [...next.ownedOutfits],
    inventory: next.inventory.map((it) => ({ ...it }))
  };
  return fbApi.update(fbApi.ref(fbDb, `users/${myPlayerId}`), diff)
    .then(() => true)
    .catch(() => {
      lastSyncedUserProfile = null;
      return false;
    });
}

function saveRpState(syncDbNow = true) {
  rpState.shirtColor = rpState.topColor;
  rpState.inventory = normalizeInventoryArray(rpState.inventory);
  rpState.houseStash = normalizeInventoryArray(rpState.houseStash, MAX_STASH_SLOTS);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      hp: Math.max(1, Math.round(rpState.hp * 10) / 10),
      hunger: Math.round(rpState.hunger * 10) / 10,
      thirst: Math.round(rpState.thirst * 10) / 10,
      stamina: Math.round((rpState.stamina ?? 100) * 10) / 10,
      cash: Math.round(rpState.cash),
      bank: Math.round(rpState.bank),
      scooterCondition: THREE.MathUtils.clamp(Math.round(rpState.scooterCondition), 0, 100),
      activeJobId: rpState.activeJobId,
      playerName: rpState.playerName,
      shirtColor: rpState.topColor,
      skinColor: rpState.skinColor || DEFAULT_RP_STATE.skinColor,
      gender: rpState.gender,
      hairStyle: rpState.hairStyle,
      outfitId: rpState.outfitId,
      bottomId: rpState.bottomId,
      topColor: rpState.topColor,
      bottomColor: rpState.bottomColor,
      hijabColor: rpState.hijabColor,
      hatType: rpState.hatType,
      glassesType: rpState.glassesType || 'none',
      bagType: rpState.bagType || 'none',
      outfitPresets: normalizeOutfitPresets(rpState.outfitPresets),
      ownedOutfits: [...rpState.ownedOutfits],
      ownedVehicles: normalizeOwnedVehicles(rpState.ownedVehicles, rpState.activeVehicleId),
      activeVehicleId: rpState.activeVehicleId || 'matic',
      vehicleType: normalizeVehicleType(rpState.vehicleType || getActiveVehicleMeta().vehicleType || 'motor'),
      vehicleColor: sanitizeHexColor(rpState.vehicleColor, getActiveVehicleMeta().defaultColor || '#dc2626'),
      orgId: rpState.orgId,
      rankLevel: rpState.rankLevel,
      rankTitle: rpState.rankTitle,
      financeAccess: Boolean(rpState.financeAccess),
      publicRep: Math.max(0, Math.round(Number(rpState.publicRep || 0))),
      streetRep: Math.max(0, Math.round(Number(rpState.streetRep || 0))),
      paguyubanId: rpState.paguyubanId || '',
      paguyubanName: rpState.paguyubanName || '',
      houseStash: rpState.houseStash,
      inventory: rpState.inventory
    }));
  } catch {
    // Abaikan jika penyimpanan lokal dibatasi
  }
  if (syncDbNow && hasEnteredGame && myPlayerId) {
    syncUserProfileToFirebase(false);
  }
}

// Referensi DOM HUD & Modal

const crimeAlertBannerEl = document.getElementById('crime-alert-banner');
const crimeAlertTextEl = document.getElementById('crime-alert-text');
const crimeAlertNavBtn = document.getElementById('crime-alert-nav-btn');
let lastCrimeAlertCoords = null;
let crimeAlertHideTimer = null;
const processedCrimeAlertKeys = new Set();

function isPlayerPoliceOfficer() {
  return Boolean(
    isAdmin ||
    rpState.orgId === 'polres' ||
    rpState.orgId === 'bidang_keamanan' ||
    rpState.activeJobId === 'polres'
  );
}

function showPoliceCrimeAlert(desc, x, z) {
  if (!isPlayerPoliceOfficer()) return;
  lastCrimeAlertCoords = {
    x: Number(x || 0),
    z: Number(z || 0),
    desc: String(desc || 'TKP Alarm Kriminal')
  };
  if (crimeAlertTextEl) {
    crimeAlertTextEl.textContent = `🚨 ALARM KRIMINAL: ${lastCrimeAlertCoords.desc}!`;
  }
  if (crimeAlertBannerEl) {
    crimeAlertBannerEl.classList.add('is-visible');
  }
  if (crimeAlertHideTimer) window.clearTimeout(crimeAlertHideTimer);
  crimeAlertHideTimer = window.setTimeout(() => {
    if (crimeAlertBannerEl) crimeAlertBannerEl.classList.remove('is-visible');
  }, 22000);
  showToast(`🚨 ALARM POLRES: ${lastCrimeAlertCoords.desc}`, true);
}

function pushCrimeAlertToFirebase(desc, x, z) {
  const payload = {
    desc: String(desc || 'Aktivitas Kriminal Terdeteksi').slice(0, 120),
    x: Math.round(Number(x || 0) * 100) / 100,
    z: Math.round(Number(z || 0) * 100) / 100,
    culprit: rpState.playerName || 'Anonim',
    createdAt: Date.now()
  };
  if (isOnlineConnected && fbApi && fbDb) {
    fbApi.push(fbApi.ref(fbDb, 'crime_alerts'), payload).catch(() => {});
  } else {
    showPoliceCrimeAlert(payload.desc, payload.x, payload.z);
  }
}


const SALARY_INTERVAL_MS = 180000; // 3 menit sekali
const POLICE_COOLDOWN_MS = 20000;
const policeActionCooldowns = Object.create(null); // targetUid -> timestamp ready
let dutySalaryElapsedMs = 0;
let downedElapsedSec = 0;
let activeMission = null; // { jobId, flow, phase, x, z, y, desc, distMeters, colorHex, stepIdx }
let activeAction = null;  // { kind: 'heal_patient' | 'repair_vehicle', label, targetUid?, targetBike?, durationSec, elapsedSec, targetX, targetY, targetZ, color }
let activePoliceTargetUid = null;
let navGuide = null;      // { x, z, label, colorHex, arrivalText? } untuk penunjuk arah GPS & Bursa Kerja
const recentCityNewsFeed = [];

const GPS_ZONE_DESTINATIONS = [
  {
    zoneTitle: '1. Zona Pusat (Alun-Alun Priangan Baru)',
    items: [
      { name: 'Papan Informasi Publik & Alun-Alun', desc: 'Pusat kota, berita jurnalis & kebijakan Wali Kota', x: 0.0, z: -14.0, colorHex: 0xfacc15 },
      { name: 'Pos Kurir Makanan & Kebersihan', desc: 'Titik mulai pekerjaan Kurir & Kebersihan Kota', x: -14.0, z: 18.2, colorHex: 0x84cc16 },
      { name: 'Pangkalan Taksi & Pers Alun-Alun', desc: 'Markas Jurnalis Media & Sopir Taksi Kota', x: 15.0, z: 18.2, colorHex: 0x22c55e },
      { name: 'Museum Asia Afrika', desc: 'Gedung bersejarah & ATM Zona Pusat', x: -18.5, z: 33.5, colorHex: 0x38bdf8 },
      { name: 'Butik Pasar Baru', desc: 'Belanja pakaian, topi & kacamata warga', x: 18.5, z: 33.5, colorHex: 0xec4899 },
      { name: 'Masjid Raya Priangan Baru', desc: 'Kawasan ibadah sisi barat Alun-Alun', x: -38.5, z: 17.5, colorHex: 0x10b981 },
      { name: 'Halte Angkot Alun-Alun', desc: 'Fast travel Angkot antar zona kota', x: 23.5, z: 19.0, colorHex: 0xf59e0b }
    ]
  },
  {
    zoneTitle: '2. Zona Utara (Instansi & Layanan Publik)',
    items: [
      { name: 'Balai Kota Priangan Baru', desc: 'Ruang Wali Kota, Kas Kota & Pengaturan Kebijakan', x: 0.0, z: -35.5, colorHex: 0xfacc15 },
      { name: 'Bursa Kerja Terpadu (Job Center)', desc: 'Lamar 4 kategori pekerjaan atau mengundurkan diri', x: -13.5, z: -35.0, colorHex: 0x38bdf8 },
      { name: 'Kantor Polres Priangan Baru', desc: 'Markas Kepolisian, Parkir Patroli & Sel Tahanan', x: -26.0, z: -35.8, colorHex: 0x2563eb },
      { name: 'Puskesmas & Rumah Sakit EMS', desc: 'Layanan medis, obat & penyembuhan warga', x: 26.0, z: -35.8, colorHex: 0x10b981 },
      { name: 'Bengkel Resmi & Derek Kota', desc: 'Servis kendaraan, ban/oli & tugas Mekanik', x: 49.5, z: -34.2, colorHex: 0x06b6d4 }
    ]
  },
  {
    zoneTitle: '3. Zona Timur (Bisnis, Logistik & Pengepul)',
    items: [
      { name: 'Warung & Kafe Priangan', desc: 'Beli makanan/minuman masuk Tas & pos kuliner', x: 64.5, z: -8.2, colorHex: 0xeab308 },
      { name: 'Showroom Dealer Otomotif', desc: 'Beli motor sport, sedan, pickup & garasi [G]', x: 89.0, z: -8.0, colorHex: 0x0284c7 },
      { name: 'Gudang Logistik Kota', desc: 'Titik start & muatan Sopir Logistik / Trucking', x: 66.5, z: 7.0, colorHex: 0xf97316 },
      { name: 'Pos Pengepul Hasil Alam', desc: 'Jual ikan hasil pancingan & bijih tambang', x: 91.5, z: 7.0, colorHex: 0xf59e0b },
      { name: 'Kawasan Pengembangan Tata Ruang Timur', desc: 'Area kavling pengembangan tata ruang kota timur', x: 83.0, z: 42.5, colorHex: 0x38bdf8 }
    ]
  },
  {
    zoneTitle: '4. Zona Selatan & Barat (Perumahan Griya Priangan, Alam & Sisi Gelap)',
    items: [
      { name: 'Danau Pemancingan & Dermaga', desc: 'Spot memancing ikan Nila, Mas & Patin', x: -64.5, z: 24.0, colorHex: 0x0ea5e9 },
      { name: 'Bukit Tambang Batu & Bijih', desc: 'Area galian batu, bijih besi & urat emas', x: -63.5, z: 58.0, colorHex: 0xa16207 },
      { name: 'Gang Penadah / Chop Shop', desc: 'Titik kriminal pembobol ATM & pencuri mobil', x: -22.0, z: 66.5, colorHex: 0xef4444 },
      { name: 'ATM Pusat & Museum', desc: 'Transaksi setor/tarik saldo Bank warga', x: -9.5, z: 31.35, colorHex: 0x22c55e },
      { name: 'Perumahan Griya Priangan (Gapura & Blok A, B, C...)', desc: 'Komplek klaster rumah warga berhadapan tanpa batas', x: 0.0, z: 79.5, colorHex: 0x22c55e },
      { name: 'Taman Hutan Kota & Rest Area Priangan', desc: 'Area nongkrong hutan pinus, bangku santai & kedai kopi selatan', x: -70.0, z: 102.0, colorHex: 0x22c55e },
      { name: 'Sirkuit Balap & Arena Touring Pinggiran', desc: 'Trek balap aspal & paddock touring sudut barat kota', x: -158.0, z: 1.0, colorHex: 0xf97316 }
    ]
  }
];

function recordPublicCityAnnouncement(text, authorName = 'Pemerintah Kota') {
  const cleanText = String(text || '').trim();
  if (!cleanText) return;
  const cleanAuthor = String(authorName || 'Pemerintah Kota').trim() || 'Pemerintah Kota';
  publicInfoBoardState.latestNews = cleanText;
  publicInfoBoardState.latestAuthor = cleanAuthor;
  recentCityNewsFeed.unshift({
    text: cleanText,
    author: cleanAuthor,
    createdAt: Date.now()
  });
  if (recentCityNewsFeed.length > 10) recentCityNewsFeed.length = 10;
  if (typeof updatePublicInfoBoardCanvas === 'function') {
    updatePublicInfoBoardCanvas();
  }
  if (activeModal === 'public_info') {
    renderPublicInfoModal();
  }
}


function getDynamicDeliveryTargets() {
  const targets = [
    { x: 0.0, z: -35.5, y: 0.14, name: 'Balai Kota Priangan Baru (Zona Utara)' },
    { x: -18.5, z: 33.5, y: 0.14, name: 'Museum Asia Afrika (Zona Pusat)' },
    { x: 18.5, z: 33.5, y: 0.14, name: 'Butik Pasar Baru (Zona Pusat)' },
    { x: 23.5, z: 19.0, y: 0.14, name: 'Halte Alun-Alun Priangan Baru' },
    { x: 64.5, z: -8.2, y: 0.14, name: 'Warung & Kafe Priangan (Zona Timur)' },
    { x: 91.5, z: 7.0, y: 0.14, name: 'Pos Pengepul Hasil Alam (Zona Timur)' },
    { x: 66.5, z: 7.0, y: 0.14, name: 'Gudang Logistik Kota (Zona Timur)' }
  ];
  getHousesSortedList().forEach((h) => {
    const frontDrop = localToWorldXZ(h.x, h.z, Number(h.rotY || 0), 0, 9.8);
    targets.push({ x: frontDrop.x, z: frontDrop.z, y: 0.14, name: h.name });
  });
  for (let b = 0; b < cityConfig.totalHousingBlocks; b++) {
    const startX = 112 + b * 64;
    const lbl = getHousingBlockLabel(b);
    for (let p = 0; p < 8; p++) {
      const isNorth = p < 4;
      const colIdx = isNorth ? p : p - 4;
      targets.push({
        x: startX + 8 + colIdx * 16,
        z: isNorth ? 34.5 : 50.5,
        y: 0.14,
        name: `Kavling Perumahan Blok ${lbl}-${p + 1}`
      });
    }
  }
  return targets;
}

function pickFarTarget(fromX, fromZ, minDist = 28) {
  const pool = getDynamicDeliveryTargets();
  const filtered = pool.filter((t) => Math.hypot(t.x - fromX, t.z - fromZ) >= minDist);
  const source = filtered.length > 0 ? filtered : pool;
  return source[Math.floor(Math.random() * source.length)];
}

function setLocalCarryProp(nextProp) {
  const safe = nextProp === 'box' || nextProp === 'tray' ? nextProp : 'none';
  if (rpState.carryProp !== safe) {
    rpState.carryProp = safe;
    updateCharacterCarryProp(player, safe, isDriving);
    updateRpHud(true);
    syncLocalPlayer(performance.now(), true);
  }
}

function startActiveDutyTask(jobId) {
  const job = JOB_MAP[jobId];
  if (!job) {
    activeMission = null;
    return;
  }
  if (!isAllowedToToggleJobStation(jobId)) {
    activeMission = null;
    rpState.onDuty = false;
    showToast(getSideJobLockMessage(), true);
    return;
  }
  navGuide = null;

  if (job.jobFlow === 'courier') {
    const p = job.pickupSpot;
    activeMission = {
      jobId,
      flow: 'courier',
      phase: 'pickup',
      x: p.x,
      z: p.z,
      y: p.y ?? 0.14,
      desc: p.desc,
      colorHex: job.markerColor
    };
    showToast('Shift Sopir Logistik dimulai! Ambil muatan kargo di Gudang Logistik Timur.');
  } else if (job.jobFlow === 'fishing') {
    const spots = [
      { x: -64.5, z: 24.0, desc: 'Lemparkan Kail di Dermaga Utama Danau Taman [E]' },
      { x: -69.5, z: 22.0, desc: 'Lemparkan Kail di Sisi Utara Dermaga Danau [E]' },
      { x: -72.0, z: 26.0, desc: 'Lemparkan Kail di Ujung Dermaga Danau Taman [E]' }
    ];
    const spot = spots[Math.floor(Math.random() * spots.length)];
    activeMission = {
      jobId,
      flow: 'fishing',
      phase: 'fish',
      x: spot.x,
      z: spot.z,
      y: 0.28,
      desc: spot.desc,
      colorHex: job.markerColor
    };
    showToast('Shift Pemancing aktif! Dekati Dermaga Danau Barat & tekan [E] untuk memancing.');
  } else if (job.jobFlow === 'mining') {
    const spots = [
      { x: -81.5, z: 56.8, desc: 'Tambang Urat Emas & Batu di Tebing Utara [E]' },
      { x: -81.5, z: 61.4, desc: 'Tambang Bijih Besi & Kuarsa di Galian Tengah [E]' },
      { x: -80.8, z: 65.8, desc: 'Gali Bongkahan Batu & Emas di Galian Selatan [E]' }
    ];
    const spot = spots[Math.floor(Math.random() * spots.length)];
    activeMission = {
      jobId,
      flow: 'mining',
      phase: 'mine',
      x: spot.x,
      z: spot.z,
      y: 0.14,
      desc: spot.desc,
      colorHex: job.markerColor
    };
    showToast('Shift Penambang aktif! Gali batu & bijih di Bukit Tambang Barat-Selatan [E].');
  } else if (job.jobFlow === 'crime_robbery') {
    const targets = [
      { x: -9.5, z: 31.35, name: 'ATM Museum Asia Afrika (Zona Pusat)' },
      { x: 9.5, z: 31.35, name: 'ATM Butik Pasar Baru (Zona Pusat)' },
      { x: -12.5, z: -41.05, name: 'ATM Balai Kota Priangan (Zona Utara)' },
      { x: 56.5, z: -7.05, name: 'ATM Niaga & Warung (Zona Timur)' },
      { x: 64.5, z: -8.2, name: 'Kasir Warung & Kafe Priangan (Zona Timur)' }
    ];
    const t = targets[Math.floor(Math.random() * targets.length)];
    activeMission = {
      jobId,
      flow: 'crime_robbery',
      phase: 'rob',
      targetName: t.name,
      x: t.x,
      z: t.z,
      y: 0.14,
      desc: `Bobol ${t.name} [E] (Awas Alarm Kepolisian!)`,
      colorHex: job.markerColor
    };
    showToast(`Misi Pembobol aktif! Target: ${t.name}. Hati-hati alarm Polres!`);
  } else if (job.jobFlow === 'crime_theft') {
    const spots = [
      { x: 85.0, z: -9.2, name: 'Mobil Display Showroom Timur' },
      { x: -42.5, z: -38.5, name: 'Mobil Patroli Parkiran Polres Utara' },
      { x: 64.0, z: 34.5, name: 'Kendaraan Parkir Komplek Timur' }
    ];
    const s = spots[Math.floor(Math.random() * spots.length)];
    activeMission = {
      jobId,
      flow: 'crime_theft',
      phase: 'steal',
      targetName: s.name,
      x: s.x,
      z: s.z,
      y: 0.14,
      desc: `Bobol Kunci & Curi ${s.name} [E]`,
      colorHex: job.markerColor
    };
    showToast(`Misi Pencurian aktif! Curi kendaraan di ${s.name} lalu bawa ke Gang Penadah.`);
  } else if (job.jobFlow === 'ojol') {
    const pickup = pickFarTarget(player.root.position.x, player.root.position.z, 12);
    activeMission = {
      jobId,
      flow: 'ojol',
      phase: 'pickup',
      x: pickup.x,
      z: pickup.z,
      y: pickup.y ?? 0.14,
      desc: `Jemput Penumpang Taksi di ${pickup.name} [E]`,
      colorHex: job.markerColor
    };
    showToast(`Order Taksi masuk! Jemput penumpang di ${pickup.name}.`);
  } else if (job.jobFlow === 'pasbaru_stock' || job.jobFlow === 'barista_stock') {
    const p = job.pickupSpot;
    activeMission = {
      jobId,
      flow: job.jobFlow,
      phase: 'pickup',
      x: p.x,
      z: p.z,
      y: p.y ?? 0.14,
      desc: p.desc,
      colorHex: job.markerColor
    };
    showToast(job.jobFlow === 'pasbaru_stock'
      ? 'Shift Pasar Baru aktif! Ambil stok kain di gudang belakang.'
      : 'Shift Warung & Kafe aktif! Ambil bahan masakan & kopi di dapur [E].');
  } else if (job.jobFlow === 'mechanic') {
    activeMission = {
      jobId,
      flow: 'mechanic',
      phase: 'patrol',
      x: bengkelBaySpot.x,
      z: bengkelBaySpot.z,
      y: 0.14,
      desc: 'Servis Kendaraan di Halaman Bengkel atau Motor Warga Terdekat [E]',
      colorHex: job.markerColor
    };
    showToast('Shift Mekanik aktif! Dekati kendaraan yang perlu diservis & tekan [E].');
  } else if (Array.isArray(job.checkpoints) && job.checkpoints.length > 0) {
    const cp = job.checkpoints[0];
    activeMission = {
      jobId,
      flow: job.jobFlow || 'checkpoints',
      phase: 'checkpoint',
      stepIdx: 0,
      x: cp.x,
      z: cp.z,
      y: cp.y ?? 0.14,
      desc: cp.desc,
      colorHex: job.markerColor
    };
    showToast(`Shift ${job.shortTitle} aktif! Ikuti panah 3D menuju titik tugas.`);
  } else {
    activeMission = null;
  }
}

async function setActiveJob(jobId) {
  const job = JOB_MAP[jobId];
  if (!job) return false;
  const isSameFormalDept = Boolean(job.isFormal && rpState.orgId === job.requiredOrgId && rpState.rankLevel >= 1);
  if (rpState.activeJobId === jobId && (isSameFormalDept || isAllowedToToggleJobStation(jobId))) {
    return true;
  }

  // 1. Cek Satu Sumber Kebenaran Status Pekerjaan (canTakeNewJob)
  if (!isSameFormalDept && !canTakeNewJob()) {
    showToast(getSideJobLockMessage(), true);
    return false;
  }

  // 2. Validasi berlapis di Firebase Realtime Database
  if (isOnlineConnected && fbApi && fbDb && myPlayerId) {
    try {
      const [userJobSnap, orgsAllSnap, bizAllSnap] = await Promise.all([
        fbApi.get(fbApi.ref(fbDb, `users/${myPlayerId}/job`)),
        fbApi.get(fbApi.ref(fbDb, 'organizations')),
        fbApi.get(fbApi.ref(fbDb, 'businesses'))
      ]);
      const orgsAll = orgsAllSnap.val() || {};
      const bizAll = bizAllSnap.val() || {};
      latestRemoteOrganizationsSnapshot = orgsAll;
      latestRemoteBusinessesSnapshot = bizAll;

      const remoteJobVal = userJobSnap.val();
      if (!isSameFormalDept && !isNeutralCitizenJobLabel(remoteJobVal)) {
        currentUserData.job = normalizeJobString(remoteJobVal);
        showToast(getSideJobLockMessage(), true);
        return false;
      }
      const heldInServer = findHeldSlotForUid(myPlayerId, orgsAll, bizAll);
      if (!isSameFormalDept && heldInServer) {
        showToast(getSideJobLockMessage(), true);
        return false;
      }
      const slotDef = SINGLE_SLOT_BY_JOB.get(jobId);
      if (slotDef) {
        const remoteSlot = slotDef.kind === 'org' ? orgsAll[slotDef.slotId] : bizAll[slotDef.slotId];
        const holders = getSlotHoldersMap(remoteSlot);
        const maxSlots = getSlotMaxCount(slotDef);
        if (!holders[myPlayerId] && Object.keys(holders).length >= maxSlots) {
          showToast(`❌ Slot ${slotDef.title} penuh (${Object.keys(holders).length}/${maxSlots}).`, true);
          return false;
        }
      }
    } catch {
      // Abaikan error pembacaan sementara jika offline
    }
  }

  rpState.activeJobId = jobId;
  rpState.onDuty = false;
  activeMission = null;
  activeAction = null;
  dutySalaryElapsedMs = 0;
  setLocalCarryProp('none');
  syncCurrentUserDataFromState();
  saveRpState();
  updateRpHud(true);
  syncLocalPlayer(performance.now(), true);
  if (isOnlineConnected && fbApi && fbDb && myPlayerId) {
    fbApi.update(fbApi.ref(fbDb, `users/${myPlayerId}`), {
      job: getCurrentHeldJobLabel() || job.shortTitle,
      activeJobId: jobId
    }).catch(() => {});
  }
  return true;
}

async function toggleDutyStatus(jobId) {
  const job = JOB_MAP[jobId];
  if (!job) return;
  if (job.isFormal && !hasFormalJobAccess(job)) {
    showToast('Pekerjaan Sektor Formal! Wajib dilantik oleh Kepala Bidang, Wali Kota, atau Admin.', true);
    return;
  }
  if (!job.isFormal && !isAllowedToToggleJobStation(jobId)) {
    showToast(getSideJobLockMessage(), true);
    return;
  }
  if (!job.isFormal && rpState.activeJobId !== jobId) {
    if (!canTakeNewJob()) {
      showToast(getSideJobLockMessage(), true);
      return;
    }
    const ok = await setActiveJob(jobId);
    if (!ok) return;
  } else if (job.isFormal && rpState.activeJobId !== jobId) {
    rpState.activeJobId = jobId;
  }

  rpState.onDuty = !rpState.onDuty;
  activeAction = null;
  if (!rpState.onDuty) {
    activeMission = null;
    dutySalaryElapsedMs = 0;
    setLocalCarryProp('none');
    showToast(`Off Duty dari ${job.shortTitle}.`);
  } else {
    dutySalaryElapsedMs = 0;
    startActiveDutyTask(jobId);
  }
  syncCurrentUserDataFromState();
  saveRpState();
  updateRpHud(true);
  syncLocalPlayer(performance.now(), true);
}

function setNavGuideToJob(jobId) {
  const job = JOB_MAP[jobId];
  if (!job) return;
  navGuide = {
    x: job.station.x,
    z: job.station.z,
    label: `Menuju Loker Duty: ${job.shortTitle}`,
    colorHex: job.markerColor
  };
  showToast(`Penunjuk arah diarahkan ke Loker Duty ${job.locationLabel}`);
}


async function expandCityBlock() {
  if (!canUseTataRuang()) {
    showToast('Hanya Wali Kota atau Admin yang dapat memekarkan lahan.', true);
    return;
  }
  const cost = HOUSING_BLOCK_COST;
  const budgetOrgId = getTataRuangBudgetOrgId();
  const tataOrg = getOrgData(budgetOrgId);
  if (tataOrg.treasury < cost && !isAdmin) {
    showToast(`Kas Kota tidak cukup! Butuh ${formatRupiah(cost)}.`, true);
    return;
  }

  const deducted = await addOrgTreasury(budgetOrgId, -cost);
  if (!deducted && !isAdmin) {
    showToast(`Kas Kota tidak mencukupi (${formatRupiah(cost)}).`, true);
    return;
  }

  if (isOnlineConnected && fbApi && fbDb) {
    try {
      const res = await fbApi.runTransaction(fbApi.ref(fbDb, 'city_config'), (curr) => {
        const base = curr || { totalHousingBlocks: 2 };
        const curH = Math.max(2, Math.round(Number(base.totalHousingBlocks ?? 2)));
        return { totalHousingBlocks: curH + 1 };
      });
      if (res.committed && res.snapshot.val()) {
        const nextVal = res.snapshot.val();
        cityConfig.totalHousingBlocks = Math.max(2, Math.round(Number(nextVal.totalHousingBlocks || 2)));
      }
    } catch {
      showToast('Gagal menyimpan pemekaran ke Firebase.', true);
      return;
    }
  } else {
    cityConfig.totalHousingBlocks += 1;
  }

  saveLocalExpansionState();
  rebuildDynamicWorld();
  renderTataRuangModal();

  const newLabel = getHousingBlockLabel(cityConfig.totalHousingBlocks - 1);
  showToast(`Blok Perumahan ${newLabel} (+8 Kavling & Halte Angkot Blok ${newLabel}) resmi dibuka!`);
}

async function buildOnActivePlot(buildingId) {
  if (!activePlotContext || !canUseTataRuang()) return;
  const { plotId, label } = activePlotContext;
  const def = PLOT_BUILDING_DEFS[buildingId];
  if (!def) return;

  const budgetOrgId = getTataRuangBudgetOrgId();
  const tataOrg = getOrgData(budgetOrgId);
  if (tataOrg.treasury < def.cost && !isAdmin) {
    showToast(`Kas Kota tidak cukup! Butuh ${formatRupiah(def.cost)}.`, true);
    return;
  }
  const deducted = await addOrgTreasury(budgetOrgId, -def.cost);
  if (!deducted && !isAdmin) {
    showToast(`Kas Kota tidak mencukupi (${formatRupiah(def.cost)}).`, true);
    return;
  }

  const existing = urbanPlotsMap.get(plotId);
  const nextPlot = {
    buildingType: buildingId,
    rotY: existing && Number.isFinite(existing.rotY) ? existing.rotY : undefined,
    builtBy: rpState.playerName,
    updatedAt: Date.now()
  };
  if (nextPlot.rotY === undefined) delete nextPlot.rotY;

  urbanPlotsMap.set(plotId, nextPlot);

  const nodePath = `urban_plots/${plotId}`;
  if (isOnlineConnected && fbApi && fbDb) {
    await fbApi.set(fbApi.ref(fbDb, nodePath), nextPlot).catch(() => {});
  }

  saveLocalExpansionState();
  rebuildDynamicWorld();
  renderPlotModal();
  showToast(`${def.name} berhasil dibangun di ${label}!`);
}

async function rotateActivePlot() {
  if (!activePlotContext || !canUseTataRuang()) return;
  const { plotId } = activePlotContext;
  const existing = urbanPlotsMap.get(plotId);
  if (!existing || !existing.buildingType) return;
  const baseRot = Number.isFinite(existing.rotY) ? existing.rotY : 0;
  const nextPlot = {
    ...existing,
    rotY: baseRot + Math.PI / 2,
    updatedAt: Date.now()
  };
  urbanPlotsMap.set(plotId, nextPlot);
  if (isOnlineConnected && fbApi && fbDb) {
    await fbApi.set(fbApi.ref(fbDb, `urban_plots/${plotId}`), nextPlot).catch(() => {});
  }
  saveLocalExpansionState();
  rebuildDynamicWorld();
  renderPlotModal();
  showToast('Arah bangunan diputar +90°.');
}

async function clearActivePlot() {
  if (!activePlotContext || !canUseTataRuang()) return;
  const { plotId, label } = activePlotContext;
  if (!urbanPlotsMap.has(plotId)) return;
  urbanPlotsMap.delete(plotId);

  if (isOnlineConnected && fbApi && fbDb) {
    await fbApi.remove(fbApi.ref(fbDb, `urban_plots/${plotId}`)).catch(() => {});
  }
  saveLocalExpansionState();
  rebuildDynamicWorld();
  renderPlotModal();
  showToast(`${label} dikosongkan kembali.`);
}


function spendPlayerMoney(amount) {
  const cost = Math.max(0, Math.round(Number(amount) || 0));
  if (cost === 0) return true;
  const total = Math.max(0, rpState.cash) + Math.max(0, rpState.bank);
  if (total < cost) return false;
  if (rpState.cash >= cost) {
    rpState.cash -= cost;
  } else {
    const rem = cost - rpState.cash;
    rpState.cash = 0;
    rpState.bank = Math.max(0, rpState.bank - rem);
  }
  return true;
}


function buyShopItem(itemId) {
  const item = SHOP_MENU.find((entry) => entry.id === itemId);
  if (!item) return;
  const pricing = applySalesTaxPrice(item.price);
  if (rpState.cash < pricing.totalPrice) {
    showToast(`Uang tunai tidak cukup! Butuh ${formatRupiah(pricing.totalPrice)}.`, true);
    return;
  }
  rpState.inventory = normalizeInventoryArray(rpState.inventory);
  const alreadyOwned = rpState.inventory.some((it) => it.id === item.id);
  if (!alreadyOwned && rpState.inventory.length >= MAX_INVENTORY_SLOTS) {
    showToast(`Tas Warga penuh (maksimal ${MAX_INVENTORY_SLOTS} jenis item)!`, true);
    return;
  }
  rpState.cash -= pricing.totalPrice;
  const res = addItemToInventory(item.id, item.name, item.icon, item.category || 'Konsumsi', 1);
  if (!res.ok) {
    rpState.cash += pricing.totalPrice;
    showToast(`Tas Warga penuh (maksimal ${MAX_INVENTORY_SLOTS} jenis item)!`, true);
    return;
  }
  if (pricing.taxAmt > 0) {
    addOrgTreasury('pemkot', pricing.taxAmt);
  }
  saveRpState(true);
  updateRpHud(true);
  if (typeof playSfxChime === 'function') playSfxChime('cash');
  renderShopMenu();
  const taxMsg = pricing.taxAmt > 0 ? ` (termasuk Pajak ${pricing.taxRate}%: ${formatRupiah(pricing.taxAmt)})` : ' (Bebas Pajak 0%)';
  showToast(`+1 ${item.name} masuk ke Tas [B]${taxMsg}`);
  if (pricing.taxRate === 12) {
    showToast('⚠️ Peringatan Inflasi: Pajak Belanja Darurat 12% sedang berlaku!', true);
  }
}


// =========================================================================
// 7A-TER. SISTEM INVENTARIS (TAS WARGA) & WARUNG PRIANGAN BARU
// =========================================================================
let selectedInventoryItemId = null;
let isDropConfirmOpen = false;

function showLocalRpEmote(text, durationMs = 5000) {
  const clean = String(text || '').trim().slice(0, 80);
  if (!clean) return;
  localRpEmoteText = clean;
  localRpEmoteUntil = Date.now() + durationMs;
  if (localRpBubble.renderedKey !== clean) {
    localRpBubble.renderedKey = clean;
    drawRpBubbleCanvas(localRpBubble.canvas, clean);
    localRpBubble.texture.needsUpdate = true;
  }
  localRpBubble.sprite.visible = true;
  syncLocalPlayer(performance.now(), true);
}

function addItemToInventory(itemId, itemName, itemIcon, category, qty = 1) {
  let resolvedName = itemName;
  let resolvedIcon = itemIcon;
  let resolvedCategory = category;
  let resolvedQty = qty;
  if (typeof itemName === 'number' && itemIcon === undefined) {
    resolvedQty = itemName;
    resolvedName = undefined;
  }
  const cleanId = typeof itemId === 'string' ? itemId.trim().slice(0, 32) : '';
  if (!cleanId) return { ok: false, reason: 'invalid' };
  const def = INVENTORY_ITEM_MAP.get(cleanId);
  const finalName = String(resolvedName || def?.name || cleanId).trim().slice(0, 36);
  const finalIcon = String(resolvedIcon || def?.icon || '📦').trim().slice(0, 8);
  const finalCategory = String(resolvedCategory || def?.category || 'Umum').trim().slice(0, 20);
  const addQty = Math.max(1, Math.floor(Number(resolvedQty) || 1));

  rpState.inventory = normalizeInventoryArray(rpState.inventory);
  const existing = rpState.inventory.find((it) => it.id === cleanId);
  if (existing) {
    existing.qty = Math.min(999, existing.qty + addQty);
    existing.name = finalName;
    existing.icon = finalIcon;
    existing.category = finalCategory;
  } else {
    if (rpState.inventory.length >= MAX_INVENTORY_SLOTS) {
      return { ok: false, reason: 'full' };
    }
    rpState.inventory.push({
      id: cleanId,
      name: finalName,
      icon: finalIcon,
      category: finalCategory,
      qty: Math.min(999, addQty)
    });
  }

  const updatedInventory = normalizeInventoryArray(rpState.inventory);
  rpState.inventory = updatedInventory;
  if (lastSyncedUserProfile) {
    lastSyncedUserProfile = {
      ...lastSyncedUserProfile,
      inventory: updatedInventory.map((it) => ({ ...it }))
    };
  }
  saveRpState(false);
  if (myPlayerId && fbApi && fbDb) {
    fbApi.set(fbApi.ref(fbDb, `users/${myPlayerId}/inventory`), updatedInventory).catch(() => {
      lastSyncedUserProfile = null;
    });
  }
  updateRpHud(false);
  if (activeModal === 'inventory') renderInventoryModal();
  if (activeModal === 'warung') renderWarungModal();
  if (activeModal === 'cart') renderShopMenu();
  const targetItem = updatedInventory.find((it) => it.id === cleanId) || null;
  return { ok: true, item: targetItem };
}

function removeItemFromInventory(itemId, removeQty = 1) {
  rpState.inventory = normalizeInventoryArray(rpState.inventory);
  const idx = rpState.inventory.findIndex((it) => it.id === itemId);
  if (idx === -1) return false;
  const item = rpState.inventory[idx];
  if (removeQty === 'all' || Number(removeQty) >= item.qty) {
    rpState.inventory.splice(idx, 1);
  } else {
    item.qty = Math.max(0, item.qty - Math.max(1, Math.floor(Number(removeQty) || 1)));
    if (item.qty <= 0) rpState.inventory.splice(idx, 1);
  }
  const updatedInventory = normalizeInventoryArray(rpState.inventory);
  rpState.inventory = updatedInventory;
  if (lastSyncedUserProfile) {
    lastSyncedUserProfile = {
      ...lastSyncedUserProfile,
      inventory: updatedInventory.map((it) => ({ ...it }))
    };
  }
  saveRpState(false);
  if (myPlayerId && fbApi && fbDb) {
    fbApi.set(fbApi.ref(fbDb, `users/${myPlayerId}/inventory`), updatedInventory).catch(() => {
      lastSyncedUserProfile = null;
    });
  }
  updateRpHud(false);
  if (activeModal === 'inventory') renderInventoryModal();
  return true;
}

function getNearestOtherPlayerForGift(maxRadius = 4.0) {
  const px = player.root.position.x;
  const py = player.root.position.y;
  const pz = player.root.position.z;
  let best = null;
  let bestDist = maxRadius;
  remotePlayers.forEach((entry, pid) => {
    if (pid === myPlayerId || !entry) return;
    const pos = entry.rig.root.position;
    if (Math.abs(py - pos.y) > 2.2) return;
    const dist = Math.hypot(px - pos.x, pz - pos.z);
    if (dist < bestDist) {
      bestDist = dist;
      best = { id: pid, entry, dist, name: entry.lastData?.name || 'Warga' };
    }
  });
  return best;
}


function buyWarungItem(itemId) {
  const item = INVENTORY_ITEM_MAP.get(itemId);
  if (!item) return;
  const pricing = applySalesTaxPrice(item.price);
  if (rpState.cash < pricing.totalPrice) {
    showToast(`Uang tunai tidak cukup! Butuh ${formatRupiah(pricing.totalPrice)}.`, true);
    return;
  }
  rpState.inventory = normalizeInventoryArray(rpState.inventory);
  const alreadyOwned = rpState.inventory.some((it) => it.id === item.id);
  if (!alreadyOwned && rpState.inventory.length >= MAX_INVENTORY_SLOTS) {
    showToast(`Tas Warga penuh (maksimal ${MAX_INVENTORY_SLOTS} jenis item)!`, true);
    return;
  }
  rpState.cash -= pricing.totalPrice;
  const res = addItemToInventory(item.id, item.name, item.icon, item.category, 1);
  if (!res.ok) {
    rpState.cash += pricing.totalPrice;
    showToast(`Tas Warga penuh (maksimal ${MAX_INVENTORY_SLOTS} jenis item)!`, true);
    return;
  }
  if (pricing.taxAmt > 0) {
    addOrgTreasury('pemkot', pricing.taxAmt);
  }
  saveRpState(true);
  updateRpHud(true);
  if (typeof playSfxChime === 'function') playSfxChime('cash');
  const taxMsg = pricing.taxAmt > 0 ? ` (termasuk Pajak ${pricing.taxRate}%: ${formatRupiah(pricing.taxAmt)})` : ' (Bebas Pajak 0%)';
  showToast(`+1 ${item.name} masuk ke Tas [B]${taxMsg}`);
  if (pricing.taxRate === 12) {
    showToast('⚠️ Peringatan Inflasi: Pajak Belanja Darurat 12% sedang berlaku!', true);
  }
  renderWarungModal();
}


async function executePlayerMoneyTransfer(targetUid, rawAmountInput) {
  if (isTransferInFlight) return false;
  if (!isOnlineConnected || !fbApi || !fbDb || !myPlayerId) {
    showToast('Transfer uang antar-warga memerlukan koneksi server multiplayer online.', true);
    return false;
  }
  if (!targetUid || typeof targetUid !== 'string') {
    showToast('Pilih warga penerima transfer terlebih dahulu.', true);
    return false;
  }
  if (targetUid === myPlayerId) {
    showToast('Anda tidak bisa mentransfer uang ke akun Anda sendiri!', true);
    return false;
  }

  const cleanStr = String(rawAmountInput ?? '').trim();
  if (!/^\d+$/.test(cleanStr)) {
    showToast('Nominal transfer harus berupa angka bulat positif (tanpa koma/titik).', true);
    return false;
  }
  const amount = Number(cleanStr);
  if (!Number.isSafeInteger(amount) || amount <= 0) {
    showToast('Nominal transfer harus lebih besar dari Rp 0.', true);
    return false;
  }
  const myCashFloor = Math.floor(Number(rpState.cash || 0));
  if (amount > myCashFloor) {
    showToast(`Saldo tunai Anda (${formatRupiah(myCashFloor)}) tidak mencukupi untuk mentransfer ${formatRupiah(amount)}.`, true);
    return false;
  }
  if (!checkActionCooldown('transfer_money', 2500)) return false;

  isTransferInFlight = true;
  if (transferSubmitBtn) {
    transferSubmitBtn.disabled = true;
    transferSubmitBtn.textContent = 'Memproses...';
  }

  try {
    // Pastikan saldo tunai pengirim sudah tersinkron di users/{myPlayerId}/cash sebelum transaksi atomik
    await syncUserProfileToFirebase(true);

    const recipientSnap = await fbApi.get(fbApi.ref(fbDb, `users/${targetUid}`));
    const recipientData = recipientSnap.val();
    if (!recipientSnap.exists() || !recipientData || typeof recipientData !== 'object') {
      showToast('Akun warga penerima tidak ditemukan di database.', true);
      return false;
    }
    const recipientName = String(
      onlinePlayersMap.get(targetUid)?.name ||
      recipientData.name ||
      selectedTransferTargetName ||
      'Warga'
    ).trim().slice(0, 24);

    const senderCashRef = fbApi.ref(fbDb, `users/${myPlayerId}/cash`);
    const receiverCashRef = fbApi.ref(fbDb, `users/${targetUid}/cash`);

    // 1. Transaksi Atomik Kurangi Saldo Tunai Pengirim
    let senderRejectedReason = '';
    const txSender = await fbApi.runTransaction(senderCashRef, (curr) => {
      if (curr === null || curr === undefined) {
        if (myCashFloor < amount) {
          senderRejectedReason = 'insufficient';
          return;
        }
        return myCashFloor - amount;
      }
      const serverCash = Math.round(Number(curr));
      if (!Number.isFinite(serverCash) || serverCash < amount) {
        senderRejectedReason = 'insufficient';
        return;
      }
      return serverCash - amount;
    });

    if (!txSender.committed) {
      const latestSnap = await fbApi.get(senderCashRef).catch(() => null);
      if (latestSnap && latestSnap.exists()) {
        const srvCash = Math.max(0, Math.round(Number(latestSnap.val() || 0)));
        rpState.cash = srvCash;
        if (lastSyncedUserProfile) lastSyncedUserProfile.cash = srvCash;
        saveRpState(false);
        updateRpHud(true);
      }
      showToast(
        senderRejectedReason === 'insufficient'
          ? 'Saldo tunai Anda tidak mencukupi di server untuk transaksi ini.'
          : 'Transaksi transfer gagal atau bertabrakan. Silakan coba lagi.',
        true
      );
      return false;
    }

    // 2. Transaksi Atomik Tambah Saldo Tunai Penerima (dengan Rollback Otomatis jika gagal)
    let txReceiver = null;
    try {
      txReceiver = await fbApi.runTransaction(receiverCashRef, (curr) => {
        const curRecvCash = (curr === null || curr === undefined) ? 0 : Math.max(0, Math.round(Number(curr)));
        return curRecvCash + amount;
      });
    } catch {
      txReceiver = { committed: false };
    }

    if (!txReceiver || !txReceiver.committed) {
      await fbApi.runTransaction(senderCashRef, (curr) => {
        const c = (curr === null || curr === undefined) ? 0 : Math.max(0, Math.round(Number(curr)));
        return c + amount;
      }).catch(() => {});
      showToast('Gagal menambahkan saldo ke penerima. Dana Anda dikembalikan otomatis.', true);
      return false;
    }

    const nextSenderCash = Math.max(0, Math.round(Number(txSender.snapshot?.val() ?? (myCashFloor - amount))));
    rpState.cash = nextSenderCash;
    if (lastSyncedUserProfile) lastSyncedUserProfile.cash = nextSenderCash;
    saveRpState(false);
    updateRpHud(true);
    syncLocalPlayer(performance.now(), true);

    // 3. Kirim notifikasi real-time ke penerima via admin_actions/{targetUid}
    await fbApi.push(fbApi.ref(fbDb, `admin_actions/${targetUid}`), {
      type: 'transfer_received',
      amount,
      fromUid: myPlayerId,
      fromName: rpState.playerName,
      createdAt: Date.now()
    }).catch(() => {});

    const okMsg = `✅ Berhasil mentransfer ${formatRupiah(amount)} ke ${recipientName}.`;
    showToast(okMsg);
    if (typeof playSfxChime === 'function') playSfxChime('cash');
    appendChatMessage({ type: 'sys', text: okMsg });
    showLocalRpEmote(`💸 Transfer ke ${recipientName}`, 3200);
    if (typeof recordMBankingHistory === 'function') {
      recordMBankingHistory('out', recipientName, amount, 'M-Banking / Transfer');
    }
    if (transferAmountInputEl) transferAmountInputEl.value = '';
    if (activeModal === 'transfer') renderTransferModal();
    if (typeof isPhoneOpen !== 'undefined' && isPhoneOpen && activePhoneApp === 'mbanking' && typeof renderPrianganPhoneBody === 'function') {
      renderPrianganPhoneBody();
    }
    return true;
  } catch {
    showToast('Terjadi kendala jaringan saat memproses transfer uang.', true);
    return false;
  } finally {
    isTransferInFlight = false;
    if (transferSubmitBtn) {
      transferSubmitBtn.disabled = !isOnlineConnected;
      transferSubmitBtn.textContent = '💸 Kirim Uang';
    }
  }
}


// =========================================================================
// 7B. SISTEM MENU KERJA [J], LAYANAN ANTAR-PEMAIN & LOKET MANDIRI (2X)
// =========================================================================
const JOB_SERVICE_ROLES = {
  walikota: {
    id: 'walikota',
    roleName: 'Wali Kota Priangan Baru (Pemerintah Kota)',
    orgId: 'pemkot',
    revenueMode: 'gov_split',
    hasCityPolicyActions: true,
    supportsNpcMission: true,
    workplaceLabel: 'Balai Kota Priangan Baru (Zona Utara)',
    workplaceSpots: [
      { x: -4.5, z: -46.5, label: 'Meja Kerja Wali Kota' },
      { x: 0.0, z: -35.5, label: 'Balai Kota Priangan Baru' }
    ],
    lokerStock: [],
    offers: []
  },
  polres: {
    id: 'polres',
    roleName: 'Kepolisian / Polres Priangan Baru',
    orgId: 'polres',
    revenueMode: 'gov_split',
    hasPoliceActions: true,
    supportsNpcMission: true,
    workplaceLabel: 'Kantor Polres Priangan Baru (Zona Utara)',
    workplaceSpots: [
      { x: -26.0, z: -35.8, label: 'Kantor Polres Priangan Baru' }
    ],
    lokerStock: [
      { itemId: 'handy_talky', cost: 0, qty: 1, label: 'Ambil Handy Talky (HT) Polres (x1)' },
      { itemId: 'borgol', cost: 0, qty: 1, label: 'Ambil Borgol Dinas (x1)' },
      { itemId: 'surat_tilang', cost: 0, qty: 3, label: 'Ambil Blangko Surat Tilang (x3)' }
    ],
    offers: [
      {
        id: 'pol_izin_acara',
        label: 'Surat Izin Keramaian / Acara',
        price: 60000,
        kind: 'item',
        itemId: 'izin_keramaian',
        qty: 1,
        desc: 'Surat Izin Acara resmi masuk ke Tas [B] warga (75% petugas, 25% kas Polres).'
      }
    ]
  },
  ems: {
    id: 'ems',
    roleName: 'Tim Medis / Dokter EMS',
    orgId: 'ems',
    revenueMode: 'gov_split',
    supportsNpcMission: true,
    workplaceLabel: 'Puskesmas & Rumah Sakit EMS (Zona Utara)',
    workplaceSpots: [
      { x: 26.0, z: -35.8, label: 'Loker Puskesmas & EMS' },
      { x: 26.0, z: -45.0, label: 'Ruang Farmasi EMS' }
    ],
    lokerStock: [
      { itemId: 'obat_pusing', cost: 0, qty: 2, label: 'Ambil Stok Obat Pusing / Vitamin (x2)' },
      { itemId: 'kotak_p3k', cost: 0, qty: 1, label: 'Ambil Stok Kotak P3K Resmi (x1)' },
      { itemId: 'cairan_infus', cost: 0, qty: 1, label: 'Ambil Stok Cairan Infus (x1)' }
    ],
    offers: [
      {
        id: 'dinkes_obat',
        label: 'Obat Pusing / Vitamin Energi',
        price: 15000,
        kind: 'item',
        itemId: 'obat_pusing',
        sellerStockItemId: 'obat_pusing',
        qty: 1,
        desc: 'Obat masuk ke Tas [B] pembeli (+25 HP & stamina).'
      },
      {
        id: 'dinkes_p3k',
        label: 'Kotak P3K Resmi',
        price: 35000,
        kind: 'item',
        itemId: 'kotak_p3k',
        sellerStockItemId: 'kotak_p3k',
        qty: 1,
        desc: 'Perlengkapan medis masuk ke Tas [B] pembeli (+40 HP).'
      },
      {
        id: 'dinkes_periksa',
        label: 'Layanan Pemeriksaan & Perawatan Darurat',
        price: 25000,
        kind: 'service',
        serviceType: 'medic_heal',
        desc: 'Memulihkan kesehatan warga langsung di tempat ke 100% HP.'
      }
    ]
  },
  mekanik: {
    id: 'mekanik',
    roleName: 'Mekanik Bengkel Kota',
    orgId: 'mekanik',
    bizId: 'bengkel',
    revenueMode: 'gov_split',
    supportsNpcMission: true,
    workplaceLabel: 'Bengkel Resmi & Derek (Zona Utara-Timur)',
    workplaceSpots: [
      { x: 44.5, z: -35.0, label: 'Loker Bengkel Resmi & Derek' },
      { x: 49.5, z: -34.2, label: 'Bay Servis Bengkel Utara' }
    ],
    lokerStock: [
      { itemId: 'ban_oli', cost: 15000, qty: 1, label: 'Ambil Stok Ban Cadangan / Oli Mesin (Modal Rp 15.000)' },
      { itemId: 'toolkit', cost: 20000, qty: 1, label: 'Ambil Stok Toolkit Montir (Modal Rp 20.000)' }
    ],
    offers: [
      {
        id: 'bkl_servis',
        label: 'Servis & Tune-Up Kendaraan',
        price: 40000,
        kind: 'service',
        serviceType: 'repair_vehicle',
        desc: 'Memperbaiki kondisi kendaraan warga hingga 100%.'
      },
      {
        id: 'bkl_ban_oli',
        label: 'Ban Cadangan / Oli Mesin',
        price: 35000,
        kind: 'item',
        itemId: 'ban_oli',
        sellerStockItemId: 'ban_oli',
        qty: 1,
        desc: 'Masuk ke Tas [B] pembeli (+55% kondisi kendaraan saat dipakai).'
      },
      {
        id: 'bkl_toolkit',
        label: 'Toolkit Montir',
        price: 50000,
        kind: 'item',
        itemId: 'toolkit',
        sellerStockItemId: 'toolkit',
        qty: 1,
        desc: 'Toolkit perkakas masuk ke Tas [B] pembeli.'
      }
    ]
  },
  warung_kafe: {
    id: 'warung_kafe',
    roleName: 'Pengusaha Warung & Kafe Priangan',
    orgId: 'warung_kafe',
    bizId: 'kuliner',
    revenueMode: 'self_100',
    supportsNpcMission: true,
    workplaceLabel: 'Warung & Kafe Priangan (Zona Timur)',
    workplaceSpots: [
      { x: 60.5, z: -8.2, label: 'Loker Warung & Kafe Timur' },
      { x: 61.5, z: -13.0, label: 'Peti Dapur Warung & Kafe' }
    ],
    lokerStock: [
      { itemId: 'kopi_hitam', cost: 2500, qty: 1, label: 'Kulakan Kopi Hitam Priangan (Modal Rp 2.500)' },
      { itemId: 'esteh', cost: 2500, qty: 1, label: 'Kulakan Es Teh Manis (Modal Rp 2.500)' },
      { itemId: 'gorengan', cost: 2500, qty: 1, label: 'Kulakan Gorengan Hangat (Modal Rp 2.500)' },
      { itemId: 'nasbung', cost: 8000, qty: 1, label: 'Kulakan Nasi Bungkus Komplit (Modal Rp 8.000)' }
    ],
    offers: [
      {
        id: 'kul_kopi',
        label: 'Kopi Hitam Priangan',
        price: 8000,
        customPriceMin: 5000,
        customPriceMax: 20000,
        kind: 'item',
        itemId: 'kopi_hitam',
        sellerStockItemId: 'kopi_hitam',
        qty: 1,
        desc: 'Harga jual Rp 5.000 - Rp 20.000 (masuk Tas [B] pembeli).'
      },
      {
        id: 'kul_esteh',
        label: 'Es Teh Manis',
        price: 6000,
        customPriceMin: 5000,
        customPriceMax: 20000,
        kind: 'item',
        itemId: 'esteh',
        sellerStockItemId: 'esteh',
        qty: 1,
        desc: 'Minuman segar masuk ke Tas [B] pembeli.'
      },
      {
        id: 'kul_gorengan',
        label: 'Gorengan Hangat',
        price: 7000,
        customPriceMin: 5000,
        customPriceMax: 20000,
        kind: 'item',
        itemId: 'gorengan',
        sellerStockItemId: 'gorengan',
        qty: 1,
        desc: 'Gorengan hangat masuk ke Tas [B] pembeli.'
      },
      {
        id: 'kul_nasbung',
        label: 'Nasi Bungkus Komplit',
        price: 15000,
        customPriceMin: 5000,
        customPriceMax: 20000,
        kind: 'item',
        itemId: 'nasbung',
        sellerStockItemId: 'nasbung',
        qty: 1,
        desc: 'Nasi bungkus komplit masuk ke Tas [B] pembeli.'
      }
    ]
  },
  dealer: {
    id: 'dealer',
    roleName: 'Dealer Otomotif Kota Priangan Baru',
    orgId: 'dealer',
    bizId: 'dealer',
    revenueMode: 'self_100',
    supportsNpcMission: true,
    hasDealerActions: true,
    workplaceLabel: 'Showroom Dealer Otomotif (Zona Timur)',
    workplaceSpots: [
      { x: 81.5, z: -8.0, label: 'Showroom Dealer Otomotif Timur' }
    ],
    lokerStock: [
      { itemId: 'ban_oli', cost: 18000, qty: 1, label: 'Siapkan Oli & Suku Cadang Showroom (Modal Rp 18.000)' }
    ],
    offers: [
      {
        id: 'dlr_toolkit',
        label: 'Toolkit Pemilik Kendaraan Baru',
        price: 45000,
        kind: 'item',
        itemId: 'toolkit',
        qty: 1,
        desc: 'Perkakas perawatan kendaraan masuk ke Tas [B] pembeli.'
      }
    ]
  },
  jurnalis_taksi: {
    id: 'jurnalis_taksi',
    roleName: 'Jurnalis Media & Sopir Taksi Kota',
    orgId: 'jurnalis_taksi',
    bizId: 'jurnalis_taksi',
    revenueMode: 'self_100',
    supportsNpcMission: true,
    hasNewsBroadcast: true,
    workplaceLabel: 'Pangkalan Taksi & Pers Alun-Alun (Zona Pusat)',
    workplaceSpots: [
      { x: 15.0, z: 18.2, label: 'Pangkalan Taksi & Pers Alun-Alun' }
    ],
    lokerStock: [],
    offers: [
      {
        id: 'taksi_antar',
        label: 'Layanan Antar Taksi Kota',
        price: 15000,
        customPriceMin: 10000,
        customPriceMax: 35000,
        kind: 'service',
        serviceType: 'ojol_ride',
        desc: 'Tawarkan tarif antar Taksi Rp 10.000 - Rp 35.000 ke warga terdekat.'
      }
    ]
  },
  logistik: {
    id: 'logistik',
    roleName: 'Sopir Pengantar Logistik',
    revenueMode: 'self_100',
    supportsNpcMission: true,
    workplaceLabel: 'Gudang Logistik Kota (Zona Timur)',
    workplaceSpots: [{ x: 61.5, z: 7.0, label: 'Gudang Logistik Kota' }],
    lokerStock: [],
    offers: []
  },
  pemancing: {
    id: 'pemancing',
    roleName: 'Pemancing Danau Taman',
    revenueMode: 'self_100',
    supportsNpcMission: true,
    supportsPengepulNav: true,
    workplaceLabel: 'Danau Pemancingan (Zona Barat-Selatan)',
    workplaceSpots: [{ x: -64.5, z: 24.0, label: 'Dermaga Danau Pemancingan' }],
    lokerStock: [],
    offers: []
  },
  penambang: {
    id: 'penambang',
    roleName: 'Penambang Batu & Bijih',
    revenueMode: 'self_100',
    supportsNpcMission: true,
    supportsPengepulNav: true,
    workplaceLabel: 'Bukit Tambang Batu (Zona Barat-Selatan)',
    workplaceSpots: [{ x: -63.5, z: 58.0, label: 'Bukit Tambang Batu' }],
    lokerStock: [],
    offers: []
  },
  kurir_kebersihan: {
    id: 'kurir_kebersihan',
    roleName: 'Kurir Makanan & Kebersihan Kota',
    revenueMode: 'self_100',
    supportsNpcMission: true,
    workplaceLabel: 'Pos Kurir & Kebersihan Alun-Alun (Zona Pusat)',
    workplaceSpots: [{ x: -14.0, z: 18.2, label: 'Pos Kurir & Kebersihan Alun-Alun' }],
    lokerStock: [],
    offers: []
  },
  pembobol_atm: {
    id: 'pembobol_atm',
    roleName: 'Pembobol ATM & Kasir Warung',
    revenueMode: 'self_100',
    supportsNpcMission: true,
    workplaceLabel: 'Gang Penadah / Chop Shop (Zona Selatan)',
    workplaceSpots: [{ x: -19.5, z: 66.5, label: 'Gang Penadah Selatan' }],
    lokerStock: [],
    offers: []
  },
  pencuri_kendaraan: {
    id: 'pencuri_kendaraan',
    roleName: 'Pencuri Kendaraan (Grand Theft)',
    revenueMode: 'self_100',
    supportsNpcMission: true,
    workplaceLabel: 'Gang Penadah / Chop Shop (Zona Selatan)',
    workplaceSpots: [{ x: -24.5, z: 66.5, label: 'Chop Shop Penadah Selatan' }],
    lokerStock: [],
    offers: []
  }
};

function getActivePlayerServiceRole() {
  const jobId = rpState.activeJobId;
  const orgId = rpState.orgId;
  const rank = Number(rpState.rankLevel || 0);

  const resolveByOrg = (oid) => {
    if (rank < 1 || oid === 'warga') return null;
    if (oid === 'pemkot') return JOB_SERVICE_ROLES.walikota;
    if (oid === 'polres' || oid === 'bidang_keamanan') return JOB_SERVICE_ROLES.polres;
    if (oid === 'ems' || oid === 'bidang_kesehatan') return JOB_SERVICE_ROLES.ems;
    if (oid === 'mekanik' || oid === 'bengkel_pusat') return JOB_SERVICE_ROLES.mekanik;
    if (oid === 'warung_kafe' || oid === 'usaha_kuliner') return JOB_SERVICE_ROLES.warung_kafe;
    if (oid === 'dealer') return JOB_SERVICE_ROLES.dealer;
    if (oid === 'jurnalis_taksi') return JOB_SERVICE_ROLES.jurnalis_taksi;
    if (oid === 'bidang_tatakota' || oid === 'bidang_keuangan') return JOB_SERVICE_ROLES.walikota;
    return null;
  };

  const byOrg = resolveByOrg(orgId);
  if (byOrg) return byOrg;
  if (jobId && JOB_SERVICE_ROLES[jobId]) {
    return JOB_SERVICE_ROLES[jobId];
  }
  return null;
}

function getNearbyCitizensForOffer(maxRadius = 4.0) {
  const px = player.root.position.x;
  const py = player.root.position.y;
  const pz = player.root.position.z;
  const list = [];
  remotePlayers.forEach((entry, pid) => {
    if (!entry || pid === myPlayerId) return;
    const pos = entry.rig.root.position;
    if (Math.abs(py - pos.y) > 2.4) return;
    const dist = Math.hypot(px - pos.x, pz - pos.z);
    if (dist <= maxRadius) {
      list.push({
        uid: pid,
        name: entry.lastData?.name || 'Warga',
        dist,
        data: entry.lastData || {}
      });
    }
  });
  list.sort((a, b) => a.dist - b.dist);
  return list;
}

function getInventoryItemQty(itemId) {
  rpState.inventory = normalizeInventoryArray(rpState.inventory);
  const found = rpState.inventory.find((it) => it.id === itemId);
  return found ? Number(found.qty || 0) : 0;
}

function resolveOfferPricingForPolicy(roleId, offerDef, isKiosk = false) {
  const docIds = ['kartu_sim', 'izin_keramaian'];
  if (offerDef.kind === 'item' && docIds.includes(offerDef.itemId)) {
    const officialPrice = getOfficialDocumentPrice(offerDef.itemId, isKiosk);
    return {
      citizenPay: officialPrice,
      subsidyPay: 0,
      isFixedPolicyTariff: true,
      note: officialPrice === 0
        ? 'GRATIS'
        : `Tarif Resmi Wali Kota (${(SERVICE_TARIFF_META[cityPolicyState.serviceTariff] || SERVICE_TARIFF_META.standar).label})${offerDef.itemId === 'kartu_sim' && cityPolicyState.priorityProgram === 'tertib' ? ' · Diskon 30% Tertib' : ''}`
    };
  }
  if (roleId === 'ems' || roleId === 'bidang_kesehatan' || roleId === 'dinkes') {
    const dinkesRes = getDinkesSubsidizedPricing(offerDef.price, false);
    return {
      citizenPay: dinkesRes.citizenPay,
      subsidyPay: dinkesRes.subsidyPay,
      isFixedPolicyTariff: true,
      note: dinkesRes.isSubsidized
        ? `Subsidi 50% APBD Priangan Sehat (Normal ${formatRupiah(dinkesRes.fullPrice)})`
        : ''
    };
  }
  return {
    citizenPay: Math.max(0, Math.round(Number(offerDef.price || 0))),
    subsidyPay: 0,
    isFixedPolicyTariff: false,
    note: ''
  };
}

async function sendPlayerOffer(targetUid, targetName, role, offerDef, customPrice = null) {
  if (!isOnlineConnected || !fbApi || !fbDb) {
    showToast('Penawaran antar-pemain memerlukan koneksi Online Firebase.', true);
    return;
  }
  const targetEntry = remotePlayers.get(targetUid);
  if (!targetEntry) {
    showToast('Warga target sudah menjauh atau offline.', true);
    renderJobMenuModal();
    return;
  }
  const dist = Math.hypot(
    player.root.position.x - targetEntry.rig.root.position.x,
    player.root.position.z - targetEntry.rig.root.position.z
  );
  if (dist > 4.3 || Math.abs(player.root.position.y - targetEntry.rig.root.position.y) > 2.5) {
    showToast(`Warga ${targetName} terlalu jauh! Dekati hingga jarak < 4 meter.`, true);
    renderJobMenuModal();
    return;
  }
  if (offerDef.sellerStockItemId && getInventoryItemQty(offerDef.sellerStockItemId) < 1) {
    const stockDef = INVENTORY_ITEM_MAP.get(offerDef.sellerStockItemId);
    showToast(`Stok ${stockDef?.name || offerDef.sellerStockItemId} kosong di Tas [B]! Ambil dahulu di Loker Kantor.`, true);
    return;
  }

  const policyPricing = resolveOfferPricingForPolicy(role.id, offerDef, false);
  let finalPrice = policyPricing.citizenPay;
  if (!policyPricing.isFixedPolicyTariff && Number.isFinite(offerDef.customPriceMin) && Number.isFinite(offerDef.customPriceMax) && customPrice !== null) {
    finalPrice = THREE.MathUtils.clamp(
      Math.round(Number(customPrice) || policyPricing.citizenPay),
      offerDef.customPriceMin,
      offerDef.customPriceMax
    );
  }

  const offerId = `off_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const payload = {
    offerId,
    sellerUid: myPlayerId,
    sellerName: rpState.playerName,
    sellerRoleLabel: role.roleName,
    roleId: role.id || null,
    orgId: role.orgId || null,
    bizId: role.bizId || null,
    revenueMode: role.revenueMode || 'self_100',
    kind: offerDef.kind,
    itemId: offerDef.itemId || null,
    stockItemId: offerDef.sellerStockItemId || null,
    serviceType: offerDef.serviceType || null,
    qty: offerDef.qty || 1,
    title: offerDef.label,
    price: finalPrice,
    subsidyPay: policyPricing.subsidyPay,
    createdAt: Date.now()
  };

  try {
    await fbApi.set(fbApi.ref(fbDb, `offers/${targetUid}`), payload);
    showToast(`Penawaran "${offerDef.label}" (${formatRupiah(finalPrice)}) dikirim ke ${targetName}. Menunggu konfirmasi...`);
    sendRpChatMessage(`/me menawarkan ${offerDef.label} (${formatRupiah(finalPrice)}) kepada ${targetName}`);
  } catch {
    showToast('Gagal mengirim penawaran ke Firebase.', true);
  }
}


function attachOfferListenerForCurrentUid(onErr) {
  if (!fbApi || !fbDb || !myPlayerId) return;
  if (currentOfferListeningUid === myPlayerId && myOfferUnsub) return;
  if (myOfferUnsub) {
    try { myOfferUnsub(); } catch {}
    myOfferUnsub = null;
  }
  currentOfferListeningUid = myPlayerId;
  const myOfferRef = fbApi.ref(fbDb, `offers/${myPlayerId}`);
  myOfferUnsub = fbApi.onValue(myOfferRef, (snap) => {
    const val = snap.val();
    if (!val || !val.offerId) {
      hideOfferPopup();
      return;
    }
    if (processedOfferIds.has(val.offerId)) return;
    const ageMs = Date.now() - Number(val.createdAt || 0);
    if (ageMs > 120000) {
      fbApi.remove(myOfferRef).catch(() => {});
      hideOfferPopup();
      return;
    }
    if (!hasEnteredGame || val.sellerUid === myPlayerId) return;
    showOfferPopup(val);
  }, onErr);
}

function attachUserJobListenerForCurrentUid(onErr) {
  if (!fbApi || !fbDb || !myPlayerId) return;
  if (currentUserJobListeningUid === myPlayerId && myUserJobUnsub) return;
  if (myUserJobUnsub) {
    try { myUserJobUnsub(); } catch {}
    myUserJobUnsub = null;
  }
  currentUserJobListeningUid = myPlayerId;
  const myJobRef = fbApi.ref(fbDb, `users/${myPlayerId}/job`);
  myUserJobUnsub = fbApi.onValue(myJobRef, (snap) => {
    const remoteVal = snap.val();
    if (typeof remoteVal === 'string' && remoteVal.trim()) {
      currentUserData.job = remoteVal.trim();
    } else {
      currentUserData.job = getCurrentHeldJobLabel() || 'Warga Sipil';
    }
  }, onErr);
}


// =========================================================================
// 7B. MULTIPLAYER FIREBASE AUTH (GOOGLE & EMAIL) + USERS/{UID} + RTDB
// =========================================================================
const loginOverlayEl = document.getElementById('login-overlay');
const loginSubtitleEl = document.getElementById('login-subtitle');
const loginStatusNoteEl = document.getElementById('login-status-note');
const loginErrorEl = document.getElementById('login-error');
const loginAuthStepEl = document.getElementById('login-auth-step');
const loginCharStepEl = document.getElementById('login-char-step');

const googleLoginBtn = document.getElementById('google-login-btn');
const emailAuthFormEl = document.getElementById('email-auth-form');
const authEmailInputEl = document.getElementById('auth-email-input');
const authPasswordInputEl = document.getElementById('auth-password-input');
const emailLoginBtn = document.getElementById('email-login-btn');
const emailRegisterBtn = document.getElementById('email-register-btn');

const charAccountLabelEl = document.getElementById('char-account-label');
const charSwitchAccountBtn = document.getElementById('char-switch-account-btn');
const charCreateFormEl = document.getElementById('char-create-form');
const charNameInputEl = document.getElementById('char-name-input');
const charCreateSubmitBtn = document.getElementById('char-create-submit');
const loginColorGridEl = document.getElementById('login-color-grid');
const networkBadgeEl = document.getElementById('network-badge');

const annBannerEl = document.getElementById('ann-banner');
const annTitleEl = document.getElementById('ann-title');
const annTextEl = document.getElementById('ann-text');

const adminModalEl = document.getElementById('admin-modal');
const adminMoneyFormEl = document.getElementById('admin-money-form');
const adminMoneyTargetEl = document.getElementById('admin-money-target');
const adminMoneyAmountEl = document.getElementById('admin-money-amount');
const adminGiveItemFormEl = document.getElementById('admin-give-item-form');
const adminItemTargetEl = document.getElementById('admin-item-target');
const adminItemSelectEl = document.getElementById('admin-item-select');
const adminItemQtyEl = document.getElementById('admin-item-qty');
const adminHealBtn = document.getElementById('admin-heal-btn');
const adminFlyBtn = document.getElementById('admin-fly-btn');
const adminPlayerListEl = document.getElementById('admin-player-list');
const adminSlotsListEl = document.getElementById('admin-slots-list');
const processedActionIds = new Set();
const flyBadgeEl = document.getElementById('fly-badge');

const chatBoxEl = document.getElementById('chat-box');
const chatMessagesEl = document.getElementById('chat-messages');
const chatChannelRowEl = document.getElementById('chat-channel-row');
const chatChIcBtn = document.getElementById('chat-ch-ic');
const chatChGlobalBtn = document.getElementById('chat-ch-global');
const chatChannelMetaEl = document.getElementById('chat-channel-meta');
const chatFormEl = document.getElementById('chat-form');
const chatInputEl = document.getElementById('chat-input');
const chatCloseBtn = document.getElementById('chat-close-btn');
let loggedInAccountMeta = { email: '-', provider: '-' };
let activeChatChannel = 'ic';
let lastGlobalChatSentAtMs = 0;
const MAX_CHAT_HISTORY_DB = 28;
const CHAT_IC_RADIUS_M = 15;
const GLOBAL_CHAT_COOLDOWN_MS = 2000;

const playerListOverlayEl = document.getElementById('player-list-overlay');
const playerListMetaEl = document.getElementById('player-list-meta');
const playerListBodyEl = document.getElementById('player-list-body');

let hasEnteredGame = false;
let isAdmin = false;
let isFlyMode = false;
let isChatOpen = false;
let isTabOpen = false;
let isLoginBusy = false;
let isSigningOut = false;
let pendingAuthUser = null;
let pendingAuthIsAdmin = false;
let selectedShirtColor = DEFAULT_RP_STATE.shirtColor;
let annHideTimer = null;
let sessionEnteredAt = Date.now();
let nearbyTransferTarget = null;

const onlinePlayersMap = new Map(); // playerId -> snapshot data
const renderedChatKeys = new Set();
const renderedAnnKeys = new Set();
let fbApp = null;
let fbApi = null;
let fbAuthApi = null;
let fbAuth = null;
let fbDb = null;
let myPlayerRef = null;
let myVehicleRef = null;
let isOnlineConnected = false;
let isRealtimeTransportConnected = false;
let rtdbListenersAttached = false;
let currentActionsListeningUid = null;
let myActionsUnsub = null;
let currentInventoryListeningUid = null;
let myInventoryUnsub = null;
let currentCashListeningUid = null;
let myCashUnsub = null;
let currentPmListeningUid = null;
let myPmUnsub = null;
let lastSyncTimeMs = 0;
let lastSyncedPayload = null;
let lastVehicleSyncTimeMs = 0;
let lastSyncedVehiclePayload = null;

const orgModalEl = document.getElementById('org-modal');
const orgModalDescEl = document.getElementById('org-modal-desc');
const orgSelfSummaryEl = document.getElementById('org-self-summary');
const orgLeaveBtn = document.getElementById('org-leave-btn');
const orgModalBodyEl = document.getElementById('org-modal-body');

const balaikotaModalEl = document.getElementById('balaikota-modal');
const bkTreasuryTextEl = document.getElementById('bk-treasury-text');
const bkTaxTextEl = document.getElementById('bk-tax-text');
const bkProgramTextEl = document.getElementById('bk-program-text');
const bkTabsEl = document.getElementById('bk-tabs');
const balaikotaModalBodyEl = document.getElementById('balaikota-modal-body');

const inviteModalEl = document.getElementById('invite-modal');
const inviteMessageTextEl = document.getElementById('invite-message-text');
const inviteAcceptBtn = document.getElementById('invite-accept-btn');
const inviteRejectBtn = document.getElementById('invite-reject-btn');
const inviteCloseBtn = document.getElementById('invite-close-btn');
const adminLeaderTargetEl = document.getElementById('admin-leader-target');
const adminAppointOrgSelectEl = document.getElementById('admin-appoint-org-select');
const adminAppointBtn = document.getElementById('admin-appoint-btn');


const orgsMap = new Map();
Object.values(ORG_CONFIG).forEach((cfg) => {
  orgsMap.set(cfg.id, {
    name: cfg.name,
    treasury: cfg.defaultTreasury || 0,
    taxRate: cfg.defaultTaxRate ?? 0,
    salaryBonus: cfg.defaultSalaryBonus || 0,
    financeDisburseApproved: cfg.id === 'pemkot' ? true : undefined
  });
});
let pendingOrgInvite = null;

function getOrgData(orgId) {
  return orgsMap.get(orgId) || orgsMap.get('warga');
}

function syncCityTreasuryMirrors(nextAmount) {
  const safeVal = Math.max(0, Math.round(Number(nextAmount) || 0));
  cityTreasuryBalance = safeVal;
  const pemkot = orgsMap.get('pemkot');
  if (pemkot) pemkot.treasury = safeVal;
  if (bkTreasuryTextEl) bkTreasuryTextEl.textContent = formatRupiah(safeVal);
  if (houseTreasuryTextEl) houseTreasuryTextEl.textContent = formatRupiah(safeVal);
  if (typeof updatePublicInfoBoardCanvas === 'function') updatePublicInfoBoardCanvas();
  if (activeModal === 'public_info') renderPublicInfoModal();
  if (activeModal === 'house') renderHouseModal(activeHouseModalFocusId);
}

function updateCityPolicyHudBanner() {
  if (!hudPolicyBannerEl) return;
  const parts = [];
  let bannerClass = 'hud-policy-banner';
  if (cityPolicyState.priorityProgram === 'festival') {
    parts.push('🎉 FESTIVAL & CFD ALUN-ALUN AKTIF · Stimulus Kunjungan (+Rp 3.500)');
    bannerClass = 'hud-policy-banner is-visible is-festival';
  }
  if (cityPolicyState.securityLevel === 'darurat') {
    parts.push('🚨 DARURAT KOTA · Aparat & Patroli Siaga Penuh');
    bannerClass = 'hud-policy-banner is-visible is-darurat';
  } else if (cityPolicyState.securityLevel === 'siaga') {
    parts.push('⚠️ SIAGA PATROLI · Razia KTP & SIM Aktif');
    if (!bannerClass.includes('is-visible')) bannerClass = 'hud-policy-banner is-visible';
  }
  if (getEffectiveSalesTaxRate() === 12) {
    parts.push('📈 Pajak Darurat 12% (Inflasi Harga)');
    if (!bannerClass.includes('is-visible')) bannerClass = 'hud-policy-banner is-visible';
  }
  if (parts.length > 0) {
    hudPolicyBannerEl.className = bannerClass;
    hudPolicyBannerEl.textContent = parts.join('  ·  ');
  } else {
    hudPolicyBannerEl.className = 'hud-policy-banner';
    hudPolicyBannerEl.textContent = '';
  }
}

function applyIncomingCityPolicy(nextRaw, notifyTransitions = true) {
  const prev = { ...cityPolicyState };
  const next = normalizeCityPolicy(nextRaw);
  cityPolicyState = next;
  const pemkot = getOrgData('pemkot');
  if (pemkot) pemkot.taxRate = next.salesTax;

  updateCityPolicyHudBanner();

  if (notifyTransitions && hasEnteredGame) {
    if (prev.salesTax !== 12 && next.salesTax === 12) {
      showToast('⚠️ Peringatan Inflasi: Pajak Belanja Darurat 12% mulai berlaku di Kota Priangan Baru!', true);
    }
    if (prev.securityLevel !== 'darurat' && next.securityLevel === 'darurat') {
      if (isPlayerGovernmentStaff()) {
        showToast('🚨 PERINTAH SIAGA DARURAT KOTA: Seluruh pegawai/aparat dinas diminta bersiaga penuh!', true);
      } else {
        showToast('🚨 Status Darurat Kota aktif! Aparat bersiaga penuh di seluruh Kota Priangan Baru.', true);
      }
    } else if (prev.securityLevel !== 'siaga' && next.securityLevel === 'siaga') {
      showToast('⚠️ Status Siaga Patroli aktif: Petugas berwenang memeriksa KTP & Kartu SIM warga.');
    }
    if (prev.priorityProgram !== 'festival' && next.priorityProgram === 'festival') {
      showToast('🎉 Festival & Car Free Day Alun-Alun Priangan Baru dimulai! Kunjungi Alun-Alun!');
    }
  }

  if (activeModal === 'balaikota') renderBalaiKotaModal();
  if (activeModal === 'job_menu') renderJobMenuModal();
  if (activeModal === 'settings') renderSettingsModal();
  if (activeModal === 'public_info') renderPublicInfoModal();
  if (activeModal === 'cart') renderShopMenu();
  if (activeModal === 'warung') renderWarungModal();
  if (activeModal === 'self_service') renderSelfServiceModal();
  if (activeModal === 'police_rp') renderPoliceRpModal();
  if (typeof updatePublicInfoBoardCanvas === 'function') updatePublicInfoBoardCanvas();
}

function pushCityPolicyDecisionLogAndBroadcast(logText, senderLabel) {
  const entry = {
    text: String(logText || '').slice(0, 220),
    mayorName: getActiveMayorDisplayName(),
    createdAt: Date.now()
  };
  cityPolicyLogs = [entry, ...cityPolicyLogs].slice(0, 25);

  if (isOnlineConnected && fbApi && fbDb) {
    fbApi.push(fbApi.ref(fbDb, 'cityPolicyLogs'), entry).catch(() => {});
    fbApi.push(fbApi.ref(fbDb, 'announcements'), {
      text: entry.text,
      adminName: senderLabel || `Wali Kota ${entry.mayorName}`,
      adminUid: myPlayerId,
      createdAt: Date.now()
    }).catch(() => {});
  } else {
    showServerAnnouncement(entry.text, senderLabel || `Wali Kota ${entry.mayorName}`);
    appendChatMessage({
      type: 'ann',
      name: senderLabel || `Wali Kota ${entry.mayorName}`,
      text: entry.text,
      isAdmin: true
    });
  }
}

async function commitCityPolicyUpdate(partialPolicy, customAnnText = null) {
  if (!canGovernCityPolicy()) {
    showToast('Hanya Wali Kota Priangan Baru (Rank 3) atau Admin yang dapat menetapkan kebijakan kota.', true);
    return false;
  }
  const mayorName = rpState.playerName || getActiveMayorDisplayName();
  const nextPolicy = normalizeCityPolicy({
    ...cityPolicyState,
    ...partialPolicy,
    mayorName,
    mayorUid: myPlayerId,
    updatedAt: Date.now()
  });

  if (isOnlineConnected && fbApi && fbDb) {
    try {
      await fbApi.set(fbApi.ref(fbDb, 'cityPolicy'), nextPolicy);
      await fbApi.update(fbApi.ref(fbDb, 'organizations/pemkot'), { taxRate: nextPolicy.salesTax });
    } catch {
      showToast('Gagal menyimpan kebijakan kota ke Firebase.', true);
      return false;
    }
  }

  applyIncomingCityPolicy(nextPolicy, true);
  const progMeta = POLICY_PROGRAM_META[nextPolicy.priorityProgram] || POLICY_PROGRAM_META.none;
  const defaultMsg = `🏛️ [KEBIJAKAN PEMKOT] Wali Kota ${mayorName} menetapkan Tarif Pajak ${nextPolicy.salesTax}% dan mengaktifkan program ${progMeta.name}.`;
  pushCityPolicyDecisionLogAndBroadcast(customAnnText || defaultMsg, `Wali Kota ${mayorName}`);
  showToast('Kebijakan Pemerintah Kota Priangan Baru resmi diterapkan!');
  return true;
}

async function disburseCitizensBlt(amountPerCitizen) {
  if (!canGovernCityPolicy()) {
    showToast('Hanya Wali Kota atau Admin yang dapat mencairkan BLT warga.', true);
    return false;
  }
  const perAmt = Math.round(Number(amountPerCitizen || 0));
  if (![10000, 25000, 50000].includes(perAmt)) {
    showToast('Nominal BLT harus Rp 10.000, Rp 25.000, atau Rp 50.000.', true);
    return false;
  }
  const recipients = getOnlinePlayersListSnapshot();
  const totalCost = perAmt * Math.max(1, recipients.length);
  if (getCityTreasuryBalance() < totalCost) {
    showToast(`Kas Kota (cityTreasury) tidak cukup! Butuh ${formatRupiah(totalCost)} untuk ${recipients.length} warga online.`, true);
    return false;
  }
  const ok = await addOrgTreasury('pemkot', -totalCost);
  if (!ok) {
    showToast('Gagal mendebet Kas Kota untuk pencairan BLT.', true);
    return false;
  }

  const mayorName = rpState.playerName || getActiveMayorDisplayName();
  recipients.forEach((p) => {
    if (p.id === myPlayerId) {
      rpState.cash += perAmt;
    } else if (isOnlineConnected && fbApi && fbDb) {
      fbApi.push(fbApi.ref(fbDb, `admin_actions/${p.id}`), {
        type: 'give_money',
        amount: perAmt,
        by: `BLT Wali Kota ${mayorName}`,
        createdAt: Date.now()
      }).catch(() => {});
    }
  });
  saveRpState(true);
  updateRpHud(true);

  const logMsg = `🏛️ [KEBIJAKAN PEMKOT] Wali Kota ${mayorName} mencairkan Bantuan Tunai Warga (BLT) sebesar ${formatRupiah(perAmt)} untuk ${recipients.length} warga online (Total ${formatRupiah(totalCost)}).`;
  pushCityPolicyDecisionLogAndBroadcast(logMsg, `Wali Kota ${mayorName}`);
  showToast(`BLT ${formatRupiah(perAmt)} berhasil dicairkan ke ${recipients.length} warga online!`);
  if (activeModal === 'balaikota') renderBalaiKotaModal();
  if (activeModal === 'job_menu') renderJobMenuModal();
  if (activeModal === 'settings') renderSettingsModal();
  return true;
}

function renderPublicCityPolicyBoard(containerEl) {
  if (!containerEl) return;
  containerEl.innerHTML = '';

  const prog = POLICY_PROGRAM_META[cityPolicyState.priorityProgram] || POLICY_PROGRAM_META.none;
  const sec = SECURITY_LEVEL_META[cityPolicyState.securityLevel] || SECURITY_LEVEL_META.normal;
  const tariff = SERVICE_TARIFF_META[cityPolicyState.serviceTariff] || SERVICE_TARIFF_META.standar;
  const scalePct = Math.round((cityPolicyState.salaryScale || 1.0) * 100);
  const secClass = cityPolicyState.securityLevel === 'darurat'
    ? 'is-darurat'
    : (cityPolicyState.securityLevel === 'siaga' ? 'is-siaga' : 'is-normal');

  const summaryCard = document.createElement('div');
  summaryCard.className = 'settings-group';
  const headRow = document.createElement('div');
  headRow.style.display = 'flex';
  headRow.style.justifyContent = 'space-between';
  headRow.style.alignItems = 'center';
  headRow.style.gap = '8px';
  headRow.style.flexWrap = 'wrap';
  const sTitle = document.createElement('div');
  sTitle.className = 'settings-group-title';
  sTitle.textContent = '📋 Kebijakan Wali Kota Saat Ini';
  const secBadge = document.createElement('span');
  secBadge.className = `policy-status-pill ${secClass}`;
  secBadge.textContent = sec.shortLabel;
  headRow.append(sTitle, secBadge);
  summaryCard.appendChild(headRow);

  const accBox = document.createElement('div');
  accBox.className = 'settings-account-card';
  const rows = [
    ['Wali Kota Menjabat', getActiveMayorDisplayName(), '#fde047'],
    ['Kas Kota (cityTreasury)', formatRupiah(getCityTreasuryBalance()), '#4ade80'],
    ['Pajak Belanja & Transaksi', `${cityPolicyState.salesTax}%${cityPolicyState.salesTax === 12 ? ' (Darurat / Inflasi!)' : cityPolicyState.salesTax === 0 ? ' (Bebas Pajak)' : ' (Normal)'}`, cityPolicyState.salesTax === 12 ? '#fca5a5' : '#f8fafc'],
    ['Skala Gaji Pegawai Negeri', `${scalePct}% (${scalePct < 100 ? 'Penghematan' : scalePct > 100 ? 'Tunjangan Penuh' : 'Standar'})`, '#f8fafc'],
    ['Program Prioritas Aktif', prog.name, '#86efac'],
    ['Standar Tarif Layanan Dinas', tariff.label, '#fde68a']
  ];
  rows.forEach(([lbl, val, col]) => {
    const r = document.createElement('div');
    r.className = 'settings-acc-row';
    const lEl = document.createElement('span');
    lEl.className = 'settings-acc-label';
    lEl.textContent = lbl;
    const vEl = document.createElement('span');
    vEl.className = 'settings-acc-val';
    vEl.style.color = col;
    vEl.textContent = val;
    r.append(lEl, vEl);
    accBox.appendChild(r);
  });
  summaryCard.appendChild(accBox);

  const progDesc = document.createElement('div');
  progDesc.className = 'settings-group-desc';
  progDesc.textContent = `Dampak Program Aktif: ${prog.desc} · Keamanan: ${sec.desc}`;
  summaryCard.appendChild(progDesc);
  containerEl.appendChild(summaryCard);

  const tariffCard = document.createElement('div');
  tariffCard.className = 'settings-group';
  const tTitle = document.createElement('div');
  tTitle.className = 'settings-group-title';
  tTitle.textContent = '📑 Tarif Resmi Dokumen & Layanan Dinas Saat Ini';
  const tBox = document.createElement('div');
  tBox.className = 'settings-account-card';
  const simPrice = getOfficialDocumentPrice('kartu_sim', false);
  const acaraPrice = getOfficialDocumentPrice('izin_keramaian', false);
  const dinkesSample = getDinkesSubsidizedPricing(15000, false);
  [
    ['Kartu SIM Resmi (Dishub)', `${simPrice === 0 ? 'GRATIS' : formatRupiah(simPrice)}${cityPolicyState.priorityProgram === 'tertib' ? ' (Diskon 30%)' : ''}`],
    ['Surat Izin Keramaian (Keamanan)', formatRupiah(acaraPrice)],
    ['Obat & Layanan Dinkes', dinkesSample.isSubsidized ? 'Subsidi 50% APBD Aktif' : 'Tarif Standar Dinkes']
  ].forEach(([lbl, val]) => {
    const r = document.createElement('div');
    r.className = 'settings-acc-row';
    const lEl = document.createElement('span');
    lEl.className = 'settings-acc-label';
    lEl.textContent = lbl;
    const vEl = document.createElement('span');
    vEl.className = 'settings-acc-val';
    vEl.textContent = val;
    r.append(lEl, vEl);
    tBox.appendChild(r);
  });
  tariffCard.append(tTitle, tBox);
  containerEl.appendChild(tariffCard);

  const logCard = document.createElement('div');
  logCard.className = 'settings-group';
  const lTitle = document.createElement('div');
  lTitle.className = 'settings-group-title';
  lTitle.textContent = '📜 Log Riwayat Keputusan Wali Kota';
  logCard.appendChild(lTitle);

  const logList = document.createElement('div');
  logList.className = 'policy-log-list';
  if (cityPolicyLogs.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'settings-group-desc';
    empty.textContent = 'Belum ada catatan keputusan kebijakan baru pada sesi ini.';
    logList.appendChild(empty);
  } else {
    cityPolicyLogs.slice(0, 15).forEach((item) => {
      const row = document.createElement('div');
      row.className = 'policy-log-item';
      const txt = document.createElement('div');
      txt.textContent = item.text || '-';
      const ts = document.createElement('div');
      ts.className = 'policy-log-time';
      const d = item.createdAt ? new Date(item.createdAt) : null;
      ts.textContent = d && !Number.isNaN(d.getTime())
        ? `${d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })} · ${item.mayorName || 'Wali Kota'}`
        : (item.mayorName || 'Wali Kota');
      row.append(txt, ts);
      logList.appendChild(row);
    });
  }
  logCard.appendChild(logList);
  containerEl.appendChild(logCard);
}

function addCityTreasuryAtomic(delta) {
  const amt = Math.round(Number(delta) || 0);
  if (amt === 0) return Promise.resolve(true);
  const pemkot = getOrgData('pemkot');
  const localBal = getCityTreasuryBalance();
  if (!isOnlineConnected || !fbApi || !fbDb) {
    if (localBal + amt < 0) return Promise.resolve(false);
    const nextVal = Math.max(0, localBal + amt);
    if (pemkot) pemkot.treasury = nextVal;
    syncCityTreasuryMirrors(nextVal);
    return Promise.resolve(true);
  }
  const treasuryRef = fbApi.ref(fbDb, 'cityTreasury');
  return fbApi.runTransaction(treasuryRef, (curr) => {
    const base = (curr === null || curr === undefined)
      ? Math.max(0, Number(pemkot?.treasury ?? cityTreasuryBalance ?? 0))
      : Math.max(0, Math.round(Number(curr) || 0));
    if (base + amt < 0) return;
    return base + amt;
  }).then((res) => {
    if (!res.committed) return false;
    const nextTres = Math.max(0, Math.round(Number(res.snapshot?.val() ?? 0)));
    syncCityTreasuryMirrors(nextTres);
    fbApi.runTransaction(fbApi.ref(fbDb, 'organizations/pemkot'), (currOrg) => {
      const cfg = ORG_CONFIG.pemkot;
      const baseOrg = currOrg || {
        name: cfg.name,
        treasury: nextTres,
        salaryBonus: cfg.defaultSalaryBonus || 0,
        taxRate: cfg.defaultTaxRate ?? 5,
        financeDisburseApproved: true
      };
      return { ...baseOrg, treasury: nextTres };
    }).catch(() => {});
    return true;
  }).catch(() => false);
}

function addOrgTreasury(orgId, delta) {
  const amt = Math.round(Number(delta) || 0);
  if (!ORG_CONFIG[orgId] || orgId === 'warga' || amt === 0) return Promise.resolve(true);
  if (orgId === 'pemkot') {
    return addCityTreasuryAtomic(amt);
  }
  const localOrg = getOrgData(orgId);
  if (!isOnlineConnected || !fbApi || !fbDb) {
    if (localOrg.treasury + amt < 0) return Promise.resolve(false);
    localOrg.treasury += amt;
    return Promise.resolve(true);
  }
  const orgRef = fbApi.ref(fbDb, `organizations/${orgId}`);
  return fbApi.runTransaction(orgRef, (curr) => {
    const cfg = ORG_CONFIG[orgId];
    const base = curr || {
      name: cfg.name,
      treasury: cfg.defaultTreasury || 0,
      salaryBonus: cfg.defaultSalaryBonus || 0
    };
    const currentTreasury = Math.max(0, Number(base.treasury || 0));
    if (currentTreasury + amt < 0) return; // Batalkan jika saldo tidak cukup
    return { ...base, treasury: currentTreasury + amt };
  }).then((res) => Boolean(res.committed)).catch(() => false);
}

let activeHouseModalFocusId = null;
let houseConfirmSellId = null;
let houseActionPending = false;

function pushHousingCityAnnouncement(text, senderName = 'Pemerintah Kota Priangan Baru') {
  const cleanText = String(text || '').slice(0, 220);
  if (!cleanText) return;
  if (isOnlineConnected && fbApi && fbDb) {
    fbApi.push(fbApi.ref(fbDb, 'announcements'), {
      text: cleanText,
      adminName: senderName,
      adminUid: myPlayerId || 'system',
      createdAt: Date.now()
    }).catch(() => {});
  } else {
    showServerAnnouncement(cleanText, senderName);
    appendChatMessage({
      type: 'ann',
      name: senderName,
      text: cleanText,
      isAdmin: true
    });
  }
}

async function expandHousingUnits(count = 2, options = {}) {
  const unitCount = Math.max(1, Math.round(Number(count || 2)));
  const mode = options.mode === 'auto' ? 'auto' : 'manual';
  const freeForAdmin = Boolean(options.freeForAdmin);
  const expectedCurrentUnits = Number.isFinite(Number(options.expectedCurrentUnits))
    ? Math.max(DEFAULT_HOUSING_UNITS, Math.round(Number(options.expectedCurrentUnits)))
    : null;

  if (mode === 'manual' && !freeForAdmin && !canGovernCityPolicy()) {
    showToast('Hanya Wali Kota Priangan Baru atau Admin yang dapat memekarkan perumahan.', true);
    return false;
  }

  const buildCost = (mode === 'manual' && !freeForAdmin)
    ? Math.round(HOUSING_PAIR_BUILD_COST * (unitCount / 2))
    : 0;

  if (buildCost > 0) {
    if (getCityTreasuryBalance() < buildCost) {
      showToast(`Kas Kota tidak cukup! Butuh ${formatRupiah(buildCost)} untuk membangun +${unitCount} unit rumah baru.`, true);
      return false;
    }
    const paid = await addCityTreasuryAtomic(-buildCost);
    if (!paid) {
      showToast(`Gagal mendebet Kas Kota sebesar ${formatRupiah(buildCost)}.`, true);
      return false;
    }
  }

  let startIdx = Math.max(DEFAULT_HOUSING_UNITS, housesMap.size, Number(cityConfig.totalHouseUnits || DEFAULT_HOUSING_UNITS));
  let nextTotal = startIdx + unitCount;

  if (isOnlineConnected && fbApi && fbDb) {
    try {
      const cfgRef = fbApi.ref(fbDb, 'city_config');
      const txRes = await fbApi.runTransaction(cfgRef, (curr) => {
        const baseObj = (curr && typeof curr === 'object')
          ? curr
          : { totalHousingBlocks: cityConfig.totalHousingBlocks, totalHouseUnits: startIdx };
        const curUnits = Math.max(DEFAULT_HOUSING_UNITS, Math.round(Number(baseObj.totalHouseUnits ?? startIdx)), housesMap.size);
        if (expectedCurrentUnits !== null && curUnits > expectedCurrentUnits) {
          return; // Sudah dimekarkan oleh klien lain secara bersamaan
        }
        return {
          ...baseObj,
          totalHousingBlocks: Math.max(2, Math.round(Number(baseObj.totalHousingBlocks ?? cityConfig.totalHousingBlocks))),
          totalHouseUnits: curUnits + unitCount
        };
      });
      if (!txRes.committed) {
        if (buildCost > 0) await addCityTreasuryAtomic(buildCost);
        return false;
      }
      nextTotal = Math.max(DEFAULT_HOUSING_UNITS, Math.round(Number(txRes.snapshot?.val()?.totalHouseUnits ?? nextTotal)));
      startIdx = Math.max(DEFAULT_HOUSING_UNITS, nextTotal - unitCount);
      const houseUpdates = {};
      const nowTs = Date.now();
      for (let idx = startIdx; idx < nextTotal; idx++) {
        const rec = buildDefaultHouseRecord(idx, { createdAt: nowTs });
        houseUpdates[rec.id] = rec;
        housesMap.set(rec.id, rec);
      }
      await fbApi.update(fbApi.ref(fbDb, 'houses'), houseUpdates);
    } catch {
      if (buildCost > 0) await addCityTreasuryAtomic(buildCost);
      showToast('Gagal menyimpan pemekaran kawasan perumahan ke Firebase.', true);
      return false;
    }
  } else {
    const nowTs = Date.now();
    for (let idx = startIdx; idx < nextTotal; idx++) {
      const rec = buildDefaultHouseRecord(idx, { createdAt: nowTs });
      housesMap.set(rec.id, rec);
    }
  }

  cityConfig.totalHouseUnits = Math.max(DEFAULT_HOUSING_UNITS, nextTotal, housesMap.size);
  saveLocalExpansionState();
  saveLocalHousesState();
  rebuildDynamicWorld();

  const firstNew = housesMap.get(`rumah_${startIdx + 1}`);
  const zoneLbl = firstNew?.zoneName || 'Perumahan Griya Priangan';
  const annText = mode === 'auto'
    ? `🏗️ [PEMEKARAN OTOMATIS] Stok rumah habis! Pemerintah Kota membuka +${unitCount} unit hunian baru di ${zoneLbl}.`
    : freeForAdmin
      ? `🏗️ [PEMEKARAN ADMIN] +${unitCount} unit rumah baru telah dibangun di ${zoneLbl} (Total ${cityConfig.totalHouseUnits} unit).`
      : `🏗️ [PEMEKARAN KOTA] Wali Kota ${rpState.playerName || getActiveMayorDisplayName()} membangun +${unitCount} unit rumah baru di ${zoneLbl} (Biaya APBD ${formatRupiah(buildCost)}).`;

  pushHousingCityAnnouncement(annText, mode === 'auto' ? 'Dinas Tata Kota Priangan Baru' : (freeForAdmin ? `Admin · ${rpState.playerName}` : `Wali Kota ${rpState.playerName}`));
  showToast(`Berhasil memekarkan +${unitCount} unit rumah baru di ${zoneLbl}!`);

  if (activeModal === 'house') renderHouseModal(activeHouseModalFocusId || firstNew?.id || null);
  if (activeModal === 'balaikota') renderBalaiKotaModal();
  if (activeModal === 'job_menu') renderJobMenuModal();
  if (activeModal === 'admin') renderAdminPanel();
  return true;
}

async function buyHouseUnit(houseId) {
  if (houseActionPending) return false;
  const house = housesMap.get(houseId);
  if (!house) {
    showToast('Unit rumah tidak ditemukan.', true);
    return false;
  }
  if (house.ownerUid) {
    showToast(`Maaf, ${house.name} sudah dimiliki oleh ${house.ownerName || 'warga lain'}.`, true);
    return false;
  }
  if (!myPlayerId) {
    showToast('Sesi akun belum siap. Silakan coba beberapa detik lagi.', true);
    return false;
  }
  const price = Math.max(50000, Math.round(Number(house.price || 150000)));
  if (rpState.cash < price) {
    showToast(`Uang tunai Anda kurang! Harga ${house.name} ${formatRupiah(price)}.`, true);
    return false;
  }

  houseActionPending = true;
  try {
    const nowTs = Date.now();
    let committedHouse = null;

    if (isOnlineConnected && fbApi && fbDb) {
      const hRef = fbApi.ref(fbDb, `houses/${houseId}`);
      const txRes = await fbApi.runTransaction(hRef, (curr) => {
        const base = (curr && typeof curr === 'object')
          ? buildDefaultHouseRecord(house.index, { ...curr, id: houseId })
          : { ...house };
        if (base.ownerUid) return; // Sudah dibeli pemain lain bersamaan
        return {
          ...base,
          ownerUid: myPlayerId,
          ownerName: rpState.playerName,
          purchasedAt: nowTs
        };
      });
      if (!txRes.committed) {
        showToast(`Unit ${house.name} baru saja dibeli warga lain!`, true);
        return false;
      }
      committedHouse = buildDefaultHouseRecord(house.index, { ...(txRes.snapshot?.val() || house), id: houseId });
    } else {
      committedHouse = {
        ...house,
        ownerUid: myPlayerId,
        ownerName: rpState.playerName,
        purchasedAt: nowTs
      };
    }

    rpState.cash -= price;
    saveRpState(true);
    updateRpHud(true);

    const treasuryCredited = await addCityTreasuryAtomic(price);
    if (!treasuryCredited) {
      // Fallback sync lokal bila terjadi kendala sementara
      syncCityTreasuryMirrors(getCityTreasuryBalance() + price);
    }

    housesMap.set(houseId, committedHouse);
    saveLocalHousesState();
    updateHouseStatusVisuals(houseId);

    const annMsg = `🏡 ${rpState.playerName} baru saja membeli ${committedHouse.name} seharga ${formatRupiah(price)}! Dana masuk ke Kas Kota Priangan Baru.`;
    pushHousingCityAnnouncement(annMsg, 'Dinas Perumahan Priangan Baru');
    showToast(`Selamat! Anda resmi memiliki ${committedHouse.name}!`);

    if (countVacantHouses() === 0) {
      await expandHousingUnits(4, {
        mode: 'auto',
        freeForAdmin: true,
        expectedCurrentUnits: housesMap.size
      });
    }

    if (activeModal === 'house') renderHouseModal(houseId);
    if (activeModal === 'balaikota') renderBalaiKotaModal();
    if (activeModal === 'job_menu') renderJobMenuModal();
    if (activeModal === 'admin') renderAdminPanel();
    return true;
  } catch {
    showToast('Terjadi kendala saat membeli rumah.', true);
    return false;
  } finally {
    houseActionPending = false;
  }
}

async function sellHouseUnit(houseId) {
  if (houseActionPending) return false;
  const house = housesMap.get(houseId);
  if (!house || !house.ownerUid || house.ownerUid !== myPlayerId) {
    showToast('Anda bukan pemilik rumah ini.', true);
    return false;
  }
  const buyback = Math.max(10000, Math.round(Number(house.price || 150000) * 0.70));
  if (getCityTreasuryBalance() < buyback) {
    showToast(`Kas Kota saat ini belum mencukupi untuk buyback (${formatRupiah(buyback)}).`, true);
    return false;
  }

  houseActionPending = true;
  try {
    const debited = await addCityTreasuryAtomic(-buyback);
    if (!debited) {
      showToast(`Kas Kota saat ini belum mencukupi untuk buyback (${formatRupiah(buyback)}).`, true);
      return false;
    }

    if (isOnlineConnected && fbApi && fbDb) {
      const hRef = fbApi.ref(fbDb, `houses/${houseId}`);
      const txRes = await fbApi.runTransaction(hRef, (curr) => {
        if (!curr || typeof curr !== 'object' || curr.ownerUid !== myPlayerId) return;
        return {
          ...curr,
          ownerUid: null,
          ownerName: '',
          purchasedAt: 0
        };
      });
      if (!txRes.committed) {
        await addCityTreasuryAtomic(buyback);
        showToast('Gagal melepaskan kepemilikan rumah di Firebase.', true);
        return false;
      }
    }

    const freedHouse = {
      ...house,
      ownerUid: null,
      ownerName: '',
      purchasedAt: 0
    };
    housesMap.set(houseId, freedHouse);
    saveLocalHousesState();
    updateHouseStatusVisuals(houseId);

    rpState.cash += buyback;
    houseConfirmSellId = null;
    saveRpState(true);
    updateRpHud(true);

    pushHousingCityAnnouncement(
      `🏡 ${rpState.playerName} menjual kembali ${house.name} ke Pemerintah Kota (Buyback ${formatRupiah(buyback)}). Unit kini tersedia kembali!`,
      'Dinas Perumahan Priangan Baru'
    );
    showToast(`${house.name} berhasil dijual kembali ke kota seharga ${formatRupiah(buyback)}!`);

    if (activeModal === 'house') renderHouseModal(houseId);
    if (activeModal === 'balaikota') renderBalaiKotaModal();
    if (activeModal === 'job_menu') renderJobMenuModal();
    if (activeModal === 'admin') renderAdminPanel();
    return true;
  } catch {
    showToast('Terjadi kendala saat menjual kembali rumah.', true);
    return false;
  } finally {
    houseActionPending = false;
  }
}


function addBusinessTreasury(bizId, delta) {
  const amt = Math.round(Number(delta) || 0);
  const cfg = BUSINESS_CONFIG[bizId];
  const localBiz = businessesMap.get(bizId);
  if (!cfg || !localBiz || amt === 0) return Promise.resolve(false);
  if (!isOnlineConnected || !fbApi || !fbDb) {
    if (localBiz.treasury + amt < 0) return Promise.resolve(false);
    localBiz.treasury += amt;
    return Promise.resolve(true);
  }
  const bizRef = fbApi.ref(fbDb, `businesses/${bizId}`);
  return fbApi.runTransaction(bizRef, (curr) => {
    const base = curr || {
      id: bizId,
      name: cfg.name,
      sector: cfg.sector,
      orgId: cfg.orgId || null,
      treasury: cfg.defaultTreasury,
      taxDue: cfg.taxDue,
      active: true,
      lastTaxAt: 0
    };
    const currTres = Math.max(0, Number(base.treasury ?? cfg.defaultTreasury));
    if (currTres + amt < 0) return;
    return { ...base, treasury: currTres + amt };
  }).then((res) => {
    if (res.committed && res.snapshot.val()) {
      const val = res.snapshot.val();
      const slotMirrorMap = {
        kuliner: 'warung_kafe',
        dealer: 'dealer',
        jurnalis_taksi: 'jurnalis_taksi'
      };
      const slotKey = slotMirrorMap[bizId];
      if (slotKey) {
        fbApi.update(fbApi.ref(fbDb, `businesses/${slotKey}`), {
          id: slotKey,
          treasury: Number(val.treasury ?? cfg.defaultTreasury),
          lastTaxAt: Number(val.lastTaxAt || 0),
          active: val.active !== false
        }).catch(() => {});
      }
    }
    return Boolean(res.committed);
  }).catch(() => false);
}

function collectBusinessTax(bizId) {
  const cfg = BUSINESS_CONFIG[bizId];
  const biz = businessesMap.get(bizId);
  if (!cfg || !biz) return Promise.resolve({ ok: false, reason: 'not_found' });
  const now = Date.now();
  if (now - Number(biz.lastTaxAt || 0) < 30000) {
    return Promise.resolve({ ok: false, reason: 'cooldown' });
  }
  const taxAmt = Math.max(1000, Math.round(Number(biz.taxDue || cfg.taxDue || 15000)));
  if (Number(biz.treasury || 0) < taxAmt) {
    return Promise.resolve({ ok: false, reason: 'insufficient' });
  }

  const applyLocal = () => {
    biz.treasury = Math.max(0, Number(biz.treasury || 0) - taxAmt);
    biz.lastTaxAt = Date.now();
    businessesMap.set(bizId, { ...biz });
    if (cfg.orgId && ORG_CONFIG[cfg.orgId]) {
      addOrgTreasury(cfg.orgId, -taxAmt);
    }
    return addOrgTreasury('pemkot', taxAmt).then(() => ({ ok: true, taxAmt }));
  };

  if (!isOnlineConnected || !fbApi || !fbDb) {
    return applyLocal();
  }

  const bizRef = fbApi.ref(fbDb, `businesses/${bizId}`);
  return fbApi.runTransaction(bizRef, (curr) => {
    const base = curr || {
      id: bizId,
      name: cfg.name,
      sector: cfg.sector,
      orgId: cfg.orgId || null,
      treasury: cfg.defaultTreasury,
      taxDue: cfg.taxDue,
      active: true,
      lastTaxAt: 0
    };
    if (Date.now() - Number(base.lastTaxAt || 0) < 30000) return;
    const currTres = Math.max(0, Number(base.treasury ?? cfg.defaultTreasury));
    if (currTres < taxAmt) return;
    return {
      ...base,
      treasury: currTres - taxAmt,
      lastTaxAt: Date.now()
    };
  }).then(async (res) => {
    if (!res.committed) return { ok: false, reason: 'cooldown' };
    if (cfg.orgId && ORG_CONFIG[cfg.orgId]) {
      await addOrgTreasury(cfg.orgId, -taxAmt);
    }
    await addOrgTreasury('pemkot', taxAmt);
    return { ok: true, taxAmt };
  }).catch(() => ({ ok: false, reason: 'error' }));
}

function awardJobEarnings(basePay, prefixLabel, repOptions = null) {
  const taxRate = getEffectiveSalesTaxRate();
  const taxAmt = Math.round(basePay * (taxRate / 100));
  const netPay = Math.max(0, basePay - taxAmt);

  let bonus = 0;
  if (rpState.rankLevel >= 1 && rpState.orgId !== 'warga') {
    const myOrg = getOrgData(rpState.orgId);
    const configuredBonus = Math.max(0, Math.round(Number(myOrg?.salaryBonus || 0)));
    if (configuredBonus > 0 && (myOrg?.treasury || 0) >= configuredBonus) {
      bonus = configuredBonus;
      addOrgTreasury(rpState.orgId, -bonus);
    }
  }

  let umkmBonus = 0;
  const activeBizId = rpState.activeJobId && JOB_MAP[rpState.activeJobId]?.bizId;
  if (cityPolicyState.priorityProgram === 'umkm' && isFreelanceOrUmkmRole(rpState.activeJobId, activeBizId, rpState.orgId)) {
    umkmBonus = Math.round(basePay * 0.25);
    if (umkmBonus > 0 && getCityTreasuryBalance() >= umkmBonus) {
      addOrgTreasury('pemkot', -umkmBonus);
    }
  }

  if (taxAmt > 0) {
    addOrgTreasury('pemkot', taxAmt);
  }

  rpState.cash += netPay + bonus + umkmBonus;
  const isDarkJob = rpState.activeJobId === 'pembobol_atm' || rpState.activeJobId === 'pencuri_kendaraan';
  const repKind = repOptions?.repKind || (isDarkJob ? 'street' : 'public');
  const repGain = Math.max(0, Math.round(Number(repOptions?.repAmount ?? 1)));
  let repTag = '';
  if (repKind === 'street' && repGain > 0) {
    rpState.streetRep = Math.max(0, Math.round((rpState.streetRep || 0) + repGain));
    repTag = ` · +${repGain} Rep. Jalanan`;
    if (isDarkJob && rpState.streetRep >= 20 && checkActionCooldown('high_street_rep_alert', 25000, true)) {
      pushCrimeAlertToFirebase(
        `Terpantau DPO Jalanan (${rpState.playerName}, Rep ${rpState.streetRep})`,
        player.root.position.x,
        player.root.position.z
      );
    }
  } else if (repKind === 'public' && repGain > 0) {
    rpState.publicRep = Math.max(0, Math.round((rpState.publicRep || 0) + repGain));
    repTag = ` · +${repGain} Rep. Publik`;
  }

  saveRpState();
  updateRpHud(true);
  if (typeof updateNewbieGuideUI === 'function') updateNewbieGuideUI();

  const bonusText = bonus > 0 ? ` + Bonus ${formatRupiah(bonus)}` : '';
  const umkmText = umkmBonus > 0 ? ` + Subsidi UMKM 25% (${formatRupiah(umkmBonus)})` : '';
  const taxText = taxAmt > 0 ? ` (Pajak ${taxRate}%: ${formatRupiah(taxAmt)})` : '';
  showToast(`${prefixLabel}! +${formatRupiah(netPay)}${bonusText}${umkmText}${taxText}${repTag}`);
}

const AUTO_JOB_BY_ORG = {
  pemkot: { minRank: 3, jobId: 'walikota' },
  polres: { minRank: 1, jobId: 'polres' },
  ems: { minRank: 1, jobId: 'ems' },
  mekanik: { minRank: 1, jobId: 'mekanik' },
  warung_kafe: { minRank: 1, jobId: 'warung_kafe' },
  dealer: { minRank: 1, jobId: 'dealer' },
  jurnalis_taksi: { minRank: 1, jobId: 'jurnalis_taksi' }
};

function resolveAutoJobIdForOrg(orgId, rankLevel) {
  const rule = AUTO_JOB_BY_ORG[orgId];
  if (!rule || Number(rankLevel || 0) < rule.minRank) return null;
  return JOB_MAP[rule.jobId] ? rule.jobId : null;
}

function applyLocalMembership(orgId, rankLevel, rankTitle = null, clearJobOnDemote = false) {
  const safeOrg = ORG_CONFIG[orgId] ? orgId : 'warga';
  const safeLvl = safeOrg === 'warga' ? 0 : THREE.MathUtils.clamp(Math.round(Number(rankLevel) || 0), 0, 3);
  const finalOrg = safeLvl === 0 ? 'warga' : safeOrg;
  rpState.orgId = finalOrg;
  rpState.rankLevel = safeLvl;
  rpState.rankTitle = (rankTitle && safeLvl > 0)
    ? String(rankTitle).trim().slice(0, 24)
    : getRankTitleForOrg(finalOrg, safeLvl);

  if ((finalOrg === 'bidang_keuangan' && safeLvl >= 2) || (finalOrg === 'pemkot' && safeLvl === 3)) {
    rpState.financeAccess = true;
  } else if (finalOrg !== 'bidang_keuangan' || safeLvl === 0) {
    rpState.financeAccess = false;
  }

  const autoJobId = resolveAutoJobIdForOrg(finalOrg, safeLvl);
  if (autoJobId) {
    rpState.activeJobId = autoJobId;
  } else if (safeLvl >= 1 && finalOrg !== 'warga' && rpState.activeJobId && !JOB_MAP[rpState.activeJobId]?.isFormal) {
    rpState.activeJobId = null;
    rpState.onDuty = false;
    activeMission = null;
    dutySalaryElapsedMs = 0;
    setLocalCarryProp('none');
  } else if (safeLvl === 0 && (clearJobOnDemote || (rpState.activeJobId && (JOB_MAP[rpState.activeJobId]?.isFormal || SINGLE_SLOT_BY_JOB.has(rpState.activeJobId))))) {
    rpState.activeJobId = null;
    rpState.onDuty = false;
    activeMission = null;
    dutySalaryElapsedMs = 0;
    setLocalCarryProp('none');
  }

  syncCurrentUserDataFromState();
  saveRpState();
  updateRpHud(true);
  applyTataRuangUiState();
  syncLocalPlayer(performance.now(), true);
  if (isTabOpen) refreshPlayerListUI();
  if (activeModal === 'org') renderOrgModal();
  if (activeModal === 'balaikota') renderBalaiKotaModal();
  if (activeModal === 'job_center') renderJobCenter();
}

function getLocalJobLabel() {
  return rpState.activeJobId && JOB_MAP[rpState.activeJobId]
    ? JOB_MAP[rpState.activeJobId].shortTitle
    : 'Warga';
}

function buildLocalSyncPayload() {
  const emoteActive = localRpEmoteUntil > Date.now() && Boolean(localRpEmoteText);
  return {
    name: rpState.playerName,
    shirtColor: rpState.topColor,
    gender: rpState.gender,
    hairStyle: rpState.hairStyle,
    outfitId: rpState.outfitId,
    bottomId: rpState.bottomId,
    topColor: rpState.topColor,
    bottomColor: rpState.bottomColor,
    hijabColor: rpState.hijabColor,
    skinColor: rpState.skinColor || '#f3cfb2',
    hatType: rpState.hatType,
    glassesType: rpState.glassesType || 'none',
    bagType: rpState.bagType || 'none',
    emotePose: localEmotePose || 'none',
    x: Math.round(player.root.position.x * 1000) / 1000,
    y: Math.round(player.root.position.y * 1000) / 1000,
    z: Math.round(player.root.position.z * 1000) / 1000,
    rotY: Math.round(player.root.rotation.y * 1000) / 1000,
    interiorKey: getLocalInteriorKey(),
    isDriving: Boolean(isDriving),
    isAdmin: Boolean(isAdmin),
    onDuty: Boolean(rpState.onDuty),
    carryProp: rpState.carryProp || 'none',
    hp: Math.round(rpState.hp),
    isDowned: Boolean(rpState.isDowned),
    cuffedUntil: Number(rpState.cuffedUntil || 0),
    rpEmoteText: emoteActive ? localRpEmoteText : '',
    rpEmoteUntil: emoteActive ? localRpEmoteUntil : 0,
    voiceActive: Boolean(localVoiceEnabled),
    voiceReady: Boolean(localVoiceReady),
    isSpeaking: Boolean(localVoiceEnabled && localIsSpeaking),
    radioChannel: Number(typeof localRadioChannel !== 'undefined' ? localRadioChannel : 0),
    radioTransmitting: Boolean(typeof localRadioChannel !== 'undefined' && localRadioChannel > 0 && localRadioTransmitting),
    activeVehicleId: rpState.activeVehicleId || 'matic',
    vehicleType: normalizeVehicleType(rpState.vehicleType),
    vehicleColor: sanitizeHexColor(rpState.vehicleColor, '#dc2626'),
    color: sanitizeHexColor(rpState.vehicleColor, '#dc2626'),
    vehicleX: Math.round(scooter.root.position.x * 1000) / 1000,
    vehicleY: Math.round(scooter.root.position.y * 1000) / 1000,
    vehicleZ: Math.round(scooter.root.position.z * 1000) / 1000,
    vehicleRotY: Math.round(scooter.root.rotation.y * 1000) / 1000,
    vehicleCondition: Math.round(rpState.scooterCondition),
    activeJobId: rpState.activeJobId || null,
    job: getLocalJobLabel(),
    orgId: rpState.orgId,
    rankLevel: rpState.rankLevel,
    rankTitle: rpState.rankTitle,
    financeAccess: Boolean(rpState.financeAccess),
    publicRep: Math.max(0, Math.round(Number(rpState.publicRep || 0))),
    streetRep: Math.max(0, Math.round(Number(rpState.streetRep || 0))),
    paguyubanId: rpState.paguyubanId || '',
    paguyubanName: rpState.paguyubanName || '',
    hasSim: getInventoryItemQty('kartu_sim') >= 1,
    updatedAt: Date.now()
  };
}


function syncLocalPlayer(nowMs, force = false) {
  if (!hasEnteredGame || !isOnlineConnected || !fbApi || !myPlayerRef) return;
  if (!force && nowMs - lastSyncTimeMs < 100) return; // Maksimal 10x / detik (100ms)

  const next = buildLocalSyncPayload();
  if (!force && lastSyncedPayload) {
    const dx = next.x - lastSyncedPayload.x;
    const dy = next.y - lastSyncedPayload.y;
    const dz = next.z - lastSyncedPayload.z;
    const dRot = Math.abs(next.rotY - lastSyncedPayload.rotY);
    const moved = (dx * dx + dy * dy + dz * dz) > 0.0004 || dRot > 0.01;
    const stateChanged =
      next.isDriving !== lastSyncedPayload.isDriving ||
      next.isAdmin !== lastSyncedPayload.isAdmin ||
      next.onDuty !== lastSyncedPayload.onDuty ||
      next.carryProp !== lastSyncedPayload.carryProp ||
      next.hp !== lastSyncedPayload.hp ||
      next.isDowned !== lastSyncedPayload.isDowned ||
      next.cuffedUntil !== lastSyncedPayload.cuffedUntil ||
      next.voiceActive !== lastSyncedPayload.voiceActive ||
      next.voiceReady !== lastSyncedPayload.voiceReady ||
      next.isSpeaking !== lastSyncedPayload.isSpeaking ||
      next.radioChannel !== lastSyncedPayload.radioChannel ||
      next.radioTransmitting !== lastSyncedPayload.radioTransmitting ||
      next.activeVehicleId !== lastSyncedPayload.activeVehicleId ||
      next.vehicleType !== lastSyncedPayload.vehicleType ||
      next.vehicleColor !== lastSyncedPayload.vehicleColor ||
      Math.abs(next.vehicleX - Number(lastSyncedPayload.vehicleX ?? next.vehicleX)) > 0.02 ||
      Math.abs(next.vehicleZ - Number(lastSyncedPayload.vehicleZ ?? next.vehicleZ)) > 0.02 ||
      Math.abs(next.vehicleRotY - Number(lastSyncedPayload.vehicleRotY ?? next.vehicleRotY)) > 0.015 ||
      next.vehicleCondition !== lastSyncedPayload.vehicleCondition ||
      next.activeJobId !== lastSyncedPayload.activeJobId ||
      next.job !== lastSyncedPayload.job ||
      next.orgId !== lastSyncedPayload.orgId ||
      next.rankLevel !== lastSyncedPayload.rankLevel ||
      next.rankTitle !== lastSyncedPayload.rankTitle ||
      next.financeAccess !== lastSyncedPayload.financeAccess ||
      next.name !== lastSyncedPayload.name ||
      next.shirtColor !== lastSyncedPayload.shirtColor ||
      next.gender !== lastSyncedPayload.gender ||
      next.hairStyle !== lastSyncedPayload.hairStyle ||
      next.outfitId !== lastSyncedPayload.outfitId ||
      next.bottomId !== lastSyncedPayload.bottomId ||
      next.topColor !== lastSyncedPayload.topColor ||
      next.bottomColor !== lastSyncedPayload.bottomColor ||
      next.hijabColor !== lastSyncedPayload.hijabColor ||
      next.skinColor !== lastSyncedPayload.skinColor ||
      next.hatType !== lastSyncedPayload.hatType ||
      next.glassesType !== lastSyncedPayload.glassesType ||
      next.bagType !== lastSyncedPayload.bagType ||
      next.emotePose !== lastSyncedPayload.emotePose ||
      next.paguyubanName !== lastSyncedPayload.paguyubanName ||
      next.publicRep !== lastSyncedPayload.publicRep ||
      next.streetRep !== lastSyncedPayload.streetRep;
    if (!moved && !stateChanged) return;
  }

  lastSyncTimeMs = nowMs;
  lastSyncedPayload = next;
  onlinePlayersMap.set(myPlayerId, next);
  fbApi.update(myPlayerRef, next).catch(() => {
    // Abaikan error sementara saat koneksi fluktuatif
  });
  syncVehicleNodeToFirebase(force, nowMs);
}

async function ensureFirebaseModules() {
  if (fbApi && fbAuthApi && fbDb && (fbAuth || !isValidConfigValue(firebaseConfig.apiKey))) return true;
  if (!isFirebaseConfigured()) return false;

  const [appMod, authMod, dbMod] = await Promise.all([
    import('https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js'),
    import('https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js'),
    import('https://www.gstatic.com/firebasejs/10.14.1/firebase-database.js')
  ]);

  fbApi = dbMod;
  fbAuthApi = authMod;
  if (!fbApp) {
    fbApp = appMod.initializeApp(getSanitizedFirebaseConfig());
  }
  fbDb = dbMod.getDatabase(fbApp);
  if (isValidConfigValue(firebaseConfig.apiKey)) {
    fbAuth = authMod.getAuth(fbApp);
  }
  return true;
}

function handleKickedFromServer(adminName) {
  if (fbApi) {
    if (myPlayerRef) {
      try { Promise.resolve(fbApi.remove(myPlayerRef)).catch(() => {}); } catch {}
    }
    if (myVehicleRef) {
      try { Promise.resolve(fbApi.remove(myVehicleRef)).catch(() => {}); } catch {}
    }
  }
  isOnlineConnected = false;
  hasEnteredGame = false;
  isAdmin = false;
  isFlyMode = false;
  myPlayerId = '';
  myPlayerRef = null;
  myVehicleRef = null;
  lastSyncedPayload = null;
  lastSyncedVehiclePayload = null;
  lastSyncedUserProfile = null;
  applyAdminUiState();
  closeModal();
  closeChatInput(false);
  hideOfferPopup();
  closeResignConfirmModal();
  if (myActionsUnsub) {
    try { myActionsUnsub(); } catch {}
    myActionsUnsub = null;
    currentActionsListeningUid = null;
  }
  if (myInventoryUnsub) {
    try { myInventoryUnsub(); } catch {}
    myInventoryUnsub = null;
    currentInventoryListeningUid = null;
  }
  if (myPmUnsub) {
    try { myPmUnsub(); } catch {}
    myPmUnsub = null;
    currentPmListeningUid = null;
  }
  if (myOfferUnsub) {
    try { myOfferUnsub(); } catch {}
    myOfferUnsub = null;
    currentOfferListeningUid = null;
  }
  if (myUserJobUnsub) {
    try { myUserJobUnsub(); } catch {}
    myUserJobUnsub = null;
    currentUserJobListeningUid = null;
  }
  if (myCashUnsub) {
    try { myCashUnsub(); } catch {}
    myCashUnsub = null;
    currentCashListeningUid = null;
  }
  cleanupVoiceChatFull();
  if (typeof cleanupRadioSystem === 'function') cleanupRadioSystem();
  currentUserData.job = 'Warga Sipil';
  currentUserData.activeJobId = null;
  currentUserData.orgId = 'warga';
  currentUserData.rankLevel = 0;
  currentUserData.rankTitle = 'Warga';
  processedActionIds.clear();
  processedOfferIds.clear();
  if (document.pointerLockElement === canvas && document.exitPointerLock) {
    try { document.exitPointerLock(); } catch {}
  }
  onlinePlayersMap.clear();
  remotePlayers.forEach((_, pid) => removeRemotePlayer(pid));
  remoteVehicles.forEach((_, pid) => removeRemoteVehicle(pid));
  if (fbAuth && fbAuthApi) {
    fbAuthApi.signOut(fbAuth).catch(() => {});
  }
  showLoginStep('auth');
  setLoginError(`Anda telah dikeluarkan (Kick) dari server oleh Admin ${adminName || 'Kota Priangan Baru'}.`);
  if (loginOverlayEl) loginOverlayEl.classList.add('is-open');
  updateNetworkBadge();
}

function registerLocalPresence(onErr) {
  if (!fbApi || !fbDb || !isRealtimeTransportConnected || !hasEnteredGame || !myPlayerRef) return;
  isOnlineConnected = true;
  try { Promise.resolve(fbApi.onDisconnect(myPlayerRef).remove()).catch(() => {}); } catch {}
  const initialPayload = buildLocalSyncPayload();
  lastSyncedPayload = initialPayload;
  lastSyncTimeMs = performance.now();
  onlinePlayersMap.set(myPlayerId, initialPayload);
  fbApi.set(myPlayerRef, initialPayload).catch(onErr || (() => {}));
  if (myVehicleRef) {
    try { Promise.resolve(fbApi.onDisconnect(myVehicleRef).remove()).catch(() => {}); } catch {}
    const initialVehPayload = buildLocalVehiclePayload();
    lastSyncedVehiclePayload = initialVehPayload;
    lastVehicleSyncTimeMs = lastSyncTimeMs;
    fbApi.set(myVehicleRef, initialVehPayload).catch(() => {});
  }
  updateNetworkBadge();
  if (isTabOpen) refreshPlayerListUI();
  if (activeModal === 'admin') renderAdminPanel();
}

function openInviteModal(inviteData) {
  pendingOrgInvite = inviteData;
  const orgName = ORG_CONFIG[inviteData.orgId]?.name || inviteData.orgId;
  inviteMessageTextEl.textContent = `${inviteData.by || 'Pimpinan'} mengundang Anda bergabung ke ${orgName} sebagai ${inviteData.rankTitle} (Rank ${inviteData.rankLevel}).`;
  openModal('invite');
}

function rejectPendingInvite() {
  pendingOrgInvite = null;
  showToast('Tawaran organisasi ditolak.');
  closeModal();
}

function attachActionsListenerForCurrentUid(onErr) {
  if (!fbApi || !fbDb || !myPlayerId) return;
  if (currentActionsListeningUid === myPlayerId && myActionsUnsub) return;
  if (myActionsUnsub) {
    try { myActionsUnsub(); } catch {}
    myActionsUnsub = null;
  }
  processedActionIds.clear();
  currentActionsListeningUid = myPlayerId;
  const myActionsRef = fbApi.ref(fbDb, `admin_actions/${myPlayerId}`);
  myActionsUnsub = fbApi.onChildAdded(myActionsRef, (snap) => {
    const actionId = snap.key;
    if (!actionId || processedActionIds.has(actionId)) return;
    const act = snap.val();
    if (!act) return;
    processedActionIds.add(actionId);
    fbApi.remove(snap.ref).catch(() => {});
    if (act.type === 'give_money') {
      const amt = Number(act.amount);
      if (Number.isFinite(amt) && amt > 0 && amt <= 10000000) {
        rpState.cash += Math.round(amt);
        saveRpState();
        updateRpHud(true);
        showToast(`${act.by || 'Instansi'} mengirim +${formatRupiah(amt)}!`);
      }
    } else if (act.type === 'give_bank') {
      const amt = Number(act.amount);
      if (Number.isFinite(amt) && amt > 0 && amt <= 10000000) {
        rpState.bank += Math.round(amt);
        saveRpState();
        updateRpHud(true);
        showToast(`${act.by || 'Dinas Keuangan'} mentransfer +${formatRupiah(amt)} ke rekening bank Anda!`);
      }
    } else if (act.type === 'finance_access') {
      rpState.financeAccess = Boolean(act.granted);
      saveRpState();
      syncLocalPlayer(performance.now(), true);
      showToast(act.granted
        ? `${act.by || 'Kepala Bidang Keuangan'} memberi Anda akses Panel Keuangan Daerah.`
        : `${act.by || 'Kepala Bidang Keuangan'} mencabut akses Panel Keuangan Anda.`);
      if (activeModal === 'org') renderOrgModal();
    } else if (act.type === 'heal_revive') {
      rpState.hp = 100;
      rpState.hunger = Math.max(rpState.hunger, 60);
      rpState.thirst = Math.max(rpState.thirst, 60);
      rpState.isDowned = false;
      downedElapsedSec = 0;
      saveRpState();
      updateRpHud(true);
      syncLocalPlayer(performance.now(), true);
      showToast(`Paramedis ${act.by || 'Dinas Kesehatan'} berhasil mengobati dan memulihkan Anda ke 100% HP!`);
    } else if (act.type === 'fine') {
      const fineAmt = THREE.MathUtils.clamp(Math.round(Number(act.amount || 15000)), 1000, 100000);
      let paidFrom = 'Kas';
      if (rpState.cash >= fineAmt) {
        rpState.cash -= fineAmt;
      } else {
        const rem = fineAmt - rpState.cash;
        rpState.cash = 0;
        rpState.bank = Math.max(0, rpState.bank - rem);
        paidFrom = 'Kas/Bank';
      }
      saveRpState();
      updateRpHud(true);
      showToast(`Anda menerima Tilang ${formatRupiah(fineAmt)} (${paidFrom}) oleh ${act.by || 'Petugas Keamanan'}.`, true);
    } else if (act.type === 'cuff') {
      const dur = THREE.MathUtils.clamp(Math.round(Number(act.durationMs || 30000)), 5000, 60000);
      rpState.cuffedUntil = Date.now() + dur;
      if (isDriving) toggleScooterMount();
      updateRpHud(true);
      syncLocalPlayer(performance.now(), true);
      showToast(`Anda diborgol selama ${Math.round(dur / 1000)} detik oleh ${act.by || 'Petugas Keamanan'}!`, true);
    } else if (act.type === 'repair_vehicle') {
      rpState.scooterCondition = 100;
      saveRpState();
      syncLocalPlayer(performance.now(), true);
      showToast(`Mekanik ${act.by || 'Bengkel Pusat'} memperbaiki motor matic Anda hingga 100%!`);
    } else if (act.type === 'give_item') {
      const itemDef = INVENTORY_ITEM_MAP.get(act.itemId);
      const qty = THREE.MathUtils.clamp(Math.floor(Number(act.qty || 1)), 1, 50);
      if (itemDef) {
        const res = addItemToInventory(itemDef.id, itemDef.name, itemDef.icon, itemDef.category, qty);
        if (res.ok) {
          showToast(`${act.by || 'Warga'} memberi Anda ${qty}x ${itemDef.icon} ${itemDef.name}!`);
          if (activeModal === 'inventory') renderInventoryModal();
          if (activeModal === 'warung') renderWarungModal();
          if (activeModal === 'cart') renderShopMenu();
        } else {
          showToast(`Tas Warga penuh (${MAX_INVENTORY_SLOTS} slot)! Gagal menerima ${itemDef.name}.`, true);
        }
      }
    } else if (act.type === 'org_assign') {
      if (ORG_CONFIG[act.orgId]) {
        const lvl = THREE.MathUtils.clamp(Math.round(Number(act.rankLevel) || 0), 0, 3);
        const title = getRankTitleForOrg(act.orgId, lvl);
        applyLocalMembership(act.orgId, lvl, title, Boolean(act.clearJob));
        showToast(
          lvl === 0
            ? `${act.by || 'Pimpinan'} mengubah status Anda menjadi Warga Sipil.`
            : `${act.by || 'Pimpinan'} menetapkan jabatan Anda: ${title}!`
        );
        if (activeModal === 'job_menu') renderJobMenuModal();
        if (activeModal === 'settings') renderSettingsModal();
      }
    } else if (act.type === 'org_invite') {
      if (ORG_CONFIG[act.orgId] && act.orgId !== 'warga') {
        const lvl = THREE.MathUtils.clamp(Math.round(Number(act.rankLevel) || 1), 1, 2);
        const title = getRankTitleForOrg(act.orgId, lvl);
        openInviteModal({
          orgId: act.orgId,
          rankLevel: lvl,
          rankTitle: title,
          by: act.by || 'Pimpinan'
        });
      }
    } else if (act.type === 'offer_payout') {
      const amt = Number(act.amount);
      if (Number.isFinite(amt) && amt >= 0 && amt <= 10000000) {
        rpState.cash += Math.round(amt);
        if (act.stockItemId) {
          removeItemFromInventory(act.stockItemId, 1);
        }
        saveRpState(true);
        updateRpHud(true);
        const orgNote = Number(act.orgShare || 0) > 0
          ? ` (+${formatRupiah(act.orgShare)} ke Kas Instansi)`
          : '';
        const bonusNote = act.bonusTag ? ` [${act.bonusTag}]` : '';
        showToast(`${act.buyerName || 'Warga'} menyetujui "${act.itemTitle || 'Layanan'}"! Anda menerima +${formatRupiah(amt)}${orgNote}${bonusNote}.`);
        if (activeModal === 'job_menu') renderJobMenuModal();
        if (activeModal === 'inventory') renderInventoryModal();
      }
    } else if (act.type === 'offer_declined') {
      showToast(`${act.buyerName || 'Warga'} menolak penawaran "${act.itemTitle || 'Layanan'}".`, true);
    } else if (act.type === 'transfer_received') {
      const amt = Math.max(0, Math.round(Number(act.amount || 0)));
      const senderName = String(act.fromName || 'Warga').trim().slice(0, 24);
      if (amt > 0) {
        fbApi.get(fbApi.ref(fbDb, `users/${myPlayerId}/cash`))
          .then((cSnap) => {
            if (cSnap && cSnap.exists() && Number.isFinite(Number(cSnap.val()))) {
              const srvCash = Math.max(0, Math.round(Number(cSnap.val())));
              rpState.cash = srvCash;
              if (lastSyncedUserProfile) lastSyncedUserProfile.cash = srvCash;
            } else {
              rpState.cash += amt;
              if (lastSyncedUserProfile) lastSyncedUserProfile.cash = rpState.cash;
            }
            saveRpState(false);
            updateRpHud(true);
            if (activeModal === 'transfer') renderTransferModal();
          })
          .catch(() => {
            rpState.cash += amt;
            saveRpState(false);
            updateRpHud(true);
          });
        if (typeof recordMBankingHistory === 'function') {
          recordMBankingHistory('in', senderName, amt, 'M-Banking Masuk');
        }
        if (isPhoneOpen && activePhoneApp === 'mbanking') {
          renderPrianganPhoneBody();
        }
        const recvMsg = `💰 Anda menerima transfer ${formatRupiah(amt)} dari ${senderName}.`;
        showToast(recvMsg);
        if (typeof playSfxChime === 'function') playSfxChime('cash');
        appendChatMessage({ type: 'sys', text: recvMsg });
      }
    } else if (act.type === 'kick') {
      handleKickedFromServer(act.by);
    }
  }, onErr);
}

function attachInventoryListenerForCurrentUid(onErr) {
  if (!fbApi || !fbDb || !myPlayerId) return;
  if (currentInventoryListeningUid === myPlayerId && myInventoryUnsub) return;
  if (myInventoryUnsub) {
    try { myInventoryUnsub(); } catch {}
    myInventoryUnsub = null;
  }
  currentInventoryListeningUid = myPlayerId;
  const myInvRef = fbApi.ref(fbDb, `users/${myPlayerId}/inventory`);
  myInventoryUnsub = fbApi.onValue(myInvRef, (snap) => {
    const normalized = normalizeInventoryArray(snap.val());
    const prevJson = JSON.stringify(normalizeInventoryArray(rpState.inventory));
    const nextJson = JSON.stringify(normalized);
    if (prevJson !== nextJson) {
      rpState.inventory = normalized;
      if (lastSyncedUserProfile) {
        lastSyncedUserProfile = {
          ...lastSyncedUserProfile,
          inventory: normalized.map((it) => ({ ...it }))
        };
      }
      saveRpState(false);
      if (activeModal === 'inventory') renderInventoryModal();
      if (activeModal === 'warung') renderWarungModal();
      if (activeModal === 'cart') renderShopMenu();
      if (activeModal === 'job_menu') renderJobMenuModal();
      if (activeModal === 'self_service') renderSelfServiceModal();
    }
  }, onErr);
}

function attachUserCashListenerForCurrentUid(onErr) {
  if (!fbApi || !fbDb || !myPlayerId) return;
  if (currentCashListeningUid === myPlayerId && myCashUnsub) return;
  if (myCashUnsub) {
    try { myCashUnsub(); } catch {}
    myCashUnsub = null;
  }
  currentCashListeningUid = myPlayerId;
  const myCashRef = fbApi.ref(fbDb, `users/${myPlayerId}/cash`);
  myCashUnsub = fbApi.onValue(myCashRef, (snap) => {
    if (isTransferInFlight) return;
    const val = snap.val();
    if (val === null || val === undefined || !Number.isFinite(Number(val))) return;
    const srvCash = Math.max(0, Math.round(Number(val)));
    const lastSyncedCash = lastSyncedUserProfile && Number.isFinite(Number(lastSyncedUserProfile.cash))
      ? Math.max(0, Math.round(Number(lastSyncedUserProfile.cash)))
      : null;
    if (lastSyncedCash !== null && srvCash === lastSyncedCash) return;
    if (Math.round(Number(rpState.cash || 0)) !== srvCash) {
      rpState.cash = srvCash;
      if (lastSyncedUserProfile) lastSyncedUserProfile.cash = srvCash;
      saveRpState(false);
      updateRpHud(true);
      if (activeModal === 'transfer') renderTransferModal();
    }
  }, onErr);
}

function attachPrivateMessagesListenerForCurrentUid(onErr) {
  if (!fbApi || !fbDb || !myPlayerId) return;
  if (currentPmListeningUid === myPlayerId && myPmUnsub) return;
  if (myPmUnsub) {
    try { myPmUnsub(); } catch {}
    myPmUnsub = null;
  }
  currentPmListeningUid = myPlayerId;
  const pmQuery = fbApi.query(fbApi.ref(fbDb, `private_messages/${myPlayerId}`), fbApi.limitToLast(25));
  myPmUnsub = fbApi.onChildAdded(pmQuery, (snap) => {
    const key = snap.key;
    const val = snap.val();
    if (!key || !val || seenPhoneDmKeys.has(key)) return;
    seenPhoneDmKeys.add(key);
    const fromUid = String(val.fromUid || '');
    const fromName = String(val.fromName || 'Warga').slice(0, 24);
    const text = String(val.text || '').trim().slice(0, 160);
    if (!text) return;
    const createdAt = Number(val.createdAt || Date.now());
    phoneDmMessages.push({
      id: key,
      fromUid,
      fromName,
      toUid: myPlayerId,
      toName: rpState.playerName,
      peerUid: fromUid,
      text,
      createdAt,
      isMine: fromUid === myPlayerId
    });
    if (phoneDmMessages.length > 40) phoneDmMessages.shift();
    if (fromUid !== myPlayerId && createdAt >= sessionEnteredAt - 3000) {
      if (typeof playSfxChime === 'function') playSfxChime('phone');
      if (!isPhoneOpen || activePhoneApp !== 'chat' || phoneChatMode !== 'dm') {
        showToast(`💬 Pesan HP dari ${fromName}: "${text.slice(0, 42)}${text.length > 42 ? '...' : ''}"`);
      }
    }
    if (isPhoneOpen && activePhoneApp === 'chat' && phoneChatMode === 'dm') {
      renderPrianganPhoneBody();
    }
  }, onErr);
}

function startRealtimeListeners() {
  if (!fbApi || !fbDb) return;
  myPlayerRef = fbApi.ref(fbDb, `players/${myPlayerId}`);
  myVehicleRef = fbApi.ref(fbDb, `vehicles/${myPlayerId}`);

  let permissionWarned = false;
  const handleDbError = (err) => {
    if (permissionWarned) return;
    const msg = String(err?.message || err || '');
    if (msg.toLowerCase().includes('permission')) {
      permissionWarned = true;
      isOnlineConnected = false;
      updateNetworkBadge();
      appendChatMessage({
        type: 'sys',
        text: 'Akses Firebase ditolak (Permission Denied). Atur Rules RTDB untuk players, chatMessages, announcements & admin_actions.'
      });
    }
  };

  attachActionsListenerForCurrentUid(handleDbError);
  attachInventoryListenerForCurrentUid(handleDbError);
  attachUserCashListenerForCurrentUid(handleDbError);
  attachPrivateMessagesListenerForCurrentUid(handleDbError);
  attachOfferListenerForCurrentUid(handleDbError);
  attachUserJobListenerForCurrentUid(handleDbError);
  ensureVoiceProximityLoop();
  if (rtdbListenersAttached) {
    if (isRealtimeTransportConnected) {
      registerLocalPresence(handleDbError);
    }
    return;
  }
  rtdbListenersAttached = true;

  const connectedRef = fbApi.ref(fbDb, '.info/connected');
  fbApi.onValue(connectedRef, (snap) => {
    isRealtimeTransportConnected = Boolean(snap.val());
    isOnlineConnected = isRealtimeTransportConnected && hasEnteredGame;
    if (isRealtimeTransportConnected && hasEnteredGame && myPlayerRef) {
      registerLocalPresence(handleDbError);
    } else {
      updateNetworkBadge();
      if (isTabOpen) refreshPlayerListUI();
      if (activeModal === 'admin') renderAdminPanel();
    }
  }, handleDbError);

  const playersRef = fbApi.ref(fbDb, 'players');
  fbApi.onChildAdded(playersRef, (snap) => {
    const pid = snap.key;
    const val = snap.val();
    if (!pid || !val) return;
    onlinePlayersMap.set(pid, val);
    if (pid !== myPlayerId) {
      updateRemotePlayerData(pid, val);
    }
    updateNetworkBadge();
    if (isTabOpen) refreshPlayerListUI();
    if (activeModal === 'admin') renderAdminPanel();
    if (activeModal === 'self_service') renderSelfServiceModal();
    if (activeModal === 'transfer') renderTransferModal();
    if (isPhoneOpen && (activePhoneApp === 'chat' || activePhoneApp === 'mbanking')) renderPrianganPhoneBody();
    if (localRadioChannel > 0 && Number(val.radioChannel || 0) === localRadioChannel) {
      evaluateRadioChannelPeers();
    }
    if (isWalkieOpen || localRadioChannel > 0) updateWalkieUI();
    refreshBackupNpcsVisibility();
  }, handleDbError);

  fbApi.onChildChanged(playersRef, (snap) => {
    const pid = snap.key;
    const val = snap.val();
    if (!pid || !val) return;
    const prev = onlinePlayersMap.get(pid);
    const roleDutyChanged = !prev ||
      prev.orgId !== val.orgId ||
      prev.rankLevel !== val.rankLevel ||
      prev.activeJobId !== val.activeJobId ||
      prev.onDuty !== val.onDuty;
    const radioChanged = !prev ||
      Number(prev.radioChannel || 0) !== Number(val.radioChannel || 0) ||
      Boolean(prev.radioTransmitting) !== Boolean(val.radioTransmitting);
    onlinePlayersMap.set(pid, val);
    if (pid !== myPlayerId) {
      updateRemotePlayerData(pid, val);
    }
    if (isTabOpen) refreshPlayerListUI();
    if (activeModal === 'admin') renderAdminPanel();
    if (activeModal === 'self_service' && roleDutyChanged) renderSelfServiceModal();
    if (roleDutyChanged) refreshBackupNpcsVisibility();
    if (radioChanged) {
      if (localRadioChannel > 0) evaluateRadioChannelPeers();
      if (isWalkieOpen || localRadioChannel > 0) updateWalkieUI();
    }
  }, handleDbError);

  fbApi.onChildRemoved(playersRef, (snap) => {
    const pid = snap.key;
    if (!pid) return;
    onlinePlayersMap.delete(pid);
    if (pid !== myPlayerId) {
      closeVoicePeer(pid);
      closeRadioPeer(pid);
      remoteUserVoiceReadyCache.delete(pid);
      voiceCallFailedAtMap.delete(pid);
      removeRemotePlayer(pid);
    }
    updateNetworkBadge();
    if (isTabOpen) refreshPlayerListUI();
    if (activeModal === 'admin') renderAdminPanel();
    if (activeModal === 'self_service') renderSelfServiceModal();
    if (activeModal === 'transfer') renderTransferModal();
    if (isPhoneOpen && (activePhoneApp === 'chat' || activePhoneApp === 'mbanking')) renderPrianganPhoneBody();
    if (isWalkieOpen || localRadioChannel > 0) updateWalkieUI();
    refreshBackupNpcsVisibility();
  }, handleDbError);

  const vehiclesRef = fbApi.ref(fbDb, 'vehicles');
  fbApi.onChildAdded(vehiclesRef, (snap) => {
    const pid = snap.key;
    const val = snap.val();
    if (!pid || !val || pid === myPlayerId) return;
    syncRemoteVehicleEntry(pid, val, true);
  }, () => {});

  fbApi.onChildChanged(vehiclesRef, (snap) => {
    const pid = snap.key;
    const val = snap.val();
    if (!pid || !val || pid === myPlayerId) return;
    syncRemoteVehicleEntry(pid, val, true);
  }, () => {});

  fbApi.onChildRemoved(vehiclesRef, (snap) => {
    const pid = snap.key;
    if (!pid || pid === myPlayerId) return;
    removeRemoteVehicle(pid);
  }, () => {});

  const recentMessagesQuery = fbApi.query(fbApi.ref(fbDb, 'chatMessages'), fbApi.limitToLast(30));
  fbApi.onChildAdded(recentMessagesQuery, (snap) => {
    const val = snap.val();
    if (!val) return;
    const msgChannel = val.channel || ((val.type === 'ooc' || val.type === 'global') ? 'global' : 'ic');
    if (msgChannel === 'ic' && val.senderId !== myPlayerId) {
      const createdAt = Number(val.createdAt || 0);
      if (createdAt > 0 && createdAt < sessionEnteredAt - 3000) return;

      const remoteEntry = val.senderId ? remotePlayers.get(val.senderId) : null;
      const sx = Number.isFinite(Number(val.x))
        ? Number(val.x)
        : remoteEntry
        ? remoteEntry.rig.root.position.x
        : NaN;
      const sz = Number.isFinite(Number(val.z))
        ? Number(val.z)
        : remoteEntry
        ? remoteEntry.rig.root.position.z
        : NaN;
      if (!Number.isFinite(sx) || !Number.isFinite(sz)) return;
      if (!player || !player.root) return;
      const dist = Math.hypot(player.root.position.x - sx, player.root.position.z - sz);
      if (dist >= CHAT_IC_RADIUS_M) return;

      if (remoteEntry && (val.type === 'ic' || val.type === 'me') && Date.now() - createdAt <= 6000) {
        const rawTxt = String(val.text || '').trim().slice(0, 76);
        const bubbleTxt = val.type === 'me' ? `/me ${rawTxt}` : rawTxt;
        if (rawTxt) {
          remoteEntry.rpEmoteText = bubbleTxt.slice(0, 80);
          remoteEntry.rpEmoteUntil = Date.now() + 5000;
        }
      }
    }
    appendChatMessage(val, snap.key);
  }, handleDbError);

  const orgsRef = fbApi.ref(fbDb, 'organizations');
  fbApi.get(orgsRef).then((snap) => {
    const existing = snap.val() || {};
    const missing = {};
    ORG_LIST.forEach((oid) => {
      const slotDef = SINGLE_SLOT_BY_ORG.get(oid);
      if (!existing[oid]) {
        const cfg = ORG_CONFIG[oid];
        missing[oid] = {
          name: cfg.name,
          treasury: cfg.defaultTreasury || 0,
          salaryBonus: cfg.defaultSalaryBonus || 0,
          ...(oid === 'pemkot' ? { taxRate: cfg.defaultTaxRate ?? 5, financeDisburseApproved: true } : {}),
          ...(slotDef && slotDef.kind === 'org' ? {
            title: slotDef.title,
            maxSlots: getSlotMaxCount(slotDef),
            holders: {},
            holderUid: null,
            holderName: '',
            assignedAt: 0,
            lastSeen: 0
          } : {})
        };
      } else if (slotDef && slotDef.kind === 'org' && !existing[oid].title) {
        missing[`${oid}/title`] = slotDef.title;
        missing[`${oid}/maxSlots`] = getSlotMaxCount(slotDef);
      }
    });
    if (!existing.walikota) {
      missing.walikota = {
        title: 'Wali Kota Priangan Baru',
        maxSlots: 1,
        holders: {},
        holderUid: null,
        holderName: '',
        assignedAt: 0,
        lastSeen: 0
      };
    }
    if (Object.keys(missing).length > 0) {
      fbApi.update(orgsRef, missing).catch(() => {});
    }
  }).catch(() => {});

  fbApi.onValue(orgsRef, (snap) => {
    const val = snap.val() || {};
    latestRemoteOrganizationsSnapshot = val;
    ORG_LIST.forEach((oid) => {
      const cfg = ORG_CONFIG[oid];
      const remoteOrg = val[oid];
      orgsMap.set(oid, {
        name: remoteOrg?.name || cfg.name,
        treasury: Math.max(0, Number(remoteOrg?.treasury ?? cfg.defaultTreasury ?? 0)),
        taxRate: oid === 'pemkot'
          ? THREE.MathUtils.clamp(Number(remoteOrg?.taxRate ?? cfg.defaultTaxRate ?? 5), 0, 15)
          : 0,
        salaryBonus: Math.max(0, Number(remoteOrg?.salaryBonus ?? cfg.defaultSalaryBonus ?? 0)),
        financeDisburseApproved: oid === 'pemkot'
          ? (remoteOrg?.financeDisburseApproved !== false)
          : undefined
      });
    });
    SINGLE_SLOT_DEFS.filter((d) => d.kind === 'org').forEach((def) => {
      const remoteSlot = val[def.slotId] || {};
      const holders = getSlotHoldersMap(remoteSlot);
      const firstHolder = Object.values(holders)[0] || null;
      singleSlotsMap.set(def.path, {
        ...def,
        holderUid: remoteSlot.holderUid || firstHolder?.uid || null,
        holderName: remoteSlot.holderName || firstHolder?.name || '',
        holders,
        assignedAt: Number(remoteSlot.assignedAt || firstHolder?.assignedAt || 0),
        lastSeen: Number(remoteSlot.lastSeen || firstHolder?.lastSeen || 0),
        vacatedAt: Number(remoteSlot.vacatedAt || 0)
      });
    });
    if (hasEnteredGame && myPlayerId) {
      const heldSlot = findHeldSlotForUid(myPlayerId, val, latestRemoteBusinessesSnapshot);
      if (heldSlot && (rpState.orgId !== heldSlot.orgId || rpState.rankLevel !== heldSlot.rankLevel || isNeutralCitizenJobLabel(currentUserData.job))) {
        applyLocalMembership(heldSlot.orgId, heldSlot.rankLevel, heldSlot.rankTitle, true);
        fbApi.update(fbApi.ref(fbDb, `users/${myPlayerId}`), {
          job: heldSlot.jobLabel,
          orgId: heldSlot.orgId,
          rankLevel: heldSlot.rankLevel,
          rankTitle: heldSlot.rankTitle,
          activeJobId: rpState.activeJobId || null
        }).catch(() => {});
      }
    }
    if (activeModal === 'org') renderOrgModal();
    if (activeModal === 'balaikota') renderBalaiKotaModal();
    if (activeModal === 'admin') renderAdminPanel();
    if (activeModal === 'job_center') renderJobCenter();
  }, handleDbError);

  const bizRef = fbApi.ref(fbDb, 'businesses');
  fbApi.get(bizRef).then((snap) => {
    const existing = snap.val() || {};
    const missing = {};
    BUSINESS_IDS.forEach((bid) => {
      if (!existing[bid]) {
        const b = BUSINESS_CONFIG[bid];
        missing[bid] = {
          id: bid,
          name: b.name,
          sector: b.sector,
          orgId: b.orgId || null,
          treasury: b.defaultTreasury,
          taxDue: b.taxDue,
          active: true,
          lastTaxAt: 0
        };
      }
    });
    SINGLE_SLOT_DEFS.filter((d) => d.kind === 'biz').forEach((def) => {
      const mCfg = BUSINESS_CONFIG[def.mirrorBizId];
      const srcMirror = existing[def.mirrorBizId] || missing[def.mirrorBizId];
      if (!existing[def.slotId]) {
        missing[def.slotId] = {
          id: def.slotId,
          title: def.title,
          maxSlots: getSlotMaxCount(def),
          holders: {},
          holderUid: null,
          holderName: '',
          assignedAt: 0,
          lastSeen: 0,
          name: mCfg.name,
          sector: mCfg.sector,
          orgId: def.orgId,
          treasury: Number(srcMirror?.treasury ?? mCfg.defaultTreasury),
          taxDue: mCfg.taxDue,
          active: true,
          lastTaxAt: Number(srcMirror?.lastTaxAt || 0)
        };
      } else if (!existing[def.slotId].title) {
        missing[`${def.slotId}/title`] = def.title;
        missing[`${def.slotId}/maxSlots`] = getSlotMaxCount(def);
      }
    });
    if (Object.keys(missing).length > 0) {
      fbApi.update(bizRef, missing).catch(() => {});
    }
  }).catch(() => {});

  fbApi.onValue(bizRef, (snap) => {
    const val = snap.val() || {};
    latestRemoteBusinessesSnapshot = val;
    BUSINESS_IDS.forEach((bid) => {
      const cfg = BUSINESS_CONFIG[bid];
      const remoteBiz = val[bid] || {};
      businessesMap.set(bid, {
        id: bid,
        name: remoteBiz.name || cfg.name,
        sector: remoteBiz.sector || cfg.sector,
        orgId: remoteBiz.orgId ?? cfg.orgId,
        treasury: Math.max(0, Number(remoteBiz.treasury ?? cfg.defaultTreasury)),
        taxDue: Math.max(1000, Number(remoteBiz.taxDue ?? cfg.taxDue)),
        active: remoteBiz.active !== false,
        lastTaxAt: Number(remoteBiz.lastTaxAt || 0)
      });
    });
    SINGLE_SLOT_DEFS.filter((d) => d.kind === 'biz').forEach((def) => {
      const remoteSlot = val[def.slotId] || {};
      const holders = getSlotHoldersMap(remoteSlot);
      const firstHolder = Object.values(holders)[0] || null;
      singleSlotsMap.set(def.path, {
        ...def,
        holderUid: remoteSlot.holderUid || firstHolder?.uid || null,
        holderName: remoteSlot.holderName || firstHolder?.name || '',
        holders,
        assignedAt: Number(remoteSlot.assignedAt || firstHolder?.assignedAt || 0),
        lastSeen: Number(remoteSlot.lastSeen || firstHolder?.lastSeen || 0),
        vacatedAt: Number(remoteSlot.vacatedAt || 0)
      });
    });
    if (hasEnteredGame && myPlayerId) {
      const heldSlot = findHeldSlotForUid(myPlayerId, latestRemoteOrganizationsSnapshot, val);
      if (heldSlot && (rpState.orgId !== heldSlot.orgId || rpState.rankLevel !== heldSlot.rankLevel || isNeutralCitizenJobLabel(currentUserData.job))) {
        applyLocalMembership(heldSlot.orgId, heldSlot.rankLevel, heldSlot.rankTitle, true);
        fbApi.update(fbApi.ref(fbDb, `users/${myPlayerId}`), {
          job: heldSlot.jobLabel,
          orgId: heldSlot.orgId,
          rankLevel: heldSlot.rankLevel,
          rankTitle: heldSlot.rankTitle,
          activeJobId: rpState.activeJobId || null
        }).catch(() => {});
      }
    }
    if (activeModal === 'org') renderOrgModal();
    if (activeModal === 'admin') renderAdminPanel();
    if (activeModal === 'job_center') renderJobCenter();
  }, handleDbError);

  const cityConfigRef = fbApi.ref(fbDb, 'city_config');
  fbApi.get(cityConfigRef).then((snap) => {
    if (!snap.exists()) {
      fbApi.set(cityConfigRef, {
        totalHousingBlocks: cityConfig.totalHousingBlocks,
        totalHouseUnits: Math.max(DEFAULT_HOUSING_UNITS, cityConfig.totalHouseUnits, housesMap.size)
      }).catch(() => {});
    } else {
      const curVal = snap.val();
      if (curVal && Number(curVal.totalHouseUnits || 0) < DEFAULT_HOUSING_UNITS) {
        fbApi.update(cityConfigRef, { totalHouseUnits: DEFAULT_HOUSING_UNITS }).catch(() => {});
      }
    }
  }).catch(() => {});

  fbApi.onValue(cityConfigRef, (snap) => {
    const val = snap.val();
    if (!val || typeof val !== 'object') return;
    const nextH = Math.max(2, Math.round(Number(val.totalHousingBlocks ?? 2)));
    const nextUnits = Math.max(DEFAULT_HOUSING_UNITS, Math.round(Number(val.totalHouseUnits ?? cityConfig.totalHouseUnits ?? DEFAULT_HOUSING_UNITS)));
    let changed = false;
    if (nextH !== cityConfig.totalHousingBlocks) {
      cityConfig.totalHousingBlocks = nextH;
      changed = true;
    }
    if (nextUnits !== cityConfig.totalHouseUnits) {
      cityConfig.totalHouseUnits = nextUnits;
      ensureInitialHousesSeeded(nextUnits);
      saveLocalHousesState();
      changed = true;
    }
    if (changed) {
      saveLocalExpansionState();
      rebuildDynamicWorld();
    }
    if (activeModal === 'tata_ruang') renderTataRuangModal();
    if (activeModal === 'house') renderHouseModal(activeHouseModalFocusId);
    if (activeModal === 'balaikota') renderBalaiKotaModal();
    if (activeModal === 'job_menu') renderJobMenuModal();
    if (activeModal === 'admin') renderAdminPanel();
  }, handleDbError);

  let lastHousesSnapshotKey = '';
  const housesRef = fbApi.ref(fbDb, 'houses');
  fbApi.get(housesRef).then((snap) => {
    if (!snap.exists()) {
      const seedObj = {};
      const seedTotal = Math.max(DEFAULT_HOUSING_UNITS, Number(cityConfig.totalHouseUnits || DEFAULT_HOUSING_UNITS));
      for (let i = 0; i < seedTotal; i++) {
        const rec = buildDefaultHouseRecord(i);
        seedObj[rec.id] = rec;
      }
      fbApi.set(housesRef, seedObj).catch(() => {});
    }
  }).catch(() => {});

  fbApi.onValue(housesRef, (snap) => {
    const val = snap.val();
    if (!val || typeof val !== 'object') return;
    const nextKey = JSON.stringify(val);
    if (nextKey === lastHousesSnapshotKey) return;
    lastHousesSnapshotKey = nextKey;

    const prevSize = housesMap.size;
    const patchObj = {};
    housesMap.clear();
    Object.entries(val).forEach(([k, raw]) => {
      if (!raw || typeof raw !== 'object') return;
      const m = /^rumah_(\d+)$/.exec(k);
      const idx = Number.isFinite(Number(raw.index)) ? Number(raw.index) : (m ? Number(m[1]) - 1 : 0);
      const normalized = buildDefaultHouseRecord(idx, { ...raw, id: k });
      housesMap.set(k, normalized);
      if (
        raw.name !== normalized.name ||
        Math.abs(Number(raw.x) - normalized.x) > 0.2 ||
        Math.abs(Number(raw.z) - normalized.z) > 0.2 ||
        Math.abs(Number(raw.rotY) - normalized.rotY) > 0.05 ||
        raw.zoneName !== normalized.zoneName
      ) {
        patchObj[`${k}/name`] = normalized.name;
        patchObj[`${k}/x`] = normalized.x;
        patchObj[`${k}/z`] = normalized.z;
        patchObj[`${k}/rotY`] = normalized.rotY;
        patchObj[`${k}/zoneName`] = normalized.zoneName;
        patchObj[`${k}/rowIdx`] = normalized.rowIdx;
        patchObj[`${k}/roadZ`] = normalized.roadZ;
      }
    });
    const targetSeedTotal = Math.max(DEFAULT_HOUSING_UNITS, Number(cityConfig.totalHouseUnits || DEFAULT_HOUSING_UNITS), housesMap.size);
    for (let i = 0; i < targetSeedTotal; i++) {
      const hid = `rumah_${i + 1}`;
      if (!housesMap.has(hid)) {
        const rec = buildDefaultHouseRecord(i);
        housesMap.set(hid, rec);
        patchObj[hid] = rec;
      }
    }
    if (Object.keys(patchObj).length > 0 && fbApi && fbDb) {
      fbApi.update(housesRef, patchObj).catch(() => {});
    }
    cityConfig.totalHouseUnits = Math.max(DEFAULT_HOUSING_UNITS, housesMap.size);
    saveLocalHousesState();
    saveLocalExpansionState();

    if (housesMap.size !== prevSize || houseStatusRefsMap.size !== housesMap.size) {
      rebuildDynamicWorld();
    } else {
      updateHouseStatusVisuals();
    }

    if (activeModal === 'house') renderHouseModal(activeHouseModalFocusId);
    if (activeModal === 'balaikota') renderBalaiKotaModal();
    if (activeModal === 'job_menu') renderJobMenuModal();
    if (activeModal === 'admin') renderAdminPanel();
  }, handleDbError);

  let lastUrbanPlotsJson = '';
  const urbanPlotsRef = fbApi.ref(fbDb, 'urban_plots');
  fbApi.onValue(urbanPlotsRef, (snap) => {
    const val = snap.val() || {};
    const nextJson = JSON.stringify(val);
    if (nextJson === lastUrbanPlotsJson) return;
    lastUrbanPlotsJson = nextJson;
    urbanPlotsMap.clear();
    Object.entries(val).forEach(([k, v]) => {
      if (v && typeof v === 'object') urbanPlotsMap.set(k, v);
    });
    saveLocalExpansionState();
    rebuildDynamicWorld();
    if (activeModal === 'plot') renderPlotModal();
  }, handleDbError);

  const recentAnnQuery = fbApi.query(fbApi.ref(fbDb, 'announcements'), fbApi.limitToLast(1));
  fbApi.onChildAdded(recentAnnQuery, (snap) => {
    const val = snap.val();
    if (!val || renderedAnnKeys.has(snap.key)) return;
    renderedAnnKeys.add(snap.key);
    const ageMs = Date.now() - Number(val.createdAt || 0);
    if (ageMs <= 12000 || Number(val.createdAt || 0) >= sessionEnteredAt - 3000) {
      showServerAnnouncement(val.text, val.adminName || 'Admin');
      appendChatMessage({
        type: 'ann',
        name: val.adminName || 'Admin',
        text: val.text,
        isAdmin: true
      });
    } else {
      recordPublicCityAnnouncement(val.text, val.adminName || 'Admin');
    }
  }, handleDbError);

  // Saluran Grup Paguyuban, Paguyuban Organik, Panggilan Layanan Darurat & Priangan News
  PHONE_GROUPS.forEach((grp) => attachCommunityChatGroup(grp.id));
  fbApi.onValue(fbApi.ref(fbDb, 'paguyubans'), (snap) => {
    const val = snap.val() || {};
    paguyubansMap.clear();
    Object.entries(val).forEach(([pid, pVal]) => {
      if (!pVal || !pVal.name) return;
      paguyubansMap.set(pid, { id: pid, ...pVal });
      attachCommunityChatGroup(`paguyuban_${pid}`);
    });
    if (activeModal === 'paguyuban' && typeof renderPaguyubanModal === 'function') renderPaguyubanModal();
    if (isPhoneOpen && activePhoneApp === 'chat' && phoneChatMode === 'group') renderPrianganPhoneBody();
  }, handleDbError);

  const dispatchQuery = fbApi.query(fbApi.ref(fbDb, 'service_dispatches'), fbApi.limitToLast(15));
  fbApi.onChildAdded(dispatchQuery, (snap) => {
    const val = snap.val();
    if (!snap.key || !val) return;
    const rec = {
      id: snap.key,
      serviceId: String(val.serviceId || ''),
      callerUid: String(val.callerUid || ''),
      callerName: String(val.callerName || 'Warga').slice(0, 24),
      x: Number(val.x || 0),
      z: Number(val.z || 0),
      locationDesc: String(val.locationDesc || '').slice(0, 80),
      acceptedBy: String(val.acceptedBy || '').slice(0, 24),
      createdAt: Number(val.createdAt || Date.now())
    };
    const idx = phoneServiceDispatches.findIndex((d) => d.id === snap.key);
    if (idx >= 0) {
      phoneServiceDispatches[idx] = rec;
    } else {
      phoneServiceDispatches.unshift(rec);
      phoneServiceDispatches.sort((a, b) => Number(b.createdAt || 0) - Number(a.createdAt || 0));
      if (phoneServiceDispatches.length > 20) phoneServiceDispatches.length = 20;
    }
    const ageMs = Date.now() - rec.createdAt;
    if (
      !seenDispatchAlertKeys.has(snap.key) &&
      ageMs <= 25000 &&
      rec.callerUid !== myPlayerId &&
      !rec.acceptedBy &&
      doesPlayerMatchServiceDispatch(rec.serviceId)
    ) {
      seenDispatchAlertKeys.add(snap.key);
      const svc = SERVICE_DISPATCH_TYPES[rec.serviceId] || { icon: '🚨', label: 'Layanan' };
      showToast(`${svc.icon} Panggilan ${svc.label} dari ${rec.callerName}! Buka HP [P] → Layanan untuk GPS.`);
    }
    if (isPhoneOpen && activePhoneApp === 'dispatch') renderPrianganPhoneBody();
  }, handleDbError);

  fbApi.onChildChanged(dispatchQuery, (snap) => {
    const val = snap.val();
    if (!snap.key || !val) return;
    const target = phoneServiceDispatches.find((d) => d.id === snap.key);
    if (target) {
      target.acceptedBy = String(val.acceptedBy || '').slice(0, 24);
    }
    if (isPhoneOpen && activePhoneApp === 'dispatch') renderPrianganPhoneBody();
  }, handleDbError);

  const newsQuery = fbApi.query(fbApi.ref(fbDb, 'priangan_news'), fbApi.limitToLast(15));
  fbApi.onChildAdded(newsQuery, (snap) => {
    const val = snap.val();
    if (!snap.key || !val || seenPhoneNewsKeys.has(snap.key)) return;
    seenPhoneNewsKeys.add(snap.key);
    phoneNewsEntries.unshift({
      id: snap.key,
      category: String(val.category || 'Berita Kota'),
      text: String(val.text || '').slice(0, 180),
      author: String(val.author || 'Pemkot').slice(0, 32),
      createdAt: Number(val.createdAt || Date.now())
    });
    phoneNewsEntries.sort((a, b) => Number(b.createdAt || 0) - Number(a.createdAt || 0));
    if (phoneNewsEntries.length > 20) phoneNewsEntries.length = 20;
    if (isPhoneOpen && activePhoneApp === 'news') renderPrianganPhoneBody();
  }, handleDbError);

  // Sinkronisasi Real-Time Kebijakan Pemerintahan Kota (cityPolicy, cityTreasury, cityPolicyLogs)
  const cityPolicyRef = fbApi.ref(fbDb, 'cityPolicy');
  fbApi.get(cityPolicyRef).then((snap) => {
    if (!snap.exists()) {
      const pemkot = getOrgData('pemkot');
      const seedPolicy = {
        ...DEFAULT_CITY_POLICY,
        salesTax: [0, 5, 12].includes(Number(pemkot?.taxRate)) ? Number(pemkot.taxRate) : 5
      };
      fbApi.set(cityPolicyRef, seedPolicy).catch(() => {});
    }
  }).catch(() => {});

  fbApi.onValue(cityPolicyRef, (snap) => {
    const val = snap.val();
    if (!val || typeof val !== 'object') return;
    applyIncomingCityPolicy(val, true);
  }, handleDbError);

  const cityTreasuryRef = fbApi.ref(fbDb, 'cityTreasury');
  fbApi.get(cityTreasuryRef).then((snap) => {
    if (!snap.exists()) {
      const pemkot = getOrgData('pemkot');
      const seedTres = Math.max(0, Number(pemkot?.treasury ?? 5000000));
      fbApi.set(cityTreasuryRef, seedTres).catch(() => {});
    }
  }).catch(() => {});

  fbApi.onValue(cityTreasuryRef, (snap) => {
    const raw = snap.val();
    if (raw === null || raw === undefined) return;
    const val = Math.max(0, Math.round(Number(raw) || 0));
    syncCityTreasuryMirrors(val);
    if (activeModal === 'balaikota') renderBalaiKotaModal();
    if (activeModal === 'job_menu') renderJobMenuModal();
    if (activeModal === 'settings') renderSettingsModal();
  }, handleDbError);

  const policyLogsQuery = fbApi.query(fbApi.ref(fbDb, 'cityPolicyLogs'), fbApi.limitToLast(20));
  fbApi.onValue(policyLogsQuery, (snap) => {
    const val = snap.val() || {};
    const arr = Object.values(val)
      .filter((entry) => entry && typeof entry === 'object' && entry.text)
      .sort((a, b) => Number(b.createdAt || 0) - Number(a.createdAt || 0));
    cityPolicyLogs = arr;
    if (activeModal === 'balaikota') renderBalaiKotaModal();
    if (activeModal === 'settings') renderSettingsModal();
  }, handleDbError);

  const crimeAlertQuery = fbApi.query(fbApi.ref(fbDb, 'crime_alerts'), fbApi.limitToLast(1));
  fbApi.onChildAdded(crimeAlertQuery, (snap) => {
    const val = snap.val();
    if (!val || processedCrimeAlertKeys.has(snap.key)) return;
    processedCrimeAlertKeys.add(snap.key);
    const ageMs = Date.now() - Number(val.createdAt || 0);
    if (ageMs <= 30000 || Number(val.createdAt || 0) >= sessionEnteredAt - 3000) {
      showPoliceCrimeAlert(val.desc || 'Aktivitas Kriminal', val.x, val.z);
    }
  }, handleDbError);
}

async function claimSingleSlot(slotDefOrPath, targetUidArg = myPlayerId, targetNameArg = rpState.playerName, forceReplaceArg = false, assignedRankArg = null) {
  const slotDef = typeof slotDefOrPath === 'string'
    ? SINGLE_SLOT_BY_PATH.get(slotDefOrPath)
    : slotDefOrPath;
  let targetUid = targetUidArg;
  let targetName = targetNameArg;
  let forceReplace = forceReplaceArg;
  if (typeof targetUidArg === 'boolean') {
    forceReplace = targetUidArg;
    targetUid = myPlayerId;
    targetName = rpState.playerName;
  }
  if (!slotDef || !targetUid) return { ok: false, reason: 'invalid' };

  const nowMs = Date.now();
  const maxSlots = getSlotMaxCount(slotDef);
  const assignedRank = Number(assignedRankArg || slotDef.rankLevel || 1);
  if (targetUid === myPlayerId && assignedRank >= 2 && !isAdmin && (rpState.publicRep || 0) < 25) {
    return { ok: false, reason: 'low_rep' };
  }
  const currLocal = singleSlotsMap.get(slotDef.path);

  if (!isOnlineConnected || !fbApi || !fbDb) {
    const localHolders = { ...getSlotHoldersMap(currLocal) };
    if (!localHolders[targetUid] && Object.keys(localHolders).length >= maxSlots && !forceReplace) {
      const names = Object.values(localHolders).map((h) => h.name).join(', ');
      return { ok: false, reason: 'occupied', holderName: names || 'Warga Lain' };
    }
    if (maxSlots === 1 && forceReplace) {
      Object.keys(localHolders).forEach((k) => delete localHolders[k]);
    } else if (Object.keys(localHolders).length >= maxSlots && forceReplace && !localHolders[targetUid]) {
      const oldest = Object.values(localHolders).sort((a, b) => (a.assignedAt || 0) - (b.assignedAt || 0))[0];
      if (oldest) delete localHolders[oldest.uid];
    }
    localHolders[targetUid] = {
      uid: targetUid,
      name: targetName || 'Warga',
      rankLevel: assignedRank,
      assignedAt: localHolders[targetUid]?.assignedAt || nowMs,
      lastSeen: nowMs
    };
    const firstHolder = Object.values(localHolders)[0] || null;
    singleSlotsMap.set(slotDef.path, {
      ...slotDef,
      holderUid: maxSlots === 1 ? targetUid : (firstHolder?.uid || targetUid),
      holderName: maxSlots === 1 ? (targetName || 'Warga') : (firstHolder?.name || targetName || 'Warga'),
      holders: localHolders,
      assignedAt: nowMs,
      lastSeen: nowMs,
      vacatedAt: 0
    });
    return { ok: true };
  }

  try {
    let blockedInfo = null;
    const slotRef = fbApi.ref(fbDb, slotDef.path);
    const res = await fbApi.runTransaction(slotRef, (curr) => {
      const base = (curr && typeof curr === 'object') ? curr : {};
      const holders = { ...getSlotHoldersMap(base) };
      if (!holders[targetUid] && Object.keys(holders).length >= maxSlots) {
        if (!forceReplace) {
          const names = Object.values(holders).map((h) => h.name).join(', ');
          blockedInfo = {
            holderUid: base.holderUid || Object.keys(holders)[0] || '',
            holderName: names || base.holderName || 'Warga Lain'
          };
          return;
        }
        if (maxSlots === 1) {
          Object.keys(holders).forEach((k) => delete holders[k]);
        } else {
          const oldest = Object.values(holders).sort((a, b) => (a.assignedAt || 0) - (b.assignedAt || 0))[0];
          if (oldest) delete holders[oldest.uid];
        }
      }
      holders[targetUid] = {
        uid: targetUid,
        name: targetName || 'Warga',
        rankLevel: assignedRank,
        assignedAt: holders[targetUid]?.assignedAt || nowMs,
        lastSeen: nowMs
      };
      const firstHolder = Object.values(holders)[0] || holders[targetUid];
      return {
        ...base,
        title: slotDef.title,
        maxSlots,
        holders,
        holderUid: maxSlots === 1 ? targetUid : (base.holderUid && holders[base.holderUid] ? base.holderUid : firstHolder.uid),
        holderName: maxSlots === 1 ? (targetName || 'Warga') : (base.holderUid && holders[base.holderUid] ? holders[base.holderUid].name : firstHolder.name),
        assignedAt: Number(base.assignedAt || nowMs),
        lastSeen: nowMs,
        vacatedAt: 0
      };
    });
    if (!res.committed) {
      const snapVal = res.snapshot?.val() || blockedInfo || {};
      const snapHolders = getSlotHoldersList(snapVal);
      return {
        ok: false,
        reason: 'occupied',
        holderUid: snapVal.holderUid || '',
        holderName: snapHolders.map((h) => h.name).join(', ') || snapVal.holderName || 'Warga Lain'
      };
    }
    const saved = res.snapshot?.val() || {};
    const savedHolders = getSlotHoldersMap(saved);
    const firstSaved = Object.values(savedHolders)[0] || null;
    singleSlotsMap.set(slotDef.path, {
      ...slotDef,
      holderUid: saved.holderUid || firstSaved?.uid || targetUid,
      holderName: saved.holderName || firstSaved?.name || targetName || 'Warga',
      holders: savedHolders,
      assignedAt: Number(saved.assignedAt || nowMs),
      lastSeen: Number(saved.lastSeen || nowMs),
      vacatedAt: 0
    });
    return { ok: true };
  } catch {
    return { ok: false, reason: 'error' };
  }
}

async function releaseSingleSlot(slotDef, expectedUid = null) {
  if (!slotDef) return true;
  const nowMs = Date.now();
  const maxSlots = getSlotMaxCount(slotDef);
  const currLocal = singleSlotsMap.get(slotDef.path);
  if (currLocal) {
    const nextHolders = { ...getSlotHoldersMap(currLocal) };
    if (expectedUid) {
      delete nextHolders[expectedUid];
    } else {
      Object.keys(nextHolders).forEach((k) => delete nextHolders[k]);
    }
    const firstRem = Object.values(nextHolders)[0] || null;
    singleSlotsMap.set(slotDef.path, {
      ...slotDef,
      holders: nextHolders,
      holderUid: firstRem ? firstRem.uid : null,
      holderName: firstRem ? firstRem.name : '',
      assignedAt: firstRem ? Number(firstRem.assignedAt || 0) : 0,
      lastSeen: firstRem ? Number(firstRem.lastSeen || 0) : 0,
      vacatedAt: firstRem ? 0 : nowMs
    });
  }
  if (!isOnlineConnected || !fbApi || !fbDb) return true;
  try {
    const slotRef = fbApi.ref(fbDb, slotDef.path);
    await fbApi.runTransaction(slotRef, (curr) => {
      const base = (curr && typeof curr === 'object') ? curr : {};
      const holders = { ...getSlotHoldersMap(base) };
      if (expectedUid) {
        delete holders[expectedUid];
      } else {
        Object.keys(holders).forEach((k) => delete holders[k]);
      }
      const remaining = Object.values(holders);
      const firstRem = remaining[0] || null;
      return {
        ...base,
        title: slotDef.title,
        maxSlots,
        holders: remaining.length > 0 ? holders : null,
        holderUid: firstRem ? firstRem.uid : null,
        holderName: firstRem ? firstRem.name : '',
        assignedAt: firstRem ? Number(firstRem.assignedAt || 0) : 0,
        vacatedAt: remaining.length > 0 ? 0 : nowMs
      };
    });
    return true;
  } catch {
    return false;
  }
}

async function vacateSingleSlotByAdmin(slotPath, targetUidToRemove = null) {
  if (!isAdmin) return false;
  const slotDef = SINGLE_SLOT_BY_PATH.get(slotPath);
  const currSlot = singleSlotsMap.get(slotPath);
  if (!slotDef || !currSlot) return false;
  const holdersList = getSlotHoldersList(currSlot);
  const uidsToReset = targetUidToRemove
    ? [targetUidToRemove]
    : holdersList.map((h) => h.uid);
  const targetNames = targetUidToRemove
    ? (holdersList.find((h) => h.uid === targetUidToRemove)?.name || 'Pemegang Slot')
    : (holdersList.map((h) => h.name).join(', ') || currSlot.holderName || 'Pemegang Slot');

  await releaseSingleSlot(slotDef, targetUidToRemove);

  for (const prevUid of uidsToReset) {
    if (!prevUid) continue;
    if (prevUid === myPlayerId) {
      applyLocalMembership('warga', 0, 'Warga', true);
      syncUserProfileToFirebase(true);
    } else if (isOnlineConnected && fbApi && fbDb) {
      await fbApi.update(fbApi.ref(fbDb, `users/${prevUid}`), {
        job: 'Warga Sipil',
        activeJobId: null,
        orgId: 'warga',
        rankLevel: 0,
        rankTitle: 'Warga',
        financeAccess: false
      }).catch(() => {});
      if (onlinePlayersMap.has(prevUid)) {
        await Promise.all([
          fbApi.update(fbApi.ref(fbDb, `players/${prevUid}`), {
            job: 'Warga',
            activeJobId: null,
            orgId: 'warga',
            rankLevel: 0,
            rankTitle: 'Warga',
            financeAccess: false
          }),
          fbApi.push(fbApi.ref(fbDb, `admin_actions/${prevUid}`), {
            type: 'org_assign',
            orgId: 'warga',
            rankLevel: 0,
            rankTitle: 'Warga',
            clearJob: true,
            by: rpState.playerName,
            createdAt: Date.now()
          })
        ]).catch(() => {});
      }
    }
  }

  showToast(`Slot ${slotDef.title} (${targetNames}) dikosongkan & siap diisi ulang!`);
  if (activeModal === 'admin') renderAdminPanel();
  if (activeModal === 'org') renderOrgModal();
  if (activeModal === 'balaikota') renderBalaiKotaModal();
  if (activeModal === 'job_center') renderJobCenter();
  return true;
}

async function sendOrgAssignment(targetId, orgId, rankLevel, options = {}) {
  const safeOrg = ORG_CONFIG[orgId] ? orgId : 'warga';
  const safeLvl = safeOrg === 'warga' ? 0 : THREE.MathUtils.clamp(Math.round(Number(rankLevel) || 0), 0, 3);
  const finalOrg = safeLvl === 0 ? 'warga' : safeOrg;
  const rankTitle = getRankTitleForOrg(finalOrg, safeLvl);

  const targetName = targetId === myPlayerId
    ? rpState.playerName
    : (onlinePlayersMap.get(targetId)?.name || 'Warga');

  if (finalOrg !== 'warga' && safeLvl >= 1 && !options.allowReplaceExisting) {
    if (targetId === myPlayerId) {
      if (hasActiveEmployment() && rpState.orgId !== finalOrg) {
        const oldLabel = getCurrentHeldJobLabel() || 'Pekerja Aktif';
        showToast(`⚠️ Anda masih terdaftar sebagai ${oldLabel}. Silakan 'Mengundurkan Diri' terlebih dahulu sebelum melamar pekerjaan lain.`, true);
        return false;
      }
    } else if (isOnlineConnected && fbApi && fbDb) {
      try {
        const uSnap = await fbApi.get(fbApi.ref(fbDb, `users/${targetId}`));
        const uVal = uSnap.val() || {};
        const heldSameOrg = uVal.orgId === finalOrg && Number(uVal.rankLevel || 0) >= 1;
        const uJobStr = typeof uVal.job === 'string' ? uVal.job.trim() : '';
        const hasOtherRole = !heldSameOrg && (
          (uJobStr && uJobStr !== 'Warga Sipil' && uJobStr !== 'Pengangguran') ||
          (Number(uVal.rankLevel || 0) >= 1 && uVal.orgId && uVal.orgId !== 'warga') ||
          Boolean(uVal.activeJobId)
        );
        if (hasOtherRole) {
          const heldDesc = uJobStr || uVal.rankTitle || uVal.activeJobId || 'Pekerja Aktif';
          showToast(`⚠️ ${targetName} masih terdaftar sebagai ${heldDesc}. Kosongkan / Mengundurkan Diri dahulu.`, true);
          return false;
        }
      } catch {
        // Lanjutkan bila pembacaan sementara gagal
      }
    }
  }

  const newSlotDef = getSingleSlotDefForMembership(finalOrg, safeLvl);
  if (newSlotDef) {
    const claim = await claimSingleSlot(newSlotDef, targetId, targetName, Boolean(options.forceReplace), safeLvl);
    if (!claim.ok) {
      if (claim.reason === 'occupied') {
        showToast(`❌ Slot ${newSlotDef.title} penuh (${claim.holderName}).`, true);
      } else {
        showToast(`Gagal mengunci slot ${newSlotDef.title} di server.`, true);
      }
      return false;
    }
  }

  // Lepaskan semua slot lama jika target berpindah jabatan atau diturunkan ke warga
  const prevHeldSlots = SINGLE_SLOT_DEFS.filter((def) => {
    const st = singleSlotsMap.get(def.path);
    return entryHasHolderUid(st, targetId) && (!newSlotDef || def.path !== newSlotDef.path);
  });
  if (prevHeldSlots.length > 0) {
    await Promise.all(prevHeldSlots.map((def) => releaseSingleSlot(def, targetId)));
  }

  const clearJobFlag = Boolean(options.clearJob || finalOrg === 'warga');
  const resolvedJobId = clearJobFlag ? null : resolveAutoJobIdForOrg(finalOrg, safeLvl);

  if (targetId === myPlayerId) {
    applyLocalMembership(finalOrg, safeLvl, rankTitle, clearJobFlag);
    if (isOnlineConnected && fbApi && fbDb) {
      fbApi.update(fbApi.ref(fbDb, `users/${targetId}`), {
        job: getCurrentHeldJobLabel() || 'Warga Sipil',
        activeJobId: rpState.activeJobId || null,
        orgId: finalOrg,
        rankLevel: safeLvl,
        rankTitle
      }).catch(() => {});
    }
    return true;
  }

  if (!isOnlineConnected || !fbApi || !fbDb) return false;
  try {
    await Promise.all([
      fbApi.update(fbApi.ref(fbDb, `users/${targetId}`), {
        job: finalOrg === 'warga' ? 'Warga Sipil' : `${rankTitle} (${ORG_CONFIG[finalOrg]?.name || finalOrg})`,
        ...(clearJobFlag ? { activeJobId: null } : (resolvedJobId ? { activeJobId: resolvedJobId } : {})),
        orgId: finalOrg,
        rankLevel: safeLvl,
        rankTitle,
        ...(safeLvl === 0 || finalOrg !== 'bidang_keuangan' ? { financeAccess: false } : {})
      }),
      fbApi.update(fbApi.ref(fbDb, `players/${targetId}`), {
        ...(clearJobFlag ? { job: 'Warga', activeJobId: null } : (resolvedJobId ? { activeJobId: resolvedJobId } : {})),
        orgId: finalOrg,
        rankLevel: safeLvl,
        rankTitle
      }),
      fbApi.push(fbApi.ref(fbDb, `admin_actions/${targetId}`), {
        type: 'org_assign',
        orgId: finalOrg,
        rankLevel: safeLvl,
        rankTitle,
        clearJob: clearJobFlag,
        by: rpState.playerName,
        createdAt: Date.now()
      })
    ]);
    return true;
  } catch {
    return false;
  }
}

function getOnlinePlayersListSnapshot() {
  const list = [];
  onlinePlayersMap.forEach((pData, pid) => list.push({ id: pid, ...pData }));
  if (!onlinePlayersMap.has(myPlayerId)) {
    list.unshift({
      id: myPlayerId,
      name: rpState.playerName,
      shirtColor: rpState.shirtColor,
      job: getLocalJobLabel(),
      orgId: rpState.orgId,
      rankLevel: rpState.rankLevel,
      rankTitle: rpState.rankTitle,
      isAdmin
    });
  }
  return list;
}

function sendFinanceAccessAssignment(targetId, granted) {
  if (targetId === myPlayerId) {
    rpState.financeAccess = Boolean(granted);
    saveRpState();
    syncLocalPlayer(performance.now(), true);
    return Promise.resolve(true);
  }
  if (!isOnlineConnected || !fbApi || !fbDb) return Promise.resolve(false);
  return Promise.all([
    fbApi.update(fbApi.ref(fbDb, `players/${targetId}`), {
      financeAccess: Boolean(granted)
    }),
    fbApi.push(fbApi.ref(fbDb, `admin_actions/${targetId}`), {
      type: 'finance_access',
      granted: Boolean(granted),
      by: `${rpState.rankTitle} ${rpState.playerName}`,
      createdAt: Date.now()
    })
  ]).then(() => true).catch(() => false);
}

// Panel Organisasi & Manajemen Bawahan + Manajemen Keuangan Daerah (Tombol O)

async function performPlayerResign() {
  const oldTitle = getCurrentHeldJobLabel() || rpState.rankTitle || 'Pekerjaan';
  const oldOrgId = rpState.orgId;
  const oldRank = rpState.rankLevel;
  const oldJobId = rpState.activeJobId;

  const slotsToRelease = new Set();
  const heldDef = getSingleSlotDefForMembership(oldOrgId, oldRank);
  if (heldDef) slotsToRelease.add(heldDef);
  SINGLE_SLOT_DEFS.forEach((def) => {
    const st = singleSlotsMap.get(def.path);
    if (entryHasHolderUid(st, myPlayerId)) slotsToRelease.add(def);
  });

  if (slotsToRelease.size > 0 && myPlayerId) {
    await Promise.all([...slotsToRelease].map((def) => releaseSingleSlot(def, myPlayerId)));
  }

  // Pastikan node organizations/{oldJobId|oldOrgId} atau businesses/{oldJobId|oldOrgId} bersih bila dipegang oleh pemain
  if (isOnlineConnected && fbApi && fbDb && myPlayerId) {
    const nowMs = Date.now();
    const extraKeys = [oldJobId, oldOrgId].filter((k) => Boolean(k && k !== 'warga'));
    for (const key of extraKeys) {
      for (const prefix of ['organizations', 'businesses']) {
        try {
          const extraRef = fbApi.ref(fbDb, `${prefix}/${key}`);
          const snap = await fbApi.get(extraRef);
          const val = snap.val();
          if (val && entryHasHolderUid(val, myPlayerId)) {
            await fbApi.runTransaction(extraRef, (curr) => {
              const base = (curr && typeof curr === 'object') ? curr : {};
              const holders = { ...getSlotHoldersMap(base) };
              delete holders[myPlayerId];
              const remaining = Object.values(holders);
              const firstRem = remaining[0] || null;
              return {
                ...base,
                holders: remaining.length > 0 ? holders : null,
                holderUid: firstRem ? firstRem.uid : null,
                holderName: firstRem ? firstRem.name : '',
                assignedAt: firstRem ? Number(firstRem.assignedAt || 0) : 0,
                vacatedAt: remaining.length > 0 ? 0 : nowMs
              };
            });
          }
        } catch {
          // Abaikan
        }
      }
    }
  }

  rpState.activeJobId = null;
  rpState.onDuty = false;
  rpState.orgId = 'warga';
  rpState.rankLevel = 0;
  rpState.rankTitle = 'Warga';
  rpState.financeAccess = false;
  activeMission = null;
  activeAction = null;
  dutySalaryElapsedMs = 0;
  setLocalCarryProp('none');

  syncCurrentUserDataFromState();
  saveRpState(false);
  updateRpHud(true);
  applyTataRuangUiState();
  syncLocalPlayer(performance.now(), true);

  if (isOnlineConnected && fbApi && fbDb && myPlayerId) {
    await fbApi.update(fbApi.ref(fbDb, `users/${myPlayerId}`), {
      job: 'Warga Sipil',
      activeJobId: null,
      orgId: 'warga',
      rankLevel: 0,
      rankTitle: 'Warga',
      financeAccess: false
    }).catch(() => {});
    lastSyncedUserProfile = buildUserProfilePayload();
  }

  if (isTabOpen) refreshPlayerListUI();
  if (activeModal === 'job_menu') renderJobMenuModal();
  if (activeModal === 'settings') renderSettingsModal();
  if (activeModal === 'job_center') renderJobCenter();
  if (activeModal === 'org') renderOrgModal();
  if (activeModal === 'balaikota') renderBalaiKotaModal();
  if (activeModal === 'admin') renderAdminPanel();

  showToast(`Anda resmi mengundurkan diri dari ${oldTitle}. Status Anda kini Warga Sipil.`);
}


async function appointSelectedOrgFromAdmin(orgId) {
  if (!isAdmin) return;
  const targetId = adminLeaderTargetEl.value || myPlayerId;
  if (!ORG_CONFIG[orgId]) return;
  const rankLevel = orgId === 'warga' ? 0 : 3;
  const rankTitle = getRankTitleForOrg(orgId, rankLevel);
  const ok = await sendOrgAssignment(targetId, orgId, rankLevel, {
    clearJob: orgId === 'warga',
    allowReplaceExisting: orgId === 'warga'
  });
  if (ok) {
    const targetData = targetId === myPlayerId
      ? { name: rpState.playerName }
      : onlinePlayersMap.get(targetId);
    showToast(orgId === 'warga'
      ? `${targetData?.name || 'Warga'} di-reset ke Warga Sipil!`
      : `${targetData?.name || 'Warga'} dilantik sebagai ${rankTitle}!`);
    renderAdminPanel();
  }
}


function setLoginError(msg) {
  if (!msg) {
    loginErrorEl.textContent = '';
    loginErrorEl.classList.remove('is-visible');
    return;
  }
  loginErrorEl.textContent = msg;
  loginErrorEl.classList.add('is-visible');
}

function setLoginStatusNote(msg) {
  if (!msg) {
    loginStatusNoteEl.textContent = '';
    loginStatusNoteEl.classList.remove('is-visible');
    return;
  }
  loginStatusNoteEl.textContent = msg;
  loginStatusNoteEl.classList.add('is-visible');
}

function showLoginStep(step) {
  const isChar = step === 'char';
  loginAuthStepEl.classList.toggle('is-active', !isChar);
  loginCharStepEl.classList.toggle('is-active', isChar);
  loginSubtitleEl.textContent = isChar
    ? 'Lengkapi identitas karakter RP Anda untuk memulai petualangan di Kota Priangan Baru.'
    : 'Masuk atau daftar akun untuk menyimpan uang, pangkat, dan progres karakter secara permanen.';
}

function setAuthButtonsDisabled(disabled) {
  googleLoginBtn.disabled = disabled;
  emailLoginBtn.disabled = disabled;
  emailRegisterBtn.disabled = disabled;
  charCreateSubmitBtn.disabled = disabled;
}

function finishGameEntry() {
  sessionEnteredAt = Date.now();
  userProfileSyncTimer = 0;
  hasEnteredGame = true;
  document.body.classList.add('has-entered-game');
  pendingAuthUser = null;
  setLoginError('');
  setLoginStatusNote('');
  loginOverlayEl.classList.remove('is-open');
  if (typeof applyTouchModeUI === 'function') applyTouchModeUI();
  updateInteriorExitHudButton();
  pointerHintEl.classList.toggle('is-hidden', isMobileTouchMode || isPointerLocked);
  applyAdminUiState();
  onlinePlayersMap.set(myPlayerId, buildLocalSyncPayload());
  refreshPlayerListUI();
  updateNetworkBadge();
  updateDayNightCycle(true, player.root.position.y < -100);
  updateWalkieUI();
  updatePhoneSignalBar();
  initVoicePeerInstance();
  ensureVoiceProximityLoop();

  const roleIntro = isAdmin
    ? `Anda masuk sebagai [ADMIN] ${rpState.playerName}.${isMobileTouchMode ? ' Ketuk tombol Admin di atas atau /ann di chat.' : ' Tekan [F2] buka Panel Admin atau ketik /ann.'}`
    : `Anda masuk sebagai ${rpState.playerName}.${isMobileTouchMode ? ' Gunakan joystick kiri & geser kanan layar untuk kamera.' : ' Tekan [T] atau [Enter] untuk chat, [TAB] lihat warga.'}`;
  appendChatMessage({ type: 'sys', text: roleIntro });
  refreshBackupNpcsVisibility();
  try {
    if (localStorage.getItem(NEWBIE_GUIDE_STORAGE_KEY) !== 'dismissed') {
      openNewbieGuide();
    } else {
      updateNewbieGuideUI(true);
    }
  } catch {}
}

const charGenderGridEl = document.getElementById('char-gender-grid');
const charHairGridEl = document.getElementById('char-hair-grid');
const charHijabColorFieldEl = document.getElementById('char-hijab-color-field');
const charHijabColorGridEl = document.getElementById('char-hijab-color-grid');
const charSkinColorGridEl = document.getElementById('char-skin-color-grid');

let selectedGender = 'male';
let selectedHairStyle = 'short';
let selectedHijabColor = DEFAULT_RP_STATE.hijabColor;
let selectedSkinColor = DEFAULT_RP_STATE.skinColor;

function previewCharCreateAppearance() {
  updateCharacterAppearance(player, {
    gender: selectedGender,
    hairStyle: selectedHairStyle,
    outfitId: 'kaos',
    bottomId: 'default',
    topColor: selectedShirtColor,
    bottomColor: DEFAULT_RP_STATE.bottomColor,
    hijabColor: selectedHijabColor,
    skinColor: selectedSkinColor,
    hatType: 'none',
    glassesType: 'none',
    bagType: 'none'
  });
}

function selectShirtSwatch(hex) {
  const validHex = sanitizeHexColor(hex, DEFAULT_RP_STATE.topColor);
  selectedShirtColor = validHex;
  previewCharCreateAppearance();
  loginColorGridEl.querySelectorAll('.fabric-swatch-btn').forEach((el) => {
    el.classList.toggle('is-selected', el.dataset.color === validHex);
  });
}

function selectHijabSwatch(hex) {
  const validHex = sanitizeHexColor(hex, DEFAULT_RP_STATE.hijabColor);
  selectedHijabColor = validHex;
  previewCharCreateAppearance();
  charHijabColorGridEl.querySelectorAll('.fabric-swatch-btn').forEach((el) => {
    el.classList.toggle('is-selected', el.dataset.color === validHex);
  });
}

function selectSkinSwatch(hex) {
  const validHex = sanitizeHexColor(hex, DEFAULT_RP_STATE.skinColor);
  selectedSkinColor = validHex;
  previewCharCreateAppearance();
  if (charSkinColorGridEl) {
    charSkinColorGridEl.querySelectorAll('.fabric-swatch-btn').forEach((el) => {
      el.classList.toggle('is-selected', el.dataset.color === validHex);
    });
  }
}

function renderCharHairOptions() {
  charHairGridEl.innerHTML = '';
  const opts = selectedGender === 'female'
    ? [
        { id: 'long', label: 'Rambut Panjang' },
        { id: 'hijab', label: 'Berhijab' }
      ]
    : [{ id: 'short', label: 'Rambut Pendek' }];

  if (!opts.some((o) => o.id === selectedHairStyle)) {
    selectedHairStyle = opts[0].id;
  }

  opts.forEach((opt) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'choice-pill-btn' + (opt.id === selectedHairStyle ? ' is-selected' : '');
    btn.textContent = opt.label;
    btn.addEventListener('click', () => {
      selectedHairStyle = opt.id;
      renderCharHairOptions();
      previewCharCreateAppearance();
    });
    charHairGridEl.appendChild(btn);
  });

  charHijabColorFieldEl.style.display = (selectedGender === 'female' && selectedHairStyle === 'hijab')
    ? 'flex'
    : 'none';
}

async function applyLoadedUserProfile(uid, data, user, adminFlag, orgsSnapVal = null, bizSnapVal = null) {
  const safeName = typeof data.name === 'string' && data.name.trim()
    ? data.name.trim().slice(0, 24)
    : (user.displayName ? user.displayName.trim().slice(0, 24) : 'Warga Priangan Baru');
  const safeGender = data.gender === 'female' ? 'female' : 'male';
  const safeHairStyle = safeGender === 'male'
    ? (data.hairStyle === 'long' ? 'long' : 'short')
    : (data.hairStyle === 'hijab' ? 'hijab' : (data.hairStyle === 'short' ? 'short' : 'long'));
  const safeOutfitId = FASHION_TOPS.some((t) => t.id === data.outfitId) ? data.outfitId : 'kaos';
  const safeBottomId = FASHION_BOTTOMS.some((b) => b.id === data.bottomId) ? data.bottomId : 'default';
  const safeHatType = FASHION_HATS.some((h) => h.id === data.hatType) ? data.hatType : 'none';
  const safeTopColor = sanitizeHexColor(data.topColor || data.shirtColor, DEFAULT_RP_STATE.topColor);
  const safeBottomColor = sanitizeHexColor(data.bottomColor, DEFAULT_RP_STATE.bottomColor);
  const safeHijabColor = sanitizeHexColor(data.hijabColor, DEFAULT_RP_STATE.hijabColor);
  const safeOwnedOutfits = normalizeOwnedOutfits(data.ownedOutfits, safeOutfitId, safeBottomId, safeHatType);

  const safeOwnedVehicles = normalizeOwnedVehicles(data.ownedVehicles, data.activeVehicleId);
  const safeActiveVehicleId = safeOwnedVehicles.includes(data.activeVehicleId)
    ? data.activeVehicleId
    : (safeOwnedVehicles[0] || 'matic');

  let safeJob = data.activeJobId && JOB_MAP[data.activeJobId] ? data.activeJobId : null;
  const rawOrg = ORG_CONFIG[data.orgId] ? data.orgId : 'warga';
  let safeRank = rawOrg === 'warga'
    ? 0
    : THREE.MathUtils.clamp(Math.round(Number(data.rankLevel || 0)), 0, 3);
  let safeOrg = safeRank === 0 ? 'warga' : rawOrg;
  let safeRankTitle = safeRank === 0
    ? 'Warga'
    : (typeof data.rankTitle === 'string' && data.rankTitle.trim()
      ? data.rankTitle.trim().slice(0, 24)
      : getRankTitleForOrg(safeOrg, safeRank));

  // Sinkronisasi otomatis apabila UID terdeteksi memegang jabatan di node organizations / businesses
  const detectedSlot = findHeldSlotForUid(uid, orgsSnapVal, bizSnapVal);
  if (detectedSlot) {
    safeOrg = detectedSlot.orgId;
    safeRank = detectedSlot.rankLevel;
    safeRankTitle = detectedSlot.rankTitle;
    const autoMapped = resolveAutoJobIdForOrg(safeOrg, safeRank);
    if (autoMapped) {
      safeJob = autoMapped;
    } else if (safeJob && !JOB_MAP[safeJob]?.isFormal) {
      safeJob = null;
    }
  }

  // Verifikasi konsistensi Slot Jabatan / Usaha Terbatas saat login
  const heldDef = getSingleSlotDefForMembership(safeOrg, safeRank);
  if (heldDef && fbApi && fbDb) {
    try {
      const remoteSlotFromBulk = heldDef.kind === 'org'
        ? orgsSnapVal?.[heldDef.slotId]
        : bizSnapVal?.[heldDef.slotId];
      const slotVal = remoteSlotFromBulk || (await fbApi.get(fbApi.ref(fbDb, heldDef.path))).val() || {};
      const holders = getSlotHoldersMap(slotVal);
      const maxSlots = getSlotMaxCount(heldDef);
      const isAlreadyHolder = Boolean(holders[uid]);
      if (!isAlreadyHolder && (Object.keys(holders).length >= maxSlots || Number(slotVal.vacatedAt || 0) > 0)) {
        safeOrg = 'warga';
        safeRank = 0;
        safeRankTitle = 'Warga';
        if (safeJob && (JOB_MAP[safeJob]?.isFormal || SINGLE_SLOT_BY_JOB.has(safeJob))) safeJob = null;
      } else {
        await claimSingleSlot(heldDef, uid, safeName, false, safeRank);
        const autoMapped = resolveAutoJobIdForOrg(safeOrg, safeRank);
        if (autoMapped) safeJob = autoMapped;
      }
    } catch {
      // Lanjutkan menggunakan profil user bila pengecekan sementara gagal
    }
  } else {
    const autoMapped = resolveAutoJobIdForOrg(safeOrg, safeRank);
    if (autoMapped) safeJob = autoMapped;
  }

  // Pastikan jabatan dinas/organisasi/bisnis tidak tertinggal membawa activeJobId sampingan
  if (safeRank >= 1 && safeOrg !== 'warga') {
    const expectedJobId = resolveAutoJobIdForOrg(safeOrg, safeRank);
    if (expectedJobId) {
      safeJob = expectedJobId;
    } else if (safeJob && !JOB_MAP[safeJob]?.isFormal) {
      safeJob = null;
    }
  }

  rpState.playerName = safeName;
  rpState.gender = safeGender;
  rpState.hairStyle = safeHairStyle;
  rpState.outfitId = safeOutfitId;
  rpState.bottomId = safeBottomId;
  rpState.topColor = safeTopColor;
  rpState.shirtColor = safeTopColor;
  rpState.bottomColor = safeBottomColor;
  rpState.hijabColor = safeHijabColor;
  rpState.skinColor = sanitizeHexColor(data.skinColor, DEFAULT_RP_STATE.skinColor);
  rpState.hatType = safeHatType;
  rpState.glassesType = GLASSES_OPTIONS.some((g) => g.id === data.glassesType) ? data.glassesType : 'none';
  rpState.bagType = BAG_OPTIONS.some((b) => b.id === data.bagType) ? data.bagType : 'none';
  rpState.outfitPresets = normalizeOutfitPresets(data.outfitPresets);
  rpState.ownedOutfits = safeOwnedOutfits;
  const loadedVehMeta = VEHICLE_MAP.get(safeActiveVehicleId) || VEHICLE_CATALOG[0];
  rpState.ownedVehicles = safeOwnedVehicles;
  rpState.activeVehicleId = safeActiveVehicleId;
  rpState.vehicleType = normalizeVehicleType(data.vehicleType || loadedVehMeta.vehicleType || 'motor');
  rpState.vehicleColor = sanitizeHexColor(data.vehicleColor || data.color, loadedVehMeta.defaultColor || '#dc2626');
  rpState.rentedVehicleId = null;
  rpState.rentedVehicleUntil = 0;
  rpState.cash = Math.max(0, Math.round(Number(data.cash ?? 50000)));
  rpState.bank = Math.max(0, Math.round(Number(data.bank ?? 250000)));
  rpState.scooterCondition = THREE.MathUtils.clamp(Number(data.scooterCondition ?? 100), 0, 100);
  rpState.hp = THREE.MathUtils.clamp(Number(data.hp ?? 100), 1, 100);
  rpState.hunger = THREE.MathUtils.clamp(Number(data.hunger ?? 100), 0, 100);
  rpState.thirst = THREE.MathUtils.clamp(Number(data.thirst ?? 100), 0, 100);
  rpState.stamina = THREE.MathUtils.clamp(Number(data.stamina ?? 100), 0, 100);
  rpState.activeJobId = safeJob;
  rpState.onDuty = false;
  rpState.carryProp = 'none';
  rpState.isDowned = false;
  rpState.cuffedUntil = 0;
  dutySalaryElapsedMs = 0;
  downedElapsedSec = 0;
  activeAction = null;
  activeMission = null;
  rpState.orgId = safeOrg;
  rpState.rankLevel = safeRank;
  rpState.rankTitle = safeRankTitle;
  rpState.financeAccess = Boolean((data.financeAccess && safeOrg === 'bidang_keuangan' && safeRank >= 1) || (safeOrg === 'pemkot' && safeRank === 3));
  rpState.publicRep = Math.max(0, Math.round(Number(data.publicRep || 0)));
  rpState.streetRep = Math.max(0, Math.round(Number(data.streetRep || 0)));
  rpState.paguyubanId = typeof data.paguyubanId === 'string' ? data.paguyubanId.slice(0, 40) : '';
  rpState.paguyubanName = typeof data.paguyubanName === 'string' ? data.paguyubanName.slice(0, 32) : '';
  rpState.houseStash = normalizeInventoryArray(data.houseStash, MAX_STASH_SLOTS);
  rpState.inventory = normalizeInventoryArray(data.inventory);

  myPlayerId = uid;
  isAdmin = Boolean(adminFlag);
  isFlyMode = false;
  syncCurrentUserDataFromState();

  // Sinkronkan users/{uid}/job di Firebase secara otomatis bila tidak sesuai dengan jabatan sebenarnya
  const resolvedJobLabel = getCurrentHeldJobLabel() || 'Warga Sipil';
  const needsProfileJobRepair =
    normalizeJobString(data.job) !== resolvedJobLabel ||
    (data.orgId || 'warga') !== safeOrg ||
    Number(data.rankLevel || 0) !== safeRank ||
    (data.activeJobId || null) !== (safeJob || null);
  if (needsProfileJobRepair && fbApi && fbDb) {
    await fbApi.update(fbApi.ref(fbDb, `users/${uid}`), {
      job: resolvedJobLabel,
      activeJobId: safeJob || null,
      orgId: safeOrg,
      rankLevel: safeRank,
      rankTitle: safeRankTitle
    }).catch(() => {});
  }

  syncLocalVehicleMeshFromState();
  updateCharacterAppearance(player, rpState);
  updateCharacterCarryProp(player, 'none', false);
  updateHouseStatusVisuals();
  lastSyncedUserProfile = buildUserProfilePayload();
  saveRpState(false);
  updateRpHud(true);
  finishGameEntry();
  startRealtimeListeners();
}

async function handleAuthenticatedUser(user) {
  if (!user || !user.uid) return;
  if (hasEnteredGame && myPlayerId === user.uid) return;

  const providerId = user.providerData?.[0]?.providerId || '';
  loggedInAccountMeta = {
    email: user.email || user.displayName || 'Terverifikasi',
    provider: providerId.includes('google') ? 'Google' : 'Email & Password'
  };

  await ensureFirebaseModules();
  if (!fbApi || !fbDb) {
    throw new Error('Firebase Realtime Database belum siap.');
  }

  setLoginStatusNote('Memeriksa profil warga & hak akses...');
  const [adminSnap, userSnap, orgsSnap, bizSnap] = await Promise.all([
    fbApi.get(fbApi.ref(fbDb, `admins/${user.uid}`)).catch(() => null),
    fbApi.get(fbApi.ref(fbDb, `users/${user.uid}`)),
    fbApi.get(fbApi.ref(fbDb, 'organizations')).catch(() => null),
    fbApi.get(fbApi.ref(fbDb, 'businesses')).catch(() => null)
  ]);

  const orgsVal = (orgsSnap && orgsSnap.val()) || {};
  const bizVal = (bizSnap && bizSnap.val()) || {};
  latestRemoteOrganizationsSnapshot = orgsVal;
  latestRemoteBusinessesSnapshot = bizVal;
  SINGLE_SLOT_DEFS.forEach((def) => {
    const remoteSlot = (def.kind === 'org' ? orgsVal[def.slotId] : bizVal[def.slotId]) || {};
    const holders = getSlotHoldersMap(remoteSlot);
    const firstHolder = Object.values(holders)[0] || null;
    singleSlotsMap.set(def.path, {
      ...def,
      holderUid: remoteSlot.holderUid || firstHolder?.uid || null,
      holderName: remoteSlot.holderName || firstHolder?.name || '',
      holders,
      assignedAt: Number(remoteSlot.assignedAt || firstHolder?.assignedAt || 0),
      lastSeen: Number(remoteSlot.lastSeen || firstHolder?.lastSeen || 0),
      vacatedAt: Number(remoteSlot.vacatedAt || 0)
    });
  });

  const adminFlag = Boolean(adminSnap && adminSnap.exists() && adminSnap.val());
  setLoginStatusNote('');

  if (userSnap.exists()) {
    await applyLoadedUserProfile(user.uid, userSnap.val() || {}, user, adminFlag, orgsVal, bizVal);
  } else {
    pendingAuthUser = user;
    pendingAuthIsAdmin = adminFlag;
    const suggestedName = (user.displayName || '').trim().slice(0, 24);
    charNameInputEl.value = suggestedName;
    charAccountLabelEl.textContent = `Akun: ${user.email || user.displayName || 'Terverifikasi'}${adminFlag ? ' [ADMIN]' : ''}`;
    selectedGender = 'male';
    selectedHairStyle = 'short';
    charGenderGridEl.querySelectorAll('[data-gender]').forEach((el) => {
      el.classList.toggle('is-selected', el.dataset.gender === 'male');
    });
    renderCharHairOptions();
    selectHijabSwatch(DEFAULT_RP_STATE.hijabColor);
    selectShirtSwatch(DEFAULT_RP_STATE.topColor);
    selectSkinSwatch(DEFAULT_RP_STATE.skinColor);
    setLoginError('');
    showLoginStep('char');
    window.setTimeout(() => charNameInputEl.focus(), 20);
  }
}

function mapFirebaseAuthError(err) {
  const code = err?.code || '';
  const rawMsg = String(err?.message || '').toLowerCase();
  if (
    code === 'auth/popup-blocked' ||
    code === 'auth/popup-closed-by-user' ||
    code === 'auth/cancelled-popup-request' ||
    code === 'auth/operation-not-supported-in-this-environment' ||
    rawMsg.includes('iframe') ||
    rawMsg.includes('popup')
  ) {
    return 'Popup Google Login diblokir atau dibatasi oleh iframe preview. Gunakan form Email & Password di bawah, atau buka game ini di tab baru.';
  }
  if (code === 'auth/unauthorized-domain') {
    return 'Domain ini belum diotorisasi untuk Google Login di Firebase Console. Gunakan Email & Password atau tambahkan domain di Authorized Domains.';
  }
  if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
    return 'Email atau password tidak sesuai.';
  }
  if (code === 'auth/invalid-email') {
    return 'Format alamat email tidak valid.';
  }
  if (code === 'auth/email-already-in-use') {
    return 'Email ini sudah terdaftar. Klik "Masuk (Login)" untuk masuk ke akun Anda.';
  }
  if (code === 'auth/weak-password') {
    return 'Password terlalu lemah. Gunakan minimal 6 karakter.';
  }
  if (code === 'auth/too-many-requests') {
    return 'Terlalu banyak percobaan login. Tunggu beberapa saat lalu coba lagi.';
  }
  if (code === 'auth/operation-not-allowed') {
    return 'Metode login ini belum diaktifkan di Firebase Authentication Console.';
  }
  return `Autentikasi gagal: ${err?.message || 'Periksa koneksi internet & aturan Firebase.'}`;
}

// Form Email & Password: Masuk (Login) & Daftar Akun Baru (Register)
async function submitEmailAuth(mode) {
  if (isLoginBusy) return;
  setLoginError('');

  const email = authEmailInputEl.value.trim();
  const password = authPasswordInputEl.value;
  if (!email || !password) {
    setLoginError('Masukkan alamat Email dan Password terlebih dahulu.');
    return;
  }
  if (mode === 'register' && password.length < 6) {
    setLoginError('Password minimal 6 karakter untuk pendaftaran akun baru.');
    return;
  }
  if (!isFirebaseConfigured() || !isValidConfigValue(firebaseConfig.apiKey)) {
    setLoginError('Konfigurasi Firebase belum lengkap.');
    return;
  }

  enterFullscreen();
  isLoginBusy = true;
  setAuthButtonsDisabled(true);
  setLoginStatusNote(mode === 'register' ? 'Mendaftarkan akun baru...' : 'Memverifikasi akun...');

  try {
    await ensureFirebaseModules();
    if (!fbAuth || !fbAuthApi) throw new Error('Firebase Auth belum siap.');
    const cred = mode === 'register'
      ? await fbAuthApi.createUserWithEmailAndPassword(fbAuth, email, password)
      : await fbAuthApi.signInWithEmailAndPassword(fbAuth, email, password);
    authPasswordInputEl.value = '';
    await handleAuthenticatedUser(cred.user);
  } catch (err) {
    setLoginStatusNote('');
    setLoginError(mapFirebaseAuthError(err));
  } finally {
    isLoginBusy = false;
    setAuthButtonsDisabled(false);
  }
}

async function handleLogout(keepLoginStepMsg = '') {
  if (isSigningOut) return;
  isSigningOut = true;
  try {
    if (hasEnteredGame && myPlayerId) {
      await touchHeldSingleSlotLastSeen(true);
      await syncUserProfileToFirebase(true);
    }
    if (isDriving) toggleScooterMount();
    if (fbApi) {
      if (myPlayerRef) await fbApi.remove(myPlayerRef).catch(() => {});
      if (myVehicleRef) await fbApi.remove(myVehicleRef).catch(() => {});
    }
    if (myActionsUnsub) {
      try { myActionsUnsub(); } catch {}
      myActionsUnsub = null;
      currentActionsListeningUid = null;
    }
    if (myInventoryUnsub) {
      try { myInventoryUnsub(); } catch {}
      myInventoryUnsub = null;
      currentInventoryListeningUid = null;
    }
    if (myPmUnsub) {
      try { myPmUnsub(); } catch {}
      myPmUnsub = null;
      currentPmListeningUid = null;
    }
    if (myOfferUnsub) {
      try { myOfferUnsub(); } catch {}
      myOfferUnsub = null;
      currentOfferListeningUid = null;
    }
    if (myUserJobUnsub) {
      try { myUserJobUnsub(); } catch {}
      myUserJobUnsub = null;
      currentUserJobListeningUid = null;
    }
    if (myCashUnsub) {
      try { myCashUnsub(); } catch {}
      myCashUnsub = null;
      currentCashListeningUid = null;
    }
    cleanupVoiceChatFull();
    if (typeof cleanupRadioSystem === 'function') cleanupRadioSystem();
    currentUserData.job = 'Warga Sipil';
    currentUserData.activeJobId = null;
    currentUserData.orgId = 'warga';
    currentUserData.rankLevel = 0;
    currentUserData.rankTitle = 'Warga';
    hideOfferPopup();
    closeResignConfirmModal();
    processedActionIds.clear();
    processedOfferIds.clear();
    lastSlotHeartbeatMs = 0;
    if (fbAuth && fbAuthApi) {
      await fbAuthApi.signOut(fbAuth).catch(() => {});
    }
  } finally {
    hasEnteredGame = false;
    document.body.classList.remove('has-entered-game', 'has-active-modal', 'is-chat-typing');
    if (typeof toggleHudVisibility === 'function') toggleHudVisibility(false);
    isChatHiddenByUser = false;
    if (chatBoxEl) chatBoxEl.classList.remove('is-hidden-by-user');
    if (qbtnChatEl) qbtnChatEl.classList.remove('is-muted');
    loggedInAccountMeta = { email: '-', provider: '-' };
    isOnlineConnected = false;
    isAdmin = false;
    isFlyMode = false;
    isTataRuangMode = false;
    if (typeof resetTouchInputs === 'function') resetTouchInputs();
    pendingAuthUser = null;
    pendingAuthIsAdmin = false;
    rpState.onDuty = false;
    rpState.carryProp = 'none';
    rpState.isDowned = false;
    rpState.cuffedUntil = 0;
    dutySalaryElapsedMs = 0;
    downedElapsedSec = 0;
    activeAction = null;
    activePoliceTargetUid = null;
    if (player) updateCharacterCarryProp(player, 'none', false);
    activeMission = null;
    navGuide = null;
    myPlayerId = '';
    myPlayerRef = null;
    myVehicleRef = null;
    lastSyncedPayload = null;
    lastSyncedVehiclePayload = null;
    lastSyncedUserProfile = null;
    onlinePlayersMap.clear();
    remotePlayers.forEach((_, pid) => removeRemotePlayer(pid));
    remoteVehicles.forEach((_, pid) => removeRemoteVehicle(pid));
    renderedChatKeys.clear();
    if (chatMessagesEl) chatMessagesEl.innerHTML = '';

    closeModal();
    closeChatInput(false);
    if (document.pointerLockElement === canvas && document.exitPointerLock) {
      try { document.exitPointerLock(); } catch {}
    }
    if (pointerHintEl) pointerHintEl.classList.add('is-hidden');
    if (crosshairEl) crosshairEl.classList.remove('is-visible');
    applyAdminUiState();
    updateNetworkBadge();

    showLoginStep('auth');
    setLoginStatusNote('');
    setLoginError(keepLoginStepMsg);
    if (loginOverlayEl) loginOverlayEl.classList.add('is-open');
    isSigningOut = false;
  }
}


// Deteksi otomatis sesi login aktif saat halaman dimuat ulang
async function initFirebaseAuthSession() {
  if (!isFirebaseConfigured()) {
    setLoginError('Konfigurasi Firebase belum diisi.');
    return;
  }
  try {
    await ensureFirebaseModules();
    if (!fbAuth || !fbAuthApi) return;
    fbAuthApi.onAuthStateChanged(fbAuth, async (user) => {
      if (!user || isLoginBusy || isSigningOut || hasEnteredGame || pendingAuthUser) return;
      isLoginBusy = true;
      setAuthButtonsDisabled(true);
      try {
        await handleAuthenticatedUser(user);
      } catch (err) {
        setLoginStatusNote('');
        setLoginError(mapFirebaseAuthError(err));
      } finally {
        isLoginBusy = false;
        setAuthButtonsDisabled(false);
      }
    });
  } catch {
    // Abaikan jika SDK gagal dimuat saat offline
  }
}

function initFirebaseCore() {
  if (typeof syncCurrentUserDataFromState === "function") {
    syncCurrentUserDataFromState();
  }
  if (typeof updateCharacterAppearance === "function" && player) {
    updateCharacterAppearance(player, rpState);
  }
  selectedShirtColor = rpState.shirtColor || DEFAULT_RP_STATE.shirtColor;
  selectedSkinColor = rpState.skinColor || DEFAULT_RP_STATE.skinColor;
  selectedHijabColor = rpState.hijabColor || DEFAULT_RP_STATE.hijabColor;
  if (typeof refreshBackupNpcsVisibility === "function") {
    refreshBackupNpcsVisibility();
  }

  // Listener undangan organisasi
  if (inviteAcceptBtn) inviteAcceptBtn.addEventListener('click', async () => {
    if (!pendingOrgInvite) return;
    const inv = pendingOrgInvite;
  
    // Validasi Anti-Monopoli sebelum menerima jabatan baru
    if ((!canTakeNewJob() || hasActiveEmployment()) && rpState.orgId !== inv.orgId) {
      pendingOrgInvite = null;
      closeModal();
      showToast(getSideJobLockMessage(), true);
      return;
    }
  
    if (isOnlineConnected && fbApi && fbDb && myPlayerId) {
      try {
        const [uJobSnap, orgSnap] = await Promise.all([
          fbApi.get(fbApi.ref(fbDb, `users/${myPlayerId}/job`)),
          fbApi.get(fbApi.ref(fbDb, `organizations/${inv.orgId}`))
        ]);
        const rJob = uJobSnap.val();
        if (rpState.orgId !== inv.orgId && typeof rJob === 'string' && rJob.trim() && rJob !== 'Warga Sipil' && rJob !== 'Pengangguran') {
          pendingOrgInvite = null;
          closeModal();
          showToast(`⚠️ Anda masih terdaftar sebagai ${rJob}. Silakan 'Mengundurkan Diri' terlebih dahulu sebelum melamar pekerjaan lain.`, true);
          return;
        }
        const slotDef = getSingleSlotDefForMembership(inv.orgId, inv.rankLevel);
        const oVal = orgSnap.val();
        if (slotDef && oVal) {
          const holders = getSlotHoldersMap(oVal);
          const maxSlots = getSlotMaxCount(slotDef);
          if (!holders[myPlayerId] && Object.keys(holders).length >= maxSlots) {
            pendingOrgInvite = null;
            closeModal();
            showToast(`❌ Slot ${slotDef.title} sudah penuh (${Object.keys(holders).length}/${maxSlots}).`, true);
            return;
          }
        }
        if (slotDef) {
          await claimSingleSlot(slotDef, myPlayerId, rpState.playerName, false, inv.rankLevel);
        }
      } catch {
        // Lanjutkan bila pengecekan sementara terhambat
      }
    }
  
    pendingOrgInvite = null;
    applyLocalMembership(inv.orgId, inv.rankLevel, inv.rankTitle);
    showToast(`Selamat! Anda resmi menjabat sebagai ${rpState.rankTitle}.`);
    closeModal();
  });
  
  if (inviteRejectBtn) inviteRejectBtn.addEventListener('click', rejectPendingInvite);
  if (inviteCloseBtn) inviteCloseBtn.addEventListener('click', rejectPendingInvite);
  if (inviteModalEl) {
    inviteModalEl.addEventListener('click', (e) => {
      if (e.target === inviteModalEl) rejectPendingInvite();
    });
  }
  

  // Listener kustomisasi karakter baru
  if (charGenderGridEl) charGenderGridEl.querySelectorAll('[data-gender]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedGender = btn.dataset.gender === 'female' ? 'female' : 'male';
      selectedHairStyle = selectedGender === 'female' ? 'long' : 'short';
      charGenderGridEl.querySelectorAll('[data-gender]').forEach((el) => {
        el.classList.toggle('is-selected', el.dataset.gender === selectedGender);
      });
      renderCharHairOptions();
      previewCharCreateAppearance();
    });
  });
  
  FABRIC_COLORS.forEach((c) => {
    if (loginColorGridEl) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.color = c.hex;
      btn.className = 'fabric-swatch-btn' + (c.hex === selectedShirtColor ? ' is-selected' : '');
      btn.style.backgroundColor = c.hex;
      btn.title = c.label;
      btn.setAttribute('aria-label', c.label);
      btn.addEventListener('click', () => selectShirtSwatch(c.hex));
      loginColorGridEl.appendChild(btn);
    }
  
    if (charHijabColorGridEl) {
      const hBtn = document.createElement('button');
      hBtn.type = 'button';
      hBtn.dataset.color = c.hex;
      hBtn.className = 'fabric-swatch-btn' + (c.hex === selectedHijabColor ? ' is-selected' : '');
      hBtn.style.backgroundColor = c.hex;
      hBtn.title = `Hijab ${c.label}`;
      hBtn.setAttribute('aria-label', `Hijab ${c.label}`);
      hBtn.addEventListener('click', () => selectHijabSwatch(c.hex));
      charHijabColorGridEl.appendChild(hBtn);
    }
  });
  if (charSkinColorGridEl) {
    SKIN_TONES.forEach((tone) => {
      const sBtn = document.createElement('button');
      sBtn.type = 'button';
      sBtn.dataset.color = tone.hex;
      sBtn.className = 'fabric-swatch-btn' + (tone.hex === selectedSkinColor ? ' is-selected' : '');
      sBtn.style.backgroundColor = tone.hex;
      sBtn.title = tone.label;
      sBtn.setAttribute('aria-label', tone.label);
      sBtn.addEventListener('click', () => selectSkinSwatch(tone.hex));
      charSkinColorGridEl.appendChild(sBtn);
    });
  }
  renderCharHairOptions();
  

  // Listener login Google, Email & Register
  // Tombol Utama: Masuk dengan Akun Google
  if (googleLoginBtn) googleLoginBtn.addEventListener('click', async () => {
    if (isLoginBusy) return;
    setLoginError('');
  
    if (!isFirebaseConfigured() || !isValidConfigValue(firebaseConfig.apiKey)) {
      setLoginError('Konfigurasi Firebase belum lengkap.');
      return;
    }
  
    enterFullscreen();
    isLoginBusy = true;
    setAuthButtonsDisabled(true);
    setLoginStatusNote('Membuka jendela masuk Akun Google...');
  
    try {
      await ensureFirebaseModules();
      if (!fbAuth || !fbAuthApi) throw new Error('Firebase Auth belum siap.');
      const provider = new fbAuthApi.GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      const cred = await fbAuthApi.signInWithPopup(fbAuth, provider);
      await handleAuthenticatedUser(cred.user);
    } catch (err) {
      setLoginStatusNote('');
      setLoginError(mapFirebaseAuthError(err));
    } finally {
      isLoginBusy = false;
      setAuthButtonsDisabled(false);
    }
  });
  
  
  if (emailAuthFormEl) emailAuthFormEl.addEventListener('submit', (e) => {
    e.preventDefault();
    submitEmailAuth('login');
  });
  
  if (emailRegisterBtn) emailRegisterBtn.addEventListener('click', () => {
    submitEmailAuth('register');
  });
  
  // Pembuatan Karakter Baru (users/{uid}) untuk Pemain Baru
  if (charCreateFormEl) charCreateFormEl.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (isLoginBusy || !pendingAuthUser) return;
    setLoginError('');
  
    const enteredName = charNameInputEl ? charNameInputEl.value.trim().slice(0, 24) : '';
    if (enteredName.length < 2) {
      setLoginError('Nama Karakter RP minimal 2 huruf.');
      return;
    }
  
    enterFullscreen();
  
    isLoginBusy = true;
    setAuthButtonsDisabled(true);
    setLoginStatusNote('Menyimpan profil karakter permanen...');
  
    try {
      await ensureFirebaseModules();
      if (!fbApi || !fbDb) throw new Error('Firebase Database belum siap.');
  
      const uid = pendingAuthUser.uid;
      rpState.playerName = enteredName;
      rpState.gender = selectedGender;
      rpState.hairStyle = selectedHairStyle;
      rpState.outfitId = 'kaos';
      rpState.bottomId = 'default';
      rpState.topColor = selectedShirtColor;
      rpState.shirtColor = selectedShirtColor;
      rpState.bottomColor = DEFAULT_RP_STATE.bottomColor;
      rpState.hijabColor = selectedHijabColor;
      rpState.skinColor = selectedSkinColor;
      rpState.hatType = 'none';
      rpState.glassesType = 'none';
      rpState.bagType = 'none';
      rpState.outfitPresets = normalizeOutfitPresets(null);
      rpState.ownedOutfits = ['top:kaos', 'bot:default', 'hat:none'];
      rpState.ownedVehicles = ['matic'];
      rpState.activeVehicleId = 'matic';
      rpState.vehicleType = 'motor';
      rpState.vehicleColor = '#dc2626';
      rpState.rentedVehicleId = null;
      rpState.rentedVehicleUntil = 0;
      rpState.cash = 50000;
      rpState.bank = 250000;
      rpState.hp = 100;
      rpState.hunger = 100;
      rpState.thirst = 100;
      rpState.stamina = 100;
      rpState.publicRep = 0;
      rpState.streetRep = 0;
      rpState.paguyubanId = '';
      rpState.paguyubanName = '';
      rpState.houseStash = [];
      const detectedNewCharSlot = findHeldSlotForUid(uid);
      rpState.activeJobId = detectedNewCharSlot && FORMAL_DEPT_IDS.includes(detectedNewCharSlot.orgId) && JOB_MAP[detectedNewCharSlot.orgId]
        ? detectedNewCharSlot.orgId
        : null;
      rpState.orgId = detectedNewCharSlot ? detectedNewCharSlot.orgId : 'warga';
      rpState.rankLevel = detectedNewCharSlot ? detectedNewCharSlot.rankLevel : 0;
      rpState.rankTitle = detectedNewCharSlot ? detectedNewCharSlot.rankTitle : 'Warga';
  
      myPlayerId = uid;
      isAdmin = pendingAuthIsAdmin;
      isFlyMode = false;
      syncCurrentUserDataFromState();
      syncLocalVehicleMeshFromState();
      updateCharacterAppearance(player, rpState);
  
      const initialUserDoc = {
        ...buildUserProfilePayload(),
        createdAt: Date.now()
      };
      await fbApi.set(fbApi.ref(fbDb, `users/${uid}`), initialUserDoc);
      lastSyncedUserProfile = buildUserProfilePayload();
  
      saveRpState(false);
      updateRpHud(true);
      finishGameEntry();
      startRealtimeListeners();
    } catch (err) {
      setLoginStatusNote('');
      setLoginError(`Gagal menyimpan karakter ke server: ${err?.message || 'Periksa aturan Firebase RTDB untuk path users.'}`);
    } finally {
      isLoginBusy = false;
      setAuthButtonsDisabled(false);
    }
  });
  
  
  if (charSwitchAccountBtn) charSwitchAccountBtn.addEventListener('click', () => {
    handleLogout('');
  });
  
  

  initFirebaseAuthSession();
}

Object.defineProperties(window.Priangan, {
  db: { get: () => fbDb, set: (v) => { fbDb = v; }, configurable: true },
  auth: { get: () => fbAuth, set: (v) => { fbAuth = v; }, configurable: true },
  fbApp: { get: () => fbApp, configurable: true },
  fbApi: { get: () => fbApi, configurable: true },
  fbAuthApi: { get: () => fbAuthApi, configurable: true },
  currentUser: { get: () => pendingAuthUser || (fbAuth ? fbAuth.currentUser : null), configurable: true },
  myPlayerId: { get: () => myPlayerId, set: (v) => { myPlayerId = v; }, configurable: true },
  myPlayerRef: { get: () => myPlayerRef, configurable: true },
  myVehicleRef: { get: () => myVehicleRef, configurable: true },
  isOnlineConnected: { get: () => isOnlineConnected, configurable: true },
  hasEnteredGame: { get: () => hasEnteredGame, configurable: true },
  isAdmin: { get: () => isAdmin, configurable: true },
  isFlyMode: { get: () => isFlyMode, configurable: true },
  rpState: { get: () => rpState, set: (v) => { rpState = v; }, configurable: true },
  currentUserData: { get: () => currentUserData, configurable: true },
  cityPolicyState: { get: () => cityPolicyState, configurable: true },
  cityTreasuryBalance: { get: () => cityTreasuryBalance, configurable: true },
  onlinePlayersMap: { get: () => onlinePlayersMap, configurable: true },
  orgsMap: { get: () => orgsMap, configurable: true },
  singleSlotsMap: { get: () => singleSlotsMap, configurable: true },
  businessesMap: { get: () => businessesMap, configurable: true },
  housesMap: { get: () => housesMap, configurable: true },
  urbanPlotsMap: { get: () => urbanPlotsMap, configurable: true },
  paguyubansMap: { get: () => paguyubansMap, configurable: true }
});
Object.assign(window.Priangan, {
  initFirebaseCore,
  loadRpState,
  saveRpState,
  syncLocalPlayer,
  syncUserProfileToFirebase,
  awardJobEarnings,
  spendPlayerMoney,
  ensureFirebaseModules,
  handleLogout,
  performPlayerResign,
  rejectPendingInvite
});
