// =========================================================================
// js/network.js — Firebase Auth/RTDB Sync, PeerJS Proximity Voice & Radio HT
// =========================================================================
window.Priangan = window.Priangan || {};

// Status channel radio global (dipakai bersama oleh network.js & ui.js)
let localRadioChannel = 0; // 0 = OFF, 1..99 = aktif
let localRadioTransmitting = false;


function bindNetworkDomRefs() {
  crimeAlertBannerEl = document.getElementById('crime-alert-banner');
  crimeAlertTextEl = document.getElementById('crime-alert-text');
  crimeAlertNavBtn = document.getElementById('crime-alert-nav-btn');
  loginOverlayEl = document.getElementById('login-overlay');
  loginSubtitleEl = document.getElementById('login-subtitle');
  loginStatusNoteEl = document.getElementById('login-status-note');
  loginErrorEl = document.getElementById('login-error');
  loginAuthStepEl = document.getElementById('login-auth-step');
  loginCharStepEl = document.getElementById('login-char-step');
  googleLoginBtn = document.getElementById('google-login-btn');
  emailAuthFormEl = document.getElementById('email-auth-form');
  authEmailInputEl = document.getElementById('auth-email-input');
  authPasswordInputEl = document.getElementById('auth-password-input');
  emailLoginBtn = document.getElementById('email-login-btn');
  emailRegisterBtn = document.getElementById('email-register-btn');
  charAccountLabelEl = document.getElementById('char-account-label');
  charSwitchAccountBtn = document.getElementById('char-switch-account-btn');
  charCreateFormEl = document.getElementById('char-create-form');
  charNameInputEl = document.getElementById('char-name-input');
  charCreateSubmitBtn = document.getElementById('char-create-submit');
  loginColorGridEl = document.getElementById('login-color-grid');
  networkBadgeEl = document.getElementById('network-badge');
  annBannerEl = document.getElementById('ann-banner');
  annTitleEl = document.getElementById('ann-title');
  annTextEl = document.getElementById('ann-text');
  adminModalEl = document.getElementById('admin-modal');
  adminMoneyFormEl = document.getElementById('admin-money-form');
  adminMoneyTargetEl = document.getElementById('admin-money-target');
  adminMoneyAmountEl = document.getElementById('admin-money-amount');
  adminGiveItemFormEl = document.getElementById('admin-give-item-form');
  adminItemTargetEl = document.getElementById('admin-item-target');
  adminItemSelectEl = document.getElementById('admin-item-select');
  adminItemQtyEl = document.getElementById('admin-item-qty');
  adminHealBtn = document.getElementById('admin-heal-btn');
  adminFlyBtn = document.getElementById('admin-fly-btn');
  adminPlayerListEl = document.getElementById('admin-player-list');
  adminSlotsListEl = document.getElementById('admin-slots-list');
  flyBadgeEl = document.getElementById('fly-badge');
  chatBoxEl = document.getElementById('chat-box');
  chatMessagesEl = document.getElementById('chat-messages');
  chatChannelRowEl = document.getElementById('chat-channel-row');
  chatChIcBtn = document.getElementById('chat-ch-ic');
  chatChGlobalBtn = document.getElementById('chat-ch-global');
  chatChannelMetaEl = document.getElementById('chat-channel-meta');
  chatFormEl = document.getElementById('chat-form');
  chatInputEl = document.getElementById('chat-input');
  chatCloseBtn = document.getElementById('chat-close-btn');
  playerListOverlayEl = document.getElementById('player-list-overlay');
  playerListMetaEl = document.getElementById('player-list-meta');
  playerListBodyEl = document.getElementById('player-list-body');
  orgModalEl = document.getElementById('org-modal');
  orgModalDescEl = document.getElementById('org-modal-desc');
  orgSelfSummaryEl = document.getElementById('org-self-summary');
  orgLeaveBtn = document.getElementById('org-leave-btn');
  orgModalBodyEl = document.getElementById('org-modal-body');
  balaikotaModalEl = document.getElementById('balaikota-modal');
  bkTreasuryTextEl = document.getElementById('bk-treasury-text');
  bkTaxTextEl = document.getElementById('bk-tax-text');
  bkProgramTextEl = document.getElementById('bk-program-text');
  bkTabsEl = document.getElementById('bk-tabs');
  balaikotaModalBodyEl = document.getElementById('balaikota-modal-body');
  inviteModalEl = document.getElementById('invite-modal');
  inviteMessageTextEl = document.getElementById('invite-message-text');
  inviteAcceptBtn = document.getElementById('invite-accept-btn');
  inviteRejectBtn = document.getElementById('invite-reject-btn');
  inviteCloseBtn = document.getElementById('invite-close-btn');
  adminLeaderTargetEl = document.getElementById('admin-leader-target');
  adminAppointOrgSelectEl = document.getElementById('admin-appoint-org-select');
  adminAppointBtn = document.getElementById('admin-appoint-btn');
  charGenderGridEl = document.getElementById('char-gender-grid');
  charHairGridEl = document.getElementById('char-hair-grid');
  charHijabColorFieldEl = document.getElementById('char-hijab-color-field');
  charHijabColorGridEl = document.getElementById('char-hijab-color-grid');
  charSkinColorGridEl = document.getElementById('char-skin-color-grid');
  charFacePreviewEl = document.getElementById('char-face-preview');
  charFacePreviewTitleEl = document.getElementById('char-face-preview-title');
  charFacePreviewSubEl = document.getElementById('char-face-preview-sub');
  charRandomizeBtn = document.getElementById('char-randomize-btn');
  charHeadShapeGridEl = document.getElementById('char-head-shape-grid');
  charEyeStyleSelectEl = document.getElementById('char-eye-style-select');
  charEyeColorGridEl = document.getElementById('char-eye-color-grid');
  charBrowStyleSelectEl = document.getElementById('char-brow-style-select');
  charMouthStyleSelectEl = document.getElementById('char-mouth-style-select');
  charFacialHairFieldEl = document.getElementById('char-facial-hair-field');
  charFacialHairGridEl = document.getElementById('char-facial-hair-grid');
  charHairColorGridEl = document.getElementById('char-hair-color-grid');
  charGlassesGridEl = document.getElementById('char-glasses-grid');
}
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
const BAG_OPTIONS = [
  { id: 'none', name: 'Tanpa Tas', desc: 'Tampilan ringkas tanpa tas tambahan.' },
  { id: 'sling', name: 'Tas Selempang Harian', desc: 'Tas selempang praktis di bahu & dada.' },
  { id: 'backpack', name: 'Tas Punggung / Ransel', desc: 'Tas punggung untuk kurir, ojol, atau aktivitas harian.' }
];
const OUTFIT_PRESETS_DEFAULT = [
  { slot: 0, label: 'Santai', saved: false, outfitId: 'kaos', bottomId: 'default', hatType: 'none', topColor: '#1e3a8a', bottomColor: '#18181b', hijabColor: '#f8fafc', glassesType: 'none', bagType: 'none' },
  { slot: 1, label: 'Dinas', saved: false, outfitId: 'jas', bottomId: 'bahan', hatType: 'none', topColor: '#1e293b', bottomColor: '#111827', hijabColor: '#f8fafc', glassesType: 'square_thin', bagType: 'none' },
  { slot: 2, label: 'Komunitas', saved: false, outfitId: 'hoodie', bottomId: 'jeans', hatType: 'cap', topColor: '#0f766e', bottomColor: '#1e3a8a', hijabColor: '#f8fafc', glassesType: 'sunglasses', bagType: 'sling' }
];
const EMOTE_POSES = [
  { id: 'sit', icon: '🪑', label: 'Duduk', keyHint: '1' },
  { id: 'wave', icon: '👋', label: 'Melambai', keyHint: '2' },
  { id: 'cheer', icon: '🙌', label: 'Tepuk / Senang', keyHint: '3' },
  { id: 'none', icon: '🧍', label: 'Normal', keyHint: '4' },
  { id: 'salute', icon: '🫡', label: 'Hormat', keyHint: '' },
  { id: 'clap', icon: '👏', label: 'Tepuk Tangan', keyHint: '' }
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
      glassesType: (() => {
        const g = src.glassesType === 'casual' ? 'square_thin' : src.glassesType;
        return GLASSES_OPTIONS.some((it) => it.id === g) ? g : def.glassesType;
      })(),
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
  isCuffed: false,
  playerName: 'Asep Sunandar',
  shirtColor: '#1e3a8a',
  skinColor: '#ecc19e',
  gender: 'male',
  hairStyle: 'short_crop',
  appearance: normalizeAppearance({
    gender: 'male',
    skinTone: 'light',
    headShape: 'oval',
    eyeStyle: 0,
    eyeColor: 'dark_brown',
    browStyle: 0,
    mouthStyle: 1,
    facialHair: 'none',
    hairStyle: 'short_crop',
    hairColor: 'black',
    glasses: 'none',
    headwear: 'none'
  }),
  outfitId: 'kaos',
  bottomId: 'default',
  topColor: '#1e3a8a',
  bottomColor: '#18181b',
  shoeColor: '#1e293b',
  hijabColor: '#f8fafc',
  hatType: 'none',
  glassesType: 'none',
  bagType: 'none',
  outfitPresets: normalizeOutfitPresets(null),
  ownedOutfits: ['top:kaos', 'bot:default', 'hat:none'],
  ownedVehicles: ['matic'],
  vehicleMeta: {},
  activeVehicleId: 'matic',
  vehicleType: 'motor',
  vehicleColor: '#dc2626',
  vehiclePlate: '',
  vehicleLocked: false,
  vehicleStored: true,
  lastPos: null,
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

const DEFAULT_SPAWN_POS = { x: 0, y: 0.14, z: 18.2, rotY: Math.PI };
const LAST_POS_BACKUP_PREFIX = 'priangan_last_pos_';
let _lastSyncedLastPos = null;

function sanitizeLastPos(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const x = Number(raw.x);
  const y = Number(raw.y);
  const z = Number(raw.z);
  const rotY = Number(raw.rotY);
  if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z)) return null;
  if (y < -50 || y > 120) return null;
  const limX = (typeof dynamicWorldLimitX === 'number' && Number.isFinite(dynamicWorldLimitX)) ? dynamicWorldLimitX : 260;
  const limZ = (typeof dynamicWorldLimitZ === 'number' && Number.isFinite(dynamicWorldLimitZ)) ? dynamicWorldLimitZ : 260;
  const clampedX = Math.max(-limX, Math.min(limX, x));
  const clampedZ = Math.max(-limZ, Math.min(limZ, z));
  let safeY = y;
  if (typeof getGroundHeight === 'function') {
    const gh = Number(getGroundHeight(clampedX, clampedZ, y));
    if (Number.isFinite(gh) && safeY < gh) safeY = gh;
  }
  const safeRotY = Number.isFinite(rotY) ? rotY : DEFAULT_SPAWN_POS.rotY;
  return {
    x: Math.round(clampedX * 1000) / 1000,
    y: Math.round(safeY * 1000) / 1000,
    z: Math.round(clampedZ * 1000) / 1000,
    rotY: Math.round(safeRotY * 1000) / 1000
  };
}

function getLastPosBackupKey(uid) {
  const safeUid = typeof uid === 'string' && uid.trim() ? uid.trim() : '';
  return safeUid ? `${LAST_POS_BACKUP_PREFIX}${safeUid}` : '';
}

function saveLastPosBackup(uid, lp) {
  const safe = sanitizeLastPos(lp);
  const key = getLastPosBackupKey(uid);
  if (!safe || !key) return;
  try {
    localStorage.setItem(key, JSON.stringify({ ...safe, savedAt: Date.now() }));
  } catch {}
}

function loadLastPosBackup(uid) {
  const key = getLastPosBackupKey(uid);
  if (!key) return null;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    return sanitizeLastPos(JSON.parse(raw));
  } catch {
    return null;
  }
}

function captureCurrentLastPos() {
  if (typeof player === 'undefined' || !player || !player.root || !player.root.position) {
    return sanitizeLastPos(rpState?.lastPos);
  }
  let candidate = null;
  if (typeof currentInterior !== 'undefined' && currentInterior && currentInterior.returnPos) {
    const ret = currentInterior.returnPos;
    candidate = sanitizeLastPos({
      x: ret.x,
      y: ret.y ?? 0.14,
      z: ret.z,
      rotY: ret.rotY ?? player.root.rotation.y
    });
  } else if (player.root.position.y >= -50) {
    candidate = sanitizeLastPos({
      x: player.root.position.x,
      y: player.root.position.y,
      z: player.root.position.z,
      rotY: player.root.rotation.y
    });
  }
  if (candidate) {
    rpState.lastPos = candidate;
    if (typeof myPlayerId !== 'undefined' && myPlayerId) {
      saveLastPosBackup(myPlayerId, candidate);
    }
  }
  return candidate;
}

function syncLastPosToFirebase(force = false) {
  if (!hasEnteredGame || !myPlayerId || !fbApi || !fbDb) return Promise.resolve(false);
  const lp = captureCurrentLastPos();
  if (!lp) return Promise.resolve(false);
  if (!force && _lastSyncedLastPos) {
    const distMoved = Math.hypot(lp.x - _lastSyncedLastPos.x, lp.z - _lastSyncedLastPos.z);
    const dy = Math.abs(lp.y - _lastSyncedLastPos.y);
    const dRot = Math.abs(lp.rotY - _lastSyncedLastPos.rotY);
    if (distMoved < 0.35 && dy < 0.25 && dRot < 0.12) return Promise.resolve(true);
  }
  _lastSyncedLastPos = { ...lp };
  return fbApi.update(fbApi.ref(fbDb, `users/${myPlayerId}`), { lastPos: lp })
    .then(() => true)
    .catch(() => false);
}

function resolveSpawnPosForUser(uid, data) {
  const fromDb = sanitizeLastPos(data && data.lastPos);
  if (fromDb) return { ...fromDb, source: 'firebase' };
  const fromBackup = loadLastPosBackup(uid);
  if (fromBackup) return { ...fromBackup, source: 'local_backup' };
  return { ...DEFAULT_SPAWN_POS, source: 'default' };
}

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
    const savedApp = extractAppearanceFromEntity(parsed);
    const savedGender = savedApp.gender;
    const savedHair = savedApp.hairStyle;
    const savedOutfit = FASHION_TOPS.some((t) => t.id === parsed.outfitId) ? parsed.outfitId : 'kaos';
    const savedBottom = FASHION_BOTTOMS.some((b) => b.id === parsed.bottomId) ? parsed.bottomId : 'default';
    const savedHat = FASHION_HATS.some((h) => h.id === parsed.hatType) ? parsed.hatType : 'none';
    const savedTopColor = sanitizeHexColor(parsed.topColor || parsed.shirtColor, DEFAULT_RP_STATE.topColor);
    const savedBottomColor = sanitizeHexColor(parsed.bottomColor, DEFAULT_RP_STATE.bottomColor);
    const savedShoeColor = sanitizeHexColor(parsed.shoeColor, DEFAULT_RP_STATE.shoeColor || '#1e293b');
    const savedHijabColor = sanitizeHexColor(parsed.hijabColor, DEFAULT_RP_STATE.hijabColor);
    const savedSkinColor = (SKIN_TONE_MAP[savedApp.skinTone] && SKIN_TONE_MAP[savedApp.skinTone].hex) || DEFAULT_RP_STATE.skinColor;
    const savedGlasses = savedApp.glasses;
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
    const rawActVeh = typeof parsed.activeVehicleId === 'string' ? resolveVehicleId(parsed.activeVehicleId) : 'matic';
    const savedActiveVehicle = VEHICLE_MAP.has(rawActVeh) ? rawActVeh : 'matic';
    const savedOwnedVehicles = normalizeOwnedVehicles(parsed.ownedVehicles, savedActiveVehicle);
    const savedVehicleMeta = typeof normalizeVehicleMeta === 'function'
      ? normalizeVehicleMeta(parsed.vehicleMeta, parsed.ownedVehicles)
      : {};
    const savedVehMeta = VEHICLE_MAP.get(savedActiveVehicle) || VEHICLE_CATALOG[0];
    const savedVehicleType = normalizeVehicleType(parsed.vehicleType || savedVehMeta.vehicleType || 'motor');
    const savedVehicleColor = sanitizeHexColor(parsed.vehicleColor || savedVehicleMeta[savedActiveVehicle]?.color, savedVehMeta.defaultColor || '#dc2626');
    const savedVehiclePlate = typeof parsed.vehiclePlate === 'string' && parsed.vehiclePlate.trim()
      ? parsed.vehiclePlate.trim().slice(0, 12)
      : (savedVehicleMeta[savedActiveVehicle]?.plate || '');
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
      isCuffed: false,
      playerName: savedName,
      shirtColor: savedTopColor,
      skinColor: savedSkinColor,
      gender: savedGender,
      hairStyle: savedHair,
      appearance: savedApp,
      outfitId: savedOutfit,
      bottomId: savedBottom,
      topColor: savedTopColor,
      bottomColor: savedBottomColor,
      shoeColor: savedShoeColor,
      hijabColor: savedHijabColor,
      hatType: savedHat,
      glassesType: savedGlasses,
      bagType: savedBag,
      outfitPresets: normalizeOutfitPresets(parsed.outfitPresets),
      ownedOutfits: normalizeOwnedOutfits(parsed.ownedOutfits, savedOutfit, savedBottom, savedHat),
      ownedVehicles: savedOwnedVehicles,
      vehicleMeta: savedVehicleMeta,
      activeVehicleId: savedActiveVehicle,
      vehicleType: savedVehicleType,
      vehicleColor: savedVehicleColor,
      vehiclePlate: savedVehiclePlate,
      vehicleLocked: Boolean(parsed.vehicleLocked),
      vehicleStored: true,
      lastPos: sanitizeLastPos(parsed.lastPos),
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
  const normApp = extractAppearanceFromEntity(rpState);
  const skinHex = (SKIN_TONE_MAP[normApp.skinTone] && SKIN_TONE_MAP[normApp.skinTone].hex) || rpState.skinColor || DEFAULT_RP_STATE.skinColor;
  return {
    name: rpState.playerName,
    shirtColor: rpState.topColor,
    skinColor: skinHex,
    gender: normApp.gender,
    hairStyle: normApp.hairStyle,
    appearance: { ...normApp },
    outfitId: rpState.outfitId,
    bottomId: rpState.bottomId,
    topColor: rpState.topColor,
    bottomColor: rpState.bottomColor,
    shoeColor: sanitizeHexColor(rpState.shoeColor, DEFAULT_RP_STATE.shoeColor || '#1e293b'),
    hijabColor: rpState.hijabColor,
    hatType: rpState.hatType,
    glassesType: normApp.glasses || 'none',
    bagType: rpState.bagType || 'none',
    outfitPresets: normalizeOutfitPresets(rpState.outfitPresets),
    ownedOutfits: [...rpState.ownedOutfits],
    ownedVehicles: normalizeOwnedVehicles(rpState.ownedVehicles, rpState.activeVehicleId),
    vehicleMeta: typeof normalizeVehicleMeta === 'function' ? normalizeVehicleMeta(rpState.vehicleMeta, rpState.ownedVehicles) : (rpState.vehicleMeta || {}),
    activeVehicleId: rpState.activeVehicleId || 'matic',
    vehicleType: normalizeVehicleType(rpState.vehicleType || getActiveVehicleMeta().vehicleType || 'motor'),
    vehicleColor: sanitizeHexColor(rpState.vehicleColor, getActiveVehicleMeta().defaultColor || '#dc2626'),
    vehiclePlate: rpState.vehiclePlate || '',
    vehicleLocked: Boolean(rpState.vehicleLocked),
    vehicleStored: Boolean(rpState.vehicleStored),
    ...(sanitizeLastPos(rpState.lastPos) ? { lastPos: sanitizeLastPos(rpState.lastPos) } : {}),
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
  const skipMoneyFields = _moneyTxInFlightCount > 0;

  if (!lastSyncedUserProfile) {
    Object.assign(diff, next);
    if (skipMoneyFields) {
      delete diff.cash;
      delete diff.bank;
    }
    changedCount = Object.keys(diff).length;
  } else {
    for (const key of Object.keys(next)) {
      if (skipMoneyFields && (key === 'cash' || key === 'bank')) continue;
      const nv = next[key];
      const ov = lastSyncedUserProfile[key];
      const same = (nv && typeof nv === 'object') || (ov && typeof ov === 'object')
        ? JSON.stringify(nv) === JSON.stringify(ov)
        : nv === ov;
      if (!same) {
        diff[key] = nv;
        changedCount += 1;
      }
    }
  }

  if (changedCount === 0) return Promise.resolve(true);

  lastSyncedUserProfile = {
    ...next,
    ...(skipMoneyFields && lastSyncedUserProfile ? { cash: lastSyncedUserProfile.cash, bank: lastSyncedUserProfile.bank } : {}),
    appearance: next.appearance ? { ...next.appearance } : undefined,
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
      skinColor: (SKIN_TONE_MAP[extractAppearanceFromEntity(rpState).skinTone]?.hex) || rpState.skinColor || DEFAULT_RP_STATE.skinColor,
      gender: extractAppearanceFromEntity(rpState).gender,
      hairStyle: extractAppearanceFromEntity(rpState).hairStyle,
      appearance: extractAppearanceFromEntity(rpState),
      outfitId: rpState.outfitId,
      bottomId: rpState.bottomId,
      topColor: rpState.topColor,
      bottomColor: rpState.bottomColor,
      shoeColor: sanitizeHexColor(rpState.shoeColor, DEFAULT_RP_STATE.shoeColor || '#1e293b'),
      hijabColor: rpState.hijabColor,
      hatType: rpState.hatType,
      glassesType: extractAppearanceFromEntity(rpState).glasses || 'none',
      bagType: rpState.bagType || 'none',
      outfitPresets: normalizeOutfitPresets(rpState.outfitPresets),
      ownedOutfits: [...rpState.ownedOutfits],
      ownedVehicles: normalizeOwnedVehicles(rpState.ownedVehicles, rpState.activeVehicleId),
      vehicleMeta: typeof normalizeVehicleMeta === 'function' ? normalizeVehicleMeta(rpState.vehicleMeta, rpState.ownedVehicles) : (rpState.vehicleMeta || {}),
      activeVehicleId: rpState.activeVehicleId || 'matic',
      vehicleType: normalizeVehicleType(rpState.vehicleType || getActiveVehicleMeta().vehicleType || 'motor'),
      vehicleColor: sanitizeHexColor(rpState.vehicleColor, getActiveVehicleMeta().defaultColor || '#dc2626'),
      vehiclePlate: rpState.vehiclePlate || '',
      vehicleLocked: Boolean(rpState.vehicleLocked),
      vehicleStored: Boolean(rpState.vehicleStored),
      lastPos: sanitizeLastPos(rpState.lastPos),
      orgId: rpState.orgId,
      rankLevel: rpState.rankLevel,
      rankTitle: rpState.rankTitle,
      financeAccess: Boolean(rpState.financeAccess),
      publicRep: Math.max(0, Math.round(Number(rpState.publicRep || 0))),
      streetRep: Math.max(0, Math.round(Number(rpState.streetRep || 0))),
      paguyubanId: rpState.paguyubanId || '',
      paguyubanName: rpState.paguyubanName || '',
      cuffedUntil: 0,
      isCuffed: false,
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

let crimeAlertBannerEl = null;
let crimeAlertTextEl = null;
let crimeAlertNavBtn = null;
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
      { name: 'Papan Pengumuman Kota (Alun-Alun)', desc: 'Baca pengumuman resmi Admin Kota Priangan Baru [F]', x: 5.2, z: 16.5, colorHex: 0xf59e0b },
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
      { name: 'Showroom Dealer Otomotif', desc: 'Beli motor sport, sedan, pickup & katalog kendaraan [G]', x: 89.0, z: -8.0, colorHex: 0x0284c7 },
      { name: 'Garasi Kota Priangan', desc: 'Ambil (keluarkan) & simpan kendaraan pribadi [F]', x: 100.8, z: -8.5, colorHex: 0x0ea5e9 },
      { name: 'Papan Pengumuman Kota (Area Showroom)', desc: 'Info resmi & event terbaru dari Admin [F]', x: 98.9, z: -10.8, colorHex: 0xf59e0b },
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
    if (player && typeof updateCharacterAppearance === 'function') updateCharacterAppearance(player, rpState);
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
  if (player && typeof updateCharacterAppearance === 'function') updateCharacterAppearance(player, rpState);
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


let _moneyTxInFlightCount = 0;
let _moneyTxChain = Promise.resolve();
const _moneyTxCooldowns = new Map();

function applyCommittedBalanceLocal(account, nextValue) {
  const safeVal = Math.max(0, Math.round(Number(nextValue) || 0));
  rpState[account] = safeVal;
  if (lastSyncedUserProfile) {
    lastSyncedUserProfile[account] = safeVal;
  }
  saveRpState(false);
  if (typeof updateRpHud === 'function') updateRpHud(true);
  return safeVal;
}

function executeMoneyTransaction(opts = {}) {
  const account = opts.account === 'bank' ? 'bank' : 'cash';
  const rawDelta = Number(opts.delta);
  if (!Number.isFinite(rawDelta)) {
    return Promise.resolve({ ok: false, reason: 'invalid_amount', balance: rpState[account] });
  }
  const delta = Math.round(rawDelta);
  const allowNegative = Boolean(opts.allowNegative);
  const txKey = typeof opts.txKey === 'string' && opts.txKey ? opts.txKey : '';
  const cooldownMs = Math.max(0, Number(opts.cooldownMs || 0));
  const now = Date.now();
  if (txKey && cooldownMs > 0) {
    const readyAt = _moneyTxCooldowns.get(txKey) || 0;
    if (now < readyAt) {
      return Promise.resolve({ ok: false, reason: 'cooldown', balance: rpState[account] });
    }
    _moneyTxCooldowns.set(txKey, now + cooldownMs);
  }
  if (delta === 0) {
    return Promise.resolve({ ok: true, balance: rpState[account], delta: 0 });
  }

  const runStep = async () => {
    _moneyTxInFlightCount += 1;
    try {
      const canUseServer = Boolean(
        myPlayerId && fbApi && fbDb && typeof fbApi.runTransaction === 'function' && isRealtimeTransportConnected
      );
      if (canUseServer) {
        const ref = fbApi.ref(fbDb, `users/${myPlayerId}/${account}`);
        const txRes = await fbApi.runTransaction(ref, (curr) => {
          const base = Number.isFinite(Number(curr))
            ? Math.round(Number(curr))
            : Math.max(0, Math.round(Number(rpState[account] || 0)));
          const next = base + delta;
          if (!allowNegative && delta < 0 && next < 0) {
            return; // Abort transaction: insufficient funds on authoritative server
          }
          return allowNegative ? next : Math.max(0, next);
        });
        if (!txRes || !txRes.committed) {
          if (txRes && txRes.snapshot && Number.isFinite(Number(txRes.snapshot.val()))) {
            applyCommittedBalanceLocal(account, Number(txRes.snapshot.val()));
          }
          if (typeof opts.onRollback === 'function') opts.onRollback('insufficient_funds');
          return { ok: false, reason: 'insufficient_funds', balance: rpState[account] };
        }
        const committedVal = applyCommittedBalanceLocal(account, Number(txRes.snapshot.val()));
        if (window.PrianganAudio && typeof window.PrianganAudio.playCashSfx === 'function' && opts.silentSfx !== true && !String(opts.reason || '').endsWith('_debit')) {
          window.PrianganAudio.playCashSfx();
        }
        if (typeof opts.onCommitted === 'function') opts.onCommitted(committedVal);
        return { ok: true, balance: committedVal, delta, atomic: true };
      }

      // Offline / lokal fallback tetap tervalidasi & anti-negatif
      const currLocal = Math.max(0, Math.round(Number(rpState[account] || 0)));
      const nextLocal = currLocal + delta;
      if (!allowNegative && delta < 0 && nextLocal < 0) {
        if (typeof opts.onRollback === 'function') opts.onRollback('insufficient_funds');
        return { ok: false, reason: 'insufficient_funds', balance: currLocal };
      }
      const committedLocal = applyCommittedBalanceLocal(account, allowNegative ? nextLocal : Math.max(0, nextLocal));
      if (window.PrianganAudio && typeof window.PrianganAudio.playCashSfx === 'function' && opts.silentSfx !== true && !String(opts.reason || '').endsWith('_debit')) {
        window.PrianganAudio.playCashSfx();
      }
      if (typeof opts.onCommitted === 'function') opts.onCommitted(committedLocal);
      return { ok: true, balance: committedLocal, delta, atomic: false };
    } catch (err) {
      if (typeof opts.onRollback === 'function') opts.onRollback('error');
      return { ok: false, reason: 'error', error: err, balance: rpState[account] };
    } finally {
      _moneyTxInFlightCount = Math.max(0, _moneyTxInFlightCount - 1);
    }
  };

  const resultPromise = _moneyTxChain.then(runStep, runStep);
  _moneyTxChain = resultPromise.catch(() => {});
  return resultPromise;
}

async function transferBetweenCashAndBank(direction, amount) {
  const cleanAmt = Math.max(0, Math.round(Number(amount) || 0));
  if (cleanAmt <= 0) return { ok: false, reason: 'invalid_amount' };
  const fromAcc = direction === 'withdraw' ? 'bank' : 'cash';
  const toAcc = direction === 'withdraw' ? 'cash' : 'bank';
  const debitRes = await executeMoneyTransaction({
    account: fromAcc,
    delta: -cleanAmt,
    reason: direction === 'withdraw' ? 'atm_withdraw_debit' : 'atm_deposit_debit',
    txKey: `atm_${direction}`,
    cooldownMs: 800
  });
  if (!debitRes.ok) return debitRes;
  const creditRes = await executeMoneyTransaction({
    account: toAcc,
    delta: cleanAmt,
    reason: direction === 'withdraw' ? 'atm_withdraw_credit' : 'atm_deposit_credit'
  });
  if (!creditRes.ok) {
    // Rollback atomik jika sisi tujuan gagal
    await executeMoneyTransaction({
      account: fromAcc,
      delta: cleanAmt,
      reason: `atm_${direction}_rollback`
    });
    return { ok: false, reason: creditRes.reason || 'credit_failed' };
  }
  return { ok: true, cash: rpState.cash, bank: rpState.bank };
}

function spendPlayerMoney(amount) {
  const cost = Math.max(0, Math.round(Number(amount) || 0));
  if (cost === 0) return true;
  const total = Math.max(0, rpState.cash) + Math.max(0, rpState.bank);
  if (total < cost) return false;
  if (rpState.cash >= cost) {
    executeMoneyTransaction({ account: 'cash', delta: -cost, reason: 'spend_money_cash' });
  } else {
    const rem = cost - Math.max(0, rpState.cash);
    const cashPart = Math.max(0, rpState.cash);
    if (cashPart > 0) executeMoneyTransaction({ account: 'cash', delta: -cashPart, reason: 'spend_money_cash_split' });
    if (rem > 0) executeMoneyTransaction({ account: 'bank', delta: -rem, reason: 'spend_money_bank_split' });
  }
  return true;
}

async function buyShopItem(itemId) {
  if (!checkActionCooldown('shop_buy', 450, true)) return;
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
  const tx = await executeMoneyTransaction({
    account: 'cash',
    delta: -pricing.totalPrice,
    reason: `shop_buy:${item.id}`
  });
  if (!tx.ok) {
    showToast(`Uang tunai tidak cukup! Butuh ${formatRupiah(pricing.totalPrice)}.`, true);
    return;
  }
  const res = addItemToInventory(item.id, item.name, item.icon, item.category || 'Konsumsi', 1);
  if (!res.ok) {
    await executeMoneyTransaction({ account: 'cash', delta: pricing.totalPrice, reason: `shop_buy_refund:${item.id}` });
    showToast(`Tas Warga penuh (maksimal ${MAX_INVENTORY_SLOTS} jenis item)!`, true);
    return;
  }
  if (pricing.taxAmt > 0) {
    addOrgTreasury('pemkot', pricing.taxAmt);
  }
  saveRpState(false);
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


async function buyWarungItem(itemId, consumeNow = false) {
  if (!checkActionCooldown('warung_buy', 450, true)) return;
  const item = INVENTORY_ITEM_MAP.get(itemId);
  if (!item) return;
  const pricing = applySalesTaxPrice(item.price);
  if (rpState.cash < pricing.totalPrice) {
    showToast(`Uang tunai tidak cukup! Butuh ${formatRupiah(pricing.totalPrice)}.`, true);
    return;
  }
  if (!consumeNow) {
    rpState.inventory = normalizeInventoryArray(rpState.inventory);
    const alreadyOwned = rpState.inventory.some((it) => it.id === item.id);
    if (!alreadyOwned && rpState.inventory.length >= MAX_INVENTORY_SLOTS) {
      showToast(`Tas Warga penuh (maksimal ${MAX_INVENTORY_SLOTS} jenis item)!`, true);
      return;
    }
  }
  const tx = await executeMoneyTransaction({
    account: 'cash',
    delta: -pricing.totalPrice,
    reason: `warung_buy:${item.id}`
  });
  if (!tx.ok) {
    showToast(`Uang tunai tidak cukup! Butuh ${formatRupiah(pricing.totalPrice)}.`, true);
    return;
  }
  if (consumeNow) {
    if (Number.isFinite(item.hpDelta)) rpState.hp = THREE.MathUtils.clamp(rpState.hp + Number(item.hpDelta), 1, 100);
    if (Number.isFinite(item.hungerDelta)) rpState.hunger = THREE.MathUtils.clamp(rpState.hunger + Number(item.hungerDelta), 0, 100);
    if (Number.isFinite(item.thirstDelta)) rpState.thirst = THREE.MathUtils.clamp(rpState.thirst + Number(item.thirstDelta), 0, 100);
    if (Number.isFinite(item.staminaDelta)) rpState.stamina = THREE.MathUtils.clamp((rpState.stamina ?? 100) + Number(item.staminaDelta), 0, 100);
    if (typeof cancelLocalEmotePose === 'function') cancelLocalEmotePose(false);
    if (typeof showLocalRpEmote === 'function') showLocalRpEmote(`* Menikmati ${item.name} *`, 3200);
    showToast(`${item.icon} Menikmati ${item.name}! Energi & kondisi langsung pulih.`);
  } else {
    const res = addItemToInventory(item.id, item.name, item.icon, item.category, 1);
    if (!res.ok) {
      await executeMoneyTransaction({ account: 'cash', delta: pricing.totalPrice, reason: `warung_buy_refund:${item.id}` });
      showToast(`Tas Warga penuh (maksimal ${MAX_INVENTORY_SLOTS} jenis item)!`, true);
      return;
    }
    const taxMsg = pricing.taxAmt > 0 ? ` (termasuk Pajak ${pricing.taxRate}%: ${formatRupiah(pricing.taxAmt)})` : ' (Bebas Pajak 0%)';
    showToast(`+1 ${item.name} masuk ke Tas [B]${taxMsg}`);
  }
  if (pricing.taxAmt > 0) {
    addOrgTreasury('pemkot', pricing.taxAmt);
  }
  saveRpState(false);
  updateRpHud(true);
  if (typeof playSfxChime === 'function') playSfxChime('cash');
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
let loginOverlayEl = null;
let loginSubtitleEl = null;
let loginStatusNoteEl = null;
let loginErrorEl = null;
let loginAuthStepEl = null;
let loginCharStepEl = null;

let googleLoginBtn = null;
let emailAuthFormEl = null;
let authEmailInputEl = null;
let authPasswordInputEl = null;
let emailLoginBtn = null;
let emailRegisterBtn = null;

let charAccountLabelEl = null;
let charSwitchAccountBtn = null;
let charCreateFormEl = null;
let charNameInputEl = null;
let charCreateSubmitBtn = null;
let loginColorGridEl = null;
let networkBadgeEl = null;

let annBannerEl = null;
let annTitleEl = null;
let annTextEl = null;

let adminModalEl = null;
let adminMoneyFormEl = null;
let adminMoneyTargetEl = null;
let adminMoneyAmountEl = null;
let adminGiveItemFormEl = null;
let adminItemTargetEl = null;
let adminItemSelectEl = null;
let adminItemQtyEl = null;
let adminHealBtn = null;
let adminFlyBtn = null;
let adminPlayerListEl = null;
let adminSlotsListEl = null;
const processedActionIds = new Set();
let flyBadgeEl = null;

let chatBoxEl = null;
let chatMessagesEl = null;
let chatChannelRowEl = null;
let chatChIcBtn = null;
let chatChGlobalBtn = null;
let chatChannelMetaEl = null;
let chatFormEl = null;
let chatInputEl = null;
let chatCloseBtn = null;
let loggedInAccountMeta = { email: '-', provider: '-' };
let activeChatChannel = 'ic';
let lastGlobalChatSentAtMs = 0;
const MAX_CHAT_HISTORY_DB = 28;
const CHAT_IC_RADIUS_M = 15;
const GLOBAL_CHAT_COOLDOWN_MS = 2000;

let playerListOverlayEl = null;
let playerListMetaEl = null;
let playerListBodyEl = null;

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
let announcementsList = [];
let announcementsInitialLoaded = false;
const MAX_ANNOUNCEMENTS_LIMIT = 20;
const LAST_SEEN_ANN_STORAGE_KEY = 'priangan_last_seen_ann_id';
let announcementsEnteredAt = Date.now();
let lastSeenAnnouncementId = '';
try {
  lastSeenAnnouncementId = String(window.localStorage.getItem(LAST_SEEN_ANN_STORAGE_KEY) || '');
} catch {}

function saveLastSeenAnnouncementId(annId) {
  const cleanId = String(annId || '').trim();
  if (!cleanId) return;
  lastSeenAnnouncementId = cleanId;
  try {
    window.localStorage.setItem(LAST_SEEN_ANN_STORAGE_KEY, cleanId);
  } catch {}
}

function shouldTriggerAnnouncementPopup(entry, { isFirstLoad, seenKeys, lastSeenId, enteredAt } = {}) {
  if (!entry || !entry.id) return false;
  if (isFirstLoad) return false;
  if (seenKeys && seenKeys.has(entry.id)) return false;
  if (lastSeenId && entry.id === lastSeenId) return false;
  const createdMs = Number(entry.createdAt || 0);
  if (createdMs > 0 && Number(enteredAt || 0) > 0 && createdMs < Number(enteredAt) - 1500) {
    return false;
  }
  return true;
}

function formatAnnouncementTime(ts, includeDate = false) {
  const d = new Date(Number(ts) || Date.now());
  if (Number.isNaN(d.getTime())) return '';
  try {
    if (includeDate) {
      return d.toLocaleString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    }
    return d.toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch {
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  }
}

function normalizeAnnouncementsSnapshot(rawObj) {
  if (!rawObj || typeof rawObj !== 'object') return [];
  return Object.entries(rawObj)
    .filter(([id, val]) => Boolean(id) && val && typeof val === 'object' && String(val.text || '').trim().length > 0)
    .map(([id, val]) => ({
      id,
      title: String(val.title || '').trim().slice(0, 80),
      text: String(val.text || '').trim().slice(0, 500),
      adminName: String(val.adminName || 'Admin').trim().slice(0, 40) || 'Admin',
      adminUid: String(val.adminUid || '').trim(),
      createdAt: Number(val.createdAt || 0) || Date.now()
    }))
    .sort((a, b) => b.createdAt - a.createdAt)
    .slice(0, MAX_ANNOUNCEMENTS_LIMIT);
}

async function publishCityAnnouncement({ title = '', text = '' } = {}) {
  if (!isAdmin) {
    if (typeof showToast === 'function') showToast('Hanya Admin yang dapat mengirim pengumuman resmi.', true);
    return { ok: false, error: 'not_admin' };
  }
  const cleanTitle = String(title || '').trim().slice(0, 80);
  const cleanText = String(text || '').trim().slice(0, 500);
  if (!cleanText) {
    if (typeof showToast === 'function') showToast('Isi pengumuman tidak boleh kosong.', true);
    return { ok: false, error: 'empty_text' };
  }
  const payload = {
    ...(cleanTitle ? { title: cleanTitle } : {}),
    text: cleanText,
    adminName: (typeof rpState !== 'undefined' && rpState.playerName) ? rpState.playerName : 'Admin',
    adminUid: myPlayerId || '',
    createdAt: Date.now()
  };

  if (isOnlineConnected && fbApi && fbDb) {
    try {
      const pushed = await fbApi.push(fbApi.ref(fbDb, 'announcements'), payload);
      if (typeof showToast === 'function') showToast('Pengumuman berhasil dipublikasikan!');
      return { ok: true, id: pushed?.key || '' };
    } catch {
      if (typeof showToast === 'function') showToast('Gagal mempublikasikan pengumuman ke Firebase.', true);
      return { ok: false, error: 'firebase_error' };
    }
  }

  // Fallback lokal / offline mode
  const localId = `local_ann_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const entry = {
    id: localId,
    title: cleanTitle,
    text: cleanText,
    adminName: payload.adminName,
    adminUid: payload.adminUid,
    createdAt: payload.createdAt
  };
  announcementsList = [entry, ...announcementsList].sort((a, b) => b.createdAt - a.createdAt).slice(0, MAX_ANNOUNCEMENTS_LIMIT);
  renderedAnnKeys.add(localId);
  saveLastSeenAnnouncementId(localId);
  if (typeof showServerAnnouncement === 'function') {
    showServerAnnouncement(cleanText, entry.adminName, { title: cleanTitle, id: localId });
  }
  if (activeModal === 'noticeboard' && typeof renderNoticeboardModal === 'function') {
    renderNoticeboardModal();
  }
  if (typeof showToast === 'function') showToast('Pengumuman berhasil dipublikasikan!');
  return { ok: true, id: localId };
}

async function deleteCityAnnouncement(annId) {
  if (!isAdmin) {
    if (typeof showToast === 'function') showToast('Hanya Admin yang dapat menghapus pengumuman.', true);
    return { ok: false, error: 'not_admin' };
  }
  const cleanId = String(annId || '').trim();
  if (!cleanId) return { ok: false, error: 'invalid_id' };

  if (isOnlineConnected && fbApi && fbDb && !cleanId.startsWith('local_ann_')) {
    try {
      await fbApi.remove(fbApi.ref(fbDb, `announcements/${cleanId}`));
      if (typeof showToast === 'function') showToast('Pengumuman dihapus.');
      return { ok: true };
    } catch {
      if (typeof showToast === 'function') showToast('Gagal menghapus pengumuman dari Firebase.', true);
      return { ok: false, error: 'firebase_error' };
    }
  }

  announcementsList = announcementsList.filter((item) => item.id !== cleanId);
  renderedAnnKeys.delete(cleanId);
  if (activeModal === 'noticeboard' && typeof renderNoticeboardModal === 'function') {
    renderNoticeboardModal();
  }
  if (typeof showToast === 'function') showToast('Pengumuman dihapus.');
  return { ok: true };
}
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

let orgModalEl = null;
let orgModalDescEl = null;
let orgSelfSummaryEl = null;
let orgLeaveBtn = null;
let orgModalBodyEl = null;

let balaikotaModalEl = null;
let bkTreasuryTextEl = null;
let bkTaxTextEl = null;
let bkProgramTextEl = null;
let bkTabsEl = null;
let balaikotaModalBodyEl = null;

let inviteModalEl = null;
let inviteMessageTextEl = null;
let inviteAcceptBtn = null;
let inviteRejectBtn = null;
let inviteCloseBtn = null;
let adminLeaderTargetEl = null;
let adminAppointOrgSelectEl = null;
let adminAppointBtn = null;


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

  const totalEarn = netPay + bonus + umkmBonus;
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

  executeMoneyTransaction({
    account: 'cash',
    delta: totalEarn,
    reason: `job_earn:${rpState.activeJobId || 'misc'}`
  }).then((res) => {
    if (!res.ok) return;
    updateRpHud(true);
    if (typeof updateNewbieGuideUI === 'function') updateNewbieGuideUI();
    const bonusText = bonus > 0 ? ` + Bonus ${formatRupiah(bonus)}` : '';
    const umkmText = umkmBonus > 0 ? ` + Subsidi UMKM 25% (${formatRupiah(umkmBonus)})` : '';
    const taxText = taxAmt > 0 ? ` (Pajak ${taxRate}%: ${formatRupiah(taxAmt)})` : '';
    showToast(`${prefixLabel}! +${formatRupiah(netPay)}${bonusText}${umkmText}${taxText}${repTag}`);
  });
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
  const normApp = extractAppearanceFromEntity(rpState);
  const skinHex = (SKIN_TONE_MAP[normApp.skinTone] && SKIN_TONE_MAP[normApp.skinTone].hex) || rpState.skinColor || '#ecc19e';
  return {
    name: rpState.playerName,
    shirtColor: rpState.topColor,
    gender: normApp.gender,
    hairStyle: normApp.hairStyle,
    appearance: { ...normApp },
    outfitId: rpState.outfitId,
    bottomId: rpState.bottomId,
    topColor: rpState.topColor,
    bottomColor: rpState.bottomColor,
    shoeColor: sanitizeHexColor(rpState.shoeColor, DEFAULT_RP_STATE.shoeColor || '#1e293b'),
    hijabColor: rpState.hijabColor,
    skinColor: skinHex,
    hatType: rpState.hatType,
    glassesType: normApp.glasses || 'none',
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
    cuffedUntil: Number(rpState.cuffedUntil || 0) > Date.now() ? Number(rpState.cuffedUntil || 0) : 0,
    isCuffed: Number(rpState.cuffedUntil || 0) > Date.now(),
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
    vehiclePlate: rpState.vehiclePlate || '',
    isLocked: Boolean(rpState.vehicleLocked),
    isStored: Boolean(rpState.vehicleStored),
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
      next.isCuffed !== lastSyncedPayload.isCuffed ||
      next.voiceActive !== lastSyncedPayload.voiceActive ||
      next.voiceReady !== lastSyncedPayload.voiceReady ||
      next.isSpeaking !== lastSyncedPayload.isSpeaking ||
      next.radioChannel !== lastSyncedPayload.radioChannel ||
      next.radioTransmitting !== lastSyncedPayload.radioTransmitting ||
      next.activeVehicleId !== lastSyncedPayload.activeVehicleId ||
      next.vehicleType !== lastSyncedPayload.vehicleType ||
      next.vehicleColor !== lastSyncedPayload.vehicleColor ||
      next.isLocked !== lastSyncedPayload.isLocked ||
      next.isStored !== lastSyncedPayload.isStored ||
      next.emotePose !== lastSyncedPayload.emotePose ||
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
      next.shoeColor !== lastSyncedPayload.shoeColor ||
      next.hijabColor !== lastSyncedPayload.hijabColor ||
      next.skinColor !== lastSyncedPayload.skinColor ||
      next.hatType !== lastSyncedPayload.hatType ||
      next.glassesType !== lastSyncedPayload.glassesType ||
      JSON.stringify(next.appearance || {}) !== JSON.stringify(lastSyncedPayload.appearance || {}) ||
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

  const preloaded = window.Priangan && window.Priangan.firebaseSdk;
  const [appMod, authMod, dbMod] = (preloaded && preloaded.app && preloaded.auth && preloaded.db)
    ? [preloaded.app, preloaded.auth, preloaded.db]
    : await Promise.all([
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
  try {
    Promise.resolve(fbApi.onDisconnect(fbApi.ref(fbDb, `users/${myPlayerId}/vehicleStored`)).set(true)).catch(() => {});
  } catch {}
  if (myVehicleRef) {
    try { Promise.resolve(fbApi.onDisconnect(myVehicleRef).remove()).catch(() => {}); } catch {}
    if (!rpState.vehicleStored && scooter && scooter.root && scooter.root.visible) {
      const initialVehPayload = buildLocalVehiclePayload();
      lastSyncedVehiclePayload = initialVehPayload;
      lastVehicleSyncTimeMs = lastSyncTimeMs;
      fbApi.set(myVehicleRef, initialVehPayload).catch(() => {});
    } else {
      lastSyncedVehiclePayload = null;
      fbApi.remove(myVehicleRef).catch(() => {});
    }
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
      // Cegah replay aksi borgol lama yang tersangkut di Firebase saat pemain baru login
      const actionCreatedAt = Number(act.createdAt || 0);
      const dur = THREE.MathUtils.clamp(Math.round(Number(act.durationMs || 30000)), 5000, 60000);
      const isStaleAction = !actionCreatedAt || actionCreatedAt < (sessionEnteredAt - 3000) || (Date.now() - actionCreatedAt) > dur;
      if (isStaleAction) {
        return;
      }
      rpState.cuffedUntil = Date.now() + dur;
      rpState.isCuffed = true;
      if (isDriving) toggleScooterMount();
      updateRpHud(true);
      syncLocalPlayer(performance.now(), true);
      showToast(`Anda diborgol selama ${Math.round(dur / 1000)} detik oleh ${act.by || 'Petugas Keamanan'}!`, true);
    } else if (act.type === 'uncuff' || act.type === 'reset_status') {
      rpState.cuffedUntil = 0;
      rpState.isCuffed = false;
      if (act.type === 'reset_status') {
        rpState.hp = 100;
        rpState.hunger = 100;
        rpState.thirst = 100;
        rpState.stamina = 100;
        rpState.isDowned = false;
        downedElapsedSec = 0;
      }
      if (myPlayerId && fbApi && fbDb) {
        const cleanPlayerPatch = {
          cuffedUntil: 0,
          isCuffed: false,
          cuffed: null,
          handcuffed: null,
          isArrested: null,
          jailed: null,
          jailUntil: null,
          ...(act.type === 'reset_status' ? { isDowned: false, hp: 100 } : {}),
          updatedAt: Date.now()
        };
        fbApi.update(fbApi.ref(fbDb, `players/${myPlayerId}`), cleanPlayerPatch).catch(() => {});
        fbApi.update(fbApi.ref(fbDb, `users/${myPlayerId}`), {
          cuffedUntil: 0,
          isCuffed: false,
          cuffed: null,
          handcuffed: null,
          isArrested: null,
          jailed: null,
          jailUntil: null
        }).catch(() => {});
      }
      saveRpState(false);
      updateRpHud(true);
      syncLocalPlayer(performance.now(), true);
      showToast(act.type === 'reset_status'
        ? `Status Anda di-reset penuh & borgol dilepas oleh ${act.by || 'Admin'}!`
        : `Borgol Anda telah dilepas oleh ${act.by || 'Petugas / Admin'}!`);
    } else if (act.type === 'admin_unstuck') {
      if (isDriving && typeof toggleScooterMount === 'function') toggleScooterMount();
      const safePos = { ...DEFAULT_SPAWN_POS };
      rpState.lastPos = { ...safePos };
      _lastSyncedLastPos = { ...safePos };
      if (typeof player !== 'undefined' && player && player.root) {
        player.root.position.set(safePos.x, safePos.y, safePos.z);
        player.root.rotation.y = safePos.rotY;
        if (typeof currentFacing !== 'undefined') currentFacing = safePos.rotY;
        if (typeof cameraYaw !== 'undefined') cameraYaw = safePos.rotY + Math.PI;
        if (typeof velocityY !== 'undefined') velocityY = 0;
        if (typeof isGrounded !== 'undefined') isGrounded = true;
        if (typeof currentInterior !== 'undefined') currentInterior = null;
        if (typeof _lookAtPos !== 'undefined' && _lookAtPos && typeof _lookAtPos.set === 'function') {
          _lookAtPos.set(safePos.x, safePos.y + 1.35, safePos.z);
        }
      }
      if (myPlayerId) saveLastPosBackup(myPlayerId, safePos);
      if (typeof updateInteriorExitHudButton === 'function') updateInteriorExitHudButton();
      saveRpState(false);
      syncLastPosToFirebase(true);
      syncLocalPlayer(performance.now(), true);
      showToast(`Posisi Anda di-reset ke Alun-Alun oleh ${act.by || 'Admin'}!`);
    } else if (act.type === 'admin_heal') {
      rpState.hp = 100;
      rpState.hunger = 100;
      rpState.thirst = 100;
      rpState.stamina = 100;
      rpState.isDowned = false;
      downedElapsedSec = 0;
      saveRpState(false);
      updateRpHud(true);
      syncLocalPlayer(performance.now(), true);
      showToast(`Kondisi Anda dipulihkan ke 100% oleh ${act.by || 'Admin'}!`);
    } else if (act.type === 'admin_store_vehicle') {
      if (typeof storePersonalVehicle === 'function') {
        storePersonalVehicle({ force: true, silent: true });
      } else {
        if (isDriving && typeof toggleScooterMount === 'function') toggleScooterMount();
        rpState.vehicleStored = true;
        if (scooter && scooter.root) scooter.root.visible = false;
        saveRpState(false);
      }
      syncLocalPlayer(performance.now(), true);
      showToast(`Kendaraan aktif Anda dikembalikan ke Garasi Kota oleh ${act.by || 'Admin'}.`);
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
    } else if (act.type === 'admin_set_appearance') {
      const nextApp = normalizeAppearance(act.appearance || act, act);
      const nextSkinHex = (SKIN_TONE_MAP[nextApp.skinTone] && SKIN_TONE_MAP[nextApp.skinTone].hex) || rpState.skinColor || '#ecc19e';
      rpState.appearance = nextApp;
      rpState.gender = nextApp.gender;
      rpState.hairStyle = nextApp.hairStyle;
      rpState.glassesType = nextApp.glasses || 'none';
      rpState.skinColor = nextSkinHex;
      if (FASHION_TOPS.some((t) => t.id === act.outfitId)) rpState.outfitId = act.outfitId;
      if (FASHION_BOTTOMS.some((b) => b.id === act.bottomId)) rpState.bottomId = act.bottomId;
      if (FASHION_HATS.some((h) => h.id === act.hatType)) rpState.hatType = act.hatType;
      if (BAG_OPTIONS.some((b) => b.id === act.bagType)) rpState.bagType = act.bagType;
      if (act.topColor) {
        const tc = sanitizeHexColor(act.topColor, rpState.topColor);
        rpState.topColor = tc;
        rpState.shirtColor = tc;
      }
      if (act.bottomColor) rpState.bottomColor = sanitizeHexColor(act.bottomColor, rpState.bottomColor);
      if (act.shoeColor) rpState.shoeColor = sanitizeHexColor(act.shoeColor, rpState.shoeColor || '#1e293b');
      if (player) updateCharacterAppearance(player, rpState);
      saveRpState(true);
      syncLocalPlayer(performance.now(), true);
      showToast(`Admin ${act.by || 'Kota Priangan Baru'} memperbarui tampilan karakter Anda secara real-time.`);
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
    if (isTransferInFlight || _moneyTxInFlightCount > 0) return;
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
    // Feed Pojok Kiri Bawah kini bersifat Read-Only khusus Pengumuman Resmi Admin & info sistem.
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

  const annListQuery = fbApi.query(
    fbApi.ref(fbDb, 'announcements'),
    fbApi.limitToLast(MAX_ANNOUNCEMENTS_LIMIT)
  );
  fbApi.onValue(annListQuery, (snap) => {
    const val = snap.val() || {};
    const sorted = normalizeAnnouncementsSnapshot(val);
    announcementsList = sorted;

    const isFirstLoad = !announcementsInitialLoaded;
    announcementsInitialLoaded = true;

    const chronological = [...sorted].reverse();
    if (isFirstLoad) {
      // Saat baru masuk/login: tandai seluruh pengumuman lama sebagai sudah dilihat agar tidak meledak jadi pop-up beruntun
      chronological.forEach((entry) => renderedAnnKeys.add(entry.id));
      if (sorted.length > 0) {
        const latest = sorted[0];
        saveLastSeenAnnouncementId(latest.id);
        recordPublicCityAnnouncement(latest.title ? `${latest.title} — ${latest.text}` : latest.text, latest.adminName);
      }
    } else {
      let newestPopupEntry = null;
      chronological.forEach((entry) => {
        if (renderedAnnKeys.has(entry.id)) return;
        const canPopup = shouldTriggerAnnouncementPopup(entry, {
          isFirstLoad: false,
          seenKeys: renderedAnnKeys,
          lastSeenId: lastSeenAnnouncementId,
          enteredAt: announcementsEnteredAt
        });
        renderedAnnKeys.add(entry.id);
        if (canPopup) {
          newestPopupEntry = entry;
        } else {
          const displayText = entry.title ? `${entry.title} — ${entry.text}` : entry.text;
          recordPublicCityAnnouncement(displayText, entry.adminName);
        }
      });
      if (newestPopupEntry) {
        saveLastSeenAnnouncementId(newestPopupEntry.id);
        showServerAnnouncement(newestPopupEntry.text, newestPopupEntry.adminName, {
          title: newestPopupEntry.title,
          id: newestPopupEntry.id
        });
      } else if (sorted.length > 0) {
        saveLastSeenAnnouncementId(sorted[0].id);
      }
    }

    if (activeModal === 'noticeboard' && typeof renderNoticeboardModal === 'function') {
      renderNoticeboardModal();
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
  announcementsEnteredAt = sessionEnteredAt;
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
  // Pastikan status borgol bersih di Firebase setiap pemain baru masuk game
  if (fbApi && fbDb && myPlayerId) {
    fbApi.update(fbApi.ref(fbDb, `players/${myPlayerId}`), {
      cuffedUntil: 0,
      isCuffed: false,
      cuffed: null,
      handcuffed: null,
      isArrested: null,
      jailed: null,
      jailUntil: null,
      updatedAt: Date.now()
    }).catch(() => {});
    fbApi.update(fbApi.ref(fbDb, `users/${myPlayerId}`), {
      cuffedUntil: 0,
      isCuffed: false,
      cuffed: null,
      handcuffed: null,
      isArrested: null,
      jailed: null,
      jailUntil: null
    }).catch(() => {});
  }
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

let charGenderGridEl = null;
let charHairGridEl = null;
let charHijabColorFieldEl = null;
let charHijabColorGridEl = null;
let charSkinColorGridEl = null;
let charFacePreviewEl = null;
let charFacePreviewTitleEl = null;
let charFacePreviewSubEl = null;
let charRandomizeBtn = null;
let charHeadShapeGridEl = null;
let charEyeStyleSelectEl = null;
let charEyeColorGridEl = null;
let charBrowStyleSelectEl = null;
let charMouthStyleSelectEl = null;
let charFacialHairFieldEl = null;
let charFacialHairGridEl = null;
let charHairColorGridEl = null;
let charGlassesGridEl = null;

let charCreateAppearance = generateDeterministicAppearance('priangan_new_player');
let selectedGender = charCreateAppearance.gender;
let selectedHairStyle = charCreateAppearance.hairStyle;
let selectedHijabColor = DEFAULT_RP_STATE.hijabColor;
let selectedSkinColor = (SKIN_TONE_MAP[charCreateAppearance.skinTone] && SKIN_TONE_MAP[charCreateAppearance.skinTone].hex) || DEFAULT_RP_STATE.skinColor;

function updateCharCreateFacePreviewCanvas() {
  if (charFacePreviewEl && typeof window.Priangan?.drawFaceCanvas === 'function') {
    window.Priangan.drawFaceCanvas(charFacePreviewEl, charCreateAppearance);
  }
  if (charFacePreviewTitleEl) {
    charFacePreviewTitleEl.textContent = charCreateAppearance.gender === 'female' ? 'Wajah Perempuan' : 'Wajah Laki-laki';
  }
  if (charFacePreviewSubEl) {
    const sk = SKIN_TONE_MAP[charCreateAppearance.skinTone];
    const hs = HEAD_SHAPES.find((s) => s.id === charCreateAppearance.headShape);
    const hr = HAIR_OPTIONS.find((h) => h.id === charCreateAppearance.hairStyle);
    charFacePreviewSubEl.textContent = `${sk ? sk.label : ''} · ${hs ? hs.label : 'Oval'} · ${hr ? hr.name : ''}`;
  }
}

function previewCharCreateAppearance() {
  charCreateAppearance = normalizeAppearance(charCreateAppearance);
  selectedGender = charCreateAppearance.gender;
  selectedHairStyle = charCreateAppearance.hairStyle;
  selectedSkinColor = (SKIN_TONE_MAP[charCreateAppearance.skinTone] && SKIN_TONE_MAP[charCreateAppearance.skinTone].hex) || DEFAULT_RP_STATE.skinColor;
  updateCharCreateFacePreviewCanvas();
  updateCharacterAppearance(player, {
    appearance: charCreateAppearance,
    gender: charCreateAppearance.gender,
    hairStyle: charCreateAppearance.hairStyle,
    outfitId: 'kaos',
    bottomId: 'default',
    topColor: selectedShirtColor,
    bottomColor: DEFAULT_RP_STATE.bottomColor,
    hijabColor: selectedHijabColor,
    skinColor: selectedSkinColor,
    hatType: 'none',
    glassesType: charCreateAppearance.glasses,
    bagType: 'none'
  });
}

function selectShirtSwatch(hex) {
  const validHex = sanitizeHexColor(hex, DEFAULT_RP_STATE.topColor);
  selectedShirtColor = validHex;
  previewCharCreateAppearance();
  if (loginColorGridEl) {
    loginColorGridEl.querySelectorAll('.fabric-swatch-btn').forEach((el) => {
      el.classList.toggle('is-selected', el.dataset.color === validHex);
    });
  }
}

function selectHijabSwatch(hex) {
  const validHex = sanitizeHexColor(hex, DEFAULT_RP_STATE.hijabColor);
  selectedHijabColor = validHex;
  previewCharCreateAppearance();
  if (charHijabColorGridEl) {
    charHijabColorGridEl.querySelectorAll('.fabric-swatch-btn').forEach((el) => {
      el.classList.toggle('is-selected', el.dataset.color === validHex);
    });
  }
}

function selectSkinSwatch(hexOrId) {
  const found = SKIN_TONE_MAP[hexOrId] || SKIN_TONES.find((t) => t.hex.toLowerCase() === String(hexOrId || '').toLowerCase()) || SKIN_TONES[2];
  charCreateAppearance.skinTone = found.id;
  selectedSkinColor = found.hex;
  previewCharCreateAppearance();
  if (charSkinColorGridEl) {
    charSkinColorGridEl.querySelectorAll('.fabric-swatch-btn').forEach((el) => {
      el.classList.toggle('is-selected', el.dataset.toneId === found.id);
    });
  }
}

function populateSelectOptions(selectEl, items, activeValue) {
  if (!selectEl) return;
  selectEl.innerHTML = '';
  items.forEach((it) => {
    const opt = document.createElement('option');
    opt.value = String(it.id);
    opt.textContent = it.label;
    if (String(it.id) === String(activeValue)) opt.selected = true;
    selectEl.appendChild(opt);
  });
}

function renderCharGenderPresetControls() {
  const g = charCreateAppearance.gender === 'female' ? 'female' : 'male';
  const preset = FACE_PRESETS[g];
  if (charGenderGridEl) {
    charGenderGridEl.querySelectorAll('[data-gender]').forEach((el) => {
      el.classList.toggle('is-selected', el.dataset.gender === g);
    });
  }
  populateSelectOptions(charEyeStyleSelectEl, preset.eyeStyle, charCreateAppearance.eyeStyle);
  populateSelectOptions(charBrowStyleSelectEl, preset.browStyle, charCreateAppearance.browStyle);
  populateSelectOptions(charMouthStyleSelectEl, preset.mouthStyle, charCreateAppearance.mouthStyle);

  if (charFacialHairFieldEl) {
    charFacialHairFieldEl.style.display = g === 'male' ? 'flex' : 'none';
  }
  if (charFacialHairGridEl) {
    charFacialHairGridEl.innerHTML = '';
    if (g === 'male') {
      preset.facialHair.forEach((fh) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'choice-pill-btn' + (charCreateAppearance.facialHair === fh.id ? ' is-selected' : '');
        b.textContent = fh.label;
        b.addEventListener('click', () => {
          charCreateAppearance.facialHair = fh.id;
          renderCharGenderPresetControls();
          previewCharCreateAppearance();
        });
        charFacialHairGridEl.appendChild(b);
      });
    }
  }
}

function renderCharHairOptions() {
  if (charHairGridEl) {
    charHairGridEl.innerHTML = '';
    HAIR_OPTIONS.forEach((opt) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'choice-pill-btn' + (opt.id === charCreateAppearance.hairStyle ? ' is-selected' : '');
      btn.textContent = opt.name;
      btn.addEventListener('click', () => {
        charCreateAppearance.hairStyle = opt.id;
        selectedHairStyle = opt.id;
        renderCharHairOptions();
        previewCharCreateAppearance();
      });
      charHairGridEl.appendChild(btn);
    });
  }
  if (charHijabColorFieldEl) charHijabColorFieldEl.style.display = 'none';
}

function renderAllCharCreateControls() {
  renderCharGenderPresetControls();
  if (charSkinColorGridEl) {
    charSkinColorGridEl.innerHTML = '';
    SKIN_TONES.forEach((tone) => {
      const sBtn = document.createElement('button');
      sBtn.type = 'button';
      sBtn.dataset.toneId = tone.id;
      sBtn.dataset.color = tone.hex;
      sBtn.className = 'fabric-swatch-btn' + (charCreateAppearance.skinTone === tone.id ? ' is-selected' : '');
      sBtn.style.backgroundColor = tone.hex;
      sBtn.title = tone.label;
      sBtn.setAttribute('aria-label', tone.label);
      sBtn.addEventListener('click', () => selectSkinSwatch(tone.id));
      charSkinColorGridEl.appendChild(sBtn);
    });
  }
  if (charHeadShapeGridEl) {
    charHeadShapeGridEl.innerHTML = '';
    HEAD_SHAPES.forEach((s) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'choice-pill-btn' + (charCreateAppearance.headShape === s.id ? ' is-selected' : '');
      b.textContent = s.label;
      b.title = s.desc;
      b.addEventListener('click', () => {
        charCreateAppearance.headShape = s.id;
        renderAllCharCreateControls();
        previewCharCreateAppearance();
      });
      charHeadShapeGridEl.appendChild(b);
    });
  }
  if (charEyeColorGridEl) {
    charEyeColorGridEl.innerHTML = '';
    EYE_COLORS.forEach((ec) => {
      const sw = document.createElement('button');
      sw.type = 'button';
      sw.className = 'fabric-swatch-btn' + (charCreateAppearance.eyeColor === ec.id ? ' is-selected' : '');
      sw.style.backgroundColor = ec.hex;
      sw.title = ec.label;
      sw.setAttribute('aria-label', ec.label);
      sw.addEventListener('click', () => {
        charCreateAppearance.eyeColor = ec.id;
        renderAllCharCreateControls();
        previewCharCreateAppearance();
      });
      charEyeColorGridEl.appendChild(sw);
    });
  }
  if (charHairColorGridEl) {
    charHairColorGridEl.innerHTML = '';
    HAIR_COLORS.forEach((hc) => {
      const sw = document.createElement('button');
      sw.type = 'button';
      sw.className = 'fabric-swatch-btn' + (charCreateAppearance.hairColor === hc.id ? ' is-selected' : '');
      sw.style.backgroundColor = hc.hex;
      sw.title = hc.label;
      sw.setAttribute('aria-label', hc.label);
      sw.addEventListener('click', () => {
        charCreateAppearance.hairColor = hc.id;
        renderAllCharCreateControls();
        previewCharCreateAppearance();
      });
      charHairColorGridEl.appendChild(sw);
    });
  }
  if (charGlassesGridEl) {
    charGlassesGridEl.innerHTML = '';
    GLASSES_OPTIONS.forEach((gl) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'choice-pill-btn' + (charCreateAppearance.glasses === gl.id ? ' is-selected' : '');
      b.textContent = gl.name;
      b.addEventListener('click', () => {
        charCreateAppearance.glasses = gl.id;
        renderAllCharCreateControls();
        previewCharCreateAppearance();
      });
      charGlassesGridEl.appendChild(b);
    });
  }
  renderCharHairOptions();
  updateCharCreateFacePreviewCanvas();
}

async function applyLoadedUserProfile(uid, data, user, adminFlag, orgsSnapVal = null, bizSnapVal = null) {
  const safeName = typeof data.name === 'string' && data.name.trim()
    ? data.name.trim().slice(0, 24)
    : (user.displayName ? user.displayName.trim().slice(0, 24) : 'Warga Priangan Baru');
  const safeAppearance = extractAppearanceFromEntity(data);
  const safeGender = safeAppearance.gender;
  const safeHairStyle = safeAppearance.hairStyle;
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
  rpState.appearance = safeAppearance;
  rpState.gender = safeGender;
  rpState.hairStyle = safeHairStyle;
  rpState.outfitId = safeOutfitId;
  rpState.bottomId = safeBottomId;
  rpState.topColor = safeTopColor;
  rpState.shirtColor = safeTopColor;
  rpState.bottomColor = safeBottomColor;
  rpState.shoeColor = sanitizeHexColor(data.shoeColor, DEFAULT_RP_STATE.shoeColor || '#1e293b');
  rpState.hijabColor = safeHijabColor;
  rpState.skinColor = (SKIN_TONE_MAP[safeAppearance.skinTone] && SKIN_TONE_MAP[safeAppearance.skinTone].hex) || sanitizeHexColor(data.skinColor, DEFAULT_RP_STATE.skinColor);
  rpState.hatType = safeHatType;
  rpState.glassesType = safeAppearance.glasses || 'none';
  rpState.bagType = BAG_OPTIONS.some((b) => b.id === data.bagType) ? data.bagType : 'none';
  rpState.outfitPresets = normalizeOutfitPresets(data.outfitPresets);
  rpState.ownedOutfits = safeOwnedOutfits;
  const loadedVehMeta = VEHICLE_MAP.get(safeActiveVehicleId) || VEHICLE_CATALOG[0];
  rpState.ownedVehicles = safeOwnedVehicles;
  rpState.vehicleMeta = typeof normalizeVehicleMeta === 'function' ? normalizeVehicleMeta(data.vehicleMeta, data.ownedVehicles) : {};
  rpState.activeVehicleId = safeActiveVehicleId;
  rpState.vehicleType = normalizeVehicleType(data.vehicleType || loadedVehMeta.vehicleType || 'motor');
  rpState.vehicleColor = sanitizeHexColor(data.vehicleColor || data.color || rpState.vehicleMeta[safeActiveVehicleId]?.color, loadedVehMeta.defaultColor || '#dc2626');
  rpState.vehiclePlate = typeof data.vehiclePlate === 'string' && data.vehiclePlate.trim()
    ? data.vehiclePlate.trim().slice(0, 12)
    : (rpState.vehicleMeta[safeActiveVehicleId]?.plate || '');
  rpState.vehicleLocked = Boolean(data.vehicleLocked);
  rpState.vehicleStored = true;
  rpState.rentedVehicleId = null;
  rpState.rentedVehicleUntil = 0;
  const resolvedSpawn = resolveSpawnPosForUser(uid, data);
  rpState.lastPos = { x: resolvedSpawn.x, y: resolvedSpawn.y, z: resolvedSpawn.z, rotY: resolvedSpawn.rotY };
  _lastSyncedLastPos = { ...rpState.lastPos };
  if (typeof player !== 'undefined' && player && player.root) {
    player.root.position.set(resolvedSpawn.x, resolvedSpawn.y, resolvedSpawn.z);
    player.root.rotation.y = resolvedSpawn.rotY;
    if (typeof currentFacing !== 'undefined') currentFacing = resolvedSpawn.rotY;
    if (typeof cameraYaw !== 'undefined') cameraYaw = resolvedSpawn.rotY + Math.PI;
    if (typeof velocityY !== 'undefined') velocityY = 0;
    if (typeof isGrounded !== 'undefined') isGrounded = true;
    if (typeof currentInterior !== 'undefined') currentInterior = null;
    if (typeof _lookAtPos !== 'undefined' && _lookAtPos && typeof _lookAtPos.set === 'function') {
      _lookAtPos.set(resolvedSpawn.x, resolvedSpawn.y + 1.35, resolvedSpawn.z);
    }
  }
  saveLastPosBackup(uid, rpState.lastPos);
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
  rpState.isCuffed = false;
  delete rpState.cuffed;
  delete rpState.handcuffed;
  delete rpState.isArrested;
  delete rpState.jailed;
  delete rpState.jailUntil;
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
    charCreateAppearance = generateDeterministicAppearance(user.uid);
    selectedGender = charCreateAppearance.gender;
    selectedHairStyle = charCreateAppearance.hairStyle;
    selectedSkinColor = (SKIN_TONE_MAP[charCreateAppearance.skinTone] && SKIN_TONE_MAP[charCreateAppearance.skinTone].hex) || DEFAULT_RP_STATE.skinColor;
    renderAllCharCreateControls();
    selectShirtSwatch(DEFAULT_RP_STATE.topColor);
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
      captureCurrentLastPos();
      rpState.vehicleStored = true;
      rpState.onDuty = false;
      rpState.carryProp = 'none';
      if (typeof activeMission !== 'undefined') activeMission = null;
      if (typeof activeAction !== 'undefined') activeAction = null;
      if (typeof cancelLocalEmotePose === 'function') cancelLocalEmotePose(false);
      if (typeof worldProgSprite !== 'undefined' && worldProgSprite) worldProgSprite.visible = false;
      if (typeof activeWaypointGroup !== 'undefined' && activeWaypointGroup) activeWaypointGroup.visible = false;
      if (typeof medicEmergencyBeacon !== 'undefined' && medicEmergencyBeacon) medicEmergencyBeacon.visible = false;
      if (typeof navBannerEl !== 'undefined' && navBannerEl) navBannerEl.classList.remove('is-visible');
      if (typeof interactPromptEl !== 'undefined' && interactPromptEl) interactPromptEl.classList.remove('is-visible');
      if (isDriving) toggleScooterMount();
      if (typeof scooter !== 'undefined' && scooter && scooter.root) {
        scooter.root.visible = false;
      }
      saveRpState(false);
      await touchHeldSingleSlotLastSeen(true);
      await syncUserProfileToFirebase(true);
      await syncLastPosToFirebase(true);
    } else if (isDriving) {
      toggleScooterMount();
    }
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
    rpState.isCuffed = false;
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
  bindNetworkDomRefs();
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
  

  // Listener kustomisasi karakter baru (Mega Preset)
  if (charGenderGridEl) charGenderGridEl.querySelectorAll('[data-gender]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextGender = btn.dataset.gender === 'female' ? 'female' : 'male';
      if (charCreateAppearance.gender === nextGender) return;
      // Refresh fitur wajah sesuai gender tanpa mereset rambut, warna rambut, kulit, bentuk kepala, mata warna, & kacamata
      charCreateAppearance = normalizeAppearance({
        ...charCreateAppearance,
        gender: nextGender,
        eyeStyle: 0,
        browStyle: 0,
        mouthStyle: 0,
        facialHair: 'none'
      });
      selectedGender = nextGender;
      renderCharGenderPresetControls();
      previewCharCreateAppearance();
    });
  });

  if (charEyeStyleSelectEl) charEyeStyleSelectEl.addEventListener('change', () => {
    charCreateAppearance.eyeStyle = Number(charEyeStyleSelectEl.value || 0);
    previewCharCreateAppearance();
  });
  if (charBrowStyleSelectEl) charBrowStyleSelectEl.addEventListener('change', () => {
    charCreateAppearance.browStyle = Number(charBrowStyleSelectEl.value || 0);
    previewCharCreateAppearance();
  });
  if (charMouthStyleSelectEl) charMouthStyleSelectEl.addEventListener('change', () => {
    charCreateAppearance.mouthStyle = Number(charMouthStyleSelectEl.value || 0);
    previewCharCreateAppearance();
  });
  if (charRandomizeBtn) charRandomizeBtn.addEventListener('click', () => {
    charCreateAppearance = generateRandomAppearance(charCreateAppearance.gender, false, charCreateAppearance);
    renderAllCharCreateControls();
    previewCharCreateAppearance();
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
  renderAllCharCreateControls();
  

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
      const finalApp = normalizeAppearance(charCreateAppearance);
      const finalSkinHex = (SKIN_TONE_MAP[finalApp.skinTone] && SKIN_TONE_MAP[finalApp.skinTone].hex) || DEFAULT_RP_STATE.skinColor;
      rpState.playerName = enteredName;
      rpState.appearance = finalApp;
      rpState.gender = finalApp.gender;
      rpState.hairStyle = finalApp.hairStyle;
      rpState.outfitId = 'kaos';
      rpState.bottomId = 'default';
      rpState.topColor = selectedShirtColor;
      rpState.shirtColor = selectedShirtColor;
      rpState.bottomColor = DEFAULT_RP_STATE.bottomColor;
      rpState.hijabColor = selectedHijabColor;
      rpState.skinColor = finalSkinHex;
      rpState.hatType = 'none';
      rpState.glassesType = finalApp.glasses || 'none';
      rpState.bagType = 'none';
      rpState.outfitPresets = normalizeOutfitPresets(null);
      rpState.ownedOutfits = ['top:kaos', 'bot:default', 'hat:none'];
      rpState.ownedVehicles = ['matic'];
      rpState.vehicleMeta = {};
      rpState.activeVehicleId = 'matic';
      rpState.vehicleType = 'motor';
      rpState.vehicleColor = '#dc2626';
      rpState.vehiclePlate = '';
      rpState.vehicleLocked = false;
      rpState.vehicleStored = true;
      rpState.lastPos = null;
      _lastSyncedLastPos = null;
      if (typeof player !== 'undefined' && player && player.root) {
        player.root.position.set(DEFAULT_SPAWN_POS.x, DEFAULT_SPAWN_POS.y, DEFAULT_SPAWN_POS.z);
        player.root.rotation.y = DEFAULT_SPAWN_POS.rotY;
        if (typeof currentFacing !== 'undefined') currentFacing = DEFAULT_SPAWN_POS.rotY;
        if (typeof cameraYaw !== 'undefined') cameraYaw = DEFAULT_SPAWN_POS.rotY + Math.PI;
        if (typeof velocityY !== 'undefined') velocityY = 0;
        if (typeof isGrounded !== 'undefined') isGrounded = true;
        if (typeof _lookAtPos !== 'undefined' && _lookAtPos && typeof _lookAtPos.set === 'function') {
          _lookAtPos.set(DEFAULT_SPAWN_POS.x, DEFAULT_SPAWN_POS.y + 1.35, DEFAULT_SPAWN_POS.z);
        }
      }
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
  paguyubansMap: { get: () => paguyubansMap, configurable: true },
  announcementsList: { get: () => announcementsList, configurable: true },
  lastSeenAnnouncementId: { get: () => lastSeenAnnouncementId, configurable: true }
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
  rejectPendingInvite,
  publishCityAnnouncement,
  deleteCityAnnouncement,
  formatAnnouncementTime,
  shouldTriggerAnnouncementPopup
});


// =========================================================================
// 7A-QUIN. PROXIMITY VOICE CHAT (PEERJS + SILENT STREAM + REPLACETRACK)
// =========================================================================
const VOICE_CONNECT_RADIUS_M = 25;
const VOICE_DISCONNECT_RADIUS_M = 28;
const VOICE_PEER_PREFIX = 'priangan-';
const VOICE_RTC_CONFIG = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' }
  ]
};

let localVoiceEnabled = false;
let localVoiceReady = false;
let localVoiceStream = null;
let localVoiceTrack = null;
let silentVoiceStream = null;
let silentVoiceTrack = null;
let silentOscillatorNode = null;
let silentGainNode = null;
let voicePeerInstance = null;
let voicePeerOpening = false;
let voicePermissionDenied = false;
let voicePermissionPending = false;
let voiceAudioCtx = null;
let voiceSourceNode = null;
let voiceAnalyser = null;
let voiceFreqData = null;
let voiceAudioUnlocked = false;
let voiceAutoplayBlocked = false;
let localIsSpeaking = false;
let localSpeakingHoldUntilMs = 0;
let lastVoiceAnalyzeMs = 0;
let voiceProximityIntervalId = null;
let voiceKeyDownAtMs = 0;
let voiceWasOffOnKeyDown = false;
const voicePeers = new Map();
const activeCalls = {};
const remoteUserVoiceReadyCache = new Map(); // uid -> { ready: boolean, checkedAt: number }
const voiceCallFailedAtMap = new Map(); // uid -> timestamp ms

function getCurrentVoiceUid() {
  return (fbAuth && fbAuth.currentUser && fbAuth.currentUser.uid) || myPlayerId || '';
}

function createSilentStream() {
  if (silentVoiceStream && silentVoiceTrack && silentVoiceTrack.readyState === 'live') {
    return silentVoiceStream;
  }
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!voiceAudioCtx || voiceAudioCtx.state === 'closed') {
      voiceAudioCtx = new AudioCtx();
    }
    const osc = voiceAudioCtx.createOscillator();
    const gain = voiceAudioCtx.createGain();
    gain.gain.value = 0;
    const dst = voiceAudioCtx.createMediaStreamDestination();
    osc.connect(gain);
    gain.connect(dst);
    osc.start();
    silentOscillatorNode = osc;
    silentGainNode = gain;
    silentVoiceStream = dst.stream;
    silentVoiceTrack = dst.stream.getAudioTracks()[0] || null;
    return silentVoiceStream;
  } catch {
    return null;
  }
}

function getSilentAudioTrack() {
  const s = createSilentStream();
  return (s && s.getAudioTracks()[0]) || silentVoiceTrack || null;
}

function getOutgoingVoiceStream() {
  if (localVoiceEnabled && localVoiceStream && localVoiceTrack && localVoiceTrack.readyState === 'live') {
    return localVoiceStream;
  }
  return createSilentStream();
}

async function replaceActiveCallsAudioTrack(newTrack) {
  if (!newTrack) return;
  const calls = Object.values(activeCalls);
  for (let i = 0; i < calls.length; i++) {
    const call = calls[i];
    const pc = call && call.peerConnection;
    if (!pc || typeof pc.getSenders !== 'function') continue;
    const senders = pc.getSenders();
    const audioSender =
      senders.find((s) => s && s.track && s.track.kind === 'audio') ||
      senders.find((s) => s && !s.track) ||
      null;
    if (audioSender && typeof audioSender.replaceTrack === 'function') {
      try {
        await audioSender.replaceTrack(newTrack);
      } catch {}
    }
  }
}

function computeVoiceProximityVolume(dist) {
  if (!Number.isFinite(dist)) return 0.85;
  if (dist >= VOICE_DISCONNECT_RADIUS_M) return 0;
  return Math.max(0.12, Math.min(1.0, 1 - dist / VOICE_DISCONNECT_RADIUS_M));
}

function setFirebaseUserVoiceReady(uid, isReady) {
  if (!fbApi || !fbDb || !uid) return;
  try {
    const userRef = fbApi.ref(fbDb, `users/${uid}`);
    Promise.resolve(fbApi.update(userRef, { voiceReady: Boolean(isReady) })).catch(() => {});
    if (isReady && typeof fbApi.onDisconnect === 'function') {
      Promise.resolve(fbApi.onDisconnect(fbApi.ref(fbDb, `users/${uid}/voiceReady`)).set(false)).catch(() => {});
    }
  } catch {}
}

function getNearestVoicePeerConnState() {
  if (voicePeers.size === 0) {
    if (voicePeerOpening && localVoiceEnabled) return 'connecting';
    return null;
  }
  let bestConnected = false;
  let bestConnecting = false;
  let bestFailed = false;
  let closestDist = Infinity;
  let closestState = null;

  voicePeers.forEach((peer, pid) => {
    const st = peer.connState || 'connecting';
    const entry = remotePlayers.get(pid);
    let dist = Infinity;
    if (entry && player && player.root) {
      dist = Math.hypot(
        player.root.position.x - entry.rig.root.position.x,
        player.root.position.z - entry.rig.root.position.z
      );
    }
    if (st === 'connected') bestConnected = true;
    else if (st === 'connecting' || st === 'new' || st === 'disconnected') bestConnecting = true;
    else if (st === 'failed') bestFailed = true;

    if (dist < closestDist) {
      closestDist = dist;
      closestState = st;
    }
  });

  if (bestConnected) return 'connected';
  if (bestConnecting) return 'connecting';
  if (bestFailed) return 'failed';
  return closestState || null;
}

function updateVoiceWebRtcStatusUI() {
  const connState = getNearestVoicePeerConnState();
  let statusText = '';
  let statusCls = '';

  if (connState === 'connected') {
    statusText = 'Suara Tersambung ✅';
    statusCls = 'is-connected';
  } else if (connState === 'connecting' || connState === 'new' || connState === 'disconnected') {
    statusText = 'Menghubungkan...';
    statusCls = 'is-connecting';
  } else if (connState === 'failed') {
    statusText = 'Gagal NAT / Jaringan ❌';
    statusCls = 'is-failed';
  }

  if (hudVoiceStatusChipEl) {
    hudVoiceStatusChipEl.classList.remove('is-visible', 'is-connecting', 'is-connected', 'is-failed');
    if (statusText) {
      hudVoiceStatusChipEl.textContent = statusText;
      hudVoiceStatusChipEl.classList.add('is-visible', statusCls);
    } else {
      hudVoiceStatusChipEl.textContent = '';
    }
  }

  if (hudVoiceDrawerStatusEl) {
    hudVoiceDrawerStatusEl.classList.remove('is-visible', 'is-connecting', 'is-connected', 'is-failed');
    if (statusText) {
      hudVoiceDrawerStatusEl.textContent = `Voice: ${statusText}`;
      hudVoiceDrawerStatusEl.classList.add('is-visible', statusCls);
    } else if (localVoiceReady) {
      hudVoiceDrawerStatusEl.textContent = localVoiceEnabled
        ? `Mic On · Radius < ${VOICE_CONNECT_RADIUS_M}m`
        : `Siaga Terima Suara (< ${VOICE_CONNECT_RADIUS_M}m)`;
      hudVoiceDrawerStatusEl.classList.add('is-visible', 'is-connected');
    } else if (voicePeerOpening) {
      hudVoiceDrawerStatusEl.textContent = 'Menghubungkan PeerJS...';
      hudVoiceDrawerStatusEl.classList.add('is-visible', 'is-connecting');
    } else {
      hudVoiceDrawerStatusEl.textContent = '';
    }
  }

  if (hudAudioUnlockBtnEl) {
    const shouldShowUnlock = !voiceAudioUnlocked || voiceAutoplayBlocked;
    hudAudioUnlockBtnEl.classList.toggle('is-visible', shouldShowUnlock);
  }
}

function updateVoiceHudButton() {
  if (qbtnVoiceEl) {
    qbtnVoiceEl.classList.remove('is-mic-on', 'is-speaking', 'is-denied');
    if (voicePermissionPending) {
      qbtnVoiceEl.textContent = '⏳ Izin Mic...';
      qbtnVoiceEl.setAttribute('aria-pressed', 'false');
    } else if (localVoiceEnabled) {
      qbtnVoiceEl.setAttribute('aria-pressed', 'true');
      qbtnVoiceEl.classList.add('is-mic-on');
      if (localIsSpeaking) {
        qbtnVoiceEl.classList.add('is-speaking');
        qbtnVoiceEl.textContent = '🔊 Bicara';
      } else {
        qbtnVoiceEl.textContent = '🎙️ Mic On';
      }
    } else {
      qbtnVoiceEl.setAttribute('aria-pressed', 'false');
      if (voicePermissionDenied) qbtnVoiceEl.classList.add('is-denied');
      qbtnVoiceEl.textContent = '🔇 Mic Off';
    }
  }
  if (hudMenuToggleEl) {
    hudMenuToggleEl.classList.toggle('is-mic-live', Boolean(localVoiceEnabled));
    hudMenuToggleEl.textContent = localVoiceEnabled
      ? (localIsSpeaking ? '☰ Menu · 🔊' : '☰ Menu · 🎙️')
      : '☰ Menu';
  }
  updateVoiceWebRtcStatusUI();
}
async function unlockRemoteVoiceAudio(fromExplicitButton = false) {
  let allPlayed = true;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (AudioCtx) {
      if (!voiceAudioCtx || voiceAudioCtx.state === 'closed') {
        voiceAudioCtx = new AudioCtx();
      }
      if (voiceAudioCtx.state === 'suspended') {
        await voiceAudioCtx.resume().catch(() => {});
      }
      if (voiceAudioCtx.state === 'running') {
        const buf = voiceAudioCtx.createBuffer(1, 1, 22050);
        const src = voiceAudioCtx.createBufferSource();
        src.buffer = buf;
        src.connect(voiceAudioCtx.destination);
        src.start(0);
      }
    }
  } catch {}

  const playPromises = [];
  voicePeers.forEach((peer, pid) => {
    if (peer.audioEl && peer.audioEl.srcObject) {
      peer.audioEl.autoplay = true;
      peer.audioEl.playsInline = true;
      peer.audioEl.muted = false;
      const entry = remotePlayers.get(pid);
      if (entry && player && player.root) {
        const d = Math.hypot(
          player.root.position.x - entry.rig.root.position.x,
          player.root.position.z - entry.rig.root.position.z
        );
        peer.audioEl.volume = computeVoiceProximityVolume(d);
      } else {
        peer.audioEl.volume = 1.0;
      }
      const p = peer.audioEl.play().catch((err) => {
        if (err && (err.name === 'NotAllowedError' || err.name === 'AbortError')) {
          allPlayed = false;
        }
      });
      playPromises.push(p);
    }
  });
  if (playPromises.length > 0) {
    await Promise.all(playPromises);
  }

  if (allPlayed) {
    voiceAudioUnlocked = true;
    voiceAutoplayBlocked = false;
  } else {
    voiceAutoplayBlocked = true;
  }
  updateVoiceWebRtcStatusUI();
  if (fromExplicitButton && allPlayed) {
    showToast(`🔊 Audio warga aktif! Anda dapat mendengar suara warga (< ${VOICE_CONNECT_RADIUS_M}m).`);
  }
}

function handleFirstGameAudioGesture() {
  if (!hasEnteredGame) return;
  if (!voiceAudioUnlocked || voiceAutoplayBlocked) {
    unlockRemoteVoiceAudio(false);
  }
}
function initVoiceAnalyser(stream) {
  try {
    if (voiceSourceNode) {
      try { voiceSourceNode.disconnect(); } catch {}
      voiceSourceNode = null;
    }
    if (voiceAnalyser) {
      try { voiceAnalyser.disconnect(); } catch {}
      voiceAnalyser = null;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!voiceAudioCtx || voiceAudioCtx.state === 'closed') {
      voiceAudioCtx = new AudioCtx();
    }
    if (voiceAudioCtx.state === 'suspended') {
      voiceAudioCtx.resume().catch(() => {});
    }
    voiceSourceNode = voiceAudioCtx.createMediaStreamSource(stream);
    voiceAnalyser = voiceAudioCtx.createAnalyser();
    voiceAnalyser.fftSize = 256;
    voiceAnalyser.smoothingTimeConstant = 0.5;
    voiceSourceNode.connect(voiceAnalyser);
    voiceFreqData = new Uint8Array(voiceAnalyser.frequencyBinCount);
  } catch {
    voiceAnalyser = null;
    voiceFreqData = null;
  }
}

function sampleLocalVoiceSpeaking(nowMs) {
  if (!localVoiceEnabled || !voiceAnalyser || !voiceFreqData) {
    if (localIsSpeaking) {
      localIsSpeaking = false;
      localSpeakingHoldUntilMs = 0;
      updateVoiceHudButton();
      syncLocalPlayer(nowMs, true);
    }
    return;
  }
  if (nowMs - lastVoiceAnalyzeMs < 100) return;
  lastVoiceAnalyzeMs = nowMs;

  voiceAnalyser.getByteTimeDomainData(voiceFreqData);
  let peak = 0;
  let sum = 0;
  for (let i = 0; i < voiceFreqData.length; i++) {
    const dev = Math.abs(voiceFreqData[i] - 128);
    if (dev > peak) peak = dev;
    sum += dev;
  }
  const avg = voiceFreqData.length > 0 ? sum / voiceFreqData.length : 0;
  if (peak >= 8 || avg >= 2.2) {
    localSpeakingHoldUntilMs = Date.now() + 450;
  }
  const nextSpeaking = Date.now() < localSpeakingHoldUntilMs;
  if (nextSpeaking !== localIsSpeaking) {
    localIsSpeaking = nextSpeaking;
    updateVoiceHudButton();
    syncLocalPlayer(nowMs, true);
  }
}

function closeVoicePeer(peerId) {
  const peer = voicePeers.get(peerId);
  delete activeCalls[peerId];
  if (peer) {
    voicePeers.delete(peerId);
    if (peer.call) {
      try {
        peer.call.off('stream', peer.onStream);
        peer.call.off('close', peer.onClose);
        peer.call.off('error', peer.onError);
        peer.call.close();
      } catch {}
    }
    if (peer.pc && peer.onPcConnChange) {
      try {
        peer.pc.removeEventListener('connectionstatechange', peer.onPcConnChange);
      } catch {}
    }
    if (peer.audioEl) {
      try {
        peer.audioEl.pause();
        peer.audioEl.srcObject = null;
        if (peer.audioEl.parentNode) peer.audioEl.parentNode.removeChild(peer.audioEl);
      } catch {}
      peer.audioEl = null;
    }
  }
  updateVoiceWebRtcStatusUI();
}

function closeAllVoiceCalls() {
  Array.from(voicePeers.keys()).forEach((pid) => closeVoicePeer(pid));
}

function bindPeerJsCallHandlers(peerUid, call) {
  const peerEntry = {
    peerId: peerUid,
    call,
    pc: call.peerConnection || null,
    audioEl: null,
    connState: 'connecting',
    hasStream: false,
    createdAt: Date.now(),
    onStream: null,
    onClose: null,
    onError: null,
    onPcConnChange: null
  };
  voicePeers.set(peerUid, peerEntry);
  activeCalls[peerUid] = call;

  peerEntry.onStream = (remoteStream) => {
    if (voicePeers.get(peerUid) !== peerEntry) return;
    peerEntry.hasStream = true;
    peerEntry.connState = 'connected';
    voiceCallFailedAtMap.delete(peerUid);

    if (!peerEntry.audioEl) {
      const audio = document.createElement('audio');
      audio.autoplay = true;
      audio.playsInline = true;
      audio.muted = false;
      audio.style.display = 'none';
      audio.setAttribute('data-voice-peer', peerUid);
      document.body.appendChild(audio);
      peerEntry.audioEl = audio;
    } else {
      peerEntry.audioEl.autoplay = true;
      peerEntry.audioEl.playsInline = true;
      peerEntry.audioEl.muted = false;
    }
    peerEntry.audioEl.srcObject = remoteStream;

    const entry = remotePlayers.get(peerUid);
    if (entry && player && player.root) {
      const d = Math.hypot(
        player.root.position.x - entry.rig.root.position.x,
        player.root.position.z - entry.rig.root.position.z
      );
      peerEntry.audioEl.volume = computeVoiceProximityVolume(d);
    } else {
      peerEntry.audioEl.volume = 1.0;
    }

    if (voiceAudioCtx && voiceAudioCtx.state === 'suspended') {
      voiceAudioCtx.resume().catch(() => {});
    }
    peerEntry.audioEl.play().then(() => {
      voiceAudioUnlocked = true;
      voiceAutoplayBlocked = false;
      updateVoiceWebRtcStatusUI();
    }).catch((err) => {
      if (err && (err.name === 'NotAllowedError' || err.name === 'AbortError')) {
        voiceAutoplayBlocked = true;
      }
      updateVoiceWebRtcStatusUI();
    });

    updateVoiceWebRtcStatusUI();
  };

  peerEntry.onClose = () => {
    if (voicePeers.get(peerUid) !== peerEntry) return;
    closeVoicePeer(peerUid);
  };

  peerEntry.onError = () => {
    if (voicePeers.get(peerUid) !== peerEntry) return;
    peerEntry.connState = 'failed';
    voiceCallFailedAtMap.set(peerUid, Date.now());
    updateVoiceWebRtcStatusUI();
  };

  peerEntry.onPcConnChange = () => {
    if (voicePeers.get(peerUid) !== peerEntry || !peerEntry.pc) return;
    const st = peerEntry.pc.connectionState;
    if (st === 'connected') {
      peerEntry.connState = 'connected';
      voiceCallFailedAtMap.delete(peerUid);
    } else if (st === 'failed') {
      peerEntry.connState = 'failed';
      voiceCallFailedAtMap.set(peerUid, Date.now());
    } else if (st === 'closed') {
      closeVoicePeer(peerUid);
      return;
    } else if (!peerEntry.hasStream) {
      peerEntry.connState = 'connecting';
    }
    updateVoiceWebRtcStatusUI();
  };

  call.on('stream', peerEntry.onStream);
  call.on('close', peerEntry.onClose);
  call.on('error', peerEntry.onError);

  if (call.peerConnection) {
    peerEntry.pc = call.peerConnection;
    peerEntry.pc.addEventListener('connectionstatechange', peerEntry.onPcConnChange);
  }

  updateVoiceWebRtcStatusUI();
  return peerEntry;
}

function initVoicePeerInstance() {
  const uid = getCurrentVoiceUid();
  if (!uid || !hasEnteredGame) return null;

  // Siapkan silent audio stream sejak awal agar selalu siaga menerima suara meski mic off
  createSilentStream();

  if (voicePeerInstance && !voicePeerInstance.destroyed) {
    if (voicePeerInstance.open) {
      localVoiceReady = true;
      setFirebaseUserVoiceReady(uid, true);
      syncLocalPlayer(performance.now(), true);
    }
    return voicePeerInstance;
  }

  const PeerCtor = window.Peer;
  if (typeof PeerCtor !== 'function') {
    showToast('🎤 Library PeerJS gagal dimuat. Periksa koneksi internet Anda.', true);
    return null;
  }

  voicePeerOpening = true;
  updateVoiceWebRtcStatusUI();

  let peer = null;
  try {
    peer = new PeerCtor(VOICE_PEER_PREFIX + uid, {
      config: VOICE_RTC_CONFIG
    });
  } catch {
    voicePeerOpening = false;
    voicePeerInstance = null;
    updateVoiceWebRtcStatusUI();
    return null;
  }
  voicePeerInstance = peer;

  peer.on('open', () => {
    if (voicePeerInstance !== peer) return;
    voicePeerOpening = false;
    localVoiceReady = true;
    setFirebaseUserVoiceReady(uid, true);
    syncLocalPlayer(performance.now(), true);
    updateVoiceWebRtcStatusUI();
    evaluateVoiceProximity();
  });

  peer.on('call', (call) => {
    if (voicePeerInstance !== peer) {
      try { call.close(); } catch {}
      return;
    }
    const callerUid = String(call.peer || '').replace(/^priangan-/, '');
    if (!hasEnteredGame || !callerUid || callerUid === uid) {
      try { call.close(); } catch {}
      return;
    }
    const callerEntry = remotePlayers.get(callerUid);
    const callerOnline = onlinePlayersMap.get(callerUid);
    const callerKey = callerEntry
      ? callerEntry.interiorKey
      : (typeof callerOnline?.interiorKey === 'string' ? callerOnline.interiorKey : '');
    if (!isSameWorldInstance(callerKey)) {
      try { call.close(); } catch {}
      return;
    }
    closeVoicePeer(callerUid);
    const peerEntry = bindPeerJsCallHandlers(callerUid, call);
    const outStream = getOutgoingVoiceStream();
    try {
      call.answer(outStream || undefined);
    } catch {
      closeVoicePeer(callerUid);
      return;
    }
    if (call.peerConnection && !peerEntry.pc) {
      peerEntry.pc = call.peerConnection;
      peerEntry.pc.addEventListener('connectionstatechange', peerEntry.onPcConnChange);
    }
  });

  peer.on('disconnected', () => {
    if (voicePeerInstance !== peer) return;
    localVoiceReady = false;
    updateVoiceWebRtcStatusUI();
    if (hasEnteredGame && !peer.destroyed) {
      window.setTimeout(() => {
        if (voicePeerInstance === peer && !peer.destroyed && peer.disconnected && hasEnteredGame) {
          try { peer.reconnect(); } catch {}
        }
      }, 1500);
    }
  });

  peer.on('close', () => {
    if (voicePeerInstance !== peer) return;
    voicePeerOpening = false;
    localVoiceReady = false;
    setFirebaseUserVoiceReady(uid, false);
    updateVoiceWebRtcStatusUI();
  });

  peer.on('error', (err) => {
    if (voicePeerInstance !== peer) return;
    voicePeerOpening = false;
    const errType = err && err.type ? String(err.type) : '';
    if (errType === 'peer-unavailable') {
      const msg = String(err.message || '');
      const match = msg.match(/priangan-([A-Za-z0-9_-]+)/);
      if (match && match[1]) {
        const targetUid = match[1];
        const existing = voicePeers.get(targetUid);
        if (existing) {
          existing.connState = 'failed';
        }
        voiceCallFailedAtMap.set(targetUid, Date.now());
      }
      updateVoiceWebRtcStatusUI();
      return;
    }
    if (errType === 'unavailable-id') {
      localVoiceReady = false;
      setFirebaseUserVoiceReady(uid, false);
      try { peer.destroy(); } catch {}
      if (voicePeerInstance === peer) voicePeerInstance = null;
      // Coba inisialisasi ulang setelah sesi broker lama kadaluarsa
      window.setTimeout(() => {
        if (hasEnteredGame && !voicePeerInstance) {
          initVoicePeerInstance();
        }
      }, 3000);
      return;
    }
    updateVoiceWebRtcStatusUI();
  });

  return peer;
}

function refreshRemoteUserVoiceReady(pid) {
  if (!fbApi || !fbDb || !pid) return;
  const now = Date.now();
  const cached = remoteUserVoiceReadyCache.get(pid);
  if (cached && now - cached.checkedAt < 2500) return;
  remoteUserVoiceReadyCache.set(pid, { ready: cached ? cached.ready : false, checkedAt: now });
  fbApi.get(fbApi.ref(fbDb, `users/${pid}/voiceReady`)).then((snap) => {
    remoteUserVoiceReadyCache.set(pid, {
      ready: Boolean(snap && snap.val() === true),
      checkedAt: Date.now()
    });
  }).catch(() => {});
}

function isRemotePlayerVoiceReady(pid, pOnline, entry) {
  if (pOnline && typeof pOnline.voiceReady === 'boolean') {
    return pOnline.voiceReady;
  }
  if (entry && entry.lastData && typeof entry.lastData.voiceReady === 'boolean') {
    return entry.lastData.voiceReady;
  }
  const cached = remoteUserVoiceReadyCache.get(pid);
  return Boolean(cached && cached.ready);
}

function evaluateVoiceProximity() {
  if (!hasEnteredGame || !isOnlineConnected || !fbApi || !fbDb || !myPlayerId || !player || !player.root) return;
  const myUid = getCurrentVoiceUid();
  const px = player.root.position.x;
  const py = player.root.position.y;
  const pz = player.root.position.z;

  // 1. Putuskan panggilan jika menjauh > 28m (3D jarak termasuk interior Y = -500) atau lawan bicara offline/tidak siap
  voicePeers.forEach((peer, pid) => {
    if (!localVoiceReady) {
      closeVoicePeer(pid);
      return;
    }
    const entry = remotePlayers.get(pid);
    const pOnline = onlinePlayersMap.get(pid);
    if (!entry && !pOnline) {
      closeVoicePeer(pid);
      return;
    }
    const rx = entry ? entry.rig.root.position.x : Number(pOnline?.x);
    const ry = entry ? entry.rig.root.position.y : Number(pOnline?.y ?? 0.14);
    const rz = entry ? entry.rig.root.position.z : Number(pOnline?.z);
    const remoteInteriorKey = entry
      ? entry.interiorKey
      : (typeof pOnline?.interiorKey === 'string' ? pOnline.interiorKey : '');
    if (!isSameWorldInstance(remoteInteriorKey)) {
      closeVoicePeer(pid);
      return;
    }
    const dist = (Number.isFinite(rx) && Number.isFinite(ry) && Number.isFinite(rz))
      ? Math.hypot(px - rx, py - ry, pz - rz)
      : Infinity;

    if (dist > VOICE_DISCONNECT_RADIUS_M) {
      closeVoicePeer(pid);
      return;
    }

    const remoteReady = isRemotePlayerVoiceReady(pid, pOnline, entry);
    if (pOnline && pOnline.voiceReady === undefined) {
      refreshRemoteUserVoiceReady(pid);
    }
    if (!remoteReady && peer.connState !== 'connecting') {
      closeVoicePeer(pid);
      return;
    }

    if (peer.audioEl) {
      peer.audioEl.volume = computeVoiceProximityVolume(dist);
    }
  });

  // 2. Panggil warga dalam jarak < 25m yang voiceReady === true (hanya myUid < targetUid)
  // Baik dengan micStream maupun silentStream agar penerima selalu siap mendengar suara secara instan
  if (localVoiceReady && voicePeerInstance && !voicePeerInstance.destroyed && voicePeerInstance.open) {
    const outStream = getOutgoingVoiceStream();
    if (outStream) {
      const now = Date.now();
      remotePlayers.forEach((entry, pid) => {
        if (!pid || pid === myUid) return;
        if (!isSameWorldInstance(entry.interiorKey)) return;
        const dist = Math.hypot(
          px - entry.rig.root.position.x,
          py - entry.rig.root.position.y,
          pz - entry.rig.root.position.z
        );
        if (dist >= VOICE_CONNECT_RADIUS_M) return;

        const pOnline = onlinePlayersMap.get(pid);
        if (!pOnline || typeof pOnline.voiceReady !== 'boolean') {
          refreshRemoteUserVoiceReady(pid);
        }
        if (!isRemotePlayerVoiceReady(pid, pOnline, entry)) return;

        if (myUid < pid) {
          const existing = voicePeers.get(pid);
          if (existing) {
            if (existing.connState === 'failed') {
              const failedAt = voiceCallFailedAtMap.get(pid) || 0;
              if (now - failedAt >= 6000) {
                closeVoicePeer(pid);
              } else {
                return;
              }
            } else {
              return;
            }
          }
          try {
            const call = voicePeerInstance.call(VOICE_PEER_PREFIX + pid, outStream);
            if (call) {
              bindPeerJsCallHandlers(pid, call);
            }
          } catch {
            voiceCallFailedAtMap.set(pid, now);
          }
        }
      });
    }
  }

  updateVoiceWebRtcStatusUI();
}

function ensureVoiceProximityLoop() {
  if (voiceProximityIntervalId) return;
  voiceProximityIntervalId = window.setInterval(evaluateVoiceProximity, 2000);
}

async function setVoiceMicEnabled(targetOn) {
  if (!targetOn) {
    localVoiceEnabled = false;
    if (localVoiceTrack) localVoiceTrack.enabled = false;
    localIsSpeaking = false;
    localSpeakingHoldUntilMs = 0;
    if (localSpeakingSprite) localSpeakingSprite.visible = false;
    const silentTrack = getSilentAudioTrack();
    if (silentTrack) {
      await replaceActiveCallsAudioTrack(silentTrack);
    }
    updateVoiceHudButton();
    syncLocalPlayer(performance.now(), true);
    return true;
  }

  if (!hasEnteredGame) return false;
  unlockRemoteVoiceAudio(false);
  initVoicePeerInstance();

  if (localVoiceStream && localVoiceTrack && localVoiceTrack.readyState === 'live') {
    localVoiceTrack.enabled = true;
    localVoiceEnabled = true;
    if (voiceAudioCtx && voiceAudioCtx.state === 'suspended') {
      voiceAudioCtx.resume().catch(() => {});
    }
    await replaceActiveCallsAudioTrack(localVoiceTrack);
    updateVoiceHudButton();
    syncLocalPlayer(performance.now(), true);
    evaluateVoiceProximity();
    return true;
  }

  if (voicePermissionPending) return false;
  if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== 'function') {
    voicePermissionDenied = true;
    updateVoiceHudButton();
    const noMicMsg = '🎤 Mikrofon tidak didukung di browser ini. Anda tetap bisa bermain normal menggunakan chat teks.';
    showToast(noMicMsg, true);
    appendChatMessage({ type: 'sys', text: noMicMsg });
    return false;
  }

  voicePermissionPending = true;
  updateVoiceHudButton();
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true
      }
    });
    voicePermissionPending = false;
    if (!hasEnteredGame) {
      stream.getTracks().forEach((t) => t.stop());
      updateVoiceHudButton();
      return false;
    }
    localVoiceStream = stream;
    localVoiceTrack = stream.getAudioTracks()[0] || null;
    if (localVoiceTrack) {
      localVoiceTrack.enabled = true;
      localVoiceTrack.onended = () => {
        localVoiceStream = null;
        localVoiceTrack = null;
        setVoiceMicEnabled(false);
      };
    }
    voicePermissionDenied = false;
    initVoiceAnalyser(stream);
    localVoiceEnabled = true;
    if (localVoiceTrack) {
      await replaceActiveCallsAudioTrack(localVoiceTrack);
    }
    updateVoiceHudButton();
    syncLocalPlayer(performance.now(), true);
    evaluateVoiceProximity();
    showToast(`🎙️ Mikrofon aktif! Warga dalam radius < ${VOICE_CONNECT_RADIUS_M}m dapat mendengar suara Anda.`);
    return true;
  } catch {
    voicePermissionPending = false;
    localVoiceEnabled = false;
    voicePermissionDenied = true;
    updateVoiceHudButton();
    const deniedMsg = '🎤 Izin mikrofon ditolak atau tidak tersedia. Anda tetap dapat bermain normal menggunakan chat teks.';
    showToast(deniedMsg, true);
    appendChatMessage({ type: 'sys', text: deniedMsg });
    return false;
  }
}

function toggleVoiceMic() {
  setVoiceMicEnabled(!localVoiceEnabled);
}

function handleVoiceKeyDown() {
  voiceKeyDownAtMs = performance.now();
  voiceWasOffOnKeyDown = !localVoiceEnabled;
  if (voiceWasOffOnKeyDown) {
    setVoiceMicEnabled(true);
  } else {
    setVoiceMicEnabled(false);
  }
}

function handleVoiceKeyUp(forceRelease = false) {
  if (!voiceKeyDownAtMs) return;
  const heldMs = performance.now() - voiceKeyDownAtMs;
  const shouldPushToTalkRelease = voiceWasOffOnKeyDown && !voicePermissionPending && (heldMs >= 280 || forceRelease) && localVoiceEnabled;
  voiceKeyDownAtMs = 0;
  voiceWasOffOnKeyDown = false;
  if (shouldPushToTalkRelease) {
    setVoiceMicEnabled(false);
  }
}

function cleanupVoiceChatFull() {
  const uid = getCurrentVoiceUid();
  if (voiceProximityIntervalId) {
    window.clearInterval(voiceProximityIntervalId);
    voiceProximityIntervalId = null;
  }

  closeAllVoiceCalls();
  remoteUserVoiceReadyCache.clear();
  voiceCallFailedAtMap.clear();

  if (voicePeerInstance) {
    try {
      voicePeerInstance.destroy();
    } catch {}
    voicePeerInstance = null;
  }
  voicePeerOpening = false;
  localVoiceReady = false;
  if (uid) {
    setFirebaseUserVoiceReady(uid, false);
  }

  if (silentOscillatorNode) {
    try {
      silentOscillatorNode.stop();
      silentOscillatorNode.disconnect();
    } catch {}
    silentOscillatorNode = null;
  }
  if (silentGainNode) {
    try { silentGainNode.disconnect(); } catch {}
    silentGainNode = null;
  }
  if (silentVoiceStream) {
    silentVoiceStream.getTracks().forEach((t) => {
      try { t.stop(); } catch {}
    });
    silentVoiceStream = null;
  }
  silentVoiceTrack = null;

  if (voiceSourceNode) {
    try { voiceSourceNode.disconnect(); } catch {}
    voiceSourceNode = null;
  }
  if (voiceAnalyser) {
    try { voiceAnalyser.disconnect(); } catch {}
    voiceAnalyser = null;
  }
  voiceFreqData = null;
  if (voiceAudioCtx) {
    try { voiceAudioCtx.close(); } catch {}
    voiceAudioCtx = null;
  }
  if (localVoiceStream) {
    localVoiceStream.getTracks().forEach((t) => {
      try { t.stop(); } catch {}
    });
    localVoiceStream = null;
  }
  localVoiceTrack = null;
  localVoiceEnabled = false;
  localIsSpeaking = false;
  localSpeakingHoldUntilMs = 0;
  voicePermissionPending = false;
  voiceAutoplayBlocked = false;
  voiceKeyDownAtMs = 0;
  voiceWasOffOnKeyDown = false;
  if (localSpeakingSprite) localSpeakingSprite.visible = false;
  updateVoiceHudButton();
  if (typeof cleanupRadioSystem === 'function') cleanupRadioSystem();
}

// --- RADIO WALKIE-TALKIE ENGINE (PEERJS + WEB AUDIO PTT TONE) ---
const RADIO_PEER_PREFIX = 'priangan-radio-';
let radioPeerInstance = null;
let radioPeerOpening = false;
let radioPeerReady = false;
const radioPeers = new Map();
const radioCallFailedAt = new Map();
let radioSilentCtx = null;
let radioSilentOsc = null;
let radioSilentGain = null;
let radioSilentStream = null;
let radioSilentTrack = null;
let radioMicStream = null;
let radioMicTrack = null;
let radioIntervalId = null;
let radioToneCtx = null;

const RADIO_OFFICIAL_CHANNELS = {
  1: { label: 'Polres / Keamanan', check: () => isAdmin || (rpState.onDuty && (rpState.activeJobId === 'polres' || rpState.orgId === 'polres' || rpState.orgId === 'bidang_keamanan')) },
  2: { label: 'Medis RS / EMS', check: () => isAdmin || (rpState.onDuty && (rpState.activeJobId === 'ems' || rpState.orgId === 'ems' || rpState.orgId === 'bidang_kesehatan')) },
  3: { label: 'Pemerintah / Wali Kota', check: () => isAdmin || (rpState.onDuty && (rpState.activeJobId === 'walikota' || rpState.orgId === 'pemkot' || rpState.orgId === 'bidang_tatakota' || rpState.orgId === 'bidang_keuangan')) },
  4: { label: 'Dishub & Patroli Jalan', check: () => isAdmin || (rpState.onDuty && (rpState.activeJobId === 'dishub' || rpState.orgId === 'dishub' || rpState.orgId === 'polres' || rpState.orgId === 'pemkot')) },
  5: { label: 'Bengkel Resmi Kota', check: () => isAdmin || (rpState.onDuty && (rpState.activeJobId === 'mekanik' || rpState.orgId === 'mekanik' || rpState.orgId === 'bengkel_pusat')) }
};

function getRadioChannelMeta(ch) {
  const n = Math.max(1, Math.min(99, Math.round(Number(ch) || 0)));
  if (n >= 1 && n <= 5) {
    const spec = RADIO_OFFICIAL_CHANNELS[n];
    return { ch: n, locked: true, label: spec ? spec.label : 'Instansi Resmi', allowed: spec ? spec.check() : isAdmin };
  }
  return { ch: n, locked: false, label: 'Saluran Publik / Komunitas', allowed: true };
}

function createRadioSilentStream() {
  if (radioSilentStream && radioSilentTrack && radioSilentTrack.readyState === 'live') {
    return radioSilentStream;
  }
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!radioSilentCtx || radioSilentCtx.state === 'closed') {
      radioSilentCtx = new AudioCtx();
    }
    const dest = radioSilentCtx.createMediaStreamDestination();
    const osc = radioSilentCtx.createOscillator();
    const gain = radioSilentCtx.createGain();
    gain.gain.value = 0.0;
    osc.connect(gain);
    gain.connect(dest);
    osc.start();
    radioSilentOsc = osc;
    radioSilentGain = gain;
    radioSilentStream = dest.stream;
    radioSilentTrack = radioSilentStream.getAudioTracks()[0] || null;
    return radioSilentStream;
  } catch {
    return null;
  }
}

function getRadioOutgoingStream() {
  if (localRadioTransmitting && radioMicStream && radioMicTrack && radioMicTrack.readyState === 'live') {
    return radioMicStream;
  }
  return createRadioSilentStream();
}

async function replaceRadioCallsTrack(track) {
  if (!track) return;
  const jobs = [];
  radioPeers.forEach((p) => {
    const pc = p.pc || p.call?.peerConnection;
    if (!pc || typeof pc.getSenders !== 'function') return;
    const sender = pc.getSenders().find((s) => s.track && s.track.kind === 'audio') || pc.getSenders()[0];
    if (sender && typeof sender.replaceTrack === 'function') {
      jobs.push(sender.replaceTrack(track).catch(() => {}));
    }
  });
  if (jobs.length > 0) await Promise.all(jobs);
}

function closeRadioPeer(pid) {
  const p = radioPeers.get(pid);
  if (!p) return;
  radioPeers.delete(pid);
  try { p.call?.close(); } catch {}
  if (p.audioEl) {
    try {
      p.audioEl.pause();
      p.audioEl.srcObject = null;
      p.audioEl.remove();
    } catch {}
  }
}

function closeAllRadioPeers() {
  Array.from(radioPeers.keys()).forEach((pid) => closeRadioPeer(pid));
}

function bindRadioCallHandlers(pid, call) {
  const entry = {
    pid,
    call,
    pc: call.peerConnection || null,
    audioEl: null,
    state: 'connecting'
  };
  radioPeers.set(pid, entry);

  call.on('stream', (remoteStream) => {
    if (radioPeers.get(pid) !== entry) return;
    entry.state = 'connected';
    radioCallFailedAt.delete(pid);
    const audio = document.createElement('audio');
    audio.autoplay = true;
    audio.playsInline = true;
    audio.muted = false;
    audio.volume = 0.92;
    audio.style.display = 'none';
    document.body.appendChild(audio);
    audio.srcObject = remoteStream;
    audio.play().catch(() => {});
    entry.audioEl = audio;
    updateWalkieUI();
  });
  call.on('close', () => {
    if (radioPeers.get(pid) === entry) {
      closeRadioPeer(pid);
      updateWalkieUI();
    }
  });
  call.on('error', () => {
    if (radioPeers.get(pid) === entry) {
      entry.state = 'failed';
      radioCallFailedAt.set(pid, Date.now());
    }
  });
  return entry;
}

function initRadioPeerInstance() {
  const uid = getCurrentVoiceUid();
  if (!uid || !hasEnteredGame || localRadioChannel <= 0) return null;
  createRadioSilentStream();
  if (radioPeerInstance && !radioPeerInstance.destroyed) {
    if (radioPeerInstance.open) {
      radioPeerReady = true;
      evaluateRadioChannelPeers();
    }
    return radioPeerInstance;
  }
  const PeerCtor = window.Peer;
  if (typeof PeerCtor !== 'function') return null;
  radioPeerOpening = true;
  let peer = null;
  try {
    peer = new PeerCtor(RADIO_PEER_PREFIX + uid, { config: VOICE_RTC_CONFIG });
  } catch {
    radioPeerOpening = false;
    radioPeerInstance = null;
    updateWalkieUI();
    return null;
  }
  radioPeerInstance = peer;

  peer.on('open', () => {
    if (radioPeerInstance !== peer) return;
    radioPeerOpening = false;
    radioPeerReady = true;
    evaluateRadioChannelPeers();
    updateWalkieUI();
  });

  peer.on('call', (call) => {
    if (radioPeerInstance !== peer || localRadioChannel <= 0) {
      try { call.close(); } catch {}
      return;
    }
    const callerUid = String(call.peer || '').replace(RADIO_PEER_PREFIX, '');
    if (!callerUid || callerUid === uid) {
      try { call.close(); } catch {}
      return;
    }
    const callerData = onlinePlayersMap.get(callerUid);
    if (callerData && Number(callerData.radioChannel || 0) !== localRadioChannel) {
      try { call.close(); } catch {}
      return;
    }
    closeRadioPeer(callerUid);
    const ent = bindRadioCallHandlers(callerUid, call);
    const outStream = getRadioOutgoingStream();
    try {
      call.answer(outStream || undefined);
    } catch {
      closeRadioPeer(callerUid);
      return;
    }
    if (call.peerConnection && !ent.pc) ent.pc = call.peerConnection;
  });

  peer.on('disconnected', () => {
    if (radioPeerInstance !== peer) return;
    radioPeerReady = false;
    updateWalkieUI();
    if (hasEnteredGame && localRadioChannel > 0 && !peer.destroyed) {
      window.setTimeout(() => {
        if (radioPeerInstance === peer && !peer.destroyed && peer.disconnected && hasEnteredGame && localRadioChannel > 0) {
          try { peer.reconnect(); } catch {}
        }
      }, 1500);
    }
  });

  peer.on('close', () => {
    if (radioPeerInstance !== peer) return;
    radioPeerOpening = false;
    radioPeerReady = false;
    updateWalkieUI();
  });

  peer.on('error', (err) => {
    if (radioPeerInstance !== peer) return;
    radioPeerOpening = false;
    if (err && err.type === 'peer-unavailable') {
      const m = String(err.message || '').match(/priangan-radio-([A-Za-z0-9_-]+)/);
      if (m && m[1]) radioCallFailedAt.set(m[1], Date.now());
    } else if (err && err.type === 'unavailable-id') {
      radioPeerReady = false;
      try { peer.destroy(); } catch {}
      if (radioPeerInstance === peer) radioPeerInstance = null;
    }
    updateWalkieUI();
  });
  return peer;
}

function evaluateRadioChannelPeers() {
  if (!hasEnteredGame || localRadioChannel <= 0) return;
  const myUid = getCurrentVoiceUid();
  if (!myUid) return;

  radioPeers.forEach((_, pid) => {
    const pData = onlinePlayersMap.get(pid);
    if (!pData || Number(pData.radioChannel || 0) !== localRadioChannel) {
      closeRadioPeer(pid);
    }
  });

  if (!radioPeerReady || !radioPeerInstance || radioPeerInstance.destroyed || !radioPeerInstance.open) return;
  const outStream = getRadioOutgoingStream();
  if (!outStream) return;
  const now = Date.now();

  onlinePlayersMap.forEach((pData, pid) => {
    if (!pid || pid === myUid) return;
    if (Number(pData?.radioChannel || 0) !== localRadioChannel) return;
    if (myUid < pid) {
      const existing = radioPeers.get(pid);
      if (existing) {
        if (existing.state === 'failed' && now - (radioCallFailedAt.get(pid) || 0) >= 6000) {
          closeRadioPeer(pid);
        } else {
          return;
        }
      }
      try {
        const call = radioPeerInstance.call(RADIO_PEER_PREFIX + pid, outStream);
        if (call) bindRadioCallHandlers(pid, call);
      } catch {
        radioCallFailedAt.set(pid, now);
      }
    }
  });
  updateWalkieUI();
}

function setRadioChannel(nextCh) {
  const n = Math.round(Number(nextCh) || 0);
  if (n <= 0) {
    if (localRadioTransmitting) setRadioTransmitActive(false, true);
    localRadioChannel = 0;
    closeAllRadioPeers();
    if (radioIntervalId) {
      window.clearInterval(radioIntervalId);
      radioIntervalId = null;
    }
    syncLocalPlayer(performance.now(), true);
    updateWalkieUI();
    return true;
  }
  const clamped = Math.max(1, Math.min(99, n));
  const meta = getRadioChannelMeta(clamped);
  if (!meta.allowed) {
    showToast(`🔒 CH ${String(clamped).padStart(2, '0')} (${meta.label}) khusus petugas On-Duty instansi terkait!`, true);
    return false;
  }
  if (localRadioTransmitting) setRadioTransmitActive(false, true);
  if (localRadioChannel !== clamped) {
    closeAllRadioPeers();
  }
  localRadioChannel = clamped;
  if (walkieChInputEl) walkieChInputEl.value = String(clamped);
  if (walkiePresetSelectEl) {
    const hasOpt = Array.from(walkiePresetSelectEl.options).some((o) => Number(o.value) === clamped);
    if (hasOpt) walkiePresetSelectEl.value = String(clamped);
  }
  playRadioTone('start');
  initRadioPeerInstance();
  if (!radioIntervalId) {
    radioIntervalId = window.setInterval(evaluateRadioChannelPeers, 2000);
  }
  syncLocalPlayer(performance.now(), true);
  evaluateRadioChannelPeers();
  updateWalkieUI();
  showToast(`📻 Radio disetel ke CH ${String(clamped).padStart(2, '0')} (${meta.label}).`);
  return true;
}

function enforceRadioChannelAccess() {
  if (localRadioChannel >= 1 && localRadioChannel <= 5) {
    const meta = getRadioChannelMeta(localRadioChannel);
    if (!meta.allowed) {
      showToast(`📻 Akses CH ${String(localRadioChannel).padStart(2, '0')} dinonaktifkan karena tidak lagi On-Duty.`, true);
      setRadioChannel(0);
    }
  }
}

async function setRadioTransmitActive(active, silentTone = false) {
  if (!active) {
    if (!localRadioTransmitting) return;
    localRadioTransmitting = false;
    if (radioMicTrack) radioMicTrack.enabled = false;
    if (radioSilentTrack) await replaceRadioCallsTrack(radioSilentTrack);
    if (!silentTone) playRadioTone('end');
    syncLocalPlayer(performance.now(), true);
    updateWalkieUI();
    return;
  }
  if (localRadioChannel <= 0 || !hasEnteredGame) return;
  const meta = getRadioChannelMeta(localRadioChannel);
  if (!meta.allowed) {
    enforceRadioChannelAccess();
    return;
  }
  playRadioTone('start');
  if (!radioMicTrack || radioMicTrack.readyState !== 'live') {
    try {
      if (localVoiceStream && localVoiceTrack && localVoiceTrack.readyState === 'live') {
        const cloned = localVoiceTrack.clone();
        cloned.enabled = true;
        radioMicTrack = cloned;
        radioMicStream = new MediaStream([cloned]);
      } else if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const s = await navigator.mediaDevices.getUserMedia({
          audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }
        });
        radioMicStream = s;
        radioMicTrack = s.getAudioTracks()[0] || null;
      }
    } catch {
      showToast('🎤 Izin mikrofon diperlukan untuk berbicara di Walkie-Talkie.', true);
      return;
    }
  }
  if (radioMicTrack) radioMicTrack.enabled = true;
  localRadioTransmitting = true;
  if (radioMicTrack) await replaceRadioCallsTrack(radioMicTrack);
  syncLocalPlayer(performance.now(), true);
  updateWalkieUI();
}

function updateWalkieUI() {
  const isOn = localRadioChannel > 0;
  const chStr = isOn ? `CH ${String(localRadioChannel).padStart(2, '0')}` : 'OFF';
  const meta = isOn ? getRadioChannelMeta(localRadioChannel) : null;
  if (walkieFreqDisplayEl) walkieFreqDisplayEl.textContent = chStr;
  if (walkieChannelBadgeEl) {
    walkieChannelBadgeEl.textContent = isOn
      ? (meta.locked ? '🔒 TERKUNCI INSTANSI' : '🌐 PUBLIK')
      : 'Radio Mati';
  }
  if (walkieChannelDescEl) {
    walkieChannelDescEl.textContent = isOn
      ? meta.label
      : 'Pilih frekuensi CH 01–99 lalu tekan On / Set.';
  }
  if (walkiePowerBtnEl) {
    walkiePowerBtnEl.textContent = isOn ? 'Matikan' : 'On / Set';
    walkiePowerBtnEl.className = isOn ? 'btn-danger' : 'btn-primary';
  }
  if (walkiePttBtnEl) {
    walkiePttBtnEl.disabled = !isOn;
    walkiePttBtnEl.classList.toggle('is-transmitting', localRadioTransmitting);
    walkiePttBtnEl.textContent = localRadioTransmitting
      ? '📡 MENGIRIM SUARA... (Lepas untuk berhenti)'
      : '🎙️ TAHAN UNTUK BICARA [N]';
  }
  if (hudRadioBtnEl) {
    hudRadioBtnEl.textContent = isOn ? `📻 ${chStr}` : '📻 HT';
    hudRadioBtnEl.classList.toggle('is-radio-live', isOn);
    hudRadioBtnEl.classList.toggle('is-active', isWalkieOpen);
  }

  const listeners = [];
  let activeSpeakers = [];
  if (isOn) {
    listeners.push({ name: rpState.playerName, tx: localRadioTransmitting, isMe: true });
    if (localRadioTransmitting) activeSpeakers.push(rpState.playerName);
    onlinePlayersMap.forEach((p, uid) => {
      if (uid === myPlayerId) return;
      if (Number(p?.radioChannel || 0) === localRadioChannel) {
        const nm = p?.name || 'Warga';
        const tx = Boolean(p?.radioTransmitting);
        listeners.push({ name: nm, tx, isMe: false });
        if (tx) activeSpeakers.push(nm);
      }
    });
  }
  if (walkieTxStatusEl) {
    if (!isOn) {
      walkieTxStatusEl.textContent = 'Siaga · 0 rekan di frekuensi';
    } else if (activeSpeakers.length > 0) {
      walkieTxStatusEl.textContent = `🔊 Bicara: ${activeSpeakers.join(', ')}`;
    } else {
      walkieTxStatusEl.textContent = `Standby · ${listeners.length} personel di ${chStr}`;
    }
  }
  if (walkieListenersListEl) {
    walkieListenersListEl.innerHTML = '';
    if (listeners.length > 0) {
      listeners.forEach((l) => {
        const row = document.createElement('div');
        row.textContent = `${l.tx ? '🎙️' : '•'} ${l.name}${l.isMe ? ' (Anda)' : ''}`;
        walkieListenersListEl.appendChild(row);
      });
    }
  }
}

function toggleWalkiePanel(forceOpen = null) {
  if (!hasEnteredGame) return;
  isWalkieOpen = forceOpen === null ? !isWalkieOpen : Boolean(forceOpen);
  if (isWalkieOpen) {
    closeHudMenuDrawer();
    if (!isMobileTouchMode && document.pointerLockElement === canvas && document.exitPointerLock) {
      try { document.exitPointerLock(); } catch {}
    }
    updateWalkieUI();
  }
  if (walkiePanelEl) walkiePanelEl.classList.toggle('is-open', isWalkieOpen);
  if (hudRadioBtnEl) hudRadioBtnEl.classList.toggle('is-active', isWalkieOpen);
}

function cleanupRadioSystem() {
  if (radioIntervalId) {
    window.clearInterval(radioIntervalId);
    radioIntervalId = null;
  }
  localRadioTransmitting = false;
  localRadioChannel = 0;
  closeAllRadioPeers();
  radioCallFailedAt.clear();
  if (radioPeerInstance) {
    try { radioPeerInstance.destroy(); } catch {}
    radioPeerInstance = null;
  }
  radioPeerOpening = false;
  radioPeerReady = false;
  if (radioMicStream) {
    radioMicStream.getTracks().forEach((t) => { try { t.stop(); } catch {} });
    radioMicStream = null;
  }
  radioMicTrack = null;
  if (radioSilentOsc) {
    try { radioSilentOsc.stop(); radioSilentOsc.disconnect(); } catch {}
    radioSilentOsc = null;
  }
  if (radioSilentStream) {
    radioSilentStream.getTracks().forEach((t) => { try { t.stop(); } catch {} });
    radioSilentStream = null;
  }
  radioSilentTrack = null;
  updateWalkieUI();
}

function adminApplyCharacterToPlayer(targetUid, payload) {
  if (!isAdmin) return false;
  const uid = String(targetUid || myPlayerId || '').trim();
  if (!uid || !payload || typeof payload !== 'object') return false;

  const safeApp = normalizeAppearance(payload.appearance || payload, payload);
  const safeSkinHex = (SKIN_TONE_MAP[safeApp.skinTone] && SKIN_TONE_MAP[safeApp.skinTone].hex) || '#ecc19e';
  const safeOutfitId = FASHION_TOPS.some((t) => t.id === payload.outfitId) ? payload.outfitId : 'kaos';
  const safeBottomId = FASHION_BOTTOMS.some((b) => b.id === payload.bottomId) ? payload.bottomId : 'default';
  const safeHatType = FASHION_HATS.some((h) => h.id === payload.hatType) ? payload.hatType : 'none';
  const safeBagType = BAG_OPTIONS.some((b) => b.id === payload.bagType) ? payload.bagType : 'none';
  const safeTopColor = sanitizeHexColor(payload.topColor || payload.shirtColor, DEFAULT_RP_STATE.topColor);
  const safeBottomColor = sanitizeHexColor(payload.bottomColor, DEFAULT_RP_STATE.bottomColor);
  const safeShoeColor = sanitizeHexColor(payload.shoeColor, DEFAULT_RP_STATE.shoeColor || '#1e293b');

  const patch = {
    appearance: { ...safeApp },
    gender: safeApp.gender,
    hairStyle: safeApp.hairStyle,
    glassesType: safeApp.glasses || 'none',
    skinColor: safeSkinHex,
    outfitId: safeOutfitId,
    bottomId: safeBottomId,
    hatType: safeHatType,
    bagType: safeBagType,
    topColor: safeTopColor,
    shirtColor: safeTopColor,
    bottomColor: safeBottomColor,
    shoeColor: safeShoeColor
  };

  if (uid === myPlayerId) {
    Object.assign(rpState, patch);
    if (player) updateCharacterAppearance(player, rpState);
    saveRpState(true);
    syncLocalPlayer(performance.now(), true);
    return true;
  }

  // Update visual lokal langsung untuk pemain target di layar admin
  const prevOnline = onlinePlayersMap.get(uid) || {};
  const merged = { ...prevOnline, ...patch };
  onlinePlayersMap.set(uid, merged);
  const rpEntry = remotePlayers.get(uid);
  if (rpEntry && rpEntry.rig) {
    updateCharacterAppearance(rpEntry.rig, merged);
  }

  // Sinkron real-time ke Firebase RTDB
  if (fbApi && fbDb) {
    fbApi.update(fbApi.ref(fbDb, `players/${uid}`), { ...patch, updatedAt: Date.now() }).catch(() => {});
    fbApi.push(fbApi.ref(fbDb, `admin_actions/${uid}`), {
      type: 'admin_set_appearance',
      by: rpState.playerName || 'Admin',
      ...patch,
      createdAt: Date.now()
    }).catch(() => {});
  }
  return true;
}

function clearPlayerCuffStatusInFirebase(targetUid, opts = {}) {
  const uid = String(targetUid || '').trim();
  if (!uid || !fbApi || !fbDb) return Promise.resolve(false);
  const fullReset = Boolean(opts.fullReset);
  const byLabel = String(opts.by || (isAdmin ? `Admin (${rpState.playerName || 'Admin'})` : `${rpState.rankTitle || 'Petugas'} (${rpState.playerName || 'Petugas'})`));
  const nowTs = Date.now();
  const playerPatch = {
    cuffedUntil: 0,
    isCuffed: false,
    cuffed: null,
    handcuffed: null,
    isArrested: null,
    jailed: null,
    jailUntil: null,
    ...(fullReset ? { isDowned: false, hp: 100 } : {}),
    updatedAt: nowTs
  };
  const userPatch = {
    cuffedUntil: 0,
    isCuffed: false,
    cuffed: null,
    handcuffed: null,
    isArrested: null,
    jailed: null,
    jailUntil: null,
    ...(fullReset ? { hp: 100, hunger: 100, thirst: 100, stamina: 100 } : {})
  };

  if (uid === myPlayerId) {
    rpState.cuffedUntil = 0;
    rpState.isCuffed = false;
    delete rpState.cuffed;
    delete rpState.handcuffed;
    delete rpState.isArrested;
    delete rpState.jailed;
    delete rpState.jailUntil;
    if (fullReset) {
      rpState.hp = 100;
      rpState.hunger = 100;
      rpState.thirst = 100;
      rpState.stamina = 100;
      rpState.isDowned = false;
      downedElapsedSec = 0;
    }
    saveRpState(false);
    updateRpHud(true);
    syncLocalPlayer(performance.now(), true);
  } else {
    const prevOnline = onlinePlayersMap.get(uid);
    if (prevOnline) {
      const cleaned = {
        ...prevOnline,
        cuffedUntil: 0,
        isCuffed: false
      };
      delete cleaned.cuffed;
      delete cleaned.handcuffed;
      delete cleaned.isArrested;
      delete cleaned.jailed;
      delete cleaned.jailUntil;
      if (fullReset) {
        cleaned.isDowned = false;
        cleaned.hp = 100;
      }
      onlinePlayersMap.set(uid, cleaned);
    }
    const rpEntry = remotePlayers.get(uid);
    if (rpEntry) {
      rpEntry.cuffedUntil = 0;
      if (fullReset) {
        rpEntry.isDowned = false;
        rpEntry.hp = 100;
      }
      if (rpEntry.lastData) {
        rpEntry.lastData.cuffedUntil = 0;
        rpEntry.lastData.isCuffed = false;
      }
      rpEntry.renderedTag = '';
    }
  }

  // Hapus antrean aksi 'cuff' lama agar tidak ter-replay lagi saat target login ulang
  const cleanActionsPromise = fbApi.get(fbApi.ref(fbDb, `admin_actions/${uid}`))
    .then((snap) => {
      if (!snap || !snap.exists()) return;
      const removals = [];
      snap.forEach((child) => {
        const val = child.val();
        if (val && val.type === 'cuff') {
          removals.push(fbApi.remove(child.ref).catch(() => {}));
        }
      });
      return Promise.all(removals);
    })
    .catch(() => {});

  return Promise.all([
    cleanActionsPromise,
    fbApi.update(fbApi.ref(fbDb, `players/${uid}`), playerPatch).catch(() => {}),
    fbApi.update(fbApi.ref(fbDb, `users/${uid}`), userPatch).catch(() => {})
  ]).then(() => {
    if (uid !== myPlayerId) {
      return fbApi.push(fbApi.ref(fbDb, `admin_actions/${uid}`), {
        type: fullReset ? 'reset_status' : 'uncuff',
        by: byLabel,
        createdAt: Date.now()
      }).catch(() => {});
    }
    return null;
  }).then(() => true).catch(() => false);
}

function adminUncuffOrResetPlayer(targetUid, opts = {}) {
  if (!isAdmin) return Promise.resolve(false);
  const uid = String(targetUid || myPlayerId || '').trim();
  if (!uid) return Promise.resolve(false);
  return clearPlayerCuffStatusInFirebase(uid, {
    fullReset: opts.fullReset !== false,
    by: `Admin (${rpState.playerName || 'Admin'})`
  });
}

const adminUsersDirectoryCache = new Map();
let _adminUsersDirFetchInFlight = null;

function fetchAdminUsersDirectory(force = false) {
  if (!isAdmin || !fbApi || !fbDb) return Promise.resolve([]);
  if (!force && _adminUsersDirFetchInFlight) return _adminUsersDirFetchInFlight;
  _adminUsersDirFetchInFlight = fbApi.get(fbApi.ref(fbDb, 'users'))
    .then((snap) => {
      adminUsersDirectoryCache.clear();
      if (snap && snap.exists()) {
        snap.forEach((child) => {
          const uid = child.key;
          const v = child.val();
          if (!uid || !v || typeof v !== 'object') return;
          adminUsersDirectoryCache.set(uid, {
            id: uid,
            name: String(v.name || 'Warga').slice(0, 32),
            orgId: v.orgId || 'warga',
            rankLevel: Number(v.rankLevel || 0),
            rankTitle: v.rankTitle || 'Warga',
            job: v.job || 'Warga Sipil',
            cuffedUntil: Number(v.cuffedUntil || 0),
            isCuffed: Boolean(v.isCuffed || v.cuffed || v.handcuffed || v.isArrested || v.jailed),
            vehicleStored: Boolean(v.vehicleStored !== false),
            hp: Number(v.hp ?? 100),
            lastPos: sanitizeLastPos(v.lastPos)
          });
        });
      }
      return Array.from(adminUsersDirectoryCache.values());
    })
    .catch(() => [])
    .finally(() => {
      _adminUsersDirFetchInFlight = null;
    });
  return _adminUsersDirFetchInFlight;
}

function getAdminPlayerLabel(targetUid) {
  const uid = String(targetUid || '').trim();
  if (!uid) return 'Pemain';
  if (uid === myPlayerId) return rpState.playerName || 'Admin';
  const online = onlinePlayersMap.get(uid);
  if (online && online.name) return String(online.name);
  const cached = adminUsersDirectoryCache.get(uid);
  if (cached && cached.name) return String(cached.name);
  return uid.slice(0, 10);
}

function adminUncuffPlayer(targetUid) {
  if (!isAdmin) return Promise.resolve(false);
  const uid = String(targetUid || myPlayerId || '').trim();
  if (!uid) return Promise.resolve(false);
  const cached = adminUsersDirectoryCache.get(uid);
  if (cached) {
    cached.cuffedUntil = 0;
    cached.isCuffed = false;
  }
  return clearPlayerCuffStatusInFirebase(uid, {
    fullReset: false,
    by: `Admin (${rpState.playerName || 'Admin'})`
  });
}

function adminResetPlayerPosition(targetUid) {
  if (!isAdmin || !fbApi || !fbDb) return Promise.resolve(false);
  const uid = String(targetUid || myPlayerId || '').trim();
  if (!uid) return Promise.resolve(false);
  const safePos = { ...DEFAULT_SPAWN_POS };
  const byLabel = `Admin (${rpState.playerName || 'Admin'})`;

  if (uid === myPlayerId) {
    if (isDriving && typeof toggleScooterMount === 'function') toggleScooterMount();
    rpState.lastPos = { ...safePos };
    _lastSyncedLastPos = { ...safePos };
    if (typeof player !== 'undefined' && player && player.root) {
      player.root.position.set(safePos.x, safePos.y, safePos.z);
      player.root.rotation.y = safePos.rotY;
      if (typeof currentFacing !== 'undefined') currentFacing = safePos.rotY;
      if (typeof cameraYaw !== 'undefined') cameraYaw = safePos.rotY + Math.PI;
      if (typeof velocityY !== 'undefined') velocityY = 0;
      if (typeof isGrounded !== 'undefined') isGrounded = true;
      if (typeof currentInterior !== 'undefined') currentInterior = null;
      if (typeof _lookAtPos !== 'undefined' && _lookAtPos && typeof _lookAtPos.set === 'function') {
        _lookAtPos.set(safePos.x, safePos.y + 1.35, safePos.z);
      }
    }
    saveLastPosBackup(uid, safePos);
    if (typeof updateInteriorExitHudButton === 'function') updateInteriorExitHudButton();
    saveRpState(false);
    syncLocalPlayer(performance.now(), true);
    return fbApi.update(fbApi.ref(fbDb, `users/${uid}`), { lastPos: safePos })
      .then(() => true)
      .catch(() => false);
  }

  const cached = adminUsersDirectoryCache.get(uid);
  if (cached) cached.lastPos = { ...safePos };
  const online = onlinePlayersMap.get(uid);
  const tasks = [
    fbApi.update(fbApi.ref(fbDb, `users/${uid}`), { lastPos: safePos })
  ];
  if (online) {
    onlinePlayersMap.set(uid, {
      ...online,
      x: safePos.x,
      y: safePos.y,
      z: safePos.z,
      rotY: safePos.rotY,
      interiorKey: '',
      isDriving: false
    });
    tasks.push(fbApi.update(fbApi.ref(fbDb, `players/${uid}`), {
      x: safePos.x,
      y: safePos.y,
      z: safePos.z,
      rotY: safePos.rotY,
      interiorKey: '',
      isDriving: false,
      updatedAt: Date.now()
    }).catch(() => {}));
    tasks.push(fbApi.push(fbApi.ref(fbDb, `admin_actions/${uid}`), {
      type: 'admin_unstuck',
      by: byLabel,
      createdAt: Date.now()
    }).catch(() => {}));
  }
  return Promise.all(tasks).then(() => true).catch(() => false);
}

function adminHealRevivePlayer(targetUid) {
  if (!isAdmin || !fbApi || !fbDb) return Promise.resolve(false);
  const uid = String(targetUid || myPlayerId || '').trim();
  if (!uid) return Promise.resolve(false);
  const byLabel = `Admin (${rpState.playerName || 'Admin'})`;

  if (uid === myPlayerId) {
    rpState.hp = 100;
    rpState.hunger = 100;
    rpState.thirst = 100;
    rpState.stamina = 100;
    rpState.isDowned = false;
    downedElapsedSec = 0;
    saveRpState(false);
    updateRpHud(true);
    syncLocalPlayer(performance.now(), true);
  } else {
    const cached = adminUsersDirectoryCache.get(uid);
    if (cached) cached.hp = 100;
    const online = onlinePlayersMap.get(uid);
    if (online) {
      onlinePlayersMap.set(uid, { ...online, hp: 100, isDowned: false });
    }
    const rpEntry = remotePlayers.get(uid);
    if (rpEntry) {
      rpEntry.hp = 100;
      rpEntry.isDowned = false;
      if (rpEntry.lastData) {
        rpEntry.lastData.hp = 100;
        rpEntry.lastData.isDowned = false;
      }
      rpEntry.renderedTag = '';
    }
  }

  const tasks = [
    fbApi.update(fbApi.ref(fbDb, `users/${uid}`), {
      hp: 100,
      hunger: 100,
      thirst: 100,
      stamina: 100,
      isDowned: false
    })
  ];
  if (uid !== myPlayerId && onlinePlayersMap.has(uid)) {
    tasks.push(fbApi.update(fbApi.ref(fbDb, `players/${uid}`), {
      hp: 100,
      isDowned: false,
      updatedAt: Date.now()
    }).catch(() => {}));
    tasks.push(fbApi.push(fbApi.ref(fbDb, `admin_actions/${uid}`), {
      type: 'admin_heal',
      by: byLabel,
      createdAt: Date.now()
    }).catch(() => {}));
  }
  return Promise.all(tasks).then(() => true).catch(() => false);
}

async function adminResetAllCuffsGlobal() {
  if (!isAdmin || !fbApi || !fbDb) return { ok: false, count: 0 };
  const byLabel = `Admin (${rpState.playerName || 'Admin'})`;
  const nowTs = Date.now();
  const uidSet = new Set();
  const updates = {};

  try {
    const [usersSnap, playersSnap, actionsSnap] = await Promise.all([
      fbApi.get(fbApi.ref(fbDb, 'users')).catch(() => null),
      fbApi.get(fbApi.ref(fbDb, 'players')).catch(() => null),
      fbApi.get(fbApi.ref(fbDb, 'admin_actions')).catch(() => null)
    ]);

    if (usersSnap && usersSnap.exists()) {
      usersSnap.forEach((child) => {
        const uid = child.key;
        if (!uid) return;
        uidSet.add(uid);
        updates[`users/${uid}/cuffedUntil`] = 0;
        updates[`users/${uid}/isCuffed`] = false;
        updates[`users/${uid}/cuffed`] = null;
        updates[`users/${uid}/handcuffed`] = null;
        updates[`users/${uid}/isArrested`] = null;
        updates[`users/${uid}/jailed`] = null;
        updates[`users/${uid}/jailUntil`] = null;
      });
    }

    const onlineUids = new Set();
    if (playersSnap && playersSnap.exists()) {
      playersSnap.forEach((child) => {
        const uid = child.key;
        if (!uid) return;
        uidSet.add(uid);
        onlineUids.add(uid);
        updates[`players/${uid}/cuffedUntil`] = 0;
        updates[`players/${uid}/isCuffed`] = false;
        updates[`players/${uid}/cuffed`] = null;
        updates[`players/${uid}/handcuffed`] = null;
        updates[`players/${uid}/isArrested`] = null;
        updates[`players/${uid}/jailed`] = null;
        updates[`players/${uid}/jailUntil`] = null;
        updates[`players/${uid}/updatedAt`] = nowTs;
      });
    }

    if (actionsSnap && actionsSnap.exists()) {
      actionsSnap.forEach((userNode) => {
        const uid = userNode.key;
        userNode.forEach((actChild) => {
          const val = actChild.val();
          if (val && val.type === 'cuff') {
            updates[`admin_actions/${uid}/${actChild.key}`] = null;
          }
        });
      });
    }

    if (Object.keys(updates).length > 0) {
      await fbApi.update(fbApi.ref(fbDb), updates);
    }

    // Bersihkan state lokal & cache visual secara instan
    rpState.cuffedUntil = 0;
    rpState.isCuffed = false;
    delete rpState.cuffed;
    delete rpState.handcuffed;
    delete rpState.isArrested;
    delete rpState.jailed;
    delete rpState.jailUntil;
    saveRpState(false);
    updateRpHud(true);
    syncLocalPlayer(performance.now(), true);

    adminUsersDirectoryCache.forEach((entry) => {
      entry.cuffedUntil = 0;
      entry.isCuffed = false;
    });
    onlinePlayersMap.forEach((pData, pid) => {
      onlinePlayersMap.set(pid, { ...pData, cuffedUntil: 0, isCuffed: false });
      const rpEntry = remotePlayers.get(pid);
      if (rpEntry) {
        rpEntry.cuffedUntil = 0;
        if (rpEntry.lastData) {
          rpEntry.lastData.cuffedUntil = 0;
          rpEntry.lastData.isCuffed = false;
        }
        rpEntry.renderedTag = '';
      }
    });

    const pushPromises = [];
    onlineUids.forEach((uid) => {
      if (uid === myPlayerId) return;
      pushPromises.push(fbApi.push(fbApi.ref(fbDb, `admin_actions/${uid}`), {
        type: 'uncuff',
        by: byLabel,
        createdAt: nowTs
      }).catch(() => {}));
    });
    await Promise.all(pushPromises);
    return { ok: true, count: uidSet.size };
  } catch {
    return { ok: false, count: 0 };
  }
}

async function adminResetAllActiveVehiclesGlobal() {
  if (!isAdmin || !fbApi || !fbDb) return { ok: false, count: 0 };
  const byLabel = `Admin (${rpState.playerName || 'Admin'})`;
  const nowTs = Date.now();
  const updates = {};
  const affectedUids = new Set();

  try {
    const [usersSnap, playersSnap, vehiclesSnap] = await Promise.all([
      fbApi.get(fbApi.ref(fbDb, 'users')).catch(() => null),
      fbApi.get(fbApi.ref(fbDb, 'players')).catch(() => null),
      fbApi.get(fbApi.ref(fbDb, 'vehicles')).catch(() => null)
    ]);

    let activeVehCount = 0;
    if (vehiclesSnap && vehiclesSnap.exists()) {
      vehiclesSnap.forEach((child) => {
        if (child.key) {
          activeVehCount += 1;
          affectedUids.add(child.key);
          updates[`vehicles/${child.key}`] = null;
        }
      });
    }

    if (usersSnap && usersSnap.exists()) {
      usersSnap.forEach((child) => {
        const uid = child.key;
        const v = child.val();
        if (!uid) return;
        if (v && v.vehicleStored === false) {
          affectedUids.add(uid);
        }
        updates[`users/${uid}/vehicleStored`] = true;
      });
    }

    const onlineUids = new Set();
    if (playersSnap && playersSnap.exists()) {
      playersSnap.forEach((child) => {
        const uid = child.key;
        if (!uid) return;
        onlineUids.add(uid);
        updates[`players/${uid}/isStored`] = true;
        updates[`players/${uid}/isDriving`] = false;
        updates[`players/${uid}/updatedAt`] = nowTs;
      });
    }

    if (Object.keys(updates).length > 0) {
      await fbApi.update(fbApi.ref(fbDb), updates);
    }

    // Kembalikan kendaraan lokal & hapus semua visual kendaraan remote
    if (typeof storePersonalVehicle === 'function') {
      storePersonalVehicle({ force: true, silent: true });
    } else {
      if (isDriving && typeof toggleScooterMount === 'function') toggleScooterMount();
      rpState.vehicleStored = true;
      if (scooter && scooter.root) scooter.root.visible = false;
      saveRpState(false);
    }
    syncLocalPlayer(performance.now(), true);

    adminUsersDirectoryCache.forEach((entry) => {
      entry.vehicleStored = true;
    });
    onlinePlayersMap.forEach((pData, pid) => {
      onlinePlayersMap.set(pid, { ...pData, isStored: true, isDriving: false });
    });
    if (typeof remoteVehicles !== 'undefined' && remoteVehicles) {
      Array.from(remoteVehicles.keys()).forEach((pid) => {
        if (typeof removeRemoteVehicle === 'function') removeRemoteVehicle(pid);
      });
    }

    const pushPromises = [];
    onlineUids.forEach((uid) => {
      if (uid === myPlayerId) return;
      pushPromises.push(fbApi.push(fbApi.ref(fbDb, `admin_actions/${uid}`), {
        type: 'admin_store_vehicle',
        by: byLabel,
        createdAt: nowTs
      }).catch(() => {}));
    });
    await Promise.all(pushPromises);
    return { ok: true, count: Math.max(activeVehCount, affectedUids.size) };
  } catch {
    return { ok: false, count: 0 };
  }
}

Object.defineProperties(window.Priangan, {
  peer: { get: () => voicePeerInstance, configurable: true },
  voicePeer: { get: () => voicePeerInstance, configurable: true },
  radioPeer: { get: () => radioPeerInstance, configurable: true },
  voicePeers: { get: () => voicePeers, configurable: true },
  radioPeers: { get: () => radioPeers, configurable: true }
});
Object.assign(window.Priangan, {
  initNetwork: initFirebaseCore,
  initVoicePeerInstance,
  initRadioPeerInstance,
  evaluateVoiceProximity,
  evaluateRadioChannelPeers,
  setRadioChannel,
  enforceRadioChannelAccess,
  setRadioTransmitActive,
  cleanupVoiceChatFull,
  cleanupRadioSystem,
  toggleVoiceMic,
  getRadioChannelMeta,
  adminApplyCharacterToPlayer,
  clearPlayerCuffStatusInFirebase,
  adminUncuffOrResetPlayer,
  fetchAdminUsersDirectory,
  getAdminPlayerLabel,
  adminUncuffPlayer,
  adminResetPlayerPosition,
  adminHealRevivePlayer,
  adminResetAllCuffsGlobal,
  adminResetAllActiveVehiclesGlobal,
  DEFAULT_SPAWN_POS,
  sanitizeLastPos,
  captureCurrentLastPos,
  syncLastPosToFirebase,
  loadLastPosBackup,
  resolveSpawnPosForUser,
  executeMoneyTransaction,
  transferBetweenCashAndBank
});
window.setRadioChannel = setRadioChannel;
window.toggleVoiceMic = toggleVoiceMic;
window.handleLogout = handleLogout;
window.performPlayerResign = performPlayerResign;
window.rejectPendingInvite = rejectPendingInvite;
window.adminApplyCharacterToPlayer = adminApplyCharacterToPlayer;
