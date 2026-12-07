import { spawn } from 'node:child_process';
import { createServer } from 'vite';
import esbuild from 'esbuild';
import electronPath from 'electron';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createElectronBuildOptions } from './build-electron.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

let electronProcess = null;
let isShuttingDown = false;

async function startDev() {
  const viteServer = await createServer({
    configFile: path.join(rootDir, 'vite.config.ts'),
  });
  await viteServer.listen();

  const address = viteServer.httpServer?.address();
  const port = typeof address === 'object' && address ? address.port : 5173;
  const devServerUrl = `http://localhost:${port}`;
  console.log(`[dev] Vite renderer server running at ${devServerUrl}`);

  const options = createElectronBuildOptions(true);

  const restartElectron = () => {
    if (isShuttingDown) return;

    if (electronProcess) {
      electronProcess.removeAllListeners('exit');
      electronProcess.kill();
      electronProcess = null;
    }

    electronProcess = spawn(String(electronPath), ['.'], {
      cwd: rootDir,
      stdio: 'inherit',
      env: {
        ...process.env,
        VITE_DEV_SERVER_URL: devServerUrl,
      },
    });

    electronProcess.on('exit', (code) => {
      if (!isShuttingDown) {
        console.log(`[dev] Electron exited with code ${code ?? 0}`);
        shutdown(code ?? 0);
      }
    });
  };

  let mainContext = null;
  let preloadContext = null;

  const shutdown = async (exitCode = 0) => {
    if (isShuttingDown) return;
    isShuttingDown = true;

    if (electronProcess) {
      electronProcess.kill();
      electronProcess = null;
    }

    await Promise.allSettled([
      mainContext?.dispose(),
      preloadContext?.dispose(),
      viteServer.close(),
    ]);

    process.exit(exitCode);
  };

  process.on('SIGINT', () => shutdown(0));
  process.on('SIGTERM', () => shutdown(0));

  let initialBuildDone = false;

  const watchPlugin = {
    name: 'restart-electron-on-rebuild',
    setup(build) {
      build.onEnd((result) => {
        if (result.errors.length > 0) return;
        if (initialBuildDone) {
          console.log('[dev] Electron bundle rebuilt, restarting Electron...');
          restartElectron();
        }
      });
    },
  };

  mainContext = await esbuild.context({
    ...options.main,
    plugins: [watchPlugin],
  });
  preloadContext = await esbuild.context({
    ...options.preload,
    plugins: [watchPlugin],
  });

  await Promise.all([mainContext.rebuild(), preloadContext.rebuild()]);
  initialBuildDone = true;

  await Promise.all([mainContext.watch(), preloadContext.watch()]);
  restartElectron();
}

startDev().catch((error) => {
  console.error('[dev] Fatal startup error:', error);
  process.exit(1);
});
