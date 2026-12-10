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
    rpState.cash += heistCash;
    saveRpState(true);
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
  }
}

let lastBankVaultAlertAt = 0;

function handleHospitalBedHeal() {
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
    rpState.cash -= paid;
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
  saveRpState(true);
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

function triggerPrimaryInteraction() {
  if (activeModal) {
    if (activeModal !== 'invite' && activeModal !== 'settings') closeModal();
    return;
  }
  if (rpState.isDowned || activeAction) return;

  const ctxAction = findNearbyContextAction();
  if (ctxAction) {
    if (ctxAction.kind === 'police_menu') {
      openModal('police_rp', { targetUid: ctxAction.uid });
    } else if (ctxAction.kind === 'mission_step') {
      completeMissionStep();
    } else {
      startPhysicalAction(ctxAction);
    }
    return;
  }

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

function resolveCollisions(pos, y, radius = PLAYER_RADIUS) {
  resolveColliderList(colliders, pos, y, radius);
  resolveColliderList(dynColliders, pos, y, radius);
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
  player.leftLeg.rotation.x = 0.15;
  player.rightLeg.rotation.x = -0.15;
  player.leftArm.rotation.x = -0.35;
  player.rightArm.rotation.x = -0.35;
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
    player.leftLeg.rotation.x = -1.1;
    player.rightLeg.rotation.x = -1.1;
    player.leftArm.rotation.x = -0.35;
    player.rightArm.rotation.x = -0.35;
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
  if (!isGrounded) {
    const airEase = 1 - Math.exp(-10 * delta);
    player.leftLeg.rotation.x = THREE.MathUtils.lerp(player.leftLeg.rotation.x, 0.35, airEase);
    player.rightLeg.rotation.x = THREE.MathUtils.lerp(player.rightLeg.rotation.x, -0.3, airEase);
    player.leftArm.rotation.x = THREE.MathUtils.lerp(player.leftArm.rotation.x, -0.5, airEase);
    player.rightArm.rotation.x = THREE.MathUtils.lerp(player.rightArm.rotation.x, -0.5, airEase);
  } else if (isMoving) {
    const cycleSpeed = isSprinting ? 14.5 : 9.5;
    const swingAmp = isSprinting ? 0.75 : 0.52;
    walkCycleTime += delta * cycleSpeed;
    const swing = Math.sin(walkCycleTime) * swingAmp;

    player.leftLeg.rotation.x = swing;
    player.rightLeg.rotation.x = -swing;
    player.leftArm.rotation.x = -swing * 0.85;
    player.rightArm.rotation.x = swing * 0.85;
    player.bodyRig.position.y = Math.abs(Math.cos(walkCycleTime)) * (isSprinting ? 0.08 : 0.04);
  }

  if (isMoving || isDriving || rpState.isDowned || isCuffedNow || isCarrying) {
    if (localEmotePose !== 'none') {
      localEmotePose = 'none';
      if (hudEmoteBtnEl) hudEmoteBtnEl.textContent = '🕺 Pose';
      if (emotePickerPopEl) {
        emotePickerPopEl.querySelectorAll('.emote-choice-btn').forEach((b) => {
          b.classList.toggle('is-active', b.dataset.poseId === 'none');
        });
      }
    }
  }

  if (isDriving || !isGrounded || isMoving || isCuffedNow || isCarrying || localEmotePose === 'none') {
    player.leftArm.rotation.z = 0;
    player.rightArm.rotation.z = 0;
  }

  if (!isDriving && isGrounded && !isMoving && !rpState.isDowned && !isCuffedNow && !isCarrying && localEmotePose !== 'none') {
    const t = clock.elapsedTime;
    if (localEmotePose === 'sit') {
      player.bodyRig.position.y = -0.34;
      player.leftLeg.rotation.x = -1.35;
      player.rightLeg.rotation.x = -1.35;
      player.leftArm.rotation.x = -0.35;
      player.rightArm.rotation.x = -0.35;
    } else if (localEmotePose === 'wave') {
      player.rightArm.rotation.x = -0.2;
      player.rightArm.rotation.z = 2.6 + Math.sin(t * 6) * 0.32;
    } else if (localEmotePose === 'salute') {
      player.rightArm.rotation.x = -2.05;
      player.rightArm.rotation.z = -0.35;
    } else if (localEmotePose === 'clap') {
      player.leftArm.rotation.x = -1.15;
      player.rightArm.rotation.x = -1.15;
      player.leftArm.rotation.z = -0.25 + Math.abs(Math.sin(t * 8)) * 0.28;
      player.rightArm.rotation.z = 0.25 - Math.abs(Math.sin(t * 8)) * 0.28;
    }
  } else {
    const idleEase = 1 - Math.exp(-12 * delta);
    if (!isDriving && isGrounded && !isMoving) {
      player.leftLeg.rotation.x *= 1 - idleEase;
      player.rightLeg.rotation.x *= 1 - idleEase;
      player.leftArm.rotation.x *= 1 - idleEase;
      player.rightArm.rotation.x *= 1 - idleEase;
      player.bodyRig.position.y *= 1 - idleEase;
    }
    if (isCuffedNow) {
      player.leftArm.rotation.x = 0.52;
      player.rightArm.rotation.x = 0.52;
      player.leftArm.rotation.z = -0.18;
      player.rightArm.rotation.z = 0.18;
    } else if (isCarrying) {
      player.leftArm.rotation.x = -0.78;
      player.rightArm.rotation.x = -0.78;
      player.leftArm.rotation.z = 0;
      player.rightArm.rotation.z = 0;
    }
  }

  const targetFov = isMoving && isSprinting ? 65 : 60;
  if (Math.abs(camera.fov - targetFov) > 0.05) {
    camera.fov = THREE.MathUtils.damp(camera.fov, targetFov, 8, delta);
    camera.updateProjectionMatrix();
  }
}

function updateCamera(delta) {
  const px = player.root.position.x;
  const py = player.root.position.y;
  const pz = player.root.position.z;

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

  // Titik fokus di bahu/kepala karakter (digeser ke kiri layar saat modal Distro/Lemari terbuka di desktop)
  _camTarget.set(
    px + Math.cos(cameraYaw) * desktopRightShift,
    py + (isDriving ? 1.75 : (isFashionPreview ? 1.15 : 1.55)),
    pz - Math.sin(cameraYaw) * desktopRightShift
  );

  const baseThirdPersonDist = gameSettings.cameraPos === 'far' ? 8.4 : CAMERA_DIST;
  const desiredCamDist = isDriving
    ? (gameSettings.cameraPos === 'far' ? 8.8 : 7.2)
    : (isFashionPreview
      ? 2.85
      : (insideZone ? insideZone.camDist : baseThirdPersonDist));
  currentCamDist = THREE.MathUtils.damp(currentCamDist, desiredCamDist, 10, delta);

  const horizDist = Math.cos(cameraPitch) * currentCamDist;
  const vertDist = Math.sin(cameraPitch) * currentCamDist;

  let camDesiredY = Math.max(py + 0.35, _camTarget.y + vertDist);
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

  if (camera.position.distanceToSquared(_camDesiredPos) > 900) {
    camera.position.copy(_camDesiredPos);
    _lookAtPos.copy(_camTarget);
  } else {
    const dampFactor = 1 - Math.exp(-16 * delta);
    camera.position.lerp(_camDesiredPos, dampFactor);
    _lookAtPos.lerp(_camTarget, dampFactor);
  }
  camera.lookAt(_lookAtPos);
}

function updateNeeds(delta, isSprintingAndMoving) {
  // Status Borgol
  const nowMs = Date.now();
  if (rpState.cuffedUntil > 0 && nowMs >= rpState.cuffedUntil) {
    rpState.cuffedUntil = 0;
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
          rpState.bank += scaledSalary;
          saveRpState();
          updateRpHud(true);
          showToast(`Gaji Pokok Shift On Duty (${scalePct}%) +${formatRupiah(scaledSalary)} masuk ke Saldo Bank!`);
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
            rpState.cash += stimulus;
            saveRpState();
            updateRpHud(true);
            showToast(`🎉 Bonus Festival & Car Free Day Alun-Alun +${formatRupiah(stimulus)}!`);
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
    saveRpState(false);
  }

  userProfileSyncTimer += delta;
  if (userProfileSyncTimer >= 15) {
    userProfileSyncTimer = 0;
    syncUserProfileToFirebase(false);
  }
}

function updateInteractions(elapsed, delta) {
  if (!player || !player.root) return;
  const pulse = 1 + Math.sin(elapsed * 3.2) * 0.06;
  for (let i = 0; i < interactables.length; i++) {
    if (interactables[i].mesh && interactables[i].mesh.visible) {
      interactables[i].mesh.scale.set(pulse, 1, pulse);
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
  if (!isDriving && py >= -50 && scooter && scooter.root) {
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
        ? 'Beli Jajanan [E]'
        : closest.type === 'atm'
        ? 'Buka ATM [E]'
        : closest.type === 'balaikota'
        ? 'Balai Kota [E]'
        : closest.type === 'finance_desk'
        ? 'Keuangan [E]'
        : closest.type === 'job_pos'
        ? (rpState.onDuty && rpState.activeJobId === closest.extra?.jobId ? 'Off Duty [E]' : 'Mulai Shift [E]')
        : closest.type === 'urban_plot'
        ? 'Tata Ruang [E]'
        : closest.type === 'angkot'
        ? 'Naik Angkot [E]'
        : closest.type === 'fashion_shop'
        ? 'Katalog Baju [E]'
        : closest.type === 'wardrobe'
        ? 'Lemari Pakaian [E]'
        : closest.type === 'home_kitchen'
        ? 'Dapur Masak [E]'
        : closest.type === 'home_bed'
        ? 'Istirahat Kasur [E]'
        : closest.type === 'home_stash'
        ? 'Brankas Rumah [E]'
        : closest.type === 'paguyuban_desk'
        ? 'Paguyuban [E]'
        : closest.type === 'sirkuit_race'
        ? 'Balap Sirkuit [E]'
        : closest.type === 'black_market'
        ? 'Pasar Gelap [E]'
        : closest.type === 'npc_backup_ems'
        ? 'Perawat Jaga [E]'
        : closest.type === 'npc_backup_warung'
        ? 'Penjaga Warung [E]'
        : closest.type === 'npc_backup_mekanik'
        ? 'Montir Jaga [E]'
        : closest.type === 'warung'
        ? 'Buka Warung [E]'
        : closest.type === 'self_service_kiosk'
        ? 'Loket Mandiri [E]'
        : closest.type === 'hospital_bed'
        ? 'Berobat IGD [E]'
        : closest.type === 'bank_vault'
        ? 'Brankas Bank [E]'
        : closest.type === 'pengepul'
        ? 'Pengepul [E]'
        : closest.type === 'vehicle'
        ? 'Showroom & Garasi [E]'
        : closest.type === 'enter_interior'
        ? 'Masuk [E]'
        : closest.type === 'exit_interior'
        ? 'Keluar [E]'
        : closest.type === 'house'
        ? 'Info & Beli Rumah [E]'
        : 'Interaksi [E]';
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
    if (primaryLabel && nearScooter && !isDriving) {
      const nextPrompt = isLockedJobPrompt ? primaryLabel : `${primaryLabel}  ·  [F] Naik ${vehTypeLabel}`;
      if (interactPromptEl.textContent !== nextPrompt) interactPromptEl.textContent = nextPrompt;
      interactPromptEl.classList.add('is-visible');
    } else if (primaryLabel) {
      if (interactPromptEl.textContent !== primaryLabel) interactPromptEl.textContent = primaryLabel;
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

    if (entry.isDriving) {
      entry.rig.shadowDisc.visible = false;
      if (rv && rv.meshData && rv.meshData.driverPose === 'car') {
        entry.rig.bodyRig.position.y = -0.30;
        entry.rig.bodyRig.rotation.x = 0;
        entry.rig.leftLeg.rotation.x = -1.25;
        entry.rig.rightLeg.rotation.x = -1.25;
        entry.rig.leftArm.rotation.x = -0.78;
        entry.rig.rightArm.rotation.x = -0.78;
        entry.tagSprite.position.y = 2.42;
      } else {
        entry.rig.bodyRig.position.y = 0.12;
        entry.rig.bodyRig.rotation.x = 0;
        entry.rig.leftLeg.rotation.x = -0.55;
        entry.rig.rightLeg.rotation.x = -0.55;
        entry.rig.leftArm.rotation.x = -0.95;
        entry.rig.rightArm.rotation.x = -0.95;
        entry.tagSprite.position.y = 2.62;
      }
      entry.rig.leftArm.rotation.z = 0;
      entry.rig.rightArm.rotation.z = 0;
    } else if (entry.isDowned) {
      entry.rig.shadowDisc.visible = true;
      entry.rig.bodyRig.position.y = -0.52;
      entry.rig.bodyRig.rotation.x = 0.72;
      entry.rig.leftLeg.rotation.x = -1.1;
      entry.rig.rightLeg.rotation.x = -1.1;
      entry.rig.leftArm.rotation.x = -0.35;
      entry.rig.rightArm.rotation.x = -0.35;
      entry.rig.leftArm.rotation.z = 0;
      entry.rig.rightArm.rotation.z = 0;
      entry.tagSprite.position.y = 1.72;
    } else {
      entry.rig.shadowDisc.visible = true;
      entry.rig.bodyRig.rotation.x = 0;
      entry.tagSprite.position.y = 2.38;

      if (approxSpeed > 0.35) {
        entry.walkPhase += delta * Math.min(14, 7 + approxSpeed * 0.8);
        const swing = Math.sin(entry.walkPhase) * 0.55;
        entry.rig.leftLeg.rotation.x = swing;
        entry.rig.rightLeg.rotation.x = -swing;
        entry.rig.leftArm.rotation.x = -swing * 0.85;
        entry.rig.rightArm.rotation.x = swing * 0.85;
        entry.rig.bodyRig.position.y = Math.abs(Math.cos(entry.walkPhase)) * 0.04;
      } else if (!remoteCuffed && !remoteCarry && entry.emotePose && entry.emotePose !== 'none') {
        const t = clock.elapsedTime;
        entry.rig.leftLeg.rotation.x = 0;
        entry.rig.rightLeg.rotation.x = 0;
        entry.rig.leftArm.rotation.x = 0;
        entry.rig.rightArm.rotation.x = 0;
        entry.rig.leftArm.rotation.z = 0;
        entry.rig.rightArm.rotation.z = 0;
        entry.rig.bodyRig.position.y = 0;
        if (entry.emotePose === 'sit') {
          entry.rig.bodyRig.position.y = -0.34;
          entry.rig.leftLeg.rotation.x = -1.35;
          entry.rig.rightLeg.rotation.x = -1.35;
          entry.rig.leftArm.rotation.x = -0.35;
          entry.rig.rightArm.rotation.x = -0.35;
        } else if (entry.emotePose === 'wave') {
          entry.rig.rightArm.rotation.x = -0.2;
          entry.rig.rightArm.rotation.z = 2.6 + Math.sin(t * 6) * 0.32;
        } else if (entry.emotePose === 'salute') {
          entry.rig.rightArm.rotation.x = -2.05;
          entry.rig.rightArm.rotation.z = -0.35;
        } else if (entry.emotePose === 'clap') {
          entry.rig.leftArm.rotation.x = -1.15;
          entry.rig.rightArm.rotation.x = -1.15;
          entry.rig.leftArm.rotation.z = -0.25 + Math.abs(Math.sin(t * 8)) * 0.28;
          entry.rig.rightArm.rotation.z = 0.25 - Math.abs(Math.sin(t * 8)) * 0.28;
        }
      } else {
        const idleEase = 1 - Math.exp(-10 * delta);
        entry.rig.leftLeg.rotation.x *= 1 - idleEase;
        entry.rig.rightLeg.rotation.x *= 1 - idleEase;
        entry.rig.leftArm.rotation.x *= 1 - idleEase;
        entry.rig.rightArm.rotation.x *= 1 - idleEase;
        entry.rig.bodyRig.position.y *= 1 - idleEase;
      }

      if (remoteCuffed) {
        entry.rig.leftArm.rotation.x = 0.52;
        entry.rig.rightArm.rotation.x = 0.52;
        entry.rig.leftArm.rotation.z = -0.18;
        entry.rig.rightArm.rotation.z = 0.18;
      } else if (remoteCarry) {
        entry.rig.leftArm.rotation.x = -0.78;
        entry.rig.rightArm.rotation.x = -0.78;
        entry.rig.leftArm.rotation.z = 0;
        entry.rig.rightArm.rotation.z = 0;
      } else if (!entry.emotePose || entry.emotePose === 'none' || approxSpeed > 0.35) {
        entry.rig.leftArm.rotation.z = 0;
        entry.rig.rightArm.rotation.z = 0;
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
    vRoot.visible = localOutdoor && vRoot.position.y >= -50 && (!rv.isDriving || !ownerEntry || ownerEntry.rig.root.visible);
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
  if (!scene || !camera || !renderer || !player || !player.root || !clock) return;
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
  _lookAtPos = new THREE.Vector3(0, 0.14, 18.2);
  if (camera) camera.position.set(2.2, 3.0, 24.0);
  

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

  animate();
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
  findNearbyContextAction,
  performEmergencyRespawn,
  syncViewportAndRendererSize,
  resolveCollisions
});

if (window.Priangan._threeReady) {
  bootPrianganGame();
}
