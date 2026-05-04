import { useEffect, useRef, useState } from 'react';

/** Returns a throttled copy of value — updates at most once per interval ms (leading edge). */
export function useThrottle<T>(value: T, interval: number): T {
	const [throttled, setThrottled] = useState<T>(value);
	// -Infinity so the very first value change always fires immediately
	const lastUpdated = useRef<number>(Number.NEGATIVE_INFINITY);
	const isFirstRun = useRef(true);

	useEffect(() => {
		if (isFirstRun.current) {
			isFirstRun.current = false;
			// Initial value was already set via useState — keep lastUpdated at -Infinity
			return;
		}
		const now = Date.now();
		const remaining = interval - (now - lastUpdated.current);

		if (remaining <= 0) {
			lastUpdated.current = now;
			setThrottled(value);
		} else {
			const id = setTimeout(() => {
				lastUpdated.current = Date.now();
				setThrottled(value);
			}, remaining);
			return () => clearTimeout(id);
		}
	}, [value, interval]); // eslint-disable-line react-hooks/exhaustive-deps

	return throttled;
}
