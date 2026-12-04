import { redirect } from 'next/navigation';
import Image from 'next/image';
import { PreparationMenu } from '@/components/heists/preparationMenu';
import { getCurrentSession } from '@/src/auth/sessions';
import { cancelPreparation, chooseMaintenanceRoute, getPreparingHeist, startHeist } from '@/src/heists/runs';
import { prepareTerminalPuzzles } from '@/src/puzzles/assignment';

type PreparePageProps = {
  searchParams: Promise<{ run?: string | string[]; puzzle?: string | string[] }>;
};

const uuidPattern = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

export default async function PreparePage({ searchParams }: PreparePageProps) {
  const session = await getCurrentSession();
  if (!session) redirect('/');

  const { run, puzzle } = await searchParams;
  if (typeof run !== 'string' || !uuidPattern.test(run)) redirect('/lobby');

  const slots = await getPreparingHeist(session, run);
  if (!slots) redirect('/lobby');

  async function cancel() {
    'use server';

    const currentSession = await getCurrentSession();
    if (!currentSession) redirect('/');

    await cancelPreparation(currentSession, run as string);
    redirect('/lobby');
  }

  const ready = slots.every((slot) => slot.ready);
  const fallback = slots[0].route === 'fallback';
  const jammedSlots = slots.filter(({ status }) => status === 'jammed');
  const showJam = !fallback && jammedSlots.length > 0;

  async function playMaintenanceRoute() {
    'use server';
    const currentSession = await getCurrentSession();
    if (!currentSession) redirect('/');

    const outcome = await chooseMaintenanceRoute(currentSession, run as string);
    if (outcome === 'signed-out') redirect('/');
    if (outcome === 'fallback') {
      const started = await startHeist(currentSession, run as string);
      if (started === 'signed-out') redirect('/');
      if (started === 'active') redirect(`/heists/play?run=${run}`);
    }

    redirect(`/heists/prepare?run=${run}`);
  }

  async function loadPuzzles() {
    'use server';
    const currentSession = await getCurrentSession();
    if (!currentSession) redirect('/');

    const loaded = await prepareTerminalPuzzles(currentSession, run as string);
    redirect(`/heists/prepare?run=${run}${loaded ? '' : '&puzzle=unavailable'}`);
  }

  async function enterVault() {
    'use server';
    const currentSession = await getCurrentSession();
    if (!currentSession) redirect('/');

    const outcome = await startHeist(currentSession, run as string);

    if (outcome === 'signed-out') redirect('/');
    if (outcome === 'unavailable') redirect(`/heists/prepare?run=${run}`);

    redirect(`/heists/play?run=${run}`);
  }

  const heading = fallback
    ? 'Maintenance route'
    : showJam
      ? jammedSlots.length === 1 ? `Terminal ${jammedSlots[0].slot} jammed` : 'Terminals jammed'
      : 'Prepare heist';

  const actionLabel = ready || fallback ? 'Enter vault' : showJam ? 'Retry puzzles' : 'Load puzzles';
  const options = [{ label: actionLabel, action: ready || fallback ? enterVault : loadPuzzles }];
  if (showJam) options.push({ label: 'Use maintenance route', action: playMaintenanceRoute });
  options.push({ label: 'Back to lobby', action: cancel });

  return (
    <main className="relative isolate flex min-h-svh flex-col overflow-hidden bg-[#405668] font-heist-body font-bold text-[#f9e7bf] lg:min-h-[max(100svh,640px)]">
      <div aria-hidden="true" className="relative order-last mt-auto aspect-video w-full lg:absolute lg:inset-0 lg:-z-10 lg:aspect-auto">
        <Image
          src={showJam || fallback ? '/art/prepare-jammed-scene.png' : '/art/prepare-ready-scene.png'}
          alt=""
          fill
          preload
          sizes="100vw"
          className="object-contain object-bottom lg:object-cover"
        />
      </div>

      <div className="mx-auto grid w-full max-w-[1800px] gap-x-8 px-5 pt-8 pb-6 sm:px-10 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:pt-[12svh]">
        <h1 className="font-heist-display text-[clamp(2.75rem,5.2vw,6rem)] leading-[1.02] font-semibold lg:col-start-1 lg:row-start-1">
          {heading}
        </h1>

        {!fallback && (
          <ol aria-label="Terminal readiness" className="mt-6 grid w-full max-w-[32rem] grid-cols-3 gap-2 text-center sm:gap-4 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-0">
            {slots.map(({ slot, ready: slotReady, status }) => {
              const label = slotReady ? 'Ready' : status === 'jammed' ? 'Jammed' : 'Waiting';
              const symbol = slotReady ? '✓' : status === 'jammed' ? '×' : '…';

              return (
                <li key={slot}>
                  <span aria-hidden="true" className="mx-auto block h-3 w-1 bg-heist-ink" />
                  <div
                    className={`rounded-[1.25rem_1.25rem_0.65rem_0.65rem] border-[3px] border-heist-ink px-1 py-2 shadow-heist-button ${slotReady ? 'bg-[#f9e7bf] text-heist-ink' : 'bg-heist-panel'}`}
                  >
                    <span className="block font-heist-display text-2xl leading-none font-semibold">
                      <span className="sr-only">Terminal </span>{slot}{' '}
                      <span aria-hidden="true">{symbol}</span>
                    </span>
                    <span className="mt-1 block text-xs sm:text-sm">{label}</span>
                  </div>
                </li>
              );
            })}
          </ol>
        )}

        <div className="mt-6 lg:col-start-1 lg:row-start-2">
          {fallback && <p className="text-heist-yellow">Maintenance escapes are unranked.</p>}
          {!fallback && ready && <p>All three terminals ready.</p>}
          {(ready || fallback) && <p>The timer starts when you enter the vault.</p>}
          {!fallback && !ready && puzzle === 'unavailable' && (
            <p role="alert" className="text-heist-yellow">Some puzzles could not be loaded.</p>
          )}

          <PreparationMenu key={actionLabel} options={options} />
          {showJam && <p className="mt-3">Maintenance escapes are unranked.</p>}
        </div>
      </div>
    </main>
  );
}
