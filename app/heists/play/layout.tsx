import type { ReactNode } from 'react';
import { HeistSessionProvider } from '@/components/heists/heistSession';

export default function PlayLayout({ children }: { children: ReactNode }) {
  return <HeistSessionProvider>{children}</HeistSessionProvider>;
}
