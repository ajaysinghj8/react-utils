import React, { lazy, Suspense } from 'react';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Unpromisify<T> = T extends Promise<infer P> ? P : never;

export interface ILazyLoadOptions {
	fallback?: React.ReactNode;
}

/**
 * Wraps React.lazy + Suspense into a single call.
 *
 * Supports named exports via an optional selector function.
 *
 * @example
 * // Default export
 * const HeavyChart = lazyLoad(() => import('./HeavyChart'));
 *
 * // Named export
 * const DataGrid = lazyLoad(
 *   () => import('./components'),
 *   m => m.DataGrid,
 *   { fallback: <Spinner /> },
 * );
 */
export function lazyLoad<
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	T extends Promise<any>,
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	U extends React.ComponentType<any>,
>(
	importFunc: () => T,
	selectorFunc?: (module: Unpromisify<T>) => U,
	opts: ILazyLoadOptions = {},
): (props: React.ComponentProps<U>) => React.ReactElement {
	let lazyFactory: () => Promise<{ default: U }> = importFunc as () => Promise<{ default: U }>;

	if (selectorFunc) {
		lazyFactory = () =>
			importFunc().then(module => ({ default: selectorFunc(module as Unpromisify<T>) }));
	}

	const LazyComponent = lazy(lazyFactory) as React.ComponentType<React.ComponentProps<U>>;

	return function LazyLoaded(props: React.ComponentProps<U>): React.ReactElement {
		return (
			<Suspense fallback={opts.fallback ?? null}>
				<LazyComponent {...props} />
			</Suspense>
		);
	};
}
