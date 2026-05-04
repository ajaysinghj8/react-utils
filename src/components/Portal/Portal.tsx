import { createPortal } from 'react-dom';
import type { ReactNode } from 'react';

interface IPortalProps {
	children: ReactNode;
	container?: Element | null;
}

export function Portal({ children, container }: IPortalProps): ReturnType<typeof createPortal> | null {
	if (typeof document === 'undefined') return null;
	const target = container !== undefined ? container : document.body;
	if (!target) return null;
	return createPortal(children, target);
}
