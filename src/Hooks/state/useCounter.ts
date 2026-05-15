import { useCallback, useState } from 'react';

export interface IUseCounterOptions {
	initial?: number;
	min?: number;
	max?: number;
	step?: number;
}

export interface IUseCounterReturn {
	count: number;
	increment: () => void;
	decrement: () => void;
	reset: () => void;
	set: (n: number) => void;
}

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

export function useCounter(options: IUseCounterOptions = {}): IUseCounterReturn {
	const { initial = 0, min = -Infinity, max = Infinity, step = 1 } = options;

	const [count, setCount] = useState(() => clamp(initial, min, max));

	const increment = useCallback(() => setCount(c => clamp(c + step, min, max)), [step, min, max]);
	const decrement = useCallback(() => setCount(c => clamp(c - step, min, max)), [step, min, max]);
	const reset = useCallback(() => setCount(clamp(initial, min, max)), [initial, min, max]);
	const set = useCallback((n: number) => setCount(clamp(n, min, max)), [min, max]);

	return { count, increment, decrement, reset, set };
}
