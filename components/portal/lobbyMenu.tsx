'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';

const items = [
  { label: 'Start heist', post: '/api/heists/prepare' },
  { label: 'Leaderboard', href: '/lobby?view=leaderboard' },
  { label: 'Recent heists', href: '/lobby?view=recent-heists' },
  { label: 'How to play', href: '/how-to-play' },
  { label: 'Sign out', post: '/api/auth/logout' },
] as const;

export function LobbyMenu() {
  const router = useRouter();
  const buttons = useRef<Array<HTMLButtonElement | null>>([]);
  const pointerType = useRef('');
  const [selected, setSelected] = useState(0);

  useEffect(() => {
    if (!window.location.hash && document.activeElement === document.body) {
      buttons.current[0]?.focus({ preventScroll: true });
    }
  }, []);

  return (
    <form
      method="post"
      aria-label="Lobby menu"
      className="flex flex-col items-start gap-1 px-[3vw] pb-4 font-heist-display text-[clamp(1.5rem,3vw,3.25rem)] font-semibold"
      onKeyDown={(event) => {
        pointerType.current = '';
        const index = buttons.current.indexOf(document.activeElement as HTMLButtonElement);
        if (index < 0 || event.altKey || event.ctrlKey || event.metaKey) return;

        const step = event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0;
        if (step) {
          event.preventDefault();
          buttons.current[(index + step + items.length) % items.length]?.focus();
        }
      }}
    >
      {items.map((item, index) => {
        const active = selected === index;
        const placement = index === 3
          ? 'lg:absolute lg:top-[11svh] lg:right-[3vw] lg:text-2xl'
          : index === 4
            ? 'lg:absolute lg:top-[calc(11svh+2.75rem)] lg:right-[3vw] lg:text-2xl'
            : '';

        return (
          <button
            key={item.label}
            ref={(element) => { buttons.current[index] = element; }}
            type={'post' in item ? 'submit' : 'button'}
            formAction={'post' in item ? item.post : undefined}
            className={`flex min-h-11 cursor-default items-center rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 ${active ? 'text-heist-yellow' : ''} ${placement}`}
            onFocus={() => setSelected(index)}
            onPointerDown={(event) => {
              pointerType.current = event.pointerType;
              if (event.pointerType === 'mouse') event.preventDefault();
            }}
            onClick={(event) => {
              if (event.detail > 0 && pointerType.current !== 'touch' && pointerType.current !== 'pen') {
                event.preventDefault();
                return;
              }
              if ('href' in item) {
                router.push(item.href);
              }
            }}
          >
            <span aria-hidden="true" className={`w-[1em] text-left ${active ? '' : 'invisible'}`}>▶</span>
            {item.label}
          </button>
        );
      })}
      <p className="mt-2 pl-1 font-heist-body text-sm pointer-coarse:hidden">
        ↑ ↓ Select · Enter to choose
      </p>
    </form>
  );
}
