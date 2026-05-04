import React, { useRef, useEffect, useContext } from 'react';
import { InviewContainerContext } from './InviewContainerContext';

export interface IInviewItemProps {
	children: React.ReactNode;
	id?: unknown;
	data?: unknown;
	className?: string;
	style?: React.CSSProperties;
}

/**
 * Marks an element as a tracked item inside an InviewContainer.
 *
 * Must be a descendant of InviewContainer. Reports visibility events
 * to the parent container, which aggregates and emits them.
 *
 * @example
 * <InviewContainer onInview={e => setVisible(e.inview)}>
 *   {items.map(item => (
 *     <InviewItem key={item.id} id={item.id} data={item}>
 *       <Card item={item} />
 *     </InviewItem>
 *   ))}
 * </InviewContainer>
 */
const InviewItem: React.FC<IInviewItemProps> = ({ children, id, data, className, style }) => {
	const ctx = useContext(InviewContainerContext);
	const ref = useRef<HTMLDivElement>(null);

	useEffect(() => {
		if (!ctx || !ref.current) return;
		return ctx.registerItem(id, ref.current, data);
	// id and data are intentionally left as deps — changing them re-registers the item
	// so the container reflects the updated metadata in emitted events.
	}, [ctx, id, data]);

	return (
		<div ref={ref} className={className} style={style}>
			{children}
		</div>
	);
};

export default React.memo(InviewItem);
