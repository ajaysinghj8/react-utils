import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import ErrorBoundary from '../../src/components/ErrorBoundary/ErrorBoundary';

function Bomb({ shouldThrow }: { shouldThrow: boolean }) {
	if (shouldThrow) throw new Error('Boom!');
	return <span>safe</span>;
}

describe('ErrorBoundary', () => {
	beforeEach(() => {
		vi.spyOn(console, 'error').mockImplementation(() => undefined);
	});

	it('renders children when there is no error', () => {
		render(<ErrorBoundary fallback={<span>error</span>}><Bomb shouldThrow={false} /></ErrorBoundary>);
		expect(screen.getByText('safe')).toBeInTheDocument();
	});

	it('renders ReactNode fallback on error', () => {
		render(<ErrorBoundary fallback={<span>caught</span>}><Bomb shouldThrow /></ErrorBoundary>);
		expect(screen.getByText('caught')).toBeInTheDocument();
		expect(screen.queryByText('safe')).not.toBeInTheDocument();
	});

	it('renders function fallback with error message', () => {
		render(
			<ErrorBoundary fallback={(err) => <span>{err.message}</span>}>
				<Bomb shouldThrow />
			</ErrorBoundary>,
		);
		expect(screen.getByText('Boom!')).toBeInTheDocument();
	});

	it('calls onError when an error is caught', () => {
		const onError = vi.fn();
		render(
			<ErrorBoundary fallback={<span>err</span>} onError={onError}>
				<Bomb shouldThrow />
			</ErrorBoundary>,
		);
		expect(onError).toHaveBeenCalledWith(expect.any(Error), expect.anything());
	});

	it('resets via key-based remount pattern', () => {
		function ResettableApp() {
			const [key, setKey] = React.useState(0);
			return (
				<ErrorBoundary
					key={key}
					fallback={() => <button onClick={() => setKey(k => k + 1)}>reset</button>}>
					<Bomb shouldThrow={key === 0} />
				</ErrorBoundary>
			);
		}
		render(<ResettableApp />);
		expect(screen.queryByText('safe')).not.toBeInTheDocument();
		fireEvent.click(screen.getByText('reset'));
		expect(screen.getByText('safe')).toBeInTheDocument();
	});
});
