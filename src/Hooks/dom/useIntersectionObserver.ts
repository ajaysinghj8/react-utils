import { useEffect, useRef, useState, type RefObject } from 'react';

/** Returns [ref, entry]. Attaches an IntersectionObserver to the ref'd element. */
export function useIntersectionObserver<T extends HTMLElement>(
	options?: IntersectionObserverInit,
): [RefObject<T>, IntersectionObserverEntry | null] {
	const ref = useRef<T>(null);
	const [entry, setEntry] = useState<IntersectionObserverEntry | null>(null);

	useEffect(() => {
		const el = ref.current;
		if (!el) return;
		const observer = new IntersectionObserver(([e]) => setEntry(e ?? null), options);
		observer.observe(el);
		return () => observer.disconnect();
	// options object identity is caller's responsibility
	// eslint-disable-next-line react-hooks/exhaustive-deps
	// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	return [ref, entry];
}
