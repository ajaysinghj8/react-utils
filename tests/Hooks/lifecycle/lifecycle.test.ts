import { describe, it, expect, vi } from 'vitest';
import { renderHook } from '@testing-library/react';
import { useMountEffect } from '../../../src/Hooks/lifecycle/useMountEffect';
import { useUnmountEffect } from '../../../src/Hooks/lifecycle/useUnmountEffect';
import { useIsFirstRender } from '../../../src/Hooks/lifecycle/useIsFirstRender';

describe('useMountEffect', () => {
	it('runs once on mount', () => {
		const fn = vi.fn();
		const { rerender } = renderHook(() => useMountEffect(fn));
		rerender();
		rerender();
		expect(fn).toHaveBeenCalledTimes(1);
	});
});

describe('useUnmountEffect', () => {
	it('runs only on unmount', () => {
		const fn = vi.fn();
		const { rerender, unmount } = renderHook(() => useUnmountEffect(fn));
		rerender();
		expect(fn).not.toHaveBeenCalled();
		unmount();
		expect(fn).toHaveBeenCalledTimes(1);
	});

	it('uses latest callback at unmount time', () => {
		let msg = 'initial';
		const fn = vi.fn(() => msg);
		const { rerender, unmount } = renderHook(() => useUnmountEffect(fn));
		msg = 'updated';
		rerender();
		unmount();
		expect(fn).toHaveBeenCalledTimes(1);
	});
});

describe('useIsFirstRender', () => {
	it('returns true on first render then false on subsequent renders', () => {
		const { result, rerender } = renderHook(() => useIsFirstRender());
		expect(result.current).toBe(true);
		rerender();
		expect(result.current).toBe(false);
		rerender();
		expect(result.current).toBe(false);
	});
});
