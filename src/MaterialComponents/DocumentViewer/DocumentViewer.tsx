import React from 'react';
import Modal from '../Modal/Modal';

const IFRAME_STYLE: React.CSSProperties = { border: 0, display: 'block' };

export interface IDocumentViewerProps {
	open: boolean;
	onClose: () => void;
	title: string;
	src: string;
	loading?: boolean;
	width?: string;
	height?: number;
}

const DocumentViewer: React.FC<IDocumentViewerProps> = ({
	open,
	onClose,
	title,
	src,
	loading = false,
	width = '560px',
	height = 420,
}) => {
	if (!open) return null;

	return (
		<Modal title={title} onClose={onClose} loading={loading} width={width}>
			<iframe src={src} width="100%" height={height} title={title} style={IFRAME_STYLE} />
		</Modal>
	);
};

export default React.memo(DocumentViewer);
