'use client';

import { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';

export function ResultReturn() {
  const router = useRouter();
  const button = useRef<HTMLButtonElement>(null);
  const pointer = useRef('');

  useEffect(() => {
    button.current?.focus({ preventScroll: true });
  }, []);

  return (
    <button
      ref={button}
      type="button"
      onPointerDown={(event) => {
        pointer.current = event.pointerType;
        if (event.pointerType === 'mouse') event.preventDefault();
      }}
      onKeyDown={(event) => {
        if (event.key === 'ArrowUp' || event.key === 'ArrowDown') event.preventDefault();
      }}
      onClick={(event) => {
        if (event.detail === 0 || pointer.current === 'touch' || pointer.current === 'pen') {
          router.push('/lobby');
        }
      }}
      className="mt-6 inline-flex min-h-12 cursor-default items-center gap-3 rounded-sm font-heist-display text-[clamp(1.5rem,3vw,3rem)] font-semibold text-heist-yellow focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-heist-yellow"
    >
      <span aria-hidden="true">▶</span> Back to lobby
    </button>
  );
}
