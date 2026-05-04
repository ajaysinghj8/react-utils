import JSZip from 'jszip';

/** Triggers a browser download by creating a temporary anchor element, clicking it, and cleaning up. */
function triggerDownload(href: string, fileName: string): void {
	const link = document.createElement('a');
	link.download = fileName;
	link.href = href;
	link.style.display = 'none';
	document.body.appendChild(link);
	link.click();
	document.body.removeChild(link);
	URL.revokeObjectURL(href);
}

/** Download any string or File content as a CSV file. */
export const DownloadCSVFile = (data: File | string, fileName: string): void => {
	const blob = new Blob([data], { type: 'text/csv;charset=utf-8;' });
	triggerDownload(URL.createObjectURL(blob), `${fileName}.csv`);
};

/** Download any content as a file with a custom MIME type and extension. */
export const DownloadFile = (data: File | string, fileName: string, type: string, extension: string): void => {
	const blob = new Blob([data], { type });
	triggerDownload(URL.createObjectURL(blob), `${fileName}${extension}`);
};

export interface IZipEntry {
	name: string;
	data: string | Blob;
}

/** Zip multiple files and download the archive. Returns a Promise that resolves when the download is triggered. */
export const DownloadZIPFile = async (entries: Array<IZipEntry>, fileName: string): Promise<void> => {
	const zip = new JSZip();
	entries.forEach(({ name, data }) => zip.file(name, data));
	const content = await zip.generateAsync({ type: 'blob' });
	triggerDownload(URL.createObjectURL(content), `${fileName}.zip`);
};
