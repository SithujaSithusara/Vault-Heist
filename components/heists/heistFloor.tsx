'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useEffectEvent, useRef, useState, type ReactNode } from 'react';
import { useHeistSession } from '@/components/heists/heistSession';
import { height, terminals, width } from '@/src/game/floor';
import { HeistEventSync } from '@/components/heists/heistEventSync';
import { loadArt, renderRun } from '@/src/game/render';
import {actionFor, advanceRun, createRun, distance, interact, movementKeys, visibilityFor, type Run} from '@/src/game/run';

const desktop = '(min-width: 760px) and (pointer: fine)';
const stationary = { x: 0, y: 0 };

const prompts = {
  'open-vault': 'Open vault',
  'locked-vault': 'Check vault access',
  collect: 'Collect fruit',
  extract: 'Extract',
  'empty-exit': 'Check exit',
};

function nearbyTerminal(run: Run) {
  return terminals.find((terminal) => distance(run.player, terminal) <= 36)?.slot ?? null;
}

function readFloor(run: Run) {
  return {
    visibility: visibilityFor(run),
    terminal: nearbyTerminal(run),
    action: actionFor(run),
    guard: Math.round(run.guardDetection * 100),
    camera: Math.round(run.cameraDetection * 100),
    alarm: run.elapsed < run.alarmUntil,
    outcome: run.outcome,
    hasFruit: run.hasFruit,
    vaultOpen: run.vaultOpen,
    message: run.messageUntil > run.elapsed ? run.message : '',
  };
}

type HeistFloorProps = {
  runId: string;
  timer: ReactNode;
  abandonControl: ReactNode;
  playPath: string;
  selectedSlot: number;
  solvedSlots: number[];
  fallback: boolean;
  startedAtMs: number;
  puzzleAlarmUntilMs: number | null;
  children: ReactNode;
};

export function HeistFloor({
  runId, timer, abandonControl, playPath, selectedSlot, solvedSlots, fallback, startedAtMs, puzzleAlarmUntilMs, children,
}: HeistFloorProps) {
  const router = useRouter();
  const canvas = useRef<HTMLCanvasElement>(null);
  const pointer = useRef('');
  const dialog = useRef<HTMLDialogElement>(null);
  const run = useRef<Run | null>(null);
  const keys = useRef(new Set<string>());
  const [display, setDisplay] = useState(() => readFloor(createRun()));
  const { simulationRef, terminal: openTerminal, setTerminal: setOpenTerminal } = useHeistSession();
  const terminal = openTerminal?.runId === runId ? openTerminal.slot : null;
  const setTerminal = useCallback((slot: number | null) => {
    setOpenTerminal(slot === null ? null : { runId, slot });
  }, [runId, setOpenTerminal]);

  function openNearbyObjective() {
    const current = run.current;
    if (!current || current.outcome || !matchMedia(desktop).matches || terminal !== null) return;

    const slot = nearbyTerminal(current);
    if (slot === null || fallback) {
      interact(current);
      return;
    }

    keys.current.clear();
    setTerminal(slot);
    if (slot !== selectedSlot) router.replace(playPath + '&terminal=' + slot, { scroll: false });
  }

  const onInteract = useEffectEvent(openNearbyObjective);
  const syncServerState = useEffectEvent((current: Run, now: number) => {
    if (fallback) current.vaultOpen = false;
    current.maintenanceOpen = fallback;
    current.codeReady = solvedSlots.length === terminals.length;

    const puzzleAlarm = Math.max(0, ((puzzleAlarmUntilMs ?? 0) - now) / 1000);
    if (puzzleAlarm > 0) current.alarmUntil = Math.max(current.alarmUntil, current.elapsed + puzzleAlarm);
    return solvedSlots;
  });

  useEffect(() => {
    const surface = canvas.current;
    const context = surface?.getContext('2d');
    if (!surface || !context) return;

    const media = matchMedia(desktop);
    if (media.matches && document.activeElement === document.body) surface.focus({ preventScroll: true });
    const art = loadArt();
    if (!simulationRef.current || simulationRef.current.runId !== runId) {
      simulationRef.current = {
        runId,
        run: createRun(),
        lastTick: startedAtMs,
      };
    }

    const saved = simulationRef.current;
    const current = saved.run;
    run.current = current;
    let lastTick = Date.now();
    let frame = 0;
    let lastDisplay = '';
    advanceRun(current, Math.max(0, (lastTick - saved.lastTick) / 1000), stationary);
    saved.lastTick = lastTick;

    function clearInput() {
      keys.current.clear();
    }

    function closeOnBlur() {
      clearInput();
      setTerminal(null);
    }

    function draw() {
      const now = Math.max(Date.now(), lastTick);
      const seconds = (now - lastTick) / 1000;
      let x = 0;
      let y = 0;
      if (seconds < 0.25 && !document.hidden && media.matches && document.activeElement === surface) {
        for (const key of keys.current) {
          x += movementKeys[key].x;
          y += movementKeys[key].y;
        }
      }

      const solved = syncServerState(current, lastTick);
      advanceRun(current, seconds, { x: Math.sign(x), y: Math.sign(y) });
      lastTick = now;
      saved.lastTick = now;

      const next = readFloor(current);
      const signature = JSON.stringify(next);
      if (signature !== lastDisplay) {
        lastDisplay = signature;
        setDisplay(next);
        if (next.outcome) setTerminal(null);
      }

      if (!document.hidden && media.matches) renderRun(context!, current, art, solved);
      frame = requestAnimationFrame(draw);
    }

    function keyDown(event: KeyboardEvent) {
      if (!media.matches || current.outcome || event.altKey || event.ctrlKey || event.metaKey) return;
      const key = event.key.toLowerCase();
      if (Object.hasOwn(movementKeys, key)) {
        event.preventDefault();
        keys.current.add(key);
      } else if (key === 'e' && !event.repeat) {
        onInteract();
      }
    }

    function keyUp(event: KeyboardEvent) {
      keys.current.delete(event.key.toLowerCase());
    }

    surface.addEventListener('keydown', keyDown);
    surface.addEventListener('blur', clearInput);
    window.addEventListener('keyup', keyUp);
    window.addEventListener('blur', closeOnBlur);
    document.addEventListener('visibilitychange', closeOnBlur);
    media.addEventListener('change', closeOnBlur);
    frame = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(frame);
      surface.removeEventListener('keydown', keyDown);
      surface.removeEventListener('blur', clearInput);
      window.removeEventListener('keyup', keyUp);
      window.removeEventListener('blur', closeOnBlur);
      document.removeEventListener('visibilitychange', closeOnBlur);
      media.removeEventListener('change', closeOnBlur);
    };
  }, [runId, simulationRef, startedAtMs, setTerminal]);

  useEffect(() => {
    const panel = dialog.current;
    if (!panel) return;
    if (terminal !== null && !fallback && !display.outcome) {
      if (!panel.open) panel.showModal();
      panel.querySelector<HTMLInputElement>('input[name="digit"]')?.focus({ preventScroll: true });
    } else if (panel.open) {
      panel.close();
      if (document.hasFocus()) canvas.current?.focus({ preventScroll: true });
    }
  }, [terminal, selectedSlot, fallback, display.outcome]);

  const objective = display.hasFruit ? 'Return to the exit'
    : display.vaultOpen ? 'Collect the fruit'
    : fallback ? 'Use the south maintenance gate'
    : solvedSlots.length === terminals.length ? 'Open the vault' : 'Solve the three terminals';
  const prompt = display.terminal !== null && !fallback ? 'Use Terminal ' + display.terminal
    : display.action ? prompts[display.action] : null;

  return (
    <>
      <HeistEventSync
        key={runId}
        runId={runId}
        vaultOpen={display.vaultOpen}
        hasFruit={display.hasFruit}
        fallback={fallback}
        outcome={display.outcome}
      />
      <p className="mt-5 min-[760px]:pointer-fine:hidden">Play on a desktop with a keyboard.</p>
      <div className={terminal !== null && !fallback && !display.outcome
        ? 'fixed inset-y-0 left-2 hidden w-[60vw] flex-col justify-center overflow-y-auto min-[760px]:pointer-fine:flex'
        : 'hidden min-[760px]:pointer-fine:block'}>
        <header className="flex min-h-12 flex-wrap items-center justify-between gap-x-4 gap-y-1 font-heist-display text-lg font-semibold lg:text-2xl">
          {timer}
          <p>{fallback ? 'Maintenance' : `Terminals ${solvedSlots.length}/${terminals.length}`}</p>
          <p><span aria-hidden="true" className="text-heist-yellow">▶ </span>{objective}</p>
        </header>
        <canvas
          ref={canvas}
          width={width}
          height={height}
          tabIndex={0}
          aria-label="The Banana Reserve game floor"
          aria-describedby="heist-controls"
          className="block h-auto w-full rounded-xl border-2 border-heist-edge bg-heist-bg focus-visible:outline-2 focus-visible:outline-heist-mint"
        />
        <div className="mt-3 flex min-h-10 flex-wrap items-center gap-x-5 gap-y-2 text-sm">
          <p id="heist-controls">WASD / arrows · Move　 E · Interact</p>
          <strong className={display.alarm ? 'text-heist-yellow' : 'text-heist-cream'}>{display.alarm ? 'Alarm active' : display.visibility === 'exposed' ? 'Exposed' : display.visibility === 'vent' ? 'Hidden in vent' : 'Hidden in shadow'}</strong>
          <label>Guard <progress className="w-16 accent-heist-red" value={display.guard} max={100} /></label>
          <label>Camera <progress className="w-16 accent-heist-yellow" value={display.camera} max={100} /></label>
          {prompt && !display.outcome && (
            <span className="font-bold text-heist-yellow"><kbd>E</kbd> · {prompt}</span>
          )}
        </div>
        {display.message && <p role="status" className="mt-2 text-heist-yellow">{display.message}</p>}
        {display.outcome && (
          <p role="status" className="mt-3 rounded-lg border border-heist-edge px-3 py-2 font-bold">
            {display.outcome === 'captured' ? 'The guard caught you.' : 'You escaped with the fruit.'}
          </p>
        )}
      </div>
      <dialog
        ref={dialog}
        aria-label={terminal ? 'Terminal ' + terminal : 'Terminal puzzle'}
        onCancel={(event) => { event.preventDefault(); setTerminal(null); }}
        onPointerDownCapture={(event) => {
          pointer.current = event.pointerType;
          if (event.pointerType === 'mouse' && (event.target as Element).closest('button')) event.preventDefault();
        }}
        onClickCapture={(event) => {
          if (event.detail > 0 && pointer.current === 'mouse' && (event.target as Element).closest('button')) {
            event.preventDefault();
            event.stopPropagation();
          }
        }}
        onKeyDown={(event) => {
          if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
          const step = event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0;
          if (!step) return;
          const controls = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('input:not(:disabled), button:not(:disabled)'));
          const index = controls.indexOf(document.activeElement as HTMLElement);
          if (index < 0) return;
          event.preventDefault();
          controls[(index + step + controls.length) % controls.length].focus();
        }}
        className="fixed inset-y-0 right-2 left-auto my-auto max-h-[92svh] w-[37vw] max-w-[42rem] overflow-y-auto rounded-[1.6rem] border-[3px] border-heist-ink bg-[#405668] p-5 font-heist-body font-bold text-[#f9e7bf] shadow-[inset_0_0_0_5px_#587383] backdrop:bg-transparent lg:p-8"
      >
        {terminal !== null && terminal === selectedSlot ? children : <p role="status">Loading terminal…</p>}
        <button
          type="button"
          onClick={() => setTerminal(null)}
          className="mt-3 inline-flex min-h-11 cursor-default items-center gap-2 rounded-sm px-1 focus-visible:text-heist-yellow focus-visible:outline-2 focus-visible:outline-heist-yellow focus-visible:before:content-['▶']"
        >
          <kbd>Esc</kbd> Close
        </button>
      </dialog>
      {!display.outcome && abandonControl}
    </>
  );
}
