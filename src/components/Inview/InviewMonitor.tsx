import React from 'react';
import { useInview } from './useInview';
import type { IInviewEvent, IUseInviewOptions } from './types';

export interface IInviewMonitorProps extends IUseInviewOptions {
	onInview: (event: IInviewEvent) => void;
	children: React.ReactNode;
	className?: string;
	style?: React.CSSProperties;
}

/**
 * Wraps children in a monitored div that fires `onInview` on every visibility change.
 *
 * For attaching to an existing element without a wrapper, use the `useInview` hook directly.
 *
 * @example
 * <InviewMonitor onInview={e => setVisible(e.status)} triggerOnInit lazy>
 *   <HeavyContent />
 * </InviewMonitor>
 */
const InviewMonitor: React.FC<IInviewMonitorProps> = ({
	onInview,
	children,
	className,
	style,
	...options
}) => {
	const ref = useInview<HTMLDivElement>(onInview, options);
	return (
		<div ref={ref} className={className} style={style}>
			{children}
		</div>
	);
};

export default React.memo(InviewMonitor);
