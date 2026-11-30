import { LobbyMenu } from '@/components/portal/lobbyMenu';
import Image from 'next/image';
import Link from 'next/link';
import { getLobbyResults } from '@/src/heists/lobby';
import { formatDuration } from '@/src/heists/formatDuration';
import { redirect } from 'next/navigation';
import { getCurrentSession } from '@/src/auth/sessions';

const panel = 'rounded-3xl border-[3px] border-heist-ink bg-heist-panel';
const label = 'font-heist-mono text-xs font-medium uppercase';

type LobbyPageProps = {
  searchParams: Promise<{ heist?: string | string[]; view?: string | string[] }>;
};

export default async function LobbyPage({ searchParams }: LobbyPageProps) {
  const session = await getCurrentSession();

  if (!session) {
    redirect('/');
  }

  const { heist, view } = await searchParams;

  if (view === 'leaderboard' || view === 'recent-heists') {
    const { best, leaderboard, recentHeists } = await getLobbyResults(session.playerId);

    return (
      <main className="min-h-svh bg-heist-bg font-heist-body font-bold text-heist-cream">
        <div className="mx-auto grid max-w-5xl gap-6 px-5 py-8 sm:px-8">
          <Link
            href="/lobby"
            className="inline-flex min-h-11 w-fit cursor-pointer items-center rounded-sm hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-heist-yellow"
          >
            Back to lobby
          </Link>
          {view === 'leaderboard' ? (
            <>
              <section
                aria-label="Player summary"
                className={`${panel} flex min-h-[172px] items-start gap-5 p-6`}
              >
                <Image
                  src="/art/lobby-miko.svg"
                  alt=""
                  width={102}
                  height={102}
                  className="h-auto w-[76px] shrink-0 sm:w-[102px]"
                />
                <div className="min-w-0">
                  <h2 className="font-heist-display text-[30px] leading-none font-semibold wrap-anywhere">
                    {session.displayName}
                  </h2>
                  <p className={`${label} mt-5 text-heist-muted`}>Your ranked best</p>
                  {best ? (
                    <>
                      <p className="mt-2 font-heist-mono text-lg text-heist-yellow tabular-nums">
                        {formatDuration(best.officialMs)}
                      </p>
                      <p className="mt-2 text-sm text-heist-muted">Rank #{best.rank}</p>
                    </>
                  ) : (
                    <p className="mt-2 text-lg text-heist-yellow">No ranked time yet</p>
                  )}
                </div>
              </section>
              <section
                id="leaderboard"
                aria-labelledby="leaderboard-title"
                className={`${panel} mt-6 scroll-mt-6 p-5 sm:p-7`}
              >
                <h2 id="leaderboard-title" className="font-heist-display text-2xl font-semibold uppercase">
                  Leaderboard
                </h2>
                <p className="mt-2 text-sm text-heist-muted">
                  Top 10 players · best standard escape per player · penalties included.
                </p>
                {leaderboard.length === 0 ? (
                  <p className="mt-5 text-heist-muted">No ranked escapes yet.</p>
                ) : (
                  <div className="mt-5 overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <caption className="sr-only">Fastest standard escapes by official time</caption>
                      <thead className="border-b border-heist-edge text-heist-muted">
                        <tr>
                          <th scope="col" className="py-3 pr-4">Rank</th>
                          <th scope="col" className="py-3 pr-4">Player</th>
                          <th scope="col" className="py-3 text-right">Official time</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-heist-edge">
                        {leaderboard.map((entry) => (
                          <tr
                            key={entry.playerId}
                            className={entry.playerId === session.playerId ? 'bg-heist-bg text-heist-yellow' : ''}
                          >
                            <td className="py-3 pr-4 font-heist-mono">#{entry.rank}</td>
                            <th scope="row" className="max-w-48 py-3 pr-4 wrap-anywhere">
                              {entry.displayName}
                              {entry.playerId === session.playerId && (
                                <span className="ml-2 text-xs text-heist-muted">(you)</span>
                              )}
                            </th>
                            <td className="py-3 text-right font-heist-mono whitespace-nowrap tabular-nums">
                              {formatDuration(entry.officialMs)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            </>
          ) : (
            <section
              aria-labelledby="recent-heists"
              className={`${panel} min-h-[200px] p-5 xl:min-h-[296px]`}
            >
              <h2 id="recent-heists" className="font-heist-display text-xl font-semibold uppercase">
                Recent heists
              </h2>
              {recentHeists.length === 0 ? (
                <p className="mt-6 text-heist-muted">No finished heists yet.</p>
              ) : (
                <ul className="mt-4 divide-y divide-heist-edge">
                  {recentHeists.map((heist) => {
                    const elapsedMs = heist.startedAt && heist.endedAt
                      ? Math.max(0, heist.endedAt.getTime() - heist.startedAt.getTime())
                      : null;
                    const displayedMs = heist.status === 'completed'
                      ? heist.officialMs
                      : elapsedMs;

                    return (
                      <li key={heist.runId}>
                        <Link
                          href={`/heists/results?run=${heist.runId}`}
                          className="flex cursor-pointer items-center justify-between gap-3 rounded-lg py-3 hover:bg-heist-bg focus-visible:outline-2 focus-visible:outline-heist-mint"
                        >
                          <span className="min-w-0">
                            <span className="block">
                              {heist.status === 'completed' ? 'Escaped' : 'Captured'}
                            </span>
                            <span className="mt-1 block text-xs text-heist-muted">
                              {heist.route === 'fallback'
                                ? 'Maintenance · unranked'
                                : 'Standard route'}
                            </span>
                          </span>
                          <span className="shrink-0 font-heist-mono text-sm tabular-nums">
                            {displayedMs !== null ? formatDuration(displayedMs) : '—'}
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          )}
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-svh bg-heist-bg font-heist-body font-bold text-heist-cream">
      <section aria-labelledby="lobby-title" className="relative isolate flex min-h-svh flex-col bg-[#405668] text-[#f9e7bf]">
        <div aria-hidden="true" className="relative order-last mt-auto aspect-video w-full lg:absolute lg:inset-0 lg:-z-10 lg:aspect-auto">
          <Image src="/art/lobby-scene.png" alt="" fill preload sizes="100vw" className="object-contain object-bottom lg:object-cover" />
        </div>

        <header className="flex items-start justify-between gap-4 px-[3vw] pt-8 lg:pt-[11svh]">
          <h1 id="lobby-title" className="font-heist-display text-[clamp(2.5rem,6.5vw,7rem)] leading-none font-semibold">
            Vault Heist
          </h1>
        </header>
        <div className="pt-6 lg:pt-[5svh]">
          <LobbyMenu />
          {heist === 'already-open' && (
            <p role="status" className="mt-2 max-w-md rounded-md bg-heist-bg px-3 py-2 font-heist-body text-base text-heist-cream">
              You already have an open heist. Finish or cancel it in the session that opened it.
            </p>
          )}
        </div>
      </section>
    </main>
  );
}
