import { createServer } from 'vite';
import * as esbuild from 'esbuild';
import { spawn } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

async function start() {
  // 1. Build main and preload
  console.log('📦 Building Electron main & preload...');
  await esbuild.build({
    entryPoints: [path.join(rootDir, 'src/main/index.ts')],
    bundle: true,
    platform: 'node',
    target: 'node20',
    format: 'cjs',
    outfile: path.join(rootDir, 'dist/main/index.cjs'),
    external: ['electron']
  });

  await esbuild.build({
    entryPoints: [path.join(rootDir, 'src/preload/index.ts')],
    bundle: true,
    platform: 'node',
    target: 'node20',
    format: 'cjs',
    outfile: path.join(rootDir, 'dist/preload/index.cjs'),
    external: ['electron']
  });

  // 2. Start Vite dev server
  console.log('⚡ Starting Vite dev server...');
  const server = await createServer({
    configFile: path.join(rootDir, 'vite.config.ts'),
    server: { port: 5180 }
  });
  await server.listen();
  console.log('✅ Vite dev server ready at http://localhost:5180');

  // 3. Launch Electron
  console.log('🚀 Launching Electron...');
  const electronPath = process.platform === 'win32' ? path.join(rootDir, 'node_modules', '.bin', 'electron.cmd') : path.join(rootDir, 'node_modules', '.bin', 'electron');
  const electronProcess = spawn(electronPath, ['.'], {
    cwd: rootDir,
    stdio: 'inherit',
    shell: true,
    env: {
      ...process.env,
      VITE_DEV_SERVER_URL: 'http://localhost:5180'
    }
  });

  electronProcess.on('close', () => {
    server.close();
    process.exit();
  });
}

start().catch(err => {
  console.error('Fatal error starting dev environment:', err);
  process.exit(1);
});
