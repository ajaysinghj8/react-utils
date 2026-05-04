import type { ReactElement, ReactNode } from 'react';

interface IShowProps {
	when: boolean;
	fallback?: ReactNode;
	children: ReactNode;
}

export function Show({ when, fallback = null, children }: IShowProps): ReactElement {
	return <>{when ? children : fallback}</>;
}
