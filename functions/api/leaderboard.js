import {
  commitLeaderboardEntry,
  ensureSchema,
  getLeaderboard,
  getSession,
  jsonResponse,
} from '../../shared/db.js';
import { getDailyDiveInfo } from '../../shared/prompts.js';

const ALLOWED_BADGES = new Set([
  'krill',
  'nautilus',
  'angler',
  'manta',
  'squid',
  'narwhal',
]);

function sanitizeDiverName(input) {
  if (typeof input !== 'string') return 'Deep Diver';
  const cleaned = input
    .replace(/[\u0000-\u001f\u007f<>]/g, '')
    .trim()
    .replace(/\s+/g, ' ')
    .slice(0, 24);
  return cleaned.length >= 1 ? cleaned : 'Deep Diver';
}

export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  const rawScope = url.searchParams.get('scope');
  const scope =
    rawScope === 'all_time' || rawScope === 'endless' ? rawScope : 'daily';
  const daily = getDailyDiveInfo();
  const requestedKey = url.searchParams.get('diveKey') || daily.diveKey;

  if (!env?.DB) {
    return jsonResponse({
      dbBound: false,
      scope,
      diveKey: requestedKey,
      entries: [],
      message: 'Connect a D1 database binding named DB in Cloudflare Pages to enable the global leaderboard.',
    });
  }

  try {
    await ensureSchema(env.DB);
    const entries = await getLeaderboard(env.DB, {
      scope,
      diveKey: requestedKey,
    });
    return jsonResponse({
      dbBound: true,
      scope,
      diveKey: requestedKey,
      entries: entries.map((row, idx) => ({
        rank: idx + 1,
        id: row.id,
        diveKey: row.dive_key,
        mode: row.mode,
        packId: row.pack_id,
        diverName: row.diver_name,
        diverBadge: row.diver_badge,
        totalPoints: Number(row.total_points) || 0,
        totalDepth: Number(row.total_depth) || 0,
        krillionHits: Number(row.krillion_hits) || 0,
        roundsCount: Number(row.rounds_count) || 7,
        createdAt: row.created_at,
      })),
    });
  } catch (err) {
    return jsonResponse(
      {
        dbBound: true,
        error: err instanceof Error ? err.message : 'Could not load leaderboard.',
        entries: [],
      },
      500
    );
  }
}

export async function onRequestPost({ request, env }) {
  let body = {};
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: 'Invalid JSON request body.' }, 400);
  }

  const sessionId = typeof body.sessionId === 'string' ? body.sessionId.trim() : '';
  const diverName = sanitizeDiverName(body.diverName);
  const diverBadge = ALLOWED_BADGES.has(body.diverBadge)
    ? body.diverBadge
    : 'krill';

  if (!env?.DB) {
    return jsonResponse({
      saved: false,
      dbBound: false,
      message:
        'Attach D1 database binding DB in Cloudflare Pages to enable the global leaderboard.',
    });
  }

  if (!sessionId) {
    return jsonResponse({ error: 'Missing dive session ID.' }, 400);
  }

  try {
    await ensureSchema(env.DB);
    const session = await getSession(env.DB, sessionId);
    if (!session) {
      return jsonResponse({ error: 'Dive session not found.' }, 404);
    }
    if (Number(session.submitted) === 1) {
      return jsonResponse({ error: 'This dive has already been posted to the leaderboard.' }, 409);
    }

    const rounds = JSON.parse(session.rounds_json || '[]');
    if (!Array.isArray(rounds) || rounds.length === 0) {
      return jsonResponse({ error: 'Finish at least one prompt before posting.' }, 400);
    }

    const entryId = crypto.randomUUID();
    const entry = {
      id: entryId,
      diveKey: session.dive_key,
      mode: session.mode,
      packId: session.pack_id || '',
      diverName,
      diverBadge,
      totalPoints: Number(session.total_points) || 0,
      totalDepth: Number(session.total_depth) || 0,
      krillionHits: Number(session.krillion_hits) || 0,
      roundsCount: rounds.length,
      sessionId,
    };

    const rank = await commitLeaderboardEntry(env.DB, entry);

    return jsonResponse({
      saved: true,
      dbBound: true,
      rank,
      entry: {
        ...entry,
        rank,
      },
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : '';
    if (msg.toLowerCase().includes('unique')) {
      return jsonResponse(
        { error: 'This dive has already been posted to the leaderboard.' },
        409
      );
    }
    return jsonResponse(
      { error: 'Could not save score to leaderboard.' },
      500
    );
  }
}
