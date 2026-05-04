import React, { useContext } from 'react';
import Modal from '../Modal/Modal';
import { ActionContext } from './ActionContext';

interface IActionModalProps {
	title: string;
	children: React.ReactNode;
	width?: string;
}

const ActionModal: React.FC<IActionModalProps> = ({ title, children, width = '500px' }) => {
	const { closeModal, loading } = useContext(ActionContext);
	return (
		<Modal title={title} onClose={closeModal} loading={loading} width={width} disableBackdropClose={loading}>
			{children}
		</Modal>
	);
};

export default React.memo(ActionModal);
