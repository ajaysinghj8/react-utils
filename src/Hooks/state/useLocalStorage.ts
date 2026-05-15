import { useCallback, useEffect, useState } from 'react';

export interface IUseLocalStorageOptions<T> {
	serializer?: (value: T) => string;
	deserializer?: (raw: string) => T;
}

export type ISetValue<T> = (value: T | ((prev: T) => T)) => void;

export function useLocalStorage<T>(
	key: string,
	initialValue: T,
	options: IUseLocalStorageOptions<T> = {},
): [T, ISetValue<T>, () => void] {
	const { serializer = JSON.stringify, deserializer = JSON.parse } = options;

	const readFromStorage = useCallback((): T => {
		if (typeof window === 'undefined') return initialValue;
		try {
			const raw = window.localStorage.getItem(key);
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
				window.localStorage.setItem(key, serializer(next));
				setStoredValue(next);
			} catch {
				// storage quota or serialization error — silently skip
			}
		},
		[key, serializer, readFromStorage],
	);

	const removeValue = useCallback(() => {
		window.localStorage.removeItem(key);
		setStoredValue(initialValue);
	}, [key, initialValue]);

	// Keep in sync across browser tabs
	useEffect(() => {
		const handler = (e: StorageEvent) => {
			if (e.key !== key || e.storageArea !== window.localStorage) return;
			setStoredValue(e.newValue !== null ? deserializer(e.newValue) : initialValue);
		};
		window.addEventListener('storage', handler);
		return () => window.removeEventListener('storage', handler);
	}, [key, initialValue, deserializer]);

	return [storedValue, setValue, removeValue];
}
