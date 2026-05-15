import React, { useMemo, useCallback } from 'react';
import Button from '@material-ui/core/Button';
import GetAppIcon from '@material-ui/icons/GetApp';
import { makeStyles } from '@material-ui/core/styles';
import { getFieldsToRender, getValue, getDefaultValue } from '../TableView/TableView';
import type { ITableFields, ITableFieldObjectFilled } from '../TableView/TableView';
import { DownloadCSVFile } from '../../utils';

export interface IExportTableProps<T> {
	data: Array<T>;
	fields: ITableFields<T>;
	fileName: string;
	label?: string;
	/** Pre-computed fields from a parent (e.g. DataTable). When provided, skips recomputation. */
	resolvedFields?: Array<ITableFieldObjectFilled<T, keyof T>>;
}

const useStyles = makeStyles(() => ({
	icon: {
		marginRight: '5px',
		fontSize: '0.8rem',
	},
}));

function ExportTable<T>({ data, fields, fileName, label = 'Export', resolvedFields }: IExportTableProps<T>): React.ReactElement | null {
	const classes = useStyles();

	const exportableFields = useMemo(
		() => (resolvedFields ?? getFieldsToRender(fields)).filter(f => f.exportable),
		[fields, resolvedFields],
	);

	const handleExport = useCallback(() => {
		const headers = exportableFields
			.map(f => (typeof f.title === 'string' ? f.title : String(f.key)))
			.join(',');

		const rows = data.map(item =>
			exportableFields
				.map(f => getDefaultValue(getValue(f, item), '---').toString().replace(/,/g, ''))
				.join(','),
		);

		DownloadCSVFile([headers, ...rows].join('\n'), fileName);
	}, [exportableFields, data, fileName]);

	if (!data.length) return null;

	return (
		<Button variant="outlined" color="primary" onClick={handleExport} size="small">
			<GetAppIcon className={classes.icon} />
			{label}
		</Button>
	);
}

export default ExportTable;
