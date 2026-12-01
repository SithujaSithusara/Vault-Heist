import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { getCurrentSession } from '@/src/auth/sessions';

export const metadata: Metadata = {
  title: 'How to Play | Vault Heist',
};

const keycap = 'inline-grid min-h-9 min-w-9 place-items-center rounded-md border-2 border-heist-ink bg-[#f9e7bf] px-2 font-heist-mono text-sm text-heist-ink';

export default async function HowToPlayPage() {
  const session = await getCurrentSession();

  return (
    <main className="min-h-svh bg-[#405668] font-heist-body font-bold text-[#f9e7bf]">
      <div className="mx-auto max-w-[1440px] px-5 py-8 sm:px-10 sm:py-12">
        <Link
          href={session ? '/lobby' : '/'}
          className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-sm underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-heist-yellow"
        >
          <span aria-hidden="true" className="text-heist-yellow">◀</span>
          {session ? 'Back to lobby' : 'Back to sign in'}
        </Link>

        <h1 className="mt-6 font-heist-display text-[clamp(2.75rem,7vw,6rem)] leading-none font-semibold">
          How to play
        </h1>

        <div className="mt-8 grid items-center gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
          <section aria-labelledby="controls-title">
            <h2 id="controls-title" className="font-heist-display text-2xl font-semibold text-heist-yellow">
              Controls
            </h2>
            <p className="mt-2">Play on a desktop with a keyboard. Click the floor to focus it.</p>
            <dl className="mt-5 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-3">
              <dt className="col-start-2 row-start-1">Move</dt>
              <dd className="col-start-1 row-start-1 flex flex-wrap items-center gap-1">
                {['W', 'A', 'S', 'D'].map((key) => (
                  <kbd key={key} className={keycap}>{key}</kbd>
                ))}
                <span className="basis-full text-sm">or arrow keys</span>
              </dd>
              <dt className="col-start-2 row-start-2">Interact nearby</dt>
              <dd className="col-start-1 row-start-2"><kbd className={keycap}>E</kbd></dd>
              <dt className="col-start-2 row-start-3">Close a terminal</dt>
              <dd className="col-start-1 row-start-3"><kbd className={keycap}>Esc</kbd></dd>
            </dl>
          </section>

          <figure>
            <Image
              src="/art/how-to-play-diagram.png"
              alt="Miko crouches behind a crate while a patrol guard looks the other way."
              width={1774}
              height={887}
              sizes="(min-width: 1024px) 60vw, 100vw"
              className="h-auto w-full"
            />
            <figcaption className="text-center text-sm text-heist-yellow sm:text-base">
              The guard and timer keep going during puzzles.
            </figcaption>
          </figure>
        </div>

        <section aria-labelledby="objective-title" className="mt-8">
          <h2 id="objective-title" className="sr-only">Your objective</h2>
          <ol className="grid list-decimal gap-4 pl-6 marker:text-heist-yellow sm:grid-cols-3 sm:gap-8">
            <li className="pl-1">
              <strong className="block font-heist-display text-xl">Solve 3 terminals</strong>
              Enter the missing digit to reveal part of the vault code.
            </li>
            <li className="pl-1">
              <strong className="block font-heist-display text-xl">Collect the fruit</strong>
              Press E at the vault control, then at the fruit.
            </li>
            <li className="pl-1">
              <strong className="block font-heist-display text-xl">Reach the exit</strong>
              Press E to escape. Your result opens when the escape is saved.
            </li>
          </ol>
        </section>

        <details className="mt-8 border-t border-[#f9e7bf]/40 pt-4">
          <summary className="w-fit cursor-pointer rounded-sm py-2 font-heist-display text-xl font-semibold focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-heist-yellow">
            Security, scoring and jammed terminals
          </summary>
          <dl className="mt-4 grid max-w-5xl gap-5 lg:grid-cols-3">
            <div>
              <dt className="text-heist-yellow">Stay out of sight</dt>
              <dd className="mt-1">
                Stand fully inside a shadow or vent to hide. A full guard meter ends the run.
                A full camera meter triggers a 15-second alarm that speeds up the guard.
              </dd>
            </div>
            <div>
              <dt className="text-heist-yellow">Beat your best time</dt>
              <dd className="mt-1">
                A wrong answer raises an alarm and adds 10 seconds to your official time.
                Two misses on the same puzzle start a 10-second cooldown before you can load a replacement.
                The leaderboard counts your fastest standard escape.
              </dd>
            </div>
            <div>
              <dt className="text-heist-yellow">Take the maintenance route</dt>
              <dd className="mt-1">
                If a puzzle jams, retry it or take the south gate via maintenance.
                You still need to collect the fruit and escape. Maintenance escapes are unranked and appear in your history.
              </dd>
            </div>
          </dl>
        </details>
      </div>
    </main>
  );
}
