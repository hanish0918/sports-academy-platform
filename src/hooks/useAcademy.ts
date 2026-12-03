"use client";

import { useEffect, useState, useSyncExternalStore } from 'react';
import { store, type AcademyState } from '@/lib/store';
import { ANCHOR_ISO, localISO } from '@/lib/academy';

/** Live central store. SSR/hydration use a fixed-date seed; the real state takes over after hydration. */
export function useAcademy(): AcademyState {
  return useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot);
}

/** Today's date (YYYY-MM-DD). Fixed anchor during SSR/hydration, real local date after mount. */
export function useToday(): string {
  const [today, setToday] = useState(ANCHOR_ISO);
  useEffect(() => setToday(localISO(new Date())), []);
  return today;
}
