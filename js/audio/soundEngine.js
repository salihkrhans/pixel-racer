const MUTE_STORAGE_KEY = "gece_vitesi_sound_muted_v4";

/**
 * Custom Fourier harmonic series per engine family (zero harsh raw sawtooth buzz).
 * Each array holds sine partial amplitudes [0, 1st, 2nd, 3rd, ...] used with createPeriodicWave.
 */
const ENGINE_WAVEFORMS = {
  // Warm Euro small turbo 4-cyl (Fiat Linea 1.4 T-Jet / Multijet)
  euro4: [0, 1.0, 0.62, 0.34, 0.22, 0.12, 0.06, 0.03],
  // High-revving DOHC 4-cyl (90s VTEC Hatch)
  vtec4: [0, 0.85, 0.78, 0.45, 0.34, 0.22, 0.14, 0.09, 0.05],
  // Mechanical metallic German NA (Classic E30)
  germanNa: [0, 0.92, 0.58, 0.52, 0.28, 0.20, 0.12, 0.07],
  // Deep punchy JDM Turbo Coupe
  jdmTurbo: [0, 1.0, 0.68, 0.42, 0.24, 0.15, 0.08, 0.04],
  // Chest-thumping cross-plane American V8
  muscleV8: [0, 1.0, 0.76, 0.54, 0.28, 0.14, 0.06, 0.03],
  // Silky singing RB26DETT Inline-6
  inline6: [0, 0.9, 0.72, 0.64, 0.32, 0.22, 0.14, 0.08],
  // Asymmetric 5-cylinder Autobahn warble
  inline5: [0, 0.95, 0.54, 0.68, 0.25, 0.36, 0.12, 0.08],
  // Razor-sharp 13B Wankel Rotary
  rotary13b: [0, 0.72, 0.88, 0.72, 0.46, 0.32, 0.20, 0.12, 0.07],
  // F1-inspired Exotic V8/V10 scream
  exoticV10: [0, 0.76, 0.86, 0.68, 0.52, 0.36, 0.24, 0.16, 0.10]
};

/**
 * 9 Distinct Chassis Acoustic Profiles (matched 1:1 with CHASSIS_CATALOG IDs).
 */
const CHASSIS_AUDIO_PROFILES = {
  fiat_linea: {
    wave: "euro4",
    // Warm Euro small-displacement mid-bass (100-240 Hz formant) + idle injector tick + brisk small turbo
    subMult: 0.5,
    fireBaseHz: 26,
    rpmToHz: 0.028,
    harmRatio: 2.0,
    harmLevel: 0.32,
    subLevel: 0.48,
    formantHz: 185,
    formantQ: 2.2,
    formantGainDb: 5.5,
    filterIdle: 290,
    filterPeak: 1450,
    lopeHz: 13.5, // Subtle Multijet/T-Jet injector mechanical cadence at idle
    lopeDepth: 0.16,
    injectorTick: 0.22,
    hasTurbo: true,
    turboBasePitch: 1750,
    turboPeakPitch: 4950,
    turboGain: 0.028,
    bovLevel: 0.85,
    supercharger: false,
    vtecRpm: null,
    rotaryBrap: false,
    overrunCrackle: 0.35,
    vol: 0.28
  },
  jdm_hatch: {
    wave: "vtec4",
    // Screaming 8500+ RPM NA DOHC 4-cyl with dramatic 5500 RPM VTEC cam crossover!
    subMult: 0.5,
    fireBaseHz: 28,
    rpmToHz: 0.031,
    harmRatio: 2.0,
    harmLevel: 0.42,
    subLevel: 0.34,
    formantHz: 420,
    formantQ: 2.0,
    formantGainDb: 4.5,
    filterIdle: 320,
    filterPeak: 2250,
    lopeHz: 7.5,
    lopeDepth: 0.08,
    injectorTick: 0,
    hasTurbo: false, // Pure NA unless player equips turbo upgrade!
    turboBasePitch: 1650,
    turboPeakPitch: 4600,
    turboGain: 0.0,
    bovLevel: 0.25,
    supercharger: false,
    vtecRpm: 5500,
    rotaryBrap: false,
    overrunCrackle: 0.45,
    vol: 0.27
  },
  classic_e30: {
    wave: "germanNa",
    // 80s German mechanical metallic mid-range growl (300-650 Hz), slight idle lope, pure NA
    subMult: 0.5,
    fireBaseHz: 25,
    rpmToHz: 0.027,
    harmRatio: 1.5,
    harmLevel: 0.44,
    subLevel: 0.42,
    formantHz: 470,
    formantQ: 2.8,
    formantGainDb: 6.5,
    filterIdle: 340,
    filterPeak: 1780,
    lopeHz: 6.2,
    lopeDepth: 0.18,
    injectorTick: 0.06,
    hasTurbo: false,
    turboBasePitch: 1500,
    turboPeakPitch: 4200,
    turboGain: 0.0,
    bovLevel: 0.2,
    supercharger: false,
    vtecRpm: null,
    rotaryBrap: false,
    overrunCrackle: 0.5,
    vol: 0.28
  },
  jdm_coupe: {
    wave: "jdmTurbo",
    // Deep punchy turbo mid-bass, loud turbo whistle & prominent BOV flutter
    subMult: 0.5,
    fireBaseHz: 24,
    rpmToHz: 0.029,
    harmRatio: 1.5,
    harmLevel: 0.38,
    subLevel: 0.52,
    formantHz: 230,
    formantQ: 2.3,
    formantGainDb: 6.0,
    filterIdle: 280,
    filterPeak: 1850,
    lopeHz: 6.8,
    lopeDepth: 0.12,
    injectorTick: 0,
    hasTurbo: true,
    turboBasePitch: 1850,
    turboPeakPitch: 5500,
    turboGain: 0.036,
    bovLevel: 1.3,
    supercharger: false,
    vtecRpm: null,
    rotaryBrap: false,
    overrunCrackle: 0.7,
    vol: 0.29
  },
  muscle_v8: {
    wave: "muscleV8",
    // Chest-thumping sub-bass (45-110 Hz), choppy American V8 cam idle lope & metallic Supercharger whine!
    subMult: 0.5,
    fireBaseHz: 18,
    rpmToHz: 0.021,
    harmRatio: 1.333, // Cross-plane V8 burble interval
    harmLevel: 0.48,
    subLevel: 0.78,
    formantHz: 95,
    formantQ: 1.9,
    formantGainDb: 8.5,
    filterIdle: 210,
    filterPeak: 1220,
    lopeHz: 5.4, // Irregular choppy cammed V8 lope
    lopeDepth: 0.44,
    injectorTick: 0,
    hasTurbo: false,
    turboBasePitch: 540,
    turboPeakPitch: 3150,
    turboGain: 0.038, // Driven as metallic supercharger whine!
    bovLevel: 0.15,
    supercharger: true,
    vtecRpm: null,
    rotaryBrap: false,
    overrunCrackle: 0.75,
    vol: 0.33
  },
  jdm_gtr: {
    wave: "inline6",
    // Smooth singing RB26DETT Twin-Turbo Inline-6 melody + twin-turbo whistle
    subMult: 0.5,
    fireBaseHz: 27,
    rpmToHz: 0.033,
    harmRatio: 1.5, // Perfect fifth Inline-6 musical resonance
    harmLevel: 0.52,
    subLevel: 0.45,
    formantHz: 320,
    formantQ: 2.4,
    formantGainDb: 5.5,
    filterIdle: 310,
    filterPeak: 2350,
    lopeHz: 8.2,
    lopeDepth: 0.06,
    injectorTick: 0,
    hasTurbo: true,
    turboBasePitch: 2050,
    turboPeakPitch: 5900,
    turboGain: 0.038,
    bovLevel: 1.25,
    supercharger: false,
    vtecRpm: null,
    rotaryBrap: false,
    overrunCrackle: 0.8,
    vol: 0.29
  },
  euro_wagon: {
    wave: "inline5",
    // Asymmetric 5-cylinder Autobahn warble (1.25x warble harmonic) + deep estate bass
    subMult: 0.5,
    fireBaseHz: 23,
    rpmToHz: 0.0285,
    harmRatio: 1.25, // Signature off-beat 5-cylinder warble!
    harmLevel: 0.54,
    subLevel: 0.62,
    formantHz: 165,
    formantQ: 2.5,
    formantGainDb: 7.0,
    filterIdle: 260,
    filterPeak: 1680,
    lopeHz: 7.1,
    lopeDepth: 0.2,
    injectorTick: 0,
    hasTurbo: true,
    turboBasePitch: 1600,
    turboPeakPitch: 4700,
    turboGain: 0.026,
    bovLevel: 0.9,
    supercharger: false,
    vtecRpm: null,
    rotaryBrap: false,
    overrunCrackle: 0.65,
    vol: 0.30
  },
  rotary_fd: {
    wave: "rotary13b",
    // Ported 13B Wankel: legendary "brap-brap-brap" idle -> 9000+ RPM bee-hive turbine scream!
    subMult: 0.5,
    fireBaseHz: 34,
    rpmToHz: 0.041,
    harmRatio: 1.5,
    harmLevel: 0.58,
    subLevel: 0.28,
    formantHz: 680,
    formantQ: 3.1,
    formantGainDb: 6.5,
    filterIdle: 390,
    filterPeak: 3200,
    lopeHz: 7.6, // Signature ported rotary brap pulse
    lopeDepth: 0.52,
    injectorTick: 0,
    hasTurbo: true,
    turboBasePitch: 2150,
    turboPeakPitch: 6200,
    turboGain: 0.03,
    bovLevel: 1.15,
    supercharger: false,
    vtecRpm: null,
    rotaryBrap: true,
    overrunCrackle: 0.9,
    vol: 0.26
  },
  super_hyper: {
    wave: "exoticV10",
    // F1-inspired high-frequency exotic V8/V10 wail, lightning RPM response & sharp overrun crackles
    subMult: 0.5,
    fireBaseHz: 36,
    rpmToHz: 0.044,
    harmRatio: 2.0,
    harmLevel: 0.62,
    subLevel: 0.36,
    formantHz: 840,
    formantQ: 2.6,
    formantGainDb: 6.0,
    filterIdle: 440,
    filterPeak: 3500,
    lopeHz: 11.0,
    lopeDepth: 0.07,
    injectorTick: 0,
    hasTurbo: true,
    turboBasePitch: 2200,
    turboPeakPitch: 6000,
    turboGain: 0.022,
    bovLevel: 0.85,
    supercharger: false,
    vtecRpm: null,
    rotaryBrap: false,
    overrunCrackle: 1.15,
    vol: 0.27
  }
};

/**
 * Exhaust hardware acoustic modifiers linked directly to garageState.visuals.exhaustId.
 */
const EXHAUST_ACOUSTICS = {
  stock: {
    lpCapHz: 620,
    lpMult: 0.56,
    subBoost: 0.9,
    saturationDrive: 6,
    raspGainDb: -2,
    raspFreqHz: 900,
    volumeMult: 0.78,
    popGain: 0.0, // Quiet, pop-free factory muffler
    crackleChance: 0.0,
    bovMult: 0.65
  },
  ti_single: {
    lpCapHz: 3400,
    lpMult: 1.18,
    subBoost: 1.05,
    saturationDrive: 18,
    raspGainDb: 5.5, // Crisp metallic titanium canister resonance
    raspFreqHz: 1180,
    volumeMult: 1.04,
    popGain: 0.88,
    crackleChance: 0.75,
    bovMult: 1.15
  },
  dual_pipe: {
    lpCapHz: 3800,
    lpMult: 1.28,
    subBoost: 1.32, // Deep full-bodied dual-pipe bass resonance
    saturationDrive: 24,
    raspGainDb: 3.5,
    raspFreqHz: 640,
    volumeMult: 1.14,
    popGain: 1.18,
    crackleChance: 1.0,
    bovMult: 1.2
  }
};

function makeWarmSaturationCurve(drive = 14) {
  const n = 512;
  const curve = new Float32Array(n);
  const k = Math.max(1, drive);
  for (let i = 0; i < n; i++) {
    const x = (i * 2) / n - 1;
    // Smooth asymmetric tube/exhaust warmth (prevents harsh digital clipping)
    curve[i] = Math.tanh(x * (1 + k * 0.11));
  }
  return curve;
}

function createNoiseBuffer(ctx, durationSec = 2.0, pinkTilt = false) {
  const sampleRate = ctx.sampleRate;
  const length = Math.floor(sampleRate * durationSec);
  const buffer = ctx.createBuffer(1, length, sampleRate);
  const data = buffer.getChannelData(0);

  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1;
    if (pinkTilt) {
      b0 = 0.99765 * b0 + white * 0.099046;
      b1 = 0.96300 * b1 + white * 0.2965164;
      b2 = 0.57000 * b2 + white * 1.0526913;
      data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.22;
    } else {
      data[i] = white;
    }
  }
  return buffer;
}

export function createSoundEngine() {
  let ctx = null;
  let masterGain = null;
  let whiteNoiseBuffer = null;
  let pinkNoiseBuffer = null;
  let periodicWaves = {};
  let saturationCurves = {};
  let initialized = false;

  let currentChassisId = "fiat_linea";
  let currentExhaustId = "stock";
  let lastThrottle = false;
  let lastRpm = 950;
  let crackleCooldownUntil = 0;

  // Engine continuous nodes
  let subOsc = null;
  let fireOsc = null;
  let harmOsc = null;
  let vtecOsc = null;
  let subGain = null;
  let fireGain = null;
  let harmGain = null;
  let vtecGain = null;

  let exhaustGasSrc = null;
  let exhaustGasFilter = null;
  let exhaustGasGain = null;

  let lopeOsc = null;
  let lopeDepthGain = null;
  let engineBusGain = null;
  let shaperNode = null;
  let formantFilter = null;
  let exhaustRaspFilter = null;
  let mufflerLP = null;
  let engineOutGain = null;

  // Forced induction (Turbo spool / Supercharger whine)
  let fiOsc = null;
  let fiFilter = null;
  let fiGain = null;

  // NOS roar loop
  let nosSource = null;
  let nosFilter = null;
  let nosGain = null;

  // Tire screech loop
  let tireSource = null;
  let tireFilter = null;
  let tireGain = null;

  let muted = false;
  try {
    muted = window.localStorage.getItem(MUTE_STORAGE_KEY) === "1";
  } catch {
    muted = false;
  }

  function ensureContext() {
    if (initialized && ctx) {
      if (ctx.state === "suspended") {
        ctx.resume().catch(() => {});
      }
      return true;
    }

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;

    try {
      ctx = new AudioCtx();

      // Gentle master limiter/compressor keeps sound rich, warm, and non-fatiguing
      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -10;
      compressor.knee.value = 14;
      compressor.ratio.value = 4.5;
      compressor.attack.value = 0.005;
      compressor.release.value = 0.12;

      masterGain = ctx.createGain();
      masterGain.gain.value = muted ? 0 : 0.72;
      compressor.connect(masterGain);
      masterGain.connect(ctx.destination);

      whiteNoiseBuffer = createNoiseBuffer(ctx, 2.0, false);
      pinkNoiseBuffer = createNoiseBuffer(ctx, 2.5, true);

      // Build custom PeriodicWave tables for all 9 engine architectures
      for (const [key, imagArr] of Object.entries(ENGINE_WAVEFORMS)) {
        const real = new Float32Array(imagArr.length);
        const imag = new Float32Array(imagArr);
        periodicWaves[key] = ctx.createPeriodicWave(real, imag, { disableNormalization: false });
      }

      // Precompute warm saturation curves for each exhaust type
      for (const [exKey, exCfg] of Object.entries(EXHAUST_ACOUSTICS)) {
        saturationCurves[exKey] = makeWarmSaturationCurve(exCfg.saturationDrive);
      }

      // === 1. MULTI-LAYER COMBUSTION ENGINE CHAIN ===
      engineBusGain = ctx.createGain();
      engineBusGain.gain.value = 1.0;

      // Idle cam lope / rotary brap LFO modulates engineBusGain cleanly
      lopeOsc = ctx.createOscillator();
      lopeOsc.type = "sine";
      lopeOsc.frequency.value = 7.0;
      lopeDepthGain = ctx.createGain();
      lopeDepthGain.gain.value = 0;
      lopeOsc.connect(lopeDepthGain);
      lopeDepthGain.connect(engineBusGain.gain);
      lopeOsc.start();

      shaperNode = ctx.createWaveShaper();
      shaperNode.curve = saturationCurves.stock;
      shaperNode.oversample = "2x";

      formantFilter = ctx.createBiquadFilter();
      formantFilter.type = "peaking";
      formantFilter.frequency.value = 220;
      formantFilter.Q.value = 2.2;
      formantFilter.gain.value = 5.0;

      exhaustRaspFilter = ctx.createBiquadFilter();
      exhaustRaspFilter.type = "peaking";
      exhaustRaspFilter.frequency.value = 950;
      exhaustRaspFilter.Q.value = 2.4;
      exhaustRaspFilter.gain.value = 0;

      mufflerLP = ctx.createBiquadFilter();
      mufflerLP.type = "lowpass";
      mufflerLP.frequency.value = 480;
      mufflerLP.Q.value = 1.2;

      engineOutGain = ctx.createGain();
      engineOutGain.gain.value = 0;

      engineBusGain.connect(shaperNode);
      shaperNode.connect(formantFilter);
      formantFilter.connect(exhaustRaspFilter);
      exhaustRaspFilter.connect(mufflerLP);
      mufflerLP.connect(engineOutGain);
      engineOutGain.connect(compressor);

      // Sub-harmonic combustion thump
      subOsc = ctx.createOscillator();
      subOsc.type = "triangle";
      subOsc.frequency.value = 45;
      subGain = ctx.createGain();
      subGain.gain.value = 0.45;
      subOsc.connect(subGain);
      subGain.connect(engineBusGain);
      subOsc.start();

      // Primary cylinder firing wave
      fireOsc = ctx.createOscillator();
      fireOsc.setPeriodicWave(periodicWaves.euro4);
      fireOsc.frequency.value = 60;
      fireGain = ctx.createGain();
      fireGain.gain.value = 0.72;
      fireOsc.connect(fireGain);
      fireGain.connect(engineBusGain);
      fireOsc.start();

      // Secondary firing-order harmonic layer (Inline-6 5th, 5-cyl warble, V8 burble, V10 scream)
      harmOsc = ctx.createOscillator();
      harmOsc.setPeriodicWave(periodicWaves.euro4);
      harmOsc.frequency.value = 120;
      harmGain = ctx.createGain();
      harmGain.gain.value = 0.32;
      harmOsc.connect(harmGain);
      harmGain.connect(engineBusGain);
      harmOsc.start();

      // VTEC Crossover / High-RPM Intake Scream Layer
      vtecOsc = ctx.createOscillator();
      vtecOsc.setPeriodicWave(periodicWaves.vtec4);
      vtecOsc.frequency.value = 240;
      vtecGain = ctx.createGain();
      vtecGain.gain.value = 0;
      vtecOsc.connect(vtecGain);
      vtecGain.connect(engineBusGain);
      vtecOsc.start();

      // Exhaust combustion airflow noise floor (makes the engine breathe organically)
      exhaustGasSrc = ctx.createBufferSource();
      exhaustGasSrc.buffer = pinkNoiseBuffer;
      exhaustGasSrc.loop = true;
      exhaustGasFilter = ctx.createBiquadFilter();
      exhaustGasFilter.type = "bandpass";
      exhaustGasFilter.frequency.value = 220;
      exhaustGasFilter.Q.value = 1.1;
      exhaustGasGain = ctx.createGain();
      exhaustGasGain.gain.value = 0;
      exhaustGasSrc.connect(exhaustGasFilter);
      exhaustGasFilter.connect(exhaustGasGain);
      exhaustGasGain.connect(engineBusGain);
      exhaustGasSrc.start();

      // === 2. FORCED INDUCTION (TURBO SPOOL / SUPERCHARGER WHINE) ===
      fiOsc = ctx.createOscillator();
      fiOsc.type = "sine";
      fiOsc.frequency.value = 1800;
      fiFilter = ctx.createBiquadFilter();
      fiFilter.type = "bandpass";
      fiFilter.frequency.value = 2200;
      fiFilter.Q.value = 2.6;
      fiGain = ctx.createGain();
      fiGain.gain.value = 0;
      fiOsc.connect(fiFilter);
      fiFilter.connect(fiGain);
      fiGain.connect(compressor);
      fiOsc.start();

      // === 3. NOS WHOOSH / ROAR ===
      nosSource = ctx.createBufferSource();
      nosSource.buffer = pinkNoiseBuffer;
      nosSource.loop = true;
      nosFilter = ctx.createBiquadFilter();
      nosFilter.type = "bandpass";
      nosFilter.frequency.value = 900;
      nosFilter.Q.value = 0.85;
      nosGain = ctx.createGain();
      nosGain.gain.value = 0;
      nosSource.connect(nosFilter);
      nosFilter.connect(nosGain);
      nosGain.connect(compressor);
      nosSource.start();

      // === 4. TIRE SCREECH / WHEELSPIN ===
      tireSource = ctx.createBufferSource();
      tireSource.buffer = whiteNoiseBuffer;
      tireSource.loop = true;
      tireFilter = ctx.createBiquadFilter();
      tireFilter.type = "bandpass";
      tireFilter.frequency.value = 1120;
      tireFilter.Q.value = 5.5;
      tireGain = ctx.createGain();
      tireGain.gain.value = 0;
      tireSource.connect(tireFilter);
      tireFilter.connect(tireGain);
      tireGain.connect(compressor);
      tireSource.start();

      initialized = true;
      applyChassisAndExhaust(currentChassisId, currentExhaustId);

      if (ctx.state === "suspended") {
        ctx.resume().catch(() => {});
      }
      return true;
    } catch {
      return false;
    }
  }

  function applyChassisAndExhaust(chassisId, exhaustId) {
    currentChassisId = CHASSIS_AUDIO_PROFILES[chassisId] ? chassisId : "fiat_linea";
    currentExhaustId = EXHAUST_ACOUSTICS[exhaustId] ? exhaustId : "stock";
    if (!initialized || !ctx) return;

    const p = CHASSIS_AUDIO_PROFILES[currentChassisId];
    const ex = EXHAUST_ACOUSTICS[currentExhaustId];
    const wave = periodicWaves[p.wave] || periodicWaves.euro4;

    fireOsc.setPeriodicWave(wave);
    harmOsc.setPeriodicWave(wave);
    fiOsc.type = p.supercharger ? "triangle" : "sine";

    shaperNode.curve = saturationCurves[currentExhaustId] || saturationCurves.stock;

    const t = ctx.currentTime;
    formantFilter.frequency.setTargetAtTime(p.formantHz, t, 0.04);
    formantFilter.Q.setTargetAtTime(p.formantQ, t, 0.04);
    formantFilter.gain.setTargetAtTime(p.formantGainDb, t, 0.04);

    exhaustRaspFilter.frequency.setTargetAtTime(ex.raspFreqHz, t, 0.04);
    exhaustRaspFilter.gain.setTargetAtTime(ex.raspGainDb, t, 0.04);
  }

  function setMuted(nextMuted) {
    muted = Boolean(nextMuted);
    try {
      window.localStorage.setItem(MUTE_STORAGE_KEY, muted ? "1" : "0");
    } catch {
      // Ignore storage errors
    }
    if (initialized && masterGain && ctx) {
      masterGain.gain.setTargetAtTime(muted ? 0 : 0.72, ctx.currentTime, 0.03);
    }
  }

  function toggleMute() {
    ensureContext();
    setMuted(!muted);
    return muted;
  }

  function silenceLoops() {
    if (!initialized || !ctx) return;
    const t = ctx.currentTime;
    engineOutGain.gain.setTargetAtTime(0, t, 0.06);
    fiGain.gain.setTargetAtTime(0, t, 0.05);
    nosGain.gain.setTargetAtTime(0, t, 0.05);
    tireGain.gain.setTargetAtTime(0, t, 0.05);
    exhaustGasGain.gain.setTargetAtTime(0, t, 0.05);
    vtecGain.gain.setTargetAtTime(0, t, 0.05);
  }

  /**
   * Real-time acoustic engine synthesis driven by physics, chassisId, and installed exhaustId.
   */
  function updateContinuous({
    active = false,
    chassisId = "fiat_linea",
    exhaustId = "stock",
    rpm = 950,
    maxRpm = 7600,
    throttle = false,
    wheelSpin = 0,
    isBurningOut = false,
    nosActive = false,
    turboLevel = 0,
    isWinter = false
  }) {
    if (!initialized || !ctx || ctx.state !== "running") return;
    const t = ctx.currentTime;

    if (!active || muted) {
      silenceLoops();
      lastThrottle = false;
      return;
    }

    if (chassisId !== currentChassisId || exhaustId !== currentExhaustId) {
      applyChassisAndExhaust(chassisId, exhaustId);
    }

    const p = CHASSIS_AUDIO_PROFILES[currentChassisId];
    const ex = EXHAUST_ACOUSTICS[currentExhaustId];
    const rpmClamped = Math.max(750, rpm);
    const rpmNorm = Math.max(0, Math.min(1.15, (rpmClamped - 800) / Math.max(1000, maxRpm - 800)));
    const isSuperFastResp = currentChassisId === "super_hyper" || currentChassisId === "rotary_fd";
    const pitchSmooth = isSuperFastResp ? 0.015 : 0.028;

    // 1. Overrun exhaust crackles & BOV flutter when lifting off throttle from high RPM
    if (lastThrottle && !throttle && lastRpm > 4400 && t > crackleCooldownUntil) {
      crackleCooldownUntil = t + 0.35;
      if (p.hasTurbo || turboLevel > 0) {
        playBovChirp(Math.min(1, lastRpm / maxRpm), currentChassisId, currentExhaustId);
      }
      if (ex.crackleChance > 0 && p.overrunCrackle > 0.2) {
        playOverrunCrackles(p.overrunCrackle * ex.crackleChance);
      }
    }
    lastThrottle = throttle;
    lastRpm = rpmClamped;

    // 2. Firing frequencies (Sub-harmonic + Primary Firing + Cylinder-Order Harmonic)
    const fireHz = Math.max(24, p.fireBaseHz + rpmClamped * p.rpmToHz);
    const subHz = Math.max(20, fireHz * p.subMult);
    // Subtle organic micro-detune for V8 crossplane burble & 5-cyl warble
    const wobble =
      currentChassisId === "muscle_v8"
        ? Math.sin(t * 17) * 1.4
        : currentChassisId === "euro_wagon"
        ? Math.sin(t * 21) * 0.9
        : 0;

    subOsc.frequency.setTargetAtTime(subHz, t, pitchSmooth);
    fireOsc.frequency.setTargetAtTime(fireHz + wobble, t, pitchSmooth);
    harmOsc.frequency.setTargetAtTime(fireHz * p.harmRatio - wobble * 0.5, t, pitchSmooth);

    subGain.gain.setTargetAtTime(p.subLevel * ex.subBoost * (throttle ? 1.05 : 0.72), t, 0.03);
    fireGain.gain.setTargetAtTime(0.72 * (throttle ? 1.0 : 0.65), t, 0.03);
    harmGain.gain.setTargetAtTime(p.harmLevel * (0.55 + 0.55 * rpmNorm), t, 0.03);

    // 3. VTEC 5500 RPM Cam Crossover (jdm_hatch)
    let vtecBoost = 0;
    if (p.vtecRpm && rpmClamped >= p.vtecRpm && throttle) {
      vtecBoost = Math.min(1, (rpmClamped - p.vtecRpm) / 550);
      vtecOsc.frequency.setTargetAtTime(fireHz * 2.5, t, 0.018);
      vtecGain.gain.setTargetAtTime(0.42 * vtecBoost, t, 0.025);
    } else {
      vtecGain.gain.setTargetAtTime(0, t, 0.04);
    }

    // 4. Idle Cam Lope / Rotary "Brap-Brap-Brap" / Fiat Linea Idle Injector Cadence
    const idleFactor = Math.max(0, 1 - (rpmClamped - 900) / (p.rotaryBrap ? 2100 : 1450));
    const lopeAmount = p.lopeDepth * idleFactor * (throttle ? 0.35 : 1.0);
    lopeOsc.frequency.setTargetAtTime(p.lopeHz + (rpmClamped - 900) * 0.0025, t, 0.04);
    lopeDepthGain.gain.setTargetAtTime(lopeAmount, t, 0.04);

    // 5. Exhaust Gas Airflow & Injector Clatter Floor
    const gasBase = throttle ? 0.16 + rpmNorm * 0.24 : 0.06 + p.injectorTick * idleFactor * 0.45;
    exhaustGasFilter.frequency.setTargetAtTime(
      p.injectorTick > 0 && idleFactor > 0.4 ? 680 : 180 + rpmNorm * 720,
      t,
      0.04
    );
    exhaustGasGain.gain.setTargetAtTime(gasBase * ex.volumeMult, t, 0.035);

    // 6. Exhaust Muffler Low-Pass & Formant Breathing
    const rawFilterHz =
      p.filterIdle +
      (p.filterPeak - p.filterIdle) * Math.pow(rpmNorm, 1.05) * (throttle ? 1.0 : 0.58) +
      vtecBoost * 950;
    const effectiveLP = Math.min(ex.lpCapHz, Math.max(180, rawFilterHz * ex.lpMult));
    mufflerLP.frequency.setTargetAtTime(effectiveLP, t, 0.03);

    const loadFactor = throttle ? 1.0 : 0.54;
    const targetEngVol = p.vol * ex.volumeMult * loadFactor * (0.72 + 0.38 * rpmNorm + vtecBoost * 0.18);
    engineOutGain.gain.setTargetAtTime(targetEngVol, t, 0.03);

    // 7. Forced Induction: Supercharger Whine (muscle_v8) OR Turbo Spool Whistle
    if (p.supercharger) {
      // Metallic compressor whine directly tied to RPM & throttle
      const scRatio = Math.max(0, Math.min(1, (rpmClamped - 950) / Math.max(1000, maxRpm - 950)));
      const scFreq = p.turboBasePitch + (p.turboPeakPitch - p.turboBasePitch) * scRatio;
      fiOsc.frequency.setTargetAtTime(scFreq, t, 0.025);
      fiFilter.frequency.setTargetAtTime(scFreq * 1.05, t, 0.03);
      fiGain.gain.setTargetAtTime(p.turboGain * (0.25 + 0.75 * scRatio) * (throttle ? 1.15 : 0.35), t, 0.035);
    } else if (p.hasTurbo || turboLevel > 0) {
      const boostNorm = throttle && rpmClamped > 2400 ? Math.min(1, (rpmClamped - 2400) / 4000) : 0;
      const baseTurboVol = p.hasTurbo ? p.turboGain : 0.012;
      const upgradeBoost = Math.min(3, turboLevel) * 0.008;
      const tFreq = p.turboBasePitch + (p.turboPeakPitch - p.turboBasePitch) * boostNorm;
      fiOsc.frequency.setTargetAtTime(tFreq, t, 0.045);
      fiFilter.frequency.setTargetAtTime(tFreq, t, 0.045);
      fiGain.gain.setTargetAtTime(boostNorm * (baseTurboVol + upgradeBoost), t, 0.05);
    } else {
      fiGain.gain.setTargetAtTime(0, t, 0.05);
    }

    // 8. NOS Roar
    if (nosActive) {
      nosFilter.frequency.setTargetAtTime(750 + rpmNorm * 950, t, 0.04);
      nosGain.gain.setTargetAtTime(0.28, t, 0.04);
    } else {
      nosGain.gain.setTargetAtTime(0, t, 0.06);
    }

    // 9. Tire Screech / Wheelspin (amplified on cold 15°C winter asphalt)
    const slipIntensity = isBurningOut ? 0.9 : wheelSpin > 0.16 ? Math.min(1, wheelSpin) : 0;
    if (slipIntensity > 0.02) {
      const winterBoost = isWinter ? 1.25 : 1.0;
      const screechFreq = (isWinter ? 1280 : 1040) + slipIntensity * 300 + Math.sin(t * 26) * 48;
      tireFilter.frequency.setTargetAtTime(screechFreq, t, 0.03);
      tireGain.gain.setTargetAtTime(Math.min(0.22, slipIntensity * 0.14 * winterBoost), t, 0.035);
    } else {
      tireGain.gain.setTargetAtTime(0, t, 0.05);
    }
  }

  /**
   * Turbo blow-off valve (BOV) chirp / multi-pulse flutter on upshifts & throttle lift.
   */
  function playBovChirp(rpmRatio = 0.8, chassisId = currentChassisId, exhaustId = currentExhaustId) {
    if (!initialized || !ctx || muted || ctx.state !== "running") return;
    const p = CHASSIS_AUDIO_PROFILES[chassisId] || CHASSIS_AUDIO_PROFILES.fiat_linea;
    const ex = EXHAUST_ACOUSTICS[exhaustId] || EXHAUST_ACOUSTICS.stock;
    if (p.bovLevel <= 0.1) return;

    const t = ctx.currentTime;
    const strength = Math.max(0.35, Math.min(1.2, rpmRatio)) * p.bovLevel * ex.bovMult;

    for (let i = 0; i < 3; i++) {
      const start = t + i * 0.052;
      const dur = 0.048;
      const src = ctx.createBufferSource();
      src.buffer = whiteNoiseBuffer;

      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(3200 - i * 440, start);
      bp.frequency.exponentialRampToValueAtTime(1350, start + dur);
      bp.Q.value = 4.4;

      const g = ctx.createGain();
      const peak = Math.min(0.2, (0.11 - i * 0.028) * strength);
      g.gain.setValueAtTime(0.001, start);
      g.gain.linearRampToValueAtTime(Math.max(0.015, peak), start + 0.007);
      g.gain.exponentialRampToValueAtTime(0.001, start + dur);

      src.connect(bp);
      bp.connect(g);
      g.connect(masterGain);
      src.start(start);
      src.stop(start + dur + 0.01);
    }
  }

  /**
   * Exhaust backfire pop on high-RPM upshift or rev-limiter bounce (respects installed exhaust!).
   */
  function playBackfirePop(exhaustId = currentExhaustId) {
    if (!initialized || !ctx || muted || ctx.state !== "running") return;
    const ex = EXHAUST_ACOUSTICS[exhaustId] || EXHAUST_ACOUSTICS.stock;
    if (ex.popGain <= 0.02) return; // Stock factory exhaust stays quiet & pop-free

    const t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = pinkNoiseBuffer;

    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(exhaustId === "ti_single" ? 920 : 620, t);
    lp.frequency.exponentialRampToValueAtTime(110, t + 0.1);

    const g = ctx.createGain();
    g.gain.setValueAtTime(Math.min(0.32, 0.24 * ex.popGain), t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.11);

    src.connect(lp);
    lp.connect(g);
    g.connect(masterGain);
    src.start(t);
    src.stop(t + 0.12);
  }

  /**
   * Sharp overrun exhaust crackles on high-RPM decel (titanium / dual-pipe / exotic V10).
   */
  function playOverrunCrackles(intensity = 0.7) {
    if (!initialized || !ctx || muted || ctx.state !== "running") return;
    const t = ctx.currentTime;
    const pops = intensity > 0.85 ? 4 : 2;

    for (let i = 0; i < pops; i++) {
      const start = t + 0.04 + i * (0.065 + (i % 2) * 0.025);
      const src = ctx.createBufferSource();
      src.buffer = whiteNoiseBuffer;

      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(880 + (i % 3) * 260, start);
      bp.Q.value = 1.8;

      const g = ctx.createGain();
      const peak = Math.min(0.22, (0.14 - i * 0.022) * intensity);
      g.gain.setValueAtTime(0.001, start);
      g.gain.linearRampToValueAtTime(Math.max(0.015, peak), start + 0.004);
      g.gain.exponentialRampToValueAtTime(0.001, start + 0.045);

      src.connect(bp);
      bp.connect(g);
      g.connect(masterGain);
      src.start(start);
      src.stop(start + 0.055);
    }
  }

  /**
   * Christmas Tree countdown amber beep or green GO launch tone.
   */
  function playCountdownBeep(isGreen = false) {
    if (!initialized || !ctx || muted || ctx.state !== "running") return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();

    osc.type = isGreen ? "triangle" : "sine";
    osc.frequency.setValueAtTime(isGreen ? 1046.5 : 523.25, t);
    const dur = isGreen ? 0.28 : 0.12;

    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(isGreen ? 0.22 : 0.16, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);

    osc.connect(g);
    g.connect(masterGain);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  function playFoulBuzz() {
    if (!initialized || !ctx || muted || ctx.state !== "running") return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();

    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(175, t);
    osc.frequency.linearRampToValueAtTime(135, t + 0.28);

    g.gain.setValueAtTime(0.16, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.3);

    osc.connect(g);
    g.connect(masterGain);
    osc.start(t);
    osc.stop(t + 0.32);
  }

  function playFinishChime(playerWon = true) {
    if (!initialized || !ctx || muted || ctx.state !== "running") return;
    const t = ctx.currentTime;
    const notes = playerWon ? [523.25, 659.25, 783.99, 1046.5] : [440, 392, 329.63];

    notes.forEach((freq, idx) => {
      const start = t + idx * 0.085;
      const dur = 0.22;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, start);

      g.gain.setValueAtTime(0.001, start);
      g.gain.linearRampToValueAtTime(0.15, start + 0.012);
      g.gain.exponentialRampToValueAtTime(0.001, start + dur);

      osc.connect(g);
      g.connect(masterGain);
      osc.start(start);
      osc.stop(start + dur + 0.02);
    });
  }

  return {
    unlock: ensureContext,
    isMuted: () => muted,
    setMuted,
    toggleMute,
    silenceLoops,
    updateContinuous,
    playBovChirp,
    playBackfirePop,
    playOverrunCrackles,
    playCountdownBeep,
    playFoulBuzz,
    playFinishChime
  };
}
