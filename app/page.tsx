import Image from 'next/image';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { getCurrentSession } from '@/src/auth/sessions';

type HomeProps = {
  searchParams: Promise<{ auth?: string | string[] }>;
};

const menuLink =
  'inline-flex min-h-11 cursor-pointer items-center rounded-sm px-1 ' +
  'hover:underline underline-offset-4 focus-visible:outline-2 ' +
  'focus-visible:outline-offset-4 focus-visible:outline-heist-yellow';

export default async function Home({ searchParams }: HomeProps) {
  const session = await getCurrentSession();

  if (session) {
    redirect('/lobby');
  }

  const { auth } = await searchParams;

  return (
    <main className="relative isolate flex min-h-svh flex-col bg-[#405668] font-heist-body text-[#f9e7bf]">
      <div
        aria-hidden="true"
        className="relative order-last mt-auto aspect-[16/7] w-full overflow-hidden lg:absolute lg:inset-0 lg:-z-10 lg:mt-0 lg:aspect-auto"
      >
        <Image
          src="/art/login-scene.png"
          alt=""
          fill
          preload
          sizes="100vw"
          className="object-cover object-[right_bottom] lg:object-fill"
        />
      </div>

      <header className="flex items-start justify-between gap-4 px-[5vw] pt-6 lg:pt-[10svh]">
        <div className="flex items-center gap-2 font-heist-display text-2xl font-semibold sm:text-4xl lg:text-[clamp(2rem,3.1vw,3.5rem)]">
          <span>Vault Heist</span>
        </div>

        <nav
          aria-label="Portal navigation"
          className="flex shrink-0 flex-col items-end font-bold leading-tight sm:text-lg lg:text-[clamp(1.125rem,2vw,2rem)]"
        >
          <Link href="/how-to-play" className={menuLink}>
            How to play
          </Link>
          <Link href="/lobby#leaderboard" className={menuLink}>
            Leaderboard
          </Link>
        </nav>
      </header>

      <section
        aria-labelledby="sign-in-title"
        className="px-[5vw] pt-8 pb-10 lg:w-[46%] lg:pr-0 lg:pt-[4svh]"
      >
        <h1
          id="sign-in-title"
          className="font-heist-display text-[clamp(2.75rem,6vw,6.5rem)] leading-[1.02] font-semibold"
        >
          Sneak In
          <br />
          Crack the Code
        </h1>

        <p className="mt-5 text-[clamp(1.2rem,2.45vw,2.6rem)] leading-snug font-bold">
          Get your fruit back.
        </p>

        <form action="/api/auth/google" method="get" className="mt-7 lg:mt-[5svh]">
          <Button
            type="submit"
            className="h-auto min-h-14 max-w-full cursor-pointer gap-3 rounded-2xl border-2 border-heist-ink bg-[#f9e7bf] px-5 py-3 text-lg font-extrabold text-heist-ink hover:bg-[#fff2d5] focus-visible:ring-2 focus-visible:ring-heist-yellow lg:gap-5 lg:px-8 lg:py-4 lg:text-[clamp(1.25rem,2vw,2rem)]"
          >
            <Image src="/art/google-mark.svg" alt="" width={28} height={28} />
            Continue with Google
          </Button>
        </form>

        {auth === 'cancelled' && (
          <p role="status" className="mt-4 font-bold">
            Sign-in was cancelled.
          </p>
        )}
        {auth === 'failed' && (
          <p role="alert" className="mt-4 font-bold">
            Sign-in failed. Please try again.
          </p>
        )}
      </section>
    </main>
  );
}