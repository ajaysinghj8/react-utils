import React, { useRef, useEffect, useCallback, useMemo } from 'react';
import { InviewContainerContext } from './InviewContainerContext';
import type { IInviewItemData, IInviewContainerEvent, IInviewBestMatchEvent, IInviewOffset } from './types';
import { THRESHOLDS, buildRootMargin, getContainerRect, distanceToCenter } from './utils';

export interface IInviewContainerProps {
	onInview: (event: IInviewContainerEvent | IInviewBestMatchEvent) => void;
	children: React.ReactNode;
	/** Use window as scroll root (true) or this container as root (false). Default: true */
	scrollWindow?: boolean;
	/** Emit only the single item closest to the container center. Default: false */
	bestMatch?: boolean;
	offset?: IInviewOffset;
	triggerOnInit?: boolean;
	className?: string;
	style?: React.CSSProperties;
}

interface IRegisteredItem {
	el: HTMLElement;
	data?: unknown;
}

/**
 * Tracks visibility of multiple InviewItem children within a scrollable container.
 *
 * Emits `IInviewContainerEvent` (all visible items + scroll direction) by default,
 * or `IInviewBestMatchEvent` (single item closest to center) when `bestMatch` is true.
 *
 * @example
 * <InviewContainer onInview={e => setActiveItems(e.inview)} scrollWindow={false}>
 *   {items.map(item => (
 *     <InviewItem key={item.id} id={item.id} data={item}>
 *       <Card item={item} />
 *     </InviewItem>
 *   ))}
 * </InviewContainer>
 */
const InviewContainer: React.FC<IInviewContainerProps> = ({
	onInview,
	children,
	scrollWindow = true,
	bestMatch = false,
	offset = 0,
	triggerOnInit = false,
	className,
	style,
}) => {
	const containerRef = useRef<HTMLDivElement>(null);
	const onInviewRef = useRef(onInview);
	onInviewRef.current = onInview;

	// Registry of all currently mounted InviewItem elements.
	const itemsRef = useRef<Map<unknown, IRegisteredItem>>(new Map());
	// Items currently intersecting the container.
	const visibleRef = useRef<Map<unknown, IInviewItemData>>(new Map());
	// Active IntersectionObserver — kept in ref so registerItem can call observe() on it.
	const observerRef = useRef<IntersectionObserver | null>(null);
	const prevScrollRef = useRef(0);

	const emit = useCallback(() => {
		const currentScroll = scrollWindow
			? window.scrollY
			: (containerRef.current?.scrollTop ?? 0);
		const direction: 'up' | 'down' = currentScroll >= prevScrollRef.current ? 'down' : 'up';
		prevScrollRef.current = currentScroll;

		if (bestMatch) {
			const root = scrollWindow ? null : containerRef.current;
			const containerRect = getContainerRect(root);

			let minDist = Infinity;
			let best: IInviewItemData | null = null;

			for (const [id, { el, data }] of itemsRef.current.entries()) {
				if (!visibleRef.current.has(id)) continue;
				const d = distanceToCenter(containerRect, el.getBoundingClientRect());
				if (d < minDist) {
					minDist = d;
					best = { id, data };
				}
			}

			if (best) onInviewRef.current({ ...best, direction } as IInviewBestMatchEvent);
		} else {
			onInviewRef.current({
				inview: [...visibleRef.current.values()],
				direction,
			} as IInviewContainerEvent);
		}
	}, [scrollWindow, bestMatch]);

	// registerItem is called by InviewItem children on mount.
	// Items register before the parent's useEffect runs on initial mount,
	// so the observer effect always starts by observing the full initial item set.
	const registerItem = useCallback((id: unknown, el: HTMLElement, data?: unknown) => {
		itemsRef.current.set(id, { el, data });
		observerRef.current?.observe(el);

		return () => {
			itemsRef.current.delete(id);
			visibleRef.current.delete(id);
			observerRef.current?.unobserve(el);
		};
	}, []);

	const contextValue = useMemo(() => ({ registerItem }), [registerItem]);

	const rootMargin = useMemo(
		() => buildRootMargin(offset, 0),
		// eslint-disable-next-line react-hooks/exhaustive-deps
		[JSON.stringify(offset)],
	);

	useEffect(() => {
		const root = scrollWindow ? null : containerRef.current;
		let isInitial = true;

		const observer = new IntersectionObserver(entries => {
			if (isInitial) {
				isInitial = false;
				if (!triggerOnInit) return;
			}

			for (const entry of entries) {
				// Find which registered item owns this DOM element.
				let foundId: unknown;
				for (const [id, { el }] of itemsRef.current.entries()) {
					if (el === entry.target) { foundId = id; break; }
				}
				if (foundId === undefined) continue;

				const item = itemsRef.current.get(foundId)!;
				if (entry.isIntersecting) {
					visibleRef.current.set(foundId, { id: foundId, data: item.data });
				} else {
					visibleRef.current.delete(foundId);
				}
			}

			emit();
		}, { root, rootMargin, threshold: THRESHOLDS });

		observerRef.current = observer;

		// Observe all items that registered before this effect ran.
		for (const { el } of itemsRef.current.values()) observer.observe(el);

		return () => {
			observer.disconnect();
			observerRef.current = null;
		};
	}, [scrollWindow, rootMargin, triggerOnInit, emit]);

	return (
		<InviewContainerContext.Provider value={contextValue}>
			<div ref={containerRef} className={className} style={style}>
				{children}
			</div>
		</InviewContainerContext.Provider>
	);
};

export default React.memo(InviewContainer);
