const DEFAULT_HEADLIGHT = {
  id: "halogen",
  core: "#fffbeb",
  lens: "#fef3c7",
  beamRgb: "254, 230, 165",
  poolRgb: "253, 212, 128"
};

const SPRITE_CENTER_X = 64;
const LOCAL_GROUND_Y = 50;

export const CHASSIS_GEOMETRY = {
  // 1. Compact short-wheelbase 90s JDM Hatchback (84px body, chopped vertical rear)
  jdm_hatch: {
    rearWheelX: 36,
    frontWheelX: 90,
    rearWheelR: 9.5,
    frontWheelR: 9.5,
    bodyLeft: 22,
    bodyRight: 106,
    spoilerAnchor: { x: 25, y: 14, roofMounted: true },
    fmicBox: { x: 96, y: 33, w: 9, h: 6 },
    exhaustAnchor: { x: 22, y: 39 },
    headlight: { x: 101, y: 27, w: 5, h: 4 },
    taillight: { x: 22, y: 25, w: 4, h: 6 },
    specularSurfaces: [
      { x0: 27, x1: 63, y: 14, h: 2 },
      { x0: 62, x1: 77, y: 18, h: 4, isGlass: true },
      { x0: 78, x1: 104, y: 25, h: 2 },
      { x0: 25, x1: 101, y: 28, h: 1 }
    ]
  },

  // 2. Classic boxy 3-box E30 Sedan (104px, flat hood, upright glass, stepped trunk)
  classic_e30: {
    rearWheelX: 32,
    frontWheelX: 95,
    rearWheelR: 10,
    frontWheelR: 10,
    bodyLeft: 12,
    bodyRight: 116,
    spoilerAnchor: { x: 15, y: 24, roofMounted: false },
    fmicBox: { x: 105, y: 33, w: 10, h: 6 },
    exhaustAnchor: { x: 12, y: 39 },
    headlight: { x: 111, y: 26, w: 5, h: 5 },
    taillight: { x: 12, y: 25, w: 5, h: 6 },
    specularSurfaces: [
      { x0: 14, x1: 33, y: 24, h: 2 },
      { x0: 38, x1: 71, y: 14, h: 2 },
      { x0: 69, x1: 79, y: 18, h: 4, isGlass: true },
      { x0: 80, x1: 114, y: 25, h: 2 },
      { x0: 15, x1: 112, y: 28, h: 1 }
    ]
  },

  // 3. Sleek 90s JDM Turbo Fastback Coupe (108px, longer hood, raked rear glass)
  jdm_coupe: {
    rearWheelX: 31,
    frontWheelX: 96,
    rearWheelR: 10,
    frontWheelR: 10,
    bodyLeft: 10,
    bodyRight: 118,
    spoilerAnchor: { x: 14, y: 24, roofMounted: false },
    fmicBox: { x: 107, y: 33, w: 10, h: 6 },
    exhaustAnchor: { x: 10, y: 39 },
    headlight: { x: 112, y: 27, w: 5, h: 4 },
    taillight: { x: 10, y: 26, w: 5, h: 5 },
    specularSurfaces: [
      { x0: 13, x1: 27, y: 24, h: 2 },
      { x0: 44, x1: 69, y: 16, h: 2 },
      { x0: 67, x1: 81, y: 19, h: 4, isGlass: true },
      { x0: 82, x1: 115, y: 25, h: 2 },
      { x0: 16, x1: 112, y: 28, h: 1 }
    ]
  },

  // 4. Heavy American Muscle V8 (116px, long hood + tall blower scoop, coke-bottle haunch, fat rear drag tire)
  muscle_v8: {
    rearWheelX: 30,
    frontWheelX: 99,
    rearWheelR: 12.5,
    frontWheelR: 10,
    bodyLeft: 6,
    bodyRight: 122,
    spoilerAnchor: { x: 10, y: 22, roofMounted: false },
    fmicBox: { x: 111, y: 33, w: 10, h: 6 },
    exhaustAnchor: { x: 6, y: 39 },
    headlight: { x: 116, y: 26, w: 5, h: 5 },
    taillight: { x: 6, y: 25, w: 5, h: 6 },
    specularSurfaces: [
      { x0: 9, x1: 31, y: 21, h: 2 },
      { x0: 43, x1: 68, y: 16, h: 2 },
      { x0: 66, x1: 76, y: 19, h: 4, isGlass: true },
      { x0: 77, x1: 119, y: 24, h: 2 },
      { x0: 12, x1: 117, y: 27, h: 1 }
    ]
  },

  // 5. Efsane Skyline Coupe (112px, aggressive boxy AWD coupe, flared arches, twin-circle taillights)
  jdm_gtr: {
    rearWheelX: 30,
    frontWheelX: 97,
    rearWheelR: 10.5,
    frontWheelR: 10.5,
    bodyLeft: 8,
    bodyRight: 120,
    spoilerAnchor: { x: 13, y: 22, roofMounted: false },
    fmicBox: { x: 106, y: 32, w: 13, h: 8 },
    exhaustAnchor: { x: 8, y: 39 },
    headlight: { x: 114, y: 25, w: 5, h: 5 },
    taillight: { x: 8, y: 24, w: 6, h: 6, twinCircle: true },
    specularSurfaces: [
      { x0: 11, x1: 32, y: 22, h: 2 },
      { x0: 39, x1: 72, y: 14, h: 2 },
      { x0: 70, x1: 82, y: 18, h: 4, isGlass: true },
      { x0: 83, x1: 117, y: 24, h: 2 },
      { x0: 12, x1: 116, y: 27, h: 1 }
    ]
  },

  // 6. Turbo Station Wagon (114px, longest 70px wheelbase, full flat roof to tailgate, 3 side windows, roof rails)
  euro_wagon: {
    rearWheelX: 28,
    frontWheelX: 98,
    rearWheelR: 10,
    frontWheelR: 10,
    bodyLeft: 6,
    bodyRight: 120,
    spoilerAnchor: { x: 11, y: 13, roofMounted: true },
    fmicBox: { x: 109, y: 33, w: 10, h: 6 },
    exhaustAnchor: { x: 6, y: 39 },
    headlight: { x: 114, y: 26, w: 5, h: 5 },
    taillight: { x: 6, y: 23, w: 4, h: 9 },
    specularSurfaces: [
      { x0: 12, x1: 71, y: 13, h: 2 },
      { x0: 70, x1: 83, y: 18, h: 4, isGlass: true },
      { x0: 84, x1: 117, y: 25, h: 2 },
      { x0: 10, x1: 115, y: 28, h: 1 }
    ]
  },

  // 7. Rotary Spor Coupe (106px, ultra-low curved bubble roof, pop-up headlight seam, flowing rear hatch)
  rotary_fd: {
    rearWheelX: 32,
    frontWheelX: 95,
    rearWheelR: 9.5,
    frontWheelR: 9.5,
    bodyLeft: 12,
    bodyRight: 118,
    spoilerAnchor: { x: 16, y: 25, roofMounted: false },
    fmicBox: { x: 107, y: 34, w: 10, h: 5 },
    exhaustAnchor: { x: 12, y: 39 },
    headlight: { x: 112, y: 29, w: 5, h: 4 },
    taillight: { x: 12, y: 27, w: 5, h: 4 },
    specularSurfaces: [
      { x0: 16, x1: 31, y: 25, h: 2 },
      { x0: 44, x1: 68, y: 18, h: 2 },
      { x0: 66, x1: 82, y: 21, h: 4, isGlass: true },
      { x0: 84, x1: 114, y: 27, h: 2 },
      { x0: 20, x1: 111, y: 30, h: 1 }
    ]
  },

  // 8. Ortadan Motorlu Süper Spor (116px, cab-forward wedge, short pointed nose, huge side intake, louvered rear deck)
  super_hyper: {
    rearWheelX: 29,
    frontWheelX: 99,
    rearWheelR: 11.5,
    frontWheelR: 10,
    bodyLeft: 6,
    bodyRight: 122,
    spoilerAnchor: { x: 11, y: 23, roofMounted: false },
    fmicBox: { x: 111, y: 35, w: 9, h: 5 },
    exhaustAnchor: { x: 6, y: 37 },
    headlight: { x: 113, y: 29, w: 6, h: 4 },
    taillight: { x: 6, y: 25, w: 6, h: 4 },
    specularSurfaces: [
      { x0: 10, x1: 45, y: 23, h: 2 },
      { x0: 54, x1: 77, y: 19, h: 2 },
      { x0: 76, x1: 96, y: 22, h: 4, isGlass: true },
      { x0: 97, x1: 119, y: 28, h: 2 },
      { x0: 16, x1: 116, y: 31, h: 1 }
    ]
  },

  // 9. Fiat Linea (Reference-accurate late-2000s European 4-door sedan: sweeping arched roofline,
  // high trunk with integrated lip, rising shoulder line, chrome trim, almond headlights, multi-spoke alloys)
  fiat_linea: {
    rearWheelX: 32,
    frontWheelX: 95,
    rearWheelR: 9.5,
    frontWheelR: 9.5,
    bodyLeft: 11,
    bodyRight: 117,
    spoilerAnchor: { x: 14, y: 21, roofMounted: false },
    fmicBox: { x: 106, y: 34, w: 10, h: 5 },
    exhaustAnchor: { x: 11, y: 39 },
    headlight: { x: 108, y: 28, w: 7, h: 3 },
    taillight: { x: 11, y: 23, w: 7, h: 5 },
    specularSurfaces: [
      { x0: 13, x1: 27, y: 22, h: 2 },
      { x0: 43, x1: 66, y: 14, h: 2 },
      { x0: 68, x1: 83, y: 18, h: 4, isGlass: true },
      { x0: 84, x1: 111, y: 26, h: 2 },
      { x0: 18, x1: 105, y: 28, h: 1 }
    ]
  }
};

function drawFilledPolygon(ctx, points, fillStyle, strokeStyle = null) {
  ctx.fillStyle = fillStyle;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) {
    ctx.lineTo(points[i][0], points[i][1]);
  }
  ctx.closePath();
  ctx.fill();
  if (strokeStyle) {
    ctx.strokeStyle = strokeStyle;
    ctx.lineWidth = 1;
    ctx.stroke();
  }
}

function drawChassisSilhouette(ctx, chassisId, paint, tint, rideHeight) {
  const darkTrim = "#070a12";
  const seam = "rgba(6, 9, 16, 0.65)";
  const subSeam = "rgba(255, 255, 255, 0.14)";
  const outline = "#060911";

  if (chassisId === "jdm_hatch") {
    // 1. 90'lar JDM Hatchback: Short, compact, abruptly chopped vertical rear hatch, 2 windows
    drawFilledPolygon(
      ctx,
      [[22, 40], [22, 24], [26, 14], [64, 14], [78, 24], [103, 26], [106, 30], [106, 40]],
      paint.body,
      outline
    );
    ctx.fillStyle = paint.shade;
    ctx.fillRect(23, 33, 82, 6);
    ctx.fillStyle = darkTrim;
    ctx.fillRect(22, 39, 84, 2);
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(46, 38, 32, 1);

    ctx.fillStyle = paint.highlight;
    ctx.fillRect(27, 14, 36, 2);
    ctx.fillRect(78, 25, 25, 2);
    ctx.fillRect(25, 27, 77, 1);

    // 2 crisp hatchback side windows (chopped rear quarter + front door)
    drawFilledPolygon(ctx, [[27, 23], [29, 16], [46, 16], [46, 23]], tint.fill);
    drawFilledPolygon(ctx, [[49, 23], [49, 16], [63, 16], [74, 23]], tint.fill);
    ctx.fillStyle = "#0b101c";
    ctx.fillRect(46, 15, 3, 8);
    ctx.fillStyle = tint.shine;
    ctx.fillRect(31, 17, 5, 2);
    ctx.fillRect(53, 17, 7, 2);
    ctx.fillRect(63, 19, 5, 2);

    // 1px seams, mirror & handle
    ctx.fillStyle = seam;
    ctx.fillRect(26, 24, 1, 14);
    ctx.fillRect(47, 24, 1, 14);
    ctx.fillRect(73, 24, 1, 14);
    ctx.fillRect(80, 25, 1, 8);
    ctx.fillStyle = subSeam;
    ctx.fillRect(48, 25, 1, 11);

    ctx.fillStyle = darkTrim;
    ctx.fillRect(51, 27, 5, 2);
    ctx.fillStyle = paint.shade;
    ctx.fillRect(70, 21, 5, 3);
    ctx.fillStyle = paint.highlight;
    ctx.fillRect(71, 21, 3, 1);
  } else if (chassisId === "classic_e30") {
    // 2. Klasik E30 Kutu: True boxy 3-box sedan (flat hood, upright glass, stepped trunk, retro bumper trim)
    drawFilledPolygon(
      ctx,
      [[12, 40], [12, 24], [33, 24], [38, 14], [71, 14], [79, 24], [114, 25], [116, 28], [116, 40]],
      paint.body,
      outline
    );
    ctx.fillStyle = paint.shade;
    ctx.fillRect(13, 33, 102, 6);
    ctx.fillStyle = darkTrim;
    ctx.fillRect(12, 39, 104, 2);
    // Signature retro E30 black beltline & silver/black bumper trim
    ctx.fillRect(13, 30, 102, 2);
    ctx.fillStyle = "#94a3b8";
    ctx.fillRect(11, 33, 6, 3);
    ctx.fillRect(111, 33, 6, 3);
    ctx.fillStyle = darkTrim;
    ctx.fillRect(11, 34, 6, 1);
    ctx.fillRect(111, 34, 6, 1);

    ctx.fillStyle = paint.highlight;
    ctx.fillRect(39, 14, 31, 2);
    ctx.fillRect(14, 24, 19, 2);
    ctx.fillRect(80, 25, 34, 2);
    ctx.fillRect(15, 28, 97, 1);

    // Upright boxy windows + chrome Hoffmeister-style outline
    drawFilledPolygon(ctx, [[36, 23], [40, 16], [54, 16], [54, 23]], tint.fill);
    drawFilledPolygon(ctx, [[57, 23], [57, 16], [70, 16], [76, 23]], tint.fill);
    ctx.fillStyle = "#0b101c";
    ctx.fillRect(54, 15, 3, 8);
    ctx.fillStyle = tint.shine;
    ctx.fillRect(41, 17, 5, 2);
    ctx.fillRect(60, 17, 7, 2);

    // Sharp 3-box seams, door handle & mirror
    ctx.fillStyle = seam;
    ctx.fillRect(23, 24, 1, 6);
    ctx.fillRect(46, 24, 1, 14);
    ctx.fillRect(76, 24, 1, 14);
    ctx.fillRect(83, 25, 1, 6);
    ctx.fillStyle = subSeam;
    ctx.fillRect(47, 25, 1, 11);

    ctx.fillStyle = darkTrim;
    ctx.fillRect(49, 27, 5, 2);
    ctx.fillStyle = "#94a3b8";
    ctx.fillRect(50, 27, 3, 1);
    ctx.fillStyle = paint.shade;
    ctx.fillRect(73, 21, 6, 3);
    ctx.fillStyle = paint.highlight;
    ctx.fillRect(74, 21, 4, 1);
  } else if (chassisId === "jdm_coupe") {
    // 3. JDM Turbo Coupe: Longer hood, low sleek roofline, smoothly raked fastback rear glass
    drawFilledPolygon(
      ctx,
      [[10, 40], [10, 26], [14, 24], [26, 23], [44, 16], [69, 16], [83, 24], [115, 26], [118, 30], [118, 40]],
      paint.body,
      outline
    );
    ctx.fillStyle = paint.shade;
    ctx.fillRect(11, 33, 106, 6);
    ctx.fillStyle = darkTrim;
    ctx.fillRect(10, 39, 109, 2);
    ctx.fillRect(110, 38, 10, 3);
    ctx.fillStyle = "#334155";
    ctx.fillRect(44, 38, 39, 1);

    ctx.fillStyle = paint.highlight;
    ctx.fillRect(45, 16, 23, 2);
    ctx.fillRect(14, 24, 13, 2);
    ctx.fillRect(83, 25, 31, 2);
    ctx.fillRect(20, 28, 88, 1);

    // Raked fastback glass
    drawFilledPolygon(ctx, [[30, 23], [45, 17], [56, 17], [56, 23]], tint.fill);
    drawFilledPolygon(ctx, [[59, 23], [59, 17], [68, 17], [79, 23]], tint.fill);
    ctx.fillStyle = "#0b101c";
    ctx.fillRect(56, 16, 3, 7);
    ctx.fillStyle = tint.shine;
    ctx.fillRect(46, 18, 5, 2);
    ctx.fillRect(62, 18, 6, 2);
    ctx.fillRect(70, 20, 5, 2);

    ctx.fillStyle = seam;
    ctx.fillRect(45, 24, 1, 14);
    ctx.fillRect(78, 24, 1, 14);
    ctx.fillRect(86, 25, 1, 7);
    ctx.fillStyle = darkTrim;
    ctx.fillRect(48, 27, 5, 2);
    ctx.fillRect(81, 30, 4, 3);
    ctx.fillStyle = paint.shade;
    ctx.fillRect(74, 21, 6, 3);
    ctx.fillStyle = paint.highlight;
    ctx.fillRect(75, 21, 4, 1);
  } else if (chassisId === "muscle_v8") {
    // 4. Kaslı Amerikan V8: Long hood + tall supercharger scoop, raised coke-bottle rear haunch, chrome bumpers
    drawFilledPolygon(
      ctx,
      [
        [6, 40], [6, 24], [10, 22], [28, 20], [38, 21], [44, 16], [69, 16], [76, 23], [119, 24], [122, 28], [121, 40]
      ],
      paint.body,
      outline
    );

    // Tall raised supercharger / cowl blower hood scoop!
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(85, 17, 21, 7);
    ctx.fillStyle = "#cbd5e1";
    ctx.fillRect(86, 16, 19, 3); // Chrome blower top hat
    ctx.fillStyle = "#475569";
    ctx.fillRect(88, 20, 15, 3);
    ctx.fillStyle = "#ef4444"; // Red butterfly intake valves
    ctx.fillRect(104, 17, 3, 4);

    // Muscular coke-bottle hip accent & lower shadow
    ctx.fillStyle = paint.shade;
    ctx.fillRect(7, 33, 113, 6);
    ctx.fillStyle = darkTrim;
    ctx.fillRect(6, 39, 115, 2);

    // Heavy chrome front & rear bumpers
    ctx.fillStyle = "#e2e8f0";
    ctx.fillRect(4, 32, 6, 5);
    ctx.fillRect(117, 32, 6, 5);
    ctx.fillStyle = "#64748b";
    ctx.fillRect(4, 35, 6, 2);
    ctx.fillRect(117, 35, 6, 2);

    // Specular highlights along roof, coke-bottle haunch & long hood
    ctx.fillStyle = paint.highlight;
    ctx.fillRect(45, 16, 23, 2);
    ctx.fillRect(11, 21, 18, 2);
    ctx.fillRect(77, 24, 41, 2);
    ctx.fillRect(14, 27, 98, 1);

    // Fastback muscle windows
    drawFilledPolygon(ctx, [[37, 23], [45, 18], [55, 18], [55, 23]], tint.fill);
    drawFilledPolygon(ctx, [[58, 23], [58, 18], [68, 18], [74, 23]], tint.fill);
    ctx.fillStyle = "#0b101c";
    ctx.fillRect(55, 17, 3, 6);
    ctx.fillStyle = tint.shine;
    ctx.fillRect(47, 19, 4, 2);
    ctx.fillRect(61, 19, 6, 2);

    ctx.fillStyle = seam;
    ctx.fillRect(45, 23, 1, 15);
    ctx.fillRect(75, 23, 1, 15);
    ctx.fillRect(82, 24, 1, 7);
    ctx.fillStyle = "#e2e8f0";
    ctx.fillRect(48, 26, 5, 2);
    ctx.fillStyle = paint.shade;
    ctx.fillRect(71, 21, 5, 3);
    ctx.fillStyle = paint.highlight;
    ctx.fillRect(72, 21, 3, 1);
  } else if (chassisId === "jdm_gtr") {
    // 5. Efsane Skyline Coupe: Longer boxy 90s AWD coupe, flared box fenders, deep FMIC bumper, twin-circle taillights
    drawFilledPolygon(
      ctx,
      [[8, 40], [8, 23], [12, 22], [32, 22], [40, 14], [73, 14], [83, 23], [117, 24], [120, 29], [120, 40]],
      paint.body,
      outline
    );
    ctx.fillStyle = paint.shade;
    ctx.fillRect(9, 33, 110, 6);
    ctx.fillStyle = darkTrim;
    ctx.fillRect(8, 39, 113, 2);
    ctx.fillRect(108, 38, 13, 3); // Deep front chin lip
    ctx.fillStyle = "#334155";
    ctx.fillRect(43, 37, 42, 2); // Wide side skirt

    // Flared boxy GT-R fender blisters above wheel arches
    ctx.fillStyle = paint.highlight;
    ctx.fillRect(19, 27, 22, 2);
    ctx.fillRect(86, 27, 22, 2);
    ctx.fillRect(41, 14, 31, 2);
    ctx.fillRect(12, 22, 20, 2);
    ctx.fillRect(84, 24, 32, 2);

    // Hood NACA intake vent
    ctx.fillStyle = "#0b101c";
    ctx.fillRect(96, 24, 8, 2);

    // Distinct rear quarter window + front door window
    drawFilledPolygon(ctx, [[35, 23], [41, 16], [54, 16], [54, 23]], tint.fill);
    drawFilledPolygon(ctx, [[57, 23], [57, 16], [71, 16], [79, 23]], tint.fill);
    ctx.fillStyle = "#0b101c";
    ctx.fillRect(54, 15, 3, 8);
    ctx.fillStyle = tint.shine;
    ctx.fillRect(42, 17, 5, 2);
    ctx.fillRect(61, 17, 7, 2);
    ctx.fillRect(70, 20, 5, 2);

    ctx.fillStyle = seam;
    ctx.fillRect(22, 22, 1, 7);
    ctx.fillRect(45, 23, 1, 15);
    ctx.fillRect(78, 23, 1, 15);
    ctx.fillRect(86, 24, 1, 7);
    ctx.fillStyle = subSeam;
    ctx.fillRect(46, 24, 1, 12);

    ctx.fillStyle = "#ef4444"; // Red GT fender emblem
    ctx.fillRect(81, 28, 3, 2);
    ctx.fillStyle = darkTrim;
    ctx.fillRect(49, 26, 5, 2);
    ctx.fillStyle = paint.shade;
    ctx.fillRect(75, 20, 6, 3);
    ctx.fillStyle = paint.highlight;
    ctx.fillRect(76, 20, 4, 1);
  } else if (chassisId === "euro_wagon") {
    // 6. Turbo Station Wagon: Extended flat roofline to upright tailgate, 3 distinct window panes, metallic roof rails
    drawFilledPolygon(
      ctx,
      [[6, 40], [6, 24], [11, 13], [71, 13], [84, 24], [117, 25], [120, 29], [120, 40]],
      paint.body,
      outline
    );

    // Metallic silver roof rails stretching along the extended estate roof!
    ctx.fillStyle = "#cbd5e1";
    ctx.fillRect(14, 10, 54, 2);
    ctx.fillStyle = "#475569";
    ctx.fillRect(16, 12, 2, 2);
    ctx.fillRect(40, 12, 2, 2);
    ctx.fillRect(64, 12, 2, 2);

    ctx.fillStyle = paint.shade;
    ctx.fillRect(7, 33, 112, 6);
    ctx.fillStyle = darkTrim;
    ctx.fillRect(6, 39, 114, 2);
    ctx.fillStyle = "#334155";
    ctx.fillRect(40, 38, 46, 1);

    ctx.fillStyle = paint.highlight;
    ctx.fillRect(12, 13, 58, 2);
    ctx.fillRect(84, 25, 32, 2);
    ctx.fillRect(10, 28, 105, 1);

    // 3 DISTINCT side windows: Long cargo glass + Rear Door + Front Door
    drawFilledPolygon(ctx, [[12, 23], [14, 15], [32, 15], [32, 23]], tint.fill);
    drawFilledPolygon(ctx, [[35, 23], [35, 15], [52, 15], [52, 23]], tint.fill);
    drawFilledPolygon(ctx, [[55, 23], [55, 15], [70, 15], [80, 23]], tint.fill);
    ctx.fillStyle = "#0b101c";
    ctx.fillRect(32, 14, 3, 9); // C-pillar
    ctx.fillRect(52, 14, 3, 9); // B-pillar
    ctx.fillStyle = tint.shine;
    ctx.fillRect(16, 16, 7, 2);
    ctx.fillRect(38, 16, 6, 2);
    ctx.fillRect(59, 16, 7, 2);

    // 4-door estate seams, twin handles & mirror
    ctx.fillStyle = seam;
    ctx.fillRect(33, 23, 1, 15);
    ctx.fillRect(53, 23, 1, 15);
    ctx.fillRect(79, 23, 1, 15);
    ctx.fillRect(87, 24, 1, 8);
    ctx.fillStyle = darkTrim;
    ctx.fillRect(37, 26, 5, 2);
    ctx.fillRect(57, 26, 5, 2);
    ctx.fillStyle = paint.shade;
    ctx.fillRect(75, 20, 6, 3);
    ctx.fillStyle = paint.highlight;
    ctx.fillRect(76, 20, 4, 1);
  } else if (chassisId === "rotary_fd") {
    // 7. Rotary Spor Coupe: Ultra-low curved teardrop silhouette, rounded bubble roof, pop-up headlight lid seam
    drawFilledPolygon(
      ctx,
      [
        [12, 40], [12, 28], [16, 25], [29, 24], [40, 19], [46, 18], [65, 18], [72, 19], [85, 25], [114, 27], [118, 31], [117, 40]
      ],
      paint.body,
      outline
    );
    ctx.fillStyle = paint.shade;
    ctx.fillRect(13, 34, 103, 5);
    ctx.fillStyle = darkTrim;
    ctx.fillRect(12, 39, 106, 2);
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(44, 38, 39, 1);

    // Smooth curved specular lines
    ctx.fillStyle = paint.highlight;
    ctx.fillRect(46, 18, 20, 2);
    ctx.fillRect(17, 25, 12, 2);
    ctx.fillRect(86, 26, 26, 2);
    ctx.fillRect(22, 30, 86, 1);

    // Pop-up headlight lid seam on the curved nose!
    ctx.fillStyle = seam;
    ctx.fillRect(103, 26, 10, 1);
    ctx.fillRect(103, 26, 1, 3);
    ctx.fillRect(112, 27, 1, 3);

    // Rounded aerodynamic bubble glass
    drawFilledPolygon(ctx, [[32, 25], [43, 20], [54, 20], [54, 25]], tint.fill);
    drawFilledPolygon(ctx, [[56, 25], [56, 20], [67, 20], [80, 25]], tint.fill);
    ctx.fillStyle = "#0b101c";
    ctx.fillRect(54, 19, 2, 6);
    ctx.fillStyle = tint.shine;
    ctx.fillRect(44, 21, 5, 2);
    ctx.fillRect(60, 21, 7, 2);
    ctx.fillRect(70, 22, 5, 2);

    // Sculpted side fender gill, seams & low aero mirror
    ctx.fillStyle = seam;
    ctx.fillRect(46, 25, 1, 13);
    ctx.fillRect(78, 25, 1, 13);
    ctx.fillRect(87, 26, 1, 7);
    ctx.fillStyle = darkTrim;
    ctx.fillRect(80, 30, 5, 4);
    ctx.fillStyle = paint.shade;
    ctx.fillRect(81, 31, 3, 2);
    ctx.fillStyle = darkTrim;
    ctx.fillRect(49, 27, 4, 2);
    ctx.fillStyle = paint.shade;
    ctx.fillRect(73, 22, 6, 3);
    ctx.fillStyle = paint.highlight;
    ctx.fillRect(74, 22, 4, 1);
  } else if (chassisId === "super_hyper") {
    // 8. Ortadan Motorlu Süper Spor: Radically distinct cab-forward mid-engine wedge!
    // Short steep pointed nose, forward-pushed canopy, huge carved side air intake scoop, long louvered rear engine deck
    drawFilledPolygon(
      ctx,
      [
        [6, 40], [6, 25], [11, 23], [47, 22], [55, 19], [77, 19], [97, 27], [119, 29], [122, 34], [121, 40]
      ],
      paint.body,
      outline
    );

    // Aggressive carbon lower splitter, side skirt & rear diffuser
    ctx.fillStyle = paint.shade;
    ctx.fillRect(7, 34, 113, 5);
    ctx.fillStyle = darkTrim;
    ctx.fillRect(6, 39, 116, 2);
    ctx.fillRect(6, 34, 12, 6); // Rear aero diffuser
    ctx.fillRect(110, 38, 13, 3); // Pointed front carbon splitter

    // HUGE dark sculpted side air-intake scoop carved directly behind the door!
    drawFilledPolygon(ctx, [[40, 27], [55, 24], [55, 37], [42, 37]], "#070a12");
    ctx.fillStyle = "#334155";
    ctx.fillRect(44, 28, 9, 1);
    ctx.fillRect(44, 31, 9, 1);
    ctx.fillRect(44, 34, 9, 1);
    ctx.fillStyle = paint.highlight;
    ctx.fillRect(55, 24, 1, 12);

    // LONG low louvered rear engine deck with visible red mid-engine valve cover!
    ctx.fillStyle = "#090d16";
    ctx.fillRect(14, 22, 28, 5);
    ctx.fillStyle = "#dc2626";
    ctx.fillRect(19, 24, 16, 2);
    ctx.fillStyle = "#64748b";
    for (let lx = 15; lx <= 39; lx += 4) {
      ctx.fillRect(lx, 22, 2, 5);
    }

    // Wedge specular highlights
    ctx.fillStyle = paint.highlight;
    ctx.fillRect(56, 19, 20, 2);
    ctx.fillRect(98, 28, 20, 2);
    ctx.fillRect(56, 29, 54, 1);

    // Cab-forward raked supercar canopy
    drawFilledPolygon(ctx, [[54, 25], [58, 20], [76, 20], [93, 27]], tint.fill);
    ctx.fillStyle = tint.shine;
    ctx.fillRect(61, 21, 9, 2);
    ctx.fillRect(76, 23, 8, 2);

    // Scissor-door seam & forward aero mirror
    ctx.fillStyle = seam;
    ctx.fillRect(56, 25, 1, 13);
    ctx.fillRect(86, 26, 1, 12);
    ctx.fillStyle = paint.shade;
    ctx.fillRect(82, 22, 6, 3);
    ctx.fillStyle = paint.highlight;
    ctx.fillRect(83, 22, 4, 1);
  } else if (chassisId === "fiat_linea") {
    // 9. Fiat Linea: Reference-accurate side profile!
    // Flowing single-arc roofline from raked windshield sweeping back into high trunk with subtle integrated lip
    drawFilledPolygon(
      ctx,
      [
        [11, 40],
        [11, 24],
        [12, 21], // Subtle integrated trunk lip edge
        [16, 22],
        [27, 22], // Sweeping C-pillar meets high rear deck smoothly
        [37, 16],
        [46, 14],
        [65, 14],
        [75, 17],
        [85, 25], // Steeply raked windshield base
        [111, 27], // Sloped curved hood
        [117, 32],
        [117, 40]
      ],
      paint.body,
      outline
    );

    // Lower body shade & clean rocker sill
    ctx.fillStyle = paint.shade;
    ctx.fillRect(12, 34, 104, 5);
    ctx.fillStyle = darkTrim;
    ctx.fillRect(11, 39, 106, 2);
    ctx.fillStyle = "#334155";
    ctx.fillRect(43, 38, 41, 1);

    // Specular metallic highlights on flowing arched roof, high trunk lip & sloped hood
    ctx.fillStyle = paint.highlight;
    ctx.fillRect(45, 14, 21, 2);
    ctx.fillRect(13, 22, 14, 2);
    ctx.fillRect(86, 26, 24, 2);

    // Rising shoulder character line (front y=29 rising cleanly to high rear y=24)
    ctx.strokeStyle = paint.highlight;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(104, 29.5);
    ctx.lineTo(20, 24.5);
    ctx.stroke();

    // Swept-back large almond/triangular white headlight extending along front fender
    drawFilledPolygon(
      ctx,
      [[102, 27], [113, 28], [115, 31], [106, 30]],
      "#f1f5f9",
      "rgba(15, 23, 42, 0.45)"
    );
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(106, 28, 6, 2);

    // Lower bumper fog light recess (sis farı girintisi) just behind front grille opening
    ctx.fillStyle = "#090d16";
    ctx.fillRect(101, 34, 5, 4);
    ctx.fillStyle = "#fef9c3";
    ctx.fillRect(102, 35, 2, 2);

    // Upper chrome-accented nose grille strip & small red Fiat badge
    ctx.fillStyle = "#e2e8f0";
    ctx.fillRect(113, 31, 4, 3);
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(114, 32, 3, 1);
    ctx.fillStyle = "#dc2626";
    ctx.fillRect(115, 31, 2, 2);

    // Curved 4-door greenhouse: Rear door glass + Black B-pillar + Front door glass + Small A-pillar quarter glass (kelebek camı)
    drawFilledPolygon(ctx, [[30, 23], [38, 17], [47, 16], [53, 16], [53, 24]], tint.fill);
    drawFilledPolygon(ctx, [[56, 24], [56, 16], [65, 16], [73, 18], [73, 25]], tint.fill);
    drawFilledPolygon(ctx, [[75, 25], [75, 19], [83, 25]], tint.fill); // Small front kelebek camı

    // Black B-pillar & A-pillar divider
    ctx.fillStyle = "#090d16";
    ctx.fillRect(53, 15, 3, 9);
    ctx.fillRect(73, 18, 2, 7);

    // Thin dark window rain visor (rüzgarlık) along the top edge of side windows!
    ctx.fillStyle = "#0b101c";
    ctx.fillRect(39, 16, 14, 2);
    ctx.fillRect(56, 16, 14, 2);
    ctx.fillRect(69, 17, 5, 1);

    // Diagonal window glass reflections
    ctx.fillStyle = tint.shine;
    ctx.fillRect(41, 18, 6, 2);
    ctx.fillRect(59, 18, 7, 2);
    ctx.fillRect(76, 22, 3, 1);

    // 4-door panel seams & trunk/hood seams
    ctx.fillStyle = seam;
    ctx.fillRect(21, 23, 1, 8);
    ctx.fillRect(36, 24, 1, 14);
    ctx.fillRect(54, 24, 1, 14);
    ctx.fillRect(79, 25, 1, 13);
    ctx.fillRect(86, 26, 1, 7);

    // BRIGHT HORIZONTAL CHROME SIDE MOLDING STRIP (yan koruma çıtası) along both doors!
    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(39, 32, 43, 2);
    ctx.fillStyle = "#94a3b8";
    ctx.fillRect(39, 33, 43, 1);

    // Chrome door handles (rear & front)
    ctx.fillStyle = "#475569";
    ctx.fillRect(41, 26, 5, 2);
    ctx.fillRect(59, 27, 5, 2);
    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(42, 26, 4, 1);
    ctx.fillRect(60, 27, 4, 1);

    // Thin chrome accent strip along rear bumper!
    ctx.fillStyle = "#e2e8f0";
    ctx.fillRect(11, 34, 10, 1);
    ctx.fillStyle = "#94a3b8";
    ctx.fillRect(11, 35, 10, 1);

    // Body-colored side mirror at A-pillar base
    ctx.fillStyle = paint.shade;
    ctx.fillRect(74, 22, 6, 3);
    ctx.fillStyle = paint.body;
    ctx.fillRect(75, 22, 5, 2);
    ctx.fillStyle = paint.highlight;
    ctx.fillRect(75, 22, 4, 1);
  }

  // Deep wheel arch wells calibrated to each chassis's exact wheel centers & radii
  const archExtra = rideHeight < 0 ? Math.min(3, Math.abs(rideHeight)) : 0;
  const geom = CHASSIS_GEOMETRY[chassisId] || CHASSIS_GEOMETRY.jdm_hatch;
  drawWheelArchWell(ctx, geom.rearWheelX, 40, geom.rearWheelR + 2.3, archExtra);
  drawWheelArchWell(ctx, geom.frontWheelX, 40, geom.frontWheelR + 2.3, archExtra);
}

function drawWheelArchWell(ctx, cx, bottomY, r, extraDepth) {
  ctx.fillStyle = "#04060b";
  ctx.beginPath();
  ctx.arc(cx, bottomY, r, Math.PI, 0, false);
  ctx.lineTo(cx + r, bottomY + 1);
  ctx.lineTo(cx - r, bottomY + 1);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = "rgba(0, 0, 0, 0.72)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(cx, bottomY - extraDepth * 0.2, r + 0.5, Math.PI * 1.04, Math.PI * 1.96, false);
  ctx.stroke();

  ctx.strokeStyle = "rgba(255, 255, 255, 0.22)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(cx, bottomY - extraDepth * 0.2, r + 1.4, Math.PI * 1.15, Math.PI * 1.85, false);
  ctx.stroke();
}

function drawDynamicSpecularSweep(ctx, geom, lightSweep, lightIntensity, timeOfDay) {
  if (lightIntensity <= 0.02) return;

  const spanMid = (geom.bodyLeft + geom.bodyRight) * 0.5;
  const spanHalf = (geom.bodyRight - geom.bodyLeft) * 0.5;
  const sweepCenterX = spanMid + lightSweep * spanHalf;
  const bandHalfW = timeOfDay === "night" ? 16 : 13;

  ctx.save();
  ctx.globalCompositeOperation = "lighter";

  for (const s of geom.specularSurfaces) {
    const overlapStart = Math.max(s.x0, Math.round(sweepCenterX - bandHalfW));
    const overlapEnd = Math.min(s.x1, Math.round(sweepCenterX + bandHalfW));
    const overlapW = overlapEnd - overlapStart;
    if (overlapW <= 1) continue;

    if (timeOfDay === "night") {
      const alphaOuter = (0.36 * lightIntensity).toFixed(2);
      const alphaCore = (0.72 * lightIntensity).toFixed(2);
      ctx.fillStyle = s.isGlass
        ? `rgba(254, 249, 195, ${(0.52 * lightIntensity).toFixed(2)})`
        : `rgba(254, 240, 138, ${alphaOuter})`;
      ctx.fillRect(overlapStart, s.y, overlapW, s.h);

      const coreStart = Math.max(s.x0, Math.round(sweepCenterX - 5));
      const coreEnd = Math.min(s.x1, Math.round(sweepCenterX + 5));
      if (coreEnd > coreStart) {
        ctx.fillStyle = `rgba(255, 255, 255, ${alphaCore})`;
        ctx.fillRect(coreStart, s.y, coreEnd - coreStart, Math.max(1, s.h - (s.isGlass ? 1 : 0)));
      }
    } else {
      const alphaDay = ((s.isGlass ? 0.36 : 0.22) * lightIntensity).toFixed(2);
      ctx.fillStyle = `rgba(255, 255, 255, ${alphaDay})`;
      ctx.fillRect(overlapStart, s.y, overlapW, Math.max(1, s.h - (s.isGlass ? 1 : 0)));
    }
  }

  ctx.restore();
}

function drawIntercooler(ctx, geom, intercoolerId) {
  const b = geom.fmicBox;
  ctx.fillStyle = "#090d16";
  ctx.fillRect(b.x, b.y, b.w, b.h);

  if (intercoolerId === "none") {
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(b.x + 1, b.y + 2, b.w - 2, 1);
    if (b.h >= 6) ctx.fillRect(b.x + 1, b.y + 4, b.w - 2, 1);
    return;
  }

  if (intercoolerId === "street_fmic") {
    ctx.fillStyle = "#cbd5e1";
    ctx.fillRect(b.x + 1, b.y + 1, b.w - 2, b.h - 2);
    ctx.fillStyle = "#64748b";
    for (let fy = b.y + 2; fy < b.y + b.h - 1; fy += 2) {
      ctx.fillRect(b.x + 1, fy, b.w - 2, 1);
    }
    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(b.x + 1, b.y + 1, 2, b.h - 2);
  } else if (intercoolerId === "race_fmic") {
    ctx.fillStyle = "#0284c7";
    ctx.fillRect(b.x - 2, b.y + 2, 3, Math.max(2, b.h - 3));
    ctx.fillStyle = "#e2e8f0";
    ctx.fillRect(b.x, b.y, b.w, b.h);
    ctx.fillStyle = "#475569";
    for (let fy = b.y + 1; fy < b.y + b.h; fy += 2) {
      ctx.fillRect(b.x + 1, fy, b.w - 2, 1);
    }
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(b.x, b.y, 2, b.h);
    ctx.fillRect(b.x + b.w - 2, b.y, 2, b.h);
  }
}

function drawSpoiler(ctx, geom, spoilerId, paint) {
  if (spoilerId === "none") return;
  const a = geom.spoilerAnchor;

  if (spoilerId === "ducktail") {
    if (a.roofMounted) {
      drawFilledPolygon(ctx, [[a.x - 5, a.y - 2], [a.x + 5, a.y - 1], [a.x + 3, a.y + 2], [a.x - 3, a.y + 2]], paint.body);
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(a.x - 5, a.y - 2, 6, 1);
    } else {
      drawFilledPolygon(ctx, [[a.x - 5, a.y - 5], [a.x + 4, a.y + 1], [a.x - 2, a.y + 2]], paint.body);
      ctx.fillStyle = paint.highlight;
      ctx.fillRect(a.x - 5, a.y - 5, 4, 1);
    }
  } else if (spoilerId === "gt_carbon") {
    const baseY = a.roofMounted ? a.y + 1 : a.y + 1;
    const wingY = baseY - 11;
    ctx.fillStyle = "#334155";
    ctx.fillRect(a.x - 1, wingY + 2, 2, 10);
    ctx.fillRect(a.x + 3, wingY + 2, 2, 10);
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(a.x - 9, wingY, 18, 3);
    ctx.fillStyle = "#475569";
    ctx.fillRect(a.x - 8, wingY, 16, 1);
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(a.x - 9, wingY - 2, 6, 6);
    ctx.fillStyle = paint.accent;
    ctx.fillRect(a.x - 9, wingY + 2, 6, 1);
  }
}

function drawPixelExhaustFlame(ctx, tipX, tipY, len, isNos, phase) {
  const x = Math.round(tipX);
  const y = Math.round(tipY);
  const l = Math.max(8, Math.round(len));
  const flicker = phase > 0.5 ? 1 : 0;

  ctx.save();
  ctx.globalCompositeOperation = "lighter";

  if (isNos) {
    // High-pressure NOS pixel jet: deep electric blue outer + cyan mid + bright blue-white inner core + hot tip
    ctx.fillStyle = "rgba(2, 132, 199, 0.72)";
    ctx.fillRect(x - l, y - 2, l, 5);
    ctx.fillStyle = "rgba(6, 182, 212, 0.92)";
    ctx.fillRect(x - Math.round(l * 0.88), y - 2, Math.round(l * 0.88), 4);
    ctx.fillStyle = "#38bdf8";
    ctx.fillRect(x - Math.round(l * 0.68), y - 1, Math.round(l * 0.68), 3);
    // Blue-white inner core
    ctx.fillStyle = "#e0f2fe";
    ctx.fillRect(x - Math.round(l * 0.44), y - 1, Math.round(l * 0.44), 2);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(x - Math.round(l * 0.26), y, Math.round(l * 0.26), 1);
    // Stepped jagged flame tip & spark pixels
    ctx.fillStyle = "#38bdf8";
    ctx.fillRect(x - l - 3 - flicker, y - 1 + flicker, 3, 2);
    ctx.fillStyle = "#f97316";
    ctx.fillRect(x - l - 5, y, 2, 1);
  } else {
    // Backfire / [KESİCİ] pixel flame: fiery orange-red outer tip + bright orange mid + bright blue-white inner core!
    // Outer red-orange stepped envelope
    ctx.fillStyle = "rgba(220, 38, 38, 0.82)";
    ctx.fillRect(x - l, y - 2, Math.round(l * 0.7), 5);
    ctx.fillRect(x - l - 3 - flicker, y - 1, 4 + flicker, 3);
    ctx.fillStyle = "#ea580c";
    ctx.fillRect(x - Math.round(l * 0.85), y - 2, Math.round(l * 0.85), 4);
    ctx.fillStyle = "#f97316";
    ctx.fillRect(x - Math.round(l * 0.72), y - 1, Math.round(l * 0.72), 3);
    ctx.fillStyle = "#facc15";
    ctx.fillRect(x - Math.round(l * 0.52), y - 1, Math.round(l * 0.52), 2);
    // Bright blue-white inner core right at the exhaust tip
    ctx.fillStyle = "#38bdf8";
    ctx.fillRect(x - Math.round(l * 0.36), y - 1, Math.round(l * 0.36), 3);
    ctx.fillStyle = "#f0f9ff";
    ctx.fillRect(x - Math.round(l * 0.24), y, Math.round(l * 0.24), 2);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(x - Math.round(l * 0.14), y, Math.round(l * 0.14), 1);
    // Detached pixel ember flecks shooting rearward
    ctx.fillStyle = "#fb923c";
    ctx.fillRect(x - l - 6 + flicker, y - 2 + flicker * 2, 2, 1);
    ctx.fillStyle = "#fef08a";
    ctx.fillRect(x - l - 4, y + 1 - flicker, 2, 1);
  }

  ctx.restore();
}

function drawExhaust(ctx, geom, exhaustId, nosActive, backfireActive, clockSec) {
  const e = geom.exhaustAnchor;

  if (exhaustId === "stock") {
    ctx.fillStyle = "#64748b";
    ctx.fillRect(e.x - 3, e.y, 4, 3);
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(e.x - 3, e.y + 1, 2, 1);
  } else if (exhaustId === "ti_single") {
    ctx.fillStyle = "#94a3b8";
    ctx.fillRect(e.x - 5, e.y - 1, 6, 4);
    ctx.fillStyle = "#38bdf8";
    ctx.fillRect(e.x - 6, e.y - 1, 2, 4);
    ctx.fillStyle = "#818cf8";
    ctx.fillRect(e.x - 4, e.y - 1, 1, 4);
  } else if (exhaustId === "dual_pipe") {
    ctx.fillStyle = "#cbd5e1";
    ctx.fillRect(e.x - 6, e.y - 2, 7, 2);
    ctx.fillRect(e.x - 5, e.y + 2, 6, 2);
    ctx.fillStyle = "#38bdf8";
    ctx.fillRect(e.x - 6, e.y - 2, 2, 2);
    ctx.fillRect(e.x - 5, e.y + 2, 2, 2);
  }

  if (nosActive || backfireActive) {
    const isNos = Boolean(nosActive);
    const pulseA = Math.abs(Math.sin(clockSec * (isNos ? 52 : 68)));
    const pulseB = Math.abs(Math.cos(clockSec * (isNos ? 48 : 61)));
    const baseLen = isNos ? 17 + pulseA * 14 : 11 + pulseA * 11;

    if (exhaustId === "dual_pipe") {
      // Twin pixel exhaust flames from both dual pipes!
      drawPixelExhaustFlame(ctx, e.x - 6, e.y - 2, baseLen, isNos, pulseA);
      drawPixelExhaustFlame(ctx, e.x - 5, e.y + 2, Math.max(9, baseLen * (0.88 + pulseB * 0.16)), isNos, pulseB);
    } else if (exhaustId === "ti_single") {
      drawPixelExhaustFlame(ctx, e.x - 6, e.y + 1, baseLen * 1.06, isNos, pulseA);
    } else {
      drawPixelExhaustFlame(ctx, e.x - 3, e.y + 1, baseLen * 0.82, isNos, pulseA);
    }
  }
}

/**
 * LAYER 3: Asphalt Ground Illumination Pool (Road Contact Projection)
 * Shortened ~40% with smooth linear gradient fade-out so illumination stays natural ahead of the bumper.
 */
export function drawHeadlightGroundPool(ctx, visualSpec, state = {}, options = {}) {
  if (options.headlightsOn === false) return;

  const scale = options.scale ?? 1;
  const anchorX = options.anchorX ?? 0;
  const groundY = options.groundY ?? 0;
  const timeOfDay = options.timeOfDay ?? "night";
  const baseReach = options.beamLengthPx ?? 240;
  const pitchRad = state.pitchRad || 0;
  const bulb = visualSpec.headlightColor || DEFAULT_HEADLIGHT;

  const geom = CHASSIS_GEOMETRY[visualSpec.chassisId] || CHASSIS_GEOMETRY.jdm_hatch;
  const pitchFactor = Math.max(0.76, Math.min(1.16, 1 - pitchRad * 6.0));
  const reach = Math.round(baseReach * pitchFactor);
  const startX = geom.bodyRight - 2;

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.translate(Math.round(anchorX - SPRITE_CENTER_X * scale), Math.round(groundY - LOCAL_GROUND_Y * scale));
  ctx.scale(scale, scale);
  ctx.globalCompositeOperation = "lighter";

  if (timeOfDay === "day") {
    const dayReach = Math.round(Math.min(reach * 0.2, 42));
    const dayGrad = ctx.createLinearGradient(startX, 0, startX + dayReach, 0);
    dayGrad.addColorStop(0, `rgba(${bulb.poolRgb}, 0.1)`);
    dayGrad.addColorStop(0.6, `rgba(${bulb.poolRgb}, 0.04)`);
    dayGrad.addColorStop(1, `rgba(${bulb.poolRgb}, 0)`);
    drawFilledPolygon(
      ctx,
      [
        [startX, LOCAL_GROUND_Y - 3],
        [startX + dayReach, LOCAL_GROUND_Y - 6],
        [startX + dayReach, LOCAL_GROUND_Y + 4],
        [startX, LOCAL_GROUND_Y + 2]
      ],
      dayGrad
    );
    ctx.restore();
    return;
  }

  const farHalfH = Math.round(Math.min(18, 9 + reach * 0.038));
  const nearHalfH = 6;

  // Smoothly fading outer road ground pool (contained cleanly within lane)
  const outerGrad = ctx.createLinearGradient(startX, 0, startX + reach, 0);
  outerGrad.addColorStop(0, `rgba(${bulb.poolRgb}, 0.24)`);
  outerGrad.addColorStop(0.38, `rgba(${bulb.poolRgb}, 0.16)`);
  outerGrad.addColorStop(0.74, `rgba(${bulb.poolRgb}, 0.06)`);
  outerGrad.addColorStop(1, `rgba(${bulb.poolRgb}, 0)`);

  drawFilledPolygon(
    ctx,
    [
      [startX, LOCAL_GROUND_Y - nearHalfH],
      [startX + reach, LOCAL_GROUND_Y - farHalfH],
      [startX + reach, LOCAL_GROUND_Y + farHalfH - 3],
      [startX, LOCAL_GROUND_Y + nearHalfH - 2]
    ],
    outerGrad
  );

  // Smooth road-strike hot-spot directly ahead of front bumper
  const hotStart = startX + Math.round(Math.min(16, reach * 0.07));
  const hotEnd = startX + Math.round(Math.min(110, reach * 0.48));
  const hotBoost = pitchRad > 0.005 ? 0.26 : 0.21;
  const hotGrad = ctx.createLinearGradient(hotStart, 0, hotEnd, 0);
  hotGrad.addColorStop(0, `rgba(${bulb.beamRgb}, ${hotBoost})`);
  hotGrad.addColorStop(0.55, `rgba(${bulb.beamRgb}, ${(hotBoost * 0.55).toFixed(2)})`);
  hotGrad.addColorStop(1, `rgba(${bulb.beamRgb}, 0)`);

  drawFilledPolygon(
    ctx,
    [
      [hotStart, LOCAL_GROUND_Y - 4],
      [hotEnd, LOCAL_GROUND_Y - 9],
      [hotEnd, LOCAL_GROUND_Y + 6],
      [hotStart, LOCAL_GROUND_Y + 3]
    ],
    hotGrad
  );

  // Bright core contact glint fading cleanly out
  const coreEnd = hotStart + Math.max(14, Math.round((hotEnd - hotStart) * 0.52));
  const coreGrad = ctx.createLinearGradient(hotStart + 4, 0, coreEnd, 0);
  coreGrad.addColorStop(0, `rgba(255, 255, 255, ${(hotBoost * 0.55).toFixed(2)})`);
  coreGrad.addColorStop(1, "rgba(255, 255, 255, 0)");
  ctx.fillStyle = coreGrad;
  ctx.fillRect(hotStart + 4, LOCAL_GROUND_Y - 2, coreEnd - (hotStart + 4), 3);

  // Subtle illuminated asphalt grain speckles fading with distance
  const speckLimit = Math.round(reach * 0.68);
  const speckStep = scale >= 2 ? 12 : 16;
  for (let sx = startX + 12; sx < startX + speckLimit; sx += speckStep) {
    const prog = (sx - startX) / Math.max(1, speckLimit);
    const alpha = (1 - prog) * 0.16;
    if (alpha < 0.02) continue;
    ctx.fillStyle = `rgba(${bulb.beamRgb}, ${alpha.toFixed(2)})`;
    const spread = Math.round(3 + prog * (farHalfH - 6));
    const yOff = ((sx * 7) % (spread * 2 + 1)) - spread;
    ctx.fillRect(sx, LOCAL_GROUND_Y + yOff - 1, 4, 2);
  }

  ctx.restore();
}

/**
 * LAYER 1 (Headlight Core + Pixel Halo/Flare) & LAYER 2 (Stepped Volumetric Air Beam) + Taillights.
 */
function drawLighting(ctx, geom, headlightsOn, isBraking, timeOfDay, bulb, pitchRad, baseReach) {
  const h = geom.headlight;
  const t = geom.taillight;
  const isNight = timeOfDay === "night";

  ctx.fillStyle = headlightsOn ? bulb.lens : "#94a3b8";
  ctx.fillRect(h.x, h.y, h.w, h.h);

  if (headlightsOn) {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(h.x + 1, h.y + 1, Math.max(2, h.w - 2), Math.max(2, h.h - 2));

    ctx.save();
    ctx.globalCompositeOperation = "lighter";

    if (isNight) {
      ctx.fillStyle = `rgba(${bulb.beamRgb}, 0.34)`;
      ctx.fillRect(h.x - 2, h.y - 2, h.w + 5, h.h + 4);
      ctx.fillStyle = "rgba(255, 255, 255, 0.55)";
      ctx.fillRect(h.x - 3, h.y + Math.floor(h.h / 2), h.w + 9, 1);
      ctx.fillRect(h.x + Math.floor(h.w / 2), h.y - 3, 2, h.h + 6);

      const pitchFactor = Math.max(0.76, Math.min(1.16, 1 - pitchRad * 6.0));
      const beamLen = Math.round(baseReach * pitchFactor);
      const tiltPx = Math.round(pitchRad * 210);
      const bx = h.x + h.w;
      const by = h.y;

      // Smoothly fading volumetric air cone (~40% shorter, natural taper)
      const airGrad = ctx.createLinearGradient(bx, 0, bx + beamLen, 0);
      airGrad.addColorStop(0, `rgba(${bulb.beamRgb}, 0.22)`);
      airGrad.addColorStop(0.35, `rgba(${bulb.beamRgb}, 0.12)`);
      airGrad.addColorStop(0.72, `rgba(${bulb.beamRgb}, 0.04)`);
      airGrad.addColorStop(1, `rgba(${bulb.beamRgb}, 0)`);

      drawFilledPolygon(
        ctx,
        [
          [bx, by],
          [bx + beamLen, Math.min(44, by - 9 + tiltPx)],
          [bx + beamLen, Math.min(52, by + 20 + tiltPx)],
          [bx, by + h.h]
        ],
        airGrad
      );

      // Near high-intensity core ray fading smoothly out
      const nearLen = Math.round(beamLen * 0.34);
      const coreRayGrad = ctx.createLinearGradient(bx, 0, bx + nearLen, 0);
      coreRayGrad.addColorStop(0, "rgba(255, 255, 255, 0.2)");
      coreRayGrad.addColorStop(0.6, `rgba(${bulb.beamRgb}, 0.09)`);
      coreRayGrad.addColorStop(1, "rgba(255, 255, 255, 0)");

      drawFilledPolygon(
        ctx,
        [
          [bx, by + 1],
          [bx + nearLen, by - 2 + Math.round(tiltPx * 0.35)],
          [bx + nearLen, by + 9 + Math.round(tiltPx * 0.35)],
          [bx, by + h.h - 1]
        ],
        coreRayGrad
      );
    } else {
      ctx.fillStyle = `rgba(${bulb.beamRgb}, 0.28)`;
      ctx.fillRect(h.x - 1, h.y - 1, h.w + 3, h.h + 2);
      ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
      ctx.fillRect(h.x - 1, h.y + Math.floor(h.h / 2), h.w + 5, 1);
    }

    ctx.restore();
  }

  if (t.twinCircle) {
    ctx.fillStyle = "#1e1b24";
    ctx.fillRect(t.x, t.y, t.w, t.h);
    const ringCol = isBraking ? "#ff2a4b" : "#b91c1c";
    const coreCol = isBraking ? "#fecdd3" : "#ef4444";
    ctx.fillStyle = ringCol;
    ctx.fillRect(t.x, t.y + 1, 3, 4);
    ctx.fillRect(t.x + 3, t.y + 1, 3, 4);
    ctx.fillStyle = coreCol;
    ctx.fillRect(t.x + 1, t.y + 2, 1, 2);
    ctx.fillRect(t.x + 4, t.y + 2, 1, 2);
  } else {
    ctx.fillStyle = isBraking ? "#ff2a4b" : "#7f1d1d";
    ctx.fillRect(t.x, t.y, t.w, t.h);
    if (isBraking) {
      ctx.fillStyle = "#fecdd3";
      ctx.fillRect(t.x + 1, t.y + 1, Math.max(1, t.w - 2), Math.max(1, t.h - 2));
    }
  }

  if (isBraking) {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.fillStyle = isNight ? "rgba(239, 68, 68, 0.48)" : "rgba(239, 68, 68, 0.25)";
    ctx.fillRect(t.x - 6, t.y - 3, 10, t.h + 6);
    ctx.restore();
  }
}

function drawWheel(ctx, cx, cy, r, angleRad, rimStyle, rimColor, rideHeight, brakeHeat, lightGlint) {
  const x = Math.round(cx);
  const y = Math.round(cy);

  ctx.fillStyle = "#080b12";
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();

  // Beefier sidewall ring on fat rear drag tires
  ctx.strokeStyle = "#1e293b";
  ctx.lineWidth = r >= 12 ? 1.8 : 1;
  ctx.beginPath();
  ctx.arc(x, y, r - (r >= 12 ? 2.2 : 1.5), 0, Math.PI * 2);
  ctx.stroke();

  const rimR = r >= 12 ? r - 4.2 : r - 3;

  ctx.fillStyle = "#0f172a";
  ctx.beginPath();
  ctx.arc(x, y, rimR, 0, Math.PI * 2);
  ctx.fill();

  if (brakeHeat > 0.12) {
    ctx.fillStyle = brakeHeat > 0.6 ? "#fb923c" : "#ea580c";
    ctx.beginPath();
    ctx.arc(x, y, rimR - 1.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.fillStyle = `rgba(251, 146, 60, ${(brakeHeat * 0.55).toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(x, y, rimR - 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else {
    ctx.fillStyle = "#475569";
    ctx.beginPath();
    ctx.arc(x, y, rimR - 1.5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = "#ef4444";
  ctx.fillRect(x + 2, y - 3, 3, 5);

  ctx.strokeStyle = rimColor.lip;
  ctx.lineWidth = rimStyle === "deep_dish" ? 2 : 1.2;
  ctx.beginPath();
  ctx.arc(x, y, rimR, 0, Math.PI * 2);
  ctx.stroke();

  if (rimStyle === "multi_spoke") {
    // 10-spoke silver OEM multi-spoke alloy wheel (Fiat Linea factory alloy style)
    ctx.strokeStyle = rimColor.main;
    ctx.lineWidth = 1;
    for (let i = 0; i < 10; i++) {
      const a = angleRad + (i * Math.PI) / 5;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(a) * 1.4, y + Math.sin(a) * 1.4);
      ctx.lineTo(x + Math.cos(a) * (rimR - 0.5), y + Math.sin(a) * (rimR - 0.5));
      ctx.stroke();
    }
    ctx.fillStyle = rimColor.lip;
    ctx.fillRect(x - 2, y - 2, 4, 4);
    ctx.fillStyle = rimColor.dark;
    ctx.fillRect(x - 1, y - 1, 2, 2);
  } else if (rimStyle === "six_spoke") {
    ctx.strokeStyle = rimColor.main;
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 6; i++) {
      const a = angleRad + (i * Math.PI) / 3;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(a) * (rimR - 0.5), y + Math.sin(a) * (rimR - 0.5));
      ctx.stroke();
    }
    ctx.fillStyle = rimColor.dark;
    ctx.fillRect(x - 1, y - 1, 3, 3);
  } else if (rimStyle === "bbs_mesh") {
    ctx.strokeStyle = rimColor.main;
    ctx.lineWidth = 1;
    for (let i = 0; i < 8; i++) {
      const a = angleRad + (i * Math.PI) / 4;
      const a2 = a + 0.45;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(a) * 2, y + Math.sin(a) * 2);
      ctx.lineTo(x + Math.cos(a2) * (rimR - 0.6), y + Math.sin(a2) * (rimR - 0.6));
      ctx.stroke();
    }
    ctx.fillStyle = rimColor.lip;
    ctx.fillRect(x - 2, y - 2, 4, 4);
    ctx.fillStyle = rimColor.dark;
    ctx.fillRect(x - 1, y - 1, 2, 2);
  } else {
    ctx.strokeStyle = rimColor.dark;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(x, y, rimR - 1.8, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = rimColor.main;
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 5; i++) {
      const a = angleRad + (i * Math.PI * 2) / 5;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(a) * (rimR - 2.2), y + Math.sin(a) * (rimR - 2.2));
      ctx.stroke();
    }
    ctx.fillStyle = rimColor.lip;
    ctx.fillRect(x - 1, y - 1, 3, 3);
  }

  if (lightGlint > 0.15) {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.fillStyle = `rgba(254, 249, 195, ${(lightGlint * 0.45).toFixed(2)})`;
    ctx.fillRect(x - 3, y - rimR, 6, 2);
    ctx.restore();
  }

  if (rideHeight <= -2) {
    ctx.fillStyle = "rgba(5, 8, 15, 0.5)";
    ctx.fillRect(x - r + 1, y - r, r * 2 - 2, 3);
  }
}

function drawTireSmoke(ctx, rearWheelX, groundY, intensity, clockSec) {
  const puffCount = Math.max(5, Math.ceil(intensity * 11));
  for (let i = 0; i < puffCount; i++) {
    const phase = (clockSec * 3.8 + i * (1 / puffCount)) % 1;
    const spreadX = phase * 44 + (i % 4) * 3;
    const riseY = Math.pow(phase, 0.85) * 24 + (i % 3) * 3;
    const px = Math.round(rearWheelX - 6 - spreadX);
    const py = Math.round(groundY - 5 - riseY);
    const size = Math.round(5 + phase * 12);
    const alpha = (1 - phase) * 0.62 * intensity;

    ctx.fillStyle = `rgba(148, 163, 184, ${(alpha * 0.65).toFixed(2)})`;
    ctx.fillRect(px - 1, py + 1, size + 2, size);
    ctx.fillStyle = `rgba(226, 232, 240, ${alpha.toFixed(2)})`;
    ctx.fillRect(px, py, size, size - 1);
    if (phase < 0.45) {
      ctx.fillStyle = `rgba(248, 250, 252, ${(alpha * 0.8).toFixed(2)})`;
      ctx.fillRect(px + 2, py + 1, Math.max(2, size - 4), Math.max(2, size - 4));
    }
  }
}

/**
 * Shared high-detail multi-layer pixel car renderer (8 distinct chassis silhouettes + 3-layer headlights).
 */
export function drawPixelCar(ctx, visualSpec, state = {}, options = {}) {
  const scale = options.scale ?? 1;
  const anchorX = options.anchorX ?? 0;
  const groundY = options.groundY ?? 0;
  const clockSec = options.clockSec ?? 0;
  const headlightsOn = options.headlightsOn ?? true;
  const showShadow = options.showShadow ?? true;
  const timeOfDay = options.timeOfDay ?? "night";
  const lightSweep = options.lightSweep ?? 0;
  const lightIntensity = options.lightIntensity ?? 0;
  const beamLengthPx = options.beamLengthPx ?? (scale >= 2 ? 78 : 240);
  const drawGroundPoolInline = options.drawGroundPoolInline ?? true;

  if (drawGroundPoolInline && headlightsOn) {
    drawHeadlightGroundPool(ctx, visualSpec, state, {
      scale,
      anchorX,
      groundY,
      timeOfDay,
      headlightsOn,
      beamLengthPx
    });
  }

  const geom = CHASSIS_GEOMETRY[visualSpec.chassisId] || CHASSIS_GEOMETRY.jdm_hatch;
  const bulb = visualSpec.headlightColor || DEFAULT_HEADLIGHT;
  const bodyShiftY = Math.round(-visualSpec.rideHeight * 0.65);
  const pitchRad = state.pitchRad || 0;
  const wheelAngleRad = state.wheelAngleRad || 0;
  const isBraking = Boolean(state.isBraking);
  const brakeHeat = state.brakeHeat || 0;
  const nosActive = Boolean(state.nosActive);
  const backfireActive = Boolean(state.backfireActive);
  const smokeIntensity = state.isBurningOut ? 1 : state.wheelSpin > 0.2 ? state.wheelSpin : 0;

  const vibY =
    state.isBurningOut || state.wheelSpin > 0.35 || state.revving
      ? Math.round(Math.sin(clockSec * 58) * 0.6)
      : 0;

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.translate(Math.round(anchorX - SPRITE_CENTER_X * scale), Math.round(groundY - LOCAL_GROUND_Y * scale));
  ctx.scale(scale, scale);

  // 1. Ground Shadow matched to exact bodyLeft..bodyRight length
  if (showShadow) {
    ctx.fillStyle = timeOfDay === "night" ? "rgba(0, 0, 0, 0.62)" : "rgba(15, 23, 42, 0.42)";
    ctx.fillRect(geom.bodyLeft - 2, LOCAL_GROUND_Y - 3, geom.bodyRight - geom.bodyLeft + 4, 6);
  }

  // 2. Underglow Neon Pool
  if (visualSpec.neon && visualSpec.neon.color) {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const neonScale = timeOfDay === "night" ? 1 : 0.35;
    ctx.globalAlpha = 0.28 * neonScale;
    ctx.fillStyle = visualSpec.neon.color;
    ctx.fillRect(geom.bodyLeft + 2, LOCAL_GROUND_Y - 2, geom.bodyRight - geom.bodyLeft - 4, 5);
    ctx.globalAlpha = 0.58 * neonScale;
    ctx.fillRect(geom.bodyLeft + 10, LOCAL_GROUND_Y - 1, geom.bodyRight - geom.bodyLeft - 20, 2);
    ctx.restore();
  }

  // 3. Dense Multi-puff Tire Smoke behind driven tire (front wheel for FWD, rear wheel for RWD/AWD)
  if (smokeIntensity > 0.05) {
    const drivenWheelX = visualSpec.drivetrain === "FWD" ? geom.frontWheelX : geom.rearWheelX;
    drawTireSmoke(ctx, drivenWheelX, LOCAL_GROUND_Y, state.isBurningOut ? 1.35 : smokeIntensity, clockSec);
  }

  // 4. Suspended Chassis Body
  ctx.save();
  ctx.translate(SPRITE_CENTER_X, 38 + bodyShiftY + vibY);
  if (Math.abs(pitchRad) > 0.0005) {
    ctx.rotate(pitchRad);
  }
  ctx.translate(-SPRITE_CENTER_X, -38);

  drawSpoiler(ctx, geom, visualSpec.spoilerId, visualSpec.paint);
  drawChassisSilhouette(ctx, visualSpec.chassisId, visualSpec.paint, visualSpec.tint, visualSpec.rideHeight);
  drawIntercooler(ctx, geom, visualSpec.intercoolerId);
  drawDynamicSpecularSweep(ctx, geom, lightSweep, lightIntensity, timeOfDay);
  drawExhaust(ctx, geom, visualSpec.exhaustId, nosActive, backfireActive, clockSec);
  drawLighting(ctx, geom, headlightsOn, isBraking, timeOfDay, bulb, pitchRad, beamLengthPx);

  ctx.restore();

  // 5. Rotating Wheels planted on LOCAL_GROUND_Y (during stationary burnout, only driven axle spins!)
  const rimGlint = timeOfDay === "night" ? lightIntensity : 0;
  const isFwd = visualSpec.drivetrain === "FWD";
  const rearAngle = state.isBurningOut && isFwd ? 0 : wheelAngleRad;
  const frontAngle = state.isBurningOut && !isFwd ? 0 : wheelAngleRad;
  drawWheel(
    ctx,
    geom.rearWheelX,
    LOCAL_GROUND_Y - geom.rearWheelR,
    geom.rearWheelR,
    rearAngle,
    visualSpec.rimStyle,
    visualSpec.rimColor,
    visualSpec.rideHeight,
    brakeHeat * 0.7,
    rimGlint
  );
  drawWheel(
    ctx,
    geom.frontWheelX,
    LOCAL_GROUND_Y - geom.frontWheelR,
    geom.frontWheelR,
    frontAngle,
    visualSpec.rimStyle,
    visualSpec.rimColor,
    visualSpec.rideHeight,
    brakeHeat,
    rimGlint
  );

  ctx.restore();
}
