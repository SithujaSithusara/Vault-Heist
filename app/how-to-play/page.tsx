import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { PortalHeader } from '@/components/portal/portalHeader';
import { Button } from '@/components/ui/button';
import { getCurrentSession } from '@/src/auth/sessions';

export const metadata: Metadata = {
  title: 'How to Play | Vault Heist',
};

const panel = 'rounded-3xl border-[3px] border-heist-ink bg-heist-panel p-6 sm:p-8';
const keycap = 'inline-flex min-h-9 min-w-9 items-center justify-center rounded-lg border-2 border-heist-edge bg-heist-bg px-2 font-heist-mono text-sm shadow-[0_3px_0_var(--color-heist-ink)]';

export default async function HowToPlayPage() {
  const session = await getCurrentSession();

  return (
    <div className="min-h-svh bg-heist-bg font-heist-body text-heist-cream">
      <div className="mx-auto max-w-[1440px]">
        <PortalHeader activePage="how-to-play" />

        <main className="mx-auto max-w-6xl px-6 pt-10 pb-12 sm:px-10">
          <div className="flex items-center justify-between gap-6">
            <div>
              <h1 className="font-heist-display text-4xl font-semibold sm:text-5xl">
                How to play
              </h1>
              <p className="mt-3 max-w-xl text-lg font-bold text-heist-muted">
                Sneak into the Banana Reserve, crack the vault, and escape with your fruit.
              </p>
              <p className="mt-3 text-sm font-bold text-heist-yellow">
                Gameplay needs a desktop and keyboard.
              </p>
            </div>
            <Image
              src="/art/lobby-miko.svg"
              alt=""
              width={102}
              height={102}
              className="hidden shrink-0 sm:block"
            />
          </div>

          <div className="mt-8 grid items-start gap-6 lg:grid-cols-2">
            <section aria-labelledby="controls-title" className={panel}>
              <h2 id="controls-title" className="font-heist-display text-2xl font-semibold">
                Your controls
              </h2>
              <p className="mt-3 text-heist-muted">
                Click the game floor first to give it keyboard focus.
              </p>
              <dl className="mt-5 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <dt className="font-bold">Move</dt>
                  <dd className="flex flex-wrap items-center gap-2">
                    {['W', 'A', 'S', 'D'].map((key) => (
                      <kbd key={key} className={keycap}>{key}</kbd>
                    ))}
                    <span className="text-sm text-heist-muted">or arrow keys</span>
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="font-bold">Interact nearby</dt>
                  <dd><kbd className={keycap}>E</kbd></dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="font-bold">Close a terminal</dt>
                  <dd><kbd className={keycap}>Esc</kbd></dd>
                </div>
              </dl>
              <p className="mt-5 border-t border-heist-edge pt-4 text-sm text-heist-muted">
                Use E to open terminals, open the vault, pick up fruit, and extract at the exit.
                You can also use the on-screen interaction button.
              </p>
            </section>

            <section aria-labelledby="objective-title" className={panel}>
              <h2 id="objective-title" className="font-heist-display text-2xl font-semibold">
                Make the heist
              </h2>
              <ol className="mt-5 list-decimal space-y-4 pl-5 marker:font-bold marker:text-heist-yellow">
                <li className="pl-2">
                  <strong className="block">Solve three terminals</strong>
                  <span className="text-heist-muted">
                    Reach each terminal and solve its number puzzle. Enter the missing digit from 0 to 9.
                    Each correct answer reveals one vault-code digit.
                  </span>
                </li>
                <li className="pl-2">
                  <strong className="block">Open the vault and collect the fruit</strong>
                  <span className="text-heist-muted">
                    Once all three terminals are solved, reach the vault control and press E.
                    Move to the fruit and press E again to collect it.
                  </span>
                </li>
                <li className="pl-2">
                  <strong className="block">Return to the exit</strong>
                  <span className="text-heist-muted">
                    Bring the fruit back to the exit and press E to escape.
                    Keep the page open until your outcome is saved, then select View results.
                  </span>
                </li>
              </ol>
            </section>

            <section aria-labelledby="security-title" className={panel}>
              <h2 id="security-title" className="font-heist-display text-2xl font-semibold">
                Stay out of sight
              </h2>
              <dl className="mt-5 space-y-4">
                <div>
                  <dt className="font-bold text-heist-mint">Shadows and hiding vents</dt>
                  <dd className="mt-1 text-heist-muted">
                    Stand fully inside a cover area to hide. Watch the Hidden or Exposed status as you move.
                  </dd>
                </div>
                <div>
                  <dt className="font-bold text-heist-red">Guard</dt>
                  <dd className="mt-1 text-heist-muted">
                    The guard follows a patrol. If the guard detection meter fills, you are captured and the run ends.
                  </dd>
                </div>
                <div>
                  <dt className="font-bold text-heist-yellow">Camera</dt>
                  <dd className="mt-1 text-heist-muted">
                    If the camera detection meter fills, it raises a 15-second alarm that speeds up the guard.
                    Break line of sight to let detection drain.
                  </dd>
                </div>
              </dl>
              <p className="mt-5 border-t border-heist-edge pt-4 text-sm font-bold text-heist-yellow">
                The timer and security keep running while a puzzle is open.
                Switching tabs clears movement and closes the terminal.
              </p>
            </section>

            <section aria-labelledby="scoring-title" className={panel}>
              <h2 id="scoring-title" className="font-heist-display text-2xl font-semibold">
                Puzzles and your time
              </h2>
              <p className="mt-5 text-heist-muted">
                Every wrong answer adds 10 seconds to your official time and raises a 15-second alarm.
                Two wrong answers on the same puzzle start a 10-second terminal cooldown.
                When it ends, load a replacement puzzle.
              </p>
              <p className="mt-5 rounded-xl border border-heist-edge bg-heist-bg px-4 py-3 font-bold text-heist-yellow">
                Official time = elapsed time + 10 seconds per wrong answer
              </p>
              <p className="mt-4 text-heist-muted">
                The leaderboard uses each player’s fastest standard escape, including penalties.
                You can review your recent escapes and captures in the lobby.
              </p>

              <h3 className="mt-6 font-heist-display text-xl font-semibold text-heist-yellow">
                A terminal is jammed?
              </h3>
              <p className="mt-2 text-heist-muted">
                If a puzzle cannot load, retry it or choose the maintenance route.
                Choosing maintenance opens the south gate and makes that run permanently unranked.
                You still need to avoid security, collect the fruit, and return to the exit.
                Maintenance escapes appear in your history.
              </p>
            </section>
          </div>

          <div className="mt-8 flex justify-center text-heist-ink">
            <Button
              render={<Link href={session ? '/lobby' : '/'} />}
              nativeButton={false}
              className="h-auto min-h-14 w-full rounded-xl border-[3px] border-heist-ink bg-heist-yellow px-7 py-3 text-base font-extrabold text-heist-ink shadow-heist-button hover:bg-heist-yellow/90 focus-visible:ring-heist-mint sm:w-auto"
            >
              {session ? 'Back to lobby' : 'Back to sign in'}
            </Button>
          </div>
        </main>
      </div>
    </div>
  );
}
