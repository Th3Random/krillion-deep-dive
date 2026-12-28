import { ensureSchema, jsonResponse } from '../../shared/db.js';
import { PROMPTS, PACKS } from '../../shared/prompts.js';

export async function onRequestGet({ env }) {
  const dbBound = Boolean(env?.DB);
  const aiBound = Boolean(env?.AI);
  let dbReady = false;
  let dbError = null;

  if (dbBound) {
    try {
      await ensureSchema(env.DB);
      dbReady = true;
    } catch (err) {
      dbError = err instanceof Error ? err.message : 'Database initialization error';
    }
  }

  return jsonResponse({
    ok: true,
    dbBound,
    dbReady,
    dbError,
    aiBound,
    packsCount: PACKS.length,
    promptsCount: PROMPTS.length,
  });
}
