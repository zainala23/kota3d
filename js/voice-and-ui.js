// =========================================================================
// js/voice-and-ui.js — PeerJS Proximity Voice, Priangan Phone, Radio Walkie-Talkie, HUD, Admin & Kontrol
// =========================================================================
window.Priangan = window.Priangan || {};

// =========================================================================
// 8. INPUT KEYBOARD, MOTOR MATIC (F), ADMIN (F2), SETTINGS & KAMERA
// =========================================================================
const keys = Object.create(null);
let isPointerLocked = false;
let lastPointerUnlockAt = 0;
let isHudHidden = false;
let cameraYaw = 0.32;     // sudut horizontal kamera
let cameraPitch = 0.28;   // sudut vertikal kamera
const CAMERA_DIST = 6.2;
const MOUSE_SENSITIVITY = 0.0022;


const hudNameText = document.getElementById('hud-name-text');
const hudHpText = document.getElementById('hud-hp-text');
const hudHpBar = document.getElementById('hud-hp-bar');
const hudHungerText = document.getElementById('hud-hunger-text');
const hudHungerBar = document.getElementById('hud-hunger-bar');
const hudThirstText = document.getElementById('hud-thirst-text');
const hudThirstBar = document.getElementById('hud-thirst-bar');
const hudStaminaText = document.getElementById('hud-stamina-text');
const hudStaminaBar = document.getElementById('hud-stamina-bar');
const hudCashText = document.getElementById('hud-cash-text');
const hudBankText = document.getElementById('hud-bank-text');
const hudJobText = document.getElementById('hud-job-text');
const hudOrgText = document.getElementById('hud-org-text');
const vehicleBadgeEl = document.getElementById('vehicle-badge');

const hudQuickBarEl = document.getElementById('hud-quick-bar');
const hudMenuToggleEl = document.getElementById('hud-menu-toggle');
const hudVoiceStatusChipEl = document.getElementById('hud-voice-status-chip');
const hudAudioUnlockBtnEl = document.getElementById('hud-audio-unlock-btn');
const hudVoiceDrawerStatusEl = document.getElementById('hud-voice-drawer-status');
const hudMenuDrawerEl = document.getElementById('hud-menu-drawer');
const qbtnSettingsEl = document.getElementById('qbtn-settings');
const qbtnOrgEl = document.getElementById('qbtn-org');
const qbtnPlayersEl = document.getElementById('qbtn-players');
const qbtnChatEl = document.getElementById('qbtn-chat');
const qbtnHideHudEl = document.getElementById('qbtn-hide-hud');
const qbtnTouchModeEl = document.getElementById('qbtn-touch-mode');
const qbtnInventoryEl = document.getElementById('qbtn-inventory');
const qbtnJobMenuEl = document.getElementById('qbtn-job-menu');
const qbtnVehicleEl = document.getElementById('qbtn-vehicle');
const qbtnTataRuangEl = document.getElementById('qbtn-tata-ruang');
const qbtnAdminEl = document.getElementById('qbtn-admin');

const navBannerEl = document.getElementById('nav-banner');
const navArrowEl = document.getElementById('nav-arrow');
const navLabelEl = document.getElementById('nav-label');
const navDistEl = document.getElementById('nav-dist');
const navCancelBtn = document.getElementById('nav-cancel-btn');

const interactPromptEl = document.getElementById('interact-prompt');
const toastStackEl = document.getElementById('toast-stack');

const shopModalEl = document.getElementById('shop-modal');
const shopCloseBtn = document.getElementById('shop-close-btn');
const shopCashText = document.getElementById('shop-cash-text');
const shopSlotsTextEl = document.getElementById('shop-slots-text');
const shopMenuListEl = document.getElementById('shop-menu-list');

const jobMenuModalEl = document.getElementById('job-menu-modal');
const jobMenuCloseBtn = document.getElementById('job-menu-close-btn');
const jobMenuCashTextEl = document.getElementById('job-menu-cash-text');
const jobMenuSlotsTextEl = document.getElementById('job-menu-slots-text');
const jobMenuBodyEl = document.getElementById('job-menu-body');

const selfServiceModalEl = document.getElementById('self-service-modal');
const selfServiceCloseBtn = document.getElementById('self-service-close-btn');
const selfServiceCashTextEl = document.getElementById('self-service-cash-text');
const selfServiceSlotsTextEl = document.getElementById('self-service-slots-text');
const selfServiceStatusBannerEl = document.getElementById('self-service-status-banner');
const selfServiceMenuListEl = document.getElementById('self-service-menu-list');

const offerPopupEl = document.getElementById('offer-popup');
const offerPopupMsgEl = document.getElementById('offer-popup-msg');
const offerPopupCashTextEl = document.getElementById('offer-popup-cash-text');
const offerPopupSplitNoteEl = document.getElementById('offer-popup-split-note');
const offerAcceptBtn = document.getElementById('offer-accept-btn');
const offerRejectBtn = document.getElementById('offer-reject-btn');

const inventoryModalEl = document.getElementById('inventory-modal');
const inventoryCloseBtn = document.getElementById('inventory-close-btn');
const inventorySlotsTextEl = document.getElementById('inventory-slots-text');
const inventoryCashTextEl = document.getElementById('inventory-cash-text');
const inventoryGridEl = document.getElementById('inventory-grid');
const inventorySelTitleEl = document.getElementById('inventory-sel-title');
const inventorySelDescEl = document.getElementById('inventory-sel-desc');
const inventorySelQtyEl = document.getElementById('inventory-sel-qty');
const inventoryActionRowEl = document.getElementById('inventory-action-row');
const invUseBtn = document.getElementById('inv-use-btn');
const invGiveBtn = document.getElementById('inv-give-btn');
const invDropBtn = document.getElementById('inv-drop-btn');
const inventoryDropConfirmEl = document.getElementById('inventory-drop-confirm');
const inventoryDropConfirmTextEl = document.getElementById('inventory-drop-confirm-text');
const invDropOneBtn = document.getElementById('inv-drop-one-btn');
const invDropAllBtn = document.getElementById('inv-drop-all-btn');
const invDropCancelBtn = document.getElementById('inv-drop-cancel-btn');

const warungModalEl = document.getElementById('warung-modal');
const warungCloseBtn = document.getElementById('warung-close-btn');
const warungCashTextEl = document.getElementById('warung-cash-text');
const warungSlotsTextEl = document.getElementById('warung-slots-text');
const warungMenuListEl = document.getElementById('warung-menu-list');

const atmModalEl = document.getElementById('atm-modal');
const atmCloseBtn = document.getElementById('atm-close-btn');
const atmCashText = document.getElementById('atm-cash-text');
const atmBankText = document.getElementById('atm-bank-text');

const policeRpModalEl = document.getElementById('police-rp-modal');
const policeRpCloseBtn = document.getElementById('police-rp-close-btn');
const policeRpTargetDescEl = document.getElementById('police-rp-target-desc');
const policeRpKtpBoxEl = document.getElementById('police-rp-ktp-box');
const ktpNameEl = document.getElementById('ktp-name');
const ktpUidEl = document.getElementById('ktp-uid');
const ktpOrgEl = document.getElementById('ktp-org');
const ktpJobEl = document.getElementById('ktp-job');
const ktpPaguyubanEl = document.getElementById('ktp-paguyuban');
const ktpPublicRepEl = document.getElementById('ktp-public-rep');
const ktpStreetRepEl = document.getElementById('ktp-street-rep');
const ktpSimEl = document.getElementById('ktp-sim');
const ktpStatusEl = document.getElementById('ktp-status');
const policeBtnKtpEl = document.getElementById('police-btn-ktp');
const policeBtnFineEl = document.getElementById('police-btn-fine');
const policeBtnNoSimFineEl = document.getElementById('police-btn-nosim-fine');
const policeBtnCuffEl = document.getElementById('police-btn-cuff');

const hudDutyChipEl = document.getElementById('hud-duty-chip');
const hudPolicyBannerEl = document.getElementById('hud-policy-banner');
const settingsPolicyBoardEl = document.getElementById('settings-policy-board');
const medicAlertBannerEl = document.getElementById('medic-alert-banner');
const medicAlertTextEl = document.getElementById('medic-alert-text');
const downedBannerEl = document.getElementById('downed-banner');
const downedTimerTextEl = document.getElementById('downed-timer-text');
const downedRespawnBtn = document.getElementById('downed-respawn-btn');
const cuffedBannerEl = document.getElementById('cuffed-banner');
const cuffedTimerTextEl = document.getElementById('cuffed-timer-text');

const jobCenterModalEl = document.getElementById('job-center-modal');
const jobCenterCloseBtn = document.getElementById('job-center-close-btn');
const jobCenterActiveText = document.getElementById('job-center-active-text');
const jobCenterListEl = document.getElementById('job-center-list');

const pengepulModalEl = document.getElementById('pengepul-modal');
const pengepulCloseBtn = document.getElementById('pengepul-close-btn');
const pengepulCashTextEl = document.getElementById('pengepul-cash-text');
const pengepulCountTextEl = document.getElementById('pengepul-count-text');
const pengepulItemsListEl = document.getElementById('pengepul-items-list');
const pengepulSellAllBtn = document.getElementById('pengepul-sell-all-btn');

const vehicleModalEl = document.getElementById('vehicle-modal');
const vehicleCloseBtn = document.getElementById('vehicle-close-btn');
const vehicleCashTextEl = document.getElementById('vehicle-cash-text');
const vehicleActiveTextEl = document.getElementById('vehicle-active-text');
const vehicleColorBarEl = document.getElementById('vehicle-color-bar');
const vehicleListEl = document.getElementById('vehicle-list');

const qbtnGpsEl = document.getElementById('qbtn-gps');
const gpsModalEl = document.getElementById('gps-modal');
const gpsCloseBtn = document.getElementById('gps-close-btn');
const gpsActiveTextEl = document.getElementById('gps-active-text');
const gpsCancelActiveBtn = document.getElementById('gps-cancel-active-btn');
const gpsListEl = document.getElementById('gps-list');

const publicInfoModalEl = document.getElementById('public-info-modal');
const publicInfoCloseBtn = document.getElementById('public-info-close-btn');
const publicInfoBodyEl = document.getElementById('public-info-body');

const qbtnHouseEl = document.getElementById('qbtn-house');
const qbtnTransferEl = document.getElementById('qbtn-transfer');
const qbtnVoiceEl = document.getElementById('qbtn-voice');
const houseModalEl = document.getElementById('house-modal');
const houseCloseBtn = document.getElementById('house-close-btn');
const houseCashTextEl = document.getElementById('house-cash-text');
const houseTreasuryTextEl = document.getElementById('house-treasury-text');
const houseVacantTextEl = document.getElementById('house-vacant-text');
const houseDetailCardEl = document.getElementById('house-detail-card');
const houseListEl = document.getElementById('house-list');

const transferModalEl = document.getElementById('transfer-modal');
const transferCloseBtn = document.getElementById('transfer-close-btn');
const transferCashTextEl = document.getElementById('transfer-cash-text');
const transferModeBadgeEl = document.getElementById('transfer-mode-badge');
const transferTabNearbyBtn = document.getElementById('transfer-tab-nearby');
const transferTabOnlineBtn = document.getElementById('transfer-tab-online');
const transferRecipientListEl = document.getElementById('transfer-recipient-list');
const transferFormEl = document.getElementById('transfer-form');
const transferSelectedLabelEl = document.getElementById('transfer-selected-label');
const transferAmountInputEl = document.getElementById('transfer-amount-input');
const transferSubmitBtn = document.getElementById('transfer-submit-btn');
const atmOpenTransferBtn = document.getElementById('atm-open-transfer-btn');
const playerListTransferBtn = document.getElementById('player-list-transfer-btn');

const adminHousingStatsTextEl = document.getElementById('admin-housing-stats-text');
const adminExpandHousingBtn = document.getElementById('admin-expand-housing-btn');
const adminTpLatestHouseBtn = document.getElementById('admin-tp-latest-house-btn');

const settingsGpsBtn = document.getElementById('settings-gps-btn');


let lastRenderedHp = -1;
let lastRenderedHunger = -1;
let lastRenderedThirst = -1;
let lastRenderedStamina = -1;
let lastRenderedCash = -1;
let lastRenderedBank = -1;
let lastRenderedJob = '__init__';
let lastRenderedOrg = '__init__';
let lastRenderedPlayerName = '__init__';
let isPhoneOpen = false;
let activePhoneApp = 'chat';
let isWalkieOpen = false;
let localRadioChannel = 0; // 0 = OFF, 1..99 = aktif
let localRadioTransmitting = false;

function updateRpHud(force = false) {
  const hpInt = Math.ceil(rpState.hp);
  const hungerInt = Math.round(rpState.hunger);
  const thirstInt = Math.round(rpState.thirst);
  const staminaInt = Math.round(rpState.stamina ?? 100);
  const playerNameLabel = String(rpState.playerName || 'Warga').trim() || 'Warga';
  const activeJobTitle = rpState.activeJobId && JOB_MAP[rpState.activeJobId]
    ? JOB_MAP[rpState.activeJobId].shortTitle
    : 'Warga';
  const orgLabel = rpState.rankLevel >= 1 && rpState.rankTitle
    ? rpState.rankTitle
    : 'Warga Biasa';

  if (hudNameText && (force || playerNameLabel !== lastRenderedPlayerName)) {
    lastRenderedPlayerName = playerNameLabel;
    hudNameText.textContent = playerNameLabel;
  }

  if (force || hpInt !== lastRenderedHp) {
    lastRenderedHp = hpInt;
    hudHpText.textContent = `${hpInt}%`;
    hudHpBar.style.width = `${hpInt}%`;
    hudHpBar.classList.toggle('is-low', hpInt <= 35);
  }

  if (force || hungerInt !== lastRenderedHunger) {
    lastRenderedHunger = hungerInt;
    hudHungerText.textContent = `${hungerInt}%`;
    hudHungerBar.style.width = `${hungerInt}%`;
  }

  if (force || thirstInt !== lastRenderedThirst) {
    lastRenderedThirst = thirstInt;
    hudThirstText.textContent = `${thirstInt}%`;
    hudThirstBar.style.width = `${thirstInt}%`;
  }

  if (hudStaminaText && hudStaminaBar && (force || staminaInt !== lastRenderedStamina)) {
    lastRenderedStamina = staminaInt;
    hudStaminaText.textContent = `${staminaInt}%`;
    hudStaminaBar.style.width = `${staminaInt}%`;
  }

  if (force || rpState.cash !== lastRenderedCash) {
    lastRenderedCash = rpState.cash;
    const formattedCash = formatRupiah(rpState.cash);
    hudCashText.textContent = formattedCash;
    shopCashText.textContent = formattedCash;
    atmCashText.textContent = formattedCash;
    if (inventoryCashTextEl) inventoryCashTextEl.textContent = formattedCash;
    if (warungCashTextEl) warungCashTextEl.textContent = formattedCash;
    if (jobMenuCashTextEl) jobMenuCashTextEl.textContent = formattedCash;
    if (selfServiceCashTextEl) selfServiceCashTextEl.textContent = formattedCash;
    if (offerPopupCashTextEl) offerPopupCashTextEl.textContent = formattedCash;
    if (pengepulCashTextEl) pengepulCashTextEl.textContent = formattedCash;
    if (vehicleCashTextEl) vehicleCashTextEl.textContent = formattedCash;
    if (houseCashTextEl) houseCashTextEl.textContent = formattedCash;
    if (transferCashTextEl) transferCashTextEl.textContent = formattedCash;
  }

  if (force || rpState.bank !== lastRenderedBank) {
    lastRenderedBank = rpState.bank;
    const formattedBank = formatRupiah(rpState.bank);
    hudBankText.textContent = formattedBank;
    atmBankText.textContent = formattedBank;
  }

  if (force || activeJobTitle !== lastRenderedJob) {
    lastRenderedJob = activeJobTitle;
    hudJobText.textContent = activeJobTitle;
    jobCenterActiveText.textContent = activeJobTitle;
  }

  if (force || orgLabel !== lastRenderedOrg) {
    lastRenderedOrg = orgLabel;
    hudOrgText.textContent = orgLabel;
  }

  if (qbtnJobMenuEl) {
    const hasWorkingRole = Boolean((rpState.activeJobId && JOB_MAP[rpState.activeJobId]) || (rpState.rankLevel >= 1 && rpState.orgId !== 'warga'));
    qbtnJobMenuEl.classList.toggle('has-job', hasWorkingRole);
  }

  hudJobText.classList.toggle('is-duty', Boolean(rpState.onDuty));
  if (hudDutyChipEl) {
    const nowTs = Date.now();
    const isCuffedNow = Number(rpState.cuffedUntil || 0) > nowTs;
    if (rpState.isDowned) {
      hudDutyChipEl.textContent = 'DARURAT · PINGSAN';
      hudDutyChipEl.className = 'hud-duty-chip is-visible is-alert';
    } else if (isCuffedNow) {
      const remCuff = Math.max(1, Math.ceil((rpState.cuffedUntil - nowTs) / 1000));
      hudDutyChipEl.textContent = `DIBORGOL · ${remCuff}d`;
      hudDutyChipEl.className = 'hud-duty-chip is-visible is-cuffed';
    } else if (rpState.onDuty) {
      const isGovSalaryRole = FORMAL_DEPT_IDS.includes(rpState.orgId) || (rpState.orgId === 'pemkot' && rpState.rankLevel >= 1);
      if (isGovSalaryRole && typeof dutySalaryElapsedMs === 'number') {
        const remSec = Math.max(1, Math.ceil((180000 - dutySalaryElapsedMs) / 1000));
        const mm = String(Math.floor(remSec / 60)).padStart(2, '0');
        const ss = String(remSec % 60).padStart(2, '0');
        hudDutyChipEl.textContent = `ON DUTY · Gaji ${mm}:${ss}`;
      } else {
        hudDutyChipEl.textContent = rpState.carryProp === 'box'
          ? 'ON DUTY · Membawa Kardus'
          : (rpState.carryProp === 'tray' ? 'ON DUTY · Membawa Nampan' : 'ON DUTY · Siap Tugas 3D');
      }
      hudDutyChipEl.className = 'hud-duty-chip is-visible';
    } else {
      hudDutyChipEl.className = 'hud-duty-chip';
      hudDutyChipEl.textContent = '';
    }
  }
  if (localRadioChannel >= 1 && localRadioChannel <= 5 && typeof enforceRadioChannelAccess === 'function') {
    enforceRadioChannelAccess();
  }
  if (isPhoneOpen && activePhoneApp === 'mbanking' && typeof renderPrianganPhoneBody === 'function') {
    renderPrianganPhoneBody();
  }
}

function showToast(message, isError = false) {
  const el = document.createElement('div');
  el.className = isError ? 'toast-item is-error' : 'toast-item';
  el.textContent = message;
  toastStackEl.appendChild(el);

  while (toastStackEl.children.length > 3) {
    toastStackEl.removeChild(toastStackEl.firstElementChild);
  }

  window.setTimeout(() => {
    if (el.parentNode) el.parentNode.removeChild(el);
  }, 2800);
}

// Status Pekerjaan Fisik Real-Time 3D, Duty & Waypoint (Nol Minigame Pop-Up)

function renderGpsModal() {
  if (!gpsListEl || !gpsActiveTextEl) return;
  if (navGuide) {
    const dist = Math.round(Math.hypot(player.root.position.x - navGuide.x, player.root.position.z - navGuide.z));
    gpsActiveTextEl.textContent = `GPS Aktif: ${navGuide.label} (${dist} m)`;
    if (gpsCancelActiveBtn) gpsCancelActiveBtn.style.display = 'inline-flex';
  } else {
    gpsActiveTextEl.textContent = 'GPS Saat Ini: Tidak ada tujuan aktif';
    if (gpsCancelActiveBtn) gpsCancelActiveBtn.style.display = 'none';
  }

  gpsListEl.innerHTML = '';
  const px = player.root.position.x;
  const pz = player.root.position.z;

  GPS_ZONE_DESTINATIONS.forEach((zone) => {
    const sec = document.createElement('div');
    sec.className = 'jm-section';
    const head = document.createElement('div');
    head.className = 'jm-section-head';
    const title = document.createElement('div');
    title.className = 'jm-section-title';
    title.textContent = zone.zoneTitle;
    head.appendChild(title);
    sec.appendChild(head);

    zone.items.forEach((loc) => {
      const dist = Math.round(Math.hypot(px - loc.x, pz - loc.z));
      const row = document.createElement('div');
      row.className = 'menu-row';

      const info = document.createElement('div');
      info.className = 'menu-info';
      const nm = document.createElement('div');
      nm.className = 'menu-name';
      nm.textContent = `${loc.name} · ${dist} m`;
      const desc = document.createElement('div');
      desc.className = 'menu-desc';
      desc.textContent = loc.desc;
      info.append(nm, desc);

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn-primary';
      btn.textContent = 'Arahkan GPS';
      btn.addEventListener('click', () => {
        navGuide = {
          x: loc.x,
          z: loc.z,
          label: loc.name,
          colorHex: loc.colorHex || 0x38bdf8,
          arrivalText: `📍 Anda telah tiba di ${loc.name}!`
        };
        closeModal();
        showToast(`GPS diarahkan ke ${loc.name} (${dist} m)!`);
      });

      row.append(info, btn);
      sec.appendChild(row);
    });
    gpsListEl.appendChild(sec);
  });
}

function renderPublicInfoModal() {
  if (!publicInfoBodyEl) return;
  publicInfoBodyEl.innerHTML = '';

  const policyWrap = document.createElement('div');
  renderPublicCityPolicyBoard(policyWrap);
  publicInfoBodyEl.appendChild(policyWrap);

  const newsGroup = document.createElement('div');
  newsGroup.className = 'settings-group';
  newsGroup.style.marginTop = '12px';

  const newsTitle = document.createElement('div');
  newsTitle.className = 'settings-group-title';
  newsTitle.textContent = '📰 Berita Jurnalis & Pengumuman Terkini Kota Priangan Baru';
  newsGroup.appendChild(newsTitle);

  if (recentCityNewsFeed.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'menu-desc';
    empty.textContent = publicInfoBoardState.latestNews;
    newsGroup.appendChild(empty);
  } else {
    recentCityNewsFeed.forEach((item) => {
      const row = document.createElement('div');
      row.className = 'menu-row';
      const info = document.createElement('div');
      info.className = 'menu-info';
      const nm = document.createElement('div');
      nm.className = 'menu-name';
      nm.textContent = item.author;
      const desc = document.createElement('div');
      desc.className = 'menu-desc';
      desc.textContent = item.text;
      info.append(nm, desc);
      row.appendChild(info);
      newsGroup.appendChild(row);
    });
  }
  publicInfoBodyEl.appendChild(newsGroup);
}


let activeModal = null; // null | 'cart' | 'inventory' | 'warung' | 'job_menu' | 'self_service' | 'atm' | 'police_rp' | 'job_center' | 'admin' | 'org' | 'balaikota' | 'invite' | 'tata_ruang' | 'plot' | 'angkot' | 'fashion_shop' | 'wardrobe' | 'settings'
let activeWardrobeLabel = 'Lemari Pakaian Rumah';
let activePlotContext = null;
let activeHalteId = null;
let activeSelfServiceKioskId = null;
let selectedJobMenuTargetUid = null;
let pendingIncomingOffer = null;
let currentOfferListeningUid = null;
let myOfferUnsub = null;
let currentUserJobListeningUid = null;
let myUserJobUnsub = null;
const processedOfferIds = new Set();
let isTataRuangMode = false;
let nearestInteractable = null;
let savedCamYawBeforePreview = null;
let savedCamPitchBeforePreview = null;

const fashionModalEl = document.getElementById('fashion-modal');
const fashionCloseBtn = document.getElementById('fashion-close-btn');
const fashionCashTextEl = document.getElementById('fashion-cash-text');
const fashionBankTextEl = document.getElementById('fashion-bank-text');
const fashionPreviewSummaryEl = document.getElementById('fashion-preview-summary');
const fashionResetPreviewBtn = document.getElementById('fashion-reset-preview-btn');
const fashionTabRowEl = document.getElementById('fashion-tab-row');
const fashionColorTargetRowEl = document.getElementById('fashion-color-target-row');
const fashionColorGridEl = document.getElementById('fashion-color-grid');
const fashionCatalogListEl = document.getElementById('fashion-catalog-list');

const wardrobeModalEl = document.getElementById('wardrobe-modal');
const wardrobeCloseBtn = document.getElementById('wardrobe-close-btn');
const wardrobeLocationTextEl = document.getElementById('wardrobe-location-text');
const wardrobeCountTextEl = document.getElementById('wardrobe-count-text');
const wardrobePresetsRowEl = document.getElementById('wardrobe-presets-row');
const wardrobeTabRowEl = document.getElementById('wardrobe-tab-row');
const wardrobeColorTargetRowEl = document.getElementById('wardrobe-color-target-row');
const wardrobeColorGridEl = document.getElementById('wardrobe-color-grid');
const wardrobeItemsListEl = document.getElementById('wardrobe-items-list');

const kitchenModalEl = document.getElementById('kitchen-modal');
const kitchenCloseBtn = document.getElementById('kitchen-close-btn');
const kitchenSlotsTextEl = document.getElementById('kitchen-slots-text');
const kitchenStaminaTextEl = document.getElementById('kitchen-stamina-text');
const kitchenRecipesListEl = document.getElementById('kitchen-recipes-list');

const stashModalEl = document.getElementById('stash-modal');
const stashCloseBtn = document.getElementById('stash-close-btn');
const stashInvCountTextEl = document.getElementById('stash-inv-count-text');
const stashBoxCountTextEl = document.getElementById('stash-box-count-text');
const stashInvListEl = document.getElementById('stash-inv-list');
const stashBoxListEl = document.getElementById('stash-box-list');

const paguyubanModalEl = document.getElementById('paguyuban-modal');
const paguyubanCloseBtn = document.getElementById('paguyuban-close-btn');
const pgySelfNameEl = document.getElementById('pgy-self-name');
const pgyNearbyCountEl = document.getElementById('pgy-nearby-count');
const pgyPublicRepEl = document.getElementById('pgy-public-rep');
const paguyubanModalBodyEl = document.getElementById('paguyuban-modal-body');

const blackmarketModalEl = document.getElementById('blackmarket-modal');
const blackmarketCloseBtn = document.getElementById('blackmarket-close-btn');
const bmCashTextEl = document.getElementById('blackmarket-cash-text');
const bmStreetRepTextEl = document.getElementById('blackmarket-rep-text');
const blackmarketListEl = document.getElementById('blackmarket-list');

let fashionActiveTab = 'tops';
let fashionColorTarget = 'top';
let wardrobeActiveTab = 'tops';
let wardrobeColorTarget = 'top';
let fashionPreviewState = {
  gender: rpState.gender,
  hairStyle: rpState.hairStyle,
  outfitId: rpState.outfitId,
  bottomId: rpState.bottomId,
  topColor: rpState.topColor,
  bottomColor: rpState.bottomColor,
  hijabColor: rpState.hijabColor,
  hatType: rpState.hatType
};

const tataRuangModalEl = document.getElementById('tata-ruang-modal');
const tataRuangCloseBtn = document.getElementById('tata-ruang-close-btn');
const tataRuangBadgeEl = document.getElementById('tata-ruang-badge');
const tataRuangBadgePanelBtn = document.getElementById('tata-ruang-panel-open-btn');
const trTreasuryTextEl = document.getElementById('tr-treasury-text');
const trBlocksTextEl = document.getElementById('tr-blocks-text');
const trModeStatusTextEl = document.getElementById('tr-mode-status-text');
const trToggleModeBtn = document.getElementById('tr-toggle-mode-btn');
const trExpandHousingBtn = document.getElementById('tr-expand-housing-btn');
const trTpHousingBtn = document.getElementById('tr-tp-housing-btn');

const qbtnFullscreenEl = document.getElementById('qbtn-fullscreen');
const settingsModalEl = document.getElementById('settings-modal');
const settingsCloseBtn = document.getElementById('settings-close-btn');
const settingsFpsToggleBtn = document.getElementById('settings-fps-toggle');
const settingsNametagToggleBtn = document.getElementById('settings-nametag-toggle');
const settingsFullscreenToggleBtn = document.getElementById('settings-fullscreen-toggle');
const settingsSensRangeEl = document.getElementById('settings-sens-range');
const settingsSensValEl = document.getElementById('settings-sens-val');
const settingsAccEmailEl = document.getElementById('settings-acc-email');
const settingsAccUidEl = document.getElementById('settings-acc-uid');
const settingsAccRoleEl = document.getElementById('settings-acc-role');
const settingsUnstuckBtn = document.getElementById('settings-unstuck-btn');
const settingsResignBtn = document.getElementById('settings-resign-btn');
const settingsLogoutBtn = document.getElementById('settings-logout-btn');
const settingsSaweriaCopyBtn = document.getElementById('settings-saweria-copy-btn');

const resignConfirmModalEl = document.getElementById('resign-confirm-modal');
const resignConfirmMsgEl = document.getElementById('resign-confirm-msg');
const resignConfirmBtn = document.getElementById('resign-confirm-btn');
const resignCancelBtn = document.getElementById('resign-cancel-btn');
let pendingResignCallback = null;

const plotModalEl = document.getElementById('plot-modal');
const plotCloseBtn = document.getElementById('plot-close-btn');
const plotTitleEl = document.getElementById('plot-modal-title');
const plotDescEl = document.getElementById('plot-modal-desc');
const plotStatusTextEl = document.getElementById('plot-status-text');
const plotTreasuryTextEl = document.getElementById('plot-treasury-text');
const plotActionsListEl = document.getElementById('plot-actions-list');

const angkotModalEl = document.getElementById('angkot-modal');
const angkotCloseBtn = document.getElementById('angkot-close-btn');
const angkotOriginTextEl = document.getElementById('angkot-origin-text');
const angkotFareCashTextEl = document.getElementById('angkot-fare-cash-text');
const angkotRoutesListEl = document.getElementById('angkot-routes-list');

function canUseTataRuang() {
  return Boolean(
    isAdmin ||
    (rpState.orgId === 'bidang_tatakota' && rpState.rankLevel >= 1) ||
    (rpState.orgId === 'pemkot' && rpState.rankLevel === 3)
  );
}

function applyTataRuangUiState() {
  const allowed = canUseTataRuang();
  if (!allowed) isTataRuangMode = false;
  document.querySelectorAll('.tata-ruang-only-ui').forEach((el) => {
    el.classList.toggle('is-authorized', allowed);
  });
  if (tataRuangBadgeEl) tataRuangBadgeEl.classList.toggle('is-visible', hasEnteredGame && allowed && isTataRuangMode);
  if (qbtnTataRuangEl) qbtnTataRuangEl.classList.toggle('is-active', allowed && isTataRuangMode);
}

function openModal(type, extra = null) {
  if (type === 'admin' && !isAdmin) return;
  if (type === 'balaikota') {
    activeBalaikotaTab = canGovernCityPolicy() ? 'govern' : 'public';
  }
  if ((type === 'tata_ruang' || type === 'urban_plot') && !canUseTataRuang()) {
    showToast('Akses Tata Ruang khusus Pegawai Bidang Tata Kota, Wali Kota, atau Admin.', true);
    return;
  }
  const resolvedModal = type === 'urban_plot'
    ? 'plot'
    : (type === 'self_service_kiosk' ? 'self_service' : type);
  if (typeof closeHudMenuDrawer === 'function') closeHudMenuDrawer();
  if (typeof isPhoneOpen !== 'undefined' && isPhoneOpen) setPrianganPhoneOpen(false);
  if (typeof isWalkieOpen !== 'undefined' && isWalkieOpen) toggleWalkiePanel(false);
  activeModal = resolvedModal;
  document.body.classList.add('has-active-modal');
  isTabOpen = false;
  if (playerListOverlayEl) playerListOverlayEl.classList.remove('is-open');
  for (const k in keys) keys[k] = false;
  if (typeof resetTouchInputs === 'function') resetTouchInputs();
  if (document.pointerLockElement === canvas && document.exitPointerLock) {
    try { document.exitPointerLock(); } catch {}
  }
  updateRpHud(true);

  if (resolvedModal === 'fashion_shop' || resolvedModal === 'wardrobe') {
    if (savedCamYawBeforePreview === null) {
      savedCamYawBeforePreview = cameraYaw;
      savedCamPitchBeforePreview = cameraPitch;
    }
    if (player && player.root) {
      cameraYaw = player.root.rotation.y + 0.22;
    }
    cameraPitch = 0.16;
  }

  if (resolvedModal === 'police_rp' && extra?.targetUid) {
    activePoliceTargetUid = extra.targetUid;
    renderPoliceRpModal();
  } else if (resolvedModal === 'cart') {
    renderShopMenu();
  } else if (resolvedModal === 'inventory') {
    renderInventoryModal();
  } else if (resolvedModal === 'warung') {
    renderWarungModal();
  } else if (resolvedModal === 'job_menu') {
    renderJobMenuModal();
  } else if (resolvedModal === 'self_service') {
    activeSelfServiceKioskId = extra?.kioskId || activeSelfServiceKioskId || 'dinkes';
    renderSelfServiceModal();
  } else if (resolvedModal === 'job_center') {
    renderJobCenter();
  } else if (resolvedModal === 'pengepul') {
    renderPengepulModal();
  } else if (resolvedModal === 'vehicle') {
    renderVehicleModal();
  } else if (resolvedModal === 'house') {
    houseConfirmSellId = null;
    renderHouseModal(extra?.houseId || null);
  } else if (resolvedModal === 'transfer') {
    if (extra?.mode === 'nearby' || extra?.mode === 'online') {
      activeTransferMode = extra.mode;
    } else {
      activeTransferMode = getNearbyPlayersForTransfer(4.0).length > 0 ? 'nearby' : 'online';
    }
    if (extra?.targetUid && extra.targetUid !== myPlayerId) {
      selectedTransferTargetUid = extra.targetUid;
      selectedTransferTargetName = extra.targetName || '';
    }
    renderTransferModal();
  } else if (resolvedModal === 'gps') {
    renderGpsModal();
  } else if (resolvedModal === 'public_info') {
    renderPublicInfoModal();
  } else if (resolvedModal === 'admin') {
    renderAdminPanel();
  } else if (resolvedModal === 'org') {
    renderOrgModal();
  } else if (resolvedModal === 'balaikota') {
    renderBalaiKotaModal();
  } else if (resolvedModal === 'tata_ruang') {
    renderTataRuangModal();
  } else if (resolvedModal === 'plot' && extra?.plotId) {
    activePlotContext = extra;
    renderPlotModal();
  } else if (resolvedModal === 'angkot' && extra?.halteId) {
    activeHalteId = extra.halteId;
    renderAngkotModal();
  } else if (resolvedModal === 'fashion_shop') {
    resetFashionPreviewToCurrent();
    renderFashionModal();
  } else if (resolvedModal === 'wardrobe') {
    activeWardrobeLabel = extra?.label || 'Lemari Pakaian Rumah';
    renderWardrobeModal();
  } else if (resolvedModal === 'kitchen') {
    renderKitchenModal();
  } else if (resolvedModal === 'stash') {
    renderStashModal();
  } else if (resolvedModal === 'paguyuban') {
    if (typeof renderPaguyubanModal === 'function') renderPaguyubanModal();
  } else if (resolvedModal === 'blackmarket') {
    if (typeof renderBlackMarketModal === 'function') renderBlackMarketModal();
  } else if (resolvedModal === 'settings') {
    if (typeof renderSettingsModal === 'function') renderSettingsModal();
  }

  if (shopModalEl) shopModalEl.classList.toggle('is-open', resolvedModal === 'cart');
  if (inventoryModalEl) inventoryModalEl.classList.toggle('is-open', resolvedModal === 'inventory');
  if (warungModalEl) warungModalEl.classList.toggle('is-open', resolvedModal === 'warung');
  if (jobMenuModalEl) jobMenuModalEl.classList.toggle('is-open', resolvedModal === 'job_menu');
  if (selfServiceModalEl) selfServiceModalEl.classList.toggle('is-open', resolvedModal === 'self_service');
  if (atmModalEl) atmModalEl.classList.toggle('is-open', resolvedModal === 'atm');
  if (transferModalEl) transferModalEl.classList.toggle('is-open', resolvedModal === 'transfer');
  if (policeRpModalEl) policeRpModalEl.classList.toggle('is-open', resolvedModal === 'police_rp');
  if (jobCenterModalEl) jobCenterModalEl.classList.toggle('is-open', resolvedModal === 'job_center');
  if (pengepulModalEl) pengepulModalEl.classList.toggle('is-open', resolvedModal === 'pengepul');
  if (vehicleModalEl) vehicleModalEl.classList.toggle('is-open', resolvedModal === 'vehicle');
  if (houseModalEl) houseModalEl.classList.toggle('is-open', resolvedModal === 'house');
  if (gpsModalEl) gpsModalEl.classList.toggle('is-open', resolvedModal === 'gps');
  if (publicInfoModalEl) publicInfoModalEl.classList.toggle('is-open', resolvedModal === 'public_info');
  if (adminModalEl) adminModalEl.classList.toggle('is-open', resolvedModal === 'admin');
  if (orgModalEl) orgModalEl.classList.toggle('is-open', resolvedModal === 'org');
  if (balaikotaModalEl) balaikotaModalEl.classList.toggle('is-open', resolvedModal === 'balaikota');
  if (inviteModalEl) inviteModalEl.classList.toggle('is-open', resolvedModal === 'invite');
  if (tataRuangModalEl) tataRuangModalEl.classList.toggle('is-open', resolvedModal === 'tata_ruang');
  if (plotModalEl) plotModalEl.classList.toggle('is-open', resolvedModal === 'plot');
  if (angkotModalEl) angkotModalEl.classList.toggle('is-open', resolvedModal === 'angkot');
  if (fashionModalEl) fashionModalEl.classList.toggle('is-open', resolvedModal === 'fashion_shop');
  if (wardrobeModalEl) wardrobeModalEl.classList.toggle('is-open', resolvedModal === 'wardrobe');
  if (kitchenModalEl) kitchenModalEl.classList.toggle('is-open', resolvedModal === 'kitchen');
  if (stashModalEl) stashModalEl.classList.toggle('is-open', resolvedModal === 'stash');
  if (paguyubanModalEl) paguyubanModalEl.classList.toggle('is-open', resolvedModal === 'paguyuban');
  if (blackmarketModalEl) blackmarketModalEl.classList.toggle('is-open', resolvedModal === 'blackmarket');
  if (settingsModalEl) settingsModalEl.classList.toggle('is-open', resolvedModal === 'settings');
  if (qbtnInventoryEl) qbtnInventoryEl.classList.toggle('is-active', resolvedModal === 'inventory');
  if (qbtnJobMenuEl) qbtnJobMenuEl.classList.toggle('is-active', resolvedModal === 'job_menu');
  if (qbtnVehicleEl) qbtnVehicleEl.classList.toggle('is-active', resolvedModal === 'vehicle');
  if (qbtnHouseEl) qbtnHouseEl.classList.toggle('is-active', resolvedModal === 'house');
  if (qbtnTransferEl) qbtnTransferEl.classList.toggle('is-active', resolvedModal === 'transfer');
  if (qbtnGpsEl) qbtnGpsEl.classList.toggle('is-active', resolvedModal === 'gps');
  if (qbtnSettingsEl) qbtnSettingsEl.classList.toggle('is-active', resolvedModal === 'settings');
  if (interactPromptEl) interactPromptEl.classList.remove('is-visible');
  if (pointerHintEl) pointerHintEl.classList.add('is-hidden');
  if (crosshairEl) crosshairEl.classList.remove('is-visible');
}

function closeModal() {
  if (!activeModal) return;
  const closingModal = activeModal;
  activeModal = null;
  document.body.classList.remove('has-active-modal');
  activePoliceTargetUid = null;
  activeWardrobeLabel = 'Lemari Pakaian Rumah';
  activePlotContext = null;
  activeHalteId = null;
  activeSelfServiceKioskId = null;
  houseConfirmSellId = null;
  if (closingModal === 'invite' && typeof pendingOrgInvite !== 'undefined') {
    pendingOrgInvite = null;
  }
  if (closingModal === 'fashion_shop' || closingModal === 'wardrobe') {
    if (player) updateCharacterAppearance(player, rpState);
    if (savedCamYawBeforePreview !== null) {
      cameraYaw = savedCamYawBeforePreview;
      cameraPitch = savedCamPitchBeforePreview;
      savedCamYawBeforePreview = null;
      savedCamPitchBeforePreview = null;
    }
  }
  if (shopModalEl) shopModalEl.classList.remove('is-open');
  if (inventoryModalEl) inventoryModalEl.classList.remove('is-open');
  if (warungModalEl) warungModalEl.classList.remove('is-open');
  if (jobMenuModalEl) jobMenuModalEl.classList.remove('is-open');
  if (selfServiceModalEl) selfServiceModalEl.classList.remove('is-open');
  if (atmModalEl) atmModalEl.classList.remove('is-open');
  if (transferModalEl) transferModalEl.classList.remove('is-open');
  if (policeRpModalEl) policeRpModalEl.classList.remove('is-open');
  if (jobCenterModalEl) jobCenterModalEl.classList.remove('is-open');
  if (pengepulModalEl) pengepulModalEl.classList.remove('is-open');
  if (vehicleModalEl) vehicleModalEl.classList.remove('is-open');
  if (houseModalEl) houseModalEl.classList.remove('is-open');
  if (gpsModalEl) gpsModalEl.classList.remove('is-open');
  if (publicInfoModalEl) publicInfoModalEl.classList.remove('is-open');
  if (adminModalEl) adminModalEl.classList.remove('is-open');
  if (orgModalEl) orgModalEl.classList.remove('is-open');
  if (balaikotaModalEl) balaikotaModalEl.classList.remove('is-open');
  if (inviteModalEl) inviteModalEl.classList.remove('is-open');
  if (tataRuangModalEl) tataRuangModalEl.classList.remove('is-open');
  if (plotModalEl) plotModalEl.classList.remove('is-open');
  if (angkotModalEl) angkotModalEl.classList.remove('is-open');
  if (fashionModalEl) fashionModalEl.classList.remove('is-open');
  if (wardrobeModalEl) wardrobeModalEl.classList.remove('is-open');
  if (kitchenModalEl) kitchenModalEl.classList.remove('is-open');
  if (stashModalEl) stashModalEl.classList.remove('is-open');
  if (paguyubanModalEl) paguyubanModalEl.classList.remove('is-open');
  if (blackmarketModalEl) blackmarketModalEl.classList.remove('is-open');
  if (settingsModalEl) settingsModalEl.classList.remove('is-open');
  if (qbtnInventoryEl) qbtnInventoryEl.classList.remove('is-active');
  if (qbtnJobMenuEl) qbtnJobMenuEl.classList.remove('is-active');
  if (qbtnVehicleEl) qbtnVehicleEl.classList.remove('is-active');
  if (qbtnHouseEl) qbtnHouseEl.classList.remove('is-active');
  if (qbtnTransferEl) qbtnTransferEl.classList.remove('is-active');
  if (qbtnGpsEl) qbtnGpsEl.classList.remove('is-active');
  if (qbtnSettingsEl) qbtnSettingsEl.classList.remove('is-active');
  if (pointerHintEl) pointerHintEl.classList.toggle('is-hidden', isMobileTouchMode || isPointerLocked || !hasEnteredGame || isChatOpen);
  if (crosshairEl) crosshairEl.classList.toggle('is-visible', !isMobileTouchMode && isPointerLocked && hasEnteredGame && !isChatOpen);
}

// =========================================================================
// 7A-BIS. SISTEM TATA RUANG DINAMIS, KAVLING BUILDER & HALTE ANGKOT
// =========================================================================
function getTataRuangBudgetOrgId() {
  return ORG_CONFIG[rpState.orgId] && rpState.orgId === 'bidang_tatakota' ? 'bidang_tatakota' : 'pemkot';
}

function renderTataRuangModal() {
  const tataOrg = getOrgData(getTataRuangBudgetOrgId());
  trTreasuryTextEl.textContent = formatRupiah(tataOrg.treasury);
  trBlocksTextEl.textContent = `${cityConfig.totalHousingBlocks} Blok Perumahan`;
  trModeStatusTextEl.textContent = isTataRuangMode
    ? 'Mode Tata Ruang: AKTIF (Marker Kavling Terlihat)'
    : 'Mode Tata Ruang: NONAKTIF';
  trToggleModeBtn.textContent = isTataRuangMode
    ? 'Nonaktifkan Mode Tata Ruang'
    : 'Aktifkan Mode Tata Ruang';
  trToggleModeBtn.className = isTataRuangMode ? 'btn-gold' : 'btn-primary';
}


function renderPlotModal() {
  if (!activePlotContext) return;
  const { plotId, label } = activePlotContext;
  const plotData = urbanPlotsMap.get(plotId) || null;
  const bType = plotData?.buildingType || null;
  const currentDef = bType ? PLOT_BUILDING_DEFS[bType] : null;
  const tataOrg = getOrgData(getTataRuangBudgetOrgId());

  plotTitleEl.textContent = `Tata Ruang · ${label}`;
  plotDescEl.textContent = 'Pilih tipe rumah warga, taman komplek, atau pos ronda untuk dibangun di kavling perumahan.';
  plotStatusTextEl.textContent = currentDef ? currentDef.name : 'Kavling Kosong';
  plotTreasuryTextEl.textContent = formatRupiah(tataOrg.treasury);

  plotActionsListEl.innerHTML = '';

  const choices = ['rumah_minimalis', 'rumah_besar', 'taman', 'pos_ronda'];

  choices.forEach((cid) => {
    const def = PLOT_BUILDING_DEFS[cid];
    const row = document.createElement('div');
    row.className = 'menu-row';
    const info = document.createElement('div');
    info.className = 'menu-info';
    const nm = document.createElement('div');
    nm.className = 'menu-name';
    nm.textContent = def.name;
    const ds = document.createElement('div');
    ds.className = 'menu-effect';
    ds.textContent = def.desc;
    info.appendChild(nm);
    info.appendChild(ds);

    const act = document.createElement('div');
    act.className = 'menu-action';
    const priceEl = document.createElement('span');
    priceEl.className = 'menu-price';
    priceEl.textContent = `Biaya ${formatRupiah(def.cost)}`;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = bType === cid ? 'btn-secondary' : 'btn-primary';
    btn.disabled = bType === cid;
    btn.textContent = bType === cid ? 'Terbangun' : 'Bangun';
    btn.addEventListener('click', () => buildOnActivePlot(cid));
    act.appendChild(priceEl);
    act.appendChild(btn);
    row.appendChild(info);
    row.appendChild(act);
    plotActionsListEl.appendChild(row);
  });

  if (bType) {
    const ctrlRow = document.createElement('div');
    ctrlRow.className = 'admin-btn-grid';
    ctrlRow.style.marginTop = '10px';
    const rotBtn = document.createElement('button');
    rotBtn.type = 'button';
    rotBtn.className = 'btn-gold';
    rotBtn.textContent = 'Putar Arah (+90°)';
    rotBtn.addEventListener('click', rotateActivePlot);

    const clrBtn = document.createElement('button');
    clrBtn.type = 'button';
    clrBtn.className = 'btn-danger';
    clrBtn.textContent = 'Kosongkan Kavling';
    clrBtn.addEventListener('click', clearActivePlot);

    ctrlRow.appendChild(rotBtn);
    ctrlRow.appendChild(clrBtn);
    plotActionsListEl.appendChild(ctrlRow);
  }
}


function renderAngkotModal() {
  const stops = getAllHalteStops();
  const origin = stops.find((s) => s.id === activeHalteId) || stops[0];
  angkotOriginTextEl.textContent = origin ? origin.name : 'Halte Priangan Baru';
  angkotFareCashTextEl.textContent = `${formatRupiah(ANGKOT_FARE)} · ${formatRupiah(rpState.cash)}`;
  angkotRoutesListEl.innerHTML = '';

  const px = player.root.position.x;
  const pz = player.root.position.z;

  stops.forEach((stop) => {
    const isHere = stop.id === activeHalteId;
    const distM = Math.round(Math.hypot(stop.x - px, stop.z - pz));
    const row = document.createElement('div');
    row.className = 'menu-row';
    const info = document.createElement('div');
    info.className = 'menu-info';
    const nm = document.createElement('div');
    nm.className = 'menu-name';
    nm.textContent = stop.name;
    const sub = document.createElement('div');
    sub.className = 'menu-effect';
    sub.textContent = isHere ? 'Lokasi Anda saat ini' : `${stop.subtitle} · Jarak ${distM} m`;
    info.appendChild(nm);
    info.appendChild(sub);

    const act = document.createElement('div');
    act.className = 'menu-action';
    const goBtn = document.createElement('button');
    goBtn.type = 'button';
    goBtn.className = isHere ? 'btn-secondary' : 'btn-success';
    goBtn.disabled = isHere;
    goBtn.textContent = isHere ? 'Di Sini' : `Naik (${formatRupiah(ANGKOT_FARE)})`;
    goBtn.addEventListener('click', () => {
      if (isHere) return;
      if (rpState.cash < ANGKOT_FARE) {
        showToast(`Uang tunai tidak cukup! Ongkos Angkot ${formatRupiah(ANGKOT_FARE)}.`, true);
        return;
      }
      rpState.cash -= ANGKOT_FARE;
      saveRpState();
      updateRpHud(true);
      addOrgTreasury('pemkot', Math.round(ANGKOT_FARE * 0.1));
      closeModal();
      teleportLocalPlayerTo(stop.x, stop.y, stop.z, `${stop.name} (Angkot -${formatRupiah(ANGKOT_FARE)})`);
    });
    act.appendChild(goBtn);
    row.appendChild(info);
    row.appendChild(act);
    angkotRoutesListEl.appendChild(row);
  });
}

function openTataRuangPanelOrToggle() {
  if (!canUseTataRuang()) {
    showToast('Mode Tata Ruang khusus Pegawai Bidang Tata Kota, Wali Kota, atau Admin.', true);
    return;
  }
  if (activeModal === 'tata_ruang') {
    closeModal();
  } else if (!activeModal) {
    openModal('tata_ruang');
  }
}

function resetFashionPreviewToCurrent() {
  fashionPreviewState = {
    gender: rpState.gender,
    hairStyle: rpState.hairStyle,
    outfitId: rpState.outfitId,
    bottomId: rpState.bottomId,
    topColor: rpState.topColor,
    bottomColor: rpState.bottomColor,
    hijabColor: rpState.hijabColor,
    hatType: rpState.hatType
  };
  updateCharacterAppearance(player, fashionPreviewState);
}


function getFashionItemName(list, id) {
  const found = list.find((it) => it.id === id);
  return found ? found.name : id;
}

function buildColorPaletteButtons(containerEl, selectedHex, onSelect) {
  containerEl.innerHTML = '';
  FABRIC_COLORS.forEach((c) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'fabric-swatch-btn' + (c.hex === selectedHex ? ' is-selected' : '');
    btn.style.backgroundColor = c.hex;
    btn.title = c.label;
    btn.setAttribute('aria-label', c.label);
    btn.addEventListener('click', () => onSelect(c.hex, c.label));
    containerEl.appendChild(btn);
  });
}

function applyEquippedFashionChoice(category, itemId, customColors = null) {
  if (category === 'tops') rpState.outfitId = itemId;
  else if (category === 'bottoms') rpState.bottomId = itemId;
  else if (category === 'hats') rpState.hatType = itemId;
  else if (category === 'hair') {
    if (rpState.gender === 'male' && itemId === 'hijab') {
      showToast('Model Hijab hanya tersedia untuk karakter Perempuan.', true);
      return;
    }
    rpState.hairStyle = itemId;
  }
  if (customColors) {
    if (customColors.topColor) rpState.topColor = customColors.topColor;
    if (customColors.bottomColor) rpState.bottomColor = customColors.bottomColor;
    if (customColors.hijabColor) rpState.hijabColor = customColors.hijabColor;
  }
  rpState.shirtColor = rpState.topColor;
  updateCharacterAppearance(player, rpState);
  saveRpState();
  updateRpHud(true);
  syncLocalPlayer(performance.now(), true);
}

function purchaseFashionItem(category, item) {
  const owned = isOutfitOwned(category, item.id, rpState.ownedOutfits);
  if (owned) {
    applyEquippedFashionChoice(category, item.id, {
      topColor: fashionPreviewState.topColor,
      bottomColor: fashionPreviewState.bottomColor,
      hijabColor: fashionPreviewState.hijabColor
    });
    showToast(`${item.name} dikenakan!`);
    renderFashionModal();
    return;
  }
  if (!spendPlayerMoney(item.price)) {
    showToast(`Saldo Tunai + Bank tidak cukup! Butuh ${formatRupiah(item.price)}.`, true);
    return;
  }
  const prefix = category === 'tops' ? 'top:' : (category === 'bottoms' ? 'bot:' : 'hat:');
  const key = `${prefix}${item.id}`;
  if (!rpState.ownedOutfits.includes(key)) {
    rpState.ownedOutfits.push(key);
  }

  if (item.price > 0) {
    const pasarShare = Math.round(item.price * 0.8);
    const pemkotShare = Math.max(0, item.price - pasarShare);
    if (pasarShare > 0) addBusinessTreasury('pasar_baru', pasarShare);
    if (pemkotShare > 0) addOrgTreasury('pemkot', pemkotShare);
  }

  applyEquippedFashionChoice(category, item.id, {
    topColor: fashionPreviewState.topColor,
    bottomColor: fashionPreviewState.bottomColor,
    hijabColor: fashionPreviewState.hijabColor
  });
  if (item.id === 'gamis' && rpState.gender === 'female') {
    rpState.hairStyle = 'hijab';
    fashionPreviewState.hairStyle = 'hijab';
    updateCharacterAppearance(player, rpState);
    saveRpState();
    syncLocalPlayer(performance.now(), true);
  }
  showToast(`Berhasil membeli & memakai ${item.name} (${formatRupiah(item.price)})!`);
  renderFashionModal();
}

function renderFashionModal() {
  fashionCashTextEl.textContent = formatRupiah(rpState.cash);
  fashionBankTextEl.textContent = formatRupiah(rpState.bank);

  fashionTabRowEl.querySelectorAll('[data-fashion-tab]').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.fashionTab === fashionActiveTab);
  });
  fashionColorTargetRowEl.querySelectorAll('[data-color-target]').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.colorTarget === fashionColorTarget);
  });

  const activeTargetHex = fashionColorTarget === 'hijab'
    ? fashionPreviewState.hijabColor
    : (fashionColorTarget === 'bottom' ? fashionPreviewState.bottomColor : fashionPreviewState.topColor);

  buildColorPaletteButtons(fashionColorGridEl, activeTargetHex, (hex) => {
    if (fashionColorTarget === 'hijab') fashionPreviewState.hijabColor = hex;
    else if (fashionColorTarget === 'bottom') fashionPreviewState.bottomColor = hex;
    else fashionPreviewState.topColor = hex;
    updateCharacterAppearance(player, fashionPreviewState);
    renderFashionModal();
  });

  const topLabel = getFashionItemName(FASHION_TOPS, fashionPreviewState.outfitId);
  const botLabel = getFashionItemName(FASHION_BOTTOMS, fashionPreviewState.bottomId);
  const hatLabel = getFashionItemName(FASHION_HATS, fashionPreviewState.hatType);
  fashionPreviewSummaryEl.textContent = `Preview: ${topLabel} · ${botLabel} · ${hatLabel}`;

  fashionCatalogListEl.innerHTML = '';

  if (fashionActiveTab === 'hair') {
    HAIR_OPTIONS.forEach((opt) => {
      const disabledForMale = rpState.gender === 'male' && opt.id === 'hijab';
      const isEquipped = rpState.hairStyle === opt.id;
      const isPreviewing = fashionPreviewState.hairStyle === opt.id;
      const row = document.createElement('div');
      row.className = 'menu-row';

      const info = document.createElement('div');
      info.className = 'menu-info';
      const title = document.createElement('div');
      title.className = 'menu-name';
      title.textContent = `${opt.name}${isEquipped ? ' (Dipakai)' : ''}`;
      const desc = document.createElement('div');
      desc.className = 'menu-effect';
      desc.textContent = disabledForMale ? 'Khusus karakter Perempuan.' : opt.desc;
      info.append(title, desc);

      const action = document.createElement('div');
      action.className = 'menu-action';
      const previewBtn = document.createElement('button');
      previewBtn.type = 'button';
      previewBtn.className = 'btn-secondary';
      previewBtn.style.padding = '6px 10px';
      previewBtn.style.fontSize = '12px';
      previewBtn.disabled = disabledForMale;
      previewBtn.textContent = isPreviewing ? 'Preview Aktif' : 'Coba';
      previewBtn.addEventListener('click', () => {
        fashionPreviewState.hairStyle = opt.id;
        updateCharacterAppearance(player, fashionPreviewState);
        renderFashionModal();
      });

      const applyBtn = document.createElement('button');
      applyBtn.type = 'button';
      applyBtn.className = 'btn-primary';
      applyBtn.disabled = disabledForMale;
      applyBtn.textContent = isEquipped ? 'Terapkan Warna' : 'Pakai Gratis';
      applyBtn.addEventListener('click', () => {
        fashionPreviewState.hairStyle = opt.id;
        applyEquippedFashionChoice('hair', opt.id, {
          hijabColor: fashionPreviewState.hijabColor
        });
        showToast(`Gaya kepala diubah ke ${opt.name}!`);
        renderFashionModal();
      });

      action.append(previewBtn, applyBtn);
      row.append(info, action);
      fashionCatalogListEl.appendChild(row);
    });
    return;
  }

  const list = fashionActiveTab === 'tops'
    ? FASHION_TOPS
    : (fashionActiveTab === 'bottoms'
      ? FASHION_BOTTOMS.filter((b) => !b.wardrobeOnly)
      : FASHION_HATS);

  list.forEach((item) => {
    const owned = isOutfitOwned(fashionActiveTab, item.id, rpState.ownedOutfits);
    const isEquipped = (
      (fashionActiveTab === 'tops' && rpState.outfitId === item.id) ||
      (fashionActiveTab === 'bottoms' && rpState.bottomId === item.id) ||
      (fashionActiveTab === 'hats' && rpState.hatType === item.id)
    );
    const isPreviewing = (
      (fashionActiveTab === 'tops' && fashionPreviewState.outfitId === item.id) ||
      (fashionActiveTab === 'bottoms' && fashionPreviewState.bottomId === item.id) ||
      (fashionActiveTab === 'hats' && fashionPreviewState.hatType === item.id)
    );

    const row = document.createElement('div');
    row.className = 'menu-row';

    const info = document.createElement('div');
    info.className = 'menu-info';
    const nameEl = document.createElement('div');
    nameEl.className = 'menu-name';
    nameEl.textContent = `${item.name}${isEquipped ? ' (Dipakai)' : (owned ? ' · Dimiliki' : '')}`;
    const effEl = document.createElement('div');
    effEl.className = 'menu-effect';
    effEl.textContent = item.desc;
    info.append(nameEl, effEl);

    const action = document.createElement('div');
    action.className = 'menu-action';
    const priceEl = document.createElement('span');
    priceEl.className = 'menu-price';
    priceEl.textContent = owned ? (item.price === 0 ? 'Gratis' : 'Dimiliki') : formatRupiah(item.price);

    const previewBtn = document.createElement('button');
    previewBtn.type = 'button';
    previewBtn.className = 'btn-secondary';
    previewBtn.style.padding = '6px 10px';
    previewBtn.style.fontSize = '12px';
    previewBtn.textContent = isPreviewing ? 'Preview' : 'Coba';
    previewBtn.addEventListener('click', () => {
      if (fashionActiveTab === 'tops') fashionPreviewState.outfitId = item.id;
      else if (fashionActiveTab === 'bottoms') fashionPreviewState.bottomId = item.id;
      else fashionPreviewState.hatType = item.id;
      updateCharacterAppearance(player, fashionPreviewState);
      renderFashionModal();
    });

    const buyBtn = document.createElement('button');
    buyBtn.type = 'button';
    buyBtn.className = owned ? 'btn-success' : 'btn-primary';
    buyBtn.textContent = owned ? (isEquipped ? 'Pakai & Warna' : 'Pakai') : 'Beli & Pakai';
    buyBtn.addEventListener('click', () => {
      if (fashionActiveTab === 'tops') fashionPreviewState.outfitId = item.id;
      else if (fashionActiveTab === 'bottoms') fashionPreviewState.bottomId = item.id;
      else fashionPreviewState.hatType = item.id;
      purchaseFashionItem(fashionActiveTab, item);
    });

    action.append(priceEl, previewBtn, buyBtn);
    row.append(info, action);
    fashionCatalogListEl.appendChild(row);
  });
}

function applyWardrobeOutfitPreset(slotIdx) {
  if (!checkActionCooldown('wardrobe_preset', 700)) return;
  rpState.outfitPresets = normalizeOutfitPresets(rpState.outfitPresets);
  const preset = rpState.outfitPresets[slotIdx];
  if (!preset) return;
  rpState.outfitId = isOutfitOwned('tops', preset.outfitId, rpState.ownedOutfits) ? preset.outfitId : 'kaos';
  rpState.bottomId = isOutfitOwned('bottoms', preset.bottomId, rpState.ownedOutfits) ? preset.bottomId : 'default';
  rpState.hatType = isOutfitOwned('hats', preset.hatType, rpState.ownedOutfits) ? preset.hatType : 'none';
  rpState.topColor = preset.topColor;
  rpState.shirtColor = preset.topColor;
  rpState.bottomColor = preset.bottomColor;
  rpState.hijabColor = preset.hijabColor;
  rpState.glassesType = preset.glassesType || 'none';
  rpState.bagType = preset.bagType || 'none';
  updateCharacterAppearance(player, rpState);
  saveRpState(true);
  syncLocalPlayer(performance.now(), true);
  showToast(`👔 Preset Pakaian "${preset.label}" dipakai!`);
  renderWardrobeModal();
}

function saveCurrentToOutfitPreset(slotIdx) {
  if (!checkActionCooldown('wardrobe_preset', 700)) return;
  rpState.outfitPresets = normalizeOutfitPresets(rpState.outfitPresets);
  const def = OUTFIT_PRESETS_DEFAULT[slotIdx] || { label: `Preset ${slotIdx + 1}` };
  rpState.outfitPresets[slotIdx] = {
    slot: slotIdx,
    label: def.label,
    saved: true,
    outfitId: rpState.outfitId,
    bottomId: rpState.bottomId,
    hatType: rpState.hatType,
    topColor: rpState.topColor,
    bottomColor: rpState.bottomColor,
    hijabColor: rpState.hijabColor,
    glassesType: rpState.glassesType || 'none',
    bagType: rpState.bagType || 'none'
  };
  saveRpState(true);
  showToast(`💾 Gaya saat ini disimpan ke Preset "${def.label}"!`);
  renderWardrobeModal();
}

function renderWardrobeModal() {
  wardrobeLocationTextEl.textContent = activeWardrobeLabel || 'Lemari Pakaian Rumah';
  const ownedCount = rpState.ownedOutfits.filter((k) => k !== 'top:kaos' && k !== 'bot:default' && k !== 'hat:none').length;
  wardrobeCountTextEl.textContent = `${ownedCount} Koleksi Dibeli`;

  if (wardrobePresetsRowEl) {
    rpState.outfitPresets = normalizeOutfitPresets(rpState.outfitPresets);
    wardrobePresetsRowEl.innerHTML = '';
    rpState.outfitPresets.forEach((p, idx) => {
      const card = document.createElement('div');
      card.className = 'preset-slot-card';
      const title = document.createElement('div');
      title.className = 'preset-slot-title';
      title.textContent = `Slot ${idx + 1}: ${p.label}`;
      const meta = document.createElement('div');
      meta.className = 'preset-slot-meta';
      meta.textContent = p.saved ? `Tersimpan (${p.outfitId})` : `Bawaan (${p.outfitId})`;
      const btns = document.createElement('div');
      btns.className = 'preset-slot-btns';
      const useBtn = document.createElement('button');
      useBtn.type = 'button';
      useBtn.className = 'btn-primary';
      useBtn.textContent = 'Pakai';
      useBtn.addEventListener('click', () => applyWardrobeOutfitPreset(idx));
      const saveBtn = document.createElement('button');
      saveBtn.type = 'button';
      saveBtn.className = 'btn-secondary';
      saveBtn.textContent = 'Simpan';
      saveBtn.addEventListener('click', () => saveCurrentToOutfitPreset(idx));
      btns.append(useBtn, saveBtn);
      card.append(title, meta, btns);
      wardrobePresetsRowEl.appendChild(card);
    });
  }

  wardrobeTabRowEl.querySelectorAll('[data-wardrobe-tab]').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.wardrobeTab === wardrobeActiveTab);
  });
  wardrobeColorTargetRowEl.querySelectorAll('[data-color-target]').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.colorTarget === wardrobeColorTarget);
  });

  const activeTargetHex = wardrobeColorTarget === 'skin'
    ? (rpState.skinColor || DEFAULT_RP_STATE.skinColor)
    : wardrobeColorTarget === 'hijab'
    ? rpState.hijabColor
    : (wardrobeColorTarget === 'bottom' ? rpState.bottomColor : rpState.topColor);

  if (wardrobeColorTarget === 'skin') {
    wardrobeColorGridEl.innerHTML = '';
    SKIN_TONES.forEach((tone) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'fabric-swatch-btn' + (tone.hex === activeTargetHex ? ' is-selected' : '');
      btn.style.backgroundColor = tone.hex;
      btn.title = tone.label;
      btn.setAttribute('aria-label', tone.label);
      btn.addEventListener('click', () => {
        rpState.skinColor = tone.hex;
        updateCharacterAppearance(player, rpState);
        saveRpState(true);
        syncLocalPlayer(performance.now(), true);
        showToast(`Warna kulit diganti ke ${tone.label}.`);
        renderWardrobeModal();
      });
      wardrobeColorGridEl.appendChild(btn);
    });
  } else {
    buildColorPaletteButtons(wardrobeColorGridEl, activeTargetHex, (hex, label) => {
      if (wardrobeColorTarget === 'hijab') rpState.hijabColor = hex;
      else if (wardrobeColorTarget === 'bottom') rpState.bottomColor = hex;
      else rpState.topColor = hex;
      rpState.shirtColor = rpState.topColor;
      updateCharacterAppearance(player, rpState);
      saveRpState();
      syncLocalPlayer(performance.now(), true);
      showToast(`Warna ${wardrobeColorTarget === 'hijab' ? 'Hijab' : (wardrobeColorTarget === 'bottom' ? 'Bawahan' : 'Baju')} diganti ke ${label}.`);
      renderWardrobeModal();
    });
  }

  wardrobeItemsListEl.innerHTML = '';

  if (wardrobeActiveTab === 'accessories') {
    const makeAccHeader = (txt) => {
      const h = document.createElement('div');
      h.className = 'job-banner-note';
      h.textContent = txt;
      return h;
    };
    wardrobeItemsListEl.appendChild(makeAccHeader('👓 Kacamata Karakter (Gratis di Lemari Rumah)'));
    GLASSES_OPTIONS.forEach((opt) => {
      const isEquipped = (rpState.glassesType || 'none') === opt.id;
      const row = document.createElement('div');
      row.className = 'menu-row';
      const info = document.createElement('div');
      info.className = 'menu-info';
      const nm = document.createElement('div');
      nm.className = 'menu-name';
      nm.textContent = `${opt.name}${isEquipped ? ' (Dipakai)' : ''}`;
      const ds = document.createElement('div');
      ds.className = 'menu-effect';
      ds.textContent = opt.desc;
      info.append(nm, ds);
      const action = document.createElement('div');
      action.className = 'menu-action';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = isEquipped ? 'btn-secondary' : 'btn-primary';
      btn.disabled = isEquipped;
      btn.textContent = isEquipped ? 'Aktif' : 'Pakai';
      btn.addEventListener('click', () => {
        rpState.glassesType = opt.id;
        updateCharacterAppearance(player, rpState);
        saveRpState(true);
        syncLocalPlayer(performance.now(), true);
        showToast(`Aksesori ${opt.name} diterapkan.`);
        renderWardrobeModal();
      });
      action.appendChild(btn);
      row.append(info, action);
      wardrobeItemsListEl.appendChild(row);
    });

    wardrobeItemsListEl.appendChild(makeAccHeader('🎒 Tas Selempang Harian'));
    BAG_OPTIONS.forEach((opt) => {
      const isEquipped = (rpState.bagType || 'none') === opt.id;
      const row = document.createElement('div');
      row.className = 'menu-row';
      const info = document.createElement('div');
      info.className = 'menu-info';
      const nm = document.createElement('div');
      nm.className = 'menu-name';
      nm.textContent = `${opt.name}${isEquipped ? ' (Dipakai)' : ''}`;
      const ds = document.createElement('div');
      ds.className = 'menu-effect';
      ds.textContent = opt.desc;
      info.append(nm, ds);
      const action = document.createElement('div');
      action.className = 'menu-action';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = isEquipped ? 'btn-secondary' : 'btn-primary';
      btn.disabled = isEquipped;
      btn.textContent = isEquipped ? 'Aktif' : 'Pakai';
      btn.addEventListener('click', () => {
        rpState.bagType = opt.id;
        updateCharacterAppearance(player, rpState);
        saveRpState(true);
        syncLocalPlayer(performance.now(), true);
        showToast(`${opt.name} diterapkan.`);
        renderWardrobeModal();
      });
      action.appendChild(btn);
      row.append(info, action);
      wardrobeItemsListEl.appendChild(row);
    });
    return;
  }

  if (wardrobeActiveTab === 'hair') {
    HAIR_OPTIONS.forEach((opt) => {
      const disabledForMale = rpState.gender === 'male' && opt.id === 'hijab';
      const isEquipped = rpState.hairStyle === opt.id;
      const row = document.createElement('div');
      row.className = 'menu-row';
      const info = document.createElement('div');
      info.className = 'menu-info';
      const nameEl = document.createElement('div');
      nameEl.className = 'menu-name';
      nameEl.textContent = `${opt.name}${isEquipped ? ' (Dipakai)' : ''}`;
      const descEl = document.createElement('div');
      descEl.className = 'menu-effect';
      descEl.textContent = disabledForMale ? 'Khusus karakter Perempuan.' : opt.desc;
      info.append(nameEl, descEl);

      const action = document.createElement('div');
      action.className = 'menu-action';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = isEquipped ? 'btn-secondary' : 'btn-primary';
      btn.disabled = disabledForMale || isEquipped;
      btn.textContent = isEquipped ? 'Aktif' : 'Pakai';
      btn.addEventListener('click', () => {
        applyEquippedFashionChoice('hair', opt.id);
        showToast(`Gaya kepala diganti ke ${opt.name}.`);
        renderWardrobeModal();
      });
      action.appendChild(btn);
      row.append(info, action);
      wardrobeItemsListEl.appendChild(row);
    });
    return;
  }

  const sourceList = wardrobeActiveTab === 'tops'
    ? FASHION_TOPS
    : (wardrobeActiveTab === 'bottoms' ? FASHION_BOTTOMS : FASHION_HATS);
  const ownedList = sourceList.filter((it) => isOutfitOwned(wardrobeActiveTab, it.id, rpState.ownedOutfits));

  ownedList.forEach((item) => {
    const isEquipped = (
      (wardrobeActiveTab === 'tops' && rpState.outfitId === item.id) ||
      (wardrobeActiveTab === 'bottoms' && rpState.bottomId === item.id) ||
      (wardrobeActiveTab === 'hats' && rpState.hatType === item.id)
    );
    const row = document.createElement('div');
    row.className = 'menu-row';
    const info = document.createElement('div');
    info.className = 'menu-info';
    const nameEl = document.createElement('div');
    nameEl.className = 'menu-name';
    nameEl.textContent = `${item.name}${isEquipped ? ' (Dipakai)' : ''}`;
    const descEl = document.createElement('div');
    descEl.className = 'menu-effect';
    descEl.textContent = item.desc;
    info.append(nameEl, descEl);

    const action = document.createElement('div');
    action.className = 'menu-action';
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = isEquipped ? 'btn-secondary' : 'btn-primary';
    btn.disabled = isEquipped;
    btn.textContent = isEquipped ? 'Dipakai' : 'Pakai Gratis';
    btn.addEventListener('click', () => {
      applyEquippedFashionChoice(wardrobeActiveTab, item.id);
      showToast(`${item.name} dikenakan dari lemari.`);
      renderWardrobeModal();
    });
    action.appendChild(btn);
    row.append(info, action);
    wardrobeItemsListEl.appendChild(row);
  });

  if (ownedList.length < sourceList.length) {
    const hint = document.createElement('div');
    hint.className = 'job-banner-note';
    hint.textContent = 'Ingin koleksi baru? Kunjungi Distro PASAR BARU FASHION untuk membeli baju, celana, rok, atau helm.';
    wardrobeItemsListEl.appendChild(hint);
  }
}

function renderKitchenModal() {
  if (!kitchenModalEl || !kitchenRecipesListEl) return;
  rpState.inventory = normalizeInventoryArray(rpState.inventory);
  if (kitchenSlotsTextEl) kitchenSlotsTextEl.textContent = `${rpState.inventory.length} / ${MAX_INVENTORY_SLOTS} Slot`;
  if (kitchenStaminaTextEl) kitchenStaminaTextEl.textContent = `${Math.round(rpState.stamina ?? 100)}%`;
  kitchenRecipesListEl.innerHTML = '';

  const tip = document.createElement('div');
  tip.className = 'job-banner-note';
  tip.textContent = '💡 Beli bahan mentah (Beras & Lauk, Biji Kopi Mentah, Susu Segar, Gula Aren) di Warung Mbah Priangan, atau gunakan ikan hasil memancing!';
  kitchenRecipesListEl.appendChild(tip);

  COOKING_RECIPES.forEach((recipe) => {
    const missingList = [];
    const reqLabels = recipe.ingredients.map((req) => {
      const itemDef = INVENTORY_ITEM_MAP.get(req.id);
      const ownedQty = rpState.inventory.find((x) => x.id === req.id)?.qty || 0;
      if (ownedQty < req.qty) missingList.push(itemDef?.name || req.id);
      return `${itemDef?.icon || '📦'} ${itemDef?.name || req.id} (${ownedQty}/${req.qty})`;
    });
    const canCook = missingList.length === 0;

    const row = document.createElement('div');
    row.className = 'menu-row';
    const info = document.createElement('div');
    info.className = 'menu-info';
    const nm = document.createElement('div');
    nm.className = 'menu-name';
    nm.textContent = `${recipe.icon} ${recipe.name}`;
    const eff = document.createElement('div');
    eff.className = 'menu-effect';
    eff.textContent = `${recipe.desc} · Bahan: ${reqLabels.join(', ')}`;
    info.append(nm, eff);

    const action = document.createElement('div');
    action.className = 'menu-action';
    const cookBtn = document.createElement('button');
    cookBtn.type = 'button';
    cookBtn.className = canCook ? 'btn-primary' : 'btn-secondary';
    cookBtn.disabled = !canCook;
    cookBtn.textContent = canCook ? 'Masak Sekarang' : 'Bahan Kurang';
    cookBtn.addEventListener('click', () => {
      if (!checkActionCooldown('cook_kitchen', 1200)) return;
      rpState.inventory = normalizeInventoryArray(rpState.inventory);
      for (const req of recipe.ingredients) {
        const owned = rpState.inventory.find((x) => x.id === req.id)?.qty || 0;
        if (owned < req.qty) {
          showToast('Bahan masakan di Tas [B] belum lengkap.', true);
          renderKitchenModal();
          return;
        }
      }
      const resultDef = INVENTORY_ITEM_MAP.get(recipe.resultId);
      if (!resultDef) return;
      const alreadyHasResult = rpState.inventory.some((x) => x.id === resultDef.id);
      const willFreeAnySlot = recipe.ingredients.some((req) => {
        const owned = rpState.inventory.find((x) => x.id === req.id)?.qty || 0;
        return owned === req.qty;
      });
      if (!alreadyHasResult && !willFreeAnySlot && rpState.inventory.length >= MAX_INVENTORY_SLOTS) {
        showToast(`Tas [B] penuh! Simpan barang ke Brankas Rumah terlebih dahulu.`, true);
        return;
      }
      recipe.ingredients.forEach((req) => removeItemFromInventory(req.id, req.qty));
      addItemToInventory(resultDef.id, resultDef.name, resultDef.icon, resultDef.category, 1);
      saveRpState(true);
      updateRpHud(true);
      if (typeof playSfxChime === 'function') playSfxChime('cook');
      showToast(`🍳 Berhasil memasak +1 ${resultDef.icon} ${resultDef.name}!`);
      renderKitchenModal();
    });
    action.appendChild(cookBtn);
    row.append(info, action);
    kitchenRecipesListEl.appendChild(row);
  });
}

function moveItemBetweenInventoryAndStash(direction, itemId, qtyMode = 1) {
  if (!checkActionCooldown('stash_move', 350, true)) return;
  rpState.inventory = normalizeInventoryArray(rpState.inventory);
  rpState.houseStash = normalizeInventoryArray(rpState.houseStash, MAX_STASH_SLOTS);
  const sourceArr = direction === 'to_stash' ? rpState.inventory : rpState.houseStash;
  const targetArr = direction === 'to_stash' ? rpState.houseStash : rpState.inventory;
  const targetMax = direction === 'to_stash' ? MAX_STASH_SLOTS : MAX_INVENTORY_SLOTS;

  const srcItem = sourceArr.find((it) => it.id === itemId);
  if (!srcItem || srcItem.qty <= 0) return;
  const moveQty = qtyMode === 'all' ? srcItem.qty : Math.min(srcItem.qty, Math.max(1, Number(qtyMode) || 1));

  const targetExisting = targetArr.find((it) => it.id === itemId);
  if (!targetExisting && targetArr.length >= targetMax) {
    showToast(
      direction === 'to_stash'
        ? `Brankas Rumah penuh (maksimal ${MAX_STASH_SLOTS} slot)!`
        : `Tas Warga penuh (maksimal ${MAX_INVENTORY_SLOTS} slot)!`,
      true
    );
    return;
  }

  if (targetExisting) {
    targetExisting.qty = Math.min(999, targetExisting.qty + moveQty);
  } else {
    targetArr.push({
      id: srcItem.id,
      name: srcItem.name,
      icon: srcItem.icon,
      category: srcItem.category,
      qty: moveQty
    });
  }

  srcItem.qty -= moveQty;
  if (srcItem.qty <= 0) {
    const idx = sourceArr.findIndex((it) => it.id === itemId);
    if (idx !== -1) sourceArr.splice(idx, 1);
  }

  saveRpState(true);
  updateRpHud(true);
  renderStashModal();
}

function renderStashModal() {
  if (!stashModalEl || !stashInvListEl || !stashBoxListEl) return;
  rpState.inventory = normalizeInventoryArray(rpState.inventory);
  rpState.houseStash = normalizeInventoryArray(rpState.houseStash, MAX_STASH_SLOTS);
  if (stashInvCountTextEl) stashInvCountTextEl.textContent = `${rpState.inventory.length} / ${MAX_INVENTORY_SLOTS} Slot`;
  if (stashBoxCountTextEl) stashBoxCountTextEl.textContent = `${rpState.houseStash.length} / ${MAX_STASH_SLOTS} Slot`;

  const fillSideList = (container, list, direction) => {
    container.innerHTML = '';
    if (list.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'job-banner-note';
      empty.textContent = direction === 'to_stash' ? 'Tas Warga kosong.' : 'Brankas penyimpanan rumah masih kosong.';
      container.appendChild(empty);
      return;
    }
    list.forEach((entry) => {
      const row = document.createElement('div');
      row.className = 'menu-row';
      const info = document.createElement('div');
      info.className = 'menu-info';
      const nm = document.createElement('div');
      nm.className = 'menu-name';
      nm.textContent = `${entry.icon} ${entry.name} (x${entry.qty})`;
      const ds = document.createElement('div');
      ds.className = 'menu-effect';
      ds.textContent = entry.category || 'Umum';
      info.append(nm, ds);

      const action = document.createElement('div');
      action.className = 'menu-action';
      const btn1 = document.createElement('button');
      btn1.type = 'button';
      btn1.className = 'btn-primary';
      btn1.textContent = direction === 'to_stash' ? 'Simpan 1' : 'Ambil 1';
      btn1.addEventListener('click', () => moveItemBetweenInventoryAndStash(direction, entry.id, 1));
      action.appendChild(btn1);
      if (entry.qty > 1) {
        const btnAll = document.createElement('button');
        btnAll.type = 'button';
        btnAll.className = 'btn-secondary';
        btnAll.textContent = 'Semua';
        btnAll.addEventListener('click', () => moveItemBetweenInventoryAndStash(direction, entry.id, 'all'));
        action.appendChild(btnAll);
      }
      row.append(info, action);
      container.appendChild(row);
    });
  };

  fillSideList(stashInvListEl, rpState.inventory, 'to_stash');
  fillSideList(stashBoxListEl, rpState.houseStash, 'to_inv');
}

function handleHomeBedRest() {
  if (!checkActionCooldown('home_bed_rest', 4000)) return;
  if (rpState.hp >= 100 && (rpState.stamina ?? 100) >= 100 && !rpState.isDowned) {
    showToast('🛏️ Energi dan darahmu sudah penuh 100%.');
    return;
  }
  rpState.hp = 100;
  rpState.stamina = 100;
  rpState.isDowned = false;
  downedElapsedSec = 0;
  saveRpState(true);
  updateRpHud(true);
  syncLocalPlayer(performance.now(), true);
  if (typeof playSfxChime === 'function') playSfxChime('rest');
  showLocalRpEmote('/me beristirahat sejenak di kasur rumah', 4200);
  showToast('🛏️ Istirahat di kasur selesai! HP & Stamina pulih 100% gratis.');
}


// =========================================================================
// 7A-BIN. PAGUYUBAN, PASAR GELAP, SIRKUIT BALAP, KTP & PANDUAN WARGA BARU
// =========================================================================
function getNearbyCitizensForPaguyuban(maxDist = 8.0) {
  const px = player.root.position.x;
  const py = player.root.position.y;
  const pz = player.root.position.z;
  const list = [{ uid: myPlayerId || 'local', name: rpState.playerName }];
  remotePlayers.forEach((entry, pid) => {
    if (!pid || pid === myPlayerId || !entry) return;
    if (!isSameWorldInstance(entry.interiorKey)) return;
    const pos = entry.rig.root.position;
    if (Math.abs(py - pos.y) > 2.6) return;
    if (Math.hypot(px - pos.x, pz - pos.z) <= maxDist) {
      list.push({ uid: pid, name: entry.lastData?.name || 'Warga' });
    }
  });
  return list;
}

function renderPaguyubanModal() {
  if (!paguyubanModalEl || !paguyubanModalBodyEl) return;
  const nearbyCitizens = getNearbyCitizensForPaguyuban(8.0);
  if (pgySelfNameEl) pgySelfNameEl.textContent = rpState.playerName;
  if (pgyNearbyCountEl) {
    pgyNearbyCountEl.textContent = `${nearbyCitizens.length} / 3 Warga`;
    pgyNearbyCountEl.style.color = nearbyCitizens.length >= 3 || isAdmin ? '#86efac' : '#fca5a5';
  }
  if (pgyPublicRepEl) pgyPublicRepEl.textContent = String(Math.max(0, Math.round(rpState.publicRep || 0)));

  paguyubanModalBodyEl.innerHTML = '';

  // 1) Kartu Status Keanggotaan atau Form Pendirian Paguyuban Baru
  const statusCard = document.createElement('div');
  statusCard.className = 'admin-section';
  if (rpState.paguyubanId && rpState.paguyubanName) {
    const title = document.createElement('div');
    title.className = 'admin-section-title';
    title.textContent = `Keanggotaan Aktif: ${rpState.paguyubanName}`;
    const desc = document.createElement('div');
    desc.className = 'menu-effect';
    desc.textContent = 'Saluran chat grup Paguyuban Anda otomatis tersedia di Priangan Phone [P] dan tercetak di KTP.';
    const leaveBtn = document.createElement('button');
    leaveBtn.type = 'button';
    leaveBtn.className = 'btn-danger';
    leaveBtn.style.marginTop = '8px';
    leaveBtn.textContent = 'Keluar dari Paguyuban';
    leaveBtn.addEventListener('click', () => {
      const oldPgyId = rpState.paguyubanId;
      const oldName = rpState.paguyubanName;
      rpState.paguyubanId = '';
      rpState.paguyubanName = '';
      if (isOnlineConnected && fbApi && fbDb && oldPgyId && myPlayerId) {
        fbApi.remove(fbApi.ref(fbDb, `paguyubans/${oldPgyId}/members/${myPlayerId}`)).catch(() => {});
      }
      saveRpState(true);
      syncUserProfileToFirebase(true);
      syncLocalPlayer(performance.now(), true);
      updateNewbieGuideUI();
      showToast(`Anda keluar dari paguyuban "${oldName}".`);
      renderPaguyubanModal();
    });
    statusCard.append(title, desc, leaveBtn);
  } else {
    const title = document.createElement('div');
    title.className = 'admin-section-title';
    title.textContent = 'Dirikan Paguyuban / Komunitas Warga Baru';
    const desc = document.createElement('div');
    desc.className = 'menu-effect';
    desc.textContent = 'Syarat: berkumpul minimal 3 warga di Balai Kota (< 8m) & biaya legalitas Rp 50.000 (masuk Kas Kota).';

    const form = document.createElement('form');
    form.className = 'admin-inline-form';
    form.style.marginTop = '8px';
    const nameInput = document.createElement('input');
    nameInput.type = 'text';
    nameInput.className = 'admin-control-input';
    nameInput.maxLength = 28;
    nameInput.placeholder = 'Nama Paguyuban (mis. Komunitas Matic Priangan)';
    nameInput.required = true;
    const createBtn = document.createElement('button');
    createBtn.type = 'submit';
    createBtn.className = 'btn-gold';
    createBtn.textContent = 'Dirikan (Rp 50.000)';
    form.append(nameInput, createBtn);

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!checkActionCooldown('create_paguyuban', 4000)) return;
      const pName = nameInput.value.trim().slice(0, 28);
      if (pName.length < 3) {
        showToast('Nama paguyuban minimal 3 huruf.', true);
        return;
      }
      const nearNow = getNearbyCitizensForPaguyuban(8.0);
      if (nearNow.length < 3 && !isAdmin) {
        showToast(`Butuh minimal 3 warga berkumpul di dekat meja (< 8m). Saat ini baru ${nearNow.length} warga.`, true);
        return;
      }
      const fee = 50000;
      if (rpState.cash < fee) {
        showToast(`Uang tunai tidak cukup untuk biaya legalitas Rp 50.000!`, true);
        return;
      }
      const slug = pName.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 18) || 'komunitas';
      const pgyId = `${slug}_${Date.now().toString(36).slice(-4)}`;
      const pgyRec = {
        id: pgyId,
        name: pName,
        founderUid: myPlayerId || 'local',
        founderName: rpState.playerName,
        createdAt: Date.now(),
        members: {
          [myPlayerId || 'local']: { name: rpState.playerName, role: 'Ketua Pendiri', joinedAt: Date.now() }
        }
      };

      rpState.cash -= fee;
      rpState.publicRep = Math.max(0, Math.round((rpState.publicRep || 0) + 5));
      rpState.paguyubanId = pgyId;
      rpState.paguyubanName = pName;
      paguyubansMap.set(pgyId, pgyRec);
      addOrgTreasury('pemkot', fee);
      if (isOnlineConnected && fbApi && fbDb) {
        fbApi.set(fbApi.ref(fbDb, `paguyubans/${pgyId}`), pgyRec).catch(() => {});
      }
      if (typeof attachCommunityChatGroup === 'function') {
        attachCommunityChatGroup(`paguyuban_${pgyId}`);
      }
      saveRpState(true);
      updateRpHud(true);
      syncUserProfileToFirebase(true);
      syncLocalPlayer(performance.now(), true);
      updateNewbieGuideUI();
      showToast(`🤝 Paguyuban "${pName}" resmi berdiri! +5 Reputasi Publik & Grup HP aktif.`);
      renderPaguyubanModal();
    });
    statusCard.append(title, desc, form);
  }
  paguyubanModalBodyEl.appendChild(statusCard);

  // 2) Donasi Sukarela ke Kas Kota (+Reputasi Publik)
  const donateCard = document.createElement('div');
  donateCard.className = 'admin-section';
  const dTitle = document.createElement('div');
  dTitle.className = 'admin-section-title';
  dTitle.textContent = 'Kontribusi Sukarela Kas Kota Priangan Baru';
  const dRow = document.createElement('div');
  dRow.className = 'menu-row';
  const dInfo = document.createElement('div');
  dInfo.className = 'menu-info';
  const dName = document.createElement('div');
  dName.className = 'menu-name';
  dName.textContent = 'Donasi Pembangunan Kota (+3 Reputasi Publik)';
  const dSub = document.createElement('div');
  dSub.className = 'menu-effect';
  dSub.textContent = 'Bantu kas kota untuk layanan publik & naikkan kelayakan calon pejabat kota (syarat >= 25 Rep).';
  dInfo.append(dName, dSub);
  const dAct = document.createElement('div');
  dAct.className = 'menu-action';
  const dBtn = document.createElement('button');
  dBtn.type = 'button';
  dBtn.className = 'btn-primary';
  dBtn.textContent = 'Sumbang Rp 25.000';
  dBtn.addEventListener('click', () => {
    if (!checkActionCooldown('donate_treasury', 10000)) return;
    const amt = 25000;
    if (rpState.cash < amt) {
      showToast('Uang tunai tidak cukup untuk berdonasi Rp 25.000.', true);
      return;
    }
    rpState.cash -= amt;
    rpState.publicRep = Math.max(0, Math.round((rpState.publicRep || 0) + 3));
    addOrgTreasury('pemkot', amt);
    saveRpState(true);
    updateRpHud(true);
    syncLocalPlayer(performance.now(), true);
    if (typeof playSfxChime === 'function') playSfxChime('cash');
    showToast('🏛️ Terima kasih! Donasi Rp 25.000 masuk ke Kas Kota (+3 Reputasi Publik).');
    renderPaguyubanModal();
  });
  dAct.appendChild(dBtn);
  dRow.append(dInfo, dAct);
  donateCard.append(dTitle, dRow);
  paguyubanModalBodyEl.appendChild(donateCard);

  // 3) Daftar Paguyuban Terdaftar di Kota
  const listCard = document.createElement('div');
  listCard.className = 'admin-section';
  const lTitle = document.createElement('div');
  lTitle.className = 'admin-section-title';
  lTitle.textContent = 'Daftar Paguyuban Warga Terdaftar';
  listCard.appendChild(lTitle);

  const allPgy = Array.from(paguyubansMap.values());
  if (allPgy.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'menu-effect';
    empty.textContent = 'Belum ada paguyuban terdaftar. Ajak 2 teman berkumpul untuk mendirikan yang pertama!';
    listCard.appendChild(empty);
  } else {
    allPgy.forEach((pgy) => {
      const row = document.createElement('div');
      row.className = 'menu-row';
      const info = document.createElement('div');
      info.className = 'menu-info';
      const nm = document.createElement('div');
      nm.className = 'menu-name';
      nm.textContent = `🤝 ${pgy.name}`;
      const memCount = pgy.members ? Object.keys(pgy.members).length : 1;
      const sub = document.createElement('div');
      sub.className = 'menu-effect';
      sub.textContent = `Pendiri: ${pgy.founderName || 'Warga'} · ${memCount} Anggota`;
      info.append(nm, sub);

      const act = document.createElement('div');
      act.className = 'menu-action';
      if (rpState.paguyubanId === pgy.id) {
        const tag = document.createElement('span');
        tag.className = 'player-job';
        tag.textContent = 'Anggota ✓';
        act.appendChild(tag);
      } else if (!rpState.paguyubanId) {
        const joinBtn = document.createElement('button');
        joinBtn.type = 'button';
        joinBtn.className = 'btn-primary';
        joinBtn.textContent = 'Gabung';
        joinBtn.addEventListener('click', () => {
          if (!checkActionCooldown('join_paguyuban', 2000)) return;
          rpState.paguyubanId = pgy.id;
          rpState.paguyubanName = pgy.name;
          if (isOnlineConnected && fbApi && fbDb && myPlayerId) {
            fbApi.set(fbApi.ref(fbDb, `paguyubans/${pgy.id}/members/${myPlayerId}`), {
              name: rpState.playerName,
              role: 'Anggota',
              joinedAt: Date.now()
            }).catch(() => {});
          }
          if (typeof attachCommunityChatGroup === 'function') {
            attachCommunityChatGroup(`paguyuban_${pgy.id}`);
          }
          saveRpState(true);
          syncUserProfileToFirebase(true);
          syncLocalPlayer(performance.now(), true);
          updateNewbieGuideUI();
          showToast(`🤝 Anda resmi bergabung dengan paguyuban "${pgy.name}"!`);
          renderPaguyubanModal();
        });
        act.appendChild(joinBtn);
      }
      row.append(info, act);
      listCard.appendChild(row);
    });
  }
  paguyubanModalBodyEl.appendChild(listCard);
}

function renderBlackMarketModal() {
  if (!blackmarketModalEl || !blackmarketListEl) return;
  if (bmCashTextEl) bmCashTextEl.textContent = formatRupiah(rpState.cash);
  if (bmStreetRepTextEl) bmStreetRepTextEl.textContent = String(Math.max(0, Math.round(rpState.streetRep || 0)));

  blackmarketListEl.innerHTML = '';
  BLACK_MARKET_CATALOG.forEach((item) => {
    const row = document.createElement('div');
    row.className = 'menu-row';
    const info = document.createElement('div');
    info.className = 'menu-info';
    const nm = document.createElement('div');
    nm.className = 'menu-name';
    nm.textContent = `${item.icon} ${item.name}`;
    const eff = document.createElement('div');
    eff.className = 'menu-effect';
    eff.textContent = item.desc;
    info.append(nm, eff);

    const act = document.createElement('div');
    act.className = 'menu-action';
    const priceEl = document.createElement('span');
    priceEl.className = 'menu-price';
    priceEl.textContent = formatRupiah(item.price);
    const buyBtn = document.createElement('button');
    buyBtn.type = 'button';
    buyBtn.className = 'btn-gold';
    buyBtn.textContent = 'Beli';
    buyBtn.addEventListener('click', () => {
      if (!checkActionCooldown('black_market_buy', 900)) return;
      if (rpState.cash < item.price) {
        showToast(`Uang tunai tidak cukup! Butuh ${formatRupiah(item.price)}.`, true);
        return;
      }
      const addRes = addItemToInventory(item.id, item.name, item.icon, item.category || 'Alat Gelap', 1);
      if (!addRes.ok) {
        showToast(`Tas Warga penuh (${MAX_INVENTORY_SLOTS} slot)!`, true);
        return;
      }
      rpState.cash -= item.price;
      rpState.streetRep = Math.max(0, Math.round((rpState.streetRep || 0) + 1));
      saveRpState(true);
      updateRpHud(true);
      syncLocalPlayer(performance.now(), true);
      if (typeof playSfxChime === 'function') playSfxChime('cash');
      showToast(`🕶️ Membeli ${item.icon} ${item.name} (+1 Reputasi Jalanan)!`);
      renderBlackMarketModal();
    });
    act.append(priceEl, buyBtn);
    row.append(info, act);
    blackmarketListEl.appendChild(row);
  });
}

function openSelfKtpOverview() {
  openModal('police_rp', { targetUid: myPlayerId || 'local', selfView: true });
}

// --- SIRKUIT BALAP TIME TRIAL (LAP RINGAN + REPUTASI JALANAN) ---
const raceHudChipEl = document.getElementById('race-hud-chip');
const CIRCUIT_CHECKPOINTS = [
  { x: -183.0, z: 2.0, label: 'Tikungan Barat-Utara (1/4)' },
  { x: -183.0, z: 54.0, label: 'Tikungan Barat-Selatan (2/4)' },
  { x: -133.0, z: 54.0, label: 'Tikungan Timur-Selatan (3/4)' },
  { x: -158.0, z: 1.0, label: 'Garis Finish Utama (4/4)' }
];
let activeCircuitRace = null;

function startOrCancelCircuitTimeTrial() {
  if (activeCircuitRace) {
    activeCircuitRace = null;
    sirkuitRaceBeaconGroup.visible = false;
    if (raceHudChipEl) raceHudChipEl.classList.remove('is-visible');
    showToast('🏁 Time Trial Sirkuit Priangan dibatalkan.');
    return;
  }
  if (!checkActionCooldown('sirkuit_race_start', 2000)) return;
  activeCircuitRace = {
    startedAtMs: performance.now(),
    cpIndex: 0
  };
  const cp = CIRCUIT_CHECKPOINTS[0];
  sirkuitRaceBeaconGroup.position.set(cp.x, 0.14, cp.z);
  sirkuitRaceBeaconGroup.visible = true;
  if (raceHudChipEl) {
    raceHudChipEl.textContent = `🏁 Time Trial Sirkuit · 0.0d · ${cp.label}`;
    raceHudChipEl.classList.add('is-visible');
  }
  if (typeof playSfxChime === 'function') playSfxChime('race');
  showToast('🏁 Balap Time Trial dimulai! Lewati 4 titik checkpoint berurutan (disarankan pakai motor).');
}

function updateCircuitRace() {
  if (!activeCircuitRace) return;
  if (!hasEnteredGame || rpState.isDowned || player.root.position.y < -50) {
    activeCircuitRace = null;
    sirkuitRaceBeaconGroup.visible = false;
    if (raceHudChipEl) raceHudChipEl.classList.remove('is-visible');
    return;
  }
  const cp = CIRCUIT_CHECKPOINTS[activeCircuitRace.cpIndex];
  const elapsedSec = Math.max(0, (performance.now() - activeCircuitRace.startedAtMs) / 1000);
  if (raceHudChipEl) {
    raceHudChipEl.textContent = `🏁 Time Trial Sirkuit · ${elapsedSec.toFixed(1)}d · ${cp.label}`;
  }
  const dist = Math.hypot(player.root.position.x - cp.x, player.root.position.z - cp.z);
  if (dist <= 6.5) {
    activeCircuitRace.cpIndex += 1;
    if (activeCircuitRace.cpIndex >= CIRCUIT_CHECKPOINTS.length) {
      const finalSec = elapsedSec.toFixed(1);
      activeCircuitRace = null;
      sirkuitRaceBeaconGroup.visible = false;
      if (raceHudChipEl) raceHudChipEl.classList.remove('is-visible');
      if (typeof playSfxChime === 'function') playSfxChime('race');
      if (checkActionCooldown('sirkuit_finish', 60000, true)) {
        awardJobEarnings(18000, `🏁 Finish Lap Sirkuit (${finalSec}d)`, { repKind: 'street', repAmount: 3 });
        showToast(`🏁 Finish Time Trial Sirkuit dalam ${finalSec} detik! +Rp 18.000 & +3 Reputasi Jalanan.`);
      } else {
        showToast(`🏁 Finish latihan Sirkuit dalam ${finalSec} detik! Hadiah tunai & reputasi tersedia lagi setelah jeda 1 menit.`);
      }
    } else {
      const nextCp = CIRCUIT_CHECKPOINTS[activeCircuitRace.cpIndex];
      sirkuitRaceBeaconGroup.position.set(nextCp.x, 0.14, nextCp.z);
      if (typeof playSfxChime === 'function') playSfxChime('phone');
      showToast(`✓ Checkpoint tercapai! Lanjut ke ${nextCp.label}.`);
    }
  }
}

function handleBackupMechanicRepair() {
  if (!checkActionCooldown('backup_mechanic', 3000)) return;
  if (rpState.scooterCondition >= 98) {
    showToast('🔧 Kondisi kendaraanmu sudah prima (100%)!');
    return;
  }
  const fee = 20000;
  if (rpState.cash < fee) {
    showToast(`Uang tunai tidak cukup untuk servis kilat Rp 20.000!`, true);
    return;
  }
  rpState.cash -= fee;
  rpState.scooterCondition = 100;
  addBusinessTreasury('bengkel', Math.round(fee * 0.6));
  saveRpState(true);
  updateRpHud(true);
  syncLocalPlayer(performance.now(), true);
  if (typeof playSfxChime === 'function') playSfxChime('cash');
  showToast('🔧 Montir Jaga berhasil memperbaiki kendaraanmu hingga kondisi 100%!');
}

// --- PANDUAN WARGA BARU (RINGKAS & BISA DITUTUP PERMANEN) ---
const newbieGuideBoxEl = document.getElementById('newbie-guide-box');
const newbieGuideCloseBtn = document.getElementById('newbie-guide-close-btn');
const newbieGuideStepsEl = document.getElementById('newbie-guide-steps');
const qbtnGuideEl = document.getElementById('qbtn-guide');
let isNewbieGuideOpen = false;
let lastGuideStateKey = '';

function computeNewbieGuideMilestones() {
  const hasJobOrDuty = Boolean(rpState.onDuty || rpState.activeJobId || rpState.rankLevel >= 1);
  const hasFoodOrCook = Boolean(
    normalizeInventoryArray(rpState.inventory).some((it) => it.category === 'Konsumsi' || it.category === 'Masakan')
  );
  let hasOpenedPhone = false;
  try {
    hasOpenedPhone = localStorage.getItem('priangan_phone_used_v1') === '1';
  } catch {}
  const ownsHouse = Array.from(housesMap.values()).some((h) => h.ownerUid && myPlayerId && h.ownerUid === myPlayerId);
  const hasHouseOrPaguyuban = Boolean(rpState.paguyubanId || ownsHouse || currentInterior?.id === 'rumah_warga');
  return [
    { done: hasJobOrDuty, label: '1. Lamar & mulai kerja di Job Center [E]' },
    { done: hasFoodOrCook, label: '2. Beli jajanan / masak bekal di rumah' },
    { done: hasOpenedPhone, label: '3. Buka Priangan Phone [P] untuk layanan' },
    { done: hasHouseOrPaguyuban, label: '4. Kunjungi Rumah atau daftar Paguyuban' }
  ];
}

function updateNewbieGuideUI(forceRender = false) {
  if (!newbieGuideBoxEl || !newbieGuideStepsEl) return;
  const steps = computeNewbieGuideMilestones();
  const key = `${isNewbieGuideOpen}|${steps.map((s) => (s.done ? '1' : '0')).join('')}`;
  if (!forceRender && key === lastGuideStateKey) return;
  lastGuideStateKey = key;

  newbieGuideBoxEl.classList.toggle('is-visible', isNewbieGuideOpen);
  newbieGuideStepsEl.innerHTML = '';
  steps.forEach((st) => {
    const div = document.createElement('div');
    div.className = 'newbie-guide-step' + (st.done ? ' is-done' : '');
    const mark = document.createElement('span');
    mark.textContent = st.done ? '✅' : '⬜';
    const txt = document.createElement('span');
    txt.textContent = st.label;
    div.append(mark, txt);
    newbieGuideStepsEl.appendChild(div);
  });
}

function openNewbieGuide() {
  isNewbieGuideOpen = true;
  updateNewbieGuideUI(true);
}

function dismissNewbieGuide() {
  isNewbieGuideOpen = false;
  try {
    localStorage.setItem(NEWBIE_GUIDE_STORAGE_KEY, 'dismissed');
  } catch {}
  updateNewbieGuideUI(true);
}



function renderShopMenu() {
  rpState.inventory = normalizeInventoryArray(rpState.inventory);
  if (shopCashText) shopCashText.textContent = formatRupiah(rpState.cash);
  if (shopSlotsTextEl) shopSlotsTextEl.textContent = `${rpState.inventory.length} / ${MAX_INVENTORY_SLOTS} Slot`;
  shopMenuListEl.innerHTML = '';

  const taxRate = getEffectiveSalesTaxRate();
  if (taxRate === 12) {
    const warn = document.createElement('div');
    warn.className = 'job-banner-note';
    warn.style.borderColor = 'rgba(248, 113, 113, 0.55)';
    warn.style.color = '#fecaca';
    warn.textContent = '⚠️ Peringatan Inflasi: Pajak Belanja Darurat 12% aktif — harga barang naik sementara.';
    shopMenuListEl.appendChild(warn);
  }

  SHOP_MENU.forEach((item) => {
    const owned = rpState.inventory.find((inv) => inv.id === item.id);
    const pricing = applySalesTaxPrice(item.price);
    const row = document.createElement('div');
    row.className = 'menu-row';

    const info = document.createElement('div');
    info.className = 'menu-info';
    const nameEl = document.createElement('div');
    nameEl.className = 'menu-name';
    nameEl.textContent = `${item.icon} ${item.name}${owned ? ` (Di Tas: x${owned.qty})` : ''}`;
    const effEl = document.createElement('div');
    effEl.className = 'menu-effect';
    effEl.textContent = `${item.effectLabel}${pricing.taxRate > 0 ? ` · Pajak ${pricing.taxRate}% (+${formatRupiah(pricing.taxAmt)})` : ' · Bebas Pajak 0%'}`;
    info.appendChild(nameEl);
    info.appendChild(effEl);

    const action = document.createElement('div');
    action.className = 'menu-action';
    const priceEl = document.createElement('span');
    priceEl.className = 'menu-price';
    priceEl.textContent = formatRupiah(pricing.totalPrice);

    const buyBtn = document.createElement('button');
    buyBtn.type = 'button';
    buyBtn.className = 'btn-primary';
    buyBtn.textContent = 'Beli';
    buyBtn.addEventListener('click', () => buyShopItem(item.id));

    action.appendChild(priceEl);
    action.appendChild(buyBtn);
    row.appendChild(info);
    row.appendChild(action);
    shopMenuListEl.appendChild(row);
  });
}

function hasFormalJobAccess(job) {
  if (!job || !job.isFormal) return true;
  if (isAdmin) return true;
  if (rpState.orgId === job.requiredOrgId && rpState.rankLevel >= 1) return true;
  return false;
}

function hasFinancePanelAccess() {
  if (isAdmin) return true;
  if (rpState.orgId === 'pemkot' && rpState.rankLevel === 3) return true;
  if (rpState.orgId === 'bidang_keuangan' && rpState.rankLevel >= 2) return true;
  return rpState.orgId === 'bidang_keuangan' && rpState.rankLevel >= 1 && Boolean(rpState.financeAccess);
}

function renderPengepulModal() {
  if (!pengepulModalEl || !pengepulItemsListEl) return;
  rpState.inventory = normalizeInventoryArray(rpState.inventory);
  const harvestItems = rpState.inventory.filter((entry) => {
    const def = INVENTORY_ITEM_MAP.get(entry.id);
    return def && Number(def.sellPrice || 0) > 0;
  });
  const totalItems = harvestItems.reduce((sum, it) => sum + Number(it.qty || 0), 0);
  const totalValue = harvestItems.reduce((sum, it) => {
    const def = INVENTORY_ITEM_MAP.get(it.id);
    return sum + Number(it.qty || 0) * Number(def?.sellPrice || 0);
  }, 0);

  if (pengepulCashTextEl) pengepulCashTextEl.textContent = formatRupiah(rpState.cash);
  if (pengepulCountTextEl) pengepulCountTextEl.textContent = `${totalItems} Item (${formatRupiah(totalValue)})`;
  if (pengepulSellAllBtn) {
    pengepulSellAllBtn.disabled = totalItems <= 0;
    pengepulSellAllBtn.textContent = totalItems > 0
      ? `Jual Semua (${formatRupiah(totalValue)})`
      : 'Tidak Ada Hasil Ikan / Tambang';
  }

  pengepulItemsListEl.innerHTML = '';
  if (harvestItems.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'job-banner-note';
    empty.textContent = 'Tas Anda belum berisi ikan pancingan atau batu/bijih tambang. Bekerjalah sebagai Pemancing di Danau Taman atau Penambang di Bukit Tambang terlebih dahulu!';
    pengepulItemsListEl.appendChild(empty);
    return;
  }

  harvestItems.forEach((entry) => {
    const def = INVENTORY_ITEM_MAP.get(entry.id);
    const unitPrice = Number(def?.sellPrice || 0);
    const subtotal = unitPrice * Number(entry.qty || 0);
    const row = document.createElement('div');
    row.className = 'menu-row';

    const info = document.createElement('div');
    info.className = 'menu-info';
    const nm = document.createElement('div');
    nm.className = 'menu-name';
    nm.textContent = `${entry.icon} ${entry.name} (x${entry.qty})`;
    const eff = document.createElement('div');
    eff.className = 'menu-effect';
    eff.textContent = `Harga Satuan: ${formatRupiah(unitPrice)} · Total: ${formatRupiah(subtotal)}`;
    info.append(nm, eff);

    const action = document.createElement('div');
    action.className = 'menu-action';
    const sellBtn = document.createElement('button');
    sellBtn.type = 'button';
    sellBtn.className = 'btn-gold';
    sellBtn.textContent = `Jual Semua (${formatRupiah(subtotal)})`;
    sellBtn.addEventListener('click', () => {
      if (!removeItemFromInventory(entry.id, 'all')) return;
      awardJobEarnings(subtotal, `Menjual x${entry.qty} ${entry.name} ke Pengepul`);
      renderPengepulModal();
    });
    action.appendChild(sellBtn);
    row.append(info, action);
    pengepulItemsListEl.appendChild(row);
  });
}



function renderPoliceRpModal(isSelfView = false) {
  if (!activePoliceTargetUid) return;
  const isSelf = Boolean(isSelfView || activePoliceTargetUid === myPlayerId);
  const targetData = isSelf ? buildLocalSyncPayload() : onlinePlayersMap.get(activePoliceTargetUid);
  if (!targetData) {
    closeModal();
    showToast('Warga menjauh atau keluar dari kota.', true);
    return;
  }
  const secMeta = SECURITY_LEVEL_META[cityPolicyState.securityLevel] || SECURITY_LEVEL_META.normal;
  policeRpTargetDescEl.textContent = isSelf
    ? `Identitas Resmi KTP & Reputasi Anda · Status Kota: ${secMeta.shortLabel}`
    : `Target: ${targetData.name || 'Warga'} · Status Kota: ${secMeta.shortLabel}`;

  const populateKtpCard = (t, uidStr) => {
    const orgName = ORG_CONFIG[t.orgId]?.name || 'Warga Kota Priangan Baru';
    const cuffed = Number(t.cuffedUntil || 0) > Date.now();
    const downed = Boolean(t.isDowned) || Number(t.hp ?? 100) <= 0;
    ktpNameEl.textContent = t.name || 'Warga';
    ktpUidEl.textContent = String(uidStr || '-').slice(0, 14);
    ktpOrgEl.textContent = t.rankLevel >= 1 ? `${t.rankTitle || 'Staf'} (${orgName})` : 'Warga Sipil';
    ktpJobEl.textContent = `${t.job || 'Warga'}${t.onDuty ? ' [ON DUTY]' : ''}`;
    if (ktpPaguyubanEl) {
      ktpPaguyubanEl.textContent = t.paguyubanName ? `🤝 ${t.paguyubanName}` : 'Belum Bergabung';
    }
    if (ktpPublicRepEl) ktpPublicRepEl.textContent = String(Math.max(0, Math.round(Number(t.publicRep || 0))));
    if (ktpStreetRepEl) ktpStreetRepEl.textContent = String(Math.max(0, Math.round(Number(t.streetRep || 0))));
    if (ktpSimEl) {
      ktpSimEl.textContent = t.hasSim ? '✅ Punya Kartu SIM Resmi' : '❌ Tidak Punya SIM';
      ktpSimEl.style.color = t.hasSim ? '#86efac' : '#fca5a5';
    }
    ktpStatusEl.textContent = cuffed ? 'Diborgol Petugas' : (downed ? 'Kritis / Pingsan' : 'Normal / Tertib');
    policeRpKtpBoxEl.style.display = 'grid';
  };

  if (isSelf) {
    populateKtpCard(targetData, activePoliceTargetUid);
    policeBtnKtpEl.style.display = 'none';
    policeBtnFineEl.style.display = 'none';
    if (policeBtnNoSimFineEl) policeBtnNoSimFineEl.style.display = 'none';
    policeBtnCuffEl.style.display = 'none';
    return;
  }

  policeBtnKtpEl.style.display = 'inline-flex';
  policeBtnFineEl.style.display = 'inline-flex';
  policeBtnCuffEl.style.display = 'inline-flex';
  policeRpKtpBoxEl.style.display = 'none';
  const now = Date.now();
  const cdLeft = Math.max(0, Math.ceil(((policeActionCooldowns[activePoliceTargetUid] || 0) - now) / 1000));
  const fineAmt = Math.round(15000 * getAppliedFineMultiplier());
  const noSimFineAmt = Math.round(25000 * getAppliedFineMultiplier());
  const isSiagaOrEmergency = cityPolicyState.securityLevel === 'siaga' || cityPolicyState.securityLevel === 'darurat';
  const targetMissingSim = !Boolean(targetData.hasSim);

  policeBtnFineEl.disabled = cdLeft > 0;
  policeBtnCuffEl.disabled = cdLeft > 0;
  policeBtnFineEl.textContent = cdLeft > 0
    ? `Tilang (${cdLeft}d)`
    : `2. Beri Tilang (${formatRupiah(fineAmt)}${getAppliedFineMultiplier() > 1 ? ' · 1.5x Tertib' : ''})`;
  if (policeBtnNoSimFineEl) {
    policeBtnNoSimFineEl.style.display = isSiagaOrEmergency ? 'inline-flex' : 'none';
    policeBtnNoSimFineEl.disabled = cdLeft > 0 || !targetMissingSim;
    policeBtnNoSimFineEl.textContent = !targetMissingSim
      ? 'Warga Memiliki SIM Resmi'
      : (cdLeft > 0 ? `Denda Tanpa SIM (${cdLeft}d)` : `Denda Tidak Punya SIM (${formatRupiah(noSimFineAmt)})`);
  }
  policeBtnCuffEl.textContent = cdLeft > 0 ? `Borgol (${cdLeft}d)` : '3. Borgol 30 Detik';
}

function renderJobCenter() {
  jobCenterListEl.innerHTML = '';
  const canApplyNew = canTakeNewJob();
  if (hasActiveEmployment() || !canApplyNew) {
    const currentLabel = getCurrentHeldJobLabel() || getActiveJobDisplayTitle();
    const statusBar = document.createElement('div');
    statusBar.className = 'jm-role-banner';
    statusBar.style.marginBottom = '10px';
    const sLeft = document.createElement('div');
    const sTitle = document.createElement('div');
    sTitle.className = 'jm-role-title';
    sTitle.textContent = `Jabatan Aktif Saat Ini: ${currentLabel}`;
    const sSub = document.createElement('div');
    sSub.className = 'jm-role-sub';
    sSub.textContent = isPlayerGovernmentStaff()
      ? 'Aturan Anti-Monopoli: Pejabat & pegawai dinas dilarang merangkap pekerjaan lain. Silakan Mengundurkan Diri terlebih dahulu.'
      : 'Aturan 1 Pekerjaan: Mengundurkan diri terlebih dahulu jika ingin berpindah profesi/usaha.';
    sLeft.append(sTitle, sSub);
    const resignBtn = document.createElement('button');
    resignBtn.type = 'button';
    resignBtn.className = 'btn-danger';
    resignBtn.textContent = 'Mengundurkan Diri';
    resignBtn.addEventListener('click', () => openResignConfirmModal(() => renderJobCenter()));
    statusBar.append(sLeft, resignBtn);
    jobCenterListEl.appendChild(statusBar);
  }

  const categoryOrder = ['bebas', 'instansi', 'bisnis', 'kriminal'];
  categoryOrder.forEach((catId) => {
    const meta = JOB_CATEGORY_META[catId];
    const jobsInCat = JOB_CONFIG.filter((j) => j.category === catId);
    if (!meta || jobsInCat.length === 0) return;

    const catHead = document.createElement('div');
    catHead.className = `job-cat-header ${meta.className}`;
    catHead.textContent = meta.label;
    jobCenterListEl.appendChild(catHead);

    jobsInCat.forEach((job) => {
      const slotDef = SINGLE_SLOT_BY_JOB.get(job.id) || null;
      const occ = slotDef ? getSlotOccupancyInfo(slotDef.path) : null;
      const isCurrent = rpState.activeJobId === job.id || (Boolean(job.isFormal) && rpState.orgId === job.requiredOrgId && rpState.rankLevel >= 1);
      const isSlotFull = Boolean(occ && occ.isFull && !isCurrent);
      const isLockedByExistingJob = Boolean(!canApplyNew && !isCurrent);

      const row = document.createElement('div');
      row.className = 'menu-row';

      const info = document.createElement('div');
      info.className = 'menu-info';
      const nameEl = document.createElement('div');
      nameEl.className = 'menu-name';
      nameEl.textContent = job.title;
      if (occ) {
        const pill = document.createElement('span');
        pill.className = occ.isFull ? 'job-slot-pill is-full' : 'job-slot-pill is-open';
        pill.textContent = occ.isFull ? `Penuh ${occ.used}/${occ.maxSlots}` : `Slot ${occ.used}/${occ.maxSlots}`;
        nameEl.appendChild(pill);
      }

      const metaEl = document.createElement('div');
      metaEl.className = 'menu-effect';
      const holderNames = occ && occ.holders.length > 0
        ? ` · Aktif: ${occ.holders.map((h) => h.name).join(', ')}`
        : '';
      metaEl.textContent = `${job.locationLabel} · ${job.salarySummary}${holderNames}`;
      info.append(nameEl, metaEl);

      const action = document.createElement('div');
      action.className = 'menu-action';

      const navBtn = document.createElement('button');
      navBtn.type = 'button';
      navBtn.className = 'btn-secondary';
      navBtn.textContent = 'GPS Loker';
      navBtn.addEventListener('click', () => {
        setNavGuideToJob(job.id);
        closeModal();
      });

      const applyBtn = document.createElement('button');
      applyBtn.type = 'button';
      applyBtn.className = (isSlotFull || isLockedByExistingJob) ? 'btn-secondary' : 'btn-primary';
      if (isCurrent) {
        applyBtn.textContent = rpState.onDuty ? 'On Duty' : 'Aktif';
        applyBtn.disabled = true;
      } else if (isSlotFull) {
        applyBtn.textContent = 'Slot Penuh';
        applyBtn.disabled = true;
      } else if (isLockedByExistingJob) {
        applyBtn.textContent = 'Terkunci (Menjabat)';
        applyBtn.disabled = true;
      } else {
        applyBtn.textContent = slotDef ? `Lamar (${occ.used}/${occ.maxSlots})` : 'Lamar';
        applyBtn.disabled = false;
      }

      applyBtn.addEventListener('click', async () => {
        if (!canTakeNewJob()) {
          showToast(getSideJobLockMessage(), true);
          return;
        }
        if (slotDef) {
          const claimRes = await claimSingleSlot(slotDef, myPlayerId, rpState.playerName, false, slotDef.rankLevel);
          if (!claimRes.ok) {
            showToast(
              claimRes.reason === 'low_rep'
                ? `🔒 Jabatan ${slotDef.title} butuh Reputasi Publik minimal 25 (Anda: ${rpState.publicRep || 0}).`
                : claimRes.reason === 'occupied'
                ? `❌ Slot ${slotDef.title} sudah penuh (${claimRes.holderName || 'Warga Lain'}).`
                : `Gagal mendaftar ke ${slotDef.title}.`,
              true
            );
            renderJobCenter();
            return;
          }
          const rankTitle = getRankTitleForOrg(slotDef.orgId, slotDef.rankLevel);
          applyLocalMembership(slotDef.orgId, slotDef.rankLevel, rankTitle);
          rpState.activeJobId = job.id;
          syncCurrentUserDataFromState();
          saveRpState(true);
          updateRpHud(true);
          syncLocalPlayer(performance.now(), true);
          if (isOnlineConnected && fbApi && fbDb && myPlayerId) {
            fbApi.update(fbApi.ref(fbDb, `users/${myPlayerId}`), {
              job: getCurrentHeldJobLabel() || job.shortTitle,
              activeJobId: job.id,
              orgId: slotDef.orgId,
              rankLevel: slotDef.rankLevel,
              rankTitle
            }).catch(() => {});
          }
          setNavGuideToJob(job.id);
          showToast(`Selamat! Anda resmi menjabat sebagai ${job.shortTitle}. Datangi Pos Tugas [E] atau buka Menu Kerja [J].`);
          renderJobCenter();
          return;
        }
        const ok = await setActiveJob(job.id);
        if (!ok) return;
        setNavGuideToJob(job.id);
        showToast(`Berhasil melamar ${job.shortTitle}! Datangi Loker & tekan [E] untuk Mulai Shift.`);
        renderJobCenter();
      });

      action.append(navBtn, applyBtn);
      row.append(info, action);
      jobCenterListEl.appendChild(row);
    });
  });
}



function renderInventoryModal() {
  rpState.inventory = normalizeInventoryArray(rpState.inventory);
  const usedCount = rpState.inventory.length;
  inventorySlotsTextEl.textContent = `${usedCount} / ${MAX_INVENTORY_SLOTS} Slot`;
  inventoryCashTextEl.textContent = formatRupiah(rpState.cash);

  if (selectedInventoryItemId && !rpState.inventory.some((it) => it.id === selectedInventoryItemId)) {
    selectedInventoryItemId = null;
    isDropConfirmOpen = false;
  }

  inventoryGridEl.innerHTML = '';
  for (let i = 0; i < MAX_INVENTORY_SLOTS; i++) {
    const slotItem = rpState.inventory[i] || null;
    const btn = document.createElement('button');
    btn.type = 'button';

    if (slotItem) {
      const isSel = slotItem.id === selectedInventoryItemId;
      btn.className = 'inv-slot' + (isSel ? ' is-selected' : '');

      const badge = document.createElement('span');
      badge.className = 'inv-qty-badge';
      badge.textContent = `x${slotItem.qty}`;

      const iconEl = document.createElement('span');
      iconEl.className = 'inv-slot-icon';
      iconEl.textContent = slotItem.icon;

      const nameEl = document.createElement('span');
      nameEl.className = 'inv-slot-name';
      nameEl.textContent = slotItem.name;

      const catEl = document.createElement('span');
      catEl.className = 'inv-slot-cat';
      catEl.textContent = slotItem.category;

      btn.append(badge, iconEl, nameEl, catEl);
      btn.addEventListener('click', () => {
        selectedInventoryItemId = slotItem.id;
        isDropConfirmOpen = false;
        renderInventoryModal();
      });
    } else {
      btn.className = 'inv-slot is-empty';
      btn.disabled = true;
      const emptyIcon = document.createElement('span');
      emptyIcon.className = 'inv-slot-icon';
      emptyIcon.style.opacity = '0.35';
      emptyIcon.textContent = '·';
      const emptyTxt = document.createElement('span');
      emptyTxt.className = 'inv-slot-cat';
      emptyTxt.style.color = '#64748b';
      emptyTxt.textContent = 'Kosong';
      btn.append(emptyIcon, emptyTxt);
    }

    inventoryGridEl.appendChild(btn);
  }

  const selectedItem = selectedInventoryItemId
    ? rpState.inventory.find((it) => it.id === selectedInventoryItemId)
    : null;

  if (!selectedItem) {
    inventorySelTitleEl.textContent = usedCount === 0 ? 'Tas Warga masih kosong' : 'Pilih item di tas';
    inventorySelDescEl.textContent = usedCount === 0
      ? 'Kunjungi Warung Priangan Baru di tepi Alun-Alun dan tekan [E] untuk membeli perlengkapan.'
      : 'Klik salah satu slot item di atas untuk menggunakan, memberikan, atau membuangnya.';
    inventorySelQtyEl.textContent = '';
    inventoryActionRowEl.style.display = 'none';
    inventoryDropConfirmEl.classList.remove('is-visible');
    return;
  }

  const itemDef = INVENTORY_ITEM_MAP.get(selectedItem.id);
  const isPerm = Boolean(itemDef?.permanent);
  inventorySelTitleEl.textContent = `${selectedItem.icon} ${selectedItem.name}`;
  inventorySelDescEl.textContent = `${selectedItem.category} · ${isPerm ? 'Alat Permanen (tidak habis dipakai)' : (itemDef?.desc || 'Barang RP warga Priangan Baru.')}`;
  inventorySelQtyEl.textContent = `Stok: x${selectedItem.qty}`;
  inventoryActionRowEl.style.display = 'grid';

  inventoryDropConfirmEl.classList.toggle('is-visible', isDropConfirmOpen);
  if (isDropConfirmOpen) {
    inventoryDropConfirmTextEl.textContent = `Buang ${selectedItem.icon} ${selectedItem.name}?`;
    invDropAllBtn.style.display = selectedItem.qty > 1 ? 'inline-flex' : 'none';
  }
}

function renderWarungModal() {
  rpState.inventory = normalizeInventoryArray(rpState.inventory);
  warungCashTextEl.textContent = formatRupiah(rpState.cash);
  warungSlotsTextEl.textContent = `${rpState.inventory.length} / ${MAX_INVENTORY_SLOTS} Slot`;
  warungMenuListEl.innerHTML = '';

  const taxRate = getEffectiveSalesTaxRate();
  if (taxRate === 12) {
    const warn = document.createElement('div');
    warn.className = 'job-banner-note';
    warn.style.borderColor = 'rgba(248, 113, 113, 0.55)';
    warn.style.color = '#fecaca';
    warn.textContent = '⚠️ Peringatan Inflasi: Pajak Belanja Darurat 12% aktif — harga warung disesuaikan.';
    warungMenuListEl.appendChild(warn);
  }

  INVENTORY_ITEMS_CATALOG.filter((it) => it.warung).forEach((item) => {
    const owned = rpState.inventory.find((inv) => inv.id === item.id);
    const pricing = applySalesTaxPrice(item.price);
    const row = document.createElement('div');
    row.className = 'menu-row';

    const info = document.createElement('div');
    info.className = 'menu-info';
    const nm = document.createElement('div');
    nm.className = 'menu-name';
    nm.textContent = `${item.icon} ${item.name}${owned ? ` (Di Tas: x${owned.qty})` : ''}`;
    const eff = document.createElement('div');
    eff.className = 'menu-effect';
    eff.textContent = `${item.category} · ${item.desc}${pricing.taxRate > 0 ? ` · Pajak ${pricing.taxRate}%` : ' · Bebas Pajak 0%'}`;
    info.append(nm, eff);

    const action = document.createElement('div');
    action.className = 'menu-action';
    const priceEl = document.createElement('span');
    priceEl.className = 'menu-price';
    priceEl.textContent = formatRupiah(pricing.totalPrice);

    const buyBtn = document.createElement('button');
    buyBtn.type = 'button';
    buyBtn.className = 'btn-primary';
    buyBtn.textContent = 'Beli';
    buyBtn.addEventListener('click', () => buyWarungItem(item.id));

    action.append(priceEl, buyBtn);
    row.append(info, action);
    warungMenuListEl.appendChild(row);
  });
}


let activeTransferMode = 'nearby';
let selectedTransferTargetUid = null;
let selectedTransferTargetName = '';
let isTransferInFlight = false;

function getNearbyPlayersForTransfer(maxRadius = 4.0) {
  const px = player.root.position.x;
  const py = player.root.position.y;
  const pz = player.root.position.z;
  const list = [];
  remotePlayers.forEach((entry, pid) => {
    if (!pid || pid === myPlayerId || !entry) return;
    if (!isSameWorldInstance(entry.interiorKey)) return;
    const pos = entry.rig.root.position;
    if (Math.abs(py - pos.y) > 2.4) return;
    const dist = Math.hypot(px - pos.x, pz - pos.z);
    if (dist < maxRadius) {
      const pOnline = onlinePlayersMap.get(pid);
      list.push({
        uid: pid,
        name: pOnline?.name || entry.lastData?.name || 'Warga',
        job: pOnline?.job || entry.lastData?.job || 'Warga',
        dist
      });
    }
  });
  list.sort((a, b) => a.dist - b.dist);
  return list;
}

function getOnlinePlayersForTransfer() {
  const px = player.root.position.x;
  const pz = player.root.position.z;
  const list = [];
  onlinePlayersMap.forEach((pData, pid) => {
    if (!pid || pid === myPlayerId || !pData) return;
    const remote = remotePlayers.get(pid);
    const dist = remote ? Math.hypot(px - remote.rig.root.position.x, pz - remote.rig.root.position.z) : null;
    list.push({
      uid: pid,
      name: pData.name || 'Warga',
      job: pData.job || 'Warga',
      dist
    });
  });
  list.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
  return list;
}

function updateSelectedTransferLabel() {
  if (!transferSelectedLabelEl) return;
  if (selectedTransferTargetUid && selectedTransferTargetUid !== myPlayerId) {
    const pInfo = onlinePlayersMap.get(selectedTransferTargetUid) || remotePlayers.get(selectedTransferTargetUid)?.lastData;
    const resolvedName = pInfo?.name || selectedTransferTargetName || 'Warga';
    selectedTransferTargetName = resolvedName;
    transferSelectedLabelEl.textContent = `${resolvedName} (ID: ${selectedTransferTargetUid.slice(0, 8)}...)`;
  } else {
    transferSelectedLabelEl.textContent = 'Belum memilih penerima';
  }
}

function renderTransferModal() {
  if (!transferModalEl) return;
  if (transferCashTextEl) transferCashTextEl.textContent = formatRupiah(rpState.cash);

  const nearbyList = getNearbyPlayersForTransfer(4.0);
  const onlineList = getOnlinePlayersForTransfer();

  if (transferTabNearbyBtn) {
    transferTabNearbyBtn.classList.toggle('is-active', activeTransferMode === 'nearby');
    transferTabNearbyBtn.textContent = `🤝 Tatap Muka (< 4m) (${nearbyList.length})`;
  }
  if (transferTabOnlineBtn) {
    transferTabOnlineBtn.classList.toggle('is-active', activeTransferMode === 'online');
    transferTabOnlineBtn.textContent = `📱 Warga Online (m-Banking) (${onlineList.length})`;
  }
  if (transferModeBadgeEl) {
    transferModeBadgeEl.textContent = activeTransferMode === 'nearby'
      ? 'Mode Tatap Muka (< 4 meter)'
      : 'Mode m-Banking Jarak Jauh';
  }

  const activeList = activeTransferMode === 'nearby' ? nearbyList : onlineList;
  if (selectedTransferTargetUid && !activeList.some((it) => it.uid === selectedTransferTargetUid)) {
    if (activeTransferMode === 'nearby' && activeList.length > 0) {
      selectedTransferTargetUid = activeList[0].uid;
      selectedTransferTargetName = activeList[0].name;
    } else if (!onlinePlayersMap.has(selectedTransferTargetUid)) {
      selectedTransferTargetUid = null;
      selectedTransferTargetName = '';
    }
  } else if (!selectedTransferTargetUid && activeTransferMode === 'nearby' && activeList.length > 0) {
    selectedTransferTargetUid = activeList[0].uid;
    selectedTransferTargetName = activeList[0].name;
  }

  updateSelectedTransferLabel();

  if (!transferRecipientListEl) return;
  transferRecipientListEl.innerHTML = '';

  if (!isOnlineConnected) {
    const empty = document.createElement('div');
    empty.className = 'menu-row';
    const info = document.createElement('div');
    info.className = 'menu-info';
    const nm = document.createElement('div');
    nm.className = 'menu-name';
    nm.textContent = 'Mode Offline Solo';
    const eff = document.createElement('div');
    eff.className = 'menu-effect';
    eff.textContent = 'Transfer uang antar-player membutuhkan server multiplayer online.';
    info.append(nm, eff);
    empty.appendChild(info);
    transferRecipientListEl.appendChild(empty);
  } else if (activeList.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'menu-row';
    const info = document.createElement('div');
    info.className = 'menu-info';
    const nm = document.createElement('div');
    nm.className = 'menu-name';
    nm.textContent = activeTransferMode === 'nearby'
      ? 'Tidak ada warga dalam radius < 4 meter'
      : 'Belum ada warga lain yang online';
    const eff = document.createElement('div');
    eff.className = 'menu-effect';
    eff.textContent = activeTransferMode === 'nearby'
      ? 'Dekati warga lain (< 4m) atau pilih tab "Warga Online (m-Banking)" untuk transfer jarak jauh.'
      : 'Tunggu warga lain masuk ke Kota Priangan Baru.';
    info.append(nm, eff);
    empty.appendChild(info);
    transferRecipientListEl.appendChild(empty);
  } else {
    activeList.forEach((p) => {
      const row = document.createElement('div');
      row.className = 'menu-row';
      const isSelected = p.uid === selectedTransferTargetUid;
      if (isSelected) {
        row.style.borderColor = 'rgba(250, 204, 21, 0.65)';
        row.style.background = 'rgba(250, 204, 21, 0.09)';
      }

      const info = document.createElement('div');
      info.className = 'menu-info';
      const nm = document.createElement('div');
      nm.className = 'menu-name';
      nm.textContent = p.name;
      const eff = document.createElement('div');
      eff.className = 'menu-effect';
      const distText = Number.isFinite(p.dist) ? ` · Jarak ${p.dist.toFixed(1)}m` : ' · Online';
      eff.textContent = `${p.job}${distText}`;
      info.append(nm, eff);

      const acts = document.createElement('div');
      acts.className = 'menu-action';
      const pickBtn = document.createElement('button');
      pickBtn.type = 'button';
      pickBtn.className = isSelected ? 'btn-gold' : 'btn-primary';
      pickBtn.textContent = isSelected ? 'Dipilih ✓' : 'Pilih';
      pickBtn.addEventListener('click', () => {
        selectedTransferTargetUid = p.uid;
        selectedTransferTargetName = p.name;
        renderTransferModal();
      });
      acts.appendChild(pickBtn);
      row.append(info, acts);
      transferRecipientListEl.appendChild(row);
    });
  }

  if (transferSubmitBtn) {
    transferSubmitBtn.disabled = isTransferInFlight || !isOnlineConnected;
  }
}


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

// =========================================================================
// 7A-TER. UPDATE 2.0A: PRIANGAN PHONE & RADIO WALKIE-TALKIE (PEERJS + WEB AUDIO)
// =========================================================================
const hudPhoneBtnEl = document.getElementById('hud-phone-btn');
const hudRadioBtnEl = document.getElementById('hud-radio-btn');
const prianganPhonePanelEl = document.getElementById('priangan-phone-panel');
const phoneCloseBtnEl = document.getElementById('phone-close-btn');
const phoneAppTitleEl = document.getElementById('phone-app-title');
const phoneAppSubEl = document.getElementById('phone-app-sub');
const phoneBodyEl = document.getElementById('phone-body');
const phoneStatusSignalEl = document.getElementById('phone-status-signal');
const phoneDockBtns = Array.from(document.querySelectorAll('.phone-dock-btn'));

const walkiePanelEl = document.getElementById('walkie-panel');
const walkieCloseBtnEl = document.getElementById('walkie-close-btn');
const walkieFreqDisplayEl = document.getElementById('walkie-freq-display');
const walkieChannelBadgeEl = document.getElementById('walkie-channel-badge');
const walkieChannelDescEl = document.getElementById('walkie-channel-desc');
const walkieTxStatusEl = document.getElementById('walkie-tx-status');
const walkieChDownBtn = document.getElementById('walkie-ch-down');
const walkieChUpBtn = document.getElementById('walkie-ch-up');
const walkieChInputEl = document.getElementById('walkie-ch-input');
const walkiePowerBtnEl = document.getElementById('walkie-power-btn');
const walkiePresetSelectEl = document.getElementById('walkie-preset-select');
const walkiePttBtnEl = document.getElementById('walkie-ptt-btn');
const walkieListenersListEl = document.getElementById('walkie-listeners-list');

let phoneChatMode = 'dm';
let phoneSelectedDmUid = '';
let phoneSelectedGroupId = 'paguyuban_warga';
const phoneDmMessages = [];
const seenPhoneDmKeys = new Set();
const phoneGroupMessagesMap = new Map();
const seenPhoneGroupKeys = new Set();
const phoneServiceDispatches = [];
const seenDispatchAlertKeys = new Set();
let lastServiceDispatchSentAt = 0;
const phoneNewsEntries = [];
const seenPhoneNewsKeys = new Set();
let mbankingHistoryCache = null;

const PHONE_GROUPS = [
  { id: 'paguyuban_warga', label: 'Paguyuban Warga Kota' },
  { id: 'komunitas_otomotif', label: 'Komunitas Otomotif & Touring' },
  { id: 'paguyuban_umkm', label: 'Paguyuban UMKM & Niaga' },
  { id: 'info_instansi', label: 'Koordinasi Instansi & Dinas' }
];

function getAllPhoneChatGroups() {
  const merged = [...PHONE_GROUPS];
  paguyubansMap.forEach((pgy, pid) => {
    if (!pid || !pgy?.name) return;
    const gid = `paguyuban_${pid}`;
    if (!merged.some((g) => g.id === gid)) {
      merged.push({ id: gid, label: `🤝 ${pgy.name}` });
    }
  });
  return merged;
}

const attachedCommunityGroups = new Set();
function attachCommunityChatGroup(groupId) {
  if (!fbApi || !fbDb || !groupId || attachedCommunityGroups.has(groupId)) return;
  attachedCommunityGroups.add(groupId);
  try {
    const gQuery = fbApi.query(fbApi.ref(fbDb, `community_chats/${groupId}`), fbApi.limitToLast(25));
    fbApi.onChildAdded(gQuery, (snap) => {
      const key = `${groupId}:${snap.key}`;
      const val = snap.val();
      if (!snap.key || !val || seenPhoneGroupKeys.has(key)) return;
      seenPhoneGroupKeys.add(key);
      const arr = phoneGroupMessagesMap.get(groupId) || [];
      arr.push({
        id: snap.key,
        groupId,
        senderId: String(val.senderId || ''),
        senderName: String(val.senderName || 'Warga').slice(0, 24),
        text: String(val.text || '').trim().slice(0, 160),
        createdAt: Number(val.createdAt || Date.now())
      });
      if (arr.length > 30) arr.shift();
      phoneGroupMessagesMap.set(groupId, arr);
      if (isPhoneOpen && activePhoneApp === 'chat' && phoneChatMode === 'group' && phoneSelectedGroupId === groupId) {
        renderPrianganPhoneBody();
      }
    }, () => {
      attachedCommunityGroups.delete(groupId);
    });
  } catch {
    attachedCommunityGroups.delete(groupId);
  }
}

const SERVICE_DISPATCH_TYPES = {
  ojek_taksi: { id: 'ojek_taksi', icon: '🛵', label: 'Ojek / Taksi', colorHex: 0xfacc15 },
  montir: { id: 'montir', icon: '🔧', label: 'Montir Bengkel', colorHex: 0xf97316 },
  medis: { id: 'medis', icon: '🚑', label: 'Medis RS', colorHex: 0xef4444 },
  polisi: { id: 'polisi', icon: '🚓', label: 'Polisi Polres', colorHex: 0x3b82f6 }
};

function getMBankingHistoryStorageKey() {
  return `priangan_mbank_hist_${myPlayerId || 'local'}`;
}

function getMBankingHistory() {
  if (Array.isArray(mbankingHistoryCache)) return mbankingHistoryCache;
  try {
    const raw = localStorage.getItem(getMBankingHistoryStorageKey());
    const parsed = raw ? JSON.parse(raw) : [];
    mbankingHistoryCache = Array.isArray(parsed) ? parsed.slice(0, 15) : [];
  } catch {
    mbankingHistoryCache = [];
  }
  return mbankingHistoryCache;
}

function recordMBankingHistory(direction, counterpartyName, amount, note = 'Transfer') {
  const list = getMBankingHistory();
  list.unshift({
    dir: direction === 'in' ? 'in' : 'out',
    name: String(counterpartyName || 'Warga').slice(0, 28),
    amount: Math.max(0, Math.round(Number(amount || 0))),
    note: String(note || 'Transfer').slice(0, 36),
    at: Date.now()
  });
  if (list.length > 15) list.length = 15;
  mbankingHistoryCache = list;
  try {
    localStorage.setItem(getMBankingHistoryStorageKey(), JSON.stringify(list));
  } catch {}
}

function doesPlayerMatchServiceDispatch(serviceId) {
  if (isAdmin) return true;
  if (!rpState.onDuty) return false;
  if (serviceId === 'ojek_taksi') {
    return rpState.activeJobId === 'ojol' || rpState.activeJobId === 'jurnalis_taksi' || rpState.orgId === 'jurnalis_taksi';
  }
  if (serviceId === 'montir') {
    return rpState.activeJobId === 'mekanik' || rpState.orgId === 'mekanik' || rpState.orgId === 'bengkel_pusat';
  }
  if (serviceId === 'medis') {
    return rpState.activeJobId === 'ems' || rpState.orgId === 'ems' || rpState.orgId === 'bidang_kesehatan';
  }
  if (serviceId === 'polisi') {
    return rpState.activeJobId === 'polres' || rpState.orgId === 'polres' || rpState.orgId === 'bidang_keamanan';
  }
  return false;
}

function findOnlinePlayerByNameOrUid(rawQuery) {
  const q = String(rawQuery || '').trim();
  if (!q) return null;
  if (onlinePlayersMap.has(q) && q !== myPlayerId) {
    return { uid: q, ...(onlinePlayersMap.get(q) || {}) };
  }
  const lower = q.toLowerCase();
  let found = null;
  onlinePlayersMap.forEach((p, uid) => {
    if (found || uid === myPlayerId) return;
    const pName = String(p?.name || '').trim().toLowerCase();
    if (pName === lower || pName.includes(lower) || uid.toLowerCase() === lower) {
      found = { uid, ...(p || {}) };
    }
  });
  return found;
}

function formatShortTimeHm(ts) {
  const d = new Date(Number(ts || Date.now()));
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function updatePhoneSignalBar() {
  if (!phoneStatusSignalEl) return;
  phoneStatusSignalEl.textContent = isOnlineConnected
    ? `Online · ${Math.max(1, onlinePlayersMap.size)} Warga`
    : 'Offline';
}

function setPrianganPhoneOpen(open, targetApp = null) {
  isPhoneOpen = Boolean(open);
  if (targetApp) activePhoneApp = targetApp;
  if (isPhoneOpen) {
    try { localStorage.setItem('priangan_phone_used_v1', '1'); } catch {}
    if (typeof updateNewbieGuideUI === 'function') updateNewbieGuideUI();
    closeHudMenuDrawer();
    if (!isMobileTouchMode && document.pointerLockElement === canvas && document.exitPointerLock) {
      try { document.exitPointerLock(); } catch {}
    }
    updateDayNightCycle(true, Boolean(player && player.root && player.root.position.y < -100));
    updatePhoneSignalBar();
    renderPrianganPhoneBody();
  }
  if (prianganPhonePanelEl) prianganPhonePanelEl.classList.toggle('is-open', isPhoneOpen);
  if (hudPhoneBtnEl) hudPhoneBtnEl.classList.toggle('is-active', isPhoneOpen);
  if (pointerHintEl) pointerHintEl.classList.toggle('is-hidden', isMobileTouchMode || isPointerLocked || !hasEnteredGame || Boolean(activeModal) || isChatOpen || isPhoneOpen);
}

function togglePrianganPhone(targetApp = null) {
  if (!hasEnteredGame) return;
  if (isPhoneOpen && (!targetApp || targetApp === activePhoneApp)) {
    setPrianganPhoneOpen(false);
  } else {
    if (activeModal) closeModal();
    setPrianganPhoneOpen(true, targetApp || activePhoneApp);
  }
}

function renderPrianganPhoneBody() {
  if (!phoneBodyEl) return;
  phoneDockBtns.forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.phoneApp === activePhoneApp);
  });
  updatePhoneSignalBar();
  phoneBodyEl.innerHTML = '';

  if (activePhoneApp === 'chat') {
    if (phoneAppTitleEl) phoneAppTitleEl.textContent = '💬 Pesan & Komunitas';
    if (phoneAppSubEl) phoneAppSubEl.textContent = phoneChatMode === 'dm' ? 'Pesan Pribadi Antarwarga' : 'Saluran Grup Paguyuban';

    const seg = document.createElement('div');
    seg.className = 'phone-seg-row';
    const btnDm = document.createElement('button');
    btnDm.type = 'button';
    btnDm.className = `phone-seg-btn${phoneChatMode === 'dm' ? ' is-active' : ''}`;
    btnDm.textContent = 'Pesan Pribadi';
    btnDm.addEventListener('click', () => { phoneChatMode = 'dm'; renderPrianganPhoneBody(); });

    const btnGrp = document.createElement('button');
    btnGrp.type = 'button';
    btnGrp.className = `phone-seg-btn${phoneChatMode === 'group' ? ' is-active' : ''}`;
    btnGrp.textContent = 'Grup Paguyuban';
    btnGrp.addEventListener('click', () => { phoneChatMode = 'group'; renderPrianganPhoneBody(); });
    seg.append(btnDm, btnGrp);
    phoneBodyEl.appendChild(seg);

    if (phoneChatMode === 'dm') {
      const onlineTargets = [];
      onlinePlayersMap.forEach((p, uid) => {
        if (uid && uid !== myPlayerId) onlineTargets.push({ uid, name: p?.name || 'Warga' });
      });

      const targetCard = document.createElement('div');
      targetCard.className = 'phone-card';
      const sel = document.createElement('select');
      sel.className = 'phone-select';
      const defOpt = document.createElement('option');
      defOpt.value = '';
      defOpt.textContent = onlineTargets.length > 0 ? '-- Pilih Warga Online --' : '-- Belum ada warga lain online --';
      sel.appendChild(defOpt);
      onlineTargets.forEach((t) => {
        const opt = document.createElement('option');
        opt.value = t.uid;
        opt.textContent = `${t.name} (${t.uid.slice(0, 6)})`;
        if (t.uid === phoneSelectedDmUid) opt.selected = true;
        sel.appendChild(opt);
      });
      sel.addEventListener('change', () => {
        phoneSelectedDmUid = sel.value;
        renderPrianganPhoneBody();
      });

      const manualTarget = document.createElement('input');
      manualTarget.type = 'text';
      manualTarget.className = 'phone-input';
      manualTarget.placeholder = 'Atau ketik Nama / ID warga tujuan...';

      const msgList = document.createElement('div');
      msgList.className = 'phone-msg-list';
      const filtered = phoneDmMessages.filter((m) =>
        !phoneSelectedDmUid || m.peerUid === phoneSelectedDmUid || m.toUid === phoneSelectedDmUid || m.fromUid === phoneSelectedDmUid
      );
      if (filtered.length === 0) {
        const empty = document.createElement('div');
        empty.style.cssText = 'font-size: 11.5px; color: #94a3b8; text-align: center; padding: 12px 4px;';
        empty.textContent = 'Belum ada pesan pribadi. Pilih warga atau ketik nama/ID lalu kirim pesan.';
        msgList.appendChild(empty);
      } else {
        filtered.slice(-20).forEach((m) => {
          const item = document.createElement('div');
          item.className = `phone-msg-item${m.isMine ? ' is-mine' : ''}`;
          const meta = document.createElement('div');
          meta.className = 'phone-msg-meta';
          meta.textContent = `${m.isMine ? `Ke ${m.toName}` : `Dari ${m.fromName}`} · ${formatShortTimeHm(m.createdAt)}`;
          const body = document.createElement('div');
          body.textContent = m.text;
          item.append(meta, body);
          msgList.appendChild(item);
        });
      }

      const form = document.createElement('form');
      form.style.cssText = 'display: flex; gap: 6px;';
      const input = document.createElement('input');
      input.type = 'text';
      input.className = 'phone-input';
      input.maxLength = 160;
      input.placeholder = 'Tulis pesan pribadi...';
      const sendBtn = document.createElement('button');
      sendBtn.type = 'submit';
      sendBtn.className = 'btn-primary';
      sendBtn.textContent = 'Kirim';
      form.append(input, sendBtn);

      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const txt = input.value.trim().slice(0, 160);
        if (!txt) return;
        const manualQ = manualTarget.value.trim();
        const matched = manualQ ? findOnlinePlayerByNameOrUid(manualQ) : (phoneSelectedDmUid ? { uid: phoneSelectedDmUid, ...(onlinePlayersMap.get(phoneSelectedDmUid) || {}) } : null);
        const targetUid = matched?.uid || (manualQ && !manualQ.includes(' ') ? manualQ : '');
        if (!targetUid || targetUid === myPlayerId) {
          showToast('Pilih warga tujuan yang valid terlebih dahulu.', true);
          return;
        }
        const targetName = String(matched?.name || onlinePlayersMap.get(targetUid)?.name || manualQ || 'Warga').slice(0, 24);
        const nowTs = Date.now();
        const msgRec = {
          id: `dm_${nowTs}_${Math.random().toString(36).slice(2, 6)}`,
          fromUid: myPlayerId,
          fromName: rpState.playerName,
          toUid: targetUid,
          toName: targetName,
          peerUid: targetUid,
          text: txt,
          createdAt: nowTs,
          isMine: true
        };
        phoneDmMessages.push(msgRec);
        if (phoneDmMessages.length > 40) phoneDmMessages.shift();
        if (isOnlineConnected && fbApi && fbDb) {
          fbApi.push(fbApi.ref(fbDb, `private_messages/${targetUid}`), {
            fromUid: myPlayerId,
            fromName: rpState.playerName,
            toUid: targetUid,
            toName: targetName,
            text: txt,
            createdAt: nowTs
          }).catch(() => {});
        } else {
          showToast('Pesan tersimpan lokal (Mode Offline).');
        }
        phoneSelectedDmUid = targetUid;
        input.value = '';
        if (typeof playSfxChime === 'function') playSfxChime('phone');
        renderPrianganPhoneBody();
      });

      targetCard.append(sel, manualTarget, msgList, form);
      phoneBodyEl.appendChild(targetCard);
      msgList.scrollTop = msgList.scrollHeight;
    } else {
      const grpCard = document.createElement('div');
      grpCard.className = 'phone-card';
      const gSel = document.createElement('select');
      gSel.className = 'phone-select';
      const allGroups = getAllPhoneChatGroups();
      if (!allGroups.some((g) => g.id === phoneSelectedGroupId)) {
        phoneSelectedGroupId = allGroups[0]?.id || 'paguyuban_warga';
      }
      allGroups.forEach((g) => {
        const opt = document.createElement('option');
        opt.value = g.id;
        opt.textContent = g.label;
        if (g.id === phoneSelectedGroupId) opt.selected = true;
        gSel.appendChild(opt);
      });
      gSel.addEventListener('change', () => {
        phoneSelectedGroupId = gSel.value;
        renderPrianganPhoneBody();
      });

      const listEl = document.createElement('div');
      listEl.className = 'phone-msg-list';
      const msgs = phoneGroupMessagesMap.get(phoneSelectedGroupId) || [];
      if (msgs.length === 0) {
        const empty = document.createElement('div');
        empty.style.cssText = 'font-size: 11.5px; color: #94a3b8; text-align: center; padding: 12px 4px;';
        empty.textContent = 'Belum ada obrolan di grup paguyuban ini.';
        listEl.appendChild(empty);
      } else {
        msgs.slice(-24).forEach((m) => {
          const item = document.createElement('div');
          item.className = `phone-msg-item${m.senderId === myPlayerId ? ' is-mine' : ''}`;
          const meta = document.createElement('div');
          meta.className = 'phone-msg-meta';
          meta.textContent = `${m.senderName || 'Warga'} · ${formatShortTimeHm(m.createdAt)}`;
          const body = document.createElement('div');
          body.textContent = m.text;
          item.append(meta, body);
          listEl.appendChild(item);
        });
      }

      const gForm = document.createElement('form');
      gForm.style.cssText = 'display: flex; gap: 6px;';
      const gInput = document.createElement('input');
      gInput.type = 'text';
      gInput.className = 'phone-input';
      gInput.maxLength = 160;
      gInput.placeholder = 'Kirim ke grup paguyuban...';
      const gBtn = document.createElement('button');
      gBtn.type = 'submit';
      gBtn.className = 'btn-primary';
      gBtn.textContent = 'Kirim';
      gForm.append(gInput, gBtn);

      gForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const txt = gInput.value.trim().slice(0, 160);
        if (!txt) return;
        const payload = {
          groupId: phoneSelectedGroupId,
          senderId: myPlayerId || 'local',
          senderName: rpState.playerName,
          text: txt,
          createdAt: Date.now()
        };
        if (isOnlineConnected && fbApi && fbDb) {
          fbApi.push(fbApi.ref(fbDb, `community_chats/${phoneSelectedGroupId}`), payload).catch(() => {});
        } else {
          const arr = phoneGroupMessagesMap.get(phoneSelectedGroupId) || [];
          arr.push(payload);
          if (arr.length > 30) arr.shift();
          phoneGroupMessagesMap.set(phoneSelectedGroupId, arr);
        }
        gInput.value = '';
        renderPrianganPhoneBody();
      });

      grpCard.append(gSel, listEl, gForm);
      phoneBodyEl.appendChild(grpCard);
      listEl.scrollTop = listEl.scrollHeight;
    }
  } else if (activePhoneApp === 'dispatch') {
    if (phoneAppTitleEl) phoneAppTitleEl.textContent = '🚨 Layanan Kota & Darurat';
    if (phoneAppSubEl) phoneAppSubEl.textContent = 'Ketuk layanan untuk kirim titik GPS Anda ke petugas';

    const noteInput = document.createElement('input');
    noteInput.type = 'text';
    noteInput.className = 'phone-input';
    noteInput.maxLength = 80;
    noteInput.placeholder = 'Catatan lokasi singkat (opsional, mis. Depan Alun-Alun)';

    const grid = document.createElement('div');
    grid.className = 'phone-dispatch-grid';
    Object.values(SERVICE_DISPATCH_TYPES).forEach((svc) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'phone-dispatch-btn';
      const ic = document.createElement('span');
      ic.style.fontSize = '18px';
      ic.textContent = svc.icon;
      const lb = document.createElement('span');
      lb.textContent = svc.label;
      btn.append(ic, lb);
      btn.addEventListener('click', () => sendCitizenServiceDispatch(svc.id, noteInput.value));
      grid.appendChild(btn);
    });

    const callCard = document.createElement('div');
    callCard.className = 'phone-card';
    callCard.append(noteInput, grid);
    phoneBodyEl.appendChild(callCard);

    const feedCard = document.createElement('div');
    feedCard.className = 'phone-card';
    const feedTitle = document.createElement('div');
    feedTitle.style.cssText = 'font-size: 12px; font-weight: 800; color: #fde047;';
    feedTitle.textContent = 'Panggilan Masuk & Status Petugas';
    feedCard.appendChild(feedTitle);

    if (phoneServiceDispatches.length === 0) {
      const empty = document.createElement('div');
      empty.style.cssText = 'font-size: 11.5px; color: #94a3b8;';
      empty.textContent = 'Belum ada panggilan layanan aktif.';
      feedCard.appendChild(empty);
    } else {
      phoneServiceDispatches.slice(0, 8).forEach((d) => {
        const svcMeta = SERVICE_DISPATCH_TYPES[d.serviceId] || { icon: '📍', label: 'Layanan', colorHex: 0x38bdf8 };
        const row = document.createElement('div');
        row.style.cssText = 'padding: 8px; border-radius: 8px; background: rgba(15, 23, 42, 0.72); border: 1px solid rgba(148,163,184,0.16); display: flex; flex-direction: column; gap: 5px;';
        const head = document.createElement('div');
        head.style.cssText = 'font-size: 12px; font-weight: 700; color: #f8fafc;';
        head.textContent = `${svcMeta.icon} ${svcMeta.label} · ${d.callerName || 'Warga'}`;
        const sub = document.createElement('div');
        sub.style.cssText = 'font-size: 11px; color: #cbd5e1;';
        const distM = (player && player.root)
          ? Math.round(Math.hypot(player.root.position.x - Number(d.x || 0), player.root.position.z - Number(d.z || 0)))
          : 0;
        sub.textContent = `${d.locationDesc || `Koordinat (${Math.round(d.x || 0)}, ${Math.round(d.z || 0)})`} · ${distM}m · ${formatShortTimeHm(d.createdAt)}${d.acceptedBy ? ` · Ditangani: ${d.acceptedBy}` : ''}`;
        row.append(head, sub);

        if (doesPlayerMatchServiceDispatch(d.serviceId) || d.callerUid === myPlayerId) {
          const actRow = document.createElement('div');
          actRow.style.cssText = 'display: flex; gap: 6px; margin-top: 2px;';
          const gpsBtn = document.createElement('button');
          gpsBtn.type = 'button';
          gpsBtn.className = 'btn-primary';
          gpsBtn.style.cssText = 'min-height: 32px; padding: 4px 10px; font-size: 11px; flex: 1;';
          gpsBtn.textContent = '📍 Arahkan GPS';
          gpsBtn.addEventListener('click', () => {
            navGuide = {
              x: Number(d.x || 0),
              z: Number(d.z || 0),
              label: `${svcMeta.label}: ${d.callerName || 'Warga'}`,
              colorHex: svcMeta.colorHex
            };
            showToast(`GPS diarahkan ke titik panggilan ${d.callerName || 'Warga'} (${distM}m).`);
          });
          actRow.appendChild(gpsBtn);

          if (doesPlayerMatchServiceDispatch(d.serviceId) && !d.acceptedBy && d.id) {
            const takeBtn = document.createElement('button');
            takeBtn.type = 'button';
            takeBtn.className = 'btn-gold';
            takeBtn.style.cssText = 'min-height: 32px; padding: 4px 10px; font-size: 11px;';
            takeBtn.textContent = '✓ Ambil';
            takeBtn.addEventListener('click', () => {
              d.acceptedBy = rpState.playerName;
              if (isOnlineConnected && fbApi && fbDb) {
                fbApi.update(fbApi.ref(fbDb, `service_dispatches/${d.id}`), {
                  acceptedBy: rpState.playerName,
                  acceptedUid: myPlayerId
                }).catch(() => {});
              }
              navGuide = {
                x: Number(d.x || 0),
                z: Number(d.z || 0),
                label: `${svcMeta.label}: ${d.callerName || 'Warga'}`,
                colorHex: svcMeta.colorHex
              };
              showToast(`Order ${svcMeta.label} diambil! GPS diarahkan ke ${d.callerName}.`);
              renderPrianganPhoneBody();
            });
            actRow.appendChild(takeBtn);
          }
          row.appendChild(actRow);
        }
        feedCard.appendChild(row);
      });
    }
    phoneBodyEl.appendChild(feedCard);
  } else if (activePhoneApp === 'mbanking') {
    if (phoneAppTitleEl) phoneAppTitleEl.textContent = '💳 M-Banking Priangan';
    if (phoneAppSubEl) phoneAppSubEl.textContent = 'Transfer jarak jauh & cek riwayat transaksi';

    const balCard = document.createElement('div');
    balCard.className = 'phone-card';
    const row1 = document.createElement('div');
    row1.style.cssText = 'display: flex; justify-content: space-between; font-size: 12.5px; font-variant-numeric: tabular-nums;';
    row1.innerHTML = '';
    const l1 = document.createElement('span');
    l1.textContent = 'Tunai (Dompet Transfer):';
    const v1 = document.createElement('strong');
    v1.style.color = '#86efac';
    v1.textContent = formatRupiah(rpState.cash);
    row1.append(l1, v1);

    const row2 = document.createElement('div');
    row2.style.cssText = 'display: flex; justify-content: space-between; font-size: 12.5px; font-variant-numeric: tabular-nums;';
    const l2 = document.createElement('span');
    l2.textContent = 'Saldo Bank / ATM:';
    const v2 = document.createElement('strong');
    v2.style.color = '#7dd3fc';
    v2.textContent = formatRupiah(rpState.bank);
    row2.append(l2, v2);
    balCard.append(row1, row2);
    phoneBodyEl.appendChild(balCard);

    const tfCard = document.createElement('form');
    tfCard.className = 'phone-card';
    const tfHead = document.createElement('div');
    tfHead.style.cssText = 'font-size: 12px; font-weight: 800; color: #fde047;';
    tfHead.textContent = 'Transfer Jarak Jauh Antarwarga';

    const rSel = document.createElement('select');
    rSel.className = 'phone-select';
    const rDef = document.createElement('option');
    rDef.value = '';
    rDef.textContent = '-- Pilih Warga Online --';
    rSel.appendChild(rDef);
    onlinePlayersMap.forEach((p, uid) => {
      if (!uid || uid === myPlayerId) return;
      const opt = document.createElement('option');
      opt.value = uid;
      opt.textContent = `${p?.name || 'Warga'} (${uid.slice(0, 6)})`;
      rSel.appendChild(opt);
    });

    const rManual = document.createElement('input');
    rManual.type = 'text';
    rManual.className = 'phone-input';
    rManual.placeholder = 'Atau ketik Nama / ID penerima...';

    const amtInput = document.createElement('input');
    amtInput.type = 'number';
    amtInput.className = 'phone-input';
    amtInput.min = '1';
    amtInput.step = '1';
    amtInput.inputMode = 'numeric';
    amtInput.placeholder = 'Nominal (harus > 0, mis. 25000)';
    amtInput.required = true;

    const submitBtn = document.createElement('button');
    submitBtn.type = 'submit';
    submitBtn.className = 'btn-primary';
    submitBtn.textContent = '💸 Kirim Transfer M-Banking';

    tfCard.append(tfHead, rSel, rManual, amtInput, submitBtn);
    tfCard.addEventListener('submit', async (e) => {
      e.preventDefault();
      const rawManual = rManual.value.trim();
      const matched = rawManual ? findOnlinePlayerByNameOrUid(rawManual) : null;
      const targetUid = matched?.uid || rSel.value || '';
      const rawAmt = String(amtInput.value || '').trim();
      if (!/^\d+$/.test(rawAmt) || Number(rawAmt) <= 0) {
        showToast('Nominal transfer M-Banking harus angka bulat lebih dari Rp 0.', true);
        return;
      }
      if (!targetUid) {
        showToast('Pilih warga penerima online atau masukkan Nama/ID warga yang sedang online.', true);
        return;
      }
      submitBtn.disabled = true;
      const ok = await executePlayerMoneyTransfer(targetUid, rawAmt);
      submitBtn.disabled = false;
      if (ok) {
        amtInput.value = '';
        renderPrianganPhoneBody();
      }
    });
    phoneBodyEl.appendChild(tfCard);

    const histCard = document.createElement('div');
    histCard.className = 'phone-card';
    const histHead = document.createElement('div');
    histHead.style.cssText = 'font-size: 12px; font-weight: 800; color: #cbd5e1;';
    histHead.textContent = 'Riwayat Transaksi Singkat';
    histCard.appendChild(histHead);

    const histList = getMBankingHistory();
    if (histList.length === 0) {
      const empty = document.createElement('div');
      empty.style.cssText = 'font-size: 11.5px; color: #94a3b8;';
      empty.textContent = 'Belum ada riwayat transaksi M-Banking.';
      histCard.appendChild(empty);
    } else {
      histList.slice(0, 8).forEach((tx) => {
        const row = document.createElement('div');
        row.style.cssText = 'display: flex; justify-content: space-between; align-items: center; gap: 8px; font-size: 11.5px; padding-bottom: 5px; border-bottom: 1px solid rgba(148,163,184,0.1); font-variant-numeric: tabular-nums;';
        const left = document.createElement('div');
        left.textContent = `${tx.dir === 'in' ? '⬇️ Dari' : '⬆️ Ke'} ${tx.name} · ${formatShortTimeHm(tx.at)}`;
        const right = document.createElement('strong');
        right.style.color = tx.dir === 'in' ? '#86efac' : '#fca5a5';
        right.textContent = `${tx.dir === 'in' ? '+' : '-'}${formatRupiah(tx.amount)}`;
        row.append(left, right);
        histCard.appendChild(row);
      });
    }
    phoneBodyEl.appendChild(histCard);
  } else if (activePhoneApp === 'news') {
    if (phoneAppTitleEl) phoneAppTitleEl.textContent = '📰 Priangan News';
    if (phoneAppSubEl) phoneAppSubEl.textContent = 'Info kota, tarif pajak & pengumuman Wali Kota';

    const cityCard = document.createElement('div');
    cityCard.className = 'phone-card';
    const mayorLine = document.createElement('div');
    mayorLine.style.cssText = 'font-size: 12px; color: #e2e8f0;';
    mayorLine.textContent = `Wali Kota Aktif: ${getActiveMayorDisplayName()}`;
    const taxLine = document.createElement('div');
    taxLine.style.cssText = 'font-size: 12px; color: #fde047; font-weight: 700;';
    const activeProgMeta = (typeof POLICY_PROGRAM_META !== 'undefined' && (POLICY_PROGRAM_META[cityPolicyState.priorityProgram] || POLICY_PROGRAM_META.none)) || null;
    taxLine.textContent = `Tarif Pajak Penjualan: ${getEffectiveSalesTaxRate()}% · Program: ${activeProgMeta?.shortName || activeProgMeta?.name || 'Reguler'}`;
    cityCard.append(mayorLine, taxLine);
    phoneBodyEl.appendChild(cityCard);

    if (canGovernCityPolicy()) {
      const pubForm = document.createElement('form');
      pubForm.className = 'phone-card';
      const pubTitle = document.createElement('div');
      pubTitle.style.cssText = 'font-size: 12px; font-weight: 800; color: #7dd3fc;';
      pubTitle.textContent = 'Terbitkan Berita / Event / Lowongan (Wali Kota)';
      const catSel = document.createElement('select');
      catSel.className = 'phone-select';
      ['Info Event Kota', 'Lowongan Instansi', 'Tarif Pajak & Kebijakan', 'Pengumuman Umum'].forEach((c) => {
        const opt = document.createElement('option');
        opt.value = c;
        opt.textContent = c;
        catSel.appendChild(opt);
      });
      const bodyInp = document.createElement('textarea');
      bodyInp.className = 'phone-textarea';
      bodyInp.maxLength = 160;
      bodyInp.placeholder = 'Tulis informasi resmi untuk seluruh warga Priangan Baru...';
      bodyInp.required = true;
      const pubBtn = document.createElement('button');
      pubBtn.type = 'submit';
      pubBtn.className = 'btn-gold';
      pubBtn.textContent = '📢 Publikasikan ke Priangan News';
      pubForm.append(pubTitle, catSel, bodyInp, pubBtn);

      pubForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const cleanText = bodyInp.value.trim().slice(0, 160);
        if (!cleanText) return;
        const author = `${rpState.playerName} (Pemkot)`;
        const headline = `[${catSel.value}] ${cleanText}`;
        const payload = {
          category: catSel.value,
          text: headline,
          author,
          authorUid: myPlayerId || 'local',
          createdAt: Date.now()
        };
        if (isOnlineConnected && fbApi && fbDb) {
          fbApi.push(fbApi.ref(fbDb, 'priangan_news'), payload).catch(() => {});
          fbApi.push(fbApi.ref(fbDb, 'announcements'), {
            text: headline,
            adminName: author,
            adminUid: myPlayerId,
            createdAt: Date.now()
          }).catch(() => {});
        } else {
          phoneNewsEntries.unshift(payload);
          showServerAnnouncement(headline, author);
        }
        bodyInp.value = '';
        showToast('📰 Berita resmi diterbitkan ke Priangan News!');
        renderPrianganPhoneBody();
      });
      phoneBodyEl.appendChild(pubForm);
    }

    const feedCard = document.createElement('div');
    feedCard.className = 'phone-card';
    const feedHead = document.createElement('div');
    feedHead.style.cssText = 'font-size: 12px; font-weight: 800; color: #fde047;';
    feedHead.textContent = 'Papan Pengumuman Kota';
    feedCard.appendChild(feedHead);

    const combinedNews = [...phoneNewsEntries];
    recentCityNewsFeed.forEach((n) => {
      if (!combinedNews.some((x) => x.text === n.text && Math.abs((x.createdAt || 0) - (n.createdAt || 0)) < 5000)) {
        combinedNews.push(n);
      }
    });
    combinedNews.sort((a, b) => Number(b.createdAt || 0) - Number(a.createdAt || 0));

    if (combinedNews.length === 0) {
      const empty = document.createElement('div');
      empty.style.cssText = 'font-size: 11.5px; color: #94a3b8;';
      empty.textContent = 'Belum ada berita kota terbaru.';
      feedCard.appendChild(empty);
    } else {
      combinedNews.slice(0, 10).forEach((item) => {
        const box = document.createElement('div');
        box.className = 'phone-msg-item';
        const meta = document.createElement('div');
        meta.className = 'phone-msg-meta';
        meta.textContent = `${item.author || 'Pemerintah Kota'} · ${formatShortTimeHm(item.createdAt)}`;
        const txt = document.createElement('div');
        txt.textContent = item.text;
        box.append(meta, txt);
        feedCard.appendChild(box);
      });
    }
    phoneBodyEl.appendChild(feedCard);
  } else if (activePhoneApp === 'radio') {
    if (phoneAppTitleEl) phoneAppTitleEl.textContent = '📻 Radio Walkie-Talkie';
    if (phoneAppSubEl) phoneAppSubEl.textContent = 'Frekuensi suara jarak jauh CH 01–99';

    const rCard = document.createElement('div');
    rCard.className = 'phone-card';
    const status = document.createElement('div');
    status.style.cssText = 'font-size: 12.5px; color: #e2e8f0;';
    status.textContent = localRadioChannel > 0
      ? `Terhubung ke CH ${String(localRadioChannel).padStart(2, '0')} (${getRadioChannelMeta(localRadioChannel).label})`
      : 'Radio Walkie-Talkie saat ini MATI.';
    const openBtn = document.createElement('button');
    openBtn.type = 'button';
    openBtn.className = 'btn-gold';
    openBtn.textContent = isWalkieOpen ? 'Tutup Panel Walkie-Talkie' : '📻 Buka Panel Walkie-Talkie';
    openBtn.addEventListener('click', () => {
      toggleWalkiePanel();
      renderPrianganPhoneBody();
    });
    rCard.append(status, openBtn);
    phoneBodyEl.appendChild(rCard);
  }
}

function sendCitizenServiceDispatch(serviceId, rawNote = '') {
  const now = Date.now();
  if (now - lastServiceDispatchSentAt < 15000) {
    const rem = Math.ceil((15000 - (now - lastServiceDispatchSentAt)) / 1000);
    showToast(`Tunggu ${rem} detik sebelum mengirim panggilan layanan berikutnya.`, true);
    return;
  }
  const svcMeta = SERVICE_DISPATCH_TYPES[serviceId];
  if (!svcMeta) return;
  lastServiceDispatchSentAt = now;

  const isInside = currentInterior !== null && currentInterior.returnPos;
  const gpsX = isInside ? Number(currentInterior.returnPos.x || 0) : Number(player?.root?.position?.x || 0);
  const gpsZ = isInside ? Number(currentInterior.returnPos.z || 0) : Number(player?.root?.position?.z || 0);
  const cleanNote = String(rawNote || '').trim().slice(0, 80);
  const locationDesc = isInside
    ? `Pintu ${currentInterior.name || 'Gedung'}${cleanNote ? ` · ${cleanNote}` : ''}`
    : (cleanNote || `Koordinat (${Math.round(gpsX)}, ${Math.round(gpsZ)})`);

  const payload = {
    id: `local_${now}`,
    serviceId,
    callerUid: myPlayerId || 'local',
    callerName: rpState.playerName,
    x: Math.round(gpsX * 100) / 100,
    z: Math.round(gpsZ * 100) / 100,
    locationDesc,
    acceptedBy: '',
    createdAt: now
  };

  if (isOnlineConnected && fbApi && fbDb) {
    fbApi.push(fbApi.ref(fbDb, 'service_dispatches'), payload).catch(() => {});
  } else {
    phoneServiceDispatches.unshift(payload);
    if (phoneServiceDispatches.length > 20) phoneServiceDispatches.length = 20;
  }
  showToast(`${svcMeta.icon} Panggilan ${svcMeta.label} & titik GPS dikirim ke petugas on-duty!`);
  if (typeof playSfxChime === 'function') playSfxChime('dispatch');
  if (isPhoneOpen && activePhoneApp === 'dispatch') renderPrianganPhoneBody();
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

let lastAmbientPulseAt = 0;
function getGameAudioCtx(tryResume = true) {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!radioToneCtx || radioToneCtx.state === 'closed') {
      radioToneCtx = new AudioCtx();
    }
    if (tryResume && radioToneCtx.state === 'suspended') {
      radioToneCtx.resume().catch(() => {});
    }
    return radioToneCtx;
  } catch {
    return null;
  }
}

function playRadioTone(kind = 'start') {
  try {
    const ctx = getGameAudioCtx(true);
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = kind === 'start' ? 'triangle' : 'sine';
    if (kind === 'start') {
      osc.frequency.setValueAtTime(1120, now);
      osc.frequency.setValueAtTime(1440, now + 0.032);
    } else {
      osc.frequency.setValueAtTime(980, now);
      osc.frequency.setValueAtTime(720, now + 0.038);
    }
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.085);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.09);
  } catch {}
}

function playSfxChime(kind = 'phone') {
  try {
    const ctx = getGameAudioCtx(true);
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const notes = kind === 'dispatch'
      ? [660, 880, 1100]
      : kind === 'cash'
      ? [880, 1175]
      : kind === 'cook'
      ? [523, 659, 784]
      : kind === 'rest'
      ? [440, 554, 659]
      : kind === 'race'
      ? [587, 740, 880, 1175]
      : [784, 1046];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = kind === 'dispatch' ? 'triangle' : 'sine';
      const t0 = now + idx * 0.065;
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.001, t0);
      gain.gain.linearRampToValueAtTime(kind === 'dispatch' ? 0.075 : 0.06, t0 + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.14);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.15);
    });
  } catch {}
}

function playNightAmbiencePulse() {
  const nowMs = Date.now();
  if (nowMs - lastAmbientPulseAt < 2800) return;
  lastAmbientPulseAt = nowMs;
  try {
    const ctx = getGameAudioCtx(false);
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    [0, 0.14].forEach((offset) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(3400 + (Math.random() * 240), now + offset);
      gain.gain.setValueAtTime(0.0001, now + offset);
      gain.gain.linearRampToValueAtTime(0.012, now + offset + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.11);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 0.12);
    });
  } catch {}
}

// --- MENU POSE / EMOTE NONGKRONG ---
const hudEmoteBtnEl = document.getElementById('hud-emote-btn');
const emotePickerPopEl = document.getElementById('emote-picker-pop');
let isEmotePickerOpen = false;

function setEmotePickerOpen(nextOpen) {
  isEmotePickerOpen = Boolean(nextOpen) && hasEnteredGame && !activeModal;
  if (emotePickerPopEl) emotePickerPopEl.classList.toggle('is-open', isEmotePickerOpen);
  if (hudEmoteBtnEl) hudEmoteBtnEl.setAttribute('aria-expanded', String(isEmotePickerOpen));
}

function selectLocalEmotePose(poseId) {
  const valid = EMOTE_POSES.find((p) => p.id === poseId) || EMOTE_POSES[0];
  localEmotePose = valid.id;
  if (emotePickerPopEl) {
    emotePickerPopEl.querySelectorAll('.emote-choice-btn').forEach((b) => {
      b.classList.toggle('is-active', b.dataset.poseId === localEmotePose);
    });
  }
  if (hudEmoteBtnEl) {
    hudEmoteBtnEl.textContent = localEmotePose === 'none' ? '🕺 Pose' : `${valid.icon} ${valid.label.split(' ')[0]}`;
  }
  setEmotePickerOpen(false);
  syncLocalPlayer(performance.now(), true);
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



function hideOfferPopup() {
  pendingIncomingOffer = null;
  if (offerPopupEl) offerPopupEl.classList.remove('is-open');
}

function showOfferPopup(offerData) {
  if (!offerData || !offerPopupEl) return;
  pendingIncomingOffer = offerData;
  offerPopupMsgEl.textContent = '';
  const prefix = document.createTextNode(`📋 ${offerData.sellerName || 'Petugas'} (${offerData.sellerRoleLabel || 'Pekerja'}) menawarkan `);
  const titleStrong = document.createElement('strong');
  titleStrong.style.color = '#fde047';
  titleStrong.textContent = offerData.title || 'Layanan';
  const mid = document.createTextNode(' seharga ');
  const priceStrong = document.createElement('strong');
  priceStrong.style.color = '#4ade80';
  priceStrong.textContent = formatRupiah(Number(offerData.price || 0));
  const suffix = document.createTextNode('. Terima?');
  offerPopupMsgEl.append(prefix, titleStrong, mid, priceStrong, suffix);

  if (offerPopupCashTextEl) offerPopupCashTextEl.textContent = formatRupiah(rpState.cash);
  if (offerPopupSplitNoteEl) {
    offerPopupSplitNoteEl.textContent = offerData.revenueMode === 'gov_split'
      ? 'Pembagian Resmi: 75% Petugas · 25% Kas Instansi'
      : 'Layanan Langsung: 100% untuk Penyedia Jasa';
  }

  for (const k in keys) keys[k] = false;
  if (typeof resetTouchInputs === 'function') resetTouchInputs();
  if (document.pointerLockElement === canvas && document.exitPointerLock) {
    try { document.exitPointerLock(); } catch {}
  }
  if (offerPopupEl) offerPopupEl.classList.add('is-open');
}


function renderJobMenuModal() {
  rpState.inventory = normalizeInventoryArray(rpState.inventory);
  jobMenuCashTextEl.textContent = formatRupiah(rpState.cash);
  jobMenuSlotsTextEl.textContent = `${rpState.inventory.length} / ${MAX_INVENTORY_SLOTS} Slot`;
  jobMenuBodyEl.innerHTML = '';

  const role = getActivePlayerServiceRole();
  if (!role) {
    const emptyBanner = document.createElement('div');
    emptyBanner.className = 'job-banner-note';
    emptyBanner.textContent = 'Anda saat ini berstatus Warga Biasa dan belum memiliki pekerjaan aktif. Lamar pekerjaan di Bursa Kerja Alun-Alun atau tunggu pelantikan instansi kedinasan.';
    jobMenuBodyEl.appendChild(emptyBanner);

    const navRow = document.createElement('div');
    navRow.style.marginTop = '10px';
    navRow.style.display = 'flex';
    navRow.style.gap = '8px';
    const gotoBursaBtn = document.createElement('button');
    gotoBursaBtn.type = 'button';
    gotoBursaBtn.className = 'btn-primary';
    gotoBursaBtn.textContent = 'Arahkan GPS ke Bursa Kerja';
    gotoBursaBtn.addEventListener('click', () => {
      navGuide = {
        x: -13.5,
        z: -35.0,
        label: 'Bursa Kerja Terpadu (Balai Kota Utara)',
        colorHex: 0x38bdf8,
        arrivalText: 'Anda tiba di Bursa Kerja Terpadu Balai Kota! Tekan [E] untuk melamar pekerjaan.'
      };
      closeModal();
      showToast('GPS diarahkan ke Bursa Kerja Balai Kota Utara!');
    });
    navRow.appendChild(gotoBursaBtn);
    jobMenuBodyEl.appendChild(navRow);
    return;
  }

  // 1. Banner Status Jabatan & Tombol Shift / Misi NPC / Mengundurkan Diri
  const banner = document.createElement('div');
  banner.className = 'jm-role-banner';
  const bannerLeft = document.createElement('div');
  const rTitle = document.createElement('div');
  rTitle.className = 'jm-role-title';
  rTitle.textContent = role.roleName;
  const rSub = document.createElement('div');
  rSub.className = 'jm-role-sub';
  const splitLabel = role.revenueMode === 'gov_split'
    ? 'Pembagian Hasil Resmi: 75% Petugas · 25% Kas Instansi'
    : 'Usaha / Mandiri: 100% Pendapatan masuk ke Anda';
  rSub.textContent = `${rpState.onDuty ? 'Status: ON DUTY' : 'Status: Siap Bekerja'} · ${splitLabel}`;
  bannerLeft.append(rTitle, rSub);
  banner.appendChild(bannerLeft);

  const bannerActions = document.createElement('div');
  bannerActions.style.display = 'flex';
  bannerActions.style.gap = '6px';
  bannerActions.style.flexWrap = 'wrap';

  if (role.supportsNpcMission) {
    const resolvedMissionJobId = rpState.activeJobId && JOB_MAP[rpState.activeJobId]
      ? rpState.activeJobId
      : (JOB_MAP[role.id] ? role.id : null);
    if (resolvedMissionJobId) {
      const npcBtn = document.createElement('button');
      npcBtn.type = 'button';
      npcBtn.className = rpState.onDuty ? 'btn-gold' : 'btn-primary';
      npcBtn.textContent = rpState.onDuty ? 'Refresh / Lanjut Tugas' : 'Mulai Shift / Misi';
      npcBtn.addEventListener('click', () => {
        if (!rpState.onDuty) {
          toggleDutyStatus(resolvedMissionJobId);
        } else {
          startActiveDutyTask(resolvedMissionJobId);
        }
        closeModal();
      });
      bannerActions.appendChild(npcBtn);
    }
  }

  if (role.supportsPengepulNav) {
    const pengepulBtn = document.createElement('button');
    pengepulBtn.type = 'button';
    pengepulBtn.className = 'btn-secondary';
    pengepulBtn.textContent = 'GPS ke Pengepul Timur';
    pengepulBtn.addEventListener('click', () => {
      navGuide = {
        x: 91.5,
        z: 7.0,
        label: 'Pos Pengepul Hasil Alam (Zona Timur)',
        colorHex: 0xf59e0b,
        arrivalText: 'Anda tiba di Pos Pengepul Hasil Alam! Tekan [E] untuk menjual hasil pancingan & tambang.'
      };
      closeModal();
      showToast('GPS diarahkan ke Pos Pengepul Timur!');
    });
    bannerActions.appendChild(pengepulBtn);
  }

  if (role.hasDealerActions) {
    const showroomBtn = document.createElement('button');
    showroomBtn.type = 'button';
    showroomBtn.className = 'btn-gold';
    showroomBtn.textContent = 'Showroom & Garasi [G]';
    showroomBtn.addEventListener('click', () => openModal('vehicle'));
    bannerActions.appendChild(showroomBtn);
  }

  const resignBtn = document.createElement('button');
  resignBtn.type = 'button';
  resignBtn.className = 'btn-danger';
  resignBtn.textContent = 'Mengundurkan Diri';
  resignBtn.addEventListener('click', () => {
    openResignConfirmModal(() => renderJobMenuModal());
  });
  bannerActions.appendChild(resignBtn);

  banner.appendChild(bannerActions);
  jobMenuBodyEl.appendChild(banner);

  // 2. Bagian Gudang / Loker Kantor
  if (Array.isArray(role.lokerStock) && role.lokerStock.length > 0) {
    const lokerSec = document.createElement('div');
    lokerSec.className = 'jm-section';

    let nearestSpot = role.workplaceSpots[0];
    let minDist = Infinity;
    role.workplaceSpots.forEach((sp) => {
      const d = Math.hypot(player.root.position.x - sp.x, player.root.position.z - sp.z);
      if (d < minDist) {
        minDist = d;
        nearestSpot = sp;
      }
    });
    const isAtWorkplace = minDist <= 16.0 || isAdmin;

    const lHead = document.createElement('div');
    lHead.className = 'jm-section-head';
    const lTitle = document.createElement('div');
    lTitle.className = 'jm-section-title';
    lTitle.textContent = `📦 Gudang / Loker Kantor (${role.workplaceLabel})`;
    const lMeta = document.createElement('div');
    lMeta.className = 'jm-section-meta';
    lMeta.textContent = isAtWorkplace
      ? `Dalam jangkauan Loker (${Math.round(minDist)}m)`
      : `Jarak ke ${nearestSpot.label}: ${Math.round(minDist)}m (Wajib <= 16m)`;
    lHead.append(lTitle, lMeta);
    lokerSec.appendChild(lHead);

    if (!isAtWorkplace && nearestSpot) {
      const gpsRow = document.createElement('div');
      gpsRow.className = 'jm-target-bar';
      const txt = document.createElement('span');
      txt.textContent = `Datangi ${nearestSpot.label} untuk mengambil stok kerja ke Tas [B].`;
      const gpsBtn = document.createElement('button');
      gpsBtn.type = 'button';
      gpsBtn.className = 'btn-secondary';
      gpsBtn.textContent = 'Arahkan GPS ke Loker';
      gpsBtn.addEventListener('click', () => {
        navGuide = { x: nearestSpot.x, z: nearestSpot.z, label: nearestSpot.label, colorHex: 0x38bdf8 };
        closeModal();
        showToast(`GPS diarahkan ke ${nearestSpot.label}!`);
      });
      gpsRow.append(txt, gpsBtn);
      lokerSec.appendChild(gpsRow);
    }

    role.lokerStock.forEach((stockCfg) => {
      const def = INVENTORY_ITEM_MAP.get(stockCfg.itemId);
      if (!def) return;
      const ownedQty = getInventoryItemQty(def.id);
      const row = document.createElement('div');
      row.className = 'menu-row';

      const info = document.createElement('div');
      info.className = 'menu-info';
      const nm = document.createElement('div');
      nm.className = 'menu-name';
      nm.textContent = `${def.icon} ${stockCfg.label}`;
      const eff = document.createElement('div');
      eff.className = 'menu-effect';
      eff.textContent = `Di Tas [B]: x${ownedQty} · ${stockCfg.cost > 0 ? `Modal Kulakan ${formatRupiah(stockCfg.cost)}` : 'Gratis untuk Petugas'}`;
      info.append(nm, eff);

      const action = document.createElement('div');
      action.className = 'menu-action';
      const takeBtn = document.createElement('button');
      takeBtn.type = 'button';
      takeBtn.className = isAtWorkplace ? 'btn-primary' : 'btn-secondary';
      takeBtn.disabled = !isAtWorkplace;
      takeBtn.textContent = stockCfg.cost > 0 ? `Ambil (${formatRupiah(stockCfg.cost)})` : 'Ambil ke Tas';
      takeBtn.addEventListener('click', () => {
        if (!isAtWorkplace) {
          showToast(`Dekati ${nearestSpot.label} (< 16m) untuk mengambil stok.`, true);
          return;
        }
        const cost = Math.max(0, Number(stockCfg.cost || 0));
        if (cost > 0 && rpState.cash < cost) {
          showToast(`Uang tunai tidak cukup! Butuh modal ${formatRupiah(cost)}.`, true);
          return;
        }
        rpState.inventory = normalizeInventoryArray(rpState.inventory);
        const hasSlot = rpState.inventory.some((it) => it.id === def.id) || rpState.inventory.length < MAX_INVENTORY_SLOTS;
        if (!hasSlot) {
          showToast(`Tas Warga penuh (${MAX_INVENTORY_SLOTS} slot)!`, true);
          return;
        }
        if (cost > 0) {
          rpState.cash -= cost;
          if (role.bizId) addBusinessTreasury(role.bizId, Math.round(cost * 0.5));
        }
        const res = addItemToInventory(def.id, def.name, def.icon, def.category, stockCfg.qty || 1);
        if (!res.ok) {
          if (cost > 0) rpState.cash += cost;
          showToast(`Tas Warga penuh (${MAX_INVENTORY_SLOTS} slot)!`, true);
          return;
        }
        saveRpState(true);
        updateRpHud(true);
        showToast(`+${stockCfg.qty || 1} ${def.icon} ${def.name} diambil dari Loker ke Tas [B].`);
        renderJobMenuModal();
      });
      action.appendChild(takeBtn);
      row.append(info, action);
      lokerSec.appendChild(row);
    });

    jobMenuBodyEl.appendChild(lokerSec);
  }

  // 3. Penawaran Produk / Layanan Antar-Pemain (< 4 meter)
  const nearby = getNearbyCitizensForOffer(4.0);
  if (!selectedJobMenuTargetUid || !nearby.some((n) => n.uid === selectedJobMenuTargetUid)) {
    selectedJobMenuTargetUid = nearby.length > 0 ? nearby[0].uid : null;
  }

  if ((Array.isArray(role.offers) && role.offers.length > 0) || role.hasPoliceActions) {
    const offerSec = document.createElement('div');
    offerSec.className = 'jm-section';

    const oHead = document.createElement('div');
    oHead.className = 'jm-section-head';
    const oTitle = document.createElement('div');
    oTitle.className = 'jm-section-title';
    oTitle.textContent = '🤝 Layanan & Penawaran Langsung ke Warga (< 4 meter)';
    const oMeta = document.createElement('div');
    oMeta.className = 'jm-section-meta';
    oMeta.textContent = nearby.length > 0
      ? `${nearby.length} warga dalam jangkauan`
      : 'Tidak ada warga dalam radius < 4m';
    oHead.append(oTitle, oMeta);
    offerSec.appendChild(oHead);

    const targetBar = document.createElement('div');
    targetBar.className = 'jm-target-bar';
    const tLabel = document.createElement('span');
    tLabel.textContent = 'Warga Target:';
    const tSelect = document.createElement('select');
    if (nearby.length === 0) {
      const opt = document.createElement('option');
      opt.value = '';
      opt.textContent = 'Dekati warga lain (< 4 meter)...';
      tSelect.appendChild(opt);
      tSelect.disabled = true;
    } else {
      nearby.forEach((n) => {
        const opt = document.createElement('option');
        opt.value = n.uid;
        opt.textContent = `${n.name} (${n.dist.toFixed(1)}m)`;
        if (n.uid === selectedJobMenuTargetUid) opt.selected = true;
        tSelect.appendChild(opt);
      });
      tSelect.addEventListener('change', () => {
        selectedJobMenuTargetUid = tSelect.value;
      });
    }
    const refreshBtn = document.createElement('button');
    refreshBtn.type = 'button';
    refreshBtn.className = 'btn-secondary';
    refreshBtn.textContent = 'Scan Sekitar';
    refreshBtn.addEventListener('click', renderJobMenuModal);
    targetBar.append(tLabel, tSelect, refreshBtn);
    offerSec.appendChild(targetBar);

    (role.offers || []).forEach((offerDef) => {
      const policyPricing = resolveOfferPricingForPolicy(role.id, offerDef, false);
      const row = document.createElement('div');
      row.className = 'menu-row';

      const info = document.createElement('div');
      info.className = 'menu-info';
      const nm = document.createElement('div');
      nm.className = 'menu-name';
      const stockSuffix = offerDef.sellerStockItemId
        ? ` (Stok Anda: x${getInventoryItemQty(offerDef.sellerStockItemId)})`
        : '';
      nm.textContent = `${offerDef.label}${stockSuffix}`;
      const eff = document.createElement('div');
      eff.className = 'menu-effect';
      eff.textContent = policyPricing.note ? `${offerDef.desc} · ${policyPricing.note}` : offerDef.desc;
      info.append(nm, eff);

      const action = document.createElement('div');
      action.className = 'menu-action';

      let priceInputEl = null;
      if (!policyPricing.isFixedPolicyTariff && Number.isFinite(offerDef.customPriceMin) && Number.isFinite(offerDef.customPriceMax)) {
        priceInputEl = document.createElement('input');
        priceInputEl.type = 'number';
        priceInputEl.className = 'jm-price-input';
        priceInputEl.min = String(offerDef.customPriceMin);
        priceInputEl.max = String(offerDef.customPriceMax);
        priceInputEl.step = '1000';
        priceInputEl.value = String(policyPricing.citizenPay);
        action.appendChild(priceInputEl);
      } else {
        const pSpan = document.createElement('span');
        pSpan.className = 'menu-price';
        pSpan.textContent = policyPricing.citizenPay === 0 ? 'GRATIS' : formatRupiah(policyPricing.citizenPay);
        action.appendChild(pSpan);
      }

      const hasStock = !offerDef.sellerStockItemId || getInventoryItemQty(offerDef.sellerStockItemId) >= 1;
      const sendBtn = document.createElement('button');
      sendBtn.type = 'button';
      sendBtn.className = nearby.length > 0 && hasStock ? 'btn-primary' : 'btn-secondary';
      sendBtn.disabled = nearby.length === 0 || !hasStock;
      sendBtn.textContent = !hasStock ? 'Stok Kosong' : 'Tawarkan';
      sendBtn.addEventListener('click', () => {
        const uid = tSelect.value;
        const picked = nearby.find((n) => n.uid === uid);
        if (!picked) {
          showToast('Pilih warga target dalam jarak < 4 meter.', true);
          return;
        }
        const customVal = priceInputEl ? Number(priceInputEl.value) : null;
        sendPlayerOffer(picked.uid, picked.name, role, offerDef, customVal);
      });
      action.appendChild(sendBtn);
      row.append(info, action);
      offerSec.appendChild(row);
    });

    // Aksi Khusus Kepolisian / Satpol PP: Surat Tilang (Denda ke Kas Pemkot) + KTP + Borgol
    if (role.hasPoliceActions) {
      const fineMult = getAppliedFineMultiplier();
      const tilangRow = document.createElement('div');
      tilangRow.className = 'menu-row';
      const tInfo = document.createElement('div');
      tInfo.className = 'menu-info';
      const tilangStock = getInventoryItemQty('surat_tilang');
      const tName = document.createElement('div');
      tName.className = 'menu-name';
      tName.textContent = `🧾 Terbitkan Surat Tilang / Denda Pelanggaran (Stok Blangko: x${tilangStock})`;
      const tEff = document.createElement('div');
      tEff.className = 'menu-effect';
      tEff.textContent = fineMult > 1
        ? 'Denda Rp 25.000 - Rp 100.000 (x1.5 Program Tertib Lalu Lintas) langsung masuk ke Kas Kota.'
        : 'Denda Rp 25.000 - Rp 100.000 langsung masuk ke Kas Pemerintah Kota (cityTreasury).';
      tInfo.append(tName, tEff);

      const tAction = document.createElement('div');
      tAction.className = 'menu-action';
      const fineInput = document.createElement('input');
      fineInput.type = 'number';
      fineInput.className = 'jm-price-input';
      fineInput.min = '25000';
      fineInput.max = '100000';
      fineInput.step = '5000';
      fineInput.value = '50000';
      const fineBtn = document.createElement('button');
      fineBtn.type = 'button';
      fineBtn.className = nearby.length > 0 && tilangStock > 0 ? 'btn-danger' : 'btn-secondary';
      fineBtn.disabled = nearby.length === 0 || tilangStock <= 0;
      fineBtn.textContent = tilangStock <= 0 ? 'Butuh Blangko' : (fineMult > 1 ? 'Kirim Tilang (1.5x)' : 'Kirim Tilang');
      fineBtn.addEventListener('click', () => {
        const uid = tSelect.value;
        const picked = nearby.find((n) => n.uid === uid);
        if (!picked || !fbApi || !fbDb) {
          showToast('Penindakan tilang memerlukan warga target terdekat & koneksi Online.', true);
          return;
        }
        if (Date.now() < (policeActionCooldowns[picked.uid] || 0)) {
          const waitSec = Math.ceil(((policeActionCooldowns[picked.uid] || 0) - Date.now()) / 1000);
          showToast(`Tunggu cooldown ${waitSec} detik sebelum menilang warga yang sama.`, true);
          return;
        }
        if (!removeItemFromInventory('surat_tilang', 1)) {
          showToast('Ambil Blangko Surat Tilang di Loker Dinas Keamanan dahulu.', true);
          return;
        }
        const baseFine = THREE.MathUtils.clamp(Math.round(Number(fineInput.value || 50000)), 25000, 100000);
        const fineAmt = Math.round(baseFine * getAppliedFineMultiplier());
        policeActionCooldowns[picked.uid] = Date.now() + POLICE_COOLDOWN_MS;
        fbApi.push(fbApi.ref(fbDb, `admin_actions/${picked.uid}`), {
          type: 'fine',
          amount: fineAmt,
          by: `${rpState.rankTitle || 'Petugas Keamanan'} (${rpState.playerName})`,
          createdAt: Date.now()
        }).catch(() => {});
        addOrgTreasury('pemkot', fineAmt);
        awardJobEarnings(10000, `Surat Tilang ${formatRupiah(fineAmt)} ke ${picked.name} masuk Kas Kota`);
        renderJobMenuModal();
      });
      tAction.append(fineInput, fineBtn);
      tilangRow.append(tInfo, tAction);
      offerSec.appendChild(tilangRow);

      const quickPolRow = document.createElement('div');
      quickPolRow.className = 'jm-target-bar';
      const quickLbl = document.createElement('span');
      quickLbl.textContent = 'Panel Penertiban Cepat:';
      const openPolBtn = document.createElement('button');
      openPolBtn.type = 'button';
      openPolBtn.className = 'btn-secondary';
      openPolBtn.disabled = nearby.length === 0;
      openPolBtn.textContent = 'Periksa KTP / Borgol Warga';
      openPolBtn.addEventListener('click', () => {
        const uid = tSelect.value;
        if (!uid) return;
        openModal('police_rp', { targetUid: uid });
      });
      quickPolRow.append(quickLbl, openPolBtn);
      offerSec.appendChild(quickPolRow);
    }

    jobMenuBodyEl.appendChild(offerSec);
  }

  // 4. Kebijakan Kota (Khusus Balai Kota / Tata Kota / Keuangan / Admin)
  if (role.hasCityPolicyActions) {
    const policySec = document.createElement('div');
    policySec.className = 'jm-section';
    const pHead = document.createElement('div');
    pHead.className = 'jm-section-head';
    const pTitle = document.createElement('div');
    pTitle.className = 'jm-section-title';
    pTitle.textContent = '🏛️ Kebijakan Pemerintah Kota Priangan Baru';
    const activeProg = POLICY_PROGRAM_META[cityPolicyState.priorityProgram] || POLICY_PROGRAM_META.none;
    const activeSec = SECURITY_LEVEL_META[cityPolicyState.securityLevel] || SECURITY_LEVEL_META.normal;
    const pMeta = document.createElement('div');
    pMeta.className = 'jm-section-meta';
    pMeta.textContent = `Kas Kota: ${formatRupiah(getCityTreasuryBalance())} · Pajak: ${cityPolicyState.salesTax}% · ${activeProg.shortName} · ${activeSec.shortLabel}`;
    pHead.append(pTitle, pMeta);
    policySec.appendChild(pHead);

    const mayorMode = canGovernCityPolicy();
    const canAnnounceCity = mayorMode || rpState.orgId === 'pemkot' || (rpState.orgId === 'bidang_tatakota' && rpState.rankLevel >= 2);

    if (mayorMode) {
      const draft = { ...cityPolicyState };
      const makeCompactGroup = (labelText, options, currentVal, onPick) => {
        const wrap = document.createElement('div');
        wrap.style.marginTop = '6px';
        const lbl = document.createElement('div');
        lbl.className = 'menu-effect';
        lbl.style.fontWeight = '700';
        lbl.style.color = '#e2e8f0';
        lbl.textContent = labelText;
        const grid = document.createElement('div');
        grid.className = 'policy-seg-grid';
        const btns = [];
        const syncBtns = (val) => {
          btns.forEach(({ b, opt }) => {
            b.classList.remove('is-active', 'is-active-gold', 'is-active-green', 'is-active-red');
            if (opt.value === val) {
              b.classList.add(opt.activeClass || 'is-active');
            }
          });
        };
        options.forEach((opt) => {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'policy-opt-btn';
          b.textContent = opt.label;
          b.addEventListener('click', () => {
            onPick(opt.value);
            syncBtns(opt.value);
          });
          btns.push({ b, opt });
          grid.appendChild(b);
        });
        syncBtns(currentVal);
        wrap.append(lbl, grid);
        return wrap;
      };

      policySec.appendChild(makeCompactGroup(
        'Tarif Pajak Belanja (salesTax)',
        [
          { value: 0, label: '0% Bebas Pajak', activeClass: 'is-active-green' },
          { value: 5, label: '5% Normal', activeClass: 'is-active' },
          { value: 12, label: '12% Darurat', activeClass: 'is-active-red' }
        ],
        draft.salesTax,
        (v) => { draft.salesTax = v; }
      ));

      policySec.appendChild(makeCompactGroup(
        'Alokasi Skala Gaji Pegawai Negeri',
        [
          { value: 0.7, label: '70% Hemat', activeClass: 'is-active-gold' },
          { value: 1.0, label: '100% Standar', activeClass: 'is-active' },
          { value: 1.3, label: '130% Tunjangan', activeClass: 'is-active-green' }
        ],
        draft.salaryScale,
        (v) => { draft.salaryScale = v; }
      ));

      policySec.appendChild(makeCompactGroup(
        'Level Ketertiban & Keamanan Kota',
        [
          { value: 'normal', label: 'Hijau · Normal', activeClass: 'is-active-green' },
          { value: 'siaga', label: 'Kuning · Siaga', activeClass: 'is-active-gold' },
          { value: 'darurat', label: 'Merah · Darurat', activeClass: 'is-active-red' }
        ],
        draft.securityLevel,
        (v) => { draft.securityLevel = v; }
      ));

      policySec.appendChild(makeCompactGroup(
        'Standar Tarif Layanan Dinas',
        [
          { value: 'murah', label: 'Murah / Sosial', activeClass: 'is-active-green' },
          { value: 'standar', label: 'Standar', activeClass: 'is-active' },
          { value: 'komersial', label: 'Komersial', activeClass: 'is-active-gold' }
        ],
        draft.serviceTariff,
        (v) => { draft.serviceTariff = v; }
      ));

      const progWrap = document.createElement('div');
      progWrap.style.marginTop = '8px';
      const progLbl = document.createElement('div');
      progLbl.className = 'menu-effect';
      progLbl.style.fontWeight = '700';
      progLbl.style.color = '#e2e8f0';
      progLbl.textContent = 'Program Prioritas Kota (Pilih 1 Aktif)';
      const progSel = document.createElement('select');
      progSel.className = 'admin-control-input';
      progSel.style.width = '100%';
      progSel.style.marginTop = '4px';
      Object.values(POLICY_PROGRAM_META).forEach((pm) => {
        const opt = document.createElement('option');
        opt.value = pm.id;
        opt.textContent = `${pm.badge} — ${pm.name}`;
        progSel.appendChild(opt);
      });
      progSel.value = draft.priorityProgram;
      progSel.addEventListener('change', () => {
        draft.priorityProgram = progSel.value;
      });
      progWrap.append(progLbl, progSel);
      policySec.appendChild(progWrap);

      const actionRow = document.createElement('div');
      actionRow.className = 'policy-seg-grid two-col';
      actionRow.style.marginTop = '8px';
      const applyBtn = document.createElement('button');
      applyBtn.type = 'button';
      applyBtn.className = 'btn-gold';
      applyBtn.textContent = '🏛️ Terapkan Kebijakan Kota';
      applyBtn.addEventListener('click', async () => {
        applyBtn.disabled = true;
        await commitCityPolicyUpdate(draft);
        applyBtn.disabled = false;
      });
      const fullPanelBtn = document.createElement('button');
      fullPanelBtn.type = 'button';
      fullPanelBtn.className = 'btn-primary';
      fullPanelBtn.textContent = '🏛️ Buka Panel Balai Kota';
      fullPanelBtn.addEventListener('click', () => openModal('balaikota'));
      actionRow.append(applyBtn, fullPanelBtn);
      policySec.appendChild(actionRow);

      const bltWrap = document.createElement('div');
      bltWrap.style.marginTop = '8px';
      const onlineCount = Math.max(1, getOnlinePlayersListSnapshot().length);
      const bltLbl = document.createElement('div');
      bltLbl.className = 'menu-effect';
      bltLbl.textContent = `Cairkan BLT Cepat ke ${onlineCount} Warga Online (dari Kas Kota):`;
      const bltGrid = document.createElement('div');
      bltGrid.className = 'policy-seg-grid';
      [10000, 25000, 50000].forEach((amt) => {
        const bBtn = document.createElement('button');
        bBtn.type = 'button';
        bBtn.className = 'policy-opt-btn';
        bBtn.textContent = `💸 BLT ${formatRupiah(amt)}`;
        bBtn.addEventListener('click', async () => {
          bBtn.disabled = true;
          await disburseCitizensBlt(amt);
          bBtn.disabled = false;
        });
        bltGrid.appendChild(bBtn);
      });
      bltWrap.append(bltLbl, bltGrid);
      policySec.appendChild(bltWrap);
    } else {
      const infoBar = document.createElement('div');
      infoBar.className = 'menu-row';
      const infoTxt = document.createElement('div');
      infoTxt.className = 'menu-info';
      const nEl = document.createElement('div');
      nEl.className = 'menu-name';
      nEl.textContent = `Program Aktif: ${activeProg.name}`;
      const dEl = document.createElement('div');
      dEl.className = 'menu-effect';
      dEl.textContent = `Pengaturan kebijakan kota dikelola oleh Wali Kota Priangan Baru (Rank 3).`;
      infoTxt.append(nEl, dEl);
      const viewBoardBtn = document.createElement('button');
      viewBoardBtn.type = 'button';
      viewBoardBtn.className = 'btn-primary';
      viewBoardBtn.textContent = '📋 Lihat Papan Kebijakan';
      viewBoardBtn.addEventListener('click', () => {
        openModal('balaikota');
        activeBalaikotaTab = 'public';
        renderBalaiKotaModal();
      });
      infoBar.append(infoTxt, viewBoardBtn);
      policySec.appendChild(infoBar);
    }

    const annForm = document.createElement('form');
    annForm.className = 'admin-inline-form';
    annForm.style.marginTop = '8px';
    const annInput = document.createElement('input');
    annInput.type = 'text';
    annInput.className = 'admin-control-input';
    annInput.maxLength = 140;
    annInput.placeholder = 'Kirim Pengumuman Resmi Kota Priangan Baru...';
    annInput.disabled = !canAnnounceCity;
    const annSendBtn = document.createElement('button');
    annSendBtn.type = 'submit';
    annSendBtn.className = 'btn-primary';
    annSendBtn.disabled = !canAnnounceCity;
    annSendBtn.textContent = 'Siarkan Pengumuman Kota';
    annForm.append(annInput, annSendBtn);
    annForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!canAnnounceCity) return;
      const text = annInput.value.trim().slice(0, 140);
      if (!text) return;
      const senderTitle = `${rpState.rankTitle || 'Pemkot'} (${rpState.playerName})`;
      if (isOnlineConnected && fbApi && fbDb) {
        fbApi.push(fbApi.ref(fbDb, 'announcements'), {
          text,
          adminName: senderTitle,
          adminUid: myPlayerId,
          createdAt: Date.now()
        }).catch(() => {});
      } else {
        showServerAnnouncement(text, senderTitle);
        appendChatMessage({ type: 'ann', name: senderTitle, text, isAdmin: true });
      }
      annInput.value = '';
      showToast('Pengumuman Resmi Kota Priangan Baru disiarkan!');
    });
    policySec.appendChild(annForm);

    if (mayorMode) {
      const hExpWrap = document.createElement('div');
      hExpWrap.className = 'menu-row';
      hExpWrap.style.marginTop = '8px';
      const hInfo = document.createElement('div');
      hInfo.className = 'menu-info';
      const hTitle = document.createElement('div');
      hTitle.className = 'menu-name';
      hTitle.textContent = `🏗️ Pemekaran Perumahan (${housesMap.size} Unit · ${countVacantHouses()} Tersedia)`;
      const hDesc = document.createElement('div');
      hDesc.className = 'menu-effect';
      hDesc.textContent = `Tambah +2 unit rumah baru di Perumahan Griya Priangan (Biaya APBD ${formatRupiah(HOUSING_PAIR_BUILD_COST)}).`;
      hInfo.append(hTitle, hDesc);

      const hActs = document.createElement('div');
      hActs.className = 'menu-action';
      const expandBtn = document.createElement('button');
      expandBtn.type = 'button';
      expandBtn.className = getCityTreasuryBalance() >= HOUSING_PAIR_BUILD_COST ? 'btn-gold' : 'btn-secondary';
      expandBtn.disabled = getCityTreasuryBalance() < HOUSING_PAIR_BUILD_COST;
      expandBtn.textContent = `🏗️ Mekarkan (+2 Unit · ${formatRupiah(HOUSING_PAIR_BUILD_COST)})`;
      expandBtn.addEventListener('click', async () => {
        expandBtn.disabled = true;
        await expandHousingUnits(2, { mode: 'manual', freeForAdmin: false });
        expandBtn.disabled = false;
      });
      hActs.appendChild(expandBtn);
      hExpWrap.append(hInfo, hActs);
      policySec.appendChild(hExpWrap);
    }

    jobMenuBodyEl.appendChild(policySec);
  }

  // 5. Siaran Berita Kota (Khusus Jurnalis Media & Sopir Taksi)
  if (role.hasNewsBroadcast) {
    const newsSec = document.createElement('div');
    newsSec.className = 'jm-section';
    const nHead = document.createElement('div');
    nHead.className = 'jm-section-head';
    const nTitle = document.createElement('div');
    nTitle.className = 'jm-section-title';
    nTitle.textContent = '📰 Meja Redaksi & Siaran Berita Kota Priangan Baru';
    const nMeta = document.createElement('div');
    nMeta.className = 'jm-section-meta';
    nMeta.textContent = 'Tampil langsung di banner kota & obrolan publik';
    nHead.append(nTitle, nMeta);
    newsSec.appendChild(nHead);

    const newsForm = document.createElement('form');
    newsForm.className = 'admin-inline-form';
    const newsInput = document.createElement('input');
    newsInput.type = 'text';
    newsInput.className = 'admin-control-input';
    newsInput.maxLength = 140;
    newsInput.placeholder = 'Tulis berita terkini [BERITA KOTA]...';
    const newsBtn = document.createElement('button');
    newsBtn.type = 'submit';
    newsBtn.className = 'btn-gold';
    newsBtn.textContent = 'Siarkan Berita';
    newsForm.append(newsInput, newsBtn);
    newsForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = newsInput.value.trim().slice(0, 140);
      if (!text) return;
      const headline = `[BERITA KOTA] ${text}`;
      const reporterTitle = `Pers · ${rpState.playerName}`;
      if (isOnlineConnected && fbApi && fbDb) {
        fbApi.push(fbApi.ref(fbDb, 'announcements'), {
          text: headline,
          adminName: reporterTitle,
          adminUid: myPlayerId,
          createdAt: Date.now()
        }).catch(() => {});
      } else {
        showServerAnnouncement(headline, reporterTitle);
        appendChatMessage({ type: 'ann', name: reporterTitle, text: headline, isAdmin: false });
      }
      newsInput.value = '';
      awardJobEarnings(8000, 'Berita Kota berhasil disiarkan ke seluruh warga!');
    });
    newsSec.appendChild(newsForm);
    jobMenuBodyEl.appendChild(newsSec);
  }
}

const SELF_SERVICE_KIOSKS = {
  dinkes: {
    id: 'dinkes',
    title: 'Loket Layanan Mandiri Dinas Kesehatan / EMS',
    desc: 'Pembelian obat, Kotak P3K & perawatan darurat otomatis (Tarif 2x saat petugas EMS offline).',
    orgIds: ['ems', 'bidang_kesehatan'],
    jobIds: ['ems', 'bidang_kesehatan'],
    treasuryTarget: { kind: 'org', id: 'ems' },
    items: [
      { id: 'kiosk_dinkes_obat', label: 'Obat Pusing / Vitamin Energi', price: 30000, kind: 'item', itemId: 'obat_pusing', desc: 'Harga normal Rp 15.000 -> Tarif Mandiri 2x lipat.' },
      { id: 'kiosk_dinkes_p3k', label: 'Kotak P3K Resmi', price: 70000, kind: 'item', itemId: 'kotak_p3k', desc: 'Harga normal Rp 35.000 -> Tarif Mandiri 2x lipat.' },
      { id: 'kiosk_dinkes_heal', label: 'Perawatan Medis Otomatis (100% HP)', price: 50000, kind: 'service', serviceType: 'medic_heal', desc: 'Harga normal Rp 25.000 -> Tarif Mandiri 2x lipat.' }
    ]
  },
  dishub: {
    id: 'dishub',
    title: 'Loket Layanan Mandiri Dishub & Bengkel',
    desc: 'Penerbitan SIM, Toolkit & layanan derek otomatis (Tarif 2x saat petugas offline).',
    orgIds: ['mekanik'],
    jobIds: ['mekanik', 'dishub'],
    treasuryTarget: { kind: 'org', id: 'pemkot' },
    items: [
      { id: 'kiosk_dishub_sim', label: 'Kartu SIM / Izin Mengemudi Resmi', price: 100000, kind: 'item', itemId: 'kartu_sim', desc: 'Harga normal Rp 50.000 -> Tarif Mandiri 2x lipat.' },
      { id: 'kiosk_dishub_tool', label: 'Toolkit Darurat Jalan Raya', price: 90000, kind: 'item', itemId: 'toolkit', desc: 'Harga normal Rp 45.000 -> Tarif Mandiri 2x lipat.' },
      { id: 'kiosk_dishub_derek', label: 'Derek & Perbaikan Kendaraan Otomatis', price: 60000, kind: 'service', serviceType: 'repair_vehicle', desc: 'Harga normal Rp 30.000 -> Tarif Mandiri 2x lipat.' }
    ]
  },
  keamanan: {
    id: 'keamanan',
    title: 'Loket Layanan Mandiri Kepolisian (Polres)',
    desc: 'Pengurusan izin acara otomatis (Tarif 2x saat petugas Polres offline).',
    orgIds: ['polres', 'bidang_keamanan'],
    jobIds: ['polres', 'bidang_keamanan'],
    treasuryTarget: { kind: 'org', id: 'polres' },
    items: [
      { id: 'kiosk_pol_izin', label: 'Surat Izin Keramaian / Acara', price: 120000, kind: 'item', itemId: 'izin_keramaian', desc: 'Harga normal Rp 60.000 -> Tarif Mandiri 2x lipat.' }
    ]
  },
  bengkel: {
    id: 'bengkel',
    title: 'Loket Layanan Mandiri Bengkel Kota',
    desc: 'Servis kendaraan & suku cadang otomatis (Tarif 2x saat mekanik offline).',
    orgIds: ['mekanik', 'bengkel_pusat'],
    jobIds: ['mekanik', 'teknisi'],
    treasuryTarget: { kind: 'biz', id: 'bengkel' },
    items: [
      { id: 'kiosk_bkl_ban', label: 'Ban Cadangan / Oli Mesin', price: 70000, kind: 'item', itemId: 'ban_oli', desc: 'Harga normal Rp 35.000 -> Tarif Mandiri 2x lipat.' },
      { id: 'kiosk_bkl_servis', label: 'Servis & Tune-Up Otomatis (100%)', price: 80000, kind: 'service', serviceType: 'repair_vehicle', desc: 'Harga normal Rp 40.000 -> Tarif Mandiri 2x lipat.' }
    ]
  }
};

function getOnlineStaffForKiosk(kioskId) {
  const cfg = SELF_SERVICE_KIOSKS[kioskId];
  if (!cfg) return [];
  const staff = [];
  const checkPlayer = (uid, p) => {
    if (!p) return;
    const orgMatch = cfg.orgIds.includes(p.orgId) && Number(p.rankLevel || 0) >= 1;
    const jobMatch = cfg.jobIds.includes(p.activeJobId) && Boolean(p.onDuty);
    if (orgMatch || jobMatch) {
      staff.push({
        uid,
        name: p.name || 'Petugas',
        role: p.rankLevel >= 1 ? (p.rankTitle || 'Petugas') : (p.job || 'Petugas'),
        x: Number(p.x || 0),
        z: Number(p.z || 0)
      });
    }
  };

  onlinePlayersMap.forEach((pData, pid) => checkPlayer(pid, pData));
  if (!onlinePlayersMap.has(myPlayerId) && hasEnteredGame) {
    checkPlayer(myPlayerId, buildLocalSyncPayload());
  }
  return staff;
}

function renderSelfServiceModal() {
  const kioskId = activeSelfServiceKioskId || 'dinkes';
  const cfg = SELF_SERVICE_KIOSKS[kioskId] || SELF_SERVICE_KIOSKS.dinkes;
  rpState.inventory = normalizeInventoryArray(rpState.inventory);

  document.getElementById('self-service-title').textContent = `🏧 ${cfg.title}`;
  document.getElementById('self-service-desc').textContent = cfg.desc;
  selfServiceCashTextEl.textContent = formatRupiah(rpState.cash);
  selfServiceSlotsTextEl.textContent = `${rpState.inventory.length} / ${MAX_INVENTORY_SLOTS} Slot`;

  const onlineStaff = getOnlineStaffForKiosk(kioskId);
  const staffOnline = onlineStaff.length > 0;

  if (staffOnline) {
    const names = onlineStaff.slice(0, 3).map((s) => `${s.name} (${s.role})`).join(', ');
    selfServiceStatusBannerEl.className = 'kiosk-status-banner is-staff-online';
    selfServiceStatusBannerEl.textContent = `✅ Petugas Instansi Sedang Aktif Online: ${names}. Loket Mandiri dinonaktifkan — silakan temui petugas langsung untuk tarif normal (50% lebih hemat)!`;
  } else {
    selfServiceStatusBannerEl.className = 'kiosk-status-banner is-open-kiosk';
    selfServiceStatusBannerEl.textContent = '⚠️ Petugas instansi sedang Offline. Loket Mandiri aktif dengan tarif cadangan 2x lipat (100% masuk Kas Instansi / Usaha).';
  }

  selfServiceMenuListEl.innerHTML = '';
  cfg.items.forEach((item) => {
    const policyPricing = resolveOfferPricingForPolicy(kioskId, item, true);
    const effectivePrice = policyPricing.citizenPay;
    const row = document.createElement('div');
    row.className = 'menu-row';

    const info = document.createElement('div');
    info.className = 'menu-info';
    const nm = document.createElement('div');
    nm.className = 'menu-name';
    nm.textContent = item.label;
    const eff = document.createElement('div');
    eff.className = 'menu-effect';
    eff.textContent = policyPricing.note ? `${item.desc} · ${policyPricing.note}` : item.desc;
    info.append(nm, eff);

    const action = document.createElement('div');
    action.className = 'menu-action';
    const priceEl = document.createElement('span');
    priceEl.className = 'menu-price';
    priceEl.textContent = effectivePrice === 0 ? 'GRATIS' : formatRupiah(effectivePrice);

    const buyBtn = document.createElement('button');
    buyBtn.type = 'button';
    buyBtn.className = staffOnline ? 'btn-secondary' : 'btn-gold';
    buyBtn.disabled = staffOnline;
    buyBtn.textContent = staffOnline ? 'Temui Petugas' : (effectivePrice === 0 ? 'Ambil Gratis' : 'Bayar (2x)');
    buyBtn.addEventListener('click', () => {
      if (staffOnline) {
        showToast('Petugas sedang online! Silakan transaksi langsung melalui Menu Kerja [J] petugas.', true);
        return;
      }
      if (rpState.cash < effectivePrice) {
        showToast(`Uang tunai tidak cukup! Butuh ${formatRupiah(effectivePrice)}.`, true);
        return;
      }
      if (item.kind === 'item') {
        const def = INVENTORY_ITEM_MAP.get(item.itemId);
        if (!def) return;
        rpState.inventory = normalizeInventoryArray(rpState.inventory);
        const hasSlot = rpState.inventory.some((it) => it.id === def.id) || rpState.inventory.length < MAX_INVENTORY_SLOTS;
        if (!hasSlot) {
          showToast(`Tas Warga penuh (${MAX_INVENTORY_SLOTS} slot)!`, true);
          return;
        }
        rpState.cash -= effectivePrice;
        const res = addItemToInventory(def.id, def.name, def.icon, def.category, 1);
        if (!res.ok) {
          rpState.cash += effectivePrice;
          showToast(`Tas Warga penuh (${MAX_INVENTORY_SLOTS} slot)!`, true);
          return;
        }
        showToast(`${def.icon} ${def.name} dibeli via Loket Mandiri (${effectivePrice === 0 ? 'GRATIS' : formatRupiah(effectivePrice)}).`);
      } else if (item.serviceType === 'medic_heal') {
        rpState.cash -= effectivePrice;
        rpState.hp = 100;
        rpState.hunger = Math.max(rpState.hunger, 65);
        rpState.thirst = Math.max(rpState.thirst, 65);
        rpState.isDowned = false;
        downedElapsedSec = 0;
        syncLocalPlayer(performance.now(), true);
        showToast(`Perawatan Loket Mandiri selesai! Kesehatan 100% HP (${formatRupiah(effectivePrice)}).`);
      } else if (item.serviceType === 'repair_vehicle') {
        rpState.cash -= effectivePrice;
        rpState.scooterCondition = 100;
        syncLocalPlayer(performance.now(), true);
        showToast(`Motor Matic diperbaiki 100% lewat Loket Mandiri (${formatRupiah(effectivePrice)}).`);
      }

      let treasuryCredit = effectivePrice;
      if (policyPricing.subsidyPay > 0 && getCityTreasuryBalance() >= policyPricing.subsidyPay) {
        addOrgTreasury('pemkot', -policyPricing.subsidyPay);
        treasuryCredit += policyPricing.subsidyPay;
      }

      if (treasuryCredit > 0) {
        if (cfg.treasuryTarget?.kind === 'org') {
          addOrgTreasury(cfg.treasuryTarget.id, treasuryCredit);
        } else if (cfg.treasuryTarget?.kind === 'biz') {
          addBusinessTreasury(cfg.treasuryTarget.id, treasuryCredit);
        }
      }
      saveRpState(true);
      updateRpHud(true);
      renderSelfServiceModal();
    });

    action.append(priceEl, buyBtn);
    row.append(info, action);
    selfServiceMenuListEl.appendChild(row);
  });
}



function renderHouseModal(focusHouseId = null) {
  if (!houseListEl) return;
  const allHouses = getHousesSortedList();
  if (focusHouseId && housesMap.has(focusHouseId)) {
    activeHouseModalFocusId = focusHouseId;
  } else if (!activeHouseModalFocusId || !housesMap.has(activeHouseModalFocusId)) {
    const myFirst = allHouses.find((h) => h.ownerUid && h.ownerUid === myPlayerId);
    const firstFree = allHouses.find((h) => !h.ownerUid);
    activeHouseModalFocusId = myFirst?.id || firstFree?.id || allHouses[0]?.id || null;
  }

  if (houseCashTextEl) houseCashTextEl.textContent = formatRupiah(rpState.cash);
  if (houseTreasuryTextEl) houseTreasuryTextEl.textContent = formatRupiah(getCityTreasuryBalance());
  const vacantCount = countVacantHouses();
  if (houseVacantTextEl) houseVacantTextEl.textContent = `${vacantCount} / ${allHouses.length} Unit`;

  if (houseDetailCardEl) {
    houseDetailCardEl.innerHTML = '';
    const focusHouse = activeHouseModalFocusId ? housesMap.get(activeHouseModalFocusId) : null;
    if (focusHouse) {
      const isMine = Boolean(focusHouse.ownerUid && myPlayerId && focusHouse.ownerUid === myPlayerId);
      const isOwned = Boolean(focusHouse.ownerUid);

      const card = document.createElement('div');
      card.className = 'jm-role-banner';
      card.style.marginBottom = '10px';

      const info = document.createElement('div');
      const title = document.createElement('div');
      title.className = 'jm-role-title';
      title.textContent = `🏡 ${focusHouse.name}`;

      const sub = document.createElement('div');
      sub.className = 'jm-role-sub';
      const buybackPrice = Math.round(Number(focusHouse.price || 150000) * 0.70);
      sub.textContent = isMine
        ? `Status: Milik Anda · Lokasi: ${focusHouse.zoneName} · Buyback Kota: ${formatRupiah(buybackPrice)} (70%)`
        : isOwned
          ? `Status: Dimiliki ${focusHouse.ownerName || 'Warga'} · Lokasi: ${focusHouse.zoneName} · Harga: ${formatRupiah(focusHouse.price)}`
          : `Status: Tersedia untuk Dibeli · Lokasi: ${focusHouse.zoneName} · Harga: ${formatRupiah(focusHouse.price)} (100% masuk Kas Kota)`;
      info.append(title, sub);

      const actions = document.createElement('div');
      actions.style.display = 'flex';
      actions.style.gap = '6px';
      actions.style.flexWrap = 'wrap';

      if (!isOwned) {
        const buyBtn = document.createElement('button');
        buyBtn.type = 'button';
        buyBtn.className = rpState.cash >= focusHouse.price ? 'btn-gold' : 'btn-secondary';
        buyBtn.disabled = rpState.cash < focusHouse.price || houseActionPending;
        buyBtn.textContent = rpState.cash >= focusHouse.price
          ? `🏠 Beli Rumah (${formatRupiah(focusHouse.price)})`
          : `Uang Kurang (${formatRupiah(focusHouse.price)})`;
        buyBtn.addEventListener('click', () => buyHouseUnit(focusHouse.id));
        actions.appendChild(buyBtn);
      } else if (isMine) {
        const wardBtn = document.createElement('button');
        wardBtn.type = 'button';
        wardBtn.className = 'btn-primary';
        wardBtn.textContent = '👔 Buka Lemari Pakaian';
        wardBtn.addEventListener('click', () => {
          openModal('wardrobe', { label: `Lemari ${focusHouse.name}`, houseId: focusHouse.id });
        });
        actions.appendChild(wardBtn);

        if (houseConfirmSellId === focusHouse.id) {
          const confirmSellBtn = document.createElement('button');
          confirmSellBtn.type = 'button';
          confirmSellBtn.className = 'btn-danger';
          confirmSellBtn.disabled = houseActionPending;
          confirmSellBtn.textContent = `Konfirmasi Jual (${formatRupiah(buybackPrice)})`;
          confirmSellBtn.addEventListener('click', () => sellHouseUnit(focusHouse.id));

          const cancelSellBtn = document.createElement('button');
          cancelSellBtn.type = 'button';
          cancelSellBtn.className = 'btn-secondary';
          cancelSellBtn.textContent = 'Batal';
          cancelSellBtn.addEventListener('click', () => {
            houseConfirmSellId = null;
            renderHouseModal(focusHouse.id);
          });
          actions.append(confirmSellBtn, cancelSellBtn);
        } else {
          const sellBtn = document.createElement('button');
          sellBtn.type = 'button';
          sellBtn.className = 'btn-danger';
          sellBtn.textContent = `💸 Jual ke Kota (${formatRupiah(buybackPrice)})`;
          sellBtn.addEventListener('click', () => {
            houseConfirmSellId = focusHouse.id;
            renderHouseModal(focusHouse.id);
          });
          actions.appendChild(sellBtn);
        }
      }

      const gpsBtn = document.createElement('button');
      gpsBtn.type = 'button';
      gpsBtn.className = 'btn-secondary';
      gpsBtn.textContent = '📍 Arahkan GPS';
      gpsBtn.addEventListener('click', () => {
        const front = localToWorldXZ(focusHouse.x, focusHouse.z, Number(focusHouse.rotY || 0), 0, 9.3);
        navGuide = {
          x: front.x,
          z: front.z,
          label: focusHouse.name,
          colorHex: isMine ? 0xfacc15 : (isOwned ? 0x38bdf8 : 0x22c55e),
          arrivalText: `🏡 Anda tiba di depan ${focusHouse.name}!`
        };
        closeModal();
        showToast(`GPS diarahkan ke ${focusHouse.name}!`);
      });
      actions.appendChild(gpsBtn);

      card.append(info, actions);
      houseDetailCardEl.appendChild(card);
    }
  }

  houseListEl.innerHTML = '';
  const grouped = new Map();
  allHouses.forEach((h) => {
    const zName = h.zoneName || 'Kawasan Perumahan';
    if (!grouped.has(zName)) grouped.set(zName, []);
    grouped.get(zName).push(h);
  });

  grouped.forEach((units, zoneName) => {
    const sec = document.createElement('div');
    sec.className = 'jm-section';
    const head = document.createElement('div');
    head.className = 'jm-section-head';
    const zTitle = document.createElement('div');
    zTitle.className = 'jm-section-title';
    zTitle.textContent = `🏘️ ${zoneName}`;
    const freeInZone = units.filter((u) => !u.ownerUid).length;
    const zMeta = document.createElement('div');
    zMeta.className = 'jm-section-meta';
    zMeta.textContent = `${freeInZone} / ${units.length} Tersedia`;
    head.append(zTitle, zMeta);
    sec.appendChild(head);

    units.forEach((h) => {
      const isMine = Boolean(h.ownerUid && myPlayerId && h.ownerUid === myPlayerId);
      const isOwned = Boolean(h.ownerUid);
      const row = document.createElement('div');
      row.className = 'menu-row';
      if (h.id === activeHouseModalFocusId) {
        row.style.borderColor = 'rgba(250, 204, 21, 0.55)';
        row.style.background = 'rgba(250, 204, 21, 0.08)';
      }

      const info = document.createElement('div');
      info.className = 'menu-info';
      const nm = document.createElement('div');
      nm.className = 'menu-name';
      nm.textContent = `${isMine ? '⭐ ' : isOwned ? '🔒 ' : '🟢 '}${h.name}`;
      const eff = document.createElement('div');
      eff.className = 'menu-effect';
      eff.textContent = isMine
        ? `Milik Anda · Harga Beli ${formatRupiah(h.price)}`
        : isOwned
          ? `Milik ${h.ownerName || 'Warga'} · Harga ${formatRupiah(h.price)}`
          : `Tersedia · Harga ${formatRupiah(h.price)}`;
      info.append(nm, eff);

      const acts = document.createElement('div');
      acts.className = 'menu-action';

      const selectBtn = document.createElement('button');
      selectBtn.type = 'button';
      selectBtn.className = h.id === activeHouseModalFocusId ? 'btn-gold' : 'btn-secondary';
      selectBtn.textContent = h.id === activeHouseModalFocusId ? 'Dipilih' : 'Detail';
      selectBtn.addEventListener('click', () => {
        houseConfirmSellId = null;
        renderHouseModal(h.id);
      });
      acts.appendChild(selectBtn);

      if (!isOwned) {
        const qBuyBtn = document.createElement('button');
        qBuyBtn.type = 'button';
        qBuyBtn.className = rpState.cash >= h.price ? 'btn-primary' : 'btn-secondary';
        qBuyBtn.disabled = rpState.cash < h.price || houseActionPending;
        qBuyBtn.textContent = 'Beli';
        qBuyBtn.addEventListener('click', () => buyHouseUnit(h.id));
        acts.appendChild(qBuyBtn);
      }

      const qGpsBtn = document.createElement('button');
      qGpsBtn.type = 'button';
      qGpsBtn.className = 'btn-secondary';
      qGpsBtn.textContent = 'GPS';
      qGpsBtn.addEventListener('click', () => {
        const front = localToWorldXZ(h.x, h.z, Number(h.rotY || 0), 0, 9.3);
        navGuide = {
          x: front.x,
          z: front.z,
          label: h.name,
          colorHex: isMine ? 0xfacc15 : (isOwned ? 0x38bdf8 : 0x22c55e),
          arrivalText: `🏡 Anda tiba di depan ${h.name}!`
        };
        closeModal();
        showToast(`GPS diarahkan ke ${h.name}!`);
      });
      acts.appendChild(qGpsBtn);

      row.append(info, acts);
      sec.appendChild(row);
    });
    houseListEl.appendChild(sec);
  });
}


function applyAdminUiState() {
  document.querySelectorAll('.admin-only-ui').forEach((el) => {
    el.classList.toggle('is-admin', isAdmin);
  });
  flyBadgeEl.classList.toggle('is-visible', isAdmin && isFlyMode);
  adminFlyBtn.textContent = isFlyMode
    ? 'Mode Terbang / Noclip: ON'
    : 'Mode Terbang / Noclip: OFF';
  applyTataRuangUiState();
}

function updateNetworkBadge() {
  if (!isFirebaseConfigured() || (!isOnlineConnected && !fbDb)) {
    networkBadgeEl.classList.remove('is-online');
    networkBadgeEl.textContent = 'Status: Offline Mode (Isi Config Firebase untuk Online)';
    if (typeof updatePhoneSignalBar === 'function') updatePhoneSignalBar();
    return;
  }
  if (!isOnlineConnected) {
    networkBadgeEl.classList.remove('is-online');
    networkBadgeEl.textContent = 'Status: Menghubungkan ke Server Priangan Baru...';
    if (typeof updatePhoneSignalBar === 'function') updatePhoneSignalBar();
    return;
  }
  networkBadgeEl.classList.add('is-online');
  const roleSuffix = isAdmin ? ' · [ADMIN]' : '';
  networkBadgeEl.textContent = `Status: Online · ${Math.max(1, onlinePlayersMap.size)} Warga${roleSuffix}`;
  if (typeof updatePhoneSignalBar === 'function') updatePhoneSignalBar();
}

function showServerAnnouncement(text, adminName = 'Admin') {
  if (!text) return;
  recordPublicCityAnnouncement(text, adminName);
  annTitleEl.textContent = `PENGUMUMAN SERVER · ${adminName}`;
  annTextEl.textContent = text;
  annBannerEl.classList.add('is-visible');
  if (annHideTimer) window.clearTimeout(annHideTimer);
  annHideTimer = window.setTimeout(() => {
    annBannerEl.classList.remove('is-visible');
  }, 6000);
}

function refreshPlayerListUI() {
  const entries = [];
  onlinePlayersMap.forEach((pData, pid) => {
    entries.push({ id: pid, ...pData });
  });

  if (!onlinePlayersMap.has(myPlayerId)) {
    entries.unshift({
      id: myPlayerId,
      name: rpState.playerName,
      shirtColor: rpState.shirtColor,
      job: getLocalJobLabel(),
      orgId: rpState.orgId,
      rankLevel: rpState.rankLevel,
      rankTitle: rpState.rankTitle,
      isDriving,
      vehicleType: normalizeVehicleType(rpState.vehicleType),
      activeVehicleId: rpState.activeVehicleId,
      isAdmin
    });
  }

  entries.sort((a, b) => {
    if (a.id === myPlayerId) return -1;
    if (b.id === myPlayerId) return 1;
    if (Boolean(b.isAdmin) !== Boolean(a.isAdmin)) return b.isAdmin ? 1 : -1;
    if ((b.rankLevel || 0) !== (a.rankLevel || 0)) return (b.rankLevel || 0) - (a.rankLevel || 0);
    return (a.name || '').localeCompare(b.name || '');
  });

  const modeLabel = isOnlineConnected ? 'Online Multiplayer' : 'Offline Solo';
  playerListMetaEl.textContent = `${entries.length} Warga · ${modeLabel}`;

  playerListBodyEl.innerHTML = '';
  entries.forEach((p) => {
    const row = document.createElement('div');
    row.className = 'player-row';

    const left = document.createElement('div');
    left.className = 'player-id-wrap';

    const dot = document.createElement('span');
    dot.className = 'player-dot';
    dot.style.backgroundColor = /^#[0-9a-fA-F]{6}$/.test(p.shirtColor || '') ? p.shirtColor : '#1f5f8b';
    left.appendChild(dot);

    if (p.isAdmin) {
      const badge = document.createElement('span');
      badge.className = 'chat-admin-badge';
      badge.textContent = 'ADMIN';
      left.appendChild(badge);
    }

    if (Number(p.rankLevel || 0) >= 1 && p.rankTitle) {
      const rBadge = document.createElement('span');
      rBadge.className = 'chat-rank-badge' + (Number(p.rankLevel) >= 2 ? ' is-boss' : '');
      rBadge.textContent = p.rankTitle;
      left.appendChild(rBadge);
    }

    const nameEl = document.createElement('span');
    nameEl.className = 'player-name';
    const suffix = p.id === myPlayerId ? ' (Anda)' : '';
    nameEl.textContent = `${p.name || 'Warga'}${suffix}`;
    left.appendChild(nameEl);

    const rightWrap = document.createElement('div');
    rightWrap.className = 'player-row-right';

    const jobEl = document.createElement('span');
    jobEl.className = 'player-job';
    const resolvedVeh = resolveVehicleTypeAndColor(p);
    const driveTag = p.isDriving ? ` · ${getVehicleTypeLabel(resolvedVeh.vehicleType)}` : '';
    jobEl.textContent = `${p.job || 'Warga'}${driveTag}`;
    rightWrap.appendChild(jobEl);

    if (p.id !== myPlayerId) {
      const tfBtn = document.createElement('button');
      tfBtn.type = 'button';
      tfBtn.className = 'btn-gold';
      tfBtn.style.padding = '4px 8px';
      tfBtn.style.fontSize = '11px';
      tfBtn.textContent = '💸 Transfer';
      tfBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        isTabOpen = false;
        playerListOverlayEl.classList.remove('is-open');
        openModal('transfer', { mode: 'online', targetUid: p.id, targetName: p.name || 'Warga' });
      });
      rightWrap.appendChild(tfBtn);
    }

    row.appendChild(left);
    row.appendChild(rightWrap);
    playerListBodyEl.appendChild(row);
  });
}

function updateChatChannelUI() {
  const isGlobal = activeChatChannel === 'global';
  if (chatChIcBtn) chatChIcBtn.classList.toggle('is-active', !isGlobal);
  if (chatChGlobalBtn) chatChGlobalBtn.classList.toggle('is-active', isGlobal);
  if (chatChannelMetaEl) {
    chatChannelMetaEl.textContent = isGlobal
      ? 'Semua Warga · Cooldown 2d'
      : 'Radius < 15m · Bubble 5d';
  }
  if (chatInputEl) {
    chatInputEl.placeholder = isGlobal
      ? 'Chat Warga / Global (cooldown 2 detik)...'
      : 'Ngomong IC (<15m) atau /me /do... [Enter kirim]';
  }
}

function appendChatMessage(msgData, msgKey = null) {
  if (msgKey && renderedChatKeys.has(msgKey)) return;
  if (msgKey) renderedChatKeys.add(msgKey);

  const line = document.createElement('div');
  const sender = (msgData.name || 'Warga').slice(0, 24);
  const rawText = (msgData.text || '').slice(0, 160);
  const msgType = msgData.type || 'ic';
  const channel = msgData.channel || ((msgType === 'ooc' || msgType === 'global') ? 'global' : 'ic');
  const senderIsAdmin = Boolean(msgData.isAdmin);
  const rankTitle = typeof msgData.rankTitle === 'string' ? msgData.rankTitle.trim().slice(0, 24) : '';
  const rankLevel = Number(msgData.rankLevel || 0);

  line.className = `chat-msg ${msgType}`;

  if (msgType !== 'sys' && msgType !== 'ann') {
    const chBadge = document.createElement('span');
    chBadge.className = `chat-channel-badge ${channel === 'global' ? 'is-global' : 'is-ic'}`;
    chBadge.textContent = channel === 'global' ? 'GLOBAL' : 'IC';
    line.appendChild(chBadge);
  }

  if (senderIsAdmin && msgType !== 'sys' && msgType !== 'ann') {
    const badge = document.createElement('span');
    badge.className = 'chat-admin-badge';
    badge.textContent = 'ADMIN';
    line.appendChild(badge);
  }

  if (rankLevel >= 1 && rankTitle && msgType !== 'sys' && msgType !== 'ann') {
    const rBadge = document.createElement('span');
    rBadge.className = 'chat-rank-badge' + (rankLevel >= 2 ? ' is-boss' : '');
    rBadge.textContent = rankTitle;
    line.appendChild(rBadge);
  }

  const txtNode = document.createTextNode(
    msgType === 'me'
      ? `* ${sender} ${rawText}`
      : msgType === 'do'
      ? `* ${rawText} (( ${sender} ))`
      : msgType === 'ooc'
      ? `(( [OOC] ${sender}: ${rawText} ))`
      : msgType === 'global'
      ? `[Global] ${sender}: ${rawText}`
      : msgType === 'ann'
      ? `[PENGUMUMAN ${sender}]: ${rawText}`
      : msgType === 'sys'
      ? rawText
      : `[${sender}]: ${rawText}`
  );
  line.appendChild(txtNode);

  chatMessagesEl.appendChild(line);
  while (chatMessagesEl.children.length > MAX_CHAT_HISTORY_DB) {
    chatMessagesEl.removeChild(chatMessagesEl.firstElementChild);
  }
  chatMessagesEl.scrollTop = chatMessagesEl.scrollHeight;
}

function parseRpChatInput(rawInput) {
  const trimmed = rawInput.trim().slice(0, 160);
  if (!trimmed) return null;

  if (/^\/ann\s+/i.test(trimmed)) {
    const text = trimmed.replace(/^\/ann\s+/i, '').trim();
    return text ? { type: 'ann', channel: 'global', text } : null;
  }
  if (/^\/me\s+/i.test(trimmed)) {
    const text = trimmed.replace(/^\/me\s+/i, '').trim();
    return text ? { type: 'me', channel: 'ic', text } : null;
  }
  if (/^\/do\s+/i.test(trimmed)) {
    const text = trimmed.replace(/^\/do\s+/i, '').trim();
    return text ? { type: 'do', channel: 'ic', text } : null;
  }
  if (/^\/(ooc|b)\s+/i.test(trimmed)) {
    const text = trimmed.replace(/^\/(ooc|b)\s+/i, '').trim();
    return text ? { type: 'global', channel: 'global', text } : null;
  }
  return {
    type: activeChatChannel === 'global' ? 'global' : 'ic',
    channel: activeChatChannel === 'global' ? 'global' : 'ic',
    text: trimmed
  };
}

let isPruningChatMessages = false;
async function pruneOldChatMessages() {
  if (!isOnlineConnected || !fbApi || !fbDb || isPruningChatMessages) return;
  isPruningChatMessages = true;
  try {
    const chatRef = fbApi.ref(fbDb, 'chatMessages');
    const snap = await fbApi.get(chatRef);
    const val = snap.val();
    if (!val || typeof val !== 'object') return;
    const keys = Object.keys(val).sort();
    if (keys.length <= MAX_CHAT_HISTORY_DB) return;
    const excessCount = keys.length - MAX_CHAT_HISTORY_DB;
    const removeUpdates = {};
    for (let i = 0; i < excessCount; i++) {
      removeUpdates[keys[i]] = null;
    }
    await fbApi.update(chatRef, removeUpdates);
  } catch {
    // Abaikan jika gagal pruning sementara
  } finally {
    isPruningChatMessages = false;
  }
}

function sendRpChatMessage(rawInput) {
  const parsed = parseRpChatInput(rawInput);
  if (!parsed) return false;

  if (parsed.type === 'ann') {
    if (!isAdmin) {
      showToast('Perintah /ann hanya tersedia untuk Admin!', true);
      appendChatMessage({ type: 'sys', text: 'Akses ditolak: Perintah /ann khusus Admin.' });
      return false;
    }
    const annPayload = {
      text: parsed.text,
      adminName: rpState.playerName,
      adminUid: myPlayerId,
      createdAt: Date.now()
    };
    if (isOnlineConnected && fbApi && fbDb) {
      fbApi.push(fbApi.ref(fbDb, 'announcements'), annPayload).catch(() => {
        showToast('Gagal mengirim pengumuman ke server.', true);
      });
    } else {
      showServerAnnouncement(annPayload.text, annPayload.adminName);
      appendChatMessage({ type: 'ann', name: annPayload.adminName, text: annPayload.text, isAdmin: true });
    }
    return true;
  }

  if (parsed.channel === 'global') {
    const nowMs = Date.now();
    const elapsedMs = nowMs - lastGlobalChatSentAtMs;
    if (elapsedMs < GLOBAL_CHAT_COOLDOWN_MS) {
      const waitSec = ((GLOBAL_CHAT_COOLDOWN_MS - elapsedMs) / 1000).toFixed(1);
      showToast(`⏳ Cooldown Chat Global: tunggu ${waitSec} detik lagi.`, true);
      return false;
    }
    lastGlobalChatSentAtMs = nowMs;
  } else if (parsed.type === 'ic' || parsed.type === 'me') {
    // Tampilkan Speech Bubble 3D (IC atau /me aksi miring kuning) di atas kepala selama 5 detik
    const bubbleDisp = parsed.type === 'me' ? `/me ${parsed.text}` : parsed.text;
    showLocalRpEmote(bubbleDisp, 5000);
  }

  const payload = {
    senderId: myPlayerId,
    name: rpState.playerName,
    isAdmin: Boolean(isAdmin),
    orgId: rpState.orgId,
    rankLevel: rpState.rankLevel,
    rankTitle: rpState.rankLevel >= 1 ? rpState.rankTitle : getLocalJobLabel(),
    channel: parsed.channel,
    type: parsed.type,
    text: parsed.text,
    x: Number(player.root.position.x.toFixed(2)),
    y: Number(player.root.position.y.toFixed(2)),
    z: Number(player.root.position.z.toFixed(2)),
    createdAt: Date.now()
  };

  if (isOnlineConnected && fbApi && fbDb) {
    const chatMessagesRef = fbApi.ref(fbDb, 'chatMessages');
    fbApi.push(chatMessagesRef, payload)
      .then(() => {
        pruneOldChatMessages();
      })
      .catch(() => {
        showToast('Gagal mengirim pesan ke server.', true);
      });
  } else {
    appendChatMessage(payload);
  }
  return true;
}

let isChatHiddenByUser = false;
function toggleChatVisibility() {
  isChatHiddenByUser = !isChatHiddenByUser;
  chatBoxEl.classList.toggle('is-hidden-by-user', isChatHiddenByUser);
  qbtnChatEl.classList.toggle('is-muted', isChatHiddenByUser);
  if (isChatHiddenByUser && isChatOpen) {
    closeChatInput(false);
  }
  showToast(isChatHiddenByUser ? 'Kotak chat disembunyikan.' : 'Kotak chat ditampilkan.');
}

function openChatInput() {
  if (!hasEnteredGame || activeModal || isChatOpen) return;
  if (isChatHiddenByUser) {
    isChatHiddenByUser = false;
    chatBoxEl.classList.remove('is-hidden-by-user');
    qbtnChatEl.classList.remove('is-muted');
  }
  isChatOpen = true;
  document.body.classList.add('is-chat-typing');
  for (const k in keys) keys[k] = false;
  if (typeof resetTouchInputs === 'function') resetTouchInputs();
  if (document.pointerLockElement === canvas && document.exitPointerLock) {
    try { document.exitPointerLock(); } catch {}
  }
  if (chatBoxEl) chatBoxEl.classList.add('is-typing');
  if (pointerHintEl) pointerHintEl.classList.add('is-hidden');
  if (crosshairEl) crosshairEl.classList.remove('is-visible');
  updateChatChannelUI();
  if (chatInputEl) window.setTimeout(() => chatInputEl.focus(), 0);
}

function closeChatInput(tryRelock = false) {
  if (!isChatOpen) return;
  isChatOpen = false;
  document.body.classList.remove('is-chat-typing');
  if (chatInputEl) {
    chatInputEl.value = '';
    chatInputEl.blur();
  }
  if (chatBoxEl) chatBoxEl.classList.remove('is-typing');
  if (tryRelock && !isMobileTouchMode && !activeModal && hasEnteredGame && canvas && canvas.requestPointerLock) {
    try {
      const pLock = canvas.requestPointerLock();
      if (pLock && typeof pLock.catch === 'function') pLock.catch(() => {});
    } catch {
      // Abaikan jika browser menolak lock otomatis
    }
  }
  if (pointerHintEl) pointerHintEl.classList.toggle('is-hidden', isMobileTouchMode || isPointerLocked || !hasEnteredGame || Boolean(activeModal));
  if (crosshairEl) crosshairEl.classList.toggle('is-visible', !isMobileTouchMode && isPointerLocked && hasEnteredGame && !activeModal);
}



function renderOrgModal() {
  const myOrgCfg = ORG_CONFIG[rpState.orgId] || ORG_CONFIG.warga;
  const myOrgData = getOrgData(rpState.orgId);
  const isLeader = rpState.rankLevel >= 2 && rpState.orgId !== 'warga';
  const isTopBoss = rpState.rankLevel === 3 && rpState.orgId !== 'warga';
  const canManageFinance = hasFinancePanelAccess();

  orgSelfSummaryEl.textContent = rpState.rankLevel >= 1
    ? `${rpState.rankTitle} · ${myOrgCfg.name}`
    : 'Status: Warga Biasa (Belum Tergabung Instansi)';
  orgLeaveBtn.style.display = rpState.rankLevel >= 1 ? 'inline-block' : 'none';
  orgModalDescEl.textContent = canManageFinance
    ? `Manajemen Keuangan Daerah & Organisasi · Kas Daerah: ${formatRupiah(getOrgData('pemkot').treasury)}`
    : isLeader
    ? `Manajemen Pimpinan ${myOrgCfg.name} · Kas: ${formatRupiah(myOrgData.treasury)}`
    : 'Daftar instansi, dinas pemerintahan, dan pimpinan aktif di Kota Priangan Baru.';

  orgModalBodyEl.innerHTML = '';
  const allPlayers = getOnlinePlayersListSnapshot();

  if (canManageFinance) {
    const pemkotData = getOrgData('pemkot');
    const canDisburse = pemkotData.financeDisburseApproved !== false || isAdmin || (rpState.orgId === 'pemkot' && rpState.rankLevel === 3);

    const finPanelSec = document.createElement('div');
    finPanelSec.className = 'admin-section';
    finPanelSec.style.marginTop = '4px';
    finPanelSec.style.borderColor = 'rgba(250, 204, 21, 0.45)';

    const fpTitle = document.createElement('div');
    fpTitle.className = 'admin-section-title';
    fpTitle.textContent = 'Manajemen Keuangan Daerah (Bidang Keuangan)';
    finPanelSec.appendChild(fpTitle);

    const kasBar = document.createElement('div');
    kasBar.className = 'modal-balance-bar';
    kasBar.style.marginBottom = '10px';
    const kasLbl = document.createElement('span');
    kasLbl.className = 'money-label';
    kasLbl.textContent = `Kas Daerah Pemkot (Pajak ${pemkotData.taxRate ?? 5}% · Persetujuan Wali Kota: ${pemkotData.financeDisburseApproved !== false ? 'Disetujui' : 'Ditahan'})`;
    const kasVal = document.createElement('span');
    kasVal.className = 'money-amount';
    kasVal.textContent = formatRupiah(pemkotData.treasury);
    kasBar.appendChild(kasLbl);
    kasBar.appendChild(kasVal);
    finPanelSec.appendChild(kasBar);

    // 1. Daftar Usaha Warga (businesses) & Tarik Retribusi Usaha
    const bizHeader = document.createElement('div');
    bizHeader.style.display = 'flex';
    bizHeader.style.justifyContent = 'space-between';
    bizHeader.style.alignItems = 'center';
    bizHeader.style.gap = '8px';
    bizHeader.style.marginBottom = '6px';
    const bizLbl = document.createElement('div');
    bizLbl.className = 'menu-effect';
    bizLbl.style.fontWeight = '700';
    bizLbl.style.color = '#fde047';
    bizLbl.textContent = 'Daftar Usaha Warga & Penarikan Retribusi Pajak';
    const collectAllBtn = document.createElement('button');
    collectAllBtn.type = 'button';
    collectAllBtn.className = 'btn-gold';
    collectAllBtn.textContent = 'Tarik Semua Retribusi';
    collectAllBtn.addEventListener('click', async () => {
      let totalCollected = 0;
      let count = 0;
      for (const bid of BUSINESS_IDS) {
        const res = await collectBusinessTax(bid);
        if (res.ok) {
          totalCollected += res.taxAmt;
          count += 1;
        }
      }
      if (count > 0) {
        showToast(`Retribusi dari ${count} usaha (${formatRupiah(totalCollected)}) masuk ke Kas Daerah!`);
        renderOrgModal();
      } else {
        showToast('Semua usaha berstatus lunas (tunggu siklus pajak berikutnya 30 detik).', true);
      }
    });
    bizHeader.appendChild(bizLbl);
    bizHeader.appendChild(collectAllBtn);
    finPanelSec.appendChild(bizHeader);

    BUSINESS_IDS.forEach((bid) => {
      const biz = businessesMap.get(bid);
      if (!biz) return;
      const elapsedTaxSec = Math.floor((Date.now() - Number(biz.lastTaxAt || 0)) / 1000);
      const isPaidRecently = elapsedTaxSec < 30;
      const row = document.createElement('div');
      row.className = 'menu-row';
      const info = document.createElement('div');
      info.className = 'menu-info';
      const nm = document.createElement('div');
      nm.className = 'menu-name';
      nm.textContent = `${biz.name} (${biz.sector})`;
      const meta = document.createElement('div');
      meta.className = 'menu-effect';
      meta.textContent = `Kas Usaha: ${formatRupiah(biz.treasury)} · Status: ${isPaidRecently ? `Lunas (Siklus ${30 - elapsedTaxSec}d)` : `Belum Bayar (${formatRupiah(biz.taxDue)})`}`;
      info.appendChild(nm);
      info.appendChild(meta);

      const acts = document.createElement('div');
      acts.className = 'menu-action';
      const taxBtn = document.createElement('button');
      taxBtn.type = 'button';
      taxBtn.className = isPaidRecently ? 'btn-secondary' : 'btn-primary';
      taxBtn.disabled = isPaidRecently || biz.treasury < biz.taxDue;
      taxBtn.textContent = isPaidRecently ? 'Lunas' : `Tarik ${formatRupiah(biz.taxDue)}`;
      taxBtn.addEventListener('click', async () => {
        const res = await collectBusinessTax(bid);
        if (res.ok) {
          showToast(`Retribusi ${formatRupiah(res.taxAmt)} dari ${biz.name} masuk Kas Daerah!`);
          renderOrgModal();
        } else if (res.reason === 'cooldown') {
          showToast('Pajak usaha ini baru saja dilunasi.', true);
        } else {
          showToast('Kas usaha belum mencukupi untuk ditarik retribusi.', true);
        }
      });
      acts.appendChild(taxBtn);
      row.appendChild(info);
      row.appendChild(acts);
      finPanelSec.appendChild(row);
    });

    // 2. Cairkan Gaji / Bantuan Sosial dari Kas Daerah ke Bank Warga atau Kas Dinas Lain
    const disTitle = document.createElement('div');
    disTitle.className = 'menu-effect';
    disTitle.style.fontWeight = '700';
    disTitle.style.color = '#93c5fd';
    disTitle.style.marginTop = '10px';
    disTitle.style.marginBottom = '6px';
    disTitle.textContent = 'Cairkan Gaji / Bantuan Sosial (Dari Kas Daerah)';
    finPanelSec.appendChild(disTitle);

    const disForm = document.createElement('form');
    disForm.className = 'admin-inline-form';
    const disTarget = document.createElement('select');
    disTarget.className = 'admin-control-input';

    ['polres', 'ems', 'mekanik', 'pemkot'].forEach((did) => {
      const opt = document.createElement('option');
      opt.value = `org:${did}`;
      opt.textContent = `Kas Dinas: ${ORG_CONFIG[did].name}`;
      disTarget.appendChild(opt);
    });
    allPlayers.forEach((p) => {
      const opt = document.createElement('option');
      opt.value = `bank:${p.id}`;
      opt.textContent = `Bank Warga: ${p.name || 'Warga'}${p.id === myPlayerId ? ' (Anda)' : ''}`;
      disTarget.appendChild(opt);
    });

    const disAmt = document.createElement('input');
    disAmt.type = 'number';
    disAmt.className = 'admin-control-input';
    disAmt.min = '5000';
    disAmt.max = '5000000';
    disAmt.step = '5000';
    disAmt.value = '25000';
    const disBtn = document.createElement('button');
    disBtn.type = 'submit';
    disBtn.className = 'btn-gold';
    disBtn.disabled = !canDisburse;
    disBtn.textContent = canDisburse ? 'Cairkan Dana' : 'Menunggu Izin Wali Kota';
    disForm.appendChild(disTarget);
    disForm.appendChild(disAmt);
    disForm.appendChild(disBtn);
    disForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!canDisburse) {
        showToast('Pencairan dana Kas Daerah sedang ditahan oleh Wali Kota.', true);
        return;
      }
      const amt = Math.round(Number(disAmt.value || 0));
      if (!Number.isFinite(amt) || amt < 1000 || amt > pemkotData.treasury) {
        showToast('Nominal tidak valid atau Kas Daerah tidak mencukupi.', true);
        return;
      }
      const ok = await addOrgTreasury('pemkot', -amt);
      if (!ok) {
        showToast('Saldo Kas Daerah tidak mencukupi.', true);
        return;
      }
      const sel = disTarget.value;
      if (sel.startsWith('org:')) {
        const targetOrg = sel.slice(4);
        await addOrgTreasury(targetOrg, amt);
        showToast(`Anggaran ${formatRupiah(amt)} dicairkan ke ${ORG_CONFIG[targetOrg].name}!`);
      } else if (sel.startsWith('bank:')) {
        const targetPid = sel.slice(5);
        if (targetPid === myPlayerId) {
          rpState.bank += amt;
          saveRpState();
          updateRpHud(true);
          showToast(`Dana ${formatRupiah(amt)} masuk ke rekening bank Anda.`);
        } else if (fbApi && fbDb) {
          fbApi.push(fbApi.ref(fbDb, `admin_actions/${targetPid}`), {
            type: 'give_bank',
            amount: amt,
            by: `${rpState.rankTitle} (${rpState.playerName})`,
            createdAt: Date.now()
          }).catch(() => {});
          showToast(`Gaji/Bansos ${formatRupiah(amt)} ditransfer ke rekening bank warga!`);
        }
      }
      renderOrgModal();
    });
    finPanelSec.appendChild(disForm);

    // 3. Rekrut & Berhentikan Staf Keuangan + Kelola Akses Keuangan
    const canManageFinStaff = (rpState.orgId === 'bidang_keuangan' && rpState.rankLevel >= 2)
      || (rpState.orgId === 'pemkot' && rpState.rankLevel === 3)
      || isAdmin;
    if (canManageFinStaff) {
      const staffTitle = document.createElement('div');
      staffTitle.className = 'menu-effect';
      staffTitle.style.fontWeight = '700';
      staffTitle.style.color = '#86efac';
      staffTitle.style.marginTop = '10px';
      staffTitle.style.marginBottom = '6px';
      staffTitle.textContent = 'Rekrut & Kelola Staf Bidang Keuangan';
      finPanelSec.appendChild(staffTitle);

      const finStaff = allPlayers.filter((p) => p.orgId === 'bidang_keuangan' && Number(p.rankLevel || 0) >= 1);
      finStaff.forEach((m) => {
        const row = document.createElement('div');
        row.className = 'menu-row';
        const info = document.createElement('div');
        info.className = 'menu-info';
        const nm = document.createElement('div');
        nm.className = 'menu-name';
        nm.textContent = `${m.name || 'Staf Keuangan'}${m.id === myPlayerId ? ' (Anda)' : ''}`;
        const rk = document.createElement('div');
        rk.className = 'menu-effect';
        const hasAcc = Number(m.rankLevel || 0) >= 2 || Boolean(m.financeAccess);
        rk.textContent = `${m.rankTitle || 'Staf Keuangan'} · Akses Panel Keuangan: ${hasAcc ? 'Aktif' : 'Terbatas'}`;
        info.appendChild(nm);
        info.appendChild(rk);

        const acts = document.createElement('div');
        acts.className = 'menu-action';
        if (m.id !== myPlayerId && Number(m.rankLevel || 0) < 3) {
          if (Number(m.rankLevel || 0) === 1) {
            const accBtn = document.createElement('button');
            accBtn.type = 'button';
            accBtn.className = hasAcc ? 'btn-secondary' : 'btn-gold';
            accBtn.textContent = hasAcc ? 'Cabut Akses' : 'Beri Akses';
            accBtn.addEventListener('click', async () => {
              await sendFinanceAccessAssignment(m.id, !hasAcc);
              showToast(!hasAcc ? `${m.name} kini diberi akses Panel Keuangan.` : `Akses Panel Keuangan ${m.name} dicabut.`);
              renderOrgModal();
            });
            acts.appendChild(accBtn);
          }
          const fireBtn = document.createElement('button');
          fireBtn.type = 'button';
          fireBtn.className = 'btn-danger';
          fireBtn.textContent = 'Berhentikan';
          fireBtn.addEventListener('click', async () => {
            await sendOrgAssignment(m.id, 'warga', 0);
            showToast(`${m.name} diberhentikan dari Bidang Keuangan.`);
            renderOrgModal();
          });
          acts.appendChild(fireBtn);
        }
        row.appendChild(info);
        row.appendChild(acts);
        finPanelSec.appendChild(row);
      });

      const hireCandidates = allPlayers.filter((p) => p.id !== myPlayerId && p.orgId !== 'bidang_keuangan' && Number(p.rankLevel || 0) < 3);
      if (hireCandidates.length > 0) {
        const hireForm = document.createElement('form');
        hireForm.className = 'admin-inline-form';
        hireForm.style.marginTop = '8px';
        const hireSel = document.createElement('select');
        hireSel.className = 'admin-control-input';
        hireCandidates.forEach((c) => {
          const opt = document.createElement('option');
          opt.value = c.id;
          opt.textContent = `${c.name || 'Warga'} (${c.rankLevel >= 1 ? c.rankTitle : 'Warga Biasa'})`;
          hireSel.appendChild(opt);
        });
        const hireBtn = document.createElement('button');
        hireBtn.type = 'submit';
        hireBtn.className = 'btn-success';
        hireBtn.textContent = 'Angkat Staf Keuangan';
        hireForm.appendChild(hireSel);
        hireForm.appendChild(hireBtn);
        hireForm.addEventListener('submit', async (e) => {
          e.preventDefault();
          const tid = hireSel.value;
          if (!tid) return;
          const ok = await sendOrgAssignment(tid, 'bidang_keuangan', 1);
          if (ok) {
            const td = onlinePlayersMap.get(tid);
            showToast(`${td?.name || 'Warga'} resmi diangkat menjadi Staf Keuangan!`);
            renderOrgModal();
          } else {
            showToast('Gagal mengangkat Staf Keuangan (periksa koneksi Firebase).', true);
          }
        });
        finPanelSec.appendChild(hireForm);
      }
    }

    orgModalBodyEl.appendChild(finPanelSec);
  }

  if (isLeader) {
    // 1. Kelola Kas & Gaji Bonus Perusahaan
    const financeSec = document.createElement('div');
    financeSec.className = 'admin-section';
    financeSec.style.marginTop = '4px';

    const finTitle = document.createElement('div');
    finTitle.className = 'admin-section-title';
    finTitle.textContent = `Kas & Bonus ${myOrgCfg.name} (Kas: ${formatRupiah(myOrgData.treasury)} · Bonus Tugas: ${formatRupiah(myOrgData.salaryBonus)})`;
    financeSec.appendChild(finTitle);

    const depositForm = document.createElement('form');
    depositForm.className = 'admin-inline-form';
    const depInput = document.createElement('input');
    depInput.type = 'number';
    depInput.className = 'admin-control-input';
    depInput.min = '5000';
    depInput.max = '10000000';
    depInput.step = '5000';
    depInput.value = '50000';
    const depBtn = document.createElement('button');
    depBtn.type = 'submit';
    depBtn.className = 'btn-primary';
    depBtn.textContent = 'Setor Modal ke Kas';
    depositForm.appendChild(depInput);
    depositForm.appendChild(depBtn);
    depositForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const amt = Math.round(Number(depInput.value || 0));
      if (!Number.isFinite(amt) || amt < 1000 || amt > rpState.cash) {
        showToast('Nominal tidak valid atau uang tunai Anda tidak cukup.', true);
        return;
      }
      const ok = await addOrgTreasury(rpState.orgId, amt);
      if (!ok) {
        showToast('Gagal menyetor modal ke kas perusahaan.', true);
        return;
      }
      rpState.cash -= amt;
      saveRpState();
      updateRpHud(true);
      showToast(`Berhasil setor modal ${formatRupiah(amt)} ke ${myOrgCfg.name}!`);
      renderOrgModal();
    });
    financeSec.appendChild(depositForm);

    const bonusForm = document.createElement('form');
    bonusForm.className = 'admin-inline-form';
    bonusForm.style.marginTop = '8px';
    const bonusInput = document.createElement('input');
    bonusInput.type = 'number';
    bonusInput.className = 'admin-control-input';
    bonusInput.min = '1000';
    bonusInput.max = '1000000';
    bonusInput.step = '5000';
    bonusInput.value = '25000';
    const bonusBtn = document.createElement('button');
    bonusBtn.type = 'submit';
    bonusBtn.className = 'btn-gold';
    bonusBtn.textContent = 'Bagikan Bonus Anggota Online';
    bonusForm.appendChild(bonusInput);
    bonusForm.appendChild(bonusBtn);
    bonusForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const perMember = Math.round(Number(bonusInput.value || 0));
      const members = allPlayers.filter((p) => p.orgId === rpState.orgId && Number(p.rankLevel || 0) >= 1);
      if (!Number.isFinite(perMember) || perMember < 1000) {
        showToast('Masukkan nominal bonus minimal Rp 1.000.', true);
        return;
      }
      if (members.length === 0) {
        showToast('Tidak ada anggota online untuk menerima bonus.', true);
        return;
      }
      const totalCost = perMember * members.length;
      if (myOrgData.treasury < totalCost) {
        showToast(`Kas kurang! Butuh ${formatRupiah(totalCost)} untuk ${members.length} anggota.`, true);
        return;
      }
      const ok = await addOrgTreasury(rpState.orgId, -totalCost);
      if (!ok) {
        showToast('Kas perusahaan tidak mencukupi.', true);
        return;
      }
      members.forEach((m) => {
        if (m.id === myPlayerId) {
          rpState.cash += perMember;
          saveRpState();
          updateRpHud(true);
        } else if (fbApi && fbDb) {
          fbApi.push(fbApi.ref(fbDb, `admin_actions/${m.id}`), {
            type: 'give_money',
            amount: perMember,
            by: `${rpState.rankTitle} ${rpState.playerName}`,
            createdAt: Date.now()
          }).catch(() => {});
        }
      });
      showToast(`Bonus ${formatRupiah(perMember)} dibagikan ke ${members.length} anggota!`);
      renderOrgModal();
    });
    financeSec.appendChild(bonusForm);

    if (isTopBoss) {
      const salaryForm = document.createElement('form');
      salaryForm.className = 'admin-inline-form';
      salaryForm.style.marginTop = '8px';
      const salInput = document.createElement('input');
      salInput.type = 'number';
      salInput.className = 'admin-control-input';
      salInput.min = '0';
      salInput.max = '100000';
      salInput.step = '1000';
      salInput.value = String(myOrgData.salaryBonus || 0);
      const salBtn = document.createElement('button');
      salBtn.type = 'submit';
      salBtn.className = 'btn-secondary';
      salBtn.textContent = 'Atur Bonus Gaji / Tugas';
      salaryForm.appendChild(salInput);
      salaryForm.appendChild(salBtn);
      salaryForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const val = THREE.MathUtils.clamp(Math.round(Number(salInput.value || 0)), 0, 100000);
        myOrgData.salaryBonus = val;
        if (isOnlineConnected && fbApi && fbDb) {
          fbApi.update(fbApi.ref(fbDb, `organizations/${rpState.orgId}`), { salaryBonus: val }).catch(() => {});
        }
        showToast(`Bonus gaji per tugas diatur ke ${formatRupiah(val)}.`);
        renderOrgModal();
      });
      financeSec.appendChild(salaryForm);
    }
    orgModalBodyEl.appendChild(financeSec);

    // 2. Anggota Organisasi Saat Ini (Pecat / Promosi)
    const membersSec = document.createElement('div');
    membersSec.className = 'admin-section';
    const memTitle = document.createElement('div');
    memTitle.className = 'admin-section-title';
    memTitle.textContent = `Anggota ${myOrgCfg.name} Online`;
    membersSec.appendChild(memTitle);

    const orgMembers = allPlayers.filter((p) => p.orgId === rpState.orgId && Number(p.rankLevel || 0) >= 1);
    orgMembers.forEach((m) => {
      const row = document.createElement('div');
      row.className = 'menu-row';
      const info = document.createElement('div');
      info.className = 'menu-info';
      const nm = document.createElement('div');
      nm.className = 'menu-name';
      nm.textContent = `${m.name || 'Warga'}${m.id === myPlayerId ? ' (Anda)' : ''}`;
      const rk = document.createElement('div');
      rk.className = 'menu-effect';
      rk.textContent = `${m.rankTitle || getRankTitleForOrg(rpState.orgId, m.rankLevel)} · Rank ${m.rankLevel}`;
      info.appendChild(nm);
      info.appendChild(rk);

      const acts = document.createElement('div');
      acts.className = 'menu-action';
      if (m.id !== myPlayerId && Number(m.rankLevel || 0) < rpState.rankLevel) {
        if (isTopBoss && Number(m.rankLevel) === 1) {
          const promBtn = document.createElement('button');
          promBtn.type = 'button';
          promBtn.className = 'btn-primary';
          promBtn.textContent = 'Naikkan Rank 2';
          promBtn.addEventListener('click', () => {
            sendOrgAssignment(m.id, rpState.orgId, 2);
            showToast(`${m.name} diangkat menjadi ${getRankTitleForOrg(rpState.orgId, 2)}!`);
            renderOrgModal();
          });
          acts.appendChild(promBtn);
        }
        const fireBtn = document.createElement('button');
        fireBtn.type = 'button';
        fireBtn.className = 'btn-danger';
        fireBtn.textContent = 'Pecat';
        fireBtn.addEventListener('click', () => {
          sendOrgAssignment(m.id, 'warga', 0);
          showToast(`${m.name} diberhentikan dari ${myOrgCfg.name}.`);
          renderOrgModal();
        });
        acts.appendChild(fireBtn);
      } else {
        const tag = document.createElement('span');
        tag.className = 'player-job';
        tag.textContent = `Rank ${m.rankLevel}`;
        acts.appendChild(tag);
      }
      row.appendChild(info);
      row.appendChild(acts);
      membersSec.appendChild(row);
    });
    orgModalBodyEl.appendChild(membersSec);

    // 3. Rekrut Warga Online
    const recruitSec = document.createElement('div');
    recruitSec.className = 'admin-section';
    const recTitle = document.createElement('div');
    recTitle.className = 'admin-section-title';
    recTitle.textContent = 'Rekrut Warga Online';
    recruitSec.appendChild(recTitle);

    const candidates = allPlayers.filter((p) => p.id !== myPlayerId && p.orgId !== rpState.orgId && Number(p.rankLevel || 0) < 3);
    if (candidates.length === 0) {
      const emptyNote = document.createElement('div');
      emptyNote.className = 'menu-effect';
      emptyNote.textContent = 'Belum ada warga lain yang tersedia untuk direkrut saat ini.';
      recruitSec.appendChild(emptyNote);
    } else {
      candidates.forEach((c) => {
        const row = document.createElement('div');
        row.className = 'menu-row';
        const info = document.createElement('div');
        info.className = 'menu-info';
        const nm = document.createElement('div');
        nm.className = 'menu-name';
        nm.textContent = c.name || 'Warga';
        const sub = document.createElement('div');
        sub.className = 'menu-effect';
        sub.textContent = c.rankLevel >= 1 ? `Saat ini: ${c.rankTitle}` : 'Warga Biasa';
        info.appendChild(nm);
        info.appendChild(sub);

        const acts = document.createElement('div');
        acts.className = 'menu-action';
        const sendInvite = (lvl) => {
          if (!isOnlineConnected || !fbApi || !fbDb) {
            showToast('Rekrutmen membutuhkan koneksi Online Firebase.', true);
            return;
          }
          fbApi.push(fbApi.ref(fbDb, `admin_actions/${c.id}`), {
            type: 'org_invite',
            orgId: rpState.orgId,
            rankLevel: lvl,
            rankTitle: getRankTitleForOrg(rpState.orgId, lvl),
            by: `${rpState.rankTitle} ${rpState.playerName}`,
            createdAt: Date.now()
          }).then(() => {
            showToast(`Undangan Rank ${lvl} dikirim ke ${c.name}!`);
          }).catch(() => {
            showToast('Gagal mengirim undangan rekrutmen.', true);
          });
        };

        const r1Btn = document.createElement('button');
        r1Btn.type = 'button';
        r1Btn.className = 'btn-success';
        r1Btn.textContent = 'Rekrut (Rank 1)';
        r1Btn.addEventListener('click', () => sendInvite(1));
        acts.appendChild(r1Btn);

        if (isTopBoss) {
          const r2Btn = document.createElement('button');
          r2Btn.type = 'button';
          r2Btn.className = 'btn-primary';
          r2Btn.textContent = 'Manajer (Rank 2)';
          r2Btn.addEventListener('click', () => sendInvite(2));
          acts.appendChild(r2Btn);
        }

        row.appendChild(info);
        row.appendChild(acts);
        recruitSec.appendChild(row);
      });
    }
    orgModalBodyEl.appendChild(recruitSec);
  }

  // Daftar Instansi & Pimpinan Kota Priangan Baru (Selalu tampil untuk Warga Biasa & Ringkasan untuk Bos)
  const dirSec = document.createElement('div');
  dirSec.className = 'admin-section';
  if (!isLeader) dirSec.style.marginTop = '4px';
  const dirTitle = document.createElement('div');
  dirTitle.className = 'admin-section-title';
  dirTitle.textContent = 'Daftar Instansi & Pimpinan Kota Priangan Baru';
  dirSec.appendChild(dirTitle);

  ORG_LIST.forEach((oid) => {
    const cfg = ORG_CONFIG[oid];
    const oData = getOrgData(oid);
    const slotDef = SINGLE_SLOT_BY_ORG.get(oid);
    const occ = slotDef ? getSlotOccupancyInfo(slotDef.path) : null;
    const holders = occ ? occ.holders : [];
    const memberCount = allPlayers.filter((p) => p.orgId === oid && Number(p.rankLevel || 0) >= 1).length;

    const row = document.createElement('div');
    row.className = 'menu-row';
    const info = document.createElement('div');
    info.className = 'menu-info';
    const nm = document.createElement('div');
    nm.className = 'menu-name';
    nm.textContent = occ ? `${cfg.name} (Slot ${occ.used}/${occ.maxSlots})` : cfg.name;
    const meta = document.createElement('div');
    meta.className = 'menu-effect';
    const holderDesc = holders.length > 0
      ? holders.map((h) => {
        const onl = h.uid === myPlayerId || onlinePlayersMap.has(h.uid);
        return `${h.name} (${onl ? 'Online' : formatSlotLastSeenLabel(h.lastSeen)})`;
      }).join(', ')
      : 'Slot Kosong';
    meta.textContent = `Pemegang Slot: ${holderDesc} · ${memberCount} Online`;
    info.appendChild(nm);
    info.appendChild(meta);

    const right = document.createElement('div');
    right.className = 'menu-action';
    const kasEl = document.createElement('span');
    kasEl.className = 'menu-price';
    kasEl.textContent = `Kas ${formatRupiah(oData.treasury)}`;
    right.appendChild(kasEl);

    row.appendChild(info);
    row.appendChild(right);
    dirSec.appendChild(row);
  });
  orgModalBodyEl.appendChild(dirSec);
}


function openResignConfirmModal(onAfterResign = null) {
  if (!hasActiveEmployment()) {
    showToast('Saat ini Anda sudah berstatus Warga Sipil.', true);
    return;
  }
  pendingResignCallback = typeof onAfterResign === 'function' ? onAfterResign : null;
  const currLabel = getCurrentHeldJobLabel() || rpState.rankTitle || 'Pekerjaan Aktif';
  resignConfirmMsgEl.textContent = `Apakah Anda yakin ingin mengundurkan diri dari jabatan "${currLabel}"? Status Anda di database akan kembali menjadi Warga Sipil dan slot jabatan akan dibuka untuk warga lain.`;
  for (const k in keys) keys[k] = false;
  if (typeof resetTouchInputs === 'function') resetTouchInputs();
  resignConfirmModalEl.classList.add('is-open');
}

function closeResignConfirmModal() {
  pendingResignCallback = null;
  if (resignConfirmModalEl) resignConfirmModalEl.classList.remove('is-open');
}

// Panel Pemerintahan Kota / Balai Kota (Tombol E di Balai Kota)
function renderBalaiKotaModal() {
  const pemkot = getOrgData('pemkot');
  const progMeta = POLICY_PROGRAM_META[cityPolicyState.priorityProgram] || POLICY_PROGRAM_META.none;
  const secMeta = SECURITY_LEVEL_META[cityPolicyState.securityLevel] || SECURITY_LEVEL_META.normal;
  bkTreasuryTextEl.textContent = formatRupiah(getCityTreasuryBalance());
  bkTaxTextEl.textContent = `${cityPolicyState.salesTax}%`;
  if (bkProgramTextEl) {
    bkProgramTextEl.textContent = `${progMeta.shortName} · ${secMeta.shortLabel}`;
    bkProgramTextEl.style.color = cityPolicyState.securityLevel === 'darurat'
      ? '#fca5a5'
      : (cityPolicyState.securityLevel === 'siaga' ? '#fde047' : '#86efac');
  }

  if (bkTabsEl) {
    bkTabsEl.querySelectorAll('[data-bk-tab]').forEach((btn) => {
      const isAct = btn.dataset.bkTab === activeBalaikotaTab;
      btn.classList.toggle('is-active', isAct);
      btn.setAttribute('aria-selected', String(isAct));
    });
  }

  balaikotaModalBodyEl.innerHTML = '';

  if (activeBalaikotaTab === 'public') {
    renderPublicCityPolicyBoard(balaikotaModalBodyEl);
    return;
  }

  const canGovern = canGovernCityPolicy();
  const allPlayers = getOnlinePlayersListSnapshot();

  if (!canGovern) {
    const note = document.createElement('div');
    note.className = 'job-banner-note';
    const noteMsg = document.createElement('div');
    noteMsg.textContent = `Anda masuk sebagai ${rpState.rankTitle || 'Warga Sipil'}. Pengaturan kebijakan fiskal, program prioritas, ketertiban kota, dan pencairan BLT khusus Wali Kota Priangan Baru (Rank 3) atau Admin.`;
    const switchBtn = document.createElement('button');
    switchBtn.type = 'button';
    switchBtn.className = 'btn-primary';
    switchBtn.style.marginTop = '8px';
    switchBtn.textContent = '📋 Buka Tab Kebijakan Wali Kota Saat Ini';
    switchBtn.addEventListener('click', () => {
      activeBalaikotaTab = 'public';
      renderBalaiKotaModal();
    });
    note.append(noteMsg, switchBtn);
    balaikotaModalBodyEl.appendChild(note);

    const pubWrap = document.createElement('div');
    pubWrap.style.marginTop = '10px';
    renderPublicCityPolicyBoard(pubWrap);
    balaikotaModalBodyEl.appendChild(pubWrap);
    return;
  }

  const draftPolicy = { ...cityPolicyState };
  const previewTariffEl = document.createElement('div');
  const updateTariffPreview = () => {
    const basePrices = (SERVICE_TARIFF_META[draftPolicy.serviceTariff] || SERVICE_TARIFF_META.standar).prices;
    const simP = draftPolicy.priorityProgram === 'tertib' ? Math.round(basePrices.kartu_sim * 0.7) : basePrices.kartu_sim;
    const acaraP = basePrices.izin_keramaian;
    previewTariffEl.textContent = `Simulasi Tarif Dokumen: Kartu SIM ${formatRupiah(simP)}${draftPolicy.priorityProgram === 'tertib' ? ' (Diskon 30%)' : ''} · Izin Keramaian ${formatRupiah(acaraP)}`;
  };

  const makeSegSelector = (labelText, helperText, options, getVal, setVal) => {
    const block = document.createElement('div');
    block.style.marginTop = '10px';
    const lbl = document.createElement('div');
    lbl.className = 'menu-name';
    lbl.style.fontSize = '12.5px';
    lbl.textContent = labelText;
    const sub = document.createElement('div');
    sub.className = 'menu-effect';
    sub.textContent = helperText;
    const grid = document.createElement('div');
    grid.className = 'policy-seg-grid';
    const items = [];
    const refresh = () => {
      const cur = getVal();
      items.forEach(({ b, opt }) => {
        b.classList.remove('is-active', 'is-active-gold', 'is-active-green', 'is-active-red');
        if (opt.value === cur) {
          b.classList.add(opt.activeClass || 'is-active');
        }
      });
    };
    options.forEach((opt) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'policy-opt-btn';
      b.textContent = opt.label;
      b.addEventListener('click', () => {
        setVal(opt.value);
        refresh();
        updateTariffPreview();
      });
      items.push({ b, opt });
      grid.appendChild(b);
    });
    refresh();
    block.append(lbl, sub, grid);
    return block;
  };

  // Pilar 1: Kebijakan Fiskal & Anggaran (Keuangan Kota)
  const pilar1Sec = document.createElement('div');
  pilar1Sec.className = 'admin-section';
  pilar1Sec.style.marginTop = '4px';
  const p1Title = document.createElement('div');
  p1Title.className = 'admin-section-title';
  p1Title.textContent = '1. Pilar Kebijakan Fiskal & Anggaran (Keuangan Kota)';
  pilar1Sec.appendChild(p1Title);

  pilar1Sec.appendChild(makeSegSelector(
    'Tarif Pajak Transaksi & Belanja (salesTax)',
    'Otomatis memungut pajak belanja toko/warung dan menyetorkannya ke Kas Kota.',
    [
      { value: 0, label: '0% (Bebas Pajak)', activeClass: 'is-active-green' },
      { value: 5, label: '5% (Tarif Normal)', activeClass: 'is-active' },
      { value: 12, label: '12% (Pajak Darurat)', activeClass: 'is-active-red' }
    ],
    () => draftPolicy.salesTax,
    (v) => { draftPolicy.salesTax = v; }
  ));

  pilar1Sec.appendChild(makeSegSelector(
    'Alokasi Skala Gaji Pegawai Negeri (salaryScale)',
    'Mengatur gaji berkala seluruh pegawai dinas pemerintahan yang dibayar dari Kas Kota.',
    [
      { value: 0.7, label: '70% (Penghematan)', activeClass: 'is-active-gold' },
      { value: 1.0, label: '100% (Standar)', activeClass: 'is-active' },
      { value: 1.3, label: '130% (Tunjangan Penuh)', activeClass: 'is-active-green' }
    ],
    () => draftPolicy.salaryScale,
    (v) => { draftPolicy.salaryScale = v; }
  ));
  balaikotaModalBodyEl.appendChild(pilar1Sec);

  // Pilar 2: Program Prioritas Kota (Pilih 1 Aktif)
  const pilar2Sec = document.createElement('div');
  pilar2Sec.className = 'admin-section';
  const p2Title = document.createElement('div');
  p2Title.className = 'admin-section-title';
  p2Title.textContent = '2. Pilar Program Prioritas Kota (Pilih 1 Aktif)';
  pilar2Sec.appendChild(p2Title);

  const progGrid = document.createElement('div');
  progGrid.style.display = 'grid';
  progGrid.style.gridTemplateColumns = '1fr';
  progGrid.style.gap = '6px';
  const progCards = [];
  const refreshProgCards = () => {
    progCards.forEach(({ card, id }) => {
      card.classList.toggle('is-active', draftPolicy.priorityProgram === id);
    });
  };
  ['none', 'sehat', 'umkm', 'tertib', 'festival'].forEach((pid) => {
    const pm = POLICY_PROGRAM_META[pid];
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'policy-program-card';
    const t = document.createElement('div');
    t.className = 'policy-program-title';
    t.textContent = `${pm.badge} · ${pm.name}`;
    const d = document.createElement('div');
    d.className = 'policy-program-desc';
    d.textContent = pm.desc;
    card.append(t, d);
    card.addEventListener('click', () => {
      draftPolicy.priorityProgram = pid;
      refreshProgCards();
      updateTariffPreview();
    });
    progCards.push({ card, id: pid });
    progGrid.appendChild(card);
  });
  refreshProgCards();
  pilar2Sec.appendChild(progGrid);
  balaikotaModalBodyEl.appendChild(pilar2Sec);

  // Pilar 3: Ketertiban Kota & Standar Tarif Layanan Dinas
  const pilar3Sec = document.createElement('div');
  pilar3Sec.className = 'admin-section';
  const p3Title = document.createElement('div');
  p3Title.className = 'admin-section-title';
  p3Title.textContent = '3. Pilar Ketertiban & Standar Tarif Layanan Dinas';
  pilar3Sec.appendChild(p3Title);

  pilar3Sec.appendChild(makeSegSelector(
    'Level Keamanan & Ketertiban Kota (securityLevel)',
    'Siaga mengaktifkan razia KTP/SIM; Darurat mengaktifkan status siaga penuh aparat kota.',
    [
      { value: 'normal', label: 'Hijau (Normal)', activeClass: 'is-active-green' },
      { value: 'siaga', label: 'Kuning (Siaga Patroli)', activeClass: 'is-active-gold' },
      { value: 'darurat', label: 'Merah (Darurat Kota)', activeClass: 'is-active-red' }
    ],
    () => draftPolicy.securityLevel,
    (v) => { draftPolicy.securityLevel = v; }
  ));

  pilar3Sec.appendChild(makeSegSelector(
    'Standar Tarif Layanan Dokumen Resmi (serviceTariff)',
    'Mengunci harga resmi Kartu SIM & Izin Keramaian di seluruh petugas & loket.',
    [
      { value: 'murah', label: 'Tarif Murah / Sosial', activeClass: 'is-active-green' },
      { value: 'standar', label: 'Tarif Standar', activeClass: 'is-active' },
      { value: 'komersial', label: 'Tarif Komersial', activeClass: 'is-active-gold' }
    ],
    () => draftPolicy.serviceTariff,
    (v) => { draftPolicy.serviceTariff = v; }
  ));

  previewTariffEl.className = 'menu-effect';
  previewTariffEl.style.marginTop = '8px';
  previewTariffEl.style.color = '#fde68a';
  updateTariffPreview();
  pilar3Sec.appendChild(previewTariffEl);

  const commitBtn = document.createElement('button');
  commitBtn.type = 'button';
  commitBtn.className = 'btn-gold';
  commitBtn.style.width = '100%';
  commitBtn.style.marginTop = '10px';
  commitBtn.textContent = '🏛️ Terapkan & Siarkan Kebijakan Kota Priangan Baru';
  commitBtn.addEventListener('click', async () => {
    commitBtn.disabled = true;
    await commitCityPolicyUpdate(draftPolicy);
    commitBtn.disabled = false;
  });
  pilar3Sec.appendChild(commitBtn);
  balaikotaModalBodyEl.appendChild(pilar3Sec);

  // Pilar 4A: Eksekusi Bantuan Tunai Warga (BLT) dari Kas Kota
  const bltSec = document.createElement('div');
  bltSec.className = 'admin-section';
  const bltTitle = document.createElement('div');
  bltTitle.className = 'admin-section-title';
  bltTitle.textContent = '4. Bantuan Tunai Warga (BLT) dari Kas Kota';
  bltSec.appendChild(bltTitle);

  let selectedBltAmt = 25000;
  const bltSummaryEl = document.createElement('div');
  bltSummaryEl.className = 'menu-effect';
  bltSummaryEl.style.marginTop = '6px';
  const refreshBltSummary = () => {
    const cnt = Math.max(1, allPlayers.length);
    bltSummaryEl.textContent = `Target: ${cnt} warga online × ${formatRupiah(selectedBltAmt)} = Total ${formatRupiah(cnt * selectedBltAmt)} (Saldo Kas: ${formatRupiah(getCityTreasuryBalance())})`;
  };
  bltSec.appendChild(makeSegSelector(
    'Pilih Nominal BLT per Warga Online',
    'Dana langsung didebet dari Kas Kota (cityTreasury) dan dikirim ke seluruh warga yang online.',
    [
      { value: 10000, label: 'Rp 10.000 / warga', activeClass: 'is-active-green' },
      { value: 25000, label: 'Rp 25.000 / warga', activeClass: 'is-active' },
      { value: 50000, label: 'Rp 50.000 / warga', activeClass: 'is-active-gold' }
    ],
    () => selectedBltAmt,
    (v) => {
      selectedBltAmt = v;
      refreshBltSummary();
    }
  ));
  refreshBltSummary();
  bltSec.appendChild(bltSummaryEl);

  const bltDisburseBtn = document.createElement('button');
  bltDisburseBtn.type = 'button';
  bltDisburseBtn.className = 'btn-primary';
  bltDisburseBtn.style.width = '100%';
  bltDisburseBtn.style.marginTop = '8px';
  bltDisburseBtn.textContent = '💸 Cairkan Bantuan Tunai Warga (BLT)';
  bltDisburseBtn.addEventListener('click', async () => {
    bltDisburseBtn.disabled = true;
    await disburseCitizensBlt(selectedBltAmt);
    bltDisburseBtn.disabled = false;
  });
  bltSec.appendChild(bltDisburseBtn);
  balaikotaModalBodyEl.appendChild(bltSec);

  // 4B. Pencairan Dana Kas Daerah (APBD) ke Warga atau Instansi Spesifik
  const grantSec = document.createElement('div');
  grantSec.className = 'admin-section';
  const grantTitle = document.createElement('div');
  grantTitle.className = 'admin-section-title';
  grantTitle.textContent = 'Cairkan Dana Kas Daerah (Subsidi Instansi / Event)';
  grantSec.appendChild(grantTitle);

  const grantForm = document.createElement('form');
  grantForm.className = 'admin-inline-form';
  const grantTarget = document.createElement('select');
  grantTarget.className = 'admin-control-input';

  ORG_LIST.filter((oid) => oid !== 'pemkot').forEach((oid) => {
    const opt = document.createElement('option');
    opt.value = `org:${oid}`;
    opt.textContent = `Instansi: ${ORG_CONFIG[oid].name}`;
    grantTarget.appendChild(opt);
  });
  allPlayers.forEach((p) => {
    const opt = document.createElement('option');
    opt.value = `player:${p.id}`;
    opt.textContent = `Warga: ${p.name || 'Warga'}${p.id === myPlayerId ? ' (Anda)' : ''}`;
    grantTarget.appendChild(opt);
  });

  const grantAmt = document.createElement('input');
  grantAmt.type = 'number';
  grantAmt.className = 'admin-control-input';
  grantAmt.min = '5000';
  grantAmt.max = '5000000';
  grantAmt.step = '5000';
  grantAmt.value = '50000';
  const grantBtn = document.createElement('button');
  grantBtn.type = 'submit';
  grantBtn.className = 'btn-primary';
  grantBtn.textContent = 'Cairkan APBD';
  grantForm.appendChild(grantTarget);
  grantForm.appendChild(grantAmt);
  grantForm.appendChild(grantBtn);

  grantForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const amt = Math.round(Number(grantAmt.value || 0));
    if (!Number.isFinite(amt) || amt < 1000 || amt > getCityTreasuryBalance()) {
      showToast('Nominal tidak valid atau Kas Daerah tidak mencukupi.', true);
      return;
    }
    const ok = await addOrgTreasury('pemkot', -amt);
    if (!ok) {
      showToast('Saldo APBD tidak cukup untuk pencairan ini.', true);
      return;
    }

    const sel = grantTarget.value;
    if (sel.startsWith('org:')) {
      const targetOrg = sel.slice(4);
      await addOrgTreasury(targetOrg, amt);
      showToast(`Dana APBD ${formatRupiah(amt)} dicairkan ke ${ORG_CONFIG[targetOrg].name}!`);
    } else if (sel.startsWith('player:')) {
      const targetPid = sel.slice(7);
      if (targetPid === myPlayerId) {
        rpState.cash += amt;
        saveRpState();
        updateRpHud(true);
        showToast(`Dana APBD ${formatRupiah(amt)} diterima.`);
      } else if (fbApi && fbDb) {
        fbApi.push(fbApi.ref(fbDb, `admin_actions/${targetPid}`), {
          type: 'give_money',
          amount: amt,
          by: `Pemkot (${rpState.playerName})`,
          createdAt: Date.now()
        }).catch(() => {});
        showToast(`Dana APBD ${formatRupiah(amt)} dicairkan ke warga terpilih!`);
      }
    }
    renderBalaiKotaModal();
  });
  grantSec.appendChild(grantForm);
  balaikotaModalBodyEl.appendChild(grantSec);

  // 4B-BIS. Pemekaran Kawasan Perumahan Tanpa Batas (Biaya APBD Rp 100.000 per +2 Unit)
  const houseExpSec = document.createElement('div');
  houseExpSec.className = 'admin-section';
  const houseExpTitle = document.createElement('div');
  houseExpTitle.className = 'admin-section-title';
  houseExpTitle.textContent = '🏗️ Pemekaran Klaster Perumahan Tanpa Batas (Perumahan Griya Priangan)';
  houseExpSec.appendChild(houseExpTitle);

  const houseExpInfo = document.createElement('div');
  houseExpInfo.className = 'menu-effect';
  houseExpInfo.style.marginBottom = '8px';
  const totalH = getHousesSortedList().length;
  const freeH = countVacantHouses();
  houseExpInfo.textContent = `Total Unit Terbangun: ${totalH} Rumah · Tersedia: ${freeH} Unit · Pemekaran otomatis +4 unit aktif saat stok rumah habis (100% hasil penjualan masuk Kas Kota).`;
  houseExpSec.appendChild(houseExpInfo);

  const houseExpBtns = document.createElement('div');
  houseExpBtns.className = 'policy-seg-grid two-col';
  const bkExpandBtn = document.createElement('button');
  bkExpandBtn.type = 'button';
  bkExpandBtn.className = getCityTreasuryBalance() >= HOUSING_PAIR_BUILD_COST ? 'btn-gold' : 'btn-secondary';
  bkExpandBtn.disabled = getCityTreasuryBalance() < HOUSING_PAIR_BUILD_COST;
  bkExpandBtn.textContent = `🏗️ Mekarkan Kawasan Perumahan (+2 Unit Baru · ${formatRupiah(HOUSING_PAIR_BUILD_COST)})`;
  bkExpandBtn.addEventListener('click', async () => {
    bkExpandBtn.disabled = true;
    await expandHousingUnits(2, { mode: 'manual', freeForAdmin: false });
    bkExpandBtn.disabled = false;
  });
  const bkViewHousesBtn = document.createElement('button');
  bkViewHousesBtn.type = 'button';
  bkViewHousesBtn.className = 'btn-primary';
  bkViewHousesBtn.textContent = '🏠 Buka Daftar Semua Unit Rumah';
  bkViewHousesBtn.addEventListener('click', () => openModal('house'));
  houseExpBtns.append(bkExpandBtn, bkViewHousesBtn);
  houseExpSec.appendChild(houseExpBtns);
  balaikotaModalBodyEl.appendChild(houseExpSec);

  // 4C. Pelantikan Kepala Bidang Pemerintahan (4 Bidang Resmi termasuk Bidang Keuangan)
  const deptSec = document.createElement('div');
  deptSec.className = 'admin-section';
  const deptTitle = document.createElement('div');
  deptTitle.className = 'admin-section-title';
  deptTitle.textContent = 'Pelantikan Kepala Bidang Pemerintahan (4 Dinas Resmi)';
  deptSec.appendChild(deptTitle);

  const deptForm = document.createElement('form');
  deptForm.className = 'admin-inline-form';
  const deptPlayerSel = document.createElement('select');
  deptPlayerSel.className = 'admin-control-input';
  allPlayers.forEach((p) => {
    const opt = document.createElement('option');
    opt.value = p.id;
    opt.textContent = `${p.name || 'Warga'}${p.id === myPlayerId ? ' (Anda)' : ''} · ${p.rankTitle || 'Warga'}`;
    deptPlayerSel.appendChild(opt);
  });

  const deptRoleSel = document.createElement('select');
  deptRoleSel.className = 'admin-control-input';
  [
    { id: 'polres', label: 'Kepolisian / Polres (Slot 3)', rank: 2 },
    { id: 'ems', label: 'Dinas Kesehatan / EMS (Slot 3)', rank: 2 },
    { id: 'mekanik', label: 'Mekanik Bengkel Kota (Slot 3)', rank: 2 },
    { id: 'pemkot', label: 'Sekretaris Kota Pemkot', rank: 2 }
  ].forEach((d) => {
    const opt = document.createElement('option');
    opt.value = d.id;
    opt.dataset.rank = String(d.rank);
    opt.textContent = d.label;
    deptRoleSel.appendChild(opt);
  });

  const deptBtn = document.createElement('button');
  deptBtn.type = 'submit';
  deptBtn.className = 'btn-gold';
  deptBtn.textContent = 'Lantik Petugas Dinas';
  deptForm.appendChild(deptPlayerSel);
  deptForm.appendChild(deptRoleSel);
  deptForm.appendChild(deptBtn);
  deptForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const targetPid = deptPlayerSel.value || myPlayerId;
    const deptId = deptRoleSel.value;
    const selectedOpt = deptRoleSel.options[deptRoleSel.selectedIndex];
    const assignRank = Number(selectedOpt?.dataset?.rank || 2);
    if (!ORG_CONFIG[deptId]) return;
    const ok = await sendOrgAssignment(targetPid, deptId, assignRank);
    if (ok) {
      const td = targetPid === myPlayerId ? { name: rpState.playerName } : onlinePlayersMap.get(targetPid);
      showToast(`${td?.name || 'Warga'} dilantik menjadi ${getRankTitleForOrg(deptId, assignRank)}!`);
      renderBalaiKotaModal();
    }
  });
  deptSec.appendChild(deptForm);

  const approvalRow = document.createElement('div');
  approvalRow.className = 'menu-row';
  approvalRow.style.marginTop = '8px';
  const appInfo = document.createElement('div');
  appInfo.className = 'menu-info';
  const appNm = document.createElement('div');
  appNm.className = 'menu-name';
  appNm.textContent = 'Persetujuan Pencairan Kas Daerah (Bidang Keuangan)';
  const appSub = document.createElement('div');
  appSub.className = 'menu-effect';
  const isApproved = pemkot.financeDisburseApproved !== false;
  appSub.textContent = isApproved
    ? 'Aktif: Kepala Bidang Keuangan diizinkan mencairkan gaji/bansos dari Kas Daerah.'
    : 'Ditahan: Pencairan Kas Daerah oleh Bidang Keuangan sementara dinonaktifkan.';
  appInfo.appendChild(appNm);
  appInfo.appendChild(appSub);
  const appBtn = document.createElement('button');
  appBtn.type = 'button';
  appBtn.className = isApproved ? 'btn-primary' : 'btn-danger';
  appBtn.textContent = isApproved ? 'Izin: AKTIF' : 'Izin: DITAHAN';
  appBtn.addEventListener('click', () => {
    const nextApp = !isApproved;
    pemkot.financeDisburseApproved = nextApp;
    if (isOnlineConnected && fbApi && fbDb) {
      fbApi.update(fbApi.ref(fbDb, 'organizations/pemkot'), { financeDisburseApproved: nextApp }).catch(() => {});
    }
    showToast(nextApp
      ? 'Persetujuan pencairan Kas Daerah diaktifkan.'
      : 'Persetujuan pencairan Kas Daerah ditahan oleh Wali Kota.');
    renderBalaiKotaModal();
  });
  approvalRow.appendChild(appInfo);
  approvalRow.appendChild(appBtn);
  deptSec.appendChild(approvalRow);
  balaikotaModalBodyEl.appendChild(deptSec);

  // 5. Angkat / Turunkan Pangkat Anggota Pemkot
  const staffSec = document.createElement('div');
  staffSec.className = 'admin-section';
  const staffTitle = document.createElement('div');
  staffTitle.className = 'admin-section-title';
  staffTitle.textContent = 'Kelola Pangkat Anggota Pemkot Online';
  staffSec.appendChild(staffTitle);

  const pemkotStaff = allPlayers.filter((p) => p.orgId === 'pemkot' && p.id !== myPlayerId && Number(p.rankLevel || 0) < 3);
  if (pemkotStaff.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'menu-effect';
    empty.textContent = 'Belum ada staf Pemkot lain yang online. Rekrut anggota melalui menu Organisasi [O].';
    staffSec.appendChild(empty);
  } else {
    pemkotStaff.forEach((m) => {
      const row = document.createElement('div');
      row.className = 'menu-row';
      const info = document.createElement('div');
      info.className = 'menu-info';
      const nm = document.createElement('div');
      nm.className = 'menu-name';
      nm.textContent = m.name || 'Staf Pemkot';
      const rk = document.createElement('div');
      rk.className = 'menu-effect';
      rk.textContent = `${m.rankTitle || 'Staf'} (Rank ${m.rankLevel})`;
      info.appendChild(nm);
      info.appendChild(rk);

      const acts = document.createElement('div');
      acts.className = 'menu-action';
      const toggleRankBtn = document.createElement('button');
      toggleRankBtn.type = 'button';
      toggleRankBtn.className = 'btn-primary';
      const nextLvl = Number(m.rankLevel) >= 2 ? 1 : 2;
      toggleRankBtn.textContent = nextLvl === 2 ? 'Angkat Kadis' : 'Turunkan Staf';
      toggleRankBtn.addEventListener('click', () => {
        sendOrgAssignment(m.id, 'pemkot', nextLvl);
        showToast(`${m.name} kini menjabat sebagai ${getRankTitleForOrg('pemkot', nextLvl)}.`);
        renderBalaiKotaModal();
      });

      const kickBtn = document.createElement('button');
      kickBtn.type = 'button';
      kickBtn.className = 'btn-danger';
      kickBtn.textContent = 'Berhentikan';
      kickBtn.addEventListener('click', () => {
        sendOrgAssignment(m.id, 'warga', 0);
        showToast(`${m.name} diberhentikan dari Pemkot Priangan Baru.`);
        renderBalaiKotaModal();
      });

      acts.appendChild(toggleRankBtn);
      acts.appendChild(kickBtn);
      row.appendChild(info);
      row.appendChild(acts);
      staffSec.appendChild(row);
    });
  }
  balaikotaModalBodyEl.appendChild(staffSec);
}

// Fitur Panel Kontrol Admin (F2)
function teleportLocalPlayerTo(x, y, z, label) {
  if (isDriving) toggleScooterMount();
  player.root.position.set(x, y, z);
  velocityY = 0;
  isGrounded = y <= getGroundHeight(x, z, y) + 0.05;
  syncLocalPlayer(performance.now(), true);
  showToast(`Teleportasi ke ${label}`);
}

function renderAdminPanel() {
  if (!isAdmin) return;
  applyAdminUiState();

  // Update pilihan target Spawn Money, Beri Item & Tetapkan Pimpinan Kota / Bos
  const prevTarget = adminMoneyTargetEl.value || myPlayerId;
  const prevItemTarget = adminItemTargetEl ? (adminItemTargetEl.value || myPlayerId) : myPlayerId;
  const prevItemId = adminItemSelectEl && adminItemSelectEl.value ? adminItemSelectEl.value : INVENTORY_ITEMS_CATALOG[0].id;
  const prevLeaderTarget = adminLeaderTargetEl.value || myPlayerId;
  adminMoneyTargetEl.innerHTML = '';
  if (adminItemTargetEl) adminItemTargetEl.innerHTML = '';
  if (adminItemSelectEl) adminItemSelectEl.innerHTML = '';
  adminLeaderTargetEl.innerHTML = '';

  const selfOpt = document.createElement('option');
  selfOpt.value = myPlayerId;
  selfOpt.textContent = `${rpState.playerName} (Diri Sendiri · ${rpState.rankTitle})`;
  adminMoneyTargetEl.appendChild(selfOpt);
  if (adminItemTargetEl) adminItemTargetEl.appendChild(selfOpt.cloneNode(true));
  adminLeaderTargetEl.appendChild(selfOpt.cloneNode(true));

  onlinePlayersMap.forEach((pData, pid) => {
    if (pid === myPlayerId) return;
    const opt = document.createElement('option');
    opt.value = pid;
    const roleTag = Number(pData.rankLevel || 0) >= 1 && pData.rankTitle ? pData.rankTitle : (pData.job || 'Warga');
    opt.textContent = `${pData.name || 'Warga'} (${roleTag})`;
    adminMoneyTargetEl.appendChild(opt);
    if (adminItemTargetEl) adminItemTargetEl.appendChild(opt.cloneNode(true));
    adminLeaderTargetEl.appendChild(opt.cloneNode(true));
  });
  if ([...adminMoneyTargetEl.options].some((o) => o.value === prevTarget)) {
    adminMoneyTargetEl.value = prevTarget;
  }
  if (adminItemTargetEl && [...adminItemTargetEl.options].some((o) => o.value === prevItemTarget)) {
    adminItemTargetEl.value = prevItemTarget;
  }
  if (adminItemSelectEl) {
    INVENTORY_ITEMS_CATALOG.forEach((it) => {
      const iOpt = document.createElement('option');
      iOpt.value = it.id;
      iOpt.textContent = `${it.icon} ${it.name} (${it.category})`;
      adminItemSelectEl.appendChild(iOpt);
    });
    if ([...adminItemSelectEl.options].some((o) => o.value === prevItemId)) {
      adminItemSelectEl.value = prevItemId;
    }
  }
  if ([...adminLeaderTargetEl.options].some((o) => o.value === prevLeaderTarget)) {
    adminLeaderTargetEl.value = prevLeaderTarget;
  }

  // Update daftar Slot Jabatan & Usaha Terbatas Permanen (Single & Multi-Slot)
  if (adminSlotsListEl) {
    adminSlotsListEl.innerHTML = '';
    SINGLE_SLOT_DEFS.forEach((def) => {
      const occ = getSlotOccupancyInfo(def.path);
      const row = document.createElement('div');
      row.className = 'player-row';

      const info = document.createElement('div');
      info.className = 'menu-info';
      const titleEl = document.createElement('div');
      titleEl.className = 'menu-name';
      titleEl.textContent = `${def.title} (${occ.used}/${occ.maxSlots})`;

      const subEl = document.createElement('div');
      subEl.className = 'menu-effect';
      if (occ.holders.length > 0) {
        subEl.textContent = occ.holders.map((h) => {
          const isOnlineNow = h.uid === myPlayerId || onlinePlayersMap.has(h.uid);
          return `${h.name} [${isOnlineNow ? 'ONLINE' : formatSlotLastSeenLabel(h.lastSeen)}]`;
        }).join(' · ');
        subEl.style.color = '#86efac';
      } else {
        subEl.textContent = `Slot Kosong (0/${occ.maxSlots} · Tersedia)`;
      }
      info.appendChild(titleEl);
      info.appendChild(subEl);

      const acts = document.createElement('div');
      acts.className = 'menu-action';
      if (occ.holders.length > 0) {
        occ.holders.forEach((h) => {
          const clearBtn = document.createElement('button');
          clearBtn.type = 'button';
          clearBtn.className = 'btn-danger';
          clearBtn.textContent = occ.holders.length > 1 ? `Pecat ${h.name.slice(0, 12)}` : 'Kosongkan / Pecat';
          clearBtn.addEventListener('click', () => vacateSingleSlotByAdmin(def.path, h.uid));
          acts.appendChild(clearBtn);
        });
      } else {
        const availTag = document.createElement('span');
        availTag.className = 'player-job';
        availTag.textContent = 'Kosong';
        acts.appendChild(availTag);
      }

      row.appendChild(info);
      row.appendChild(acts);
      adminSlotsListEl.appendChild(row);
    });
  }

  // Update daftar kelola pemain online
  adminPlayerListEl.innerHTML = '';
  const entries = [];
  onlinePlayersMap.forEach((pData, pid) => entries.push({ id: pid, ...pData }));
  if (!onlinePlayersMap.has(myPlayerId)) {
    entries.unshift({
      id: myPlayerId,
      name: rpState.playerName,
      shirtColor: rpState.shirtColor,
      job: getLocalJobLabel(),
      orgId: rpState.orgId,
      rankLevel: rpState.rankLevel,
      activeJobId: rpState.activeJobId,
      isAdmin
    });
  }

  entries.forEach((p) => {
    const row = document.createElement('div');
    row.className = 'player-row';

    const left = document.createElement('div');
    left.className = 'player-id-wrap';
    const dot = document.createElement('span');
    dot.className = 'player-dot';
    dot.style.backgroundColor = /^#[0-9a-fA-F]{6}$/.test(p.shirtColor || '') ? p.shirtColor : '#1f5f8b';
    left.appendChild(dot);

    if (p.isAdmin) {
      const b = document.createElement('span');
      b.className = 'chat-admin-badge';
      b.textContent = 'ADMIN';
      left.appendChild(b);
    }

    const nameEl = document.createElement('span');
    nameEl.className = 'player-name';
    nameEl.textContent = `${p.name || 'Warga'}${p.id === myPlayerId ? ' (Anda)' : ''}`;
    left.appendChild(nameEl);

    const actions = document.createElement('div');
    actions.className = 'menu-action';

    const playerHasJob = (Number(p.rankLevel || 0) >= 1 && p.orgId && p.orgId !== 'warga') || Boolean(p.activeJobId);
    if (playerHasJob) {
      const resetJobBtn = document.createElement('button');
      resetJobBtn.type = 'button';
      resetJobBtn.className = 'btn-danger';
      resetJobBtn.textContent = 'Pecat Jabatan';
      resetJobBtn.addEventListener('click', async () => {
        await sendOrgAssignment(p.id, 'warga', 0, { clearJob: true, allowReplaceExisting: true });
        showToast(`Jabatan ${p.name || 'Warga'} telah di-reset ke Warga Sipil.`);
        renderAdminPanel();
      });
      actions.appendChild(resetJobBtn);
    }

    if (p.id !== myPlayerId) {
      const tpBtn = document.createElement('button');
      tpBtn.type = 'button';
      tpBtn.className = 'btn-secondary';
      tpBtn.textContent = 'Teleport';
      tpBtn.addEventListener('click', () => {
        const tx = Number.isFinite(p.x) ? p.x + 1.2 : 0;
        const ty = Number.isFinite(p.y) ? p.y : 0.14;
        const tz = Number.isFinite(p.z) ? p.z + 1.2 : 18.2;
        teleportLocalPlayerTo(tx, ty, tz, p.name || 'Pemain');
        closeModal();
      });

      const kickBtn = document.createElement('button');
      kickBtn.type = 'button';
      kickBtn.className = 'btn-danger';
      kickBtn.textContent = 'Kick';
      kickBtn.addEventListener('click', () => {
        if (!fbApi || !fbDb) return;
        fbApi.push(fbApi.ref(fbDb, `admin_actions/${p.id}`), {
          type: 'kick',
          by: rpState.playerName,
          createdAt: Date.now()
        }).catch(() => {});
        fbApi.remove(fbApi.ref(fbDb, `players/${p.id}`)).catch(() => {});
        onlinePlayersMap.delete(p.id);
        removeRemotePlayer(p.id);
        showToast(`${p.name || 'Warga'} telah di-kick dari server.`);
        renderAdminPanel();
      });

      actions.appendChild(tpBtn);
      actions.appendChild(kickBtn);
    } else {
      const youTag = document.createElement('span');
      youTag.className = 'player-job';
      youTag.textContent = p.job || 'Warga Sipil';
      actions.appendChild(youTag);
    }

    row.appendChild(left);
    row.appendChild(actions);
    adminPlayerListEl.appendChild(row);
  });

  if (adminHousingStatsTextEl) {
    const sortedH = getHousesSortedList();
    const vacantH = countVacantHouses();
    const latestH = sortedH[sortedH.length - 1];
    adminHousingStatsTextEl.textContent = `${sortedH.length} Total Unit (${vacantH} Tersedia · Terbaru: ${latestH ? latestH.zoneName : 'Griya Priangan'})`;
  }
}

const ADMIN_TELEPORTS = {
  alun: { x: 0, y: 0.16, z: 10.0, label: 'Pusat (Alun-Alun Priangan Baru)' },
  utara: { x: 0.0, y: 0.14, z: -33.0, label: 'Utara (Balai Kota, Polres, EMS & Bengkel)' },
  timur: { x: 75.0, y: 0.14, z: 0.0, label: 'Timur (Warung, Dealer, Gudang & Pengepul)' },
  selatan_barat: { x: -60.0, y: 0.14, z: 34.0, label: 'Selatan-Barat (Danau & Bukit Tambang)' },
  penadah: { x: -22.0, y: 0.14, z: 68.5, label: 'Gang Penadah (Chop Shop)' },
  balaikota: { x: 0.0, y: 0.14, z: -34.0, label: 'Balai Kota Priangan Baru' }
};


const playerListCloseBtn = document.getElementById('player-list-close-btn');
const portraitHintCloseBtn = document.getElementById('portrait-hint-close');

const touchJoyBaseEl = document.getElementById('touch-joystick-base');
const touchJoyKnobEl = document.getElementById('touch-joystick-knob');
const touchBtnInteract = document.getElementById('touch-btn-interact');
const touchBtnScooter = document.getElementById('touch-btn-scooter');
const touchBtnSprint = document.getElementById('touch-btn-sprint');
const touchBtnJump = document.getElementById('touch-btn-jump');
const touchJumpLabelEl = document.getElementById('touch-jump-label');

let joyPointerId = null;
let joyForward = 0; // -1 mundur .. +1 maju
let joyStrafe = 0;  // -1 kiri .. +1 kanan
let camDragPointerId = null;
let camLastX = 0;
let camLastY = 0;
let touchSprintActive = false;
let touchJumpHeld = false;

function updateOrientationClass() {
  document.body.classList.toggle('is-portrait', window.innerHeight > window.innerWidth);
}

function updateTouchButtonLabels() {
  if (isDriving) {
    touchBtnSprint.querySelector('span').textContent = touchSprintActive ? 'Gas ON' : 'Gas';
    touchJumpLabelEl.textContent = 'Rem';
  } else {
    touchBtnSprint.querySelector('span').textContent = touchSprintActive ? 'Lari ON' : 'Lari';
    touchJumpLabelEl.textContent = 'Lompat';
  }
}

function resetTouchInputs() {
  joyPointerId = null;
  joyForward = 0;
  joyStrafe = 0;
  camDragPointerId = null;
  touchJumpHeld = false;
  touchBtnJump.classList.remove('is-pressed');
  touchJoyKnobEl.style.transform = 'translate3d(0px, 0px, 0px)';
}

function applyTouchModeUI() {
  document.body.classList.toggle('is-touch-mode', isMobileTouchMode);
  if (qbtnTouchModeEl) {
    qbtnTouchModeEl.classList.toggle('is-active', isMobileTouchMode);
    qbtnTouchModeEl.textContent = isMobileTouchMode ? 'Mode HP: ON' : 'Mode HP';
    qbtnTouchModeEl.setAttribute('aria-pressed', String(isMobileTouchMode));
  }
  updateRendererPixelRatio();
  updateOrientationClass();
  updateTouchButtonLabels();
  updateInteriorExitHudButton();

  if (isMobileTouchMode) {
    if (document.pointerLockElement === canvas && document.exitPointerLock) {
      try { document.exitPointerLock(); } catch {}
    }
    if (pointerHintEl) pointerHintEl.classList.add('is-hidden');
    if (crosshairEl) crosshairEl.classList.remove('is-visible');
  } else {
    resetTouchInputs();
    touchSprintActive = false;
    if (touchBtnSprint) {
      touchBtnSprint.classList.remove('is-active');
      touchBtnSprint.setAttribute('aria-pressed', 'false');
    }
    if (pointerHintEl) pointerHintEl.classList.toggle('is-hidden', isPointerLocked || !hasEnteredGame || Boolean(activeModal) || isChatOpen);
    if (crosshairEl) crosshairEl.classList.toggle('is-visible', isPointerLocked && hasEnteredGame && !activeModal && !isChatOpen);
  }
}

function getFullscreenElement() {
  return document.fullscreenElement || document.webkitFullscreenElement || document.mozFullScreenElement || document.msFullscreenElement || null;
}

function lockLandscapeIfTouch() {
  if (!isMobileTouchMode && !isTouchHardware) return;
  try {
    if (screen.orientation && typeof screen.orientation.lock === 'function') {
      screen.orientation.lock('landscape').catch(() => {});
    }
  } catch {
    // Abaikan jika browser/perangkat tidak mendukung lock orientasi
  }
}

function updateFullscreenUI() {
  const isFs = Boolean(getFullscreenElement());
  if (qbtnFullscreenEl) {
    qbtnFullscreenEl.textContent = isFs ? '🗗 Keluar Fullscreen' : '⛶ Layar Penuh';
    qbtnFullscreenEl.classList.toggle('is-active', isFs);
    qbtnFullscreenEl.setAttribute('aria-pressed', String(isFs));
    qbtnFullscreenEl.title = isFs ? 'Keluar dari Layar Penuh' : 'Masuk Layar Penuh (Fullscreen)';
  }
  if (settingsFullscreenToggleBtn) {
    settingsFullscreenToggleBtn.textContent = isFs ? '🗗 Keluar' : '⛶ Fullscreen';
    settingsFullscreenToggleBtn.classList.toggle('is-on', isFs);
    settingsFullscreenToggleBtn.setAttribute('aria-pressed', String(isFs));
  }
}

function enterFullscreen() {
  try {
    if (!getFullscreenElement()) {
      const el = document.documentElement;
      const req =
        el.requestFullscreen ||
        el.webkitRequestFullscreen ||
        el.mozRequestFullScreen ||
        el.msRequestFullscreen;
      if (typeof req === 'function') {
        const res = req.call(el);
        if (res && typeof res.then === 'function') {
          res.then(() => {
            lockLandscapeIfTouch();
            updateFullscreenUI();
            syncViewportAndRendererSize();
          }).catch(() => {});
        }
      }
    }
  } catch {
    // Abaikan jika peramban membatasi fullscreen otomatis
  }
  lockLandscapeIfTouch();
  updateFullscreenUI();
}

function exitFullscreen() {
  try {
    const exitFn =
      document.exitFullscreen ||
      document.webkitExitFullscreen ||
      document.mozCancelFullScreen ||
      document.msExitFullscreen;
    if (typeof exitFn === 'function') {
      const res = exitFn.call(document);
      if (res && typeof res.catch === 'function') res.catch(() => {});
    }
  } catch {
    // Abaikan
  }
}

function toggleFullscreen() {
  if (getFullscreenElement()) {
    exitFullscreen();
  } else {
    enterFullscreen();
  }
}

function toggleHudVisibility(forceState = null) {
  isHudHidden = forceState === null ? !isHudHidden : Boolean(forceState);
  document.body.classList.toggle('is-hud-hidden', isHudHidden);
  qbtnHideHudEl.classList.toggle('is-active', isHudHidden);
  const labelEl = qbtnHideHudEl.querySelector('.qbtn-label');
  if (labelEl) {
    labelEl.textContent = isHudHidden ? 'Tampilkan HUD' : 'Sembunyi HUD';
  }
}

const settingsAmbientToggleBtn = document.getElementById('settings-ambient-toggle');

function renderSettingsModal() {
  document.querySelectorAll('#settings-quality-group [data-quality]').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.quality === gameSettings.quality);
  });
  settingsFpsToggleBtn.classList.toggle('is-on', gameSettings.showFps);
  settingsFpsToggleBtn.textContent = gameSettings.showFps ? 'ON' : 'OFF';
  settingsFpsToggleBtn.setAttribute('aria-pressed', String(gameSettings.showFps));

  settingsNametagToggleBtn.classList.toggle('is-on', gameSettings.showNametags);
  settingsNametagToggleBtn.textContent = gameSettings.showNametags ? 'ON' : 'OFF';
  settingsNametagToggleBtn.setAttribute('aria-pressed', String(gameSettings.showNametags));

  if (settingsAmbientToggleBtn) {
    const ambOn = gameSettings.ambientAudio !== false;
    settingsAmbientToggleBtn.classList.toggle('is-on', ambOn);
    settingsAmbientToggleBtn.textContent = ambOn ? 'ON' : 'OFF';
    settingsAmbientToggleBtn.setAttribute('aria-pressed', String(ambOn));
  }

  updateFullscreenUI();

  settingsSensRangeEl.value = String(gameSettings.sensitivity);
  settingsSensValEl.textContent = `${gameSettings.sensitivity.toFixed(1)}x`;

  document.querySelectorAll('#settings-touch-group [data-touch-mode]').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.touchMode === gameSettings.touchMode);
  });
  document.querySelectorAll('#settings-cam-group [data-cam-pos]').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.camPos === gameSettings.cameraPos);
  });

  const emailLabel = loggedInAccountMeta?.email && loggedInAccountMeta.email !== '-'
    ? `${loggedInAccountMeta.email} (${loggedInAccountMeta.provider})`
    : rpState.playerName;
  settingsAccEmailEl.textContent = emailLabel;
  settingsAccUidEl.textContent = myPlayerId || '-';
  const heldJob = getCurrentHeldJobLabel();
  settingsAccRoleEl.textContent = `${isAdmin ? '[ADMIN] ' : ''}${heldJob || 'Warga Sipil'}`;
  if (settingsResignBtn) {
    const isEmployed = hasActiveEmployment();
    settingsResignBtn.disabled = !isEmployed;
    settingsResignBtn.style.display = isEmployed ? 'inline-flex' : 'none';
  }
  if (settingsPolicyBoardEl) {
    renderPublicCityPolicyBoard(settingsPolicyBoardEl);
  }
}

function applyGameSettings() {
  const preset = QUALITY_PRESETS[gameSettings.quality] || QUALITY_PRESETS.medium;
  updateRendererPixelRatio();
  if (scene.fog) {
    scene.fog.near = preset.fogNear;
    scene.fog.far = preset.fogFar;
  }
  activeChunkCullRadiusSq = preset.cullRadius * preset.cullRadius;

  fpsCounterEl.classList.toggle('is-visible', gameSettings.showFps);

  remotePlayers.forEach((entry) => {
    if (entry.tagSprite) entry.tagSprite.visible = gameSettings.showNametags;
  });

  const nextTouch = resolveTouchModeFromSetting();
  if (nextTouch !== isMobileTouchMode) {
    isMobileTouchMode = nextTouch;
  }
  applyTouchModeUI();
  saveGameSettings();
  if (activeModal === 'settings') renderSettingsModal();
}

let isHudMenuOpen = false;
function setHudMenuOpen(nextOpen) {
  isHudMenuOpen = Boolean(nextOpen);
  document.body.classList.toggle('is-menu-open', isHudMenuOpen);
  if (hudMenuToggleEl) {
    hudMenuToggleEl.setAttribute('aria-expanded', String(isHudMenuOpen));
  }
}

function closeHudMenuDrawer() {
  if (isHudMenuOpen) setHudMenuOpen(false);
}

function updateJoystickFromClientPoint(clientX, clientY) {
  const rect = touchJoyBaseEl.getBoundingClientRect();
  const cx = rect.left + rect.width * 0.5;
  const cy = rect.top + rect.height * 0.5;
  const maxRadius = rect.width * 0.38;
  let dx = clientX - cx;
  let dy = clientY - cy;
  const dist = Math.hypot(dx, dy);
  if (dist > maxRadius && dist > 0) {
    const scale = maxRadius / dist;
    dx *= scale;
    dy *= scale;
  }
  touchJoyKnobEl.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0px)`;
  const normX = dx / maxRadius;
  const normY = -dy / maxRadius;
  const deadzone = 0.14;
  joyStrafe = Math.abs(normX) < deadzone ? 0 : normX;
  joyForward = Math.abs(normY) < deadzone ? 0 : normY;
}

function handlePointerEnd(e) {
  if (e.pointerId === joyPointerId) {
    joyPointerId = null;
    joyForward = 0;
    joyStrafe = 0;
    touchJoyKnobEl.style.transform = 'translate3d(0px, 0px, 0px)';
  }
  if (e.pointerId === camDragPointerId) {
    camDragPointerId = null;
  }
}

function releaseTouchJump(e) {
  if (e) e.stopPropagation();
  touchJumpHeld = false;
  touchBtnJump.classList.remove('is-pressed');
}


function initVoiceAndUi() {
  if (crimeAlertNavBtn) {
    crimeAlertNavBtn.addEventListener('click', () => {
      if (!lastCrimeAlertCoords) return;
      navGuide = {
        x: lastCrimeAlertCoords.x,
        z: lastCrimeAlertCoords.z,
        label: `TKP: ${lastCrimeAlertCoords.desc}`,
        colorHex: 0xef4444
      };
      showToast(`GPS Polres diarahkan ke TKP (${lastCrimeAlertCoords.desc})!`);
    });
  }

  if (navCancelBtn) navCancelBtn.addEventListener('click', () => {
    activeMission = null;
    navGuide = null;
    if (activeWaypointGroup) activeWaypointGroup.visible = false;
    if (playerWaypointArrow) playerWaypointArrow.visible = false;
    if (navBannerEl) navBannerEl.classList.remove('is-visible');
    showToast('Navigasi / misi dibatalkan.');
  });

  if (tataRuangBadgePanelBtn) tataRuangBadgePanelBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!activeModal) openModal('tata_ruang');
  });
  if (trToggleModeBtn) trToggleModeBtn.addEventListener('click', () => {
    if (!canUseTataRuang()) return;
    isTataRuangMode = !isTataRuangMode;
    applyTataRuangUiState();
    renderTataRuangModal();
    showToast(isTataRuangMode
      ? 'Mode Tata Ruang AKTIF! Dekati kavling dan tekan [E] untuk membangun.'
      : 'Mode Tata Ruang dimatikan.');
    if (isTataRuangMode) closeModal();
  });
  if (trExpandHousingBtn) trExpandHousingBtn.addEventListener('click', () => expandCityBlock());
  if (trTpHousingBtn) trTpHousingBtn.addEventListener('click', () => {
    const targetX = 112 + (cityConfig.totalHousingBlocks - 1) * 64 + 8;
    closeModal();
    teleportLocalPlayerTo(targetX, 0.14, 42.5, `Perumahan Blok ${getHousingBlockLabel(cityConfig.totalHousingBlocks - 1)}`);
  });

  if (newbieGuideCloseBtn) {
    newbieGuideCloseBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      dismissNewbieGuide();
    });
  }
  if (qbtnGuideEl) {
    qbtnGuideEl.addEventListener('click', (e) => {
      e.stopPropagation();
      isNewbieGuideOpen = !isNewbieGuideOpen;
      updateNewbieGuideUI(true);
    });
  }
  
  if (fashionTabRowEl) fashionTabRowEl.querySelectorAll('[data-fashion-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      fashionActiveTab = btn.dataset.fashionTab;
      if (fashionActiveTab === 'bottoms') fashionColorTarget = 'bottom';
      else if (fashionActiveTab === 'hair' && rpState.gender === 'female') fashionColorTarget = 'hijab';
      else if (fashionActiveTab === 'tops') fashionColorTarget = 'top';
      renderFashionModal();
    });
  });
  
  if (fashionColorTargetRowEl) fashionColorTargetRowEl.querySelectorAll('[data-color-target]').forEach((btn) => {
    btn.addEventListener('click', () => {
      fashionColorTarget = btn.dataset.colorTarget;
      renderFashionModal();
    });
  });
  
  if (fashionResetPreviewBtn) fashionResetPreviewBtn.addEventListener('click', () => {
    resetFashionPreviewToCurrent();
    renderFashionModal();
    showToast('Preview dikembalikan ke pakaian yang sedang dipakai.');
  });
  
  if (wardrobeTabRowEl) wardrobeTabRowEl.querySelectorAll('[data-wardrobe-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      wardrobeActiveTab = btn.dataset.wardrobeTab;
      if (wardrobeActiveTab === 'bottoms') wardrobeColorTarget = 'bottom';
      else if (wardrobeActiveTab === 'hair' && rpState.gender === 'female') wardrobeColorTarget = 'hijab';
      else if (wardrobeActiveTab === 'tops') wardrobeColorTarget = 'top';
      renderWardrobeModal();
    });
  });
  
  if (wardrobeColorTargetRowEl) wardrobeColorTargetRowEl.querySelectorAll('[data-color-target]').forEach((btn) => {
    btn.addEventListener('click', () => {
      wardrobeColorTarget = btn.dataset.colorTarget;
      renderWardrobeModal();
    });
  });

  if (pengepulSellAllBtn) {
    pengepulSellAllBtn.addEventListener('click', () => {
      rpState.inventory = normalizeInventoryArray(rpState.inventory);
      const harvestItems = rpState.inventory.filter((entry) => {
        const def = INVENTORY_ITEM_MAP.get(entry.id);
        return def && Number(def.sellPrice || 0) > 0;
      });
      if (harvestItems.length === 0) return;
      let totalPayout = 0;
      let totalCount = 0;
      harvestItems.forEach((entry) => {
        const def = INVENTORY_ITEM_MAP.get(entry.id);
        totalCount += Number(entry.qty || 0);
        totalPayout += Number(entry.qty || 0) * Number(def?.sellPrice || 0);
        removeItemFromInventory(entry.id, 'all');
      });
      if (totalPayout > 0) {
        awardJobEarnings(totalPayout, `Pengepul membeli ${totalCount} hasil ikan & tambang`);
      }
      renderPengepulModal();
    });
  }

  if (policeBtnKtpEl) policeBtnKtpEl.addEventListener('click', () => {
    if (!activePoliceTargetUid) return;
    const t = activePoliceTargetUid === myPlayerId ? buildLocalSyncPayload() : onlinePlayersMap.get(activePoliceTargetUid);
    if (!t) return;
    const orgName = ORG_CONFIG[t.orgId]?.name || 'Warga Kota Priangan Baru';
    const cuffed = Number(t.cuffedUntil || 0) > Date.now();
    const downed = Boolean(t.isDowned) || Number(t.hp ?? 100) <= 0;
    if (ktpNameEl) ktpNameEl.textContent = t.name || 'Warga';
    if (ktpUidEl) ktpUidEl.textContent = activePoliceTargetUid.slice(0, 14);
    if (ktpOrgEl) ktpOrgEl.textContent = t.rankLevel >= 1 ? `${t.rankTitle || 'Staf'} (${orgName})` : 'Warga Sipil';
    if (ktpJobEl) ktpJobEl.textContent = `${t.job || 'Warga'}${t.onDuty ? ' [ON DUTY]' : ''}`;
    if (ktpPaguyubanEl) {
      ktpPaguyubanEl.textContent = t.paguyubanName ? `🤝 ${t.paguyubanName}` : 'Belum Bergabung';
    }
    if (ktpPublicRepEl) ktpPublicRepEl.textContent = String(Math.max(0, Math.round(Number(t.publicRep || 0))));
    if (ktpStreetRepEl) ktpStreetRepEl.textContent = String(Math.max(0, Math.round(Number(t.streetRep || 0))));
    if (ktpSimEl) {
      ktpSimEl.textContent = t.hasSim ? '✅ Punya Kartu SIM Resmi' : '❌ Tidak Punya SIM';
      ktpSimEl.style.color = t.hasSim ? '#86efac' : '#fca5a5';
    }
    if (ktpStatusEl) ktpStatusEl.textContent = cuffed ? 'Diborgol Petugas' : (downed ? 'Kritis / Pingsan' : 'Normal / Tertib');
    if (policeRpKtpBoxEl) policeRpKtpBoxEl.style.display = 'grid';
    showToast(`Identitas KTP & SIM ${t.name || 'Warga'} berhasil diperiksa.`);
  });
  
  if (policeBtnFineEl) policeBtnFineEl.addEventListener('click', () => {
    if (!activePoliceTargetUid || !fbApi || !fbDb) return;
    if (Date.now() < (policeActionCooldowns[activePoliceTargetUid] || 0)) return;
    const t = onlinePlayersMap.get(activePoliceTargetUid);
    if (!t) return;
    const fineAmt = Math.round(15000 * getAppliedFineMultiplier());
    policeActionCooldowns[activePoliceTargetUid] = Date.now() + POLICE_COOLDOWN_MS;
    fbApi.push(fbApi.ref(fbDb, `admin_actions/${activePoliceTargetUid}`), {
      type: 'fine',
      amount: fineAmt,
      by: `${rpState.rankTitle || 'Petugas'} (${rpState.playerName})`,
      createdAt: Date.now()
    }).catch(() => {});
    addOrgTreasury('pemkot', fineAmt);
    awardJobEarnings(5000, `Tilang ${formatRupiah(fineAmt)} kepada ${t.name || 'Warga'} masuk Kas Kota`);
    renderPoliceRpModal();
  });
  
  if (policeBtnNoSimFineEl) {
    policeBtnNoSimFineEl.addEventListener('click', () => {
      if (!activePoliceTargetUid || !fbApi || !fbDb) return;
      if (cityPolicyState.securityLevel !== 'siaga' && cityPolicyState.securityLevel !== 'darurat') {
        showToast('Denda administratif tanpa SIM aktif saat Status Siaga Patroli atau Darurat Kota.', true);
        return;
      }
      if (Date.now() < (policeActionCooldowns[activePoliceTargetUid] || 0)) return;
      const t = onlinePlayersMap.get(activePoliceTargetUid);
      if (!t || t.hasSim) {
        showToast('Warga sudah memiliki Kartu SIM resmi.', true);
        return;
      }
      const noSimFineAmt = Math.round(25000 * getAppliedFineMultiplier());
      policeActionCooldowns[activePoliceTargetUid] = Date.now() + POLICE_COOLDOWN_MS;
      fbApi.push(fbApi.ref(fbDb, `admin_actions/${activePoliceTargetUid}`), {
        type: 'fine',
        amount: noSimFineAmt,
        by: `Razia SIM · ${rpState.rankTitle || 'Petugas'} (${rpState.playerName})`,
        createdAt: Date.now()
      }).catch(() => {});
      addOrgTreasury('pemkot', noSimFineAmt);
      awardJobEarnings(7500, `Denda Tanpa SIM ${formatRupiah(noSimFineAmt)} ke ${t.name || 'Warga'} masuk Kas Kota`);
      renderPoliceRpModal();
    });
  }
  
  if (policeBtnCuffEl) policeBtnCuffEl.addEventListener('click', () => {
    if (!activePoliceTargetUid || !fbApi || !fbDb) return;
    if (Date.now() < (policeActionCooldowns[activePoliceTargetUid] || 0)) return;
    const t = onlinePlayersMap.get(activePoliceTargetUid);
    if (!t) return;
    policeActionCooldowns[activePoliceTargetUid] = Date.now() + POLICE_COOLDOWN_MS;
    fbApi.push(fbApi.ref(fbDb, `admin_actions/${activePoliceTargetUid}`), {
      type: 'cuff',
      durationMs: 30000,
      by: `${rpState.rankTitle || 'Petugas'} (${rpState.playerName})`,
      createdAt: Date.now()
    }).catch(() => {});
    showToast(`${t.name || 'Warga'} diborgol selama 30 detik!`);
    renderPoliceRpModal();
  });

  renderShopMenu();
  updateRpHud(true);

  if (invUseBtn) invUseBtn.addEventListener('click', () => {
    if (!selectedInventoryItemId) return;
    const entry = rpState.inventory.find((it) => it.id === selectedInventoryItemId);
    if (!entry) return;
    const def = INVENTORY_ITEM_MAP.get(entry.id);
    const actionPhrase = def?.rpAction || `menggunakan ${entry.name}`;
    const bubbleText = `* ${actionPhrase} *`;
  
    if (def && Number.isFinite(def.repairVehicleDelta)) {
      const distSqScooter = (player?.root && scooter?.root)
        ? (Math.pow(player.root.position.x - scooter.root.position.x, 2) + Math.pow(player.root.position.z - scooter.root.position.z, 2))
        : Infinity;
      if (!isDriving && distSqScooter > 5.0 * 5.0) {
        showToast('Dekati Motor Matic Anda (< 5 meter) untuk menggunakan Ban Cadangan / Oli Mesin.', true);
        return;
      }
      rpState.scooterCondition = THREE.MathUtils.clamp(rpState.scooterCondition + Number(def.repairVehicleDelta || 0), 0, 100);
      syncLocalPlayer(performance.now(), true);
    }
  
    if (!def?.permanent) {
      removeItemFromInventory(entry.id, 1);
    }
    if (def && (Number.isFinite(def.hpDelta) || Number.isFinite(def.hungerDelta) || Number.isFinite(def.thirstDelta) || Number.isFinite(def.staminaDelta))) {
      if (Number.isFinite(def.hpDelta)) {
        rpState.hp = THREE.MathUtils.clamp(rpState.hp + Number(def.hpDelta || 0), 1, 100);
        if (rpState.isDowned && Number(def.hpDelta) >= 40) {
          rpState.isDowned = false;
          downedElapsedSec = 0;
          syncLocalPlayer(performance.now(), true);
        }
      }
      if (Number.isFinite(def.hungerDelta)) {
        rpState.hunger = THREE.MathUtils.clamp(rpState.hunger + Number(def.hungerDelta || 0), 0, 100);
      }
      if (Number.isFinite(def.thirstDelta)) {
        rpState.thirst = THREE.MathUtils.clamp(rpState.thirst + Number(def.thirstDelta || 0), 0, 100);
      }
      if (Number.isFinite(def.staminaDelta)) {
        rpState.stamina = THREE.MathUtils.clamp((rpState.stamina ?? 100) + Number(def.staminaDelta || 0), 0, 100);
      }
      saveRpState(true);
      updateRpHud(true);
    } else if (def && Number.isFinite(def.repairVehicleDelta)) {
      saveRpState(true);
      updateRpHud(true);
    }
    showLocalRpEmote(bubbleText, 3800);
    sendRpChatMessage(`/me ${actionPhrase.charAt(0).toLowerCase()}${actionPhrase.slice(1)}`);
    showToast(`${entry.icon} ${actionPhrase}`);
    isDropConfirmOpen = false;
    renderInventoryModal();
  });
  
  if (invGiveBtn) invGiveBtn.addEventListener('click', () => {
    if (!selectedInventoryItemId) return;
    const entry = rpState.inventory.find((it) => it.id === selectedInventoryItemId);
    if (!entry) return;
    const nearest = getNearestOtherPlayerForGift(4.0);
    if (!nearest) {
      showToast('Tidak ada warga lain dalam jarak < 4 meter di dekat Anda.', true);
      return;
    }
    if (!isOnlineConnected || !fbApi || !fbDb) {
      showToast('Fitur kirim item ke warga memerlukan koneksi Online Firebase.', true);
      return;
    }
    if (!removeItemFromInventory(entry.id, 1)) return;
  
    fbApi.push(fbApi.ref(fbDb, `admin_actions/${nearest.id}`), {
      type: 'give_item',
      itemId: entry.id,
      qty: 1,
      by: rpState.playerName,
      createdAt: Date.now()
    }).catch(() => {});
  
    const giverAction = `memberikan 1x ${entry.name} ke ${nearest.name}`;
    showLocalRpEmote(`* Memberikan ${entry.name} *`, 3200);
    sendRpChatMessage(`/me ${giverAction}`);
    showToast(`Anda memberikan 1x ${entry.icon} ${entry.name} kepada ${nearest.name}!`);
    isDropConfirmOpen = false;
    renderInventoryModal();
  });
  
  if (invDropBtn) invDropBtn.addEventListener('click', () => {
    if (!selectedInventoryItemId) return;
    isDropConfirmOpen = !isDropConfirmOpen;
    renderInventoryModal();
  });
  
  if (invDropOneBtn) invDropOneBtn.addEventListener('click', () => {
    if (!selectedInventoryItemId) return;
    const entry = rpState.inventory.find((it) => it.id === selectedInventoryItemId);
    if (!entry) return;
    removeItemFromInventory(entry.id, 1);
    isDropConfirmOpen = false;
    showToast(`Membuang 1x ${entry.icon} ${entry.name} dari Tas Warga.`);
    renderInventoryModal();
  });
  
  if (invDropAllBtn) invDropAllBtn.addEventListener('click', () => {
    if (!selectedInventoryItemId) return;
    const entry = rpState.inventory.find((it) => it.id === selectedInventoryItemId);
    if (!entry) return;
    removeItemFromInventory(entry.id, 'all');
    isDropConfirmOpen = false;
    showToast(`Membuang seluruh stok ${entry.icon} ${entry.name} dari Tas Warga.`);
    renderInventoryModal();
  });
  
  if (invDropCancelBtn) invDropCancelBtn.addEventListener('click', () => {
    isDropConfirmOpen = false;
    renderInventoryModal();
  });
  
  if (shopCloseBtn) shopCloseBtn.addEventListener('click', closeModal);
  if (inventoryCloseBtn) inventoryCloseBtn.addEventListener('click', closeModal);
  if (warungCloseBtn) warungCloseBtn.addEventListener('click', closeModal);
  if (jobMenuCloseBtn) jobMenuCloseBtn.addEventListener('click', closeModal);
  if (selfServiceCloseBtn) selfServiceCloseBtn.addEventListener('click', closeModal);
  if (atmCloseBtn) atmCloseBtn.addEventListener('click', closeModal);
  if (policeRpCloseBtn) policeRpCloseBtn.addEventListener('click', closeModal);
  if (jobCenterCloseBtn) jobCenterCloseBtn.addEventListener('click', closeModal);
  if (pengepulCloseBtn) pengepulCloseBtn.addEventListener('click', closeModal);
  if (vehicleCloseBtn) vehicleCloseBtn.addEventListener('click', closeModal);
  if (houseCloseBtn) houseCloseBtn.addEventListener('click', closeModal);
  if (transferCloseBtn) transferCloseBtn.addEventListener('click', closeModal);
  if (atmOpenTransferBtn) {
    atmOpenTransferBtn.addEventListener('click', () => {
      openModal('transfer', { mode: 'online' });
    });
  }
  if (playerListTransferBtn) {
    playerListTransferBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      isTabOpen = false;
      if (playerListOverlayEl) playerListOverlayEl.classList.remove('is-open');
      openModal('transfer', { mode: 'online' });
    });
  }
  if (gpsCloseBtn) gpsCloseBtn.addEventListener('click', closeModal);
  if (publicInfoCloseBtn) publicInfoCloseBtn.addEventListener('click', closeModal);
  if (gpsCancelActiveBtn) {
    gpsCancelActiveBtn.addEventListener('click', () => {
      navGuide = null;
      renderGpsModal();
      showToast('Penunjuk arah GPS dibatalkan.');
    });
  }
  const adminCloseBtn = document.getElementById('admin-close-btn');
  if (adminCloseBtn) adminCloseBtn.addEventListener('click', closeModal);
  const orgCloseBtn = document.getElementById('org-close-btn');
  if (orgCloseBtn) orgCloseBtn.addEventListener('click', closeModal);
  const balaikotaCloseBtn = document.getElementById('balaikota-close-btn');
  if (balaikotaCloseBtn) balaikotaCloseBtn.addEventListener('click', closeModal);
  if (tataRuangCloseBtn) tataRuangCloseBtn.addEventListener('click', closeModal);
  if (plotCloseBtn) plotCloseBtn.addEventListener('click', closeModal);
  if (angkotCloseBtn) angkotCloseBtn.addEventListener('click', closeModal);
  if (fashionCloseBtn) fashionCloseBtn.addEventListener('click', closeModal);
  if (wardrobeCloseBtn) wardrobeCloseBtn.addEventListener('click', closeModal);
  if (kitchenCloseBtn) kitchenCloseBtn.addEventListener('click', closeModal);
  if (stashCloseBtn) stashCloseBtn.addEventListener('click', closeModal);
  if (paguyubanCloseBtn) paguyubanCloseBtn.addEventListener('click', closeModal);
  if (blackmarketCloseBtn) blackmarketCloseBtn.addEventListener('click', closeModal);
  if (settingsCloseBtn) settingsCloseBtn.addEventListener('click', closeModal);
  
  // =========================================================================
  // 7A-QUAT. SISTEM TRANSFER UANG ANTAR-PLAYER (TATAP MUKA < 4M & M-BANKING)
  // =========================================================================

  if (transferTabNearbyBtn) {
    transferTabNearbyBtn.addEventListener('click', () => {
      activeTransferMode = 'nearby';
      renderTransferModal();
    });
  }
  if (transferTabOnlineBtn) {
    transferTabOnlineBtn.addEventListener('click', () => {
      activeTransferMode = 'online';
      renderTransferModal();
    });
  }
  if (transferModalEl) {
    transferModalEl.querySelectorAll('[data-transfer-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = btn.getAttribute('data-transfer-preset') || '';
        if (transferAmountInputEl) {
          transferAmountInputEl.value = val;
          transferAmountInputEl.focus();
        }
      });
    });
  }
  if (transferFormEl) {
    transferFormEl.addEventListener('submit', async (e) => {
      e.preventDefault();
      await executePlayerMoneyTransfer(selectedTransferTargetUid, transferAmountInputEl?.value || '');
    });
  }

  updateVoiceHudButton();

  window.addEventListener('pointerdown', handleFirstGameAudioGesture, { passive: true });
  window.addEventListener('touchstart', handleFirstGameAudioGesture, { passive: true });
  window.addEventListener('keydown', handleFirstGameAudioGesture, { passive: true });

  window.addEventListener('beforeunload', () => {
    if (voicePeerInstance) {
      try { voicePeerInstance.destroy(); } catch {}
      voicePeerInstance = null;
    }
    if (typeof radioPeerInstance !== 'undefined' && radioPeerInstance) {
      try { radioPeerInstance.destroy(); } catch {}
      radioPeerInstance = null;
    }
    if (silentOscillatorNode) {
      try { silentOscillatorNode.stop(); } catch {}
      silentOscillatorNode = null;
    }
    if (localVoiceStream) {
      localVoiceStream.getTracks().forEach((t) => {
        try { t.stop(); } catch {}
      });
    }
  });

  if (emotePickerPopEl) {
    emotePickerPopEl.innerHTML = '';
    EMOTE_POSES.forEach((pose) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'emote-choice-btn' + (pose.id === localEmotePose ? ' is-active' : '');
      btn.dataset.poseId = pose.id;
      btn.textContent = `${pose.icon} ${pose.label}`;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        selectLocalEmotePose(pose.id);
      });
      emotePickerPopEl.appendChild(btn);
    });
  }
  
  if (hudEmoteBtnEl) {
    hudEmoteBtnEl.addEventListener('click', (e) => {
      e.stopPropagation();
      if (!hasEnteredGame || activeModal) return;
      setEmotePickerOpen(!isEmotePickerOpen);
    });
  }
  
  document.addEventListener('pointerdown', (e) => {
    if (!isEmotePickerOpen) return;
    if (
      (hudEmoteBtnEl && hudEmoteBtnEl.contains(e.target)) ||
      (emotePickerPopEl && emotePickerPopEl.contains(e.target))
    ) return;
    setEmotePickerOpen(false);
  });
  
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Escape' && isEmotePickerOpen) {
      setEmotePickerOpen(false);
    }
  });

  if (hudPhoneBtnEl) hudPhoneBtnEl.addEventListener('click', (e) => { e.stopPropagation(); togglePrianganPhone(); });
  if (phoneCloseBtnEl) phoneCloseBtnEl.addEventListener('click', () => setPrianganPhoneOpen(false));
  phoneDockBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activePhoneApp = btn.dataset.phoneApp || 'chat';
      renderPrianganPhoneBody();
    });
  });
  
  if (hudRadioBtnEl) hudRadioBtnEl.addEventListener('click', (e) => { e.stopPropagation(); toggleWalkiePanel(); });
  if (walkieCloseBtnEl) walkieCloseBtnEl.addEventListener('click', () => toggleWalkiePanel(false));
  if (walkieChDownBtn) {
    walkieChDownBtn.addEventListener('click', () => {
      const cur = Math.max(1, Math.min(99, (Number(walkieChInputEl?.value) || 6) - 1));
      if (walkieChInputEl) walkieChInputEl.value = String(cur);
      if (localRadioChannel > 0) setRadioChannel(cur);
    });
  }
  if (walkieChUpBtn) {
    walkieChUpBtn.addEventListener('click', () => {
      const cur = Math.max(1, Math.min(99, (Number(walkieChInputEl?.value) || 6) + 1));
      if (walkieChInputEl) walkieChInputEl.value = String(cur);
      if (localRadioChannel > 0) setRadioChannel(cur);
    });
  }
  if (walkiePresetSelectEl) {
    walkiePresetSelectEl.addEventListener('change', () => {
      const val = Number(walkiePresetSelectEl.value || 6);
      if (walkieChInputEl) walkieChInputEl.value = String(val);
      if (localRadioChannel > 0) setRadioChannel(val);
    });
  }
  if (walkiePowerBtnEl) {
    walkiePowerBtnEl.addEventListener('click', () => {
      if (localRadioChannel > 0) {
        setRadioChannel(0);
        playRadioTone('end');
      } else {
        setRadioChannel(Number(walkieChInputEl?.value || 6));
      }
    });
  }
  if (walkiePttBtnEl) {
    walkiePttBtnEl.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      setRadioTransmitActive(true);
    });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach((ev) => {
      walkiePttBtnEl.addEventListener(ev, () => setRadioTransmitActive(false));
    });
  }
  
  [
    shopModalEl,
    inventoryModalEl,
    warungModalEl,
    jobMenuModalEl,
    selfServiceModalEl,
    atmModalEl,
    transferModalEl,
    policeRpModalEl,
    jobCenterModalEl,
    pengepulModalEl,
    vehicleModalEl,
    houseModalEl,
    gpsModalEl,
    publicInfoModalEl,
    adminModalEl,
    orgModalEl,
    balaikotaModalEl,
    tataRuangModalEl,
    plotModalEl,
    angkotModalEl,
    fashionModalEl,
    wardrobeModalEl,
    kitchenModalEl,
    stashModalEl,
    paguyubanModalEl,
    blackmarketModalEl,
    settingsModalEl
  ].filter(Boolean).forEach((modal) => {
    modal.addEventListener('pointerdown', (e) => {
      modal._backdropDownTarget = e.target;
    });
    modal.addEventListener('click', (e) => {
      const startedOnBackdrop = modal._backdropDownTarget === undefined || modal._backdropDownTarget === modal;
      modal._backdropDownTarget = null;
      if (e.target === modal && startedOnBackdrop) closeModal();
    });
  });

  if (offerAcceptBtn) offerAcceptBtn.addEventListener('click', async () => {
    const offer = pendingIncomingOffer;
    if (!offer || !offer.offerId) return;
    if (processedOfferIds.has(offer.offerId)) {
      hideOfferPopup();
      return;
    }
    const price = Math.max(0, Math.round(Number(offer.price || 0)));
    if (rpState.cash < price) {
      showToast(`Uang tunai tidak cukup! Butuh ${formatRupiah(price)}.`, true);
      return;
    }
  
    let itemDef = null;
    if (offer.kind === 'item') {
      itemDef = INVENTORY_ITEM_MAP.get(offer.itemId);
      if (!itemDef) {
        showToast('Item penawaran tidak ditemukan di katalog.', true);
        return;
      }
      rpState.inventory = normalizeInventoryArray(rpState.inventory);
      const alreadyHas = rpState.inventory.some((it) => it.id === itemDef.id);
      if (!alreadyHas && rpState.inventory.length >= MAX_INVENTORY_SLOTS) {
        showToast(`Tas Warga penuh (${MAX_INVENTORY_SLOTS} slot)! Kosongkan 1 slot terlebih dahulu.`, true);
        return;
      }
    }
  
    processedOfferIds.add(offer.offerId);
    hideOfferPopup();
    if (fbApi && fbDb && myPlayerId) {
      fbApi.remove(fbApi.ref(fbDb, `offers/${myPlayerId}`)).catch(() => {});
    }
  
    rpState.cash -= price;
    if (offer.kind === 'item' && itemDef) {
      const res = addItemToInventory(itemDef.id, itemDef.name, itemDef.icon, itemDef.category, Number(offer.qty || 1));
      if (!res.ok) {
        rpState.cash += price;
        showToast(`Tas Warga penuh (${MAX_INVENTORY_SLOTS} slot)! Transaksi dibatalkan.`, true);
        return;
      }
      showToast(`Membayar ${formatRupiah(price)} · ${itemDef.icon} ${itemDef.name} masuk ke Tas [B]!`);
    } else if (offer.serviceType === 'medic_heal') {
      rpState.hp = 100;
      rpState.hunger = Math.max(rpState.hunger, 65);
      rpState.thirst = Math.max(rpState.thirst, 65);
      rpState.isDowned = false;
      downedElapsedSec = 0;
      syncLocalPlayer(performance.now(), true);
      showToast(`Layanan Dinkes selesai! Kesehatan pulih ke 100% HP (${formatRupiah(price)}).`);
    } else if (offer.serviceType === 'repair_vehicle') {
      rpState.scooterCondition = 100;
      syncLocalPlayer(performance.now(), true);
      showToast(`Perbaikan selesai! Kondisi Motor Matic Anda kini 100% (${formatRupiah(price)}).`);
    } else if (offer.serviceType === 'ojol_ride') {
      showToast(`Menyetujui tarif layanan antar ${offer.sellerName} sebesar ${formatRupiah(price)}!`);
    }
  
    saveRpState(true);
    updateRpHud(true);
  
    const isGovSplit = offer.revenueMode === 'gov_split' && offer.orgId && ORG_CONFIG[offer.orgId];
    let subsidyCovered = 0;
    const requestedSubsidy = Math.max(0, Math.round(Number(offer.subsidyPay || 0)));
    if (requestedSubsidy > 0 && getCityTreasuryBalance() >= requestedSubsidy) {
      const subOk = await addOrgTreasury('pemkot', -requestedSubsidy);
      if (subOk) subsidyCovered = requestedSubsidy;
    }
    const totalGrossRevenue = price + subsidyCovered;
    let sellerShare = isGovSplit ? Math.round(totalGrossRevenue * 0.75) : totalGrossRevenue;
    const orgShare = isGovSplit ? Math.max(0, totalGrossRevenue - sellerShare) : 0;
  
    if (orgShare > 0 && offer.orgId) {
      addOrgTreasury(offer.orgId, orgShare);
    }
  
    let bonusTag = '';
    if (cityPolicyState.priorityProgram === 'sehat' && (offer.orgId === 'ems' || offer.orgId === 'bidang_kesehatan')) {
      const medIncentive = 10000;
      if (getCityTreasuryBalance() >= medIncentive) {
        addOrgTreasury('pemkot', -medIncentive);
        sellerShare += medIncentive;
        bonusTag = 'Insentif Priangan Sehat +Rp 10.000';
      }
    } else if (cityPolicyState.priorityProgram === 'umkm' && (offer.revenueMode === 'self_100' || isFreelanceOrUmkmRole(null, offer.bizId, offer.orgId))) {
      const umkmBonus = Math.round(price * 0.25);
      if (umkmBonus > 0) {
        if (getCityTreasuryBalance() >= umkmBonus) {
          addOrgTreasury('pemkot', -umkmBonus);
        }
        sellerShare += umkmBonus;
        bonusTag = 'Bonus Subsidi UMKM +25%';
      }
    }
  
    if (fbApi && fbDb && offer.sellerUid) {
      fbApi.push(fbApi.ref(fbDb, `admin_actions/${offer.sellerUid}`), {
        type: 'offer_payout',
        offerId: offer.offerId,
        amount: sellerShare,
        orgShare,
        orgId: offer.orgId || null,
        bonusTag,
        itemTitle: offer.title || 'Layanan',
        stockItemId: offer.stockItemId || null,
        buyerName: rpState.playerName,
        createdAt: Date.now()
      }).catch(() => {});
    }
    sendRpChatMessage(`/me menerima layanan "${offer.title}" dari ${offer.sellerName} (${formatRupiah(price)})`);
  });
  
  if (offerRejectBtn) offerRejectBtn.addEventListener('click', () => {
    const offer = pendingIncomingOffer;
    if (offer && offer.offerId) {
      processedOfferIds.add(offer.offerId);
    }
    hideOfferPopup();
    if (fbApi && fbDb && myPlayerId) {
      fbApi.remove(fbApi.ref(fbDb, `offers/${myPlayerId}`)).catch(() => {});
      if (offer && offer.sellerUid) {
        fbApi.push(fbApi.ref(fbDb, `admin_actions/${offer.sellerUid}`), {
          type: 'offer_declined',
          itemTitle: offer.title || 'Layanan',
          buyerName: rpState.playerName,
          createdAt: Date.now()
        }).catch(() => {});
      }
    }
    showToast('Penawaran ditolak.');
  });

  if (atmModalEl) atmModalEl.querySelectorAll('[data-atm-action]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!checkActionCooldown('atm_tx', 1200)) return;
      const action = btn.getAttribute('data-atm-action');
      const amount = Number(btn.getAttribute('data-amount') || 0);
      if (action === 'withdraw') {
        if (rpState.bank < amount) {
          showToast('Saldo bank tidak cukup!', true);
          return;
        }
        rpState.bank -= amount;
        rpState.cash += amount;
        saveRpState();
        updateRpHud(true);
        if (typeof playSfxChime === 'function') playSfxChime('cash');
        showToast(`Berhasil tarik tunai ${formatRupiah(amount)}!`);
      } else if (action === 'deposit') {
        if (rpState.cash < amount) {
          showToast('Uang tunai tidak cukup!', true);
          return;
        }
        rpState.cash -= amount;
        rpState.bank += amount;
        saveRpState();
        updateRpHud(true);
        if (typeof playSfxChime === 'function') playSfxChime('cash');
        showToast(`Berhasil setor tunai ${formatRupiah(amount)}!`);
      }
    });
  });
  
  window.addEventListener('beforeunload', () => {
    saveRpState(true);
    if (fbApi && isOnlineConnected) {
      if (myPlayerRef) {
        try {
          Promise.resolve(fbApi.remove(myPlayerRef)).catch(() => {});
        } catch {
          // Abaikan saat tab ditutup
        }
      }
      if (myVehicleRef) {
        try {
          Promise.resolve(fbApi.remove(myVehicleRef)).catch(() => {});
        } catch {
          // Abaikan saat tab ditutup
        }
      }
    }
  });

  if (chatChIcBtn) {
    chatChIcBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      activeChatChannel = 'ic';
      updateChatChannelUI();
      if (isChatOpen && chatInputEl) chatInputEl.focus();
    });
  }
  if (chatChGlobalBtn) {
    chatChGlobalBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      activeChatChannel = 'global';
      updateChatChannelUI();
      if (isChatOpen && chatInputEl) chatInputEl.focus();
    });
  }
  updateChatChannelUI();

  if (chatFormEl) chatFormEl.addEventListener('submit', (e) => {
    e.preventDefault();
    sendRpChatMessage(chatInputEl ? chatInputEl.value : '');
    closeChatInput(true);
  });
  
  if (chatInputEl) chatInputEl.addEventListener('keydown', (e) => {
    e.stopPropagation();
    if (e.code === 'Tab') {
      e.preventDefault();
      return;
    }
    if (e.code === 'Escape') {
      e.preventDefault();
      closeChatInput(false);
    }
  });

  if (resignCancelBtn) resignCancelBtn.addEventListener('click', closeResignConfirmModal);
  if (resignConfirmModalEl) {
    resignConfirmModalEl.addEventListener('pointerdown', (e) => {
      resignConfirmModalEl._backdropDownTarget = e.target;
    });
    resignConfirmModalEl.addEventListener('click', (e) => {
      const startedOnBackdrop = resignConfirmModalEl._backdropDownTarget === undefined || resignConfirmModalEl._backdropDownTarget === resignConfirmModalEl;
      resignConfirmModalEl._backdropDownTarget = null;
      if (e.target === resignConfirmModalEl && startedOnBackdrop) closeResignConfirmModal();
    });
  }
  if (resignConfirmBtn) resignConfirmBtn.addEventListener('click', async () => {
    const cb = pendingResignCallback;
    closeResignConfirmModal();
    await performPlayerResign();
    if (cb) cb();
  });
  
  if (orgLeaveBtn) orgLeaveBtn.addEventListener('click', () => {
    if (!hasActiveEmployment()) return;
    openResignConfirmModal(() => renderOrgModal());
  });
  
  if (bkTabsEl) {
    bkTabsEl.querySelectorAll('[data-bk-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeBalaikotaTab = btn.dataset.bkTab === 'public' ? 'public' : 'govern';
        renderBalaiKotaModal();
      });
    });
  }

  if (adminMoneyFormEl) adminMoneyFormEl.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!isAdmin) return;
    const targetId = adminMoneyTargetEl.value || myPlayerId;
    const amount = Math.round(Number(adminMoneyAmountEl.value || 0));
    if (!Number.isFinite(amount) || amount < 1000 || amount > 10000000) {
      showToast('Masukkan nominal antara Rp 1.000 - Rp 10.000.000.', true);
      return;
    }
  
    if (targetId === myPlayerId) {
      rpState.cash += amount;
      saveRpState();
      updateRpHud(true);
      showToast(`Saldo tunai bertambah +${formatRupiah(amount)}!`);
    } else if (isOnlineConnected && fbApi && fbDb) {
      fbApi.push(fbApi.ref(fbDb, `admin_actions/${targetId}`), {
        type: 'give_money',
        amount,
        by: rpState.playerName,
        createdAt: Date.now()
      }).then(() => {
        showToast(`Mengirim +${formatRupiah(amount)} ke pemain terpilih!`);
      }).catch(() => {
        showToast('Gagal mengirim uang ke pemain.', true);
      });
    }
  });
  
  if (adminGiveItemFormEl) {
    adminGiveItemFormEl.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!isAdmin) return;
      const targetId = adminItemTargetEl?.value || myPlayerId;
      const itemId = adminItemSelectEl?.value || '';
      const itemDef = INVENTORY_ITEM_MAP.get(itemId);
      const qty = THREE.MathUtils.clamp(Math.floor(Number(adminItemQtyEl?.value || 1)), 1, 50);
      if (!itemDef) return;
  
      if (targetId === myPlayerId) {
        const res = addItemToInventory(itemDef.id, itemDef.name, itemDef.icon, itemDef.category, qty);
        if (res.ok) {
          showToast(`Menambahkan ${qty}x ${itemDef.icon} ${itemDef.name} ke Tas Warga Anda.`);
        } else {
          showToast(`Tas Warga penuh (maksimal ${MAX_INVENTORY_SLOTS} slot)!`, true);
        }
      } else if (isOnlineConnected && fbApi && fbDb) {
        fbApi.push(fbApi.ref(fbDb, `admin_actions/${targetId}`), {
          type: 'give_item',
          itemId: itemDef.id,
          qty,
          by: `Admin (${rpState.playerName})`,
          createdAt: Date.now()
        }).then(() => {
          showToast(`Mengirim ${qty}x ${itemDef.icon} ${itemDef.name} ke pemain terpilih!`);
        }).catch(() => {
          showToast('Gagal mengirim item ke pemain.', true);
        });
      }
    });
  }

  if (adminAppointBtn && adminAppointOrgSelectEl) {
    adminAppointBtn.addEventListener('click', () => {
      appointSelectedOrgFromAdmin(adminAppointOrgSelectEl.value);
    });
  }
  
  if (adminModalEl) {
    adminModalEl.querySelectorAll('[data-appoint-org]').forEach((btn) => {
      btn.addEventListener('click', () => {
        appointSelectedOrgFromAdmin(btn.getAttribute('data-appoint-org'));
      });
    });
    adminModalEl.querySelectorAll('[data-tp-loc]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!isAdmin) return;
        const loc = ADMIN_TELEPORTS[btn.getAttribute('data-tp-loc')];
        if (!loc) return;
        teleportLocalPlayerTo(loc.x, loc.y, loc.z, loc.label);
        closeModal();
      });
    });
  }
  
  if (adminHealBtn) adminHealBtn.addEventListener('click', () => {
    if (!isAdmin) return;
    rpState.hp = 100;
    rpState.hunger = 100;
    rpState.thirst = 100;
    rpState.isDowned = false;
    rpState.cuffedUntil = 0;
    downedElapsedSec = 0;
    saveRpState();
    updateRpHud(true);
    syncLocalPlayer(performance.now(), true);
    showToast('Status HP, Hunger, dan Thirst dipulihkan ke 100%!');
  });
  
  if (adminFlyBtn) adminFlyBtn.addEventListener('click', () => {
    if (!isAdmin) return;
    isFlyMode = !isFlyMode;
    if (isFlyMode && isDriving) toggleScooterMount();
    if (player && player.root) {
      if (!isFlyMode) {
        const gY = getGroundHeight(player.root.position.x, player.root.position.z);
        if (player.root.position.y < gY) player.root.position.y = gY;
        velocityY = 0;
        if (player.shadowDisc) player.shadowDisc.visible = true;
      } else {
        if (player.shadowDisc) player.shadowDisc.visible = false;
      }
    }
    applyAdminUiState();
    showToast(isFlyMode ? 'Mode Terbang / Noclip AKTIF!' : 'Mode Terbang dimatikan.');
  });
  
  if (adminExpandHousingBtn) {
    adminExpandHousingBtn.addEventListener('click', async () => {
      if (!isAdmin) return;
      adminExpandHousingBtn.disabled = true;
      await expandHousingUnits(2, { mode: 'manual', freeForAdmin: true });
      adminExpandHousingBtn.disabled = false;
    });
  }
  
  if (adminTpLatestHouseBtn) {
    adminTpLatestHouseBtn.addEventListener('click', () => {
      if (!isAdmin) return;
      const sortedH = getHousesSortedList();
      const latest = sortedH[sortedH.length - 1];
      if (!latest) return;
      const front = localToWorldXZ(latest.x, latest.z, Number(latest.rotY || 0), 0, 9.6);
      teleportLocalPlayerTo(front.x, 0.16, front.z, latest.name);
      closeModal();
    });
  }
  
  // Sistem Autentikasi Akun Permanen (Google & Email/Password + users/{uid})

  applyGameSettings();
  updateFullscreenUI();
  updateCityPolicyHudBanner();
  updatePublicInfoBoardCanvas();
  
  // Tab Pengaturan
  document.querySelectorAll('#settings-modal .settings-tab-btn[data-settings-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tabId = btn.dataset.settingsTab;
      if (!tabId) return;
      document.querySelectorAll('#settings-modal .settings-tab-btn[data-settings-tab]').forEach((b) => {
        const active = b.dataset.settingsTab === tabId;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      document.querySelectorAll('.settings-panel').forEach((p) => {
        p.classList.toggle('is-active', p.id === `settings-panel-${tabId}`);
      });
    });
  });
  
  document.querySelectorAll('#settings-quality-group [data-quality]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const q = btn.dataset.quality;
      if (!QUALITY_PRESETS[q]) return;
      gameSettings.quality = q;
      applyGameSettings();
    });
  });
  
  if (settingsFpsToggleBtn) settingsFpsToggleBtn.addEventListener('click', () => {
    gameSettings.showFps = !gameSettings.showFps;
    applyGameSettings();
  });
  
  if (settingsNametagToggleBtn) settingsNametagToggleBtn.addEventListener('click', () => {
    gameSettings.showNametags = !gameSettings.showNametags;
    applyGameSettings();
  });
  
  if (settingsAmbientToggleBtn) {
    settingsAmbientToggleBtn.addEventListener('click', () => {
      gameSettings.ambientAudio = !(gameSettings.ambientAudio !== false);
      if (gameSettings.ambientAudio && typeof getGameAudioCtx === 'function') {
        getGameAudioCtx(true);
      }
      applyGameSettings();
    });
  }
  
  if (settingsFullscreenToggleBtn) {
    settingsFullscreenToggleBtn.addEventListener('click', () => {
      toggleFullscreen();
    });
  }
  
  if (qbtnFullscreenEl) {
    qbtnFullscreenEl.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleFullscreen();
    });
  }
  
  if (settingsSensRangeEl) settingsSensRangeEl.addEventListener('input', () => {
    gameSettings.sensitivity = Math.min(2.5, Math.max(0.2, Number(settingsSensRangeEl.value) || 1.0));
    if (settingsSensValEl) settingsSensValEl.textContent = `${gameSettings.sensitivity.toFixed(1)}x`;
    saveGameSettings();
  });
  
  document.querySelectorAll('#settings-touch-group [data-touch-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.touchMode;
      if (!['auto', 'on', 'off'].includes(mode)) return;
      gameSettings.touchMode = mode;
      applyGameSettings();
    });
  });
  
  document.querySelectorAll('#settings-cam-group [data-cam-pos]').forEach((btn) => {
    btn.addEventListener('click', () => {
      gameSettings.cameraPos = btn.dataset.camPos === 'far' ? 'far' : 'normal';
      applyGameSettings();
    });
  });
  
  if (settingsUnstuckBtn) settingsUnstuckBtn.addEventListener('click', () => {
    if (isDriving) toggleScooterMount();
    if (player && player.root) player.root.position.set(0, 0.14, 18.2);
    velocityY = 0;
    isGrounded = true;
    closeModal();
    syncLocalPlayer(performance.now(), true);
    showToast('Posisi karakter dikembalikan ke Alun-Alun Priangan Baru.');
  });
  
  if (settingsResignBtn) {
    settingsResignBtn.addEventListener('click', () => {
      openResignConfirmModal(() => renderSettingsModal());
    });
  }
  
  if (settingsLogoutBtn) settingsLogoutBtn.addEventListener('click', () => {
    handleLogout('');
  });
  
  const settingsSelfKtpBtn = document.getElementById('settings-self-ktp-btn');
  if (settingsSelfKtpBtn) {
    settingsSelfKtpBtn.addEventListener('click', () => {
      openSelfKtpOverview();
    });
  }
  const settingsOpenGuideBtn = document.getElementById('settings-open-guide-btn');
  if (settingsOpenGuideBtn) {
    settingsOpenGuideBtn.addEventListener('click', () => {
      closeModal();
      openNewbieGuide();
    });
  }
  
  if (settingsSaweriaCopyBtn) {
    settingsSaweriaCopyBtn.addEventListener('click', async () => {
      const saweriaUrl = 'https://saweria.co/zainalarip';
      let copied = false;
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        try {
          await navigator.clipboard.writeText(saweriaUrl);
          copied = true;
        } catch {
          copied = false;
        }
      }
      if (!copied) {
        try {
          const tempInput = document.createElement('textarea');
          tempInput.value = saweriaUrl;
          tempInput.setAttribute('readonly', '');
          tempInput.style.position = 'fixed';
          tempInput.style.left = '-9999px';
          document.body.appendChild(tempInput);
          tempInput.select();
          copied = document.execCommand('copy');
          document.body.removeChild(tempInput);
        } catch {
          copied = false;
        }
      }
      if (copied) {
        showToast('Link Saweria berhasil disalin!');
      } else {
        showToast('Gagal menyalin link Saweria.', true);
      }
    });
  }

  if (hudMenuToggleEl) {
    hudMenuToggleEl.addEventListener('click', (e) => {
      e.stopPropagation();
      if (activeModal) return;
      setHudMenuOpen(!isHudMenuOpen);
    });
  }
  
  if (hudMenuDrawerEl) {
    hudMenuDrawerEl.addEventListener('click', (e) => {
      const clickedItem = e.target && e.target.closest ? e.target.closest('button') : null;
      if (clickedItem) {
        window.setTimeout(() => closeHudMenuDrawer(), 0);
      }
    });
  }
  
  document.addEventListener('pointerdown', (e) => {
    if (!isHudMenuOpen) return;
    if (hudQuickBarEl && e.target && hudQuickBarEl.contains(e.target)) return;
    closeHudMenuDrawer();
  });
  
  // Bilah Menu Kota Pojok Kiri Atas
  if (qbtnSettingsEl) qbtnSettingsEl.addEventListener('click', (e) => {
    e.stopPropagation();
    if (activeModal === 'settings') closeModal();
    else if (!activeModal) openModal('settings');
  });
  
  if (qbtnOrgEl) qbtnOrgEl.addEventListener('click', (e) => {
    e.stopPropagation();
    if (activeModal === 'org') closeModal();
    else if (!activeModal) openModal('org');
  });
  
  if (qbtnPlayersEl) qbtnPlayersEl.addEventListener('click', (e) => {
    e.stopPropagation();
    if (activeModal) return;
    isTabOpen = !isTabOpen;
    if (isTabOpen) refreshPlayerListUI();
    if (playerListOverlayEl) playerListOverlayEl.classList.toggle('is-open', isTabOpen);
  });
  
  if (qbtnChatEl) qbtnChatEl.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleChatVisibility();
  });
  
  if (qbtnHideHudEl) qbtnHideHudEl.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleHudVisibility();
  });
  
  if (qbtnTouchModeEl) {
    qbtnTouchModeEl.addEventListener('click', (e) => {
      e.stopPropagation();
      const nextOn = !isMobileTouchMode;
      gameSettings.touchMode = nextOn ? 'on' : 'off';
      applyGameSettings();
    });
  }
  
  if (qbtnInventoryEl) qbtnInventoryEl.addEventListener('click', (e) => {
    e.stopPropagation();
    if (activeModal === 'inventory') closeModal();
    else if (!activeModal) openModal('inventory');
  });
  
  if (qbtnJobMenuEl) {
    qbtnJobMenuEl.addEventListener('click', (e) => {
      e.stopPropagation();
      if (activeModal === 'job_menu') closeModal();
      else if (!activeModal) openModal('job_menu');
    });
  }
  
  if (qbtnVehicleEl) {
    qbtnVehicleEl.addEventListener('click', (e) => {
      e.stopPropagation();
      if (activeModal === 'vehicle') closeModal();
      else if (!activeModal) openModal('vehicle');
    });
  }
  
  if (qbtnHouseEl) {
    qbtnHouseEl.addEventListener('click', (e) => {
      e.stopPropagation();
      if (activeModal === 'house') closeModal();
      else if (!activeModal) openModal('house');
    });
  }
  
  if (qbtnTransferEl) {
    qbtnTransferEl.addEventListener('click', (e) => {
      e.stopPropagation();
      if (activeModal === 'transfer') closeModal();
      else if (!activeModal) {
        const nearbyList = getNearbyPlayersForTransfer(4.0);
        openModal('transfer', { mode: nearbyList.length > 0 ? 'nearby' : 'online' });
      }
    });
  }
  
  if (qbtnVoiceEl) {
    qbtnVoiceEl.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleVoiceMic();
    });
  }
  
  if (hudAudioUnlockBtnEl) {
    hudAudioUnlockBtnEl.addEventListener('click', (e) => {
      e.stopPropagation();
      if (typeof getGameAudioCtx === 'function') getGameAudioCtx(true);
      unlockRemoteVoiceAudio(true);
    });
  }
  
  if (qbtnGpsEl) {
    qbtnGpsEl.addEventListener('click', (e) => {
      e.stopPropagation();
      if (activeModal === 'gps') closeModal();
      else if (!activeModal) openModal('gps');
    });
  }
  
  if (settingsGpsBtn) {
    settingsGpsBtn.addEventListener('click', () => {
      openModal('gps');
    });
  }
  
  if (qbtnTataRuangEl) qbtnTataRuangEl.addEventListener('click', (e) => {
    e.stopPropagation();
    openTataRuangPanelOrToggle();
  });
  
  if (qbtnAdminEl) qbtnAdminEl.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!isAdmin) return;
    if (activeModal === 'admin') closeModal();
    else if (!activeModal) openModal('admin');
  });
  
  if (chatBoxEl) chatBoxEl.addEventListener('click', (e) => {
    if (!isMobileTouchMode || isChatOpen || activeModal) return;
    e.stopPropagation();
    openChatInput();
  });
  
  if (chatCloseBtn) chatCloseBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    closeChatInput(false);
  });
  
  if (portraitHintCloseBtn) portraitHintCloseBtn.addEventListener('click', () => {
    document.body.classList.add('portrait-hint-dismissed');
  });
  
  if (playerListCloseBtn) playerListCloseBtn.addEventListener('click', () => {
    isTabOpen = false;
    if (playerListOverlayEl) playerListOverlayEl.classList.remove('is-open');
  });
  
  if (playerListOverlayEl) {
    playerListOverlayEl.addEventListener('pointerdown', (e) => {
      playerListOverlayEl._backdropDownTarget = e.target;
    });
    playerListOverlayEl.addEventListener('click', (e) => {
      const startedOnBackdrop = playerListOverlayEl._backdropDownTarget === undefined || playerListOverlayEl._backdropDownTarget === playerListOverlayEl;
      playerListOverlayEl._backdropDownTarget = null;
      if (e.target === playerListOverlayEl && startedOnBackdrop) {
        isTabOpen = false;
        playerListOverlayEl.classList.remove('is-open');
      }
    });
  }

  // Auto-switch Mode HP: otomatis aktif saat layar disentuh
  window.addEventListener('touchstart', (e) => {
    if (e.target && e.target.closest && e.target.closest('#qbtn-touch-mode, #settings-touch-group')) return;
    if (!isMobileTouchMode) {
      isMobileTouchMode = true;
      gameSettings.touchMode = 'auto';
      applyTouchModeUI();
      saveGameSettings();
      if (activeModal === 'settings') {
        window.requestAnimationFrame(() => {
          if (activeModal === 'settings') renderSettingsModal();
        });
      }
    }
  }, { passive: true, capture: true });
  
  if (touchJoyBaseEl) touchJoyBaseEl.addEventListener('pointerdown', (e) => {
    if (!isMobileTouchMode || !hasEnteredGame || activeModal || isChatOpen) return;
    e.preventDefault();
    e.stopPropagation();
    joyPointerId = e.pointerId;
    updateJoystickFromClientPoint(e.clientX, e.clientY);
  });
  
  if (canvas) canvas.addEventListener('pointerdown', (e) => {
    if (!isMobileTouchMode || !hasEnteredGame || activeModal || isChatOpen) return;
    if (camDragPointerId !== null || e.pointerId === joyPointerId) return;
    e.preventDefault();
    camDragPointerId = e.pointerId;
    camLastX = e.clientX;
    camLastY = e.clientY;
  });
  
  window.addEventListener('pointermove', (e) => {
    if (e.pointerId === joyPointerId) {
      updateJoystickFromClientPoint(e.clientX, e.clientY);
    } else if (e.pointerId === camDragPointerId && isMobileTouchMode && hasEnteredGame && !activeModal && !isChatOpen) {
      const dx = e.clientX - camLastX;
      const dy = e.clientY - camLastY;
      camLastX = e.clientX;
      camLastY = e.clientY;
      const sens = gameSettings.sensitivity;
      cameraYaw -= dx * 0.0055 * sens;
      cameraPitch = THREE.MathUtils.clamp(cameraPitch + dy * 0.0045 * sens, -0.15, 1.12);
    }
  });

  window.addEventListener('pointerup', handlePointerEnd);
  window.addEventListener('pointercancel', handlePointerEnd);
  
  if (touchBtnSprint) touchBtnSprint.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    e.stopPropagation();
    touchSprintActive = !touchSprintActive;
    touchBtnSprint.classList.toggle('is-active', touchSprintActive);
    touchBtnSprint.setAttribute('aria-pressed', String(touchSprintActive));
    updateTouchButtonLabels();
  });
  
  if (touchBtnJump) touchBtnJump.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    e.stopPropagation();
    touchJumpHeld = true;
    touchBtnJump.classList.add('is-pressed');
  });

  if (touchBtnJump) {
    touchBtnJump.addEventListener('pointerup', releaseTouchJump);
    touchBtnJump.addEventListener('pointercancel', releaseTouchJump);
  }
  
  if (touchBtnInteract) touchBtnInteract.addEventListener('click', (e) => {
    e.stopPropagation();
    triggerPrimaryInteraction();
  });
  
  if (touchBtnScooter) touchBtnScooter.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleScooterMount();
    updateTouchButtonLabels();
  });
  
  window.addEventListener('keydown', (e) => {
    if (!hasEnteredGame) return;
  
    if (isChatOpen) {
      if (e.code === 'Escape') {
        e.preventDefault();
        closeChatInput(false);
      }
      return;
    }
  
    const activeTag = e.target && e.target.tagName ? e.target.tagName : '';
    if (activeTag === 'INPUT' || activeTag === 'TEXTAREA' || activeTag === 'SELECT') {
      if (e.code === 'Escape') {
        e.preventDefault();
        e.target.blur();
      }
      return;
    }
  
    if (e.code === 'F2' && !e.repeat && isAdmin) {
      e.preventDefault();
      if (activeModal === 'admin') {
        closeModal();
      } else {
        openModal('admin');
      }
      return;
    }
  
    if (e.code === 'Tab') {
      e.preventDefault();
      if (!activeModal && !isTabOpen) {
        isTabOpen = true;
        refreshPlayerListUI();
        playerListOverlayEl.classList.add('is-open');
      }
      return;
    }
  
    if (e.code === 'Escape') {
      if (resignConfirmModalEl && resignConfirmModalEl.classList.contains('is-open')) {
        closeResignConfirmModal();
      } else if (isEmotePickerOpen) {
        setEmotePickerOpen(false);
      } else if (isHudMenuOpen) {
        closeHudMenuDrawer();
      } else if (isTabOpen) {
        isTabOpen = false;
        if (playerListOverlayEl) playerListOverlayEl.classList.remove('is-open');
      } else if (activeModal) {
        closeModal();
      } else if (isPhoneOpen) {
        setPrianganPhoneOpen(false);
      } else if (isWalkieOpen) {
        toggleWalkiePanel(false);
      } else if (!isPointerLocked && (performance.now() - lastPointerUnlockAt) > 150 && !e.repeat) {
        openModal('settings');
      }
      return;
    }
  
    if (e.code === 'KeyP' && !e.repeat) {
      e.preventDefault();
      togglePrianganPhone();
      return;
    }
  
    if (e.code === 'KeyN' && !e.repeat && !activeModal) {
      e.preventDefault();
      setRadioTransmitActive(true);
      return;
    }
  
    if ((e.code === 'Enter' || e.code === 'KeyT') && !e.repeat && !activeModal) {
      e.preventDefault();
      openChatInput();
      return;
    }
  
    if (e.code === 'KeyO' && !e.repeat) {
      e.preventDefault();
      if (activeModal === 'org') {
        closeModal();
      } else if (!activeModal) {
        openModal('org');
      }
      return;
    }
  
    if (e.code === 'KeyB' && !e.repeat) {
      e.preventDefault();
      if (e.shiftKey) {
        openTataRuangPanelOrToggle();
      } else if (activeModal === 'inventory') {
        closeModal();
      } else if (!activeModal) {
        openModal('inventory');
      }
      return;
    }
  
    if (e.code === 'KeyJ' && !e.repeat) {
      e.preventDefault();
      if (activeModal === 'job_menu') {
        closeModal();
      } else if (!activeModal) {
        openModal('job_menu');
      }
      return;
    }
  
    if (e.code === 'KeyG' && !e.repeat) {
      e.preventDefault();
      if (activeModal === 'vehicle') {
        closeModal();
      } else if (!activeModal) {
        openModal('vehicle');
      }
      return;
    }
  
    if (e.code === 'KeyK' && !e.repeat) {
      e.preventDefault();
      if (activeModal === 'transfer') {
        closeModal();
      } else if (!activeModal) {
        const nearbyList = getNearbyPlayersForTransfer(4.0);
        openModal('transfer', { mode: nearbyList.length > 0 ? 'nearby' : 'online' });
      }
      return;
    }
  
    if (e.code === 'KeyM' && !e.repeat) {
      e.preventDefault();
      if (activeModal === 'gps') {
        closeModal();
      } else if (!activeModal) {
        openModal('gps');
      }
      return;
    }
  
    if (e.code === 'KeyF' && !e.repeat && !activeModal) {
      toggleScooterMount();
      updateTouchButtonLabels();
      return;
    }
  
    if (e.code === 'KeyE' && !e.repeat) {
      triggerPrimaryInteraction();
      return;
    }
  
    if (e.code === 'KeyX' && !e.repeat && !activeModal && currentInterior !== null) {
      e.preventDefault();
      teleportExitInterior();
      return;
    }
  
    if (e.code === 'KeyR' && !e.repeat && !activeModal) {
      performEmergencyRespawn();
      return;
    }
  
    if (e.code === 'KeyH' && !e.repeat && !activeModal) {
      toggleHudVisibility();
      return;
    }
  
    if (e.code === 'KeyV' && !e.repeat && !activeModal) {
      e.preventDefault();
      handleVoiceKeyDown();
      return;
    }
  
    if (activeModal) return;
  
    // Auto-switch Mode HP: otomatis nonaktif saat pemain menekan tombol gerak keyboard (WASD / Panah)
    if (
      isMobileTouchMode &&
      (e.code === 'KeyW' || e.code === 'KeyA' || e.code === 'KeyS' || e.code === 'KeyD' ||
        e.code === 'ArrowUp' || e.code === 'ArrowDown' || e.code === 'ArrowLeft' || e.code === 'ArrowRight')
    ) {
      isMobileTouchMode = false;
      gameSettings.touchMode = 'auto';
      applyTouchModeUI();
      saveGameSettings();
      if (activeModal === 'settings') renderSettingsModal();
    }
  
    keys[e.code] = true;
    if (e.code === 'Space') {
      e.preventDefault();
    }
  });
  
  window.addEventListener('keyup', (e) => {
    if (e.code === 'Tab') {
      isTabOpen = false;
      if (playerListOverlayEl) playerListOverlayEl.classList.remove('is-open');
    }
    if (e.code === 'KeyV') {
      handleVoiceKeyUp();
    }
    if (e.code === 'KeyN') {
      setRadioTransmitActive(false);
    }
    keys[e.code] = false;
  });
  
  window.addEventListener('blur', () => {
    for (const k in keys) keys[k] = false;
    resetTouchInputs();
    handleVoiceKeyUp(true);
    setRadioTransmitActive(false, true);
    isTabOpen = false;
    if (playerListOverlayEl) playerListOverlayEl.classList.remove('is-open');
  });
  
  if (canvas) canvas.addEventListener('click', () => {
    closeHudMenuDrawer();
    if (isMobileTouchMode || !hasEnteredGame || activeModal || isChatOpen) return;
    if (!isPointerLocked && canvas.requestPointerLock) {
      try {
        const pLock = canvas.requestPointerLock();
        if (pLock && typeof pLock.catch === 'function') pLock.catch(() => {});
      } catch {}
    }
  });
  
  document.addEventListener('pointerlockchange', () => {
    const nextLocked = document.pointerLockElement === canvas;
    if (isPointerLocked && !nextLocked) {
      lastPointerUnlockAt = performance.now();
    }
    isPointerLocked = nextLocked;
    if (pointerHintEl) pointerHintEl.classList.toggle('is-hidden', isMobileTouchMode || isPointerLocked || !hasEnteredGame || Boolean(activeModal) || isChatOpen);
    if (crosshairEl) crosshairEl.classList.toggle('is-visible', !isMobileTouchMode && isPointerLocked && hasEnteredGame && !activeModal && !isChatOpen);
  });
  
  document.addEventListener('mousemove', (e) => {
    if (isMobileTouchMode || !hasEnteredGame || !isPointerLocked || activeModal || isChatOpen) return;
    const sens = gameSettings.sensitivity;
    cameraYaw -= e.movementX * MOUSE_SENSITIVITY * sens;
    cameraPitch += e.movementY * MOUSE_SENSITIVITY * sens;
    cameraPitch = THREE.MathUtils.clamp(cameraPitch, -0.15, 1.12);
  });
}

Object.defineProperties(window.Priangan, {
  peer: { get: () => voicePeerInstance, configurable: true },
  voicePeer: { get: () => voicePeerInstance, configurable: true },
  radioPeer: { get: () => radioPeerInstance, configurable: true },
  voicePeers: { get: () => voicePeers, configurable: true },
  radioPeers: { get: () => radioPeers, configurable: true },
  activeModal: { get: () => activeModal, set: (v) => { activeModal = v; }, configurable: true },
  keys: { get: () => keys, configurable: true },
  isMobileTouchMode: { get: () => isMobileTouchMode, configurable: true }
});
Object.assign(window.Priangan, {
  initVoiceAndUi,
  updateRpHud,
  showToast,
  openModal,
  closeModal,
  appendChatMessage,
  refreshPlayerListUI,
  renderPrianganPhoneBody,
  togglePrianganPhone,
  setPrianganPhoneOpen,
  toggleWalkiePanel,
  dismissNewbieGuide,
  closeResignConfirmModal,
  updateWalkieUI,
  setRadioChannel,
  toggleVoiceMic,
  playSfxChime,
  applyGameSettings,
  renderAdminPanel,
  renderOrgModal,
  renderBalaiKotaModal,
  renderHouseModal
});
