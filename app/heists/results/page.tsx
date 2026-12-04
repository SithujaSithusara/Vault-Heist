import Image from 'next/image';
import { ResultReturn } from '@/components/heists/resultReturn';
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

  const fallback = result.route === 'fallback';

  if (result.status === 'captured') {
    return (
      <main className="relative isolate flex min-h-svh flex-col bg-[#405668] font-heist-body font-bold text-[#f9e7bf]">
        <div aria-hidden="true" className="relative order-last mt-auto aspect-video w-full lg:absolute lg:inset-0 lg:-z-10 lg:aspect-auto">
          <Image src="/art/capture-scene.webp" alt="" fill preload sizes="100vw" className="object-cover object-[25%_bottom]" />
        </div>
        <section aria-labelledby="capture-title" className="px-[3.25vw] pt-8 pb-10 lg:w-[48%] lg:pt-[11svh]">
          <h1 id="capture-title" className="font-heist-display text-[clamp(3rem,6vw,6.5rem)] leading-none font-semibold">
            Caught!
          </h1>
          <p className="mt-4 text-xl sm:text-[clamp(1.5rem,2.5vw,2.75rem)]">Spotted by the guard.</p>
          <dl className="mt-6 flex flex-wrap items-baseline gap-x-4 text-lg sm:text-2xl">
            <dt>Elapsed</dt>
            <dd className="font-heist-mono tabular-nums">{formatDuration(result.elapsedMs)}</dd>
          </dl>
          {fallback && <p className="mt-2 text-sm">Maintenance route</p>}
          <ResultReturn />
        </section>
      </main>
    );
  }

  if (result.status === 'completed' && result.route === 'standard') {
    return (
      <main className="relative isolate flex min-h-svh flex-col bg-[#405668] font-heist-body font-bold text-[#f9e7bf]">
        <div aria-hidden="true" className="relative order-last mt-auto aspect-video w-full lg:absolute lg:inset-0 lg:-z-10 lg:aspect-auto">
          <Image src="/art/escape-scene.webp" alt="" fill preload sizes="100vw" className="object-cover object-[62%_bottom]" />
        </div>
        <section aria-labelledby="escape-title" className="px-[5vw] pt-8 pb-10 lg:w-[48%] lg:pt-[12svh]">
          <h1 id="escape-title" className="font-heist-display text-[clamp(3rem,6vw,6.5rem)] leading-none font-semibold">
            Escaped!
          </h1>
          <dl className="mt-6">
            <div className="flex flex-col-reverse">
              <dt className="mt-1 text-xl sm:text-2xl">Official time</dt>
              <dd className="font-heist-display text-[clamp(2.5rem,6vw,6.5rem)] leading-none font-semibold tabular-nums">
                {formatDuration(result.officialMs)}
              </dd>
            </div>
            <div className="mt-6 flex flex-wrap items-baseline gap-x-4 border-t-2 border-current/70 pt-4 text-lg sm:text-2xl">
              <dt>Elapsed</dt>
              <dd className="tabular-nums">{formatDuration(result.elapsedMs)}</dd>
            </div>
            <div className="mt-2 flex flex-wrap items-baseline gap-x-4 text-lg sm:text-2xl">
              <dt>{result.wrongAnswers} wrong {result.wrongAnswers === 1 ? 'answer' : 'answers'}</dt>
              <dd className="tabular-nums">+{(result.penaltyMs / 1000).toFixed(3)} s</dd>
            </div>
          </dl>
          <ResultReturn />
        </section>
      </main>
    );
  }
  return (
    <main className="relative isolate flex min-h-svh flex-col bg-[#405668] font-heist-body font-bold text-[#f9e7bf]">
      <div aria-hidden="true" className="relative order-last mt-auto aspect-video w-full lg:absolute lg:inset-0 lg:-z-10 lg:aspect-auto">
        <Image
          src="/art/maintenance-escape-scene.webp"
          alt=""
          fill
          preload
          sizes="100vw"
          className="object-cover object-left-bottom"
        />
      </div>
      <section aria-labelledby="maintenance-result-title" className="px-[5vw] pt-8 pb-10 lg:ml-[55%] lg:pt-[14svh]">
        <h1 id="maintenance-result-title" className="font-heist-display text-[clamp(3rem,6vw,6.5rem)] leading-none font-semibold">
          Escaped!
        </h1>
        <p className="mt-5 font-heist-display text-[clamp(1.5rem,3vw,3.25rem)] leading-tight font-semibold">
          Maintenance route
        </p>
        <p className="mt-2 text-lg font-bold text-heist-yellow sm:text-2xl">Unranked</p>
        <dl className="mt-8 flex flex-wrap items-baseline gap-x-4 gap-y-1 text-lg sm:text-2xl">
          <dt>Elapsed</dt>
          <dd className="font-heist-mono tabular-nums">{formatDuration(result.elapsedMs)}</dd>
        </dl>
        <ResultReturn />
      </section>
    </main>
  );
}
