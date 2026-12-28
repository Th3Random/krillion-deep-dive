import { createOceanCanvas } from './oceanCanvas.js';
import { createSoundEngine } from './audio.js';

const STORAGE_PROFILE = 'krillion_profile_v1';
const STORAGE_HISTORY = 'krillion_history_v1';

const BADGE_EMOJI = {
  krill: '🦐',
  nautilus: '🐚',
  angler: '🐠',
  manta: '🦈',
  squid: '🦑',
  narwhal: '🐋',
};

const PACK_EMOJI = {
  ocean: '🐋',
  geography: '🧭',
  science: '🪐',
  food: '🍋',
  culture: '🎭',
  words: '✒️',
};

const TIER_EMOJI = {
  plankton: '🟦',
  too_clever: '🟨',
  schooler: '🟩',
  rare: '🟧',
  deep_cut: '🟥',
  krillion: '🦐',
  miss: '⬜',
};

const OCEAN_ZONES = [
  { id: 'sunlight', name: 'Sunlight Zone', min: 0 },
  { id: 'twilight', name: 'Twilight Zone', min: 200 },
  { id: 'midnight', name: 'Midnight Zone', min: 1000 },
  { id: 'abyssal', name: 'Abyssal Zone', min: 4000 },
  { id: 'hadal', name: 'Hadal Trench', min: 6000 },
];

function getZone(depth) {
  for (let i = OCEAN_ZONES.length - 1; i >= 0; i -= 1) {
    if (depth >= OCEAN_ZONES[i].min) return OCEAN_ZONES[i];
  }
  return OCEAN_ZONES[0];
}

function loadJson(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveJson(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota / privacy errors
  }
}

function fmtMeters(m) {
  return `${Math.round(Number(m) || 0).toLocaleString('en-US')} m`;
}

function el(id) {
  return document.getElementById(id);
}

const state = {
  meta: null,
  profile: loadJson(STORAGE_PROFILE, { name: 'Deep Diver', badge: 'krill' }),
  history: loadJson(STORAGE_HISTORY, []),
  activeView: 'home',
  lbScope: 'daily',
  dive: null,
  timerHandle: null,
  timerEndsAt: 0,
  lastTickNow: 0,
  lastTickSec: 99,
  isStarting: false,
  isJudging: false,
  isRevealed: false,
  revealedAt: 0,
};

const ocean = createOceanCanvas(el('ocean-canvas'));
const sound = createSoundEngine();

// ======================== NAVIGATION & PROFILE ========================
function setZoneTheme(depth) {
  const zone = getZone(depth);
  document.documentElement.setAttribute('data-zone', zone.id);
  ocean.setDepth(depth);
  return zone;
}

function showView(viewId) {
  state.activeView = viewId;
  document.querySelectorAll('.view').forEach((sec) => {
    sec.classList.toggle('is-active', sec.id === `view-${viewId}`);
  });
  document.querySelectorAll('.nav-tab').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.view === viewId);
  });

  if (viewId !== 'play') {
    stopTimer();
    state.isJudging = false;
    state.isRevealed = false;
    if (viewId !== 'summary') {
      setZoneTheme(0);
    }
  }
  if (viewId === 'home') {
    renderDailyStatus();
  }
  if (viewId === 'leaderboard') {
    loadLeaderboard(state.lbScope);
  }
  if (viewId === 'log') {
    renderDiveLog();
  }
}

function renderProfileHeader() {
  el('header-badge-emoji').textContent = BADGE_EMOJI[state.profile.badge] || '🦐';
  el('header-diver-name').textContent = state.profile.name || 'Deep Diver';
  el('submit-diver-name').value = state.profile.name || 'Deep Diver';
}

function openProfileModal() {
  el('profile-name-input').value = state.profile.name || '';
  document.querySelectorAll('.badge-opt').forEach((btn) => {
    btn.classList.toggle('is-selected', btn.dataset.badge === state.profile.badge);
  });
  el('profile-modal').classList.remove('is-hidden');
  el('profile-name-input').focus();
}

function closeProfileModal() {
  el('profile-modal').classList.add('is-hidden');
}

function isProfileModalOpen() {
  return !el('profile-modal').classList.contains('is-hidden');
}

function renderDailyStatus() {
  const note = el('daily-best-note');
  if (!note || !state.meta?.daily?.diveKey) {
    note?.classList.add('is-hidden');
    return;
  }
  const todayRuns = state.history.filter(
    (h) => h.mode === 'daily' && h.diveKey === state.meta.daily.diveKey
  );
  if (todayRuns.length === 0) {
    note.classList.add('is-hidden');
    return;
  }
  const best = todayRuns.reduce((max, h) => Math.max(max, h.totalDepth || 0), 0);
  note.textContent = `Today’s best dive: ${fmtMeters(best)} (${getZone(best).name})`;
  note.classList.remove('is-hidden');
}

// ======================== META & PACKS ========================
async function fetchMeta() {
  try {
    const res = await fetch('/api/meta');
    if (!res.ok) return;
    const data = await res.json();
    state.meta = data;
    if (data.daily) {
      el('daily-meta-label').textContent = `DAILY DIVE #${data.daily.diveNumber} · ${data.daily.dateLabel.toUpperCase()}`;
    }
    renderPacks(data.packs || []);
    renderDailyStatus();
  } catch {
    el('daily-meta-label').textContent = 'DAILY DIVE';
  }
}

function renderPacks(packs) {
  const grid = el('packs-grid');
  grid.innerHTML = '';
  for (const pack of packs) {
    const card = document.createElement('article');
    card.className = 'pack-card surface-panel';

    const icon = document.createElement('div');
    icon.className = 'pack-icon';
    icon.textContent = PACK_EMOJI[pack.id] || '🌊';

    const title = document.createElement('h3');
    title.textContent = pack.title;

    const desc = document.createElement('p');
    desc.textContent = pack.subtitle;

    const footer = document.createElement('div');
    footer.className = 'pack-footer';

    const count = document.createElement('span');
    count.className = 'pack-count';
    count.textContent = `${pack.promptCount || 7} prompts`;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn btn-outline';
    btn.textContent = 'Dive Pack';
    btn.addEventListener('click', () => startDive('pack', pack.id, pack.title));

    footer.append(count, btn);
    card.append(icon, title, desc, footer);
    grid.appendChild(card);
  }
}

// ======================== DIVE GAME LOOP ========================
function stopTimer() {
  if (state.timerHandle) {
    window.clearInterval(state.timerHandle);
    state.timerHandle = null;
  }
}

function startTimer(seconds = 25) {
  stopTimer();
  const durationMs = seconds * 1000;
  const startNow = Date.now();
  state.timerEndsAt = startNow + durationMs;
  state.lastTickNow = startNow;
  state.lastTickSec = seconds + 1;

  const fill = el('timer-fill');
  const num = el('timer-num');
  fill.classList.remove('is-low');
  num.classList.remove('is-low');
  fill.style.width = '100%';
  num.textContent = `${seconds.toFixed(1)}s`;

  state.timerHandle = window.setInterval(() => {
    const now = Date.now();
    const delta = now - state.lastTickNow;
    state.lastTickNow = now;

    // Pause clock while waiting on server/AI verdict so network latency never steals time
    if (state.isJudging) {
      state.timerEndsAt += delta;
      return;
    }

    const remainingMs = Math.max(0, state.timerEndsAt - now);
    const remSec = remainingMs / 1000;
    const pct = (remainingMs / durationMs) * 100;

    fill.style.width = `${pct}%`;
    num.textContent = `${remSec.toFixed(1)}s`;

    const isLow = remSec <= 5 && remSec > 0;
    fill.classList.toggle('is-low', isLow);
    num.classList.toggle('is-low', isLow);

    if (isLow) {
      const whole = Math.ceil(remSec);
      if (whole < state.lastTickSec) {
        state.lastTickSec = whole;
        sound.tick();
      }
    }

    if (remainingMs <= 0) {
      stopTimer();
      handleTimeout();
    }
  }, 80);
}

function updateDepthHud(triggerPlunge = false) {
  const depth = state.dive?.totalDepth || 0;
  const points = state.dive?.totalPoints || 0;
  const krillions = state.dive?.krillionHits || 0;
  const zone = setZoneTheme(depth);

  const maxScale =
    state.dive?.mode === 'endless' ? Math.max(7000, depth + 1500) : 7000;
  const pct = Math.min(100, (depth / maxScale) * 100);

  el('gauge-depth').textContent = fmtMeters(depth);
  el('gauge-zone').textContent = zone.name;
  el('gauge-points').textContent = String(points);
  el('gauge-krillions').textContent = String(krillions);
  el('gauge-fill').style.height = `${pct}%`;
  el('gauge-diver').style.top = `${pct}%`;

  el('mobile-depth-val').textContent = fmtMeters(depth);
  el('mobile-zone-val').textContent = zone.name;
  el('mobile-pts-val').textContent = `${points} pts`;
  el('mobile-depth-fill').style.width = `${pct}%`;

  if (triggerPlunge) {
    const diver = el('gauge-diver');
    diver.classList.remove('is-plunging');
    void diver.offsetWidth;
    diver.classList.add('is-plunging');
  }
}

function renderPips() {
  const wrap = el('round-pips');
  wrap.innerHTML = '';
  if (!state.dive || state.dive.mode === 'endless') return;
  const total = state.dive.prompts.length;
  for (let i = 0; i < total; i += 1) {
    const pip = document.createElement('span');
    pip.className = 'round-pip';
    const round = state.dive.rounds[i];
    if (round) {
      pip.classList.add(`p-${round.tierId || 'miss'}`);
    } else if (i === state.dive.index) {
      pip.classList.add('is-current');
    }
    wrap.appendChild(pip);
  }
}

async function startDive(mode, packId = '', packTitle = '') {
  if (state.isStarting) return;
  state.isStarting = true;
  state.dive = null;
  showView('play');
  el('prompt-question').textContent = 'Preparing your dive…';
  el('prompt-hint').textContent = '';
  el('reveal-panel').classList.add('is-hidden');
  el('answer-form').classList.remove('is-hidden');
  el('prompt-footer-row').classList.remove('is-hidden');
  el('feedback-line').textContent = '';
  el('answer-input').disabled = true;
  el('btn-submit-answer').disabled = true;

  try {
    const res = await fetch('/api/dive', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mode, packId }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Could not start dive.');
    }

    const modeLabels = {
      daily: `DAILY DIVE #${data.diveNumber || ''}`.trim(),
      classic: 'CLASSIC DIVE',
      endless: 'ENDLESS DESCENT',
      pack: (packTitle || packId || 'PACK DIVE').toUpperCase(),
    };

    state.dive = {
      sessionId: data.sessionId,
      mode: data.mode,
      packId: data.packId || '',
      packTitle: packTitle || '',
      diveKey: data.diveKey,
      diveNumber: data.diveNumber,
      modeLabel: modeLabels[data.mode] || 'DIVE',
      prompts: data.prompts || [],
      seenIds: (data.prompts || []).map((p) => p.id),
      index: 0,
      rounds: [],
      totalPoints: 0,
      totalDepth: 0,
      krillionHits: 0,
      persistent: Boolean(data.persistent),
      posted: false,
    };

    updateDepthHud(false);
    renderCurrentPrompt();
  } catch (err) {
    el('prompt-question').textContent = 'Could not launch dive.';
    el('feedback-line').textContent = err instanceof Error ? err.message : 'Please try again.';
  } finally {
    state.isStarting = false;
  }
}

function renderCurrentPrompt() {
  if (!state.dive) return;
  const prompt = state.dive.prompts[state.dive.index];
  if (!prompt) {
    finishDive();
    return;
  }

  state.isRevealed = false;
  state.isJudging = false;

  el('play-mode-label').textContent = state.dive.modeLabel;
  el('play-round-label').textContent =
    state.dive.mode === 'endless'
      ? `Prompt ${state.dive.index + 1}`
      : `Prompt ${state.dive.index + 1} / ${state.dive.prompts.length}`;

  el('prompt-category').textContent = prompt.category;
  el('prompt-question').textContent = prompt.question;
  el('prompt-hint').textContent = prompt.hint || '';

  const input = el('answer-input');
  input.value = '';
  input.disabled = false;
  input.classList.remove('is-checking');
  el('btn-submit-answer').disabled = false;
  el('btn-submit-answer').textContent = 'Dive';
  el('feedback-line').textContent = '';
  el('feedback-line').classList.remove('is-success');

  el('answer-form').classList.remove('is-hidden');
  el('prompt-footer-row').classList.remove('is-hidden');
  el('btn-surface-endless').classList.toggle('is-hidden', state.dive.mode !== 'endless' || state.dive.rounds.length === 0);
  el('reveal-panel').classList.add('is-hidden');

  renderPips();
  sound.sonarPing();
  startTimer(prompt.timerSeconds || 25);
  window.setTimeout(() => input.focus(), 40);
}

function triggerShake() {
  const card = el('prompt-card');
  card.classList.remove('is-shaking');
  void card.offsetWidth;
  card.classList.add('is-shaking');
}

function showReveal(payload, prompt) {
  if (state.isRevealed) return;
  state.isRevealed = true;
  state.revealedAt = Date.now();
  stopTimer();

  el('answer-form').classList.add('is-hidden');
  el('prompt-footer-row').classList.add('is-hidden');

  const panel = el('reveal-panel');
  panel.setAttribute('data-tier', payload.timedOut ? 'miss' : payload.tier);
  panel.classList.remove('is-hidden');

  if (payload.timedOut) {
    el('reveal-emoji').textContent = '💨';
    el('reveal-tier').textContent = 'Miss — Surfaced';
    el('reveal-answer').textContent = 'Time ran out before locking an answer.';
    el('reveal-depth').textContent = '+0 m';
    el('reveal-points').textContent = '+0 pts';
    el('reveal-tagline').textContent = 'No depth gained on this prompt.';
    el('reveal-meta-row').classList.add('is-hidden');
  } else {
    el('reveal-emoji').textContent = payload.emoji || '🌊';
    el('reveal-tier').textContent = payload.tierLabel;
    el('reveal-answer').textContent = payload.canonicalAnswer;
    el('reveal-depth').textContent = `+${fmtMeters(payload.depthMeters)}`;
    el('reveal-points').textContent = `+${payload.points} pts`;
    el('reveal-tagline').textContent = payload.funNote || payload.tagline || '';

    const sourceNames = {
      curated: 'Verified Dive Bank',
      community: 'Community Discovery',
      ai: 'Deep Judge Verified',
      open: 'Open Archive Verified',
    };
    el('reveal-crowd').textContent = `${payload.crowdPct}% pick rarity`;
    el('reveal-source').textContent = sourceNames[payload.verifiedVia] || 'Verified';
    el('reveal-meta-row').classList.remove('is-hidden');
  }

  const fk = payload.featuredKrillion || {};
  el('callout-answer').textContent = fk.answer || '—';
  el('callout-fact').textContent = fk.funFact || '';
  el('krillion-callout').classList.toggle('is-hidden', !fk.answer);

  const isLastStandard =
    state.dive.mode !== 'endless' &&
    state.dive.index >= state.dive.prompts.length - 1;
  el('btn-next-round').textContent = isLastStandard
    ? 'See Final Depth'
    : 'Next Prompt';
  el('btn-endless-finish').classList.toggle('is-hidden', state.dive.mode !== 'endless');

  state.dive.rounds.push({
    promptId: prompt.id,
    question: prompt.question,
    answer: payload.timedOut ? '—' : payload.canonicalAnswer,
    tierId: payload.timedOut ? 'miss' : payload.tier,
    tierLabel: payload.timedOut ? 'Miss' : payload.tierLabel,
    emoji: payload.timedOut ? '⬜' : payload.emoji || TIER_EMOJI[payload.tier] || '🌊',
    points: payload.points || 0,
    depthMeters: payload.depthMeters || 0,
    featuredKrillion: fk,
  });

  state.dive.totalPoints += payload.points || 0;
  state.dive.totalDepth += payload.depthMeters || 0;
  if (!payload.timedOut && payload.tier === 'krillion') {
    state.dive.krillionHits += 1;
  }

  renderPips();
  updateDepthHud(!payload.timedOut);

  if (payload.timedOut) {
    sound.timeout();
  } else {
    sound.reveal(payload.tier);
    ocean.triggerDiveBurst(payload.points || 30);
  }

  window.setTimeout(() => {
    if (state.activeView === 'play' && state.isRevealed) {
      el('btn-next-round').focus();
    }
  }, 180);
}

async function submitAnswer(rawAnswer) {
  if (!state.dive || state.isJudging || state.isRevealed) return;
  const prompt = state.dive.prompts[state.dive.index];
  if (!prompt) return;

  const trimmed = rawAnswer.trim();
  if (!trimmed) {
    el('feedback-line').textContent = 'Type an answer before diving.';
    triggerShake();
    return;
  }

  const activeSessionId = state.dive.sessionId;
  state.isJudging = true;
  el('answer-input').classList.add('is-checking');
  el('btn-submit-answer').disabled = true;
  el('btn-submit-answer').textContent = 'Checking…';
  el('feedback-line').textContent = '';

  try {
    const res = await fetch('/api/judge', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sessionId: activeSessionId,
        promptId: prompt.id,
        answer: trimmed,
      }),
    });
    const data = await res.json();

    // Ignore stale response if player exited or started a new dive
    if (!state.dive || state.dive.sessionId !== activeSessionId || state.activeView !== 'play') {
      return;
    }

    if (data.accepted) {
      showReveal(data, prompt);
    } else {
      sound.reject();
      triggerShake();
      el('feedback-line').textContent = data.reason || `Couldn't accept "${trimmed}" — try another!`;
      el('answer-input').select();
    }
  } catch {
    if (state.dive && state.dive.sessionId === activeSessionId) {
      el('feedback-line').textContent = 'Connection hiccup — try submitting again.';
    }
  } finally {
    state.isJudging = false;
    el('answer-input').classList.remove('is-checking');
    el('btn-submit-answer').disabled = false;
    el('btn-submit-answer').textContent = 'Dive';
  }
}

async function handleTimeout() {
  if (!state.dive || state.isRevealed || state.isJudging) return;
  const prompt = state.dive.prompts[state.dive.index];
  if (!prompt) return;

  const activeSessionId = state.dive.sessionId;
  state.isJudging = true;
  el('answer-input').disabled = true;
  el('btn-submit-answer').disabled = true;

  try {
    const res = await fetch('/api/judge', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sessionId: activeSessionId,
        promptId: prompt.id,
        timedOut: true,
      }),
    });
    const data = await res.json();
    if (!state.dive || state.dive.sessionId !== activeSessionId || state.activeView !== 'play') {
      return;
    }
    showReveal({ ...data, timedOut: true }, prompt);
  } catch {
    if (state.dive && state.dive.sessionId === activeSessionId && state.activeView === 'play') {
      showReveal({ timedOut: true, points: 0, depthMeters: 0 }, prompt);
    }
  } finally {
    state.isJudging = false;
  }
}

async function nextRound() {
  if (!state.dive) return;
  const activeSessionId = state.dive.sessionId;

  if (state.dive.mode === 'endless') {
    el('btn-next-round').disabled = true;
    try {
      const res = await fetch('/api/dive/next', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId: activeSessionId,
          seenPromptIds: state.dive.seenIds,
        }),
      });
      const data = await res.json();
      if (!state.dive || state.dive.sessionId !== activeSessionId || state.activeView !== 'play') {
        return;
      }
      if (data.prompt) {
        state.dive.prompts.push(data.prompt);
        state.dive.seenIds.push(data.prompt.id);
        state.dive.index += 1;
        renderCurrentPrompt();
      } else {
        finishDive();
      }
    } catch {
      if (state.dive && state.dive.sessionId === activeSessionId) {
        finishDive();
      }
    } finally {
      el('btn-next-round').disabled = false;
    }
    return;
  }

  state.dive.index += 1;
  if (state.dive.index >= state.dive.prompts.length) {
    finishDive();
  } else {
    renderCurrentPrompt();
  }
}

// ======================== SUMMARY & SHARE ========================
function recordHistoryEntry(dive) {
  const entry = {
    date: new Date().toISOString(),
    dateStr: new Date().toISOString().slice(0, 10),
    diveKey: dive.diveKey,
    mode: dive.mode,
    modeLabel: dive.modeLabel,
    totalDepth: dive.totalDepth,
    totalPoints: dive.totalPoints,
    krillionHits: dive.krillionHits,
    roundsCount: dive.rounds.length,
  };
  state.history.unshift(entry);
  state.history = state.history.slice(0, 50);
  saveJson(STORAGE_HISTORY, state.history);
}

function finishDive() {
  stopTimer();
  if (!state.dive) return;

  recordHistoryEntry(state.dive);
  renderDailyStatus();

  const zone = setZoneTheme(state.dive.totalDepth);
  el('summary-mode-label').textContent = state.dive.modeLabel;
  el('summary-depth').textContent = fmtMeters(state.dive.totalDepth);
  el('summary-zone').textContent = zone.name;
  el('summary-points').textContent = String(state.dive.totalPoints);
  el('summary-count').textContent = String(state.dive.rounds.length);
  el('summary-krillions').textContent = String(state.dive.krillionHits);
  el('share-status').textContent = '';

  el('submit-diver-name').value = state.profile.name || 'Deep Diver';
  el('submit-score-status').textContent = '';
  el('submit-score-status').classList.remove('is-success');
  el('btn-post-score').disabled = false;
  el('btn-post-score').textContent = 'Post Depth';

  const list = el('summary-rounds-list');
  list.innerHTML = '';
  for (const r of state.dive.rounds) {
    const row = document.createElement('div');
    row.className = 'round-item';

    const emo = document.createElement('div');
    emo.className = 'round-item-emoji';
    emo.textContent = r.emoji || TIER_EMOJI[r.tierId] || '⬜';

    const mid = document.createElement('div');
    const qEl = document.createElement('div');
    qEl.className = 'round-item-q';
    qEl.textContent = r.question;
    const aEl = document.createElement('div');
    aEl.className = 'round-item-a';
    aEl.textContent = `${r.answer} · ${r.tierLabel}`;
    mid.append(qEl, aEl);
    if (r.featuredKrillion?.answer) {
      const kEl = document.createElement('div');
      kEl.className = 'round-item-k';
      kEl.textContent = `Krillion pick: ${r.featuredKrillion.answer}`;
      mid.appendChild(kEl);
    }

    const pts = document.createElement('div');
    pts.className = 'round-item-pts';
    const depthStrong = document.createElement('strong');
    depthStrong.textContent = `+${fmtMeters(r.depthMeters)}`;
    const ptsSpan = document.createElement('span');
    ptsSpan.textContent = `+${r.points} pts`;
    pts.append(depthStrong, ptsSpan);

    row.append(emo, mid, pts);
    list.appendChild(row);
  }

  showView('summary');
  ocean.triggerDiveBurst(Math.min(90, state.dive.totalPoints));
}

function buildShareText() {
  if (!state.dive) return '';
  const emojis = state.dive.rounds
    .map((r) => TIER_EMOJI[r.tierId] || '⬜')
    .join('');
  const header =
    state.dive.mode === 'daily'
      ? `KRILLION Daily #${state.dive.diveNumber || ''}`.trim()
      : `KRILLION ${state.dive.modeLabel}`;
  const zone = getZone(state.dive.totalDepth);
  return `${header}\n${fmtMeters(state.dive.totalDepth)} · ${zone.name} (${state.dive.totalPoints} pts)\n${emojis}`;
}

async function copyShareGrid() {
  const text = buildShareText();
  try {
    await navigator.clipboard.writeText(text);
    el('share-status').textContent = 'Copied dive summary grid to clipboard!';
  } catch {
    el('share-status').textContent = text;
  }
}

async function postScoreToLeaderboard(evt) {
  evt.preventDefault();
  if (!state.dive || state.dive.posted) return;

  const name = el('submit-diver-name').value.trim() || state.profile.name || 'Deep Diver';
  state.profile.name = name.slice(0, 24);
  saveJson(STORAGE_PROFILE, state.profile);
  renderProfileHeader();

  el('btn-post-score').disabled = true;
  el('btn-post-score').textContent = 'Posting…';
  el('submit-score-status').textContent = '';

  try {
    const res = await fetch('/api/leaderboard', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sessionId: state.dive.sessionId,
        diverName: state.profile.name,
        diverBadge: state.profile.badge,
      }),
    });
    const data = await res.json();
    if (data.saved) {
      state.dive.posted = true;
      el('btn-post-score').textContent = `Posted (#${data.rank})`;
      el('submit-score-status').classList.add('is-success');
      el('submit-score-status').textContent = `You're ranked #${data.rank} on this leaderboard!`;
    } else {
      el('btn-post-score').disabled = false;
      el('btn-post-score').textContent = 'Post Depth';
      el('submit-score-status').textContent = data.message || data.error || 'Could not post score yet.';
    }
  } catch {
    el('btn-post-score').disabled = false;
    el('btn-post-score').textContent = 'Post Depth';
    el('submit-score-status').textContent = 'Network error — please try again.';
  }
}

// ======================== LEADERBOARD & LOG ========================
async function loadLeaderboard(scope = 'daily') {
  state.lbScope = scope;
  const tabs = [
    { id: 'tab-lb-daily', scope: 'daily' },
    { id: 'tab-lb-all', scope: 'all_time' },
    { id: 'tab-lb-endless', scope: 'endless' },
  ];
  for (const t of tabs) {
    const active = t.scope === scope;
    el(t.id).classList.toggle('is-active', active);
    el(t.id).setAttribute('aria-selected', String(active));
  }

  const tbody = el('lb-tbody');
  const msg = el('leaderboard-message');
  const table = el('lb-table');
  tbody.innerHTML = '';
  msg.classList.add('is-hidden');
  table.classList.remove('is-hidden');

  try {
    const res = await fetch(`/api/leaderboard?scope=${encodeURIComponent(scope)}`);
    const data = await res.json();

    if (!data.dbBound) {
      table.classList.add('is-hidden');
      msg.classList.remove('is-hidden');
      msg.textContent =
        data.message || 'Global rankings will activate once the database is connected.';
      return;
    }

    if (!data.entries || data.entries.length === 0) {
      table.classList.add('is-hidden');
      msg.classList.remove('is-hidden');
      if (scope === 'daily') {
        msg.textContent = 'No dives posted yet today. Finish today’s Daily Dive to claim #1!';
      } else if (scope === 'endless') {
        msg.textContent = 'No Endless dives posted yet. Surface from an Endless Descent to claim #1!';
      } else {
        msg.textContent = 'No 7-prompt dives posted yet. Be the first diver on the chart!';
      }
      return;
    }

    for (const row of data.entries) {
      const tr = document.createElement('tr');
      const rankTd = document.createElement('td');
      rankTd.className = 'num';
      rankTd.textContent = row.rank === 1 ? '🥇' : row.rank === 2 ? '🥈' : row.rank === 3 ? '🥉' : `#${row.rank}`;

      const diverTd = document.createElement('td');
      const diverWrap = document.createElement('span');
      diverWrap.className = 'lb-diver';
      diverWrap.textContent = `${BADGE_EMOJI[row.diverBadge] || '🦐'} ${row.diverName}`;
      diverTd.appendChild(diverWrap);

      const modeTd = document.createElement('td');
      modeTd.textContent = row.mode === 'daily' ? 'Daily' : row.mode === 'endless' ? 'Endless' : row.mode === 'pack' ? 'Pack' : 'Classic';

      const depthTd = document.createElement('td');
      depthTd.className = 'num';
      depthTd.textContent = fmtMeters(row.totalDepth);

      const ptsTd = document.createElement('td');
      ptsTd.className = 'num';
      ptsTd.textContent = String(row.totalPoints);

      const krillTd = document.createElement('td');
      krillTd.className = 'num';
      krillTd.textContent = String(row.krillionHits);

      tr.append(rankTd, diverTd, modeTd, depthTd, ptsTd, krillTd);
      tbody.appendChild(tr);
    }
  } catch {
    table.classList.add('is-hidden');
    msg.classList.remove('is-hidden');
    msg.textContent = 'Could not load the leaderboard right now.';
  }
}

function computeDailyStreak(history) {
  const dailyDates = [...new Set(history.filter((h) => h.mode === 'daily').map((h) => h.dateStr))].sort().reverse();
  if (dailyDates.length === 0) return 0;
  let streak = 0;
  const cursor = new Date();
  const today = cursor.toISOString().slice(0, 10);
  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  if (dailyDates[0] !== today && dailyDates[0] !== yesterday) return 0;
  let checkMs = Date.parse(`${dailyDates[0]}T00:00:00Z`);
  for (const ds of dailyDates) {
    const cur = new Date(checkMs).toISOString().slice(0, 10);
    if (ds === cur) {
      streak += 1;
      checkMs -= 86400000;
    } else {
      break;
    }
  }
  return streak;
}

function renderDiveLog() {
  const best = state.history.reduce((m, h) => Math.max(m, h.totalDepth || 0), 0);
  const totalKrill = state.history.reduce((s, h) => s + (h.krillionHits || 0), 0);
  el('log-best-depth').textContent = fmtMeters(best);
  el('log-total-dives').textContent = String(state.history.length);
  el('log-streak').textContent = String(computeDailyStreak(state.history));
  el('log-total-krillions').textContent = String(totalKrill);

  const list = el('log-history-list');
  list.innerHTML = '';
  if (state.history.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'empty-state';
    empty.textContent = 'Your completed dives will appear here. Start a dive to log your first depth.';
    list.appendChild(empty);
    return;
  }

  for (const item of state.history.slice(0, 20)) {
    const row = document.createElement('div');
    row.className = 'history-item';

    const left = document.createElement('div');
    const title = document.createElement('strong');
    title.textContent = item.modeLabel || item.mode;
    const meta = document.createElement('div');
    meta.className = 'history-meta';
    meta.textContent = `${item.dateStr} · ${item.roundsCount} prompts · ${item.krillionHits} 🦐`;
    left.append(title, meta);

    const right = document.createElement('div');
    right.className = 'history-score';
    right.textContent = fmtMeters(item.totalDepth);

    row.append(left, right);
    list.appendChild(row);
  }
}

// ======================== EVENT WIRING ========================
function init() {
  renderProfileHeader();
  fetchMeta();

  el('btn-home').addEventListener('click', () => showView('home'));
  document.querySelectorAll('.nav-tab').forEach((btn) => {
    btn.addEventListener('click', () => showView(btn.dataset.view));
  });

  el('btn-start-daily').addEventListener('click', () => startDive('daily'));
  el('btn-start-classic').addEventListener('click', () => startDive('classic'));
  el('btn-card-classic').addEventListener('click', () => startDive('classic'));
  el('btn-start-endless').addEventListener('click', () => startDive('endless'));
  el('btn-card-packs').addEventListener('click', () => showView('packs'));

  el('btn-quit-dive').addEventListener('click', () => showView('home'));
  el('btn-skip-prompt').addEventListener('click', () => {
    stopTimer();
    handleTimeout();
  });
  el('btn-surface-endless').addEventListener('click', finishDive);
  el('btn-endless-finish').addEventListener('click', finishDive);
  el('btn-next-round').addEventListener('click', nextRound);

  el('answer-form').addEventListener('submit', (e) => {
    e.preventDefault();
    submitAnswer(el('answer-input').value);
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isProfileModalOpen()) {
      closeProfileModal();
      return;
    }
    if (
      state.activeView === 'play' &&
      state.isRevealed &&
      !isProfileModalOpen() &&
      e.key === 'Enter' &&
      Date.now() - state.revealedAt >= 220 &&
      document.activeElement?.tagName !== 'BUTTON'
    ) {
      e.preventDefault();
      nextRound();
    }
  });

  el('btn-copy-share').addEventListener('click', copyShareGrid);
  el('btn-play-again').addEventListener('click', () => {
    if (state.dive) {
      startDive(state.dive.mode, state.dive.packId, state.dive.packTitle);
    } else {
      startDive('classic');
    }
  });
  el('btn-summary-board').addEventListener('click', () => {
    if (state.dive?.mode === 'daily') {
      state.lbScope = 'daily';
    } else if (state.dive?.mode === 'endless') {
      state.lbScope = 'endless';
    } else {
      state.lbScope = 'all_time';
    }
    showView('leaderboard');
  });
  el('leaderboard-submit-form').addEventListener('submit', postScoreToLeaderboard);

  el('tab-lb-daily').addEventListener('click', () => loadLeaderboard('daily'));
  el('tab-lb-all').addEventListener('click', () => loadLeaderboard('all_time'));
  el('tab-lb-endless').addEventListener('click', () => loadLeaderboard('endless'));

  el('btn-sound').addEventListener('click', () => {
    const next = !sound.isEnabled();
    sound.setEnabled(next);
    el('btn-sound').setAttribute('aria-pressed', String(next));
    el('icon-sound-on').classList.toggle('is-hidden', !next);
    el('icon-sound-off').classList.toggle('is-hidden', next);
  });

  el('btn-profile-open').addEventListener('click', openProfileModal);
  el('btn-profile-close').addEventListener('click', closeProfileModal);
  el('profile-modal').addEventListener('click', (e) => {
    if (e.target === el('profile-modal')) closeProfileModal();
  });

  document.querySelectorAll('.badge-opt').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.badge-opt').forEach((b) => b.classList.remove('is-selected'));
      btn.classList.add('is-selected');
    });
  });

  el('profile-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const selectedBadge = document.querySelector('.badge-opt.is-selected')?.dataset.badge || 'krill';
    const nextName = el('profile-name-input').value.trim().slice(0, 24) || 'Deep Diver';
    state.profile = { name: nextName, badge: selectedBadge };
    saveJson(STORAGE_PROFILE, state.profile);
    renderProfileHeader();
    closeProfileModal();
  });
}

init();
