/** Thrown when a fetch response has a non-2xx status code. */
export class ResponseError extends Error {
	public response: Response;

	constructor(response: Response) {
		super(response.statusText || String(response.status));
		this.name = 'ResponseError';
		this.response = response;
	}
}

function checkStatus(response: Response): Response {
	if (response.status >= 200 && response.status < 300) return response;
	throw new ResponseError(response);
}

function parseJSON<T>(response: Response): Promise<T | null> {
	if (response.status === 204 || response.status === 205) return Promise.resolve(null);
	return response.json() as Promise<T>;
}

/**
 * Thin fetch wrapper that checks for HTTP errors and parses JSON.
 *
 * Throws `ResponseError` for non-2xx responses.
 * Returns `null` for 204/205 No Content responses.
 *
 * @example
 * const users = await request<IUser[]>('/api/users');
 * const result = await request<IOrder>('/api/orders', { method: 'POST', body: JSON.stringify(payload) });
 */
export async function request<T = unknown>(url: string, options?: RequestInit): Promise<T | null> {
	const response = await fetch(url, options);
	return parseJSON<T>(checkStatus(response));
}
