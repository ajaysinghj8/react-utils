import { createContext, useContext } from 'react';

export interface IActionContextValue {
	visible: boolean;
	loading: boolean;
	setLoading: (status: boolean) => void;
	closeModal: () => void;
}

export const ActionContext = createContext<IActionContextValue | null>(null);
export const ActionProvider = ActionContext.Provider;

/** Consume ActionContext inside an ActionButton tree. Throws if used outside one. */
export function useActionContext(): IActionContextValue {
	const ctx = useContext(ActionContext);
	if (!ctx) throw new Error('useActionContext must be used within ActionButton');
	return ctx;
}
