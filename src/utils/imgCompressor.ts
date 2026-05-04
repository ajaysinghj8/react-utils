import Compressor from 'compressorjs';

export interface IImageConfig {
	quality: number;
	strict: boolean;
	checkOrientation: boolean;
}

export const DEFAULT_IMAGE_CONFIG: IImageConfig = {
	quality: 0.2,
	strict: false,
	checkOrientation: false,
};

/** Convert a raw base64 string (no data-URL prefix) to a JPEG Blob. */
function base64toBlob(base64: string): Blob {
	const byteString = atob(base64);
	const buffer = new ArrayBuffer(byteString.length);
	const view = new Uint8Array(buffer);
	for (let i = 0; i < byteString.length; i++) {
		view[i] = byteString.charCodeAt(i);
	}
	return new Blob([buffer], { type: 'image/jpeg' });
}

/** Read a Blob/File as a base64 data-URL string. */
function blobToBase64(blob: Blob): Promise<string> {
	return new Promise((resolve, reject) => {
		const reader = new FileReader();
		reader.readAsDataURL(blob);
		reader.onload = () => {
			if (typeof reader.result === 'string') {
				resolve(reader.result);
			} else {
				reject(new Error('FileReader did not return a string'));
			}
		};
		reader.onerror = reject;
	});
}

/** Strip the `data:image/...;base64,` prefix from a data-URL if present. */
function normalizeBase64(base64: string): string {
	if (base64.startsWith('data:image')) {
		return base64.split('base64,')?.[1] ?? base64;
	}
	return base64;
}

function createCompressor(config: IImageConfig) {
	return (blob: Blob | File): Promise<Blob> =>
		new Promise(
			(resolve, reject) =>
				new Compressor(blob, {
					...config,
					success: resolve,
					error: reject,
				}),
		);
}

/**
 * Factory that returns a compressor function.
 * The returned function accepts a `Blob`, `File`, or base64/data-URL string
 * and resolves to a base64 data-URL of the compressed image.
 *
 * @example
 * const compress = CompressorProvider({ quality: 0.5 });
 * const compressed = await compress(fileInput.files[0]);
 */
export function CompressorProvider(
	config: Partial<IImageConfig> = {},
): (data: Blob | File | string) => Promise<string> {
	const finalConfig = { ...DEFAULT_IMAGE_CONFIG, ...config };
	const compress = createCompressor(finalConfig);

	return (data: Blob | File | string): Promise<string> => {
		if (typeof data === 'string') {
			return Promise.resolve(data)
				.then(normalizeBase64)
				.then(base64toBlob)
				.then(compress)
				.then(blobToBase64);
		}
		return compress(data).then(blobToBase64);
	};
}
