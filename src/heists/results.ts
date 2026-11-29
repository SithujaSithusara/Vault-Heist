import 'server-only';
import { and, count, eq } from 'drizzle-orm';
import { db } from '@/src/db';
import {appSessions,heistResults,heistRuns,puzzleAssignments,puzzleSubmissions,runTerminals} from '@/src/db/schema';

type RunOwner = {
  playerId: string;
  sessionId: string;
};

export type HeistEvent =
  | 'vault-opened'
  | 'fruit-collected'
  | 'captured'
  | 'extracted';

export async function recordHeistEvent(
  owner: RunOwner,
  runId: string,
  event: HeistEvent,
) {
  return db.transaction(async (tx) => {
    const [session] = await tx
      .select({
        expiresAt: appSessions.expiresAt,
        revokedAt: appSessions.revokedAt,
      })
      .from(appSessions)
      .where(and(eq(appSessions.id, owner.sessionId),eq(appSessions.playerId, owner.playerId)))
      .for('update');

    if (!session || session.revokedAt || session.expiresAt <= new Date()) {
      return 'signed-out' as const;
    }
    const [run] = await tx
      .select({
        id: heistRuns.id,
        status: heistRuns.status,
        route: heistRuns.route,
        startedAt: heistRuns.startedAt,
        vaultOpenedAt: heistRuns.vaultOpenedAt,
        fruitCollectedAt: heistRuns.fruitCollectedAt,
      })
      .from(heistRuns)
      .where(
        and(
          eq(heistRuns.id, runId),
          eq(heistRuns.playerId, owner.playerId),
          eq(heistRuns.sessionId, owner.sessionId),
        ),
      )
      .for('update');

    if (!run) {
      return 'unavailable' as const;
    }
    if (run.status === 'completed' && event === 'extracted') {
      return 'completed' as const;
    }
    if (run.status === 'captured' && event === 'captured') {
      return 'captured' as const;
    }
    if (run.status !== 'active' || !run.startedAt) {
      return 'unavailable' as const;
    }
    const now = new Date();

    if (event === 'captured') {
      await tx
        .update(heistRuns)
        .set({
          status: 'captured',
          endedAt: now,
        })
        .where(eq(heistRuns.id, run.id));

      return 'captured' as const;
    }

    if (event === 'vault-opened') {
      if (run.route !== 'standard') {
        return 'unavailable' as const;
      }

      if (run.vaultOpenedAt) {
        return 'recorded' as const;
      }

      const [terminals] = await tx
        .select({ solved: count() })
        .from(runTerminals)
        .where(
          and(
            eq(runTerminals.runId, run.id),
            eq(runTerminals.status, 'solved'),
          ),
        );

      if (terminals.solved !== 3) {
        return 'unavailable' as const;
      }

      await tx
        .update(heistRuns)
        .set({ vaultOpenedAt: now })
        .where(eq(heistRuns.id, run.id));

      return 'recorded' as const;
    }

    if (event === 'fruit-collected') {
      const canCollect =
        run.route === 'fallback' || run.vaultOpenedAt !== null;

      if (!canCollect) {
        return 'unavailable' as const;
      }

      if (run.fruitCollectedAt) {
        return 'recorded' as const;
      }

      await tx
        .update(heistRuns)
        .set({ fruitCollectedAt: now })
        .where(eq(heistRuns.id, run.id));

      return 'recorded' as const;
    }
    if (!run.fruitCollectedAt) {
      return 'unavailable' as const;
    }

    const [submissions] = await tx
      .select({ wrongAnswers: count() })
      .from(puzzleSubmissions)
      .innerJoin(
        puzzleAssignments,
        eq(puzzleSubmissions.assignmentId, puzzleAssignments.id),
      )
      .where(and(eq(puzzleAssignments.runId, run.id),eq(puzzleSubmissions.correct, false)));

    const elapsedMs = Math.max(0,now.getTime() - run.startedAt.getTime());

    await tx.insert(heistResults).values({
      runId: run.id,
      elapsedMs,
      wrongAnswers: submissions.wrongAnswers,
    });

    await tx.update(heistRuns).set({
        status: 'completed',
        endedAt: now,
      })
      .where(eq(heistRuns.id, run.id));

    return 'completed' as const;
  });
}

export async function getHeistResult(playerId: string, runId: string) {
  const [run] = await db.select({
      status: heistRuns.status,
      route: heistRuns.route,
      startedAt: heistRuns.startedAt,
      endedAt: heistRuns.endedAt,
      elapsedMs: heistResults.elapsedMs,
      wrongAnswers: heistResults.wrongAnswers,
      penaltyMs: heistResults.penaltyMs,
      officialMs: heistResults.officialMs,
    })
    .from(heistRuns)
    .leftJoin(
      heistResults,
      eq(heistResults.runId, heistRuns.id),
    )
    .where(and(eq(heistRuns.id, runId),eq(heistRuns.playerId, playerId)));

  if (!run || !run.startedAt || !run.endedAt) {
    return null;
  }
  if (run.status === 'captured') {
    return {
      status: 'captured' as const,
      route: run.route,
      elapsedMs: Math.max(
        0,
        run.endedAt.getTime() - run.startedAt.getTime(),
      ),
    };
  }

  if (run.status !== 'completed' || run.elapsedMs === null || run.wrongAnswers === null || run.penaltyMs === null || run.officialMs === null) {
    return null;
  }

  return {
    status: 'completed' as const,
    route: run.route,
    elapsedMs: run.elapsedMs,
    wrongAnswers: run.wrongAnswers,
    penaltyMs: run.penaltyMs,
    officialMs: run.officialMs,
  };
}