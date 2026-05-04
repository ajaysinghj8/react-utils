import { useRef, useEffect, useMemo } from 'react';
import type { RefObject } from 'react';
import type { IInviewEvent, IUseInviewOptions } from './types';
import {
	THRESHOLDS,
	buildRootMargin,
	getContainerRect,
	inViewParts,
	inViewPercentage,
	clippedStatus,
} from './utils';

/**
 * Tracks viewport visibility of a single DOM element.
 *
 * Attach the returned ref to any element. The callback receives a rich
 * IInviewEvent on every visibility change detected by IntersectionObserver.
 *
 * @example
 * const ref = useInview<HTMLDivElement>(event => {
 *   if (event.status) console.log('visible', event.inViewPercentage.vertical + '%');
 * }, { triggerOnInit: true, lazy: true });
 *
 * return <div ref={ref}>...</div>;
 */
export function useInview<T extends HTMLElement = HTMLElement>(
	callback: (event: IInviewEvent) => void,
	options: IUseInviewOptions = {},
): RefObject<T> {
	const ref = useRef<T>(null);
	const callbackRef = useRef(callback);
	callbackRef.current = callback;

	const {
		offset = 0,
		viewPortOffset = 0,
		scrollElement,
		lazy = false,
		tooLazy = false,
		triggerOnInit = false,
	} = options;

	// Store data in a ref so a change to `data` alone doesn't recreate the observer.
	const dataRef = useRef(options.data);
	dataRef.current = options.data;

	// Stringify arrays for stable primitive comparison — avoids observer recreation
	// when the caller passes an inline array with the same values.
	const rootMargin = useMemo(
		() => buildRootMargin(offset, viewPortOffset),
		// eslint-disable-next-line react-hooks/exhaustive-deps
		[JSON.stringify(offset), JSON.stringify(viewPortOffset)],
	);

	useEffect(() => {
		const el = ref.current;
		if (!el) return;

		const root = scrollElement ?? null;
		let isInitial = true;
		let prevStatus: boolean | null = null;

		const observer = new IntersectionObserver(entries => {
			for (const entry of entries) {
				if (isInitial) {
					isInitial = false;
					if (!triggerOnInit) continue;
				}

				const status = entry.isIntersecting;
				if (tooLazy && prevStatus === status) continue;
				if (lazy && !status) continue;
				prevStatus = status;

				const elementRect = el.getBoundingClientRect();
				const containerRect = getContainerRect(root);

				callbackRef.current({
					status,
					data: dataRef.current,
					...clippedStatus(elementRect, containerRect),
					parts: inViewParts(containerRect, elementRect),
					inViewPercentage: inViewPercentage(containerRect, elementRect),
				});
			}
		}, { root, rootMargin, threshold: THRESHOLDS });

		observer.observe(el);
		return () => observer.disconnect();
	}, [scrollElement, rootMargin, lazy, tooLazy, triggerOnInit]);

	return ref;
}
