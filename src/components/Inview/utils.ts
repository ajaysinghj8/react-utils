import type { IInviewOffset, IInviewParts, IInviewPercentage } from './types';

// 11 thresholds give intersection callbacks at every 10% visibility step.
export const THRESHOLDS = Array.from({ length: 11 }, (_, i) => i / 10);

// ─── Offset resolver ──────────────────────────────────────────────────────────

function normalizeOffset(offset: IInviewOffset): Array<number | string> {
	const arr = (Array.isArray(offset) ? offset : [offset]) as Array<number | string>;
	switch (arr.length) {
		case 1: return [arr[0], arr[0], arr[0], arr[0]];
		case 2: return [arr[0], arr[1], arr[0], arr[1]];
		case 3: return [arr[0], arr[1], arr[2], arr[1]];
		default: return arr.slice(0, 4);
	}
}

function addValues(a: number | string, b: number | string): string {
	const aIsPercent = typeof a === 'string' && a.endsWith('%');
	const bIsPercent = typeof b === 'string' && b.endsWith('%');
	if (aIsPercent && bIsPercent) return `${parseFloat(a) + parseFloat(b)}%`;
	const aPx = typeof a === 'number' ? a : parseFloat(a);
	const bPx = typeof b === 'number' ? b : parseFloat(b);
	return `${aPx + bPx}px`;
}

/** Combines two CSS-margin-like offsets into an IntersectionObserver rootMargin string. */
export function buildRootMargin(offset: IInviewOffset, viewPortOffset: IInviewOffset): string {
	const a = normalizeOffset(offset);
	const b = normalizeOffset(viewPortOffset);
	return a.map((v, i) => addValues(v, b[i])).join(' ');
}

// ─── Position resolver ────────────────────────────────────────────────────────

export function getContainerRect(root: HTMLElement | null): DOMRect {
	if (!root) return new DOMRect(0, 0, window.innerWidth, window.innerHeight);
	return root.getBoundingClientRect();
}

export function inViewParts(containerRect: DOMRect, elementRect: DOMRect): IInviewParts {
	return {
		top: elementRect.top >= containerRect.top,
		right: elementRect.right <= containerRect.right,
		bottom: elementRect.bottom <= containerRect.bottom,
		left: elementRect.left >= containerRect.left,
	};
}

export function inViewPercentage(containerRect: DOMRect, elementRect: DOMRect): IInviewPercentage {
	const visH = Math.min(elementRect.bottom, containerRect.bottom) - Math.max(elementRect.top, containerRect.top);
	const visW = Math.min(elementRect.right, containerRect.right) - Math.max(elementRect.left, containerRect.left);
	return {
		vertical: Math.max(0, Math.min(100, elementRect.height ? (visH / elementRect.height) * 100 : 0)),
		horizontal: Math.max(0, Math.min(100, elementRect.width ? (visW / elementRect.width) * 100 : 0)),
	};
}

export function clippedStatus(elementRect: DOMRect, containerRect: DOMRect): { isClipped: boolean; isOutsideView: boolean } {
	const isOutsideView =
		elementRect.bottom < containerRect.top ||
		elementRect.top > containerRect.bottom ||
		elementRect.right < containerRect.left ||
		elementRect.left > containerRect.right;
	const isClipped = !isOutsideView && (
		elementRect.top < containerRect.top ||
		elementRect.right > containerRect.right ||
		elementRect.bottom > containerRect.bottom ||
		elementRect.left < containerRect.left
	);
	return { isClipped, isOutsideView };
}

export function distanceToCenter(containerRect: DOMRect, elementRect: DOMRect): number {
	const cx = containerRect.left + containerRect.width / 2;
	const cy = containerRect.top + containerRect.height / 2;
	const ex = elementRect.left + elementRect.width / 2;
	const ey = elementRect.top + elementRect.height / 2;
	return Math.sqrt((cx - ex) ** 2 + (cy - ey) ** 2);
}
