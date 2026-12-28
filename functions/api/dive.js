import {
  createSession,
  ensureSchema,
  getPromptTotals,
  jsonResponse,
} from '../../shared/db.js';
import {
  PACKS,
  PROMPTS,
  PROMPT_MAP,
  getDailyDiveInfo,
  sanitizePromptForClient,
} from '../../shared/prompts.js';

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export async function onRequestPost({ request, env }) {
  let body = {};
  try {
    body = await request.json();
  } catch {
    body = {};
  }

  const mode = ['daily', 'classic', 'endless', 'pack'].includes(body.mode)
    ? body.mode
    : 'daily';
  const packId = typeof body.packId === 'string' ? body.packId.trim() : '';

  const daily = getDailyDiveInfo();
  let selectedPrompts = [];
  let diveKey = daily.diveKey;
  let activePackId = '';

  if (mode === 'daily') {
    selectedPrompts = daily.promptIds.map((id) => PROMPT_MAP.get(id)).filter(Boolean);
    diveKey = daily.diveKey;
  } else if (mode === 'pack') {
    const validPack = PACKS.find((p) => p.id === packId);
    if (!validPack) {
      return jsonResponse({ error: 'Unknown pack selected.' }, 400);
    }
    activePackId = validPack.id;
    selectedPrompts = shuffle(PROMPTS.filter((p) => p.packId === validPack.id));
    diveKey = `pack_${validPack.id}`;
  } else if (mode === 'endless') {
    const shuffled = shuffle(PROMPTS);
    selectedPrompts = [shuffled[0]];
    diveKey = 'endless';
  } else {
    // classic: 1 from each pack + 1 bonus
    const picked = [];
    const shuffledPacks = shuffle(PACKS);
    for (const pack of shuffledPacks) {
      const pool = shuffle(PROMPTS.filter((p) => p.packId === pack.id));
      picked.push(pool[0]);
    }
    const pickedIds = new Set(picked.map((p) => p.id));
    const rest = shuffle(PROMPTS.filter((p) => !pickedIds.has(p.id)));
    picked.push(rest[0]);
    selectedPrompts = picked;
    diveKey = 'classic';
  }

  const sessionId = crypto.randomUUID();
  const promptIds = selectedPrompts.map((p) => p.id);
  let totalsMap = {};
  let persistent = false;

  if (env?.DB) {
    try {
      await ensureSchema(env.DB);
      await createSession(env.DB, {
        id: sessionId,
        mode,
        packId: activePackId,
        diveKey,
        promptIds,
      });
      totalsMap = await getPromptTotals(env.DB, promptIds);
      persistent = true;
    } catch {
      persistent = false;
    }
  }

  return jsonResponse({
    sessionId,
    mode,
    packId: activePackId,
    diveKey,
    diveNumber: mode === 'daily' ? daily.diveNumber : null,
    dateLabel: mode === 'daily' ? daily.dateLabel : null,
    prompts: selectedPrompts.map((p) =>
      sanitizePromptForClient(p, totalsMap[p.id] || 0)
    ),
    persistent,
  });
}
