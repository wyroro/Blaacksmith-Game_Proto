import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';

type CategoryKey =
  | 'metals'
  | 'weapons'
  | 'cores'
  | 'gear'
  | 'organicMaterials'
  | 'enchantmentsAndCatalysts'
  | 'legendaryNpcs';

interface CategoryConfig {
  key: CategoryKey;
  label: string;
  folder: string;
  requiredFields: string[];
}

interface ParsedEntry {
  id: string;
  title: string;
  filePath: string;
  wikilinks: string[];
  summary: string;
  [key: string]: unknown;
}

interface ValidationWarning {
  category: CategoryKey;
  filePath: string;
  message: string;
}

interface BrokenWikilinkWarning {
  category: CategoryKey;
  filePath: string;
  target: string;
}

interface WorldDatabase {
  meta: {
    generatedAt: string;
    version: string;
    counts: Record<CategoryKey, number> & { total: number };
    warnings: {
      validationCount: number;
      brokenWikilinkCount: number;
    };
  };
  metals: ParsedEntry[];
  weapons: ParsedEntry[];
  cores: ParsedEntry[];
  gear: ParsedEntry[];
  organicMaterials: ParsedEntry[];
  enchantmentsAndCatalysts: ParsedEntry[];
  legendaryNpcs: ParsedEntry[];
}

const VAULT_ROOT = process.cwd();
const OUTPUT_DIR = path.join(VAULT_ROOT, 'engine-data');
const OUTPUT_FILE = path.join(OUTPUT_DIR, 'world_database.json');

const IGNORED_DIRS = new Set([
  '.obsidian',
  '.git',
  '.agents',
  '.agent',
  'node_modules',
  'Templates',
  'engine-data',
  'scripts',
  'forge-simulator',
  'raw',
]);

const CATEGORIES: CategoryConfig[] = [
  {
    key: 'metals',
    label: 'Metals',
    folder: '01-Metals',
    requiredFields: ['metal_name', 'origin', 'rarity_tier', 'thermal_tier', 'mana_conductivity', 'base_stats'],
  },
  {
    key: 'weapons',
    label: 'Weapons',
    folder: '02-Weapons/Entries',
    requiredFields: ['item_name', 'category', 'rarity_tier', 'metals_used', 'core_used', 'is_unique_1_of_1'],
  },
  {
    key: 'cores',
    label: 'Cores',
    folder: '03-Cores/Entries',
    requiredFields: ['core_name', 'rarity_tier'],
  },
  {
    key: 'gear',
    label: 'Armor & Gear',
    folder: '04-Armor-and-Gear/Entries',
    requiredFields: ['item_name', 'category', 'rarity_tier', 'metals_used', 'core_used', 'is_unique_1_of_1'],
  },
  {
    key: 'organicMaterials',
    label: 'Organic Materials',
    folder: '11-Organic-Materials',
    requiredFields: ['title', 'category'],
  },
  {
    key: 'enchantmentsAndCatalysts',
    label: 'Enchantments & Catalysts',
    folder: '07-Enchantments-and-Catalysts',
    requiredFields: ['title', 'category'],
  },
  {
    key: 'legendaryNpcs',
    label: 'Legendary NPCs',
    folder: '10-World-and-NPCs/Legendary-NPCs',
    requiredFields: ['npc_name', 'rank', 'specialization', 'max_thermal_tier'],
  },
];

function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function walkMarkdownFiles(dirPath: string): string[] {
  if (!fs.existsSync(dirPath)) return [];
  const results: string[] = [];
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });

  for (const entry of entries) {
    if (IGNORED_DIRS.has(entry.name)) continue;
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkMarkdownFiles(fullPath));
    } else if (entry.isFile() && entry.name.toLowerCase().endsWith('.md')) {
      results.push(fullPath);
    }
  }
  return results.sort((a, b) => a.localeCompare(b));
}

function isMasterIndexFile(fileName: string): boolean {
  const lower = fileName.toLowerCase();
  return lower.includes('master index') || lower === 'index.md' || lower.includes('template -');
}

function extractWikilinks(markdownBody: string): string[] {
  const regex = /\[\[([^\]\|#]+)(?:#[^\]\|]+)?(?:\|[^\]]+)?\]\]/g;
  const links = new Set<string>();
  let match: RegExpExecArray | null;
  while ((match = regex.exec(markdownBody)) !== null) {
    const target = match[1].trim();
    if (target.length > 0) {
      links.add(target);
    }
  }
  return Array.from(links);
}

function cleanMarkdownInline(text: string): string {
  return text
    .replace(/\[\[([^\]\|]+)\|([^\]]+)\]\]/g, '$2')
    .replace(/\[\[([^\]]+)\]\]/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractSummary(markdownBody: string): string {
  const lines = markdownBody.split(/\r?\n/);
  const paragraphLines: string[] = [];
  let inCodeBlock = false;

  for (const rawLine of lines) {
    const line = rawLine.trim();

    if (line.startsWith('```')) {
      inCodeBlock = !inCodeBlock;
      continue;
    }
    if (inCodeBlock) continue;

    // Skip headings, horizontal rules, table rows, and callout title headers
    if (
      line.startsWith('#') ||
      line === '---' ||
      line.startsWith('|') ||
      /^>\s*\[![a-zA-Z-]+\]/.test(line)
    ) {
      if (paragraphLines.length > 0) break;
      continue;
    }

    if (line.length === 0) {
      if (paragraphLines.length > 0) break;
      continue;
    }

    // Allow callout body lines (> text) as summary if it's the first prose block
    const stripped = line.replace(/^>\s*/, '').trim();
    if (stripped.length === 0 || stripped.startsWith('- ') || stripped.startsWith('* ')) {
      if (paragraphLines.length > 0) break;
      continue;
    }

    paragraphLines.push(stripped);
  }

  return cleanMarkdownInline(paragraphLines.join(' '));
}

function buildVaultBasenameIndex(rootDir: string): Set<string> {
  const allFiles = walkMarkdownFiles(rootDir);
  const basenames = new Set<string>();
  for (const file of allFiles) {
    basenames.add(path.basename(file, '.md'));
  }
  // Include Templates basenames too so links to [[Template - ...]] resolve cleanly
  const templatesDir = path.join(rootDir, 'Templates');
  if (fs.existsSync(templatesDir)) {
    for (const entry of fs.readdirSync(templatesDir, { withFileTypes: true })) {
      if (entry.isFile() && entry.name.toLowerCase().endsWith('.md')) {
        basenames.add(path.basename(entry.name, '.md'));
      }
    }
  }
  return basenames;
}

function computeDeterministicForgingLevel(frontmatter: Record<string, unknown>): number {
  const existing = frontmatter.forging_level;
  if (typeof existing === 'number' && Number.isFinite(existing)) {
    return Math.min(100, Math.max(1, Math.round(existing)));
  }
  if (typeof existing === 'string') {
    const parsed = Number.parseInt(existing.replace(/[^0-9]/g, ''), 10);
    if (Number.isFinite(parsed) && parsed >= 1) {
      return Math.min(100, Math.max(1, parsed));
    }
  }

  // Deterministic fallback based on Thermal Tier, Rarity, Volatility & Hardness
  const tRaw = String(frontmatter.thermal_tier ?? 'T1');
  const tMatch = tRaw.match(/(\d)/);
  const tier = tMatch ? Math.min(5, Math.max(1, Number.parseInt(tMatch[1], 10))) : 1;

  const ranges: Record<number, [number, number]> = {
    1: [1, 20],
    2: [21, 45],
    3: [46, 70],
    4: [71, 89],
    5: [90, 100],
  };
  const [minLvl, maxLvl] = ranges[tier] ?? [1, 20];

  const baseStats = (frontmatter.base_stats ?? {}) as Record<string, unknown>;
  const vol = Number(baseStats.volatility ?? 20) || 20;
  const hrd = Number(baseStats.hardness ?? 50) || 50;
  const rarityStr = String(frontmatter.rarity_tier ?? 'Normal').toLowerCase();
  const rarityWeight = rarityStr.includes('cosmic')
    ? 1.0
    : rarityStr.includes('godly')
    ? 0.9
    : rarityStr.includes('myth')
    ? 0.78
    : rarityStr.includes('legend')
    ? 0.65
    : rarityStr.includes('epic')
    ? 0.5
    : rarityStr.includes('rare')
    ? 0.35
    : rarityStr.includes('uncommon')
    ? 0.25
    : 0.1;

  const complexityRatio = Math.min(
    1,
    Math.max(0, rarityWeight * 0.55 + (vol / 100) * 0.3 + (hrd / 100) * 0.15)
  );
  return Math.round(minLvl + complexityRatio * (maxLvl - minLvl));
}

function isFieldMissing(data: Record<string, unknown>, field: string): boolean {
  if (!(field in data)) return true;
  const val = data[field];
  if (val === null || val === undefined) return true;
  if (typeof val === 'string' && val.trim().length === 0) return true;
  if (Array.isArray(val) && val.length === 0 && field === 'metals_used') return true;
  return false;
}

function run(): void {
  const vaultBasenames = buildVaultBasenameIndex(VAULT_ROOT);
  const validationWarnings: ValidationWarning[] = [];
  const brokenWikilinks: BrokenWikilinkWarning[] = [];

  const database: WorldDatabase = {
    meta: {
      generatedAt: new Date().toISOString(),
      version: '1.0.0',
      counts: {
        metals: 0,
        weapons: 0,
        cores: 0,
        gear: 0,
        organicMaterials: 0,
        enchantmentsAndCatalysts: 0,
        legendaryNpcs: 0,
        total: 0,
      },
      warnings: {
        validationCount: 0,
        brokenWikilinkCount: 0,
      },
    },
    metals: [],
    weapons: [],
    cores: [],
    gear: [],
    organicMaterials: [],
    enchantmentsAndCatalysts: [],
    legendaryNpcs: [],
  };

  const summaryTable: Array<{
    Category: string;
    Folder: string;
    Parsed: number;
    FieldWarnings: number;
    BrokenLinks: number;
  }> = [];

  for (const cfg of CATEGORIES) {
    const absFolder = path.join(VAULT_ROOT, cfg.folder);
    const mdFiles = walkMarkdownFiles(absFolder).filter(
      (f) => !isMasterIndexFile(path.basename(f))
    );

    let categoryFieldWarnings = 0;
    let categoryBrokenLinks = 0;

    for (const absFile of mdFiles) {
      const rawContent = fs.readFileSync(absFile, 'utf-8');
      const parsed = matter(rawContent);
      const frontmatter = (parsed.data ?? {}) as Record<string, unknown>;
      const relPath = path.relative(VAULT_ROOT, absFile).split(path.sep).join('/');
      const baseName = path.basename(absFile, '.md');
      const wikilinks = extractWikilinks(parsed.content);
      const summary = extractSummary(parsed.content);

      // Required YAML field validation
      for (const reqField of cfg.requiredFields) {
        if (isFieldMissing(frontmatter, reqField)) {
          categoryFieldWarnings++;
          validationWarnings.push({
            category: cfg.key,
            filePath: relPath,
            message: `Missing or empty required YAML field: "${reqField}"`,
          });
        }
      }

      // Wikilink target validation against entire vault
      for (const target of wikilinks) {
        if (!vaultBasenames.has(target)) {
          categoryBrokenLinks++;
          brokenWikilinks.push({
            category: cfg.key,
            filePath: relPath,
            target,
          });
        }
      }

      const entry: ParsedEntry = {
        id: slugify(baseName),
        title:
          String(
            frontmatter.metal_name ??
              frontmatter.item_name ??
              frontmatter.npc_name ??
              frontmatter.core_name ??
              frontmatter.title ??
              baseName
          ),
        filePath: relPath,
        ...frontmatter,
        ...(cfg.key === 'metals'
          ? { forging_level: computeDeterministicForgingLevel(frontmatter) }
          : {}),
        wikilinks,
        summary,
      };

      database[cfg.key].push(entry);
    }

    database.meta.counts[cfg.key] = database[cfg.key].length;
    database.meta.counts.total += database[cfg.key].length;

    summaryTable.push({
      Category: cfg.label,
      Folder: cfg.folder,
      Parsed: database[cfg.key].length,
      FieldWarnings: categoryFieldWarnings,
      BrokenLinks: categoryBrokenLinks,
    });
  }

  database.meta.warnings.validationCount = validationWarnings.length;
  database.meta.warnings.brokenWikilinkCount = brokenWikilinks.length;

  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(database, null, 2), 'utf-8');

  console.log('\n============================================================');
  console.log('  KHOR-VAEL VAULT-TO-JSON PARSER — BUILD SUMMARY');
  console.log('============================================================');
  console.table(summaryTable);
  console.log(`Total Entries Exported : ${database.meta.counts.total}`);
  console.log(`Output File            : ${path.relative(VAULT_ROOT, OUTPUT_FILE).split(path.sep).join('/')}`);

  if (validationWarnings.length > 0) {
    console.log(`\n[WARN] YAML Validation Warnings (${validationWarnings.length}):`);
    for (const w of validationWarnings) {
      console.log(`  - [${w.category}] ${w.filePath}: ${w.message}`);
    }
  } else {
    console.log('\n[OK] YAML Frontmatter Validation: 0 warnings!');
  }

  if (brokenWikilinks.length > 0) {
    // Group broken links by unique target for clean readability
    const byTarget = new Map<string, string[]>();
    for (const b of brokenWikilinks) {
      const arr = byTarget.get(b.target) ?? [];
      arr.push(b.filePath);
      byTarget.set(b.target, arr);
    }
    console.log(
      `\n[WARN] Unresolved / Forward Wikilinks (${brokenWikilinks.length} occurrences across ${byTarget.size} unique targets):`
    );
    for (const [target, files] of Array.from(byTarget.entries()).sort((a, b) => a[0].localeCompare(b[0]))) {
      console.log(`  - [[${target}]] (referenced in ${files.length} file${files.length > 1 ? 's' : ''})`);
    }
  } else {
    console.log('[OK] Wikilink Integrity: 0 broken links!');
  }

  console.log('============================================================\n');
}

run();
