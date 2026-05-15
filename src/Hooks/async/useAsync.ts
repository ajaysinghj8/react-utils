import { useCallback, useEffect, useReducer, useRef } from 'react';
import type { DependencyList } from 'react';

export type IAsyncState<T, E = Error> =
	| { status: 'idle' }
	| { status: 'loading' }
	| { status: 'success'; data: T }
	| { status: 'error'; error: E };

type IAction<T, E> =
	| { type: 'loading' }
	| { type: 'success'; data: T }
	| { type: 'error'; error: E };

function reducer<T, E>(state: IAsyncState<T, E>, action: IAction<T, E>): IAsyncState<T, E> {
	switch (action.type) {
		case 'loading':
			return { status: 'loading' };
		case 'success':
			return { status: 'success', data: action.data };
		case 'error':
			return { status: 'error', error: action.error };
		default:
			return state;
	}
}

export interface IUseAsyncOptions {
	immediate?: boolean;
}

export interface IUseAsyncReturn<T, E> {
	state: IAsyncState<T, E>;
	execute: () => Promise<void>;
}

export function useAsync<T, E = Error>(
	asyncFn: () => Promise<T>,
	deps: DependencyList,
	options: IUseAsyncOptions = {},
): IUseAsyncReturn<T, E> {
	const { immediate = true } = options;
	const [state, dispatch] = useReducer(reducer<T, E>, { status: 'idle' });
	const fnRef = useRef(asyncFn);
	fnRef.current = asyncFn;

	const execute = useCallback(async (): Promise<void> => {
		dispatch({ type: 'loading' });
		try {
			const data = await fnRef.current();
			dispatch({ type: 'success', data });
		} catch (e) {
			dispatch({ type: 'error', error: e as E });
		}
	// deps are intentionally forwarded from caller
	// eslint-disable-next-line react-hooks/exhaustive-deps
	}, deps);

	useEffect(() => {
		if (!immediate) return;
		let cancelled = false;
		dispatch({ type: 'loading' });
		fnRef.current()
			.then(data => { if (!cancelled) dispatch({ type: 'success', data }); })
			.catch(e => { if (!cancelled) dispatch({ type: 'error', error: e as E }); });
		return () => { cancelled = true; };
	// eslint-disable-next-line react-hooks/exhaustive-deps
	}, deps);

	return { state, execute };
}
