const MUTE_STORAGE_KEY = "gece_vitesi_sound_muted_v4";

/**
 * 9 Distinct Internal-Combustion Engine Acoustic Profiles
 * Zero continuous engine oscillators — driven by discrete timed cylinder combustion impulses
 * routed through stationary exhaust manifold & muffler resonance chambers.
 */
const ENGINE_PROFILES = {
  // 1. Fiat Linea (1.4 T-Jet / 1.3 Multijet): Euro small-displacement turbo, idle injector tick, warm mid-low hum, slender turbo whistle
  fiat_linea: {
    cylinders: 4,
    firingPattern: [1.0, 0.96, 1.04, 0.98],
    ampPattern: [1.0, 0.94, 1.06, 0.95],
    thumpHz: 78,
    bodyHz: 155,
    puffHz: 460,
    decayMs: 36,
    injectorTick: 0.42, // Distinct Euro Multijet/T-Jet idle injector mechanical tick
    idleJitter: 0.04,
    chamberHz: 175,
    chamberQ: 1.8,
    chamberGainDb: 5.5,
    hasTurbo: true,
    turboBaseHz: 1650,
    turboPeakHz: 4400,
    turboVol: 0.016,
    bovLevel: 0.85,
    supercharger: false,
    vtecRpm: null,
    rotaryBrap: false,
    mechTap: 0.14,
    overrunLevel: 0.35,
    baseGain: 0.86
  },

  // 2. 90s JDM Hatchback (DOHC VTEC 4-Cyl): Dry crisp NA intake pulse + dramatic 5500 RPM VTEC cam crossover!
  jdm_hatch: {
    cylinders: 4,
    firingPattern: [1.0, 1.0, 1.0, 1.0],
    ampPattern: [1.0, 0.97, 1.02, 0.98],
    thumpHz: 86,
    bodyHz: 210,
    puffHz: 560,
    decayMs: 30,
    injectorTick: 0.06,
    idleJitter: 0.025,
    chamberHz: 320,
    chamberQ: 2.0,
    chamberGainDb: 4.5,
    hasTurbo: false,
    turboBaseHz: 1550,
    turboPeakHz: 4200,
    turboVol: 0.0,
    bovLevel: 0.2,
    supercharger: false,
    vtecRpm: 5500, // Sharp cam crossover above 5500 RPM!
    rotaryBrap: false,
    mechTap: 0.12,
    overrunLevel: 0.45,
    baseGain: 0.82
  },

  // 3. Classic E30 (80s German NA): Mechanical valvetrain/timing-chain texture, classic mid-range throaty growl
  classic_e30: {
    cylinders: 4,
    firingPattern: [1.0, 0.94, 1.06, 0.97],
    ampPattern: [1.05, 0.92, 1.04, 0.95],
    thumpHz: 74,
    bodyHz: 235,
    puffHz: 520,
    decayMs: 38,
    injectorTick: 0.14,
    idleJitter: 0.05,
    chamberHz: 385,
    chamberQ: 2.4,
    chamberGainDb: 5.5,
    hasTurbo: false,
    turboBaseHz: 1450,
    turboPeakHz: 3900,
    turboVol: 0.0,
    bovLevel: 0.15,
    supercharger: false,
    vtecRpm: null,
    rotaryBrap: false,
    mechTap: 0.34, // Classic 80s mechanical valvetrain / timing chain tint
    overrunLevel: 0.52,
    baseGain: 0.86
  },

  // 4. JDM Turbo Coupe: Deep turbo sub-mid thump + crisp multi-pulse BOV flutter (çuf-çuf-çuf)
  jdm_coupe: {
    cylinders: 4,
    firingPattern: [1.0, 0.97, 1.03, 0.98],
    ampPattern: [1.06, 0.95, 1.05, 0.94],
    thumpHz: 68,
    bodyHz: 165,
    puffHz: 480,
    decayMs: 40,
    injectorTick: 0,
    idleJitter: 0.035,
    chamberHz: 195,
    chamberQ: 2.1,
    chamberGainDb: 6.5,
    hasTurbo: true,
    turboBaseHz: 1700,
    turboPeakHz: 4800,
    turboVol: 0.022,
    bovLevel: 1.35, // Prominent BOV flutter!
    supercharger: false,
    vtecRpm: null,
    rotaryBrap: false,
    mechTap: 0.08,
    overrunLevel: 0.72,
    baseGain: 0.88
  },

  // 5. Muscle V8: Deep chest-thumping 45-105 Hz sub-bass, authentic uneven cross-plane V8 cam lope, metallic Supercharger whine!
  muscle_v8: {
    cylinders: 8,
    // Cross-plane uneven V8 bank intervals -> genuine choppy American V8 idle lope!
    firingPattern: [0.78, 1.24, 0.84, 1.16, 0.80, 1.22, 0.86, 1.10],
    ampPattern: [1.35, 0.62, 1.18, 0.72, 1.30, 0.65, 1.12, 0.76],
    thumpHz: 54,
    bodyHz: 102,
    puffHz: 340,
    decayMs: 52,
    injectorTick: 0,
    idleJitter: 0.09,
    chamberHz: 96,
    chamberQ: 1.7,
    chamberGainDb: 8.0,
    hasTurbo: false,
    turboBaseHz: 480,
    turboPeakHz: 2450,
    turboVol: 0.02, // Tasteful metallic Supercharger whine!
    bovLevel: 0.1,
    supercharger: true,
    vtecRpm: null,
    rotaryBrap: false,
    mechTap: 0.08,
    overrunLevel: 0.82,
    baseGain: 0.94
  },

  // 6. Efsane Skyline Coupe (RB26DETT Inline-6): Silky balanced 6-cyl rhythm + twin-turbo whistle
  jdm_gtr: {
    cylinders: 6,
    firingPattern: [1.0, 1.0, 1.0, 1.0, 1.0, 1.0],
    ampPattern: [1.0, 0.98, 1.02, 0.99, 1.01, 0.98],
    thumpHz: 72,
    bodyHz: 190,
    puffHz: 520,
    decayMs: 32,
    injectorTick: 0,
    idleJitter: 0.015,
    chamberHz: 270,
    chamberQ: 2.2,
    chamberGainDb: 5.5,
    hasTurbo: true,
    turboBaseHz: 1850,
    turboPeakHz: 5100,
    turboVol: 0.023,
    bovLevel: 1.25,
    supercharger: false,
    vtecRpm: null,
    rotaryBrap: false,
    mechTap: 0.06,
    overrunLevel: 0.8,
    baseGain: 0.84
  },

  // 7. Turbo Station Wagon (5-Cylinder): Iconic asymmetric 5-cylinder Autobahn warble & deep low-end growl
  euro_wagon: {
    cylinders: 5,
    // Asymmetric 5-cylinder exhaust collector pulse cadence -> classic 5-cyl warble!
    firingPattern: [0.88, 1.14, 0.92, 1.12, 0.94],
    ampPattern: [1.22, 0.80, 1.12, 0.84, 1.08],
    thumpHz: 64,
    bodyHz: 142,
    puffHz: 420,
    decayMs: 42,
    injectorTick: 0,
    idleJitter: 0.045,
    chamberHz: 155,
    chamberQ: 2.3,
    chamberGainDb: 7.0,
    hasTurbo: true,
    turboBaseHz: 1550,
    turboPeakHz: 4300,
    turboVol: 0.017,
    bovLevel: 0.9,
    supercharger: false,
    vtecRpm: null,
    rotaryBrap: false,
    mechTap: 0.08,
    overrunLevel: 0.68,
    baseGain: 0.88
  },

  // 8. Rotary Spor Coupe (13B Ported Wankel): Iconic "brap-brap-brap" ported idle -> tight high-RPM Wankel turbine hum
  rotary_fd: {
    cylinders: 4, // Effective high-rev impulse density; idle brap pattern creates authentic 13B overlap pulse
    firingPattern: [0.68, 0.72, 1.60, 1.0],
    ampPattern: [1.35, 1.15, 0.42, 0.95],
    thumpHz: 94,
    bodyHz: 280,
    puffHz: 620,
    decayMs: 26,
    injectorTick: 0,
    idleJitter: 0.06,
    chamberHz: 460,
    chamberQ: 2.6,
    chamberGainDb: 5.0,
    hasTurbo: true,
    turboBaseHz: 1950,
    turboPeakHz: 5300,
    turboVol: 0.018,
    bovLevel: 1.15,
    supercharger: false,
    vtecRpm: null,
    rotaryBrap: true,
    mechTap: 0.05,
    overrunLevel: 0.88,
    baseGain: 0.80
  },

  // 9. Ortadan Motorlu Süper Spor (Exotic V10): Dense crisp firing cadence, taut exotic growl & deep decel burbles
  super_hyper: {
    cylinders: 10,
    firingPattern: [1.0, 0.95, 1.05, 0.96, 1.04, 1.0, 0.96, 1.04, 0.97, 1.03],
    ampPattern: [1.08, 0.94, 1.06, 0.95, 1.04, 1.02, 0.96, 1.05, 0.95, 1.0],
    thumpHz: 88,
    bodyHz: 310,
    puffHz: 680,
    decayMs: 24,
    injectorTick: 0,
    idleJitter: 0.02,
    chamberHz: 510,
    chamberQ: 2.3,
    chamberGainDb: 5.5,
    hasTurbo: true,
    turboBaseHz: 2050,
    turboPeakHz: 5200,
    turboVol: 0.014,
    bovLevel: 0.8,
    supercharger: false,
    vtecRpm: null,
    rotaryBrap: false,
    mechTap: 0.1,
    overrunLevel: 1.05,
    baseGain: 0.80
  }
};

/**
 * Loudness-Equalized Exhaust Acoustic Profiles:
 * Swapping exhausts changes muffled/throaty growl resonance and texture — NOT just volume!
 */
const EXHAUST_PROFILES = {
  // Stok: Tightly muffled, smooth factory tone (~260-300 Hz low-pass cutoff, clean airflow, zero overrun pops)
  stock: {
    lpIdleHz: 250,
    lpWotHz: 305,
    subShelfDb: 1.5,
    subShelfHz: 110,
    raspHz: 420,
    raspQ: 1.4,
    raspGainDb: -4.0,
    drive: 4,
    gainComp: 1.06,
    popGain: 0.0,
    limiterPopGain: 0.24, // Subtle muted factory ignition-cut pulse
    burbleChance: 0.0,
    bovMult: 0.65
  },

  // Titanyum Tek: Crisp mid-low mechanical rasp (350-650 Hz formant), sharper bark & brief tight burbles
  ti_single: {
    lpIdleHz: 420,
    lpWotHz: 680,
    subShelfDb: 2.0,
    subShelfHz: 120,
    raspHz: 495,
    raspQ: 2.5,
    raspGainDb: 6.4,
    drive: 11,
    gainComp: 0.90,
    popGain: 0.72,
    limiterPopGain: 0.78, // Crisp metallic rat-tat-tat limiter cut
    burbleChance: 0.75,
    bovMult: 1.15
  },

  // Çift Çıkış: Deep, muffled, bass-heavy dual-chamber growl (65-210 Hz rich body + deep bassy pops)
  dual_pipe: {
    lpIdleHz: 295,
    lpWotHz: 510,
    subShelfDb: 9.0, // Rich 65-210 Hz dual-chamber low-end growl
    subShelfHz: 155,
    raspHz: 195,
    raspQ: 2.0,
    raspGainDb: 5.8,
    drive: 14,
    gainComp: 0.83, // Loudness-equalized — deeper & throatier, never louder!
    popGain: 0.95,
    limiterPopGain: 0.96, // Deep bassy throaty boom-bap-bap kesici pops!
    burbleChance: 1.0,
    bovMult: 1.18
  }
};

function makeWarmSaturationCurve(drive = 8) {
  const n = 512;
  const curve = new Float32Array(n);
  const k = Math.max(1, drive);
  for (let i = 0; i < n; i++) {
    const x = (i * 2) / n - 1;
    // Soft, symmetrical warm tube/muffler compression (no harsh odd-harmonic buzz)
    curve[i] = Math.tanh(x * (1 + k * 0.08));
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

/**
 * Generates a realistic discrete single-cylinder combustion impulse AudioBuffer:
 * - Crankcase low-frequency pressure thump (pitch drops smoothly during piston expansion)
 * - Exhaust manifold body resonance pulse
 * - Band-limited warm combustion gas puff (heavily smoothed — zero >850 Hz chainsaw harshness)
 * - Optional mechanical valvetrain/injector transient for authentic engine signatures
 */
function buildCombustionImpulseBuffer(ctx, profile, variant = "normal") {
  const sr = ctx.sampleRate;
  const durSec = Math.max(0.028, (profile.decayMs / 1000) * (variant === "vtec" ? 0.85 : 1.15));
  const len = Math.floor(sr * durSec);
  const buf = ctx.createBuffer(1, len, sr);
  const data = buf.getChannelData(0);

  const isVtec = variant === "vtec";
  const thumpStart = profile.thumpHz * (isVtec ? 1.25 : 1.35);
  const thumpEnd = profile.thumpHz * (isVtec ? 0.92 : 0.72);
  const bodyHz = profile.bodyHz * (isVtec ? 1.38 : 1.0);
  const puffCutoff = Math.min(760, profile.puffHz * (isVtec ? 1.28 : 1.0));

  // Simple 1-pole low-pass state for smooth warm combustion gas noise
  const alpha = Math.min(0.85, (2 * Math.PI * puffCutoff) / (sr + 2 * Math.PI * puffCutoff));
  let lpState = 0;
  let lpState2 = 0;
  let phaseThump = 0;
  let phaseBody = 0;
  let phaseMech = 0;

  for (let i = 0; i < len; i++) {
    const t = i / sr;
    const norm = i / len;

    // Smooth fast combustion attack (2ms) + exponential expansion decay
    const attack = Math.min(1, t / 0.0022);
    const envThump = attack * Math.exp(-norm * 4.4);
    const envBody = attack * Math.exp(-norm * 5.6);
    const envPuff = Math.min(1, t / 0.0012) * Math.exp(-norm * 6.8);

    // Expanding cylinder pitch drop (real pressure wave behavior!)
    const curThumpHz = thumpEnd + (thumpStart - thumpEnd) * Math.exp(-norm * 5.0);
    phaseThump += (2 * Math.PI * curThumpHz) / sr;
    phaseBody += (2 * Math.PI * bodyHz) / sr;

    const subThump = Math.sin(phaseThump) * envThump * 0.72;
    const bodyRing = Math.sin(phaseBody + 0.35 * Math.sin(phaseThump)) * envBody * (isVtec ? 0.44 : 0.34);

    // Double-filtered warm combustion gas transient (zero shrill hiss)
    const rawN = Math.random() * 2 - 1;
    lpState += alpha * (rawN - lpState);
    lpState2 += alpha * (lpState - lpState2);
    const gasPuff = lpState2 * envPuff * (isVtec ? 0.62 : 0.46);

    // Subtle mechanical valvetrain / timing-chain / injector character
    let mech = 0;
    if (profile.mechTap > 0) {
      phaseMech += (2 * Math.PI * (isVtec ? 620 : 480)) / sr;
      mech = Math.sin(phaseMech) * Math.exp(-t / 0.0045) * profile.mechTap * 0.22;
    }

    let sample = subThump + bodyRing + gasPuff + mech;
    // Soft saturation per impulse so transients feel punchy and rounded
    data[i] = Math.tanh(sample * 1.15) * 0.75;
  }

  return buf;
}

/**
 * Generates a subtle discrete diesel/T-Jet injector click buffer for Fiat Linea idle authenticity.
 */
function buildInjectorTickBuffer(ctx) {
  const sr = ctx.sampleRate;
  const len = Math.floor(sr * 0.009);
  const buf = ctx.createBuffer(1, len, sr);
  const data = buf.getChannelData(0);
  let lp = 0;
  for (let i = 0; i < len; i++) {
    const t = i / sr;
    const env = Math.min(1, t / 0.0005) * Math.exp(-t / 0.0018);
    const click = Math.sin(2 * Math.PI * 640 * t) * 0.55 + Math.sin(2 * Math.PI * 410 * t) * 0.45;
    lp += 0.25 * (click - lp);
    data[i] = lp * env * 0.45;
  }
  return buf;
}

export function createSoundEngine() {
  let ctx = null;
  let compressor = null;
  let masterGain = null;
  let whiteNoiseBuffer = null;
  let pinkNoiseBuffer = null;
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

  // Stationary exhaust acoustic chamber nodes (zero continuous engine oscillators!)
  let combustionBus = null;
  let shaperNode = null;
  let subShelfFilter = null;
  let chamberFormant = null;
  let exhaustRaspFilter = null;
  let mufflerLP = null;
  let antiBuzzLP = null;
  let engineOutGain = null;

  // Subtle exhaust airflow breath (pink noise through muffler, strictly low-pass)
  let airflowSrc = null;
  let airflowFilter = null;
  let airflowGain = null;

  // Forced induction (Turbo spool whistle OR Supercharger whine)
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

      // Warm, balanced master bus — significantly lower, comfortable, non-fatiguing volume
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

      whiteNoiseBuffer = createNoiseBuffer(ctx, 2.0, false);
      pinkNoiseBuffer = createNoiseBuffer(ctx, 2.5, true);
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

      // === 1. STATIONARY EXHAUST RESONANCE CHAMBER ===
      combustionBus = ctx.createGain();
      combustionBus.gain.value = 1.0;

      shaperNode = ctx.createWaveShaper();
      shaperNode.curve = saturationCurves.stock;
      shaperNode.oversample = "2x";

      // Low-frequency muffler sub-chamber shelf (gives Dual Pipe its deep throaty growl!)
      subShelfFilter = ctx.createBiquadFilter();
      subShelfFilter.type = "lowshelf";
      subShelfFilter.frequency.value = 140;
      subShelfFilter.gain.value = 2.0;

      // Per-engine exhaust manifold resonance formant
      chamberFormant = ctx.createBiquadFilter();
      chamberFormant.type = "peaking";
      chamberFormant.frequency.value = 180;
      chamberFormant.Q.value = 2.0;
      chamberFormant.gain.value = 5.0;

      // Per-exhaust rasp / canister resonance (Titanium mid-low rasp vs Dual Pipe deep chamber)
      exhaustRaspFilter = ctx.createBiquadFilter();
      exhaustRaspFilter.type = "peaking";
      exhaustRaspFilter.frequency.value = 460;
      exhaustRaspFilter.Q.value = 2.0;
      exhaustRaspFilter.gain.value = 0;

      // Dynamic muffler low-pass cutoff (opens smoothly with throttle load)
      mufflerLP = ctx.createBiquadFilter();
      mufflerLP.type = "lowpass";
      mufflerLP.frequency.value = 320;
      mufflerLP.Q.value = 1.1;

      // Strict anti-buzz steep roll-off (eliminates harsh >850 Hz chainsaw frequencies!)
      antiBuzzLP = ctx.createBiquadFilter();
      antiBuzzLP.type = "lowpass";
      antiBuzzLP.frequency.value = 840;
      antiBuzzLP.Q.value = 0.7;

      engineOutGain = ctx.createGain();
      engineOutGain.gain.value = 0;

      combustionBus.connect(shaperNode);
      shaperNode.connect(subShelfFilter);
      subShelfFilter.connect(chamberFormant);
      chamberFormant.connect(exhaustRaspFilter);
      exhaustRaspFilter.connect(mufflerLP);
      mufflerLP.connect(antiBuzzLP);
      antiBuzzLP.connect(engineOutGain);
      engineOutGain.connect(compressor);

      // Subtle low-passed exhaust gas airflow bed (adds warm breathing weight under impulses)
      airflowSrc = ctx.createBufferSource();
      airflowSrc.buffer = pinkNoiseBuffer;
      airflowSrc.loop = true;
      airflowFilter = ctx.createBiquadFilter();
      airflowFilter.type = "bandpass";
      airflowFilter.frequency.value = 140;
      airflowFilter.Q.value = 1.2;
      airflowGain = ctx.createGain();
      airflowGain.gain.value = 0;
      airflowSrc.connect(airflowFilter);
      airflowFilter.connect(airflowGain);
      airflowGain.connect(combustionBus);
      airflowSrc.start();

      // === 2. FORCED INDUCTION (TURBO WHISTLE OR SUPERCHARGER WHINE) ===
      fiOsc = ctx.createOscillator();
      fiOsc.type = "sine";
      fiOsc.frequency.value = 1600;
      fiFilter = ctx.createBiquadFilter();
      fiFilter.type = "bandpass";
      fiFilter.frequency.value = 1800;
      fiFilter.Q.value = 3.2;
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
      nosFilter.frequency.value = 680;
      nosFilter.Q.value = 0.9;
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
      tireFilter.frequency.value = 980;
      tireFilter.Q.value = 5.2;
      tireGain = ctx.createGain();
      tireGain.gain.value = 0;
      tireSource.connect(tireFilter);
      tireFilter.connect(tireGain);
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
    fiOsc.type = p.supercharger ? "triangle" : "sine";

    subShelfFilter.frequency.setTargetAtTime(ex.subShelfHz, t, 0.04);
    subShelfFilter.gain.setTargetAtTime(ex.subShelfDb, t, 0.04);

    chamberFormant.frequency.setTargetAtTime(p.chamberHz, t, 0.04);
    chamberFormant.Q.setTargetAtTime(p.chamberQ, t, 0.04);
    chamberFormant.gain.setTargetAtTime(p.chamberGainDb, t, 0.04);

    exhaustRaspFilter.frequency.setTargetAtTime(ex.raspHz, t, 0.04);
    exhaustRaspFilter.Q.setTargetAtTime(ex.raspQ, t, 0.04);
    exhaustRaspFilter.gain.setTargetAtTime(ex.raspGainDb, t, 0.04);

    // Keep upper anti-buzz cap tailored cleanly (slightly higher for exotic/VTEC/rotary, strictly warm)
    const antiBuzzHz =
      currentExhaustId === "stock"
        ? 480
        : currentExhaustId === "dual_pipe"
        ? 680
        : currentChassisId === "super_hyper" || currentChassisId === "rotary_fd"
        ? 920
        : 820;
    antiBuzzLP.frequency.setTargetAtTime(antiBuzzHz, t, 0.04);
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

    // Gentle acoustic pitch rise with RPM (realistic cylinder gas velocity — never chipmunk!)
    const rpmNorm = Math.max(0, Math.min(1.15, (rpm - 850) / Math.max(1000, maxRpm - 850)));
    const pitchRise =
      currentChassisId === "super_hyper"
        ? 0.88 + rpmNorm * 0.85
        : currentChassisId === "rotary_fd"
        ? 0.9 + rpmNorm * 0.82
        : currentChassisId === "muscle_v8"
        ? 0.78 + rpmNorm * 0.56
        : 0.84 + rpmNorm * 0.66;
    const microDetune = 1 + (Math.random() * 2 - 1) * 0.025;
    src.playbackRate.setValueAtTime(Math.max(0.55, Math.min(2.1, pitchRise * microDetune)), when);

    // Per-cylinder firing amplitude pattern (creates real V8 chop, 5-cyl warble, rotary brap!)
    const patIdx = cylinderIndex % profile.ampPattern.length;
    const idleBlend = Math.max(0, 1 - (rpm - 900) / (profile.rotaryBrap ? 2200 : 1800));
    const patAmp = 1 + (profile.ampPattern[patIdx] - 1) * (0.38 + 0.62 * idleBlend);
    const randomVar = 1 + (Math.random() * 2 - 1) * (0.06 + profile.idleJitter * idleBlend);
    const loadAmp = throttle ? 1.0 : 0.48;
    // Scale down smoothly when dense high-RPM firings overlap so perceived loudness stays balanced
    const densityComp = 1 / Math.sqrt(Math.max(1, groupFactor * (1 + rpmNorm * 1.45)));

    const g = ctx.createGain();
    const peak = Math.min(0.95, 0.58 * patAmp * randomVar * loadAmp * densityComp * (vtecActive ? 1.18 : 1.0));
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

    // 1. Overrun exhaust burbles & BOV flutter when lifting off throttle from high RPM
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
    // During ignition-cut half-cycle of rev-limiter bounce, combustion firing literally pauses!
    if (nextFireTime < t - 0.04) {
      nextFireTime = t;
    }

    // 4-stroke firing rate = (RPM / 60) * (cylinders / 2)
    let rawFiringsPerSec = (rpmClamped / 60) * (p.cylinders * 0.5);
    const maxNodeRate = 92;
    const groupFactor = rawFiringsPerSec > maxNodeRate ? rawFiringsPerSec / maxNodeRate : 1;
    const effectiveRate = Math.max(10, rawFiringsPerSec / groupFactor);
    const baseIntervalSec = 1 / effectiveRate;

    const idleBlend = Math.max(0, 1 - (rpmClamped - 900) / (p.rotaryBrap ? 2200 : 1800));
    const lookaheadEnd = t + 0.055;
    let scheduledThisFrame = 0;

    if (revLimiterCut) {
      // Advance clock cleanly through the ignition-cut gap without firing cylinders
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

    // 3. Dynamic Exhaust Muffler Chamber & Airflow Bed
    const vtecOpen = p.vtecRpm && rpmClamped >= p.vtecRpm && throttle ? 190 : 0;
    const targetLP =
      ex.lpIdleHz + (ex.lpWotHz - ex.lpIdleHz) * Math.pow(rpmNorm, 0.95) * (throttle ? 1.0 : 0.55) + vtecOpen;
    mufflerLP.frequency.setTargetAtTime(Math.min(820, targetLP), t, 0.035);

    // Quick gain dip during ignition cut makes the rat-tat-tat bounce ultra crisp & authentic!
    const limiterDip = revLimiterCut ? 0.16 : revLimiterActive ? 1.06 : 1.0;
    const targetOutGain = p.baseGain * ex.gainComp * (throttle ? 0.88 : 0.58) * (0.76 + 0.28 * rpmNorm) * limiterDip;
    engineOutGain.gain.setTargetAtTime(targetOutGain, t, revLimiterCut ? 0.008 : 0.025);

    // Warm low-passed exhaust gas airflow bed
    airflowFilter.frequency.setTargetAtTime(110 + rpmNorm * 240, t, 0.04);
    airflowGain.gain.setTargetAtTime((throttle ? 0.14 + rpmNorm * 0.14 : 0.04) * ex.gainComp, t, 0.04);

    // 4. Forced Induction: Supercharger Whine (muscle_v8) OR Turbo Spool Whistle
    if (p.supercharger) {
      const scNorm = Math.max(0, Math.min(1, (rpmClamped - 950) / Math.max(1000, maxRpm - 950)));
      const scHz = p.turboBaseHz + (p.turboPeakHz - p.turboBaseHz) * scNorm;
      fiOsc.frequency.setTargetAtTime(scHz, t, 0.025);
      fiFilter.frequency.setTargetAtTime(scHz, t, 0.03);
      fiGain.gain.setTargetAtTime(p.turboVol * (0.22 + 0.78 * scNorm) * (throttle ? 1.0 : 0.25), t, 0.035);
    } else if (p.hasTurbo || turboLevel > 0) {
      const boostNorm = throttle && rpmClamped > 2400 ? Math.min(1, (rpmClamped - 2400) / 4000) : 0;
      const baseTurbo = p.hasTurbo ? p.turboVol : 0.008;
      const upgradeBoost = Math.min(3, turboLevel) * 0.005;
      const tHz = p.turboBaseHz + (p.turboPeakHz - p.turboBaseHz) * boostNorm;
      fiOsc.frequency.setTargetAtTime(tHz, t, 0.045);
      fiFilter.frequency.setTargetAtTime(tHz, t, 0.045);
      fiGain.gain.setTargetAtTime(boostNorm * (baseTurbo + upgradeBoost), t, 0.05);
    } else {
      fiGain.gain.setTargetAtTime(0, t, 0.05);
    }

    // 5. NOS Whoosh / Deep Roar
    if (nosActive) {
      nosFilter.frequency.setTargetAtTime(620 + rpmNorm * 680, t, 0.04);
      nosGain.gain.setTargetAtTime(0.24, t, 0.04);
    } else {
      nosGain.gain.setTargetAtTime(0, t, 0.06);
    }

    // 6. Tire Screech / Wheelspin (pronounced on cold 15°C winter asphalt)
    const slipIntensity = isBurningOut ? 0.85 : wheelSpin > 0.16 ? Math.min(1, wheelSpin) : 0;
    if (slipIntensity > 0.02) {
      const winterBoost = isWinter ? 1.25 : 1.0;
      const screechFreq = (isWinter ? 1160 : 940) + slipIntensity * 260 + Math.sin(t * 24) * 42;
      tireFilter.frequency.setTargetAtTime(screechFreq, t, 0.03);
      tireGain.gain.setTargetAtTime(Math.min(0.18, slipIntensity * 0.12 * winterBoost), t, 0.035);
    } else {
      tireGain.gain.setTargetAtTime(0, t, 0.05);
    }
  }

  /**
   * Turbo blow-off valve (BOV) multi-pulse flutter ("çuf-çuf-çuf") on upshifts & throttle lift.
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
      src.buffer = whiteNoiseBuffer;

      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(2800 - i * 400, start);
      bp.frequency.exponentialRampToValueAtTime(1150, start + dur);
      bp.Q.value = 4.2;

      const g = ctx.createGain();
      const peak = Math.min(0.18, (0.10 - i * 0.024) * strength);
      g.gain.setValueAtTime(0.001, start);
      g.gain.linearRampToValueAtTime(Math.max(0.015, peak), start + 0.007);
      g.gain.exponentialRampToValueAtTime(0.001, start + dur);

      src.connect(bp);
      bp.connect(g);
      g.connect(compressor);
      src.start(start);
      src.stop(start + dur + 0.01);
    }
  }

  /**
   * Rhythmic ignition-cut rev-limiter pop ("kesici sesi": rat-tat-tat-tat).
   * Tuned per exhaust: muted thup on Stock, crisp mechanical pop on Titanium, deep throaty bass pop on Dual Pipe.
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
        ? 210
        : exhaustId === "dual_pipe"
        ? Math.max(150, p.chamberHz * 0.95)
        : Math.min(620, Math.max(320, p.chamberHz * 1.45));
    bp.frequency.setValueAtTime(centerHz, t);
    bp.Q.value = exhaustId === "ti_single" ? 2.2 : 1.3;

    const g = ctx.createGain();
    const peak = Math.min(0.26, 0.2 * ex.limiterPopGain);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(Math.max(0.02, peak), t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.055);

    src.connect(bp);
    bp.connect(g);
    g.connect(compressor);
    src.start(t);
    src.stop(t + 0.062);
  }

  /**
   * Deep throaty exhaust backfire pop on high-RPM shift / redline (muffled bass thump on Dual Pipe, crisp on Titanium, silent on Stock).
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
    const startHz = exhaustId === "dual_pipe" ? 360 : 620;
    lp.frequency.setValueAtTime(startHz, t);
    lp.frequency.exponentialRampToValueAtTime(85, t + 0.11);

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
   * Deep exhaust overrun burbles / muffled pops on high-RPM throttle lift.
   */
  function playOverrunCrackles(intensity = 0.7, exhaustId = currentExhaustId) {
    if (!initialized || !ctx || muted || ctx.state !== "running") return;
    const isDual = exhaustId === "dual_pipe";
    const t = ctx.currentTime;
    const count = isDual ? 3 : 2;

    for (let i = 0; i < count; i++) {
      const start = t + 0.045 + i * (0.072 + (i % 2) * 0.028);
      const src = ctx.createBufferSource();
      src.buffer = pinkNoiseBuffer;

      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      // Deep throaty bass burble for Dual Pipe (160-280 Hz); tighter mid-low burble for Titanium (380-540 Hz)
      bp.frequency.setValueAtTime(isDual ? 190 + i * 45 : 420 + i * 75, start);
      bp.Q.value = isDual ? 1.4 : 2.1;

      const g = ctx.createGain();
      const peak = Math.min(0.24, (0.16 - i * 0.03) * intensity);
      g.gain.setValueAtTime(0.001, start);
      g.gain.linearRampToValueAtTime(Math.max(0.015, peak), start + 0.006);
      g.gain.exponentialRampToValueAtTime(0.001, start + (isDual ? 0.08 : 0.052));

      src.connect(bp);
      bp.connect(g);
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
