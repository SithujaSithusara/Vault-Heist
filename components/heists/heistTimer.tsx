'use client';

import { useEffect, useState } from 'react';
import { useFormStatus } from 'react-dom';
import { Button } from '@/components/ui/button';

type HeistTimerProps = {
  initialElapsedMs: number;
  penaltySeconds: number;
  alarmRemainingMs: number;
};

function formatElapsed(elapsedMs: number) {
  const totalSeconds = Math.floor(elapsedMs / 1000);
  const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, '0');
  const seconds = String(totalSeconds % 60).padStart(2, '0');

  return `${minutes}:${seconds}`;
}

function useElapsedSinceMount() {
  const [elapsedMs, setElapsedMs] = useState(0);

  useEffect(() => {
    const mountedAt = performance.now();

    function updateTimer() {
      setElapsedMs(performance.now() - mountedAt);
    }

    const interval = window.setInterval(updateTimer, 250);
    document.addEventListener('visibilitychange', updateTimer);

    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', updateTimer);
    };
  }, []);

  return elapsedMs;
}

export function HeistTimer({ initialElapsedMs, penaltySeconds, alarmRemainingMs }: HeistTimerProps) {
  const elapsedSinceMount = useElapsedSinceMount();
  const elapsedMs = initialElapsedMs + elapsedSinceMount;
  const alarmSeconds = Math.max(0, Math.ceil((alarmRemainingMs - elapsedSinceMount) / 1000));

  return (
    <div className="flex flex-wrap items-baseline gap-x-3">
      <p className="sr-only">Elapsed time</p>
      <p className="font-heist-mono text-xl lg:text-3xl font-medium text-heist-yellow tabular-nums">
        {formatElapsed(elapsedMs)}
      </p>
      {penaltySeconds > 0 && <p className="text-sm text-heist-yellow">Penalty +{penaltySeconds}s</p>}
      {alarmSeconds > 0 && (
        <p className="mt-2 font-bold text-heist-red">Alarm active · {alarmSeconds}s</p>
      )}
    </div>
  );
}
export function CheckDigitButton() {
  const { pending } = useFormStatus();

  return (
    <Button type="submit" disabled={pending} className="min-h-11 cursor-default justify-start rounded-sm border-0 bg-transparent px-1 font-heist-display text-lg font-semibold text-[#f9e7bf] hover:bg-transparent focus-visible:text-heist-yellow focus-visible:ring-heist-yellow focus-visible:before:content-['▶']">
      {pending ? 'Checking…' : 'Check digit'}
    </Button>
  );
}

export function ReplacementButton({ initialCooldownMs, label }: { initialCooldownMs: number; label: string }) {
  const { pending } = useFormStatus();
  const elapsedMs = useElapsedSinceMount();
  const seconds = Math.max(0, Math.ceil((initialCooldownMs - elapsedMs) / 1000));

  return (
    <div>
      {seconds > 0 && <p className="mb-3 text-heist-yellow">Terminal cooling down · {seconds}s</p>}
      <Button type="submit" variant="ghost" disabled={pending || seconds > 0} className="min-h-11 cursor-default justify-start rounded-sm border-0 bg-transparent px-1 font-heist-display text-lg font-semibold text-[#f9e7bf] hover:bg-transparent focus-visible:text-heist-yellow focus-visible:ring-heist-yellow focus-visible:before:content-['▶']">
        {pending ? 'Loading puzzle…' : label}
      </Button>
    </div>
  );
}
