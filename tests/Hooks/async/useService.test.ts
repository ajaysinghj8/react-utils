import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import Axios from 'axios';
import useService from '../../../src/Hooks/async/useService';

// Silence Axios CancelToken deprecation warnings in test output
vi.spyOn(Axios, 'CancelToken', 'get').mockReturnValue({
	source: vi.fn(() => ({
		token: {} as never,
		cancel: vi.fn(),
	})),
	throwIfRequested: vi.fn(),
} as never);

describe('useService', () => {
	beforeEach(() => { vi.restoreAllMocks(); });

	it('throws when api is not a function', () => {
		expect(() =>
			renderHook(() => useService(null as never, [])),
		).toThrow('useService: `api` must be a function');
	});

	it('starts with loading=true', () => {
		const api = vi.fn(() => new Promise(() => undefined)); // never resolves
		const { result } = renderHook(() => useService(api, []));
		const [, , loading] = result.current;
		expect(loading).toBe(true);
	});

	it('returns data and loading=false on success', async () => {
		const api = vi.fn(() => Promise.resolve({ id: 1, name: 'test' }));
		const { result } = renderHook(() => useService(api, []));
		await waitFor(() => expect(result.current[2]).toBe(false));
		expect(result.current[0]).toEqual({ id: 1, name: 'test' });
		expect(result.current[1]).toBeNull();
	});

	it('returns error and loading=false on failure', async () => {
		const err = { name: 'Error', message: 'failed', code: '500', stack: '' };
		const api = vi.fn(() => Promise.reject(err));
		const { result } = renderHook(() => useService(api, []));
		await waitFor(() => expect(result.current[2]).toBe(false));
		expect(result.current[1]).toEqual(err);
		expect(result.current[0]).toBeUndefined();
	});

	it('sets loading=false immediately when disableApi=true', async () => {
		const api = vi.fn(() => Promise.resolve('data'));
		const { result } = renderHook(() => useService(api, [], true));
		await waitFor(() => expect(result.current[2]).toBe(false));
		expect(api).not.toHaveBeenCalled();
	});

	it('re-fetches when options change', async () => {
		const api = vi.fn((id: number) => Promise.resolve(id * 2));
		const { result, rerender } = renderHook(
			({ id }) => useService(api, [id] as [number]),
			{ initialProps: { id: 1 } },
		);
		await waitFor(() => expect(result.current[2]).toBe(false));
		expect(result.current[0]).toBe(2);

		rerender({ id: 5 });
		await waitFor(() => expect(result.current[0]).toBe(10));
	});
});
