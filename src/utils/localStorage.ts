import pkjson from '../../package.json';

const STORAGE_KEY_PREFIX = `${pkjson.name}_${pkjson.version}_`;

/**
 * Save state to localStorage with optional versioned prefix.
 * @param STORAGE_KEY - The storage key
 * @param storeState - The data to store
 * @param ignorePrefix - If true, do not prepend the version prefix
 * @returns true on success, false on serialization failure
 */
export function saveState<T>(STORAGE_KEY: string, storeState: T, ignorePrefix = false): boolean {
	try {
		const key = ignorePrefix ? STORAGE_KEY : STORAGE_KEY_PREFIX + STORAGE_KEY;
		const serializedState = JSON.stringify(storeState);
		localStorage.setItem(key, serializedState);
		return true;
	} catch (error) {
		console.warn('store serialization failed'); // eslint-disable-line no-console
	}
	return false;
}

/**
 * Load state from localStorage with optional versioned prefix.
 * @param STORAGE_KEY - The storage key
 * @param ignorePrefix - If true, do not prepend the version prefix
 * @returns The deserialized data, or null if not found or deserialization fails
 */
export function loadState<T>(STORAGE_KEY: string, ignorePrefix = false): T | null {
	try {
		const key = ignorePrefix ? STORAGE_KEY : STORAGE_KEY_PREFIX + STORAGE_KEY;
		const serializedState = localStorage.getItem(key);
		if (serializedState == null) return null;
		return JSON.parse(serializedState);
	} catch (error) {
		console.warn('store deserialization failed'); // eslint-disable-line no-console
	}
	return null;
}

/**
 * Remove one or more keys from localStorage.
 * @param STORAGE_KEY - A single key string or array of key strings to remove
 * @param ignorePrefix - If true, do not prepend the version prefix
 */
export function removeState(STORAGE_KEY: string | Array<string>, ignorePrefix = false): void {
	if (Array.isArray(STORAGE_KEY)) {
		STORAGE_KEY.forEach((key) => localStorage.removeItem(ignorePrefix ? key : STORAGE_KEY_PREFIX + key));
		return;
	}
	const key = ignorePrefix ? STORAGE_KEY : STORAGE_KEY_PREFIX + STORAGE_KEY;
	localStorage.removeItem(key);
}
