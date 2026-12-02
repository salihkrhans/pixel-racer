import { drawHeadlightGroundPool, drawPixelCar } from "./carRenderer.js";

const PIXELS_PER_METER = 18;
const PLAYER_ANCHOR_X = 210;

const STARS = Array.from({ length: 56 }, (_, i) => ({
  x: (i * 197 + 31) % 960,
  y: 46 + ((i * 73 + 11) % 92),
  size: i % 6 === 0 ? 2 : 1,
  phase: (i * 1.37) % (Math.PI * 2)
}));

const CLOUDS = [
  { x: 40, y: 66, w: 96, h: 18 },
  { x: 240, y: 84, w: 124, h: 22 },
  { x: 470, y: 60, w: 108, h: 20 },
  { x: 690, y: 88, w: 132, h: 22 },
  { x: 860, y: 68, w: 84, h: 16 }
];

const SKYLINE = [
  { x: 0, w: 48, h: 46 },
  { x: 48, w: 34, h: 32 },
  { x: 82, w: 56, h: 62 },
  { x: 138, w: 40, h: 42 },
  { x: 178, w: 66, h: 72 },
  { x: 244, w: 44, h: 36 },
  { x: 288, w: 54, h: 52 },
  { x: 342, w: 70, h: 66 },
  { x: 412, w: 46, h: 34 },
  { x: 458, w: 60, h: 58 },
  { x: 518, w: 48, h: 44 },
  { x: 566, w: 74, h: 76 },
  { x: 640, w: 48, h: 38 },
  { x: 688, w: 56, h: 50 },
  { x: 744, w: 64, h: 60 },
  { x: 808, w: 52, h: 38 },
  { x: 860, w: 64, h: 54 },
  { x: 924, w: 36, h: 40 }
];

const WAREHOUSES = [
  { x: 20, w: 150, h: 44, bays: 3 },
  { x: 230, w: 190, h: 52, bays: 4 },
  { x: 480, w: 140, h: 40, bays: 2 },
  { x: 690, w: 210, h: 54, bays: 4 }
];

const SNOWFLAKES = Array.from({ length: 76 }, (_, i) => ({
  seedX: (i * 139 + 19) % 960,
  seedY: (i * 83 + 7) % 358,
  speedY: 28 + (i % 5) * 11,
  drift: 12 + (i % 4) * 7,
  size: i % 4 === 0 ? 2 : 1,
  alpha: 0.45 + (i % 5) * 0.1
}));

const ASPHALT_SPECKS = Array.from({ length: 42 }, (_, i) => ({
  x: (i * 37 + 11) % 144,
  y: (i * 53 + 7) % 170,
  w: i % 3 === 0 ? 4 : 2,
  light: i % 2 === 0
}));

// Deterministic trackside pixel-art spectators placed in exact track meters (locked 1:1 to barriers)
const SUMMER_SHIRTS = ["#38bdf8", "#f43f5e", "#facc15", "#22c55e", "#f8fafc", "#fb923c", "#a855f7", "#14b8a6"];
const WINTER_JACKETS = ["#1e3a5f", "#7f1d1d", "#14532d", "#334155", "#78350f", "#115e59", "#4c1d95", "#3f3f46"];
const WINTER_BEANIES = ["#ef4444", "#38bdf8", "#facc15", "#22c55e", "#f8fafc", "#f97316", "#c084fc"];
const SKIN_TONES = ["#f1c27d", "#e0ac69", "#c68642", "#ffdbac"];
const HAIR_COLORS = ["#0f172a", "#3b2314", "#713f12", "#475569"];

function buildSpectators() {
  const list = [];
  let idx = 0;

  const pushSpec = (posM, zone) => {
    const seed = idx * 73 + 19;
    list.push({
      posM,
      zone, // 'start' | 'mid' | 'finish'
      heightOffset: (seed % 3) - 1, // -1, 0, +1 px height variety
      shirtIdx: seed % SUMMER_SHIRTS.length,
      jacketIdx: (seed + 3) % WINTER_JACKETS.length,
      beanieIdx: (seed + 5) % WINTER_BEANIES.length,
      skinIdx: seed % SKIN_TONES.length,
      hairIdx: (seed + 2) % HAIR_COLORS.length,
      hasCap: seed % 4 === 0,
      hasScarf: seed % 2 === 0,
      phase: (seed * 0.61) % (Math.PI * 2),
      flashSeed: (seed * 1.37) % 17.0,
      cheerBias: seed % 3 !== 0
    });
    idx++;
  };

  // 1. Dense start-line crowd (-4.5m to 26m)
  for (let i = 0; i < 26; i++) {
    const posM = -4.5 + i * 1.18 + ((i * 17) % 5) * 0.08;
    // Leave tiny clear gap right at 0m start gantry pillar (~3.0m)
    if (Math.abs(posM - 3.1) < 0.7) continue;
    pushSpec(posM, "start");
  }

  // 2. Spaced mid-track spectator groups along barriers
  const midClusters = [56, 98, 146, 198, 248, 298, 344];
  for (let c = 0; c < midClusters.length; c++) {
    const startM = midClusters[c];
    const count = 5 + (c % 2);
    for (let j = 0; j < count; j++) {
      pushSpec(startM + j * 1.35 + ((j * 11) % 3) * 0.12, "mid");
    }
  }

  // 3. Dense finish-line crowd (374m to 415m)
  for (let i = 0; i < 28; i++) {
    const posM = 374 + i * 1.48 + ((i * 13) % 4) * 0.09;
    if (Math.abs(posM - 403.3) < 0.8) continue;
    pushSpec(posM, "finish");
  }

  return list;
}

const SPECTATORS = buildSpectators();

function worldToScreenX(meters, cameraM) {
  return Math.round(PLAYER_ANCHOR_X + (meters - cameraM) * PIXELS_PER_METER);
}

function getSkyPalette(env) {
  const isDay = env.timeOfDay === "day";
  const isWinter = env.season === "winter";

  if (isDay && !isWinter) {
    // Yaz Gündüz: Warm golden-blue late afternoon sky
    return {
      bands: ["#1d5fa7", "#347cc2", "#5ea0d8", "#9ec5e6", "#f2b87a"],
      cloudMain: "#f8fafc",
      cloudShade: "#cbd5e1",
      farSilhouette: "#365070",
      farWindow: "#6482a3",
      midWall: "#334155",
      midRoof: "#475569",
      asphaltBase: "#2b313e",
      asphaltGroove: "#232934",
      speckLight: "#373f50",
      speckDark: "#1f242f",
      guardrail: "#475569",
      guardrailTop: "#94a3b8"
    };
  }
  if (isDay && isWinter) {
    // Kış Gündüz: Crisp pale winter sky
    return {
      bands: ["#47698f", "#688bb0", "#94b4d2", "#bfd4e8", "#dce8f4"],
      cloudMain: "#edf4fb",
      cloudShade: "#b6cadf",
      farSilhouette: "#4b617a",
      farWindow: "#7b93ad",
      midWall: "#3e4d60",
      midRoof: "#64748b",
      asphaltBase: "#2e3543",
      asphaltGroove: "#252b37",
      speckLight: "#3b4456",
      speckDark: "#202631",
      guardrail: "#526278",
      guardrailTop: "#cbd5e1"
    };
  }
  if (!isDay && isWinter) {
    // Kış Gece: Crisp icy midnight sky
    return {
      bands: ["#040812", "#081326", "#0e203b", "#163052", "#1e3d63"],
      cloudMain: "#182b47",
      cloudShade: "#0e1d33",
      farSilhouette: "#0a1424",
      farWindow: "#38bdf8",
      midWall: "#111b2c",
      midRoof: "#1e2e45",
      asphaltBase: "#161d2b",
      asphaltGroove: "#111722",
      speckLight: "#212b3f",
      speckDark: "#0e131d",
      guardrail: "#223047",
      guardrailTop: "#64748b"
    };
  }
  // Yaz Gece: Deep midnight street-racing sky with warm horizon glow
  return {
    bands: ["#050814", "#091024", "#111c3a", "#19264a", "#262e52"],
    cloudMain: "#18223d",
    cloudShade: "#0f172a",
    farSilhouette: "#0b1120",
    farWindow: "#f59e0b",
    midWall: "#121827",
    midRoof: "#1e293b",
    asphaltBase: "#171c28",
    asphaltGroove: "#121621",
    speckLight: "#22293a",
    speckDark: "#0f131c",
    guardrail: "#1e293b",
    guardrailTop: "#475569"
  };
}

/**
 * Computes dynamic light reflection sweep (-1..+1) and intensity (0..1) on a car body.
 */
function computeCarLightSweep(car, env, config) {
  if (env.timeOfDay === "night") {
    const spacing = config.track.lampSpacingM || 25;
    const nearestLampM = Math.round(car.positionM / spacing) * spacing;
    const deltaM = nearestLampM - car.positionM; // + ahead, 0 overhead, - behind
    const radiusM = 9.5;
    if (Math.abs(deltaM) < radiusM) {
      const intensity = 0.5 * (1 + Math.cos((Math.PI * deltaM) / radiusM));
      const sweep = deltaM / radiusM;
      return { lightSweep: sweep, lightIntensity: intensity };
    }
    return { lightSweep: 0, lightIntensity: 0 };
  }

  // Daytime subtle moving sunlight specular glint across glass & roof
  const cycle = ((car.positionM * 0.08) % 2) - 1; // -1..+1 smooth periodic sweep
  return {
    lightSweep: cycle,
    lightIntensity: 0.45
  };
}

/**
 * Layer 1: Sky bands, sun/moon, stars/clouds.
 */
function drawSkyLayer(ctx, W, cameraM, env, pal, clockSec) {
  const bandY = [42, 74, 108, 144, 174, 198];
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = pal.bands[i];
    ctx.fillRect(0, bandY[i], W, bandY[i + 1] - bandY[i]);
  }

  const isDay = env.timeOfDay === "day";
  const isWinter = env.season === "winter";

  if (isDay) {
    // Pixel Sun + soft halo
    const sunX = 760;
    const sunY = isWinter ? 84 : 96;
    ctx.fillStyle = isWinter ? "rgba(241, 245, 249, 0.25)" : "rgba(254, 240, 138, 0.25)";
    ctx.fillRect(sunX - 24, sunY - 24, 48, 48);
    ctx.fillStyle = isWinter ? "rgba(255, 255, 255, 0.45)" : "rgba(253, 224, 71, 0.45)";
    ctx.fillRect(sunX - 16, sunY - 16, 32, 32);
    ctx.fillStyle = isWinter ? "#f8fafc" : "#fef08a";
    ctx.fillRect(sunX - 10, sunY - 10, 20, 20);

    // Slow parallax pixel clouds
    const cloudOffset = Math.floor((cameraM * 0.65 + clockSec * 3) % W);
    for (let rep = -1; rep <= 1; rep++) {
      const base = rep * W - cloudOffset;
      for (const c of CLOUDS) {
        const cx = Math.round(base + c.x);
        if (cx + c.w < 0 || cx > W) continue;
        ctx.fillStyle = pal.cloudShade;
        ctx.fillRect(cx + 6, c.y + 6, c.w - 8, c.h - 4);
        ctx.fillStyle = pal.cloudMain;
        ctx.fillRect(cx, c.y + 4, c.w, c.h - 6);
        ctx.fillRect(cx + 14, c.y - 4, Math.round(c.w * 0.55), 10);
        ctx.fillRect(cx + Math.round(c.w * 0.35), c.y - 8, Math.round(c.w * 0.3), 8);
      }
    }
  } else {
    // Twinkling pixel stars
    for (const s of STARS) {
      const twinkle = 0.42 + 0.45 * (0.5 + 0.5 * Math.sin(clockSec * 2.4 + s.phase));
      ctx.fillStyle = `rgba(226, 232, 240, ${twinkle.toFixed(2)})`;
      ctx.fillRect(s.x, s.y, s.size, s.size);
    }

    // Crisp Pixel Moon
    const mx = 770;
    const my = 78;
    ctx.fillStyle = isWinter ? "rgba(186, 230, 253, 0.14)" : "rgba(226, 232, 240, 0.12)";
    ctx.fillRect(mx - 22, my - 22, 44, 44);
    ctx.fillStyle = isWinter ? "#e0f2fe" : "#f1f5f9";
    ctx.fillRect(mx - 10, my - 10, 20, 20);
    ctx.fillStyle = "#cbd5e1";
    ctx.fillRect(mx - 6, my - 4, 4, 4);
    ctx.fillRect(mx + 2, my + 2, 5, 3);
  }
}

/**
 * Layer 2: Far Horizon Parallax (suspension bridge, harbor cranes, industrial skyline).
 */
function drawFarHorizonLayer(ctx, W, cameraM, env, pal, clockSec) {
  const isNight = env.timeOfDay === "night";
  const isWinter = env.season === "winter";

  // Distant suspension bridge silhouette (ultra-slow parallax)
  const bridgeOffset = Math.floor((cameraM * 0.9) % W);
  for (let rep = -1; rep <= 1; rep++) {
    const bx = rep * W - bridgeOffset;
    const deckY = 178;
    const tower1 = bx + 180;
    const tower2 = bx + 540;

    ctx.fillStyle = pal.farSilhouette;
    // Bridge deck
    ctx.fillRect(bx + 60, deckY, 600, 4);
    // Twin towers
    for (const tx of [tower1, tower2]) {
      ctx.fillRect(tx, 108, 8, 90);
      ctx.fillRect(tx + 22, 108, 8, 90);
      ctx.fillRect(tx, 122, 30, 5);
      ctx.fillRect(tx, 148, 30, 4);
      if (isWinter) {
        ctx.fillStyle = "#e2e8f0";
        ctx.fillRect(tx, 106, 8, 2);
        ctx.fillRect(tx + 22, 106, 8, 2);
        ctx.fillStyle = pal.farSilhouette;
      }
      // Blinking red aviation beacon at night
      if (isNight && Math.sin(clockSec * 3.2 + tx) > 0) {
        ctx.fillStyle = "#ef4444";
        ctx.fillRect(tx + 3, 104, 2, 3);
        ctx.fillRect(tx + 25, 104, 2, 3);
        ctx.fillStyle = pal.farSilhouette;
      }
    }

    // Suspension cables
    ctx.strokeStyle = pal.farSilhouette;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(bx + 70, deckY);
    ctx.quadraticCurveTo(bx + 135, 150, tower1 + 4, 112);
    ctx.moveTo(tower1 + 26, 112);
    ctx.quadraticCurveTo(bx + 375, 174, tower2 + 4, 112);
    ctx.moveTo(tower2 + 26, 112);
    ctx.quadraticCurveTo(bx + 610, 150, bx + 650, deckY);
    ctx.stroke();

    // Tiny bridge deck lights at night
    if (isNight) {
      ctx.fillStyle = isWinter ? "#bae6fd" : "#fde68a";
      for (let lx = bx + 80; lx < bx + 640; lx += 28) {
        ctx.fillRect(lx, deckY - 2, 2, 2);
      }
    }

    // Harbor Gantry Cranes on far right
    for (const cx of [bx + 740, bx + 835]) {
      ctx.fillStyle = pal.farSilhouette;
      ctx.fillRect(cx, 128, 5, 70);
      ctx.fillRect(cx + 20, 128, 5, 70);
      ctx.fillRect(cx - 18, 126, 68, 5);
      ctx.fillRect(cx + 10, 118, 14, 10);
      if (isWinter) {
        ctx.fillStyle = "#e2e8f0";
        ctx.fillRect(cx - 18, 124, 68, 2);
      }
    }
  }

  // Industrial skyline silhouettes
  const skyOffset = Math.floor((cameraM * 2.1) % W);
  for (let rep = -1; rep <= 1; rep++) {
    const base = rep * W - skyOffset;
    for (const b of SKYLINE) {
      const bx = Math.round(base + b.x);
      if (bx + b.w < 0 || bx > W) continue;
      const topY = 198 - b.h;
      ctx.fillStyle = pal.farSilhouette;
      ctx.fillRect(bx, topY, b.w - 2, b.h);

      // Snow-dusted roofs in Winter
      if (isWinter) {
        ctx.fillStyle = isNight ? "#cbd5e1" : "#f8fafc";
        ctx.fillRect(bx, topY, b.w - 2, 3);
      }

      // Windows
      ctx.fillStyle = pal.farWindow;
      for (let wy = topY + 8; wy < 190; wy += 10) {
        for (let wx = bx + 6; wx < bx + b.w - 10; wx += 10) {
          if ((wx + wy) % 3 !== 0) {
            ctx.fillRect(wx, wy, 3, 4);
          }
        }
      }
    }
  }
}

/**
 * Draws pixel-art spectators behind the top concrete barrier (locked 1:1 to world meters).
 */
function drawSpectators(ctx, W, cameraM, playerCar, raceState, env) {
  const isNight = env.timeOfDay === "night";
  const isWinter = env.season === "winter";
  const clockSec = raceState.visualClockSec || 0;
  const barrierTopY = 196;

  for (const sp of SPECTATORS) {
    const sx = worldToScreenX(sp.posM, cameraM);
    if (sx < -16 || sx > W + 16) continue;

    // Determine excitement level (arm waving / cheering at launch, nearby pass, or finish)
    const distToPlayer = Math.abs(sp.posM - playerCar.positionM);
    const launchExcitement =
      sp.zone === "start" &&
      (raceState.phase === "burnout" ||
        raceState.phase === "countdown" ||
        (raceState.phase === "racing" && raceState.raceClockSec < 3.5));
    const finishExcitement =
      sp.zone === "finish" && (playerCar.positionM > 345 || raceState.phase === "finished");
    const passExcitement = distToPlayer < 18 && playerCar.speedMs > 5;
    const isCheering = sp.cheerBias && (launchExcitement || finishExcitement || passExcitement);

    // Subtle pixel idle bobbing or faster cheering hop
    const bob = isCheering
      ? Math.round(Math.abs(Math.sin(clockSec * 9.5 + sp.phase)) * 2)
      : Math.sin(clockSec * 2.4 + sp.phase) > 0.65
      ? 1
      : 0;

    const baseY = barrierTopY + 2 - bob + sp.heightOffset;
    const torsoColor = isWinter ? WINTER_JACKETS[sp.jacketIdx] : SUMMER_SHIRTS[sp.shirtIdx];
    const skinColor = SKIN_TONES[sp.skinIdx];
    const hairColor = HAIR_COLORS[sp.hairIdx];

    // Subtle darkening at night so silhouettes blend naturally with the night track
    // Torso (stands directly behind concrete barrier)
    ctx.fillStyle = torsoColor;
    ctx.fillRect(sx - 3, baseY - 10, 7, 10);
    // Subtle dark jacket/shirt side shading
    ctx.fillStyle = isNight ? "rgba(4, 8, 18, 0.32)" : "rgba(15, 23, 42, 0.16)";
    ctx.fillRect(sx - 3, baseY - 10, 2, 10);

    // Winter scarf around neck
    if (isWinter && sp.hasScarf) {
      ctx.fillStyle = WINTER_BEANIES[(sp.beanieIdx + 2) % WINTER_BEANIES.length];
      ctx.fillRect(sx - 3, baseY - 11, 7, 2);
    }

    // Arms (raised & waving when cheering; resting at sides when idle)
    const armColor = isWinter ? torsoColor : skinColor;
    if (isCheering) {
      const waveToggle = Math.sin(clockSec * 12 + sp.phase) >= 0;
      ctx.fillStyle = armColor;
      // Left arm up
      ctx.fillRect(sx - 5, baseY - (waveToggle ? 15 : 13), 2, 6);
      // Right arm alternating
      ctx.fillRect(sx + 4, baseY - (waveToggle ? 13 : 16), 2, 6);
      if (!isWinter) {
        // Short sleeve shoulder
        ctx.fillStyle = torsoColor;
        ctx.fillRect(sx - 5, baseY - 10, 2, 3);
        ctx.fillRect(sx + 4, baseY - 10, 2, 3);
      }
    } else {
      ctx.fillStyle = armColor;
      ctx.fillRect(sx - 4, baseY - 9, 1, 6);
      ctx.fillRect(sx + 4, baseY - 9, 1, 6);
    }

    // Head
    ctx.fillStyle = skinColor;
    ctx.fillRect(sx - 2, baseY - 15, 5, 5);

    // Hair / Cap (Summer) or Knit Beanie with pom-pom (Winter)
    if (isWinter) {
      const beanieCol = WINTER_BEANIES[sp.beanieIdx];
      ctx.fillStyle = beanieCol;
      ctx.fillRect(sx - 2, baseY - 17, 5, 3);
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(sx, baseY - 18, 2, 1); // Pom-pom
    } else if (sp.hasCap) {
      ctx.fillStyle = SUMMER_SHIRTS[(sp.shirtIdx + 3) % SUMMER_SHIRTS.length];
      ctx.fillRect(sx - 2, baseY - 17, 5, 2);
      ctx.fillRect(sx + 1, baseY - 16, 3, 1); // Cap brim
    } else {
      ctx.fillStyle = hairColor;
      ctx.fillRect(sx - 2, baseY - 16, 5, 2);
    }

    // Subtle night rim shade over character
    if (isNight) {
      ctx.fillStyle = "rgba(6, 10, 20, 0.22)";
      ctx.fillRect(sx - 3, baseY - 17, 7, 17);
    }

    // Occasional Phone / Camera Flashes in Night (Gece) mode!
    if (isNight) {
      const flashCycle = (clockSec * 1.15 + sp.flashSeed) % 7.5;
      const activeZone = launchExcitement || finishExcitement || distToPlayer < 26;
      if (activeZone && flashCycle < 0.14) {
        const fx = sx + 4;
        const fy = baseY - 13;
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.fillStyle = "rgba(224, 242, 254, 0.55)";
        ctx.fillRect(fx - 4, fy - 4, 9, 9);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(fx - 1, fy - 1, 3, 3);
        ctx.fillRect(fx - 6, fy, 13, 1);
        ctx.fillRect(fx, fy - 6, 1, 13);
        ctx.restore();
      }
    }
  }
}

/**
 * Layer 3: Mid-Ground Trackside Parallax (warehouses, spectators, barriers, snowbanks, gantry, markers, streetlights).
 */
function drawMidGroundLayer(ctx, W, cameraM, env, pal, config, playerCar, raceState) {
  const isNight = env.timeOfDay === "night";
  const isWinter = env.season === "winter";
  const trackLen = config.track.lengthM;

  // Mid-ground warehouses (0.42x speed)
  const whSpan = 960;
  const whOffset = Math.floor((cameraM * 6.5) % whSpan);
  for (let rep = -1; rep <= 1; rep++) {
    const base = rep * whSpan - whOffset;
    for (const wh of WAREHOUSES) {
      const wx = Math.round(base + wh.x);
      if (wx + wh.w < 0 || wx > W) continue;
      const wy = 198 - wh.h;

      ctx.fillStyle = pal.midWall;
      ctx.fillRect(wx, wy, wh.w, wh.h);
      ctx.fillStyle = pal.midRoof;
      ctx.fillRect(wx - 3, wy - 4, wh.w + 6, 5);

      if (isWinter) {
        ctx.fillStyle = isNight ? "#e2e8f0" : "#ffffff";
        ctx.fillRect(wx - 3, wy - 6, wh.w + 6, 3);
      }

      // Rollup bay doors
      for (let b = 0; b < wh.bays; b++) {
        const doorX = wx + 12 + b * 40;
        if (doorX + 24 > wx + wh.w - 8) break;
        ctx.fillStyle = "#0b101b";
        ctx.fillRect(doorX, wy + wh.h - 24, 24, 24);
        ctx.fillStyle = "#1e293b";
        for (let ry = wy + wh.h - 21; ry < 196; ry += 5) {
          ctx.fillRect(doorX + 2, ry, 20, 1);
        }
      }

      // Subtle warehouse yard lamp at night
      if (isNight) {
        ctx.fillStyle = "#fde68a";
        ctx.fillRect(wx + Math.round(wh.w / 2) - 4, wy + 5, 8, 3);
      }
    }
  }

  // Pixel-Art Spectators standing right behind the top safety barrier (1:1 locked to track meters)
  drawSpectators(ctx, W, cameraM, playerCar, raceState, env);

  // Trackside Concrete Barriers & Guardrails
  ctx.fillStyle = pal.guardrail;
  ctx.fillRect(0, 196, W, 14);
  ctx.fillStyle = pal.guardrailTop;
  ctx.fillRect(0, 199, W, 3);

  // Scrolling concrete barrier joints & hazard ticks
  const jointStartM = Math.floor(cameraM / 5) * 5 - 5;
  ctx.fillStyle = "#0f172a";
  for (let m = jointStartM; m < cameraM + 60; m += 5) {
    const jx = worldToScreenX(m, cameraM);
    ctx.fillRect(jx, 196, 2, 14);
  }

  // Starting Gantry Structure at 0m
  const startX = worldToScreenX(0, cameraM) + 56;
  if (startX > -120 && startX < W + 120) {
    ctx.fillStyle = "#334155";
    ctx.fillRect(startX - 4, 128, 8, 72);
    ctx.fillStyle = "#475569";
    ctx.fillRect(startX - 42, 124, 84, 16);
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 2;
    ctx.strokeRect(startX - 42, 124, 84, 16);
    ctx.fillStyle = "#f8fafc";
    ctx.font = "bold 10px Consolas, monospace";
    ctx.textAlign = "center";
    ctx.fillText("BAŞLANGIÇ", startX, 135);
  }

  // Distance Marker Boards (100m, 200m, 300m, 400m) — catch retro-reflective headlight beam glow at night!
  for (const markerM of config.track.markersM) {
    if (markerM === 0) continue;
    const mx = worldToScreenX(markerM, cameraM) + 56;
    if (mx < -60 || mx > W + 60) continue;

    // Check if player's or rival's headlight beam illuminates this sign at night
    let signLit = 0;
    let signGlowRgb = "254, 240, 138";
    if (isNight && config._beamSources) {
      for (const src of config._beamSources) {
        const distAheadPx = mx - src.frontX;
        if (distAheadPx > 0 && distAheadPx < src.reachPx) {
          const factor = 1 - distAheadPx / src.reachPx;
          if (factor > signLit) {
            signLit = factor;
            signGlowRgb = src.beamRgb;
          }
        }
      }
    }

    if (markerM === trackLen) {
      ctx.fillStyle = "#f59e0b";
      ctx.fillRect(mx + 4, 142, 8, 58);
      ctx.fillStyle = signLit > 0.1 ? "#1e293b" : "#0f172a";
      ctx.fillRect(mx - 26, 146, 68, 22);
      ctx.strokeStyle = signLit > 0.1 ? "#fef08a" : "#f59e0b";
      ctx.lineWidth = 2;
      ctx.strokeRect(mx - 26, 146, 68, 22);
      ctx.fillStyle = signLit > 0.1 ? "#ffffff" : "#fde047";
      ctx.font = "bold 12px Consolas, monospace";
      ctx.textAlign = "center";
      ctx.fillText("400m", mx + 8, 161);
      if (signLit > 0.1) {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.fillStyle = `rgba(${signGlowRgb}, ${(signLit * 0.25).toFixed(2)})`;
        ctx.fillRect(mx - 28, 144, 72, 26);
        ctx.restore();
      }
    } else {
      ctx.fillStyle = "#334155";
      ctx.fillRect(mx - 2, 186, 4, 12);
      ctx.fillStyle = signLit > 0.1 ? "#1e293b" : "#0f172a";
      ctx.fillRect(mx - 24, 168, 48, 18);
      ctx.strokeStyle = signLit > 0.1 ? "#f8fafc" : "#64748b";
      ctx.lineWidth = 1;
      ctx.strokeRect(mx - 23.5, 168.5, 47, 17);
      ctx.fillStyle = signLit > 0.1 ? "#ffffff" : "#e2e8f0";
      ctx.font = "bold 11px Consolas, monospace";
      ctx.textAlign = "center";
      ctx.fillText(`${markerM}m`, mx, 181);
      if (signLit > 0.1) {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.fillStyle = `rgba(${signGlowRgb}, ${(signLit * 0.32).toFixed(2)})`;
        ctx.fillRect(mx - 26, 166, 52, 22);
        ctx.restore();
      }
    }
  }

  // Trackside Streetlight Poles every 25m
  const spacing = config.track.lampSpacingM || 25;
  const firstLampM = Math.max(0, Math.floor((cameraM - 20) / spacing) * spacing);
  const lastLampM = Math.min(trackLen + 60, cameraM + 60);
  for (let m = firstLampM; m <= lastLampM; m += spacing) {
    const lx = worldToScreenX(m, cameraM);
    if (lx < -40 || lx > W + 40) continue;

    // Steel pole & curved arm
    ctx.fillStyle = "#334155";
    ctx.fillRect(lx, 120, 4, 80);
    ctx.fillStyle = "#475569";
    ctx.fillRect(lx - 8, 118, 20, 5);
    ctx.fillStyle = isNight ? "#fef08a" : "#cbd5e1";
    ctx.fillRect(lx - 5, 123, 14, 3);

    if (isNight) {
      // Volumetric lamp light cone
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.fillStyle = isWinter ? "rgba(224, 242, 254, 0.06)" : "rgba(254, 240, 138, 0.07)";
      ctx.beginPath();
      ctx.moveTo(lx - 6, 126);
      ctx.lineTo(lx + 10, 126);
      ctx.lineTo(lx + 58, 210);
      ctx.lineTo(lx - 54, 210);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }
}

/**
 * Layer 4: Foreground Dithered Asphalt, Streetlight Ground Pools, Snow Banks, and Persistent Skidmarks.
 */
function drawAsphaltLayer(ctx, W, cameraM, env, pal, raceState, config) {
  const isNight = env.timeOfDay === "night";
  const isWinter = env.season === "winter";
  const trackLen = config.track.lengthM;

  // Base asphalt
  ctx.fillStyle = pal.asphaltBase;
  ctx.fillRect(0, 210, W, 178);

  // Rubber racing grooves
  ctx.fillStyle = pal.asphaltGroove;
  ctx.fillRect(0, 246, W, 28);
  ctx.fillRect(0, 334, W, 28);

  // Repeating dithered asphalt speckle texture (1:1 scroll speed)
  const tileW = 144;
  const scrollPx = Math.floor(cameraM * PIXELS_PER_METER) % tileW;
  for (let tx = -scrollPx; tx < W + tileW; tx += tileW) {
    for (const sp of ASPHALT_SPECKS) {
      ctx.fillStyle = sp.light ? pal.speckLight : pal.speckDark;
      ctx.fillRect(tx + sp.x, 214 + sp.y, sp.w, 2);
    }
  }

  // Nighttime soft streetlight ground pools & subtle asphalt sheen
  if (isNight) {
    const spacing = config.track.lampSpacingM || 25;
    const firstLampM = Math.max(0, Math.floor((cameraM - 20) / spacing) * spacing);
    const lastLampM = Math.min(trackLen + 60, cameraM + 60);

    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (let m = firstLampM; m <= lastLampM; m += spacing) {
      const lx = worldToScreenX(m, cameraM);
      if (lx < -110 || lx > W + 110) continue;

      const poolColorOuter = isWinter ? "rgba(186, 230, 253, 0.06)" : "rgba(254, 240, 138, 0.06)";
      const poolColorInner = isWinter ? "rgba(224, 242, 254, 0.08)" : "rgba(254, 249, 195, 0.09)";

      // Broad light pool across both lanes
      ctx.fillStyle = poolColorOuter;
      ctx.fillRect(lx - 76, 214, 152, 168);
      ctx.fillStyle = poolColorInner;
      ctx.fillRect(lx - 38, 224, 76, 148);
    }
    ctx.restore();
  }

  // Winter Snow Banks along top & bottom road shoulders
  if (isWinter) {
    const snowLight = isNight ? "#cbd5e1" : "#f8fafc";
    const snowMid = isNight ? "#94a3b8" : "#dce8f4";
    const bankStep = 48;
    const bankScroll = Math.floor(cameraM * PIXELS_PER_METER) % bankStep;
    for (let sx = -bankScroll - bankStep; sx < W + bankStep; sx += bankStep) {
      // Top shoulder snow drifts
      ctx.fillStyle = snowMid;
      ctx.fillRect(sx, 208, bankStep, 7);
      ctx.fillStyle = snowLight;
      ctx.fillRect(sx + 4, 207, bankStep - 10, 5);
      // Bottom shoulder snow drifts
      ctx.fillStyle = snowMid;
      ctx.fillRect(sx, 381, bankStep, 8);
      ctx.fillStyle = snowLight;
      ctx.fillRect(sx + 6, 383, bankStep - 12, 5);
    }
  }

  // Center dashed lane divider (catches bright retro-reflective headlight illumination at night!)
  const dashStartM = Math.floor(cameraM / 8) * 8 - 8;
  for (let m = dashStartM; m < cameraM + 60; m += 8) {
    const dx = worldToScreenX(m, cameraM);
    let dashLit = 0;
    if (isNight && config._beamSources) {
      const dashMid = dx + 24;
      for (const src of config._beamSources) {
        const distAhead = dashMid - src.frontX;
        if (distAhead > -12 && distAhead < src.reachPx) {
          dashLit = Math.max(dashLit, 1 - Math.max(0, distAhead) / src.reachPx);
        }
      }
    }
    ctx.fillStyle = isNight
      ? dashLit > 0.15
        ? `rgba(248, 250, 252, ${(0.42 + dashLit * 0.55).toFixed(2)})`
        : "#475569"
      : "#e2e8f0";
    ctx.fillRect(dx, 297, 48, 4);
  }

  // Painted distance lines & Checkered Finish Line
  for (const markerM of config.track.markersM) {
    const mx = worldToScreenX(markerM, cameraM) + 56;
    if (mx < -40 || mx > W + 40) continue;

    if (markerM === 0) {
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(mx, 210, 4, 178);
    } else if (markerM === trackLen) {
      const sq = 8;
      for (let row = 0; row < 22; row++) {
        for (let col = 0; col < 3; col++) {
          ctx.fillStyle = (row + col) % 2 === 0 ? "#f8fafc" : "#0f172a";
          ctx.fillRect(mx + col * sq, 210 + row * sq, sq, sq);
        }
      }
    } else {
      ctx.fillStyle = "rgba(203, 213, 225, 0.35)";
      ctx.fillRect(mx, 210, 2, 178);
    }
  }

  // Persistent Dark Tire Skidmarks laid down during Burnout & Wheelspin
  if (raceState.skidmarks && raceState.skidmarks.length > 0) {
    for (const sk of raceState.skidmarks) {
      const axleShift = sk.isFwd ? 24 : -34;
      const x0 = worldToScreenX(sk.startM, cameraM) + axleShift;
      const x1 = worldToScreenX(sk.endM, cameraM) + axleShift + 10;
      if (x1 < -10 || x0 > W + 10) continue;
      const drawW = Math.max(4, x1 - x0);
      const laneY = sk.lane === "player" ? 356 : 268;
      ctx.fillStyle = `rgba(6, 8, 12, ${sk.alpha.toFixed(2)})`;
      ctx.fillRect(x0, laneY - 5, drawW, 3);
      ctx.fillRect(x0, laneY + 1, drawW, 3);
    }
  }

  // Bottom concrete barrier
  ctx.fillStyle = pal.guardrail;
  ctx.fillRect(0, 388, W, 12);
  ctx.fillStyle = pal.guardrailTop;
  ctx.fillRect(0, 391, W, 3);
}

/**
 * Gentle pixel snowfall overlay in Winter mode.
 */
function drawSnowfall(ctx, W, cameraM, clockSec, isNight) {
  const windPx = cameraM * 12;
  for (const f of SNOWFLAKES) {
    const sx = ((f.seedX - clockSec * f.drift - windPx) % W + W) % W;
    const sy = 42 + ((f.seedY + clockSec * f.speedY) % 356);
    ctx.fillStyle = isNight
      ? `rgba(224, 242, 254, ${f.alpha.toFixed(2)})`
      : `rgba(255, 255, 255, ${Math.min(1, f.alpha + 0.15).toFixed(2)})`;
    ctx.fillRect(Math.round(sx), Math.round(sy), f.size, f.size);
  }
}

/**
 * Top telemetry strip + 400m race progress bar.
 */
function drawTopProgressBar(ctx, W, playerCar, opponentCar, raceState, env, config) {
  const trackLen = config.track.lengthM;

  ctx.fillStyle = "#0b101d";
  ctx.fillRect(0, 0, W, 42);
  ctx.fillStyle = "#1e293b";
  ctx.fillRect(0, 40, W, 2);

  const seasonLabel = env.season === "winter" ? "KIŞ" : "YAZ";
  const timeLabel = env.timeOfDay === "night" ? "GECE" : "GÜNDÜZ";
  const carTitle = playerCar.vehicleCfg?.chassisName || "GECE VİTESİ";

  ctx.fillStyle = "#38bdf8";
  ctx.font = "bold 12px Consolas, monospace";
  ctx.textAlign = "left";
  ctx.fillText(`${carTitle} • ${seasonLabel} ${timeLabel}`, 14, 25);

  const barX = 258;
  const barY = 14;
  const barW = 444;
  const barH = 14;
  ctx.fillStyle = "#131c31";
  ctx.fillRect(barX, barY, barW, barH);
  ctx.strokeStyle = "#334155";
  ctx.lineWidth = 2;
  ctx.strokeRect(barX, barY, barW, barH);

  ctx.fillStyle = "#334155";
  for (let i = 1; i < 4; i++) {
    ctx.fillRect(barX + Math.round((barW * i) / 4), barY, 2, barH);
  }

  const oppPct = Math.min(1, opponentCar.positionM / trackLen);
  const plrPct = Math.min(1, playerCar.positionM / trackLen);

  ctx.fillStyle = opponentCar.visualSpec?.paint?.body || "#f43f5e";
  ctx.fillRect(barX + 2 + Math.round(oppPct * (barW - 12)), barY + 2, 8, 4);
  ctx.fillStyle = playerCar.visualSpec?.paint?.body || "#06b6d4";
  ctx.fillRect(barX + 2 + Math.round(plrPct * (barW - 12)), barY + 8, 8, 4);

  const distDisplay = Math.min(trackLen, Math.floor(playerCar.positionM));
  ctx.fillStyle = "#e2e8f0";
  ctx.font = "bold 14px Consolas, monospace";
  ctx.textAlign = "right";
  ctx.fillText(`${raceState.raceClockSec.toFixed(3)} sn  |  ${distDisplay}/${trackLen}m`, W - 14, 26);
}

/**
 * Draws the 4-layer parallax track.
 */
export function drawTrack(ctx, cameraM, playerCar, opponentCar, raceState, config, env) {
  const W = config.canvas.width;
  const pal = getSkyPalette(env);

  // Precompute active headlight beam projections (~40% shorter natural beam reach)
  const beamSources = [playerCar, opponentCar].map((car) => {
    const sx = worldToScreenX(car.positionM, cameraM);
    const pitchFactor = Math.max(0.76, Math.min(1.16, 1 - (car.pitchRad || 0) * 6.0));
    const bulb = car.visualSpec?.headlightColor;
    return {
      frontX: sx + 56,
      reachPx: Math.round(240 * pitchFactor),
      beamRgb: bulb ? bulb.beamRgb : "254, 230, 165"
    };
  });
  const trackConfig = { ...config, _beamSources: beamSources };

  drawSkyLayer(ctx, W, cameraM, env, pal, raceState.visualClockSec);
  drawFarHorizonLayer(ctx, W, cameraM, env, pal, raceState.visualClockSec);
  drawMidGroundLayer(ctx, W, cameraM, env, pal, trackConfig, playerCar, raceState);
  drawAsphaltLayer(ctx, W, cameraM, env, pal, raceState, trackConfig);

  // Project Layer 3 Headlight Ground Illumination Pools directly onto the asphalt ahead of both cars
  drawHeadlightGroundPool(ctx, opponentCar.visualSpec, opponentCar, {
    scale: 1,
    anchorX: worldToScreenX(opponentCar.positionM, cameraM),
    groundY: 272,
    timeOfDay: env.timeOfDay,
    headlightsOn: true,
    beamLengthPx: 240
  });
  drawHeadlightGroundPool(ctx, playerCar.visualSpec, playerCar, {
    scale: 1,
    anchorX: worldToScreenX(playerCar.positionM, cameraM),
    groundY: 360,
    timeOfDay: env.timeOfDay,
    headlightsOn: true,
    beamLengthPx: 240
  });

  drawTopProgressBar(ctx, W, playerCar, opponentCar, raceState, env, config);
}

/**
 * Draws the drag-strip starting Christmas Tree (3 amber + green + false-start foul).
 */
export function drawChristmasTree(ctx, raceState, playerCar) {
  const showWidget =
    raceState.phase === "burnout" ||
    raceState.phase === "countdown" ||
    (raceState.phase === "racing" && raceState.raceClockSec < 2.2) ||
    playerCar.falseStart;

  if (!showWidget) return;

  const tx = 18;
  const ty = 52;
  const tw = 64;
  const th = 138;

  ctx.fillStyle = "#0b1120";
  ctx.fillRect(tx, ty, tw, th);
  ctx.strokeStyle = "#334155";
  ctx.lineWidth = 2;
  ctx.strokeRect(tx, ty, tw, th);

  const staged = raceState.phase !== "burnout";
  ctx.fillStyle = "#38bdf8";
  ctx.fillRect(tx + 14, ty + 8, 12, 6);
  ctx.fillStyle = staged ? "#38bdf8" : "#1e293b";
  ctx.fillRect(tx + 38, ty + 8, 12, 6);

  for (let i = 0; i < 3; i++) {
    const lit = raceState.amberLit >= i + 1 && !raceState.greenLit;
    const ly = ty + 24 + i * 24;
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(tx + 18, ly, 28, 18);
    ctx.fillStyle = lit ? "#facc15" : "#423a18";
    ctx.fillRect(tx + 21, ly + 3, 22, 12);
    if (lit) {
      ctx.fillStyle = "#fef9c3";
      ctx.fillRect(tx + 25, ly + 6, 14, 6);
    }
  }

  const bottomY = ty + 98;
  ctx.fillStyle = "#1e293b";
  ctx.fillRect(tx + 8, bottomY, 22, 24);
  const greenOn = raceState.greenLit && !playerCar.falseStart;
  ctx.fillStyle = greenOn ? "#22c55e" : "#143522";
  ctx.fillRect(tx + 11, bottomY + 3, 16, 18);
  if (greenOn) {
    ctx.fillStyle = "#bbf7d0";
    ctx.fillRect(tx + 14, bottomY + 6, 10, 12);
  }

  ctx.fillStyle = "#1e293b";
  ctx.fillRect(tx + 34, bottomY, 22, 24);
  const foulOn = playerCar.falseStart;
  ctx.fillStyle = foulOn ? "#ef4444" : "#3a171c";
  ctx.fillRect(tx + 37, bottomY + 3, 16, 18);
  if (foulOn) {
    ctx.fillStyle = "#fecaca";
    ctx.fillRect(tx + 40, bottomY + 6, 10, 12);
  }

  let statusText = "";
  let statusColor = "#e2e8f0";
  let subText = "";

  if (playerCar.falseStart) {
    statusText = "ERKEN KALKIŞ FAUL!";
    statusColor = "#f87171";
    subText = "Yeşil ışıktan önce hareket ettin";
  } else if (raceState.phase === "burnout") {
    const remSec = Math.max(0, (raceState.burnoutDurationSec || 4.5) - raceState.phaseTimerSec);
    statusText = `LASTİK ISITMA (${remSec.toFixed(1)} sn)`;
    statusColor = "#38bdf8";
    subText = "GAZ'a basılı tut: lastikleri 75-95°C yeşil banda getir";
  } else if (raceState.phase === "countdown") {
    statusText = "HAZIRLAN...";
    statusColor = "#facc15";
    subText = "Yeşil ışıkta GAZ'a bas ve kalk!";
  } else if (raceState.phase === "racing") {
    statusText = "KALK!";
    statusColor = "#4ade80";
    subText =
      playerCar.reactionTimeSec !== null
        ? `Tepki Süresi: ${playerCar.reactionTimeSec.toFixed(3)} sn`
        : "Yeşil vites ışığında Vites +";
  }

  if (statusText) {
    const isWarmup = raceState.phase === "burnout" && !playerCar.falseStart;
    const bx = tx + tw + 12;
    const by = ty + 4;
    const boxW = isWarmup ? 356 : 292;
    const boxH = isWarmup ? 78 : 48;
    ctx.fillStyle = "rgba(11, 17, 32, 0.90)";
    ctx.fillRect(bx, by, boxW, boxH);
    ctx.strokeStyle = statusColor;
    ctx.lineWidth = 2;
    ctx.strokeRect(bx, by, boxW, boxH);

    ctx.fillStyle = statusColor;
    ctx.font = "bold 15px Consolas, monospace";
    ctx.textAlign = "left";
    ctx.fillText(statusText, bx + 12, by + 21);

    ctx.fillStyle = "#cbd5e1";
    ctx.font = "11px Consolas, monospace";
    ctx.fillText(subText, bx + 12, by + 37);

    // Embedded live Lastik Isısı target bar right inside the LASTİK ISITMA panel!
    if (isWarmup) {
      const tCfg = playerCar.vehicleCfg?.tire || { optimalMinC: 75, optimalMaxC: 95, maxTempC: 135 };
      const temp = playerCar.tireTempC;
      const minC = 10;
      const pct = Math.max(0, Math.min(1, (temp - minC) / (tCfg.maxTempC - minC)));
      const optMinPct = (tCfg.optimalMinC - minC) / (tCfg.maxTempC - minC);
      const optMaxPct = (tCfg.optimalMaxC - minC) / (tCfg.maxTempC - minC);

      const barX = bx + 12;
      const barY = by + 48;
      const barW = boxW - 118;
      const barH = 16;

      ctx.fillStyle = "#080d1a";
      ctx.fillRect(barX, barY, barW, barH);

      const optX = barX + Math.round(optMinPct * barW);
      const optW = Math.round((optMaxPct - optMinPct) * barW);
      ctx.fillStyle = "rgba(34, 197, 94, 0.34)";
      ctx.fillRect(optX, barY, optW, barH);

      const inOpt = temp >= tCfg.optimalMinC && temp <= tCfg.optimalMaxC;
      const overHot = temp > tCfg.optimalMaxC;
      const fillCol = inOpt ? "#22c55e" : overHot ? "#ef4444" : "#38bdf8";
      ctx.fillStyle = fillCol;
      ctx.fillRect(barX + 2, barY + 3, Math.round((barW - 4) * pct), barH - 6);

      ctx.fillStyle = "#4ade80";
      ctx.fillRect(optX, barY - 2, 2, barH + 4);
      ctx.fillRect(optX + optW, barY - 2, 2, barH + 4);

      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 1;
      ctx.strokeRect(barX + 0.5, barY + 0.5, barW - 1, barH - 1);

      const tag = inOpt ? "OPTİMAL!" : overHot ? "AŞIRI!" : "SOĞUK";
      ctx.fillStyle = fillCol;
      ctx.font = "bold 11px Consolas, monospace";
      ctx.textAlign = "right";
      ctx.fillText(`${Math.round(temp)}°C ${tag}`, bx + boxW - 10, barY + 12);
    }
  }
}

/**
 * Draws a race car with dynamic streetlight/sunlight specular reflections.
 */
export function drawCar(ctx, car, cameraM, laneGroundY, label, clockSec, env, config) {
  const screenX = worldToScreenX(car.positionM, cameraM);
  if (screenX < -160 || screenX > 1120) return;

  const { lightSweep, lightIntensity } = computeCarLightSweep(car, env, config);

  drawPixelCar(
    ctx,
    car.visualSpec,
    {
      wheelAngleRad: car.wheelAngleRad,
      pitchRad: car.pitchRad,
      isBraking: car.isBraking,
      brakeHeat: car.brakeHeat,
      nosActive: car.nosActive,
      backfireActive: car.backfireTimer > 0,
      isBurningOut: car.isBurningOut,
      wheelSpin: car.wheelSpin
    },
    {
      scale: 1,
      anchorX: screenX,
      groundY: laneGroundY,
      clockSec,
      headlightsOn: true,
      showShadow: true,
      timeOfDay: env.timeOfDay,
      lightSweep,
      lightIntensity,
      beamLengthPx: 240,
      drawGroundPoolInline: false
    }
  );

  const labelColor = car.visualSpec?.paint?.highlight || "#e2e8f0";
  const badgeText = String(label || "").toUpperCase();
  ctx.font = "bold 10px Consolas, monospace";
  const pillW = Math.max(48, Math.round(ctx.measureText(badgeText).width + 14));
  ctx.fillStyle = "rgba(11, 17, 32, 0.84)";
  ctx.fillRect(Math.round(screenX - pillW / 2), laneGroundY - 62, pillW, 13);
  ctx.fillStyle = labelColor;
  ctx.textAlign = "center";
  ctx.fillText(badgeText, screenX, laneGroundY - 52);
}

/**
 * Draws bright yellow/orange pixel exhaust spark particles emitted on backfire shifts & rev-limiter bounces.
 */
function drawExhaustSparks(ctx, sparks, cameraM, W) {
  if (!sparks || sparks.length === 0) return;
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  for (const sp of sparks) {
    const sx = worldToScreenX(sp.xM, cameraM);
    if (sx < -10 || sx > W + 10) continue;
    const lifeRatio = Math.max(0, Math.min(1, sp.life / sp.maxLife));
    ctx.globalAlpha = lifeRatio;
    ctx.fillStyle = sp.color;
    ctx.fillRect(Math.round(sx), Math.round(sp.yPx), sp.w, sp.h);
  }
  ctx.restore();
}

/**
 * Draws horizontal pixel wind/speed streaks along the top & bottom track edges while NOS is active.
 */
function drawNosSpeedStreaks(ctx, W, clockSec, intensity) {
  if (intensity <= 0.02) return;
  ctx.save();
  ctx.globalCompositeOperation = "lighter";

  const streakCount = 18;
  for (let i = 0; i < streakCount; i++) {
    const isTop = i % 2 === 0;
    const laneBandY = isTop ? 48 + ((i * 19) % 72) : 332 + ((i * 23) % 58);
    const speed = 780 + (i % 5) * 210;
    const len = 42 + (i % 4) * 26;
    const rawX = (W + len) - ((clockSec * speed + i * 197) % (W + len + 120));
    const alpha = (0.28 + (i % 3) * 0.14) * intensity;

    ctx.fillStyle = i % 3 === 0
      ? `rgba(224, 242, 254, ${alpha.toFixed(2)})`
      : `rgba(34, 211, 238, ${alpha.toFixed(2)})`;
    ctx.fillRect(Math.round(rawX), laneBandY, len, i % 4 === 0 ? 2 : 1);
  }

  // Subtle cyan edge vignette pulse while NOS surges
  ctx.fillStyle = `rgba(6, 182, 212, ${(0.08 * intensity).toFixed(2)})`;
  ctx.fillRect(0, 42, 18, 358);
  ctx.fillRect(W - 18, 42, 18, 358);
  ctx.restore();
}

/**
 * Draws the bottom dashboard HUD.
 */
export function drawHUD(ctx, playerCar, config) {
  const W = config.canvas.width;
  const v = playerCar.vehicleCfg || config.vehicle;
  const hudY = 400;
  const hudH = 140;

  ctx.fillStyle = "#0a0f1c";
  ctx.fillRect(0, hudY, W, hudH);
  ctx.fillStyle = "#24304a";
  ctx.fillRect(0, hudY, W, 2);

  // 1. TACHOMETER
  const rpmX = 16;
  const rpmY = hudY + 14;
  const rpmW = 356;

  ctx.fillStyle = "#111829";
  ctx.fillRect(rpmX, rpmY, rpmW, 112);
  ctx.strokeStyle = "#263450";
  ctx.lineWidth = 2;
  ctx.strokeRect(rpmX, rpmY, rpmW, 112);

  ctx.fillStyle = "#94a3b8";
  ctx.font = "bold 11px Consolas, monospace";
  ctx.textAlign = "left";
  ctx.fillText("DEVİR (RPM)", rpmX + 12, rpmY + 20);

  ctx.fillStyle = playerCar.revLimiterActive ? "#f87171" : "#f8fafc";
  ctx.font = "bold 16px Consolas, monospace";
  ctx.textAlign = "right";
  ctx.fillText(`${Math.round(playerCar.rpm)} RPM`, rpmX + rpmW - 86, rpmY + 21);

  const inOptimalShift =
    playerCar.gear >= 1 &&
    playerCar.gear < v.gearRatios.length - 1 &&
    playerCar.rpm >= v.optimalShiftMinRpm &&
    playerCar.rpm <= v.optimalShiftMaxRpm;
  const overRedline = playerCar.rpm >= v.redlineRpm;

  const lightX = rpmX + rpmW - 72;
  const lightY = rpmY + 8;
  ctx.fillStyle = "#0f172a";
  ctx.fillRect(lightX, lightY, 62, 22);
  ctx.strokeStyle = inOptimalShift ? "#22c55e" : overRedline ? "#ef4444" : "#334155";
  ctx.lineWidth = 2;
  ctx.strokeRect(lightX, lightY, 62, 22);

  ctx.fillStyle = inOptimalShift ? "#22c55e" : overRedline ? "#ef4444" : "#1e293b";
  ctx.fillRect(lightX + 4, lightY + 4, 14, 14);

  ctx.fillStyle = inOptimalShift ? "#86efac" : overRedline ? "#fca5a5" : "#64748b";
  ctx.font = "bold 10px Consolas, monospace";
  ctx.textAlign = "left";
  ctx.fillText("VİTES", lightX + 23, lightY + 15);

  const segCount = 32;
  const barLeft = rpmX + 12;
  const barTop = rpmY + 40;
  const barWidth = rpmW - 24;
  const segGap = 2;
  const segW = Math.floor((barWidth - segGap * (segCount - 1)) / segCount);
  const rpmRatio = Math.min(1, playerCar.rpm / v.maxDisplayRpm);
  const litSegs = Math.round(rpmRatio * segCount);

  for (let i = 0; i < segCount; i++) {
    const segRpm = ((i + 1) / segCount) * v.maxDisplayRpm;
    const sx = barLeft + i * (segW + segGap);
    let color = "#1e293b";

    if (i < litSegs) {
      if (segRpm >= v.redlineRpm) {
        color = "#ef4444";
      } else if (segRpm >= v.optimalShiftMinRpm) {
        color = "#22c55e";
      } else if (segRpm >= v.optimalShiftMinRpm * 0.78) {
        color = "#eab308";
      } else {
        color = "#38bdf8";
      }
    } else if (segRpm >= v.optimalShiftMinRpm && segRpm <= v.optimalShiftMaxRpm) {
      color = "#143522";
    } else if (segRpm >= v.redlineRpm) {
      color = "#3a171c";
    }

    ctx.fillStyle = color;
    ctx.fillRect(sx, barTop, segW, 34);
  }

  const optStartX = barLeft + Math.round((v.optimalShiftMinRpm / v.maxDisplayRpm) * barWidth);
  const optEndX = barLeft + Math.round((v.optimalShiftMaxRpm / v.maxDisplayRpm) * barWidth);
  ctx.fillStyle = "#22c55e";
  ctx.fillRect(optStartX, barTop + 37, Math.max(4, optEndX - optStartX), 3);

  ctx.fillStyle = "#64748b";
  ctx.font = "10px Consolas, monospace";
  ctx.textAlign = "left";
  ctx.fillText("1k", barLeft, rpmY + 96);
  ctx.fillText(`${Math.round(v.maxDisplayRpm / 2000)}k`, barLeft + Math.round(barWidth * 0.48), rpmY + 96);
  ctx.fillStyle = "#4ade80";
  ctx.fillText("VİTES BANDI", Math.min(barLeft + barWidth - 68, optStartX - 18), rpmY + 96);

  if (playerCar.shiftFeedbackText) {
    const isPerfect = playerCar.shiftFeedbackText.includes("MÜKEMMEL");
    ctx.fillStyle = isPerfect ? "#4ade80" : "#fbbf24";
    ctx.font = "bold 12px Consolas, monospace";
    ctx.textAlign = "left";
    ctx.fillText(playerCar.shiftFeedbackText, barLeft + 88, rpmY + 97);
  }

  // 2. GEAR & SPEED
  const midX = 386;
  const midY = hudY + 14;
  const midW = 196;

  ctx.fillStyle = "#111829";
  ctx.fillRect(midX, midY, midW, 112);
  ctx.strokeStyle = "#263450";
  ctx.lineWidth = 2;
  ctx.strokeRect(midX, midY, midW, 112);

  const gearStr = playerCar.gear === 0 ? "N" : String(playerCar.gear);
  ctx.fillStyle = "#0b1120";
  ctx.fillRect(midX + 12, midY + 14, 62, 84);
  ctx.strokeStyle = playerCar.shiftTimer > 0 ? "#f59e0b" : "#38bdf8";
  ctx.lineWidth = 2;
  ctx.strokeRect(midX + 12, midY + 14, 62, 84);

  ctx.fillStyle = "#94a3b8";
  ctx.font = "bold 10px Consolas, monospace";
  ctx.textAlign = "center";
  ctx.fillText("VİTES", midX + 43, midY + 30);

  ctx.fillStyle = playerCar.gear === 0 ? "#fbbf24" : "#f8fafc";
  ctx.font = "bold 44px Consolas, monospace";
  ctx.fillText(gearStr, midX + 43, midY + 78);

  const speedKmh = Math.round(playerCar.speedMs * 3.6);
  ctx.fillStyle = "#94a3b8";
  ctx.font = "bold 11px Consolas, monospace";
  ctx.textAlign = "right";
  ctx.fillText("HIZ", midX + midW - 14, midY + 26);

  ctx.fillStyle = "#f8fafc";
  ctx.font = "bold 40px Consolas, monospace";
  ctx.fillText(String(speedKmh), midX + midW - 14, midY + 72);

  ctx.fillStyle = "#38bdf8";
  ctx.font = "bold 12px Consolas, monospace";
  ctx.fillText("km/s", midX + midW - 14, midY + 94);

  // 3. TIRE TEMPERATURE & NOS
  const rightX = 596;
  const rightY = hudY + 14;
  const rightW = 348;

  ctx.fillStyle = "#111829";
  ctx.fillRect(rightX, rightY, rightW, 112);
  ctx.strokeStyle = "#263450";
  ctx.lineWidth = 2;
  ctx.strokeRect(rightX, rightY, rightW, 112);

  const tCfg = v.tire;
  const temp = playerCar.tireTempC;
  const displayMinC = 10;
  const tempPct = Math.max(0, Math.min(1, (temp - displayMinC) / (tCfg.maxTempC - displayMinC)));

  let tempColor = "#38bdf8";
  let gripLabel = "SOĞUK";
  if (playerCar.wheelSpin > 0.25 && !playerCar.isBurningOut) {
    tempColor = "#f59e0b";
    gripLabel = "PATİNAJ!";
  } else if (temp >= tCfg.optimalMinC && temp <= tCfg.optimalMaxC) {
    tempColor = "#22c55e";
    gripLabel = "OPTİMAL TUTUŞ";
  } else if (temp > tCfg.optimalMaxC) {
    tempColor = "#ef4444";
    gripLabel = "AŞIRI SICAK";
  }

  ctx.fillStyle = "#94a3b8";
  ctx.font = "bold 11px Consolas, monospace";
  ctx.textAlign = "left";
  ctx.fillText("LASTİK ISISI", rightX + 12, rightY + 20);

  ctx.fillStyle = tempColor;
  ctx.font = "bold 11px Consolas, monospace";
  ctx.textAlign = "right";
  ctx.fillText(`${Math.round(temp)}°C  [${gripLabel}]`, rightX + rightW - 12, rightY + 20);

  const tBarX = rightX + 12;
  const tBarY = rightY + 28;
  const tBarW = rightW - 24;
  const tBarH = 18;

  ctx.fillStyle = "#0b1120";
  ctx.fillRect(tBarX, tBarY, tBarW, tBarH);

  const optMinPct = (tCfg.optimalMinC - displayMinC) / (tCfg.maxTempC - displayMinC);
  const optMaxPct = (tCfg.optimalMaxC - displayMinC) / (tCfg.maxTempC - displayMinC);
  const optX = tBarX + Math.round(optMinPct * tBarW);
  const optW = Math.round((optMaxPct - optMinPct) * tBarW);
  ctx.fillStyle = "rgba(34, 197, 94, 0.28)";
  ctx.fillRect(optX, tBarY, optW, tBarH);

  ctx.fillStyle = tempColor;
  ctx.fillRect(tBarX + 2, tBarY + 3, Math.round((tBarW - 4) * tempPct), tBarH - 6);

  ctx.fillStyle = "#4ade80";
  ctx.fillRect(optX, tBarY - 2, 2, tBarH + 4);
  ctx.fillRect(optX + optW, tBarY - 2, 2, tBarH + 4);

  ctx.strokeStyle = "#334155";
  ctx.lineWidth = 1;
  ctx.strokeRect(tBarX + 0.5, tBarY + 0.5, tBarW - 1, tBarH - 1);

  // NOS Bar
  const nosPct = Math.max(0, Math.min(1, playerCar.nosRemainingSec / v.nosDurationSec));
  const nosLabelY = rightY + 70;

  ctx.fillStyle = "#94a3b8";
  ctx.font = "bold 11px Consolas, monospace";
  ctx.textAlign = "left";
  ctx.fillText("NİTRO (NOS)", rightX + 12, nosLabelY);

  ctx.fillStyle = playerCar.nosActive ? "#22d3ee" : nosPct > 0 ? "#67e8f9" : "#64748b";
  ctx.textAlign = "right";
  const nosStatus = playerCar.nosActive ? "AKTİF!" : `${Math.round(nosPct * 100)}%`;
  ctx.fillText(nosStatus, rightX + rightW - 12, nosLabelY);

  const nBarX = rightX + 12;
  const nBarY = rightY + 78;
  const nBarW = rightW - 24;
  const nBarH = 18;

  ctx.fillStyle = "#0b1120";
  ctx.fillRect(nBarX, nBarY, nBarW, nBarH);

  const nosSegs = 20;
  const nosGap = 2;
  const nosSegW = Math.floor((nBarW - 4 - nosGap * (nosSegs - 1)) / nosSegs);
  const litNosSegs = Math.ceil(nosPct * nosSegs);

  for (let i = 0; i < nosSegs; i++) {
    ctx.fillStyle = i < litNosSegs ? (playerCar.nosActive ? "#a5f3fc" : "#06b6d4") : "#162033";
    ctx.fillRect(nBarX + 2 + i * (nosSegW + nosGap), nBarY + 3, nosSegW, nBarH - 6);
  }

  ctx.strokeStyle = playerCar.nosActive ? "#22d3ee" : "#334155";
  ctx.lineWidth = 1;
  ctx.strokeRect(nBarX + 0.5, nBarY + 0.5, nBarW - 1, nBarH - 1);
}

/**
 * Draws the workshop backdrop adapted to time of day & season.
 */
export function drawGarageBackdrop(ctx, width, height, options = {}) {
  const floorY = options.floorY ?? Math.round(height * 0.78);
  const showDynoRollers = Boolean(options.showDynoRollers);
  const rollerAngle = options.rollerAngle ?? 0;
  const carCenterX = options.carCenterX ?? Math.round(width * 0.5);
  const scale = options.scale ?? 3;
  const env = options.environment || { timeOfDay: "night", season: "summer" };
  const isDay = env.timeOfDay === "day";
  const isWinter = env.season === "winter";

  ctx.imageSmoothingEnabled = false;

  ctx.fillStyle = isDay ? (isWinter ? "#192536" : "#1c2434") : isWinter ? "#070e1b" : "#090d18";
  ctx.fillRect(0, 0, width, floorY);

  // Back shutter door
  ctx.fillStyle = isDay ? "#223047" : "#0e1526";
  ctx.fillRect(Math.round(width * 0.14), 22, Math.round(width * 0.72), floorY - 22);
  ctx.fillStyle = isDay ? "#2a3b56" : "#131c33";
  for (let y = 32; y < floorY - 8; y += 14) {
    ctx.fillRect(Math.round(width * 0.15), y, Math.round(width * 0.7), 6);
  }

  // Clerestory garage windows showing outdoor sky tint
  const winColor = isDay
    ? isWinter
      ? "#bfd4e8"
      : "#9ec5e6"
    : isWinter
    ? "#0e223d"
    : "#101a35";
  for (let wx = Math.round(width * 0.18); wx < Math.round(width * 0.8); wx += 92) {
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(wx - 2, 26, 68, 22);
    ctx.fillStyle = winColor;
    ctx.fillRect(wx, 28, 64, 18);
  }

  // Overhead workshop LED tube + spotlight cone
  const lampW = Math.round(width * 0.44);
  const lampX = Math.round((width - lampW) / 2);
  ctx.fillStyle = "#334155";
  ctx.fillRect(lampX - 6, 10, lampW + 12, 8);
  ctx.fillStyle = isDay ? "#fef9c3" : "#e0f2fe";
  ctx.fillRect(lampX, 15, lampW, 3);

  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  ctx.fillStyle = isDay ? "rgba(254, 249, 195, 0.06)" : "rgba(56, 189, 248, 0.06)";
  ctx.beginPath();
  ctx.moveTo(lampX, 18);
  ctx.lineTo(lampX + lampW, 18);
  ctx.lineTo(lampX + lampW + 90, floorY);
  ctx.lineTo(lampX - 90, floorY);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Hazard baseboard
  ctx.fillStyle = "#1e293b";
  ctx.fillRect(0, floorY - 6, width, 6);
  ctx.fillStyle = "#f59e0b";
  for (let x = 0; x < width; x += 24) {
    ctx.fillRect(x, floorY - 4, 10, 2);
  }

  // Concrete floor
  ctx.fillStyle = isDay ? "#1d2433" : "#121724";
  ctx.fillRect(0, floorY, width, height - floorY);
  ctx.fillStyle = "#26324a";
  ctx.fillRect(0, floorY, width, 2);

  ctx.fillStyle = isDay ? "#232d40" : "#171f31";
  for (let x = 40; x < width; x += 80) {
    ctx.fillRect(x, floorY + 2, 2, height - floorY);
  }

  if (showDynoRollers) {
    const axleOffset = options.drivetrain === "FWD" ? 30 * scale : -32 * scale;
    const drivenAxleX = Math.round(carCenterX + axleOffset);
    const pitW = Math.round(28 * scale);
    ctx.fillStyle = "#06080f";
    ctx.fillRect(drivenAxleX - Math.round(pitW / 2), floorY - 2, pitW, 14);
    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 2;
    ctx.strokeRect(drivenAxleX - Math.round(pitW / 2), floorY - 2, pitW, 14);

    const drumOffset = Math.round(7 * scale);
    const drumR = Math.max(5, Math.round(3.5 * scale));
    for (const dx of [-drumOffset, drumOffset]) {
      const rx = drivenAxleX + dx;
      const ry = floorY + 4;
      ctx.fillStyle = "#64748b";
      ctx.beginPath();
      ctx.arc(rx, ry, drumR, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(rx - Math.cos(rollerAngle) * (drumR - 2), ry - Math.sin(rollerAngle) * (drumR - 2));
      ctx.lineTo(rx + Math.cos(rollerAngle) * (drumR - 2), ry + Math.sin(rollerAngle) * (drumR - 2));
      ctx.stroke();
    }
  }
}

/**
 * Master race render pass combining all 4 parallax layers, cars, snowfall, tree, and HUD.
 */
export function renderFrame(ctx, playerCar, opponentCar, raceState, config, env = { timeOfDay: "night", season: "summer" }) {
  ctx.imageSmoothingEnabled = false;

  const cam = raceState.camera || { punchOffsetPx: 0, nosPullBackPx: 0, nosIntensity: 0 };
  const totalOffsetPx = (cam.punchOffsetPx || 0) + (cam.nosPullBackPx || 0);
  // Negative offset pulls the player car slightly rearward in viewport (more road ahead)
  const cameraM = playerCar.positionM - totalOffsetPx / PIXELS_PER_METER;

  drawTrack(ctx, cameraM, playerCar, opponentCar, raceState, config, env);
  drawCar(ctx, opponentCar, cameraM, 272, opponentCar.name || "RAKİP", raceState.visualClockSec, env, config);
  drawCar(ctx, playerCar, cameraM, 360, "SEN", raceState.visualClockSec, env, config);
  drawExhaustSparks(ctx, raceState.sparks, cameraM, config.canvas.width);

  if (env.season === "winter") {
    drawSnowfall(ctx, config.canvas.width, cameraM, raceState.visualClockSec, env.timeOfDay === "night");
  }

  drawNosSpeedStreaks(ctx, config.canvas.width, raceState.visualClockSec, cam.nosIntensity || 0);
  drawChristmasTree(ctx, raceState, playerCar);
  drawHUD(ctx, playerCar, config);
}
