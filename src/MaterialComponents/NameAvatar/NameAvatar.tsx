import React, { useMemo } from 'react';
import Avatar from '@material-ui/core/Avatar';
import { makeStyles } from '@material-ui/core/styles';
import { formatNameInitials } from '../../utils/formatters';
import { getRandomColor } from '../../utils/strings';

export interface INameAvatarProps {
	name: string;
	size?: number;
}

const useStyles = makeStyles((theme) => ({
	avatar: {
		fontSize: theme.spacing(2),
	},
}));

/**
 * Displays a circular avatar with the initials of `name` on a random
 * background colour. The colour is stable for the component's lifetime.
 *
 * @example
 * <NameAvatar name="John Doe" />        // → "JD" with random colour
 * <NameAvatar name="Alice" size={48} /> // → "A", 48×48 px
 */
const NameAvatar: React.FC<INameAvatarProps> = ({ name, size }) => {
	const classes = useStyles();
	const color = useMemo(() => getRandomColor(), []);
	const style = useMemo(
		() => ({ background: color, ...(size ? { width: size, height: size } : {}) }),
		[color, size],
	);

	return (
		<Avatar className={classes.avatar} style={style}>
			{formatNameInitials(name)}
		</Avatar>
	);
};

export default React.memo(NameAvatar);
