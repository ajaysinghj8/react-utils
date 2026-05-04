import React, { Suspense, type ErrorInfo, type ReactElement, type ReactNode } from 'react';
import ErrorBoundary from '../ErrorBoundary/ErrorBoundary';

interface IAsyncBoundaryProps {
	fallback: ReactNode;
	errorFallback: ReactNode | ((error: Error, reset: () => void) => ReactNode);
	onError?: (error: Error, info: ErrorInfo) => void;
	children: ReactNode;
}

/** ErrorBoundary (outer) wrapping Suspense — the correct nesting order. */
const AsyncBoundary: React.FC<IAsyncBoundaryProps> = ({ fallback, errorFallback, onError, children }) => (
	<ErrorBoundary fallback={errorFallback} onError={onError}>
		<Suspense fallback={fallback}>{children}</Suspense>
	</ErrorBoundary>
);

export default React.memo(AsyncBoundary);
