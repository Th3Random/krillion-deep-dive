import {
  ensureSchema,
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

  let seenSet = new Set(clientSeen);
  let session = null;

  if (env?.DB && sessionId) {
    try {
      await ensureSchema(env.DB);
      session = await getSession(env.DB, sessionId);
      if (session) {
        if (session.mode !== 'endless') {
          return jsonResponse({ error: 'Only Endless dives can request extra prompts.' }, 400);
        }
        const storedIds = JSON.parse(session.prompt_ids_json || '[]');
        for (const id of storedIds) seenSet.add(id);
      }
    } catch {
      session = null;
    }
  }

  let pool = PROMPTS.filter((p) => !seenSet.has(p.id));
  if (pool.length === 0) {
    pool = [...PROMPTS];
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
  });
}
