import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { useThrottle } from '../../../src/Hooks/async/useThrottle';

describe('useThrottle', () => {
	beforeEach(() => { vi.useFakeTimers(); });
	afterEach(() => { vi.useRealTimers(); });

	it('returns the initial value immediately', () => {
		const { result } = renderHook(() => useThrottle('a', 300));
		expect(result.current).toBe('a');
	});

	it('updates immediately on first change (leading edge)', () => {
		const { result, rerender } = renderHook(({ val }) => useThrottle(val, 300), {
			initialProps: { val: 'a' },
		});
		rerender({ val: 'b' });
		act(() => vi.advanceTimersByTime(0));
		expect(result.current).toBe('b');
	});

	it('holds subsequent updates within the interval', () => {
		const { result, rerender } = renderHook(({ val }) => useThrottle(val, 300), {
			initialProps: { val: 'a' },
		});
		rerender({ val: 'b' });
		act(() => vi.advanceTimersByTime(0));
		rerender({ val: 'c' });
		act(() => vi.advanceTimersByTime(100));
		expect(result.current).toBe('b');
	});

	it('emits trailing update after interval', () => {
		const { result, rerender } = renderHook(({ val }) => useThrottle(val, 300), {
			initialProps: { val: 'a' },
		});
		rerender({ val: 'b' });
		act(() => vi.advanceTimersByTime(0));
		rerender({ val: 'c' });
		act(() => vi.advanceTimersByTime(300));
		expect(result.current).toBe('c');
	});
});
