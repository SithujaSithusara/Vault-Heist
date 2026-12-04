'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import type { Outcome } from '@/src/game/run';
import type { HeistEvent } from '@/src/heists/results';

type HeistEventSyncProps = {
  runId: string;
  vaultOpen: boolean;
  hasFruit: boolean;
  fallback: boolean;
  outcome: Outcome | null;
};

type SaveStatus =
  | 'idle'
  | 'retrying'
  | 'saved'
  | 'signed-out'
  | 'unavailable';

export function HeistEventSync({
  runId,
  vaultOpen,
  hasFruit,
  fallback,
  outcome,
}: HeistEventSyncProps) {
  const router = useRouter();
  const acknowledged = useRef(new Set<HeistEvent>());
  const [status, setStatus] = useState<SaveStatus>('idle');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;
    let retryTimer: ReturnType<typeof setTimeout> | undefined;

    const events: HeistEvent[] = [];

    if (outcome === 'captured') {
      events.push('captured');
    } else {
      if (vaultOpen && !fallback) {
        events.push('vault-opened');
      }

      if (hasFruit) {
        events.push('fruit-collected');
      }

      if (outcome === 'extracted') {
        events.push('extracted');
      }
    }

    async function saveEvents() {
      try {
        for (const event of events) {
          if (cancelled) return;
          if (acknowledged.current.has(event)) continue;

          const response = await fetch(`/api/heists/${runId}/events`,
            {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({ event }),
              signal: controller.signal,
            },
          );

          if (cancelled) return;

          if (response.status === 401) {
            setStatus('signed-out');
            return;
          }

          if (response.status >= 400 && response.status < 500 && response.status !== 408 && response.status !== 429) {
            setStatus('unavailable');
            return;
          }

          if (!response.ok) {
            throw new Error('Could not save gameplay event.');
          }

          const body: unknown = await response.json();

          if (cancelled) return;

          const expected = event === 'extracted' ? 'completed': event === 'captured' ? 'captured' : 'recorded';

          if (typeof body !== 'object' || body === null || !('result' in body) || body.result !== expected) {
            throw new Error('Unexpected save response.');
          }

          acknowledged.current.add(event);
          if (event === 'extracted' || event === 'captured') {
            router.replace(`/heists/results?run=${runId}`);
          }
        }

        if (!cancelled && events.length > 0) {
          setStatus(outcome ? 'saved' : 'idle');
        }
      } catch {
        if (cancelled) return;

        setStatus('retrying');

        retryTimer = setTimeout(() => {
          setAttempt((current) => current + 1);
        }, 2000);
      }
    }

    void saveEvents();

    return () => {
      cancelled = true;
      controller.abort();
      clearTimeout(retryTimer);
    };
  }, [runId, vaultOpen, hasFruit, fallback, outcome, attempt, router]);

  if (status === 'signed-out') {
    return (
      <p role="alert" className="mt-3 text-heist-yellow">
        Your session expired.{' '}
        <Link href="/" className="cursor-pointer underline">
          Sign in again
        </Link>
      </p>
    );
  }

  if (status === 'unavailable') {
    return (
      <p role="alert" className="mt-3 text-heist-yellow">
        The server could not accept this gameplay event.{' '}
        <Link href="/lobby" className="cursor-pointer underline">
          Return to lobby
        </Link>
      </p>
    );
  }

  if (status === 'retrying') {
    return (
      <p role="status" className="mt-3 text-heist-yellow">
        Saving failed. Retrying automatically. Keep this page open.
      </p>
    );
  }

  if (!outcome) return null;

  return (
    <p role="status" className="mt-3 text-heist-mint">
      {status === 'saved' ? (
        <>
          Outcome saved.{' '}
        <Link
            href={`/heists/results?run=${runId}`}
            className="cursor-pointer underline"
            >
            View results
        </Link>
        </>
      ) : ('Saving your outcome…')}
    </p>
  );
}