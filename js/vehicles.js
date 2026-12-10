// =========================================================================
// js/vehicles.js — Katalog, Model 3D Low-Poly (Motor/Sedan/Pick-Up), Kontrol & Sinkronisasi Kendaraan
// =========================================================================
window.Priangan = window.Priangan || {};

let VEH_GEO = null;
let scooter = null;
let bengkelBayBikeMesh = null;

const VEHICLE_CATALOG = [
  { id: 'matic', vehicleType: 'motor', defaultColor: '#dc2626', name: 'Motor Matic Priangan', price: 0, rentPrice: 0, speedMul: 1.0, badge: 'Motor Matic', desc: 'Skuter matic harian ringan bawaan warga Priangan Baru.' },
  { id: 'vario_tour', vehicleType: 'motor', defaultColor: '#0284c7', name: 'Skuter Touring 160cc', price: 95000, rentPrice: 12000, speedMul: 1.15, badge: 'Touring 160cc', desc: 'Tarikan lebih responsif untuk pengemudi jarak jauh & taksi/kurir.' },
  { id: 'sport_priangan', vehicleType: 'motor', defaultColor: '#eab308', name: 'Motor Sport Priangan 250', price: 185000, rentPrice: 22000, speedMul: 1.32, badge: 'Sport 250cc', desc: 'Kecepatan puncak tinggi untuk patroli maupun kejar-kejaran kota.' },
  { id: 'sedan_kota', vehicleType: 'sedan', defaultColor: '#334155', name: 'Sedan Kota Elegan', price: 290000, rentPrice: 32000, speedMul: 1.28, badge: 'Sedan Kota', desc: 'Kendaraan resmi eksekutif & armada Taksi nyaman Priangan Baru.' },
  { id: 'pickup_logistik', vehicleType: 'pickup', defaultColor: '#0f766e', name: 'Pickup Niaga Logistik', price: 240000, rentPrice: 26000, speedMul: 1.18, badge: 'Pickup Logistik', desc: 'Kendaraan angkut muatan berat untuk Sopir Logistik & Pengusaha.' }
];
const VEHICLE_MAP = new Map(VEHICLE_CATALOG.map((v) => [v.id, v]));
const VEHICLE_COLOR_SWATCHES = [
  { hex: '#dc2626', label: 'Merah Priangan' },
  { hex: '#0284c7', label: 'Biru Laut' },
  { hex: '#eab308', label: 'Kuning Sport' },
  { hex: '#16a34a', label: 'Hijau Sawah' },
  { hex: '#0f766e', label: 'Tosca Niaga' },
  { hex: '#334155', label: 'Abu Metalik' },
  { hex: '#f8fafc', label: 'Putih Mutiara' },
  { hex: '#18181b', label: 'Hitam Elegan' }
];

function getVehicleTypeLabel(vType) {
  if (vType === 'motor') return 'Motor';
  if (vType === 'pickup') return 'Pick-Up';
  return 'Sedan';
}

function normalizeOwnedVehicles(rawArr, activeId) {
  const set = new Set(['matic']);
  if (Array.isArray(rawArr)) {
    rawArr.forEach((v) => {
      if (typeof v === 'string' && VEHICLE_MAP.has(v.trim())) set.add(v.trim());
    });
  }
  if (activeId && VEHICLE_MAP.has(activeId)) set.add(activeId);
  return Array.from(set);
}


function normalizeVehicleType(rawType) {
  if (rawType === 'motor' || rawType === 'sedan' || rawType === 'pickup') return rawType;
  return 'sedan';
}

function createVehicleWheelPivot(tireGeo, rimGeo, x, y, z) {
  const pivot = new THREE.Group();
  pivot.position.set(x, y, z);
  const tire = new THREE.Mesh(tireGeo, MAT.wheelDark);
  tire.rotation.z = Math.PI / 2;
  const rim = new THREE.Mesh(rimGeo, MAT.scooterChrome);
  rim.rotation.z = Math.PI / 2;
  pivot.add(tire, rim);
  return pivot;
}

function createVehicleMesh(type = 'sedan', color = '#dc2626') {
  const vType = normalizeVehicleType(type);
  const defaultHex = vType === 'motor' ? '#dc2626' : (vType === 'pickup' ? '#0f766e' : '#334155');
  const vColor = sanitizeHexColor(color, defaultHex);
  const bodyMat = new THREE.MeshLambertMaterial({ color: vColor });
  const root = new THREE.Group();
  const wheels = [];

  if (vType === 'motor') {
    const shadowDisc = new THREE.Mesh(VEH_GEO.motorShadow, MAT.shadowBlob);
    shadowDisc.rotation.x = -Math.PI / 2;
    shadowDisc.position.y = 0.02;
    root.add(shadowDisc);

    const frontWheel = createVehicleWheelPivot(VEH_GEO.motorWheel, VEH_GEO.motorRim, 0, 0.28, 0.66);
    const rearWheel = createVehicleWheelPivot(VEH_GEO.motorWheel, VEH_GEO.motorRim, 0, 0.28, -0.66);
    wheels.push(frontWheel, rearWheel);

    const frontFender = new THREE.Mesh(VEH_GEO.motorFender, bodyMat);
    frontFender.position.set(0, 0.50, 0.68);
    frontFender.rotation.x = 0.16;
    const rearFender = new THREE.Mesh(VEH_GEO.motorFender, bodyMat);
    rearFender.position.set(0, 0.50, -0.72);
    rearFender.rotation.x = -0.18;

    const floorDeck = new THREE.Mesh(VEH_GEO.motorDeck, MAT.scooterSeat);
    floorDeck.position.set(0, 0.34, 0.08);
    const rearBody = new THREE.Mesh(VEH_GEO.motorBody, bodyMat);
    rearBody.position.set(0, 0.56, -0.36);
    const seat = new THREE.Mesh(VEH_GEO.motorSeat, MAT.scooterSeat);
    seat.position.set(0, 0.78, -0.30);

    const frontShield = new THREE.Mesh(VEH_GEO.motorShield, bodyMat);
    frontShield.position.set(0, 0.72, 0.50);
    frontShield.rotation.x = -0.18;
    const frontTrim = new THREE.Mesh(VEH_GEO.motorTrim, MAT.scooterTrim);
    frontTrim.position.set(0, 0.76, 0.63);
    frontTrim.rotation.x = -0.18;

    // Setang berbentuk T + lampu depan + lampu belakang
    const stem = new THREE.Mesh(VEH_GEO.motorStem, MAT.scooterChrome);
    stem.position.set(0, 1.02, 0.45);
    const handlebar = new THREE.Mesh(VEH_GEO.motorHandlebar, MAT.scooterSeat);
    handlebar.position.set(0, 1.22, 0.44);
    const gripL = new THREE.Mesh(VEH_GEO.motorGrip, MAT.wheelDark);
    gripL.rotation.z = Math.PI / 2;
    gripL.position.set(-0.33, 1.22, 0.44);
    const gripR = gripL.clone();
    gripR.position.x = 0.33;
    const mirrorL = new THREE.Mesh(VEH_GEO.motorMirror, MAT.scooterChrome);
    mirrorL.position.set(-0.27, 1.35, 0.45);
    const mirrorR = mirrorL.clone();
    mirrorR.position.x = 0.27;

    const headlight = new THREE.Mesh(VEH_GEO.motorHeadlight, MAT.headlightGlow);
    headlight.rotation.x = Math.PI / 2;
    headlight.position.set(0, 0.88, 0.66);
    const taillight = new THREE.Mesh(VEH_GEO.motorTaillight, MAT.taillightGlow);
    taillight.position.set(0, 0.66, -0.90);

    root.add(
      frontWheel, rearWheel, frontFender, rearFender,
      floorDeck, rearBody, seat, frontShield, frontTrim,
      stem, handlebar, gripL, gripR, mirrorL, mirrorR,
      headlight, taillight
    );

    return {
      root,
      bodyMat,
      vehicleType: vType,
      color: vColor,
      wheels,
      frontWheel,
      rearWheel,
      shadowDisc,
      seatZOffset: -0.24,
      seatYOffset: 0.12,
      driverPose: 'motor',
      collisionRadius: 0.78
    };
  }

  if (vType === 'pickup') {
    const shadowDisc = new THREE.Mesh(VEH_GEO.carShadow, MAT.shadowBlob);
    shadowDisc.rotation.x = -Math.PI / 2;
    shadowDisc.position.y = 0.02;
    root.add(shadowDisc);

    // 4 roda berukuran sedikit lebih besar + velg
    const fl = createVehicleWheelPivot(VEH_GEO.pickupWheel, VEH_GEO.pickupRim, -0.94, 0.40, 1.30);
    const fr = createVehicleWheelPivot(VEH_GEO.pickupWheel, VEH_GEO.pickupRim, 0.94, 0.40, 1.30);
    const rl = createVehicleWheelPivot(VEH_GEO.pickupWheel, VEH_GEO.pickupRim, -0.94, 0.40, -1.28);
    const rr = createVehicleWheelPivot(VEH_GEO.pickupWheel, VEH_GEO.pickupRim, 0.94, 0.40, -1.28);
    wheels.push(fl, fr, rl, rr);

    // Kabin pengemudi pendek di bagian depan saja (length: 1.6)
    const cabBody = new THREE.Mesh(VEH_GEO.pickupCabBody, bodyMat);
    cabBody.position.set(0, 0.64, 1.20);
    const cabGlass = new THREE.Mesh(VEH_GEO.pickupCabGlass, MAT.carGlass);
    cabGlass.position.set(0, 1.15, 1.06);
    const cabRoof = new THREE.Mesh(VEH_GEO.pickupCabRoof, bodyMat);
    cabRoof.position.set(0, 1.44, 1.06);
    const frontBumper = new THREE.Mesh(VEH_GEO.pickupBumper, MAT.wheelDark);
    frontBumper.position.set(0, 0.39, 2.02);
    const grill = new THREE.Mesh(VEH_GEO.pickupGrill, MAT.wheelDark);
    grill.position.set(0, 0.64, 2.01);
    const mirrorL = new THREE.Mesh(VEH_GEO.sedanMirror, MAT.wheelDark);
    mirrorL.position.set(-0.98, 0.98, 1.36);
    const mirrorR = mirrorL.clone();
    mirrorR.position.x = 0.98;

    // Bak terbuka rendah di bagian belakang (length: 2.4)
    const bedFloor = new THREE.Mesh(VEH_GEO.pickupBedFloor, bodyMat);
    bedFloor.position.set(0, 0.48, -0.80);
    const bedLiner = new THREE.Mesh(VEH_GEO.pickupBedLiner, MAT.wheelDark);
    bedLiner.position.set(0, 0.58, -0.80);
    const bedWallL = new THREE.Mesh(VEH_GEO.pickupBedWallSide, bodyMat);
    bedWallL.position.set(-0.885, 0.75, -0.80);
    const bedWallR = bedWallL.clone();
    bedWallR.position.x = 0.885;
    const bedTailgate = new THREE.Mesh(VEH_GEO.pickupBedWallBack, bodyMat);
    bedTailgate.position.set(0, 0.75, -1.945);
    const rearBumper = new THREE.Mesh(VEH_GEO.pickupBumper, MAT.wheelDark);
    rearBumper.position.set(0, 0.39, -2.01);

    // Lampu depan & belakang
    const hlL = new THREE.Mesh(VEH_GEO.pickupHeadlight, MAT.headlightGlow);
    hlL.position.set(-0.66, 0.66, 2.01);
    const hlR = hlL.clone();
    hlR.position.x = 0.66;
    const tlL = new THREE.Mesh(VEH_GEO.pickupTaillight, MAT.taillightGlow);
    tlL.position.set(-0.74, 0.68, -2.01);
    const tlR = tlL.clone();
    tlR.position.x = 0.74;

    root.add(
      fl, fr, rl, rr,
      cabBody, cabGlass, cabRoof, frontBumper, grill, mirrorL, mirrorR,
      bedFloor, bedLiner, bedWallL, bedWallR, bedTailgate, rearBumper,
      hlL, hlR, tlL, tlR
    );

    return {
      root,
      bodyMat,
      vehicleType: vType,
      color: vColor,
      wheels,
      frontWheel: fl,
      rearWheel: rl,
      shadowDisc,
      seatZOffset: 1.04,
      seatYOffset: 0.04,
      driverPose: 'car',
      collisionRadius: 1.25
    };
  }

  // Default: 'sedan' (width: 1.9, length: 4.1)
  const shadowDisc = new THREE.Mesh(VEH_GEO.carShadow, MAT.shadowBlob);
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = 0.02;
  root.add(shadowDisc);

  const fl = createVehicleWheelPivot(VEH_GEO.sedanWheel, VEH_GEO.sedanRim, -0.88, 0.34, 1.28);
  const fr = createVehicleWheelPivot(VEH_GEO.sedanWheel, VEH_GEO.sedanRim, 0.88, 0.34, 1.28);
  const rl = createVehicleWheelPivot(VEH_GEO.sedanWheel, VEH_GEO.sedanRim, -0.88, 0.34, -1.28);
  const rr = createVehicleWheelPivot(VEH_GEO.sedanWheel, VEH_GEO.sedanRim, 0.88, 0.34, -1.28);
  wheels.push(fl, fr, rl, rr);

  const chassis = new THREE.Mesh(VEH_GEO.sedanChassis, bodyMat);
  chassis.position.set(0, 0.55, 0);
  const hoodStep = new THREE.Mesh(VEH_GEO.sedanHoodStep, bodyMat);
  hoodStep.position.set(0, 0.82, 1.42);
  const trunkStep = new THREE.Mesh(VEH_GEO.sedanTrunkStep, bodyMat);
  trunkStep.position.set(0, 0.81, -1.52);
  const frontBumper = new THREE.Mesh(VEH_GEO.sedanBumper, MAT.wheelDark);
  frontBumper.position.set(0, 0.33, 2.06);
  const rearBumper = new THREE.Mesh(VEH_GEO.sedanBumper, MAT.wheelDark);
  rearBumper.position.set(0, 0.33, -2.06);
  const grill = new THREE.Mesh(VEH_GEO.sedanGrill, MAT.wheelDark);
  grill.position.set(0, 0.56, 2.06);

  const cabinGlass = new THREE.Mesh(VEH_GEO.sedanCabinGlass, MAT.carGlass);
  cabinGlass.position.set(0, 1.03, -0.08);
  const cabinRoof = new THREE.Mesh(VEH_GEO.sedanCabinRoof, bodyMat);
  cabinRoof.position.set(0, 1.30, -0.10);
  const mirrorL = new THREE.Mesh(VEH_GEO.sedanMirror, MAT.wheelDark);
  mirrorL.position.set(-0.96, 0.88, 0.62);
  const mirrorR = mirrorL.clone();
  mirrorR.position.x = 0.96;

  const hlL = new THREE.Mesh(VEH_GEO.sedanHeadlight, MAT.headlightGlow);
  hlL.position.set(-0.64, 0.58, 2.06);
  const hlR = hlL.clone();
  hlR.position.x = 0.64;
  const tlL = new THREE.Mesh(VEH_GEO.sedanTaillight, MAT.taillightGlow);
  tlL.position.set(-0.64, 0.58, -2.06);
  const tlR = tlL.clone();
  tlR.position.x = 0.64;

  root.add(
    fl, fr, rl, rr,
    chassis, hoodStep, trunkStep, frontBumper, rearBumper, grill,
    cabinGlass, cabinRoof, mirrorL, mirrorR,
    hlL, hlR, tlL, tlR
  );

  return {
    root,
    bodyMat,
    vehicleType: vType,
    color: vColor,
    wheels,
    frontWheel: fl,
    rearWheel: rl,
    shadowDisc,
    seatZOffset: -0.08,
    seatYOffset: 0.04,
    driverPose: 'car',
    collisionRadius: 1.25
  };
}

function disposeVehicleMesh(meshData) {
  if (!meshData) return;
  if (meshData.root && meshData.root.parent) {
    meshData.root.parent.remove(meshData.root);
  }
  if (meshData.bodyMat && typeof meshData.bodyMat.dispose === 'function') {
    meshData.bodyMat.dispose();
  }
}

const remoteVehicles = new Map(); // uid -> { uid, meshData, vehicleType, color, targetPos, targetRotY, isDriving, interiorKey, hasVehicleNode }

const VEHICLE_ID_TYPE_FALLBACK = {
  matic: 'motor',
  vario_tour: 'motor',
  sport_priangan: 'motor',
  sedan_kota: 'sedan',
  pickup_logistik: 'pickup'
};
const VEHICLE_ID_COLOR_FALLBACK = {
  matic: '#dc2626',
  vario_tour: '#0284c7',
  sport_priangan: '#eab308',
  sedan_kota: '#334155',
  pickup_logistik: '#0f766e'
};

function resolveVehicleTypeAndColor(data) {
  const d = data || {};
  const vid = typeof d.vehicleId === 'string' && d.vehicleId
    ? d.vehicleId
    : (typeof d.activeVehicleId === 'string' ? d.activeVehicleId : '');
  const rawType = d.vehicleType || (vid ? VEHICLE_ID_TYPE_FALLBACK[vid] : null) || 'sedan';
  const vehicleType = normalizeVehicleType(rawType);
  const fallbackColor = (vid && VEHICLE_ID_COLOR_FALLBACK[vid]) || (vehicleType === 'motor' ? '#dc2626' : (vehicleType === 'pickup' ? '#0f766e' : '#334155'));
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
      meshData,
      vehicleType: resolved.vehicleType,
      color: resolved.color,
      targetPos: new THREE.Vector3(sx, sy, sz),
      targetRotY: sRotY,
      isDriving: Boolean(data.isDriving),
      interiorKey: typeof data.interiorKey === 'string' ? data.interiorKey : '',
      hasVehicleNode: Boolean(fromVehicleNode)
    };
    remoteVehicles.set(uid, rv);
  }

  if (fromVehicleNode) rv.hasVehicleNode = true;
  if (typeof data.isDriving === 'boolean') rv.isDriving = data.isDriving;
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


function getActiveVehicleMeta() {
  const hasValidRental = rpState.rentedVehicleId && Number(rpState.rentedVehicleUntil || 0) > Date.now() && VEHICLE_MAP.has(rpState.rentedVehicleId);
  const activeId = hasValidRental && rpState.activeVehicleId === rpState.rentedVehicleId
    ? rpState.rentedVehicleId
    : (VEHICLE_MAP.has(rpState.activeVehicleId) ? rpState.activeVehicleId : 'matic');
  return VEHICLE_MAP.get(activeId) || VEHICLE_CATALOG[0];
}

function syncLocalVehicleMeshFromState() {
  if (!scene) return;
  const meta = getActiveVehicleMeta();
  const targetType = normalizeVehicleType(rpState.vehicleType || meta.vehicleType || 'motor');
  const targetColor = sanitizeHexColor(rpState.vehicleColor, meta.defaultColor || '#dc2626');
  rpState.vehicleType = targetType;
  rpState.vehicleColor = targetColor;
  if (!scooter || scooter.vehicleType !== targetType || scooter.color !== targetColor) {
    const prevPos = scooter?.root?.position ? scooter.root.position.clone() : new THREE.Vector3(-3.6, 0.14, 18.6);
    const prevRotY = scooter?.root?.rotation ? scooter.root.rotation.y : Math.PI * 0.75;
    disposeVehicleMesh(scooter);
    scooter = createVehicleMesh(targetType, targetColor);
    scooter.root.position.copy(prevPos);
    scooter.root.rotation.y = prevRotY;
    scene.add(scooter.root);
  }
}


function buildLocalVehiclePayload() {
  const activeMeta = getActiveVehicleMeta();
  const vType = normalizeVehicleType(rpState.vehicleType || activeMeta.vehicleType || 'motor');
  const vColor = sanitizeHexColor(rpState.vehicleColor, activeMeta.defaultColor || '#dc2626');
  const posX = scooter?.root?.position?.x ?? -3.6;
  const posY = scooter?.root?.position?.y ?? 0.14;
  const posZ = scooter?.root?.position?.z ?? 18.6;
  const rotY = scooter?.root?.rotation?.y ?? 0;
  return {
    vehicleId: activeMeta.id,
    vehicleType: vType,
    color: vColor,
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
      nextVeh.condition !== lastSyncedVehiclePayload.condition ||
      nextVeh.interiorKey !== lastSyncedVehiclePayload.interiorKey ||
      nextVeh.ownerName !== lastSyncedVehiclePayload.ownerName;
    if (!moved && !changed) return;
  }
  lastVehicleSyncTimeMs = nowMs;
  lastSyncedVehiclePayload = nextVeh;
  fbApi.update(myVehicleRef, nextVeh).catch(() => {});
}


let isDriving = false;
let scooterSpeed = 0;

function toggleScooterMount() {
  if (!scooter || !scooter.root || !player || !player.root) return;
  if (
    rpState.rentedVehicleId &&
    rpState.activeVehicleId === rpState.rentedVehicleId &&
    !rpState.ownedVehicles.includes(rpState.rentedVehicleId) &&
    Date.now() >= Number(rpState.rentedVehicleUntil || 0)
  ) {
    rpState.activeVehicleId = rpState.ownedVehicles[0] || 'matic';
    const fallbackMeta = VEHICLE_MAP.get(rpState.activeVehicleId) || VEHICLE_CATALOG[0];
    rpState.vehicleType = fallbackMeta.vehicleType;
    rpState.vehicleColor = fallbackMeta.defaultColor;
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
    // Turunkan pemain di samping kiri kendaraan (jarak menyesuaikan lebar mobil vs motor)
    const exitDist = scooter?.driverPose === 'car' ? 1.75 : 1.15;
    const exitX = scooter.root.position.x - Math.cos(scooter.root.rotation.y) * exitDist;
    const exitZ = scooter.root.position.z + Math.sin(scooter.root.rotation.y) * exitDist;
    const curY = scooter.root.position.y;
    player.root.position.set(exitX, getGroundHeight(exitX, exitZ, curY), exitZ);
    resolveCollisions(player.root.position, player.root.position.y, 0.42);
    player.root.position.y = getGroundHeight(player.root.position.x, player.root.position.z, player.root.position.y);
    player.bodyRig.position.y = 0;
    player.bodyRig.rotation.x = 0;
    player.leftLeg.rotation.x = 0;
    player.rightLeg.rotation.x = 0;
    player.leftArm.rotation.x = 0;
    player.rightArm.rotation.x = 0;
    player.shadowDisc.visible = true;
    if (vehicleBadgeEl) vehicleBadgeEl.classList.remove('is-visible', 'is-warn', 'is-crit');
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

  const mountRadius = scooter?.driverPose === 'car' ? 3.8 : 3.2;
  const dx = player.root.position.x - scooter.root.position.x;
  const dz = player.root.position.z - scooter.root.position.z;
  if (dx * dx + dz * dz <= mountRadius * mountRadius) {
    isDriving = true;
    scooterSpeed = 0;
    velocityY = 0;
    isGrounded = true;
    player.shadowDisc.visible = false;
    if (vehicleBadgeEl) vehicleBadgeEl.classList.add('is-visible');
    updateCharacterCarryProp(player, rpState.carryProp, true);
    showToast(`Mengendarai ${activeVeh.name} (${vehTypeLabel})! Gunakan W A S D untuk berkendara.`);
    syncVehicleNodeToFirebase(true);
    syncLocalPlayer(performance.now(), true);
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
  const touchThrottle = touchJumpHeld ? -1 : (touchSprintActive ? 1 : joyForward);
  const throttle = THREE.MathUtils.clamp(kbThrottle + touchThrottle, -1, 1);
  const steer = THREE.MathUtils.clamp(kbSteer - joyStrafe, -1, 1);

  const activeVeh = getActiveVehicleMeta();
  const speedMul = Number(activeVeh.speedMul || 1.0);
  const isBrokenBike = rpState.scooterCondition < 30;
  const MAX_SPEED = (isBrokenBike ? 11.5 : 23.0) * speedMul;
  const MAX_REV = -6.5 * speedMul;

  if (throttle > 0.05) {
    scooterSpeed = Math.min(MAX_SPEED, scooterSpeed + 26.0 * speedMul * throttle * delta);
  } else if (throttle < -0.05) {
    scooterSpeed = Math.max(MAX_REV, scooterSpeed + 28.0 * speedMul * throttle * delta);
  } else {
    const drag = Math.exp(-4.5 * delta);
    scooterSpeed *= drag;
    if (Math.abs(scooterSpeed) < 0.08) scooterSpeed = 0;
  }

  if (Math.abs(scooterSpeed) > 0.2 && Math.abs(steer) > 0.05) {
    const turnDir = scooterSpeed >= 0 ? 1 : -1;
    const speedFactor = Math.min(1, Math.abs(scooterSpeed) / 4.5);
    scooter.root.rotation.y += steer * turnDir * 2.35 * speedFactor * delta;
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
  resolveCollisions(scooter.root.position, scooter.root.position.y, colRadius);
  scooter.root.position.y = getGroundHeight(scooter.root.position.x, scooter.root.position.z, scooter.root.position.y);

  // Aus kondisi & deteksi tabrakan kecepatan tinggi
  const actualDx = scooter.root.position.x - prevSX;
  const actualDz = scooter.root.position.z - prevSZ;
  const impactDiff = Math.hypot(stepDx - actualDx, stepDz - actualDz);
  if (Math.abs(scooterSpeed) > 1.2) {
    rpState.scooterCondition = Math.max(0, rpState.scooterCondition - 0.18 * delta);
  }
  if (Math.abs(scooterSpeed) > 7.5 && impactDiff > 0.045) {
    const dmg = Math.min(14, Math.abs(scooterSpeed) * 0.45);
    rpState.scooterCondition = Math.max(0, rpState.scooterCondition - dmg);
    if (Math.abs(scooterSpeed) > 16.0 && impactDiff > 0.08) {
      rpState.hp = Math.max(0, rpState.hp - 8);
      showToast('Tabrakan keras! Kondisi kendaraan dan HP berkurang.', true);
    }
    scooterSpeed *= 0.25;
  }

  // Putar seluruh roda sesuai kecepatan kendaraan
  const wheelSpin = scooterSpeed * delta * (scooter.driverPose === 'car' ? 2.4 : 3.2);
  if (Array.isArray(scooter.wheels)) {
    for (let w = 0; w < scooter.wheels.length; w++) {
      scooter.wheels[w].rotation.x += wheelSpin;
    }
  }

  // Dudukkan karakter di atas jok atau di dalam kabin kendaraan
  const seatZ = Number(scooter.seatZOffset ?? -0.24);
  const seatY = Number(scooter.seatYOffset ?? 0.12);
  player.root.position.set(
    scooter.root.position.x + sinY * seatZ,
    scooter.root.position.y + seatY,
    scooter.root.position.z + cosY * seatZ
  );
  currentFacing = scooter.root.rotation.y;
  player.root.rotation.y = currentFacing;

  if (scooter.driverPose === 'car') {
    player.bodyRig.position.y = -0.30;
    player.bodyRig.rotation.x = 0;
    player.leftLeg.rotation.x = -1.25;
    player.rightLeg.rotation.x = -1.25;
    player.leftArm.rotation.x = -0.78;
    player.rightArm.rotation.x = -0.78;
  } else {
    player.bodyRig.position.y = 0;
    player.bodyRig.rotation.x = 0;
    player.leftLeg.rotation.x = -0.55;
    player.rightLeg.rotation.x = -0.55;
    player.leftArm.rotation.x = -0.95;
    player.rightArm.rotation.x = -0.95;
  }
  player.leftArm.rotation.z = 0;
  player.rightArm.rotation.z = 0;

  const kmh = Math.round(Math.abs(scooterSpeed) * 3.2);
  const condInt = Math.round(rpState.scooterCondition);
  if (vehicleBadgeEl) {
    vehicleBadgeEl.classList.toggle('is-warn', condInt < 60 && condInt >= 30);
    vehicleBadgeEl.classList.toggle('is-crit', condInt < 30);
    vehicleBadgeEl.textContent = isMobileTouchMode
      ? `${activeVeh.name} · ${kmh} km/j · Kondisi ${condInt}%`
      : `${activeVeh.name} · ${kmh} km/j · Kondisi ${condInt}% · [F] Turun`;
  }

  const targetFov = 60 + Math.min(10, Math.abs(scooterSpeed) * 0.42);
  if (camera && Math.abs(camera.fov - targetFov) > 0.08) {
    camera.fov = THREE.MathUtils.damp(camera.fov, targetFov, 7, delta);
    camera.updateProjectionMatrix();
  }
}


function renderVehicleModal() {
  if (!vehicleModalEl || !vehicleListEl) return;
  const nowMs = Date.now();
  if (rpState.rentedVehicleId && Number(rpState.rentedVehicleUntil || 0) <= nowMs) {
    if (rpState.activeVehicleId === rpState.rentedVehicleId && !rpState.ownedVehicles.includes(rpState.rentedVehicleId)) {
      rpState.activeVehicleId = rpState.ownedVehicles[0] || 'matic';
      const fallbackMeta = VEHICLE_MAP.get(rpState.activeVehicleId) || VEHICLE_CATALOG[0];
      rpState.vehicleType = fallbackMeta.vehicleType;
      rpState.vehicleColor = fallbackMeta.defaultColor;
      syncLocalVehicleMeshFromState();
    }
    rpState.rentedVehicleId = null;
    rpState.rentedVehicleUntil = 0;
  }
  rpState.ownedVehicles = normalizeOwnedVehicles(rpState.ownedVehicles, rpState.ownedVehicles.includes(rpState.activeVehicleId) ? rpState.activeVehicleId : 'matic');
  const currentVeh = getActiveVehicleMeta();
  const curType = normalizeVehicleType(rpState.vehicleType || currentVeh.vehicleType || 'motor');
  const curColor = sanitizeHexColor(rpState.vehicleColor, currentVeh.defaultColor || '#dc2626');
  const isActiveRental = Boolean(rpState.rentedVehicleId === currentVeh.id && Number(rpState.rentedVehicleUntil || 0) > nowMs && !rpState.ownedVehicles.includes(currentVeh.id));
  if (vehicleCashTextEl) vehicleCashTextEl.textContent = formatRupiah(rpState.cash);
  if (vehicleActiveTextEl) {
    vehicleActiveTextEl.textContent = `${currentVeh.name} (${getVehicleTypeLabel(curType)})${isActiveRental ? ' · Sewa' : ''}`;
  }

  if (vehicleColorBarEl) {
    vehicleColorBarEl.innerHTML = '';
    const lbl = document.createElement('span');
    lbl.style.fontSize = '12px';
    lbl.style.fontWeight = '700';
    lbl.style.color = '#cbd5e1';
    lbl.textContent = 'Warna Cat Unit:';
    vehicleColorBarEl.appendChild(lbl);
    VEHICLE_COLOR_SWATCHES.forEach((sw) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.title = sw.label;
      btn.style.width = '24px';
      btn.style.height = '24px';
      btn.style.borderRadius = '999px';
      btn.style.background = sw.hex;
      btn.style.cursor = 'pointer';
      btn.style.border = curColor.toLowerCase() === sw.hex.toLowerCase()
        ? '3px solid #facc15'
        : '2px solid rgba(255,255,255,0.35)';
      btn.addEventListener('click', () => {
        rpState.vehicleColor = sw.hex;
        syncLocalVehicleMeshFromState();
        saveRpState(true);
        if (typeof syncVehicleNodeToFirebase === 'function') syncVehicleNodeToFirebase(true);
        if (typeof syncLocalPlayer === 'function') syncLocalPlayer(performance.now(), true);
        renderVehicleModal();
        showToast(`Warna kendaraan diubah menjadi ${sw.label}.`);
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
    const statusSuffix = isActive
      ? (rented && !owned ? ' [Sewa Aktif]' : ' [Dipakai]')
      : (owned ? ' [Milik Anda]' : (rented ? ' [Disewa]' : ''));
    nm.textContent = `${veh.name} · ${getVehicleTypeLabel(veh.vehicleType)}${statusSuffix}`;
    const eff = document.createElement('div');
    eff.className = 'menu-effect';
    eff.textContent = `${veh.desc} · Kecepatan ${Math.round(veh.speedMul * 100)}%`;
    info.append(nm, eff);

    const action = document.createElement('div');
    action.className = 'menu-action';
    if (!owned) {
      const priceSpan = document.createElement('span');
      priceSpan.className = 'menu-price';
      priceSpan.textContent = formatRupiah(veh.price);
      action.appendChild(priceSpan);
    }

    const applyVehicleSelection = (asRental = false) => {
      rpState.activeVehicleId = veh.id;
      rpState.vehicleType = veh.vehicleType;
      rpState.vehicleColor = sanitizeHexColor(rpState.vehicleColor, veh.defaultColor || '#dc2626');
      if (!asRental && rpState.ownedVehicles.includes(veh.id)) {
        rpState.rentedVehicleId = null;
        rpState.rentedVehicleUntil = 0;
      }
      syncLocalVehicleMeshFromState();
      saveRpState(true);
      updateRpHud(true);
      if (typeof syncVehicleNodeToFirebase === 'function') syncVehicleNodeToFirebase(true);
      if (typeof syncLocalPlayer === 'function') syncLocalPlayer(performance.now(), true);
      renderVehicleModal();
    };

    if (isActive) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn-secondary';
      btn.disabled = true;
      btn.textContent = 'Aktif';
      action.appendChild(btn);
    } else if (owned || rented) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn-primary';
      btn.textContent = 'Keluarkan';
      btn.addEventListener('click', () => {
        applyVehicleSelection(rented && !owned);
        showToast(`${veh.name} (${getVehicleTypeLabel(veh.vehicleType)}) kini siap dikendarai [F]!`);
      });
      action.appendChild(btn);
    } else {
      if (veh.rentPrice > 0) {
        const rentBtn = document.createElement('button');
        rentBtn.type = 'button';
        rentBtn.className = 'btn-secondary';
        rentBtn.textContent = `Sewa (${formatRupiah(veh.rentPrice)})`;
        rentBtn.addEventListener('click', () => {
          if (!checkActionCooldown('vehicle_tx', 900)) return;
          if (rpState.cash < veh.rentPrice) {
            showToast(`Uang tunai tidak cukup untuk sewa! Butuh ${formatRupiah(veh.rentPrice)}.`, true);
            return;
          }
          rpState.cash -= veh.rentPrice;
          addBusinessTreasury('dealer', Math.round(veh.rentPrice * 0.5));
          rpState.rentedVehicleId = veh.id;
          rpState.rentedVehicleUntil = Date.now() + 15 * 60 * 1000;
          rpState.vehicleColor = veh.defaultColor || rpState.vehicleColor;
          applyVehicleSelection(true);
          if (typeof playSfxChime === 'function') playSfxChime('cash');
          showToast(`Sewa 15 menit ${veh.name} (${getVehicleTypeLabel(veh.vehicleType)}) berhasil! Tekan [F] untuk naik.`);
        });
        action.appendChild(rentBtn);
      }

      const buyBtn = document.createElement('button');
      buyBtn.type = 'button';
      buyBtn.className = 'btn-gold';
      buyBtn.textContent = 'Beli Unit';
      buyBtn.addEventListener('click', () => {
        if (!checkActionCooldown('vehicle_tx', 900)) return;
        const pricing = applySalesTaxPrice(veh.price);
        if (rpState.cash < pricing.totalPrice) {
          showToast(`Uang tunai tidak cukup! Butuh ${formatRupiah(pricing.totalPrice)} (termasuk pajak ${pricing.taxRate}%).`, true);
          return;
        }
        rpState.cash -= pricing.totalPrice;
        if (pricing.taxAmt > 0) addOrgTreasury('pemkot', pricing.taxAmt);
        addBusinessTreasury('dealer', Math.round(veh.price * 0.25));
        rpState.ownedVehicles = normalizeOwnedVehicles([...rpState.ownedVehicles, veh.id], veh.id);
        rpState.vehicleColor = veh.defaultColor || rpState.vehicleColor;
        applyVehicleSelection(false);
        if (typeof playSfxChime === 'function') playSfxChime('cash');
        showToast(`Selamat! Anda membeli ${veh.name} (${getVehicleTypeLabel(veh.vehicleType)}) seharga ${formatRupiah(pricing.totalPrice)}!`);
      });
      action.appendChild(buyBtn);
    }

    row.append(info, action);
    vehicleListEl.appendChild(row);
  });
}


function initVehicles() {
  if (!scene) return;
  VEH_GEO = {
    // Motor Bebek / Matic (ramping width ~0.7, length ~1.9)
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
    motorGrip: new THREE.CylinderGeometry(0.036, 0.036, 0.14, 8),
    motorMirror: new THREE.BoxGeometry(0.11, 0.07, 0.04),
    motorHeadlight: new THREE.CylinderGeometry(0.10, 0.10, 0.08, 12),
    motorTaillight: new THREE.BoxGeometry(0.22, 0.10, 0.06),
    motorShadow: new THREE.CircleGeometry(0.78, 12),
  
    // Sedan / City Car (width: 1.9, length: 4.1)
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
    carShadow: new THREE.PlaneGeometry(2.25, 4.40),
  
    // Pick-Up / Bak Terbuka (kabin depan 1.6 + bak terbuka 2.4, roda lebih besar)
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
    pickupTaillight: new THREE.BoxGeometry(0.22, 0.18, 0.06)
  };
  
  

  // =========================================================================
  // 6B. KENDARAAN MOTOR MATIC LOW-POLY (DEKATI & TEKAN 'F')
  // =========================================================================
  scooter = createVehicleMesh('motor', '#dc2626');
  scooter.root.position.set(-3.6, 0.14, 18.6);
  scooter.root.rotation.y = Math.PI * 0.75;
  scene.add(scooter.root);
  
  // Motor Pelanggan Terparkir di Halaman Bengkel (-83.2, -5.2)
  bengkelBayBikeMesh = createVehicleMesh('motor', '#f97316');
  bengkelBayBikeMesh.root.position.set(bengkelBaySpot.x, 0.14, bengkelBaySpot.z);
  bengkelBayBikeMesh.root.rotation.y = Math.PI * 0.35;
  scene.add(bengkelBayBikeMesh.root);
  
  // Waypoint Beacon 3D (Cincin + Pilar Cahaya Vertikal untuk Misi & Navigasi)

  syncLocalVehicleMeshFromState();
}

Object.defineProperties(window.Priangan, {
  scooter: { get: () => scooter, set: (v) => { scooter = v; }, configurable: true },
  bengkelBayBikeMesh: { get: () => bengkelBayBikeMesh, configurable: true },
  remoteVehicles: { get: () => remoteVehicles, configurable: true },
  isDriving: { get: () => isDriving, set: (v) => { isDriving = v; }, configurable: true },
  scooterSpeed: { get: () => scooterSpeed, set: (v) => { scooterSpeed = v; }, configurable: true }
});
Object.assign(window.Priangan, {
  initVehicles,
  VEHICLE_CATALOG,
  VEHICLE_COLOR_SWATCHES,
  createVehicleMesh,
  disposeVehicleMesh,
  syncLocalVehicleMeshFromState,
  syncRemoteVehicleEntry,
  removeRemoteVehicle,
  buildLocalVehiclePayload,
  syncVehicleNodeToFirebase,
  toggleScooterMount,
  updateScooter,
  renderVehicleModal
});
