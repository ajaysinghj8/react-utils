import { useRef } from 'react';

/** Returns true on the first render only. Never triggers a re-render itself. */
export function useIsFirstRender(): boolean {
	const isFirst = useRef(true);
	if (isFirst.current) {
		isFirst.current = false;
		return true;
	}
	return false;
}
