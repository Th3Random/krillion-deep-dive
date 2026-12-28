import { jsonResponse } from '../../shared/db.js';
import { PACKS, PROMPTS, TIERS, getDailyDiveInfo } from '../../shared/prompts.js';

export async function onRequestGet({ env }) {
  const daily = getDailyDiveInfo();
  const packsWithCounts = PACKS.map((pack) => ({
    ...pack,
    promptCount: PROMPTS.filter((p) => p.packId === pack.id).length,
  }));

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
    capabilities: {
      dbBound: Boolean(env?.DB),
      aiBound: Boolean(env?.AI),
    },
  });
}
