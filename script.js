const loginScreenEl = document.getElementById("loginScreen");
const loginFormEl = document.getElementById("loginForm");
const usernameInputEl = document.getElementById("usernameInput");
const passwordInputEl = document.getElementById("passwordInput");
const loginErrorEl = document.getElementById("loginError");
const dashboardAppEl = document.getElementById("dashboardApp");

const connectionChipEl = document.getElementById("connectionChip");
const motorStatusEl = document.getElementById("motorStatus");
const statusChipEl = document.getElementById("statusChip");
const modeChipEl = document.getElementById("modeChip");
const motorSwitchEl = document.getElementById("motorSwitch");
const autoSwitchEl = document.getElementById("autoSwitch");
const motorSwitchStateEl = document.getElementById("motorSwitchState");
const autoSwitchStateEl = document.getElementById("autoSwitchState");
const gearVisualEl = document.getElementById("gearVisual");
const powerLampEl = document.getElementById("powerLamp");
const motorLampEl = document.getElementById("motorLamp");
const modeLampEl = document.getElementById("modeLamp");
const alarmLampEl = document.getElementById("alarmLamp");
const safetyLampEl = document.getElementById("safetyLamp");
const systemLedEl = document.getElementById("systemLed");
const alarmPanelEl = document.getElementById("alarmPanel");
const alarmIndicatorEl = document.getElementById("alarmIndicator");
const alarmTitleEl = document.getElementById("alarmTitle");
const alarmMessageEl = document.getElementById("alarmMessage");
const alarmHistoryListEl = document.getElementById("alarmHistoryList");
const tempValueEl = document.getElementById("tempValue");
const speedValueEl = document.getElementById("speedValue");
const voltageValueEl = document.getElementById("voltageValue");
const systemValueEl = document.getElementById("systemValue");
const logListEl = document.getElementById("logList");
const tempChart = document.getElementById("tempChart");
const speedChart = document.getElementById("speedChart");
const voltageChart = document.getElementById("voltageChart");

const startBtn = document.getElementById("startBtn");
const stopBtn = document.getElementById("stopBtn");
const emergencyBtn = document.getElementById("emergencyBtn");
const resetBtn = document.getElementById("resetBtn");
const modeBtn = document.getElementById("modeBtn");
const logoutBtn = document.getElementById("logoutBtn");

const AUTH_USERNAME = "shang";
const AUTH_PASSWORD = "7307";
const AUTH_STORAGE_KEY = "smcd-authenticated";

let motorOn = false;
let mode = "manual";
let temp = 28;
let speed = 0;
let voltage = 220;
const AUTO_TEMP_LIMIT = 60;
let activeAlarms = {
  tempHigh: false,
  lowVoltage: false
};
let chartSeries = {
  temp: [],
  speed: [],
  voltage: []
};

const chartConfig = {
  temp: { min: 20, max: 100, line: "#35d07f", fill: "rgba(53, 208, 127, 0.16)", grid: "rgba(53, 208, 127, 0.12)" },
  speed: { min: 0, max: 3500, line: "#7db6ff", fill: "rgba(125, 182, 255, 0.15)", grid: "rgba(125, 182, 255, 0.12)" },
  voltage: { min: 210, max: 230, line: "#f8b84e", fill: "rgba(248, 184, 78, 0.16)", grid: "rgba(248, 184, 78, 0.12)" }
};

const chartMap = {
  temp: tempChart,
  speed: speedChart,
  voltage: voltageChart
};

function setLampState(element, state, color) {
  if (!element) {
    return;
  }

  element.classList.remove("on", "off", "green", "red", "amber", "blue");
  element.classList.add(color);
  element.classList.add(state ? "on" : "off");
}

function showDashboard() {
  document.body.classList.add("authenticated");
  loginScreenEl.hidden = true;
  dashboardAppEl.hidden = false;
}

function showLogin() {
  document.body.classList.remove("authenticated");
  loginScreenEl.hidden = false;
  dashboardAppEl.hidden = true;
  loginErrorEl.textContent = "";
  passwordInputEl.value = "";
  usernameInputEl.value = "";
}

function initializeAuth() {
  const isAuthenticated = sessionStorage.getItem(AUTH_STORAGE_KEY) === "1";
  if (isAuthenticated) {
    showDashboard();
    return;
  }

  showLogin();
  usernameInputEl.focus();
}

function handleLoginSubmit(event) {
  event.preventDefault();

  const username = usernameInputEl.value.trim();
  const password = passwordInputEl.value.trim();

  if (username === AUTH_USERNAME && password === AUTH_PASSWORD) {
    sessionStorage.setItem(AUTH_STORAGE_KEY, "1");
    loginErrorEl.textContent = "";
    loginFormEl.reset();
    showDashboard();
    addLog("User authenticated successfully.", "normal");
    return;
  }

  loginErrorEl.textContent = "Invalid username or password.";
  passwordInputEl.value = "";
  passwordInputEl.focus();
}

loginFormEl.addEventListener("submit", handleLoginSubmit);
initializeAuth();

function pad(value) {
  return String(value).padStart(2, "0");
}

function nowStamp() {
  const d = new Date();
  return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

function addLog(message, level = "normal") {
  const item = document.createElement("div");
  item.className = "log-item";

  const dot = document.createElement("span");
  dot.className = `log-dot ${level === "danger" ? "danger" : level === "warn" ? "warn" : ""}`;

  const content = document.createElement("div");
  const text = document.createElement("div");
  text.className = "log-text";
  text.textContent = message;

  const time = document.createElement("div");
  time.className = "log-time";
  time.textContent = nowStamp();

  content.appendChild(text);
  content.appendChild(time);
  item.appendChild(dot);
  item.appendChild(content);

  logListEl.prepend(item);

  while (logListEl.children.length > 8) {
    logListEl.removeChild(logListEl.lastElementChild);
  }
}

function addAlarmHistory(title, detail, level = "warn") {
  const safeDetail = detail.replace(/Â/g, "");
  const item = document.createElement("div");
  item.className = "alarm-history-item";

  const dot = document.createElement("span");
  dot.className = `alarm-history-dot ${level === "danger" ? "danger" : level === "normal" ? "normal" : ""}`;

  const content = document.createElement("div");
  const heading = document.createElement("div");
  heading.className = "alarm-history-title";
  heading.textContent = title;

  const info = document.createElement("div");
  info.className = "alarm-history-detail";
  info.textContent = safeDetail;

  const time = document.createElement("div");
  time.className = "alarm-history-time";
  time.textContent = nowStamp();

  content.appendChild(heading);
  content.appendChild(info);
  content.appendChild(time);
  item.appendChild(dot);
  item.appendChild(content);

  alarmHistoryListEl.prepend(item);

  while (alarmHistoryListEl.children.length > 12) {
    alarmHistoryListEl.removeChild(alarmHistoryListEl.lastElementChild);
  }
}

function setMotorState(on) {
  motorOn = on;
  motorStatusEl.textContent = on ? "RUNNING" : "STOPPED";
  motorStatusEl.classList.toggle("running", on);
  motorStatusEl.classList.toggle("stopped", !on);

  statusChipEl.textContent = on ? "MOTOR RUNNING" : "MOTOR STOPPED";
  statusChipEl.className = on
    ? "header-chip header-chip-green online-pulse"
    : "header-chip header-chip-red offline-pulse";

  if (motorSwitchEl) {
    motorSwitchEl.checked = on;
  }

  if (motorSwitchStateEl) {
    motorSwitchStateEl.textContent = on ? "ON" : "OFF";
  }

  if (gearVisualEl) {
    gearVisualEl.classList.toggle("running", on);
  }

  if (systemLedEl) {
    systemLedEl.className = on ? "sensor-led green" : "sensor-led red";
  }

  updateSystemLabel();
  updateStatusLights();
}

function updateModeUI() {
  const isAuto = mode === "auto";
  modeChipEl.textContent = isAuto ? "AUTO MODE" : "MANUAL MODE";
  modeChipEl.className = isAuto
    ? "header-chip header-chip-green"
    : "header-chip header-chip-blue";

  if (autoSwitchEl) {
    autoSwitchEl.checked = isAuto;
  }

  if (autoSwitchStateEl) {
    autoSwitchStateEl.textContent = isAuto ? "AUTO" : "MANUAL";
  }

  if (motorSwitchEl) {
    motorSwitchEl.disabled = isAuto;
  }

  if (connectionChipEl) {
    connectionChipEl.textContent = "PLC LINK OK";
  }

  updateStatusLights();
}

function updateStatusLights() {
  const alarmActive = activeAlarms.tempHigh || activeAlarms.lowVoltage;
  setLampState(powerLampEl, true, "green");
  setLampState(motorLampEl, true, motorOn ? "green" : "red");
  setLampState(modeLampEl, true, mode === "auto" ? "green" : "blue");

  if (alarmActive) {
    setLampState(alarmLampEl, true, activeAlarms.tempHigh ? "red" : "amber");
  } else {
    setLampState(alarmLampEl, false, "amber");
  }

  setLampState(safetyLampEl, true, alarmActive ? "red" : "green");
}

function updateAlarmPanel() {
  const tempAlarm = activeAlarms.tempHigh;
  const voltageAlarm = activeAlarms.lowVoltage;
  const hasAlarm = tempAlarm || voltageAlarm;

  alarmPanelEl.classList.toggle("active", hasAlarm);
  alarmPanelEl.classList.toggle("danger", tempAlarm);
  alarmPanelEl.classList.toggle("warning", !tempAlarm && voltageAlarm);

  alarmIndicatorEl.classList.toggle("active", hasAlarm);
  alarmIndicatorEl.classList.toggle("danger", tempAlarm);
  alarmIndicatorEl.classList.toggle("warning", !tempAlarm && voltageAlarm);

  if (!hasAlarm) {
    alarmTitleEl.textContent = "No Active Alarms";
    alarmMessageEl.textContent = "System operating within safe limits.";
    return;
  }

  if (tempAlarm && voltageAlarm) {
    alarmTitleEl.textContent = "Critical Alarm";
    alarmMessageEl.textContent = `Temperature is ${temp.toFixed(1)}\u00B0C and voltage is ${voltage.toFixed(1)}V. Reduce load and inspect power supply.`;
    return;
  }

  if (tempAlarm) {
    alarmTitleEl.textContent = "Temperature Alarm";
    alarmMessageEl.textContent = `Temperature has exceeded 70\u00B0C. Current reading: ${temp.toFixed(1)}\u00B0C.`;
    return;
  }

  alarmTitleEl.textContent = "Voltage Warning";
  alarmMessageEl.textContent = `Voltage dropped below 200V. Current reading: ${voltage.toFixed(1)}V.`;
}

function updateSystemLabel() {
  if (activeAlarms.tempHigh && activeAlarms.lowVoltage) {
    systemValueEl.textContent = "CRITICAL ALARM";
    return;
  }

  if (activeAlarms.tempHigh) {
    systemValueEl.textContent = "TEMP ALARM";
    return;
  }

  if (activeAlarms.lowVoltage) {
    systemValueEl.textContent = "VOLTAGE WARN";
    return;
  }

  if (mode === "auto") {
    if (motorOn) {
      systemValueEl.textContent = temp > 78 ? "HIGH LOAD" : "AUTO ACTIVE";
    } else {
      systemValueEl.textContent = temp > AUTO_TEMP_LIMIT ? "COOLING" : "AUTO READY";
    }
    return;
  }

  systemValueEl.textContent = motorOn ? (temp > 78 ? "HIGH LOAD" : "ACTIVE") : "STANDBY";
}

function evaluateAlarms() {
  const nextState = {
    tempHigh: temp > 70,
    lowVoltage: voltage < 200
  };

  if (nextState.tempHigh !== activeAlarms.tempHigh) {
    addAlarmHistory(
      nextState.tempHigh ? "Temperature Alarm Triggered" : "Temperature Alarm Cleared",
      nextState.tempHigh
        ? `Temperature reached ${temp.toFixed(1)}°C.`
        : `Temperature dropped to ${temp.toFixed(1)}°C.`,
      nextState.tempHigh ? "danger" : "normal"
    );
  }

  if (nextState.lowVoltage !== activeAlarms.lowVoltage) {
    addAlarmHistory(
      nextState.lowVoltage ? "Voltage Warning Triggered" : "Voltage Warning Cleared",
      nextState.lowVoltage
        ? `Voltage fell to ${voltage.toFixed(1)}V.`
        : `Voltage recovered to ${voltage.toFixed(1)}V.`,
      nextState.lowVoltage ? "warn" : "normal"
    );
  }

  activeAlarms = nextState;
  updateAlarmPanel();
  updateSystemLabel();
  updateStatusLights();
}

function setMode(nextMode, announce = true) {
  if (mode === nextMode) {
    return;
  }

  mode = nextMode;
  updateModeUI();
  updateSystemLabel();

  if (announce) {
    addLog(`Mode changed to ${mode === "auto" ? "Auto" : "Manual"}.`, "normal");
  }

  if (mode === "auto") {
    applyAutoControl();
  }

  evaluateAlarms();
  updateStatusLights();
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function buildSeedSeries(value, count, variation, min, max) {
  const series = [];
  for (let i = count - 1; i >= 0; i--) {
    const offset = (i - count + 1) * variation * 0.35;
    series.push(clamp(value + offset + (Math.random() * variation - variation / 2), min, max));
  }
  return series;
}

function setupChartCanvas(canvas) {
  const ratio = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  const width = Math.max(1, Math.floor(rect.width));
  const height = Math.max(1, Math.floor(rect.height));

  if (canvas.width !== Math.floor(width * ratio) || canvas.height !== Math.floor(height * ratio)) {
    canvas.width = Math.floor(width * ratio);
    canvas.height = Math.floor(height * ratio);
  }

  const ctx = canvas.getContext("2d");
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  return { ctx, width, height };
}

function traceSeriesPath(ctx, points) {
  if (!points.length) {
    return;
  }

  ctx.moveTo(points[0].x, points[0].y);

  if (points.length === 1) {
    return;
  }

  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1];
    const current = points[i];
    const midX = (prev.x + current.x) / 2;
    ctx.quadraticCurveTo(prev.x, prev.y, midX, (prev.y + current.y) / 2);
    ctx.quadraticCurveTo(current.x, current.y, current.x, current.y);
  }
}

function drawChart(canvas, values, config) {
  const { ctx, width, height } = setupChartCanvas(canvas);

  ctx.clearRect(0, 0, width, height);

  const paddingX = 10;
  const paddingY = 10;
  const plotWidth = width - paddingX * 2;
  const plotHeight = height - paddingY * 2;

  ctx.save();
  ctx.strokeStyle = config.grid;
  ctx.lineWidth = 1;
  ctx.setLineDash([3, 4]);

  for (let i = 0; i <= 3; i++) {
    const y = paddingY + (plotHeight / 3) * i;
    ctx.beginPath();
    ctx.moveTo(paddingX, y);
    ctx.lineTo(width - paddingX, y);
    ctx.stroke();
  }

  ctx.restore();

  if (!values.length) {
    return;
  }

  const min = config.min;
  const max = config.max;
  const range = Math.max(1, max - min);
  const stepX = values.length === 1 ? 0 : plotWidth / (values.length - 1);
  const points = values.map((value, index) => {
    const x = paddingX + stepX * index;
    const normalized = (value - min) / range;
    const y = paddingY + (1 - normalized) * plotHeight;
    return { x, y, value };
  });

  const gradient = ctx.createLinearGradient(0, paddingY, 0, height - paddingY);
  gradient.addColorStop(0, config.fill);
  gradient.addColorStop(1, "rgba(0, 0, 0, 0)");

  ctx.beginPath();
  traceSeriesPath(ctx, points);
  ctx.lineTo(points[points.length - 1].x, height - paddingY);
  ctx.lineTo(points[0].x, height - paddingY);
  ctx.closePath();
  ctx.fillStyle = gradient;
  ctx.fill();

  ctx.beginPath();
  traceSeriesPath(ctx, points);
  ctx.strokeStyle = config.line;
  ctx.lineWidth = 2.5;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.stroke();

  points.forEach((point, index) => {
    if (index !== points.length - 1) {
      return;
    }
    ctx.beginPath();
    ctx.fillStyle = config.line;
    ctx.arc(point.x, point.y, 2.8, 0, Math.PI * 2);
    ctx.fill();
  });
}

function renderAllCharts() {
  Object.entries(chartMap).forEach(([key, canvas]) => {
    if (!canvas || !canvas.getContext) {
      return;
    }
    drawChart(canvas, chartSeries[key], chartConfig[key]);
  });
}

function applyAutoControl() {
  if (mode !== "auto") {
    return;
  }

  const shouldRun = temp <= AUTO_TEMP_LIMIT;

  if (shouldRun && !motorOn) {
    setMotorState(true);
    addLog(`Auto mode: Temperature at ${temp.toFixed(1)}\u00B0C, motor started automatically.`, "normal");
  } else if (!shouldRun && motorOn) {
    setMotorState(false);
    speed = 0;
    addLog(`Auto mode: Temperature exceeded ${AUTO_TEMP_LIMIT}\u00B0C, motor stopped automatically.`, "warn");
  }

  updateSystemLabel();
}

function updateSensors() {
  if (motorOn) {
    temp = clamp(temp + (Math.random() * 1.6 + 0.5), 24, 92);
    speed = clamp(speed + (Math.random() * 320 + 140), 0, 3200);
    voltage = clamp(
      219 + (Math.random() * 5 - 2.5) - (Math.random() < 0.12 ? 10 + Math.random() * 18 : 0),
      190,
      225
    );
  } else {
    temp = clamp(temp - (Math.random() * 0.7 + 0.2), 24, 40);
    speed = clamp(speed - (Math.random() * 420 + 220), 0, 3200);
    voltage = clamp(
      220 + (Math.random() * 2 - 1) - (Math.random() < 0.05 ? 4 + Math.random() * 8 : 0),
      190,
      222
    );
  }

  if (mode === "auto") {
    applyAutoControl();
  }

  if (!motorOn && speed < 5) {
    speed = 0;
  }

  tempValueEl.textContent = temp.toFixed(1);
  speedValueEl.textContent = Math.round(speed).toLocaleString();
  voltageValueEl.textContent = voltage.toFixed(1);

  chartSeries.temp.push(temp);
  chartSeries.speed.push(speed);
  chartSeries.voltage.push(voltage);

  const maxPoints = 24;
  Object.keys(chartSeries).forEach((key) => {
    while (chartSeries[key].length > maxPoints) {
      chartSeries[key].shift();
    }
  });

  renderAllCharts();
  evaluateAlarms();

  addLog(
    `Telemetry updated: ${temp.toFixed(1)}\u00B0C, ${Math.round(speed).toLocaleString()} RPM, ${voltage.toFixed(1)} V`,
    motorOn ? "normal" : "warn"
  );
}

startBtn.addEventListener("click", () => {
  if (mode === "auto") {
    return;
  }

  setMotorState(true);
  updateSystemLabel();
  addLog("Motor started successfully.", "normal");
});

stopBtn.addEventListener("click", () => {
  if (mode === "auto") {
    return;
  }

  setMotorState(false);
  updateSystemLabel();
  addLog("Motor stopped by operator.", "warn");
});

if (motorSwitchEl) {
  motorSwitchEl.addEventListener("change", () => {
    if (mode === "auto") {
      motorSwitchEl.checked = motorOn;
      return;
    }

    setMotorState(motorSwitchEl.checked);
    updateSystemLabel();
    addLog(motorOn ? "Motor enabled from switch." : "Motor disabled from switch.", motorOn ? "normal" : "warn");
  });
}

if (autoSwitchEl) {
  autoSwitchEl.addEventListener("change", () => {
    setMode(autoSwitchEl.checked ? "auto" : "manual");
  });
}

emergencyBtn.addEventListener("click", () => {
  setMode("manual", false);
  setMotorState(false);
  speed = 0;
  addLog("Emergency stop activated! Motor shut down immediately.", "danger");
  window.alert("Emergency Stop Activated: Motor halted immediately.");
});

resetBtn.addEventListener("click", () => {
  motorOn = false;
  mode = "manual";
  temp = 28;
  speed = 0;
  voltage = 220;
  setMotorState(false);
  updateModeUI();
  tempValueEl.textContent = temp.toFixed(1);
  speedValueEl.textContent = "0";
  voltageValueEl.textContent = voltage.toFixed(1);
  evaluateAlarms();
  chartSeries.temp = buildSeedSeries(temp, 12, 0.7, chartConfig.temp.min, chartConfig.temp.max);
  chartSeries.speed = buildSeedSeries(speed, 12, 40, chartConfig.speed.min, chartConfig.speed.max);
  chartSeries.voltage = buildSeedSeries(voltage, 12, 0.35, chartConfig.voltage.min, chartConfig.voltage.max);
  renderAllCharts();
  addLog("System reset completed.", "normal");
});

logoutBtn.addEventListener("click", () => {
  sessionStorage.removeItem(AUTH_STORAGE_KEY);
  showLogin();
  addLog("User signed out.", "normal");
  usernameInputEl.focus();
});

modeBtn.addEventListener("click", () => {
  setMode(mode === "auto" ? "manual" : "auto");
});

updateModeUI();
setMotorState(false);
tempValueEl.textContent = temp.toFixed(1);
speedValueEl.textContent = "0";
voltageValueEl.textContent = voltage.toFixed(1);
evaluateAlarms();
addLog("Dashboard initialized and ready.", "normal");

chartSeries.temp = buildSeedSeries(temp, 12, 0.6, chartConfig.temp.min, chartConfig.temp.max);
chartSeries.speed = buildSeedSeries(speed, 12, 35, chartConfig.speed.min, chartConfig.speed.max);
chartSeries.voltage = buildSeedSeries(voltage, 12, 0.3, chartConfig.voltage.min, chartConfig.voltage.max);
renderAllCharts();

window.addEventListener("resize", renderAllCharts);
updateSensors();
setInterval(updateSensors, 2000);
