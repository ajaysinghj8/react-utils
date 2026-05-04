import { useEffect, useRef } from 'react';

/** Runs effect only on unmount. Captures latest callback via ref so it always closes over current values. */
export function useUnmountEffect(effect: () => void): void {
	const effectRef = useRef(effect);
	effectRef.current = effect;
	// eslint-disable-next-line react-hooks/exhaustive-deps
	useEffect(() => () => effectRef.current(), []);
}
