import {
  countGeneratedPrompts,
  ensureSchema,
  getGeneratedPrompts,
  jsonResponse,
} from '../../shared/db.js';
import { PACKS, PROMPTS, TIERS, getDailyDiveInfo } from '../../shared/prompts.js';

export async function onRequestGet({ env }) {
  const daily = getDailyDiveInfo();
  let generatedCount = 0;
  let generatedByPack = {};

  if (env?.DB) {
    try {
      await ensureSchema(env.DB);
      generatedCount = await countGeneratedPrompts(env.DB);
      if (generatedCount > 0) {
        const genList = await getGeneratedPrompts(env.DB, 600);
        for (const gp of genList) {
          generatedByPack[gp.packId] = (generatedByPack[gp.packId] || 0) + 1;
        }
      }
    } catch {
      generatedCount = 0;
    }
  }

  const packsWithCounts = PACKS.map((pack) => {
    const builtIn = PROMPTS.filter((p) => p.packId === pack.id).length;
    const generated = generatedByPack[pack.id] || 0;
    return {
      ...pack,
      builtInCount: builtIn,
      generatedCount: generated,
      promptCount: builtIn + generated,
    };
  });

  return jsonResponse({
    daily: {
      diveKey: daily.diveKey,
      dateStr: daily.dateStr,
      diveNumber: daily.diveNumber,
      dateLabel: daily.dateLabel,
      roundCount: daily.promptIds.length,
    },
    packs: packsWithCounts,
    tiers: TIERS,
    builtInCount: PROMPTS.length,
    generatedCount,
    totalPromptsCount: PROMPTS.length + generatedCount,
    capabilities: {
      dbBound: Boolean(env?.DB),
      aiBound: Boolean(env?.AI),
    },
  });
}
