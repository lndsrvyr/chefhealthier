import { formatTimerSeconds } from '../content/nutrition.js';

/**
 * Shared wall-clock countdown timer manager so recipe cards and the detailed
 * recipe modal stay synchronized and support multiple simultaneous timers.
 */

const activeTimers = new Map(); // id -> { durationSec, remainingSec, status: 'idle'|'running'|'paused'|'done', endsAt, label, onUpdate, onComplete }
let globalTick = null;

function playDoneChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.16);
      gain.gain.setValueAtTime(0.0001, now + idx * 0.16);
      gain.gain.exponentialRampToValueAtTime(0.12, now + idx * 0.16 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.16 + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.16);
      osc.stop(now + idx * 0.16 + 0.5);
    });
    window.setTimeout(() => ctx.close?.().catch(() => {}), 1400);
  } catch {
    // Audio playback can be blocked without user interaction; silent fallback
  }
}

const listeners = new Set();

function notify(id) {
  const entry = activeTimers.get(id);
  if (!entry) return;
  for (const fn of listeners) {
    try { fn(id, entry); } catch {}
  }
}

function ensureTick() {
  if (globalTick) return;
  globalTick = window.setInterval(() => {
    let anyRunning = false;
    const now = Date.now();
    for (const [id, entry] of activeTimers.entries()) {
      if (entry.status !== 'running') continue;
      anyRunning = true;
      const remaining = Math.max(0, Math.ceil((entry.endsAt - now) / 1000));
      if (remaining !== entry.remainingSec) {
        entry.remainingSec = remaining;
        if (remaining <= 0) {
          entry.status = 'done';
          entry.endsAt = null;
          playDoneChime();
          notify(id);
        } else {
          notify(id);
        }
      }
    }
    if (!anyRunning && globalTick) {
      window.clearInterval(globalTick);
      globalTick = null;
    }
  }, 250);
}

export function getOrCreateTimer(id, durationSec, label = '') {
  const safeDuration = Math.max(5, Math.round(Number(durationSec) || 60));
  const existing = activeTimers.get(id);
  if (existing) return existing;
  const entry = {
    id,
    durationSec: safeDuration,
    remainingSec: safeDuration,
    status: 'idle',
    endsAt: null,
    label,
  };
  activeTimers.set(id, entry);
  return entry;
}

export function startOrPauseTimer(id, durationSec, label = '') {
  const entry = getOrCreateTimer(id, durationSec, label);
  if (entry.status === 'running') {
    entry.remainingSec = Math.max(0, Math.ceil((entry.endsAt - Date.now()) / 1000));
    entry.status = 'paused';
    entry.endsAt = null;
  } else {
    if (entry.remainingSec <= 0 || entry.status === 'done') {
      entry.remainingSec = entry.durationSec;
    }
    entry.status = 'running';
    entry.endsAt = Date.now() + entry.remainingSec * 1000;
    ensureTick();
  }
  notify(id);
  return entry;
}

export function resetTimer(id, durationSec, label = '') {
  const entry = getOrCreateTimer(id, durationSec, label);
  entry.status = 'idle';
  entry.remainingSec = entry.durationSec;
  entry.endsAt = null;
  notify(id);
  return entry;
}

export function adjustTimer(id, deltaSeconds, durationSec, label = '') {
  const entry = getOrCreateTimer(id, durationSec, label);
  const nextRemaining = Math.max(5, entry.remainingSec + deltaSeconds);
  entry.remainingSec = nextRemaining;
  if (entry.status === 'running') {
    entry.endsAt = Date.now() + nextRemaining * 1000;
  } else if (entry.status === 'done') {
    entry.status = 'paused';
  }
  if (nextRemaining > entry.durationSec || entry.status === 'idle') {
    entry.durationSec = nextRemaining;
  }
  notify(id);
  return entry;
}

export function subscribeTimers(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function timerProgressRatio(entry) {
  if (!entry || entry.durationSec <= 0) return 0;
  const elapsed = entry.durationSec - entry.remainingSec;
  return Math.max(0, Math.min(1, elapsed / entry.durationSec));
}

export function renderTimerStateInto(widgetEl, entry) {
  if (!widgetEl || !entry) return;
  const readout = widgetEl.querySelector('[data-timer-readout]');
  const toggleBtn = widgetEl.querySelector('[data-timer-toggle]');
  const progressBar = widgetEl.querySelector('[data-timer-progress]');
  const statusEl = widgetEl.querySelector('[data-timer-status]');

  if (readout) readout.textContent = formatTimerSeconds(entry.remainingSec);
  if (toggleBtn) {
    toggleBtn.textContent = entry.status === 'running'
      ? 'Pause'
      : entry.status === 'paused'
        ? 'Resume'
        : entry.status === 'done'
          ? 'Restart'
          : 'Start';
    toggleBtn.setAttribute('aria-pressed', String(entry.status === 'running'));
  }
  if (progressBar) {
    progressBar.style.transform = `scaleX(${timerProgressRatio(entry).toFixed(4)})`;
  }
  widgetEl.dataset.timerState = entry.status;
  if (statusEl) {
    if (entry.status === 'done') {
      statusEl.textContent = `${entry.label || 'Timer'} complete`;
      statusEl.hidden = false;
    } else if (entry.status === 'running') {
      statusEl.textContent = '';
      statusEl.hidden = true;
    } else {
      statusEl.textContent = '';
      statusEl.hidden = true;
    }
  }
}

/**
 * Binds all `[data-timer-id]` elements within `root` to the shared timer store
 * and keeps them live-updated whenever timers tick or are triggered elsewhere.
 */
export function bindTimerWidgets(root = document) {
  const widgets = Array.from(root.querySelectorAll('[data-timer-id]'));
  for (const widget of widgets) {
    if (widget.dataset.timerBound === 'true') continue;
    widget.dataset.timerBound = 'true';

    const id = widget.dataset.timerId;
    const duration = Number(widget.dataset.timerDuration) || 60;
    const label = widget.dataset.timerLabel || 'Step timer';
    const stepDelta = Number(widget.dataset.timerStep) || (duration < 120 ? 15 : 60);

    const entry = getOrCreateTimer(id, duration, label);
    renderTimerStateInto(widget, entry);

    widget.querySelector('[data-timer-toggle]')?.addEventListener('click', () => {
      startOrPauseTimer(id, duration, label);
    });
    widget.querySelector('[data-timer-reset]')?.addEventListener('click', () => {
      resetTimer(id, duration, label);
    });
    widget.querySelector('[data-timer-minus]')?.addEventListener('click', () => {
      adjustTimer(id, -stepDelta, duration, label);
    });
    widget.querySelector('[data-timer-plus]')?.addEventListener('click', () => {
      adjustTimer(id, stepDelta, duration, label);
    });
  }
}

// Keep every mounted timer widget on the page synchronized automatically
subscribeTimers((id, entry) => {
  const safeId = (typeof CSS !== 'undefined' && typeof CSS.escape === 'function')
    ? CSS.escape(id)
    : String(id).replace(/"/g, '\\"');
  const matches = document.querySelectorAll(`[data-timer-id="${safeId}"]`);
  matches.forEach(widget => renderTimerStateInto(widget, entry));
});
