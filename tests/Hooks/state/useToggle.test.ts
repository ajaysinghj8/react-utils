import { describe, it, expect } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { useToggle } from '../../../src/Hooks/state/useToggle';

describe('useToggle', () => {
	it('initializes false by default', () => {
		const { result } = renderHook(() => useToggle());
		expect(result.current[0]).toBe(false);
	});

	it('accepts a custom initial value', () => {
		const { result } = renderHook(() => useToggle(true));
		expect(result.current[0]).toBe(true);
	});

	it('toggles state', () => {
		const { result } = renderHook(() => useToggle());
		act(() => result.current[1]());
		expect(result.current[0]).toBe(true);
		act(() => result.current[1]());
		expect(result.current[0]).toBe(false);
	});

	it('allows forcing a specific value via setState', () => {
		const { result } = renderHook(() => useToggle());
		act(() => result.current[2](true));
		expect(result.current[0]).toBe(true);
	});
});
