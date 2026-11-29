import 'server-only';
import { and, asc, desc, eq, inArray, sql } from 'drizzle-orm';
import { db } from '@/src/db';
import { heistResults, heistRuns, players } from '@/src/db/schema';

const rankedPlayers = db
  .select({
    playerId: players.id,
    displayName: players.displayName,
    officialMs: sql<number>`min(${heistResults.officialMs})`
      .mapWith(Number)
      .as('official_ms'),
    rank: sql<number>`rank() over (order by min(${heistResults.officialMs}))`
      .mapWith(Number)
      .as('player_rank'),
  })
  .from(players)
  .innerJoin(heistRuns, eq(heistRuns.playerId, players.id))
  .innerJoin(heistResults, eq(heistResults.runId, heistRuns.id))
  .where(
    and(
      eq(heistRuns.status, 'completed'),
      eq(heistRuns.route, 'standard'),
    ),
  )
  .groupBy(players.id, players.displayName)
  .as('ranked_players');

export async function getLobbyResults(playerId: string) {
  const [bestRows, leaderboard, recentHeists] = await Promise.all([
    db
      .select()
      .from(rankedPlayers)
      .where(eq(rankedPlayers.playerId, playerId)),
    db
      .select()
      .from(rankedPlayers)
      .orderBy(asc(rankedPlayers.officialMs), asc(rankedPlayers.playerId))
      .limit(10),
    db
      .select({
        runId: heistRuns.id,
        status: heistRuns.status,
        route: heistRuns.route,
        startedAt: heistRuns.startedAt,
        endedAt: heistRuns.endedAt,
        officialMs: heistResults.officialMs,
      })
      .from(heistRuns)
      .leftJoin(heistResults, eq(heistResults.runId, heistRuns.id))
      .where(
        and(
          eq(heistRuns.playerId, playerId),
          inArray(heistRuns.status, ['completed', 'captured']),
        ),
      )
      .orderBy(desc(heistRuns.endedAt), desc(heistRuns.id))
      .limit(5),
  ]);

  return {
    best: bestRows[0] ?? null,
    leaderboard,
    recentHeists,
  };
}
