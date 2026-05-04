import type { ReactElement, ReactNode } from 'react';

interface ISlotProps<T extends Record<string, unknown> = Record<string, never>> {
	render?: (props: T) => ReactNode;
	children?: ReactNode | ((props: T) => ReactNode);
	slotProps?: T;
}

export function Slot<T extends Record<string, unknown> = Record<string, never>>({
	render,
	children,
	slotProps = {} as T,
}: ISlotProps<T>): ReactElement | null {
	if (render) return <>{render(slotProps)}</>;
	if (typeof children === 'function') return <>{children(slotProps)}</>;
	return <>{children ?? null}</>;
}
