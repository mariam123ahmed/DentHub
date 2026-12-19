// Runs every tests/*.test.ts with tsx on any OS (Windows shells do not expand the glob themselves).
import { readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

const files = readdirSync('tests').filter((f) => f.endsWith('.test.ts')).map((f) => `tests/${f}`);
if (files.length === 0) {
  console.log('No tests found.');
  process.exit(0);
}
const r = spawnSync('npx', ['tsx', '--test', ...files], { stdio: 'inherit', shell: process.platform === 'win32' });
process.exit(r.status ?? 1);
