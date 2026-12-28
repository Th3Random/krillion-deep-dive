import {
  ensureSchema,
  getGeneratedPrompts,
  getPromptTotals,
  getSession,
  jsonResponse,
  updateSessionPrompts,
} from '../../../shared/db.js';
import { PROMPTS, sanitizePromptForClient } from '../../../shared/prompts.js';

export async function onRequestPost({ request, env }) {
  let body = {};
  try {
    body = await request.json();
  } catch {
    body = {};
  }

  const sessionId = typeof body.sessionId === 'string' ? body.sessionId.trim() : '';
  const clientSeen = Array.isArray(body.seenPromptIds)
    ? body.seenPromptIds.filter((id) => typeof id === 'string')
    : [];
  const excludeIds = Array.isArray(body.excludeIds)
    ? body.excludeIds.filter((id) => typeof id === 'string').slice(0, 600)
    : [];

  const sessionSeenSet = new Set(clientSeen);
  const globalSeenSet = new Set([...clientSeen, ...excludeIds]);
  let session = null;
  let generatedPrompts = [];

  if (env?.DB) {
    try {
      await ensureSchema(env.DB);
      generatedPrompts = await getGeneratedPrompts(env.DB, 600);
      if (sessionId) {
        session = await getSession(env.DB, sessionId);
        if (session) {
          if (session.mode !== 'endless') {
            return jsonResponse({ error: 'Only Endless dives can request extra prompts.' }, 400);
          }
          const storedIds = JSON.parse(session.prompt_ids_json || '[]');
          for (const id of storedIds) {
            sessionSeenSet.add(id);
            globalSeenSet.add(id);
          }
        }
      }
    } catch {
      session = null;
    }
  }

  const combinedPool = [...PROMPTS, ...generatedPrompts];
  let pool = combinedPool.filter((p) => !globalSeenSet.has(p.id));
  let cycledDeck = false;
  if (pool.length === 0) {
    pool = combinedPool.filter((p) => !sessionSeenSet.has(p.id));
    cycledDeck = true;
  }
  if (pool.length === 0) {
    pool = [...combinedPool];
    cycledDeck = true;
  }

  const nextPrompt = pool[Math.floor(Math.random() * pool.length)];

  let totalPlays = 0;
  if (env?.DB && session) {
    try {
      const existing = JSON.parse(session.prompt_ids_json || '[]');
      existing.push(nextPrompt.id);
      await updateSessionPrompts(env.DB, sessionId, existing);
      const totals = await getPromptTotals(env.DB, [nextPrompt.id]);
      totalPlays = totals[nextPrompt.id] || 0;
    } catch {
      // Ignore non-fatal stats read failure
    }
  }

  return jsonResponse({
    prompt: sanitizePromptForClient(nextPrompt, totalPlays),
    cycledDeck,
    totalPoolSize: combinedPool.length,
  });
}
