// Shared answer matching, lexical constraints, Bayesian rarity blending & ocean zones.
// Runs identically in Cloudflare Workers V8 runtime and Node 22 (zero Node imports).

export const TIER_ORDER = [
  'plankton',
  'too_clever',
  'schooler',
  'rare',
  'deep_cut',
  'krillion',
];

export const TIERS = {
  plankton: {
    id: 'plankton',
    label: 'Plankton',
    points: 10,
    depth: 100,
    emoji: '🟦',
    color: '#7fa6c2',
    priorRate: 0.34,
    tagline: 'Surface dweller — everyone swims here.',
  },
  too_clever: {
    id: 'too_clever',
    label: 'Too Clever',
    points: 15,
    depth: 150,
    emoji: '🟨',
    color: '#f0a843',
    priorRate: 0.22,
    tagline: 'Sneaky — too many people thought of that.',
  },
  schooler: {
    id: 'schooler',
    label: 'Schooler',
    points: 30,
    depth: 300,
    emoji: '🟩',
    color: '#3fe0ff',
    priorRate: 0.14,
    tagline: 'Solid — swims with the school.',
  },
  rare: {
    id: 'rare',
    label: 'Rare',
    points: 60,
    depth: 600,
    emoji: '🟧',
    color: '#4bf5a8',
    priorRate: 0.06,
    tagline: 'Sharp dive — far off the crowded shelf.',
  },
  deep_cut: {
    id: 'deep_cut',
    label: 'Deep Cut',
    points: 85,
    depth: 850,
    emoji: '🟥',
    color: '#ff5c7c',
    priorRate: 0.025,
    tagline: 'Deep cut — barely anyone thinks of that.',
  },
  krillion: {
    id: 'krillion',
    label: 'One in a Krillion',
    points: 100,
    depth: 1000,
    emoji: '🦐',
    color: '#ffe066',
    priorRate: 0.006,
    tagline: 'Uncharted waters — pure, unforgettable pull.',
  },
};

export const OCEAN_ZONES = [
  {
    id: 'sunlight',
    name: 'Sunlight Zone',
    min: 0,
    max: 199,
    rangeLabel: '0–199 m',
    desc: 'Warm shallows where the obvious answers school together.',
  },
  {
    id: 'twilight',
    name: 'Twilight Zone',
    min: 200,
    max: 999,
    rangeLabel: '200–999 m',
    desc: 'Fading cobalt water where niche knowledge starts to shine.',
  },
  {
    id: 'midnight',
    name: 'Midnight Zone',
    min: 1000,
    max: 3999,
    rangeLabel: '1,000–3,999 m',
    desc: 'Total darkness lit only by clever, unexpected pulls.',
  },
  {
    id: 'abyssal',
    name: 'Abyssal Zone',
    min: 4000,
    max: 5999,
    rangeLabel: '4,000–5,999 m',
    desc: 'Crushing pressure — territory of true trivia divers.',
  },
  {
    id: 'hadal',
    name: 'Hadal Trench',
    min: 6000,
    max: 999999,
    rangeLabel: '6,000 m+',
    desc: 'The deepest floor on Earth. One in a Krillion.',
  },
];

export function getOceanZone(depthMeters) {
  const depth = Math.max(0, Number(depthMeters) || 0);
  for (let i = OCEAN_ZONES.length - 1; i >= 0; i -= 1) {
    if (depth >= OCEAN_ZONES[i].min) {
      return OCEAN_ZONES[i];
    }
  }
  return OCEAN_ZONES[0];
}

export function normalizeAnswer(input) {
  if (typeof input !== 'string') return '';
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/['’`]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .replace(/\s+/g, ' ');
}

export function stripLeadingArticle(norm) {
  return norm.replace(/^(the|a|an)\s+/, '').trim();
}

export function compactLetters(input) {
  return normalizeAnswer(input).replace(/[^a-z]/g, '');
}

export function checkConstraints(rawInput, constraints = {}) {
  if (typeof rawInput !== 'string') {
    return { ok: false, reason: 'Type an answer before diving.' };
  }
  const trimmed = rawInput.trim();
  if (trimmed.length < 2) {
    return { ok: false, reason: 'Answer is too short — try at least 2 characters.' };
  }
  if (trimmed.length > 80) {
    return { ok: false, reason: 'Keep your answer under 80 characters.' };
  }

  const norm = normalizeAnswer(trimmed);
  if (!norm) {
    return { ok: false, reason: 'Use letters or numbers in your answer.' };
  }

  const stripped = stripLeadingArticle(norm);
  const lettersOnly = compactLetters(stripped);

  if (constraints?.alphaOnly && /[^a-z\s-]/i.test(trimmed)) {
    return { ok: false, reason: 'Use letters only for this prompt.' };
  }
  if (constraints?.minLength && stripped.length < constraints.minLength) {
    return { ok: false, reason: `Needs at least ${constraints.minLength} characters.` };
  }
  if (constraints?.startsWith) {
    const prefix = normalizeAnswer(constraints.startsWith);
    if (!stripped.startsWith(prefix)) {
      return {
        ok: false,
        reason: `Your answer must start with "${constraints.startsWith.toUpperCase()}".`,
      };
    }
  }
  if (constraints?.endsWith) {
    const suffix = normalizeAnswer(constraints.endsWith);
    const compactSuffix = suffix.replace(/\s+/g, '');
    if (!lettersOnly.endsWith(compactSuffix)) {
      return {
        ok: false,
        reason: `Your answer must end with "-${constraints.endsWith.toLowerCase()}".`,
      };
    }
  }
  if (constraints?.palindrome) {
    const minLen = constraints.minLength || 3;
    if (lettersOnly.length < minLen) {
      return { ok: false, reason: `Palindrome must be at least ${minLen} letters long.` };
    }
    if (stripped.includes(' ')) {
      return { ok: false, reason: 'Use a single palindrome word for this prompt.' };
    }
    const reversed = lettersOnly.split('').reverse().join('');
    if (lettersOnly !== reversed) {
      return {
        ok: false,
        reason: `"${trimmed}" doesn't read the same forward and backward.`,
      };
    }
  }
  if (constraints?.singleWord && stripped.includes(' ')) {
    return { ok: false, reason: 'Use a single word for this prompt.' };
  }
  if (constraints?.minLetters && lettersOnly.length < constraints.minLetters) {
    return {
      ok: false,
      reason: `Needs at least ${constraints.minLetters} letters.`,
    };
  }
  if (constraints?.maxLetters && lettersOnly.length > constraints.maxLetters) {
    return {
      ok: false,
      reason: `Must be ${constraints.maxLetters} letters or fewer.`,
    };
  }
  if (constraints?.noRepeatedLetters) {
    const seen = new Set();
    for (const ch of lettersOnly) {
      if (seen.has(ch)) {
        return {
          ok: false,
          reason: `"${trimmed}" repeats the letter "${ch.toUpperCase()}".`,
        };
      }
      seen.add(ch);
    }
  }

  return { ok: true, norm, stripped };
}

export function levenshtein(a, b) {
  if (a === b) return 0;
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;

  // Quick length reject
  if (Math.abs(m - n) > 2) return 99;

  const prev = new Array(n + 1);
  const curr = new Array(n + 1);
  for (let j = 0; j <= n; j += 1) prev[j] = j;

  for (let i = 1; i <= m; i += 1) {
    curr[0] = i;
    const ca = a.charCodeAt(i - 1);
    for (let j = 1; j <= n; j += 1) {
      const cost = ca === b.charCodeAt(j - 1) ? 0 : 1;
      curr[j] = Math.min(
        prev[j] + 1,
        curr[j - 1] + 1,
        prev[j - 1] + cost
      );
    }
    for (let j = 0; j <= n; j += 1) prev[j] = curr[j];
  }
  return prev[n];
}

function hasStrictLexicalRule(constraints) {
  return Boolean(
    constraints &&
      (constraints.startsWith ||
        constraints.endsWith ||
        constraints.palindrome ||
        constraints.noRepeatedLetters ||
        constraints.singleWord ||
        constraints.minLetters ||
        constraints.maxLetters)
  );
}

export function matchCuratedOrLearned(rawInput, prompt, learnedRows = []) {
  const norm = normalizeAnswer(rawInput);
  if (!norm) return null;
  const stripped = stripLeadingArticle(norm);

  const candidates = [];

  for (const ans of prompt.answers || []) {
    const baseKey = normalizeAnswer(ans.label);
    const terms = [baseKey, stripLeadingArticle(baseKey)];
    if (Array.isArray(ans.aliases)) {
      for (const alias of ans.aliases) {
        const ak = normalizeAnswer(alias);
        if (ak) {
          terms.push(ak, stripLeadingArticle(ak));
        }
      }
    }
    candidates.push({
      key: baseKey,
      label: ans.label,
      baseTier: ans.tier,
      funNote: ans.note || '',
      source: 'curated',
      terms: [...new Set(terms)],
    });
  }

  for (const row of learnedRows || []) {
    const key = row.answer_key || normalizeAnswer(row.canonical_label);
    if (!key) continue;
    // Skip duplicates already in curated list
    if (candidates.some((c) => c.key === key)) continue;
    candidates.push({
      key,
      label: row.canonical_label,
      baseTier: TIERS[row.base_tier] ? row.base_tier : 'rare',
      funNote: row.fun_note || '',
      source: 'community',
      terms: [...new Set([key, stripLeadingArticle(key)])],
    });
  }

  // 1. Exact normalized match (or match without leading article)
  for (const cand of candidates) {
    if (cand.terms.includes(norm) || cand.terms.includes(stripped)) {
      return {
        key: cand.key,
        canonicalLabel: cand.label,
        baseTier: cand.baseTier,
        funNote: cand.funNote,
        source: cand.source,
        matchType: 'exact',
      };
    }
  }

  // 2. Smart typo tolerance (skip if candidate fails a strict lexical rule, and
  // never let fuzzy matching turn a wrong starting/ending letter into a hit)
  const strict = hasStrictLexicalRule(prompt.constraints);
  const inputTarget = stripped || norm;
  if (inputTarget.length >= 5) {
    const maxDist = inputTarget.length >= 9 ? 2 : 1;
    let best = null;
    let bestDist = maxDist + 1;

    for (const cand of candidates) {
      for (const term of cand.terms) {
        if (term.length < 4) continue;
        if (strict) {
          // On constrained prompts, require first and last character to match
          if (term[0] !== inputTarget[0]) continue;
          if (term[term.length - 1] !== inputTarget[inputTarget.length - 1]) continue;
        }
        const dist = levenshtein(inputTarget, term);
        if (dist > 0 && dist < bestDist) {
          bestDist = dist;
          best = cand;
        }
      }
    }

    if (best) {
      return {
        key: best.key,
        canonicalLabel: best.label,
        baseTier: best.baseTier,
        funNote: best.funNote,
        source: best.source,
        matchType: 'fuzzy',
      };
    }
  }

  return null;
}

const PRIOR_WEIGHT = 25;

export function rateToTier(rate) {
  if (rate >= 0.28) return 'plankton';
  if (rate >= 0.18) return 'too_clever';
  if (rate >= 0.1) return 'schooler';
  if (rate >= 0.045) return 'rare';
  if (rate >= 0.015) return 'deep_cut';
  return 'krillion';
}

export function computeBlendedTier(baseTierId, pickCount = 1, totalPlays = 1) {
  const safeBaseId = TIERS[baseTierId] ? baseTierId : 'schooler';
  const baseTier = TIERS[safeBaseId];
  const safeTotal = Math.max(0, Number(totalPlays) || 0);
  const safePicks = Math.max(0, Number(pickCount) || 0);

  // Exclude the player's own pick so a brand-new prompt (1/1 = 100%) never
  // penalizes a rare or deep-cut answer on early plays.
  const otherTotal = Math.max(0, safeTotal - 1);
  const otherPicks = Math.max(0, safePicks - 1);

  const effectiveRate =
    otherTotal === 0
      ? baseTier.priorRate
      : (otherPicks + PRIOR_WEIGHT * baseTier.priorRate) / (otherTotal + PRIOR_WEIGHT);

  let tierId = otherTotal < 10 ? safeBaseId : rateToTier(effectiveRate);

  // Preserve verified One in a Krillion hits while pick count is still tiny
  if (safeBaseId === 'krillion' && safePicks <= 2) {
    tierId = 'krillion';
  }

  const tier = TIERS[tierId];
  const rawPct =
    otherTotal >= 10 ? (safePicks / safeTotal) * 100 : effectiveRate * 100;
  const crowdPct = Number(Math.max(0.1, Math.min(100, rawPct)).toFixed(1));

  return {
    tierId: tier.id,
    tierLabel: tier.label,
    points: tier.points,
    depthMeters: tier.depth,
    emoji: tier.emoji,
    color: tier.color,
    tagline: tier.tagline,
    crowdPct,
    pickCount: safePicks,
    totalPlays: safeTotal,
  };
}
