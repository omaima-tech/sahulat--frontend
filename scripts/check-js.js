import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import esbuild from 'esbuild';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const frontendRoot = path.resolve(__dirname, '..');

const IGNORED_DIRS = new Set(['node_modules', 'dist', '.vercel', '.git']);

function collectJsFiles(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (IGNORED_DIRS.has(entry.name)) continue;
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      collectJsFiles(fullPath, out);
    } else if (entry.name.endsWith('.js') || entry.name.endsWith('.jsx')) {
      out.push(fullPath);
    }
  }
  return out;
}

const files = collectJsFiles(frontendRoot);
let failures = 0;

for (const file of files) {
  const code = fs.readFileSync(file, 'utf8');
  const loader = file.endsWith('.jsx') ? 'jsx' : 'js';
  try {
    esbuild.transformSync(code, {
      loader,
      jsx: 'automatic',
      sourcefile: path.relative(frontendRoot, file),
    });
  } catch (err) {
    failures += 1;
    console.error(`Syntax check failed in ${path.relative(frontendRoot, file)}:`);
    console.error(err.message);
  }
}

if (failures > 0) {
  process.exit(1);
}

console.log(`Checked ${files.length} JavaScript/JSX files in frontend/ — 0 errors.`);
