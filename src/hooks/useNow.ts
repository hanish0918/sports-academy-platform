"use client";

import { useState, useEffect } from 'react';

/**
 * Hook to retrieve current time on the client after hydration (Constraint 5).
 * Returns null during SSR / pre-hydration so static export never bakes in build-time timestamps.
 */
export function useNow(): Date | null {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
  }, []);

  return now;
}

