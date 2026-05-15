import React, { useState, useCallback, useMemo } from 'react';
import Button from '@material-ui/core/Button';
import type { PropTypes } from '@material-ui/core';
import { ActionProvider } from './ActionContext';

export interface IActionButtonProps {
	title: string | React.ReactNode;
	color?: PropTypes.Color;
	variant?: 'text' | 'outlined' | 'contained';
	children: React.ReactNode;
}

const ActionButton: React.FC<IActionButtonProps> = ({ title, color = 'primary', variant = 'contained', children }) => {
	const [loading, setLoading] = useState(false);
	const [visible, setVisible] = useState(false);

	const showModal = useCallback(() => setVisible(true), []);

	const closeModal = useCallback(() => {
		if (loading) return;
		setVisible(false);
	}, [loading]);

	// Stable context value — only changes when the constituent values change.
	// Prevents all ActionContext consumers from re-rendering on every ActionButton render.
	const contextValue = useMemo(
		() => ({ closeModal, visible, loading, setLoading }),
		[closeModal, visible, loading],
	);

	return (
		<>
			<Button variant={variant} color={color} size="small" onClick={showModal}>
				{title}
			</Button>
			<ActionProvider value={contextValue}>
				{visible && children}
			</ActionProvider>
		</>
	);
};

export default React.memo(ActionButton);
