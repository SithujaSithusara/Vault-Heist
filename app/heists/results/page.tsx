import Link from 'next/link';
import { formatDuration } from '@/src/heists/formatDuration';
import { notFound, redirect } from 'next/navigation';
import { getCurrentSession } from '@/src/auth/sessions';
import { getHeistResult } from '@/src/heists/results';

type ResultsPageProps = {
  searchParams: Promise<{
    run?: string | string[];
  }>;
};

const uuidPattern = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

export default async function ResultsPage({
  searchParams,
}: ResultsPageProps) {
  const session = await getCurrentSession();

  if (!session) {
    redirect('/');
  }
  const { run } = await searchParams;

  if (typeof run !== 'string' || !uuidPattern.test(run)) {
    notFound();
  }
  const result = await getHeistResult(session.playerId, run);
  if (!result) {
    notFound();
  }

  const escaped = result.status === 'completed';
  const fallback = result.route === 'fallback';

  return (
    <main className="grid min-h-svh place-items-center bg-heist-bg px-6 py-12 font-heist-body text-heist-cream">
      <section
        aria-labelledby="result-title"
        className="w-full max-w-xl rounded-3xl border-[3px] border-heist-ink bg-heist-panel p-6 shadow-xl sm:p-8"
      >
        <p className="font-heist-mono text-xs uppercase tracking-wider text-heist-muted">
          The Banana Reserve
        </p>

        <h1
          id="result-title"
          className="mt-3 font-heist-display text-4xl font-semibold"
        >
          {escaped ? 'Heist complete!' : 'Caught in the act'}
        </h1>

        <p className="mt-3 text-heist-muted">
          {escaped
            ? 'You escaped with your fruit.'
            : 'The guard caught you before you escaped.'}
        </p>

        <p
          className={`mt-5 rounded-lg border px-3 py-2 font-bold ${
            fallback
              ? 'border-heist-yellow text-heist-yellow'
              : 'border-heist-edge text-heist-cream'
          }`}
        >
          {fallback
            ? 'Maintenance route — not ranked.'
            : 'Standard route'}
        </p>

        <dl className="mt-6 space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <dt className="text-heist-muted">Elapsed time</dt>
            <dd className="font-heist-mono text-xl tabular-nums">
              {formatDuration(result.elapsedMs)}
            </dd>
          </div>

          {result.status === 'completed' && (
            <>
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <dt className="text-heist-muted">
                  Incorrect answers
                </dt>
                <dd className="font-heist-mono text-xl">
                  {result.wrongAnswers}
                </dd>
              </div>

              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <dt className="text-heist-muted">Time penalty</dt>
                <dd className="font-heist-mono text-xl text-heist-yellow">
                  +{result.penaltyMs / 1000}s
                </dd>
              </div>

              <div className="flex flex-wrap items-baseline justify-between gap-3 border-t border-heist-edge pt-4">
                <dt className="font-bold">Official time</dt>
                <dd className="font-heist-mono text-3xl text-heist-mint tabular-nums">
                  {formatDuration(result.officialMs)}
                </dd>
              </div>
            </>
          )}
        </dl>

        <Link
          href="/lobby"
          className="mt-8 inline-flex min-h-12 w-full cursor-pointer items-center justify-center rounded-xl border-[3px] border-heist-ink bg-heist-yellow px-5 py-3 font-extrabold text-heist-ink shadow-heist-button hover:bg-heist-yellow/90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-heist-mint"
        >
          Return to lobby
        </Link>
      </section>
    </main>
  );
}