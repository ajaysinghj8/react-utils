import { useEffect, useRef, useState } from 'react';
import Axios, { type CancelTokenSource } from 'axios';
import type { DependencyList } from 'react';

/** Shape of errors returned by the axios interceptor in crm-frontend-react. */
export interface IError {
	name: string;
	message: string;
	code: string;
	stack: string;
	data?: unknown;
}

type IServiceTuple<T> = [T | undefined, IError | null, boolean];

/**
 * Axios-backed data-fetching hook that mirrors the useService pattern from crm-frontend-react.
 *
 * The API function receives all `options` values plus an Axios CancelToken as its final argument.
 * Any in-flight request is cancelled when `options` change or the component unmounts.
 *
 * @example
 * const [merchant, error, loading] = useService(FetchMerchantAPI, [merchantId]);
 */
const useService = <A extends unknown[], T>(
	api: (...args: A) => Promise<T>,
	options: A,
	disableApi = false,
): IServiceTuple<T> => {
	if (!api || typeof api !== 'function') {
		throw new Error('useService: `api` must be a function');
	}

	const sourceRef = useRef<CancelTokenSource>();
	const [data, setData] = useState<T>();
	const [error, setError] = useState<IError | null>(null);
	const [waiting, setWaiting] = useState<boolean>(true);

	// Cancel in-flight request on unmount
	useEffect(
		() => () => { sourceRef.current?.cancel(); },
		[], // eslint-disable-line react-hooks/exhaustive-deps
	);

	useEffect(() => {
		if (disableApi) {
			setWaiting(false);
			return;
		}

		// Cancel any previous in-flight request before starting a new one
		sourceRef.current?.cancel();
		sourceRef.current = Axios.CancelToken.source();
		if (!waiting) setWaiting(true);

		// Pass all caller-provided args followed by the cancel token
		(api as (...a: unknown[]) => Promise<T>)(...options, sourceRef.current.token)
			.then((d: T) => {
				setWaiting(false);
				setError(null);
				setData(d);
				sourceRef.current = undefined;
			})
			.catch((err: unknown) => {
				setWaiting(false);
				setError(err as IError);
				sourceRef.current = undefined;
			});
	// options spreads the dep array; disableApi intentionally included
	// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [...(options as unknown as DependencyList), disableApi]);

	return [data, error, waiting];
};

export default useService;
