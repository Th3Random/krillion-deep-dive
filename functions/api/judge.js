import {
  ensureSchema,
  getGeneratedPromptById,
  getLearnedAnswers,
  getSession,
  jsonResponse,
  recordAcceptedAnswer,
  updateSessionRounds,
} from '../../shared/db.js';
import {
  checkConstraints,
  computeBlendedTier,
  matchCuratedOrLearned,
  normalizeAnswer,
} from '../../shared/matcher.js';
import { PROMPT_MAP } from '../../shared/prompts.js';
import { verifyWithOpenWeb, verifyWithWorkersAI } from '../../shared/verifiers.js';

export async function onRequestPost({ request, env }) {
  let body = {};
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: 'Invalid JSON request body.' }, 400);
  }

  const sessionId = typeof body.sessionId === 'string' ? body.sessionId.trim() : '';
  const promptId = typeof body.promptId === 'string' ? body.promptId.trim() : '';
  const rawAnswer = typeof body.answer === 'string' ? body.answer : '';
  const timedOut = Boolean(body.timedOut);

  let dbAvailable = false;
  if (env?.DB) {
    try {
      await ensureSchema(env.DB);
      dbAvailable = true;
    } catch {
      dbAvailable = false;
    }
  }

  let prompt = PROMPT_MAP.get(promptId) || null;
  if (!prompt && dbAvailable && promptId.startsWith('gen-')) {
    try {
      prompt = await getGeneratedPromptById(env.DB, promptId);
    } catch {
      prompt = null;
    }
  }
  if (!prompt) {
    return jsonResponse({ error: 'Unknown prompt ID.' }, 404);
  }

  let session = null;
  let existingRounds = [];
  let promptIds = [];

  if (dbAvailable && sessionId) {
    try {
      session = await getSession(env.DB, sessionId);
      if (session) {
        existingRounds = JSON.parse(session.rounds_json || '[]');
        promptIds = JSON.parse(session.prompt_ids_json || '[]');
        if (session.mode === 'endless') {
          const currentStepPromptId = promptIds[existingRounds.length];
          if (!currentStepPromptId || currentStepPromptId !== promptId) {
            return jsonResponse(
              { error: 'This prompt has already been judged or is not the active round.' },
              409
            );
          }
        } else {
          if (promptIds.length > 0 && !promptIds.includes(promptId)) {
            return jsonResponse({ error: 'Prompt does not belong to this dive session.' }, 400);
          }
          if (existingRounds.some((r) => r.promptId === promptId)) {
            return jsonResponse({ error: 'This prompt has already been judged in this session.' }, 409);
          }
        }
      }
    } catch {
      session = null;
    }
  }

  // Handle timer expiration / pass
  if (timedOut) {
    let sessionTotals = null;
    if (dbAvailable && session) {
      const rounds = [
        ...existingRounds,
        {
          promptId,
          answer: '',
          accepted: false,
          timedOut: true,
          tierId: 'miss',
          points: 0,
          depthMeters: 0,
        },
      ];
      const totalPoints = rounds.reduce((s, r) => s + (r.points || 0), 0);
      const totalDepth = rounds.reduce((s, r) => s + (r.depthMeters || 0), 0);
      const krillionHits = rounds.filter((r) => r.tierId === 'krillion').length;
      const completed =
        session.mode !== 'endless' && rounds.length >= promptIds.length;
      await updateSessionRounds(env.DB, sessionId, {
        rounds,
        totalPoints,
        totalDepth,
        krillionHits,
        completed,
      });
      sessionTotals = { totalPoints, totalDepth, krillionHits, completed };
    }

    return jsonResponse({
      accepted: false,
      timedOut: true,
      points: 0,
      depthMeters: 0,
      featuredKrillion: prompt.featuredKrillion,
      sessionTotals,
    });
  }

  // 1. Local lexical constraint check (0 AI calls, instant feedback)
  const constraintCheck = checkConstraints(rawAnswer, prompt.constraints);
  if (!constraintCheck.ok) {
    return jsonResponse({
      accepted: false,
      reason: constraintCheck.reason,
    });
  }

  // 2. Check curated/generated prompt bank + D1 community-learned cache
  let learnedRows = [];
  if (dbAvailable) {
    try {
      learnedRows = await getLearnedAnswers(env.DB, promptId);
    } catch {
      learnedRows = [];
    }
  }

  const match = matchCuratedOrLearned(rawAnswer, prompt, learnedRows);
  let verdict = null;
  let verifiedVia = '';

  if (match) {
    verifiedVia = match.source; // 'curated' | 'community'
    verdict = {
      accepted: true,
      canonicalLabel: match.canonicalLabel,
      key: match.key,
      baseTier: match.baseTier,
      funNote: match.funNote || '',
      cacheLearned: false,
    };
  } else {
    // 3. Try Cloudflare Workers AI if bound
    const aiResult = await verifyWithWorkersAI(env, prompt, rawAnswer);
    if (aiResult && aiResult.accepted === true) {
      verifiedVia = 'ai';
      verdict = {
        accepted: true,
        canonicalLabel: aiResult.canonicalLabel,
        key: aiResult.key || normalizeAnswer(aiResult.canonicalLabel),
        baseTier: aiResult.baseTier,
        funNote: aiResult.funNote || '',
        cacheLearned: true,
      };
    } else if (aiResult && aiResult.accepted === false) {
      return jsonResponse({
        accepted: false,
        reason: aiResult.reason,
        verifiedVia: 'ai',
      });
    } else {
      // 4. Zero-key open web fallback (Wiktionary/Datamuse or Wikidata)
      const openResult = await verifyWithOpenWeb(prompt, rawAnswer);
      if (openResult && openResult.accepted === true) {
        verifiedVia = 'open';
        verdict = {
          accepted: true,
          canonicalLabel: openResult.canonicalLabel,
          key: openResult.key || normalizeAnswer(openResult.canonicalLabel),
          baseTier: openResult.baseTier,
          funNote: openResult.funNote || '',
          cacheLearned: true,
        };
      } else if (openResult && openResult.accepted === false) {
        return jsonResponse({
          accepted: false,
          reason: openResult.reason,
          verifiedVia: 'open',
        });
      }
    }
  }

  if (!verdict) {
    return jsonResponse({
      accepted: false,
      reason: `Couldn't verify "${rawAnswer.trim()}" for this prompt — try another!`,
    });
  }

  // Record crowd pick & compute Bayesian blended rarity
  let totalPlays = 1;
  let pickCount = 1;

  if (dbAvailable) {
    try {
      const stats = await recordAcceptedAnswer(env.DB, {
        promptId,
        answerKey: verdict.key,
        canonicalLabel: verdict.canonicalLabel,
        baseTier: verdict.baseTier,
        funNote: verdict.funNote,
        source: verifiedVia,
        cacheLearned: verdict.cacheLearned,
      });
      totalPlays = stats.totalPlays;
      pickCount = stats.pickCount;
    } catch {
      totalPlays = 1;
      pickCount = 1;
    }
  }

  const scored = computeBlendedTier(verdict.baseTier, pickCount, totalPlays);
  let sessionTotals = null;

  if (dbAvailable && session) {
    try {
      const rounds = [
        ...existingRounds,
        {
          promptId,
          answer: verdict.canonicalLabel,
          accepted: true,
          timedOut: false,
          tierId: scored.tierId,
          tierLabel: scored.tierLabel,
          points: scored.points,
          depthMeters: scored.depthMeters,
          crowdPct: scored.crowdPct,
          verifiedVia,
        },
      ];
      const totalPoints = rounds.reduce((s, r) => s + (r.points || 0), 0);
      const totalDepth = rounds.reduce((s, r) => s + (r.depthMeters || 0), 0);
      const krillionHits = rounds.filter((r) => r.tierId === 'krillion').length;
      const completed =
        session.mode !== 'endless' && rounds.length >= promptIds.length;
      await updateSessionRounds(env.DB, sessionId, {
        rounds,
        totalPoints,
        totalDepth,
        krillionHits,
        completed,
      });
      sessionTotals = { totalPoints, totalDepth, krillionHits, completed };
    } catch {
      sessionTotals = null;
    }
  }

  return jsonResponse({
    accepted: true,
    canonicalAnswer: verdict.canonicalLabel,
    tier: scored.tierId,
    tierLabel: scored.tierLabel,
    points: scored.points,
    depthMeters: scored.depthMeters,
    emoji: scored.emoji,
    color: scored.color,
    tagline: scored.tagline,
    crowdPct: scored.crowdPct,
    pickCount: scored.pickCount,
    totalPlays: scored.totalPlays,
    verifiedVia,
    matchType: match?.matchType || 'verified',
    funNote: verdict.funNote,
    featuredKrillion: prompt.featuredKrillion,
    sessionTotals,
  });
}
