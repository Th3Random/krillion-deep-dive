// Live Workers AI prompt generator that expands the shared D1 question pool.
// Zero Node imports — runs natively in Cloudflare Workers V8 runtime & Node 22.

import {
  countGeneratedPrompts,
  getGeneratedPrompts,
  insertGeneratedPrompt,
} from './db.js';
import { TIERS, normalizeAnswer } from './matcher.js';
import { PACKS, PROMPTS } from './prompts.js';
import { extractAiText } from './verifiers.js';

const GEN_MODELS = [
  '@cf/meta/llama-3.3-70b-instruct-fp8-fast',
  '@cf/meta/llama-3.1-8b-instruct',
  '@cf/google/gemma-4-26b-a4b-it',
];

const MAX_GENERATED_POOL = 600;

const TOPIC_SEEDS = [
  'everyday objects', 'kitchen gadgets', 'weather & sky', 'things in a backpack',
  'board & card games', 'world landmarks', 'mythology & legends', 'music genres & gear',
  'fruits & vegetables', 'animals & behavior', 'sports equipment', 'travel & transit',
  'movies & animation', 'space & astronomy', 'materials & textures', 'tools & hardware',
  'desserts & snacks', 'clothing & accessories', 'nature & biomes', 'wordplay & letters',
  'home appliances', 'school & office', 'video games', 'colors & pigments',
  'historical inventions', 'jobs & uniforms', 'celebrations & holidays', 'ocean & shores',
];

function parseJsonObject(text) {
  if (typeof text !== 'string' || !text.trim()) return null;
  const cleaned = text.replace(/```json/gi, '').replace(/```/g, '').trim();
  try {
    return JSON.parse(cleaned);
  } catch {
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

function validateGeneratedPrompt(raw, fallbackPack, existingNorms) {
  if (!raw || typeof raw !== 'object') return null;

  let question = typeof raw.question === 'string' ? raw.question.trim() : '';
  if (question.length < 14 || question.length > 110) return null;
  if (!/^name\s/i.test(question)) {
    question = `Name ${question.charAt(0).toLowerCase()}${question.slice(1)}`;
  }
  question = question.replace(/[.?]+$/, '') + '.';

  const questionNorm = normalizeAnswer(question);
  if (!questionNorm || existingNorms.has(questionNorm)) return null;

  const packMatch = PACKS.find((p) => p.id === raw.packId) || fallbackPack;
  const hint =
    typeof raw.hint === 'string' ? raw.hint.trim().slice(0, 120) : '';

  const fkAnswer =
    typeof raw.featuredKrillion?.answer === 'string'
      ? raw.featuredKrillion.answer.trim().slice(0, 64)
      : '';
  const fkFact =
    typeof raw.featuredKrillion?.funFact === 'string'
      ? raw.featuredKrillion.funFact.trim().slice(0, 160)
      : '';
  if (!fkAnswer || !fkFact) return null;

  const seenKeys = new Set();
  const answers = [];
  if (Array.isArray(raw.answers)) {
    for (const item of raw.answers) {
      const label = typeof item?.label === 'string' ? item.label.trim().slice(0, 64) : '';
      const tier = TIERS[item?.tier] ? item.tier : null;
      if (!label || !tier) continue;
      const key = normalizeAnswer(label);
      if (!key || seenKeys.has(key)) continue;
      seenKeys.add(key);
      answers.push({ label, tier, aliases: [], note: '' });
    }
  }

  // Ensure featuredKrillion is inside the answers list as krillion tier
  const fkKey = normalizeAnswer(fkAnswer);
  if (!seenKeys.has(fkKey)) {
    answers.push({ label: fkAnswer, tier: 'krillion', aliases: [], note: fkFact });
    seenKeys.add(fkKey);
  } else {
    const existing = answers.find((a) => normalizeAnswer(a.label) === fkKey);
    if (existing) existing.tier = 'krillion';
  }

  if (answers.length < 10) return null;
  const tierSet = new Set(answers.map((a) => a.tier));
  if (tierSet.size < 4) return null;

  const shortHash = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
  const id = `gen-${packMatch.id}-${shortHash}`;

  return {
    id,
    packId: packMatch.id,
    category: packMatch.title,
    question,
    questionNorm,
    hint,
    timerSeconds: 25,
    featuredKrillion: { answer: fkAnswer, funFact: fkFact },
    answers,
    constraints: {},
    verifier: { type: 'ai_only' },
    isGenerated: true,
  };
}

export async function mintPromptWithAI(env, { packId = '', existingPrompts = null } = {}) {
  if (!env?.AI || typeof env.AI.run !== 'function') return null;

  const chosenPack =
    PACKS.find((p) => p.id === packId) ||
    PACKS[Math.floor(Math.random() * PACKS.length)];

  const topicSeed = TOPIC_SEEDS[Math.floor(Math.random() * TOPIC_SEEDS.length)];

  let pool = existingPrompts;
  if (!pool && env?.DB) {
    try {
      pool = await getGeneratedPrompts(env.DB, 120);
    } catch {
      pool = [];
    }
  }
  pool = pool || [];

  const existingNorms = new Set([
    ...PROMPTS.map((p) => normalizeAnswer(p.question)),
    ...pool.map((p) => normalizeAnswer(p.question)),
  ]);

  const sampleExisting = [
    ...PROMPTS.slice(0, 12).map((p) => p.question),
    ...pool.slice(0, 12).map((p) => p.question),
  ]
    .slice(0, 18)
    .join(' | ');

  const systemPrompt = [
    'You design clever, open-ended prompts for Krillion, a rarest-answer ocean trivia game.',
    'Good prompts have HUNDREDS of valid answers, feel instantly fun and visual, and invite sneaky "Too Clever" picks plus hilarious obscure gems.',
    'Do NOT repeat or closely paraphrase any prompt listed in the avoid list.',
    'Do NOT include letter-count/no-repeated-letter puzzles that require programmatic validation.',
    'Return ONLY a single valid JSON object (no markdown fences, no commentary):',
    '{"packId":"' + chosenPack.id + '","question":"Name ...","hint":"Short 1-line clarification","featuredKrillion":{"answer":"Rare Real Answer","funFact":"1 crisp sentence fun fact (max 140 chars)"},"answers":[{"label":"...","tier":"plankton"|"too_clever"|"schooler"|"rare"|"deep_cut"|"krillion"}]}',
    'Include 14 to 18 real, accurate answers spanning ALL 6 tiers (3 plankton, 2 too_clever, 3 schooler, 3 rare, 2 deep_cut, 2 krillion).',
  ].join('\n');

  const userPrompt = [
    `Pack category: ${chosenPack.title} (${chosenPack.subtitle})`,
    `Creative spark topic: ${topicSeed}`,
    `Avoid duplicating these existing prompts: ${sampleExisting}`,
  ].join('\n');

  for (const model of GEN_MODELS) {
    try {
      const result = await env.AI.run(model, {
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        max_tokens: 720,
        temperature: 0.85,
      });
      const text = extractAiText(result);
      const parsed = parseJsonObject(text);
      const validated = validateGeneratedPrompt(parsed, chosenPack, existingNorms);
      if (!validated) continue;

      if (env?.DB) {
        await insertGeneratedPrompt(env.DB, validated);
      }
      return validated;
    } catch {
      // Try next fallback model
    }
  }

  return null;
}

export async function maybeMintPromptInBackground(env, { packId = '' } = {}) {
  if (!env?.DB || !env?.AI) return null;
  try {
    const count = await countGeneratedPrompts(env.DB);
    if (count >= MAX_GENERATED_POOL) return null;
    // Grow gradually so we stay effortlessly inside Workers AI daily Neurons
    return await mintPromptWithAI(env, { packId });
  } catch {
    return null;
  }
}
