// Automated verification suite for Krillion (Cloudflare Pages + D1 + Workers AI)
// Runs on Node 22 with zero external npm dependencies: node tests/verify.mjs

import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

import {
  PACKS,
  PROMPTS,
  PROMPT_MAP,
  TIERS,
  getDailyDiveInfo,
} from '../shared/prompts.js';
import {
  checkConstraints,
  computeBlendedTier,
  getOceanZone,
  matchCuratedOrLearned,
  normalizeAnswer,
} from '../shared/matcher.js';
import { extractAiText } from '../shared/verifiers.js';

import { onRequestGet as healthGet } from '../functions/api/health.js';
import { onRequestGet as metaGet } from '../functions/api/meta.js';
import { onRequestPost as divePost } from '../functions/api/dive.js';
import { onRequestPost as diveNextPost } from '../functions/api/dive/next.js';
import { onRequestPost as judgePost } from '../functions/api/judge.js';
import {
  onRequestGet as lbGet,
  onRequestPost as lbPost,
} from '../functions/api/leaderboard.js';

// ---------- 1. Syntax & Cloudflare runtime-safety checks ----------
function collectJsFiles(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectJsFiles(full));
    } else if (entry.name.endsWith('.js')) {
      results.push(full);
    }
  }
  return results;
}

const serverFiles = [
  ...collectJsFiles('shared'),
  ...collectJsFiles('functions'),
];
const clientFiles = collectJsFiles('public');

for (const file of [...serverFiles, ...clientFiles]) {
  execFileSync(process.execPath, ['--check', file]);
}

// Ensure Cloudflare Pages Functions & shared code never import Node-only modules
for (const file of serverFiles) {
  const src = fs.readFileSync(file, 'utf8');
  assert.ok(
    !/from\s+['"]node:/.test(src) && !/from\s+['"]express['"]/.test(src),
    `Workers-incompatible Node import found in ${file}`
  );
}
console.log('✓ Syntax & Workers runtime compatibility passed');

// ---------- 2. Prompt bank & constraint integrity checks ----------
assert.equal(PACKS.length, 6, 'Expected 6 themed packs');
assert.equal(PROMPTS.length, 42, 'Expected 42 prompts');
const seenIds = new Set();

for (const p of PROMPTS) {
  assert.ok(!seenIds.has(p.id), `Duplicate prompt id: ${p.id}`);
  seenIds.add(p.id);
  assert.ok(p.answers.length >= 25, `Prompt ${p.id} has fewer than 25 answers (${p.answers.length})`);

  const tiersUsed = new Set(p.answers.map((a) => a.tier));
  for (const tierId of Object.keys(TIERS)) {
    assert.ok(
      tiersUsed.has(tierId),
      `Prompt ${p.id} is missing tier "${tierId}"`
    );
  }
  assert.ok(p.featuredKrillion?.answer, `Prompt ${p.id} missing featuredKrillion.answer`);
  assert.ok(p.featuredKrillion?.funFact, `Prompt ${p.id} missing featuredKrillion.funFact`);
  const fkMatch = p.answers.find(
    (ans) => ans.label.toLowerCase() === p.featuredKrillion.answer.toLowerCase()
  );
  assert.ok(fkMatch, `Prompt ${p.id} featuredKrillion "${p.featuredKrillion.answer}" missing from curated answers`);
  assert.equal(fkMatch.tier, 'krillion', `Prompt ${p.id} featuredKrillion "${p.featuredKrillion.answer}" must be krillion tier`);

  if (p.constraints) {
    for (const ans of p.answers) {
      const check = checkConstraints(ans.label, p.constraints);
      assert.ok(
        check.ok,
        `Curated answer "${ans.label}" in ${p.id} violates constraints: ${check.reason}`
      );
    }
  }
}

const d1 = getDailyDiveInfo(new Date('2026-12-28T00:00:00Z'));
const d2 = getDailyDiveInfo(new Date('2026-12-28T23:59:59Z'));
assert.deepEqual(d1.promptIds, d2.promptIds, 'Daily Dive must be deterministic per UTC day');
assert.equal(d1.promptIds.length, 7, 'Daily Dive must contain 7 prompts');
assert.equal(new Set(d1.promptIds).size, 7, 'Daily Dive must not repeat prompts');
console.log('✓ Prompt bank (6 packs, 42 prompts, 25+ answers each) & Daily Dive passed');

// ---------- 3. Matcher & Bayesian rarity blending tests ----------
assert.equal(normalizeAnswer('São Tomé and Príncipe!'), 'sao tome and principe');
assert.equal(checkConstraints('racecar', { palindrome: true, minLength: 3 }).ok, true);
assert.equal(checkConstraints('rocket', { palindrome: true, minLength: 3 }).ok, false);
assert.equal(checkConstraints('apple', { startsWith: 'b' }).ok, false);

const birdPrompt = PROMPT_MAP.get('ocean-water-bird');
assert.equal(matchCuratedOrLearned('albatros', birdPrompt)?.canonicalLabel, 'Albatross');
assert.equal(matchCuratedOrLearned('BLUE FOOTED BOOBY', birdPrompt)?.canonicalLabel, 'Booby');

// Constrained prompt fuzzy matching must NOT forgive wrong starting letter
const zPrompt = PROMPT_MAP.get('word-starts-z');
assert.equal(matchCuratedOrLearned('aebra', zPrompt), null);

// Rarity blending preserves base tiers on small samples and shifts with real crowd data
const freshSchooler = computeBlendedTier('schooler', 1, 1);
const freshRare = computeBlendedTier('rare', 1, 1);
const freshDeepCut = computeBlendedTier('deep_cut', 1, 1);
const crowdedRare = computeBlendedTier('rare', 90, 100);
assert.equal(freshSchooler.tierId, 'schooler', 'First schooler pick must score as schooler');
assert.equal(freshRare.tierId, 'rare', 'First rare pick must score as rare');
assert.equal(freshDeepCut.tierId, 'deep_cut', 'First deep_cut pick must score as deep_cut');
assert.ok(
  freshRare.points > crowdedRare.points,
  `Expected crowded pick (${crowdedRare.points}) to score less than fresh rare pick (${freshRare.points})`
);
assert.equal(getOceanZone(0).id, 'sunlight');
assert.equal(getOceanZone(500).id, 'twilight');
assert.equal(getOceanZone(2500).id, 'midnight');
assert.equal(getOceanZone(4800).id, 'abyssal');
assert.equal(getOceanZone(6500).id, 'hadal');
console.log('✓ Matcher, constraints, typo tolerance, rarity blending & ocean zones passed');

// ---------- 4. In-memory Cloudflare D1 mock ----------
function createMockD1() {
  const tables = {
    prompt_totals: new Map(),     // prompt_id -> { prompt_id, total_plays }
    answer_stats: new Map(),      // `${prompt_id}::${answer_key}` -> row
    learned_answers: new Map(),   // `${prompt_id}::${answer_key}` -> row
    dive_sessions: new Map(),     // id -> row
    leaderboard: new Map(),       // id -> row
  };

  function runSql(sql, params) {
    const clean = sql.replace(/\s+/g, ' ').trim();

    if (/^CREATE (TABLE|INDEX)/i.test(clean)) {
      return { results: [], success: true };
    }
    if (clean.startsWith('INSERT INTO learned_answers')) {
      const [prompt_id, answer_key, canonical_label, base_tier, fun_note, source] = params;
      const pk = `${prompt_id}::${answer_key}`;
      if (!tables.learned_answers.has(pk)) {
        tables.learned_answers.set(pk, {
          prompt_id,
          answer_key,
          canonical_label,
          base_tier,
          fun_note,
          source,
          created_at: new Date().toISOString(),
        });
      }
      return { results: [], success: true };
    }
    if (clean.startsWith('SELECT answer_key, canonical_label, base_tier, fun_note, source FROM learned_answers')) {
      const [promptId] = params;
      const results = [...tables.learned_answers.values()].filter(
        (r) => r.prompt_id === promptId
      );
      return { results, success: true };
    }
    if (clean.startsWith('INSERT INTO prompt_totals')) {
      const [promptId] = params;
      const prev = tables.prompt_totals.get(promptId)?.total_plays || 0;
      tables.prompt_totals.set(promptId, { prompt_id: promptId, total_plays: prev + 1 });
      return { results: [], success: true };
    }
    if (clean.startsWith('SELECT prompt_id, total_plays FROM prompt_totals')) {
      const results = params
        .map((id) => tables.prompt_totals.get(id))
        .filter(Boolean);
      return { results, success: true };
    }
    if (clean.startsWith('SELECT total_plays FROM prompt_totals')) {
      const row = tables.prompt_totals.get(params[0]);
      return { results: row ? [row] : [], success: true };
    }
    if (clean.startsWith('INSERT INTO answer_stats')) {
      const [prompt_id, answer_key, canonical_label] = params;
      const pk = `${prompt_id}::${answer_key}`;
      const prev = tables.answer_stats.get(pk)?.pick_count || 0;
      tables.answer_stats.set(pk, {
        prompt_id,
        answer_key,
        canonical_label,
        pick_count: prev + 1,
      });
      return { results: [], success: true };
    }
    if (clean.startsWith('SELECT pick_count FROM answer_stats')) {
      const pk = `${params[0]}::${params[1]}`;
      const row = tables.answer_stats.get(pk);
      return { results: row ? [row] : [], success: true };
    }
    if (clean.startsWith('INSERT INTO dive_sessions')) {
      const [id, mode, pack_id, dive_key, prompt_ids_json] = params;
      tables.dive_sessions.set(id, {
        id,
        mode,
        pack_id,
        dive_key,
        prompt_ids_json,
        rounds_json: '[]',
        total_points: 0,
        total_depth: 0,
        krillion_hits: 0,
        completed: 0,
        submitted: 0,
        created_at: new Date().toISOString(),
      });
      return { results: [], success: true };
    }
    if (clean.startsWith('SELECT * FROM dive_sessions WHERE id = ?')) {
      const row = tables.dive_sessions.get(params[0]);
      return { results: row ? [row] : [], success: true };
    }
    if (clean.startsWith('UPDATE dive_sessions SET prompt_ids_json = ?')) {
      const [prompt_ids_json, id] = params;
      const row = tables.dive_sessions.get(id);
      if (row) row.prompt_ids_json = prompt_ids_json;
      return { results: [], success: true };
    }
    if (clean.startsWith('UPDATE dive_sessions SET rounds_json = ?')) {
      const [rounds_json, total_points, total_depth, krillion_hits, completed, id] = params;
      const row = tables.dive_sessions.get(id);
      if (row) {
        Object.assign(row, {
          rounds_json,
          total_points,
          total_depth,
          krillion_hits,
          completed,
        });
      }
      return { results: [], success: true };
    }
    if (clean.startsWith('UPDATE dive_sessions SET submitted = 1')) {
      const [id] = params;
      const row = tables.dive_sessions.get(id);
      if (row && row.submitted === 0) row.submitted = 1;
      return { results: [], success: true };
    }
    if (clean.startsWith('INSERT INTO leaderboard')) {
      const [
        id,
        dive_key,
        mode,
        pack_id,
        diver_name,
        diver_badge,
        total_points,
        total_depth,
        krillion_hits,
        rounds_count,
        session_id,
      ] = params;
      for (const existing of tables.leaderboard.values()) {
        if (existing.session_id === session_id) {
          throw new Error('UNIQUE constraint failed: leaderboard.session_id');
        }
      }
      tables.leaderboard.set(id, {
        id,
        dive_key,
        mode,
        pack_id,
        diver_name,
        diver_badge,
        total_points,
        total_depth,
        krillion_hits,
        rounds_count,
        session_id,
        created_at: new Date().toISOString(),
      });
      return { results: [], success: true };
    }
    if (clean.startsWith('SELECT COUNT(*) AS higher_count FROM leaderboard')) {
      let higher = 0;
      if (clean.includes("WHERE mode = 'endless'")) {
        const [total_points] = params;
        higher = [...tables.leaderboard.values()].filter(
          (r) => r.mode === 'endless' && r.total_points > total_points
        ).length;
      } else if (clean.includes("WHERE mode != 'endless'")) {
        const [total_points] = params;
        higher = [...tables.leaderboard.values()].filter(
          (r) => r.mode !== 'endless' && r.total_points > total_points
        ).length;
      } else {
        const [dive_key, total_points] = params;
        higher = [...tables.leaderboard.values()].filter(
          (r) => r.dive_key === dive_key && r.total_points > total_points
        ).length;
      }
      return { results: [{ higher_count: higher }], success: true };
    }
    if (clean.startsWith('SELECT id, dive_key, mode, pack_id, diver_name')) {
      let rows = [...tables.leaderboard.values()];
      if (clean.includes("WHERE mode = 'endless'")) {
        rows = rows.filter((r) => r.mode === 'endless');
      } else if (clean.includes("WHERE mode != 'endless'")) {
        rows = rows.filter((r) => r.mode !== 'endless');
      } else if (clean.includes('WHERE dive_key = ?')) {
        rows = rows.filter((r) => r.dive_key === params[0]);
      }
      rows.sort(
        (a, b) =>
          b.total_points - a.total_points ||
          a.created_at.localeCompare(b.created_at)
      );
      return { results: rows.slice(0, 30), success: true };
    }

    throw new Error(`Unhandled SQL in mock D1: ${clean}`);
  }

  function makeStmt(sql, params = []) {
    return {
      bind(...nextParams) {
        return makeStmt(sql, nextParams);
      },
      async run() {
        return runSql(sql, params);
      },
      async all() {
        return runSql(sql, params);
      },
      async first() {
        const res = runSql(sql, params);
        return res.results[0] || null;
      },
    };
  }

  return {
    prepare(sql) {
      return makeStmt(sql);
    },
    async batch(stmts) {
      const out = [];
      for (const s of stmts) out.push(await s.all());
      return out;
    },
    _tables: tables,
  };
}

function makeJsonReq(url, method = 'GET', body = null) {
  return new Request(url, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : {},
    body: body ? JSON.stringify(body) : undefined,
  });
}

// ---------- 5. Full API integration tests (D1 + Workers AI + graceful fallback) ----------
let aiCalls = 0;
const mockDb = createMockD1();
const mockAi = {
  async run() {
    aiCalls += 1;
    return {
      response: JSON.stringify({
        valid: true,
        canonical: 'Xylospongium',
        tier: 'krillion',
        note: 'Ancient Roman communal sponge stick (wait: actually a fun AI test answer).',
      }),
    };
  },
};

const envBound = { DB: mockDb, AI: mockAi };

// Health & Meta
const health = await (await healthGet({ env: envBound })).json();
assert.equal(health.ok, true);
assert.equal(health.dbBound, true);
assert.equal(health.dbReady, true);
assert.equal(health.aiBound, true);
assert.equal(health.promptsCount, 42);

const meta = await (await metaGet({ env: envBound })).json();
assert.equal(meta.packs.length, 6);
assert.ok(meta.daily.diveNumber >= 1);

// Start Daily Dive (ensure no answers leaked)
const diveRes = await (
  await divePost({
    request: makeJsonReq('https://example.pages.dev/api/dive', 'POST', { mode: 'daily' }),
    env: envBound,
  })
).json();
assert.equal(diveRes.prompts.length, 7);
assert.equal(diveRes.persistent, true);
assert.equal(diveRes.prompts[0].answers, undefined);
assert.equal(diveRes.prompts[0].featuredKrillion, undefined);

// Judge curated answer for first daily prompt
const firstPrompt = PROMPT_MAP.get(diveRes.prompts[0].id);
const curatedKrillion = firstPrompt.answers.find((x) => x.tier === 'krillion');
const judge1 = await (
  await judgePost({
    request: makeJsonReq('https://example.pages.dev/api/judge', 'POST', {
      sessionId: diveRes.sessionId,
      promptId: firstPrompt.id,
      answer: curatedKrillion.label,
    }),
    env: envBound,
  })
).json();
assert.equal(judge1.accepted, true);
assert.equal(judge1.tier, 'krillion');
assert.equal(judge1.points, 100);
assert.equal(judge1.depthMeters, 1000);
assert.equal(judge1.verifiedVia, 'curated');
assert.equal(aiCalls, 0, 'Curated hit must not invoke Workers AI');

// Duplicate round anti-cheat rejection
const dupRes = await judgePost({
  request: makeJsonReq('https://example.pages.dev/api/judge', 'POST', {
    sessionId: diveRes.sessionId,
    promptId: firstPrompt.id,
    answer: curatedKrillion.label,
  }),
  env: envBound,
});
assert.equal(dupRes.status, 409, 'Re-judging an already scored round must return 409');

// Timeout miss on second prompt
const secondPrompt = diveRes.prompts[1];
const timeoutRes = await (
  await judgePost({
    request: makeJsonReq('https://example.pages.dev/api/judge', 'POST', {
      sessionId: diveRes.sessionId,
      promptId: secondPrompt.id,
      timedOut: true,
    }),
    env: envBound,
  })
).json();
assert.equal(timeoutRes.accepted, false);
assert.equal(timeoutRes.timedOut, true);
assert.equal(timeoutRes.points, 0);

// Constrained prompt fails locally BEFORE hitting AI
const zDive = await (
  await divePost({
    request: makeJsonReq('https://example.pages.dev/api/dive', 'POST', {
      mode: 'pack',
      packId: 'words',
    }),
    env: envBound,
  })
).json();
const badZ = await (
  await judgePost({
    request: makeJsonReq('https://example.pages.dev/api/judge', 'POST', {
      sessionId: zDive.sessionId,
      promptId: 'word-starts-z',
      answer: 'apple',
    }),
    env: envBound,
  })
).json();
assert.equal(badZ.accepted, false);
assert.equal(aiCalls, 0, 'Constraint violation must fail locally with 0 AI calls');

// Unseen answer on ocean-water-bird triggers Workers AI once & caches in D1
const aiDive1 = await (
  await divePost({
    request: makeJsonReq('https://example.pages.dev/api/dive', 'POST', {
      mode: 'pack',
      packId: 'ocean',
    }),
    env: envBound,
  })
).json();
const aiJudge1 = await (
  await judgePost({
    request: makeJsonReq('https://example.pages.dev/api/judge', 'POST', {
      sessionId: aiDive1.sessionId,
      promptId: 'ocean-water-bird',
      answer: 'Xylospongium',
    }),
    env: envBound,
  })
).json();
assert.equal(aiJudge1.accepted, true);
assert.equal(aiJudge1.verifiedVia, 'ai');
assert.equal(aiCalls, 1);

// Second player submits same unseen answer -> served from D1 cache with 0 AI calls!
const aiDive2 = await (
  await divePost({
    request: makeJsonReq('https://example.pages.dev/api/dive', 'POST', {
      mode: 'pack',
      packId: 'ocean',
    }),
    env: envBound,
  })
).json();
const aiJudge2 = await (
  await judgePost({
    request: makeJsonReq('https://example.pages.dev/api/judge', 'POST', {
      sessionId: aiDive2.sessionId,
      promptId: 'ocean-water-bird',
      answer: 'xylospongium',
    }),
    env: envBound,
  })
).json();
assert.equal(aiJudge2.accepted, true);
assert.equal(aiJudge2.verifiedVia, 'community');
assert.equal(aiCalls, 1, 'Cached community answer must cost 0 AI calls');

// Endless mode next prompt
const endless = await (
  await divePost({
    request: makeJsonReq('https://example.pages.dev/api/dive', 'POST', { mode: 'endless' }),
    env: envBound,
  })
).json();
const endlessNext = await (
  await diveNextPost({
    request: makeJsonReq('https://example.pages.dev/api/dive/next', 'POST', {
      sessionId: endless.sessionId,
      seenPromptIds: [endless.prompts[0].id],
    }),
    env: envBound,
  })
).json();
assert.ok(endlessNext.prompt.id !== endless.prompts[0].id);

// Leaderboard post + rank + duplicate prevention + read
const postRes = await (
  await lbPost({
    request: makeJsonReq('https://example.pages.dev/api/leaderboard', 'POST', {
      sessionId: diveRes.sessionId,
      diverName: 'Captain Test',
      diverBadge: 'narwhal',
    }),
    env: envBound,
  })
).json();
assert.equal(postRes.saved, true);
assert.equal(postRes.rank, 1);
assert.equal(postRes.entry.totalPoints, 100);
assert.equal(postRes.entry.totalDepth, 1000);

const dupPost = await lbPost({
  request: makeJsonReq('https://example.pages.dev/api/leaderboard', 'POST', {
    sessionId: diveRes.sessionId,
    diverName: 'Captain Test',
    diverBadge: 'narwhal',
  }),
  env: envBound,
});
assert.equal(dupPost.status, 409, 'Duplicate leaderboard submission must return 409');

const lbList = await (
  await lbGet({
    request: makeJsonReq('https://example.pages.dev/api/leaderboard?scope=daily'),
    env: envBound,
  })
).json();
assert.equal(lbList.dbBound, true);
assert.equal(lbList.entries.length, 1);
assert.equal(lbList.entries[0].diverName, 'Captain Test');

// Test extractAiText pre-parsed object handling
assert.deepEqual(
  JSON.parse(extractAiText({ response: { valid: true, canonical: 'Narwhal', tier: 'too_clever', note: 'Sea unicorn' } })),
  { valid: true, canonical: 'Narwhal', tier: 'too_clever', note: 'Sea unicorn' }
);

// Test Endless mode judging & leaderboard scope separation
const eFirst = PROMPT_MAP.get(endless.prompts[0].id);
const eJudge = await (
  await judgePost({
    request: makeJsonReq('https://example.pages.dev/api/judge', 'POST', {
      sessionId: endless.sessionId,
      promptId: eFirst.id,
      answer: eFirst.answers[0].label,
    }),
    env: envBound,
  })
).json();
assert.equal(eJudge.accepted, true);

const ePost = await (
  await lbPost({
    request: makeJsonReq('https://example.pages.dev/api/leaderboard', 'POST', {
      sessionId: endless.sessionId,
      diverName: 'Endless Ace',
      diverBadge: 'squid',
    }),
    env: envBound,
  })
).json();
assert.equal(ePost.saved, true);
assert.equal(ePost.rank, 1);

const lbAllTime = await (
  await lbGet({
    request: makeJsonReq('https://example.pages.dev/api/leaderboard?scope=all_time'),
    env: envBound,
  })
).json();
assert.ok(lbAllTime.entries.every((e) => e.mode !== 'endless'), 'all_time must exclude endless entries');
assert.equal(lbAllTime.entries.length, 1);

const lbEndless = await (
  await lbGet({
    request: makeJsonReq('https://example.pages.dev/api/leaderboard?scope=endless'),
    env: envBound,
  })
).json();
assert.equal(lbEndless.entries.length, 1);
assert.equal(lbEndless.entries[0].diverName, 'Endless Ace');

// Graceful unbound mode (no DB, no AI)
const unboundHealth = await (await healthGet({ env: {} })).json();
assert.equal(unboundHealth.ok, true);
assert.equal(unboundHealth.dbBound, false);
assert.equal(unboundHealth.aiBound, false);

const unboundDive = await (
  await divePost({
    request: makeJsonReq('https://example.pages.dev/api/dive', 'POST', { mode: 'daily' }),
    env: {},
  })
).json();
assert.equal(unboundDive.persistent, false);
const unboundFirst = PROMPT_MAP.get(unboundDive.prompts[0].id);
const unboundJudge = await (
  await judgePost({
    request: makeJsonReq('https://example.pages.dev/api/judge', 'POST', {
      sessionId: unboundDive.sessionId,
      promptId: unboundFirst.id,
      answer: unboundFirst.answers[0].label,
    }),
    env: {},
  })
).json();
assert.equal(unboundJudge.accepted, true);
assert.equal(unboundJudge.verifiedVia, 'curated');

const unboundLb = await (
  await lbGet({
    request: makeJsonReq('https://example.pages.dev/api/leaderboard?scope=daily'),
    env: {},
  })
).json();
assert.equal(unboundLb.dbBound, false);
assert.deepEqual(unboundLb.entries, []);

console.log('✓ All Pages Function API, D1 caching, anti-cheat & unbound fallback tests passed');
console.log('🎉 Krillion verification suite passed completely!');
