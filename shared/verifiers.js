// Open-answer verification helpers for Cloudflare Workers runtime.
// 1) Cloudflare Workers AI (when env.AI is bound)
// 2) Zero-key open web fallback (Wiktionary + Datamuse for word prompts, Wikidata for trivia)

import { TIERS, checkConstraints, normalizeAnswer } from './matcher.js';

const AI_MODELS = [
  '@cf/meta/llama-3.3-70b-instruct-fp8-fast',
  '@cf/meta/llama-3.1-8b-instruct',
  '@cf/google/gemma-4-26b-a4b-it',
];

const USER_AGENT = 'KrillionDeepDive/1.0 (https://pages.dev)';

export function extractAiText(result) {
  if (!result) return '';
  if (typeof result === 'string') return result;
  if (typeof result.response === 'string') return result.response;
  if (result.response && typeof result.response === 'object') {
    return JSON.stringify(result.response);
  }
  if (
    Array.isArray(result.choices) &&
    result.choices[0]?.message?.content
  ) {
    const content = result.choices[0].message.content;
    if (typeof content === 'string') return content;
    if (Array.isArray(content)) {
      return content.map((part) => part?.text || '').join('');
    }
  }
  if (typeof result.result?.response === 'string') return result.result.response;
  if (result.result?.response && typeof result.result.response === 'object') {
    return JSON.stringify(result.result.response);
  }
  return '';
}

function parseVerdictJson(text) {
  if (typeof text !== 'string' || !text.trim()) return null;
  const cleaned = text
    .replace(/```json/gi, '')
    .replace(/```/g, '')
    .trim();

  // Try direct parse first
  try {
    return JSON.parse(cleaned);
  } catch {
    // Extract first JSON object from surrounding prose
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start !== -1 && end > start) {
      try {
        return JSON.parse(cleaned.slice(start, end + 1));
      } catch {
        return null;
      }
    }
    return null;
  }
}

export async function verifyWithWorkersAI(env, prompt, rawAnswer) {
  if (!env?.AI || typeof env.AI.run !== 'function') return null;

  const systemPrompt = [
    'You are the strict, fair trivia judge for Krillion, a rarest-answer ocean trivia game.',
    'Decide whether the player answer genuinely satisfies the prompt.',
    'Reject jokes, gibberish, made-up words, wrong categories, or near-misses that violate the rule.',
    'Be generous with real niche/obscure facts and legitimate alternate names or minor spelling slips.',
    'Assign rarity strictly by how likely an average trivia player is to say it:',
    '- plankton: top 1-3 most obvious answers',
    '- too_clever: famous "sneaky" answer lots of players try (e.g. platypus, ostrich, Pluto)',
    '- schooler: common well-known valid answer',
    '- rare: genuinely uncommon valid answer',
    '- deep_cut: obscure specialist/trivia buff answer',
    '- krillion: astonishingly rare, real, delightful answer',
    'Reply ONLY with a single JSON object (no markdown, no extra prose):',
    '{"valid":true|false,"canonical":"Proper Capitalized Name","tier":"plankton"|"too_clever"|"schooler"|"rare"|"deep_cut"|"krillion","note":"1 crisp fun-fact sentence (8-18 words, max 105 chars) or brief rejection reason"}',
  ].join('\n');

  const userPrompt = [
    `Prompt: ${prompt.question}`,
    prompt.hint ? `Clarification: ${prompt.hint}` : '',
    `Player answer: ${rawAnswer.trim()}`,
    `Featured One in a Krillion example (for rarity calibration): ${prompt.featuredKrillion?.answer || ''}`,
  ]
    .filter(Boolean)
    .join('\n');

  for (const model of AI_MODELS) {
    try {
      const result = await env.AI.run(model, {
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        max_tokens: 220,
        temperature: 0.1,
      });

      const rawText = extractAiText(result);
      const parsed = parseVerdictJson(rawText);
      if (!parsed || typeof parsed.valid !== 'boolean') continue;

      if (!parsed.valid) {
        return {
          accepted: false,
          source: 'ai',
          reason:
            typeof parsed.note === 'string' && parsed.note.trim()
              ? parsed.note.trim().slice(0, 120)
              : `"${rawAnswer.trim()}" doesn't quite fit this prompt.`,
        };
      }

      const canonical =
        typeof parsed.canonical === 'string' && parsed.canonical.trim()
          ? parsed.canonical.trim().slice(0, 80)
          : rawAnswer.trim();

      // Re-verify lexical constraints against canonical answer so AI cannot bypass prompt rules
      if (prompt.constraints) {
        const check = checkConstraints(canonical, prompt.constraints);
        if (!check.ok) {
          return {
            accepted: false,
            source: 'ai',
            reason: check.reason,
          };
        }
      }

      const tier = TIERS[parsed.tier] ? parsed.tier : 'rare';
      return {
        accepted: true,
        source: 'ai',
        canonicalLabel: canonical,
        key: normalizeAnswer(canonical),
        baseTier: tier,
        funNote:
          typeof parsed.note === 'string' ? parsed.note.trim().slice(0, 140) : '',
      };
    } catch {
      // Try next fallback model
    }
  }

  return null;
}

function frequencyToTier(freq) {
  if (freq >= 20) return 'plankton';
  if (freq >= 8) return 'too_clever';
  if (freq >= 2) return 'schooler';
  if (freq >= 0.4) return 'rare';
  if (freq >= 0.08) return 'deep_cut';
  return 'krillion';
}

function sitelinksToTier(count) {
  if (count >= 90) return 'plankton';
  if (count >= 55) return 'too_clever';
  if (count >= 30) return 'schooler';
  if (count >= 15) return 'rare';
  if (count >= 6) return 'deep_cut';
  return 'krillion';
}

async function fetchJsonWithTimeout(url, timeoutMs = 2500) {
  const signal =
    typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function'
      ? AbortSignal.timeout(timeoutMs)
      : undefined;
  const res = await fetch(url, {
    headers: { 'User-Agent': USER_AGENT, Accept: 'application/json' },
    signal,
  });
  if (!res.ok) return null;
  return res.json();
}

async function verifyWordOpenWeb(prompt, rawAnswer) {
  const word = normalizeAnswer(rawAnswer);
  if (!word || word.includes(' ')) return null;

  const check = checkConstraints(word, prompt.constraints);
  if (!check.ok) return { accepted: false, source: 'open', reason: check.reason };

  try {
    const wikiUrl = `https://en.wiktionary.org/w/api.php?action=query&titles=${encodeURIComponent(word)}&format=json`;
    const datamuseUrl = `https://api.datamuse.com/words?sp=${encodeURIComponent(word)}&md=f&max=1`;

    const [wikiData, dmData] = await Promise.all([
      fetchJsonWithTimeout(wikiUrl, 2500),
      fetchJsonWithTimeout(datamuseUrl, 2500),
    ]);

    const pages = wikiData?.query?.pages || {};
    const pageIds = Object.keys(pages);
    const hasWikiEntry = pageIds.length > 0 && pageIds.every((id) => Number(id) > 0);
    if (!hasWikiEntry) return null;

    let freq = 0.25;
    if (Array.isArray(dmData) && dmData[0]?.word?.toLowerCase() === word) {
      const fTag = (dmData[0].tags || []).find((t) => t.startsWith('f:'));
      if (fTag) {
        const parsed = parseFloat(fTag.slice(2));
        if (Number.isFinite(parsed)) freq = parsed;
      }
    }

    const label = word.charAt(0).toUpperCase() + word.slice(1);
    return {
      accepted: true,
      source: 'open',
      canonicalLabel: label,
      key: word,
      baseTier: frequencyToTier(freq),
      funNote: 'Verified English dictionary entry.',
    };
  } catch {
    return null;
  }
}

async function verifyWikidataOpenWeb(prompt, rawAnswer) {
  const norm = normalizeAnswer(rawAnswer);
  if (!norm) return null;

  const verifier = prompt.verifier || {};
  const keywords = (verifier.keywords || []).map((k) => k.toLowerCase());
  const excludeKeywords = (verifier.excludeKeywords || []).map((k) => k.toLowerCase());
  if (keywords.length === 0) return null;

  try {
    const searchUrl = `https://www.wikidata.org/w/api.php?action=wbsearchentities&search=${encodeURIComponent(rawAnswer.trim())}&language=en&limit=5&format=json`;
    const searchData = await fetchJsonWithTimeout(searchUrl, 2500);
    const hits = Array.isArray(searchData?.search) ? searchData.search : [];
    if (hits.length === 0) return null;

    const ids = hits.map((h) => h.id).filter(Boolean).slice(0, 5);
    if (ids.length === 0) return null;

    const entitiesUrl = `https://www.wikidata.org/w/api.php?action=wbgetentities&ids=${ids.join('|')}&languages=en&props=labels|aliases|descriptions|sitelinks&format=json`;
    const entityData = await fetchJsonWithTimeout(entitiesUrl, 2500);
    const entities = entityData?.entities || {};

    for (const id of ids) {
      const entity = entities[id];
      if (!entity) continue;

      const label = entity.labels?.en?.value || '';
      const desc = (entity.descriptions?.en?.value || '').toLowerCase();
      const aliases = (entity.aliases?.en || []).map((a) => normalizeAnswer(a.value));
      const normLabel = normalizeAnswer(label);

      if (normLabel !== norm && !aliases.includes(norm)) continue;
      if (!desc) continue;

      const matchesKeyword = keywords.some((kw) => desc.includes(kw));
      const hitsExcluded = excludeKeywords.some((kw) => desc.includes(kw));
      if (!matchesKeyword || hitsExcluded) continue;

      const sitelinks = Object.keys(entity.sitelinks || {}).length;
      if (sitelinks < 2) continue;

      if (prompt.constraints) {
        const check = checkConstraints(label, prompt.constraints);
        if (!check.ok) continue;
      }

      return {
        accepted: true,
        source: 'open',
        canonicalLabel: label.slice(0, 80),
        key: normLabel || norm,
        baseTier: sitelinksToTier(sitelinks),
        funNote: entity.descriptions?.en?.value?.slice(0, 110) || '',
      };
    }

    return null;
  } catch {
    return null;
  }
}

export async function verifyWithOpenWeb(prompt, rawAnswer) {
  const type = prompt?.verifier?.type;
  if (type === 'word') return verifyWordOpenWeb(prompt, rawAnswer);
  if (type === 'wikidata') return verifyWikidataOpenWeb(prompt, rawAnswer);
  return null;
}
