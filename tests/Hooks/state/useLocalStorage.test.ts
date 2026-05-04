import { describe, it, expect, beforeEach, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { useLocalStorage } from '../../../src/Hooks/state/useLocalStorage';

function makeLocalStorageMock() {
	let store: Record<string, string> = {};
	return {
		getItem: vi.fn((key: string) => store[key] ?? null),
		setItem: vi.fn((key: string, value: string) => { store[key] = value; }),
		removeItem: vi.fn((key: string) => { delete store[key]; }),
		clear: vi.fn(() => { store = {}; }),
	};
}

describe('useLocalStorage', () => {
	let mockStorage: ReturnType<typeof makeLocalStorageMock>;

	beforeEach(() => {
		mockStorage = makeLocalStorageMock();
		vi.stubGlobal('localStorage', mockStorage);
	});

	it('returns initialValue when nothing is stored', () => {
		const { result } = renderHook(() => useLocalStorage('key', 42));
		expect(result.current[0]).toBe(42);
	});

	it('persists a new value to localStorage', () => {
		const { result } = renderHook(() => useLocalStorage('key', 0));
		act(() => result.current[1](7));
		expect(result.current[0]).toBe(7);
		expect(mockStorage.setItem).toHaveBeenCalledWith('key', '7');
	});

	it('supports functional updates', () => {
		const { result } = renderHook(() => useLocalStorage('count', 1));
		act(() => result.current[1](n => n + 1));
		expect(result.current[0]).toBe(2);
	});

	it('removeValue resets to initialValue', () => {
		const { result } = renderHook(() => useLocalStorage('key', 'default'));
		act(() => result.current[1]('changed'));
		act(() => result.current[2]());
		expect(result.current[0]).toBe('default');
		expect(mockStorage.removeItem).toHaveBeenCalledWith('key');
	});

	function dispatchStorageEvent(key: string, newValue: string) {
		const ev = new StorageEvent('storage', { key, newValue });
		// jsdom rejects mock objects in the constructor; assign via defineProperty
		Object.defineProperty(ev, 'storageArea', { value: window.localStorage });
		window.dispatchEvent(ev);
	}

	it('syncs across tabs via StorageEvent', () => {
		const { result } = renderHook(() => useLocalStorage('shared', 'a'));
		act(() => dispatchStorageEvent('shared', JSON.stringify('b')));
		expect(result.current[0]).toBe('b');
	});

	it('ignores StorageEvent for different keys', () => {
		const { result } = renderHook(() => useLocalStorage('mine', 'original'));
		act(() => dispatchStorageEvent('other', JSON.stringify('irrelevant')));
		expect(result.current[0]).toBe('original');
	});

	it('reads existing value from storage on mount', () => {
		mockStorage.getItem.mockReturnValueOnce(JSON.stringify('persisted'));
		const { result } = renderHook(() => useLocalStorage('existing', 'default'));
		expect(result.current[0]).toBe('persisted');
	});
});
