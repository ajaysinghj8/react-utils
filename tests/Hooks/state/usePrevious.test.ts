import { describe, it, expect } from 'vitest';
import { renderHook } from '@testing-library/react';
import { usePrevious } from '../../../src/Hooks/state/usePrevious';

describe('usePrevious', () => {
	it('returns undefined on first render', () => {
		const { result } = renderHook(() => usePrevious(1));
		expect(result.current).toBeUndefined();
	});

	it('returns the previous value after re-render', () => {
		const { result, rerender } = renderHook(({ val }) => usePrevious(val), { initialProps: { val: 1 } });
		rerender({ val: 2 });
		expect(result.current).toBe(1);
		rerender({ val: 3 });
		expect(result.current).toBe(2);
	});
});
