import React, { Component, type ErrorInfo, type ReactNode } from 'react';

interface IErrorBoundaryProps {
	fallback: ReactNode | ((error: Error, reset: () => void) => ReactNode);
	onError?: (error: Error, info: ErrorInfo) => void;
	children: ReactNode;
}

interface IErrorBoundaryState {
	hasError: boolean;
	error: Error | null;
}

class ErrorBoundary extends Component<IErrorBoundaryProps, IErrorBoundaryState> {
	override state: IErrorBoundaryState = { hasError: false, error: null };

	static getDerivedStateFromError(error: Error): IErrorBoundaryState {
		return { hasError: true, error };
	}

	override componentDidCatch(error: Error, info: ErrorInfo): void {
		this.props.onError?.(error, info);
	}

	reset = (): void => {
		this.setState({ hasError: false, error: null });
	};

	override render(): ReactNode {
		const { hasError, error } = this.state;
		const { fallback, children } = this.props;
		if (hasError && error) {
			return typeof fallback === 'function' ? fallback(error, this.reset) : fallback;
		}
		return children;
	}
}

export default ErrorBoundary;
