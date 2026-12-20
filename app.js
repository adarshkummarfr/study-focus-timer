"use strict";

/**
 * Study Focus Timer — a dependency-free Pomodoro app.
 * State (tasks + daily stats) persists in localStorage.
 */

const MODES = {
  focus: { label: "Focus", minutes: 25 },
  short: { label: "Short break", minutes: 5 },
  long: { label: "Long break", minutes: 15 },
};
const RING_CIRCUMFERENCE = 2 * Math.PI * 96;
const STORAGE_KEY = "study-focus-timer-v1";

const els = {
  time: document.getElementById("timeDisplay"),
  status: document.getElementById("statusText"),
  ring: document.getElementById("ringProgress"),
  startPause: document.getElementById("startPauseBtn"),
  reset: document.getElementById("resetBtn"),
  sessionCount: document.getElementById("sessionCount"),
  focusMinutes: document.getElementById("focusMinutes"),
  modeButtons: [...document.querySelectorAll(".mode")],
  taskForm: document.getElementById("taskForm"),
  taskInput: document.getElementById("taskInput"),
  taskList: document.getElementById("taskList"),
};

let mode = "focus";
let totalSeconds = MODES[mode].minutes * 60;
let remainingSeconds = totalSeconds;
let timerId = null;
let endTime = null;

const todayKey = () => new Date().toISOString().slice(0, 10);

function loadState() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
    return {
      tasks: Array.isArray(raw.tasks) ? raw.tasks : [],
      stats: raw.stats && raw.stats.date === todayKey()
        ? raw.stats
        : { date: todayKey(), sessions: 0, focusMinutes: 0 },
    };
  } catch {
    return { tasks: [], stats: { date: todayKey(), sessions: 0, focusMinutes: 0 } };
  }
}

let state = loadState();

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function render() {
  els.time.textContent = formatTime(remainingSeconds);
  document.title = `${formatTime(remainingSeconds)} · ${MODES[mode].label} — Study Focus Timer`;
  const progress = totalSeconds === 0 ? 0 : remainingSeconds / totalSeconds;
  els.ring.style.strokeDashoffset = String(RING_CIRCUMFERENCE * (1 - progress));
  els.startPause.textContent = timerId ? "⏸ Pause" : "▶ Start";
  els.sessionCount.textContent = String(state.stats.sessions);
  els.focusMinutes.textContent = `${state.stats.focusMinutes} min`;
  els.modeButtons.forEach((btn) =>
    btn.classList.toggle("active", btn.dataset.mode === mode)
  );
}

function renderTasks() {
  els.taskList.innerHTML = "";
  state.tasks.forEach((task, index) => {
    const li = document.createElement("li");
    if (task.done) li.className = "done";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.done;
    checkbox.addEventListener("change", () => {
      state.tasks[index].done = checkbox.checked;
      saveState();
      renderTasks();
    });

    const label = document.createElement("span");
    label.textContent = task.text;

    const del = document.createElement("button");
    del.className = "delete";
    del.textContent = "✕";
    del.title = "Delete task";
    del.addEventListener("click", () => {
      state.tasks.splice(index, 1);
      saveState();
      renderTasks();
    });

    li.append(checkbox, label, del);
    els.taskList.appendChild(li);
  });
}

function beep() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    [0, 0.25, 0.5].forEach((delay) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = 880;
      gain.gain.setValueAtTime(0.15, ctx.currentTime + delay);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + 0.2);
      osc.connect(gain).connect(ctx.destination);
      osc.start(ctx.currentTime + delay);
      osc.stop(ctx.currentTime + delay + 0.2);
    });
  } catch {
    /* Audio is a nice-to-have; ignore failures. */
  }
}

function stopTimer() {
  clearInterval(timerId);
  timerId = null;
  endTime = null;
}

function finishSession() {
  stopTimer();
  beep();
  if (mode === "focus") {
    state.stats.sessions += 1;
    state.stats.focusMinutes += MODES.focus.minutes;
    saveState();
    els.status.textContent = "🎉 Focus session complete — take a short break!";
    setMode(state.stats.sessions % 4 === 0 ? "long" : "short", false);
  } else {
    els.status.textContent = "Break over — ready for another focus session?";
    setMode("focus", false);
  }
  render();
}

function tick() {
  remainingSeconds = Math.max(0, Math.round((endTime - Date.now()) / 1000));
  render();
  if (remainingSeconds <= 0) finishSession();
}

function startPause() {
  if (timerId) {
    stopTimer();
    els.status.textContent = "Paused.";
  } else {
    endTime = Date.now() + remainingSeconds * 1000;
    timerId = setInterval(tick, 250);
    els.status.textContent = mode === "focus" ? "Focusing… you've got this 💪" : "Relax and recharge 🌿";
  }
  render();
}

function setMode(nextMode, announce = true) {
  stopTimer();
  mode = nextMode;
  totalSeconds = MODES[mode].minutes * 60;
  remainingSeconds = totalSeconds;
  if (announce) els.status.textContent = `${MODES[mode].label} — ready when you are.`;
  render();
}

els.startPause.addEventListener("click", startPause);
els.reset.addEventListener("click", () => setMode(mode));
els.modeButtons.forEach((btn) =>
  btn.addEventListener("click", () => setMode(btn.dataset.mode))
);

els.taskForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = els.taskInput.value.trim();
  if (!text) return;
  state.tasks.push({ text, done: false });
  els.taskInput.value = "";
  saveState();
  renderTasks();
});

document.addEventListener("keydown", (event) => {
  const typing = ["INPUT", "TEXTAREA"].includes(document.activeElement.tagName);
  if (event.code === "Space" && !typing) {
    event.preventDefault();
    startPause();
  }
});

render();
renderTasks();
