import React, { useState, useCallback } from 'react';
import Dialog from '@material-ui/core/Dialog';
import Box from '@material-ui/core/Box';
import Grid from '@material-ui/core/Grid';
import IconButton from '@material-ui/core/IconButton';
import { makeStyles } from '@material-ui/core/styles';
import RotateLeftIcon from '@material-ui/icons/RotateLeft';
import RotateRightIcon from '@material-ui/icons/RotateRight';

export interface IImageViewerProps {
	open: boolean;
	onClose: () => void;
	src: string;
	alt?: string;
	size?: number;
}

const useStyles = makeStyles((theme) => ({
	image: {
		maxHeight: ({ size }: { size: number }) => size - 30,
		maxWidth: ({ size }: { size: number }) => size - 30,
		transition: 'transform 0.3s ease',
		transform: ({ rotation }: { size: number; rotation: number }) => `rotate(${rotation}deg)`,
	},
	imageWrap: {
		width: ({ size }: { size: number }) => size,
		height: ({ size }: { size: number }) => size,
		padding: theme.spacing(2),
	},
	controls: {
		background: 'rgba(0, 0, 0, 0.08)',
		padding: theme.spacing(1, 2),
	},
}));

const ImageViewer: React.FC<IImageViewerProps> = ({ open, onClose, src, alt = 'preview', size = 600 }) => {
	const [rotation, setRotation] = useState(0);
	const classes = useStyles({ size, rotation });

	const rotateLeft = useCallback(() => setRotation(r => r - 90), []);
	const rotateRight = useCallback(() => setRotation(r => r + 90), []);

	const handleClose = useCallback(() => {
		setRotation(0);
		onClose();
	}, [onClose]);

	return (
		<Dialog open={open} onClose={handleClose}>
			<Grid container alignItems="center" justify="center" className={classes.imageWrap}>
				<img src={src} alt={alt} className={classes.image} />
			</Grid>
			<Box className={classes.controls}>
				<Grid container justify="space-evenly" alignItems="center">
					<IconButton onClick={rotateLeft} size="small" aria-label="rotate left">
						<RotateLeftIcon fontSize="large" />
					</IconButton>
					<IconButton onClick={rotateRight} size="small" aria-label="rotate right">
						<RotateRightIcon fontSize="large" />
					</IconButton>
				</Grid>
			</Box>
		</Dialog>
	);
};

export default React.memo(ImageViewer);
