const MUTE_STORAGE_KEY = "gece_vitesi_sound_muted_v4";

/**
 * 9 Distinct Internal-Combustion Engine Acoustic Profiles
 * Zero continuous oscillators — driven exclusively by discrete timed cylinder combustion impulses
 * and low-mid filtered pink/brown noise air rush routed through stationary muffler chambers
 * with a steep 24 dB/oct post-saturation low-pass ceiling.
 */
const ENGINE_PROFILES = {
  // 1. Fiat Linea (1.4 T-Jet / 1.3 Multijet): Euro small-displacement turbo, idle injector tick, warm mid-low hum
  fiat_linea: {
    cylinders: 4,
    firingPattern: [1.0, 0.96, 1.04, 0.98],
    ampPattern: [1.0, 0.94, 1.06, 0.95],
    thumpHz: 76,
    bodyHz: 150,
    puffHz: 360,
    decayMs: 36,
    injectorTick: 0.42,
    idleJitter: 0.04,
    chamberHz: 170,
    chamberQ: 1.25,
    chamberGainDb: 5.0,
    hasTurbo: true,
    fiBaseHz: 250,
    fiPeakHz: 360,
    fiVol: 0.09,
    bovLevel: 0.85,
    supercharger: false,
    vtecRpm: null,
    rotaryBrap: false,
    mechTap: 0.14,
    overrunLevel: 0.35,
    baseGain: 0.90
  },

  // 2. 90s JDM Hatchback (DOHC VTEC 4-Cyl): Crisp NA intake pulse + 5500 RPM VTEC cam crossover
  jdm_hatch: {
    cylinders: 4,
    firingPattern: [1.0, 1.0, 1.0, 1.0],
    ampPattern: [1.0, 0.97, 1.02, 0.98],
    thumpHz: 84,
    bodyHz: 200,
    puffHz: 420,
    decayMs: 30,
    injectorTick: 0.06,
    idleJitter: 0.025,
    chamberHz: 285,
    chamberQ: 1.35,
    chamberGainDb: 4.5,
    hasTurbo: false,
    fiBaseHz: 240,
    fiPeakHz: 350,
    fiVol: 0.0,
    bovLevel: 0.2,
    supercharger: false,
    vtecRpm: 5500,
    rotaryBrap: false,
    mechTap: 0.12,
    overrunLevel: 0.45,
    baseGain: 0.86
  },

  // 3. Classic E30 (80s German NA): Mechanical valvetrain texture, classic mid-low throaty growl
  classic_e30: {
    cylinders: 4,
    firingPattern: [1.0, 0.94, 1.06, 0.97],
    ampPattern: [1.05, 0.92, 1.04, 0.95],
    thumpHz: 72,
    bodyHz: 220,
    puffHz: 400,
    decayMs: 38,
    injectorTick: 0.14,
    idleJitter: 0.05,
    chamberHz: 325,
    chamberQ: 1.4,
    chamberGainDb: 5.2,
    hasTurbo: false,
    fiBaseHz: 240,
    fiPeakHz: 340,
    fiVol: 0.0,
    bovLevel: 0.15,
    supercharger: false,
    vtecRpm: null,
    rotaryBrap: false,
    mechTap: 0.32,
    overrunLevel: 0.52,
    baseGain: 0.90
  },

  // 4. JDM Turbo Coupe: Deep turbo sub-mid thump + warm air rush + multi-pulse low-passed BOV flutter
  jdm_coupe: {
    cylinders: 4,
    firingPattern: [1.0, 0.97, 1.03, 0.98],
    ampPattern: [1.06, 0.95, 1.05, 0.94],
    thumpHz: 68,
    bodyHz: 160,
    puffHz: 380,
    decayMs: 40,
    injectorTick: 0,
    idleJitter: 0.035,
    chamberHz: 190,
    chamberQ: 1.35,
    chamberGainDb: 6.0,
    hasTurbo: true,
    fiBaseHz: 245,
    fiPeakHz: 375,
    fiVol: 0.11,
    bovLevel: 1.35,
    supercharger: false,
    vtecRpm: null,
    rotaryBrap: false,
    mechTap: 0.08,
    overrunLevel: 0.72,
    baseGain: 0.92
  },

  // 5. Muscle V8: Deep chest-thumping 45-105 Hz sub-bass, uneven cross-plane V8 cam lope, deep blower air rush
  muscle_v8: {
    cylinders: 8,
    firingPattern: [0.78, 1.24, 0.84, 1.16, 0.80, 1.22, 0.86, 1.10],
    ampPattern: [1.35, 0.62, 1.18, 0.72, 1.30, 0.65, 1.12, 0.76],
    thumpHz: 54,
    bodyHz: 102,
    puffHz: 300,
    decayMs: 52,
    injectorTick: 0,
    idleJitter: 0.09,
    chamberHz: 96,
    chamberQ: 1.25,
    chamberGainDb: 7.5,
    hasTurbo: false,
    fiBaseHz: 240,
    fiPeakHz: 365,
    fiVol: 0.11,
    bovLevel: 0.1,
    supercharger: true,
    vtecRpm: null,
    rotaryBrap: false,
    mechTap: 0.08,
    overrunLevel: 0.82,
    baseGain: 0.96
  },

  // 6. Efsane Skyline Coupe (RB26DETT Inline-6): Silky balanced 6-cyl rhythm + deep twin-turbo air rush
  jdm_gtr: {
    cylinders: 6,
    firingPattern: [1.0, 1.0, 1.0, 1.0, 1.0, 1.0],
    ampPattern: [1.0, 0.98, 1.02, 0.99, 1.01, 0.98],
    thumpHz: 72,
    bodyHz: 185,
    puffHz: 400,
    decayMs: 32,
    injectorTick: 0,
    idleJitter: 0.015,
    chamberHz: 245,
    chamberQ: 1.35,
    chamberGainDb: 5.2,
    hasTurbo: true,
    fiBaseHz: 255,
    fiPeakHz: 380,
    fiVol: 0.12,
    bovLevel: 1.25,
    supercharger: false,
    vtecRpm: null,
    rotaryBrap: false,
    mechTap: 0.06,
    overrunLevel: 0.8,
    baseGain: 0.88
  },

  // 7. Turbo Station Wagon (5-Cylinder): Iconic asymmetric 5-cylinder Autobahn warble & deep low-end growl
  euro_wagon: {
    cylinders: 5,
    firingPattern: [0.88, 1.14, 0.92, 1.12, 0.94],
    ampPattern: [1.22, 0.80, 1.12, 0.84, 1.08],
    thumpHz: 64,
    bodyHz: 140,
    puffHz: 350,
    decayMs: 42,
    injectorTick: 0,
    idleJitter: 0.045,
    chamberHz: 152,
    chamberQ: 1.4,
    chamberGainDb: 6.5,
    hasTurbo: true,
    fiBaseHz: 245,
    fiPeakHz: 365,
    fiVol: 0.10,
    bovLevel: 0.9,
    supercharger: false,
    vtecRpm: null,
    rotaryBrap: false,
    mechTap: 0.08,
    overrunLevel: 0.68,
    baseGain: 0.92
  },

  // 8. Rotary Spor Coupe (13B Ported Wankel): Iconic "brap-brap-brap" ported idle -> tight mid-low Wankel hum
  rotary_fd: {
    cylinders: 4,
    firingPattern: [0.68, 0.72, 1.60, 1.0],
    ampPattern: [1.35, 1.15, 0.42, 0.95],
    thumpHz: 92,
    bodyHz: 255,
    puffHz: 430,
    decayMs: 26,
    injectorTick: 0,
    idleJitter: 0.06,
    chamberHz: 375,
    chamberQ: 1.45,
    chamberGainDb: 4.8,
    hasTurbo: true,
    fiBaseHz: 260,
    fiPeakHz: 380,
    fiVol: 0.10,
    bovLevel: 1.15,
    supercharger: false,
    vtecRpm: null,
    rotaryBrap: true,
    mechTap: 0.05,
    overrunLevel: 0.88,
    baseGain: 0.84
  },

  // 9. Ortadan Motorlu Süper Spor (Exotic V10): Dense crisp firing cadence, taut exotic low-mid growl & deep decel burbles
  super_hyper: {
    cylinders: 10,
    firingPattern: [1.0, 0.95, 1.05, 0.96, 1.04, 1.0, 0.96, 1.04, 0.97, 1.03],
    ampPattern: [1.08, 0.94, 1.06, 0.95, 1.04, 1.02, 0.96, 1.05, 0.95, 1.0],
    thumpHz: 86,
    bodyHz: 265,
    puffHz: 440,
    decayMs: 24,
    injectorTick: 0,
    idleJitter: 0.02,
    chamberHz: 410,
    chamberQ: 1.4,
    chamberGainDb: 5.0,
    hasTurbo: true,
    fiBaseHz: 260,
    fiPeakHz: 380,
    fiVol: 0.09,
    bovLevel: 0.8,
    supercharger: false,
    vtecRpm: null,
    rotaryBrap: false,
    mechTap: 0.1,
    overrunLevel: 1.05,
    baseGain: 0.84
  }
};

/**
 * Loudness-Equalized Exhaust Acoustic Profiles with Strict 24 dB/oct Post-Saturation Low-Pass Ceilings:
 * - Stok:         320 Hz hard cutoff (Q = 0.7) — dark, muffled factory tone
 * - Titanyum Tek: 500 Hz hard cutoff (Q = 0.7) — throaty mid-low growl, zero treble whine
 * - Çift Çıkış:   420 Hz hard cutoff (Q = 0.7) + rich 75-200 Hz sub-bass body — deep, bassy, muffled roar
 */
const EXHAUST_PROFILES = {
  stock: {
    lpIdleHz: 220,
    lpWotHz: 320,
    postSatCutoffHz: 320,
    subShelfDb: 2.0,
    subShelfHz: 115,
    raspHz: 260,
    raspQ: 1.0,
    raspGainDb: -3.5,
    drive: 4,
    gainComp: 1.10,
    popGain: 0.0,
    limiterPopGain: 0.24,
    burbleChance: 0.0,
    bovMult: 0.65
  },

  ti_single: {
    lpIdleHz: 340,
    lpWotHz: 500,
    postSatCutoffHz: 500,
    subShelfDb: 2.5,
    subShelfHz: 125,
    raspHz: 410,
    raspQ: 1.4,
    raspGainDb: 5.2,
    drive: 10,
    gainComp: 0.92,
    popGain: 0.72,
    limiterPopGain: 0.78,
    burbleChance: 0.75,
    bovMult: 1.12
  },

  dual_pipe: {
    lpIdleHz: 265,
    lpWotHz: 420,
    postSatCutoffHz: 420,
    subShelfDb: 9.2, // Rich 75-200 Hz sub-bass body
    subShelfHz: 165,
    raspHz: 175,
    raspQ: 1.35,
    raspGainDb: 5.5,
    drive: 13,
    gainComp: 0.85,
    popGain: 0.95,
    limiterPopGain: 0.96,
    burbleChance: 1.0,
    bovMult: 1.15
  }
};

function makeWarmSaturationCurve(drive = 8) {
  const n = 512;
  const curve = new Float32Array(n);
  const k = Math.max(1, drive);
  for (let i = 0; i < n; i++) {
    const x = (i * 2) / n - 1;
    curve[i] = Math.tanh(x * (1 + k * 0.08));
  }
  return curve;
}

/**
 * Generates warm pink or brown noise buffers (no raw harsh white noise needed for engine/boost/exhaust).
 */
function createNoiseBuffer(ctx, durationSec = 2.5, mode = "pink") {
  const sampleRate = ctx.sampleRate;
  const length = Math.floor(sampleRate * durationSec);
  const buffer = ctx.createBuffer(1, length, sampleRate);
  const data = buffer.getChannelData(0);

  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  let brown = 0;
  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1;
    if (mode === "brown") {
      brown = (brown + 0.025 * white) / 1.025;
      data[i] = Math.max(-1, Math.min(1, brown * 3.4));
    } else {
      b0 = 0.99765 * b0 + white * 0.099046;
      b1 = 0.96300 * b1 + white * 0.2965164;
      b2 = 0.57000 * b2 + white * 1.0526913;
      data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.22;
    }
  }
  return buffer;
}

/**
 * Generates a realistic discrete single-cylinder combustion impulse AudioBuffer:
 * - Crankcase low-frequency pressure thump (pitch drops smoothly during piston expansion)
 * - Exhaust manifold body resonance pulse
 * - Double-filtered warm combustion gas puff (capped <= 460 Hz — zero treble harshness)
 * - Optional low-mid mechanical valvetrain/injector transient
 */
function buildCombustionImpulseBuffer(ctx, profile, variant = "normal") {
  const sr = ctx.sampleRate;
  const durSec = Math.max(0.028, (profile.decayMs / 1000) * (variant === "vtec" ? 0.85 : 1.15));
  const len = Math.floor(sr * durSec);
  const buf = ctx.createBuffer(1, len, sr);
  const data = buf.getChannelData(0);

  const isVtec = variant === "vtec";
  const thumpStart = profile.thumpHz * (isVtec ? 1.22 : 1.32);
  const thumpEnd = profile.thumpHz * (isVtec ? 0.90 : 0.72);
  const bodyHz = Math.min(310, profile.bodyHz * (isVtec ? 1.22 : 1.0));
  const puffCutoff = Math.min(460, profile.puffHz * (isVtec ? 1.15 : 1.0));

  const alpha = Math.min(0.85, (2 * Math.PI * puffCutoff) / (sr + 2 * Math.PI * puffCutoff));
  let lpState = 0;
  let lpState2 = 0;
  let phaseThump = 0;
  let phaseBody = 0;
  let phaseMech = 0;

  for (let i = 0; i < len; i++) {
    const t = i / sr;
    const norm = i / len;

    const attack = Math.min(1, t / 0.0022);
    const envThump = attack * Math.exp(-norm * 4.4);
    const envBody = attack * Math.exp(-norm * 5.6);
    const envPuff = Math.min(1, t / 0.0014) * Math.exp(-norm * 6.8);

    const curThumpHz = thumpEnd + (thumpStart - thumpEnd) * Math.exp(-norm * 5.0);
    phaseThump += (2 * Math.PI * curThumpHz) / sr;
    phaseBody += (2 * Math.PI * bodyHz) / sr;

    const subThump = Math.sin(phaseThump) * envThump * 0.74;
    const bodyRing = Math.sin(phaseBody + 0.35 * Math.sin(phaseThump)) * envBody * (isVtec ? 0.42 : 0.34);

    const rawN = Math.random() * 2 - 1;
    lpState += alpha * (rawN - lpState);
    lpState2 += alpha * (lpState - lpState2);
    const gasPuff = lpState2 * envPuff * (isVtec ? 0.58 : 0.46);

    let mech = 0;
    if (profile.mechTap > 0) {
      phaseMech += (2 * Math.PI * (isVtec ? 420 : 350)) / sr;
      mech = Math.sin(phaseMech) * Math.exp(-t / 0.0045) * profile.mechTap * 0.20;
    }

    const sample = subThump + bodyRing + gasPuff + mech;
    data[i] = Math.tanh(sample * 1.15) * 0.75;
  }

  return buf;
}

/**
 * Generates a subtle low-mid discrete diesel/T-Jet injector click buffer for Fiat Linea idle authenticity.
 */
function buildInjectorTickBuffer(ctx) {
  const sr = ctx.sampleRate;
  const len = Math.floor(sr * 0.009);
  const buf = ctx.createBuffer(1, len, sr);
  const data = buf.getChannelData(0);
  let lp = 0;
  for (let i = 0; i < len; i++) {
    const t = i / sr;
    const env = Math.min(1, t / 0.0006) * Math.exp(-t / 0.0019);
    const click = Math.sin(2 * Math.PI * 390 * t) * 0.55 + Math.sin(2 * Math.PI * 260 * t) * 0.45;
    lp += 0.22 * (click - lp);
    data[i] = lp * env * 0.44;
  }
  return buf;
}

export function createSoundEngine() {
  let ctx = null;
  let compressor = null;
  let masterGain = null;
  let pinkNoiseBuffer = null;
  let brownNoiseBuffer = null;
  let injectorTickBuffer = null;

  let impulseBuffers = {}; // chassisId -> { normal, vtec }
  let saturationCurves = {};
  let initialized = false;

  let currentChassisId = "fiat_linea";
  let currentExhaustId = "stock";

  // Discrete cylinder combustion scheduler state
  let nextFireTime = 0;
  let cylinderIndex = 0;
  let lastThrottle = false;
  let lastRpm = 950;
  let lastLimiterCut = false;
  let overrunCooldownUntil = 0;

  // Stationary exhaust acoustic chamber nodes (ZERO continuous oscillators!)
  let combustionBus = null;
  let shaperNode = null;
  let subShelfFilter = null;
  let chamberFormant = null;
  let exhaustRaspFilter = null;
  let mufflerLP = null;
  // 2-stage cascaded 24 dB/oct low-pass strictly AFTER WaveShaperNode and before masterGain
  let postSatLP1 = null;
  let postSatLP2 = null;
  let engineOutGain = null;

  // Subtle exhaust airflow breath (brown/pink noise through combustion chamber)
  let airflowSrc = null;
  let airflowFilter = null;
  let airflowGain = null;

  // Forced induction: Deep low-mid air rush (180-420 Hz filtered pink/brown noise, Q = 0.7 — ZERO oscillators!)
  let fiNoiseSrc = null;
  let fiBandpass = null;
  let fiLowpass = null;
  let fiGain = null;

  // NOS deep roar loop (warm low-mid filtered pink noise)
  let nosSource = null;
  let nosFilter = null;
  let nosLP = null;
  let nosGain = null;

  // Tire scrub / wheelspin loop (warm low-mid filtered pink noise, Q <= 1.35)
  let tireSource = null;
  let tireFilter = null;
  let tireLP = null;
  let tireGain = null;

  let muted = false;
  try {
    muted = window.localStorage.getItem(MUTE_STORAGE_KEY) === "1";
  } catch {
    muted = false;
  }

  function clampQ(q) {
    return Math.max(0.5, Math.min(1.5, q));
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

      // Balanced master bus
      compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -14;
      compressor.knee.value = 16;
      compressor.ratio.value = 5.0;
      compressor.attack.value = 0.004;
      compressor.release.value = 0.14;

      masterGain = ctx.createGain();
      masterGain.gain.value = muted ? 0 : 0.38;
      compressor.connect(masterGain);
      masterGain.connect(ctx.destination);

      pinkNoiseBuffer = createNoiseBuffer(ctx, 2.5, "pink");
      brownNoiseBuffer = createNoiseBuffer(ctx, 2.5, "brown");
      injectorTickBuffer = buildInjectorTickBuffer(ctx);

      // Pre-bake discrete combustion impulse buffers for all 9 engines
      for (const [id, prof] of Object.entries(ENGINE_PROFILES)) {
        impulseBuffers[id] = {
          normal: buildCombustionImpulseBuffer(ctx, prof, "normal"),
          vtec: prof.vtecRpm ? buildCombustionImpulseBuffer(ctx, prof, "vtec") : null
        };
      }

      // Pre-bake warm saturation curves per exhaust
      for (const [exKey, exCfg] of Object.entries(EXHAUST_PROFILES)) {
        saturationCurves[exKey] = makeWarmSaturationCurve(exCfg.drive);
      }

      // === 1. STATIONARY EXHAUST RESONANCE CHAMBER (ZERO CONTINUOUS OSCILLATORS) ===
      combustionBus = ctx.createGain();
      combustionBus.gain.value = 1.0;

      shaperNode = ctx.createWaveShaper();
      shaperNode.curve = saturationCurves.stock;
      shaperNode.oversample = "2x";

      // Low-frequency muffler sub-chamber shelf (rich 75-200 Hz body for Dual Pipe)
      subShelfFilter = ctx.createBiquadFilter();
      subShelfFilter.type = "lowshelf";
      subShelfFilter.frequency.value = 125;
      subShelfFilter.gain.value = 2.0;

      // Per-engine exhaust manifold resonance formant (Q strictly <= 1.5)
      chamberFormant = ctx.createBiquadFilter();
      chamberFormant.type = "peaking";
      chamberFormant.frequency.value = 175;
      chamberFormant.Q.value = 1.25;
      chamberFormant.gain.value = 5.0;

      // Per-exhaust rasp / canister resonance (Q strictly <= 1.5)
      exhaustRaspFilter = ctx.createBiquadFilter();
      exhaustRaspFilter.type = "peaking";
      exhaustRaspFilter.frequency.value = 260;
      exhaustRaspFilter.Q.value = 1.2;
      exhaustRaspFilter.gain.value = 0;

      // Dynamic muffler low-pass cutoff (opens smoothly with throttle load, Q = 0.75)
      mufflerLP = ctx.createBiquadFilter();
      mufflerLP.type = "lowpass";
      mufflerLP.frequency.value = 320;
      mufflerLP.Q.value = 0.75;

      // 2-Stage Cascaded 24 dB/octave Post-Saturation Low-Pass right before engineOutGain -> compressor -> masterGain
      // Completely eliminates all WaveShaper distortion harmonics above 320 / 420 / 500 Hz!
      postSatLP1 = ctx.createBiquadFilter();
      postSatLP1.type = "lowpass";
      postSatLP1.frequency.value = 320;
      postSatLP1.Q.value = 0.7;

      postSatLP2 = ctx.createBiquadFilter();
      postSatLP2.type = "lowpass";
      postSatLP2.frequency.value = 320;
      postSatLP2.Q.value = 0.7;

      engineOutGain = ctx.createGain();
      engineOutGain.gain.value = 0;

      combustionBus.connect(shaperNode);
      shaperNode.connect(subShelfFilter);
      subShelfFilter.connect(chamberFormant);
      chamberFormant.connect(exhaustRaspFilter);
      exhaustRaspFilter.connect(mufflerLP);
      mufflerLP.connect(postSatLP1);
      postSatLP1.connect(postSatLP2);
      postSatLP2.connect(engineOutGain);
      engineOutGain.connect(compressor);

      // Subtle low-passed exhaust gas airflow bed (brown noise -> low-mid bandpass, Q = 0.9)
      airflowSrc = ctx.createBufferSource();
      airflowSrc.buffer = brownNoiseBuffer;
      airflowSrc.loop = true;
      airflowFilter = ctx.createBiquadFilter();
      airflowFilter.type = "bandpass";
      airflowFilter.frequency.value = 140;
      airflowFilter.Q.value = 0.9;
      airflowGain = ctx.createGain();
      airflowGain.gain.value = 0;
      airflowSrc.connect(airflowFilter);
      airflowFilter.connect(airflowGain);
      airflowGain.connect(combustionBus);
      airflowSrc.start();

      // === 2. FORCED INDUCTION: DEEP LOW-MID AIR RUSH (180-420 Hz NOISE, Q = 0.7 — ZERO OSCILLATORS) ===
      fiNoiseSrc = ctx.createBufferSource();
      fiNoiseSrc.buffer = pinkNoiseBuffer;
      fiNoiseSrc.loop = true;

      fiBandpass = ctx.createBiquadFilter();
      fiBandpass.type = "bandpass";
      fiBandpass.frequency.value = 260;
      fiBandpass.Q.value = 0.7;

      fiLowpass = ctx.createBiquadFilter();
      fiLowpass.type = "lowpass";
      fiLowpass.frequency.value = 420;
      fiLowpass.Q.value = 0.7;

      fiGain = ctx.createGain();
      fiGain.gain.value = 0;

      fiNoiseSrc.connect(fiBandpass);
      fiBandpass.connect(fiLowpass);
      fiLowpass.connect(fiGain);
      fiGain.connect(compressor);
      fiNoiseSrc.start();

      // === 3. NOS DEEP ROAR (LOW-MID FILTERED PINK NOISE, Q = 0.8) ===
      nosSource = ctx.createBufferSource();
      nosSource.buffer = pinkNoiseBuffer;
      nosSource.loop = true;
      nosFilter = ctx.createBiquadFilter();
      nosFilter.type = "bandpass";
      nosFilter.frequency.value = 320;
      nosFilter.Q.value = 0.8;
      nosLP = ctx.createBiquadFilter();
      nosLP.type = "lowpass";
      nosLP.frequency.value = 480;
      nosLP.Q.value = 0.7;
      nosGain = ctx.createGain();
      nosGain.gain.value = 0;
      nosSource.connect(nosFilter);
      nosFilter.connect(nosLP);
      nosLP.connect(nosGain);
      nosGain.connect(compressor);
      nosSource.start();

      // === 4. TIRE SCRUB / WHEELSPIN (WARM LOW-MID PINK NOISE, Q <= 1.35 — ZERO WHISTLE) ===
      tireSource = ctx.createBufferSource();
      tireSource.buffer = pinkNoiseBuffer;
      tireSource.loop = true;
      tireFilter = ctx.createBiquadFilter();
      tireFilter.type = "bandpass";
      tireFilter.frequency.value = 390;
      tireFilter.Q.value = 1.35;
      tireLP = ctx.createBiquadFilter();
      tireLP.type = "lowpass";
      tireLP.frequency.value = 490;
      tireLP.Q.value = 0.7;
      tireGain = ctx.createGain();
      tireGain.gain.value = 0;
      tireSource.connect(tireFilter);
      tireFilter.connect(tireLP);
      tireLP.connect(tireGain);
      tireGain.connect(compressor);
      tireSource.start();

      initialized = true;
      nextFireTime = ctx.currentTime;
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
    currentChassisId = ENGINE_PROFILES[chassisId] ? chassisId : "fiat_linea";
    currentExhaustId = EXHAUST_PROFILES[exhaustId] ? exhaustId : "stock";
    if (!initialized || !ctx) return;

    const p = ENGINE_PROFILES[currentChassisId];
    const ex = EXHAUST_PROFILES[currentExhaustId];
    const t = ctx.currentTime;

    shaperNode.curve = saturationCurves[currentExhaustId] || saturationCurves.stock;

    subShelfFilter.frequency.setTargetAtTime(ex.subShelfHz, t, 0.04);
    subShelfFilter.gain.setTargetAtTime(ex.subShelfDb, t, 0.04);

    chamberFormant.frequency.setTargetAtTime(p.chamberHz, t, 0.04);
    chamberFormant.Q.setTargetAtTime(clampQ(p.chamberQ), t, 0.04);
    chamberFormant.gain.setTargetAtTime(p.chamberGainDb, t, 0.04);

    exhaustRaspFilter.frequency.setTargetAtTime(ex.raspHz, t, 0.04);
    exhaustRaspFilter.Q.setTargetAtTime(clampQ(ex.raspQ), t, 0.04);
    exhaustRaspFilter.gain.setTargetAtTime(ex.raspGainDb, t, 0.04);

    // Strict 24 dB/oct post-saturation low-pass ceiling per exhaust (Stok: 320 Hz, Çift Çıkış: 420 Hz, Titanyum: 500 Hz)
    const hardCeiling = Math.min(500, ex.postSatCutoffHz);
    postSatLP1.frequency.setTargetAtTime(hardCeiling, t, 0.035);
    postSatLP1.Q.setTargetAtTime(0.7, t, 0.035);
    postSatLP2.frequency.setTargetAtTime(hardCeiling, t, 0.035);
    postSatLP2.Q.setTargetAtTime(0.7, t, 0.035);
  }

  function setMuted(nextMuted) {
    muted = Boolean(nextMuted);
    try {
      window.localStorage.setItem(MUTE_STORAGE_KEY, muted ? "1" : "0");
    } catch {
      // Ignore storage errors
    }
    if (initialized && masterGain && ctx) {
      masterGain.gain.setTargetAtTime(muted ? 0 : 0.38, ctx.currentTime, 0.03);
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
    engineOutGain.gain.setTargetAtTime(0, t, 0.05);
    airflowGain.gain.setTargetAtTime(0, t, 0.05);
    fiGain.gain.setTargetAtTime(0, t, 0.05);
    nosGain.gain.setTargetAtTime(0, t, 0.05);
    tireGain.gain.setTargetAtTime(0, t, 0.05);
  }

  /**
   * Schedules a single discrete cylinder combustion impulse into the exhaust resonance chamber.
   */
  function scheduleCombustionPulse(when, profile, rpm, maxRpm, throttle, groupFactor) {
    const bufs = impulseBuffers[currentChassisId] || impulseBuffers.fiat_linea;
    const vtecActive = Boolean(profile.vtecRpm && rpm >= profile.vtecRpm && throttle && bufs.vtec);
    const chosenBuf = vtecActive ? bufs.vtec : bufs.normal;

    const src = ctx.createBufferSource();
    src.buffer = chosenBuf;

    // Warm acoustic pitch rise with RPM (clamped <= 1.55x so impulses never pitch into treble!)
    const rpmNorm = Math.max(0, Math.min(1.1, (rpm - 850) / Math.max(1000, maxRpm - 850)));
    const pitchRise =
      currentChassisId === "super_hyper"
        ? 0.86 + rpmNorm * 0.62
        : currentChassisId === "rotary_fd"
        ? 0.88 + rpmNorm * 0.58
        : currentChassisId === "muscle_v8"
        ? 0.78 + rpmNorm * 0.44
        : 0.84 + rpmNorm * 0.52;
    const microDetune = 1 + (Math.random() * 2 - 1) * 0.024;
    src.playbackRate.setValueAtTime(Math.max(0.58, Math.min(1.55, pitchRise * microDetune)), when);

    const patIdx = cylinderIndex % profile.ampPattern.length;
    const idleBlend = Math.max(0, 1 - (rpm - 900) / (profile.rotaryBrap ? 2200 : 1800));
    const patAmp = 1 + (profile.ampPattern[patIdx] - 1) * (0.38 + 0.62 * idleBlend);
    const randomVar = 1 + (Math.random() * 2 - 1) * (0.06 + profile.idleJitter * idleBlend);
    const loadAmp = throttle ? 1.0 : 0.48;
    const densityComp = 1 / Math.sqrt(Math.max(1, groupFactor * (1 + rpmNorm * 1.45)));

    const g = ctx.createGain();
    const peak = Math.min(0.95, 0.60 * patAmp * randomVar * loadAmp * densityComp * (vtecActive ? 1.16 : 1.0));
    g.gain.setValueAtTime(peak, when);

    src.connect(g);
    g.connect(combustionBus);
    src.start(when);

    // Subtle Fiat Linea Multijet/T-Jet injector mechanical click at idle/low RPM
    if (profile.injectorTick > 0 && idleBlend > 0.25 && injectorTickBuffer) {
      const tickSrc = ctx.createBufferSource();
      tickSrc.buffer = injectorTickBuffer;
      const tickGain = ctx.createGain();
      tickGain.gain.setValueAtTime(profile.injectorTick * idleBlend * 0.28, when);
      tickSrc.connect(tickGain);
      tickGain.connect(combustionBus);
      tickSrc.start(when);
    }
  }

  /**
   * Main real-time audio update driven by physics, chassis, and installed exhaust.
   */
  function updateContinuous({
    active = false,
    chassisId = "fiat_linea",
    exhaustId = "stock",
    rpm = 950,
    maxRpm = 7600,
    throttle = false,
    revLimiterActive = false,
    revLimiterCut = false,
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
      lastLimiterCut = false;
      nextFireTime = t;
      return;
    }

    if (chassisId !== currentChassisId || exhaustId !== currentExhaustId) {
      applyChassisAndExhaust(chassisId, exhaustId);
    }

    const p = ENGINE_PROFILES[currentChassisId];
    const ex = EXHAUST_PROFILES[currentExhaustId];
    const rpmClamped = Math.max(750, rpm);
    const rpmNorm = Math.max(0, Math.min(1.15, (rpmClamped - 800) / Math.max(1000, maxRpm - 800)));

    // 0. Rhythmic Ignition-Cut Rev-Limiter Pop ("Kesici Sesi": rat-tat-tat-tat)
    if (revLimiterCut && !lastLimiterCut) {
      playLimiterPop(currentExhaustId, currentChassisId);
    }
    lastLimiterCut = Boolean(revLimiterCut);

    // 1. Overrun exhaust burbles & low-passed BOV air pulse when lifting off throttle from high RPM
    if (lastThrottle && !throttle && lastRpm > 4100 && t > overrunCooldownUntil) {
      overrunCooldownUntil = t + 0.36;
      if (p.hasTurbo || turboLevel > 0) {
        playBovChirp(Math.min(1, lastRpm / maxRpm), currentChassisId, currentExhaustId);
      }
      if (ex.burbleChance > 0 && p.overrunLevel > 0.15) {
        playOverrunCrackles(p.overrunLevel * ex.burbleChance, currentExhaustId);
      }
    }
    lastThrottle = throttle;
    lastRpm = rpmClamped;

    // 2. Schedule discrete cylinder combustion impulses in a 55ms lookahead window
    if (nextFireTime < t - 0.04) {
      nextFireTime = t;
    }

    const rawFiringsPerSec = (rpmClamped / 60) * (p.cylinders * 0.5);
    const maxNodeRate = 92;
    const groupFactor = rawFiringsPerSec > maxNodeRate ? rawFiringsPerSec / maxNodeRate : 1;
    const effectiveRate = Math.max(10, rawFiringsPerSec / groupFactor);
    const baseIntervalSec = 1 / effectiveRate;

    const idleBlend = Math.max(0, 1 - (rpmClamped - 900) / (p.rotaryBrap ? 2200 : 1800));
    const lookaheadEnd = t + 0.055;
    let scheduledThisFrame = 0;

    if (revLimiterCut) {
      nextFireTime = Math.max(nextFireTime, t + 0.02);
    } else {
      while (nextFireTime < lookaheadEnd && scheduledThisFrame < 6) {
        scheduleCombustionPulse(nextFireTime, p, rpmClamped, maxRpm, throttle, groupFactor);

        const patIdx = cylinderIndex % p.firingPattern.length;
        const patternFactor = 1 + (p.firingPattern[patIdx] - 1) * (0.35 + 0.65 * idleBlend);
        const jitter = 1 + (Math.random() * 2 - 1) * p.idleJitter * idleBlend;

        nextFireTime += Math.max(0.009, baseIntervalSec * patternFactor * jitter);
        cylinderIndex++;
        scheduledThisFrame++;
      }
    }

    // 3. Dynamic Exhaust Muffler Chamber & Airflow Bed (strictly capped by exhaust postSatCutoffHz <= 500 Hz)
    const vtecOpen = p.vtecRpm && rpmClamped >= p.vtecRpm && throttle ? 75 : 0;
    const targetLP =
      ex.lpIdleHz + (ex.lpWotHz - ex.lpIdleHz) * Math.pow(rpmNorm, 0.95) * (throttle ? 1.0 : 0.55) + vtecOpen;
    mufflerLP.frequency.setTargetAtTime(Math.min(ex.postSatCutoffHz, targetLP), t, 0.035);

    const limiterDip = revLimiterCut ? 0.16 : revLimiterActive ? 1.06 : 1.0;
    const targetOutGain = p.baseGain * ex.gainComp * (throttle ? 0.90 : 0.60) * (0.76 + 0.28 * rpmNorm) * limiterDip;
    engineOutGain.gain.setTargetAtTime(targetOutGain, t, revLimiterCut ? 0.008 : 0.025);

    // Warm low-passed exhaust gas airflow bed
    airflowFilter.frequency.setTargetAtTime(110 + rpmNorm * 180, t, 0.04);
    airflowGain.gain.setTargetAtTime((throttle ? 0.14 + rpmNorm * 0.14 : 0.04) * ex.gainComp, t, 0.04);

    // 4. Forced Induction: Deep Low-Mid Air Rush (240-380 Hz wide bandpass pink noise, Q = 0.7 — ZERO whistle!)
    if (p.supercharger) {
      const scNorm = Math.max(0, Math.min(1, (rpmClamped - 950) / Math.max(1000, maxRpm - 950)));
      const scHz = Math.max(240, Math.min(380, p.fiBaseHz + (p.fiPeakHz - p.fiBaseHz) * scNorm));
      fiBandpass.frequency.setTargetAtTime(scHz, t, 0.04);
      fiGain.gain.setTargetAtTime(p.fiVol * (0.20 + 0.80 * scNorm) * (throttle ? 1.0 : 0.20), t, 0.045);
    } else if (p.hasTurbo || turboLevel > 0) {
      const boostNorm = throttle && rpmClamped > 2400 ? Math.min(1, (rpmClamped - 2400) / 4000) : 0;
      const baseVol = p.hasTurbo ? p.fiVol : 0.06;
      const upgradeBoost = Math.min(3, turboLevel) * 0.02;
      const airHz = Math.max(240, Math.min(380, p.fiBaseHz + (p.fiPeakHz - p.fiBaseHz) * boostNorm));
      fiBandpass.frequency.setTargetAtTime(airHz, t, 0.05);
      fiGain.gain.setTargetAtTime(Math.min(0.18, boostNorm * (baseVol + upgradeBoost)), t, 0.055);
    } else {
      fiGain.gain.setTargetAtTime(0, t, 0.05);
    }

    // 5. NOS Deep Whoosh / Roar (strictly <= 480 Hz)
    if (nosActive) {
      nosFilter.frequency.setTargetAtTime(260 + rpmNorm * 160, t, 0.04);
      nosGain.gain.setTargetAtTime(0.22, t, 0.04);
    } else {
      nosGain.gain.setTargetAtTime(0, t, 0.06);
    }

    // 6. Tire Scrub / Wheelspin (warm low-mid asphalt friction, strictly <= 490 Hz, Q = 1.35)
    const slipIntensity = isBurningOut ? 0.85 : wheelSpin > 0.16 ? Math.min(1, wheelSpin) : 0;
    if (slipIntensity > 0.02) {
      const winterBoost = isWinter ? 1.2 : 1.0;
      const scrubFreq = Math.min(460, (isWinter ? 400 : 350) + slipIntensity * 65 + Math.sin(t * 22) * 18);
      tireFilter.frequency.setTargetAtTime(scrubFreq, t, 0.03);
      tireGain.gain.setTargetAtTime(Math.min(0.18, slipIntensity * 0.12 * winterBoost), t, 0.035);
    } else {
      tireGain.gain.setTargetAtTime(0, t, 0.05);
    }
  }

  /**
   * Low-passed Turbo Blow-Off Valve (BOV) air flutter (< 500 Hz, Q <= 1.2 — warm "chuff-chuff-chuff", zero high-pitched hiss).
   */
  function playBovChirp(rpmRatio = 0.8, chassisId = currentChassisId, exhaustId = currentExhaustId) {
    if (!initialized || !ctx || muted || ctx.state !== "running") return;
    const p = ENGINE_PROFILES[chassisId] || ENGINE_PROFILES.fiat_linea;
    const ex = EXHAUST_PROFILES[exhaustId] || EXHAUST_PROFILES.stock;
    if (p.bovLevel <= 0.12) return;

    const t = ctx.currentTime;
    const strength = Math.max(0.35, Math.min(1.15, rpmRatio)) * p.bovLevel * ex.bovMult;

    for (let i = 0; i < 3; i++) {
      const start = t + i * 0.054;
      const dur = 0.048;
      const src = ctx.createBufferSource();
      src.buffer = pinkNoiseBuffer;

      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(430 - i * 45, start);
      bp.frequency.exponentialRampToValueAtTime(210, start + dur);
      bp.Q.value = 1.2;

      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(480, start);
      lp.Q.value = 0.7;

      const g = ctx.createGain();
      const peak = Math.min(0.20, (0.12 - i * 0.025) * strength);
      g.gain.setValueAtTime(0.001, start);
      g.gain.linearRampToValueAtTime(Math.max(0.015, peak), start + 0.007);
      g.gain.exponentialRampToValueAtTime(0.001, start + dur);

      src.connect(bp);
      bp.connect(lp);
      lp.connect(g);
      g.connect(compressor);
      src.start(start);
      src.stop(start + dur + 0.01);
    }
  }

  /**
   * Rhythmic ignition-cut rev-limiter pop ("kesici sesi": rat-tat-tat-tat), strictly low-pass filtered below 500 Hz.
   */
  function playLimiterPop(exhaustId = currentExhaustId, chassisId = currentChassisId) {
    if (!initialized || !ctx || muted || ctx.state !== "running") return;
    const ex = EXHAUST_PROFILES[exhaustId] || EXHAUST_PROFILES.stock;
    const p = ENGINE_PROFILES[chassisId] || ENGINE_PROFILES.fiat_linea;
    const t = ctx.currentTime;

    const src = ctx.createBufferSource();
    src.buffer = pinkNoiseBuffer;

    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    const centerHz =
      exhaustId === "stock"
        ? 190
        : exhaustId === "dual_pipe"
        ? Math.min(260, Math.max(140, p.chamberHz * 0.85))
        : Math.min(430, Math.max(260, p.chamberHz * 1.15));
    bp.frequency.setValueAtTime(centerHz, t);
    bp.Q.value = exhaustId === "ti_single" ? 1.35 : 1.1;

    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(Math.min(480, ex.postSatCutoffHz), t);
    lp.Q.value = 0.7;

    const g = ctx.createGain();
    const peak = Math.min(0.28, 0.22 * ex.limiterPopGain);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(Math.max(0.02, peak), t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.055);

    src.connect(bp);
    bp.connect(lp);
    lp.connect(g);
    g.connect(compressor);
    src.start(t);
    src.stop(t + 0.062);
  }

  /**
   * Deep throaty exhaust backfire pop on high-RPM shift / redline, strictly low-pass filtered below 500 Hz.
   */
  function playBackfirePop(exhaustId = currentExhaustId) {
    if (!initialized || !ctx || muted || ctx.state !== "running") return;
    const ex = EXHAUST_PROFILES[exhaustId] || EXHAUST_PROFILES.stock;
    if (ex.popGain <= 0.02) return;

    const t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = pinkNoiseBuffer;

    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    const startHz = exhaustId === "dual_pipe" ? 340 : 470;
    lp.frequency.setValueAtTime(startHz, t);
    lp.frequency.exponentialRampToValueAtTime(85, t + 0.11);
    lp.Q.value = 0.7;

    const g = ctx.createGain();
    g.gain.setValueAtTime(Math.min(0.32, 0.24 * ex.popGain), t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.12);

    src.connect(lp);
    lp.connect(g);
    g.connect(compressor);
    src.start(t);
    src.stop(t + 0.13);
  }

  /**
   * Deep exhaust overrun burbles / muffled pops on high-RPM throttle lift, strictly < 500 Hz & Q <= 1.35.
   */
  function playOverrunCrackles(intensity = 0.7, exhaustId = currentExhaustId) {
    if (!initialized || !ctx || muted || ctx.state !== "running") return;
    const ex = EXHAUST_PROFILES[exhaustId] || EXHAUST_PROFILES.stock;
    const isDual = exhaustId === "dual_pipe";
    const t = ctx.currentTime;
    const count = isDual ? 3 : 2;

    for (let i = 0; i < count; i++) {
      const start = t + 0.045 + i * (0.072 + (i % 2) * 0.028);
      const src = ctx.createBufferSource();
      src.buffer = pinkNoiseBuffer;

      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(isDual ? 170 + i * 35 : 320 + i * 45, start);
      bp.Q.value = isDual ? 1.2 : 1.35;

      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(Math.min(480, ex.postSatCutoffHz), start);
      lp.Q.value = 0.7;

      const g = ctx.createGain();
      const peak = Math.min(0.24, (0.16 - i * 0.03) * intensity);
      g.gain.setValueAtTime(0.001, start);
      g.gain.linearRampToValueAtTime(Math.max(0.015, peak), start + 0.006);
      g.gain.exponentialRampToValueAtTime(0.001, start + (isDual ? 0.08 : 0.052));

      src.connect(bp);
      bp.connect(lp);
      lp.connect(g);
      g.connect(compressor);
      src.start(start);
      src.stop(start + 0.09);
    }
  }

  function playCountdownBeep(isGreen = false) {
    if (!initialized || !ctx || muted || ctx.state !== "running") return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();

    osc.type = isGreen ? "triangle" : "sine";
    osc.frequency.setValueAtTime(isGreen ? 1046.5 : 523.25, t);
    const dur = isGreen ? 0.28 : 0.12;

    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(isGreen ? 0.24 : 0.18, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);

    osc.connect(g);
    g.connect(compressor);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  function playFoulBuzz() {
    if (!initialized || !ctx || muted || ctx.state !== "running") return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(165, t);
    osc.frequency.linearRampToValueAtTime(125, t + 0.28);

    g.gain.setValueAtTime(0.2, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.3);

    osc.connect(g);
    g.connect(compressor);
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
      g.gain.linearRampToValueAtTime(0.16, start + 0.012);
      g.gain.exponentialRampToValueAtTime(0.001, start + dur);

      osc.connect(g);
      g.connect(compressor);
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
    playLimiterPop,
    playBackfirePop,
    playOverrunCrackles,
    playCountdownBeep,
    playFoulBuzz,
    playFinishChime
  };
}
