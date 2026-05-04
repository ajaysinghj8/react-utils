import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { DownloadCSVFile, DownloadFile, DownloadZIPFile } from '../../src/utils/download';

const mockObjectURL = 'blob:mock-url';
let appendedLink: HTMLAnchorElement | null = null;

beforeEach(() => {
	vi.stubGlobal('URL', {
		createObjectURL: vi.fn(() => mockObjectURL),
		revokeObjectURL: vi.fn(),
	});

	vi.spyOn(document.body, 'appendChild').mockImplementation((el) => {
		appendedLink = el as HTMLAnchorElement;
		return el;
	});
	vi.spyOn(document.body, 'removeChild').mockImplementation(() => appendedLink as HTMLAnchorElement);
	vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => undefined);
});

afterEach(() => {
	vi.restoreAllMocks();
	appendedLink = null;
});

describe('DownloadCSVFile', () => {
	it('creates a CSV blob and triggers download with .csv extension', () => {
		DownloadCSVFile('col1,col2\nval1,val2', 'report');
		expect(URL.createObjectURL).toHaveBeenCalledWith(expect.any(Blob));
		expect(appendedLink?.download).toBe('report.csv');
		expect(appendedLink?.href).toBe(mockObjectURL);
		expect(HTMLAnchorElement.prototype.click).toHaveBeenCalled();
		expect(URL.revokeObjectURL).toHaveBeenCalledWith(mockObjectURL);
	});

	it('appends then removes the link from the DOM', () => {
		DownloadCSVFile('data', 'file');
		expect(document.body.appendChild).toHaveBeenCalled();
		expect(document.body.removeChild).toHaveBeenCalled();
	});
});

describe('DownloadFile', () => {
	it('triggers download with the provided type and extension', () => {
		DownloadFile('{"key":"value"}', 'export', 'application/json', '.json');
		expect(appendedLink?.download).toBe('export.json');
		expect(URL.createObjectURL).toHaveBeenCalledWith(
			expect.objectContaining({ type: 'application/json' }),
		);
	});
});

describe('DownloadZIPFile', () => {
	it('zips entries and triggers a .zip download', async () => {
		await DownloadZIPFile(
			[
				{ name: 'a.csv', data: 'col,val\n1,2' },
				{ name: 'b.csv', data: 'x,y\n3,4' },
			],
			'archive',
		);
		expect(appendedLink?.download).toBe('archive.zip');
		expect(URL.createObjectURL).toHaveBeenCalledWith(expect.any(Blob));
		expect(URL.revokeObjectURL).toHaveBeenCalled();
	});
});
