import esbuild from 'esbuild';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

/**
 * Shared esbuild configuration for Electron main and preload processes.
 * Bundling to CommonJS (.cjs) ensures sandboxed preloads do not require relative runtime modules.
 */
export function createElectronBuildOptions(isDev = false) {
  const shared = {
    bundle: true,
    platform: 'node',
    format: 'cjs',
    target: 'node20',
    sourcemap: true,
    minify: !isDev,
    external: ['electron'],
    tsconfig: undefined,
    logLevel: 'info',
  };

  return {
    main: {
      ...shared,
      entryPoints: [path.join(rootDir, 'src/main/index.ts')],
      outfile: path.join(rootDir, 'dist-electron/main/index.cjs'),
      tsconfig: path.join(rootDir, 'tsconfig.main.json'),
    },
    preload: {
      ...shared,
      entryPoints: [path.join(rootDir, 'src/preload/index.ts')],
      outfile: path.join(rootDir, 'dist-electron/preload/index.cjs'),
      tsconfig: path.join(rootDir, 'tsconfig.preload.json'),
    },
  };
}

export async function buildElectron(isDev = false) {
  const options = createElectronBuildOptions(isDev);
  await Promise.all([esbuild.build(options.main), esbuild.build(options.preload)]);
}

const isDirectExecution =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectExecution) {
  buildElectron(false).catch((error) => {
    console.error('[build-electron] Failed:', error);
    process.exit(1);
  });
}
