// =========================================================================
// KOTA PRIANGAN BARU 3D RP — SISTEM AUDIO PROSEDURAL (WEB AUDIO API)
// 100% prosedural tanpa file .mp3 eksternal, ringan untuk laptop & HP,
// dan terpisah penuh dari jalur audio Voice Chat WebRTC / HT.
// =========================================================================
(function () {
  'use strict';

  const DEFAULT_SFX_VOL = 0.7;
  const DEFAULT_AMB_VOL = 0.45;

  let ctx = null;
  let masterGain = null;
  let sfxGain = null;
  let ambientGain = null;
  let unlocked = false;
  let pageHidden = typeof document !== 'undefined' ? Boolean(document.hidden) : false;

  let audioState = {
    muted: false,
    sfxVolume: DEFAULT_SFX_VOL,
    ambientVolume: DEFAULT_AMB_VOL
  };

  // Noise buffers (dibuat sekali, dipakai ulang untuk efisiensi CPU)
  let windBuffer = null;
  let stepNoiseBuffer = null;

  // Ambient Kota nodes
  let ambientStarted = false;
  let windSource = null;
  let windFilter = null;
  let windGain = null;
  let windLfo = null;
  let windLfoGain = null;
  let currentNightFactor = 0;
  let nextCricketAtMs = 0;
  let isAmbientActiveNow = false;

  // Engine Kendaraan nodes (hanya aktif saat isDriving === true)
  let engineOscA = null;
  let engineOscB = null;
  let engineFilter = null;
  let engineGain = null;
  let engineTypeKey = '';
  let engineRunning = false;
  let bikeTickAccum = 0;

  // Footstep state
  let stepAccum = 0;
  let stepSide = 0;

  // Cooldown anti-spam / dedupe
  let lastClickMs = 0;
  let lastCashMs = 0;
  let lastAnnChimeMs = 0;
  let lastHornMs = 0;
  let lastLockMs = 0;

  function clamp01(v, fallback) {
    const n = Number(v);
    if (!Number.isFinite(n)) return fallback;
    return Math.min(1, Math.max(0, n));
  }

  function readSettingsFromGlobal() {
    if (typeof gameSettings !== 'undefined' && gameSettings) {
      const legacyAmbOff = gameSettings.ambientAudio === false;
      audioState.muted = Boolean(gameSettings.audioMuted);
      audioState.sfxVolume = clamp01(
        gameSettings.sfxVolume,
        DEFAULT_SFX_VOL
      );
      audioState.ambientVolume = clamp01(
        gameSettings.ambientVolume,
        legacyAmbOff ? 0 : DEFAULT_AMB_VOL
      );
    }
  }

  function syncMasterAndBusGains(smooth = true) {
    if (!ctx || !masterGain || !sfxGain || !ambientGain) return;
    const now = ctx.currentTime;
    const targetMaster = (audioState.muted || pageHidden) ? 0 : 1;
    const targetSfx = audioState.muted ? 0 : audioState.sfxVolume;
    const targetAmb = (audioState.muted || !isAmbientActiveNow) ? 0 : audioState.ambientVolume;

    try {
      if (smooth) {
        masterGain.gain.setTargetAtTime(targetMaster, now, 0.03);
        sfxGain.gain.setTargetAtTime(targetSfx, now, 0.03);
        ambientGain.gain.setTargetAtTime(targetAmb, now, 0.08);
      } else {
        masterGain.gain.setValueAtTime(targetMaster, now);
        sfxGain.gain.setValueAtTime(targetSfx, now);
        ambientGain.gain.setValueAtTime(targetAmb, now);
      }
    } catch {}
  }

  function createNoiseBuffers(audioCtx) {
    if (!windBuffer) {
      const len = Math.floor(audioCtx.sampleRate * 3.0);
      const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
      const data = buf.getChannelData(0);
      // Brown-pink filtered wind noise dengan ujung di-crossfade agar loop halus
      let lastOut = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        lastOut = (lastOut + 0.03 * white) / 1.03;
        data[i] = lastOut * 2.4;
      }
      const fadeLen = Math.min(2048, Math.floor(len * 0.08));
      for (let i = 0; i < fadeLen; i++) {
        const w = i / fadeLen;
        data[len - fadeLen + i] = data[len - fadeLen + i] * (1 - w) + data[i] * w;
      }
      windBuffer = buf;
    }

    if (!stepNoiseBuffer) {
      const len = Math.floor(audioCtx.sampleRate * 0.14);
      const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        const env = Math.pow(1 - i / len, 2.2);
        data[i] = (Math.random() * 2 - 1) * env;
      }
      stepNoiseBuffer = buf;
    }
  }

  function ensureContext(tryResume = true) {
    readSettingsFromGlobal();
    try {
      const AudioCtx = (typeof window !== 'undefined') && (window.AudioContext || window.webkitAudioContext);
      if (!AudioCtx) return null;
      if (!ctx || ctx.state === 'closed') {
        ctx = new AudioCtx();
        masterGain = ctx.createGain();
        sfxGain = ctx.createGain();
        ambientGain = ctx.createGain();

        sfxGain.connect(masterGain);
        ambientGain.connect(masterGain);
        masterGain.connect(ctx.destination);

        createNoiseBuffers(ctx);
        syncMasterAndBusGains(false);
        ambientStarted = false;
        engineRunning = false;
      }
      if (tryResume && !pageHidden && ctx.state === 'suspended') {
        ctx.resume().then(() => {
          if (ctx && ctx.state === 'running') {
            unlocked = true;
            syncMasterAndBusGains(false);
            if (isAmbientActiveNow && audioState.ambientVolume > 0 && !audioState.muted) {
              ensureAmbientStarted();
            }
          }
        }).catch(() => {});
      }
      if (ctx.state === 'running') {
        unlocked = true;
      }
      return ctx;
    } catch {
      return null;
    }
  }

  function isPlayable() {
    if (pageHidden || audioState.muted) return false;
    if (!ctx || ctx.state !== 'running') return false;
    return true;
  }

  // --- AMBIENT KOTA (ANGIN SIANG-SORE <-> ANGIN MALAM + JANGKRIK LEMBUT) ---
  function ensureAmbientStarted() {
    if (ambientStarted || !ctx || !ambientGain || !windBuffer) return;
    try {
      windSource = ctx.createBufferSource();
      windSource.buffer = windBuffer;
      windSource.loop = true;

      windFilter = ctx.createBiquadFilter();
      windFilter.type = 'lowpass';
      windFilter.frequency.setValueAtTime(420, ctx.currentTime);
      windFilter.Q.setValueAtTime(0.6, ctx.currentTime);

      windGain = ctx.createGain();
      windGain.gain.setValueAtTime(0.0001, ctx.currentTime);

      // Modulasi pelan agar desau angin terasa alami & tidak monoton
      windLfo = ctx.createOscillator();
      windLfo.type = 'sine';
      windLfo.frequency.setValueAtTime(0.11, ctx.currentTime);
      windLfoGain = ctx.createGain();
      windLfoGain.gain.setValueAtTime(95, ctx.currentTime);
      windLfo.connect(windLfoGain);
      windLfoGain.connect(windFilter.frequency);

      windSource.connect(windFilter);
      windFilter.connect(windGain);
      windGain.connect(ambientGain);

      windSource.start();
      windLfo.start();
      ambientStarted = true;
    } catch {
      ambientStarted = false;
    }
  }

  function stopAmbientBed() {
    if (windGain && ctx) {
      try {
        windGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.04);
      } catch {}
    }
    if (windSource) {
      try { windSource.stop(); } catch {}
      try { windSource.disconnect(); } catch {}
      windSource = null;
    }
    if (windLfo) {
      try { windLfo.stop(); } catch {}
      try { windLfo.disconnect(); } catch {}
      windLfo = null;
    }
    if (windLfoGain) {
      try { windLfoGain.disconnect(); } catch {}
      windLfoGain = null;
    }
    if (windFilter) {
      try { windFilter.disconnect(); } catch {}
      windFilter = null;
    }
    if (windGain) {
      try { windGain.disconnect(); } catch {}
      windGain = null;
    }
    ambientStarted = false;
    nextCricketAtMs = 0;
  }

  function computeNightFactor() {
    if (typeof getPrianganServerTime !== 'function') return currentNightFactor;
    const tInfo = getPrianganServerTime(Date.now());
    const h = Number(tInfo?.timeFloat);
    if (!Number.isFinite(h)) return tInfo?.isNight ? 1 : 0;
    if (h >= 19.0 || h <= 4.75) return 1;
    if (h > 17.25 && h < 19.0) return (h - 17.25) / 1.75;
    if (h > 4.75 && h < 6.25) return 1 - (h - 4.75) / 1.5;
    return 0;
  }

  function triggerSoftCricketChirp(intensity) {
    if (!isPlayable() || !ambientGain || audioState.ambientVolume <= 0.001) return;
    const lvl = Math.min(1, Math.max(0, intensity));
    if (lvl < 0.08) return;
    try {
      const now = ctx.currentTime;
      const baseFreq = 3550 + Math.random() * 420;
      const pulses = 2 + (Math.random() > 0.5 ? 1 : 0);
      for (let i = 0; i < pulses; i++) {
        const t0 = now + i * 0.135 + Math.random() * 0.015;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(baseFreq + i * 18, t0);
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.linearRampToValueAtTime(0.022 * lvl, t0 + 0.018);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.095);
        osc.connect(g);
        g.connect(ambientGain);
        osc.start(t0);
        osc.stop(t0 + 0.105);
      }
    } catch {}
  }

  function updateAmbient(isEntered, isUnderground) {
    isAmbientActiveNow = Boolean(isEntered);
    const shouldPlay = isAmbientActiveNow && !audioState.muted && audioState.ambientVolume > 0.001 && !pageHidden;

    if (!shouldPlay) {
      if (ambientGain && ctx) {
        try { ambientGain.gain.setTargetAtTime(0, ctx.currentTime, 0.05); } catch {}
      }
      if (ambientStarted && (audioState.muted || audioState.ambientVolume <= 0.001)) {
        stopAmbientBed();
      }
      return;
    }

    if (!ctx || ctx.state !== 'running') return;
    ensureAmbientStarted();
    syncMasterAndBusGains(true);

    const targetNight = computeNightFactor();
    currentNightFactor += (targetNight - currentNightFactor) * 0.08;

    const now = ctx.currentTime;
    const undergroundMul = isUnderground ? 0.35 : 1.0;
    // Siang/sore lebih hangat (LP ~460 Hz, gain sedikit lebih penuh), malam tenang (LP ~280 Hz)
    const targetCutoff = (460 - currentNightFactor * 180) * (isUnderground ? 0.72 : 1);
    const targetWindGain = (0.14 - currentNightFactor * 0.045) * undergroundMul;

    try {
      if (windFilter) windFilter.frequency.setTargetAtTime(targetCutoff, now, 0.4);
      if (windGain) windGain.gain.setTargetAtTime(targetWindGain, now, 0.4);
    } catch {}

    // Jangkrik lembut berselang-seling saat malam di luar ruangan
    if (currentNightFactor > 0.2 && !isUnderground) {
      const nowMs = Date.now();
      if (nextCricketAtMs === 0) {
        nextCricketAtMs = nowMs + 1400 + Math.random() * 1800;
      } else if (nowMs >= nextCricketAtMs) {
        triggerSoftCricketChirp(currentNightFactor);
        nextCricketAtMs = nowMs + 2600 + Math.random() * 2600;
      }
    } else {
      nextCricketAtMs = 0;
    }
  }

  // --- EFEK SUARA UI, PENGUMUMAN & TRANSAKSI ---
  function playUiClick() {
    const nowMs = performance.now();
    if (nowMs - lastClickMs < 45) return;
    lastClickMs = nowMs;
    const c = ensureContext(true);
    if (!c || audioState.muted || audioState.sfxVolume <= 0.001 || c.state !== 'running') return;
    try {
      const t0 = c.currentTime;
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(540, t0);
      osc.frequency.exponentialRampToValueAtTime(320, t0 + 0.032);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(0.055, t0 + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.036);
      osc.connect(g);
      g.connect(sfxGain);
      osc.start(t0);
      osc.stop(t0 + 0.042);
    } catch {}
  }

  function playAnnouncementChime() {
    const nowMs = performance.now();
    if (nowMs - lastAnnChimeMs < 450) return;
    lastAnnChimeMs = nowMs;
    const c = ensureContext(true);
    if (!c || audioState.muted || audioState.sfxVolume <= 0.001 || c.state !== 'running') return;
    try {
      const now = c.currentTime;
      // Chime "ding" lembut bernada hangat (E5 - G#5 - B5)
      const notes = [
        { f: 659.25, t: 0.0, d: 0.42, v: 0.09 },
        { f: 830.61, t: 0.09, d: 0.48, v: 0.075 },
        { f: 987.77, t: 0.18, d: 0.62, v: 0.06 }
      ];
      notes.forEach((n) => {
        const osc = c.createOscillator();
        const over = c.createOscillator();
        const g = c.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(n.f, now + n.t);
        over.type = 'triangle';
        over.frequency.setValueAtTime(n.f * 2, now + n.t);
        const og = c.createGain();
        og.gain.setValueAtTime(0.14, now + n.t);
        g.gain.setValueAtTime(0.0001, now + n.t);
        g.gain.linearRampToValueAtTime(n.v, now + n.t + 0.014);
        g.gain.exponentialRampToValueAtTime(0.0001, now + n.t + n.d);
        osc.connect(g);
        over.connect(og);
        og.connect(g);
        g.connect(sfxGain);
        osc.start(now + n.t);
        over.start(now + n.t);
        osc.stop(now + n.t + n.d + 0.02);
        over.stop(now + n.t + n.d + 0.02);
      });
    } catch {}
  }

  function playCashSfx() {
    const nowMs = performance.now();
    if (nowMs - lastCashMs < 260) return;
    lastCashMs = nowMs;
    const c = ensureContext(true);
    if (!c || audioState.muted || audioState.sfxVolume <= 0.001 || c.state !== 'running') return;
    try {
      const now = c.currentTime;
      // Bunyi koin / cash register singkat (klik mekanik halus + dua nada tinggi berkilau)
      if (stepNoiseBuffer) {
        const tick = c.createBufferSource();
        tick.buffer = stepNoiseBuffer;
        const hp = c.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.setValueAtTime(2400, now);
        const tg = c.createGain();
        tg.gain.setValueAtTime(0.035, now);
        tg.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);
        tick.connect(hp);
        hp.connect(tg);
        tg.connect(sfxGain);
        tick.start(now);
        tick.stop(now + 0.05);
      }
      const notes = [
        { f: 987.77, t: 0.0, d: 0.14, v: 0.08 },   // B5
        { f: 1318.51, t: 0.065, d: 0.24, v: 0.095 }, // E6
        { f: 1661.22, t: 0.125, d: 0.28, v: 0.055 }  // G#6 shimmer
      ];
      notes.forEach((n) => {
        const osc = c.createOscillator();
        const g = c.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(n.f, now + n.t);
        g.gain.setValueAtTime(0.0001, now + n.t);
        g.gain.linearRampToValueAtTime(n.v, now + n.t + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0001, now + n.t + n.d);
        osc.connect(g);
        g.connect(sfxGain);
        osc.start(now + n.t);
        osc.stop(now + n.t + n.d + 0.02);
      });
    } catch {}
  }

  function playRadioTone(kind = 'start') {
    const c = ensureContext(true);
    if (!c || audioState.muted || audioState.sfxVolume <= 0.001) return;
    try {
      const now = c.currentTime;
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = kind === 'start' ? 'triangle' : 'sine';
      if (kind === 'start') {
        osc.frequency.setValueAtTime(1120, now);
        osc.frequency.setValueAtTime(1440, now + 0.032);
      } else {
        osc.frequency.setValueAtTime(980, now);
        osc.frequency.setValueAtTime(720, now + 0.038);
      }
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.11, now + 0.008);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.085);
      osc.connect(g);
      g.connect(sfxGain);
      osc.start(now);
      osc.stop(now + 0.09);
    } catch {}
  }

  function playChime(kind = 'phone') {
    if (kind === 'click') {
      playUiClick();
      return;
    }
    if (kind === 'cash') {
      playCashSfx();
      return;
    }
    if (kind === 'announcement') {
      playAnnouncementChime();
      return;
    }
    const c = ensureContext(true);
    if (!c || audioState.muted || audioState.sfxVolume <= 0.001 || c.state !== 'running') return;
    try {
      const now = c.currentTime;
      const notes = kind === 'dispatch'
        ? [660, 880, 1100]
        : kind === 'cook'
        ? [523, 659, 784]
        : kind === 'rest'
        ? [440, 554, 659]
        : kind === 'race'
        ? [587, 740, 880, 1175]
        : [784, 1046];
      notes.forEach((freq, idx) => {
        const osc = c.createOscillator();
        const g = c.createGain();
        osc.type = kind === 'dispatch' ? 'triangle' : 'sine';
        const t0 = now + idx * 0.065;
        osc.frequency.setValueAtTime(freq, t0);
        g.gain.setValueAtTime(0.001, t0);
        g.gain.linearRampToValueAtTime(kind === 'dispatch' ? 0.075 : 0.06, t0 + 0.01);
        g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.14);
        osc.connect(g);
        g.connect(sfxGain);
        osc.start(t0);
        osc.stop(t0 + 0.15);
      });
    } catch {}
  }

  // --- EFEK SUARA LANGKAH KAKI KARAKTER ---
  function playFootstepBurst(isSprinting) {
    if (!isPlayable() || !stepNoiseBuffer || !sfxGain || audioState.sfxVolume <= 0.001) return;
    try {
      const now = ctx.currentTime;
      stepSide = 1 - stepSide;
      const pitchJitter = stepSide === 0 ? 1.0 : 0.92;

      const src = ctx.createBufferSource();
      src.buffer = stepNoiseBuffer;
      src.playbackRate.setValueAtTime((isSprinting ? 1.12 : 0.95) * pitchJitter, now);

      const bp = ctx.createBiquadFilter();
      bp.type = 'lowpass';
      bp.frequency.setValueAtTime((isSprinting ? 480 : 360) * pitchJitter, now);

      const g = ctx.createGain();
      const vol = isSprinting ? 0.075 : 0.048;
      g.gain.setValueAtTime(vol, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.085);

      src.connect(bp);
      bp.connect(g);
      g.connect(sfxGain);
      src.start(now);
      src.stop(now + 0.095);
    } catch {}
  }

  function updateFootsteps(delta, st) {
    const canStep = Boolean(
      st &&
      st.isEntered &&
      st.isMoving &&
      st.isGrounded &&
      !st.isDriving &&
      !st.isSitting &&
      !st.isDowned &&
      !st.isFlyMode &&
      !st.activeModal &&
      !st.isChatOpen
    );
    if (!canStep) {
      stepAccum = 0;
      return;
    }
    const interval = st.isCuffed ? 0.56 : (st.isSprinting ? 0.285 : 0.425);
    stepAccum += Math.min(0.08, Math.max(0, delta));
    if (stepAccum >= interval) {
      stepAccum -= interval;
      playFootstepBurst(Boolean(st.isSprinting));
    }
  }

  // --- EFEK SUARA KENDARAAN (MESIN, KLAKSON, KUNCI) ---
  function getEngineProfile(vehicleType, driverPose) {
    const vt = String(vehicleType || '').toLowerCase();
    if (vt === 'bicycle') {
      return { key: 'bicycle', silent: true };
    }
    const isCar = driverPose === 'car' || !['motor', 'bebek', 'bicycle'].includes(vt);
    if (!isCar) {
      // Motor / bebek: lebih nyaring & ringan
      return {
        key: 'motor',
        silent: false,
        oscAType: 'sawtooth',
        oscBType: 'triangle',
        baseFreq: vt === 'bebek' ? 68 : 78,
        maxFreq: vt === 'bebek' ? 190 : 225,
        bRatio: 1.98,
        bGain: 0.35,
        filterBase: 480,
        filterMax: 1380,
        idleVol: 0.022,
        maxVol: 0.072
      };
    }
    // Mobil: lebih rendah / bass hangat (sport sedikit lebih tajam)
    const isSport = vt === 'sport';
    const isHeavy = vt === 'pickup' || vt === 'van' || vt === 'angkot' || vt === 'suv';
    return {
      key: isSport ? 'car_sport' : (isHeavy ? 'car_heavy' : 'car_std'),
      silent: false,
      oscAType: 'sawtooth',
      oscBType: 'triangle',
      baseFreq: isSport ? 52 : (isHeavy ? 40 : 46),
      maxFreq: isSport ? 168 : (isHeavy ? 118 : 138),
      bRatio: 0.5, // sub-bass octave lower
      bGain: 0.65,
      filterBase: isSport ? 280 : 210,
      filterMax: isSport ? 760 : 540,
      idleVol: 0.026,
      maxVol: isSport ? 0.082 : 0.072
    };
  }

  function stopVehicleEngineAudio(immediate = false) {
    if (engineGain && ctx) {
      try {
        const now = ctx.currentTime;
        engineGain.gain.cancelScheduledValues(now);
        if (immediate) {
          engineGain.gain.setValueAtTime(0.0001, now);
        } else {
          engineGain.gain.setTargetAtTime(0.0001, now, 0.035);
        }
      } catch {}
    }
    const oscA = engineOscA;
    const oscB = engineOscB;
    const filt = engineFilter;
    const g = engineGain;
    engineOscA = null;
    engineOscB = null;
    engineFilter = null;
    engineGain = null;
    engineTypeKey = '';
    engineRunning = false;
    bikeTickAccum = 0;

    if (oscA || oscB) {
      const stopDelayMs = immediate ? 10 : 120;
      window.setTimeout(() => {
        try { if (oscA) { oscA.stop(); oscA.disconnect(); } } catch {}
        try { if (oscB) { oscB.stop(); oscB.disconnect(); } } catch {}
        try { if (filt) filt.disconnect(); } catch {}
        try { if (g) g.disconnect(); } catch {}
      }, stopDelayMs);
    }
  }

  function startVehicleEngine(profile) {
    if (!ctx || !sfxGain || profile.silent) return;
    stopVehicleEngineAudio(true);
    try {
      const now = ctx.currentTime;
      const oscA = ctx.createOscillator();
      const oscB = ctx.createOscillator();
      const bGain = ctx.createGain();
      const filt = ctx.createBiquadFilter();
      const outG = ctx.createGain();

      oscA.type = profile.oscAType;
      oscB.type = profile.oscBType;
      oscA.frequency.setValueAtTime(profile.baseFreq, now);
      oscB.frequency.setValueAtTime(profile.baseFreq * profile.bRatio, now);
      bGain.gain.setValueAtTime(profile.bGain, now);

      filt.type = 'lowpass';
      filt.frequency.setValueAtTime(profile.filterBase, now);
      filt.Q.setValueAtTime(profile.key === 'motor' ? 2.2 : 1.5, now);

      outG.gain.setValueAtTime(0.0001, now);

      oscA.connect(filt);
      oscB.connect(bGain);
      bGain.connect(filt);
      filt.connect(outG);
      outG.connect(sfxGain);

      oscA.start(now);
      oscB.start(now);

      engineOscA = oscA;
      engineOscB = oscB;
      engineFilter = filt;
      engineGain = outG;
      engineTypeKey = profile.key;
      engineRunning = true;
    } catch {
      stopVehicleEngineAudio(true);
    }
  }

  function playBicycleTick() {
    if (!isPlayable() || !sfxGain || audioState.sfxVolume <= 0.001) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(1650 + Math.random() * 140, now);
      g.gain.setValueAtTime(0.014, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.02);
      osc.connect(g);
      g.connect(sfxGain);
      osc.start(now);
      osc.stop(now + 0.024);
    } catch {}
  }

  function updateVehicleEngine(delta, st) {
    const active = Boolean(st && st.isEntered && st.isDriving && !st.isDowned && !pageHidden);
    if (!active || audioState.muted || audioState.sfxVolume <= 0.001) {
      if (engineRunning) stopVehicleEngineAudio(false);
      return;
    }
    if (!ctx || ctx.state !== 'running') return;

    const profile = getEngineProfile(st.vehicleType, st.driverPose);
    const kmh = Math.max(0, Number(st.speedAbs || 0) * 3.2);
    const norm = Math.min(1, kmh / 95);

    if (profile.silent) {
      if (engineRunning) stopVehicleEngineAudio(true);
      if (kmh > 2.5) {
        const tickInterval = Math.max(0.085, 0.24 - norm * 0.14);
        bikeTickAccum += Math.min(0.08, Math.max(0, delta));
        if (bikeTickAccum >= tickInterval) {
          bikeTickAccum -= tickInterval;
          playBicycleTick();
        }
      } else {
        bikeTickAccum = 0;
      }
      return;
    }

    if (!engineRunning || engineTypeKey !== profile.key) {
      startVehicleEngine(profile);
    }
    if (!engineOscA || !engineOscB || !engineFilter || !engineGain) return;

    const now = ctx.currentTime;
    const brakeDip = st.isBraking ? 0.92 : 1.0;
    const targetFreq = (profile.baseFreq + (profile.maxFreq - profile.baseFreq) * Math.pow(norm, 0.9)) * brakeDip;
    const targetFilter = profile.filterBase + (profile.filterMax - profile.filterBase) * norm;
    const modalAtten = st.activeModal ? 0.45 : 1.0;
    const targetVol = (profile.idleVol + (profile.maxVol - profile.idleVol) * Math.sqrt(norm)) * modalAtten;

    try {
      engineOscA.frequency.setTargetAtTime(targetFreq, now, 0.06);
      engineOscB.frequency.setTargetAtTime(targetFreq * profile.bRatio, now, 0.06);
      engineFilter.frequency.setTargetAtTime(targetFilter, now, 0.07);
      engineGain.gain.setTargetAtTime(targetVol, now, 0.06);
    } catch {}
  }

  function playHorn(vehicleType, driverPose) {
    const nowMs = Date.now();
    if (nowMs - lastHornMs < 260) return false;
    lastHornMs = nowMs;
    const c = ensureContext(true);
    if (!c || audioState.muted || audioState.sfxVolume <= 0.001 || c.state !== 'running') return true;
    try {
      const t0 = c.currentTime;
      const vt = String(vehicleType || '').toLowerCase();
      if (vt === 'bicycle') {
        // Bel sepeda "kring!"
        [0, 0.085].forEach((off) => {
          const osc = c.createOscillator();
          const g = c.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(1480, t0 + off);
          g.gain.setValueAtTime(0.001, t0 + off);
          g.gain.linearRampToValueAtTime(0.11, t0 + off + 0.006);
          g.gain.exponentialRampToValueAtTime(0.0001, t0 + off + 0.24);
          osc.connect(g);
          g.connect(sfxGain);
          osc.start(t0 + off);
          osc.stop(t0 + off + 0.25);
        });
        return true;
      }

      const isCar = driverPose === 'car' || !['motor', 'bebek'].includes(vt);
      const freqs = isCar ? [392, 494] : [587, 740];
      const filt = c.createBiquadFilter();
      filt.type = 'lowpass';
      filt.frequency.setValueAtTime(isCar ? 1500 : 2100, t0);
      filt.connect(sfxGain);

      freqs.forEach((freq) => {
        const osc = c.createOscillator();
        const g = c.createGain();
        osc.type = isCar ? 'sawtooth' : 'triangle';
        osc.frequency.setValueAtTime(freq, t0);
        g.gain.setValueAtTime(0.001, t0);
        g.gain.exponentialRampToValueAtTime(isCar ? 0.085 : 0.095, t0 + 0.018);
        g.gain.setValueAtTime(isCar ? 0.075 : 0.085, t0 + 0.19);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.28);
        osc.connect(g);
        g.connect(filt);
        osc.start(t0);
        osc.stop(t0 + 0.30);
      });
      return true;
    } catch {
      return false;
    }
  }

  function playVehicleLockSfx(isLocked) {
    const nowMs = Date.now();
    if (nowMs - lastLockMs < 180) return;
    lastLockMs = nowMs;
    const c = ensureContext(true);
    if (!c || audioState.muted || audioState.sfxVolume <= 0.001 || c.state !== 'running') return;
    try {
      const now = c.currentTime;
      // Kunci: "beep-beep" tajam naik. Buka: "beep-beep" lebih lembut.
      const beeps = isLocked
        ? [
            { f: 1180, t: 0.0, d: 0.075, v: 0.085 },
            { f: 1320, t: 0.11, d: 0.085, v: 0.09 }
          ]
        : [
            { f: 980, t: 0.0, d: 0.075, v: 0.075 },
            { f: 780, t: 0.105, d: 0.09, v: 0.07 }
          ];
      beeps.forEach((b) => {
        const osc = c.createOscillator();
        const g = c.createGain();
        osc.type = 'square';
        const filt = c.createBiquadFilter();
        filt.type = 'lowpass';
        filt.frequency.setValueAtTime(2400, now + b.t);
        osc.frequency.setValueAtTime(b.f, now + b.t);
        g.gain.setValueAtTime(0.0001, now + b.t);
        g.gain.linearRampToValueAtTime(b.v, now + b.t + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0001, now + b.t + b.d);
        osc.connect(filt);
        filt.connect(g);
        g.connect(sfxGain);
        osc.start(now + b.t);
        osc.stop(now + b.t + b.d + 0.015);
      });
    } catch {}
  }

  // --- API UPDATE UTAMA & LIFECYCLE ---
  function update(frameState) {
    readSettingsFromGlobal();
    if (!frameState || pageHidden) return;
    updateAmbient(Boolean(frameState.isEntered), Boolean(frameState.isUnderground));
    updateFootsteps(frameState.delta || 0, frameState);
    updateVehicleEngine(frameState.delta || 0, frameState);
  }

  function applySettings(partial = null) {
    readSettingsFromGlobal();
    if (partial && typeof partial === 'object') {
      if (partial.muted !== undefined) audioState.muted = Boolean(partial.muted);
      if (partial.sfxVolume !== undefined) audioState.sfxVolume = clamp01(partial.sfxVolume, audioState.sfxVolume);
      if (partial.ambientVolume !== undefined) audioState.ambientVolume = clamp01(partial.ambientVolume, audioState.ambientVolume);
    }
    syncMasterAndBusGains(true);
    if (audioState.muted || audioState.ambientVolume <= 0.001) {
      stopAmbientBed();
    } else if (isAmbientActiveNow && ctx && ctx.state === 'running') {
      ensureAmbientStarted();
    }
    if (audioState.muted || audioState.sfxVolume <= 0.001) {
      stopVehicleEngineAudio(true);
    }
  }

  function unlock() {
    ensureContext(true);
  }

  function getDebugState() {
    return {
      unlocked,
      ctxState: ctx ? ctx.state : 'uninitialized',
      muted: audioState.muted,
      sfxVolume: audioState.sfxVolume,
      ambientVolume: audioState.ambientVolume,
      ambientStarted,
      engineRunning,
      engineTypeKey
    };
  }

  // Auto-unlock pada interaksi pertama pemain (sesuai aturan autoplay browser)
  if (typeof window !== 'undefined' && typeof document !== 'undefined') {
    const onFirstGesture = () => {
      unlock();
      if (unlocked && ctx && ctx.state === 'running') {
        ['pointerdown', 'touchstart', 'click', 'keydown'].forEach((ev) => {
          document.removeEventListener(ev, onFirstGesture, true);
        });
      }
    };
    ['pointerdown', 'touchstart', 'click', 'keydown'].forEach((ev) => {
      document.addEventListener(ev, onFirstGesture, { capture: true, passive: true });
    });

    // Click/tap halus otomatis untuk seluruh tombol menu & tab
    document.addEventListener('click', (e) => {
      const target = e.target;
      if (!target || typeof target.closest !== 'function') return;
      const btn = target.closest('button, [role="tab"], .settings-tab-btn, .hud-icon-pill-btn, .qbtn, .phone-dock-btn');
      if (!btn || btn.disabled) return;
      if (btn.id === 'mdrv-btn-horn' || btn.id === 'settings-audio-mute-btn') return;
      playUiClick();
    }, true);

    // Suspend/hentikan suara saat tab browser tidak aktif
    document.addEventListener('visibilitychange', () => {
      pageHidden = Boolean(document.hidden);
      if (pageHidden) {
        stopVehicleEngineAudio(true);
        nextCricketAtMs = 0;
        if (ctx && ctx.state === 'running') {
          ctx.suspend().catch(() => {});
        }
      } else {
        readSettingsFromGlobal();
        if (unlocked && !audioState.muted && ctx && ctx.state === 'suspended') {
          ctx.resume().then(() => {
            syncMasterAndBusGains(true);
          }).catch(() => {});
        }
      }
    });

    window.addEventListener('pagehide', () => {
      stopVehicleEngineAudio(true);
      stopAmbientBed();
    });
  }

  const api = {
    unlock,
    ensureContext,
    applySettings,
    update,
    playUiClick,
    playAnnouncementChime,
    playCashSfx,
    playRadioTone,
    playChime,
    playHorn,
    playVehicleLockSfx,
    stopVehicleEngineAudio,
    stopAmbientBed,
    getDebugState
  };

  window.PrianganAudio = api;
  window.Priangan = window.Priangan || {};
  window.Priangan.audio = api;
})();
