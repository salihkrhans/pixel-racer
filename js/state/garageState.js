import {
  CAREER_CHAPTERS,
  CHASSIS_CATALOG,
  CONFIG,
  DEMO_MODE,
  EXHAUST_OPTIONS,
  HEADLIGHT_COLORS,
  INTERCOOLER_OPTIONS,
  NEON_OPTIONS,
  PAINT_COLORS,
  PERFORMANCE_UPGRADES,
  RIM_COLORS,
  RIM_STYLES,
  SPOILER_OPTIONS,
  TINT_OPTIONS
} from "../config.js";
import { sampleTorqueCurve } from "../engine/physicsAlgorithm.js";

const STORAGE_KEY = "gece_vitesi_pixel_drag_garage_v2a";

function findById(list, id) {
  return list.find((item) => item.id === id) || list[0];
}

export function createDefaultGarageState() {
  const allChassis = CHASSIS_CATALOG.map((c) => c.id);
  const allRims = RIM_STYLES.map((r) => r.id);
  const allSpoilers = SPOILER_OPTIONS.map((s) => s.id);
  const allIntercoolers = INTERCOOLER_OPTIONS.map((i) => i.id);
  const allExhausts = EXHAUST_OPTIONS.map((e) => e.id);

  return {
    cash: CONFIG.economy.startingCash,
    ownedChassis: DEMO_MODE ? allChassis : ["jdm_hatch"],
    selectedChassis: "jdm_hatch",
    visuals: {
      paintId: "cyan",
      tintId: "smoke",
      neonId: "cyan",
      headlightColorId: "halogen",
      rimStyle: "six_spoke",
      rimColorId: "silver",
      rideHeight: 0, // -5 (slammed) to +4 (raised)
      spoilerId: "none",
      intercoolerId: "none",
      exhaustId: "stock"
    },
    ownedVisuals: {
      rimStyles: DEMO_MODE ? allRims : ["six_spoke"],
      spoilers: DEMO_MODE ? allSpoilers : ["none"],
      intercoolers: DEMO_MODE ? allIntercoolers : ["none"],
      exhausts: DEMO_MODE ? allExhausts : ["stock"]
    },
    upgrades: {
      engineTurbo: 0,
      tires: 0,
      weight: 0,
      nos: 0
    },
    ownedUpgrades: {
      engineTurbo: DEMO_MODE ? [0, 1, 2, 3] : [0],
      tires: DEMO_MODE ? [0, 1, 2, 3] : [0],
      weight: DEMO_MODE ? [0, 1, 2, 3] : [0],
      nos: DEMO_MODE ? [0, 1, 2, 3] : [0]
    },
    tuning: {
      finalDrive: CONFIG.vehicle.finalDrive
    },
    environment: {
      timeOfDay: "night", // 'day' | 'night'
      season: "summer" // 'summer' | 'winter'
    },
    career: {
      selectedChapterId: CAREER_CHAPTERS[0].id,
      defeatedCrews: []
    }
  };
}

export function loadGarageState() {
  const defaults = createDefaultGarageState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);

    return {
      cash: typeof parsed.cash === "number" && Number.isFinite(parsed.cash) ? Math.max(0, Math.round(parsed.cash)) : defaults.cash,
      ownedChassis: DEMO_MODE
        ? defaults.ownedChassis
        : Array.isArray(parsed.ownedChassis) && parsed.ownedChassis.length > 0
        ? parsed.ownedChassis
        : defaults.ownedChassis,
      selectedChassis: parsed.selectedChassis || defaults.selectedChassis,
      visuals: { ...defaults.visuals, ...(parsed.visuals || {}) },
      ownedVisuals: DEMO_MODE
        ? defaults.ownedVisuals
        : {
            rimStyles: parsed.ownedVisuals?.rimStyles || defaults.ownedVisuals.rimStyles,
            spoilers: parsed.ownedVisuals?.spoilers || defaults.ownedVisuals.spoilers,
            intercoolers: parsed.ownedVisuals?.intercoolers || defaults.ownedVisuals.intercoolers,
            exhausts: parsed.ownedVisuals?.exhausts || defaults.ownedVisuals.exhausts
          },
      upgrades: { ...defaults.upgrades, ...(parsed.upgrades || {}) },
      ownedUpgrades: DEMO_MODE
        ? defaults.ownedUpgrades
        : {
            engineTurbo: parsed.ownedUpgrades?.engineTurbo || defaults.ownedUpgrades.engineTurbo,
            tires: parsed.ownedUpgrades?.tires || defaults.ownedUpgrades.tires,
            weight: parsed.ownedUpgrades?.weight || defaults.ownedUpgrades.weight,
            nos: parsed.ownedUpgrades?.nos || defaults.ownedUpgrades.nos
          },
      tuning: {
        finalDrive:
          typeof parsed.tuning?.finalDrive === "number"
            ? Math.max(CONFIG.vehicle.minFinalDrive, Math.min(CONFIG.vehicle.maxFinalDrive, parsed.tuning.finalDrive))
            : defaults.tuning.finalDrive
      },
      environment: {
        timeOfDay: parsed.environment?.timeOfDay === "day" ? "day" : "night",
        season: parsed.environment?.season === "winter" ? "winter" : "summer"
      },
      career: {
        selectedChapterId: CAREER_CHAPTERS.some((c) => c.id === parsed.career?.selectedChapterId)
          ? parsed.career.selectedChapterId
          : defaults.career.selectedChapterId,
        defeatedCrews: Array.isArray(parsed.career?.defeatedCrews)
          ? parsed.career.defeatedCrews.filter((id) => CAREER_CHAPTERS.some((c) => c.id === id))
          : []
      }
    };
  } catch {
    return defaults;
  }
}

export function saveGarageState(state) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

export function formatCurrency(amount) {
  return `${Math.round(amount).toLocaleString("tr-TR")} ₺`;
}

export function resolveVisualSpec(visuals, chassisId) {
  const chassis = findById(CHASSIS_CATALOG, chassisId);
  return {
    chassisId: chassis.id,
    drivetrain: chassis.drivetrain || "RWD",
    paint: findById(PAINT_COLORS, visuals.paintId),
    tint: findById(TINT_OPTIONS, visuals.tintId),
    neon: findById(NEON_OPTIONS, visuals.neonId),
    headlightColor: findById(HEADLIGHT_COLORS, visuals.headlightColorId),
    rimStyle: findById(RIM_STYLES, visuals.rimStyle).id,
    rimColor: findById(RIM_COLORS, visuals.rimColorId),
    rideHeight: Math.max(-5, Math.min(4, Number(visuals.rideHeight) || 0)),
    spoilerId: findById(SPOILER_OPTIONS, visuals.spoilerId).id,
    intercoolerId: findById(INTERCOOLER_OPTIONS, visuals.intercoolerId).id,
    exhaustId: findById(EXHAUST_OPTIONS, visuals.exhaustId).id
  };
}

/**
 * Computes effective physics vehicle config and summary stats from garage state.
 */
export function buildEffectiveVehicleConfig(garageState, baseConfig = CONFIG) {
  const baseV = baseConfig.vehicle;
  const chassis = findById(CHASSIS_CATALOG, garageState.selectedChassis);
  const spoiler = findById(SPOILER_OPTIONS, garageState.visuals.spoilerId);
  const intercooler = findById(INTERCOOLER_OPTIONS, garageState.visuals.intercoolerId);
  const exhaust = findById(EXHAUST_OPTIONS, garageState.visuals.exhaustId);

  const enginePart = PERFORMANCE_UPGRADES.engineTurbo.levels[garageState.upgrades.engineTurbo] || PERFORMANCE_UPGRADES.engineTurbo.levels[0];
  const tirePart = PERFORMANCE_UPGRADES.tires.levels[garageState.upgrades.tires] || PERFORMANCE_UPGRADES.tires.levels[0];
  const weightPart = PERFORMANCE_UPGRADES.weight.levels[garageState.upgrades.weight] || PERFORMANCE_UPGRADES.weight.levels[0];
  const nosPart = PERFORMANCE_UPGRADES.nos.levels[garageState.upgrades.nos] || PERFORMANCE_UPGRADES.nos.levels[0];

  const redlineRpm = chassis.redlineRpm + enginePart.redlineDelta;
  const revLimiterRpm = redlineRpm + 250;
  const maxDisplayRpm = Math.ceil((revLimiterRpm + 300) / 500) * 500;
  const optimalShiftMinRpm = Math.round(redlineRpm - 900);
  const optimalShiftMaxRpm = Math.round(redlineRpm - 150);

  const totalTorqueMult = chassis.torqueScale * enginePart.torqueMult * intercooler.torqueBonus * exhaust.torqueBonus;
  const baseRedlineSpan = baseV.revLimiterRpm - baseV.idleRpm;
  const newRedlineSpan = revLimiterRpm - baseV.idleRpm;

  const torqueCurve = baseV.torqueCurve.map(([rpm, torqueNm]) => {
    const frac = (rpm - baseV.idleRpm) / baseRedlineSpan;
    const mappedRpm = Math.round(baseV.idleRpm + frac * newRedlineSpan);
    const bandBias = chassis.lowEndBias * (1 - frac) + chassis.highEndBias * frac;
    const scaledTorque = Math.round(torqueNm * totalTorqueMult * bandBias);
    return [mappedRpm, scaledTorque];
  });

  const massKg = Math.max(820, chassis.massKg + weightPart.massDelta);
  const dragCoeff = Math.max(0.24, Number((chassis.dragCoeff + spoiler.dragDelta).toFixed(3)));
  const peakMu = Number((tirePart.peakMu + spoiler.gripDelta).toFixed(2));
  const coldMu = Number((tirePart.coldMu + spoiler.gripDelta * 0.5).toFixed(2));
  const finalDrive = Number(garageState.tuning.finalDrive.toFixed(2));

  const envSeason = garageState.environment?.season === "winter" ? "winter" : "summer";
  const weatherCfg = baseConfig.environment.weatherPhysics[envSeason] || baseConfig.environment.weatherPhysics.summer;

  const effectiveVehicle = {
    ...baseV,
    chassisName: chassis.name,
    drivetrain: chassis.drivetrain || "RWD",
    massKg,
    idleRpm: baseV.idleRpm,
    optimalShiftMinRpm,
    optimalShiftMaxRpm,
    redlineRpm,
    revLimiterRpm,
    revLimiterHz: chassis.revLimiterHz || baseV.revLimiterHz || 12.2,
    maxDisplayRpm,
    finalDrive,
    dragCoeff,
    frontalAreaM2: chassis.frontalAreaM2,
    nosTorqueMult: nosPart.mult,
    nosDurationSec: nosPart.duration,
    torqueCurve,
    tire: {
      ...baseV.tire,
      ambientTempC: weatherCfg.ambientTempC,
      trackFrictionMult: weatherCfg.frictionMult,
      coolMult: weatherCfg.coolMult,
      coldMu,
      peakMu,
      overheatMinMu: Number(Math.max(0.66, peakMu * 0.54).toFixed(2))
    }
  };

  const dyno = computeDynoSummary(effectiveVehicle);

  return {
    vehicle: effectiveVehicle,
    visual: resolveVisualSpec(garageState.visuals, garageState.selectedChassis),
    stats: {
      maxHp: dyno.maxHp,
      maxHpRpm: dyno.maxHpRpm,
      maxTorqueNm: dyno.maxTorqueNm,
      maxTorqueRpm: dyno.maxTorqueRpm,
      massKg,
      peakMu,
      finalDrive,
      estimatedZeroToHundredSec: dyno.estimatedZeroToHundredSec,
      theoreticalTopSpeedKmh: dyno.theoreticalTopSpeedKmh,
      estimatedQuarterTimeSec: dyno.estimatedQuarterTimeSec,
      estimatedTrapSpeedKmh: dyno.estimatedTrapSpeedKmh,
      hitsLimiterBefore400m: dyno.hitsLimiterBefore400m
    }
  };
}

/**
 * Generates HP & Torque curve points across the engine RPM range and estimates 0-100 km/h, top speed, and 400m trap speed.
 */
export function computeDynoSummary(vehicleCfg) {
  const points = [];
  let maxHp = 0;
  let maxHpRpm = vehicleCfg.idleRpm;
  let maxTorqueNm = 0;
  let maxTorqueRpm = vehicleCfg.idleRpm;

  const step = 150;
  for (let rpm = vehicleCfg.idleRpm; rpm <= vehicleCfg.redlineRpm; rpm += step) {
    const torqueNm = sampleTorqueCurve(rpm, vehicleCfg.torqueCurve);
    // Mechanical horsepower: HP = (T_Nm * RPM) / 7127
    const hp = (torqueNm * rpm) / 7127;
    points.push({ rpm, torqueNm, hp });

    if (hp > maxHp) {
      maxHp = hp;
      maxHpRpm = rpm;
    }
    if (torqueNm > maxTorqueNm) {
      maxTorqueNm = torqueNm;
      maxTorqueRpm = rpm;
    }
  }

  // Theoretical top gear speed at redline with current Final Drive
  const topGearRatio = vehicleCfg.gearRatios[vehicleCfg.gearRatios.length - 1] * vehicleCfg.finalDrive;
  const wheelCirc = Math.PI * 2 * vehicleCfg.tireRadiusM;
  const theoreticalTopSpeedKmh = Math.round(((vehicleCfg.redlineRpm / Math.max(0.1, topGearRatio)) / 60) * wheelCirc * 3.6);

  // Fast physics rollout estimate for 0-100 km/h and 400m trap speed (warm tires, optimal shifts, no NOS)
  const rollout = estimateQuarterMileRollout(vehicleCfg);

  return {
    points,
    maxHp: Math.round(maxHp),
    maxHpRpm,
    maxTorqueNm: Math.round(maxTorqueNm),
    maxTorqueRpm,
    theoreticalTopSpeedKmh,
    estimatedZeroToHundredSec: rollout.zeroToHundredSec,
    estimatedQuarterTimeSec: rollout.quarterTimeSec,
    estimatedTrapSpeedKmh: rollout.trapSpeedKmh,
    hitsLimiterBefore400m: rollout.hitsLimiterBefore400m
  };
}

function estimateQuarterMileRollout(v) {
  const dt = 0.015;
  let posM = 0;
  let speedMs = 0;
  let gear = 1;
  let shiftTimer = 0;
  let elapsed = 0;
  let zeroToHundredSec = null;
  let hitsLimiterBefore400m = false;
  const target100Ms = 100 / 3.6;
  const wheelCirc = Math.PI * 2 * v.tireRadiusM;
  const maxGear = v.gearRatios.length - 1;
  const maxGrip = v.tire.peakMu * v.massKg * 9.81 * 1.07;

  while (posM < 400 && elapsed < 25) {
    elapsed += dt;
    if (shiftTimer > 0) {
      shiftTimer -= dt;
      posM += speedMs * dt;
      continue;
    }

    const totalRatio = v.gearRatios[gear] * v.finalDrive;
    const coupledRpm = (speedMs / wheelCirc) * 60 * totalRatio;
    const topGearLimiter = gear === maxGear && coupledRpm >= v.revLimiterRpm - 30;
    if (topGearLimiter) {
      hitsLimiterBefore400m = true;
    }

    const rpm = Math.max(speedMs < 5 ? 4200 : v.idleRpm, Math.min(v.revLimiterRpm, coupledRpm));
    let driveF = 0;
    if (!topGearLimiter) {
      const torque = sampleTorqueCurve(rpm, v.torqueCurve);
      driveF = (torque * totalRatio * v.drivetrainEfficiency) / v.tireRadiusM;
    }

    const tractionF = driveF > maxGrip ? maxGrip * 0.92 : driveF;
    const dragF = 0.5 * v.airDensity * v.dragCoeff * v.frontalAreaM2 * speedMs * speedMs;
    const rollF = v.rollingResistanceCoeff * v.massKg * 9.81;
    const accel = (tractionF - dragF - rollF) / v.massKg;
    speedMs = Math.max(0, speedMs + accel * dt);
    posM += speedMs * dt;

    if (zeroToHundredSec === null && speedMs >= target100Ms) {
      zeroToHundredSec = elapsed;
    }

    if (coupledRpm >= v.optimalShiftMinRpm + 350 && gear < maxGear) {
      gear++;
      shiftTimer = v.shiftDelaySec;
    }
  }

  return {
    zeroToHundredSec: Number((zeroToHundredSec ?? elapsed).toFixed(2)),
    quarterTimeSec: Number(elapsed.toFixed(2)),
    trapSpeedKmh: Math.round(speedMs * 3.6),
    hitsLimiterBefore400m
  };
}

export function getActiveCareerChapter(garageState) {
  const id = garageState?.career?.selectedChapterId;
  return CAREER_CHAPTERS.find((c) => c.id === id) || CAREER_CHAPTERS[0];
}

/**
 * Builds the exact customized boss rival car, visual spec, and AI profile for the active career chapter.
 */
export function buildBossRivalSetup(garageState, baseConfig = CONFIG) {
  const chapter = getActiveCareerChapter(garageState);

  const syntheticBossState = {
    selectedChassis: chapter.chassisId,
    visuals: chapter.visuals,
    upgrades: chapter.upgrades,
    tuning: { finalDrive: chapter.finalDrive },
    environment: garageState.environment || { timeOfDay: "night", season: "summer" }
  };

  const bossBuild = buildEffectiveVehicleConfig(syntheticBossState, baseConfig);
  const tune = chapter.ai?.torqueTune ?? 1.0;

  const bossVehicle = {
    ...bossBuild.vehicle,
    torqueCurve: bossBuild.vehicle.torqueCurve.map(([rpm, t]) => [rpm, Math.round(t * tune)])
  };

  return {
    chapter,
    vehicle: bossVehicle,
    visual: bossBuild.visual,
    aiProfile: {
      ...baseConfig.ai,
      ...chapter.ai
    }
  };
}
