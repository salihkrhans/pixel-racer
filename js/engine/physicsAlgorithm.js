const TWO_PI = Math.PI * 2;
const HUNDRED_KMH_MS = 100 / 3.6;

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

/**
 * Piecewise linear torque curve T(RPM) in Nm.
 */
export function sampleTorqueCurve(rpm, curvePoints) {
  if (!curvePoints || curvePoints.length === 0) return 0;
  if (rpm <= curvePoints[0][0]) return curvePoints[0][1];

  const last = curvePoints[curvePoints.length - 1];
  if (rpm >= last[0]) return last[1];

  for (let i = 0; i < curvePoints.length - 1; i++) {
    const [r0, t0] = curvePoints[i];
    const [r1, t1] = curvePoints[i + 1];
    if (rpm >= r0 && rpm <= r1) {
      const ratio = (rpm - r0) / (r1 - r0);
      return t0 + (t1 - t0) * ratio;
    }
  }
  return last[1];
}

/**
 * Tire grip coefficient mu(T_tire).
 * Peak grip in 75°C - 95°C optimal window; lower when cold or overheated.
 */
export function calculateTireMu(tempC, tireCfg) {
  const frictionMult = tireCfg.trackFrictionMult ?? 1.0;
  let baseMu;
  if (tempC < tireCfg.optimalMinC) {
    const span = Math.max(1, tireCfg.optimalMinC - tireCfg.ambientTempC);
    const t = clamp((tempC - tireCfg.ambientTempC) / span, 0, 1);
    baseMu = tireCfg.coldMu + (tireCfg.peakMu - tireCfg.coldMu) * Math.pow(t, 0.85);
  } else if (tempC <= tireCfg.optimalMaxC) {
    baseMu = tireCfg.peakMu;
  } else {
    const overheatSpan = Math.max(1, tireCfg.maxTempC - tireCfg.optimalMaxC);
    const t = clamp((tempC - tireCfg.optimalMaxC) / overheatSpan, 0, 1);
    baseMu = tireCfg.peakMu - (tireCfg.peakMu - tireCfg.overheatMinMu) * t;
  }
  return baseMu * frictionMult;
}

/**
 * Quadratic aerodynamic drag: F_drag = 0.5 * rho * Cd * A * v^2
 */
export function calculateAeroDrag(speedMs, vehicleCfg) {
  return 0.5 * vehicleCfg.airDensity * vehicleCfg.dragCoeff * vehicleCfg.frontalAreaM2 * speedMs * speedMs;
}

/**
 * Creates car physics state using an optional customized vehicleCfg & visualSpec.
 */
export function createCarState(id, name, config, vehicleCfgOverride = null, visualSpec = null) {
  const v = vehicleCfgOverride || config.vehicle;
  return {
    id,
    name,
    vehicleCfg: v,
    visualSpec,
    positionM: 0,
    speedMs: 0,
    accelerationMs2: 0,
    pitchRad: 0,
    rpm: v.idleRpm,
    gear: 1,
    wheelAngularVel: 0,
    wheelAngleRad: 0,
    tireTempC: v.tire.ambientTempC,
    tireMu: calculateTireMu(v.tire.ambientTempC, v.tire),
    wheelSpin: 0,
    isBurningOut: false,
    isBraking: false,
    brakeHeat: 0,
    shiftTimer: 0,
    perfectShiftTimer: 0,
    launchBonusTimer: 0,
    launchEvaluated: false,
    prevThrottle: false,
    backfireTimer: 0,
    sparkBurstPending: false,
    shiftFeedbackText: "",
    shiftFeedbackTimer: 0,
    revLimiterActive: false,
    revLimiterCut: false,
    revLimiterClock: 0,
    nosRemainingSec: v.nosDurationSec,
    nosActive: false,
    falseStart: false,
    reactionTimeSec: null,
    timeTo100Sec: null,
    finishTimeSec: null,
    finishSpeedKmh: null,
    finished: false
  };
}

/**
 * Handles upshift (+1) or downshift (-1) with shiftDelay and optimal-window boost.
 */
export function requestShift(car, deltaGear, config) {
  const v = car.vehicleCfg || config.vehicle;
  if (car.shiftTimer > 0) return false;

  const maxGear = v.gearRatios.length - 1;
  const nextGear = clamp(car.gear + deltaGear, 0, maxGear);
  if (nextGear === car.gear) return false;

  const prevGear = car.gear;
  car.gear = nextGear;

  if ((prevGear === 0 || nextGear === 0) && car.speedMs < 1.5) {
    car.shiftTimer = 0.04;
    return true;
  }

  car.shiftTimer = v.shiftDelaySec;

  if (deltaGear > 0 && prevGear >= 1) {
    // High-RPM upshift exhaust backfire flame & pop
    const exhaustId = car.visualSpec?.exhaustId || "stock";
    const isAftermarketExhaust = exhaustId === "ti_single" || exhaustId === "dual_pipe";
    const flameThreshold = isAftermarketExhaust ? v.optimalShiftMinRpm - 750 : v.optimalShiftMinRpm - 250;
    if (car.rpm >= flameThreshold) {
      car.backfireTimer = isAftermarketExhaust ? 0.24 : 0.16;
      car.sparkBurstPending = true;
    }

    if (car.rpm >= v.optimalShiftMinRpm && car.rpm <= v.optimalShiftMaxRpm) {
      car.perfectShiftTimer = v.perfectShiftBonusSec;
      car.shiftFeedbackText = "MÜKEMMEL VİTES!";
      car.shiftFeedbackTimer = 0.75;
      return "perfect";
    } else if (car.rpm < v.optimalShiftMinRpm) {
      car.shiftFeedbackText = "ERKEN VİTES";
      car.shiftFeedbackTimer = 0.55;
    } else {
      car.shiftFeedbackText = "GEÇ VİTES";
      car.shiftFeedbackTimer = 0.55;
    }
  }

  return true;
}

/**
 * Advances a single car by dt seconds using its dynamic vehicle configuration.
 */
export function stepCarPhysics(car, controls, raceState, dt, config) {
  const v = car.vehicleCfg || config.vehicle;
  const tireCfg = v.tire;
  const trackCfg = config.track;

  const throttle = Boolean(controls.throttle) && !car.finished;
  const brake = Boolean(controls.brake) || car.finished;
  const wantNos = Boolean(controls.nos) && !car.finished;

  car.isBraking = brake;
  car.isBurningOut = false;
  car.nosActive = false;

  if (car.perfectShiftTimer > 0) {
    car.perfectShiftTimer = Math.max(0, car.perfectShiftTimer - dt);
  }
  if (car.launchBonusTimer > 0) {
    car.launchBonusTimer = Math.max(0, car.launchBonusTimer - dt);
  }
  if (car.backfireTimer > 0) {
    car.backfireTimer = Math.max(0, car.backfireTimer - dt);
  }
  if (car.shiftFeedbackTimer > 0) {
    car.shiftFeedbackTimer = Math.max(0, car.shiftFeedbackTimer - dt);
    if (car.shiftFeedbackTimer === 0) {
      car.shiftFeedbackText = "";
    }
  }

  // High-RPM throttle lift-off backfire flames on Titanyum Tek / Çift Çıkış
  const exhaustId = car.visualSpec?.exhaustId || "stock";
  if (
    car.prevThrottle &&
    !throttle &&
    car.rpm >= v.redlineRpm * 0.58 &&
    (exhaustId === "ti_single" || exhaustId === "dual_pipe")
  ) {
    car.backfireTimer = Math.max(car.backfireTimer, 0.24);
    car.sparkBurstPending = true;
  }
  car.prevThrottle = throttle;

  car.revLimiterClock += dt;
  car.tireMu = calculateTireMu(car.tireTempC, tireCfg);

  const prevPos = car.positionM;
  const prevSpeed = car.speedMs;

  const isBurnoutWindow = raceState.phase === "burnout";
  const isCountdown = raceState.phase === "countdown";
  const isRacing = raceState.phase === "racing";

  // 1. TIRE WARMUP / BURNOUT:
  // - During "LASTİK ISITMA" (burnout phase): holding GAZ alone engages line-lock and spins driven wheels!
  // - During countdown/racing: Brake + Throttle while stationary also allows burnout.
  const warmupBurnout = isBurnoutWindow && throttle && car.gear >= 1 && car.speedMs < 2.0;
  const manualBurnout = brake && throttle && car.gear >= 1 && car.speedMs < 2.0 && (isCountdown || isRacing);
  if (warmupBurnout || manualBurnout) {
    car.isBurningOut = true;
    car.isBraking = true; // Line-lock holds the car planted at the staging line
    car.speedMs = 0;
    car.accelerationMs2 = 0;
    car.wheelSpin = 0.94;

    const targetBurnoutRpm = Math.min(v.redlineRpm - 550, 6200) + Math.sin(car.revLimiterClock * 26) * 260;
    car.rpm += (targetBurnoutRpm - car.rpm) * Math.min(1, dt * 10);
    car.revLimiterActive = false;
    car.revLimiterCut = false;

    // Slight suspension reaction during burnout (rear squat for RWD/AWD, slight front tug for FWD)
    const targetBurnoutPitch = v.drivetrain === "FWD" ? 0.012 : -0.02;
    car.pitchRad += (targetBurnoutPitch - car.pitchRad) * Math.min(1, dt * 10);

    car.wheelAngularVel = 74;
    car.wheelAngleRad = (car.wheelAngleRad + car.wheelAngularVel * dt) % TWO_PI;

    car.tireTempC = clamp(car.tireTempC + tireCfg.burnoutHeatRate * dt, tireCfg.ambientTempC, tireCfg.maxTempC);
    car.tireMu = calculateTireMu(car.tireTempC, tireCfg);
    return;
  }

  // 2. SHIFT DELAY
  let inShiftDelay = false;
  if (car.shiftTimer > 0) {
    car.shiftTimer = Math.max(0, car.shiftTimer - dt);
    inShiftDelay = true;
  }

  const gearRatio = v.gearRatios[car.gear] || 0;
  const totalRatio = gearRatio * v.finalDrive;
  const wheelCircumference = TWO_PI * v.tireRadiusM;

  let coupledRpm = v.idleRpm;
  if (car.gear >= 1) {
    const wheelRpm = (car.speedMs / wheelCircumference) * 60;
    coupledRpm = wheelRpm * totalRatio;
  }

  // 3. ENGINE RPM UPDATE
  if (car.gear === 0) {
    const targetFreeRpm = throttle ? v.revLimiterRpm + 80 : v.idleRpm;
    const rate = throttle ? 7.5 : 4.2;
    car.rpm += (targetFreeRpm - car.rpm) * Math.min(1, dt * rate);
  } else if (inShiftDelay) {
    const targetShiftRpm = Math.max(v.idleRpm, coupledRpm);
    car.rpm += (targetShiftRpm - car.rpm) * Math.min(1, dt * 9.5);
  } else {
    let targetRpm = coupledRpm;

    if (throttle && car.speedMs < 6.5) {
      const slipFactor = clamp(1 - car.speedMs / 6.5, 0, 1);
      const launchRpm = 3800 + car.speedMs * 240;
      targetRpm = Math.max(coupledRpm, launchRpm * slipFactor + coupledRpm * (1 - slipFactor));
    }

    if (car.wheelSpin > 0.02 && throttle) {
      targetRpm += car.wheelSpin * 850;
    }

    targetRpm = Math.max(v.idleRpm, targetRpm);
    const rpmResponse = throttle ? 16 : 10;
    car.rpm += (targetRpm - car.rpm) * Math.min(1, dt * rpmResponse);
  }

  // 4. AUTHENTIC IGNITION-CUT REV LIMITER BOUNCE ("KESİCİ SESİ": rat-tat-tat-tat -250 RPM oscillation)
  let fuelCut = false;
  car.revLimiterCut = false;
  const limiterHz = v.revLimiterHz || 12.2;
  if (car.rpm >= v.revLimiterRpm - 30 || (car.revLimiterActive && throttle && car.rpm >= v.revLimiterRpm - 280)) {
    car.revLimiterActive = true;
    // Rhythmic chassis-specific ignition cut cycle (14 Hz on VTEC/Rotary, 14.5 Hz V10, 10.2 Hz Muscle V8)
    const cycle = (car.revLimiterClock * limiterHz) % 1;
    if (cycle < 0.48) {
      fuelCut = true;
      car.revLimiterCut = true;
      car.rpm = v.revLimiterRpm - 250;
      if (car.backfireTimer < 0.03) {
        car.sparkBurstPending = true;
      }
      car.backfireTimer = Math.max(car.backfireTimer, 0.11);
    } else {
      car.rpm = v.revLimiterRpm;
    }
  } else if (car.rpm < v.redlineRpm - 180 || !throttle) {
    car.revLimiterActive = false;
  }

  car.rpm = clamp(car.rpm, v.idleRpm, v.revLimiterRpm);

  // 5. TORQUE, DRIVETRAIN & TRACTION FORCES
  let driveForceN = 0;
  const canMoveForward = !isBurnoutWindow;

  // Evaluate launch tire temperature window once when green-light launch begins
  if (isRacing && !car.launchEvaluated && throttle && !brake && car.gear >= 1 && car.speedMs < 2.0) {
    car.launchEvaluated = true;
    if (car.tireTempC >= tireCfg.optimalMinC && car.tireTempC <= tireCfg.optimalMaxC) {
      car.launchBonusTimer = 2.2;
      car.shiftFeedbackText = "OPTİMAL KALKIŞ! (+%12 TUTUŞ)";
      car.shiftFeedbackTimer = 1.25;
    } else if (car.tireTempC < tireCfg.optimalMinC - 12) {
      car.shiftFeedbackText = "SOĞUK LASTİK!";
      car.shiftFeedbackTimer = 1.0;
    } else if (car.tireTempC > tireCfg.optimalMaxC) {
      car.shiftFeedbackText = "AŞIRI SICAK LASTİK!";
      car.shiftFeedbackTimer = 1.0;
    }
  }

  if (canMoveForward && car.gear >= 1 && !inShiftDelay && throttle && !fuelCut) {
    let engineTorqueNm = sampleTorqueCurve(car.rpm, v.torqueCurve);

    if (car.perfectShiftTimer > 0) {
      engineTorqueNm *= v.perfectShiftTorqueMult;
    }

    if (wantNos && isRacing && car.nosRemainingSec > 0) {
      car.nosActive = true;
      car.nosRemainingSec = Math.max(0, car.nosRemainingSec - dt);
      engineTorqueNm *= v.nosTorqueMult;
    }

    driveForceN = (engineTorqueNm * totalRatio * v.drivetrainEfficiency) / v.tireRadiusM;
  }

  // Dynamic weight transfer + optimal tire warmup launch traction bonus
  const weightTransferFactor =
    v.drivetrain === "FWD"
      ? 1 - clamp(car.accelerationMs2 / 95, 0, 0.08)
      : 1 + clamp(car.accelerationMs2 / 36, 0, 0.14);
  const launchBonusMult = car.launchBonusTimer > 0 ? (tireCfg.optimalLaunchBonusMult || 1.12) : 1.0;
  const maxTractionForceN = car.tireMu * v.massKg * trackCfg.gravity * weightTransferFactor * launchBonusMult;

  let effectiveTractionN = driveForceN;
  if (driveForceN > maxTractionForceN && maxTractionForceN > 0) {
    const excessRatio = (driveForceN - maxTractionForceN) / maxTractionForceN;
    const targetSpin = clamp(excessRatio * 0.9, 0.08, 1.0);
    car.wheelSpin += (targetSpin - car.wheelSpin) * Math.min(1, dt * 14);
    effectiveTractionN = maxTractionForceN * (1 - 0.22 * car.wheelSpin);

    car.tireTempC = clamp(
      car.tireTempC + tireCfg.wheelspinHeatRate * car.wheelSpin * dt,
      tireCfg.ambientTempC,
      tireCfg.maxTempC
    );
  } else {
    car.wheelSpin = Math.max(0, car.wheelSpin - dt * 5.5);
  }

  const aeroDragN = calculateAeroDrag(car.speedMs, v);
  const rollingResN = car.speedMs > 0.05 ? v.rollingResistanceCoeff * v.massKg * trackCfg.gravity : 0;
  const brakeForceN = brake ? (car.finished ? v.maxBrakeForceN * 0.45 : v.maxBrakeForceN) : 0;
  const engineBrakeN = !throttle && car.gear >= 1 && car.speedMs > 0.4 ? 420 + car.rpm * 0.11 : 0;

  let netForceN = effectiveTractionN - aeroDragN - rollingResN - brakeForceN - engineBrakeN;
  if (car.speedMs <= 0.001 && netForceN < 0) {
    netForceN = 0;
  }

  car.accelerationMs2 = netForceN / v.massKg;
  car.speedMs = Math.max(0, prevSpeed + car.accelerationMs2 * dt);

  if (canMoveForward) {
    car.positionM = prevPos + 0.5 * (prevSpeed + car.speedMs) * dt;
  } else {
    car.speedMs = 0;
    car.accelerationMs2 = 0;
    car.positionM = 0;
  }

  // Dynamic suspension squat (negative pitch) on hard acceleration & nose dive (positive pitch) on braking
  const targetPitch = clamp(-car.accelerationMs2 * 0.0028, -0.042, 0.032);
  car.pitchRad += (targetPitch - car.pitchRad) * Math.min(1, dt * 12);

  // Wheel rotation velocity
  const baseWheelOmega = car.speedMs / v.tireRadiusM;
  car.wheelAngularVel = baseWheelOmega * (1 + car.wheelSpin * 0.55) + (car.wheelSpin > 0.05 ? car.wheelSpin * 14 : 0);
  car.wheelAngleRad = (car.wheelAngleRad + car.wheelAngularVel * dt) % TWO_PI;

  // Tire cooling (faster in cold winter air)
  if (!car.isBurningOut && car.wheelSpin < 0.05 && car.tireTempC > tireCfg.ambientTempC) {
    const coolMult = tireCfg.coolMult ?? 1.0;
    const coolRate = (tireCfg.baseCoolRate + car.speedMs * tireCfg.airflowCoolFactor) * coolMult;
    car.tireTempC = Math.max(tireCfg.ambientTempC, car.tireTempC - coolRate * dt);
  }
  car.tireMu = calculateTireMu(car.tireTempC, tireCfg);

  // Brake rotor glow heat during hard high-speed braking
  if (brake && car.speedMs > 10) {
    const heatInput = clamp(car.speedMs / 55, 0.25, 1.2) * 1.45;
    car.brakeHeat = clamp(car.brakeHeat + heatInput * dt, 0, 1);
  } else {
    car.brakeHeat = Math.max(0, car.brakeHeat - 0.55 * dt);
  }

  // 6. FALSE START CHECK
  if (isCountdown && !car.falseStart && car.positionM >= trackCfg.falseStartThresholdM) {
    car.falseStart = true;
  }

  // 7. TELEMETRY RECORDING (Reaction Time, 0-100 km/h, and 400m finish)
  const raceClock = Math.max(0, raceState.raceClockSec);

  if (
    isRacing &&
    !car.falseStart &&
    car.reactionTimeSec === null &&
    ((throttle && !brake && car.gear >= 1) || car.speedMs >= 0.15)
  ) {
    car.reactionTimeSec = Math.max(0.001, raceClock);
  }

  if (car.timeTo100Sec === null && prevSpeed < HUNDRED_KMH_MS && car.speedMs >= HUNDRED_KMH_MS) {
    const frac = (HUNDRED_KMH_MS - prevSpeed) / Math.max(0.0001, car.speedMs - prevSpeed);
    car.timeTo100Sec = Math.max(0.01, raceClock - (1 - frac) * dt);
  }

  if (!car.finished && prevPos < trackCfg.lengthM && car.positionM >= trackCfg.lengthM) {
    const frac = (trackCfg.lengthM - prevPos) / Math.max(0.0001, car.positionM - prevPos);
    car.finished = true;
    car.finishTimeSec = Math.max(0.01, raceClock - (1 - frac) * dt);
    const trapSpeedMs = prevSpeed + (car.speedMs - prevSpeed) * frac;
    car.finishSpeedKmh = trapSpeedMs * 3.6;
  }
}

/**
 * Creates parametric AI driver state scaled to the AI car's own optimal RPM band & boss profile.
 */
export function createAIController(config, rivalVehicleCfg = null, aiProfileOverride = null) {
  const ai = aiProfileOverride || config.ai;
  const v = rivalVehicleCfg || config.vehicle;
  const centerShiftRpm = Math.round((v.optimalShiftMinRpm + v.optimalShiftMaxRpm) * 0.5);
  const jitter = (Math.random() * 2 - 1) * (ai.reactionJitterSec ?? 0.04);
  return {
    aiProfile: ai,
    reactionTimeSec: Math.max(0.12, ai.reactionTimeSec + jitter),
    burnoutTargetTempC: ai.burnoutTargetTempC + (Math.random() * 5 - 2.5),
    burnoutDone: false,
    centerShiftRpm,
    nextShiftRpm: rollShiftRpm(centerShiftRpm, ai.shiftRpmTolerance),
    lastGearRolled: 1
  };
}

function rollShiftRpm(centerRpm, tolerance) {
  const offset = (Math.random() * 2 - 1) * tolerance;
  return centerRpm + offset;
}

/**
 * AI driver decision loop using the exact same controls and shift interface as the player.
 */
export function updateAIControls(aiState, car, raceState, config) {
  const aiCfg = aiState.aiProfile || config.ai;
  const v = car.vehicleCfg || config.vehicle;
  const controls = {
    throttle: false,
    brake: false,
    nos: false
  };

  if (car.finished) {
    controls.brake = true;
    return controls;
  }

  if (car.gear === 0) {
    requestShift(car, 1, config);
  }

  if (raceState.phase === "burnout" || raceState.phase === "countdown") {
    if (!aiState.burnoutDone && car.tireTempC < aiState.burnoutTargetTempC) {
      controls.brake = true;
      controls.throttle = true;
    } else {
      aiState.burnoutDone = true;
      controls.brake = true;
      controls.throttle = false;
    }
    return controls;
  }

  if (raceState.phase === "racing") {
    if (raceState.raceClockSec < aiState.reactionTimeSec) {
      controls.brake = true;
      return controls;
    }

    controls.throttle = true;

    if (car.gear !== aiState.lastGearRolled) {
      aiState.lastGearRolled = car.gear;
      aiState.nextShiftRpm = rollShiftRpm(aiState.centerShiftRpm, aiCfg.shiftRpmTolerance);
    }

    const maxGear = v.gearRatios.length - 1;
    if (car.gear >= 1 && car.gear < maxGear && car.shiftTimer <= 0 && car.rpm >= aiState.nextShiftRpm) {
      requestShift(car, 1, config);
    }

    const speedKmh = car.speedMs * 3.6;
    if (car.gear >= aiCfg.nosTriggerGear && speedKmh >= aiCfg.nosTriggerSpeedKmh && car.nosRemainingSec > 0) {
      controls.nos = true;
    }
  }

  return controls;
}
