// The demo clock. Screens read "now" from here and pass it to the API as `at`, so the demo can jump from
// launch day to today to the (hypothetical) day Online arrives, and the whole app follows.
import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import { api } from '@/api/client';
import type { DemoMoment } from '@/api/types';

export const MOMENTS = api.get<DemoMoment[]>('/clock');
const TODAY = MOMENTS.find((m) => m.id === 'today')!;

interface Clock { now: string; moment: DemoMoment; setNow: (iso: string) => void }
const Ctx = createContext<Clock>({ now: TODAY.at, moment: TODAY, setNow: () => {} });

export function ClockProvider({ children }: { children: ReactNode }) {
  const [now, setNow] = useState(TODAY.at);
  const value = useMemo(() => ({ now, setNow, moment: MOMENTS.find((m) => m.at === now) ?? TODAY }), [now]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
export const useClock = () => useContext(Ctx);
