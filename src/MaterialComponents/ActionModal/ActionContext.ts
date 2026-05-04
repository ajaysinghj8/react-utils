import { createContext } from 'react';

export interface IActionContextValue {
	visible: boolean;
	loading: boolean;
	setLoading: (status: boolean) => void;
	closeModal: () => void;
}

export const ActionContext = createContext<IActionContextValue>({} as IActionContextValue);
export const ActionProvider = ActionContext.Provider;
