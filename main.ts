// Node 22+ entry point. The website itself needs no compilation or dependencies.
import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const project = fileURLToPath(new URL('.', import.meta.url));
const output = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');
const appSource = resolve(project, 'app');
const shotsSource = resolve(project, 'screenshots');
const outputPrefix = output.endsWith(sep) ? output : output + sep;
if (output === resolve(project) || [appSource, shotsSource].some(source => output === source || output.startsWith(source + sep)) || resolve(project).startsWith(outputPrefix)) {
  throw new Error('Choose an output directory outside app/ and screenshots/, separate from the project or its parent directories.');
}
mkdirSync(output, { recursive: true });
// Replace only generated artifacts so a failed rebuild cannot leave an old dossier.
for (const artifact of ['app', 'screenshots', 'dossier.json']) rmSync(join(output, artifact), { recursive: true, force: true });
cpSync(join(project, 'app'), join(output, 'app'), { recursive: true });
mkdirSync(join(output, 'screenshots'), { recursive: true });
if (existsSync(join(project, 'screenshots'))) {
  cpSync(join(project, 'screenshots'), join(output, 'screenshots'), { recursive: true });
}
try {
  const dossier = buildDossier(output, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  });
  writeFileSync(join(output, 'dossier.json'), dossier);
  console.log(`Hearth packaged: ${join(output, 'dossier.json')}`);
} catch (error) {
  console.error(`Dossier could not be built: ${error instanceof Error ? error.message : error}`);
  if (error instanceof Error && error.message.includes('screenshots')) {
    console.error('Supply the externally captured PNG/JPEG images in screenshots/, then rerun. This build never generates screenshots.');
  }
  process.exitCode = 1;
}
