/* Interactive Phantom 4.3" + PhantomLOG v2 Live Simulator
   1:1 match to unit/src/{cluster,dial,gauges,card,home,states}.c
   and PhantomLOG v2 screens (Car, Logs, Phantom, Pull Check, Share Card, Settings). */
(function () {
  "use strict";

  // Exact 12 themes from unit/src/theme.c & phantomlog/app/lib/look.dart
  const THEMES = [
    { id: "GHOSTWERKS", name: "Ghostwerks", day: false, bg: "#000000", card: "#161822", line: "#3A3652", value: "#F6F7FA", label: "#8CA4C8", accent: "#CF8A5C", title: "#B4596A", good: "#2BD67B", warn: "#FFC83D", bad: "#FF453A" },
    { id: "PURE DARK", name: "Pure Dark", day: false, bg: "#000000", card: "#16161A", line: "#3C3C44", value: "#FFFFFF", label: "#90909A", accent: "#E4E8F0", title: "#F0F2F6", good: "#2BD67B", warn: "#FFC83D", bad: "#FF453A" },
    { id: "INDIGO", name: "Indigo", day: false, bg: "#000000", card: "#0B1028", line: "#243270", value: "#7898FF", label: "#7C8CC8", accent: "#4565F8", title: "#FF3A2A", good: "#2BD67B", warn: "#FFC83D", bad: "#FF3A2A" },
    { id: "MAGMA", name: "Magma", day: false, bg: "#000000", card: "#240C09", line: "#542018", value: "#FF7D48", label: "#C27E6B", accent: "#FF5232", title: "#FF9A5C", good: "#2BD67B", warn: "#FFFFFF", bad: "#FF2D2D" },
    { id: "AVIATION AMBER", name: "Aviation Amber", day: false, bg: "#000000", card: "#1C1406", line: "#4E3712", value: "#FFC44D", label: "#B08638", accent: "#FFB000", title: "#FF7A1A", good: "#2BD67B", warn: "#FFFFFF", bad: "#FF4A2A" },
    { id: "PHOSPHOR", name: "Phosphor", day: false, bg: "#000000", card: "#0B1E13", line: "#244B32", value: "#5CFF9A", label: "#68987A", accent: "#3DDC84", title: "#A8F0C8", good: "#3DDC84", warn: "#FFC83D", bad: "#FF453A" },
    { id: "PASTEL NIGHT", name: "Pastel Night", day: false, bg: "#000000", card: "#1B1C2B", line: "#43465E", value: "#CBA6F7", label: "#A6ADC8", accent: "#B4BEFE", title: "#F5C2E7", good: "#A6E3A1", warn: "#F9E2AF", bad: "#F38BA8" },
    { id: "DAYBREAK", name: "Daybreak", day: true, bg: "#DDE9F5", card: "#F2F8FD", line: "#A8C0D8", value: "#0E2F58", label: "#425E7C", accent: "#E85A34", title: "#C24A2A", good: "#1A944B", warn: "#7D5700", bad: "#D70015" },
    { id: "HIGH NOON", name: "High Noon", day: true, bg: "#FFFFFF", card: "#E4E7EE", line: "#C0C5D0", value: "#000000", label: "#484C54", accent: "#0055FF", title: "#111111", good: "#00A04A", warn: "#7D5700", bad: "#D70015" },
    { id: "TRACK DAY", name: "Track Day", day: true, bg: "#FAFAFA", card: "#E6E0E0", line: "#C6BCBC", value: "#101012", label: "#52484A", accent: "#D81624", title: "#B8101C", good: "#1E9A48", warn: "#7D5700", bad: "#D70015" },
    { id: "GOLDEN HOUR", name: "Golden Hour", day: true, bg: "#F4DCBD", card: "#FFF5E8", line: "#D4AE84", value: "#2E180B", label: "#7A4E2E", accent: "#CC5500", title: "#A64208", good: "#2F8530", warn: "#764A00", bad: "#C8102E" },
    { id: "PASTEL DAY", name: "Pastel Day", day: true, bg: "#EAE4F7", card: "#FAF8FF", line: "#BEB4DC", value: "#6824D6", label: "#5F5C7A", accent: "#5B6DF2", title: "#C2489E", good: "#349424", warn: "#8A560E", bad: "#D20F39" },
  ];

  // PIDs stored internally in Imperial (psi / °F) and converted live when Metric is selected!
  const PIDS = [
    { key: "boost", name: "Boost", kind: "press", unitImp: "psi", unitMet: "bar", min: -12, max: 34, step: 5, stepMet: 0.5, minorPer: 5, dec: 1, decMet: 2, warnHi: 27, badHi: 30, peakMode: "max" },
    { key: "oil", name: "Oil Temp", kind: "temp", unitImp: "°F", unitMet: "°C", min: 100, max: 310, step: 50, stepMet: 25, minorPer: 5, dec: 0, decMet: 0, warnHi: 255, badHi: 275, peakMode: "max" },
    { key: "ign", name: "Ign Avg", kind: "plain", unitImp: "°", unitMet: "°", min: -10, max: 45, step: 10, stepMet: 10, minorPer: 5, dec: 1, decMet: 1, warnLo: -3, badLo: -6, peakMode: "min" },
    { key: "coolant", name: "Coolant Temp", kind: "temp", unitImp: "°F", unitMet: "°C", min: 100, max: 250, step: 50, stepMet: 25, minorPer: 5, dec: 0, decMet: 0, warnHi: 222, badHi: 235, peakMode: "max" },
    { key: "iat", name: "IAT", kind: "temp", unitImp: "°F", unitMet: "°C", min: 50, max: 180, step: 25, stepMet: 20, minorPer: 5, dec: 0, decMet: 0, warnHi: 130, badHi: 150, peakMode: "max" },
    { key: "volt", name: "Battery Voltage", kind: "plain", unitImp: "V", unitMet: "V", min: 10, max: 16, step: 2, stepMet: 2, minorPer: 4, dec: 1, decMet: 1, warnLo: 12.2, badLo: 11.5, peakMode: "min" },
    { key: "knock", name: "Knock Avg", kind: "plain", unitImp: "°", unitMet: "°", min: -8, max: 0, step: 2, stepMet: 2, minorPer: 4, dec: 1, decMet: 1, warnLo: -2.0, badLo: -4.0, peakMode: "min" },
    { key: "lambda", name: "Lambda", kind: "plain", unitImp: "", unitMet: "", min: 0.70, max: 1.20, step: 0.1, stepMet: 0.1, minorPer: 5, dec: 2, decMet: 2, warnHi: 1.06, badHi: 1.12, peakMode: "max" },
    { key: "rpm", name: "Engine Speed", kind: "plain", unitImp: "rpm", unitMet: "rpm", min: 0, max: 7200, step: 1000, stepMet: 1000, minorPer: 5, dec: 0, decMet: 0, warnHi: 6200, badHi: 6700, peakMode: "max" },
    { key: "dsg", name: "DSG Temp", kind: "temp", unitImp: "°F", unitMet: "°C", min: 80, max: 280, step: 50, stepMet: 25, minorPer: 5, dec: 0, decMet: 0, warnHi: 240, badHi: 260, peakMode: "max" },
  ];
  const PID_MAP = Object.fromEntries(PIDS.map((p) => [p.key, p]));

  const state = {
    // Phantom display settings
    layout: "cluster", // quad | focus | grid | cluster | custom
    autoTheme: true,
    previewNight: true,
    dayThemeId: "HIGH NOON",
    nightThemeId: "GHOSTWERKS",
    customColors: { bg: "#0B0A14", value: "#FFFFFF", accent: "#FF8A3D" },
    dayBrightness: 100,
    nightBrightness: 85,
    style: "open", // open | cards | lines
    cardBorder: "thin", // thin | glow | none
    scaleBars: true,
    needle: "classic", // classic | slim | bold | tip
    dialScale: "dashes", // dashes | dots | line | fill
    sideNeedles: true,
    bottomRow: true,
    font: "clean", // clean | bold | mono
    glow: false,
    themeShift: true,
    ghostMode: false,
    ghostWakeUntil: 0,
    alwaysWarn: true,
    coldRedline: true,
    boostTargetOn: true,
    pullCardOn: true,
    bootSweep: true,
    sourceModule: "ecu", // ecu | dsg
    gauges: ["boost", "oil", "ign", "coolant", "iat", "volt"],

    // App Settings
    imperial: true,
    autoConnect: true,
    recordMode: "pulls", // manual | pulls | every
    saveRoute: true,
    turbo: "auto", // auto | is20 | is38
    crashReports: "ask", // ask | always | never

    // On-screen bottom action bar (home.c)
    actionBarOpen: false,
    actionBarUntil: 0,

    // Live driving simulation
    mode: "cruise",
    throttle: 0.56,
    pullT: 0,
    bootUntil: 0,
    sweepUntil: 0,
    pullCard: null,
    passthrough: null,
    toast: null,

    // Recording & Logs
    recording: false,
    recStart: 0,
    recSamples: [],

    // Phone navigation
    phoneTab: "phantom", // car | logs | phantom
    phoneSub: null, // null | 'theme' | 'pick_day' | 'pick_night' | 'custom_theme' | 'style' | 'startup' | 'driving' | 'codes' | 'pull_check' | 'pull_share' | 'settings'
    selectedLog: 0,
    logs: [
      {
        title: "Pull 2 of 3",
        shortLabel: "Pull 2 ★",
        subtitle: "Gear 3 · 2,900 → 6,450 rpm · 4.1 s",
        date: "Sun, Nov 23 · 9:43 PM",
        whp: 238,
        crank: 274,
        ecuHp: 291,
        ecuTq: 310,
        peakBoost: 24.4,
        worstKnock: -3.4,
        knockCyl: 2,
        knockRpm: 5720,
        iatRise: 14,
        flag: "Knock Cyl 2 · Pull 2",
        flag2: "Up to 1.7 psi below target (0.8 s from 5,000 rpm)",
        level: "warn",
        curve: [5.0, 14.5, 20.8, 23.6, 24.4, 24.1, 24.3, 23.8, 23.9],
      },
      {
        title: "Pull 1 of 1",
        shortLabel: "Pull 1",
        subtitle: "Gear 3 · 2,850 → 6,500 rpm · 4.0 s",
        date: "Sat, Nov 22 · 11:07 PM",
        whp: 318,
        crank: 365,
        ecuHp: 354,
        ecuTq: 368,
        peakBoost: 22.1,
        worstKnock: -0.8,
        knockCyl: 3,
        knockRpm: 5400,
        iatRise: 12,
        flag: "Clean",
        flag2: null,
        level: "good",
        curve: [4.2, 11.4, 18.2, 21.3, 22.1, 21.8, 21.2, 20.4, 19.6],
      },
    ],

    val: { boost: 16.5, boostTarget: 19.8, oil: 210, ign: 6.0, coolant: 200, iat: 82, volt: 14.2, knock: 0.0, lambda: 0.88, rpm: 5650, dsg: 184 },
    peaks: { boost: 16.5, oil: 210, ign: 6.0, coolant: 200, iat: 82, volt: 14.2, knock: -0.8, lambda: 1.00, rpm: 5900, dsg: 188 },
    hitBoxes: [],
  };

  // Unit conversion helpers (Imperial psi/°F <-> Metric bar/°C)
  function toDisplayVal(pid, rawImp) {
    if (state.imperial || pid.kind === "plain") return rawImp;
    if (pid.kind === "press") return rawImp * 0.0689476;
    if (pid.kind === "temp") return ((rawImp - 32) * 5) / 9;
    return rawImp;
  }
  function unitOf(pid) {
    return state.imperial ? pid.unitImp : pid.unitMet;
  }
  function fmtVal(pid, rawImp) {
    const v = toDisplayVal(pid, rawImp);
    const dec = state.imperial ? pid.dec : pid.decMet;
    let s = dec === 0 ? Math.round(v).toString() : v.toFixed(dec);
    if (s === "-0" || s === "-0.0" || s === "-0.00") s = s.slice(1);
    return s;
  }
  function fmtBoost(psi) {
    return state.imperial ? `${psi.toFixed(1)}` : `${(psi * 0.0689476).toFixed(2)}`;
  }
  function boostUnit() {
    return state.imperial ? "psi" : "bar";
  }

  function hexToRgb(hex) {
    const h = hex.replace("#", "");
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  }
  function mixHex(a, b, t) {
    const A = hexToRgb(a), B = hexToRgb(b);
    return `rgb(${Math.round(A[0] + (B[0] - A[0]) * t)},${Math.round(A[1] + (B[1] - A[1]) * t)},${Math.round(A[2] + (B[2] - A[2]) * t)})`;
  }
  function themeById(id) {
    if (id === "CUSTOM") {
      const { bg, value, accent } = state.customColors;
      const rgb = hexToRgb(bg);
      const day = (rgb[0] * 299 + rgb[1] * 587 + rgb[2] * 114) / 1000 >= 128;
      return {
        id: "CUSTOM", name: "Custom", day, bg,
        card: mixHex(bg, value, 0.09), line: mixHex(bg, value, 0.24),
        value, label: mixHex(bg, value, 0.58), accent, title: value,
        good: day ? "#00A04A" : "#2BD67B", warn: day ? "#7D5700" : "#FFC83D", bad: day ? "#D70015" : "#FF453A",
      };
    }
    return THEMES.find((t) => t.id === id) || THEMES[0];
  }
  function activeTheme() {
    const id = state.autoTheme ? (state.previewNight ? state.nightThemeId : state.dayThemeId) : state.nightThemeId;
    return themeById(id);
  }
  function activeBrightness() {
    return state.previewNight ? state.nightBrightness : state.dayBrightness;
  }

  function showToast(text) {
    state.toast = { text, until: performance.now() + 2000 };
    wakeGhost(3000);
  }
  function wakeGhost(ms = 4500) {
    state.ghostWakeUntil = Math.max(state.ghostWakeUntil, performance.now() + ms);
  }
  function pidLevel(pid, v) {
    if (pid.badHi !== undefined && v >= pid.badHi) return 2;
    if (pid.badLo !== undefined && v <= pid.badLo) return 2;
    if (pid.warnHi !== undefined && v >= pid.warnHi) return 1;
    if (pid.warnLo !== undefined && v <= pid.warnLo) return 1;
    return 0;
  }
  function levelColor(lvl, th) {
    return lvl === 2 ? th.bad : lvl === 1 ? th.warn : th.value;
  }
  function classicShiftColor(i) {
    const stops = [[0.0, "#00C846"], [0.35, "#FFD60A"], [0.70, "#FF8000"], [1.0, "#FF1E1E"]];
    const x = i / 15;
    const k = x > 0.7 ? 3 : x > 0.35 ? 2 : 1;
    const t = (x - stops[k - 1][0]) / (stops[k][0] - stops[k - 1][0]);
    return mixHex(stops[k - 1][1], stops[k][1], Math.max(0, Math.min(1, t)));
  }

  // ---- Telemetry Simulation ----
  let lastFrame = performance.now();
  function stepSim(now) {
    const dt = Math.min(0.05, (now - lastFrame) / 1000);
    lastFrame = now;
    const lerp = (cur, tgt, rate) => cur + (tgt - cur) * Math.min(1, dt * rate);
    const wave = Math.sin(now * 0.0028) * 0.5 + Math.sin(now * 0.0068) * 0.3;

    if (state.actionBarOpen && now > state.actionBarUntil) state.actionBarOpen = false;

    if (now < state.sweepUntil) {
      const p = 1 - (state.sweepUntil - now) / 1100;
      const tri = p < 0.5 ? p * 2 : (1 - p) * 2;
      state.val.rpm = 800 + tri * 6100;
      state.val.boost = -12 + tri * 46;
      state.val.oil = 100 + tri * 210;
      state.val.ign = -10 + tri * 55;
      return;
    }

    let targetRpm = 800, targetBoost = -9.2, targetBoostSp = -8.5;
    let targetOil = 210, targetCoolant = 200, targetIat = 82, targetIgn = 10.5;
    let targetKnock = 0.0, targetLambda = 1.0, targetDsg = 180;

    if (state.mode === "off") {
      targetRpm = 0; targetBoost = 0; targetBoostSp = 0;
    } else if (state.mode === "pull") {
      state.pullT += dt;
      const p = state.pullT / 4.1;
      if (p < 1) {
        const accel = Math.pow(p, 0.86);
        targetRpm = 2900 + accel * 3650;
        const spool = Math.min(1, p * 3.0);
        targetBoostSp = 23.2 - Math.max(0, p - 0.68) * 5.2;
        targetBoost = -2 + spool * (targetBoostSp + 2.0) + Math.sin(p * 16) * 0.25;
        targetOil = 210 + p * 8;
        targetCoolant = 200 + p * 4;
        targetIat = 82 + p * 14;
        targetIgn = 5.5 + p * 5.5;
        targetLambda = 0.81 - p * 0.02;
        targetKnock = p > 0.55 && p < 0.78 ? -1.1 : 0.0;
        targetDsg = 186 + p * 8;
        state.throttle = 1.0;
        wakeGhost(3000);
        if (state.recording && state.recSamples.length < 18 && Math.floor(p * 10) > state.recSamples.length - 1) {
          state.recSamples.push(Math.max(0, state.val.boost));
        }
      } else {
        finishPull(now);
      }
    } else if (state.mode === "cold") {
      targetOil = 118; targetCoolant = 148; targetIat = 62; targetDsg = 114;
      targetRpm = 850 + state.throttle * 4300 + wave * 35;
      targetBoost = -9.2 + state.throttle * 21.0 + wave * 0.25;
      targetBoostSp = targetBoost + 0.8;
      targetIgn = 12 - state.throttle * 4;
      targetLambda = 1.0 - state.throttle * 0.14;
    } else if (state.mode === "alert") {
      targetRpm = 5600 + wave * 90;
      targetBoost = 24.4 + wave * 0.3;
      targetBoostSp = 26.0;
      targetOil = 262; targetCoolant = 228; targetIat = 142; targetIgn = 2.8; targetKnock = -3.4; targetLambda = 0.85; targetDsg = 216;
      wakeGhost(3000);
    } else {
      const t = state.throttle;
      targetRpm = 800 + t * 5950 + wave * (t < 0.1 ? 16 : 40);
      targetBoostSp = -9.5 + Math.pow(t, 1.15) * 35.5;
      targetBoost = targetBoostSp - (t > 0.35 ? 1.2 : 0) + wave * 0.24;
      targetOil = 204 + t * 12; targetCoolant = 197 + t * 6; targetIat = 80 + t * 14;
      targetIgn = t < 0.15 ? 9.5 + wave * 0.5 : 15.0 - t * 11.5;
      targetLambda = t > 0.6 ? 0.82 : 1.00 - t * 0.10;
      targetKnock = t > 0.88 ? -1.1 : 0.0;
      targetDsg = 178 + t * 12;
    }

    state.val.rpm = lerp(state.val.rpm, targetRpm, 7.5);
    state.val.boost = lerp(state.val.boost, targetBoost, 6.8);
    state.val.boostTarget = lerp(state.val.boostTarget, targetBoostSp, 8.5);
    state.val.oil = lerp(state.val.oil, targetOil, 3.2);
    state.val.coolant = lerp(state.val.coolant, targetCoolant, 3.2);
    state.val.iat = lerp(state.val.iat, targetIat, 3.5);
    state.val.ign = lerp(state.val.ign, targetIgn, 6.5);
    state.val.knock = lerp(state.val.knock, targetKnock, 9.0);
    state.val.lambda = lerp(state.val.lambda, targetLambda, 6.5);
    state.val.dsg = lerp(state.val.dsg, targetDsg, 3.0);
    state.val.volt = state.mode === "off" ? lerp(state.val.volt, 12.4, 4) : lerp(state.val.volt, 14.2 + wave * 0.04, 4);

    if (state.mode !== "off") {
      for (const p of PIDS) {
        const v = state.val[p.key];
        if (p.peakMode === "min") state.peaks[p.key] = Math.min(state.peaks[p.key], v);
        else state.peaks[p.key] = Math.max(state.peaks[p.key], v);
      }
    }

    const tOut = document.getElementById("throttle-val");
    if (tOut) tOut.textContent = state.mode === "off" ? "OFF" : `${Math.round(state.val.rpm)} rpm`;
    const tSlider = document.getElementById("throttle-slider");
    if (tSlider && state.mode === "pull") tSlider.value = Math.round(state.throttle * 100);
  }

  function finishPull(now) {
    state.mode = "cruise";
    state.throttle = 0.56;
    const tSlider = document.getElementById("throttle-slider");
    if (tSlider) tSlider.value = 56;

    const peakBoost = Number(Math.max(22.4, state.peaks.boost).toFixed(1));
    const whp = Math.round(316 + (peakBoost - 22) * 5 + Math.random() * 6);
    const crank = Math.round(whp / 0.87);
    const idx = state.logs.length + 1;
    const pullObj = {
      title: `Pull ${idx} of ${idx}`,
      shortLabel: `Pull ${idx} ★`,
      subtitle: "Gear 3 · 2,900 → 6,500 rpm · 4.1 s",
      date: "Just now",
      whp, crank, ecuHp: crank - 8, ecuTq: crank + 6,
      peakBoost, worstKnock: -1.1, knockCyl: 3, knockRpm: 5640, iatRise: 14,
      flag: "All clear", flag2: null, level: "good",
      curve: state.recSamples.length >= 6 ? state.recSamples.slice(0, 9) : [3.8, 10.6, 17.8, 21.6, peakBoost, peakBoost - 0.3, peakBoost - 0.9, 20.6, 19.4],
      until: now + 8000,
    };

    if (state.pullCardOn) state.pullCard = pullObj;
    state.logs.unshift(pullObj);
    if (state.logs.length > 6) state.logs.pop();
    state.selectedLog = 0;

    if (state.recording) {
      state.recording = false;
      state.recSamples = [];
    }
    syncUI();
  }

  // ---- Exact 800 x 480 Phantom Canvas Renderer ----
  const canvas = document.getElementById("phantom-canvas");
  const ctx = canvas.getContext("2d");
  const W = 800, H = 480;
  const AREA_X = 24, AREA_Y = 30, AREA_W = 752, AREA_H = 446;
  const DPR = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = W * DPR;
  canvas.height = H * DPR;
  ctx.scale(DPR, DPR);

  function fontNum(size) {
    if (state.font === "mono") return `600 ${size}px "JetBrains Mono", monospace`;
    if (state.font === "bold") return `700 ${Math.round(size * 1.06)}px "Barlow Semi Condensed", sans-serif`;
    return `600 ${size}px "Inter", sans-serif`;
  }
  function fontUI(weight, size) { return `${weight} ${size}px "Inter", sans-serif`; }
  function roundRect(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }

  function drawShiftBar(th, now) {
    const count = 16;
    const coldActive = state.coldRedline && state.val.oil < 150;
    const startRpm = coldActive ? 2600 : 3500;
    const redRpm = coldActive ? 4200 : 6500;
    const frac = Math.max(0, Math.min(1, (state.val.rpm - startRpm) / (redRpm - startRpm)));
    const lit = Math.round(frac * count);
    const flash = state.val.rpm >= redRpm - 80 && Math.floor(now / 110) % 2 === 0;
    const offCol = mixHex(th.line, th.bg, 0.53);

    for (let i = 0; i < count; i++) {
      const x0 = AREA_X + 2 + Math.floor((i * AREA_W) / count);
      const x1 = AREA_X - 2 + Math.floor(((i + 1) * AREA_W) / count);
      const isLit = flash || i < lit;
      let fill = offCol;
      if (isLit) {
        if (flash) fill = th.bad;
        else if (state.themeShift) fill = i < 10 ? th.accent : i < 13 ? th.warn : th.bad;
        else fill = classicShiftColor(i);
      }
      ctx.fillStyle = fill;
      roundRect(x0, 12, x1 - x0, 8, 4);
      ctx.fill();
    }
  }

  function drawDial(cx, cy, r, fromDeg, sweepDeg, pidKey, th, large, slot) {
    const pid = PID_MAP[pidKey];
    const v = state.val[pidKey], peak = state.peaks[pidKey];
    const lvl = pidLevel(pid, v);
    const valCol = levelColor(lvl, th);
    const place = (val) => Math.max(0, Math.min(1, (val - pid.min) / (pid.max - pid.min)));
    const ang = (p) => ((fromDeg + sweepDeg * p) * Math.PI) / 180;
    const polar = (p, rad) => ({ x: cx + Math.cos(ang(p)) * rad, y: cy + Math.sin(ang(p)) * rad });

    ctx.fillStyle = th.bg;
    ctx.beginPath();
    ctx.arc(cx, cy, r + 6, 0, Math.PI * 2);
    ctx.fill();

    const w = state.dialScale === "line" ? (large ? 10 : 8) : (large ? 6 : 5);
    const inR = r - w - 3;

    // Outer ring or Fill band (dial.c supports dashes, dots, line, fill!)
    if (state.dialScale === "fill") {
      const bw = large ? 16 : 13, br = r - (large ? 9 : 8);
      ctx.beginPath();
      ctx.arc(cx, cy, br, ang(0), ang(1), sweepDeg < 0);
      ctx.strokeStyle = th.line;
      ctx.lineWidth = bw;
      ctx.stroke();
      const pv = place(v);
      if (pv > 0.005) {
        ctx.beginPath();
        ctx.arc(cx, cy, br, ang(0), ang(pv), sweepDeg < 0);
        ctx.strokeStyle = lvl > 0 ? valCol : th.accent;
        ctx.lineWidth = bw;
        ctx.stroke();
      }
    } else {
      ctx.beginPath();
      if (large) ctx.arc(cx, cy, r, ang(0), ang(1), sweepDeg < 0);
      else ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle = th.line;
      ctx.lineWidth = w;
      ctx.stroke();
    }

    const zones = [];
    if (pid.warnHi !== undefined) zones.push({ from: place(pid.warnHi), to: place(pid.badHi ?? pid.max), bad: false });
    if (pid.badHi !== undefined) zones.push({ from: place(pid.badHi), to: 1, bad: true });
    if (pid.warnLo !== undefined) zones.push({ from: place(pid.badLo ?? pid.min), to: place(pid.warnLo), bad: false });
    if (pid.badLo !== undefined) zones.push({ from: 0, to: place(pid.badLo), bad: true });

    if (state.dialScale !== "fill") {
      for (const z of zones) {
        ctx.beginPath();
        ctx.arc(cx, cy, r, ang(z.from), ang(z.to), sweepDeg < 0);
        ctx.strokeStyle = z.bad ? th.bad : th.warn;
        ctx.lineWidth = w;
        ctx.stroke();
      }
    }

    const zoneCol = (p, quiet) => {
      for (let k = zones.length - 1; k >= 0; k--) {
        if (p >= zones[k].from - 0.002 && p <= zones[k].to + 0.002) return zones[k].bad ? th.bad : th.warn;
      }
      return quiet;
    };

    // Scale marks in current units (Imperial or Metric!)
    const loDisp = toDisplayVal(pid, pid.min), hiDisp = toDisplayVal(pid, pid.max);
    const stepDisp = state.imperial ? pid.step : pid.stepMet;
    const smallDisp = stepDisp / pid.minorPer;
    const iStart = Math.ceil(loDisp / smallDisp - 1e-6);
    const iEnd = Math.floor(hiDisp / smallDisp + 1e-6);

    for (let i = iStart; i <= iEnd; i++) {
      const dispV = i * smallDisp;
      const p = Math.max(0, Math.min(1, (dispV - loDisp) / (hiDisp - loDisp)));
      const major = Math.abs(i % pid.minorPer) === 0;
      const col = zoneCol(p, major ? th.value : th.label);

      if (state.dialScale === "dashes") {
        const len = large ? (major ? 22 : 12) : (major ? 17 : 9);
        const p1 = polar(p, inR), p2 = polar(p, inR - len);
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.strokeStyle = col;
        ctx.lineWidth = major ? (large ? 3.5 : 2.8) : 1.8;
        ctx.stroke();
      } else if (state.dialScale === "dots") {
        const dp = polar(p, inR - (large ? 8 : 7));
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(dp.x, dp.y, major ? (large ? 4.5 : 3.5) : 2, 0, Math.PI * 2);
        ctx.fill();
      }

      if (major) {
        const rad = state.dialScale === "line" ? inR - (large ? 26 : 20) : r - w - (large ? 46 : 36);
        const lp = polar(p, rad);
        ctx.fillStyle = th.label;
        ctx.font = fontUI(500, large ? 21 : 16);
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        const lbl = pid.max >= 3000 ? (dispV / 1000).toString() : stepDisp < 1 ? dispV.toFixed(1) : Math.round(dispV).toString();
        ctx.fillText(lbl, lp.x, lp.y);
      }
    }

    // Peak marker line
    const pPeak = place(peak);
    const pk1 = polar(pPeak, r + 1), pk2 = polar(pPeak, r - (large ? 34 : 26));
    ctx.beginPath();
    ctx.moveTo(pk1.x, pk1.y);
    ctx.lineTo(pk2.x, pk2.y);
    ctx.strokeStyle = th.accent;
    ctx.lineWidth = large ? 4.5 : 3.5;
    ctx.lineCap = "round";
    ctx.stroke();

    // Boost target white inward wedge
    if (pidKey === "boost" && state.boostTargetOn) {
      const pTgt = place(state.val.boostTarget);
      const half = ((large ? 9.5 : 7.5) / r) * (180 / Math.PI) / Math.abs(sweepDeg);
      const q0 = polar(pTgt, r - (large ? 20 : 16));
      const q1 = polar(pTgt - half, r - 1);
      const q2 = polar(pTgt + half, r - 1);
      ctx.fillStyle = th.value;
      ctx.beginPath();
      ctx.moveTo(q0.x, q0.y);
      ctx.lineTo(q1.x, q1.y);
      ctx.lineTo(q2.x, q2.y);
      ctx.closePath();
      ctx.fill();
    }

    // Needle shapes
    const pVal = place(v);
    const a = ang(pVal);
    const sx = Math.sin(a), sy = -Math.cos(a);
    const tip = polar(pVal, r * (large ? 0.84 : 0.82));
    const tail = polar(pVal, -r * 0.17);
    const nCol = lvl > 0 ? valCol : th.accent;

    ctx.save();
    if (state.glow && !th.day) { ctx.shadowColor = nCol; ctx.shadowBlur = 12; }
    ctx.fillStyle = nCol;
    ctx.strokeStyle = nCol;
    if (state.needle === "slim") {
      ctx.lineWidth = large ? 4 : 3; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(tail.x, tail.y); ctx.lineTo(tip.x, tip.y); ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, cy, large ? 9 : 6, 0, Math.PI * 2); ctx.fill();
    } else if (state.needle === "tip") {
      const n0 = polar(pVal, r * 0.52);
      ctx.lineWidth = large ? 8 : 6; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(n0.x, n0.y); ctx.lineTo(tip.x, tip.y); ctx.stroke();
    } else if (state.needle === "bold") {
      const wide = large ? 13 : 9, hub = large ? 25 : 17;
      ctx.beginPath(); ctx.moveTo(tip.x, tip.y); ctx.lineTo(cx - sx * wide, cy - sy * wide); ctx.lineTo(cx + sx * wide, cy + sy * wide); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.arc(cx, cy, hub, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = th.bg; ctx.beginPath(); ctx.arc(cx, cy, hub * 0.3, 0, Math.PI * 2); ctx.fill();
    } else {
      const wide = large ? 8 : 6, hub = large ? 20 : 13;
      ctx.beginPath(); ctx.moveTo(tip.x, tip.y); ctx.lineTo(cx - sx * wide, cy - sy * wide); ctx.lineTo(tail.x, tail.y); ctx.lineTo(cx + sx * wide, cy + sy * wide); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.arc(cx, cy, hub, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = th.bg; ctx.beginPath(); ctx.arc(cx, cy, hub * 0.58, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
    state.hitBoxes.push({ x: cx - r, y: cy - r, w: r * 2, h: r * 2, action: "tap-screen", slot });
  }

  function drawCluster(th) {
    const ROW_H = state.bottomRow ? 48 : 0;
    const h = AREA_H - ROW_H;
    const top = AREA_Y + 4;
    const R = Math.floor(h * 0.46);
    const cy = top + h - R;
    const far = R + 24;
    const rad = (25 * Math.PI) / 180;
    const dx = Math.floor(far * Math.cos(rad));
    const ey = cy - Math.floor(far * Math.sin(rad));
    const r = ey - top;

    if (state.sideNeedles) {
      drawDial(400 - dx, ey, r, 115, 172, state.gauges[1], th, false, 1);
      drawDial(400 + dx, ey, r, 65, -172, state.gauges[2], th, false, 2);
    }

    drawDial(400, cy, R, 135, 270, state.gauges[0], th, true, 0);

    const drawWordBlock = (slot, cx, nameY, numY, peakY, nameSize, numSize, peakSize) => {
      const pid = PID_MAP[state.gauges[slot]];
      const v = state.val[pid.key], pk = state.peaks[pid.key];
      const col = levelColor(pidLevel(pid, v), th);
      const u = unitOf(pid);

      ctx.textBaseline = "middle";
      ctx.font = fontUI(500, nameSize);
      const nw = ctx.measureText(pid.name).width;
      ctx.font = fontUI(500, Math.max(16, nameSize - 4));
      const uw = u ? ctx.measureText(" " + u).width : 0;
      const sx = cx - (nw + uw) / 2;

      ctx.textAlign = "left";
      ctx.fillStyle = th.value;
      ctx.font = fontUI(500, nameSize);
      ctx.fillText(pid.name, sx, nameY);
      if (u) {
        ctx.fillStyle = th.label;
        ctx.font = fontUI(500, Math.max(16, nameSize - 4));
        ctx.fillText(" " + u, sx + nw + 2, nameY + 1);
      }
      ctx.save();
      ctx.textAlign = "center";
      ctx.fillStyle = col;
      ctx.font = fontNum(numSize);
      if (state.glow && !th.day) { ctx.shadowColor = col; ctx.shadowBlur = 16; }
      ctx.fillText(fmtVal(pid, v), cx, numY);
      ctx.restore();

      ctx.textAlign = "center";
      ctx.fillStyle = th.label;
      ctx.font = fontUI(500, peakSize);
      ctx.fillText(`${pid.peakMode} ${fmtVal(pid, pk)}`, cx, peakY);
    };

    const yShift = state.bottomRow ? 0 : 28;
    if (state.sideNeedles) {
      drawWordBlock(1, 114, 314 + yShift, 362 + yShift, 405 + yShift, 22, 42, 20);
      drawWordBlock(2, 686, 314 + yShift, 362 + yShift, 405 + yShift, 22, 42, 20);
    } else {
      drawWordBlock(1, 110, 88, 146, 198, 22, 54, 21);
      drawWordBlock(2, 690, 88, 146, 198, 22, 54, 21);
    }
    drawWordBlock(0, 400, 310 + yShift, 364 + yShift, 408 + yShift, 24, 52, 21);

    if (state.bottomRow) {
      const rowY = AREA_Y + AREA_H - 48 + 3;
      ctx.fillStyle = mixHex(th.line, th.bg, 0.45);
      ctx.fillRect(AREA_X + 16, rowY - 3, AREA_W - 32, 1);

      const cols = [156, 400, 646];
      for (let i = 0; i < 3; i++) {
        const pid = PID_MAP[state.gauges[3 + i]];
        const v = state.val[pid.key];
        const col = levelColor(pidLevel(pid, v), th);
        const valStr = fmtVal(pid, v);
        const u = unitOf(pid);
        ctx.textBaseline = "middle";
        ctx.font = fontUI(500, 19);
        const nw = ctx.measureText(pid.name).width;
        ctx.font = fontNum(34);
        const vw = ctx.measureText(valStr).width;
        ctx.font = fontUI(500, 17);
        const uw = u ? ctx.measureText(" " + u).width : 0;
        const sx = cols[i] - (nw + 10 + vw + uw) / 2;

        ctx.textAlign = "left";
        ctx.fillStyle = th.label;
        ctx.font = fontUI(500, 19);
        ctx.fillText(pid.name, sx, 454);
        ctx.fillStyle = col;
        ctx.font = fontNum(34);
        ctx.fillText(valStr, sx + nw + 10, 452);
        if (u) {
          ctx.fillStyle = th.label;
          ctx.font = fontUI(500, 17);
          ctx.fillText(" " + u, sx + nw + 10 + vw + 2, 454);
        }
      }
    }
  }

  function drawGaugeCell(x, y, w, h, pidKey, th, opts = {}) {
    const pid = PID_MAP[pidKey];
    const v = state.val[pidKey], pk = state.peaks[pidKey];
    const lvl = pidLevel(pid, v);
    const valCol = levelColor(lvl, th);
    const u = unitOf(pid);

    state.hitBoxes.push({ x, y, w, h, action: "tap-screen", slot: opts.slot });

    if (state.style === "cards") {
      ctx.fillStyle = th.card;
      roundRect(x, y, w, h, 20);
      ctx.fill();
      if (state.cardBorder !== "none" || lvl > 0) {
        ctx.save();
        const bCol = lvl > 0 ? valCol : state.cardBorder === "glow" ? th.accent : th.line;
        if (state.cardBorder === "glow" && !th.day) { ctx.shadowColor = bCol; ctx.shadowBlur = 10; }
        ctx.strokeStyle = bCol;
        ctx.lineWidth = lvl > 0 ? 2 : 1.2;
        ctx.stroke();
        ctx.restore();
      }
    } else if (state.style === "lines") {
      ctx.strokeStyle = th.line;
      ctx.lineWidth = 1;
      ctx.strokeRect(x, y, w, h);
    }

    const big = w > 300 && h > 150;
    const hero = opts.hero || false;
    const pad = big ? 20 : 12;
    const nameSize = big ? 24 : 18;
    const peakNumSize = big ? 30 : 24;
    const peakWordSize = big ? 20 : 16;

    ctx.textBaseline = "top";
    ctx.font = fontUI(500, nameSize);
    const nw = ctx.measureText(pid.name).width;
    const uw = u ? ctx.measureText("  " + u).width : 0;
    const tx = x + (w - nw - uw) / 2;
    ctx.textAlign = "left";
    ctx.fillStyle = th.value;
    ctx.fillText(pid.name, tx, y + (big ? 12 : 8));
    if (u) {
      ctx.fillStyle = th.label;
      ctx.fillText("  " + u, tx + nw, y + (big ? 12 : 8));
    }

    const numSize = hero ? 156 : big ? 116 : h < 150 ? 64 : 82;
    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = valCol;
    ctx.font = fontNum(numSize);
    if (state.glow && !th.day) { ctx.shadowColor = valCol; ctx.shadowBlur = 18; }
    ctx.fillText(fmtVal(pid, v), x + w / 2, y + h * (state.scaleBars ? (big ? 0.50 : 0.49) : 0.56));
    ctx.restore();

    if (!state.scaleBars) return;

    const barY = y + h - (big ? 28 : 20);
    const pkStr = fmtVal(pid, pk);
    ctx.font = fontUI(500, peakNumSize);
    const pkNumW = Math.max(big ? 74 : 56, ctx.measureText(pkStr).width + 4);
    ctx.font = fontUI(500, peakWordSize);
    const pkWordW = ctx.measureText("max").width + 8;

    const barX = x + pad;
    const barW = Math.max(54, w - 2 * pad - pkNumW - pkWordW - 14);
    ctx.fillStyle = mixHex(th.line, th.bg, 0.35);
    roundRect(barX, barY, barW, 6, 3);
    ctx.fill();

    const frac = Math.max(0, Math.min(1, (v - pid.min) / (pid.max - pid.min)));
    ctx.fillStyle = lvl > 0 ? valCol : th.accent;
    roundRect(barX, barY, Math.max(6, barW * frac), 6, 3);
    ctx.fill();

    const pFrac = Math.max(0, Math.min(1, (pk - pid.min) / (pid.max - pid.min)));
    ctx.fillStyle = th.value;
    roundRect(barX + barW * pFrac - 2, barY - 4, 4, 14, 2);
    ctx.fill();

    if (pidKey === "boost" && state.boostTargetOn) {
      const spFrac = Math.max(0, Math.min(1, (state.val.boostTarget - pid.min) / (pid.max - pid.min)));
      const mx = barX + barW * spFrac;
      ctx.fillStyle = th.value;
      ctx.beginPath(); ctx.moveTo(mx - 7.5, barY - 14); ctx.lineTo(mx + 7.5, barY - 14); ctx.lineTo(mx, barY - 2); ctx.closePath(); ctx.fill();
    }

    ctx.textBaseline = "middle";
    ctx.textAlign = "right";
    ctx.fillStyle = th.value;
    ctx.font = fontUI(500, peakNumSize);
    ctx.fillText(pkStr, x + w - pad, barY + 2);
    ctx.fillStyle = th.label;
    ctx.font = fontUI(500, peakWordSize);
    ctx.fillText(pid.peakMode, x + w - pad - pkNumW, barY + 3);
  }

  function drawQuad(th) {
    const gap = 12, cw = (AREA_W - gap) / 2, ch = (AREA_H - gap) / 2;
    drawGaugeCell(AREA_X, AREA_Y, cw, ch, state.gauges[0], th, { slot: 0 });
    drawGaugeCell(AREA_X + cw + gap, AREA_Y, cw, ch, state.gauges[1], th, { slot: 1 });
    drawGaugeCell(AREA_X, AREA_Y + ch + gap, cw, ch, state.gauges[2], th, { slot: 2 });
    drawGaugeCell(AREA_X + cw + gap, AREA_Y + ch + gap, cw, ch, state.gauges[3], th, { slot: 3 });
  }
  function drawFocus(th) {
    const gap = 12, between = 6, bw = 456, sw = AREA_W - gap - bw, sh = (AREA_H - 2 * between) / 3;
    const rx = AREA_X + bw + gap;
    drawGaugeCell(AREA_X, AREA_Y, bw, AREA_H, state.gauges[0], th, { slot: 0, hero: true });
    for (let g = 1; g < 4; g++) drawGaugeCell(rx, AREA_Y + (g - 1) * (sh + between), sw, sh, state.gauges[g], th, { slot: g });
  }
  function drawGrid(th) {
    const gap = 10, cw = (AREA_W - gap * 2) / 3, ch = (AREA_H - gap) / 2;
    for (let i = 0; i < 6; i++) drawGaugeCell(AREA_X + (i % 3) * (cw + gap), AREA_Y + Math.floor(i / 3) * (ch + gap), cw, ch, state.gauges[i], th, { slot: i });
  }
  function drawCustom(th) {
    const gap = 10, cw = (AREA_W - gap * 2) / 3, hh = (AREA_H - gap) / 2;
    drawGaugeCell(AREA_X, AREA_Y, cw, hh, state.gauges[0], th, { slot: 0 });
    drawGaugeCell(AREA_X, AREA_Y + hh + gap, cw, hh, state.gauges[1], th, { slot: 1 });
    drawGaugeCell(AREA_X + cw + gap, AREA_Y, cw, AREA_H, state.gauges[2], th, { slot: 2 });
    drawGaugeCell(AREA_X + (cw + gap) * 2, AREA_Y, cw, hh, state.gauges[3], th, { slot: 3 });
    drawGaugeCell(AREA_X + (cw + gap) * 2, AREA_Y + hh + gap, cw, hh, state.gauges[4], th, { slot: 4 });
  }

  function drawActionBar(th, now) {
    if (!state.actionBarOpen) return;
    const bh = 100, by = H - bh - 10;
    ctx.fillStyle = th.day ? "#E4E7EE" : "#1D202C";
    roundRect(AREA_X, by, AREA_W, bh, 26);
    ctx.fill();
    ctx.strokeStyle = th.line;
    ctx.lineWidth = 1.2;
    ctx.stroke();

    const items = [
      { label: state.recording ? `Stop ${Math.floor((now - state.recStart) / 60000)}:${String(Math.floor(((now - state.recStart) / 1000) % 60)).padStart(2, "0")}` : "Record", action: "bar-rec", isRec: true },
      { label: "Next layout", action: "bar-layout", icon: "⊞" },
      { label: "Clear max", action: "bar-clear", icon: "↻" },
      { label: "Next theme", action: "bar-theme", icon: "◐" },
    ];
    const iw = AREA_W / 4;
    items.forEach((it, i) => {
      const ix = AREA_X + i * iw;
      state.hitBoxes.push({ x: ix, y: by, w: iw, h: bh, action: it.action });
      if (it.isRec) {
        ctx.fillStyle = th.bad;
        if (state.recording) { roundRect(ix + iw / 2 - 11, by + 20, 22, 22, 5); ctx.fill(); }
        else { ctx.beginPath(); ctx.arc(ix + iw / 2, by + 31, 12, 0, Math.PI * 2); ctx.fill(); }
      } else {
        ctx.fillStyle = th.value;
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.font = fontUI(600, 26);
        ctx.fillText(it.icon, ix + iw / 2, by + 31);
      }
      ctx.fillStyle = th.value;
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.font = fontUI(600, 20);
      ctx.fillText(it.label, ix + iw / 2, by + 72);
    });
  }

  function drawPullCardOverlay(th, now) {
    if (!state.pullCard) return;
    if (now > state.pullCard.until) { state.pullCard = null; return; }
    const pc = state.pullCard;
    state.hitBoxes = [{ x: 0, y: 0, w: W, h: H, action: "dismiss-pull" }];

    ctx.fillStyle = th.bg;
    ctx.fillRect(0, 0, W, H);
    ctx.textAlign = "center"; ctx.textBaseline = "top";
    ctx.fillStyle = th.value; ctx.font = fontUI(600, 34); ctx.fillText(pc.title, W / 2, 28);
    ctx.fillStyle = th.label; ctx.font = fontUI(500, 23); ctx.fillText(pc.subtitle, W / 2, 76);

    const iatDelta = state.imperial ? `+${pc.iatRise}` : `+${Math.round((pc.iatRise * 5) / 9)}`;
    const cols = [
      { k: "Wheels", v: `${pc.whp}`, u: "whp", col: th.value },
      { k: "Peak boost", v: fmtBoost(pc.peakBoost), u: boostUnit(), col: th.value },
      { k: "Knock", v: `${pc.worstKnock}`, u: `cyl ${pc.knockCyl}`, col: pc.worstKnock <= -2.5 ? th.bad : th.value },
      { k: "IAT", v: iatDelta, u: state.imperial ? "°F" : "°C", col: th.value },
    ];
    const cw = 768 / 4;
    cols.forEach((c, i) => {
      const cx = 16 + i * cw + cw / 2;
      ctx.fillStyle = th.label; ctx.font = fontUI(500, 22); ctx.fillText(c.k, cx, 146);
      ctx.fillStyle = c.col; ctx.font = fontNum(68); ctx.fillText(c.v, cx, 186);
      ctx.fillStyle = th.label; ctx.font = fontUI(500, 22); ctx.fillText(c.u, cx, 274);
    });

    const noteText = pc.level === "warn" ? "Boost under target" : "All clear";
    ctx.font = fontUI(500, 24);
    const tw = ctx.measureText(noteText).width;
    const fx = (W - tw - 24) / 2;
    ctx.fillStyle = pc.level === "warn" ? th.warn : th.good;
    ctx.beginPath(); ctx.arc(fx + 6, 356, 6, 0, Math.PI * 2); ctx.fill();
    ctx.textAlign = "left"; ctx.fillStyle = th.value; ctx.fillText(noteText, fx + 22, 342);

    ctx.textAlign = "center"; ctx.fillStyle = th.label; ctx.font = fontUI(500, 19); ctx.fillText("Tap to close", W / 2, 434);
  }

  function drawOverlays(th, now) {
    if (now < state.bootUntil) {
      const pct = 1 - (state.bootUntil - now) / 1150;
      ctx.fillStyle = th.bg; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = th.value; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.font = `600 54px "Barlow Semi Condensed", sans-serif`;
      ctx.fillText("P H A N T O M", W / 2, H / 2 - 20);
      ctx.fillStyle = th.line; roundRect(280, 270, 240, 4, 2); ctx.fill();
      ctx.fillStyle = th.accent; roundRect(280, 270, 240 * Math.min(1, pct * 1.15), 4, 2); ctx.fill();
      return true;
    }
    if (state.passthrough) {
      ctx.fillStyle = th.bg; ctx.fillRect(0, 0, W, H);
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillStyle = th.value; ctx.font = fontUI(700, 56); ctx.fillText(state.passthrough, W / 2, 185);
      ctx.font = fontUI(500, 30); ctx.fillText("is connected to your car", W / 2, 248);
      ctx.fillStyle = th.label; ctx.font = fontUI(500, 22);
      ctx.fillText(state.passthrough === "Simos Tools" ? "If prompted to update firmware, tap OK and skip it" : "Gauges return when it disconnects", W / 2, 320);
      return true;
    }
    if (state.mode === "off") {
      state.hitBoxes = [{ x: 0, y: 0, w: W, h: H, action: "wake-engine" }];
      ctx.fillStyle = th.bg; ctx.fillRect(0, 0, W, H);
      const d = new Date();
      const clock = `${d.getHours() % 12 || 12}:${String(d.getMinutes()).padStart(2, "0")}`;
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillStyle = th.value; ctx.font = fontNum(72); ctx.fillText(clock, W / 2, 68);
      ctx.fillStyle = th.label; ctx.font = fontUI(500, 23); ctx.fillText("This drive", W / 2, 134);

      const recap = ["boost", "oil", "ign", "coolant", "iat", "volt"];
      for (let i = 0; i < 6; i++) {
        const pid = PID_MAP[recap[i]];
        const cx = 152 + (i % 3) * 248, cy = 194 + Math.floor(i / 3) * 112;
        const pv = state.peaks[pid.key];
        ctx.fillStyle = th.label; ctx.font = fontUI(500, 21); ctx.fillText(`${pid.name} ${unitOf(pid)}`, cx, cy);
        ctx.fillStyle = levelColor(pidLevel(pid, pv), th); ctx.font = fontNum(50); ctx.fillText(fmtVal(pid, pv), cx, cy + 44);
      }
      ctx.fillStyle = th.label; ctx.font = fontUI(500, 21); ctx.fillText("Going to sleep in 3:00", W / 2, 438);
      return true;
    }
    const anyAlert = state.mode === "alert" || state.val.rpm > 5400 || state.pullCard;
    if (state.ghostMode && !anyAlert && now > state.ghostWakeUntil) {
      state.hitBoxes = [{ x: 0, y: 0, w: W, h: H, action: "wake-ghost" }];
      ctx.fillStyle = "#000000"; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "rgba(255,255,255,0.20)";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.font = fontUI(500, 17);
      ctx.fillText("Ghost mode — tap screen, rev near redline, or trigger an alert", W / 2, H / 2);
      return true;
    }
    return false;
  }

  function renderPhantom(now) {
    const th = activeTheme();
    state.hitBoxes = [];
    const br = Math.max(0.32, activeBrightness() / 100);
    canvas.style.filter = `brightness(${br.toFixed(2)})`;

    if (!drawOverlays(th, now)) {
      ctx.fillStyle = th.bg;
      ctx.fillRect(0, 0, W, H);
      drawShiftBar(th, now);

      if (state.layout === "cluster") drawCluster(th);
      else if (state.layout === "focus") drawFocus(th);
      else if (state.layout === "quad") drawQuad(th);
      else if (state.layout === "grid") drawGrid(th);
      else drawCustom(th);

      if (state.recording) {
        ctx.fillStyle = th.bad;
        ctx.fillRect(0, H - 5, W, 5);
      }
      if (state.mode === "alert" && state.alwaysWarn) {
        ctx.fillStyle = th.bad;
        roundRect(215, 38, 370, 34, 17);
        ctx.fill();
        ctx.fillStyle = "#FFFFFF";
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.font = fontUI(700, 16);
        const oilDisp = `${fmtVal(PID_MAP.oil, state.val.oil)}${unitOf(PID_MAP.oil)}`;
        ctx.fillText(`Knock -3.4° cyl 2 · Oil ${oilDisp}`, W / 2, 55);
      }
      drawActionBar(th, now);
      if (state.toast && now <= state.toast.until && !state.pullCard) {
        ctx.font = fontUI(600, 16);
        const tw = Math.min(360, Math.max(180, ctx.measureText(state.toast.text).width + 40));
        const tx = (W - tw) / 2, ty = 40;
        ctx.fillStyle = th.day ? "#FFFFFF" : "#1D202C";
        roundRect(tx, ty, tw, 34, 17);
        ctx.fill();
        ctx.strokeStyle = th.accent; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.fillStyle = th.value; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText(state.toast.text, W / 2, ty + 17);
      }
      drawPullCardOverlay(th, now);
    }
  }

  canvas.addEventListener("click", (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * W;
    const y = ((e.clientY - rect.top) / rect.height) * H;
    for (let i = state.hitBoxes.length - 1; i >= 0; i--) {
      const b = state.hitBoxes[i];
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
        if (b.action === "dismiss-pull") { state.pullCard = null; return; }
        if (b.action === "wake-ghost") { wakeGhost(6000); return; }
        if (b.action === "wake-engine") { setDriveMode("cruise"); return; }
        if (b.action === "bar-rec") { toggleRecording(); state.actionBarOpen = false; return; }
        if (b.action === "bar-clear") { resetPeaks(); state.actionBarOpen = false; return; }
        if (b.action === "bar-layout") {
          const order = ["cluster", "quad", "focus", "grid", "custom"];
          state.layout = order[(order.indexOf(state.layout) + 1) % order.length];
          state.actionBarUntil = performance.now() + 5000;
          syncUI();
          return;
        }
        if (b.action === "bar-theme") {
          const list = state.previewNight ? THEMES.filter((t) => !t.day) : THEMES.filter((t) => t.day);
          const curId = state.previewNight ? state.nightThemeId : state.dayThemeId;
          const next = list[(list.findIndex((t) => t.id === curId) + 1) % list.length];
          if (state.previewNight) state.nightThemeId = next.id;
          else state.dayThemeId = next.id;
          state.actionBarUntil = performance.now() + 5000;
          syncUI();
          return;
        }
        if (b.action === "tap-screen") {
          state.actionBarOpen = !state.actionBarOpen;
          state.actionBarUntil = performance.now() + 5500;
          return;
        }
      }
    }
  });

  function resetPeaks() {
    for (const p of PIDS) state.peaks[p.key] = state.val[p.key];
    showToast("Max values cleared");
  }
  function cycleGaugeSlot(slot) {
    const cur = state.gauges[slot];
    const idx = PIDS.findIndex((p) => p.key === cur);
    state.gauges[slot] = PIDS[(idx + 1) % PIDS.length].key;
    showToast(`Gauge ${slot + 1}: ${PID_MAP[state.gauges[slot]].name}`);
    syncUI();
  }
  function toggleRecording() {
    state.recording = !state.recording;
    if (state.recording) {
      state.recStart = performance.now();
      state.recSamples = [];
      showToast("Recording");
    } else {
      showToast("Log saved");
    }
    syncUI();
  }
  function setDriveMode(mode) {
    state.passthrough = null;
    state.pullCard = null;
    state.actionBarOpen = false;
    state.mode = mode;
    if (mode === "idle") state.throttle = 0.0;
    else if (mode === "cruise") state.throttle = 0.56;
    else if (mode === "pull") {
      state.pullT = 0; state.throttle = 1.0;
      if (!state.recording) { state.recording = true; state.recStart = performance.now(); state.recSamples = []; }
    } else if (mode === "cold") { state.throttle = 0.58; showToast("Cold engine redline active"); }
    else if (mode === "alert") state.throttle = 0.86;
    else if (mode === "off") { state.throttle = 0.0; state.recording = false; }
    const tSlider = document.getElementById("throttle-slider");
    if (tSlider) tSlider.value = Math.round(state.throttle * 100);
    syncUI();
  }

  // ---- Authentic PhantomLOG v2 Android App Renderer ----
  const phoneBody = document.getElementById("phone-body");
  const phoneActionBar = document.getElementById("phone-actionbar");
  const GEAR_SVG = `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`;
  const SHARE_SVG = `<svg viewBox="0 0 24 24"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>`;

  function dashSwatchHtml(t) {
    return `<span class="pl-dash-swatch" style="background:${t.bg};border-color:${t.day ? "rgba(0,0,0,0.18)" : "rgba(255,255,255,0.18)"};">
      <span class="bar" style="background:${t.value};"></span>
      <span class="dot" style="background:${t.accent};"></span>
    </span>`;
  }

  function renderPullCurveSvg(curve, peakBoostPsi) {
    const pts = curve.map((v, i) => ({
      x: 4 + (i / (curve.length - 1)) * 272,
      y: 70 - (Math.max(0, Math.min(27, v)) / 27) * 48,
      v,
    }));
    const linePts = pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
    const areaPts = `4,72 ${linePts} 276,72`;
    let peakPt = pts[0];
    for (const p of pts) if (p.v > peakPt.v) peakPt = p;
    return `<svg class="pl-pull-curve" viewBox="0 0 280 88">
      <defs>
        <linearGradient id="plBoostGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#cf8a5c" stop-opacity="0.30"/>
          <stop offset="100%" stop-color="#cf8a5c" stop-opacity="0.02"/>
        </linearGradient>
      </defs>
      <text x="${peakPt.x.toFixed(1)}" y="${Math.max(12, peakPt.y - 9).toFixed(1)}" text-anchor="middle" fill="#f3f2f4" font-size="10.5" font-weight="700" font-family="Inter, sans-serif">${fmtBoost(peakBoostPsi)} ${boostUnit()}</text>
      <polygon points="${areaPts}" fill="url(#plBoostGrad)"/>
      <polyline points="${linePts}" fill="none" stroke="#cf8a5c" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="${peakPt.x.toFixed(1)}" cy="${peakPt.y.toFixed(1)}" r="3.6" fill="#f3f2f4" stroke="#cf8a5c" stroke-width="1.5"/>
      <text x="4" y="85" fill="#7d8194" font-size="9.5" font-family="Inter, sans-serif">2,900 rpm</text>
      <text x="276" y="85" text-anchor="end" fill="#7d8194" font-size="9.5" font-family="Inter, sans-serif">6,450 rpm</text>
    </svg>`;
  }

  function layoutIconSvg(id) {
    if (id === "quad") return `<svg class="pl-layout-svg" viewBox="0 0 30 19"><rect x="1" y="1" width="13" height="7.5" rx="1.8" fill="currentColor"/><rect x="16" y="1" width="13" height="7.5" rx="1.8" fill="currentColor"/><rect x="1" y="10.5" width="13" height="7.5" rx="1.8" fill="currentColor"/><rect x="16" y="10.5" width="13" height="7.5" rx="1.8" fill="currentColor"/></svg>`;
    if (id === "focus") return `<svg class="pl-layout-svg" viewBox="0 0 30 19"><rect x="1" y="1" width="17" height="17" rx="2" fill="currentColor"/><rect x="20" y="1" width="9" height="4.6" rx="1.2" fill="currentColor"/><rect x="20" y="7.2" width="9" height="4.6" rx="1.2" fill="currentColor"/><rect x="20" y="13.4" width="9" height="4.6" rx="1.2" fill="currentColor"/></svg>`;
    if (id === "grid") return `<svg class="pl-layout-svg" viewBox="0 0 30 19"><rect x="1" y="1" width="8" height="7.5" rx="1.5" fill="currentColor"/><rect x="11" y="1" width="8" height="7.5" rx="1.5" fill="currentColor"/><rect x="21" y="1" width="8" height="7.5" rx="1.5" fill="currentColor"/><rect x="1" y="10.5" width="8" height="7.5" rx="1.5" fill="currentColor"/><rect x="11" y="10.5" width="8" height="7.5" rx="1.5" fill="currentColor"/><rect x="21" y="10.5" width="8" height="7.5" rx="1.5" fill="currentColor"/></svg>`;
    if (id === "cluster") return `<svg class="pl-layout-svg" viewBox="0 0 30 19"><circle cx="7" cy="10" r="5" fill="currentColor" opacity=".82"/><circle cx="23" cy="10" r="5" fill="currentColor" opacity=".82"/><circle cx="15" cy="9.5" r="7.5" fill="currentColor"/></svg>`;
    return `<svg class="pl-layout-svg" viewBox="0 0 30 19"><rect x="1" y="1" width="8" height="7.5" rx="1.5" fill="currentColor"/><rect x="1" y="10.5" width="8" height="7.5" rx="1.5" fill="currentColor"/><rect x="11" y="1" width="8" height="17" rx="1.5" fill="currentColor"/><rect x="21" y="1" width="8" height="7.5" rx="1.5" fill="currentColor"/><rect x="21" y="10.5" width="8" height="7.5" rx="1.5" fill="currentColor"/></svg>`;
  }

  function renderUnitPreviewCard() {
    const names = state.gauges.map((k) => PID_MAP[k].name);
    if (state.layout === "cluster") {
      return `<div class="pl-cluster-preview">
        <button class="pl-cluster-circle left" data-act="cycle-slot" data-slot="1">${names[1]}</button>
        <button class="pl-cluster-circle right" data-act="cycle-slot" data-slot="2">${names[2]}</button>
        <button class="pl-cluster-circle center" data-act="cycle-slot" data-slot="0">${names[0]}</button>
        ${
          state.bottomRow
            ? `<div class="pl-cluster-row">
                <button class="pl-cluster-pill" data-act="cycle-slot" data-slot="3">${names[3]}</button>
                <button class="pl-cluster-pill" data-act="cycle-slot" data-slot="4">${names[4]}</button>
                <button class="pl-cluster-pill" data-act="cycle-slot" data-slot="5">${names[5]}</button>
              </div>`
            : ""
        }
      </div>`;
    }
    if (state.layout === "quad") {
      return `<div class="pl-unit-preview" style="grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;">
        ${[0, 1, 2, 3].map((i) => `<button class="pl-unit-box" data-act="cycle-slot" data-slot="${i}">${names[i]}</button>`).join("")}
      </div>`;
    }
    if (state.layout === "focus") {
      return `<div class="pl-unit-preview" style="grid-template-columns:1.55fr 1fr;grid-template-rows:repeat(3,1fr);">
        <button class="pl-unit-box" style="grid-row:1 / span 3;" data-act="cycle-slot" data-slot="0">${names[0]}</button>
        <button class="pl-unit-box" data-act="cycle-slot" data-slot="1">${names[1]}</button>
        <button class="pl-unit-box" data-act="cycle-slot" data-slot="2">${names[2]}</button>
        <button class="pl-unit-box" data-act="cycle-slot" data-slot="3">${names[3]}</button>
      </div>`;
    }
    if (state.layout === "grid") {
      return `<div class="pl-unit-preview" style="grid-template-columns:repeat(3,1fr);grid-template-rows:1fr 1fr;">
        ${[0, 1, 2, 3, 4, 5].map((i) => `<button class="pl-unit-box" data-act="cycle-slot" data-slot="${i}">${names[i]}</button>`).join("")}
      </div>`;
    }
    return `<div class="pl-unit-preview" style="grid-template-columns:1fr 1.1fr 1fr;grid-template-rows:1fr 1fr;">
      <button class="pl-unit-box" data-act="cycle-slot" data-slot="0">${names[0]}</button>
      <button class="pl-unit-box" style="grid-column:2;grid-row:1 / span 2;" data-act="cycle-slot" data-slot="2">${names[2]}</button>
      <button class="pl-unit-box" data-act="cycle-slot" data-slot="3">${names[3]}</button>
      <button class="pl-unit-box" data-act="cycle-slot" data-slot="1">${names[1]}</button>
      <button class="pl-unit-box" data-act="cycle-slot" data-slot="4">${names[4]}</button>
    </div>`;
  }

  function renderPhone() {
    const th = activeTheme();
    const dayT = themeById(state.dayThemeId);
    const nightT = themeById(state.nightThemeId);

    const showCarBar = state.phoneTab === "car" && !state.phoneSub && !state.passthrough;
    phoneActionBar.classList.toggle("is-hidden", !showCarBar);
    if (showCarBar) {
      phoneActionBar.innerHTML = `
        <button class="pl-act-gauges" type="button" data-act="goto-phantom">⏱ Gauges</button>
        <button class="pl-act-rec ${state.recording ? "is-rec" : ""}" type="button" data-act="toggle-rec">
          ${state.recording ? "■ Stop" : "● Record"}
        </button>`;
    }

    // ---- Settings Page (matches newly grouped settings_page.dart!) ----
    if (state.phoneSub === "settings") {
      phoneBody.innerHTML = `
        <div class="pl-header"><button class="pl-back" data-act="back">← Settings</button></div>

        <div class="pl-sec-head" style="margin-top:4px;"><span class="pl-sec">Appearance &amp; units</span></div>
        <div class="pl-group">
          <div class="pl-tile" style="cursor:default;">
            <div><div class="pl-tile-title">App theme</div><div class="pl-tile-sub">Matches Phantom</div></div>
          </div>
          <div style="padding:11px 14px 13px;">
            <div class="pl-tile-sub" style="margin-bottom:8px;">Units (updates Phantom live)</div>
            <div class="pl-seg cols-2">
              <button class="${state.imperial ? "is-active" : ""}" data-act="set-units" data-val="imp">Imperial (psi · °F)</button>
              <button class="${!state.imperial ? "is-active" : ""}" data-act="set-units" data-val="met">Metric (bar · °C)</button>
            </div>
          </div>
        </div>

        <div class="pl-sec-head"><span class="pl-sec">Connection</span></div>
        <div class="pl-group">
          <div class="pl-tile" style="cursor:default;">
            <div><div class="pl-tile-title">Connect automatically</div><div class="pl-tile-sub">Connects when you get in the car</div></div>
            <button class="pl-switch ${state.autoConnect ? "is-on" : ""}" data-act="toggle" data-key="autoConnect"></button>
          </div>
          <div class="pl-tile" style="cursor:default;">
            <div><div class="pl-tile-title">Release for another device</div><div class="pl-tile-sub">Disconnects until you tap Connect</div></div>
            <button class="pl-switch ${state.passthrough ? "is-on" : ""}" data-act="toggle-release"></button>
          </div>
        </div>

        <div class="pl-sec-head"><span class="pl-sec">Recording</span></div>
        <div class="pl-group">
          <div style="padding:11px 14px 13px;border-bottom:1px solid rgba(255,255,255,0.06);">
            <div class="pl-seg cols-3">
              ${[["manual", "Manual"], ["pulls", "On pulls"], ["every", "Every drive"]].map(([k, l]) => `<button class="${state.recordMode === k ? "is-active" : ""}" data-act="set-recmode" data-val="${k}">${l}</button>`).join("")}
            </div>
            <div class="pl-tile-sub" style="margin-top:7px;">
              ${state.recordMode === "manual" ? "Start and stop recording manually from Phantom or this app." : state.recordMode === "pulls" ? "Automatically saves each pull with a few seconds of lead-in." : "Logs every drive from engine start to shutoff."}
            </div>
          </div>
          <div class="pl-tile" style="cursor:default;">
            <div><div class="pl-tile-title">Save GPS route</div><div class="pl-tile-sub">Stored only on your phone</div></div>
            <button class="pl-switch ${state.saveRoute ? "is-on" : ""}" data-act="toggle" data-key="saveRoute"></button>
          </div>
        </div>

        <div class="pl-sec-head"><span class="pl-sec">Car</span></div>
        <div class="pl-group">
          <div style="padding:11px 14px 13px;border-bottom:1px solid rgba(255,255,255,0.06);">
            <div class="pl-tile-sub" style="margin-bottom:7px;">Turbo</div>
            <div class="pl-seg cols-3">
              ${[["auto", "Auto"], ["is20", "IS20"], ["is38", "IS38"]].map(([k, l]) => `<button class="${state.turbo === k ? "is-active" : ""}" data-act="set-turbo" data-val="${k}">${l}</button>`).join("")}
            </div>
          </div>
          <div class="pl-tile" style="cursor:default;">
            <div><div class="pl-tile-title">Vehicle specs</div><div class="pl-tile-sub">${state.imperial ? "3,400 lb" : "1,540 kg"} · 13% drivetrain loss</div></div>
          </div>
          <div class="pl-tile" style="cursor:default;">
            <div><div class="pl-tile-title">Gauge warning limits</div><div class="pl-tile-sub">Standard · Tap any gauge on the Phantom tab to edit</div></div>
          </div>
        </div>

        <div class="pl-sec-head"><span class="pl-sec">Help and about</span></div>
        <div class="pl-group">
          <div class="pl-tile" style="cursor:default;">
            <div><div class="pl-tile-title">Export diagnostic logs</div><div class="pl-tile-sub">Share diagnostic logs in one file</div></div>
          </div>
          <div style="padding:11px 14px 13px;border-bottom:1px solid rgba(255,255,255,0.06);">
            <div class="pl-tile-title" style="margin-bottom:4px;">Automatic crash reports</div>
            <div class="pl-tile-sub" style="margin-bottom:8px;">Asks before sending anything. No name, VIN, or drive logs.</div>
            <div class="pl-seg cols-3">
              ${[["ask", "Ask"], ["always", "Always"], ["never", "Never"]].map(([k, l]) => `<button class="${state.crashReports === k ? "is-active" : ""}" data-act="set-crash" data-val="${k}">${l}</button>`).join("")}
            </div>
          </div>
          <div class="pl-tile" style="cursor:default;">
            <div class="pl-tile-title">PhantomLOG</div><span class="pl-tile-val">2.0.0</span>
          </div>
        </div>`;
      return;
    }

    // ---- Theme and brightness (matches phantom_theme_and_brightness.png + Night schedule!) ----
    if (state.phoneSub === "theme") {
      phoneBody.innerHTML = `
        <div class="pl-header"><button class="pl-back" data-act="back">← Theme and brightness</button></div>

        <div class="pl-sec-head" style="margin-top:4px;"><span class="pl-sec">Theme</span></div>
        <div class="pl-group">
          <div class="pl-tile" style="cursor:default;">
            <div class="pl-tile-title">Change theme at night</div>
            <button class="pl-switch ${state.autoTheme ? "is-on" : ""}" data-act="toggle" data-key="autoTheme"></button>
          </div>
          ${
            state.autoTheme
              ? `<button class="pl-tile" data-act="open-sub" data-sub="pick_day">
                   <div class="pl-tile-left">${dashSwatchHtml(dayT)}<div class="pl-tile-title">Day theme</div></div>
                   <span class="pl-tile-val">${dayT.name} <span class="pl-chev">›</span></span>
                 </button>
                 <button class="pl-tile" data-act="open-sub" data-sub="pick_night">
                   <div class="pl-tile-left">${dashSwatchHtml(nightT)}<div class="pl-tile-title">Night theme</div></div>
                   <span class="pl-tile-val">${nightT.name} <span class="pl-chev">›</span></span>
                 </button>`
              : `<button class="pl-tile" data-act="open-sub" data-sub="pick_night">
                   <div class="pl-tile-left">${dashSwatchHtml(nightT)}<div class="pl-tile-title">Theme</div></div>
                   <span class="pl-tile-val">${nightT.name} <span class="pl-chev">›</span></span>
                 </button>`
          }
          <button class="pl-tile" data-act="open-sub" data-sub="custom_theme">
            <div class="pl-tile-left">${dashSwatchHtml(themeById("CUSTOM"))}<div class="pl-tile-title">Custom theme</div></div>
            <span class="pl-chev">›</span>
          </button>
          <div class="pl-tile" style="cursor:default;">
            <div class="pl-tile-title">Shift lights match theme</div>
            <button class="pl-switch ${state.themeShift ? "is-on" : ""}" data-act="toggle" data-key="themeShift"></button>
          </div>
        </div>

        <div class="pl-sec-head"><span class="pl-sec">Brightness</span></div>
        <div class="pl-group">
          <div class="pl-slider-row">
            <span class="lbl">Day</span>
            <input type="range" min="25" max="100" value="${state.dayBrightness}" data-bright="day">
            <span class="pct mono">${state.dayBrightness}%</span>
          </div>
          <div class="pl-slider-row">
            <span class="lbl">Night</span>
            <input type="range" min="25" max="100" value="${state.nightBrightness}" data-bright="night">
            <span class="pct mono">${state.nightBrightness}%</span>
          </div>
        </div>

        <div class="pl-sec-head"><span class="pl-sec">Night schedule</span></div>
        <div class="pl-group">
          <div class="pl-tile" style="cursor:default;">
            <div class="pl-tile-title">Preview mode</div>
            <div class="pl-seg cols-2" style="width:124px;">
              <button class="${!state.previewNight ? "is-active" : ""}" data-act="set-dn" data-val="day">Day</button>
              <button class="${state.previewNight ? "is-active" : ""}" data-act="set-dn" data-val="night">Night</button>
            </div>
          </div>
          <div class="pl-tile" style="cursor:default;"><div class="pl-tile-title">Night starts</div><span class="pl-tile-val">7 PM</span></div>
          <div class="pl-tile" style="cursor:default;"><div class="pl-tile-title">Night ends</div><span class="pl-tile-val">7 AM</span></div>
        </div>`;
      return;
    }

    if (state.phoneSub === "pick_day" || state.phoneSub === "pick_night") {
      const isDay = state.phoneSub === "pick_day";
      const list = state.autoTheme ? THEMES.filter((t) => t.day === isDay) : THEMES;
      const curId = isDay ? state.dayThemeId : state.nightThemeId;
      phoneBody.innerHTML = `
        <div class="pl-header"><button class="pl-back" data-act="open-sub" data-sub="theme">← ${isDay ? "Day theme" : "Night theme"}</button></div>
        <div class="pl-group">
          ${[...list, themeById("CUSTOM")]
            .map(
              (t) => `
            <button class="pl-tile" data-act="${isDay ? "set-day-theme" : "set-night-theme"}" data-val="${t.id}">
              <div class="pl-tile-left">${dashSwatchHtml(t)}<div class="pl-tile-title">${t.name}</div></div>
              <span style="color:#cf8a5c;font-weight:800;">${curId === t.id ? "✓" : ""}</span>
            </button>`
            )
            .join("")}
        </div>`;
      return;
    }

    if (state.phoneSub === "custom_theme") {
      phoneBody.innerHTML = `
        <div class="pl-header"><button class="pl-back" data-act="open-sub" data-sub="theme">← Custom theme</button></div>
        <div class="pl-group">
          <div class="pl-tile" style="cursor:default;">
            <div class="pl-tile-title">Use for day theme</div>
            <button class="pl-switch ${state.dayThemeId === "CUSTOM" ? "is-on" : ""}" data-act="toggle-custom" data-slot="day"></button>
          </div>
          <div class="pl-tile" style="cursor:default;">
            <div class="pl-tile-title">Use for night theme</div>
            <button class="pl-switch ${state.nightThemeId === "CUSTOM" ? "is-on" : ""}" data-act="toggle-custom" data-slot="night"></button>
          </div>
        </div>
        <div class="pl-sec-head"><span class="pl-sec">Gauges</span></div>
        <div class="pl-group">
          <label class="pl-tile">
            <div><div class="pl-tile-title">Numbers</div><div class="pl-tile-sub">The readings</div></div>
            <input class="pl-color-circle" type="color" data-color="value" value="${state.customColors.value}">
          </label>
          <label class="pl-tile">
            <div><div class="pl-tile-title">Needles &amp; Gauge bar</div><div class="pl-tile-sub">Active color on dials and bars</div></div>
            <input class="pl-color-circle" type="color" data-color="accent" value="${state.customColors.accent}">
          </label>
          <label class="pl-tile">
            <div><div class="pl-tile-title">Background</div><div class="pl-tile-sub">Behind everything on screen</div></div>
            <input class="pl-color-circle" type="color" data-color="bg" value="${state.customColors.bg}">
          </label>
        </div>
        <div class="pl-tile-sub" style="padding:0 4px;">In PhantomLOG v2, you can color every screen element independently—shift lights, bars, tracks, cards, alerts, and menus—plus upload a background image.</div>`;
      return;
    }

    // ---- Gauge style (adapts dynamically to Cluster vs Quad/Focus/Grid/Custom!) ----
    if (state.phoneSub === "style") {
      const isCluster = state.layout === "cluster";
      phoneBody.innerHTML = `
        <div class="pl-header"><button class="pl-back" data-act="back">← Gauge style</button></div>
        ${
          isCluster
            ? `
        <div class="pl-sec-head" style="margin-top:4px;"><span class="pl-sec">Dials</span></div>
        <div class="pl-group">
          <div style="padding:10px 14px;border-bottom:1px solid rgba(255,255,255,0.06);">
            <div class="pl-tile-sub" style="margin-bottom:7px;">Needle</div>
            <div class="pl-seg cols-4">
              ${["classic", "slim", "bold", "tip"].map((n) => `<button class="${state.needle === n ? "is-active" : ""}" data-act="set-needle" data-val="${n}">${n[0].toUpperCase() + n.slice(1)}</button>`).join("")}
            </div>
          </div>
          <div style="padding:10px 14px;border-bottom:1px solid rgba(255,255,255,0.06);">
            <div class="pl-tile-sub" style="margin-bottom:7px;">Scale</div>
            <div class="pl-seg cols-4">
              ${["dashes", "dots", "line", "fill"].map((sc) => `<button class="${state.dialScale === sc ? "is-active" : ""}" data-act="set-dialscale" data-val="${sc}">${sc[0].toUpperCase() + sc.slice(1)}</button>`).join("")}
            </div>
          </div>
          <div class="pl-tile" style="cursor:default;">
            <div class="pl-tile-title">Needles on the side gauges</div>
            <button class="pl-switch ${state.sideNeedles ? "is-on" : ""}" data-act="toggle" data-key="sideNeedles"></button>
          </div>
          <div class="pl-tile" style="cursor:default;">
            <div class="pl-tile-title">Three gauges along the bottom</div>
            <button class="pl-switch ${state.bottomRow ? "is-on" : ""}" data-act="toggle" data-key="bottomRow"></button>
          </div>
        </div>`
            : `
        <div class="pl-sec-head" style="margin-top:4px;"><span class="pl-sec">Gauges</span></div>
        <div class="pl-group">
          <div style="padding:10px 14px;border-bottom:1px solid rgba(255,255,255,0.06);">
            <div class="pl-tile-sub" style="margin-bottom:7px;">Gauge backgrounds</div>
            <div class="pl-seg cols-3">
              ${["open", "cards", "lines"].map((s) => `<button class="${state.style === s ? "is-active" : ""}" data-act="set-style" data-val="${s}">${s[0].toUpperCase() + s.slice(1)}</button>`).join("")}
            </div>
          </div>
          ${
            state.style === "cards"
              ? `<div style="padding:10px 14px;border-bottom:1px solid rgba(255,255,255,0.06);">
                   <div class="pl-tile-sub" style="margin-bottom:7px;">Card border</div>
                   <div class="pl-seg cols-3">
                     ${["thin", "glow", "none"].map((b) => `<button class="${state.cardBorder === b ? "is-active" : ""}" data-act="set-border" data-val="${b}">${b[0].toUpperCase() + b.slice(1)}</button>`).join("")}
                   </div>
                 </div>`
              : ""
          }
          <div class="pl-tile" style="cursor:default;">
            <div class="pl-tile-title">Highest value bars</div>
            <button class="pl-switch ${state.scaleBars ? "is-on" : ""}" data-act="toggle" data-key="scaleBars"></button>
          </div>
        </div>`
        }
        <div class="pl-sec-head"><span class="pl-sec">Numbers</span></div>
        <div class="pl-group">
          <div style="padding:10px 14px;border-bottom:1px solid rgba(255,255,255,0.06);">
            <div class="pl-tile-sub" style="margin-bottom:7px;">Font</div>
            <div class="pl-seg cols-3">
              ${["clean", "bold", "mono"].map((f) => `<button class="${state.font === f ? "is-active" : ""}" data-act="set-font" data-val="${f}">${f[0].toUpperCase() + f.slice(1)}</button>`).join("")}
            </div>
          </div>
          <div class="pl-tile" style="cursor:default;">
            <div class="pl-tile-title">Glow</div>
            <button class="pl-switch ${state.glow ? "is-on" : ""}" data-act="toggle" data-key="glow"></button>
          </div>
        </div>`;
      return;
    }

    if (state.phoneSub === "startup") {
      phoneBody.innerHTML = `
        <div class="pl-header"><button class="pl-back" data-act="back">← Startup</button></div>
        <div class="pl-group">
          <button class="pl-tile" data-act="boot-preview">
            <div class="pl-tile-left">
              <span class="pl-tile-ico" style="color:#cf8a5c;">▶</span>
              <div><div class="pl-tile-title">Preview startup on Phantom</div><div class="pl-tile-sub">Runs boot logo + needle sweep</div></div>
            </div>
          </button>
          <div class="pl-tile" style="cursor:default;">
            <div class="pl-tile-title">Gauge sweep at startup</div>
            <button class="pl-switch ${state.bootSweep ? "is-on" : ""}" data-act="toggle" data-key="bootSweep"></button>
          </div>
        </div>
        <div class="pl-tile-sub" style="padding:0 4px;">Replaces the Phantom logo when the unit powers on. Upload any 800×480 image over Bluetooth in the app.</div>`;
      return;
    }

    if (state.phoneSub === "driving") {
      phoneBody.innerHTML = `
        <div class="pl-header"><button class="pl-back" data-act="back">← Driving</button></div>
        <div class="pl-group">
          <div class="pl-tile" style="cursor:default;">
            <div><div class="pl-tile-title">Ghost mode</div><div class="pl-tile-sub">Screen stays dark. Lights up on a tap, near redline or on a warning.</div></div>
            <button class="pl-switch ${state.ghostMode ? "is-on" : ""}" data-act="toggle" data-key="ghostMode"></button>
          </div>
          <div class="pl-tile" style="cursor:default;">
            <div><div class="pl-tile-title">Always warn me</div><div class="pl-tile-sub">Knock, coolant and oil, even without a gauge for them.</div></div>
            <button class="pl-switch ${state.alwaysWarn ? "is-on" : ""}" data-act="toggle" data-key="alwaysWarn"></button>
          </div>
          <div class="pl-tile" style="cursor:default;">
            <div><div class="pl-tile-title">Cold engine redline</div><div class="pl-tile-sub">Shift lights come on sooner until the oil is warm.</div></div>
            <button class="pl-switch ${state.coldRedline ? "is-on" : ""}" data-act="toggle" data-key="coldRedline"></button>
          </div>
          <div class="pl-tile" style="cursor:default;">
            <div><div class="pl-tile-title">Show boost target</div><div class="pl-tile-sub">Shows a target marker on the Boost gauge.</div></div>
            <button class="pl-switch ${state.boostTargetOn ? "is-on" : ""}" data-act="toggle" data-key="boostTargetOn"></button>
          </div>
          <div class="pl-tile" style="cursor:default;">
            <div><div class="pl-tile-title">Show pull results</div><div class="pl-tile-sub">Shows a pull summary on Phantom right after a pull and again when stopped.</div></div>
            <button class="pl-switch ${state.pullCardOn ? "is-on" : ""}" data-act="toggle" data-key="pullCardOn"></button>
          </div>
        </div>`;
      return;
    }

    if (state.phoneSub === "codes") {
      phoneBody.innerHTML = `
        <div class="pl-header"><button class="pl-back" data-act="back">← Fault codes</button></div>
        <div class="pl-sec-head" style="margin-top:4px;"><span class="pl-sec">ECU · Simos 18.1</span></div>
        <div class="pl-card">
          <div style="display:flex;align-items:center;gap:9px;">
            <span class="pl-green-dot"></span>
            <div><div class="pl-tile-title">No fault codes</div><div class="pl-tile-sub">0 active · 0 pending · 0 stored</div></div>
          </div>
        </div>
        <div class="pl-sec-head"><span class="pl-sec">DSG · DQ250</span></div>
        <div class="pl-card">
          <div style="display:flex;align-items:center;gap:9px;">
            <span class="pl-green-dot"></span>
            <div><div class="pl-tile-title">No fault codes</div><div class="pl-tile-sub">0 active · 0 pending · 0 stored</div></div>
          </div>
        </div>`;
      return;
    }

    // ---- Real Pull Check Analysis Screen (matches pull_check.png!) ----
    if (state.phoneSub === "pull_check") {
      const log = state.logs[state.selectedLog] || state.logs[0];
      phoneBody.innerHTML = `
        <div class="pl-header">
          <div>
            <button class="pl-back" data-act="back">← ${log.title}</button>
            <div class="pl-tile-sub" style="padding-left:22px;">${log.subtitle}</div>
          </div>
          <button class="pl-icon-btn" data-act="open-sub" data-sub="pull_share" title="Share pull card" aria-label="Share pull card">${SHARE_SVG}</button>
        </div>

        <div class="pl-tile-sub" style="margin-bottom:4px;">${log.date}</div>
        <div class="pl-pull-tabs">
          ${state.logs.slice(0, 3).map((l, i) => `<button class="pl-pull-tab ${i === state.selectedLog ? "is-active" : ""}" data-act="select-pull" data-idx="${i}">${l.level === "warn" ? "● " : ""}${l.shortLabel}</button>`).join("")}
        </div>

        <div class="pl-big-stats">
          <div class="pl-big-stat"><div><span class="num">${log.whp}</span><span class="unit">whp</span></div><div class="lbl">Wheels</div></div>
          <div class="pl-big-stat"><div><span class="num">${log.crank}</span><span class="unit">hp</span></div><div class="lbl">Crank</div></div>
          <div class="pl-big-stat"><div><span class="num">${fmtBoost(log.peakBoost)}</span><span class="unit">${boostUnit()}</span></div><div class="lbl">Peak boost</div></div>
        </div>
        <div class="pl-tile-title" style="font-size:12.5px;">ECU calc: ${log.ecuHp} hp · ${log.ecuTq} lb-ft</div>
        <div class="pl-tile-sub" style="margin-bottom:12px;">Road dyno estimate (Mustang scale)</div>

        ${
          log.level === "warn"
            ? `<div class="pl-sec-head" style="margin-top:4px;"><span class="pl-sec">Attention</span></div>
               <button class="pl-attn-card bad" data-act="open-sub" data-sub="pull_share">
                 <div><div style="font-weight:700;font-size:13px;">● Knock retard</div><div class="sub">Cyl ${log.knockCyl}: ${log.worstKnock}° at ${log.knockRpm.toLocaleString()} rpm</div></div>
                 <span>›</span>
               </button>
               ${log.flag2 ? `<button class="pl-attn-card warn" data-act="open-sub" data-sub="pull_share"><div><div style="font-weight:700;font-size:13px;">● Boost under target</div><div class="sub">${log.flag2}</div></div><span>›</span></button>` : ""}`
            : `<div class="pl-card" style="background:rgba(43,214,123,0.12);"><div style="color:#6ce9a6;font-weight:700;font-size:13px;">● All checks normal</div><div class="pl-tile-sub">Cyl ${log.knockCyl}: ${log.worstKnock}° · Boost on target · IAT +${log.iatRise}°F</div></div>`
        }

        <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 2px;font-size:12.5px;color:#44d489;font-weight:600;">
          <span>● Other checks normal</span><span style="color:#868b9e;font-size:11.5px;">Show ⌄</span>
        </div>
        <div class="pl-tile-sub" style="margin-bottom:14px;">These are observations from the log. Review them with your tuner.</div>

        <button class="pl-primary-btn" data-act="open-sub" data-sub="pull_share">↗ Shareable Pull Card &amp; Graph</button>`;
      return;
    }

    // ---- Shareable Pull Card (matches pull.webp!) ----
    if (state.phoneSub === "pull_share") {
      const log = state.logs[state.selectedLog] || state.logs[0];
      phoneBody.innerHTML = `
        <div class="pl-header"><button class="pl-back" data-act="open-sub" data-sub="pull_check">← Share card</button></div>
        <div class="pl-pull-card">
          <div style="display:flex;justify-content:space-between;align-items:baseline;">
            <div class="pl-tile-title" style="font-size:15px;">${log.title}</div>
            <div class="pl-tile-sub">${log.date}</div>
          </div>
          <div class="pl-tile-sub" style="margin-bottom:14px;">${log.subtitle}</div>
          <div class="pl-tile-sub">Wheels</div>
          <div style="margin:2px 0 14px;"><span class="pl-pull-whp">${log.whp}</span> <span style="font-size:16px;color:#868b9e;font-weight:600;">whp</span></div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:10px;">
            <div><div class="pl-tile-sub">Crank</div><div style="font-size:21px;font-weight:800;">${log.crank} <span style="font-size:12px;color:#868b9e;font-weight:500;">hp</span></div></div>
            <div><div class="pl-tile-sub">Peak boost</div><div style="font-size:21px;font-weight:800;">${fmtBoost(log.peakBoost)} <span style="font-size:12px;color:#868b9e;font-weight:500;">${boostUnit()}</span></div></div>
          </div>
          <div class="pl-tile-sub">Boost over the pull</div>
          ${renderPullCurveSvg(log.curve, log.peakBoost)}
          <div style="display:grid;gap:5px;margin-top:8px;font-size:11.5px;">
            <div style="display:flex;align-items:center;gap:7px;">
              <span style="width:7px;height:7px;border-radius:50%;background:${log.level === "warn" ? "#ff453a" : "#2bd67b"};flex-shrink:0;"></span>
              <span><strong>${log.level === "warn" ? "Knock" : "Clean"}</strong> <span style="color:#868b9e;">Cyl ${log.knockCyl}: ${log.worstKnock}° at ${log.knockRpm.toLocaleString()} rpm</span></span>
            </div>
            ${log.flag2 ? `<div style="display:flex;align-items:center;gap:7px;"><span style="width:7px;height:7px;border-radius:50%;background:#ffc83d;flex-shrink:0;"></span><span style="color:#cfd5e2;">${log.flag2}</span></div>` : ""}
          </div>
          <div style="display:flex;justify-content:space-between;margin-top:16px;padding-top:10px;border-top:1px solid rgba(255,255,255,0.08);font-size:10.5px;color:#6b7084;">
            <span>Road dyno estimate</span>
            <strong style="color:#cfd5e2;">PhantomLOG</strong>
          </div>
        </div>`;
      return;
    }

    // ---- Main 3 Tabs ----
    if (state.phoneTab === "car") {
      const latest = state.logs[0];
      phoneBody.innerHTML = `
        <div class="pl-header">
          <div class="pl-header-left">
            <img src="../favicon.svg" alt="" style="width:24px;height:24px;border-radius:6px;">
            <h3>PhantomLOG</h3>
          </div>
          <button class="pl-icon-btn" data-act="open-sub" data-sub="settings" aria-label="Settings">${GEAR_SVG}</button>
        </div>

        <div class="pl-card">
          <div class="pl-car-status">
            <span class="${state.passthrough ? "pl-amber-dot" : "pl-green-dot"}"></span>
            <div style="min-width:0;flex:1;">
              <div class="pl-tile-title">${state.passthrough ? "Released for other apps" : "Simos 18.1/18.6 · SC8F90"}</div>
              <div class="pl-tile-sub" style="color:${state.passthrough ? "#ffd875" : "#44d489"};">
                ${state.passthrough ? `Close ${state.passthrough}, then tap Connect` : "Connected · DSG 0D9300045G"}
              </div>
            </div>
          </div>
          ${state.passthrough ? `<button class="pl-primary-btn" style="margin-top:11px;" data-act="reconnect">Connect</button>` : ""}
        </div>

        ${
          !state.passthrough
            ? `
        <div class="pl-card" style="display:flex;justify-content:space-between;align-items:center;">
          <div>
            <div class="pl-tile-title">ECU HSL · DSG Mode 22</div>
            <div class="pl-tile-sub" style="color:#cf8a5c;">57 values</div>
          </div>
          <span style="font-size:12px;color:#cf8a5c;font-weight:600;">Change ⌄</span>
        </div>

        <div class="pl-group">
          <button class="pl-tile" data-act="open-sub" data-sub="codes">
            <div><div class="pl-tile-title">Fault codes</div><div class="pl-tile-sub">Read and clear the ECU and DSG</div></div>
            <span class="pl-chev">›</span>
          </button>
        </div>`
            : ""
        }

        <div class="pl-handoff-row">
          <button class="pl-outline-btn" data-act="handoff" data-app="Simos.app">Open Simos.app</button>
          <button class="pl-outline-btn" data-act="handoff" data-app="Simos Tools">Open Simos Tools</button>
        </div>

        <div class="pl-sec-head">
          <span class="pl-sec">Last drive · ${latest.date}</span>
          <button class="pl-sec-link" data-act="open-pull" data-idx="0">Pull check ›</button>
        </div>
        <div class="pl-big-stats">
          <div class="pl-big-stat"><div><span class="num">${latest.whp}</span><span class="unit">whp</span></div><div class="lbl">Wheels</div></div>
          <div class="pl-big-stat"><div><span class="num">${latest.crank}</span><span class="unit">hp</span></div><div class="lbl">Crank</div></div>
          <div class="pl-big-stat"><div><span class="num">${fmtBoost(latest.peakBoost)}</span><span class="unit">${boostUnit()}</span></div><div class="lbl">Peak boost</div></div>
        </div>
        <button class="pl-flag-banner ${latest.level}" data-act="open-pull" data-idx="0">
          <span>● &nbsp;${latest.flag}</span><span>›</span>
        </button>

        <div class="pl-sec-head">
          <span class="pl-sec">Recent logs</span>
          <button class="pl-sec-link" data-act="goto-logs">All logs ›</button>
        </div>
        ${state.logs
          .slice(0, 2)
          .map(
            (l, i) => `
          <button class="pl-recent-row" data-act="open-pull" data-idx="${i}">
            <div>
              <div class="pl-tile-title" style="font-size:13px;">${l.date}</div>
              <div class="pl-tile-sub">${l.whp} whp · ${fmtBoost(l.peakBoost)} ${boostUnit()}</div>
            </div>
            <span style="font-size:12px;font-weight:600;color:${l.level === "warn" ? "#ff6b62" : "#44d489"};">● ${l.level === "warn" ? "Knock" : "Clean"} ›</span>
          </button>`
          )
          .join("")}`;
    } else if (state.phoneTab === "logs") {
      phoneBody.innerHTML = `
        <div class="pl-header">
          <h3>Logs</h3>
          <button class="pl-icon-btn" data-act="open-sub" data-sub="settings" aria-label="Settings">${GEAR_SVG}</button>
        </div>
        <div class="pl-group">
          ${state.logs
            .map(
              (l, i) => `
            <button class="pl-tile" data-act="open-pull" data-idx="${i}">
              <div>
                <div class="pl-tile-title">${l.title} · ${l.date}</div>
                <div class="pl-tile-sub">${l.whp} whp · ${fmtBoost(l.peakBoost)} ${boostUnit()} · ${l.flag}</div>
              </div>
              <span class="pl-chev">›</span>
            </button>`
            )
            .join("")}
        </div>
        <div class="pl-tile-sub" style="text-align:center;padding:6px;">Tap any session to open Pull Check &amp; Shareable Pull Card, or hit <strong>3rd-Gear Pull</strong> above.</div>`;
    } else {
      // PHANTOM TAB (matches real layout + our newly grouped ECU|DSG right under layout picker!)
      const drivingOn = [state.ghostMode, state.alwaysWarn, state.coldRedline, state.boostTargetOn, state.pullCardOn].filter(Boolean).length;
      const layoutList = [
        { id: "quad", label: "Quad" },
        { id: "focus", label: "Focus" },
        { id: "grid", label: "Grid" },
        { id: "cluster", label: "Cluster" },
        { id: "custom", label: "Custom" },
      ];
      phoneBody.innerHTML = `
        <div class="pl-header">
          <h3>Phantom</h3>
          <button class="pl-icon-btn" data-act="open-sub" data-sub="settings" aria-label="Settings">${GEAR_SVG}</button>
        </div>

        ${renderUnitPreviewCard()}

        <div class="pl-layout-row">
          ${layoutList.map((l) => `<button class="pl-layout-btn ${state.layout === l.id ? "is-active" : ""}" data-act="set-layout" data-val="${l.id}">${layoutIconSvg(l.id)}<span>${l.label}</span></button>`).join("")}
        </div>

        <div class="pl-card" style="padding:10px 12px 11px;">
          <div class="pl-tile-sub" style="margin-bottom:7px;">Gauges show values from</div>
          <div class="pl-seg cols-2">
            <button class="${state.sourceModule === "ecu" ? "is-active" : ""}" data-act="set-src" data-val="ecu">ECU</button>
            <button class="${state.sourceModule === "dsg" ? "is-active" : ""}" data-act="set-src" data-val="dsg">DSG</button>
          </div>
        </div>

        <div class="pl-group">
          <button class="pl-tile" data-act="open-sub" data-sub="theme">
            <div class="pl-tile-left">
              <span class="pl-tile-ico">◐</span>
              <div><div class="pl-tile-title">Theme and brightness</div><div class="pl-tile-sub">${state.autoTheme ? "Day and night themes" : th.name}</div></div>
            </div>
            <span class="pl-chev">›</span>
          </button>
          <button class="pl-tile" data-act="open-sub" data-sub="style">
            <div class="pl-tile-left">
              <span class="pl-tile-ico">⊞</span>
              <div><div class="pl-tile-title">Gauge style</div><div class="pl-tile-sub">${state.font[0].toUpperCase() + state.font.slice(1)} numbers</div></div>
            </div>
            <span class="pl-chev">›</span>
          </button>
          <button class="pl-tile" data-act="open-sub" data-sub="startup">
            <div class="pl-tile-left">
              <span class="pl-tile-ico">⏻</span>
              <div><div class="pl-tile-title">Startup</div></div>
            </div>
            <span class="pl-chev">›</span>
          </button>
          <button class="pl-tile" data-act="open-sub" data-sub="driving">
            <div class="pl-tile-left">
              <span class="pl-tile-ico">⏱</span>
              <div><div class="pl-tile-title">Driving</div><div class="pl-tile-sub">${drivingOn} of 5 on</div></div>
            </div>
            <span class="pl-chev">›</span>
          </button>
        </div>

        <div class="pl-group">
          <div class="pl-tile" style="cursor:default;">
            <div><div class="pl-tile-title">PID list</div><div class="pl-tile-sub">Checked on your car</div></div>
            <span class="pl-tile-val">Simos 18.1</span>
          </div>
          <div class="pl-tile" style="cursor:default;">
            <div><div class="pl-tile-title">Updates</div><div class="pl-tile-sub">2.0.0</div></div>
            <span class="pl-chev">›</span>
          </div>
          <div class="pl-tile" style="cursor:default;">
            <div><div class="pl-tile-title">Set up again</div></div>
            <span class="pl-chev">›</span>
          </div>
        </div>
        <div class="pl-tile-sub" style="text-align:center;padding:2px 0 4px;">Serial number #001</div>`;
    }
  }

  function handlePhoneClick(e) {
    const btn = e.target.closest("[data-act]");
    if (!btn) return;
    const act = btn.dataset.act;

    if (act === "open-sub") { state.phoneSub = btn.dataset.sub; phoneBody.scrollTop = 0; renderPhone(); }
    else if (act === "back") { state.phoneSub = null; phoneBody.scrollTop = 0; renderPhone(); }
    else if (act === "open-pull") { state.selectedLog = Number(btn.dataset.idx); state.phoneSub = "pull_check"; phoneBody.scrollTop = 0; renderPhone(); }
    else if (act === "select-pull") { state.selectedLog = Number(btn.dataset.idx); renderPhone(); }
    else if (act === "goto-phantom") switchTab("phantom");
    else if (act === "goto-logs") switchTab("logs");
    else if (act === "set-layout") { state.layout = btn.dataset.val; state.passthrough = null; syncUI(); }
    else if (act === "set-day-theme") { state.dayThemeId = btn.dataset.val; state.previewNight = false; state.phoneSub = "theme"; syncUI(); }
    else if (act === "set-night-theme") { state.nightThemeId = btn.dataset.val; state.previewNight = true; state.phoneSub = "theme"; syncUI(); }
    else if (act === "toggle-custom") {
      if (btn.dataset.slot === "day") { state.dayThemeId = state.dayThemeId === "CUSTOM" ? "HIGH NOON" : "CUSTOM"; state.previewNight = false; }
      else { state.nightThemeId = state.nightThemeId === "CUSTOM" ? "GHOSTWERKS" : "CUSTOM"; state.previewNight = true; }
      syncUI();
    }
    else if (act === "set-dn") { state.previewNight = btn.dataset.val === "night"; syncUI(); }
    else if (act === "set-needle") { state.needle = btn.dataset.val; syncUI(); }
    else if (act === "set-dialscale") { state.dialScale = btn.dataset.val; syncUI(); }
    else if (act === "set-style") { state.style = btn.dataset.val; syncUI(); }
    else if (act === "set-border") { state.cardBorder = btn.dataset.val; syncUI(); }
    else if (act === "set-font") { state.font = btn.dataset.val; syncUI(); }
    else if (act === "set-units") { state.imperial = btn.dataset.val === "imp"; showToast(state.imperial ? "Units: Imperial" : "Units: Metric"); syncUI(); }
    else if (act === "set-recmode") { state.recordMode = btn.dataset.val; renderPhone(); }
    else if (act === "set-turbo") { state.turbo = btn.dataset.val; renderPhone(); }
    else if (act === "set-crash") { state.crashReports = btn.dataset.val; renderPhone(); }
    else if (act === "toggle-release") { state.passthrough = state.passthrough ? null : "Simos.app"; syncUI(); }
    else if (act === "set-src") {
      state.sourceModule = btn.dataset.val;
      state.gauges[0] = state.sourceModule === "dsg" ? "dsg" : "boost";
      showToast(state.sourceModule === "dsg" ? "Gauges: DSG" : "Gauges: ECU");
      syncUI();
    }
    else if (act === "toggle") {
      const key = btn.dataset.key;
      state[key] = !state[key];
      if (key === "ghostMode" && state.ghostMode) state.ghostWakeUntil = 0;
      syncUI();
    }
    else if (act === "cycle-slot") cycleGaugeSlot(Number(btn.dataset.slot));
    else if (act === "toggle-rec") toggleRecording();
    else if (act === "handoff") { state.passthrough = btn.dataset.app; state.recording = false; syncUI(); }
    else if (act === "reconnect") { state.passthrough = null; showToast("PhantomLOG connected"); syncUI(); }
    else if (act === "boot-preview") {
      state.passthrough = null;
      const now = performance.now();
      state.bootUntil = now + 1150;
      state.sweepUntil = state.bootSweep ? now + 2250 : 0;
      wakeGhost(4000);
    }
  }

  phoneBody.addEventListener("click", handlePhoneClick);
  phoneActionBar.addEventListener("click", handlePhoneClick);

  phoneBody.addEventListener("input", (e) => {
    const inp = e.target.closest("input[data-color]");
    if (inp) {
      state.customColors[inp.dataset.color] = inp.value;
      if (state.previewNight) state.nightThemeId = "CUSTOM";
      else state.dayThemeId = "CUSTOM";
      const meta = document.getElementById("meta-theme");
      if (meta) meta.textContent = "Custom";
      return;
    }
    const br = e.target.closest("input[data-bright]");
    if (br) {
      const v = Number(br.value);
      if (br.dataset.bright === "day") { state.dayBrightness = v; state.previewNight = false; }
      else { state.nightBrightness = v; state.previewNight = true; }
      const pct = br.parentElement.querySelector(".pct");
      if (pct) pct.textContent = `${v}%`;
      const meta = document.getElementById("meta-theme");
      if (meta) meta.textContent = activeTheme().name;
    }
  });

  function switchTab(tab) {
    state.phoneTab = tab;
    state.phoneSub = null;
    phoneBody.scrollTop = 0;
    document.querySelectorAll(".pnav-btn").forEach((x) => x.classList.toggle("is-active", x.dataset.tab === tab));
    renderPhone();
  }

  document.querySelectorAll(".pnav-btn").forEach((b) => b.addEventListener("click", () => switchTab(b.dataset.tab)));
  document.querySelectorAll("[data-drive]").forEach((b) => b.addEventListener("click", () => setDriveMode(b.dataset.drive)));

  const throttleSlider = document.getElementById("throttle-slider");
  if (throttleSlider) {
    throttleSlider.addEventListener("input", (e) => {
      if (state.mode === "off" || state.mode === "pull" || state.mode === "alert") state.mode = "cruise";
      state.throttle = Number(e.target.value) / 100;
      state.passthrough = null;
      wakeGhost(4000);
      syncDriveButtons();
    });
  }

  document.getElementById("btn-quick-rec")?.addEventListener("click", toggleRecording);
  document.getElementById("btn-quick-reset")?.addEventListener("click", resetPeaks);

  function syncDriveButtons() {
    document.querySelectorAll("[data-drive]").forEach((b) => b.classList.toggle("is-active", b.dataset.drive === state.mode));
  }
  function syncUI() {
    syncDriveButtons();
    renderPhone();
    const metaLayout = document.getElementById("meta-layout");
    const metaTheme = document.getElementById("meta-theme");
    const recBtn = document.getElementById("btn-quick-rec");
    if (metaLayout) metaLayout.textContent = state.layout[0].toUpperCase() + state.layout.slice(1);
    if (metaTheme) metaTheme.textContent = activeTheme().name;
    if (recBtn) {
      recBtn.classList.toggle("rec-active", state.recording);
      recBtn.textContent = state.recording ? "■ Stop Recording" : "● Record Log";
    }
  }

  function updatePhoneClock() {
    const el = document.getElementById("phone-clock");
    if (!el) return;
    const d = new Date();
    el.textContent = `${d.getHours() % 12 || 12}:${String(d.getMinutes()).padStart(2, "0")}`;
  }
  updatePhoneClock();
  setInterval(updatePhoneClock, 15000);

  function loop(now) {
    stepSim(now);
    renderPhantom(now);
    requestAnimationFrame(loop);
  }
  syncUI();
  requestAnimationFrame(loop);
})();
