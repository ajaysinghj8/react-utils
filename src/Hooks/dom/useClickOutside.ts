import { useEffect, useRef, type RefObject } from 'react';

/** Returns a ref; fires callback on any click/touch that originates outside the ref'd element. */
export function useClickOutside<T extends HTMLElement>(
	callback: (event: MouseEvent | TouchEvent) => void,
): RefObject<T> {
	const ref = useRef<T>(null);
	const callbackRef = useRef(callback);
	callbackRef.current = callback;

	useEffect(() => {
		const handler = (e: MouseEvent | TouchEvent) => {
			if (ref.current && !ref.current.contains(e.target as Node)) {
				callbackRef.current(e);
			}
		};
		document.addEventListener('mousedown', handler);
		document.addEventListener('touchstart', handler);
		return () => {
			document.removeEventListener('mousedown', handler);
			document.removeEventListener('touchstart', handler);
		};
	}, []);

	return ref;
}
