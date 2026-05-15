import { useCallback, useEffect, useReducer, useRef } from 'react';
import type { IAsyncState } from './useAsync';

export interface IUseFetchOptions extends RequestInit {
	skip?: boolean;
}

export interface IUseFetchReturn<T> {
	state: IAsyncState<T>;
	refetch: () => void;
}

type IAction<T> =
	| { type: 'loading' }
	| { type: 'success'; data: T }
	| { type: 'error'; error: Error };

function reducer<T>(s: IAsyncState<T>, a: IAction<T>): IAsyncState<T> {
	switch (a.type) {
		case 'loading': return { status: 'loading' };
		case 'success': return { status: 'success', data: a.data };
		case 'error': return { status: 'error', error: a.error };
		default: return s;
	}
}

export function useFetch<T>(url: string | null, options: IUseFetchOptions = {}): IUseFetchReturn<T> {
	const { skip = false, ...fetchOptions } = options;
	const [state, dispatch] = useReducer(reducer<T>, { status: 'idle' });
	const optionsRef = useRef(fetchOptions);
	optionsRef.current = fetchOptions;

	const doFetch = useCallback(() => {
		if (!url || skip) return;
		const controller = new AbortController();
		dispatch({ type: 'loading' });
		fetch(url, { ...optionsRef.current, signal: controller.signal })
			.then(res => {
				if (!res.ok) throw new Error(`HTTP ${res.status}`);
				return res.json() as Promise<T>;
			})
			.then(data => dispatch({ type: 'success', data }))
			.catch((e: unknown) => {
				const err = e instanceof Error ? e : new Error(String(e));
				if (err.name !== 'AbortError') dispatch({ type: 'error', error: err });
			});
		return controller;
	}, [url, skip]);

	useEffect(() => {
		const controller = doFetch();
		return () => controller?.abort();
	}, [doFetch]);

	const refetch = useCallback(() => { doFetch(); }, [doFetch]);

	return { state, refetch };
}
