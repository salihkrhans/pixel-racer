export const DEMO_MODE = true;

export const CONFIG = {
  canvas: {
    width: 960,
    height: 540
  },
  simulation: {
    fixedDt: 1 / 120,
    maxFrameDt: 0.05
  },
  track: {
    lengthM: 400,
    markersM: [0, 50, 100, 200, 300, 400],
    lampSpacingM: 25,
    burnoutWindowSec: 4.5,
    amberCount: 3,
    amberIntervalSec: 0.6,
    falseStartThresholdM: 0.25,
    gravity: 9.81
  },
  environment: {
    times: [
      { id: "day", label: "Gündüz" },
      { id: "night", label: "Gece" }
    ],
    seasons: [
      { id: "summer", label: "Yaz" },
      { id: "winter", label: "Kış" }
    ],
    weatherPhysics: {
      summer: {
        ambientTempC: 28,
        frictionMult: 1.0,
        coolMult: 1.0
      },
      winter: {
        ambientTempC: 15,
        frictionMult: 0.96,
        coolMult: 1.25
      }
    }
  },
  economy: {
    startingCash: 25000,
    winPayout: 4500,
    drawPayout: 2500,
    participationPayout: 1500
  },
  vehicle: {
    massKg: 1280,
    idleRpm: 950,
    optimalShiftMinRpm: 6700,
    optimalShiftMaxRpm: 7450,
    redlineRpm: 7600,
    revLimiterRpm: 7850,
    revLimiterHz: 12.2,
    maxDisplayRpm: 8000,
    // Index 0 = Neutral (N), 1..6 = 6-speed gearbox ratios
    gearRatios: [0, 3.62, 2.28, 1.62, 1.24, 0.98, 0.80],
    finalDrive: 3.90,
    minFinalDrive: 2.90,
    maxFinalDrive: 4.90,
    drivetrainEfficiency: 0.88,
    tireRadiusM: 0.32,
    airDensity: 1.225,
    dragCoeff: 0.31,
    frontalAreaM2: 2.15,
    rollingResistanceCoeff: 0.015,
    maxBrakeForceN: 16500,
    shiftDelaySec: 0.14,
    perfectShiftBonusSec: 0.45,
    perfectShiftTorqueMult: 1.14,
    nosTorqueMult: 1.28,
    nosDurationSec: 2.6,
    // Base piecewise torque curve [RPM, Torque (Nm)]
    torqueCurve: [
      [950, 180],
      [1800, 245],
      [3000, 330],
      [4400, 405],
      [5800, 455],
      [6800, 445],
      [7550, 390],
      [7850, 285]
    ],
    tire: {
      ambientTempC: 25,
      optimalMinC: 75,
      optimalMaxC: 95,
      maxTempC: 135,
      coldMu: 0.72,
      peakMu: 1.24,
      overheatMinMu: 0.64,
      optimalLaunchBonusMult: 1.12,
      burnoutHeatRate: 26.0,
      wheelspinHeatRate: 14.0,
      baseCoolRate: 1.8,
      airflowCoolFactor: 0.075
    }
  },
  ai: {
    reactionTimeSec: 0.24,
    reactionJitterSec: 0.07,
    shiftRpmTolerance: 220,
    burnoutTargetTempC: 83,
    nosTriggerGear: 3,
    nosTriggerSpeedKmh: 115
  }
};

export const CHASSIS_CATALOG = [
  {
    id: "jdm_hatch",
    name: "90'lar JDM Hatchback",
    subtitle: "Kısa Aks • Hafif & Çevik",
    price: 0,
    massKg: 1120,
    dragCoeff: 0.33,
    frontalAreaM2: 2.08,
    redlineRpm: 7800,
    revLimiterHz: 14.0,
    torqueScale: 0.94,
    lowEndBias: 0.92,
    highEndBias: 1.06
  },
  {
    id: "classic_e30",
    name: "Klasik E30 Kutu",
    subtitle: "80'ler 3-Kutu Sedan • Dengeli Şasi",
    price: 6000,
    massKg: 1220,
    dragCoeff: 0.32,
    frontalAreaM2: 2.12,
    redlineRpm: 7600,
    revLimiterHz: 11.5,
    torqueScale: 1.02,
    lowEndBias: 1.00,
    highEndBias: 1.02
  },
  {
    id: "jdm_coupe",
    name: "JDM Turbo Coupe",
    subtitle: "90'lar Fastback • Keskin Aero",
    price: 9500,
    massKg: 1280,
    dragCoeff: 0.29,
    frontalAreaM2: 2.10,
    redlineRpm: 7900,
    revLimiterHz: 12.5,
    torqueScale: 1.08,
    lowEndBias: 0.98,
    highEndBias: 1.10
  },
  {
    id: "muscle_v8",
    name: "Kaslı Amerikan V8",
    subtitle: "Uzun Kaput Blower • Saf V8 Tork",
    price: 13500,
    massKg: 1410,
    dragCoeff: 0.35,
    frontalAreaM2: 2.26,
    redlineRpm: 6900,
    revLimiterHz: 10.2,
    torqueScale: 1.24,
    lowEndBias: 1.22,
    highEndBias: 0.94
  },
  {
    id: "jdm_gtr",
    name: "Efsane Skyline Coupe",
    subtitle: "90'lar AWD İkonu • Yüksek Üst Devir",
    price: 16000,
    massKg: 1340,
    dragCoeff: 0.30,
    frontalAreaM2: 2.14,
    redlineRpm: 8200,
    revLimiterHz: 13.2,
    torqueScale: 1.15,
    lowEndBias: 1.00,
    highEndBias: 1.16
  },
  {
    id: "euro_wagon",
    name: "Turbo Station Wagon",
    subtitle: "Uzun Tavan Canavarı • Dev Alt-Orta Tork",
    price: 14500,
    massKg: 1480,
    dragCoeff: 0.33,
    frontalAreaM2: 2.28,
    redlineRpm: 7300,
    revLimiterHz: 11.8,
    torqueScale: 1.26,
    lowEndBias: 1.24,
    highEndBias: 0.96
  },
  {
    id: "rotary_fd",
    name: "Rotary Spor Coupe",
    subtitle: "Tüy Siklet • 9000 RPM Rotary Çığlığı",
    price: 18500,
    massKg: 1140,
    dragCoeff: 0.28,
    frontalAreaM2: 2.02,
    redlineRpm: 9000,
    revLimiterHz: 14.0,
    torqueScale: 0.96,
    lowEndBias: 0.84,
    highEndBias: 1.26
  },
  {
    id: "super_hyper",
    name: "Ortadan Motorlu Süper Spor",
    subtitle: "Ultra Düşük Aero • Saf Süper Spor",
    price: 24000,
    massKg: 1180,
    dragCoeff: 0.25,
    frontalAreaM2: 1.98,
    redlineRpm: 8600,
    revLimiterHz: 14.5,
    torqueScale: 1.32,
    lowEndBias: 1.06,
    highEndBias: 1.22
  },
  {
    id: "fiat_linea",
    name: "Fiat Linea",
    subtitle: "1.4 T-Jet / Multijet • Önden Çekişli (FWD)",
    drivetrain: "FWD",
    defaultVisuals: {
      paintId: "linea_silver",
      rimStyle: "multi_spoke",
      rimColorId: "silver"
    },
    price: 5500,
    massKg: 1185,
    dragCoeff: 0.31,
    frontalAreaM2: 2.14,
    redlineRpm: 7000,
    revLimiterHz: 12.0,
    torqueScale: 0.98,
    lowEndBias: 1.08,
    highEndBias: 0.94
  }
];

export const HEADLIGHT_COLORS = [
  {
    id: "halogen",
    name: "Sıcak Halojen",
    core: "#fffbeb",
    lens: "#fef3c7",
    beamRgb: "254, 230, 165",
    poolRgb: "253, 212, 128",
    swatch: "#fcd34d"
  },
  {
    id: "xenon",
    name: "Beyaz Xenon",
    core: "#ffffff",
    lens: "#e0f2fe",
    beamRgb: "212, 240, 255",
    poolRgb: "178, 226, 255",
    swatch: "#bae6fd"
  },
  {
    id: "jdm_yellow",
    name: "JDM Sarı",
    core: "#fefce8",
    lens: "#fde047",
    beamRgb: "250, 204, 21",
    poolRgb: "245, 188, 12",
    swatch: "#facc15"
  }
];

export const PAINT_COLORS = [
  { id: "linea_silver", name: "Metalik Gümüş Gri", body: "#bcc4cc", shade: "#7a828c", highlight: "#e2e8f0", accent: "#94a3b8" },
  { id: "cyan", name: "Gece Turkuazı", body: "#06b6d4", shade: "#0e7490", highlight: "#67e8f9", accent: "#22d3ee" },
  { id: "crimson", name: "Alev Kırmızısı", body: "#e11d48", shade: "#881337", highlight: "#fda4af", accent: "#fb7185" },
  { id: "obsidian", name: "Karbon Siyah", body: "#334155", shade: "#0f172a", highlight: "#94a3b8", accent: "#64748b" },
  { id: "pearl", name: "İnci Beyazı", body: "#e2e8f0", shade: "#64748b", highlight: "#ffffff", accent: "#cbd5e1" },
  { id: "toxic", name: "Zehir Yeşili", body: "#22c55e", shade: "#166534", highlight: "#86efac", accent: "#4ade80" },
  { id: "midnight", name: "Gece Moru", body: "#7c3aed", shade: "#4c1d95", highlight: "#c4b5fd", accent: "#a78bfa" },
  { id: "amber", name: "Altın Kehribar", body: "#f59e0b", shade: "#92400e", highlight: "#fde68a", accent: "#fbbf24" },
  { id: "royal", name: "Kraliyet Mavisi", body: "#2563eb", shade: "#1e3a8a", highlight: "#93c5fd", accent: "#60a5fa" }
];

export const TINT_OPTIONS = [
  { id: "light", name: "Açık Cam", fill: "#334155", shine: "#94a3b8" },
  { id: "smoke", name: "Füme Film", fill: "#1e293b", shine: "#64748b" },
  { id: "dark", name: "Koyu Gece", fill: "#090d16", shine: "#334155" },
  { id: "blue", name: "Mavi Ayna", fill: "#0f2942", shine: "#38bdf8" }
];

export const NEON_OPTIONS = [
  { id: "none", name: "Yok", color: null },
  { id: "cyan", name: "Turkuaz", color: "#22d3ee" },
  { id: "red", name: "Kırmızı", color: "#fb7185" },
  { id: "green", name: "Yeşil", color: "#4ade80" },
  { id: "purple", name: "Mor", color: "#c084fc" },
  { id: "gold", name: "Altın", color: "#facc15" }
];

export const RIM_STYLES = [
  { id: "multi_spoke", name: "Çok Kollu Alaşım", desc: "10-kollu gümüş alaşım jant", price: 0 },
  { id: "six_spoke", name: "6-Kollu JDM", desc: "Hafif yarış kolları", price: 0 },
  { id: "bbs_mesh", name: "BBS Örgü", desc: "Klasik çok telli örgü", price: 1800 },
  { id: "deep_dish", name: "Derin Ofset", desc: "Geniş parlatılmış çember", price: 2400 }
];

export const RIM_COLORS = [
  { id: "silver", name: "Gümüş", main: "#cbd5e1", lip: "#f8fafc", dark: "#475569" },
  { id: "bronze", name: "Bronz", main: "#b45309", lip: "#f59e0b", dark: "#451a03" },
  { id: "gold", name: "Altın", main: "#eab308", lip: "#fef08a", dark: "#713f12" },
  { id: "black", name: "Mat Siyah", main: "#334155", lip: "#64748b", dark: "#0f172a" },
  { id: "white", name: "Yarış Beyazı", main: "#f1f5f9", lip: "#ffffff", dark: "#64748b" },
  { id: "red_lip", name: "Kırmızı Çember", main: "#1e293b", lip: "#ef4444", dark: "#090d16" }
];

export const SPOILER_OPTIONS = [
  { id: "none", name: "Yok", desc: "Temiz arka profil", price: 0, dragDelta: 0, gripDelta: 0 },
  { id: "ducktail", name: "Ducktail Lip", desc: "Düşük sürtünmeli arka dudak", price: 1400, dragDelta: -0.008, gripDelta: 0.02 },
  { id: "gt_carbon", name: "GT Karbon Kanat", desc: "Yüksek hızda ekstra tutuş", price: 3200, dragDelta: 0.012, gripDelta: 0.05 }
];

export const INTERCOOLER_OPTIONS = [
  { id: "none", name: "Yok", desc: "Stok hava girişi", price: 0, torqueBonus: 1.0 },
  { id: "street_fmic", name: "Cadde FMIC", desc: "+%4 soğuk hava torku", price: 2200, torqueBonus: 1.04 },
  { id: "race_fmic", name: "Yarış FMIC", desc: "+%8 yüksek basınç torku", price: 4800, torqueBonus: 1.08 }
];

export const EXHAUST_OPTIONS = [
  { id: "stock", name: "Stok", desc: "Sessiz & tok fabrika susturucu", price: 0, torqueBonus: 1.0 },
  { id: "ti_single", name: "Titanyum Tek", desc: "Metalik tiz ton, patlama + %2 akış", price: 1600, torqueBonus: 1.02 },
  { id: "dual_pipe", name: "Çift Çıkış", desc: "Derin bas, agresif çatırtı + %4 akış", price: 2900, torqueBonus: 1.04 }
];

export const PERFORMANCE_UPGRADES = {
  engineTurbo: {
    label: "Motor & Turbo",
    levels: [
      { level: 0, name: "Stok Motor", price: 0, torqueMult: 1.00, redlineDelta: 0, desc: "Fabrika emme & yazılım" },
      { level: 1, name: "Cadde Turbo (Sahne 1)", price: 4500, torqueMult: 1.16, redlineDelta: 200, desc: "+%16 tork, +200 RPM" },
      { level: 2, name: "Büyük Turbo & ECU (Sahne 2)", price: 9500, torqueMult: 1.34, redlineDelta: 450, desc: "+%34 tork, +450 RPM" },
      { level: 3, name: "Twin-Turbo Dövme Blok (Sahne 3)", price: 16500, torqueMult: 1.56, redlineDelta: 700, desc: "+%56 tork, +700 RPM" }
    ]
  },
  tires: {
    label: "Drag Lastik",
    levels: [
      { level: 0, name: "Stok Cadde Lastiği", price: 0, peakMu: 1.24, coldMu: 0.78, desc: "Temel yol tutuşu" },
      { level: 1, name: "Yarı-Slick Spor", price: 3200, peakMu: 1.38, coldMu: 0.86, desc: "Yüksek kalkış tutuşu" },
      { level: 2, name: "Drag Radyal", price: 6800, peakMu: 1.52, coldMu: 0.94, desc: "400m pist tutuşu" },
      { level: 3, name: "Pro Drag Slick", price: 12000, peakMu: 1.68, coldMu: 1.02, desc: "Maksimum yapışma" }
    ]
  },
  weight: {
    label: "Hafifletme",
    levels: [
      { level: 0, name: "Stok Gövde", price: 0, massDelta: 0, desc: "Standart ağırlık" },
      { level: 1, name: "İç Mekan Sökümü", price: 2800, massDelta: -75, desc: "-75 kg ağırlık" },
      { level: 2, name: "Karbon Kaput & Bagaj", price: 6200, massDelta: -145, desc: "-145 kg ağırlık" },
      { level: 3, name: "Tam Şasi Hafifletme", price: 11500, massDelta: -220, desc: "-220 kg ağırlık" }
    ]
  },
  nos: {
    label: "NOS Kiti",
    levels: [
      { level: 0, name: "Stok Mini Tüp", price: 0, mult: 1.26, duration: 2.5, desc: "1.26x tork • 2.5 sn" },
      { level: 1, name: "Cadde NOS Kiti", price: 3000, mult: 1.34, duration: 3.1, desc: "1.34x tork • 3.1 sn" },
      { level: 2, name: "Yarış NOS Sistemi", price: 6500, mult: 1.44, duration: 3.7, desc: "1.44x tork • 3.7 sn" },
      { level: 3, name: "Çift Tüp Pro NOS", price: 11000, mult: 1.56, duration: 4.4, desc: "1.56x tork • 4.4 sn" }
    ]
  }
};

export const CAREER_CHAPTERS = [
  {
    id: "liman_tayfasi",
    order: 1,
    title: "1. Liman Tayfası",
    league: "Çaylak Ligi",
    rivalName: "Kaptan Deniz",
    carLabel: "90'lar JDM Hatchback",
    targetPaceSec: 12.2,
    winReward: 2500,
    participationReward: 800,
    chassisId: "jdm_hatch",
    visuals: {
      paintId: "toxic",
      tintId: "smoke",
      neonId: "none",
      headlightColorId: "halogen",
      rimStyle: "six_spoke",
      rimColorId: "silver",
      rideHeight: -1,
      spoilerId: "ducktail",
      intercoolerId: "none",
      exhaustId: "stock"
    },
    upgrades: { engineTurbo: 0, tires: 0, weight: 0, nos: 0 },
    finalDrive: 3.95,
    ai: {
      reactionTimeSec: 0.34,
      reactionJitterSec: 0.04,
      shiftRpmTolerance: 240,
      burnoutTargetTempC: 76,
      nosTriggerGear: 99,
      nosTriggerSpeedKmh: 999,
      torqueTune: 0.90
    }
  },
  {
    id: "sanayi_ustalari",
    order: 2,
    title: "2. Sanayi Ustaları",
    league: "Turbo Ligi",
    rivalName: "Usta Kerem",
    carLabel: "Klasik E30 Kutu",
    targetPaceSec: 10.8,
    winReward: 5000,
    participationReward: 1500,
    chassisId: "classic_e30",
    visuals: {
      paintId: "amber",
      tintId: "dark",
      neonId: "gold",
      headlightColorId: "jdm_yellow",
      rimStyle: "bbs_mesh",
      rimColorId: "bronze",
      rideHeight: -3,
      spoilerId: "ducktail",
      intercoolerId: "street_fmic",
      exhaustId: "ti_single"
    },
    upgrades: { engineTurbo: 1, tires: 1, weight: 1, nos: 1 },
    finalDrive: 4.05,
    ai: {
      reactionTimeSec: 0.25,
      reactionJitterSec: 0.04,
      shiftRpmTolerance: 190,
      burnoutTargetTempC: 82,
      nosTriggerGear: 3,
      nosTriggerSpeedKmh: 125,
      torqueTune: 0.95
    }
  },
  {
    id: "otoban_hayaletleri",
    order: 3,
    title: "3. Otoban Hayaletleri",
    league: "Yüksek Hız Ligi",
    rivalName: "Hayalet Emre",
    carLabel: "Efsane Skyline Coupe",
    targetPaceSec: 9.6,
    winReward: 10000,
    participationReward: 2500,
    chassisId: "jdm_gtr",
    visuals: {
      paintId: "royal",
      tintId: "blue",
      neonId: "cyan",
      headlightColorId: "xenon",
      rimStyle: "deep_dish",
      rimColorId: "white",
      rideHeight: -4,
      spoilerId: "gt_carbon",
      intercoolerId: "race_fmic",
      exhaustId: "ti_single"
    },
    upgrades: { engineTurbo: 2, tires: 2, weight: 2, nos: 2 },
    finalDrive: 4.00,
    ai: {
      reactionTimeSec: 0.20,
      reactionJitterSec: 0.03,
      shiftRpmTolerance: 140,
      burnoutTargetTempC: 84,
      nosTriggerGear: 3,
      nosTriggerSpeedKmh: 115,
      torqueTune: 0.96
    }
  },
  {
    id: "gece_krali",
    order: 4,
    title: "4. Gece Kralı",
    league: "Final",
    rivalName: "Gece Kralı",
    carLabel: "Ortadan Motorlu Süper Spor",
    targetPaceSec: 8.7,
    winReward: 25000,
    participationReward: 4000,
    chassisId: "super_hyper",
    visuals: {
      paintId: "obsidian",
      tintId: "dark",
      neonId: "purple",
      headlightColorId: "xenon",
      rimStyle: "deep_dish",
      rimColorId: "red_lip",
      rideHeight: -4,
      spoilerId: "gt_carbon",
      intercoolerId: "race_fmic",
      exhaustId: "dual_pipe"
    },
    upgrades: { engineTurbo: 3, tires: 3, weight: 3, nos: 3 },
    finalDrive: 3.95,
    ai: {
      reactionTimeSec: 0.16,
      reactionJitterSec: 0.03,
      shiftRpmTolerance: 100,
      burnoutTargetTempC: 85,
      nosTriggerGear: 2,
      nosTriggerSpeedKmh: 95,
      torqueTune: 0.99
    }
  }
];
