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
import {
  buildEffectiveVehicleConfig,
  computeDynoSummary,
  formatCurrency,
  getActiveCareerChapter,
  saveGarageState
} from "../state/garageState.js";
import { drawPixelCar } from "./carRenderer.js";
import { drawGarageBackdrop } from "./renderer.js";

export function createGarageUI({ garageState, soundEngine, onNavigateRace, onNavigateMenu, onStateChanged }) {
  const garageCanvas = document.getElementById("garageCanvas");
  const garageCtx = garageCanvas.getContext("2d");
  const menuCanvas = document.getElementById("menuCanvas");
  const menuCtx = menuCanvas.getContext("2d");

  const menuCashEl = document.getElementById("menuCash");
  const menuCarMetaEl = document.getElementById("menuCarMeta");
  const careerCrewGridEl = document.getElementById("careerCrewGrid");
  const careerActiveSummaryEl = document.getElementById("careerActiveSummary");
  const garageCashEl = document.getElementById("garageCash");
  const garageHeaderCarEl = document.getElementById("garageHeaderCar");
  const statHpEl = document.getElementById("statHp");
  const statMassEl = document.getElementById("statMass");
  const statGripEl = document.getElementById("statGrip");
  const toastEl = document.getElementById("garageToast");
  const tabContentEl = document.getElementById("garageTabContent");
  const tabButtons = Array.from(document.querySelectorAll(".tab-btn"));

  const btnPreviewLights = document.getElementById("btnPreviewLights");
  const btnPreviewBrake = document.getElementById("btnPreviewBrake");
  const btnPreviewRev = document.getElementById("btnPreviewRev");

  let activeTab = "body";
  let toastTimer = null;

  const preview = {
    headlightsOn: true,
    brakeHeld: false,
    revHeld: false,
    wasRevHeld: false,
    wheelAngleRad: 0,
    rollerAngleRad: 0,
    pitchRad: 0,
    rpm: 950,
    revLimiterActive: false,
    revLimiterCut: false,
    revLimiterClock: 0,
    backfireTimer: 0,
    clockSec: 0
  };

  const dyno = {
    running: false,
    progress: 0,
    durationSec: 2.8,
    hasResult: false,
    data: null
  };

  function showToast(msg, isError = false) {
    toastEl.textContent = msg;
    toastEl.classList.toggle("is-error", isError);
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.textContent = "";
      toastEl.classList.remove("is-error");
    }, 2400);
  }

  const demoBadgeEl = document.getElementById("demoBadge");
  if (demoBadgeEl) {
    demoBadgeEl.classList.toggle("hidden", !DEMO_MODE);
  }

  function trySpend(price) {
    if (DEMO_MODE) return true;
    if (garageState.cash < price) {
      showToast(`Yetersiz bakiye! (${formatCurrency(price)} gerekli)`, true);
      return false;
    }
    garageState.cash -= price;
    return true;
  }

  function commitChange(toastMsg = "") {
    saveGarageState(garageState);
    syncHeaderStats();
    if (toastMsg) showToast(toastMsg, false);
    if (onStateChanged) onStateChanged();
  }

  function syncHeaderStats() {
    const build = buildEffectiveVehicleConfig(garageState, CONFIG);
    const chassis = CHASSIS_CATALOG.find((c) => c.id === garageState.selectedChassis) || CHASSIS_CATALOG[0];

    menuCashEl.textContent = formatCurrency(garageState.cash);
    garageCashEl.textContent = formatCurrency(garageState.cash);
    if (garageHeaderCarEl) garageHeaderCarEl.textContent = chassis.name;
    statHpEl.textContent = `${build.stats.maxHp} HP`;
    statMassEl.textContent = `${build.stats.massKg} kg`;
    statGripEl.textContent = `${build.stats.peakMu.toFixed(2)} μ`;
    menuCarMetaEl.textContent = `${chassis.name} • ${build.stats.maxHp} HP • ${build.stats.massKg} kg • Tutuş ${build.stats.peakMu.toFixed(2)} μ`;
    renderCareerSelector();
  }

  function renderCareerSelector() {
    if (!careerCrewGridEl) return;
    const activeChapter = getActiveCareerChapter(garageState);
    const defeatedSet = new Set(garageState.career?.defeatedCrews || []);

    if (careerActiveSummaryEl) {
      const doneTag = defeatedSet.has(activeChapter.id) ? " • YENİLDİ ✓" : "";
      careerActiveSummaryEl.textContent = `${activeChapter.title} (${activeChapter.league}) • Rakip: ${activeChapter.rivalName} • Ödül: ${formatCurrency(activeChapter.winReward)}${doneTag}`;
    }

    careerCrewGridEl.innerHTML = "";
    for (const ch of CAREER_CHAPTERS) {
      const isSelected = ch.id === activeChapter.id;
      const isDefeated = defeatedSet.has(ch.id);

      const card = document.createElement("button");
      card.type = "button";
      card.className = `crew-card${isSelected ? " is-selected" : ""}`;
      card.dataset.chapterId = ch.id;
      card.innerHTML = `
        <div class="crew-head">
          <span class="crew-title">${ch.title}</span>
          ${isDefeated ? `<span class="crew-defeated">YENİLDİ ✓</span>` : ""}
        </div>
        <div class="crew-meta">${ch.rivalName} • ${ch.carLabel}</div>
        <div class="crew-foot">
          <span class="crew-meta">~${ch.targetPaceSec.toFixed(1)} sn</span>
          <span class="crew-reward">${formatCurrency(ch.winReward)}</span>
        </div>
      `;

      card.addEventListener("click", () => {
        garageState.career.selectedChapterId = ch.id;
        saveGarageState(garageState);
        renderCareerSelector();
        if (onStateChanged) onStateChanged();
      });

      careerCrewGridEl.appendChild(card);
    }
  }

  // Interactive preview buttons (Far / Fren / Gaz Ver)
  btnPreviewLights.addEventListener("click", () => {
    preview.headlightsOn = !preview.headlightsOn;
    btnPreviewLights.classList.toggle("is-on", preview.headlightsOn);
  });

  function bindPreviewHold(btn, prop) {
    btn.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      preview[prop] = true;
      btn.classList.add("is-on");
    });
    const end = () => {
      preview[prop] = false;
      btn.classList.remove("is-on");
    };
    btn.addEventListener("pointerup", end);
    btn.addEventListener("pointerleave", end);
    btn.addEventListener("pointercancel", end);
  }

  bindPreviewHold(btnPreviewBrake, "brakeHeld");
  bindPreviewHold(btnPreviewRev, "revHeld");

  // Navigation buttons
  document.getElementById("btnGarageMenu").addEventListener("click", () => onNavigateMenu());
  document.getElementById("btnGarageRace").addEventListener("click", () => onNavigateRace());

  // Tab switching
  for (const btn of tabButtons) {
    btn.addEventListener("click", () => {
      activeTab = btn.dataset.tab;
      for (const b of tabButtons) {
        b.classList.toggle("is-active", b.dataset.tab === activeTab);
      }
      renderActiveTab();
    });
  }

  // ==================== TAB RENDERERS ====================
  function renderActiveTab() {
    tabContentEl.innerHTML = "";
    if (activeTab === "body") renderBodyTab();
    else if (activeTab === "wheels") renderWheelsTab();
    else if (activeTab === "aero") renderAeroTab();
    else if (activeTab === "engine") renderEngineTab();
    else if (activeTab === "dyno") renderDynoTab();
  }

  function createSection(title) {
    const block = document.createElement("div");
    block.className = "section-block";
    const h = document.createElement("div");
    h.className = "section-title";
    h.textContent = title;
    block.appendChild(h);
    return block;
  }

  function renderBodyTab() {
    // 1. Chassis selector (8 models)
    const chassisSec = createSection(`Araç Kasası (${CHASSIS_CATALOG.length} Model)`);
    const grid = document.createElement("div");
    grid.className = "card-grid";

    for (const c of CHASSIS_CATALOG) {
      const owned = DEMO_MODE || garageState.ownedChassis.includes(c.id);
      const selected = garageState.selectedChassis === c.id;

      const card = document.createElement("button");
      card.type = "button";
      card.className = `option-card${selected ? " is-selected" : ""}`;
      card.dataset.chassisId = c.id;

      const badgeHtml = selected
        ? `<span class="badge badge-equipped">TAKILI</span>`
        : DEMO_MODE
        ? `<span class="badge badge-demo">DEMO AÇIK</span>`
        : owned
        ? `<span class="badge badge-owned">SEÇ</span>`
        : `<span class="badge badge-price">${formatCurrency(c.price)}</span>`;

      card.innerHTML = `
        <div class="card-head">
          <span class="card-title">${c.name}</span>
          ${badgeHtml}
        </div>
        <div class="card-desc">${c.subtitle}</div>
        <div class="card-desc">${c.massKg} kg • Cd ${c.dragCoeff.toFixed(2)} • ${c.redlineRpm} RPM</div>
      `;

      card.addEventListener("click", () => {
        if (!owned) {
          if (!trySpend(c.price)) return;
          garageState.ownedChassis.push(c.id);
          garageState.selectedChassis = c.id;
          if (c.defaultVisuals) {
            Object.assign(garageState.visuals, c.defaultVisuals);
          }
          dyno.hasResult = false;
          commitChange(`${c.name} satın alındı!`);
        } else if (!selected) {
          garageState.selectedChassis = c.id;
          if (c.defaultVisuals) {
            Object.assign(garageState.visuals, c.defaultVisuals);
          }
          dyno.hasResult = false;
          commitChange(`${c.name} seçildi.`);
        }
        renderActiveTab();
      });

      grid.appendChild(card);
    }
    chassisSec.appendChild(grid);
    tabContentEl.appendChild(chassisSec);

    // 2. Body paint swatches
    const paintSec = createSection("Gövde Boyası");
    const paintRow = document.createElement("div");
    paintRow.className = "swatch-row";
    for (const p of PAINT_COLORS) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `swatch-btn${garageState.visuals.paintId === p.id ? " is-selected" : ""}`;
      btn.dataset.paintId = p.id;
      btn.innerHTML = `<span class="swatch-dot" style="background:${p.body}"></span><span>${p.name}</span>`;
      btn.addEventListener("click", () => {
        garageState.visuals.paintId = p.id;
        commitChange(`Boya: ${p.name}`);
        renderActiveTab();
      });
      paintRow.appendChild(btn);
    }
    paintSec.appendChild(paintRow);
    tabContentEl.appendChild(paintSec);

    // 3. Headlight Bulb Color (Far Rengi)
    const bulbSec = createSection("Far Rengi");
    const bulbRow = document.createElement("div");
    bulbRow.className = "swatch-row";
    for (const b of HEADLIGHT_COLORS) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `swatch-btn${garageState.visuals.headlightColorId === b.id ? " is-selected" : ""}`;
      btn.dataset.headlightId = b.id;
      btn.innerHTML = `<span class="swatch-dot" style="background:${b.swatch}"></span><span>${b.name}</span>`;
      btn.addEventListener("click", () => {
        garageState.visuals.headlightColorId = b.id;
        preview.headlightsOn = true;
        btnPreviewLights.classList.add("is-on");
        commitChange(`Far Rengi: ${b.name}`);
        renderActiveTab();
      });
      bulbRow.appendChild(btn);
    }
    bulbSec.appendChild(bulbRow);
    tabContentEl.appendChild(bulbSec);

    // 4. Window Tint
    const tintSec = createSection("Cam Filmi");
    const tintRow = document.createElement("div");
    tintRow.className = "swatch-row";
    for (const t of TINT_OPTIONS) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `swatch-btn${garageState.visuals.tintId === t.id ? " is-selected" : ""}`;
      btn.innerHTML = `<span class="swatch-dot" style="background:${t.fill}"></span><span>${t.name}</span>`;
      btn.addEventListener("click", () => {
        garageState.visuals.tintId = t.id;
        commitChange(`Cam Filmi: ${t.name}`);
        renderActiveTab();
      });
      tintRow.appendChild(btn);
    }
    tintSec.appendChild(tintRow);
    tabContentEl.appendChild(tintSec);

    // 5. Underglow Neon
    const neonSec = createSection("Alt Neon Aydınlatma");
    const neonRow = document.createElement("div");
    neonRow.className = "swatch-row";
    for (const n of NEON_OPTIONS) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `swatch-btn${garageState.visuals.neonId === n.id ? " is-selected" : ""}`;
      const dotColor = n.color || "#1e293b";
      btn.innerHTML = `<span class="swatch-dot" style="background:${dotColor}"></span><span>${n.name}</span>`;
      btn.addEventListener("click", () => {
        garageState.visuals.neonId = n.id;
        commitChange(`Alt Neon: ${n.name}`);
        renderActiveTab();
      });
      neonRow.appendChild(btn);
    }
    neonSec.appendChild(neonRow);
    tabContentEl.appendChild(neonSec);
  }

  function renderWheelsTab() {
    // 1. Rim Styles
    const rimSec = createSection("Jant Modeli");
    const rimGrid = document.createElement("div");
    rimGrid.className = "card-grid";

    for (const r of RIM_STYLES) {
      const owned = DEMO_MODE || garageState.ownedVisuals.rimStyles.includes(r.id);
      const selected = garageState.visuals.rimStyle === r.id;

      const card = document.createElement("button");
      card.type = "button";
      card.className = `option-card${selected ? " is-selected" : ""}`;
      const badgeHtml = selected
        ? `<span class="badge badge-equipped">TAKILI</span>`
        : DEMO_MODE
        ? `<span class="badge badge-demo">DEMO AÇIK</span>`
        : owned
        ? `<span class="badge badge-owned">SEÇ</span>`
        : `<span class="badge badge-price">${formatCurrency(r.price)}</span>`;

      card.innerHTML = `
        <div class="card-head"><span class="card-title">${r.name}</span>${badgeHtml}</div>
        <div class="card-desc">${r.desc}</div>
      `;

      card.addEventListener("click", () => {
        if (!owned) {
          if (!trySpend(r.price)) return;
          garageState.ownedVisuals.rimStyles.push(r.id);
          garageState.visuals.rimStyle = r.id;
          commitChange(`${r.name} satın alındı ve takıldı!`);
        } else {
          garageState.visuals.rimStyle = r.id;
          commitChange(`${r.name} takıldı.`);
        }
        renderActiveTab();
      });
      rimGrid.appendChild(card);
    }
    rimSec.appendChild(rimGrid);
    tabContentEl.appendChild(rimSec);

    // 2. Rim Color
    const colorSec = createSection("Jant Rengi");
    const row = document.createElement("div");
    row.className = "swatch-row";
    for (const rc of RIM_COLORS) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `swatch-btn${garageState.visuals.rimColorId === rc.id ? " is-selected" : ""}`;
      btn.innerHTML = `<span class="swatch-dot" style="background:${rc.main};border-color:${rc.lip}"></span><span>${rc.name}</span>`;
      btn.addEventListener("click", () => {
        garageState.visuals.rimColorId = rc.id;
        commitChange(`Jant Rengi: ${rc.name}`);
        renderActiveTab();
      });
      row.appendChild(btn);
    }
    colorSec.appendChild(row);
    tabContentEl.appendChild(colorSec);

    // 3. Ride Height (Coilover) slider
    const coilSec = createSection("Süspansiyon Ayarı");
    const box = document.createElement("div");
    box.className = "slider-box";
    const val = garageState.visuals.rideHeight;
    const labelText = val <= -3 ? `${val} (Tam Basık)` : val < 0 ? `${val} (Alçak)` : val === 0 ? "0 (Stok)" : `+${val} (Yüksek)`;

    box.innerHTML = `
      <div class="slider-head">
        <span>Basıklık (Coilover)</span>
        <strong id="rideHeightVal">${labelText}</strong>
      </div>
      <input id="rideHeightSlider" type="range" min="-5" max="4" step="1" value="${val}" />
      <div class="slider-labels">
        <span>Tam Basık (-5)</span>
        <span>Stok (0)</span>
        <span>Yüksek (+4)</span>
      </div>
    `;

    const slider = box.querySelector("#rideHeightSlider");
    const valEl = box.querySelector("#rideHeightVal");
    slider.addEventListener("input", () => {
      const next = Number(slider.value);
      garageState.visuals.rideHeight = next;
      valEl.textContent =
        next <= -3 ? `${next} (Tam Basık)` : next < 0 ? `${next} (Alçak)` : next === 0 ? "0 (Stok)" : `+${next} (Yüksek)`;
      commitChange();
    });

    coilSec.appendChild(box);
    tabContentEl.appendChild(coilSec);
  }

  function renderAeroTab() {
    renderVisualPartSection("Arka Kanat / Spoiler", SPOILER_OPTIONS, "spoilers", "spoilerId");
    renderVisualPartSection("Ön Intercooler (FMIC)", INTERCOOLER_OPTIONS, "intercoolers", "intercoolerId");
    renderVisualPartSection("Egzoz Çıkışı", EXHAUST_OPTIONS, "exhausts", "exhaustId");
  }

  function renderVisualPartSection(title, catalog, ownedKey, visualKey) {
    const sec = createSection(title);
    const grid = document.createElement("div");
    grid.className = "card-grid";

    for (const item of catalog) {
      const owned = DEMO_MODE || garageState.ownedVisuals[ownedKey].includes(item.id);
      const selected = garageState.visuals[visualKey] === item.id;

      const card = document.createElement("button");
      card.type = "button";
      card.className = `option-card${selected ? " is-selected" : ""}`;
      card.dataset.partId = item.id;

      const badgeHtml = selected
        ? `<span class="badge badge-equipped">TAKILI</span>`
        : DEMO_MODE
        ? `<span class="badge badge-demo">DEMO AÇIK</span>`
        : owned
        ? `<span class="badge badge-owned">SEÇ</span>`
        : `<span class="badge badge-price">${formatCurrency(item.price)}</span>`;

      card.innerHTML = `
        <div class="card-head"><span class="card-title">${item.name}</span>${badgeHtml}</div>
        <div class="card-desc">${item.desc}</div>
      `;

      card.addEventListener("click", () => {
        if (!owned) {
          if (!trySpend(item.price)) return;
          garageState.ownedVisuals[ownedKey].push(item.id);
          garageState.visuals[visualKey] = item.id;
          dyno.hasResult = false;
          commitChange(`${item.name} satın alındı ve takıldı!`);
        } else {
          garageState.visuals[visualKey] = item.id;
          dyno.hasResult = false;
          commitChange(`${item.name} takıldı.`);
        }
        renderActiveTab();
      });

      grid.appendChild(card);
    }

    sec.appendChild(grid);
    tabContentEl.appendChild(sec);
  }

  function renderEngineTab() {
    const build = buildEffectiveVehicleConfig(garageState, CONFIG);

    // 1. Performance Upgrades
    const perfSec = createSection("Performans Parçaları");
    const grid = document.createElement("div");
    grid.className = "upgrade-grid";

    for (const [key, group] of Object.entries(PERFORMANCE_UPGRADES)) {
      const currentLvl = garageState.upgrades[key] || 0;
      const currentPart = group.levels[currentLvl];
      const nextPart = group.levels[currentLvl + 1] || null;

      const card = document.createElement("div");
      card.className = "upgrade-card";

      const pipsHtml = group.levels
        .slice(1)
        .map((lvl) => `<span class="pip${currentLvl >= lvl.level ? " is-filled" : ""}"></span>`)
        .join("");

      if (DEMO_MODE) {
        const levelBtnsHtml = group.levels
          .map(
            (lvl) =>
              `<button type="button" class="demo-lvl-btn${currentLvl === lvl.level ? " is-active" : ""}" data-upgrade-key="${key}" data-upgrade-level="${lvl.level}">${
                lvl.level === 0 ? "Stok" : `Sv.${lvl.level}`
              }</button>`
          )
          .join("");

        card.innerHTML = `
          <div class="card-head">
            <span class="card-title">${group.label}</span>
            <span class="badge badge-demo">DEMO AÇIK</span>
          </div>
          <div class="pips">${pipsHtml}</div>
          <div class="card-desc"><strong>${currentPart.name}</strong> — ${currentPart.desc}</div>
          <div class="demo-level-row">${levelBtnsHtml}</div>
        `;

        for (const lvlBtn of card.querySelectorAll(".demo-lvl-btn")) {
          lvlBtn.addEventListener("click", () => {
            const targetLvl = Number(lvlBtn.dataset.upgradeLevel);
            garageState.upgrades[key] = targetLvl;
            dyno.hasResult = false;
            commitChange(`${group.levels[targetLvl].name} takıldı!`);
            renderActiveTab();
          });
        }
      } else {
        card.innerHTML = `
          <div class="card-head">
            <span class="card-title">${group.label}</span>
            <span class="badge badge-owned">Sv. ${currentLvl}/${group.levels.length - 1}</span>
          </div>
          <div class="pips">${pipsHtml}</div>
          <div class="card-desc"><strong>${currentPart.name}</strong> — ${currentPart.desc}</div>
          <button type="button" class="upgrade-btn" data-upgrade-key="${key}" ${nextPart ? "" : "disabled"}>
            ${nextPart ? `Yükselt: ${nextPart.name} (${formatCurrency(nextPart.price)})` : "Maksimum Seviye Takılı"}
          </button>
        `;

        const btn = card.querySelector(".upgrade-btn");
        if (nextPart) {
          btn.addEventListener("click", () => {
            if (!trySpend(nextPart.price)) return;
            garageState.upgrades[key] = nextPart.level;
            if (!garageState.ownedUpgrades[key].includes(nextPart.level)) {
              garageState.ownedUpgrades[key].push(nextPart.level);
            }
            dyno.hasResult = false;
            commitChange(`${nextPart.name} takıldı!`);
            renderActiveTab();
          });
        }
      }

      grid.appendChild(card);
    }

    perfSec.appendChild(grid);
    tabContentEl.appendChild(perfSec);

    // 2. Final Drive Tuning + Live Telemetry Readout
    const tuneSec = createSection("Şanzıman Ayarı & Canlı İstatistikler");
    const box = document.createElement("div");
    box.className = "slider-box";
    const fd = garageState.tuning.finalDrive;

    box.innerHTML = `
      <div class="slider-head">
        <span>Son Dişli Oranı (Final Drive)</span>
        <strong id="finalDriveVal">${fd.toFixed(2)} : 1</strong>
      </div>
      <input id="finalDriveSlider" type="range" min="${CONFIG.vehicle.minFinalDrive}" max="${CONFIG.vehicle.maxFinalDrive}" step="0.05" value="${fd.toFixed(2)}" />
      <div class="slider-labels">
        <span>Uzun Oran / Yüksek Son Hız (2.90)</span>
        <span>Dengeli (3.90)</span>
        <span>Kısa Oran / Çabuk Kalkış (4.90)</span>
      </div>
      <div class="slider-head" style="margin-top:4px;border-top:1px solid #222e47;padding-top:6px;">
        <span>Canlı Değerler:</span>
        <strong id="engineLiveStats">${build.stats.maxHp} HP  |  6. Vites: ${build.stats.theoreticalTopSpeedKmh} km/s  |  Tah. 0-100: ${build.stats.estimatedZeroToHundredSec.toFixed(2)} sn  |  400m: ${build.stats.estimatedTrapSpeedKmh} km/s</strong>
      </div>
    `;

    const slider = box.querySelector("#finalDriveSlider");
    const fdValEl = box.querySelector("#finalDriveVal");
    const liveStatsEl = box.querySelector("#engineLiveStats");

    slider.addEventListener("input", () => {
      garageState.tuning.finalDrive = Number(slider.value);
      fdValEl.textContent = `${garageState.tuning.finalDrive.toFixed(2)} : 1`;
      dyno.hasResult = false;
      commitChange();
      const updated = buildEffectiveVehicleConfig(garageState, CONFIG);
      dyno.data = computeDynoSummary(updated.vehicle);
      liveStatsEl.textContent = `${updated.stats.maxHp} HP  |  6. Vites: ${updated.stats.theoreticalTopSpeedKmh} km/s  |  Tah. 0-100: ${updated.stats.estimatedZeroToHundredSec.toFixed(2)} sn  |  400m: ${updated.stats.estimatedTrapSpeedKmh} km/s`;
    });

    tuneSec.appendChild(box);
    tabContentEl.appendChild(tuneSec);
  }

  function formatFinalDriveMode(fd) {
    if (fd >= 4.25) return "Kısa Oran • Çabuk Kalkış";
    if (fd <= 3.55) return "Uzun Oran • Yüksek Son Hız";
    return "Dengeli Şanzıman";
  }

  function renderDynoTab() {
    const build = buildEffectiveVehicleConfig(garageState, CONFIG);
    dyno.data = computeDynoSummary(build.vehicle);

    const wrap = document.createElement("div");
    wrap.className = "dyno-layout";

    const maxHpText = dyno.hasResult ? `${dyno.data.maxHp} HP @ ${dyno.data.maxHpRpm} RPM` : `${dyno.data.maxHp} HP (Tahmini)`;
    const maxTqText = dyno.hasResult ? `${dyno.data.maxTorqueNm} Nm @ ${dyno.data.maxTorqueRpm} RPM` : `${dyno.data.maxTorqueNm} Nm (Tahmini)`;
    const estText = `${dyno.data.estimatedZeroToHundredSec.toFixed(2)} sn`;
    const trapTag = dyno.data.hitsLimiterBefore400m ? " [KESİCİ]" : "";
    const trapText = `${dyno.data.estimatedQuarterTimeSec.toFixed(2)} sn • ${dyno.data.estimatedTrapSpeedKmh} km/s${trapTag}`;
    const topSpeedText = `${dyno.data.theoreticalTopSpeedKmh} km/s`;
    const fd = garageState.tuning.finalDrive;

    wrap.innerHTML = `
      <div class="dyno-chart-wrap">
        <canvas id="dynoChartCanvas" width="520" height="175" aria-label="Dyno Güç ve Tork Grafiği"></canvas>
        <div class="dyno-legend">
          <span class="legend-hp">■ Beygir Gücü (HP)</span>
          <span class="legend-tq">■ Tork (Nm)</span>
          <span id="dynoLiveRpm">Devir: ${Math.round(preview.rpm)} RPM</span>
        </div>
        <div class="slider-box dyno-fd-box">
          <div class="slider-head">
            <span>Son Dişli Oranı</span>
            <strong id="dynoFinalDriveVal">${fd.toFixed(2)} : 1 • ${formatFinalDriveMode(fd)}</strong>
          </div>
          <input id="dynoFinalDriveSlider" type="range" min="${CONFIG.vehicle.minFinalDrive}" max="${CONFIG.vehicle.maxFinalDrive}" step="0.05" value="${fd.toFixed(2)}" />
          <div class="slider-labels">
            <span>Uzun Oran / Yüksek Son Hız (2.90)</span>
            <span>Dengeli (3.90)</span>
            <span>Kısa Oran / Çabuk Kalkış (4.90)</span>
          </div>
        </div>
      </div>
      <div class="dyno-side">
        <button id="btnRunDyno" type="button" class="dyno-run-btn" ${dyno.running ? "disabled" : ""}>
          ${dyno.running ? "Dyno Ölçümü Sürüyor..." : "Dyno Çalıştır"}
        </button>
        <div class="dyno-metrics">
          <div class="dyno-metric-row"><span>Maks. Güç (HP)</span><strong id="dynoMaxHp">${maxHpText}</strong></div>
          <div class="dyno-metric-row"><span>Maks. Tork (Nm)</span><strong id="dynoMaxTq">${maxTqText}</strong></div>
          <div class="dyno-metric-row"><span>Tahmini 0-100 km/s</span><strong id="dynoEst100">${estText}</strong></div>
          <div class="dyno-metric-row"><span>6. Vites Son Hız</span><strong id="dynoTopSpeed">${topSpeedText}</strong></div>
          <div class="dyno-metric-row"><span>Tah. 400m / Bitiş Hızı</span><strong id="dynoTrapSpeed" class="${dyno.data.hitsLimiterBefore400m ? "is-warn" : ""}">${trapText}</strong></div>
        </div>
      </div>
    `;

    tabContentEl.appendChild(wrap);

    const fdSlider = wrap.querySelector("#dynoFinalDriveSlider");
    const fdValEl = wrap.querySelector("#dynoFinalDriveVal");
    const est100El = wrap.querySelector("#dynoEst100");
    const topSpeedEl = wrap.querySelector("#dynoTopSpeed");
    const trapEl = wrap.querySelector("#dynoTrapSpeed");

    fdSlider.addEventListener("input", () => {
      const nextFd = Number(fdSlider.value);
      garageState.tuning.finalDrive = nextFd;
      commitChange();
      const updated = buildEffectiveVehicleConfig(garageState, CONFIG);
      dyno.data = computeDynoSummary(updated.vehicle);
      fdValEl.textContent = `${nextFd.toFixed(2)} : 1 • ${formatFinalDriveMode(nextFd)}`;
      est100El.textContent = `${dyno.data.estimatedZeroToHundredSec.toFixed(2)} sn`;
      topSpeedEl.textContent = `${dyno.data.theoreticalTopSpeedKmh} km/s`;
      const warnTag = dyno.data.hitsLimiterBefore400m ? " [KESİCİ]" : "";
      trapEl.textContent = `${dyno.data.estimatedQuarterTimeSec.toFixed(2)} sn • ${dyno.data.estimatedTrapSpeedKmh} km/s${warnTag}`;
      trapEl.classList.toggle("is-warn", Boolean(dyno.data.hitsLimiterBefore400m));
      drawDynoChart();
    });

    const runBtn = wrap.querySelector("#btnRunDyno");
    runBtn.addEventListener("click", () => {
      if (dyno.running) return;
      const latestBuild = buildEffectiveVehicleConfig(garageState, CONFIG);
      dyno.data = computeDynoSummary(latestBuild.vehicle);
      dyno.running = true;
      dyno.progress = 0;
      dyno.hasResult = false;
      runBtn.disabled = true;
      runBtn.textContent = "Dyno Ölçümü Sürüyor...";
      showToast("Dyno testi başlatıldı!");
    });

    drawDynoChart();
  }

  function drawDynoChart() {
    const chartCanvas = document.getElementById("dynoChartCanvas");
    if (!chartCanvas) return;
    const ctx = chartCanvas.getContext("2d");
    ctx.imageSmoothingEnabled = false;

    const W = chartCanvas.width;
    const H = chartCanvas.height;
    const padL = 42;
    const padR = 14;
    const padT = 14;
    const padB = 24;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    // Background & grid
    ctx.fillStyle = "#070b14";
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = "#182338";
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = Math.round(padT + (plotH * i) / 4) + 0.5;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(W - padR, y);
      ctx.stroke();
    }
    for (let i = 0; i <= 5; i++) {
      const x = Math.round(padL + (plotW * i) / 5) + 0.5;
      ctx.beginPath();
      ctx.moveTo(x, padT);
      ctx.lineTo(x, H - padB);
      ctx.stroke();
    }

    // Axes
    ctx.strokeStyle = "#334155";
    ctx.beginPath();
    ctx.moveTo(padL + 0.5, padT);
    ctx.lineTo(padL + 0.5, H - padB + 0.5);
    ctx.lineTo(W - padR, H - padB + 0.5);
    ctx.stroke();

    const data = dyno.data;
    if (!data || data.points.length === 0) return;

    const minRpm = data.points[0].rpm;
    const maxRpm = data.points[data.points.length - 1].rpm;
    const maxVal = Math.max(800, Math.ceil(Math.max(data.maxHp, data.maxTorqueNm) / 100) * 100 + 100);

    // Axis ticks
    ctx.fillStyle = "#64748b";
    ctx.font = "10px Consolas, monospace";
    ctx.textAlign = "right";
    for (let i = 0; i <= 4; i++) {
      const val = Math.round(maxVal * (1 - i / 4));
      ctx.fillText(String(val), padL - 6, padT + (plotH * i) / 4 + 3);
    }
    ctx.textAlign = "center";
    for (let i = 0; i <= 4; i++) {
      const rpmTick = Math.round(minRpm + ((maxRpm - minRpm) * i) / 4);
      ctx.fillText(`${(rpmTick / 1000).toFixed(1)}k`, padL + (plotW * i) / 4, H - 7);
    }

    const visibleRatio = dyno.running ? dyno.progress : dyno.hasResult ? 1 : 0;
    if (visibleRatio <= 0.01) {
      ctx.fillStyle = "#94a3b8";
      ctx.font = "bold 12px Consolas, monospace";
      ctx.textAlign = "center";
      ctx.fillText("Canlı güç eğrisini çizmek için 'Dyno Çalıştır'a bas", padL + plotW / 2, padT + plotH / 2);
      return;
    }

    const visibleCount = Math.max(2, Math.floor(data.points.length * visibleRatio));

    // Torque curve (amber)
    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < visibleCount; i++) {
      const pt = data.points[i];
      const x = padL + ((pt.rpm - minRpm) / (maxRpm - minRpm)) * plotW;
      const y = padT + (1 - pt.torqueNm / maxVal) * plotH;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // HP curve (cyan)
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < visibleCount; i++) {
      const pt = data.points[i];
      const x = padL + ((pt.rpm - minRpm) / (maxRpm - minRpm)) * plotW;
      const y = padT + (1 - pt.hp / maxVal) * plotH;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Active sweep cursor
    const lastPt = data.points[visibleCount - 1];
    const cursorX = Math.round(padL + ((lastPt.rpm - minRpm) / (maxRpm - minRpm)) * plotW);
    if (dyno.running) {
      ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cursorX + 0.5, padT);
      ctx.lineTo(cursorX + 0.5, H - padB);
      ctx.stroke();
    }
  }

  // ==================== ANIMATION TICK FOR MENU & GARAGE ====================
  function updateAndRender(mode, dt) {
    preview.clockSec += dt;
    const build = buildEffectiveVehicleConfig(garageState, CONFIG);
    const v = build.vehicle;

    if (mode === "menu") {
      // Unobstructed center car showcase on dedicated 900x270 canvas
      const idlePitch = Math.sin(preview.clockSec * 2.2) * 0.002;
      const env = garageState.environment || { timeOfDay: "night", season: "summer" };
      drawGarageBackdrop(menuCtx, menuCanvas.width, menuCanvas.height, {
        floorY: 214,
        showDynoRollers: false,
        carCenterX: 430,
        scale: 3.1,
        environment: env
      });
      drawPixelCar(
        menuCtx,
        build.visual,
        {
          wheelAngleRad: 0,
          pitchRad: idlePitch,
          isBraking: false,
          nosActive: false,
          backfireActive: false,
          isBurningOut: false,
          wheelSpin: 0
        },
        {
          scale: 3.1,
          anchorX: 430,
          groundY: 214,
          clockSec: preview.clockSec,
          headlightsOn: true,
          timeOfDay: env.timeOfDay,
          beamLengthPx: 84,
          lightSweep: Math.sin(preview.clockSec * 0.65) * 0.6,
          lightIntensity: env.timeOfDay === "night" ? 0.55 : 0.35
        }
      );
      return;
    }

    if (mode === "garage") {
      if (preview.backfireTimer > 0) {
        preview.backfireTimer = Math.max(0, preview.backfireTimer - dt);
      }

      let wheelSpin = 0;
      let revving = false;
      preview.revLimiterClock += dt;
      preview.revLimiterCut = false;

      // Engine-specific limiter bounce speed (14.0 Hz on VTEC/Rotary, 14.5 Hz V10, 10.2 Hz Muscle V8)
      const limiterHz = v.revLimiterHz || 12.2;

      // High-RPM throttle lift-off backfire flames on Titanyum Tek / Çift Çıkış
      const curExhaust = garageState.visuals.exhaustId;
      if (
        preview.wasRevHeld &&
        !preview.revHeld &&
        preview.rpm >= v.redlineRpm * 0.56 &&
        (curExhaust === "ti_single" || curExhaust === "dual_pipe")
      ) {
        preview.backfireTimer = 0.28;
      }
      preview.wasRevHeld = preview.revHeld;

      if (dyno.running) {
        dyno.progress += dt / dyno.durationSec;
        revving = true;
        if (dyno.progress >= 1) {
          dyno.progress = 1;
          dyno.running = false;
          dyno.hasResult = true;
          preview.revLimiterActive = false;
          preview.revLimiterCut = false;
          preview.backfireTimer = 0.28;
          if (soundEngine) {
            soundEngine.playBackfirePop(garageState.visuals.exhaustId);
          }

          const runBtn = document.getElementById("btnRunDyno");
          const maxHpEl = document.getElementById("dynoMaxHp");
          const maxTqEl = document.getElementById("dynoMaxTq");
          const estEl = document.getElementById("dynoEst100");
          const topSpeedEl = document.getElementById("dynoTopSpeed");
          const trapEl = document.getElementById("dynoTrapSpeed");
          if (runBtn) {
            runBtn.disabled = false;
            runBtn.textContent = "Dyno Çalıştır";
          }
          if (maxHpEl) maxHpEl.textContent = `${dyno.data.maxHp} HP @ ${dyno.data.maxHpRpm} RPM`;
          if (maxTqEl) maxTqEl.textContent = `${dyno.data.maxTorqueNm} Nm @ ${dyno.data.maxTorqueRpm} RPM`;
          if (estEl) estEl.textContent = `${dyno.data.estimatedZeroToHundredSec.toFixed(2)} sn`;
          if (topSpeedEl) topSpeedEl.textContent = `${dyno.data.theoreticalTopSpeedKmh} km/s`;
          if (trapEl) {
            const warnTag = dyno.data.hitsLimiterBefore400m ? " [KESİCİ]" : "";
            trapEl.textContent = `${dyno.data.estimatedQuarterTimeSec.toFixed(2)} sn • ${dyno.data.estimatedTrapSpeedKmh} km/s${warnTag}`;
            trapEl.classList.toggle("is-warn", Boolean(dyno.data.hitsLimiterBefore400m));
          }
          showToast(`Dyno tamamlandı: ${dyno.data.maxHp} HP / ${dyno.data.maxTorqueNm} Nm`);
        }

        const sweepFrac = Math.min(1, dyno.progress / 0.91);
        const rpmSpan = v.revLimiterRpm - v.idleRpm;
        if (dyno.progress >= 0.91 && dyno.running) {
          // Brief authentic redline rev-limiter bounce at the top of the Dyno pull!
          preview.revLimiterActive = true;
          const cyc = (preview.revLimiterClock * limiterHz) % 1;
          if (cyc < 0.48) {
            preview.revLimiterCut = true;
            preview.rpm = v.revLimiterRpm - 250;
            preview.backfireTimer = 0.09;
          } else {
            preview.rpm = v.revLimiterRpm;
          }
        } else {
          preview.revLimiterActive = false;
          preview.rpm = v.idleRpm + rpmSpan * sweepFrac;
        }

        const omega = 18 + sweepFrac * 72;
        preview.wheelAngleRad = (preview.wheelAngleRad + omega * dt) % (Math.PI * 2);
        preview.rollerAngleRad = (preview.rollerAngleRad - omega * 1.45 * dt) % (Math.PI * 2);
        preview.pitchRad += (-0.026 * sweepFrac - preview.pitchRad) * Math.min(1, dt * 10);
        wheelSpin = dyno.progress > 0.65 ? 0.45 : 0;

        const liveRpmEl = document.getElementById("dynoLiveRpm");
        if (liveRpmEl) liveRpmEl.textContent = `Devir: ${Math.round(preview.rpm)} RPM`;
        drawDynoChart();
      } else if (preview.revHeld) {
        revving = true;
        const revRate =
          garageState.selectedChassis === "super_hyper" || garageState.selectedChassis === "rotary_fd" ? 10.5 : 8.2;
        if (!preview.revLimiterActive) {
          preview.rpm += (v.revLimiterRpm + 260 - preview.rpm) * Math.min(1, dt * revRate);
        }

        // Authentic ignition-cut rev-limiter bounce ("kesici sesi": rat-tat-tat-tat between redline and -250 RPM)
        if (preview.rpm >= v.revLimiterRpm - 25 || preview.revLimiterActive) {
          preview.revLimiterActive = true;
          const cyc = (preview.revLimiterClock * limiterHz) % 1;
          if (cyc < 0.48) {
            preview.revLimiterCut = true;
            preview.rpm = v.revLimiterRpm - 250;
            preview.backfireTimer = 0.09;
          } else {
            preview.rpm = v.revLimiterRpm;
          }
        }

        preview.wheelAngleRad = (preview.wheelAngleRad + 42 * dt) % (Math.PI * 2);
        preview.rollerAngleRad = (preview.rollerAngleRad - 58 * dt) % (Math.PI * 2);
        preview.pitchRad += (-0.02 - preview.pitchRad) * Math.min(1, dt * 10);
        wheelSpin = 0.35;
      } else {
        preview.revLimiterActive = false;
        preview.revLimiterCut = false;
        preview.rpm += (v.idleRpm - preview.rpm) * Math.min(1, dt * 5);
        const targetPitch = preview.brakeHeld ? 0.018 : 0;
        preview.pitchRad += (targetPitch - preview.pitchRad) * Math.min(1, dt * 10);
      }

      const env = garageState.environment || { timeOfDay: "night", season: "summer" };
      if (soundEngine) {
        const audioActive = dyno.running || preview.revHeld || preview.rpm > v.idleRpm + 110;
        soundEngine.updateContinuous({
          active: audioActive,
          chassisId: garageState.selectedChassis,
          exhaustId: garageState.visuals.exhaustId,
          rpm: preview.rpm,
          maxRpm: v.redlineRpm,
          throttle: dyno.running || preview.revHeld,
          revLimiterActive: preview.revLimiterActive,
          revLimiterCut: preview.revLimiterCut,
          wheelSpin: dyno.running ? wheelSpin * 0.45 : 0,
          isBurningOut: false,
          nosActive: false,
          turboLevel: garageState.upgrades?.engineTurbo || 0,
          isWinter: env.season === "winter"
        });
      }

      const showRollers = activeTab === "dyno" || dyno.running;
      drawGarageBackdrop(garageCtx, garageCanvas.width, garageCanvas.height, {
        floorY: 178,
        showDynoRollers: showRollers,
        rollerAngle: preview.rollerAngleRad,
        carCenterX: 420,
        scale: 2.5,
        drivetrain: build.visual.drivetrain,
        environment: env
      });

      drawPixelCar(
        garageCtx,
        build.visual,
        {
          wheelAngleRad: preview.wheelAngleRad,
          pitchRad: preview.pitchRad,
          isBraking: preview.brakeHeld,
          brakeHeat: preview.brakeHeld ? 0.45 : 0,
          nosActive: false,
          backfireActive: preview.backfireTimer > 0,
          isBurningOut: false,
          wheelSpin,
          revving
        },
        {
          scale: 2.5,
          anchorX: 420,
          groundY: 178,
          clockSec: preview.clockSec,
          headlightsOn: preview.headlightsOn,
          timeOfDay: env.timeOfDay,
          beamLengthPx: 80,
          lightSweep: Math.sin(preview.clockSec * 0.75) * 0.55,
          lightIntensity: 0.45
        }
      );

      // Subtle live RPM/Chassis pill on top-left of garage canvas (flashes red on rev-limiter bounce!)
      const chassis = CHASSIS_CATALOG.find((c) => c.id === garageState.selectedChassis) || CHASSIS_CATALOG[0];
      const limiterTag = preview.revLimiterActive ? "  [KESİCİ]" : "";
      const pillText = `${chassis.name}  |  ${Math.round(preview.rpm)} RPM${limiterTag}`;
      garageCtx.font = "bold 11px Consolas, monospace";
      const pillW = Math.max(200, Math.round(garageCtx.measureText(pillText).width + 20));
      garageCtx.fillStyle = "rgba(11, 17, 32, 0.8)";
      garageCtx.fillRect(10, 10, pillW, 24);
      garageCtx.strokeStyle = preview.revLimiterActive ? "#ef4444" : "#263450";
      garageCtx.lineWidth = 1;
      garageCtx.strokeRect(10.5, 10.5, pillW - 1, 23);
      garageCtx.fillStyle = preview.revLimiterActive ? "#fca5a5" : "#e2e8f0";
      garageCtx.textAlign = "left";
      garageCtx.fillText(pillText, 18, 26);
    }
  }

  function refresh() {
    syncHeaderStats();
    renderActiveTab();
  }

  syncHeaderStats();
  renderActiveTab();

  return {
    refresh,
    updateAndRender
  };
}
