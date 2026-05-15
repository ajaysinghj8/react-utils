import { useCallback, useState } from 'react';

export interface IUseSessionStorageOptions<T> {
	serializer?: (value: T) => string;
	deserializer?: (raw: string) => T;
}

type ISetValue<T> = (value: T | ((prev: T) => T)) => void;

export function useSessionStorage<T>(
	key: string,
	initialValue: T,
	options: IUseSessionStorageOptions<T> = {},
): [T, ISetValue<T>, () => void] {
	const { serializer = JSON.stringify, deserializer = JSON.parse } = options;

	const readFromStorage = useCallback((): T => {
		if (typeof window === 'undefined') return initialValue;
		try {
			const raw = window.sessionStorage.getItem(key);
			return raw !== null ? (deserializer(raw) as T) : initialValue;
		} catch {
			return initialValue;
		}
	}, [key, initialValue, deserializer]);

	const [storedValue, setStoredValue] = useState<T>(readFromStorage);

	const setValue: ISetValue<T> = useCallback(
		value => {
			try {
				const next = typeof value === 'function' ? (value as (prev: T) => T)(readFromStorage()) : value;
				window.sessionStorage.setItem(key, serializer(next));
				setStoredValue(next);
			} catch {
				// storage quota or serialization error — silently skip
			}
		},
		[key, serializer, readFromStorage],
	);

	const removeValue = useCallback(() => {
		window.sessionStorage.removeItem(key);
		setStoredValue(initialValue);
	}, [key, initialValue]);

	return [storedValue, setValue, removeValue];
}
