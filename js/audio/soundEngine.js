const MUTE_STORAGE_KEY = "gece_vitesi_sound_muted_v4";

/**
 * 9 Bespoke Internal-Combustion Engine Acoustic Models
 * - Zero continuous oscillators (purely discrete pre-baked cylinder combustion impulses + low-mid noise air rush)
 * - Every BiquadFilterNode strictly capped at Q <= 1.5
 * - Strict 2-stage cascaded 24 dB/oct post-saturation low-pass ceiling (Stok: 320 Hz, Çift Çıkış: 420 Hz, Titanyum: 500 Hz)
 */
const ENGINE_PROFILES = {
  // 1. Fiat Linea (1.4 T-Jet / 1.3 Multijet): Compact 4-cyl Euro turbo, 140-220 Hz idle injector clatter, warm thrum, soft boost rush, single-pulse BOV
  fiat_linea: {
    impulseModel: "euro_diesel_tjet",
    cylinders: 4,
    firingPattern: [1.0, 0.96, 1.04, 0.98],
    ampPattern: [1.02, 0.94, 1.06, 0.95],
    patternPersist: 0.35,
    thumpHz: 74,
    bodyHz: 148,
    puffHz: 340,
    decayMs: 36,
    injectorTick: 0.52, // 140-220 Hz low-mid mechanical Euro injector clatter at idle
    idleJitter: 0.04,
    idleHuntHz: 0,
    idleHuntDepth: 0,
    chamberHz: 175,
    chamberQ: 1.25,
    chamberGainDb: 5.2,
    chamber2Hz: 265,
    chamber2Q: 1.1,
    chamber2GainDb: 2.2,
    hasTurbo: true,
    fiBaseHz: 240,
    fiPeakHz: 360,
    fiVol: 0.085,
    bovLevel: 0.85,
    bovPulses: 1, // Soft single-pulse Euro BOV puff
    supercharger: false,
    vtecRpm: null,
    vtecChamberHz: null,
    rotaryBrap: false,
    mechTap: 0.16,
    limiterPopHz: 230,
    overrunLevel: 0.32,
    overrunCount: 2,
    overrunSpacingSec: 0.085,
    baseGain: 0.92
  },

  // 2. 90s JDM Hatchback (DOHC VTEC 4-Cyl): Snappy NA 4-cyl bark + crisp 5500 RPM VTEC cam crossover (260 -> 440 Hz) + 14 Hz kesici
  jdm_hatch: {
    impulseModel: "vtec_na",
    cylinders: 4,
    firingPattern: [1.0, 1.0, 1.0, 1.0],
    ampPattern: [1.0, 0.97, 1.03, 0.98],
    patternPersist: 0.25,
    thumpHz: 86,
    bodyHz: 195,
    puffHz: 420,
    decayMs: 25, // Tight, snappy attack
    injectorTick: 0.05,
    idleJitter: 0.02,
    idleHuntHz: 0,
    idleHuntDepth: 0,
    chamberHz: 260, // Shifts dynamically 260 Hz -> 440 Hz above 5500 RPM VTEC crossover!
    chamberQ: 1.35,
    chamberGainDb: 5.0,
    chamber2Hz: 340,
    chamber2Q: 1.15,
    chamber2GainDb: 2.5,
    hasTurbo: false,
    fiBaseHz: 240,
    fiPeakHz: 350,
    fiVol: 0.0,
    bovLevel: 0.0,
    bovPulses: 0,
    supercharger: false,
    vtecRpm: 5500,
    vtecChamberHz: 440,
    rotaryBrap: false,
    mechTap: 0.14,
    limiterPopHz: 375,
    overrunLevel: 0.48,
    overrunCount: 2,
    overrunSpacingSec: 0.068,
    baseGain: 0.88
  },

  // 3. Classic E30 (80s German NA): Warm mechanical valvetrain pulse, 210-380 Hz dual-peak formant, mild carb/early-EFI idle hunt, deep NA induction
  classic_e30: {
    impulseModel: "german_na_mech",
    cylinders: 4,
    firingPattern: [1.0, 0.94, 1.06, 0.96],
    ampPattern: [1.08, 0.91, 1.05, 0.93],
    patternPersist: 0.42,
    thumpHz: 72,
    bodyHz: 215,
    puffHz: 390,
    decayMs: 38,
    injectorTick: 0.14,
    idleJitter: 0.06,
    idleHuntHz: 1.35, // Mild classic carb / early-EFI idle hunt
    idleHuntDepth: 0.065,
    chamberHz: 210, // Dual-peak German NA manifold formant (210 Hz + 380 Hz)
    chamberQ: 1.35,
    chamberGainDb: 5.4,
    chamber2Hz: 380,
    chamber2Q: 1.3,
    chamber2GainDb: 4.4,
    hasTurbo: false,
    fiBaseHz: 230,
    fiPeakHz: 330,
    fiVol: 0.0,
    bovLevel: 0.0, // Pure NA (no turbo/BOV)
    bovPulses: 0,
    supercharger: false,
    vtecRpm: null,
    vtecChamberHz: null,
    rotaryBrap: false,
    mechTap: 0.36, // Warm mechanical valvetrain / timing-chain character
    limiterPopHz: 295,
    overrunLevel: 0.56,
    overrunCount: 2,
    overrunSpacingSec: 0.082,
    baseGain: 0.90
  },

  // 4. JDM Turbo Coupe: Heavy turbocharged 70-150 Hz low-end thump + deep rushing air spool + signature 3-flutter BOV (çuf-çuf-çuf)
  jdm_coupe: {
    impulseModel: "jdm_turbo_deep",
    cylinders: 4,
    firingPattern: [1.0, 0.97, 1.03, 0.98],
    ampPattern: [1.08, 0.94, 1.06, 0.93],
    patternPersist: 0.35,
    thumpHz: 70,
    bodyHz: 145,
    puffHz: 375,
    decayMs: 42,
    injectorTick: 0,
    idleJitter: 0.035,
    idleHuntHz: 0,
    idleHuntDepth: 0,
    chamberHz: 138, // Heavy 70-150 Hz low-end turbo thump
    chamberQ: 1.35,
    chamberGainDb: 6.4,
    chamber2Hz: 265,
    chamber2Q: 1.15,
    chamber2GainDb: 3.0,
    hasTurbo: true,
    fiBaseHz: 235,
    fiPeakHz: 375,
    fiVol: 0.135,
    bovLevel: 1.45,
    bovPulses: 3, // Signature 3-flutter çuf-çuf-çuf
    supercharger: false,
    vtecRpm: null,
    vtecChamberHz: null,
    rotaryBrap: false,
    mechTap: 0.08,
    limiterPopHz: 245,
    overrunLevel: 0.76,
    overrunCount: 3,
    overrunSpacingSec: 0.072,
    baseGain: 0.92
  },

  // 5. Muscle V8: Cross-plane uneven firing intervals -> heavy "glug-glug-glug" idle, 52-95 Hz sub-bass thump, deep low-mid blower rush
  muscle_v8: {
    impulseModel: "crossplane_v8",
    cylinders: 8,
    firingPattern: [0.82, 1.18, 0.88, 1.12, 0.80, 1.20, 0.86, 1.14],
    ampPattern: [1.42, 0.54, 1.26, 0.64, 1.38, 0.58, 1.20, 0.68],
    patternPersist: 0.55,
    thumpHz: 54, // Chest-thumping 52-95 Hz sub-bass pulse
    bodyHz: 94,
    puffHz: 290,
    decayMs: 56,
    injectorTick: 0,
    idleJitter: 0.085,
    idleHuntHz: 0.9,
    idleHuntDepth: 0.05,
    chamberHz: 88,
    chamberQ: 1.3,
    chamberGainDb: 7.8,
    chamber2Hz: 168,
    chamber2Q: 1.2,
    chamber2GainDb: 4.0,
    hasTurbo: false,
    fiBaseHz: 220, // Deep low-mid supercharger blower rush (zero high-pitched whine)
    fiPeakHz: 350,
    fiVol: 0.125,
    bovLevel: 0.0,
    bovPulses: 0,
    supercharger: true,
    vtecRpm: null,
    vtecChamberHz: null,
    rotaryBrap: false,
    mechTap: 0.06,
    limiterPopHz: 155, // Deep cannon-like V8 limiter pops
    overrunLevel: 0.88,
    overrunCount: 3,
    overrunSpacingSec: 0.09,
    baseGain: 0.96
  },

  // 6. Efsane Skyline Coupe (RB26DETT Twin-Turbo Inline-6): Smooth 1.5x denser 6-cyl cadence, melodic 190-410 Hz growl, twin-turbo air surge
  jdm_gtr: {
    impulseModel: "rb26_i6",
    cylinders: 6,
    firingPattern: [1.0, 1.0, 1.0, 1.0, 1.0, 1.0],
    ampPattern: [1.0, 0.98, 1.02, 0.99, 1.01, 0.98],
    patternPersist: 0.15,
    thumpHz: 72,
    bodyHz: 192,
    puffHz: 405,
    decayMs: 31,
    injectorTick: 0,
    idleJitter: 0.012, // Silky balanced inline-6
    idleHuntHz: 0,
    idleHuntDepth: 0,
    chamberHz: 215, // Balanced melodic 190-410 Hz inline-6 growl
    chamberQ: 1.35,
    chamberGainDb: 5.5,
    chamber2Hz: 390,
    chamber2Q: 1.25,
    chamber2GainDb: 4.0,
    hasTurbo: true,
    fiBaseHz: 250,
    fiPeakHz: 380,
    fiVol: 0.13,
    bovLevel: 1.25,
    bovPulses: 2,
    supercharger: false,
    vtecRpm: null,
    vtecChamberHz: null,
    rotaryBrap: false,
    mechTap: 0.05,
    limiterPopHz: 310,
    overrunLevel: 0.82,
    overrunCount: 3,
    overrunSpacingSec: 0.068,
    baseGain: 0.88
  },

  // 7. Turbo Station Wagon (2.5L 5-Cyl Turbo): Asymmetric 5-cyl firing cadence -> unmistakable warble & deep Autobahn rumble
  euro_wagon: {
    impulseModel: "five_cyl_warble",
    cylinders: 5,
    firingPattern: [0.84, 1.16, 0.88, 1.14, 0.98],
    ampPattern: [1.34, 0.70, 1.20, 0.74, 1.12],
    patternPersist: 0.62, // Keeps signature 5-cyl off-beat warble audible through mid-range!
    thumpHz: 62,
    bodyHz: 138,
    puffHz: 350,
    decayMs: 43,
    injectorTick: 0,
    idleJitter: 0.04,
    idleHuntHz: 0,
    idleHuntDepth: 0,
    chamberHz: 152,
    chamberQ: 1.4,
    chamberGainDb: 6.8,
    chamber2Hz: 295,
    chamber2Q: 1.25,
    chamber2GainDb: 3.8,
    hasTurbo: true,
    fiBaseHz: 245,
    fiPeakHz: 365,
    fiVol: 0.11,
    bovLevel: 0.95,
    bovPulses: 2,
    supercharger: false,
    vtecRpm: null,
    vtecChamberHz: null,
    rotaryBrap: false,
    mechTap: 0.08,
    limiterPopHz: 225,
    overrunLevel: 0.72,
    overrunCount: 3,
    overrunSpacingSec: 0.078,
    baseGain: 0.92
  },

  // 8. Rotary Spor Coupe (13B Ported Wankel): Pistonless triangle-like pulse (no heavy crankcase thud), "brap-brap-brap" idle, rapid <500 Hz hum
  rotary_fd: {
    impulseModel: "wankel_rotary",
    cylinders: 4,
    firingPattern: [0.62, 0.66, 1.72, 1.0],
    ampPattern: [1.45, 1.24, 0.30, 0.98],
    patternPersist: 0.22,
    thumpHz: 118, // Lighter rotor chamber pulse — zero heavy piston crankcase thud
    bodyHz: 248,
    puffHz: 430,
    decayMs: 24,
    injectorTick: 0,
    idleJitter: 0.055,
    idleHuntHz: 0,
    idleHuntDepth: 0,
    chamberHz: 340,
    chamberQ: 1.45,
    chamberGainDb: 5.2,
    chamber2Hz: 455,
    chamber2Q: 1.2,
    chamber2GainDb: 3.4,
    hasTurbo: true,
    fiBaseHz: 260,
    fiPeakHz: 380,
    fiVol: 0.105,
    bovLevel: 1.18,
    bovPulses: 2,
    supercharger: false,
    vtecRpm: null,
    vtecChamberHz: null,
    rotaryBrap: true,
    mechTap: 0.04,
    limiterPopHz: 390,
    overrunLevel: 0.90,
    overrunCount: 4,
    overrunSpacingSec: 0.056,
    baseGain: 0.85
  },

  // 9. Ortadan Motorlu Süper Spor (Exotic V10): Ultra-fast 2.5x denser 10-cyl cadence, 320-490 Hz exotic manifold, rapid-fire overrun crackles
  super_hyper: {
    impulseModel: "exotic_v10",
    cylinders: 10,
    firingPattern: [1.0, 0.95, 1.05, 0.96, 1.04, 1.0, 0.96, 1.04, 0.97, 1.03],
    ampPattern: [1.10, 0.92, 1.07, 0.94, 1.05, 1.02, 0.95, 1.06, 0.94, 1.01],
    patternPersist: 0.30,
    thumpHz: 94,
    bodyHz: 272,
    puffHz: 450,
    decayMs: 20, // Razor-sharp exotic throttle transients
    injectorTick: 0,
    idleJitter: 0.018,
    idleHuntHz: 0,
    idleHuntDepth: 0,
    chamberHz: 335, // 320-490 Hz exotic V10 manifold resonance
    chamberQ: 1.4,
    chamberGainDb: 5.4,
    chamber2Hz: 475,
    chamber2Q: 1.3,
    chamber2GainDb: 4.5,
    hasTurbo: true,
    fiBaseHz: 260,
    fiPeakHz: 380,
    fiVol: 0.095,
    bovLevel: 0.85,
    bovPulses: 2,
    supercharger: false,
    vtecRpm: null,
    vtecChamberHz: null,
    rotaryBrap: false,
    mechTap: 0.12,
    limiterPopHz: 420,
    overrunLevel: 1.12,
    overrunCount: 5, // Rapid-fire exotic decel overrun crackles
    overrunSpacingSec: 0.048,
    baseGain: 0.84
  }
};

/**
 * Loudness-Equalized Exhaust Acoustic Profiles with Strict 24 dB/oct Post-Saturation Low-Pass Ceilings:
 * - Stok:         320 Hz hard cutoff (Q = 0.7) — dark, muffled factory tone
 * - Titanyum Tek: 500 Hz hard cutoff (Q = 0.7) — throaty mid-low growl, zero treble whine
 * - Çift Çıkış:   420 Hz hard cutoff (Q = 0.7) + heavy 75-200 Hz sub-bass body — deep, bassy, muffled roar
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
    limiterPopGain: 0.26,
    burbleChance: 0.0,
    bovMult: 0.65
  },

  ti_single: {
    lpIdleHz: 345,
    lpWotHz: 500,
    postSatCutoffHz: 500,
    subShelfDb: 2.5,
    subShelfHz: 125,
    raspHz: 410,
    raspQ: 1.4,
    raspGainDb: 5.2,
    drive: 10,
    gainComp: 0.92,
    popGain: 0.76,
    limiterPopGain: 0.82,
    burbleChance: 0.80,
    bovMult: 1.12
  },

  dual_pipe: {
    lpIdleHz: 265,
    lpWotHz: 420,
    postSatCutoffHz: 420,
    subShelfDb: 9.4, // Heavy 75-200 Hz dual-chamber sub-bass body
    subShelfHz: 165,
    raspHz: 175,
    raspQ: 1.35,
    raspGainDb: 5.6,
    drive: 13,
    gainComp: 0.85,
    popGain: 0.96,
    limiterPopGain: 0.98,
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

function softTriangle(phase) {
  return (2 / Math.PI) * Math.asin(Math.sin(phase));
}

/**
 * Generates a bespoke per-car discrete combustion impulse AudioBuffer tailored to each engine's physical architecture.
 */
function buildCombustionImpulseBuffer(ctx, profile, variant = "normal") {
  const sr = ctx.sampleRate;
  const isVtec = variant === "vtec";
  const durSec = Math.max(0.022, (profile.decayMs / 1000) * (isVtec ? 0.84 : 1.14));
  const len = Math.floor(sr * durSec);
  const buf = ctx.createBuffer(1, len, sr);
  const data = buf.getChannelData(0);

  const model = profile.impulseModel || "euro_diesel_tjet";
  const thumpStart = profile.thumpHz * (isVtec ? 1.28 : 1.32);
  const thumpEnd = profile.thumpHz * (isVtec ? 0.94 : 0.72);
  const bodyHz = Math.min(340, profile.bodyHz * (isVtec ? 1.32 : 1.0));
  const puffCutoff = Math.min(460, profile.puffHz * (isVtec ? 1.18 : 1.0));

  const alpha = Math.min(0.85, (2 * Math.PI * puffCutoff) / (sr + 2 * Math.PI * puffCutoff));
  let lpState = 0;
  let lpState2 = 0;
  let phaseThump = 0;
  let phaseBody = 0;
  let phaseHarm = 0;
  let phaseMech = 0;

  for (let i = 0; i < len; i++) {
    const t = i / sr;
    const norm = i / len;

    const attackMs =
      model === "exotic_v10" || isVtec ? 0.0011 : model === "wankel_rotary" ? 0.0028 : model === "crossplane_v8" ? 0.003 : 0.0021;
    const attack = Math.min(1, t / attackMs);
    const envThump = attack * Math.exp(-norm * (model === "crossplane_v8" ? 3.5 : model === "exotic_v10" ? 5.6 : 4.4));
    const envBody = attack * Math.exp(-norm * (model === "rb26_i6" ? 4.6 : 5.5));
    const envPuff = Math.min(1, t / 0.0014) * Math.exp(-norm * 6.5);

    const curThumpHz = thumpEnd + (thumpStart - thumpEnd) * Math.exp(-norm * 4.8);
    phaseThump += (2 * Math.PI * curThumpHz) / sr;
    phaseBody += (2 * Math.PI * bodyHz) / sr;
    phaseHarm += (2 * Math.PI * Math.min(450, bodyHz * 1.5)) / sr;

    const rawN = Math.random() * 2 - 1;
    lpState += alpha * (rawN - lpState);
    lpState2 += alpha * (lpState - lpState2);
    const gasPuff = lpState2 * envPuff;

    let sample = 0;

    if (model === "wankel_rotary") {
      // Pistonless Wankel rotary: smooth rounded triangle-like chamber pressure wave, NO heavy piston thud!
      const rotorWave = softTriangle(phaseBody) * 0.56 + Math.sin(phaseHarm) * 0.28 + Math.sin(phaseThump) * 0.22;
      sample = rotorWave * envBody + gasPuff * 0.42;
    } else if (model === "crossplane_v8") {
      // Deep chest-thumping American V8: dominant 52-95 Hz sub-bass thump + thick warm low-mid rumble
      const sub = Math.sin(phaseThump) * envThump * 0.92;
      const chest = Math.sin(phaseBody + 0.45 * Math.sin(phaseThump)) * envBody * 0.36;
      sample = sub + chest + gasPuff * 0.52;
    } else if (model === "rb26_i6") {
      // Silky RB26DETT Inline-6: harmonic balanced dual-tone body resonance
      const sub = Math.sin(phaseThump) * envThump * 0.58;
      const i6Chorus = (Math.sin(phaseBody) * 0.42 + Math.sin(phaseHarm) * 0.26) * envBody;
      sample = sub + i6Chorus + gasPuff * 0.40;
    } else if (model === "five_cyl_warble") {
      // 2.5L 5-Cyl Turbo: thick odd-order sub + warm collector pulse
      const sub = Math.sin(phaseThump) * envThump * 0.78;
      const collector = (Math.sin(phaseBody) * 0.38 + softTriangle(phaseHarm * 0.75) * 0.22) * envBody;
      sample = sub + collector + gasPuff * 0.48;
    } else if (model === "exotic_v10") {
      // Exotic V10: razor-sharp transient attack + tight upper-low-mid bark (320-490 Hz chambered)
      const sub = Math.sin(phaseThump) * envThump * 0.48;
      const bark = (Math.sin(phaseBody) * 0.48 + softTriangle(phaseHarm) * 0.32) * envBody;
      sample = sub + bark + gasPuff * 0.56;
    } else if (model === "vtec_na") {
      // DOHC VTEC 4-Cyl: snappy NA bark; VTEC cam profile hits harder with richer upper-mid harmonic punch
      const sub = Math.sin(phaseThump) * envThump * (isVtec ? 0.62 : 0.68);
      const camBark = (Math.sin(phaseBody) * (isVtec ? 0.54 : 0.32) + Math.sin(phaseHarm) * (isVtec ? 0.30 : 0.12)) * envBody;
      sample = sub + camBark + gasPuff * (isVtec ? 0.66 : 0.42);
    } else if (model === "german_na_mech") {
      // Classic E30: warm mechanical valvetrain pulse + deep NA intake body
      const sub = Math.sin(phaseThump) * envThump * 0.70;
      const body = (Math.sin(phaseBody) * 0.38 + Math.sin(phaseHarm * 0.9) * 0.20) * envBody;
      phaseMech += (2 * Math.PI * 335) / sr;
      const valvetrain = Math.sin(phaseMech) * Math.exp(-t / 0.0055) * profile.mechTap * 0.28;
      sample = sub + body + gasPuff * 0.44 + valvetrain;
    } else if (model === "jdm_turbo_deep") {
      // JDM Turbo Coupe: heavy 70-150 Hz low-end turbo thump
      const sub = Math.sin(phaseThump) * envThump * 0.84;
      const body = Math.sin(phaseBody + 0.38 * Math.sin(phaseThump)) * envBody * 0.38;
      sample = sub + body + gasPuff * 0.48;
    } else {
      // Fiat Linea 1.4 T-Jet / 1.3 Multijet: compact warm Euro 4-cyl thrum
      const sub = Math.sin(phaseThump) * envThump * 0.72;
      const body = Math.sin(phaseBody + 0.25 * Math.sin(phaseThump)) * envBody * 0.34;
      sample = sub + body + gasPuff * 0.44;
    }

    if (profile.mechTap > 0 && model !== "german_na_mech") {
      phaseMech += (2 * Math.PI * (isVtec ? 410 : 340)) / sr;
      sample += Math.sin(phaseMech) * Math.exp(-t / 0.0045) * profile.mechTap * 0.18;
    }

    data[i] = Math.tanh(sample * 1.18) * 0.76;
  }

  return buf;
}

/**
 * Generates a subtle 140-220 Hz low-mid mechanical Euro injector clatter buffer for Fiat Linea idle authenticity.
 */
function buildInjectorTickBuffer(ctx) {
  const sr = ctx.sampleRate;
  const len = Math.floor(sr * 0.014);
  const buf = ctx.createBuffer(1, len, sr);
  const data = buf.getChannelData(0);
  let lp = 0;
  for (let i = 0; i < len; i++) {
    const t = i / sr;
    const env = Math.min(1, t / 0.0008) * Math.exp(-t / 0.0032);
    const clatter = Math.sin(2 * Math.PI * 155 * t) * 0.55 + Math.sin(2 * Math.PI * 215 * t) * 0.45;
    lp += 0.24 * (clatter - lp);
    data[i] = lp * env * 0.54;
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
  let chamberFormant2 = null;
  let exhaustRaspFilter = null;
  let mufflerLP = null;
  // 2-stage cascaded 24 dB/oct low-pass strictly AFTER WaveShaperNode and before masterGain
  let postSatLP1 = null;
  let postSatLP2 = null;
  let engineOutGain = null;

  // Subtle exhaust/intake airflow breath (brown noise through combustion chamber)
  let airflowSrc = null;
  let airflowFilter = null;
  let airflowGain = null;

  // Forced induction: Deep low-mid air rush (180-420 Hz filtered pink noise, Q = 0.7 — ZERO oscillators!)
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

      // Pre-bake bespoke discrete combustion impulse buffers for all 9 engines
      for (const [id, prof] of Object.entries(ENGINE_PROFILES)) {
        impulseBuffers[id] = {
          normal: buildCombustionImpulseBuffer(ctx, prof, "normal"),
          vtec: prof.vtecRpm ? buildCombustionImpulseBuffer(ctx, prof, "vtec") : null
        };
      }

      for (const [exKey, exCfg] of Object.entries(EXHAUST_PROFILES)) {
        saturationCurves[exKey] = makeWarmSaturationCurve(exCfg.drive);
      }

      // === 1. STATIONARY EXHAUST RESONANCE CHAMBER (ZERO CONTINUOUS OSCILLATORS) ===
      combustionBus = ctx.createGain();
      combustionBus.gain.value = 1.0;

      shaperNode = ctx.createWaveShaper();
      shaperNode.curve = saturationCurves.stock;
      shaperNode.oversample = "2x";

      subShelfFilter = ctx.createBiquadFilter();
      subShelfFilter.type = "lowshelf";
      subShelfFilter.frequency.value = 125;
      subShelfFilter.gain.value = 2.0;

      // Primary per-engine manifold resonance formant (Q <= 1.5)
      chamberFormant = ctx.createBiquadFilter();
      chamberFormant.type = "peaking";
      chamberFormant.frequency.value = 175;
      chamberFormant.Q.value = 1.25;
      chamberFormant.gain.value = 5.0;

      // Secondary per-engine manifold resonance formant for dual-peak characters (E30, RB26, V10, Rotary; Q <= 1.5)
      chamberFormant2 = ctx.createBiquadFilter();
      chamberFormant2.type = "peaking";
      chamberFormant2.frequency.value = 280;
      chamberFormant2.Q.value = 1.2;
      chamberFormant2.gain.value = 2.5;

      // Per-exhaust canister / rasp formant (Q <= 1.5)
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

      // 2-Stage Cascaded 24 dB/octave Post-Saturation Low-Pass strictly AFTER WaveShaperNode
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
      chamberFormant.connect(chamberFormant2);
      chamberFormant2.connect(exhaustRaspFilter);
      exhaustRaspFilter.connect(mufflerLP);
      mufflerLP.connect(postSatLP1);
      postSatLP1.connect(postSatLP2);
      postSatLP2.connect(engineOutGain);
      engineOutGain.connect(compressor);

      // Subtle low-passed exhaust / NA intake airflow bed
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

      // === 4. TIRE SCRUB / BURNOUT WHEELSPIN (WARM LOW-MID PINK NOISE, Q <= 1.35 — ZERO WHISTLE) ===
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

    chamberFormant2.frequency.setTargetAtTime(p.chamber2Hz || p.chamberHz * 1.6, t, 0.04);
    chamberFormant2.Q.setTargetAtTime(clampQ(p.chamber2Q || 1.2), t, 0.04);
    chamberFormant2.gain.setTargetAtTime(p.chamber2GainDb ?? 2.0, t, 0.04);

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
        ? 0.90 + rpmNorm * 0.58
        : currentChassisId === "rotary_fd"
        ? 0.92 + rpmNorm * 0.56
        : currentChassisId === "muscle_v8"
        ? 0.76 + rpmNorm * 0.42
        : currentChassisId === "jdm_gtr"
        ? 0.86 + rpmNorm * 0.54
        : 0.84 + rpmNorm * 0.50;
    const microDetune = 1 + (Math.random() * 2 - 1) * 0.022;
    src.playbackRate.setValueAtTime(Math.max(0.58, Math.min(1.55, pitchRise * microDetune)), when);

    const patIdx = cylinderIndex % profile.ampPattern.length;
    const idleBlend = Math.max(0, 1 - (rpm - 900) / (profile.rotaryBrap ? 2300 : 1850));
    const persist = profile.patternPersist ?? 0.35;
    const patWeight = persist + (1 - persist) * idleBlend;
    const patAmp = 1 + (profile.ampPattern[patIdx] - 1) * patWeight;
    const randomVar = 1 + (Math.random() * 2 - 1) * (0.05 + profile.idleJitter * idleBlend);
    const loadAmp = throttle ? 1.0 : 0.48;
    const densityComp = 1 / Math.sqrt(Math.max(1, groupFactor * (1 + rpmNorm * 1.38)));

    const g = ctx.createGain();
    const peak = Math.min(0.95, 0.60 * patAmp * randomVar * loadAmp * densityComp * (vtecActive ? 1.22 : 1.0));
    g.gain.setValueAtTime(peak, when);

    src.connect(g);
    g.connect(combustionBus);
    src.start(when);

    // Subtle 140-220 Hz mechanical Euro injector clatter at idle/low RPM (Fiat Linea signature)
    if (profile.injectorTick > 0 && idleBlend > 0.25 && injectorTickBuffer) {
      const tickSrc = ctx.createBufferSource();
      tickSrc.buffer = injectorTickBuffer;
      const tickGain = ctx.createGain();
      tickGain.gain.setValueAtTime(profile.injectorTick * idleBlend * 0.34, when);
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
    if (lastThrottle && !throttle && lastRpm > 4000 && t > overrunCooldownUntil) {
      overrunCooldownUntil = t + 0.34;
      if (p.hasTurbo || turboLevel > 0) {
        playBovChirp(Math.min(1, lastRpm / maxRpm), currentChassisId, currentExhaustId, turboLevel);
      }
      if (ex.burbleChance > 0 && p.overrunLevel > 0.15) {
        playOverrunCrackles(p.overrunLevel * ex.burbleChance, currentExhaustId, currentChassisId);
      }
    }
    lastThrottle = throttle;
    lastRpm = rpmClamped;

    // 2. Schedule discrete cylinder combustion impulses in a 55ms lookahead window
    if (nextFireTime < t - 0.04) {
      nextFireTime = t;
    }

    const idleBlend = Math.max(0, 1 - (rpmClamped - 900) / (p.rotaryBrap ? 2300 : 1850));
    // Classic E30 / V8 gentle idle hunt (slow sinusoidal rpm cadence drift at idle)
    const huntFactor =
      p.idleHuntHz > 0 && idleBlend > 0.3
        ? 1 + Math.sin(t * Math.PI * 2 * p.idleHuntHz) * p.idleHuntDepth * idleBlend
        : 1;

    // 4-stroke firing rate = (RPM / 60) * (cylinders / 2)
    // Higher maxNodeRate (135) preserves genuine 1.5x (I6) and 2.5x (V10) firing density differences!
    const rawFiringsPerSec = (rpmClamped / 60) * (p.cylinders * 0.5) * huntFactor;
    const maxNodeRate = 135;
    const groupFactor = rawFiringsPerSec > maxNodeRate ? rawFiringsPerSec / maxNodeRate : 1;
    const effectiveRate = Math.max(10, rawFiringsPerSec / groupFactor);
    const baseIntervalSec = 1 / effectiveRate;

    const persist = p.patternPersist ?? 0.35;
    const lookaheadEnd = t + 0.055;
    let scheduledThisFrame = 0;

    if (revLimiterCut) {
      nextFireTime = Math.max(nextFireTime, t + 0.02);
    } else {
      while (nextFireTime < lookaheadEnd && scheduledThisFrame < 8) {
        scheduleCombustionPulse(nextFireTime, p, rpmClamped, maxRpm, throttle, groupFactor);

        const patIdx = cylinderIndex % p.firingPattern.length;
        const patWeight = persist + (1 - persist) * idleBlend;
        const patternFactor = 1 + (p.firingPattern[patIdx] - 1) * patWeight;
        const jitter = 1 + (Math.random() * 2 - 1) * p.idleJitter * idleBlend;

        nextFireTime += Math.max(0.0068, baseIntervalSec * patternFactor * jitter);
        cylinderIndex++;
        scheduledThisFrame++;
      }
    }

    // 3. Dynamic VTEC Manifold Crossover (jdm_hatch: 260 Hz -> 440 Hz above 5500 RPM!) & Muffler Chamber
    const vtecEngaged = Boolean(p.vtecRpm && rpmClamped >= p.vtecRpm && throttle);
    if (p.vtecChamberHz) {
      const targetChamberHz = vtecEngaged ? p.vtecChamberHz : p.chamberHz;
      chamberFormant.frequency.setTargetAtTime(targetChamberHz, t, 0.024);
      chamberFormant.gain.setTargetAtTime(vtecEngaged ? p.chamberGainDb + 2.4 : p.chamberGainDb, t, 0.024);
    }

    const vtecOpen = vtecEngaged ? 85 : 0;
    const targetLP =
      ex.lpIdleHz + (ex.lpWotHz - ex.lpIdleHz) * Math.pow(rpmNorm, 0.95) * (throttle ? 1.0 : 0.55) + vtecOpen;
    mufflerLP.frequency.setTargetAtTime(Math.min(ex.postSatCutoffHz, targetLP), t, 0.035);

    const limiterDip = revLimiterCut ? 0.15 : revLimiterActive ? 1.06 : 1.0;
    const targetOutGain =
      p.baseGain * ex.gainComp * (throttle ? 0.90 : 0.60) * (0.76 + 0.28 * rpmNorm) * limiterDip * (vtecEngaged ? 1.08 : 1.0);
    engineOutGain.gain.setTargetAtTime(targetOutGain, t, revLimiterCut ? 0.008 : 0.025);

    // Warm low-passed exhaust / NA induction airflow bed (richer deep NA induction throb on E30)
    const naInductionBoost = !p.hasTurbo && !p.supercharger ? 1.25 : 1.0;
    airflowFilter.frequency.setTargetAtTime(110 + rpmNorm * 185, t, 0.04);
    airflowGain.gain.setTargetAtTime((throttle ? 0.14 + rpmNorm * 0.14 : 0.04) * ex.gainComp * naInductionBoost, t, 0.04);

    // 4. Forced Induction: Deep Low-Mid Air Rush (220-380 Hz wide bandpass pink noise, Q = 0.7 — ZERO whistle!)
    if (p.supercharger) {
      const scNorm = Math.max(0, Math.min(1, (rpmClamped - 950) / Math.max(1000, maxRpm - 950)));
      const scHz = Math.max(210, Math.min(380, p.fiBaseHz + (p.fiPeakHz - p.fiBaseHz) * scNorm));
      fiBandpass.frequency.setTargetAtTime(scHz, t, 0.04);
      fiGain.gain.setTargetAtTime(p.fiVol * (0.20 + 0.80 * scNorm) * (throttle ? 1.0 : 0.18), t, 0.045);
    } else if (p.hasTurbo || turboLevel > 0) {
      const boostNorm = throttle && rpmClamped > 2300 ? Math.min(1, (rpmClamped - 2300) / 3900) : 0;
      const baseVol = p.hasTurbo ? p.fiVol : 0.065;
      const upgradeBoost = Math.min(3, turboLevel) * 0.02;
      const airHz = Math.max(230, Math.min(380, p.fiBaseHz + (p.fiPeakHz - p.fiBaseHz) * boostNorm));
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

    // 6. Tire Scrub / Warmup Burnout Wheelspin (warm low-mid asphalt friction, strictly <= 490 Hz, Q = 1.35)
    const slipIntensity = isBurningOut ? 0.92 : wheelSpin > 0.16 ? Math.min(1, wheelSpin) : 0;
    if (slipIntensity > 0.02) {
      const winterBoost = isWinter ? 1.2 : 1.0;
      const scrubFreq = Math.min(460, (isWinter ? 400 : 350) + slipIntensity * 65 + Math.sin(t * 22) * 18);
      tireFilter.frequency.setTargetAtTime(scrubFreq, t, 0.03);
      tireGain.gain.setTargetAtTime(Math.min(0.20, slipIntensity * 0.13 * winterBoost), t, 0.035);
    } else {
      tireGain.gain.setTargetAtTime(0, t, 0.05);
    }
  }

  /**
   * Low-passed Turbo Blow-Off Valve (BOV) air flutter (< 500 Hz, Q <= 1.2).
   * Pulse count is per-car: 1 soft puff on Fiat Linea, 3-flutter çuf-çuf-çuf on JDM Turbo Coupe, 0 on stock NA cars.
   */
  function playBovChirp(rpmRatio = 0.8, chassisId = currentChassisId, exhaustId = currentExhaustId, turboLevel = 0) {
    if (!initialized || !ctx || muted || ctx.state !== "running") return;
    const p = ENGINE_PROFILES[chassisId] || ENGINE_PROFILES.fiat_linea;
    const ex = EXHAUST_PROFILES[exhaustId] || EXHAUST_PROFILES.stock;

    const pulses = p.bovPulses > 0 ? p.bovPulses : turboLevel > 0 ? 2 : 0;
    const effectiveLevel = p.bovLevel > 0.1 ? p.bovLevel : turboLevel > 0 ? 0.65 : 0;
    if (pulses <= 0 || effectiveLevel <= 0.1) return;

    const t = ctx.currentTime;
    const strength = Math.max(0.35, Math.min(1.15, rpmRatio)) * effectiveLevel * ex.bovMult;

    for (let i = 0; i < pulses; i++) {
      const start = t + i * 0.054;
      const dur = pulses === 1 ? 0.072 : 0.048;
      const src = ctx.createBufferSource();
      src.buffer = pinkNoiseBuffer;

      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(420 - i * 45, start);
      bp.frequency.exponentialRampToValueAtTime(200, start + dur);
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
   * Rhythmic ignition-cut rev-limiter pop ("kesici sesi": rat-tat-tat-tat), tuned per car & exhaust, strictly < 500 Hz.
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
    const basePopHz = p.limiterPopHz || 280;
    const centerHz =
      exhaustId === "stock"
        ? Math.min(240, basePopHz * 0.75)
        : exhaustId === "dual_pipe"
        ? Math.min(265, Math.max(130, basePopHz * 0.78))
        : Math.min(440, Math.max(190, basePopHz));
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
    g.gain.exponentialRampToValueAtTime(0.001, t + (chassisId === "muscle_v8" ? 0.068 : 0.052));

    src.connect(bp);
    bp.connect(lp);
    lp.connect(g);
    g.connect(compressor);
    src.start(t);
    src.stop(t + 0.075);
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
   * Deep exhaust overrun burbles / rapid-fire crackles on high-RPM throttle lift, strictly < 500 Hz & Q <= 1.35.
   */
  function playOverrunCrackles(intensity = 0.7, exhaustId = currentExhaustId, chassisId = currentChassisId) {
    if (!initialized || !ctx || muted || ctx.state !== "running") return;
    const ex = EXHAUST_PROFILES[exhaustId] || EXHAUST_PROFILES.stock;
    const p = ENGINE_PROFILES[chassisId] || ENGINE_PROFILES.fiat_linea;
    const isDual = exhaustId === "dual_pipe";
    const t = ctx.currentTime;
    const count = Math.max(2, p.overrunCount || (isDual ? 3 : 2));
    const spacing = p.overrunSpacingSec || 0.072;

    for (let i = 0; i < count; i++) {
      const start = t + 0.04 + i * (spacing + (i % 2) * 0.018);
      const src = ctx.createBufferSource();
      src.buffer = pinkNoiseBuffer;

      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(isDual ? 170 + i * 28 : Math.min(430, 310 + i * 32), start);
      bp.Q.value = isDual ? 1.2 : 1.35;

      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(Math.min(480, ex.postSatCutoffHz), start);
      lp.Q.value = 0.7;

      const g = ctx.createGain();
      const peak = Math.min(0.24, Math.max(0.03, (0.16 - i * 0.022) * intensity));
      g.gain.setValueAtTime(0.001, start);
      g.gain.linearRampToValueAtTime(peak, start + 0.005);
      g.gain.exponentialRampToValueAtTime(0.001, start + (isDual ? 0.078 : 0.05));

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
