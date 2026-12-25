// =========================================================================
// js/main.js — Fisika Pemain, Deteksi Interaksi, Game Loop (requestAnimationFrame) & Inisialisasi
// =========================================================================
window.Priangan = window.Priangan || {};

let _camForward = null;
let _camRight = null;
let _moveDir = null;
let _camTarget = null;
let _camDesiredPos = null;
let _lookAtPos = null;
let _camRaycaster = null;
let _camRayDir = null;
let _camRayPos = null;
let _driveCamMode = 'close'; // 'close' | 'far' | 'hood'
let _allSolidWorldMeshes = null;
let _nearbyCamColliders = [];
let _camColCacheX = 9999;
let _camColCacheZ = 9999;
let _camColLastMs = 0;
let _isCamClippedLast = false;
let _lastPosSyncTimer = 0;
let _lastInteractTriggerMs = 0;
let _mainLoopStarted = false;

function cancelLocalEmotePose(syncNow = false) {
  if (typeof localEmotePose === 'undefined' || localEmotePose === 'none') return false;
  localEmotePose = 'none';
  if (typeof hudEmoteBtnEl !== 'undefined' && hudEmoteBtnEl) hudEmoteBtnEl.textContent = '🕺 Pose';
  if (typeof emotePickerPopEl !== 'undefined' && emotePickerPopEl) {
    emotePickerPopEl.querySelectorAll('.emote-choice-btn').forEach((b) => {
      b.classList.toggle('is-active', b.dataset.poseId === 'none');
    });
  }
  if (syncNow && typeof syncLocalPlayer === 'function' && hasEnteredGame) {
    syncLocalPlayer(performance.now(), true);
  }
  return true;
}

const DRIVE_CAM_MODES = ['close', 'far', 'hood'];
const DRIVE_CAM_LABELS = { close: 'DEKAT', far: 'JAUH', hood: 'KAP' };
const DRIVE_CAM_TOASTS = {
  close: '🎥 Kamera Berkendara: Dekat (Close Chase)',
  far: '🎥 Kamera Berkendara: Jauh (Far Chase)',
  hood: '🎥 Kamera Berkendara: Depan Kap / First-Person'
};

function getDriveCameraModeLabel(mode = _driveCamMode) {
  return DRIVE_CAM_LABELS[mode] || 'DEKAT';
}

function cycleDriveCameraMode() {
  const idx = DRIVE_CAM_MODES.indexOf(_driveCamMode);
  _driveCamMode = DRIVE_CAM_MODES[(idx + 1) % DRIVE_CAM_MODES.length];
  const badge = typeof document !== 'undefined' ? document.getElementById('drv-ind-cam') : null;
  if (badge) badge.textContent = getDriveCameraModeLabel(_driveCamMode);
  if (typeof showToast === 'function') showToast(DRIVE_CAM_TOASTS[_driveCamMode] || 'Mode kamera berubah.');
  return _driveCamMode;
}

function collectWorldCameraCollidersOnce() {
  if (_allSolidWorldMeshes) return _allSolidWorldMeshes;
  const root = (typeof worldGroup !== 'undefined' && worldGroup) ? worldGroup : (typeof scene !== 'undefined' ? scene : null);
  if (!root || typeof root.traverse !== 'function') return [];
  const list = [];
  const box = typeof THREE !== 'undefined' && THREE.Box3 ? new THREE.Box3() : null;
  const center = typeof THREE !== 'undefined' && THREE.Vector3 ? new THREE.Vector3() : null;
  const size = typeof THREE !== 'undefined' && THREE.Vector3 ? new THREE.Vector3() : null;
  const skipRoots = new Set();
  if (typeof player !== 'undefined' && player?.root) skipRoots.add(player.root);
  if (typeof scooter !== 'undefined' && scooter?.root) skipRoots.add(scooter.root);
  if (typeof bengkelBayBikeMesh !== 'undefined' && bengkelBayBikeMesh?.root) skipRoots.add(bengkelBayBikeMesh.root);
  if (typeof remotePlayers !== 'undefined' && remotePlayers?.forEach) {
    remotePlayers.forEach((e) => { if (e?.rig?.root) skipRoots.add(e.rig.root); });
  }
  if (typeof remoteVehicles !== 'undefined' && remoteVehicles?.forEach) {
    remoteVehicles.forEach((rv) => { if (rv?.meshData?.root) skipRoots.add(rv.meshData.root); });
  }
  const hasSkippedAncestor = (obj) => {
    let cur = obj;
    while (cur) {
      if (skipRoots.has(cur)) return true;
      cur = cur.parent;
    }
    return false;
  };
  root.traverse((obj) => {
    if (!obj || !obj.isMesh || !obj.visible || !obj.geometry) return;
    if (obj.userData && obj.userData.ignoreCameraRay) return;
    if (skipRoots.size > 0 && hasSkippedAncestor(obj)) return;
    const mat = obj.material;
    if (mat && !Array.isArray(mat) && (mat.transparent && Number(mat.opacity ?? 1) < 0.65)) return;
    if (box && center && size) {
      box.setFromObject(obj);
      box.getCenter(center);
      box.getSize(size);
      const radius = Math.hypot(size.x, size.y, size.z) * 0.5;
      // Abaikan dekorasi sangat kecil (daun ranting / baut) agar raycast super ringan
      if (radius < 0.35 || !Number.isFinite(radius)) return;
      obj.userData = obj.userData || {};
      obj.userData.__camCX = center.x;
      obj.userData.__camCY = center.y;
      obj.userData.__camCZ = center.z;
      obj.userData.__camR = radius;
      list.push(obj);
    } else {
      list.push(obj);
    }
  });
  _allSolidWorldMeshes = list;
  return list;
}

function refreshNearbyCameraColliders(px, pz, nowMs) {
  const distMoved = Math.hypot(px - _camColCacheX, pz - _camColCacheZ);
  if (_allSolidWorldMeshes && distMoved < 6.0 && (nowMs - _camColLastMs) < 400) {
    return _nearbyCamColliders;
  }
  const all = collectWorldCameraCollidersOnce();
  const radius = 38.0;
  const next = [];
  for (let i = 0; i < all.length; i++) {
    const m = all[i];
    if (!m.visible) continue;
    const cx = m.userData?.__camCX;
    const cz = m.userData?.__camCZ;
    const r = m.userData?.__camR || 2.0;
    if (typeof cx === 'number' && typeof cz === 'number') {
      if (Math.abs(cx - px) <= radius + r && Math.abs(cz - pz) <= radius + r) {
        next.push(m);
      }
    } else {
      next.push(m);
    }
  }
  _nearbyCamColliders = next;
  _camColCacheX = px;
  _camColCacheZ = pz;
  _camColLastMs = nowMs;
  return _nearbyCamColliders;
}

function getVehicleCameraPreset(veh, mode) {
  const vType = veh?.vehicleType || 'sedan';
  const isTwoWheel = vType === 'bicycle' || vType === 'motor' || vType === 'bebek';
  const isLarge = vType === 'mpv' || vType === 'suv' || vType === 'angkot' || vType === 'van' || vType === 'pickup';
  const isSport = vType === 'sport';
  if (mode === 'hood') {
    if (isTwoWheel) return { dist: 0, height: 1.55, forward: 0.42, targetY: 1.48 };
    if (isLarge) return { dist: 0, height: vType === 'van' ? 1.88 : 1.72, forward: 1.38, targetY: 1.62 };
    if (isSport) return { dist: 0, height: 1.12, forward: 0.92, targetY: 1.05 };
    return { dist: 0, height: 1.40, forward: 0.96, targetY: 1.32 };
  }
  if (mode === 'far') {
    if (isTwoWheel) return { dist: 7.6, height: 2.9, targetY: 1.55 };
    if (isLarge) return { dist: 11.8, height: 4.1, targetY: 1.95 };
    if (isSport) return { dist: 9.2, height: 2.8, targetY: 1.38 };
    return { dist: 9.8, height: 3.3, targetY: 1.68 };
  }
  // 'close' default
  if (isTwoWheel) return { dist: 5.2, height: 2.1, targetY: 1.45 };
  if (isLarge) return { dist: 7.8, height: 2.8, targetY: 1.85 };
  if (isSport) return { dist: 6.0, height: 1.95, targetY: 1.30 };
  return { dist: 6.5, height: 2.35, targetY: 1.55 };
}
let clock = null;
let houseOwnerLabelPool = [];

function performEmergencyRespawn() {
  if (!player || !player.root) return;
  if (!rpState.isDowned || downedElapsedSec < 20) return;
  rpState.hp = 65;
  rpState.hunger = Math.max(rpState.hunger, 55);
  rpState.thirst = Math.max(rpState.thirst, 55);
  rpState.isDowned = false;
  downedElapsedSec = 0;
  if (isDriving) toggleScooterMount();
  currentInterior = null;
  activeInteriorState = null;
  setInteriorVisualEnvironment(false, 0);
  updateInteriorExitHudButton();
  player.root.position.set(0, 0.14, 18.2);
  player.bodyRig.rotation.x = 0;
  player.bodyRig.position.y = 0;
  velocityY = 0;
  isGrounded = true;
  saveRpState();
  updateRpHud(true);
  syncLocalPlayer(performance.now(), true);
  showToast('Anda dipulihkan ke Alun-Alun Priangan Baru.');
}

function findNearbyContextAction() {
  if (!player || !player.root) return null;
  const px = player.root.position.x;
  const py = player.root.position.y;
  const pz = player.root.position.z;

  if (isDriving && typeof isVehicleNearGarage === 'function' && (isVehicleNearGarage() || (typeof isPlayerNearGarage === 'function' && isPlayerNearGarage()))) {
    return {
      kind: 'store_garage',
      label: 'Tekan [E] untuk Simpan Kendaraan ke Garasi Kota',
      touchLabel: 'Simpan [E]'
    };
  }

  if (!isDriving && rpState.onDuty && (rpState.orgId === 'ems' || rpState.orgId === 'bidang_kesehatan' || rpState.activeJobId === 'ems')) {
    let bestEntry = null;
    let bestDistSq = 3.2 * 3.2;
    remotePlayers.forEach((entry) => {
      if (!entry.isDowned && entry.hp >= 30) return;
      if (Math.abs(py - entry.rig.root.position.y) > 2.4) return;
      const dx = px - entry.rig.root.position.x;
      const dz = pz - entry.rig.root.position.z;
      const dSq = dx * dx + dz * dz;
      if (dSq <= bestDistSq) {
        bestDistSq = dSq;
        bestEntry = entry;
      }
    });
    if (bestEntry) {
      return {
        kind: 'heal_patient',
        uid: bestEntry.id,
        entry: bestEntry,
        label: `Tekan [E] untuk Mengobati ${bestEntry.lastData?.name || 'Warga'} (4 detik)`,
        touchLabel: 'Obati [E]'
      };
    }
  }

  if (!isDriving && rpState.onDuty && (rpState.activeJobId === 'mekanik' || rpState.orgId === 'mekanik' || rpState.activeJobId === 'teknisi' || rpState.orgId === 'bengkel_pusat')) {
    if (bengkelBayBikeMesh && bengkelBayBikeCondition < 100) {
      const bdx = px - bengkelBaySpot.x;
      const bdz = pz - bengkelBaySpot.z;
      if (bdx * bdx + bdz * bdz <= 3.5 * 3.5 && Math.abs(py - 0.14) <= 2.2) {
        return {
          kind: 'repair_bay_bike',
          label: `Tekan [E] untuk Servis Motor Pelanggan (${Math.round(bengkelBayBikeCondition)}%) [5 detik]`,
          touchLabel: 'Servis [E]'
        };
      }
    }
    let bestRemoteBike = null;
    let bestBikeDistSq = 3.5 * 3.5;
    remotePlayers.forEach((entry) => {
      if (!entry.isDriving) return;
      const cond = Number(entry.lastData?.vehicleCondition ?? 100);
      if (cond >= 100) return;
      const dx = px - entry.rig.root.position.x;
      const dz = pz - entry.rig.root.position.z;
      const dSq = dx * dx + dz * dz;
      if (dSq <= bestBikeDistSq && Math.abs(py - entry.rig.root.position.y) <= 2.4) {
        bestBikeDistSq = dSq;
        bestRemoteBike = entry;
      }
    });
    if (bestRemoteBike) {
      return {
        kind: 'repair_remote_bike',
        uid: bestRemoteBike.id,
        entry: bestRemoteBike,
        label: `Tekan [E] untuk Servis Motor ${bestRemoteBike.lastData?.name || 'Warga'} [5 detik]`,
        touchLabel: 'Servis [E]'
      };
    }
    if (rpState.scooterCondition < 100 && scooter && scooter.root) {
      const sdx = px - scooter.root.position.x;
      const sdz = pz - scooter.root.position.z;
      if (sdx * sdx + sdz * sdz <= 3.5 * 3.5 && Math.abs(py - scooter.root.position.y) <= 2.2) {
        return {
          kind: 'repair_local_bike',
          label: `Tekan [E] untuk Servis Motor Anda (${Math.round(rpState.scooterCondition)}%) [5 detik]`,
          touchLabel: 'Servis [E]'
        };
      }
    }
  }

  if (!isDriving && ((rpState.onDuty && (rpState.orgId === 'polres' || rpState.orgId === 'bidang_keamanan' || rpState.activeJobId === 'polres')) || isAdmin)) {
    let bestTarget = null;
    let bestDistSq = 3.2 * 3.2;
    remotePlayers.forEach((entry) => {
      if (Math.abs(py - entry.rig.root.position.y) > 2.4) return;
      const dx = px - entry.rig.root.position.x;
      const dz = pz - entry.rig.root.position.z;
      const dSq = dx * dx + dz * dz;
      if (dSq <= bestDistSq) {
        bestDistSq = dSq;
        bestTarget = entry;
      }
    });
    if (bestTarget) {
      return {
        kind: 'police_menu',
        uid: bestTarget.id,
        entry: bestTarget,
        label: `Tekan [E] untuk Menu Petugas (${bestTarget.lastData?.name || 'Warga'})`,
        touchLabel: 'Petugas [E]'
      };
    }
  }

  if (rpState.onDuty && activeMission && activeMission.flow !== 'mechanic') {
    const allowDriving = activeMission.flow === 'courier' || activeMission.flow === 'ojol' || (activeMission.flow === 'crime_theft' && activeMission.phase === 'deliver');
    if (!isDriving || allowDriving) {
      const mdx = px - activeMission.x;
      const mdz = pz - activeMission.z;
      if (mdx * mdx + mdz * mdz <= 3.4 * 3.4 && Math.abs(py - Number(activeMission.y ?? 0.14)) <= 2.5) {
        return {
          kind: 'mission_step',
          label: `Tekan [E]: ${activeMission.desc}`,
          touchLabel: activeMission.phase === 'pickup'
            ? 'Ambil [E]'
            : (activeMission.phase === 'dropoff' || activeMission.phase === 'deliver' ? 'Antar [E]' : 'Kerjakan [E]')
        };
      }
    }
  }

  return null;
}

function completeMissionStep() {
  if (!rpState.onDuty || !activeMission) return;
  const job = JOB_MAP[activeMission.jobId];
  if (!job) return;

  if (activeMission.flow === 'courier') {
    if (activeMission.phase === 'pickup') {
      setLocalCarryProp('box');
      const dest = pickFarTarget(activeMission.x, activeMission.z, 35);
      const distMeters = Math.max(20, Math.round(Math.hypot(dest.x - activeMission.x, dest.z - activeMission.z)));
      activeMission.phase = 'dropoff';
      activeMission.x = dest.x;
      activeMission.z = dest.z;
      activeMission.y = dest.y ?? 0.14;
      activeMission.distMeters = distMeters;
      activeMission.desc = `Antar Muatan Kargo ke ${dest.name} (${distMeters}m) [E]`;
      showToast(`Muatan kargo diangkat! Antar ke ${dest.name} (${distMeters}m).`);
    } else {
      const distMeters = Number(activeMission.distMeters || 45);
      const pay = Math.round(9000 + distMeters * 165);
      setLocalCarryProp('none');
      awardJobEarnings(pay, `Muatan logistik terkirim (${distMeters}m)`);
      startActiveDutyTask(activeMission.jobId || 'logistik');
    }
  } else if (activeMission.flow === 'fishing') {
    const roll = Math.random();
    const fishId = roll < 0.15 ? 'ikan_patin' : (roll < 0.45 ? 'ikan_mas' : 'ikan_nila');
    const fishDef = INVENTORY_ITEM_MAP.get(fishId);
    if (fishDef) {
      const invRes = addItemToInventory(fishDef.id, fishDef.name, fishDef.icon, fishDef.category, 1);
      if (invRes.ok) {
        saveRpState(true);
        showToast(`🎣 Dapat ${fishDef.icon} ${fishDef.name}! Simpan ke Tas [B] atau jual ke Pengepul Timur (Rp ${Number(fishDef.sellPrice || 0).toLocaleString('id-ID')}).`);
      } else {
        showToast(`Tas Warga penuh (${MAX_INVENTORY_SLOTS} slot)! Jual dulu ke Pengepul Timur.`, true);
      }
    }
    startActiveDutyTask('pemancing');
  } else if (activeMission.flow === 'mining') {
    const roll = Math.random();
    const oreId = roll < 0.15 ? 'bijih_emas' : (roll < 0.45 ? 'bijih_besi' : 'batu_kali');
    const oreDef = INVENTORY_ITEM_MAP.get(oreId);
    if (oreDef) {
      const invRes = addItemToInventory(oreDef.id, oreDef.name, oreDef.icon, oreDef.category, 1);
      if (invRes.ok) {
        saveRpState(true);
        showToast(`⛏️ Berhasil menambang ${oreDef.icon} ${oreDef.name}! Jual ke Pengepul Timur (Rp ${Number(oreDef.sellPrice || 0).toLocaleString('id-ID')}).`);
      } else {
        showToast(`Tas Warga penuh (${MAX_INVENTORY_SLOTS} slot)! Jual dulu ke Pengepul Timur.`, true);
      }
    }
    startActiveDutyTask('penambang');
  } else if (activeMission.flow === 'crime_robbery') {
    const loot = Math.round(30000 + Math.random() * 25000);
    pushCrimeAlertToFirebase(`Pembobolan ${activeMission.targetName || 'ATM/Toko'}`, activeMission.x, activeMission.z);
    awardJobEarnings(loot, `Berhasil membobol ${activeMission.targetName || 'Target'}`);
    startActiveDutyTask('pembobol_atm');
  } else if (activeMission.flow === 'crime_theft') {
    if (activeMission.phase === 'steal') {
      pushCrimeAlertToFirebase(`Pencurian Kendaraan di ${activeMission.targetName || 'Parkiran'}`, activeMission.x, activeMission.z);
      activeMission.phase = 'deliver';
      activeMission.x = -22.0;
      activeMission.z = 66.5;
      activeMission.y = 0.14;
      activeMission.desc = 'Antar Kendaraan Curian ke Gang Penadah (-22, 66) [E]';
      showToast('🚨 Alarm berbunyi! Bawa kendaraan curian ke Gang Penadah (-22, 66) segera!', true);
    } else {
      const payout = Math.round(45000 + Math.random() * 40000);
      awardJobEarnings(payout, 'Kendaraan curian dijual ke Gang Penadah');
      startActiveDutyTask('pencuri_kendaraan');
    }
  } else if (activeMission.flow === 'ojol') {
    if (activeMission.phase === 'pickup') {
      const dest = pickFarTarget(activeMission.x, activeMission.z, 35);
      const distMeters = Math.max(20, Math.round(Math.hypot(dest.x - activeMission.x, dest.z - activeMission.z)));
      activeMission.phase = 'dropoff';
      activeMission.x = dest.x;
      activeMission.z = dest.z;
      activeMission.y = dest.y ?? 0.14;
      activeMission.distMeters = distMeters;
      activeMission.desc = `Antar Penumpang Taksi ke ${dest.name} (${distMeters}m) [E]`;
      showToast(`Penumpang naik! Antar ke ${dest.name} (${distMeters}m).`);
    } else {
      const distMeters = Number(activeMission.distMeters || 45);
      const pay = Math.round(8000 + distMeters * 145);
      awardJobEarnings(pay, `Order Taksi selesai (${distMeters}m)`);
      startActiveDutyTask(activeMission.jobId || 'jurnalis_taksi');
    }
  } else if (activeMission.flow === 'pasbaru_stock' || activeMission.flow === 'barista_stock') {
    const propType = activeMission.flow === 'pasbaru_stock' ? 'box' : 'tray';
    if (activeMission.phase === 'pickup') {
      setLocalCarryProp(propType);
      const d = job.dropoffSpot;
      activeMission.phase = 'dropoff';
      activeMission.x = d.x;
      activeMission.z = d.z;
      activeMission.y = d.y ?? 0.14;
      activeMission.desc = d.desc;
      showToast(propType === 'box'
        ? 'Kardus stok diambil! Antar ke etalase kasir.'
        : 'Nampan sajian kopi & kuliner diambil! Antar ke Etalase Warung.');
    } else {
      setLocalCarryProp('none');
      if (job.bizId && job.bizCut) {
        addBusinessTreasury(job.bizId, job.bizCut);
      }
      awardJobEarnings(job.reward || 18000, `${job.shortTitle} selesai`);
      startActiveDutyTask(job.id);
    }
  } else if (Array.isArray(job.checkpoints) && job.checkpoints.length > 0) {
    const nextIdx = (activeMission.stepIdx || 0) + 1;
    if (nextIdx < job.checkpoints.length) {
      const nextCp = job.checkpoints[nextIdx];
      activeMission.stepIdx = nextIdx;
      activeMission.x = nextCp.x;
      activeMission.z = nextCp.z;
      activeMission.y = nextCp.y ?? 0.14;
      activeMission.desc = nextCp.desc;
      showToast(`Lanjut: ${nextCp.desc}`);
    } else {
      awardJobEarnings(job.reward || 22000, `${job.shortTitle} selesai`);
      startActiveDutyTask(job.id);
    }
  }
}

function startPhysicalAction(ctx) {
  if (activeAction || rpState.isDowned || isDriving) return;
  cancelLocalEmotePose(true);
  if (ctx.kind === 'heal_patient') {
    activeAction = {
      kind: 'heal_patient',
      uid: ctx.uid,
      entry: ctx.entry,
      label: 'Mengobati Warga...',
      durationSec: 4.0,
      elapsedSec: 0,
      targetX: ctx.entry.rig.root.position.x,
      targetY: ctx.entry.rig.root.position.y + 2.55,
      targetZ: ctx.entry.rig.root.position.z,
      color: '#34d399'
    };
  } else if (ctx.kind === 'repair_bay_bike') {
    activeAction = {
      kind: 'repair_bay_bike',
      label: 'Memperbaiki Motor...',
      durationSec: 5.0,
      elapsedSec: 0,
      targetX: bengkelBaySpot.x,
      targetY: 2.15,
      targetZ: bengkelBaySpot.z,
      color: '#38bdf8'
    };
  } else if (ctx.kind === 'repair_local_bike') {
    activeAction = {
      kind: 'repair_local_bike',
      label: 'Memperbaiki Motor...',
      durationSec: 5.0,
      elapsedSec: 0,
      targetX: scooter.root.position.x,
      targetY: scooter.root.position.y + 2.05,
      targetZ: scooter.root.position.z,
      color: '#38bdf8'
    };
  } else if (ctx.kind === 'repair_remote_bike') {
    activeAction = {
      kind: 'repair_remote_bike',
      uid: ctx.uid,
      entry: ctx.entry,
      label: 'Memperbaiki Motor...',
      durationSec: 5.0,
      elapsedSec: 0,
      targetX: ctx.entry.rig.root.position.x,
      targetY: ctx.entry.rig.root.position.y + 2.45,
      targetZ: ctx.entry.rig.root.position.z,
      color: '#38bdf8'
    };
  }
  if (activeAction) {
    drawWorldProgressBar(activeAction.label, 0, activeAction.color);
    worldProgSprite.position.set(activeAction.targetX, activeAction.targetY, activeAction.targetZ);
    worldProgSprite.visible = true;
  }
}

function completePhysicalAction(act) {
  worldProgSprite.visible = false;
  activeAction = null;
  if (act.kind === 'heal_patient') {
    if (fbApi && fbDb && act.uid) {
      fbApi.push(fbApi.ref(fbDb, `admin_actions/${act.uid}`), {
        type: 'heal_revive',
        by: rpState.playerName,
        createdAt: Date.now()
      }).catch(() => {});
    }
    addOrgTreasury(rpState.orgId === 'ems' ? 'ems' : 'bidang_kesehatan', 15000);
    let healPay = 30000;
    if (cityPolicyState.priorityProgram === 'sehat' && getCityTreasuryBalance() >= 10000) {
      addOrgTreasury('pemkot', -10000);
      healPay += 10000;
    }
    awardJobEarnings(healPay, cityPolicyState.priorityProgram === 'sehat' ? 'Berhasil mengobati warga (+Insentif Priangan Sehat)' : 'Berhasil mengobati warga');
  } else if (act.kind === 'repair_bay_bike') {
    bengkelBayBikeCondition = 100;
    addBusinessTreasury('bengkel', 12000);
    awardJobEarnings(26000, 'Servis Motor Pelanggan selesai');
    window.setTimeout(() => {
      bengkelBayBikeCondition = 42;
    }, 12000);
  } else if (act.kind === 'repair_local_bike') {
    rpState.scooterCondition = 100;
    saveRpState();
    syncLocalPlayer(performance.now(), true);
    addBusinessTreasury('bengkel', 12000);
    awardJobEarnings(26000, 'Servis Motor selesai');
  } else if (act.kind === 'repair_remote_bike') {
    if (fbApi && fbDb && act.uid) {
      fbApi.push(fbApi.ref(fbDb, `admin_actions/${act.uid}`), {
        type: 'repair_vehicle',
        by: rpState.playerName,
        createdAt: Date.now()
      }).catch(() => {});
    }
    addBusinessTreasury('bengkel', 12000);
    awardJobEarnings(26000, 'Servis Motor Warga selesai');
  } else if (act.kind === 'bank_heist') {
    lastBankVaultAlertAt = Date.now();
    const heistCash = 30000;
    const applyHeist = typeof executeMoneyTransaction === 'function'
      ? executeMoneyTransaction({ account: 'cash', delta: heistCash, reason: 'bank_heist', txKey: 'bank_heist', cooldownMs: 5000 })
      : Promise.resolve({ ok: (() => { rpState.cash += heistCash; return true; })() });
    applyHeist.then((res) => {
      if (!res.ok) return;
      saveRpState(false);
      updateRpHud(true);
      syncLocalPlayer(performance.now(), true);
      const alertText = `[ALERT BANK PRIANGAN] Sensor Brankas Besi aktif! Terdeteksi pembobolan brankas oleh ${rpState.playerName}. Unit Polres harap segera merapat!`;
      if (isOnlineConnected && fbApi && fbDb) {
        fbApi.push(fbApi.ref(fbDb, 'announcements'), {
          text: alertText,
          adminName: 'Sistem Keamanan Bank',
          adminUid: myPlayerId,
          createdAt: Date.now()
        }).catch(() => {});
      } else {
        showServerAnnouncement(alertText, 'Sistem Keamanan Bank');
        appendChatMessage({ type: 'ann', name: 'Sistem Keamanan Bank', text: alertText, isAdmin: false });
      }
      showToast(`💰 Skenario RP Brankas Bank berhasil! +${formatRupiah(heistCash)} & alarm ke Polres aktif!`);
    });
  }
}

let lastBankVaultAlertAt = 0;

async function handleHospitalBedHeal() {
  if (rpState.hp >= 100 && rpState.hunger >= 80 && rpState.thirst >= 80) {
    showToast('Kondisi kesehatanmu sudah prima! Tidak perlu perawatan IGD.');
    return;
  }
  const pricing = getDinkesSubsidizedPricing(15000, false);
  let paid = pricing.citizenPay;
  let isFreeEmergency = false;
  if (rpState.cash < paid) {
    if (rpState.hp < 50) {
      paid = 0;
      isFreeEmergency = true;
    } else {
      showToast(`Uang tunai tidak cukup! Biaya IGD: ${formatRupiah(paid)}`, true);
      return;
    }
  }
  if (paid > 0) {
    const tx = typeof executeMoneyTransaction === 'function'
      ? await executeMoneyTransaction({ account: 'cash', delta: -paid, reason: 'hospital_igd', txKey: 'hospital_igd', cooldownMs: 1200 })
      : { ok: (() => { rpState.cash -= paid; return true; })() };
    if (!tx.ok) {
      showToast(`Uang tunai tidak cukup! Biaya IGD: ${formatRupiah(paid)}`, true);
      return;
    }
    let emsCredit = paid;
    if (pricing.isSubsidized && pricing.subsidyPay > 0 && getCityTreasuryBalance() >= pricing.subsidyPay) {
      addOrgTreasury('pemkot', -pricing.subsidyPay);
      emsCredit += pricing.subsidyPay;
    }
    addOrgTreasury('ems', emsCredit);
  }
  rpState.hp = 100;
  rpState.hunger = Math.max(rpState.hunger, 80);
  rpState.thirst = Math.max(rpState.thirst, 80);
  rpState.stamina = Math.max(rpState.stamina ?? 100, 80);
  saveRpState(true);
  updateRpHud(true);
  syncLocalPlayer(performance.now(), true);
  if (isFreeEmergency) {
    showToast('🏥 Penanganan Darurat IGD gratis! Darah & energi dipulihkan ke 100%.');
  } else if (pricing.isSubsidized) {
    showToast(`🏥 Perawatan IGD selesai (${formatRupiah(paid)} · Subsidi Priangan Sehat 50%)!`);
  } else {
    showToast(`🏥 Perawatan IGD selesai (${formatRupiah(paid)})! Darah pulih 100%.`);
  }
}

function handleBankVaultScenario() {
  const isPoliceUnit = rpState.orgId === 'polres' || rpState.orgId === 'bidang_keamanan' || rpState.activeJobId === 'polres';
  if (isPoliceUnit) {
    showToast('🔒 Brankas Besi Bank Priangan aman terkunci & terpantau patroli Polres.');
    return;
  }
  const now = Date.now();
  const cooldownRemain = Math.ceil((lastBankVaultAlertAt + 90000 - now) / 1000);
  if (lastBankVaultAlertAt > 0 && cooldownRemain > 0) {
    showToast(`🚨 Sensor Brankas Bank sedang lockdown (${cooldownRemain} dtk lagi).`, true);
    return;
  }
  if (activeAction || rpState.isDowned || isDriving) return;
  const bankRoom = INTERIOR_ROOMS.bank_keuangan || { x: 1200, y: -500, z: 0 };
  activeAction = {
    kind: 'bank_heist',
    label: 'Membobol Brankas Bank...',
    durationSec: 5.0,
    elapsedSec: 0,
    targetX: bankRoom.x + 6.1,
    targetY: bankRoom.y + 2.1,
    targetZ: bankRoom.z + 0.45,
    color: '#f59e0b'
  };
  drawWorldProgressBar(activeAction.label, 0, activeAction.color);
  worldProgSprite.position.set(activeAction.targetX, activeAction.targetY, activeAction.targetZ);
  worldProgSprite.visible = true;
}

function canTriggerInteractionNow(minGapMs = 280) {
  const now = performance.now();
  if (now - _lastInteractTriggerMs < minGapMs) return false;
  _lastInteractTriggerMs = now;
  return true;
}

function handleUnifiedContextAction() {
  if (activeModal) {
    if (activeModal !== 'invite' && activeModal !== 'settings') closeModal();
    return;
  }
  if (rpState.isDowned) {
    showToast('Anda sedang pingsan! Tunggu pertolongan EMS atau tekan [R] untuk Respawn.', true);
    return;
  }
  if (activeAction) return;
  if (!canTriggerInteractionNow(280)) return;

  // Saat berkendara: [F] tetap memprioritaskan turun kendaraan (kecuali [E] simpan garasi via triggerPrimaryInteraction)
  if (isDriving) {
    toggleScooterMount();
    if (typeof updateTouchButtonLabels === 'function') updateTouchButtonLabels();
    return;
  }

  // Bandingkan jarak ke kendaraan aktif pribadi vs aksi kontekstual/marker terdekat
  const px = player?.root?.position?.x ?? 0;
  const pz = player?.root?.position?.z ?? 0;
  const ctxAction = findNearbyContextAction();
  const hasOwnVeh = Boolean(!rpState.vehicleStored && scooter?.root?.visible && player?.root?.position?.y >= -50);
  const vehMountRange = scooter?.driverPose === 'car' ? 3.8 : 3.2;
  const vehDist = hasOwnVeh
    ? Math.hypot(px - scooter.root.position.x, pz - scooter.root.position.z)
    : Infinity;
  const nearOwnVeh = vehDist <= vehMountRange;
  const markerDist = nearestInteractable
    ? Math.hypot(px - nearestInteractable.x, pz - nearestInteractable.z)
    : Infinity;

  if (ctxAction) {
    cancelLocalEmotePose(true);
    _executeContextAction(ctxAction);
    return;
  }

  if (nearOwnVeh && vehDist <= markerDist) {
    cancelLocalEmotePose(true);
    toggleScooterMount();
    if (typeof updateTouchButtonLabels === 'function') updateTouchButtonLabels();
    return;
  }

  if (nearestInteractable) {
    cancelLocalEmotePose(true);
    _executeNearestInteractable();
    return;
  }

  if (nearbyTransferTarget) {
    cancelLocalEmotePose(true);
    openModal('transfer', {
      mode: 'nearby',
      targetUid: nearbyTransferTarget.uid,
      targetName: nearbyTransferTarget.name
    });
  } else if (currentInterior !== null) {
    teleportExitInterior();
  }
}

function _executeContextAction(ctxAction) {
  if (ctxAction.kind === 'store_garage') {
    if (typeof storePersonalVehicle === 'function') storePersonalVehicle();
  } else if (ctxAction.kind === 'police_menu') {
    openModal('police_rp', { targetUid: ctxAction.uid });
  } else if (ctxAction.kind === 'mission_step') {
    completeMissionStep();
  } else {
    startPhysicalAction(ctxAction);
  }
}

function triggerPrimaryInteraction() {
  if (activeModal) {
    if (activeModal !== 'invite' && activeModal !== 'settings') closeModal();
    return;
  }
  if (rpState.isDowned) {
    showToast('Anda sedang pingsan! Tunggu pertolongan EMS atau tekan [R] untuk Respawn.', true);
    return;
  }
  if (activeAction) return;
  if (!canTriggerInteractionNow(280)) return;

  const ctxAction = findNearbyContextAction();
  if (ctxAction) {
    cancelLocalEmotePose(true);
    _executeContextAction(ctxAction);
    return;
  }
  _executeNearestInteractable();
}

function _executeNearestInteractable() {

  if (!nearestInteractable) {
    if (!isDriving && nearbyTransferTarget) {
      openModal('transfer', {
        mode: 'nearby',
        targetUid: nearbyTransferTarget.uid,
        targetName: nearbyTransferTarget.name
      });
    } else if (currentInterior !== null) {
      teleportExitInterior();
    }
    return;
  }
  if (nearestInteractable.type === 'enter_interior') {
    const ext = nearestInteractable.extra || {};
    teleportToInterior(ext.interiorId, ext.returnPos || null, ext.buildingName || '', ext.houseId || null);
  } else if (nearestInteractable.type === 'exit_interior') {
    teleportExitInterior();
  } else if (nearestInteractable.type === 'job_pos') {
    toggleDutyStatus(nearestInteractable.extra.jobId);
  } else if (nearestInteractable.type === 'finance_desk') {
    if (hasFinancePanelAccess()) {
      openModal('org', { focusFinance: true });
    } else {
      showToast('Akses Manajemen Keuangan khusus Staf/Kepala Bidang Keuangan atau Wali Kota.', true);
    }
  } else if (nearestInteractable.type === 'self_service_kiosk') {
    openModal('self_service', nearestInteractable.extra);
  } else if (nearestInteractable.type === 'hospital_bed') {
    handleHospitalBedHeal();
  } else if (nearestInteractable.type === 'home_kitchen') {
    openModal('kitchen');
  } else if (nearestInteractable.type === 'home_bed') {
    handleHomeBedRest();
  } else if (nearestInteractable.type === 'home_stash') {
    openModal('stash');
  } else if (nearestInteractable.type === 'paguyuban_desk') {
    openModal('paguyuban');
  } else if (nearestInteractable.type === 'black_market') {
    if ((rpState.streetRep || 0) < 10 && !isAdmin) {
      showToast(`🔒 Pasar Gelap Gang Penadah butuh Reputasi Jalanan minimal 10 (Anda: ${rpState.streetRep || 0}).`, true);
    } else {
      openModal('blackmarket');
    }
  } else if (nearestInteractable.type === 'sirkuit_race') {
    if (typeof startOrCancelCircuitTimeTrial === 'function') startOrCancelCircuitTimeTrial();
  } else if (nearestInteractable.type === 'npc_backup_ems') {
    handleHospitalBedHeal();
  } else if (nearestInteractable.type === 'npc_backup_warung') {
    openModal('warung');
  } else if (nearestInteractable.type === 'npc_backup_mekanik') {
    if (typeof handleBackupMechanicRepair === 'function') handleBackupMechanicRepair();
  } else if (nearestInteractable.type === 'garage') {
    openModal('vehicle', { mode: 'garage' });
  } else if (nearestInteractable.type === 'noticeboard') {
    openModal('noticeboard');
  } else if (nearestInteractable.type === 'bank_vault') {
    handleBankVaultScenario();
  } else {
    openModal(nearestInteractable.type, nearestInteractable.extra);
  }
}

// Referensi & State Kontrol Layar Sentuh (Virtual Joystick, Kamera Touch-Drag & Tombol Aksi)

// =========================================================================
// 8. FISIKA PEMAIN, KOLISI SLIDING & KAMERA THIRD-PERSON
// =========================================================================
const PLAYER_RADIUS = 0.42;
const WALK_SPEED = 5.4;
const SPRINT_SPEED = 9.2;
const JUMP_FORCE = 7.4;
const GRAVITY = 20.0;

let velocityY = 0;
let isGrounded = true;
let walkCycleTime = 0;
let currentFacing = Math.PI;
let currentCamDist = CAMERA_DIST;

// Vektor pre-alokasi (nol GC di dalam loop render)
function resolveColliderList(list, pos, y, radius) {
  for (let i = 0; i < list.length; i++) {
    const c = list[i];
    if (y >= c.maxY || y + 1.65 <= c.minY) continue;

    const closestX = THREE.MathUtils.clamp(pos.x, c.minX, c.maxX);
    const closestZ = THREE.MathUtils.clamp(pos.z, c.minZ, c.maxZ);
    const dx = pos.x - closestX;
    const dz = pos.z - closestZ;
    const distSq = dx * dx + dz * dz;

    if (distSq < radius * radius) {
      if (distSq > 1e-6) {
        const dist = Math.sqrt(distSq);
        const overlap = radius - dist;
        pos.x += (dx / dist) * overlap;
        pos.z += (dz / dist) * overlap;
      } else {
        const leftPen = pos.x - c.minX;
        const rightPen = c.maxX - pos.x;
        const topPen = pos.z - c.minZ;
        const bottomPen = c.maxZ - pos.z;
        const minPen = Math.min(leftPen, rightPen, topPen, bottomPen);
        if (minPen === leftPen) pos.x = c.minX - radius;
        else if (minPen === rightPen) pos.x = c.maxX + radius;
        else if (minPen === topPen) pos.z = c.minZ - radius;
        else pos.z = c.maxZ + radius;
      }
    }
  }
}

function resolveVehicleOBBCollisions(pos, y, radius = PLAYER_RADIUS, options = {}) {
  if (typeof getActiveVehicleColliders !== 'function') return;
  const ignoreRoot = options && options.ignoreVehicleRoot ? options.ignoreVehicleRoot : null;
  const vehicles = getActiveVehicleColliders(ignoreRoot);
  for (let i = 0; i < vehicles.length; i++) {
    const v = vehicles[i];
    const bodyH = Number(v.bodyHeight || 1.65);
    if (y >= v.y + bodyH || y + 1.65 <= v.y - 0.15) continue;

    const hw = Number(v.halfWidth || 0.7);
    const hl = Number(v.halfLength || 1.6);
    const dx = pos.x - v.x;
    const dz = pos.z - v.z;
    const rotY = Number(v.rotY || 0);
    const cosY = Math.cos(rotY);
    const sinY = Math.sin(rotY);

    // Transform ke ruang lokal kendaraan (+Z = depan [sinY, cosY], +X = kanan [cosY, -sinY])
    const localX = dx * cosY - dz * sinY;
    const localZ = dx * sinY + dz * cosY;

    const clampedX = Math.max(-hw, Math.min(hw, localX));
    const clampedZ = Math.max(-hl, Math.min(hl, localZ));
    const diffX = localX - clampedX;
    const diffZ = localZ - clampedZ;
    const distSq = diffX * diffX + diffZ * diffZ;

    if (distSq < radius * radius) {
      let pushLX = 0;
      let pushLZ = 0;
      if (distSq > 1e-6) {
        const dist = Math.sqrt(distSq);
        const overlap = radius - dist;
        pushLX = (diffX / dist) * overlap;
        pushLZ = (diffZ / dist) * overlap;
      } else {
        const leftPen = localX + hw;
        const rightPen = hw - localX;
        const backPen = localZ + hl;
        const frontPen = hl - localZ;
        const minPen = Math.min(leftPen, rightPen, backPen, frontPen);
        if (minPen === leftPen) pushLX = -(leftPen + radius);
        else if (minPen === rightPen) pushLX = rightPen + radius;
        else if (minPen === backPen) pushLZ = -(backPen + radius);
        else pushLZ = frontPen + radius;
      }

      // Kembalikan vektor dorong ke ruang dunia agar karakter bergeser mulus di sisi bodi mobil
      pos.x += pushLX * cosY + pushLZ * sinY;
      pos.z += -pushLX * sinY + pushLZ * cosY;
    }
  }
}

function resolveCollisions(pos, y, radius = PLAYER_RADIUS, options = {}) {
  resolveColliderList(colliders, pos, y, radius);
  resolveColliderList(dynColliders, pos, y, radius);
  if (!options || options.includeVehicles !== false) {
    resolveVehicleOBBCollisions(pos, y, radius, options);
  }
  if (y >= -50) {
    pos.x = THREE.MathUtils.clamp(pos.x, -WORLD_LIMIT_X, dynamicWorldLimitX);
    pos.z = THREE.MathUtils.clamp(pos.z, -WORLD_LIMIT_Z, dynamicWorldLimitZ);
  }
}

function shortestAngleLerp(a, b, t) {
  let diff = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return a + diff * t;
}

// =========================================================================
// 9. GAME LOOP (THREE.CLOCK + DELTA TIME)
// =========================================================================


function updateFlyPlayer(delta) {
  const kbFwd = (keys['KeyW'] || keys['ArrowUp'] ? 1 : 0) - (keys['KeyS'] || keys['ArrowDown'] ? 1 : 0);
  const kbStrafe = (keys['KeyD'] || keys['ArrowRight'] ? 1 : 0) - (keys['KeyA'] || keys['ArrowLeft'] ? 1 : 0);
  const forwardInput = THREE.MathUtils.clamp(kbFwd + joyForward, -1, 1);
  const strafeInput = THREE.MathUtils.clamp(kbStrafe + joyStrafe, -1, 1);
  const vertInput = (keys['Space'] || touchJumpHeld ? 1 : 0) - (keys['KeyC'] || keys['ControlLeft'] ? 1 : 0);
  const isFast = Boolean(keys['ShiftLeft'] || keys['ShiftRight'] || touchSprintActive);
  const flySpeed = isFast ? 32.0 : 18.0;

  _camForward.set(-Math.sin(cameraYaw), 0, -Math.cos(cameraYaw));
  _camRight.set(Math.cos(cameraYaw), 0, -Math.sin(cameraYaw));

  _moveDir.set(0, 0, 0);
  _moveDir.addScaledVector(_camForward, forwardInput);
  _moveDir.addScaledVector(_camRight, strafeInput);

  if (_moveDir.lengthSq() > 0.001) {
    _moveDir.normalize();
    player.root.position.x += _moveDir.x * flySpeed * delta;
    player.root.position.z += _moveDir.z * flySpeed * delta;
    const targetAngle = Math.atan2(_moveDir.x, _moveDir.z);
    currentFacing = shortestAngleLerp(currentFacing, targetAngle, 1 - Math.exp(-14 * delta));
    player.root.rotation.y = currentFacing;
  }

  const isUndergroundFly = player.root.position.y < -50;
  player.root.position.y = THREE.MathUtils.clamp(
    player.root.position.y + vertInput * flySpeed * 0.75 * delta,
    isUndergroundFly ? -500.0 : 0.14,
    isUndergroundFly ? -495.5 : 75
  );
  if (!isUndergroundFly) {
    player.root.position.x = THREE.MathUtils.clamp(player.root.position.x, -WORLD_LIMIT_X, dynamicWorldLimitX);
    player.root.position.z = THREE.MathUtils.clamp(player.root.position.z, -WORLD_LIMIT_Z, dynamicWorldLimitZ);
  } else {
    resolveCollisions(player.root.position, player.root.position.y, PLAYER_RADIUS);
  }
  player.shadowDisc.visible = false;
  player.bodyRig.rotation.x = 0;
  if (player.torsoGroup) player.torsoGroup.rotation.set(0.18, 0, 0);
  if (player.headGroup) player.headGroup.rotation.set(-0.14, 0, 0);
  player.leftLeg.rotation.x = 0.15;
  player.rightLeg.rotation.x = -0.15;
  if (player.leftCalf) player.leftCalf.rotation.x = 0.22;
  if (player.rightCalf) player.rightCalf.rotation.x = 0.12;
  player.leftArm.rotation.x = -0.35;
  player.rightArm.rotation.x = -0.35;
  if (player.leftForearm) player.leftForearm.rotation.x = -0.35;
  if (player.rightForearm) player.rightForearm.rotation.x = -0.35;
}

function updatePlayer(delta) {
  if (isFlyMode && isAdmin) {
    updateFlyPlayer(delta);
    return;
  }
  if (isDriving) {
    updateScooter(delta);
    return;
  }

  if (rpState.isDowned) {
    velocityY -= GRAVITY * delta;
    player.root.position.y += velocityY * delta;
    const groundY = getGroundHeight(player.root.position.x, player.root.position.z, player.root.position.y);
    if (player.root.position.y <= groundY) {
      player.root.position.y = groundY;
      velocityY = 0;
      isGrounded = true;
    }
    player.bodyRig.position.y = -0.52;
    player.bodyRig.rotation.x = 0.72;
    if (player.torsoGroup) {
      player.torsoGroup.rotation.set(0.08, 0, 0);
      player.torsoGroup.position.y = player.baseTorsoY ?? 0.04;
    }
    if (player.headGroup) player.headGroup.rotation.set(0.15, 0, 0);
    player.leftLeg.rotation.x = -1.1;
    player.rightLeg.rotation.x = -1.1;
    if (player.leftCalf) player.leftCalf.rotation.x = 0.65;
    if (player.rightCalf) player.rightCalf.rotation.x = 0.55;
    player.leftArm.rotation.x = -0.35;
    player.rightArm.rotation.x = -0.35;
    if (player.leftForearm) player.leftForearm.rotation.x = -0.45;
    if (player.rightForearm) player.rightForearm.rotation.x = -0.45;
    player.leftArm.rotation.z = 0;
    player.rightArm.rotation.z = 0;
    return;
  }

  player.bodyRig.rotation.x = 0;
  const isCuffedNow = Number(rpState.cuffedUntil || 0) > Date.now();

  const kbFwd = (keys['KeyW'] || keys['ArrowUp'] ? 1 : 0) - (keys['KeyS'] || keys['ArrowDown'] ? 1 : 0);
  const kbStrafe = (keys['KeyD'] || keys['ArrowRight'] ? 1 : 0) - (keys['KeyA'] || keys['ArrowLeft'] ? 1 : 0);
  const forwardInput = THREE.MathUtils.clamp(kbFwd + joyForward, -1, 1);
  const strafeInput = THREE.MathUtils.clamp(kbStrafe + joyStrafe, -1, 1);
  const isSprinting = !isCuffedNow && (rpState.stamina ?? 100) > 6 && Boolean(keys['ShiftLeft'] || keys['ShiftRight'] || touchSprintActive);

  _camForward.set(-Math.sin(cameraYaw), 0, -Math.cos(cameraYaw));
  _camRight.set(Math.cos(cameraYaw), 0, -Math.sin(cameraYaw));

  _moveDir.set(0, 0, 0);
  _moveDir.addScaledVector(_camForward, forwardInput);
  _moveDir.addScaledVector(_camRight, strafeInput);

  const isMoving = _moveDir.lengthSq() > 0.001;
  const exhaustedFactor = (rpState.stamina ?? 100) <= 5 ? 0.78 : 1.0;
  const moveSpeed = (isCuffedNow ? WALK_SPEED * 0.65 : (isSprinting ? SPRINT_SPEED : WALK_SPEED)) * exhaustedFactor;

  if (isMoving) {
    _moveDir.normalize();
    player.root.position.x += _moveDir.x * moveSpeed * delta;
    player.root.position.z += _moveDir.z * moveSpeed * delta;

    const targetAngle = Math.atan2(_moveDir.x, _moveDir.z);
    currentFacing = shortestAngleLerp(currentFacing, targetAngle, 1 - Math.exp(-14 * delta));
    player.root.rotation.y = currentFacing;
  }

  resolveCollisions(player.root.position, player.root.position.y);

  if ((keys['Space'] || touchJumpHeld) && isGrounded && !isCuffedNow) {
    velocityY = JUMP_FORCE;
    isGrounded = false;
  }

  velocityY -= GRAVITY * delta;
  player.root.position.y += velocityY * delta;

  const groundY = getGroundHeight(player.root.position.x, player.root.position.z, player.root.position.y);
  if (player.root.position.y <= groundY) {
    player.root.position.y = groundY;
    velocityY = 0;
    isGrounded = true;
  } else if (player.root.position.y > groundY + 0.08 && velocityY === 0) {
    isGrounded = false;
  }

  const heightAboveGround = Math.max(0, player.root.position.y - groundY);
  player.shadowDisc.position.y = -heightAboveGround + 0.02;
  const shadowScale = Math.max(0.55, 1 - heightAboveGround * 0.18);
  player.shadowDisc.scale.setScalar(shadowScale);

  const isCarrying = rpState.carryProp === 'box' || rpState.carryProp === 'tray';
  const animEase = 1 - Math.exp(-12 * delta);
  const tNow = clock.elapsedTime;
  const basePelvisY = player.basePelvisY ?? 0.90;
  const baseTorsoY = player.baseTorsoY ?? 0.04;

  if (!isGrounded) {
    const airEase = 1 - Math.exp(-10 * delta);
    player.leftLeg.rotation.x = THREE.MathUtils.lerp(player.leftLeg.rotation.x, -0.32, airEase);
    player.rightLeg.rotation.x = THREE.MathUtils.lerp(player.rightLeg.rotation.x, 0.24, airEase);
    if (player.leftCalf) player.leftCalf.rotation.x = THREE.MathUtils.lerp(player.leftCalf.rotation.x, 0.58, airEase);
    if (player.rightCalf) player.rightCalf.rotation.x = THREE.MathUtils.lerp(player.rightCalf.rotation.x, 0.36, airEase);
    player.leftArm.rotation.x = THREE.MathUtils.lerp(player.leftArm.rotation.x, -0.46, airEase);
    player.rightArm.rotation.x = THREE.MathUtils.lerp(player.rightArm.rotation.x, -0.46, airEase);
    if (player.leftForearm) player.leftForearm.rotation.x = THREE.MathUtils.lerp(player.leftForearm.rotation.x, -0.55, airEase);
    if (player.rightForearm) player.rightForearm.rotation.x = THREE.MathUtils.lerp(player.rightForearm.rotation.x, -0.55, airEase);
    if (player.torsoGroup) {
      player.torsoGroup.rotation.x = THREE.MathUtils.lerp(player.torsoGroup.rotation.x, 0.12, airEase);
      player.torsoGroup.rotation.y = THREE.MathUtils.lerp(player.torsoGroup.rotation.y, 0, airEase);
    }
    if (player.headGroup) player.headGroup.rotation.x = THREE.MathUtils.lerp(player.headGroup.rotation.x, -0.08, airEase);
  } else if (isMoving) {
    const cycleSpeed = isSprinting ? 13.8 : 9.2;
    const swingAmp = isSprinting ? 0.72 : 0.48;
    walkCycleTime += delta * cycleSpeed;
    const sinW = Math.sin(walkCycleTime);
    const cosW = Math.cos(walkCycleTime);
    const swing = sinW * swingAmp;

    // Ayunan paha & lengan berlawanan secara natural
    player.leftLeg.rotation.x = THREE.MathUtils.lerp(player.leftLeg.rotation.x, swing, animEase);
    player.rightLeg.rotation.x = THREE.MathUtils.lerp(player.rightLeg.rotation.x, -swing, animEase);

    // Tekukan lutut (menekuk ke belakang saat fase ayunan kaki)
    const kneeAmp = isSprinting ? 0.85 : 0.50;
    const leftKneeTarget = Math.max(0.06, (-sinW * 0.6 + 0.35) * kneeAmp);
    const rightKneeTarget = Math.max(0.06, (sinW * 0.6 + 0.35) * kneeAmp);
    if (player.leftCalf) player.leftCalf.rotation.x = THREE.MathUtils.lerp(player.leftCalf.rotation.x, leftKneeTarget, animEase);
    if (player.rightCalf) player.rightCalf.rotation.x = THREE.MathUtils.lerp(player.rightCalf.rotation.x, rightKneeTarget, animEase);

    // Ayunan bahu + tekukan siku halus (lebih dalam saat berlari)
    const armSwingAmp = isSprinting ? 0.90 : 0.75;
    player.leftArm.rotation.x = THREE.MathUtils.lerp(player.leftArm.rotation.x, -swing * armSwingAmp, animEase);
    player.rightArm.rotation.x = THREE.MathUtils.lerp(player.rightArm.rotation.x, swing * armSwingAmp, animEase);
    const elbowBase = isSprinting ? -0.95 : -0.32;
    const elbowDyn = isSprinting ? 0.30 : 0.16;
    if (player.leftForearm) player.leftForearm.rotation.x = THREE.MathUtils.lerp(player.leftForearm.rotation.x, elbowBase - Math.max(0, -sinW) * elbowDyn, animEase);
    if (player.rightForearm) player.rightForearm.rotation.x = THREE.MathUtils.lerp(player.rightForearm.rotation.x, elbowBase - Math.max(0, sinW) * elbowDyn, animEase);

    // Pantulan pinggul (bob) & putaran bahu berlawanan + condong ke depan saat sprint
    const bobAmp = isSprinting ? 0.055 : 0.028;
    player.bodyRig.position.y = THREE.MathUtils.lerp(player.bodyRig.position.y, Math.abs(cosW) * bobAmp, animEase);
    if (player.pelvisGroup) {
      player.pelvisGroup.position.y = basePelvisY;
      player.pelvisGroup.rotation.y = THREE.MathUtils.lerp(player.pelvisGroup.rotation.y, sinW * 0.06, animEase);
      player.pelvisGroup.rotation.z = THREE.MathUtils.lerp(player.pelvisGroup.rotation.z, cosW * (isSprinting ? 0.03 : 0.018), animEase);
    }
    const targetLean = isSprinting ? 0.19 : 0.05;
    if (player.torsoGroup) {
      player.torsoGroup.position.y = THREE.MathUtils.lerp(player.torsoGroup.position.y, baseTorsoY, animEase);
      player.torsoGroup.rotation.x = THREE.MathUtils.lerp(player.torsoGroup.rotation.x, targetLean, animEase);
      player.torsoGroup.rotation.y = THREE.MathUtils.lerp(player.torsoGroup.rotation.y, -sinW * (isSprinting ? 0.12 : 0.075), animEase);
    }
    if (player.headGroup) {
      player.headGroup.rotation.x = THREE.MathUtils.lerp(player.headGroup.rotation.x, -targetLean * 0.80, animEase);
      player.headGroup.rotation.y = THREE.MathUtils.lerp(player.headGroup.rotation.y, sinW * 0.04, animEase);
    }
  }

  if (isMoving || isDriving || rpState.isDowned || isCuffedNow || isCarrying || activeAction) {
    cancelLocalEmotePose(true);
  }

  if (isDriving || !isGrounded || isMoving || isCuffedNow || isCarrying || localEmotePose === 'none') {
    player.leftArm.rotation.z = THREE.MathUtils.lerp(player.leftArm.rotation.z, isMoving ? -0.06 : -0.05, animEase);
    player.rightArm.rotation.z = THREE.MathUtils.lerp(player.rightArm.rotation.z, isMoving ? 0.06 : 0.05, animEase);
  }

  if (!isDriving && isGrounded && !isMoving && !rpState.isDowned && !isCuffedNow && !isCarrying && localEmotePose !== 'none') {
    if (player.torsoGroup) {
      player.torsoGroup.rotation.set(0, 0, 0);
      player.torsoGroup.position.y = baseTorsoY + Math.sin(tNow * 2.0) * 0.008;
    }
    if (player.pelvisGroup) {
      player.pelvisGroup.rotation.set(0, 0, 0);
    }
    if (player.headGroup) {
      player.headGroup.rotation.set(Math.sin(tNow * 2.0 - 0.5) * 0.018, 0, 0);
    }
    if (player.leftCalf) player.leftCalf.rotation.x = 0;
    if (player.rightCalf) player.rightCalf.rotation.x = 0;
    if (player.leftForearm) player.leftForearm.rotation.x = -0.18;
    if (player.rightForearm) player.rightForearm.rotation.x = -0.18;

    if (localEmotePose === 'sit') {
      player.bodyRig.position.y = -0.34;
      player.leftLeg.rotation.x = -1.35;
      player.rightLeg.rotation.x = -1.35;
      if (player.leftCalf) player.leftCalf.rotation.x = 1.25;
      if (player.rightCalf) player.rightCalf.rotation.x = 1.25;
      player.leftArm.rotation.x = -0.35;
      player.rightArm.rotation.x = -0.35;
      if (player.leftForearm) player.leftForearm.rotation.x = -0.45;
      if (player.rightForearm) player.rightForearm.rotation.x = -0.45;
    } else if (localEmotePose === 'wave') {
      player.rightArm.rotation.x = -0.25;
      player.rightArm.rotation.z = 2.45 + Math.sin(tNow * 6.2) * 0.28;
      if (player.rightForearm) player.rightForearm.rotation.x = -0.35 + Math.sin(tNow * 6.2) * 0.14;
    } else if (localEmotePose === 'salute') {
      player.rightArm.rotation.x = -1.65;
      player.rightArm.rotation.z = -0.42;
      if (player.rightForearm) player.rightForearm.rotation.x = -1.25;
    } else if (localEmotePose === 'clap') {
      player.leftArm.rotation.x = -1.08;
      player.rightArm.rotation.x = -1.08;
      player.leftArm.rotation.z = -0.24 + Math.abs(Math.sin(tNow * 8)) * 0.26;
      player.rightArm.rotation.z = 0.24 - Math.abs(Math.sin(tNow * 8)) * 0.26;
      if (player.leftForearm) player.leftForearm.rotation.x = -0.58;
      if (player.rightForearm) player.rightForearm.rotation.x = -0.58;
    } else if (localEmotePose === 'cheer') {
      const bounce = Math.abs(Math.sin(tNow * 6.5));
      player.bodyRig.position.y = bounce * 0.14;
      player.leftArm.rotation.x = -0.22;
      player.rightArm.rotation.x = -0.22;
      player.leftArm.rotation.z = -2.55 - Math.sin(tNow * 6.5) * 0.22;
      player.rightArm.rotation.z = 2.55 + Math.sin(tNow * 6.5) * 0.22;
      if (player.leftForearm) player.leftForearm.rotation.x = -0.28;
      if (player.rightForearm) player.rightForearm.rotation.x = -0.28;
    }
  } else {
    const idleEase = 1 - Math.exp(-10 * delta);
    if (!isDriving && isGrounded && !isMoving) {
      // Animasi bernapas idle yang halus (bahu & dada naik-turun, lengan & kepala mikro)
      const breath = Math.sin(tNow * 2.1 + (player.idlePhase || 0));
      player.leftLeg.rotation.x = THREE.MathUtils.lerp(player.leftLeg.rotation.x, 0, idleEase);
      player.rightLeg.rotation.x = THREE.MathUtils.lerp(player.rightLeg.rotation.x, 0, idleEase);
      if (player.leftCalf) player.leftCalf.rotation.x = THREE.MathUtils.lerp(player.leftCalf.rotation.x, 0.04, idleEase);
      if (player.rightCalf) player.rightCalf.rotation.x = THREE.MathUtils.lerp(player.rightCalf.rotation.x, 0.04, idleEase);
      player.leftArm.rotation.x = THREE.MathUtils.lerp(player.leftArm.rotation.x, 0.02 + breath * 0.018, idleEase);
      player.rightArm.rotation.x = THREE.MathUtils.lerp(player.rightArm.rotation.x, 0.02 + breath * 0.018, idleEase);
      if (player.leftForearm) player.leftForearm.rotation.x = THREE.MathUtils.lerp(player.leftForearm.rotation.x, -0.14 - breath * 0.02, idleEase);
      if (player.rightForearm) player.rightForearm.rotation.x = THREE.MathUtils.lerp(player.rightForearm.rotation.x, -0.14 - breath * 0.02, idleEase);
      player.bodyRig.position.y = THREE.MathUtils.lerp(player.bodyRig.position.y, 0, idleEase);
      if (player.pelvisGroup) {
        player.pelvisGroup.rotation.y = THREE.MathUtils.lerp(player.pelvisGroup.rotation.y, 0, idleEase);
        player.pelvisGroup.rotation.z = THREE.MathUtils.lerp(player.pelvisGroup.rotation.z, 0, idleEase);
      }
      if (player.torsoGroup) {
        player.torsoGroup.position.y = THREE.MathUtils.lerp(player.torsoGroup.position.y, baseTorsoY + breath * 0.012, idleEase);
        player.torsoGroup.rotation.x = THREE.MathUtils.lerp(player.torsoGroup.rotation.x, breath * 0.015, idleEase);
        player.torsoGroup.rotation.y = THREE.MathUtils.lerp(player.torsoGroup.rotation.y, 0, idleEase);
      }
      if (player.headGroup) {
        player.headGroup.rotation.x = THREE.MathUtils.lerp(player.headGroup.rotation.x, -breath * 0.016, idleEase);
        player.headGroup.rotation.y = THREE.MathUtils.lerp(player.headGroup.rotation.y, Math.sin(tNow * 0.55) * 0.04, idleEase);
      }
    }
    if (isCuffedNow) {
      player.leftArm.rotation.x = 0.52;
      player.rightArm.rotation.x = 0.52;
      player.leftArm.rotation.z = -0.18;
      player.rightArm.rotation.z = 0.18;
      if (player.leftForearm) player.leftForearm.rotation.x = -0.45;
      if (player.rightForearm) player.rightForearm.rotation.x = -0.45;
    } else if (isCarrying) {
      player.leftArm.rotation.x = -0.78;
      player.rightArm.rotation.x = -0.78;
      player.leftArm.rotation.z = 0;
      player.rightArm.rotation.z = 0;
      if (player.leftForearm) player.leftForearm.rotation.x = -0.72;
      if (player.rightForearm) player.rightForearm.rotation.x = -0.72;
    }
  }

  const targetFov = isMoving && isSprinting ? 65 : 60;
  if (Math.abs(camera.fov - targetFov) > 0.05) {
    camera.fov = THREE.MathUtils.damp(camera.fov, targetFov, 8, delta);
    camera.updateProjectionMatrix();
  }
}

function restoreActiveCameraPov() {
  if (!camera || !player || !player.root) return;
  const pMin = typeof CAMERA_PITCH_MIN === 'number' ? CAMERA_PITCH_MIN : -0.3;
  const pMax = typeof CAMERA_PITCH_MAX === 'number' ? CAMERA_PITCH_MAX : 1.2;
  if (!Number.isFinite(cameraYaw)) cameraYaw = player.root.rotation.y || 0;
  if (!Number.isFinite(cameraPitch)) cameraPitch = 0.26;
  cameraPitch = THREE.MathUtils.clamp(cameraPitch, pMin, pMax);
  _isCamClippedLast = false;

  const isVehActive = Boolean(isDriving && scooter && scooter.root);
  const baseTargetX = isVehActive ? scooter.root.position.x : player.root.position.x;
  const baseTargetY = isVehActive ? scooter.root.position.y : player.root.position.y;
  const baseTargetZ = isVehActive ? scooter.root.position.z : player.root.position.z;

  if (isVehActive && _driveCamMode === 'hood') {
    const preset = getVehicleCameraPreset(scooter, 'hood');
    const vRot = scooter.root.rotation.y;
    const sinV = Math.sin(vRot);
    const cosV = Math.cos(vRot);
    const hoodX = baseTargetX + sinV * preset.forward;
    const hoodZ = baseTargetZ + cosV * preset.forward;
    const groundHood = typeof getGroundHeight === 'function' ? getGroundHeight(hoodX, hoodZ, baseTargetY) : baseTargetY;
    camera.position.set(hoodX, Math.max(groundHood + 0.5, baseTargetY + preset.height), hoodZ);
    _lookAtPos.set(
      baseTargetX + sinV * (preset.forward + 16.0),
      baseTargetY + preset.targetY - Math.sin(Math.max(-0.25, Math.min(0.45, cameraPitch - 0.18))) * 3.0,
      baseTargetZ + cosV * (preset.forward + 16.0)
    );
    camera.lookAt(_lookAtPos);
    return;
  }

  const vehPreset = isVehActive ? getVehicleCameraPreset(scooter, _driveCamMode) : null;
  const baseThirdPersonDist = gameSettings?.cameraPos === 'far' ? 8.4 : CAMERA_DIST;
  currentCamDist = isVehActive && vehPreset ? vehPreset.dist : baseThirdPersonDist;

  _camTarget.set(
    baseTargetX,
    baseTargetY + (isVehActive && vehPreset ? vehPreset.targetY : 1.55),
    baseTargetZ
  );
  const horizDist = Math.cos(cameraPitch) * currentCamDist;
  const vertDist = Math.sin(cameraPitch) * currentCamDist + (isVehActive && vehPreset ? (vehPreset.height - vehPreset.targetY) * 0.45 : 0);
  let camY = Math.max(baseTargetY + 0.5, _camTarget.y + vertDist);
  const camX = _camTarget.x + Math.sin(cameraYaw) * horizDist;
  const camZ = _camTarget.z + Math.cos(cameraYaw) * horizDist;
  const groundAtCam = typeof getGroundHeight === 'function' ? getGroundHeight(camX, camZ, baseTargetY) : 0.14;
  camY = Math.max(camY, groundAtCam + 0.5);

  camera.position.set(camX, camY, camZ);
  _lookAtPos.copy(_camTarget);
  camera.lookAt(_lookAtPos);
}

function updateCamera(delta) {
  const pMin = typeof CAMERA_PITCH_MIN === 'number' ? CAMERA_PITCH_MIN : -0.3;
  const pMax = typeof CAMERA_PITCH_MAX === 'number' ? CAMERA_PITCH_MAX : 1.2;
  if (!Number.isFinite(cameraYaw)) cameraYaw = player?.root?.rotation?.y || 0;
  if (!Number.isFinite(cameraPitch)) cameraPitch = 0.26;
  cameraPitch = THREE.MathUtils.clamp(cameraPitch, pMin, pMax);

  const px = player.root.position.x;
  const py = player.root.position.y;
  const pz = player.root.position.z;
  const nowPerfMs = typeof performance !== 'undefined' ? performance.now() : Date.now();

  let insideZone = null;
  for (let i = 0; i < interiorZones.length; i++) {
    const z = interiorZones[i];
    if (z.roofGroup) z.roofGroup.visible = true;
    if (
      px >= z.minX && px <= z.maxX &&
      pz >= z.minZ && pz <= z.maxZ &&
      py >= z.minY && py <= z.maxY
    ) {
      insideZone = z;
    }
  }
  for (let i = 0; i < dynInteriorZones.length; i++) {
    const z = dynInteriorZones[i];
    if (z.roofGroup) z.roofGroup.visible = true;
    if (
      px >= z.minX && px <= z.maxX &&
      pz >= z.minZ && pz <= z.maxZ &&
      py >= z.minY && py <= z.maxY
    ) {
      insideZone = z;
    }
  }
  if (insideZone && insideZone.roofGroup && insideZone.hideRoof !== false) {
    insideZone.roofGroup.visible = false;
  }

  const isFashionPreview = activeModal === 'fashion_shop' || activeModal === 'wardrobe';
  const desktopRightShift = (isFashionPreview && window.innerWidth >= 900) ? 0.72 : 0;

  // --- Mode Depan Kap / First-Person saat berkendara ---
  if (isDriving && scooter && scooter.root && _driveCamMode === 'hood') {
    const preset = getVehicleCameraPreset(scooter, 'hood');
    const vPos = scooter.root.position;
    const vRot = scooter.root.rotation.y;
    const sinV = Math.sin(vRot);
    const cosV = Math.cos(vRot);
    const hoodX = vPos.x + sinV * preset.forward;
    const hoodZ = vPos.z + cosV * preset.forward;
    const groundHood = typeof getGroundHeight === 'function' ? getGroundHeight(hoodX, hoodZ, vPos.y) : vPos.y;
    const hoodY = Math.max(groundHood + 0.5, vPos.y + preset.height);

    camera.position.set(hoodX, hoodY, hoodZ);
    _lookAtPos.set(
      vPos.x + sinV * (preset.forward + 16.0),
      vPos.y + preset.targetY - Math.sin(Math.max(-0.25, Math.min(0.45, cameraPitch - 0.18))) * 3.0,
      vPos.z + cosV * (preset.forward + 16.0)
    );
    camera.lookAt(_lookAtPos);
    return;
  }

  // --- Auto-align kamera ke belakang kendaraan setelah ~2.2s tidak menyentuh mouse/layar ---
  const lastInputMs = Number(window.Priangan?.lastCamInputMs || 0);
  if (
    isDriving && scooter && scooter.root &&
    Math.abs(typeof scooterSpeed === 'number' ? scooterSpeed : 0) > 1.2 &&
    (nowPerfMs - lastInputMs) > 2200
  ) {
    const behindYaw = scooter.root.rotation.y + Math.PI;
    const alignEase = 1 - Math.exp(-3.8 * delta);
    cameraYaw = shortestAngleLerp(cameraYaw, behindYaw, alignEase);
    cameraPitch = THREE.MathUtils.lerp(cameraPitch, 0.24, alignEase);
  }

  // --- Titik Fokus (kepala karakter atau tengah atap kendaraan) ---
  const baseTargetX = isDriving && scooter?.root ? scooter.root.position.x : px;
  const baseTargetY = isDriving && scooter?.root ? scooter.root.position.y : py;
  const baseTargetZ = isDriving && scooter?.root ? scooter.root.position.z : pz;
  const vehPreset = isDriving && scooter ? getVehicleCameraPreset(scooter, _driveCamMode) : null;

  _camTarget.set(
    baseTargetX + Math.cos(cameraYaw) * desktopRightShift,
    baseTargetY + (isDriving && vehPreset ? vehPreset.targetY : (isFashionPreview ? 1.15 : 1.55)),
    baseTargetZ - Math.sin(cameraYaw) * desktopRightShift
  );

  // --- Jarak Ideal Follow Camera ---
  const baseThirdPersonDist = gameSettings.cameraPos === 'far' ? 8.4 : CAMERA_DIST;
  const desiredCamDist = isDriving && vehPreset
    ? vehPreset.dist
    : (isFashionPreview
      ? 2.85
      : (insideZone ? insideZone.camDist : baseThirdPersonDist));

  // Kembalikan jarak dengan halus (lerp) saat tidak terhalang
  currentCamDist = THREE.MathUtils.damp(currentCamDist, desiredCamDist, _isCamClippedLast ? 6.0 : 9.0, delta);

  const horizDist = Math.cos(cameraPitch) * currentCamDist;
  const vertDist = Math.sin(cameraPitch) * currentCamDist + (isDriving && vehPreset ? (vehPreset.height - vehPreset.targetY) * 0.45 : 0);

  let camDesiredY = Math.max(baseTargetY + 0.5, _camTarget.y + vertDist);
  const activeCeilingY = insideZone?.ceilingY ?? null;
  if (Number.isFinite(activeCeilingY)) {
    camDesiredY = Math.min(camDesiredY, activeCeilingY - 0.28);
  }

  _camDesiredPos.set(
    _camTarget.x + Math.sin(cameraYaw) * horizDist,
    camDesiredY,
    _camTarget.z + Math.cos(cameraYaw) * horizDist
  );
  if (insideZone && py < -50) {
    _camDesiredPos.x = THREE.MathUtils.clamp(_camDesiredPos.x, insideZone.minX + 0.35, insideZone.maxX - 0.35);
    _camDesiredPos.z = THREE.MathUtils.clamp(_camDesiredPos.z, insideZone.minZ + 0.35, insideZone.maxZ - 0.35);
  }

  // --- Anti-Tembus Kamera (THREE.Raycaster dari titik fokus ke desiredCameraPos) ---
  let wasClipped = false;
  if (_camRaycaster && _camRayDir && _camRayPos && !isFashionPreview) {
    _camRayDir.subVectors(_camDesiredPos, _camTarget);
    const rayLen = _camRayDir.length();
    if (rayLen > 0.25) {
      _camRayDir.divideScalar(rayLen);
      const nearby = refreshNearbyCameraColliders(baseTargetX, baseTargetZ, nowPerfMs);
      if (nearby.length > 0) {
        _camRaycaster.set(_camTarget, _camRayDir);
        _camRaycaster.near = 0.25;
        _camRaycaster.far = rayLen;
        const hits = _camRaycaster.intersectObjects(nearby, false);
        if (hits && hits.length > 0) {
          const hitDist = hits[0].distance;
          const safeDist = Math.max(0.85, hitDist - 0.42); // offset aman 0.42 unit
          if (safeDist < rayLen) {
            _camDesiredPos.copy(_camTarget).addScaledVector(_camRayDir, safeDist);
            currentCamDist = Math.min(currentCamDist, safeDist);
            wasClipped = true;
          }
        }
      }
    }
  }
  _isCamClippedLast = wasClipped;

  // --- Ground Clearance: kamera tidak pernah tenggelam di bawah aspal/trotoar ---
  const groundAtCam = typeof getGroundHeight === 'function'
    ? getGroundHeight(_camDesiredPos.x, _camDesiredPos.z, baseTargetY)
    : 0.14;
  _camDesiredPos.y = Math.max(_camDesiredPos.y, groundAtCam + 0.5);

  // Jika menabrak tembok, majukan INSTAN agar tidak mengintip ke dalam dinding; jika aman, lerp halus
  if (wasClipped || camera.position.distanceToSquared(_camDesiredPos) > 900) {
    camera.position.copy(_camDesiredPos);
    if (!wasClipped) _lookAtPos.copy(_camTarget);
    else _lookAtPos.lerp(_camTarget, 1 - Math.exp(-18 * delta));
  } else {
    const dampFactor = 1 - Math.exp(-14 * delta);
    camera.position.lerp(_camDesiredPos, dampFactor);
    _lookAtPos.lerp(_camTarget, dampFactor);
  }
  // Jaga lagi clearance final setelah lerp
  const groundFinal = typeof getGroundHeight === 'function'
    ? getGroundHeight(camera.position.x, camera.position.z, baseTargetY)
    : 0.14;
  if (camera.position.y < groundFinal + 0.5) {
    camera.position.y = groundFinal + 0.5;
  }
  camera.lookAt(_lookAtPos);
}

function updateNeeds(delta, isSprintingAndMoving) {
  // Status Borgol
  const nowMs = Date.now();
  if (rpState.cuffedUntil > 0 && nowMs >= rpState.cuffedUntil) {
    rpState.cuffedUntil = 0;
    rpState.isCuffed = false;
    showToast('Masa borgol telah selesai. Anda bebas bergerak.');
    syncLocalPlayer(performance.now(), true);
  }
  if (rpState.cuffedUntil > nowMs) {
    const remCuff = Math.max(1, Math.ceil((rpState.cuffedUntil - nowMs) / 1000));
    if (cuffedTimerTextEl) cuffedTimerTextEl.textContent = `${remCuff} detik`;
    if (cuffedBannerEl) cuffedBannerEl.classList.add('is-visible');
  } else {
    if (cuffedBannerEl) cuffedBannerEl.classList.remove('is-visible');
  }

  // Gaji Pokok Berjalan Otomatis setiap 3 Menit untuk 4 Bidang Pemkot saat On Duty (Dikalibrasi Skala Gaji Wali Kota)
  const isGovSalaryRole = FORMAL_DEPT_IDS.includes(rpState.orgId) || (rpState.orgId === 'pemkot' && rpState.rankLevel >= 1);
  if (rpState.onDuty && isGovSalaryRole && !rpState.isDowned) {
    dutySalaryElapsedMs += delta * 1000;
    if (dutySalaryElapsedMs >= SALARY_INTERVAL_MS) {
      dutySalaryElapsedMs -= SALARY_INTERVAL_MS;
      const baseSalary = rpState.rankLevel >= 3 ? 65000 : (rpState.rankLevel === 2 ? 48000 : 35000);
      const scale = Number(cityPolicyState.salaryScale || 1.0);
      const scaledSalary = Math.max(1000, Math.round(baseSalary * scale));
      const scalePct = Math.round(scale * 100);
      addOrgTreasury('pemkot', -scaledSalary).then((ok) => {
        if (ok) {
          const payFn = typeof executeMoneyTransaction === 'function'
            ? executeMoneyTransaction({ account: 'bank', delta: scaledSalary, reason: 'gov_salary' })
            : Promise.resolve({ ok: (() => { rpState.bank += scaledSalary; return true; })() });
          payFn.then((tx) => {
            if (!tx.ok) return;
            updateRpHud(true);
            showToast(`Gaji Pokok Shift On Duty (${scalePct}%) +${formatRupiah(scaledSalary)} masuk ke Saldo Bank!`);
          });
        } else {
          showToast('Kas Kota (cityTreasury) tidak mencukupi untuk pembayaran gaji shift ini.', true);
        }
      });
    }
  }

  // Stimulus Pengunjung Festival & Car Free Day Alun-Alun Priangan Baru
  if (cityPolicyState.priorityProgram === 'festival' && hasEnteredGame && !rpState.isDowned && player && player.root) {
    const px = player.root.position.x;
    const pz = player.root.position.z;
    const inAlunAlun = Math.abs(px) <= 26 && pz >= -20 && pz <= 22;
    if (inAlunAlun) {
      festivalStimulusElapsedMs += delta * 1000;
      if (festivalStimulusElapsedMs >= 45000) {
        festivalStimulusElapsedMs -= 45000;
        const stimulus = 3500;
        addOrgTreasury('pemkot', -stimulus).then((ok) => {
          if (ok) {
            const payFn = typeof executeMoneyTransaction === 'function'
              ? executeMoneyTransaction({ account: 'cash', delta: stimulus, reason: 'festival_stimulus' })
              : Promise.resolve({ ok: (() => { rpState.cash += stimulus; return true; })() });
            payFn.then((tx) => {
              if (!tx.ok) return;
              updateRpHud(true);
              showToast(`🎉 Bonus Festival & Car Free Day Alun-Alun +${formatRupiah(stimulus)}!`);
            });
          }
        });
      }
    } else {
      festivalStimulusElapsedMs = 0;
    }
  } else {
    festivalStimulusElapsedMs = 0;
  }

  if (activeModal) {
    updateRpHud(false);
    return;
  }

  if (rpState.isDowned) {
    downedElapsedSec += delta;
    if (downedBannerEl) downedBannerEl.classList.add('is-visible');
    const remWait = Math.max(0, Math.ceil(20 - downedElapsedSec));
    if (remWait > 0) {
      if (downedTimerTextEl) downedTimerTextEl.textContent = `Tunggu Paramedis atau respawn dalam ${remWait}d`;
      if (downedRespawnBtn) {
        downedRespawnBtn.disabled = true;
        downedRespawnBtn.textContent = `Tunggu (${remWait}d)`;
      }
    } else {
      if (downedTimerTextEl) downedTimerTextEl.textContent = 'Tekan [R] atau klik tombol untuk Respawn Darurat';
      if (downedRespawnBtn) {
        downedRespawnBtn.disabled = false;
        downedRespawnBtn.textContent = 'Respawn Darurat [R]';
      }
    }
  } else {
    if (downedBannerEl) downedBannerEl.classList.remove('is-visible');
    const drainMult = isSprintingAndMoving ? 1.8 : 1.0;
    rpState.hunger = Math.max(0, rpState.hunger - (1 / 12) * drainMult * delta);
    rpState.thirst = Math.max(0, rpState.thirst - (1 / 10) * drainMult * delta);
    if (isSprintingAndMoving) {
      rpState.stamina = Math.max(0, (rpState.stamina ?? 100) - 9.0 * delta);
    } else {
      const staminaRegen = (rpState.hunger > 20 && rpState.thirst > 20) ? 7.5 : 3.2;
      rpState.stamina = Math.min(100, (rpState.stamina ?? 100) + staminaRegen * delta);
    }

    if (rpState.hunger <= 0 || rpState.thirst <= 0) {
      const hpDrain = (rpState.hunger <= 0 && rpState.thirst <= 0) ? 2.8 : 1.5;
      rpState.hp = Math.max(0, rpState.hp - hpDrain * delta);
    }

    if (rpState.hp <= 0) {
      rpState.hp = 0;
      rpState.isDowned = true;
      downedElapsedSec = 0;
      activeAction = null;
      if (worldProgSprite) worldProgSprite.visible = false;
      if (isDriving) toggleScooterMount();
      saveRpState();
      syncLocalPlayer(performance.now(), true);
      showToast('Anda pingsan! Panggil Paramedis atau tunggu 20 detik untuk Respawn.', true);
    }
  }

  updateRpHud(false);

  saveTimer += delta;
  if (saveTimer >= 2.5) {
    saveTimer = 0;
    if (typeof captureCurrentLastPos === 'function') captureCurrentLastPos();
    saveRpState(false);
  }

  _lastPosSyncTimer += delta;
  if (_lastPosSyncTimer >= 2.8) {
    _lastPosSyncTimer = 0;
    if (typeof syncLastPosToFirebase === 'function') syncLastPosToFirebase(false);
  }

  userProfileSyncTimer += delta;
  if (userProfileSyncTimer >= 15) {
    userProfileSyncTimer = 0;
    if (typeof captureCurrentLastPos === 'function') captureCurrentLastPos();
    syncUserProfileToFirebase(false);
  }
}

function updateInteractions(elapsed, delta) {
  if (!player || !player.root) return;
  const pulse = 1 + Math.sin(elapsed * 3.2) * 0.06;
  for (let i = 0; i < interactables.length; i++) {
    const mesh = interactables[i].mesh;
    if (mesh && mesh.visible) {
      mesh.scale.set(pulse, 1, pulse);
      const beacon = mesh.userData && mesh.userData.beacon;
      if (beacon) {
        beacon.position.y = (mesh.userData.baseBeaconY || 0.72) + Math.sin(elapsed * 3.0 + i * 0.7) * 0.10;
        beacon.rotation.y = elapsed * 1.4 + i * 0.5;
      }
    }
  }
  const canSeeTataMarkers = isTataRuangMode && canUseTataRuang();
  for (let i = 0; i < dynInteractables.length; i++) {
    const item = dynInteractables[i];
    let chunkVisible = true;
    let curGrp = item.chunkGroup;
    while (curGrp && curGrp !== dynamicWorldGroup) {
      if (!curGrp.visible) {
        chunkVisible = false;
        break;
      }
      curGrp = curGrp.parent;
    }
    const isPlotMarker = item.type === 'urban_plot';
    item.mesh.visible = chunkVisible && (!isPlotMarker || canSeeTataMarkers);
    if (item.mesh.visible) {
      item.mesh.scale.set(pulse, 1, pulse);
    }
  }

  const px = player.root.position.x;
  const py = player.root.position.y;
  const pz = player.root.position.z;

  // Update Progress Bar Tindakan Fisik 3D (Obat 4s / Servis 5s)
  if (activeAction) {
    if (activeModal || rpState.isDowned || isDriving) {
      activeAction = null;
      if (worldProgSprite) worldProgSprite.visible = false;
    } else {
      if (activeAction.entry) {
        activeAction.targetX = activeAction.entry.rig.root.position.x;
        activeAction.targetY = activeAction.entry.rig.root.position.y + 2.55;
        activeAction.targetZ = activeAction.entry.rig.root.position.z;
      } else if (activeAction.kind === 'repair_local_bike' && scooter && scooter.root) {
        activeAction.targetX = scooter.root.position.x;
        activeAction.targetY = scooter.root.position.y + 2.05;
        activeAction.targetZ = scooter.root.position.z;
      }
      const actDist = Math.hypot(px - activeAction.targetX, pz - activeAction.targetZ);
      if (actDist > 4.2) {
        activeAction = null;
        if (worldProgSprite) worldProgSprite.visible = false;
        showToast('Tindakan dibatalkan karena terlalu jauh dari target.', true);
      } else {
        activeAction.elapsedSec += delta;
        const ratio = activeAction.elapsedSec / activeAction.durationSec;
        drawWorldProgressBar(activeAction.label, ratio, activeAction.color);
        if (worldProgSprite) {
          worldProgSprite.position.set(activeAction.targetX, activeAction.targetY, activeAction.targetZ);
          worldProgSprite.visible = true;
        }
        if (activeAction.elapsedSec >= activeAction.durationSec) {
          completePhysicalAction(activeAction);
        }
      }
    }
  } else {
    if (worldProgSprite) worldProgSprite.visible = false;
  }

  // Beacon & Peringatan Darurat Medis untuk Paramedis On Duty
  let emergencyPatient = null;
  if (rpState.onDuty && (rpState.orgId === 'ems' || rpState.orgId === 'bidang_kesehatan' || rpState.activeJobId === 'ems')) {
    let nearestMedDist = Infinity;
    remotePlayers.forEach((entry) => {
      if (!entry.isDowned && entry.hp >= 30) return;
      const d = Math.hypot(px - entry.rig.root.position.x, pz - entry.rig.root.position.z);
      if (d < nearestMedDist) {
        nearestMedDist = d;
        emergencyPatient = { entry, dist: Math.round(d) };
      }
    });
  }
  if (emergencyPatient) {
    const epPos = emergencyPatient.entry.rig.root.position;
    if (medicEmergencyBeacon) {
      medicEmergencyBeacon.visible = true;
      medicEmergencyBeacon.position.set(epPos.x, epPos.y + 0.03, epPos.z);
      medicEmergencyBeacon.scale.set(pulse, 1, pulse);
    }
    if (medicAlertTextEl) medicAlertTextEl.textContent = `DARURAT MEDIS: ${emergencyPatient.entry.lastData?.name || 'Warga'} (${emergencyPatient.dist}m)`;
    if (medicAlertBannerEl) medicAlertBannerEl.classList.add('is-visible');
  } else {
    if (medicEmergencyBeacon) medicEmergencyBeacon.visible = false;
    if (medicAlertBannerEl) medicAlertBannerEl.classList.remove('is-visible');
  }

  // 1. Update Waypoint Kerja Fisik 3D & Penunjuk Arah
  let targetPoint = null;
  if (rpState.onDuty && activeMission) {
    targetPoint = {
      x: activeMission.x,
      z: activeMission.z,
      label: activeMission.desc,
      colorHex: activeMission.colorHex
    };
  } else if (navGuide) {
    targetPoint = navGuide;
    const dx = px - navGuide.x;
    const dz = pz - navGuide.z;
    if (dx * dx + dz * dz <= 2.8 * 2.8) {
      showToast(navGuide.arrivalText || `📍 Anda tiba di tujuan: ${navGuide.label}!`);
      navGuide = null;
      targetPoint = null;
    }
  }

  const arrowTarget = emergencyPatient
    ? { x: emergencyPatient.entry.rig.root.position.x, z: emergencyPatient.entry.rig.root.position.z, colorHex: 0xef4444 }
    : targetPoint;

  if (targetPoint) {
    if (activeWaypointGroup) {
      activeWaypointGroup.visible = true;
      activeWaypointGroup.position.set(targetPoint.x, getGroundHeight(targetPoint.x, targetPoint.z, py) + 0.03, targetPoint.z);
      if (wpRing && wpRing.material) wpRing.material.color.setHex(targetPoint.colorHex);
      if (wpPillar && wpPillar.material) wpPillar.material.color.setHex(targetPoint.colorHex);
      activeWaypointGroup.scale.set(pulse, 1, pulse);
    }

    const dx = targetPoint.x - px;
    const dz = targetPoint.z - pz;
    const distMeters = Math.round(Math.hypot(dx, dz));
    const targetYaw = Math.atan2(-dx, -dz);
    const relAngle = cameraYaw - targetYaw;

    if (navArrowEl) navArrowEl.style.transform = `rotate(${relAngle}rad)`;
    if (navLabelEl) navLabelEl.textContent = targetPoint.label;
    if (navDistEl) navDistEl.textContent = `Jarak: ${distMeters} m`;
    if (navBannerEl) navBannerEl.classList.add('is-visible');
  } else {
    if (activeWaypointGroup) activeWaypointGroup.visible = false;
    if (navBannerEl) navBannerEl.classList.remove('is-visible');
  }

  if (arrowTarget && !activeModal) {
    const adx = arrowTarget.x - px;
    const adz = arrowTarget.z - pz;
    const adist = Math.hypot(adx, adz);
    if (playerWaypointArrow) {
      if (adist > 2.6) {
        playerWaypointArrow.visible = true;
        if (wpArrowMat) wpArrowMat.color.setHex(arrowTarget.colorHex || 0x38bdf8);
        playerWaypointArrow.position.set(px, py + (isDriving ? 2.55 : 2.35) + Math.sin(elapsed * 4.5) * 0.08, pz);
        playerWaypointArrow.rotation.y = Math.atan2(adx, adz);
      } else {
        playerWaypointArrow.visible = false;
      }
    }
  } else {
    if (playerWaypointArrow) playerWaypointArrow.visible = false;
  }

  if (activeModal || rpState.isDowned) {
    nearestInteractable = null;
    nearbyTransferTarget = null;
    if (interactPromptEl) interactPromptEl.classList.remove('is-visible');
    if (touchBtnInteract) touchBtnInteract.classList.remove('is-visible');
    if (touchBtnScooter) touchBtnScooter.classList.remove('is-visible');
    return;
  }

  // 2. Cek jarak ke Kendaraan Aktif (jika tidak sedang mengemudi)
  let nearScooter = false;
  if (!isDriving && !rpState.vehicleStored && py >= -50 && scooter && scooter.root && scooter.root.visible) {
    const mountRange = scooter?.driverPose === 'car' ? 3.8 : 3.2;
    const sdx = px - scooter.root.position.x;
    const sdz = pz - scooter.root.position.z;
    nearScooter = (sdx * sdx + sdz * sdz) <= mountRange * mountRange;
  }

  // 3. Prioritas Interaksi Kontekstual [E] (Medis, Mekanik, Keamanan, Misi Fisik, Marker Umum)
  const ctxAction = findNearbyContextAction();
  let closest = null;
  let closestDistSq = Infinity;
  if (!ctxAction && !isDriving) {
    for (let i = 0; i < interactables.length; i++) {
      const item = interactables[i];
      if (item.mesh && !item.mesh.visible) continue;
      if (item.type === 'exit_interior') {
        if (py >= -50 || Math.abs(py - Number(item.y || -500)) > 12) continue;
        const dist2d = Math.hypot(px - item.x, pz - item.z);
        const distSq = dist2d * dist2d;
        if (dist2d < 3.5 && distSq < closestDistSq) {
          closestDistSq = distSq;
          closest = item;
        }
        continue;
      }
      if (Math.abs(py - Number(item.y || 0.14)) > 2.2) continue;
      const dx = px - item.x;
      const dz = pz - item.z;
      const distSq = dx * dx + dz * dz;
      if (distSq <= item.radius * item.radius && distSq < closestDistSq) {
        closestDistSq = distSq;
        closest = item;
      }
    }
    for (let i = 0; i < dynInteractables.length; i++) {
      const item = dynInteractables[i];
      if (!item.mesh.visible) continue;
      if (Math.abs(py - Number(item.y || 0.14)) > 2.2) continue;
      const dx = px - item.x;
      const dz = pz - item.z;
      const distSq = dx * dx + dz * dz;
      if (distSq <= item.radius * item.radius && distSq < closestDistSq) {
        closestDistSq = distSq;
        closest = item;
      }
    }
  }

  nearestInteractable = closest;
  nearbyTransferTarget = (!ctxAction && !closest && !isDriving)
    ? (getNearbyPlayersForTransfer(4.0)[0] || null)
    : null;

  const closestJobId = closest && closest.type === 'job_pos' ? closest.extra?.jobId : null;
  const closestJobAllowed = closestJobId ? isAllowedToToggleJobStation(closestJobId) : true;
  let isLockedJobPrompt = false;

  if (ctxAction) {
    if (touchBtnInteract) {
      if (touchBtnInteract.textContent !== ctxAction.touchLabel) {
        touchBtnInteract.textContent = ctxAction.touchLabel;
      }
      touchBtnInteract.classList.add('is-visible');
    }
  } else if (closest) {
    if (closest.type === 'job_pos' && !closestJobAllowed) {
      if (touchBtnInteract) touchBtnInteract.classList.remove('is-visible');
    } else {
      const nextInteractLabel = closest.type === 'cart'
        ? 'Beli Jajanan [F]'
        : closest.type === 'atm'
        ? 'Buka ATM [F]'
        : closest.type === 'balaikota'
        ? 'Balai Kota [F]'
        : closest.type === 'finance_desk'
        ? 'Keuangan [F]'
        : closest.type === 'job_pos'
        ? (rpState.onDuty && rpState.activeJobId === closest.extra?.jobId ? 'Off Duty [F]' : 'Mulai Shift [F]')
        : closest.type === 'urban_plot'
        ? 'Tata Ruang [F]'
        : closest.type === 'angkot'
        ? 'Naik Angkot [F]'
        : closest.type === 'fashion_shop'
        ? 'Katalog Baju [F]'
        : closest.type === 'wardrobe'
        ? 'Lemari Pakaian [F]'
        : closest.type === 'home_kitchen'
        ? 'Dapur Masak [F]'
        : closest.type === 'home_bed'
        ? 'Istirahat [F]'
        : closest.type === 'home_stash'
        ? 'Brankas Rumah [F]'
        : closest.type === 'paguyuban_desk'
        ? 'Paguyuban [F]'
        : closest.type === 'sirkuit_race'
        ? 'Balap Sirkuit [F]'
        : closest.type === 'black_market'
        ? 'Pasar Gelap [F]'
        : closest.type === 'npc_backup_ems'
        ? 'Perawat Jaga [F]'
        : closest.type === 'npc_backup_warung'
        ? 'Buka Warung [F]'
        : closest.type === 'npc_backup_mekanik'
        ? 'Montir Jaga [F]'
        : closest.type === 'warung'
        ? 'Buka Warung [F]'
        : closest.type === 'self_service_kiosk'
        ? 'Loket Mandiri [F]'
        : closest.type === 'hospital_bed'
        ? 'Berobat IGD [F]'
        : closest.type === 'bank_vault'
        ? 'Brankas Bank [F]'
        : closest.type === 'pengepul'
        ? 'Pengepul [F]'
        : closest.type === 'garage'
        ? 'Buka Garasi [F]'
        : closest.type === 'noticeboard'
        ? 'Baca Pengumuman [F]'
        : closest.type === 'vehicle'
        ? 'Beli Kendaraan [F]'
        : closest.type === 'enter_interior'
        ? (closest.extra?.interiorId === 'warung_kafe' ? 'Masuk Warkop [F]' : 'Masuk [F]')
        : closest.type === 'exit_interior'
        ? 'Keluar [F]'
        : closest.type === 'house'
        ? 'Info Rumah [F]'
        : 'Interaksi [F]';
      if (touchBtnInteract) {
        if (touchBtnInteract.textContent !== nextInteractLabel) {
          touchBtnInteract.textContent = nextInteractLabel;
        }
        touchBtnInteract.classList.add('is-visible');
      }
    }
  } else if (nearbyTransferTarget) {
    const tfTouchLabel = 'Transfer [E]';
    if (touchBtnInteract) {
      if (touchBtnInteract.textContent !== tfTouchLabel) {
        touchBtnInteract.textContent = tfTouchLabel;
      }
      touchBtnInteract.classList.add('is-visible');
    }
  } else {
    if (touchBtnInteract) touchBtnInteract.classList.remove('is-visible');
  }

  const activeVehMeta = getActiveVehicleMeta();
  const vehTypeLabel = getVehicleTypeLabel(scooter?.vehicleType || activeVehMeta.vehicleType);
  if (touchBtnScooter) {
    if (isDriving || nearScooter) {
      const nextScooterLabel = isDriving ? 'Turun [F]' : `Naik ${vehTypeLabel} [F]`;
      if (touchBtnScooter.textContent !== nextScooterLabel) {
        touchBtnScooter.textContent = nextScooterLabel;
      }
      touchBtnScooter.classList.add('is-visible');
    } else {
      touchBtnScooter.classList.remove('is-visible');
    }
  }

  let primaryLabel = ctxAction
    ? ctxAction.label
    : closest
    ? closest.label
    : nearbyTransferTarget
    ? `Tekan [E] untuk 💸 Transfer Uang ke ${nearbyTransferTarget.name}`
    : '';
  if (!ctxAction && closest && closest.type === 'job_pos') {
    const jobObj = JOB_MAP[closest.extra?.jobId];
    if (jobObj) {
      if (!isAllowedToToggleJobStation(jobObj.id)) {
        isLockedJobPrompt = true;
        primaryLabel = jobObj.isFormal
          ? `🔒 Pos ${jobObj.shortTitle} khusus pegawai dinas terkait.`
          : getSideJobLockMessage();
      } else {
        primaryLabel = (rpState.onDuty && rpState.activeJobId === jobObj.id)
          ? `Tekan [E] untuk Off Duty (${jobObj.shortTitle})`
          : `Tekan [E] untuk Mulai Shift (${jobObj.shortTitle})`;
      }
    }
  }

  if (interactPromptEl) {
    interactPromptEl.classList.toggle('is-locked', isLockedJobPrompt);
    const displayLabel = primaryLabel ? primaryLabel.replace(/\[E\]/g, '[F]') : '';
    if (displayLabel && nearScooter && !isDriving) {
      const nextPrompt = isLockedJobPrompt ? displayLabel : `${displayLabel}  ·  [F] Naik ${vehTypeLabel}`;
      if (interactPromptEl.textContent !== nextPrompt) interactPromptEl.textContent = nextPrompt;
      interactPromptEl.classList.add('is-visible');
    } else if (displayLabel) {
      if (interactPromptEl.textContent !== displayLabel) interactPromptEl.textContent = displayLabel;
      interactPromptEl.classList.add('is-visible');
    } else if (nearScooter) {
      const nextPrompt = `Tekan [F] untuk Naik ${activeVehMeta.name} (${vehTypeLabel})`;
      if (interactPromptEl.textContent !== nextPrompt) interactPromptEl.textContent = nextPrompt;
      interactPromptEl.classList.add('is-visible');
    } else {
      interactPromptEl.classList.remove('is-visible');
    }
  }
}

function updateRemotePlayers(delta) {
  if (!player || !player.root) return;
  const posEase = 1 - Math.exp(-12 * delta);
  const rotEase = 1 - Math.exp(-14 * delta);
  const nowMs = Date.now();
  const localOutdoor = player.root.position.y >= -50;

  remotePlayers.forEach((entry) => {
    const prevX = entry.rig.root.position.x;
    const prevZ = entry.rig.root.position.z;

    if (entry.rig.root.position.distanceToSquared(entry.targetPos) > 400) {
      entry.rig.root.position.copy(entry.targetPos);
    } else {
      entry.rig.root.position.lerp(entry.targetPos, posEase);
    }
    entry.rig.root.rotation.y = shortestAngleLerp(entry.rig.root.rotation.y, entry.targetRotY, rotEase);
    const sameWorldInstance = isSameWorldInstance(entry.interiorKey);
    entry.rig.root.visible = sameWorldInstance && Math.abs(entry.rig.root.position.y - player.root.position.y) < 120;

    if (entry.lastData) {
      const curTagKey = getNametagKey(entry.lastData);
      if (entry.renderedTag !== curTagKey) {
        entry.renderedTag = curTagKey;
        drawNametagCanvas(entry.tagCanvas, entry.lastData);
        entry.tagTexture.needsUpdate = true;
      }
    }

    const moveDist = Math.hypot(entry.rig.root.position.x - prevX, entry.rig.root.position.z - prevZ);
    const approxSpeed = delta > 0 ? moveDist / delta : 0;
    const remoteCuffed = entry.cuffedUntil > nowMs;
    const remoteCarry = entry.carryProp === 'box' || entry.carryProp === 'tray';
    const rv = remoteVehicles.get(entry.id);

    const rRig = entry.rig;
    const rBaseTorsoY = rRig.baseTorsoY ?? 0.04;
    const rEase = 1 - Math.exp(-11 * delta);
    const tNowR = clock.elapsedTime;

    if (entry.isDriving) {
      rRig.shadowDisc.visible = false;
      const isRemoteClosed = Boolean(rv && rv.meshData && rv.meshData.isClosedRoof);
      if (rRig.bodyRig) rRig.bodyRig.visible = !isRemoteClosed;
      if (rv && rv.meshData && rv.meshData.driverPose === 'car') {
        entry.tagSprite.position.y = 2.42;
      } else {
        rRig.bodyRig.position.y = 0.04;
        rRig.bodyRig.rotation.x = 0;
        if (rRig.torsoGroup) rRig.torsoGroup.rotation.set(0.14, 0, 0);
        if (rRig.headGroup) rRig.headGroup.rotation.set(-0.12, 0, 0);
        rRig.leftLeg.rotation.x = -0.92;
        rRig.rightLeg.rotation.x = -0.92;
        if (rRig.leftCalf) rRig.leftCalf.rotation.x = 1.05;
        if (rRig.rightCalf) rRig.rightCalf.rotation.x = 1.05;
        rRig.leftArm.rotation.x = -0.78;
        rRig.rightArm.rotation.x = -0.78;
        if (rRig.leftForearm) rRig.leftForearm.rotation.x = -0.45;
        if (rRig.rightForearm) rRig.rightForearm.rotation.x = -0.45;
        entry.tagSprite.position.y = 2.62;
      }
      rRig.leftArm.rotation.z = 0;
      rRig.rightArm.rotation.z = 0;
    } else if (entry.isDowned) {
      if (rRig.bodyRig) rRig.bodyRig.visible = true;
      rRig.shadowDisc.visible = true;
      rRig.bodyRig.position.y = -0.52;
      rRig.bodyRig.rotation.x = 0.72;
      if (rRig.torsoGroup) rRig.torsoGroup.rotation.set(0.08, 0, 0);
      if (rRig.headGroup) rRig.headGroup.rotation.set(0.15, 0, 0);
      rRig.leftLeg.rotation.x = -1.1;
      rRig.rightLeg.rotation.x = -1.1;
      if (rRig.leftCalf) rRig.leftCalf.rotation.x = 0.65;
      if (rRig.rightCalf) rRig.rightCalf.rotation.x = 0.55;
      rRig.leftArm.rotation.x = -0.35;
      rRig.rightArm.rotation.x = -0.35;
      if (rRig.leftForearm) rRig.leftForearm.rotation.x = -0.45;
      if (rRig.rightForearm) rRig.rightForearm.rotation.x = -0.45;
      rRig.leftArm.rotation.z = 0;
      rRig.rightArm.rotation.z = 0;
      entry.tagSprite.position.y = 1.72;
    } else {
      if (rRig.bodyRig) rRig.bodyRig.visible = true;
      rRig.shadowDisc.visible = true;
      rRig.bodyRig.rotation.x = 0;
      entry.tagSprite.position.y = 2.38;

      if (approxSpeed > 0.35) {
        const isFastRun = approxSpeed > 5.8;
        const speedNorm = Math.min(1, approxSpeed / 7.2);
        entry.walkPhase += delta * Math.min(14.5, 6.8 + approxSpeed * 0.95);
        const sinW = Math.sin(entry.walkPhase);
        const cosW = Math.cos(entry.walkPhase);
        const swingAmp = 0.42 + speedNorm * 0.30;
        const swing = sinW * swingAmp;

        rRig.leftLeg.rotation.x = THREE.MathUtils.lerp(rRig.leftLeg.rotation.x, swing, rEase);
        rRig.rightLeg.rotation.x = THREE.MathUtils.lerp(rRig.rightLeg.rotation.x, -swing, rEase);

        const kneeAmp = 0.45 + speedNorm * 0.40;
        if (rRig.leftCalf) rRig.leftCalf.rotation.x = THREE.MathUtils.lerp(rRig.leftCalf.rotation.x, Math.max(0.06, (-sinW * 0.6 + 0.35) * kneeAmp), rEase);
        if (rRig.rightCalf) rRig.rightCalf.rotation.x = THREE.MathUtils.lerp(rRig.rightCalf.rotation.x, Math.max(0.06, (sinW * 0.6 + 0.35) * kneeAmp), rEase);

        const armSwingAmp = isFastRun ? 0.90 : 0.75;
        rRig.leftArm.rotation.x = THREE.MathUtils.lerp(rRig.leftArm.rotation.x, -swing * armSwingAmp, rEase);
        rRig.rightArm.rotation.x = THREE.MathUtils.lerp(rRig.rightArm.rotation.x, swing * armSwingAmp, rEase);

        const elbowBase = isFastRun ? -0.92 : -0.32;
        const elbowDyn = isFastRun ? 0.28 : 0.15;
        if (rRig.leftForearm) rRig.leftForearm.rotation.x = THREE.MathUtils.lerp(rRig.leftForearm.rotation.x, elbowBase - Math.max(0, -sinW) * elbowDyn, rEase);
        if (rRig.rightForearm) rRig.rightForearm.rotation.x = THREE.MathUtils.lerp(rRig.rightForearm.rotation.x, elbowBase - Math.max(0, sinW) * elbowDyn, rEase);

        rRig.bodyRig.position.y = THREE.MathUtils.lerp(rRig.bodyRig.position.y, Math.abs(cosW) * (0.025 + speedNorm * 0.028), rEase);
        if (rRig.pelvisGroup) {
          rRig.pelvisGroup.rotation.y = THREE.MathUtils.lerp(rRig.pelvisGroup.rotation.y, sinW * 0.055, rEase);
          rRig.pelvisGroup.rotation.z = THREE.MathUtils.lerp(rRig.pelvisGroup.rotation.z, cosW * 0.022, rEase);
        }
        const targetLean = 0.04 + speedNorm * 0.14;
        if (rRig.torsoGroup) {
          rRig.torsoGroup.position.y = THREE.MathUtils.lerp(rRig.torsoGroup.position.y, rBaseTorsoY, rEase);
          rRig.torsoGroup.rotation.x = THREE.MathUtils.lerp(rRig.torsoGroup.rotation.x, targetLean, rEase);
          rRig.torsoGroup.rotation.y = THREE.MathUtils.lerp(rRig.torsoGroup.rotation.y, -sinW * 0.10, rEase);
        }
        if (rRig.headGroup) {
          rRig.headGroup.rotation.x = THREE.MathUtils.lerp(rRig.headGroup.rotation.x, -targetLean * 0.80, rEase);
          rRig.headGroup.rotation.y = THREE.MathUtils.lerp(rRig.headGroup.rotation.y, sinW * 0.035, rEase);
        }
      } else if (!remoteCuffed && !remoteCarry && entry.emotePose && entry.emotePose !== 'none') {
        rRig.leftLeg.rotation.x = 0;
        rRig.rightLeg.rotation.x = 0;
        if (rRig.leftCalf) rRig.leftCalf.rotation.x = 0;
        if (rRig.rightCalf) rRig.rightCalf.rotation.x = 0;
        rRig.leftArm.rotation.x = 0;
        rRig.rightArm.rotation.x = 0;
        if (rRig.leftForearm) rRig.leftForearm.rotation.x = -0.18;
        if (rRig.rightForearm) rRig.rightForearm.rotation.x = -0.18;
        rRig.leftArm.rotation.z = 0;
        rRig.rightArm.rotation.z = 0;
        rRig.bodyRig.position.y = 0;
        if (rRig.pelvisGroup) rRig.pelvisGroup.rotation.set(0, 0, 0);
        if (rRig.torsoGroup) {
          rRig.torsoGroup.rotation.set(0, 0, 0);
          rRig.torsoGroup.position.y = rBaseTorsoY + Math.sin(tNowR * 2.0 + (rRig.idlePhase || 0)) * 0.008;
        }
        if (rRig.headGroup) rRig.headGroup.rotation.set(0, 0, 0);
        if (entry.emotePose === 'sit') {
          rRig.bodyRig.position.y = -0.34;
          rRig.leftLeg.rotation.x = -1.35;
          rRig.rightLeg.rotation.x = -1.35;
          if (rRig.leftCalf) rRig.leftCalf.rotation.x = 1.25;
          if (rRig.rightCalf) rRig.rightCalf.rotation.x = 1.25;
          rRig.leftArm.rotation.x = -0.35;
          rRig.rightArm.rotation.x = -0.35;
          if (rRig.leftForearm) rRig.leftForearm.rotation.x = -0.45;
          if (rRig.rightForearm) rRig.rightForearm.rotation.x = -0.45;
        } else if (entry.emotePose === 'wave') {
          rRig.rightArm.rotation.x = -0.25;
          rRig.rightArm.rotation.z = 2.45 + Math.sin(tNowR * 6.2) * 0.28;
          if (rRig.rightForearm) rRig.rightForearm.rotation.x = -0.35 + Math.sin(tNowR * 6.2) * 0.14;
        } else if (entry.emotePose === 'salute') {
          rRig.rightArm.rotation.x = -1.65;
          rRig.rightArm.rotation.z = -0.42;
          if (rRig.rightForearm) rRig.rightForearm.rotation.x = -1.25;
        } else if (entry.emotePose === 'clap') {
          rRig.leftArm.rotation.x = -1.08;
          rRig.rightArm.rotation.x = -1.08;
          rRig.leftArm.rotation.z = -0.24 + Math.abs(Math.sin(tNowR * 8)) * 0.26;
          rRig.rightArm.rotation.z = 0.24 - Math.abs(Math.sin(tNowR * 8)) * 0.26;
          if (rRig.leftForearm) rRig.leftForearm.rotation.x = -0.58;
          if (rRig.rightForearm) rRig.rightForearm.rotation.x = -0.58;
        } else if (entry.emotePose === 'cheer') {
          const bounceR = Math.abs(Math.sin(tNowR * 6.5));
          rRig.bodyRig.position.y = bounceR * 0.14;
          rRig.leftArm.rotation.x = -0.22;
          rRig.rightArm.rotation.x = -0.22;
          rRig.leftArm.rotation.z = -2.55 - Math.sin(tNowR * 6.5) * 0.22;
          rRig.rightArm.rotation.z = 2.55 + Math.sin(tNowR * 6.5) * 0.22;
          if (rRig.leftForearm) rRig.leftForearm.rotation.x = -0.28;
          if (rRig.rightForearm) rRig.rightForearm.rotation.x = -0.28;
        }
      } else {
        const idleEase = 1 - Math.exp(-10 * delta);
        const breath = Math.sin(tNowR * 2.0 + (rRig.idlePhase || 0));
        rRig.leftLeg.rotation.x = THREE.MathUtils.lerp(rRig.leftLeg.rotation.x, 0, idleEase);
        rRig.rightLeg.rotation.x = THREE.MathUtils.lerp(rRig.rightLeg.rotation.x, 0, idleEase);
        if (rRig.leftCalf) rRig.leftCalf.rotation.x = THREE.MathUtils.lerp(rRig.leftCalf.rotation.x, 0.04, idleEase);
        if (rRig.rightCalf) rRig.rightCalf.rotation.x = THREE.MathUtils.lerp(rRig.rightCalf.rotation.x, 0.04, idleEase);
        rRig.leftArm.rotation.x = THREE.MathUtils.lerp(rRig.leftArm.rotation.x, 0.02 + breath * 0.018, idleEase);
        rRig.rightArm.rotation.x = THREE.MathUtils.lerp(rRig.rightArm.rotation.x, 0.02 + breath * 0.018, idleEase);
        if (rRig.leftForearm) rRig.leftForearm.rotation.x = THREE.MathUtils.lerp(rRig.leftForearm.rotation.x, -0.14 - breath * 0.02, idleEase);
        if (rRig.rightForearm) rRig.rightForearm.rotation.x = THREE.MathUtils.lerp(rRig.rightForearm.rotation.x, -0.14 - breath * 0.02, idleEase);
        rRig.bodyRig.position.y = THREE.MathUtils.lerp(rRig.bodyRig.position.y, 0, idleEase);
        if (rRig.pelvisGroup) {
          rRig.pelvisGroup.rotation.y = THREE.MathUtils.lerp(rRig.pelvisGroup.rotation.y, 0, idleEase);
          rRig.pelvisGroup.rotation.z = THREE.MathUtils.lerp(rRig.pelvisGroup.rotation.z, 0, idleEase);
        }
        if (rRig.torsoGroup) {
          rRig.torsoGroup.position.y = THREE.MathUtils.lerp(rRig.torsoGroup.position.y, rBaseTorsoY + breath * 0.012, idleEase);
          rRig.torsoGroup.rotation.x = THREE.MathUtils.lerp(rRig.torsoGroup.rotation.x, breath * 0.014, idleEase);
          rRig.torsoGroup.rotation.y = THREE.MathUtils.lerp(rRig.torsoGroup.rotation.y, 0, idleEase);
        }
        if (rRig.headGroup) {
          rRig.headGroup.rotation.x = THREE.MathUtils.lerp(rRig.headGroup.rotation.x, -breath * 0.015, idleEase);
          rRig.headGroup.rotation.y = THREE.MathUtils.lerp(rRig.headGroup.rotation.y, 0, idleEase);
        }
      }

      if (remoteCuffed) {
        rRig.leftArm.rotation.x = 0.52;
        rRig.rightArm.rotation.x = 0.52;
        rRig.leftArm.rotation.z = -0.18;
        rRig.rightArm.rotation.z = 0.18;
        if (rRig.leftForearm) rRig.leftForearm.rotation.x = -0.45;
        if (rRig.rightForearm) rRig.rightForearm.rotation.x = -0.45;
      } else if (remoteCarry) {
        rRig.leftArm.rotation.x = -0.78;
        rRig.rightArm.rotation.x = -0.78;
        rRig.leftArm.rotation.z = 0;
        rRig.rightArm.rotation.z = 0;
        if (rRig.leftForearm) rRig.leftForearm.rotation.x = -0.72;
        if (rRig.rightForearm) rRig.rightForearm.rotation.x = -0.72;
      } else if (!entry.emotePose || entry.emotePose === 'none' || approxSpeed > 0.35) {
        rRig.leftArm.rotation.z = THREE.MathUtils.lerp(rRig.leftArm.rotation.z, approxSpeed > 0.35 ? -0.06 : -0.05, rEase);
        rRig.rightArm.rotation.z = THREE.MathUtils.lerp(rRig.rightArm.rotation.z, approxSpeed > 0.35 ? 0.06 : 0.05, rEase);
      }
    }

    if (entry.rpBubble) {
      const hasEmote = Boolean(entry.rpEmoteText && entry.rpEmoteUntil > nowMs);
      entry.rpBubble.sprite.visible = hasEmote;
      if (hasEmote) {
        entry.rpBubble.sprite.position.y = entry.tagSprite.position.y + 0.56;
        if (entry.rpBubble.renderedKey !== entry.rpEmoteText) {
          entry.rpBubble.renderedKey = entry.rpEmoteText;
          drawRpBubbleCanvas(entry.rpBubble.canvas, entry.rpEmoteText);
          entry.rpBubble.texture.needsUpdate = true;
        }
      }
    }

    const activeVoicePeer = voicePeers.get(entry.id);
    if (activeVoicePeer && activeVoicePeer.audioEl) {
      if (!sameWorldInstance) {
        activeVoicePeer.audioEl.volume = 0;
      } else {
        const vDist = Math.hypot(
          player.root.position.x - entry.rig.root.position.x,
          player.root.position.y - entry.rig.root.position.y,
          player.root.position.z - entry.rig.root.position.z
        );
        activeVoicePeer.audioEl.volume = computeVoiceProximityVolume(vDist);
      }
    }
  });

  remoteVehicles.forEach((rv) => {
    const mesh = rv.meshData;
    if (!mesh || !mesh.root) return;
    const vRoot = mesh.root;
    const prevVX = vRoot.position.x;
    const prevVZ = vRoot.position.z;

    if (vRoot.position.distanceToSquared(rv.targetPos) > 400) {
      vRoot.position.copy(rv.targetPos);
    } else {
      vRoot.position.lerp(rv.targetPos, posEase);
    }
    vRoot.rotation.y = shortestAngleLerp(vRoot.rotation.y, rv.targetRotY, rotEase);

    const moveDist = Math.hypot(vRoot.position.x - prevVX, vRoot.position.z - prevVZ);
    if (moveDist > 0.002 && Array.isArray(mesh.wheels)) {
      const fwdSign = (Math.sin(vRoot.rotation.y) * (vRoot.position.x - prevVX) + Math.cos(vRoot.rotation.y) * (vRoot.position.z - prevVZ)) >= 0 ? 1 : -1;
      const spinAmt = moveDist * fwdSign * (mesh.driverPose === 'car' ? 2.4 : 3.2);
      for (let w = 0; w < mesh.wheels.length; w++) {
        mesh.wheels[w].rotation.x += spinAmt;
      }
    }

    const ownerEntry = remotePlayers.get(rv.uid);
    vRoot.visible = localOutdoor && !rv.isStored && vRoot.position.y >= -50 && (!rv.isDriving || !ownerEntry || ownerEntry.rig.root.visible);
  });
}

// Pool 4 sprite hemat VRAM untuk label pemilik rumah (< 15 meter saja)
const HOUSE_LABEL_RADIUS_SQ = 15 * 15;
function drawHouseOwnerLabelCanvas(canvasEl, titleLine, subLine, borderColor, subColor) {
  const ctx = canvasEl.getContext('2d');
  const w = canvasEl.width;
  const h = canvasEl.height;
  ctx.clearRect(0, 0, w, h);

  const pad = 6;
  const r = 14;
  ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
  ctx.beginPath();
  ctx.moveTo(pad + r, pad);
  ctx.lineTo(w - pad - r, pad);
  ctx.quadraticCurveTo(w - pad, pad, w - pad, pad + r);
  ctx.lineTo(w - pad, h - pad - r);
  ctx.quadraticCurveTo(w - pad, h - pad, w - pad - r, h - pad);
  ctx.lineTo(pad + r, h - pad);
  ctx.quadraticCurveTo(pad, h - pad, pad, h - pad - r);
  ctx.lineTo(pad, pad + r);
  ctx.quadraticCurveTo(pad, pad, pad + r, pad);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#f8fafc';
  drawAutoFitCanvasText(ctx, titleLine, w * 0.5, 32, w * 0.88, 25, 16, 'bold');
  ctx.fillStyle = subColor;
  drawAutoFitCanvasText(ctx, subLine, w * 0.5, 65, w * 0.88, 21, 14, '600');
}

const _nearbyHouseCandidates = [];
function updateNearbyHouseNameplates(px, pz) {
  _nearbyHouseCandidates.length = 0;
  if (hasEnteredGame && !activeModal) {
    for (let i = 0; i < dynHouseLabelAnchors.length; i++) {
      const anc = dynHouseLabelAnchors[i];
      const dx = px - anc.x;
      if (dx > 15 || dx < -15) continue;
      const dz = pz - anc.z;
      if (dz > 15 || dz < -15) continue;
      const distSq = dx * dx + dz * dz;
      if (distSq < HOUSE_LABEL_RADIUS_SQ) {
        _nearbyHouseCandidates.push({ anc, distSq });
      }
    }
  }
  if (_nearbyHouseCandidates.length > 1) {
    _nearbyHouseCandidates.sort((a, b) => a.distSq - b.distSq);
  }

  for (let i = 0; i < houseOwnerLabelPool.length; i++) {
    const slot = houseOwnerLabelPool[i];
    const cand = _nearbyHouseCandidates[i];
    if (!cand) {
      slot.sprite.visible = false;
      continue;
    }
    const house = housesMap.get(cand.anc.houseId);
    if (!house) {
      slot.sprite.visible = false;
      continue;
    }
    const isMine = Boolean(house.ownerUid && myPlayerId && house.ownerUid === myPlayerId);
    const isOwned = Boolean(house.ownerUid);
    const ownerLabel = isOwned
      ? (isMine ? `Milik Anda (${house.ownerName || 'Warga'})` : `Milik: ${house.ownerName || 'Warga'}`)
      : `Dijual · ${formatRupiah(house.price)}`;
    const key = `${house.id}|${house.name}|${ownerLabel}|${isMine ? 2 : (isOwned ? 1 : 0)}`;
    if (slot.lastKey !== key) {
      slot.lastKey = key;
      const borderColor = isOwned ? (isMine ? '#facc15' : '#38bdf8') : '#22c55e';
      const subColor = isOwned ? (isMine ? '#fef08a' : '#bae6fd') : '#86efac';
      const titleLine = isOwned ? `🏠 ${house.name}` : `🏡 ${house.name}`;
      drawHouseOwnerLabelCanvas(slot.canvas, titleLine, ownerLabel, borderColor, subColor);
      slot.texture.needsUpdate = true;
    }
    slot.sprite.position.set(cand.anc.x, 2.38, cand.anc.z);
    slot.sprite.visible = true;
  }
}

let fpsFrames = 0;
let fpsLastSampleMs = performance.now();
let lastUndergroundRoomBucket = NaN;

function animate() {
  requestAnimationFrame(animate);
  if (!window.Priangan?.scene || !window.Priangan?.player || !camera || !renderer || !clock) return;
  try {
    const delta = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.elapsedTime;
    const nowMs = performance.now();

    if (gameSettings.showFps && !isHudHidden && fpsCounterEl) {
      fpsFrames += 1;
      const fpsElapsed = nowMs - fpsLastSampleMs;
      if (fpsElapsed >= 500) {
        const fpsVal = Math.round((fpsFrames * 1000) / fpsElapsed);
        fpsCounterEl.textContent = `${fpsVal} FPS`;
        fpsFrames = 0;
        fpsLastSampleMs = nowMs;
      }
    }

    const hasJoystickMove = Math.abs(joyForward) > 0.01 || Math.abs(joyStrafe) > 0.01;
    const isMovingNow = hasEnteredGame && !activeModal && !isChatOpen && !isDriving && !rpState.isDowned && (
      hasJoystickMove ||
      keys['KeyW'] || keys['KeyS'] || keys['KeyA'] || keys['KeyD'] ||
      keys['ArrowUp'] || keys['ArrowDown'] || keys['ArrowLeft'] || keys['ArrowRight']
    );
    const isSprintingNow = Boolean(isMovingNow && (rpState.stamina ?? 100) > 6 && Number(rpState.cuffedUntil || 0) <= Date.now() && (keys['ShiftLeft'] || keys['ShiftRight'] || touchSprintActive));

    if (hasEnteredGame) {
      updatePlayer(delta);
      updateNeeds(delta, isSprintingNow);
      sampleLocalVoiceSpeaking(nowMs);
      if (localRpEmoteUntil > 0 && Date.now() >= localRpEmoteUntil) {
        localRpEmoteUntil = 0;
        localRpEmoteText = '';
        if (localRpBubble && localRpBubble.sprite) localRpBubble.sprite.visible = false;
      } else if (localRpBubble && localRpBubble.sprite && localRpBubble.sprite.visible) {
        localRpBubble.sprite.position.y = isDriving ? 2.85 : (rpState.isDowned ? 1.85 : 2.55);
      }
      if (localSpeakingSprite) {
        localSpeakingSprite.visible = Boolean(localVoiceEnabled && localIsSpeaking);
        if (localSpeakingSprite.visible) {
          localSpeakingSprite.position.y = isDriving ? 2.48 : (rpState.isDowned ? 1.52 : 2.22);
        }
      }
    }

    // Dual Distance Culling dinamis mengikuti preset grafis (55m/85m/110m) + mode interior bawah tanah
    const pxCull = player.root.position.x;
    const pyCull = player.root.position.y;
    const pzCull = player.root.position.z;
    const isUndergroundNow = pyCull < -100;
    if (!isUndergroundNow && currentInterior !== null) {
      currentInterior = null;
      activeInteriorState = null;
      updateInteriorExitHudButton();
    }
    const activeRoomBucket = isUndergroundNow ? Math.round(pxCull / 200) * 200 : NaN;
    const isUnderVisible = Boolean(undergroundInteriorsGroup && undergroundInteriorsGroup.visible);
    if (isUndergroundNow !== isUnderVisible || (isUndergroundNow && activeRoomBucket !== lastUndergroundRoomBucket)) {
      lastUndergroundRoomBucket = activeRoomBucket;
      setInteriorVisualEnvironment(isUndergroundNow, pxCull);
    }
    updateDayNightCycle(false, isUndergroundNow);

    if (window.PrianganAudio && typeof window.PrianganAudio.update === 'function') {
      const isCuffedNowAudio = Number(rpState.cuffedUntil || 0) > Date.now();
      window.PrianganAudio.update({
        delta,
        elapsed,
        isEntered: Boolean(hasEnteredGame),
        isUnderground: isUndergroundNow,
        isMoving: Boolean(isMovingNow),
        isSprinting: Boolean(isSprintingNow),
        isGrounded: Boolean(isGrounded),
        isDriving: Boolean(isDriving),
        speedAbs: Math.abs(typeof scooterSpeed === 'number' ? scooterSpeed : 0),
        vehicleType: scooter?.vehicleType || rpState.vehicleType || 'motor',
        driverPose: scooter?.driverPose || 'motor',
        isBraking: Boolean(typeof _isLocalBraking !== 'undefined' && _isLocalBraking),
        isSitting: typeof localEmotePose !== 'undefined' && localEmotePose === 'sit',
        isDowned: Boolean(rpState.isDowned),
        isCuffed: isCuffedNowAudio,
        isFlyMode: Boolean(typeof isFlyMode !== 'undefined' && isFlyMode),
        activeModal: Boolean(activeModal),
        isChatOpen: Boolean(isChatOpen)
      });
    }

    if (isUndergroundNow) {
      for (let i = 0; i < houseOwnerLabelPool.length; i++) {
        houseOwnerLabelPool[i].sprite.visible = false;
      }
    } else {
      for (let i = 0; i < dynChunks.length; i++) {
        const chunk = dynChunks[i];
        const dx = pxCull - chunk.x;
        const dz = pzCull - chunk.z;
        chunk.group.visible = (dx * dx + dz * dz) <= activeChunkCullRadiusSq;
      }
      for (let i = 0; i < cullableInteriors.length; i++) {
        const c = cullableInteriors[i];
        const dx = pxCull - c.x;
        const dz = pzCull - c.z;
        c.group.visible = (dx * dx + dz * dz) <= Math.min(c.rangeSq, activeChunkCullRadiusSq);
      }
      for (let i = 0; i < dynCullableInteriors.length; i++) {
        const c = dynCullableInteriors[i];
        const dx = pxCull - c.x;
        const dz = pzCull - c.z;
        c.group.visible = (dx * dx + dz * dz) <= Math.min(c.rangeSq, activeChunkCullRadiusSq);
      }
      updateNearbyHouseNameplates(pxCull, pzCull);
    }

    if (hasEnteredGame) {
      updateInteractions(elapsed, delta);
      if (typeof updateCircuitRace === 'function') updateCircuitRace();
      syncLocalPlayer(nowMs);
    }
    updateRemotePlayers(delta);
    updateCamera(delta);

    // Gerakan awan pelan di langit (hanya di permukaan)
    if (cloudsGroup && cloudsGroup.visible) {
      const cloudMaxX = Math.max(130, dynamicWorldLimitX + 20);
      cloudsGroup.children.forEach((cloud, idx) => {
        cloud.position.x += delta * (0.45 + (idx % 3) * 0.15);
        if (cloud.position.x > cloudMaxX) cloud.position.x = -130;
      });
    }

    renderer.render(scene, camera);
  } catch (err) {
    console.error('[Priangan animate]', err);
  }
}


// =========================================================================
// 10. RESPONSIVE VIEWPORT RESIZE & FULLSCREEN SYNC
// =========================================================================
function syncViewportAndRendererSize() {
  if (!camera || !renderer) return;
  const w = Math.max(1, window.innerWidth);
  const h = Math.max(1, window.innerHeight);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  updateRendererPixelRatio();
  renderer.setSize(w, h);
  updateOrientationClass();
}

function handleFullscreenStateChange() {
  updateFullscreenUI();
  if (getFullscreenElement()) {
    lockLandscapeIfTouch();
  }
  syncViewportAndRendererSize();
  window.requestAnimationFrame(() => syncViewportAndRendererSize());
}



function initMain() {
  if (downedRespawnBtn) {
    downedRespawnBtn.addEventListener('click', () => {
      performEmergencyRespawn();
    });
  }
  

  _camForward = new THREE.Vector3();
  _camRight = new THREE.Vector3();
  _moveDir = new THREE.Vector3();
  _camTarget = new THREE.Vector3();
  _camDesiredPos = new THREE.Vector3();
  _camRayDir = new THREE.Vector3();
  _camRayPos = new THREE.Vector3();
  if (typeof THREE.Raycaster === 'function') _camRaycaster = new THREE.Raycaster();
  _lookAtPos = new THREE.Vector3(0, 0.14, 18.2);
  if (camera) camera.position.set(2.2, 3.0, 24.0);
  Object.assign(window.Priangan, {
    cycleDriveCameraMode,
    getDriveCameraModeLabel,
    getVehicleCameraPreset,
    DRIVE_CAM_MODES
  });
  window.cycleDriveCameraMode = cycleDriveCameraMode;
  window.getDriveCameraModeLabel = getDriveCameraModeLabel;
  

  clock = new THREE.Clock();

  if (scene) {
    houseOwnerLabelPool = Array.from({ length: 4 }, () => {
      const c = document.createElement('canvas');
      c.width = 448;
      c.height = 96;
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.minFilter = THREE.LinearFilter;
      const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false });
      const sprite = new THREE.Sprite(mat);
      sprite.scale.set(3.8, 0.82, 1);
      sprite.visible = false;
      scene.add(sprite);
      return { sprite, canvas: c, texture: tex, lastKey: '' };
    });
  }
  

  window.addEventListener('resize', syncViewportAndRendererSize);
  window.addEventListener('orientationchange', () => {
    syncViewportAndRendererSize();
    window.setTimeout(syncViewportAndRendererSize, 120);
  });
  document.addEventListener('fullscreenchange', handleFullscreenStateChange);
  document.addEventListener('webkitfullscreenchange', handleFullscreenStateChange);

  if (!_mainLoopStarted) {
    _mainLoopStarted = true;
    animate();
  }
}

function bootPrianganGame() {
  if (window.Priangan._booted) return;
  if (!window.THREE) return;
  if (document.readyState === 'loading') {
    if (!window.Priangan._domBootListenerAttached) {
      window.Priangan._domBootListenerAttached = true;
      document.addEventListener('DOMContentLoaded', () => bootPrianganGame(), { once: true });
    }
    return;
  }
  window.Priangan._booted = true;

  // Bangun seluruh elemen HUD, menu, modal, KTP/SIM, phone, walkie & admin secara dinamis
  if (typeof mountPrianganUI === 'function') mountPrianganUI();

  // Muat state RP lokal setelah katalog kendaraan (vehicles.js) tersedia
  rpState = loadRpState();

  // Urutan inisialisasi terstruktur
  initWorldScene();
  initVehicles();
  initFirebaseCore();
  initVoiceAndUi();
  initMain();
}

Object.defineProperties(window.Priangan, {
  clock: { get: () => clock, configurable: true }
});
Object.assign(window.Priangan, {
  initMain,
  boot: bootPrianganGame,
  animate,
  triggerPrimaryInteraction,
  handleUnifiedContextAction,
  cancelLocalEmotePose,
  findNearbyContextAction,
  performEmergencyRespawn,
  syncViewportAndRendererSize,
  resolveVehicleOBBCollisions,
  resolveCollisions,
  restoreActiveCameraPov
});

if (window.Priangan._threeReady) {
  bootPrianganGame();
}

Object.assign(window, {
  triggerPrimaryInteraction,
  performEmergencyRespawn,
  toggleScooterMount: typeof toggleScooterMount === "function" ? toggleScooterMount : undefined
});
