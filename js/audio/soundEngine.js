const MUTE_STORAGE_KEY = "gece_vitesi_sound_muted_v4";

const ENGINE_PROFILES = {
  inline4: {
    osc1Type: "sawtooth",
    osc2Type: "triangle",
    baseFreq: 34,
    rpmScale: 0.024,
    harmRatio: 2.0,
    filterMin: 260,
    filterMax: 1750,
    turboPitchMin: 1550,
    turboPitchMax: 4900,
    vol: 0.14
  },
  rotary: {
    osc1Type: "sawtooth",
    osc2Type: "square",
    baseFreq: 48,
    rpmScale: 0.031,
    harmRatio: 1.5,
    filterMin: 420,
    filterMax: 2900,
    turboPitchMin: 1900,
    turboPitchMax: 5800,
    vol: 0.12
  },
  inline6: {
    osc1Type: "sawtooth",
    osc2Type: "sawtooth",
    baseFreq: 38,
    rpmScale: 0.026,
    harmRatio: 1.5,
    filterMin: 280,
    filterMax: 2100,
    turboPitchMin: 1700,
    turboPitchMax: 5400,
    vol: 0.135
  },
  v8: {
    osc1Type: "sawtooth",
    osc2Type: "square",
    baseFreq: 24,
    rpmScale: 0.0185,
    harmRatio: 0.5,
    filterMin: 160,
    filterMax: 1150,
    turboPitchMin: 1100,
    turboPitchMax: 3200,
    vol: 0.16
  },
  supercar: {
    osc1Type: "sawtooth",
    osc2Type: "sawtooth",
    baseFreq: 44,
    rpmScale: 0.029,
    harmRatio: 2.0,
    filterMin: 360,
    filterMax: 2700,
    turboPitchMin: 2000,
    turboPitchMax: 5600,
    vol: 0.13
  }
};

function getEngineProfileId(chassisId) {
  switch (chassisId) {
    case "rotary_fd":
      return "rotary";
    case "jdm_gtr":
    case "euro_wagon":
      return "inline6";
    case "muscle_v8":
      return "v8";
    case "super_hyper":
      return "supercar";
    case "fiat_linea":
    case "jdm_hatch":
    case "classic_e30":
    case "jdm_coupe":
    default:
      return "inline4";
  }
}

function makeDistortionCurve(amount = 18) {
  const n = 256;
  const curve = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const x = (i * 2) / n - 1;
    curve[i] = ((Math.PI + amount) * x) / (Math.PI + amount * Math.abs(x));
  }
  return curve;
}

function createNoiseBuffer(ctx, durationSec = 2.0) {
  const sampleRate = ctx.sampleRate;
  const length = Math.floor(sampleRate * durationSec);
  const buffer = ctx.createBuffer(1, length, sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  return buffer;
}

export function createSoundEngine() {
  let ctx = null;
  let masterGain = null;
  let noiseBuffer = null;
  let initialized = false;
  let currentProfileId = "inline4";

  // Continuous loop nodes
  let engOsc1 = null;
  let engOsc2 = null;
  let engFilter = null;
  let engGain = null;

  let turboOsc = null;
  let turboGain = null;

  let nosSource = null;
  let nosFilter = null;
  let nosGain = null;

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
      masterGain = ctx.createGain();
      masterGain.gain.value = muted ? 0 : 0.62;
      masterGain.connect(ctx.destination);

      noiseBuffer = createNoiseBuffer(ctx, 2.0);

      // 1. Engine & Exhaust Synth Chain
      const shaper = ctx.createWaveShaper();
      shaper.curve = makeDistortionCurve(14);
      shaper.oversample = "2x";

      engFilter = ctx.createBiquadFilter();
      engFilter.type = "lowpass";
      engFilter.frequency.value = 380;
      engFilter.Q.value = 2.4;

      engGain = ctx.createGain();
      engGain.gain.value = 0;

      engOsc1 = ctx.createOscillator();
      engOsc2 = ctx.createOscillator();
      engOsc1.type = "sawtooth";
      engOsc2.type = "triangle";
      engOsc1.frequency.value = 55;
      engOsc2.frequency.value = 110;

      const osc2Mix = ctx.createGain();
      osc2Mix.gain.value = 0.45;

      engOsc1.connect(shaper);
      engOsc2.connect(osc2Mix);
      osc2Mix.connect(shaper);
      shaper.connect(engFilter);
      engFilter.connect(engGain);
      engGain.connect(masterGain);

      engOsc1.start();
      engOsc2.start();

      // 2. Turbo Spool Whistle
      turboOsc = ctx.createOscillator();
      turboOsc.type = "sine";
      turboOsc.frequency.value = 1800;

      turboGain = ctx.createGain();
      turboGain.gain.value = 0;

      turboOsc.connect(turboGain);
      turboGain.connect(masterGain);
      turboOsc.start();

      // 3. NOS Whoosh / Roar Loop
      nosSource = ctx.createBufferSource();
      nosSource.buffer = noiseBuffer;
      nosSource.loop = true;

      nosFilter = ctx.createBiquadFilter();
      nosFilter.type = "bandpass";
      nosFilter.frequency.value = 950;
      nosFilter.Q.value = 0.9;

      nosGain = ctx.createGain();
      nosGain.gain.value = 0;

      nosSource.connect(nosFilter);
      nosFilter.connect(nosGain);
      nosGain.connect(masterGain);
      nosSource.start();

      // 4. Tire Screech / Wheelspin Loop
      tireSource = ctx.createBufferSource();
      tireSource.buffer = noiseBuffer;
      tireSource.loop = true;

      tireFilter = ctx.createBiquadFilter();
      tireFilter.type = "bandpass";
      tireFilter.frequency.value = 1180;
      tireFilter.Q.value = 6.5;

      tireGain = ctx.createGain();
      tireGain.gain.value = 0;

      tireSource.connect(tireFilter);
      tireFilter.connect(tireGain);
      tireGain.connect(masterGain);
      tireSource.start();

      initialized = true;
      applyProfile(currentProfileId);

      if (ctx.state === "suspended") {
        ctx.resume().catch(() => {});
      }
      return true;
    } catch {
      return false;
    }
  }

  function applyProfile(profileId) {
    currentProfileId = profileId;
    if (!initialized || !engOsc1 || !engOsc2) return;
    const p = ENGINE_PROFILES[profileId] || ENGINE_PROFILES.inline4;
    engOsc1.type = p.osc1Type;
    engOsc2.type = p.osc2Type;
  }

  function setMuted(nextMuted) {
    muted = Boolean(nextMuted);
    try {
      window.localStorage.setItem(MUTE_STORAGE_KEY, muted ? "1" : "0");
    } catch {
      // Ignore storage errors
    }
    if (initialized && masterGain && ctx) {
      masterGain.gain.setTargetAtTime(muted ? 0 : 0.62, ctx.currentTime, 0.03);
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
    engGain.gain.setTargetAtTime(0, t, 0.06);
    turboGain.gain.setTargetAtTime(0, t, 0.05);
    nosGain.gain.setTargetAtTime(0, t, 0.05);
    tireGain.gain.setTargetAtTime(0, t, 0.05);
  }

  /**
   * Real-time continuous synthesis driven directly by car physics state.
   */
  function updateContinuous({
    active = false,
    chassisId = "jdm_hatch",
    rpm = 950,
    maxRpm = 7800,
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
      return;
    }

    const desiredProfile = getEngineProfileId(chassisId);
    if (desiredProfile !== currentProfileId) {
      applyProfile(desiredProfile);
    }

    const p = ENGINE_PROFILES[currentProfileId] || ENGINE_PROFILES.inline4;
    const rpmNorm = Math.max(0, Math.min(1.1, (rpm - 800) / Math.max(1000, maxRpm - 800)));

    // Engine fundamental & harmonic frequencies
    const freq1 = Math.max(24, p.baseFreq + rpm * p.rpmScale);
    const freq2 = freq1 * p.harmRatio;
    engOsc1.frequency.setTargetAtTime(freq1, t, 0.025);
    engOsc2.frequency.setTargetAtTime(freq2, t, 0.025);

    const loadBoost = throttle ? 1.0 : 0.42;
    const filterFreq = p.filterMin + (p.filterMax - p.filterMin) * Math.pow(rpmNorm, 1.15) * (throttle ? 1.0 : 0.62);
    engFilter.frequency.setTargetAtTime(filterFreq, t, 0.035);
    engGain.gain.setTargetAtTime(p.vol * (0.45 + 0.55 * loadBoost) * (0.72 + 0.35 * rpmNorm), t, 0.03);

    // Turbo spool whistle under boost
    const boostStrength = throttle && rpm > 2600 ? Math.min(1, (rpm - 2600) / 4200) : 0;
    const turboScale = 0.012 + Math.min(3, turboLevel) * 0.008;
    const turboFreq = p.turboPitchMin + (p.turboPitchMax - p.turboPitchMin) * boostStrength;
    turboOsc.frequency.setTargetAtTime(turboFreq, t, 0.05);
    turboGain.gain.setTargetAtTime(boostStrength * turboScale, t, 0.05);

    // NOS roar
    if (nosActive) {
      nosFilter.frequency.setTargetAtTime(900 + rpmNorm * 850, t, 0.04);
      nosGain.gain.setTargetAtTime(0.22, t, 0.04);
    } else {
      nosGain.gain.setTargetAtTime(0, t, 0.06);
    }

    // Tire screech / wheelspin (more pronounced on cold 15°C winter asphalt)
    const slipIntensity = isBurningOut ? 0.92 : wheelSpin > 0.16 ? Math.min(1, wheelSpin) : 0;
    if (slipIntensity > 0.02) {
      const winterBoost = isWinter ? 1.28 : 1.0;
      const screechFreq = (isWinter ? 1320 : 1080) + slipIntensity * 340 + Math.sin(t * 28) * 55;
      tireFilter.frequency.setTargetAtTime(screechFreq, t, 0.03);
      tireGain.gain.setTargetAtTime(Math.min(0.24, slipIntensity * 0.16 * winterBoost), t, 0.035);
    } else {
      tireGain.gain.setTargetAtTime(0, t, 0.05);
    }
  }

  /**
   * Turbo blow-off valve (BOV) chirp / flutter on upshifts.
   */
  function playBovChirp(rpmRatio = 0.8) {
    if (!initialized || !ctx || muted || ctx.state !== "running") return;
    const t = ctx.currentTime;
    const strength = Math.max(0.35, Math.min(1, rpmRatio));

    // 3-pulse classic turbo flutter "tsu-tu-tu"
    for (let i = 0; i < 3; i++) {
      const start = t + i * 0.055;
      const dur = 0.05;
      const src = ctx.createBufferSource();
      src.buffer = noiseBuffer;

      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(3400 - i * 480, start);
      bp.frequency.exponentialRampToValueAtTime(1400, start + dur);
      bp.Q.value = 4.2;

      const g = ctx.createGain();
      const peak = (0.14 - i * 0.035) * strength;
      g.gain.setValueAtTime(0.001, start);
      g.gain.linearRampToValueAtTime(Math.max(0.02, peak), start + 0.008);
      g.gain.exponentialRampToValueAtTime(0.001, start + dur);

      src.connect(bp);
      bp.connect(g);
      g.connect(masterGain);
      src.start(start);
      src.stop(start + dur + 0.01);
    }
  }

  /**
   * Exhaust backfire pop on high-RPM shift or rev-limiter bounce.
   */
  function playBackfirePop() {
    if (!initialized || !ctx || muted || ctx.state !== "running") return;
    const t = ctx.currentTime;

    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer;

    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(520, t);
    lp.frequency.exponentialRampToValueAtTime(120, t + 0.09);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.24, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.095);

    src.connect(lp);
    lp.connect(g);
    g.connect(masterGain);
    src.start(t);
    src.stop(t + 0.1);
  }

  /**
   * Christmas Tree countdown amber beep or green GO tone.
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

  /**
   * Early-launch false start buzzer.
   */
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

  /**
   * Finish-line crossing chime (ascending chord on win, crisp finish cadence on loss).
   */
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
    playCountdownBeep,
    playFoulBuzz,
    playFinishChime
  };
}
