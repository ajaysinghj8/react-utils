import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { useDebounce } from '../../../src/Hooks/async/useDebounce';

describe('useDebounce', () => {
	beforeEach(() => { vi.useFakeTimers(); });
	afterEach(() => { vi.useRealTimers(); });

	it('returns initial value immediately', () => {
		const { result } = renderHook(() => useDebounce('hello', 300));
		expect(result.current).toBe('hello');
	});

	it('does not update before delay elapses', () => {
		const { result, rerender } = renderHook(({ val }) => useDebounce(val, 300), {
			initialProps: { val: 'a' },
		});
		rerender({ val: 'b' });
		act(() => vi.advanceTimersByTime(200));
		expect(result.current).toBe('a');
	});

	it('updates after delay elapses', () => {
		const { result, rerender } = renderHook(({ val }) => useDebounce(val, 300), {
			initialProps: { val: 'a' },
		});
		rerender({ val: 'b' });
		act(() => vi.advanceTimersByTime(300));
		expect(result.current).toBe('b');
	});

	it('resets timer on rapid changes', () => {
		const { result, rerender } = renderHook(({ val }) => useDebounce(val, 300), {
			initialProps: { val: 'a' },
		});
		rerender({ val: 'b' });
		act(() => vi.advanceTimersByTime(200));
		rerender({ val: 'c' });
		act(() => vi.advanceTimersByTime(200));
		expect(result.current).toBe('a');
		act(() => vi.advanceTimersByTime(100));
		expect(result.current).toBe('c');
	});
});
