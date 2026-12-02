import { createSoundEngine } from "./audio/soundEngine.js";
import { CONFIG } from "./config.js";
import {
  createAIController,
  createCarState,
  requestShift,
  stepCarPhysics,
  updateAIControls
} from "./engine/physicsAlgorithm.js";
import {
  buildBossRivalSetup,
  buildEffectiveVehicleConfig,
  formatCurrency,
  getActiveCareerChapter,
  loadGarageState,
  saveGarageState
} from "./state/garageState.js";
import { createGarageUI } from "./ui/garageUI.js";
import { renderFrame } from "./ui/renderer.js";

// Screens
const menuScreen = document.getElementById("menuScreen");
const garageScreen = document.getElementById("garageScreen");
const raceScreen = document.getElementById("raceScreen");

// Race canvas
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
ctx.imageSmoothingEnabled = false;

// Summary DOM references
const summaryOverlay = document.getElementById("summaryOverlay");
const summaryChapter = document.getElementById("summaryChapter");
const summaryWinner = document.getElementById("summaryWinner");
const summaryNote = document.getElementById("summaryNote");
const summaryPayout = document.getElementById("summaryPayout");
const raceCareerBadge = document.getElementById("raceCareerBadge");
const pReactionTime = document.getElementById("pReactionTime");
const oReactionTime = document.getElementById("oReactionTime");
const pQuarterTime = document.getElementById("pQuarterTime");
const oQuarterTime = document.getElementById("oQuarterTime");
const pZeroHundred = document.getElementById("pZeroHundred");
const oZeroHundred = document.getElementById("oZeroHundred");
const pTrapSpeed = document.getElementById("pTrapSpeed");
const oTrapSpeed = document.getElementById("oTrapSpeed");
const summaryRestartBtn = document.getElementById("summaryRestartBtn");
const summaryGarageBtn = document.getElementById("summaryGarageBtn");

// Control buttons
const btnThrottle = document.getElementById("btnThrottle");
const btnBrake = document.getElementById("btnBrake");
const btnShiftDown = document.getElementById("btnShiftDown");
const btnShiftUp = document.getElementById("btnShiftUp");
const btnNos = document.getElementById("btnNos");
const btnRestart = document.getElementById("btnRestart");
const btnRaceGarage = document.getElementById("btnRaceGarage");
const btnSkipWarmup = document.getElementById("btnSkipWarmup");

// Procedural Web Audio API Sound Engine
const soundEngine = createSoundEngine();
const muteToggleButtons = Array.from(document.querySelectorAll("[data-mute-toggle]"));

function syncMuteButtons() {
  const isMuted = soundEngine.isMuted();
  for (const btn of muteToggleButtons) {
    btn.textContent = isMuted ? "🔇" : "🔊";
    btn.classList.toggle("is-muted", isMuted);
    btn.setAttribute("aria-label", isMuted ? "Sesi Aç" : "Sesi Kapat");
  }
}

for (const btn of muteToggleButtons) {
  btn.addEventListener("click", () => {
    soundEngine.toggleMute();
    syncMuteButtons();
  });
}

// Safely unlock/resume AudioContext on first user interaction
const unlockAudioOnce = () => {
  soundEngine.unlock();
};
window.addEventListener("pointerdown", unlockAudioOnce, { passive: true });
window.addEventListener("keydown", unlockAudioOnce, { passive: true });
syncMuteButtons();

// Persistent Garage State
const garageState = loadGarageState();
let appMode = "menu"; // 'menu' | 'garage' | 'race'

// Weather & Time UI controls (synchronized between Ana Menü and Race top bar)
const envTimeButtons = Array.from(document.querySelectorAll("[data-env-time]"));
const envSeasonButtons = Array.from(document.querySelectorAll("[data-env-season]"));
const raceEnvBadge = document.getElementById("raceEnvBadge");

function syncEnvironmentUI() {
  const env = garageState.environment;
  for (const btn of envTimeButtons) {
    btn.classList.toggle("is-active", btn.dataset.envTime === env.timeOfDay);
  }
  for (const btn of envSeasonButtons) {
    btn.classList.toggle("is-active", btn.dataset.envSeason === env.season);
  }
  if (raceEnvBadge) {
    const sText = env.season === "winter" ? "Kış" : "Yaz";
    const tText = env.timeOfDay === "night" ? "Gece" : "Gündüz";
    const wCfg = CONFIG.environment.weatherPhysics[env.season];
    const gripNote = env.season === "winter" ? " • Soğuk Pist (%96)" : "";
    raceEnvBadge.textContent = `${sText} ${tText} • Asfalt ${wCfg.ambientTempC}°C${gripNote}`;
  }
}

function applyEnvironmentToActiveCars() {
  if (!playerCar || !opponentCar) return;
  const wCfg = CONFIG.environment.weatherPhysics[garageState.environment.season];
  for (const car of [playerCar, opponentCar]) {
    const prevAmbient = car.vehicleCfg.tire.ambientTempC;
    car.vehicleCfg.tire.ambientTempC = wCfg.ambientTempC;
    car.vehicleCfg.tire.trackFrictionMult = wCfg.frictionMult;
    car.vehicleCfg.tire.coolMult = wCfg.coolMult;
    // If still pre-launch and tires haven't been warmed yet, sync starting tire temperature
    if (raceState && (raceState.phase === "burnout" || raceState.phase === "countdown") && Math.abs(car.tireTempC - prevAmbient) < 2) {
      car.tireTempC = wCfg.ambientTempC;
    }
  }
}

for (const btn of envTimeButtons) {
  btn.addEventListener("click", () => {
    garageState.environment.timeOfDay = btn.dataset.envTime === "day" ? "day" : "night";
    saveGarageState(garageState);
    syncEnvironmentUI();
  });
}

for (const btn of envSeasonButtons) {
  btn.addEventListener("click", () => {
    garageState.environment.season = btn.dataset.envSeason === "winter" ? "winter" : "summer";
    saveGarageState(garageState);
    syncEnvironmentUI();
    applyEnvironmentToActiveCars();
  });
}

// Input state
const keyInput = {
  throttle: false,
  brake: false,
  nos: false
};

const pointerHoldMap = {
  throttle: new Set(),
  brake: new Set(),
  nos: new Set()
};

function clearAllInputs() {
  keyInput.throttle = false;
  keyInput.brake = false;
  keyInput.nos = false;
  pointerHoldMap.throttle.clear();
  pointerHoldMap.brake.clear();
  pointerHoldMap.nos.clear();
  syncButtonHighlights();
}

function getPlayerControls() {
  return {
    throttle: keyInput.throttle || pointerHoldMap.throttle.size > 0,
    brake: keyInput.brake || pointerHoldMap.brake.size > 0,
    nos: keyInput.nos || pointerHoldMap.nos.size > 0
  };
}

function syncButtonHighlights() {
  const ctrl = getPlayerControls();
  btnThrottle.classList.toggle("is-active", ctrl.throttle);
  btnBrake.classList.toggle("is-active", ctrl.brake);
  btnNos.classList.toggle("is-active", ctrl.nos);
}

// Race state
let playerCar;
let opponentCar;
let aiState;
let raceState;
let activeChapter;

function createRaceState() {
  return {
    phase: "burnout",
    burnoutDurationSec: CONFIG.track.burnoutWindowSec,
    phaseTimerSec: 0,
    amberLit: 0,
    greenLit: false,
    raceClockSec: 0,
    visualClockSec: 0,
    summaryShown: false,
    skidmarks: [],
    lastSkidByLane: { player: null, opponent: null },
    sparks: [],
    camera: {
      punchOffsetPx: 0,
      nosPullBackPx: 0,
      nosIntensity: 0,
      launchPunched: false
    }
  };
}

function emitExhaustSparks(car, laneGroundY) {
  const colors = ["#fef08a", "#fb923c", "#facc15"];
  const count = 3;
  for (let i = 0; i < count; i++) {
    if (raceState.sparks.length >= 60) break;
    raceState.sparks.push({
      xM: car.positionM - 3.1,
      yPx: laneGroundY - 12 + (Math.random() * 4 - 2),
      vxMs: car.speedMs - (14 + Math.random() * 14),
      vyPx: -(18 + Math.random() * 34),
      groundY: laneGroundY - 1,
      life: 0.24 + Math.random() * 0.16,
      maxLife: 0.4,
      color: colors[i % colors.length],
      w: i === 0 ? 3 : 2,
      h: 2
    });
  }
}

function updateSparks(dt) {
  const list = raceState.sparks;
  for (let i = list.length - 1; i >= 0; i--) {
    const sp = list[i];
    sp.life -= dt;
    if (sp.life <= 0) {
      list.splice(i, 1);
      continue;
    }
    sp.xM += sp.vxMs * dt;
    sp.vyPx += 220 * dt;
    sp.yPx += sp.vyPx * dt;
    if (sp.yPx >= sp.groundY) {
      sp.yPx = sp.groundY;
      sp.vyPx = -Math.abs(sp.vyPx) * 0.35;
    }
  }
}

function recordSkidmark(car, lane) {
  if (!car.isBurningOut && car.wheelSpin <= 0.22) return;
  const alpha = car.isBurningOut ? 0.52 : Math.min(0.48, car.wheelSpin * 0.55);
  const pos = car.positionM;
  const last = raceState.lastSkidByLane[lane];
  if (last && Math.abs(pos - last.endM) < 0.85) {
    last.endM = Math.max(last.endM, pos + 0.45);
    last.alpha = Math.max(last.alpha, alpha);
  } else if (raceState.skidmarks.length < 180) {
    const seg = {
      lane,
      isFwd: car.vehicleCfg?.drivetrain === "FWD",
      startM: Math.max(0, pos - 0.25),
      endM: pos + 0.45,
      alpha
    };
    raceState.skidmarks.push(seg);
    raceState.lastSkidByLane[lane] = seg;
  }
}

function syncSkipWarmupButton() {
  if (!btnSkipWarmup) return;
  const show = appMode === "race" && raceState && raceState.phase === "burnout" && !raceState.summaryShown;
  btnSkipWarmup.classList.toggle("hidden", !show);
}

function skipWarmupToCountdown() {
  if (!raceState || raceState.phase !== "burnout") return;
  raceState.phase = "countdown";
  raceState.phaseTimerSec = 0;
  raceState.amberLit = 1;
  soundEngine.playCountdownBeep(false);
  syncSkipWarmupButton();
}

function resetRace() {
  clearAllInputs();
  const playerBuild = buildEffectiveVehicleConfig(garageState, CONFIG);
  const bossSetup = buildBossRivalSetup(garageState, CONFIG);
  activeChapter = bossSetup.chapter;

  playerCar = createCarState("player", "SEN", CONFIG, playerBuild.vehicle, playerBuild.visual);
  opponentCar = createCarState("opponent", activeChapter.rivalName, CONFIG, bossSetup.vehicle, bossSetup.visual);
  aiState = createAIController(CONFIG, bossSetup.vehicle, bossSetup.aiProfile);
  raceState = createRaceState();

  if (raceCareerBadge) {
    const defeated = (garageState.career?.defeatedCrews || []).includes(activeChapter.id);
    raceCareerBadge.textContent = `${activeChapter.title} • ${activeChapter.rivalName} (${formatCurrency(activeChapter.winReward)})${defeated ? " ✓" : ""}`;
  }

  summaryOverlay.classList.add("hidden");
  summaryWinner.className = "summary-winner";
  summaryNote.textContent = "";
  summaryPayout.textContent = "";
  syncSkipWarmupButton();
}

function formatSeconds(val) {
  return val === null || val === undefined ? "-" : `${val.toFixed(3)} sn`;
}

function formatSpeed(val) {
  return val === null || val === undefined ? "-" : `${val.toFixed(1)} km/s`;
}

function showRaceSummary() {
  raceState.summaryShown = true;
  raceState.phase = "finished";

  const chapter = activeChapter || getActiveCareerChapter(garageState);
  if (summaryChapter) {
    summaryChapter.textContent = `${chapter.title} (${chapter.league}) • Rakip: ${chapter.rivalName}`;
  }

  // Populate 400m Drag Time-Slip (Tepki Süresi, 0-100 km/s, 400m Süre, Bitiş Hızı)
  const resetRowStyle = (el) => {
    if (!el) return;
    el.classList.remove("is-best", "is-foul");
  };
  [pReactionTime, oReactionTime, pZeroHundred, oZeroHundred, pQuarterTime, oQuarterTime, pTrapSpeed, oTrapSpeed].forEach(
    resetRowStyle
  );

  if (pReactionTime) {
    if (playerCar.falseStart) {
      pReactionTime.textContent = "FAUL!";
      pReactionTime.classList.add("is-foul");
    } else {
      pReactionTime.textContent = formatSeconds(playerCar.reactionTimeSec);
    }
  }
  if (oReactionTime) {
    if (opponentCar.falseStart) {
      oReactionTime.textContent = "FAUL!";
      oReactionTime.classList.add("is-foul");
    } else {
      oReactionTime.textContent = formatSeconds(opponentCar.reactionTimeSec);
    }
  }

  pZeroHundred.textContent = formatSeconds(playerCar.timeTo100Sec);
  oZeroHundred.textContent = formatSeconds(opponentCar.timeTo100Sec);
  pQuarterTime.textContent = formatSeconds(playerCar.finishTimeSec);
  oQuarterTime.textContent = formatSeconds(opponentCar.finishTimeSec);
  pTrapSpeed.textContent = formatSpeed(playerCar.finishSpeedKmh);
  oTrapSpeed.textContent = formatSpeed(opponentCar.finishSpeedKmh);

  // Subtle green highlight for the winning split on each metric
  if (!playerCar.falseStart && !opponentCar.falseStart && playerCar.reactionTimeSec !== null && opponentCar.reactionTimeSec !== null) {
    if (playerCar.reactionTimeSec < opponentCar.reactionTimeSec) pReactionTime?.classList.add("is-best");
    else if (opponentCar.reactionTimeSec < playerCar.reactionTimeSec) oReactionTime?.classList.add("is-best");
  }
  if (playerCar.timeTo100Sec !== null && opponentCar.timeTo100Sec !== null) {
    if (playerCar.timeTo100Sec < opponentCar.timeTo100Sec) pZeroHundred.classList.add("is-best");
    else if (opponentCar.timeTo100Sec < playerCar.timeTo100Sec) oZeroHundred.classList.add("is-best");
  }
  if (playerCar.finishTimeSec !== null && opponentCar.finishTimeSec !== null) {
    if (playerCar.finishTimeSec < opponentCar.finishTimeSec) pQuarterTime.classList.add("is-best");
    else if (opponentCar.finishTimeSec < playerCar.finishTimeSec) oQuarterTime.classList.add("is-best");
  }
  if (playerCar.finishSpeedKmh !== null && opponentCar.finishSpeedKmh !== null) {
    if (playerCar.finishSpeedKmh > opponentCar.finishSpeedKmh) pTrapSpeed.classList.add("is-best");
    else if (opponentCar.finishSpeedKmh > playerCar.finishSpeedKmh) oTrapSpeed.classList.add("is-best");
  }

  summaryWinner.className = "summary-winner";
  summaryNote.textContent = "";

  let playerWon = false;
  let payout = chapter.participationReward;
  let payoutReason = "Katılım Ödülü";

  if (playerCar.falseStart && !opponentCar.falseStart) {
    summaryWinner.textContent = `${chapter.rivalName.toUpperCase("tr-TR")} KAZANDI`;
    summaryWinner.classList.add("is-loss");
    summaryNote.textContent = "Erken kalkış (Faul) nedeniyle diskalifiye oldun.";
  } else if (opponentCar.falseStart && !playerCar.falseStart) {
    playerWon = true;
    summaryWinner.textContent = "SEN KAZANDIN! • EKİP YENİLDİ ✓";
    summaryNote.textContent = `${chapter.rivalName} erken kalkış faulü yaptı.`;
  } else if (playerCar.finishTimeSec !== null && opponentCar.finishTimeSec !== null) {
    const diff = playerCar.finishTimeSec - opponentCar.finishTimeSec;
    if (Math.abs(diff) < 0.002) {
      summaryWinner.textContent = "BERABERE!";
      summaryWinner.classList.add("is-draw");
      payout = Math.round(chapter.winReward * 0.5);
      payoutReason = "Beraberlik Ödülü";
    } else if (diff < 0) {
      playerWon = true;
      summaryWinner.textContent = "SEN KAZANDIN! • EKİP YENİLDİ ✓";
      summaryNote.textContent = `Fark: -${Math.abs(diff).toFixed(3)} sn`;
    } else {
      summaryWinner.textContent = `${chapter.rivalName.toUpperCase("tr-TR")} KAZANDI`;
      summaryWinner.classList.add("is-loss");
      summaryNote.textContent = `Fark: +${Math.abs(diff).toFixed(3)} sn`;
    }
  } else if (playerCar.finished) {
    playerWon = true;
    summaryWinner.textContent = "SEN KAZANDIN! • EKİP YENİLDİ ✓";
  } else {
    summaryWinner.textContent = `${chapter.rivalName.toUpperCase("tr-TR")} KAZANDI`;
    summaryWinner.classList.add("is-loss");
  }

  if (playerWon) {
    payout = chapter.winReward;
    payoutReason = `${chapter.title} Galibiyet Ödülü`;
    if (!garageState.career.defeatedCrews.includes(chapter.id)) {
      garageState.career.defeatedCrews.push(chapter.id);
    }
  }

  garageState.cash += payout;
  saveGarageState(garageState);
  garageUI.refresh();
  soundEngine.playFinishChime(playerWon);

  summaryPayout.textContent = `${payoutReason}: +${formatCurrency(payout)}  |  Güncel Bakiye: ${formatCurrency(garageState.cash)}`;
  summaryOverlay.classList.remove("hidden");
}

function stepSimulation(dt) {
  const track = CONFIG.track;
  raceState.visualClockSec += dt;

  const prevAmberLit = raceState.amberLit;
  const prevPhase = raceState.phase;
  const prevPlayerFoul = playerCar.falseStart;

  if (raceState.phase === "burnout") {
    raceState.phaseTimerSec += dt;
    if (raceState.phaseTimerSec >= track.burnoutWindowSec) {
      skipWarmupToCountdown();
    }
  } else if (raceState.phase === "countdown") {
    raceState.phaseTimerSec += dt;
    const totalCountdown = track.amberCount * track.amberIntervalSec;
    raceState.amberLit = Math.min(
      track.amberCount,
      Math.floor(raceState.phaseTimerSec / track.amberIntervalSec) + 1
    );
    if (raceState.amberLit > prevAmberLit) {
      soundEngine.playCountdownBeep(false);
    }

    if (raceState.phaseTimerSec >= totalCountdown) {
      raceState.phase = "racing";
      raceState.phaseTimerSec = 0;
      raceState.greenLit = true;
      raceState.raceClockSec = 0;
      if (prevPhase !== "racing") {
        soundEngine.playCountdownBeep(true);
      }
    }
  } else if (raceState.phase === "racing") {
    raceState.raceClockSec += dt;
  }

  const playerControls = getPlayerControls();
  const aiControls = updateAIControls(aiState, opponentCar, raceState, CONFIG);

  stepCarPhysics(playerCar, playerControls, raceState, dt, CONFIG);
  stepCarPhysics(opponentCar, aiControls, raceState, dt, CONFIG);

  if (!prevPlayerFoul && playerCar.falseStart) {
    soundEngine.playFoulBuzz();
  }

  recordSkidmark(playerCar, "player");
  recordSkidmark(opponentCar, "opponent");

  // Emit bright exhaust spark particles & upshift backfire audio (rev-limiter triggers rhythmic playLimiterPop)
  if (playerCar.sparkBurstPending) {
    playerCar.sparkBurstPending = false;
    emitExhaustSparks(playerCar, 360);
    if (!playerCar.revLimiterActive) {
      soundEngine.playBackfirePop(playerCar.visualSpec?.exhaustId || garageState.visuals.exhaustId);
    }
  }
  if (opponentCar.sparkBurstPending) {
    opponentCar.sparkBurstPending = false;
    emitExhaustSparks(opponentCar, 272);
  }
  updateSparks(dt);

  // Camera Punch (green-light launch recoil) & NOS Pull-Back + Speed Streak Intensity
  const cam = raceState.camera;
  if (raceState.phase === "racing" && !cam.launchPunched && playerCar.speedMs > 1.2) {
    cam.launchPunched = true;
    cam.punchOffsetPx = -16;
  }
  cam.punchOffsetPx *= Math.exp(-8.5 * dt);
  if (Math.abs(cam.punchOffsetPx) < 0.1) cam.punchOffsetPx = 0;

  const targetPullBack = playerCar.nosActive ? -36 : 0;
  cam.nosPullBackPx += (targetPullBack - cam.nosPullBackPx) * Math.min(1, dt * 6.5);

  const targetNosIntensity = playerCar.nosActive ? 1 : 0;
  cam.nosIntensity += (targetNosIntensity - cam.nosIntensity) * Math.min(1, dt * 8);

  if (!raceState.summaryShown && playerCar.finished) {
    const rivalDone = opponentCar.finished;
    const graceExpired =
      playerCar.finishTimeSec !== null &&
      raceState.raceClockSec - playerCar.finishTimeSec >= 2.5;
    if (rivalDone || graceExpired) {
      showRaceSummary();
    }
  }
}

// =========================================================================
// SCREEN NAVIGATION
// =========================================================================
function setAppMode(nextMode) {
  appMode = nextMode;
  clearAllInputs();

  menuScreen.classList.toggle("hidden", appMode !== "menu");
  garageScreen.classList.toggle("hidden", appMode !== "garage");
  raceScreen.classList.toggle("hidden", appMode !== "race");

  if (appMode === "race") {
    resetRace();
  } else {
    syncSkipWarmupButton();
    soundEngine.silenceLoops();
    garageUI.refresh();
  }
}

const garageUI = createGarageUI({
  garageState,
  soundEngine,
  onNavigateRace: () => setAppMode("race"),
  onNavigateMenu: () => setAppMode("menu"),
  onStateChanged: () => {}
});

document.getElementById("btnMenuStartRace").addEventListener("click", () => setAppMode("race"));
document.getElementById("btnMenuOpenGarage").addEventListener("click", () => setAppMode("garage"));

// =========================================================================
// KEYBOARD CONTROLS (RACE MODE)
// =========================================================================
window.addEventListener("keydown", (e) => {
  if (appMode !== "race") return;

  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) {
    e.preventDefault();
  }

  switch (e.code) {
    case "KeyW":
    case "ArrowUp":
      keyInput.throttle = true;
      break;
    case "KeyS":
    case "ArrowDown":
      keyInput.brake = true;
      break;
    case "Space":
      keyInput.nos = true;
      break;
    case "KeyE":
    case "ArrowRight":
      if (!e.repeat) {
        triggerPlayerShift(1);
        flashButton(btnShiftUp);
      }
      break;
    case "KeyQ":
    case "ArrowLeft":
      if (!e.repeat) {
        triggerPlayerShift(-1);
        flashButton(btnShiftDown);
      }
      break;
    case "KeyR":
      if (!e.repeat) {
        resetRace();
        flashButton(btnRestart);
      }
      break;
    case "Enter":
      if (!e.repeat && raceState && raceState.phase === "burnout") {
        skipWarmupToCountdown();
      }
      break;
    case "Escape":
      if (!e.repeat) {
        setAppMode("garage");
      }
      break;
    default:
      break;
  }
  syncButtonHighlights();
});

window.addEventListener("keyup", (e) => {
  if (appMode !== "race") return;
  switch (e.code) {
    case "KeyW":
    case "ArrowUp":
      keyInput.throttle = false;
      break;
    case "KeyS":
    case "ArrowDown":
      keyInput.brake = false;
      break;
    case "Space":
      keyInput.nos = false;
      break;
    default:
      break;
  }
  syncButtonHighlights();
});

window.addEventListener("blur", () => {
  clearAllInputs();
  soundEngine.silenceLoops();
});

// =========================================================================
// TOUCH / POINTER CONTROLS (RACE MODE)
// =========================================================================
function triggerPlayerShift(delta) {
  const prevGear = playerCar.gear;
  const prevRpm = playerCar.rpm;
  const maxRpm = playerCar.vehicleCfg?.redlineRpm || CONFIG.vehicle.redlineRpm;
  const result = requestShift(playerCar, delta, CONFIG);
  if (result) {
    if (delta > 0 && prevGear >= 1 && prevRpm > 3200) {
      soundEngine.playBovChirp(
        prevRpm / maxRpm,
        playerCar.visualSpec?.chassisId || garageState.selectedChassis,
        playerCar.visualSpec?.exhaustId || garageState.visuals.exhaustId,
        garageState.upgrades?.engineTurbo || 0
      );
    }
    if (result === "perfect" && raceState?.camera) {
      raceState.camera.punchOffsetPx = -12;
    }
  }
}
function flashButton(btn) {
  btn.classList.add("is-active");
  window.setTimeout(() => btn.classList.remove("is-active"), 110);
}

function bindHoldButton(btn, actionKey) {
  const activeSet = pointerHoldMap[actionKey];

  btn.addEventListener("contextmenu", (e) => e.preventDefault());

  btn.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    activeSet.add(e.pointerId);
    if (btn.setPointerCapture) {
      try {
        btn.setPointerCapture(e.pointerId);
      } catch {
        // Ignore capture errors on synthetic events
      }
    }
    syncButtonHighlights();
  });

  const release = (e) => {
    activeSet.delete(e.pointerId);
    syncButtonHighlights();
  };

  btn.addEventListener("pointerup", release);
  btn.addEventListener("pointercancel", release);
  btn.addEventListener("lostpointercapture", release);
}

function bindTapButton(btn, handler) {
  btn.addEventListener("contextmenu", (e) => e.preventDefault());
  btn.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    handler();
    flashButton(btn);
  });
}

bindHoldButton(btnThrottle, "throttle");
bindHoldButton(btnBrake, "brake");
bindHoldButton(btnNos, "nos");

bindTapButton(btnShiftUp, () => triggerPlayerShift(1));
bindTapButton(btnShiftDown, () => triggerPlayerShift(-1));
bindTapButton(btnRestart, () => resetRace());
bindTapButton(btnRaceGarage, () => setAppMode("garage"));

if (btnSkipWarmup) {
  btnSkipWarmup.addEventListener("click", () => {
    skipWarmupToCountdown();
  });
}

summaryRestartBtn.addEventListener("click", () => resetRace());
summaryGarageBtn.addEventListener("click", () => setAppMode("garage"));

// =========================================================================
// MAIN APPLICATION LOOP
// =========================================================================
resetRace();
syncEnvironmentUI();
setAppMode("menu");

let lastFrameMs = performance.now();
let accumulatorSec = 0;

function gameLoop(nowMs) {
  const rawDt = (nowMs - lastFrameMs) / 1000;
  lastFrameMs = nowMs;

  const clampedDt = Math.min(CONFIG.simulation.maxFrameDt, Math.max(0, rawDt));

  if (appMode === "race") {
    accumulatorSec += clampedDt;
    const fixedDt = CONFIG.simulation.fixedDt;
    while (accumulatorSec >= fixedDt) {
      stepSimulation(fixedDt);
      accumulatorSec -= fixedDt;
    }
    const ctrl = getPlayerControls();
    soundEngine.updateContinuous({
      active: !raceState.summaryShown,
      chassisId: playerCar.visualSpec?.chassisId || garageState.selectedChassis,
      exhaustId: playerCar.visualSpec?.exhaustId || garageState.visuals.exhaustId,
      rpm: playerCar.rpm,
      maxRpm: playerCar.vehicleCfg?.redlineRpm || CONFIG.vehicle.redlineRpm,
      throttle: ctrl.throttle,
      revLimiterActive: playerCar.revLimiterActive,
      revLimiterCut: playerCar.revLimiterCut,
      wheelSpin: playerCar.wheelSpin,
      isBurningOut: playerCar.isBurningOut,
      nosActive: playerCar.nosActive,
      turboLevel: garageState.upgrades?.engineTurbo || 0,
      isWinter: garageState.environment?.season === "winter"
    });
    renderFrame(ctx, playerCar, opponentCar, raceState, CONFIG, garageState.environment);
  } else {
    accumulatorSec = 0;
    garageUI.updateAndRender(appMode, clampedDt);
  }

  requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);
