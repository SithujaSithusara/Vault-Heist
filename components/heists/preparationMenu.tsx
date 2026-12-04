'use client';

import { useEffect, useRef, useState } from 'react';

type PreparationMenuProps = {
  options: Array<{ label: string; action: () => Promise<void> }>;
};

export function PreparationMenu({ options }: PreparationMenuProps) {
  const buttons = useRef<Array<HTMLButtonElement | null>>([]);
  const pointerType = useRef('');
  const [selected, setSelected] = useState(0);

  useEffect(() => {
    buttons.current[0]?.focus({ preventScroll: true });
  }, []);

  return (
    <form
      action={options[0].action}
      aria-label="Preparation menu"
      className="mt-4 flex flex-col items-start"
      onKeyDown={(event) => {
        pointerType.current = '';
        if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;

        const step = event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0;
        if (!step) return;

        event.preventDefault();
        const next = (selected + step + options.length) % options.length;
        buttons.current[next]?.focus();
      }}
    >
      {options.map(({ label, action }, index) => (
        <button
          key={label}
          ref={(element) => { buttons.current[index] = element; }}
          type="submit"
          formAction={action}
          className={`flex min-h-11 max-w-full cursor-default items-center gap-2 rounded-sm py-2 text-left font-heist-display text-[clamp(1.25rem,2.5vw,2.75rem)] font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-heist-yellow ${selected === index ? 'text-heist-yellow' : ''}`}
          onFocus={() => setSelected(index)}
          onPointerDown={(event) => {
            pointerType.current = event.pointerType;
            if (event.pointerType === 'mouse') event.preventDefault();
          }}
          onClick={(event) => {
            if (event.detail > 0 && pointerType.current !== 'touch' && pointerType.current !== 'pen') {
              event.preventDefault();
            }
          }}
        >
          <span aria-hidden="true" className={selected === index ? '' : 'invisible'}>▶</span>
          {label}
        </button>
      ))}
      <p className="mt-2 text-sm pointer-coarse:hidden">↑ ↓ Select · Enter to choose</p>
    </form>
  );
}
