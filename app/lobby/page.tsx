import Image from 'next/image';
import Link from 'next/link';
import { getLobbyResults } from '@/src/heists/lobby';
import { formatDuration } from '@/src/heists/formatDuration';
import { redirect } from 'next/navigation';
import { LogOut } from 'lucide-react';
import { PortalHeader } from '@/components/portal/portalHeader';
import { Button } from '@/components/ui/button';
import { getCurrentSession } from '@/src/auth/sessions';

const panel = 'rounded-3xl border-[3px] border-heist-ink bg-heist-panel';
const label = 'font-heist-mono text-xs font-medium uppercase';

type LobbyPageProps = {
  searchParams: Promise<{ heist?: string | string[] }>;
};

export default async function LobbyPage({ searchParams }: LobbyPageProps) {
  const session = await getCurrentSession();

  if (!session) {
    redirect('/');
  }

  const { heist } = await searchParams;
  const { best, leaderboard, recentHeists } = await getLobbyResults(session.playerId);

  return (
    <div className="min-h-svh bg-heist-bg font-heist-body font-bold text-heist-cream">
      <div className="mx-auto max-w-[1440px]">
        <PortalHeader />

        <main className="px-6 pt-10 pb-10 sm:px-10 xl:px-[72px] xl:pt-[52px]">
          <p className={`${label} text-heist-yellow`}>Welcome back, agent</p>
          <h1 className="mt-4 font-heist-display text-[clamp(2rem,4vw,3rem)] leading-[1.08] font-semibold">
            Ready for a little monkey business?
          </h1>
          {heist === 'already-open' && (
            <p role="status" className="mt-4 font-bold text-heist-yellow">
              You already have an open heist. Finish or cancel it in the session that opened it.
            </p>
          )}

          <div className="mt-10 grid gap-6 lg:grid-cols-[minmax(0,770fr)_minmax(0,498fr)] xl:mt-[42px] xl:gap-7">
            <section
              aria-labelledby="mission-title"
              className={`${panel} relative grid min-w-0 p-6 sm:p-7 xl:min-h-[490px]`}
            >
              <div className="relative z-10">
                <p className={`${label} text-heist-yellow`}>Your next target</p>
                <h2
                  id="mission-title"
                  className="mt-5 font-heist-display text-[clamp(1.75rem,3vw,2.25rem)] leading-[1.08] font-semibold uppercase"
                >
                  The Banana Reserve
                </h2>
                <p className="mt-4 text-lg text-heist-muted">
                  Floor 01 · Standard heist
                </p>
                <p className="mt-5 text-lg leading-[1.4]">
                  Stay in cover. Solve the locks.
                  <br />
                  Grab the fruit. Make it out.
                </p>
              </div>

              <Image
                src="/art/lobby-vault.svg"
                alt=""
                width={343}
                height={355}
                className="mx-auto mt-4 h-auto w-full max-w-[343px] xl:absolute xl:top-[107px] xl:right-[49px] xl:mt-0 xl:w-[45%]"
              />

              <form
                action="/api/heists/prepare"
                method="post"
                className="relative z-10 mt-5 w-full max-w-[292px] self-start xl:mt-0"
              >
                <Button
                  type="submit"
                  className="h-16 w-full cursor-pointer rounded-xl border-[3px] border-heist-ink bg-heist-yellow text-lg font-extrabold text-heist-ink shadow-heist-button hover:bg-heist-yellow/90"
                >
                  Start heist
                </Button>
              </form>
            </section>

            <div className="grid min-w-0 gap-[22px]">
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
            </div>
          </div>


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

          <footer className="mt-6 flex flex-wrap items-center justify-between gap-3 text-sm text-heist-muted xl:pr-12">
            <p>Signed in as {session.displayName}</p>
            <form action="/api/auth/logout" method="post">
              <Button
                type="submit"
                variant="ghost"
                className="cursor-pointer gap-4 text-heist-muted hover:bg-heist-panel hover:text-heist-cream"
              >
                Sign out
                <LogOut aria-hidden="true" className="size-[19px]" />
              </Button>
            </form>
          </footer>
        </main>
      </div>
    </div>
  );
}