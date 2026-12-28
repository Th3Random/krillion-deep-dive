// Cloudflare D1 helper layer and JSON response utilities.
// Auto-initializes schema once per isolate so the app works immediately upon binding DB.

const SCHEMA_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS prompt_totals (
    prompt_id TEXT PRIMARY KEY,
    total_plays INTEGER NOT NULL DEFAULT 0
  )`,
  `CREATE TABLE IF NOT EXISTS answer_stats (
    prompt_id TEXT NOT NULL,
    answer_key TEXT NOT NULL,
    canonical_label TEXT NOT NULL,
    pick_count INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (prompt_id, answer_key)
  )`,
  `CREATE TABLE IF NOT EXISTS learned_answers (
    prompt_id TEXT NOT NULL,
    answer_key TEXT NOT NULL,
    canonical_label TEXT NOT NULL,
    base_tier TEXT NOT NULL,
    fun_note TEXT NOT NULL DEFAULT '',
    source TEXT NOT NULL DEFAULT 'ai',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    PRIMARY KEY (prompt_id, answer_key)
  )`,
  `CREATE TABLE IF NOT EXISTS dive_sessions (
    id TEXT PRIMARY KEY,
    mode TEXT NOT NULL,
    pack_id TEXT NOT NULL DEFAULT '',
    dive_key TEXT NOT NULL,
    prompt_ids_json TEXT NOT NULL,
    rounds_json TEXT NOT NULL DEFAULT '[]',
    total_points INTEGER NOT NULL DEFAULT 0,
    total_depth INTEGER NOT NULL DEFAULT 0,
    krillion_hits INTEGER NOT NULL DEFAULT 0,
    completed INTEGER NOT NULL DEFAULT 0,
    submitted INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE TABLE IF NOT EXISTS leaderboard (
    id TEXT PRIMARY KEY,
    dive_key TEXT NOT NULL,
    mode TEXT NOT NULL,
    pack_id TEXT NOT NULL DEFAULT '',
    diver_name TEXT NOT NULL,
    diver_badge TEXT NOT NULL DEFAULT 'krill',
    total_points INTEGER NOT NULL,
    total_depth INTEGER NOT NULL,
    krillion_hits INTEGER NOT NULL DEFAULT 0,
    rounds_count INTEGER NOT NULL DEFAULT 7,
    session_id TEXT NOT NULL UNIQUE,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE INDEX IF NOT EXISTS idx_leaderboard_dive_key_points
    ON leaderboard (dive_key, total_points DESC, created_at ASC)`,
  `CREATE INDEX IF NOT EXISTS idx_leaderboard_mode_points
    ON leaderboard (mode, total_points DESC, created_at ASC)`,
];

const initializedDbs = new WeakMap();

export async function ensureSchema(db) {
  if (!db) return false;
  if (initializedDbs.has(db)) {
    return initializedDbs.get(db);
  }
  const promise = (async () => {
    const stmts = SCHEMA_STATEMENTS.map((sql) => db.prepare(sql));
    await db.batch(stmts);
    return true;
  })().catch((err) => {
    initializedDbs.delete(db);
    throw err;
  });
  initializedDbs.set(db, promise);
  return promise;
}

export function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

export async function getPromptTotals(db, promptIds) {
  if (!db || !Array.isArray(promptIds) || promptIds.length === 0) return {};
  const placeholders = promptIds.map(() => '?').join(',');
  const result = await db
    .prepare(
      `SELECT prompt_id, total_plays FROM prompt_totals WHERE prompt_id IN (${placeholders})`
    )
    .bind(...promptIds)
    .all();
  const map = {};
  for (const row of result?.results || []) {
    map[row.prompt_id] = Number(row.total_plays) || 0;
  }
  return map;
}

export async function getLearnedAnswers(db, promptId) {
  if (!db || !promptId) return [];
  const result = await db
    .prepare(
      `SELECT answer_key, canonical_label, base_tier, fun_note, source
       FROM learned_answers
       WHERE prompt_id = ?
       LIMIT 300`
    )
    .bind(promptId)
    .all();
  return result?.results || [];
}

export async function recordAcceptedAnswer(
  db,
  {
    promptId,
    answerKey,
    canonicalLabel,
    baseTier,
    funNote = '',
    source = 'curated',
    cacheLearned = false,
  }
) {
  const stmts = [];

  if (cacheLearned) {
    stmts.push(
      db
        .prepare(
          `INSERT INTO learned_answers (prompt_id, answer_key, canonical_label, base_tier, fun_note, source)
           VALUES (?, ?, ?, ?, ?, ?)
           ON CONFLICT(prompt_id, answer_key) DO NOTHING`
        )
        .bind(promptId, answerKey, canonicalLabel, baseTier, funNote, source)
    );
  }

  stmts.push(
    db
      .prepare(
        `INSERT INTO prompt_totals (prompt_id, total_plays)
         VALUES (?, 1)
         ON CONFLICT(prompt_id) DO UPDATE SET total_plays = total_plays + 1`
      )
      .bind(promptId)
  );

  stmts.push(
    db
      .prepare(
        `INSERT INTO answer_stats (prompt_id, answer_key, canonical_label, pick_count)
         VALUES (?, ?, ?, 1)
         ON CONFLICT(prompt_id, answer_key) DO UPDATE SET
           pick_count = pick_count + 1,
           canonical_label = excluded.canonical_label`
      )
      .bind(promptId, answerKey, canonicalLabel)
  );

  stmts.push(
    db
      .prepare(`SELECT total_plays FROM prompt_totals WHERE prompt_id = ?`)
      .bind(promptId)
  );

  stmts.push(
    db
      .prepare(
        `SELECT pick_count FROM answer_stats WHERE prompt_id = ? AND answer_key = ?`
      )
      .bind(promptId, answerKey)
  );

  const results = await db.batch(stmts);
  const totalRes = results[results.length - 2];
  const pickRes = results[results.length - 1];
  const totalPlays = Number(totalRes?.results?.[0]?.total_plays) || 1;
  const pickCount = Number(pickRes?.results?.[0]?.pick_count) || 1;
  return { totalPlays, pickCount };
}

export async function createSession(
  db,
  { id, mode, packId = '', diveKey, promptIds }
) {
  await db
    .prepare(
      `INSERT INTO dive_sessions (id, mode, pack_id, dive_key, prompt_ids_json, rounds_json, total_points, total_depth, krillion_hits, completed, submitted)
       VALUES (?, ?, ?, ?, ?, '[]', 0, 0, 0, 0, 0)`
    )
    .bind(id, mode, packId, diveKey, JSON.stringify(promptIds))
    .run();
}

export async function getSession(db, id) {
  const row = await db
    .prepare(`SELECT * FROM dive_sessions WHERE id = ?`)
    .bind(id)
    .first();
  return row || null;
}

export async function updateSessionPrompts(db, id, promptIds) {
  await db
    .prepare(`UPDATE dive_sessions SET prompt_ids_json = ? WHERE id = ?`)
    .bind(JSON.stringify(promptIds), id)
    .run();
}

export async function updateSessionRounds(
  db,
  id,
  { rounds, totalPoints, totalDepth, krillionHits, completed }
) {
  await db
    .prepare(
      `UPDATE dive_sessions
       SET rounds_json = ?, total_points = ?, total_depth = ?, krillion_hits = ?, completed = ?
       WHERE id = ?`
    )
    .bind(
      JSON.stringify(rounds),
      totalPoints,
      totalDepth,
      krillionHits,
      completed ? 1 : 0,
      id
    )
    .run();
}

export async function commitLeaderboardEntry(
  db,
  {
    id,
    diveKey,
    mode,
    packId,
    diverName,
    diverBadge,
    totalPoints,
    totalDepth,
    krillionHits,
    roundsCount,
    sessionId,
  }
) {
  await db.batch([
    db
      .prepare(`UPDATE dive_sessions SET submitted = 1 WHERE id = ? AND submitted = 0`)
      .bind(sessionId),
    db
      .prepare(
        `INSERT INTO leaderboard
          (id, dive_key, mode, pack_id, diver_name, diver_badge, total_points, total_depth, krillion_hits, rounds_count, session_id)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(
        id,
        diveKey,
        mode,
        packId,
        diverName,
        diverBadge,
        totalPoints,
        totalDepth,
        krillionHits,
        roundsCount,
        sessionId
      ),
  ]);

  let rankRow;
  if (mode === 'endless') {
    rankRow = await db
      .prepare(
        `SELECT COUNT(*) AS higher_count
         FROM leaderboard
         WHERE mode = 'endless' AND total_points > ?`
      )
      .bind(totalPoints)
      .first();
  } else if (mode === 'daily') {
    rankRow = await db
      .prepare(
        `SELECT COUNT(*) AS higher_count
         FROM leaderboard
         WHERE dive_key = ? AND total_points > ?`
      )
      .bind(diveKey, totalPoints)
      .first();
  } else {
    rankRow = await db
      .prepare(
        `SELECT COUNT(*) AS higher_count
         FROM leaderboard
         WHERE mode != 'endless' AND total_points > ?`
      )
      .bind(totalPoints)
      .first();
  }

  return (Number(rankRow?.higher_count) || 0) + 1;
}

export async function getLeaderboard(db, { scope = 'daily', diveKey }) {
  let result;
  if (scope === 'endless') {
    result = await db
      .prepare(
        `SELECT id, dive_key, mode, pack_id, diver_name, diver_badge, total_points, total_depth, krillion_hits, rounds_count, created_at
         FROM leaderboard
         WHERE mode = 'endless'
         ORDER BY total_points DESC, created_at ASC
         LIMIT 30`
      )
      .all();
  } else if (scope === 'all_time') {
    result = await db
      .prepare(
        `SELECT id, dive_key, mode, pack_id, diver_name, diver_badge, total_points, total_depth, krillion_hits, rounds_count, created_at
         FROM leaderboard
         WHERE mode != 'endless'
         ORDER BY total_points DESC, created_at ASC
         LIMIT 30`
      )
      .all();
  } else {
    result = await db
      .prepare(
        `SELECT id, dive_key, mode, pack_id, diver_name, diver_badge, total_points, total_depth, krillion_hits, rounds_count, created_at
         FROM leaderboard
         WHERE dive_key = ?
         ORDER BY total_points DESC, created_at ASC
         LIMIT 30`
      )
      .bind(diveKey)
      .all();
  }
  return result?.results || [];
}
