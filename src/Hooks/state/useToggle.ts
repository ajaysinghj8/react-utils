import { useCallback, useState, type Dispatch, type SetStateAction } from 'react';

export type IUseToggleReturn = [boolean, () => void, Dispatch<SetStateAction<boolean>>];

export function useToggle(initialValue = false): IUseToggleReturn {
	const [state, setState] = useState(initialValue);
	const toggle = useCallback(() => setState(v => !v), []);
	return [state, toggle, setState];
}
