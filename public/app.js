import { createSoundEngine } from './audio.js';
import { createOceanCanvas } from './oceanCanvas.js';

const STORAGE_KEYS = {
  profile: 'krillion_profile_v1',
  history: 'krillion_history_v1',
  seen: 'krillion_seen_prompts_v2',
  sound: 'krillion_sound_v1',
};

const TIER_COLORS = {
  plankton: '#7fa6c2',
  too_clever: '#f0a843',
  schooler: '#3fe0ff',
  rare: '#4bf5a8',
  deep_cut: '#ff5c7c',
  krillion: '#ffe066',
  miss: '#4e6375',
};

const TIER_EMOJI = {
  plankton: '🟦',
  too_clever: '🟨',
  schooler: '🟩',
  rare: '🟧',
  deep_cut: '🟥',
  krillion: '🦐',
  miss: '⬛',
};

const BADGES = [
  { id: 'krill', emoji: '🦐', label: 'Krill' },
  { id: 'nautilus', emoji: '🐚', label: 'Nautilus' },
  { id: 'angler', emoji: '🐡', label: 'Angler' },
  { id: 'manta', emoji: '🦈', label: 'Manta' },
  { id: 'squid', emoji: '🦑', label: 'Squid' },
  { id: 'narwhal', emoji: '🐋', label: 'Narwhal' },
];

const RING_CIRCUMFERENCE = 2 * Math.PI * 20; // r=20 -> 125.66

const state = {
  view: 'title',       // 'title' | 'play' | 'report'
  phase: 'idle',       // 'idle' | 'prompt' | 'diving' | 'reveal'
  mode: 'daily',       // 'daily' | 'classic' | 'endless' | 'pack'
  packId: '',
  diveKey: '',
  sessionId: '',
  prompts: [],
  seenInSession: [],
  roundIndex: 0,
  rounds: [],
  depth: 0,
  points: 0,
  krillionHits: 0,
  airTanks: 3,
  isJudging: false,
  timerMs: 25000,
  remainingMs: 25000,
  lastTickTs: 0,
  timerRaf: 0,
  lastSecondBeep: -1,
  diveToken: 0,
  revealReadyAt: 0,
  activeModal: null,
  lbScope: 'daily',
  postedSessionIds: new Set(),
  meta: null,
  profile: { name: 'Deep Diver', badge: 'krill' },
};

const $ = (id) => document.getElementById(id);

const el = {
  canvas: $('ocean-canvas'),
  viewTitle: $('view-title'),
  viewPlay: $('view-play'),
  viewReport: $('view-report'),

  btnMenuOpen: $('btn-menu-open'),
  btnSound: $('btn-sound'),
  iconSoundOn: $('icon-sound-on'),
  iconSoundOff: $('icon-sound-off'),
  btnTopStandings: $('btn-top-standings'),
  btnProfileOpen: $('btn-profile-open'),
  headerBadgeEmoji: $('header-badge-emoji'),

  btnHowToPlay: $('btn-how-to-play'),
  btnStartDaily: $('btn-start-daily'),
  btnStartClassic: $('btn-start-classic'),
  btnOpenPacks: $('btn-open-packs'),
  btnStartEndless: $('btn-start-endless'),
  btnOpenStandings: $('btn-open-standings'),
  titleMetaStrip: $('title-meta-strip'),
  dailyBestNote: $('daily-best-note'),

  hudDepth: $('hud-depth'),
  hudScore: $('hud-score'),
  hudPips: $('hud-pips'),
  hudTanks: $('hud-tanks'),
  hudRoundLabel: $('hud-round-label'),

  promptStage: $('prompt-stage'),
  promptKicker: $('prompt-kicker'),
  promptCategory: $('prompt-category'),
  promptQuestion: $('prompt-question'),
  promptHint: $('prompt-hint'),
  feedbackLine: $('feedback-line'),

  inputDock: $('input-dock'),
  answerForm: $('answer-form'),
  answerInput: $('answer-input'),
  btnSubmit: $('btn-submit-answer'),
  btnSkip: $('btn-skip-prompt'),
  btnSurfaceEndless: $('btn-surface-endless'),
  timerRing: document.querySelector('.timer-ring'),
  timerRingFg: $('timer-ring-fg'),
  timerNum: $('timer-num'),
  timerFill: $('timer-fill'),

  revealOverlay: $('reveal-overlay'),
  revealContent: $('reveal-content'),
  revealTier: $('reveal-tier'),
  revealAnswer: $('reveal-answer'),
  revealStats: $('reveal-stats'),
  revealNote: $('reveal-note'),
  revealGem: $('reveal-gem'),
  revealCtaBar: $('reveal-cta-bar'),
  btnNextRound: $('btn-next-round'),

  reportKicker: $('report-kicker'),
  reportZone: $('report-zone'),
  reportDepth: $('report-depth'),
  reportScore: $('report-score'),
  reportKrillions: $('report-krillions'),
  reportStatus: $('report-status'),
  reportBreakdown: $('report-breakdown'),
  btnCopyResult: $('btn-copy-result'),
  btnCopyDiscord: $('btn-copy-discord'),
  btnPostStandings: $('btn-post-standings'),
  btnDiveAgain: $('btn-dive-again'),
  btnReportHome: $('btn-report-home'),

  modalBackdrop: $('modal-backdrop'),
  modalMenu: $('modal-menu'),
  modalHowto: $('modal-howto'),
  modalPacks: $('modal-packs'),
  modalStandings: $('modal-standings'),
  modalLog: $('modal-log'),
  modalProfile: $('modal-profile'),

  packsPoolSummary: $('packs-pool-summary'),
  packsGrid: $('packs-grid'),
  btnMintPrompt: $('btn-mint-prompt'),
  mintStatus: $('mint-status'),
  lbBody: $('lb-body'),
  logStats: $('log-stats'),
  logSeenText: $('log-seen-text'),
  logHistory: $('log-history'),
  btnResetSeen: $('btn-reset-seen'),
  profileForm: $('profile-form'),
  profileNameInput: $('profile-name-input'),
  badgeGrid: $('badge-grid'),
};

const sound = createSoundEngine();
const ocean = createOceanCanvas(el.canvas);

// ---------- LocalStorage helpers ----------
function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, val) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {
    // Ignore storage quota errors
  }
}

function loadProfile() {
  const saved = readJson(STORAGE_KEYS.profile, null);
  if (saved && typeof saved.name === 'string') {
    const badgeOk = BADGES.some((b) => b.id === saved.badge);
    state.profile = {
      name: saved.name.slice(0, 24) || 'Deep Diver',
      badge: badgeOk ? saved.badge : 'krill',
    };
  }
  const badgeObj = BADGES.find((b) => b.id === state.profile.badge) || BADGES[0];
  el.headerBadgeEmoji.textContent = badgeObj.emoji;
}

function getSeenIds() {
  const arr = readJson(STORAGE_KEYS.seen, []);
  return Array.isArray(arr) ? arr.filter((x) => typeof x === 'string') : [];
}

function markSeenIds(ids, resetFirst = false) {
  const base = resetFirst ? [] : getSeenIds();
  const set = new Set(base);
  for (const id of ids) {
    if (typeof id === 'string' && id) set.add(id);
  }
  writeJson(STORAGE_KEYS.seen, [...set].slice(-600));
}

function getHistory() {
  const h = readJson(STORAGE_KEYS.history, null);
  if (h && Array.isArray(h.dives)) return h;
  return { dives: [], streak: 0, lastDailyDate: '', bestDepth: 0, totalKrillions: 0 };
}

function recordDiveHistory(entry) {
  const hist = getHistory();
  hist.dives.unshift(entry);
  hist.dives = hist.dives.slice(0, 40);
  hist.bestDepth = Math.max(hist.bestDepth || 0, entry.depth || 0);
  hist.totalKrillions = (hist.totalKrillions || 0) + (entry.krillionHits || 0);

  if (entry.mode === 'daily' && entry.dateStr) {
    if (hist.lastDailyDate !== entry.dateStr) {
      const prev = hist.lastDailyDate ? new Date(`${hist.lastDailyDate}T00:00:00Z`) : null;
      const cur = new Date(`${entry.dateStr}T00:00:00Z`);
      const diffDays = prev ? Math.round((cur - prev) / 86400000) : 99;
      hist.streak = diffDays === 1 ? (hist.streak || 0) + 1 : 1;
      hist.lastDailyDate = entry.dateStr;
    }
  }

  writeJson(STORAGE_KEYS.history, hist);
  refreshTitleMeta();
}

function getZoneName(depth) {
  if (depth >= 6000) return 'HADAL TRENCH';
  if (depth >= 4000) return 'ABYSSAL PLAIN';
  if (depth >= 1000) return 'MIDNIGHT ZONE';
  if (depth >= 200) return 'TWILIGHT ZONE';
  return 'SUNLIGHT ZONE';
}

function clearNode(node) {
  while (node.firstChild) node.removeChild(node.firstChild);
}

// ---------- Views & Modals ----------
function setView(viewName) {
  state.view = viewName;
  document.body.classList.toggle('in-play', viewName === 'play');
  document.body.classList.toggle('in-report', viewName === 'report');
  el.viewTitle.classList.toggle('is-active', viewName === 'title');
  el.viewPlay.classList.toggle('is-active', viewName === 'play');
  el.viewReport.classList.toggle('is-active', viewName === 'report');
  if (viewName === 'title') {
    state.phase = 'idle';
    ocean.clearReveal();
    ocean.setPhase('title');
    stopTimer();
    refreshTitleMeta();
  }
}

function openModal(name) {
  closeModal(false);
  state.activeModal = name;
  stopTimer();
  const map = {
    menu: el.modalMenu,
    howto: el.modalHowto,
    packs: el.modalPacks,
    standings: el.modalStandings,
    log: el.modalLog,
    profile: el.modalProfile,
  };
  const target = map[name];
  if (!target) return;
  el.modalBackdrop.classList.remove('is-hidden');
  target.classList.remove('is-hidden');

  if (name === 'packs') renderPacksModal();
  if (name === 'standings') loadLeaderboard(state.lbScope);
  if (name === 'log') renderLogModal();
  if (name === 'profile') renderProfileModal();
}

function closeModal(resumeTimer = true) {
  state.activeModal = null;
  el.modalBackdrop.classList.add('is-hidden');
  [
    el.modalMenu,
    el.modalHowto,
    el.modalPacks,
    el.modalStandings,
    el.modalLog,
    el.modalProfile,
  ].forEach((panel) => panel.classList.add('is-hidden'));
  if (resumeTimer && state.view === 'play' && state.phase === 'prompt' && !state.isJudging && state.remainingMs > 0) {
    startTimer(state.timerMs / 1000, true);
  }
}

// ---------- Meta & Title ----------
async function fetchMeta() {
  try {
    const res = await fetch('/api/meta');
    if (!res.ok) return;
    state.meta = await res.json();
    refreshTitleMeta();
    if (state.activeModal === 'packs') renderPacksModal();
  } catch {
    // Non-fatal; title renders cleanly without meta
  }
}

function refreshTitleMeta() {
  const hist = getHistory();
  const diveNum = state.meta?.daily?.diveNumber || 1;
  const totalPool = state.meta?.totalPromptsCount || 144;
  el.titleMetaStrip.textContent = `DIVE #${diveNum} · STREAK ${hist.streak || 0} · ${totalPool} PROMPTS`;

  const todayStr = state.meta?.daily?.dateStr;
  if (todayStr) {
    const todaysDives = hist.dives.filter((d) => d.mode === 'daily' && d.dateStr === todayStr);
    if (todaysDives.length > 0) {
      const best = todaysDives.reduce((m, d) => (d.depth > m.depth ? d : m), todaysDives[0]);
      el.dailyBestNote.textContent = `Today’s best: ${best.depth.toLocaleString()}m · ${best.points} pts`;
      el.dailyBestNote.classList.remove('is-hidden');
    } else {
      el.dailyBestNote.classList.add('is-hidden');
    }
  }
}

// ---------- HUD & Pips ----------
function updateHud({ depth = state.depth, score = state.points } = {}) {
  el.hudDepth.textContent = `${Math.round(depth).toLocaleString()}m`;
  document.body.classList.toggle('at-surface', depth < 90);
  el.hudScore.textContent = String(score);

  if (state.mode === 'endless') {
    el.hudPips.classList.add('is-hidden');
    el.hudTanks.classList.remove('is-hidden');
    clearNode(el.hudTanks);
    for (let i = 0; i < 3; i += 1) {
      const tank = document.createElement('span');
      tank.className = `o2-tank${i >= state.airTanks ? ' is-empty' : ''}`;
      tank.textContent = 'O2';
      el.hudTanks.appendChild(tank);
    }
    el.hudRoundLabel.textContent = `DEPTH ROUND ${state.roundIndex + 1}`;
    el.promptKicker.textContent = `ENDLESS · ROUND ${state.roundIndex + 1}`;
    el.btnSurfaceEndless.classList.remove('is-hidden');
  } else {
    el.hudTanks.classList.add('is-hidden');
    el.hudPips.classList.remove('is-hidden');
    el.btnSurfaceEndless.classList.add('is-hidden');
    const total = state.prompts.length || 7;
    clearNode(el.hudPips);
    for (let i = 0; i < total; i += 1) {
      const pip = document.createElement('span');
      pip.className = 'hud-pip';
      const round = state.rounds[i];
      if (round) {
        if (round.accepted) {
          pip.style.background = TIER_COLORS[round.tierId] || TIER_COLORS.schooler;
          pip.style.borderColor = '#eef6fb';
        } else {
          pip.classList.add('is-miss');
        }
      } else if (i === state.roundIndex && state.phase !== 'reveal') {
        pip.classList.add('is-current');
      } else if (i === state.roundIndex && state.phase === 'diving') {
        pip.classList.add('is-current');
      }
      el.hudPips.appendChild(pip);
    }
    const label = `PROMPT ${Math.min(state.roundIndex + 1, total)} OF ${total}`;
    el.hudRoundLabel.textContent = label;
    el.promptKicker.textContent = label;
  }
}

// ---------- Timer ----------
function stopTimer() {
  if (state.timerRaf) {
    cancelAnimationFrame(state.timerRaf);
    state.timerRaf = 0;
  }
}

function renderTimerVisual() {
  const frac = Math.max(0, Math.min(1, state.remainingMs / state.timerMs));
  const secs = Math.ceil(state.remainingMs / 1000);
  el.timerNum.textContent = String(Math.max(0, secs));
  el.timerRingFg.style.strokeDashoffset = String(RING_CIRCUMFERENCE * (1 - frac));
  el.timerFill.style.transform = `scaleX(${frac})`;

  const urgent = secs <= 5 && state.remainingMs > 0;
  el.timerRing.classList.toggle('is-urgent', urgent);
  el.timerFill.classList.toggle('is-urgent', urgent);
}

function startTimer(durationSec = 25, preserveRemaining = false) {
  stopTimer();
  state.timerMs = durationSec * 1000;
  if (!preserveRemaining) {
    state.remainingMs = state.timerMs;
    state.lastSecondBeep = -1;
  }
  state.lastTickTs = performance.now();
  renderTimerVisual();

  const tick = (now) => {
    if (state.phase !== 'prompt' || state.isJudging || state.activeModal || state.view !== 'play') {
      state.timerRaf = 0;
      return;
    }
    const delta = now - state.lastTickTs;
    state.lastTickTs = now;
    state.remainingMs = Math.max(0, state.remainingMs - delta);
    renderTimerVisual();

    const secsLeft = Math.ceil(state.remainingMs / 1000);
    if (secsLeft <= 5 && secsLeft > 0 && secsLeft !== state.lastSecondBeep) {
      state.lastSecondBeep = secsLeft;
      sound.tick();
    }

    if (state.remainingMs <= 0) {
      state.timerRaf = 0;
      handlePassOrTimeout(true);
      return;
    }
    state.timerRaf = requestAnimationFrame(tick);
  };
  state.timerRaf = requestAnimationFrame(tick);
}

// ---------- Starting & Playing Dives ----------
async function startDive(mode, packId = '') {
  closeModal(false);
  stopTimer();
  const token = ++state.diveToken;

  state.mode = mode;
  state.packId = packId;
  state.roundIndex = 0;
  state.rounds = [];
  state.depth = 0;
  state.points = 0;
  state.krillionHits = 0;
  state.airTanks = 3;
  state.isJudging = false;
  state.seenInSession = [];
  state.sessionId = '';
  state.diveKey = '';

  ocean.clearReveal();
  ocean.snapToDepth(0);
  ocean.setPhase('prompt');
  setView('play');
  updateHud({ depth: 0, score: 0 });
  el.revealOverlay.classList.add('is-hidden');
  el.revealCtaBar.classList.add('is-hidden');
  el.promptStage.classList.remove('is-hidden-anim');
  el.inputDock.classList.remove('is-hidden-anim');
  el.promptQuestion.textContent = 'Preparing descent…';
  el.promptHint.textContent = '▼ rarer answers sink deeper ▼';
  el.feedbackLine.textContent = '';
  el.answerInput.value = '';
  el.answerInput.disabled = true;
  el.btnSubmit.disabled = true;

  sound.unlock();

  try {
    const excludeIds = mode === 'daily' ? [] : getSeenIds();
    const res = await fetch('/api/dive', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mode, packId, excludeIds }),
    });
    const data = await res.json();
    if (token !== state.diveToken) return;
    if (!res.ok || !Array.isArray(data.prompts) || data.prompts.length === 0) {
      el.feedbackLine.textContent = data.error || 'Could not start dive. Try again.';
      return;
    }

    state.sessionId = data.sessionId || '';
    state.diveKey = data.diveKey || mode;
    state.prompts = data.prompts;
    state.seenInSession = data.prompts.map((p) => p.id);
    if (mode !== 'daily') {
      markSeenIds(state.seenInSession, Boolean(data.cycledDeck));
    }

    loadRound();
  } catch {
    if (token !== state.diveToken) return;
    el.feedbackLine.textContent = 'Connection dropped — tap menu to retry.';
  }
}

function loadRound() {
  const prompt = state.prompts[state.roundIndex];
  if (!prompt) {
    finishDive();
    return;
  }

  state.phase = 'prompt';
  state.isJudging = false;
  ocean.clearReveal();
  ocean.snapToDepth(state.depth);
  ocean.setPhase('prompt');

  el.revealOverlay.classList.add('is-hidden');
  el.revealCtaBar.classList.add('is-hidden');
  el.promptStage.classList.remove('is-hidden-anim');
  el.inputDock.classList.remove('is-hidden-anim');

  el.promptCategory.textContent = prompt.category || prompt.packId || '';
  el.promptQuestion.textContent = prompt.question;
  el.promptHint.textContent = '▼ rarer answers sink deeper ▼';
  el.feedbackLine.textContent = '';
  el.feedbackLine.classList.remove('is-info');

  el.answerInput.value = '';
  el.answerInput.disabled = false;
  el.btnSubmit.disabled = false;
  el.btnSubmit.textContent = 'DIVE';
  el.btnSkip.disabled = false;

  updateHud();
  sound.sonarPing();
  startTimer(prompt.timerSeconds || 25, false);
  setTimeout(() => {
    if (state.phase === 'prompt' && !state.activeModal) {
      el.answerInput.focus();
    }
  }, 40);
}

function shakeInput() {
  el.answerInput.classList.remove('is-shake');
  void el.answerInput.offsetWidth;
  el.answerInput.classList.add('is-shake');
}

function positionRevealOverlay() {
  const y = ocean.getRevealAnchorY();
  el.revealContent.style.top = `${Math.round(y)}px`;
}

function showFramelessReveal({ tierLabel, color, answerText, statsText, noteText, gemText }) {
  el.revealTier.textContent = tierLabel;
  el.revealTier.style.color = color;
  el.revealAnswer.textContent = answerText;
  el.revealStats.textContent = statsText;
  el.revealStats.style.color = color;
  el.revealNote.textContent = noteText || '';

  if (gemText) {
    el.revealGem.textContent = gemText;
    el.revealGem.classList.remove('is-hidden');
  } else {
    el.revealGem.classList.add('is-hidden');
  }

  positionRevealOverlay();

  const isLastRound =
    state.mode === 'endless'
      ? state.airTanks <= 0
      : state.roundIndex + 1 >= state.prompts.length;
  el.btnNextRound.textContent = isLastRound ? 'DIVE REPORT ▲' : 'DESCEND ▼';

  el.revealOverlay.classList.remove('is-hidden');
  el.revealCtaBar.classList.remove('is-hidden');
  state.phase = 'reveal';
  state.revealReadyAt = performance.now() + 450;
}

async function handleSubmitAnswer(e) {
  e.preventDefault();
  if (state.phase !== 'prompt' || state.isJudging) return;
  const raw = el.answerInput.value.trim();
  if (!raw) {
    shakeInput();
    el.feedbackLine.textContent = 'Type one answer first!';
    return;
  }

  const prompt = state.prompts[state.roundIndex];
  if (!prompt) return;

  const token = state.diveToken;
  sound.unlock();
  state.isJudging = true;
  stopTimer(); // Pause clock cleanly while judging
  el.btnSubmit.disabled = true;
  el.btnSubmit.textContent = '…';
  el.btnSkip.disabled = true;
  el.feedbackLine.classList.add('is-info');
  el.feedbackLine.textContent = 'Checking answer…';

  try {
    const res = await fetch('/api/judge', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sessionId: state.sessionId,
        promptId: prompt.id,
        answer: raw,
        timedOut: false,
      }),
    });
    const data = await res.json();
    if (token !== state.diveToken) return;

    if (!res.ok || !data.accepted) {
      state.isJudging = false;
      el.btnSubmit.disabled = false;
      el.btnSubmit.textContent = 'DIVE';
      el.btnSkip.disabled = false;
      el.feedbackLine.classList.remove('is-info');
      el.feedbackLine.textContent = data.reason || `Try another answer for this prompt.`;
      shakeInput();
      sound.reject();
      startTimer(state.timerMs / 1000, true); // Resume frozen clock
      el.answerInput.focus();
      el.answerInput.select();
      return;
    }

    // ACCEPTED -> run suspenseful multi-beat dive animation BEFORE updating score/pip!
    const roundRecord = {
      promptId: prompt.id,
      question: prompt.question,
      answer: data.canonicalAnswer,
      accepted: true,
      tierId: data.tier,
      tierLabel: data.tierLabel,
      color: data.color || TIER_COLORS[data.tier] || '#3fe0ff',
      points: Number(data.points) || 0,
      depthMeters: Number(data.depthMeters) || 0,
      crowdPct: data.crowdPct,
      totalPlays: Number(data.totalPlays) || 1,
      funNote: data.funNote || data.tagline || '',
      featuredKrillion: data.featuredKrillion,
    };

    state.rounds.push(roundRecord);
    state.isJudging = false;
    state.phase = 'diving';
    const startDepth = state.depth;

    el.promptStage.classList.add('is-hidden-anim');
    el.inputDock.classList.add('is-hidden-anim');
    el.answerInput.disabled = true;

    await ocean.playDive({
      answer: roundRecord.answer,
      tierId: roundRecord.tierId,
      tierColor: roundRecord.color,
      sinkMeters: roundRecord.depthMeters,
      startDepth,
      onLock: () => {
        sound.ballastLock();
      },
      onDepthTick: (liveDepth) => {
        el.hudDepth.textContent = `${liveDepth.toLocaleString()}m`;
        document.body.classList.toggle('at-surface', liveDepth < 90);
      },
      onCrossTier: (idx) => {
        sound.tierCross(idx);
      },
      onLand: () => {
        if (token !== state.diveToken) return;
        state.depth += roundRecord.depthMeters;
        state.points += roundRecord.points;
        if (roundRecord.tierId === 'krillion') {
          state.krillionHits += 1;
          if (state.mode === 'endless' && state.airTanks < 3) {
            state.airTanks += 1;
          }
        }
        updateHud({ depth: state.depth, score: state.points });
        sound.reveal(roundRecord.tierId);

        const crowdPart =
          roundRecord.totalPlays >= 5 && typeof roundRecord.crowdPct === 'number'
            ? ` · ${roundRecord.crowdPct}% picked`
            : '';
        const gemText =
          roundRecord.tierId === 'krillion' || !roundRecord.featuredKrillion?.answer
            ? ''
            : `1-in-a-Krillion gem: ${roundRecord.featuredKrillion.answer}`;

        showFramelessReveal({
          tierLabel: roundRecord.tierLabel.toUpperCase(),
          color: roundRecord.color,
          answerText: `"${roundRecord.answer}"`,
          statsText: `+${roundRecord.points} PTS · sink ${roundRecord.depthMeters.toLocaleString()}m${crowdPart}`,
          noteText: roundRecord.funNote,
          gemText,
        });
      },
    });
  } catch {
    if (token !== state.diveToken) return;
    state.isJudging = false;
    el.btnSubmit.disabled = false;
    el.btnSubmit.textContent = 'DIVE';
    el.btnSkip.disabled = false;
    el.feedbackLine.classList.remove('is-info');
    el.feedbackLine.textContent = 'Network hiccup — try submitting again.';
    startTimer(state.timerMs / 1000, true);
  }
}

async function handlePassOrTimeout(isTimeout = false) {
  if (state.phase !== 'prompt' || state.isJudging) return;
  const prompt = state.prompts[state.roundIndex];
  if (!prompt) return;

  const token = state.diveToken;
  state.isJudging = true;
  stopTimer();
  sound.timeout();
  ocean.playMissPuff();

  el.promptStage.classList.add('is-hidden-anim');
  el.inputDock.classList.add('is-hidden-anim');
  el.answerInput.disabled = true;
  el.btnSubmit.disabled = true;
  el.btnSkip.disabled = true;

  let featured = prompt.featuredKrillion || null;
  try {
    const res = await fetch('/api/judge', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sessionId: state.sessionId,
        promptId: prompt.id,
        answer: '',
        timedOut: true,
      }),
    });
    const data = await res.json();
    if (token !== state.diveToken) return;
    if (data.featuredKrillion) featured = data.featuredKrillion;
  } catch {
    // Still advance cleanly offline
  }

  state.isJudging = false;
  if (state.mode === 'endless') {
    state.airTanks = Math.max(0, state.airTanks - 1);
  }

  state.rounds.push({
    promptId: prompt.id,
    question: prompt.question,
    answer: '',
    accepted: false,
    tierId: 'miss',
    tierLabel: isTimeout ? 'OUT OF AIR' : 'PASSED',
    color: TIER_COLORS.miss,
    points: 0,
    depthMeters: 0,
    funNote: featured?.funFact || '',
    featuredKrillion: featured,
  });

  ocean.setPhase('reveal');
  updateHud({ depth: state.depth, score: state.points });

  const gem = featured?.answer ? `1-in-a-Krillion gem: ${featured.answer}` : '';
  const extraTankNote =
    state.mode === 'endless'
      ? state.airTanks > 0
        ? `Lost 1 O2 tank (${state.airTanks} remaining).`
        : 'All O2 tanks depleted — surfacing.'
      : isTimeout
        ? 'The clock ran out — holding depth.'
        : 'Prompt skipped — holding depth.';

  showFramelessReveal({
    tierLabel: isTimeout ? 'OUT OF TIME' : 'PASSED',
    color: '#7fa6c2',
    answerText: 'No descent',
    statsText: '+0 PTS · 0m',
    noteText: extraTankNote,
    gemText: gem,
  });
}

async function advanceRound() {
  if (state.phase !== 'reveal') return;
  if (state.mode === 'endless') {
    if (state.airTanks <= 0) {
      finishDive();
      return;
    }
    const token = state.diveToken;
    el.btnNextRound.disabled = true;
    try {
      const excludeIds = getSeenIds();
      const res = await fetch('/api/dive/next', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId: state.sessionId,
          seenPromptIds: state.seenInSession,
          excludeIds,
        }),
      });
      const data = await res.json();
      if (token !== state.diveToken) return;
      el.btnNextRound.disabled = false;
      if (!res.ok || !data.prompt) {
        finishDive();
        return;
      }
      state.prompts.push(data.prompt);
      state.seenInSession.push(data.prompt.id);
      markSeenIds([data.prompt.id], Boolean(data.cycledDeck));
      state.roundIndex += 1;
      loadRound();
    } catch {
      el.btnNextRound.disabled = false;
      finishDive();
    }
    return;
  }

  state.roundIndex += 1;
  if (state.roundIndex >= state.prompts.length) {
    finishDive();
  } else {
    loadRound();
  }
}

function finishDive() {
  stopTimer();
  state.phase = 'idle';
  ocean.clearReveal();
  ocean.setPhase('report');
  setView('report');

  const zone = getZoneName(state.depth);
  const modeLabel =
    state.mode === 'daily'
      ? `DAILY DIVE #${state.meta?.daily?.diveNumber || 1} COMPLETE`
      : state.mode === 'endless'
        ? 'ENDLESS DESCENT COMPLETE'
        : state.mode === 'pack'
          ? 'PACK DIVE COMPLETE'
          : 'CLASSIC DIVE COMPLETE';

  el.reportKicker.textContent = modeLabel;
  el.reportZone.textContent = zone;
  el.reportDepth.textContent = `${state.depth.toLocaleString()}m`;
  el.reportScore.textContent = String(state.points);
  el.reportKrillions.textContent = String(state.krillionHits);
  el.reportStatus.textContent = '';

  const canPost = Boolean(state.sessionId && state.rounds.length > 0 && !state.postedSessionIds.has(state.sessionId));
  el.btnPostStandings.disabled = !canPost;
  el.btnPostStandings.textContent = state.postedSessionIds.has(state.sessionId)
    ? 'POSTED ✓'
    : 'POST TO STANDINGS';

  clearNode(el.reportBreakdown);
  for (const r of state.rounds) {
    const row = document.createElement('div');
    row.className = 'bd-row';

    const dot = document.createElement('span');
    dot.className = 'bd-dot';
    dot.style.background = r.color || TIER_COLORS[r.tierId] || TIER_COLORS.miss;

    const main = document.createElement('div');
    main.className = 'bd-main';
    const q = document.createElement('span');
    q.className = 'bd-q';
    q.textContent = r.question || '';
    const a = document.createElement('span');
    a.className = 'bd-a';
    a.textContent = r.accepted ? `"${r.answer}" · ${r.tierLabel}` : r.tierLabel;
    main.append(q, a);

    const meta = document.createElement('span');
    meta.className = 'bd-meta';
    meta.style.color = r.color || TIER_COLORS.miss;
    meta.textContent = r.accepted ? `+${r.points} · ${r.depthMeters}m` : '0m';

    row.append(dot, main, meta);
    el.reportBreakdown.appendChild(row);
  }

  recordDiveHistory({
    mode: state.mode,
    packId: state.packId,
    dateStr: state.meta?.daily?.dateStr || '',
    diveNumber: state.meta?.daily?.diveNumber || 0,
    depth: state.depth,
    points: state.points,
    krillionHits: state.krillionHits,
    roundsCount: state.rounds.length,
    at: new Date().toISOString(),
  });
}

// ---------- Share & Standings ----------
function buildShareText(discord = false) {
  const squares = state.rounds.map((r) => TIER_EMOJI[r.tierId] || '⬛').join('');
  const header =
    state.mode === 'daily'
      ? `KRILLION Daily Dive #${state.meta?.daily?.diveNumber || 1}`
      : `KRILLION ${state.mode.toUpperCase()} Dive`;
  if (!discord) {
    return `${header}\n${squares}\nDepth: ${state.depth.toLocaleString()}m · Score: ${state.points} pts\n${location.origin}`;
  }
  const lines = state.rounds.map((r) =>
    r.accepted
      ? `${TIER_EMOJI[r.tierId]} ||${r.answer}|| (+${r.points} · ${r.depthMeters}m)`
      : `⬛ ||passed||`
  );
  return `${header} — ${state.depth.toLocaleString()}m (${state.points} pts)\n${lines.join('\n')}`;
}

async function copyShare(discord) {
  const text = buildShareText(discord);
  try {
    await navigator.clipboard.writeText(text);
    el.reportStatus.textContent = discord ? 'Copied Discord spoilers!' : 'Copied dive result!';
  } catch {
    el.reportStatus.textContent = 'Copy blocked by browser permissions.';
  }
}

async function postToStandings() {
  if (!state.sessionId || state.postedSessionIds.has(state.sessionId)) return;
  el.btnPostStandings.disabled = true;
  el.reportStatus.textContent = 'Posting to standings…';
  try {
    const res = await fetch('/api/leaderboard', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sessionId: state.sessionId,
        diverName: state.profile.name,
        diverBadge: state.profile.badge,
      }),
    });
    const data = await res.json();
    if (res.ok && data.saved) {
      state.postedSessionIds.add(state.sessionId);
      el.btnPostStandings.textContent = 'POSTED ✓';
      el.reportStatus.textContent = `Logged at rank #${data.rank}!`;
    } else {
      el.btnPostStandings.disabled = false;
      el.reportStatus.textContent = data.error || data.message || 'Could not post score.';
    }
  } catch {
    el.btnPostStandings.disabled = false;
    el.reportStatus.textContent = 'Network error posting score.';
  }
}

// ---------- Modals Rendering ----------
function renderPacksModal() {
  const packs = state.meta?.packs || [];
  const totalPool = state.meta?.totalPromptsCount || 144;
  const genCount = state.meta?.generatedCount || 0;
  el.packsPoolSummary.textContent = genCount > 0
    ? `${totalPool} prompts (${genCount} freshly minted)`
    : `${totalPool} prompts across ${packs.length || 7} packs`;

  clearNode(el.packsGrid);
  for (const pack of packs) {
    const card = document.createElement('div');
    card.className = 'pack-card';
    card.style.setProperty('--accent', pack.accent || '#45d9f5');

    const title = document.createElement('h4');
    title.className = 'pack-title';
    title.textContent = pack.title.toUpperCase();

    const sub = document.createElement('p');
    sub.className = 'pack-sub';
    sub.textContent = pack.subtitle;

    const foot = document.createElement('div');
    foot.className = 'pack-foot';

    const count = document.createElement('span');
    count.className = 'pack-count';
    count.textContent = `${pack.promptCount} prompts`;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'mini-btn cyan-outline';
    btn.textContent = 'DIVE';
    btn.addEventListener('click', () => startDive('pack', pack.id));

    foot.append(count, btn);
    card.append(title, sub, foot);
    el.packsGrid.appendChild(card);
  }
}

async function mintFreshPrompt() {
  el.btnMintPrompt.disabled = true;
  el.btnMintPrompt.textContent = 'MINTING…';
  el.mintStatus.textContent = 'Dreaming up a new prompt…';
  try {
    const res = await fetch('/api/prompts/mint', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ count: 1 }),
    });
    const data = await res.json();
    if (res.ok && data.ok && data.minted?.[0]) {
      const m = data.minted[0];
      el.mintStatus.textContent = `Added: "${m.question}" (${m.category})`;
      await fetchMeta();
    } else {
      el.mintStatus.textContent = data.error || 'Could not mint right now — try again shortly.';
    }
  } catch {
    el.mintStatus.textContent = 'Connection error while minting.';
  } finally {
    el.btnMintPrompt.disabled = false;
    el.btnMintPrompt.textContent = '+ MINT FRESH PROMPT';
  }
}

async function loadLeaderboard(scope) {
  state.lbScope = scope;
  document.querySelectorAll('[data-lb-scope]').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.lbScope === scope);
  });
  clearNode(el.lbBody);
  const loading = document.createElement('p');
  loading.className = 'modal-copy';
  loading.textContent = 'Loading standings…';
  el.lbBody.appendChild(loading);

  try {
    const res = await fetch(`/api/leaderboard?scope=${encodeURIComponent(scope)}`);
    const data = await res.json();
    clearNode(el.lbBody);
    const entries = Array.isArray(data.entries) ? data.entries : [];
    if (entries.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'modal-copy';
      empty.textContent = 'No dives posted here yet — finish a dive and claim #1.';
      el.lbBody.appendChild(empty);
      return;
    }

    const table = document.createElement('table');
    table.className = 'lb-table';
    const thead = document.createElement('thead');
    const hr = document.createElement('tr');
    ['#', 'DIVER', 'DEPTH', 'PTS'].forEach((txt, idx) => {
      const th = document.createElement('th');
      th.textContent = txt;
      if (idx >= 2) th.className = 'num';
      hr.appendChild(th);
    });
    thead.appendChild(hr);
    const tbody = document.createElement('tbody');

    for (const row of entries) {
      const tr = document.createElement('tr');
      const badge = BADGES.find((b) => b.id === row.diverBadge)?.emoji || '🦐';

      const cRank = document.createElement('td');
      cRank.textContent = String(row.rank);
      const cName = document.createElement('td');
      cName.textContent = `${badge} ${row.diverName}`;
      const cDepth = document.createElement('td');
      cDepth.className = 'num cyan';
      cDepth.textContent = `${Number(row.totalDepth).toLocaleString()}m`;
      const cPts = document.createElement('td');
      cPts.className = 'num coral';
      cPts.textContent = String(row.totalPoints);

      tr.append(cRank, cName, cDepth, cPts);
      tbody.appendChild(tr);
    }

    table.append(thead, tbody);
    el.lbBody.appendChild(table);
  } catch {
    clearNode(el.lbBody);
    const err = document.createElement('p');
    err.className = 'modal-copy';
    err.textContent = 'Could not load standings right now.';
    el.lbBody.appendChild(err);
  }
}

function renderLogModal() {
  const hist = getHistory();
  const seen = getSeenIds();
  const totalPool = state.meta?.totalPromptsCount || 144;

  clearNode(el.logStats);
  const stats = [
    ['STREAK', String(hist.streak || 0), 'coral'],
    ['BEST', `${(hist.bestDepth || 0).toLocaleString()}m`, 'cyan'],
    ['DIVES', String(hist.dives.length), ''],
    ['KRILLIONS', String(hist.totalKrillions || 0), 'gold'],
  ];
  for (const [label, val, cls] of stats) {
    const box = document.createElement('div');
    box.className = 'r-stat';
    const l = document.createElement('span');
    l.className = 'r-label';
    l.textContent = label;
    const v = document.createElement('strong');
    if (cls) v.className = cls;
    v.textContent = val;
    box.append(l, v);
    el.logStats.appendChild(box);
  }

  el.logSeenText.textContent = `Unseen deck progress: ${Math.min(seen.length, totalPool)} / ${totalPool} played`;

  clearNode(el.logHistory);
  if (hist.dives.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'modal-copy';
    empty.textContent = 'No completed dives recorded on this browser yet.';
    el.logHistory.appendChild(empty);
    return;
  }
  for (const d of hist.dives.slice(0, 15)) {
    const item = document.createElement('div');
    item.className = 'log-item';
    const left = document.createElement('span');
    left.textContent = `${d.mode.toUpperCase()} · ${d.roundsCount || 7} rounds`;
    const right = document.createElement('span');
    right.className = 'cyan';
    right.textContent = `${Number(d.depth).toLocaleString()}m · ${d.points} pts`;
    item.append(left, right);
    el.logHistory.appendChild(item);
  }
}

function renderProfileModal() {
  el.profileNameInput.value = state.profile.name;
  clearNode(el.badgeGrid);
  for (const b of BADGES) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `badge-btn${state.profile.badge === b.id ? ' is-selected' : ''}`;
    btn.dataset.badgeId = b.id;
    const em = document.createElement('span');
    em.textContent = b.emoji;
    const lbl = document.createElement('span');
    lbl.textContent = b.label;
    btn.append(em, lbl);
    btn.addEventListener('click', () => {
      state.profile.badge = b.id;
      renderProfileModal();
    });
    el.badgeGrid.appendChild(btn);
  }
}

function toggleSound() {
  const next = !sound.isEnabled();
  sound.setEnabled(next);
  localStorage.setItem(STORAGE_KEYS.sound, next ? '1' : '0');
  el.btnSound.setAttribute('aria-pressed', String(next));
  el.iconSoundOn.classList.toggle('is-hidden', !next);
  el.iconSoundOff.classList.toggle('is-hidden', next);
}

// ---------- Wire Events ----------
el.btnMenuOpen.addEventListener('click', () => openModal('menu'));
el.btnSound.addEventListener('click', toggleSound);
el.btnTopStandings.addEventListener('click', () => openModal('standings'));
el.btnProfileOpen.addEventListener('click', () => openModal('profile'));

el.btnHowToPlay.addEventListener('click', () => openModal('howto'));
el.btnStartDaily.addEventListener('click', () => startDive('daily'));
el.btnStartClassic.addEventListener('click', () => startDive('classic'));
el.btnOpenPacks.addEventListener('click', () => openModal('packs'));
el.btnStartEndless.addEventListener('click', () => startDive('endless'));
el.btnOpenStandings.addEventListener('click', () => openModal('standings'));

el.answerForm.addEventListener('submit', handleSubmitAnswer);
el.btnSkip.addEventListener('click', () => handlePassOrTimeout(false));
el.btnSurfaceEndless.addEventListener('click', finishDive);
el.btnNextRound.addEventListener('click', advanceRound);

el.btnCopyResult.addEventListener('click', () => copyShare(false));
el.btnCopyDiscord.addEventListener('click', () => copyShare(true));
el.btnPostStandings.addEventListener('click', postToStandings);
el.btnDiveAgain.addEventListener('click', () => startDive(state.mode === 'daily' ? 'classic' : state.mode, state.packId));
el.btnReportHome.addEventListener('click', () => setView('title'));

$('menu-daily').addEventListener('click', () => startDive('daily'));
$('menu-classic').addEventListener('click', () => startDive('classic'));
$('menu-packs').addEventListener('click', () => openModal('packs'));
$('menu-endless').addEventListener('click', () => startDive('endless'));
$('menu-standings').addEventListener('click', () => openModal('standings'));
$('menu-log').addEventListener('click', () => openModal('log'));
$('menu-profile').addEventListener('click', () => openModal('profile'));
$('menu-howto').addEventListener('click', () => openModal('howto'));
$('menu-title').addEventListener('click', () => {
  state.diveToken += 1;
  closeModal(false);
  setView('title');
});

el.btnMintPrompt.addEventListener('click', mintFreshPrompt);
el.btnResetSeen.addEventListener('click', () => {
  writeJson(STORAGE_KEYS.seen, []);
  renderLogModal();
});

document.querySelectorAll('[data-lb-scope]').forEach((btn) => {
  btn.addEventListener('click', () => loadLeaderboard(btn.dataset.lbScope));
});

document.querySelectorAll('[data-close-modal]').forEach((btn) => {
  btn.addEventListener('click', closeModal);
});

el.modalBackdrop.addEventListener('click', (e) => {
  if (e.target === el.modalBackdrop) closeModal();
});

el.profileForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const cleanName = el.profileNameInput.value.trim().slice(0, 24) || 'Deep Diver';
  state.profile.name = cleanName;
  writeJson(STORAGE_KEYS.profile, state.profile);
  const badgeObj = BADGES.find((b) => b.id === state.profile.badge) || BADGES[0];
  el.headerBadgeEmoji.textContent = badgeObj.emoji;
  closeModal();
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && state.activeModal) {
    closeModal();
    return;
  }
  if (
    e.key === 'Enter' &&
    !state.activeModal &&
    state.view === 'play' &&
    state.phase === 'reveal' &&
    performance.now() >= state.revealReadyAt
  ) {
    e.preventDefault();
    advanceRound();
  }
});

window.addEventListener('resize', () => {
  if (state.view === 'play' && state.phase === 'reveal') {
    positionRevealOverlay();
  }
});

// ---------- Boot ----------
const savedSound = localStorage.getItem(STORAGE_KEYS.sound);
if (savedSound === '0') {
  sound.setEnabled(false);
  el.btnSound.setAttribute('aria-pressed', 'false');
  el.iconSoundOn.classList.add('is-hidden');
  el.iconSoundOff.classList.remove('is-hidden');
}
loadProfile();
ocean.setPhase('title');
refreshTitleMeta();
fetchMeta();
