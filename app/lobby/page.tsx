import { LobbyMenu } from '@/components/portal/lobbyMenu';
import Image from 'next/image';
import Link from 'next/link';
import { getLobbyResults } from '@/src/heists/lobby';
import { formatDuration } from '@/src/heists/formatDuration';
import { redirect } from 'next/navigation';
import { getCurrentSession } from '@/src/auth/sessions';

type LobbyPageProps = {
  searchParams: Promise<{ heist?: string | string[]; view?: string | string[] }>;
};

export default async function LobbyPage({ searchParams }: LobbyPageProps) {
  const session = await getCurrentSession();

  if (!session) {
    redirect('/');
  }

  const { heist, view } = await searchParams;

  if (view === 'leaderboard') {
    const { best, leaderboard } = await getLobbyResults(session.playerId);

    return (
      <main className="min-h-svh bg-[#405668] font-heist-body font-bold text-[#f9e7bf]">
        <div className="mx-auto flex min-h-svh w-full max-w-[1440px] flex-col px-5 py-8 sm:px-10 lg:px-14">
          <header>
            <p className="font-heist-display text-3xl font-semibold sm:text-5xl">Vault Heist</p>
            <Link
              href="/lobby"
              className="mt-3 inline-flex min-h-11 w-fit cursor-pointer items-center gap-2 rounded-sm hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-heist-yellow"
            >
              <span aria-hidden="true" className="text-heist-yellow">◀</span>
              Back to lobby
            </Link>
          </header>

          <div className="mt-6 grid gap-4 md:flex-1 md:grid-cols-[minmax(0,2fr)_minmax(0,5fr)] md:content-center md:items-center lg:gap-8">
            <Image
              src="/art/leaderboard-miko.png"
              alt=""
              width={1083}
              height={1452}
              sizes="(min-width: 1440px) 368px, (min-width: 768px) 28vw, 192px"
              className="order-last mx-auto h-auto w-48 md:order-first md:w-full md:max-w-[24rem]"
            />
            <section
              aria-labelledby="leaderboard-title"
              className="flex min-w-0 flex-col justify-center rounded-md border-[8px] border-[#ad7954] bg-[#253639] px-3 py-5 shadow-[0_0_0_2px_#141d24,4px_6px_0_#2a3b49] sm:px-7 md:min-h-[clamp(24rem,56svh,36rem)] md:py-8 lg:border-[12px] lg:px-10"
            >
              <h1 id="leaderboard-title" className="text-center font-heist-display text-[clamp(2rem,4vw,4rem)] leading-none font-semibold">
                Leaderboard
              </h1>
              <p className="mt-3 text-center text-sm">Top 10 standard escapes · best time per player</p>

              {leaderboard.length === 0 ? (
                <p className="mt-6 border-t border-current/30 pt-4 text-center">No ranked escapes yet.</p>
              ) : (
                <table className="mt-4 w-full text-left text-sm sm:text-base">
                  <caption className="sr-only">Fastest standard escapes by official time, with penalties included</caption>
                  <thead className="border-b border-current/60">
                    <tr>
                      <th scope="col" className="py-2 pr-2">Rank</th>
                      <th scope="col" className="py-2 pr-2">Player</th>
                      <th scope="col" className="py-2 text-right">Official time</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#f9e7bf]/30">
                    {leaderboard.map((entry) => {
                      const isCurrentPlayer = entry.playerId === session.playerId;

                      return (
                        <tr key={entry.playerId} className={isCurrentPlayer ? 'text-heist-yellow' : undefined}>
                          <td className="py-2 pr-2 font-heist-mono">{entry.rank}</td>
                          <th scope="row" className="py-2 pr-2 wrap-anywhere">
                            {entry.displayName}
                            {isCurrentPlayer && <span className="ml-1 text-xs">(you)</span>}
                          </th>
                          <td className="py-2 text-right font-heist-mono tabular-nums whitespace-nowrap">
                            {formatDuration(entry.officialMs)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}

              {best && (
                <p className="mt-4 border-t border-current/30 pt-3 text-sm text-heist-yellow">
                  Your best <span className="font-heist-mono">{formatDuration(best.officialMs)}</span> · Rank {best.rank}
                </p>
              )}
            </section>
          </div>
        </div>
      </main>
    );
  }

  if (view === 'recent-heists') {
    const { recentHeists } = await getLobbyResults(session.playerId);

    return (
      <main className="min-h-svh bg-[#405668] font-heist-body font-bold text-[#f9e7bf]">
        <div className="mx-auto flex min-h-svh w-full max-w-[1440px] flex-col px-5 py-8 sm:px-10 lg:px-14">
          <header>
            <h1 className="font-heist-display text-[clamp(2.75rem,6vw,6rem)] leading-none font-semibold">
              Recent heists
            </h1>
            <Link
              href="/lobby"
              className="mt-3 inline-flex min-h-11 w-fit cursor-pointer items-center gap-2 rounded-sm hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-heist-yellow"
            >
              <span aria-hidden="true" className="text-heist-yellow">◀</span>
              Back to lobby
            </Link>
          </header>

          <div className="mt-6 grid gap-5 md:flex-1 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] md:content-center md:items-end">
            <section
              aria-label="Saved heist runs"
              className="flex min-w-0 flex-col justify-center rounded-[2rem_2rem_1rem_1rem] border-[3px] border-heist-ink bg-[#f9e7bf] px-4 py-6 text-heist-ink shadow-[0_5px_0_#d9b884,0_8px_0_#101d2a] sm:px-8 md:min-h-[clamp(22rem,52svh,34rem)]"
            >
              {recentHeists.length === 0 ? (
                <p className="py-10 text-center font-heist-display text-xl">No finished heists yet.</p>
              ) : (
                <ul className="divide-y divide-heist-ink/30">
                  {recentHeists.map((run) => {
                    const escaped = run.status === 'completed';
                    const maintenance = run.route === 'fallback';
                    const elapsedMs = run.startedAt && run.endedAt
                      ? Math.max(0, run.endedAt.getTime() - run.startedAt.getTime())
                      : null;
                    const time = escaped ? run.officialMs : elapsedMs;

                    return (
                      <li key={run.runId}>
                        <Link
                          href={`/heists/results?run=${run.runId}`}
                          className="group grid min-h-12 cursor-pointer grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-sm px-1 py-3 hover:bg-heist-ink/5 focus-visible:outline-2 focus-visible:outline-heist-ink sm:px-3"
                        >
                          <span className="flex min-w-0 items-center gap-2 sm:gap-3">
                            <span aria-hidden="true" className="text-[#805317] opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100">▶</span>
                            <span>
                              <span className="block font-heist-display text-lg font-semibold sm:text-2xl">
                                {escaped ? 'Escaped' : 'Captured'}
                              </span>
                              <span className="block text-sm">
                                {maintenance ? 'Maintenance · unranked' : 'Standard route'}
                              </span>
                            </span>
                          </span>
                          <span className="font-heist-mono text-sm whitespace-nowrap tabular-nums sm:text-base">
                            {time === null ? (
                              <span aria-label="Time unavailable">—</span>
                            ) : (
                              <>
                                <span className="sr-only">{escaped ? 'Official time ' : 'Elapsed time '}</span>
                                {formatDuration(time)}
                              </>
                            )}
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
            <Image
              src="/art/recent-heists-miko.png"
              alt=""
              width={1597}
              height={985}
              sizes="(min-width: 1440px) 520px, (min-width: 768px) 40vw, 280px"
              className="mx-auto h-auto w-full max-w-[280px] md:max-w-none"
            />
          </div>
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
