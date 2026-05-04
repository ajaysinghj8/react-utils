import { describe, it, expect } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { useCounter } from '../../../src/Hooks/state/useCounter';

describe('useCounter', () => {
	it('starts at 0 by default', () => {
		const { result } = renderHook(() => useCounter());
		expect(result.current.count).toBe(0);
	});

	it('increments and decrements', () => {
		const { result } = renderHook(() => useCounter({ initial: 5 }));
		act(() => result.current.increment());
		expect(result.current.count).toBe(6);
		act(() => result.current.decrement());
		expect(result.current.count).toBe(5);
	});

	it('respects min and max clamps', () => {
		const { result } = renderHook(() => useCounter({ initial: 0, min: 0, max: 2 }));
		act(() => result.current.decrement());
		expect(result.current.count).toBe(0);
		act(() => result.current.increment());
		act(() => result.current.increment());
		act(() => result.current.increment());
		expect(result.current.count).toBe(2);
	});

	it('resets to initial', () => {
		const { result } = renderHook(() => useCounter({ initial: 3 }));
		act(() => result.current.increment());
		act(() => result.current.reset());
		expect(result.current.count).toBe(3);
	});

	it('set() clamps to range', () => {
		const { result } = renderHook(() => useCounter({ min: 0, max: 10 }));
		act(() => result.current.set(99));
		expect(result.current.count).toBe(10);
	});
});
