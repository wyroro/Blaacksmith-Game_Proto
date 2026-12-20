import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const GODOT_DIR = path.join(ROOT, 'khor-vael-godot');
const SIM_PUBLIC = path.join(ROOT, 'forge-simulator', 'public', 'assets');
const UI_KIT_SCENES = path.join(SIM_PUBLIC, 'ui-kit', '01_scenes');

function copyDirFiles(srcDir: string, destDir: string, exts?: Set<string>): number {
  if (!fs.existsSync(srcDir)) return 0;
  fs.mkdirSync(destDir, { recursive: true });
  let count = 0;
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    if (!entry.isFile()) continue;
    const ext = path.extname(entry.name).toLowerCase();
    if (exts && !exts.has(ext)) continue;
    fs.copyFileSync(path.join(srcDir, entry.name), path.join(destDir, entry.name));
    count++;
  }
  return count;
}

function main() {
  const skipParse = process.argv.includes('--skip-parse');
  if (!skipParse) {
    console.log('[1/3] Running Vault-to-JSON parser (Obsidian -> engine-data/world_database.json)...');
    execSync('npx tsx scripts/vaultParser.ts', { cwd: ROOT, stdio: 'inherit' });
  }

  console.log('\n[2/3] Syncing world_database.json -> khor-vael-godot/data/...');
  const srcJson = path.join(ROOT, 'engine-data', 'world_database.json');
  const destDataDir = path.join(GODOT_DIR, 'data');
  fs.mkdirSync(destDataDir, { recursive: true });
  fs.copyFileSync(srcJson, path.join(destDataDir, 'world_database.json'));

  const db = JSON.parse(fs.readFileSync(srcJson, 'utf-8')) as {
    meta?: { counts?: Record<string, number> };
  };

  console.log('[3/3] Syncing visual assets -> khor-vael-godot/assets/...');
  const imgExts = new Set(['.png', '.jpg', '.jpeg', '.webp']);

  const scenesDest = path.join(GODOT_DIR, 'assets', 'scenes');
  fs.mkdirSync(scenesDest, { recursive: true });
  let sceneCount = copyDirFiles(UI_KIT_SCENES, scenesDest, imgExts);
  // Also copy forge-anvil-closeup.jpg & forge-hall-bg.jpg from SIM_PUBLIC root
  for (const extra of ['forge-anvil-closeup.jpg', 'forge-hall-bg.jpg', 'scene-home-hearth.jpg', 'scene-mining-cave.jpg', 'scene-forging-outdoor.jpg', 'scene-weapon-shop.jpg']) {
    const p = path.join(SIM_PUBLIC, extra);
    if (fs.existsSync(p) && !fs.existsSync(path.join(scenesDest, extra))) {
      fs.copyFileSync(p, path.join(scenesDest, extra));
      sceneCount++;
    }
  }

  const charsCount = copyDirFiles(path.join(SIM_PUBLIC, 'chars'), path.join(GODOT_DIR, 'assets', 'chars'), imgExts);
  const metalsCount = copyDirFiles(path.join(SIM_PUBLIC, 'metals'), path.join(GODOT_DIR, 'assets', 'metals'), imgExts);
  const formsCount = copyDirFiles(path.join(SIM_PUBLIC, 'forms'), path.join(GODOT_DIR, 'assets', 'forms'), imgExts);
  const skillsCount = copyDirFiles(path.join(SIM_PUBLIC, 'skills'), path.join(GODOT_DIR, 'assets', 'skills'), imgExts);

  console.log('\n============================================================');
  console.log('  OBSIDIAN VAULT -> GODOT 4 SYNC COMPLETE');
  console.log('============================================================');
  console.log(`JSON Entries Synced : ${db.meta?.counts?.total ?? '?'} (Metals: ${db.meta?.counts?.metals ?? '?'}, Cores: ${db.meta?.counts?.cores ?? '?'}, NPCs: ${db.meta?.counts?.legendaryNpcs ?? '?'})`);
  console.log(`Scene Backgrounds   : ${sceneCount}`);
  console.log(`Blacksmith Poses    : ${charsCount}`);
  console.log(`Metal Icons (PNG)   : ${metalsCount}`);
  console.log(`Form Icons (PNG)    : ${formsCount}`);
  console.log(`Skill Icons (PNG)   : ${skillsCount}`);
  console.log(`Target Project      : ${GODOT_DIR}`);
  console.log('============================================================\n');
}

main();
