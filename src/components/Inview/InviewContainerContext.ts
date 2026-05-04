import { createContext } from 'react';

export interface IInviewContainerContextValue {
	/** Called by InviewItem on mount. Returns a cleanup function. */
	registerItem: (id: unknown, el: HTMLElement, data?: unknown) => () => void;
}

export const InviewContainerContext = createContext<IInviewContainerContextValue | null>(null);
