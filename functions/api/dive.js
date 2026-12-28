import {
  createSession,
  ensureSchema,
  getGeneratedPrompts,
  getPromptTotals,
  jsonResponse,
} from '../../shared/db.js';
import { maybeMintPromptInBackground } from '../../shared/promptGenerator.js';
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

function dealFromPool(pool, count, excludeSet) {
  const unseen = pool.filter((p) => !excludeSet.has(p.id));
  if (unseen.length >= count) {
    return { picked: shuffle(unseen).slice(0, count), cycledDeck: false };
  }
  // Wrap around cleanly once player has exhausted unseen prompts
  const picked = shuffle(unseen);
  const pickedIds = new Set(picked.map((p) => p.id));
  const fallback = shuffle(pool.filter((p) => !pickedIds.has(p.id)));
  for (const item of fallback) {
    if (picked.length >= count) break;
    picked.push(item);
  }
  return { picked, cycledDeck: unseen.length < count && excludeSet.size > 0 };
}

export async function onRequestPost(context) {
  const { request, env } = context;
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
  const excludeList = Array.isArray(body.excludeIds)
    ? body.excludeIds.filter((id) => typeof id === 'string').slice(0, 600)
    : [];
  const excludeSet = new Set(excludeList);

  const daily = getDailyDiveInfo();
  let selectedPrompts = [];
  let diveKey = daily.diveKey;
  let activePackId = '';
  let cycledDeck = false;
  let generatedPrompts = [];
  let dbReady = false;

  if (env?.DB) {
    try {
      await ensureSchema(env.DB);
      dbReady = true;
      if (mode !== 'daily') {
        generatedPrompts = await getGeneratedPrompts(env.DB, 600);
      }
    } catch {
      dbReady = false;
      generatedPrompts = [];
    }
  }

  const combinedPool = [...PROMPTS, ...generatedPrompts];

  if (mode === 'daily') {
    selectedPrompts = daily.promptIds.map((id) => PROMPT_MAP.get(id)).filter(Boolean);
    diveKey = daily.diveKey;
  } else if (mode === 'pack') {
    const validPack = PACKS.find((p) => p.id === packId);
    if (!validPack) {
      return jsonResponse({ error: 'Unknown pack selected.' }, 400);
    }
    activePackId = validPack.id;
    const packPool = combinedPool.filter((p) => p.packId === validPack.id);
    const dealt = dealFromPool(packPool, Math.min(7, packPool.length), excludeSet);
    selectedPrompts = dealt.picked;
    cycledDeck = dealt.cycledDeck;
    diveKey = `pack_${validPack.id}`;
  } else if (mode === 'endless') {
    const dealt = dealFromPool(combinedPool, 1, excludeSet);
    selectedPrompts = dealt.picked;
    cycledDeck = dealt.cycledDeck;
    diveKey = 'endless';
  } else {
    // Classic: prefer unseen prompts and spread across different packs!
    const unseen = combinedPool.filter((p) => !excludeSet.has(p.id));
    const sourcePool = unseen.length >= 7 ? unseen : combinedPool;
    if (unseen.length < 7 && excludeSet.size > 0) cycledDeck = true;

    const picked = [];
    const pickedIds = new Set();
    const shuffledPacks = shuffle(PACKS);
    for (const pack of shuffledPacks) {
      const candidates = shuffle(sourcePool.filter((p) => p.packId === pack.id && !pickedIds.has(p.id)));
      if (candidates.length > 0 && picked.length < 7) {
        picked.push(candidates[0]);
        pickedIds.add(candidates[0].id);
      }
    }
    if (picked.length < 7) {
      const extra = shuffle(sourcePool.filter((p) => !pickedIds.has(p.id)));
      for (const item of extra) {
        if (picked.length >= 7) break;
        picked.push(item);
        pickedIds.add(item.id);
      }
    }
    if (picked.length < 7) {
      const wrap = shuffle(combinedPool.filter((p) => !pickedIds.has(p.id)));
      for (const item of wrap) {
        if (picked.length >= 7) break;
        picked.push(item);
        pickedIds.add(item.id);
      }
    }
    selectedPrompts = picked;
    diveKey = 'classic';
  }

  const sessionId = crypto.randomUUID();
  const promptIds = selectedPrompts.map((p) => p.id);
  let totalsMap = {};
  let persistent = false;

  if (dbReady) {
    try {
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

  // Zero-latency background growth of the shared D1 prompt library on non-daily dives
  if (
    mode !== 'daily' &&
    dbReady &&
    env?.AI &&
    typeof context.waitUntil === 'function'
  ) {
    context.waitUntil(maybeMintPromptInBackground(env, { packId: activePackId }));
  }

  return jsonResponse({
    sessionId,
    mode,
    packId: activePackId,
    diveKey,
    diveNumber: mode === 'daily' ? daily.diveNumber : null,
    dateLabel: mode === 'daily' ? daily.dateLabel : null,
    cycledDeck,
    totalPoolSize: combinedPool.length,
    prompts: selectedPrompts.map((p) =>
      sanitizePromptForClient(p, totalsMap[p.id] || 0)
    ),
    persistent,
  });
}
