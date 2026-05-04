import React, { useMemo } from 'react';
import Dialog from '@material-ui/core/Dialog';
import DialogContent from '@material-ui/core/DialogContent';
import DialogTitle from '@material-ui/core/DialogTitle';
import Grid from '@material-ui/core/Grid';
import IconButton from '@material-ui/core/IconButton';
import Slide from '@material-ui/core/Slide';
import type { TransitionProps } from '@material-ui/core/transitions';
import CloseIcon from '@material-ui/icons/Close';
import ProgressBar from '../ProgressBar/ProgressBar';

export interface IModalProps {
	title: string;
	onClose: () => void;
	children: React.ReactNode;
	loading?: boolean;
	width?: string;
	minWidth?: string;
	disableBackdropClose?: boolean;
	fullScreen?: boolean;
}

const SlideTransition = React.forwardRef(function SlideTransition(
	props: TransitionProps & { children?: React.ReactElement },
	ref: React.Ref<unknown>,
) {
	return <Slide direction="right" ref={ref} {...props} />;
});

const Modal: React.FC<IModalProps> = ({
	title,
	onClose,
	children,
	loading = false,
	width,
	minWidth = '500px',
	disableBackdropClose = false,
	fullScreen = false,
}) => {
	const containerStyle = useMemo(() => ({ minWidth, width }), [minWidth, width]);

	return (
		<Dialog
			TransitionComponent={fullScreen ? SlideTransition : undefined}
			fullScreen={fullScreen}
			open
			onClose={disableBackdropClose ? undefined : onClose}
			maxWidth={width ? false : undefined}>
			<div style={containerStyle}>
				<ProgressBar loading={loading} />
				<Grid container direction="row" justify="space-between">
					<DialogTitle>{title}</DialogTitle>
					<IconButton aria-label="close" onClick={onClose} color="primary">
						<CloseIcon />
					</IconButton>
				</Grid>
				<DialogContent>{children}</DialogContent>
			</div>
		</Dialog>
	);
};

export default React.memo(Modal);
