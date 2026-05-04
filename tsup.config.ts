import { defineConfig } from 'tsup';

export default defineConfig({
	entry: {
		index: 'src/index.ts',
		'Hooks/index': 'src/Hooks/index.ts',
		'components/index': 'src/components/index.ts',
		'Authorized/index': 'src/Authorized/index.ts',
		'MaterialComponents/index': 'src/MaterialComponents/index.ts',
		'utils/index': 'src/utils/index.ts',
	},
	outDir: 'dist',
	format: ['esm', 'cjs'],
	target: 'es2018',
	splitting: true,
	sourcemap: true,
	clean: true,
	dts: false,
	external: ['react', 'react-dom', '@material-ui/core', '@material-ui/icons', '@material-ui/lab', 'clsx', 'lodash.memoize', 'axios', 'jszip', 'date-fns', 'compressorjs'],
	treeshake: true,
	esbuildOptions(options) {
		options.jsx = 'automatic';
	},
	outExtension({ format }) {
		return { js: format === 'cjs' ? '.cjs' : '.js' };
	},
});
