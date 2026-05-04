import { useEffect, type EffectCallback } from 'react';

/** Runs effect only on mount. Communicates intent more clearly than useEffect(fn, []). */
// eslint-disable-next-line react-hooks/exhaustive-deps
export const useMountEffect = (effect: EffectCallback): void => useEffect(effect, []);
