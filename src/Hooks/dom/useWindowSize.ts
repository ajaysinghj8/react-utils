import { useEffect, useState } from 'react';

interface IWindowSize {
	width: number;
	height: number;
}

/** Returns current window dimensions, updated on resize. Returns {0,0} during SSR. */
export function useWindowSize(): IWindowSize {
	const [size, setSize] = useState<IWindowSize>(() => {
		if (typeof window === 'undefined') return { width: 0, height: 0 };
		return { width: window.innerWidth, height: window.innerHeight };
	});

	useEffect(() => {
		if (typeof window === 'undefined') return;
		const handler = () => setSize({ width: window.innerWidth, height: window.innerHeight });
		window.addEventListener('resize', handler);
		return () => window.removeEventListener('resize', handler);
	}, []);

	return size;
}
