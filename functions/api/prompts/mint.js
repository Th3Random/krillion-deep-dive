import {
  countGeneratedPrompts,
  ensureSchema,
  getGeneratedPrompts,
  jsonResponse,
} from '../../../shared/db.js';
import { mintPromptWithAI } from '../../../shared/promptGenerator.js';
import { PACKS, PROMPTS } from '../../../shared/prompts.js';

export async function onRequestPost({ request, env }) {
  let body = {};
  try {
    body = await request.json();
  } catch {
    body = {};
  }

  if (!env?.AI) {
    return jsonResponse(
      {
        minted: [],
        aiBound: false,
        error: 'Workers AI binding is not attached.',
      },
      503
    );
  }

  const count = Math.min(2, Math.max(1, Number(body.count) || 1));
  const packId =
    typeof body.packId === 'string' && PACKS.some((p) => p.id === body.packId)
      ? body.packId
      : '';

  let existing = [];
  if (env?.DB) {
    await ensureSchema(env.DB);
    existing = await getGeneratedPrompts(env.DB, 150);
  }

  const minted = [];
  for (let i = 0; i < count; i += 1) {
    const prompt = await mintPromptWithAI(env, {
      packId,
      existingPrompts: [...existing, ...minted],
    });
    if (prompt) {
      minted.push(prompt);
    }
  }

  const generatedCount = env?.DB ? await countGeneratedPrompts(env.DB) : minted.length;

  return jsonResponse({
    ok: minted.length > 0,
    minted: minted.map((p) => ({
      id: p.id,
      packId: p.packId,
      category: p.category,
      question: p.question,
      hint: p.hint,
      answersCount: p.answers.length,
    })),
    builtInCount: PROMPTS.length,
    generatedCount,
    totalPromptsCount: PROMPTS.length + generatedCount,
  });
}
