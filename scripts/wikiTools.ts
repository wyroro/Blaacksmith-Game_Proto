import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';

const VAULT_ROOT = process.cwd();
const INDEX_FILE = path.join(VAULT_ROOT, 'index.md');
const LOG_FILE = path.join(VAULT_ROOT, 'log.md');
const RAW_DIR = path.join(VAULT_ROOT, 'raw');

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
  'khor-vael-godot',
  'blender-pipeline',
  'khor-vael-ui-all-set',
  'raw',
]);

const SYSTEM_ROOT_FILES = new Set([
  'index.md',
  'log.md',
  'AGENTS.md',
  'CLAUDE.md',
  'GEMINI.md',
  'README.md',
  'Welcome.md',
]);

const ORPHAN_EXEMPT_BASENAMES = new Set([
  '00-START-HERE',
  'index',
  'log',
  'AGENTS',
  'CLAUDE',
  'GEMINI',
  'Welcome',
  'UI_DESIGN_SYSTEM',
  'README',
]);

interface WikiPage {
  absPath: string;
  relPath: string;
  basename: string;
  title: string;
  section: string;
  frontmatter: Record<string, unknown>;
  hasFrontmatter: boolean;
  body: string;
  summary: string;
  headings: string[];
  tags: string[];
  wikilinks: string[];
  wordCount: number;
}

function getLocalDateISO(): string {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function toPosix(p: string): string {
  return p.split(path.sep).join('/');
}

function walkMarkdownFiles(dirPath: string, skipIgnored = true): string[] {
  if (!fs.existsSync(dirPath)) return [];
  const results: string[] = [];
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  for (const entry of entries) {
    if (skipIgnored && IGNORED_DIRS.has(entry.name)) continue;
    if (entry.name.startsWith('.') && entry.name !== '.gitkeep') continue;
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkMarkdownFiles(fullPath, skipIgnored));
    } else if (entry.isFile() && entry.name.toLowerCase().endsWith('.md')) {
      results.push(fullPath);
    }
  }
  return results.sort((a, b) => a.localeCompare(b));
}

function walkRawSourceFiles(): string[] {
  if (!fs.existsSync(RAW_DIR)) return [];
  const results: string[] = [];
  const walk = (dir: string) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.name === 'assets' || entry.name === '.gitkeep' || entry.name === 'README.md') {
        continue;
      }
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full);
      } else if (entry.isFile()) {
        results.push(toPosix(path.relative(VAULT_ROOT, full)));
      }
    }
  };
  walk(RAW_DIR);
  return results.sort((a, b) => a.localeCompare(b));
}

function stripCodeBlocks(markdown: string): string {
  return markdown.replace(/```[\s\S]*?```/g, '').replace(/`[^`\n]+`/g, '');
}

function extractWikilinks(markdownBody: string): string[] {
  const cleaned = stripCodeBlocks(markdownBody);
  const regex = /\[\[([^\]\|#]+)(?:#[^\]\|]+)?(?:\|[^\]]+)?\]\]/g;
  const links = new Set<string>();
  let match: RegExpExecArray | null;
  while ((match = regex.exec(cleaned)) !== null) {
    const target = match[1].trim();
    if (target.length > 0 && !target.includes('{{')) {
      links.add(target);
    }
  }
  return Array.from(links);
}

function extractHeadings(markdownBody: string): string[] {
  const headings: string[] = [];
  let inCode = false;
  for (const line of markdownBody.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (trimmed.startsWith('```')) {
      inCode = !inCode;
      continue;
    }
    if (inCode) continue;
    const m = trimmed.match(/^#{1,4}\s+(.+)$/);
    if (m) headings.push(m[1].trim());
  }
  return headings;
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

function extractSummary(markdownBody: string, maxLen = 155): string {
  const lines = markdownBody.split(/\r?\n/);
  const parts: string[] = [];
  let inCode = false;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (line.startsWith('```')) {
      inCode = !inCode;
      continue;
    }
    if (inCode) continue;
    if (
      line.startsWith('#') ||
      line === '---' ||
      line.startsWith('|') ||
      /^>\s*\[![a-zA-Z-]+\]/.test(line)
    ) {
      if (parts.length > 0) break;
      continue;
    }
    if (line.length === 0) {
      if (parts.length > 0) break;
      continue;
    }
    const stripped = line.replace(/^>\s*/, '').trim();
    if (stripped.length === 0 || stripped.startsWith('- ') || stripped.startsWith('* ')) {
      if (parts.length > 0) break;
      continue;
    }
    parts.push(stripped);
  }

  const clean = cleanMarkdownInline(parts.join(' '));
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, maxLen - 1).trimEnd()}…`;
}

function normalizeTags(raw: unknown): string[] {
  if (Array.isArray(raw)) {
    return raw.map((t) => String(t).trim()).filter(Boolean);
  }
  if (typeof raw === 'string') {
    return raw
      .split(/[,\s]+/)
      .map((t) => t.replace(/^#/, '').trim())
      .filter(Boolean);
  }
  return [];
}

function classifySection(relPath: string): string {
  const parts = relPath.split('/');
  if (parts.length === 1) return '00-Root';
  if (parts[0] === 'wiki') {
    if (parts[1] === 'sources') return 'wiki/sources';
    if (parts[1] === 'concepts') return 'wiki/concepts';
    if (parts[1] === 'entities') return 'wiki/entities';
    if (parts[1] === 'syntheses') return 'wiki/syntheses';
    return 'wiki';
  }
  return parts[0];
}

function loadWikiPages(includeSystemRoot = false): WikiPage[] {
  const files = walkMarkdownFiles(VAULT_ROOT, true);
  const pages: WikiPage[] = [];

  for (const absPath of files) {
    const relPath = toPosix(path.relative(VAULT_ROOT, absPath));
    const fileName = path.basename(absPath);
    if (!includeSystemRoot && SYSTEM_ROOT_FILES.has(relPath)) continue;
    if (relPath === 'wiki/README.md') continue;

    const raw = fs.readFileSync(absPath, 'utf-8').replace(/^\uFEFF/, '');
    let frontmatter: Record<string, unknown> = {};
    let body = raw;
    try {
      const parsed = matter(raw);
      frontmatter = (parsed.data ?? {}) as Record<string, unknown>;
      body = parsed.content;
    } catch {
      frontmatter = {};
      body = raw;
    }
    const hasFrontmatter = Object.keys(frontmatter).length > 0;

    const basename = path.basename(absPath, '.md');
    const title = String(
      frontmatter.metal_name ??
        frontmatter.item_name ??
        frontmatter.npc_name ??
        frontmatter.core_name ??
        frontmatter.title ??
        basename
    );
    const words = body
      .replace(/```[\s\S]*?```/g, ' ')
      .trim()
      .split(/\s+/)
      .filter(Boolean);

    pages.push({
      absPath,
      relPath,
      basename,
      title,
      section: classifySection(relPath),
      frontmatter,
      hasFrontmatter,
      body,
      summary: extractSummary(body),
      headings: extractHeadings(body),
      tags: normalizeTags(frontmatter.tags),
      wikilinks: extractWikilinks(body),
      wordCount: words.length,
    });
  }

  return pages;
}

function getAllValidWikilinkTargets(): Set<string> {
  const targets = new Set<string>();
  const allCompiled = walkMarkdownFiles(VAULT_ROOT, true);
  for (const f of allCompiled) {
    const rel = toPosix(path.relative(VAULT_ROOT, f));
    targets.add(path.basename(f, '.md'));
    targets.add(rel.replace(/\.md$/i, ''));
  }
  const templatesDir = path.join(VAULT_ROOT, 'Templates');
  if (fs.existsSync(templatesDir)) {
    for (const entry of fs.readdirSync(templatesDir, { withFileTypes: true })) {
      if (entry.isFile() && entry.name.toLowerCase().endsWith('.md')) {
        targets.add(path.basename(entry.name, '.md'));
      }
    }
  }
  const rawReadme = path.join(RAW_DIR, 'README.md');
  if (fs.existsSync(rawReadme)) {
    targets.add('raw/README');
  }
  return targets;
}

function findUnprocessedRawSources(pages: WikiPage[]): string[] {
  const rawFiles = walkRawSourceFiles();
  if (rawFiles.length === 0) return [];

  const sourcePages = pages.filter((p) => p.relPath.startsWith('wiki/sources/'));
  const referenced = new Set<string>();

  for (const p of sourcePages) {
    if (typeof p.frontmatter.source_path === 'string') {
      referenced.add(toPosix(p.frontmatter.source_path.trim()));
    }
    if (Array.isArray(p.frontmatter.sources)) {
      for (const s of p.frontmatter.sources) {
        referenced.add(toPosix(String(s).trim()));
      }
    }
    for (const rawFile of rawFiles) {
      if (p.body.includes(rawFile) || p.body.includes(path.basename(rawFile))) {
        referenced.add(rawFile);
      }
    }
  }

  return rawFiles.filter((rf) => !referenced.has(rf));
}

function getRecentLogEntries(limit = 5): string[] {
  if (!fs.existsSync(LOG_FILE)) return [];
  const lines = fs.readFileSync(LOG_FILE, 'utf-8').split(/\r?\n/);
  const headers = lines.filter((l) => /^## \[/.test(l));
  return headers.slice(-limit);
}

// ============================================================================
// COMMAND: status
// ============================================================================
function cmdStatus(): void {
  const pages = loadWikiPages(false);
  const rawFiles = walkRawSourceFiles();
  const unprocessed = findUnprocessedRawSources(pages);
  const recentLogs = getRecentLogEntries(5);

  const countsBySection = new Map<string, number>();
  for (const p of pages) {
    countsBySection.set(p.section, (countsBySection.get(p.section) ?? 0) + 1);
  }

  console.log('\n============================================================');
  console.log('  LLM WIKI STATUS — BLACKSMITH ENGINE & KNOWLEDGE VAULT');
  console.log('============================================================');
  console.log(`Compiled Wiki Pages : ${pages.length}`);
  console.log(`Raw Sources (raw/)  : ${rawFiles.length} (${unprocessed.length} unprocessed)`);
  console.log(`Index File          : ${fs.existsSync(INDEX_FILE) ? 'present (index.md)' : 'MISSING'}`);
  console.log(`Log File            : ${fs.existsSync(LOG_FILE) ? 'present (log.md)' : 'MISSING'}`);

  console.log('\nPages by Section:');
  for (const [sec, count] of Array.from(countsBySection.entries()).sort((a, b) =>
    a[0].localeCompare(b[0])
  )) {
    console.log(`  - ${sec.padEnd(32)} ${count}`);
  }

  if (unprocessed.length > 0) {
    console.log('\nUnprocessed Raw Sources (ready to ingest):');
    for (const f of unprocessed) {
      console.log(`  - ${f}`);
    }
  } else {
    console.log('\nUnprocessed Raw Sources: none (drop articles/papers/notes into raw/ to ingest)');
  }

  console.log('\nRecent Log Entries (log.md):');
  if (recentLogs.length === 0) {
    console.log('  (no entries yet)');
  } else {
    for (const entry of recentLogs) {
      console.log(`  ${entry}`);
    }
  }
  console.log('============================================================\n');
}

// ============================================================================
// COMMAND: search
// ============================================================================
function cmdSearch(args: string[]): void {
  let limit = 10;
  const queryParts: string[] = [];

  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--limit' && args[i + 1]) {
      limit = Math.max(1, Number.parseInt(args[i + 1], 10) || 10);
      i++;
    } else {
      queryParts.push(args[i]);
    }
  }

  const query = queryParts.join(' ').trim();
  if (!query) {
    console.error('Usage: npm run wiki:search -- "<query>" [--limit 10]');
    process.exit(1);
  }

  const queryLower = query.toLowerCase();
  const terms = Array.from(
    new Set(
      queryLower
        .split(/[^a-z0-9\-_]+/)
        .map((t) => t.trim())
        .filter((t) => t.length >= 2)
    )
  );

  const pages = loadWikiPages(false);
  const scored: Array<{
    page: WikiPage;
    score: number;
    matchedTerms: number;
    snippet: string;
  }> = [];

  for (const page of pages) {
    const titleLower = `${page.title} ${page.basename}`.toLowerCase();
    const tagsLower = page.tags.join(' ').toLowerCase();
    const headingsLower = page.headings.join(' | ').toLowerCase();
    const bodyLower = page.body.toLowerCase();

    let score = 0;
    let matchedTerms = 0;

    if (titleLower.includes(queryLower)) score += 22;
    if (bodyLower.includes(queryLower)) score += 10;

    for (const term of terms) {
      let termHit = false;
      if (titleLower.includes(term)) {
        score += 12;
        termHit = true;
      }
      if (tagsLower.includes(term)) {
        score += 6;
        termHit = true;
      }
      if (headingsLower.includes(term)) {
        score += 5;
        termHit = true;
      }

      // Count occurrences in body
      let count = 0;
      let idx = 0;
      while ((idx = bodyLower.indexOf(term, idx)) !== -1) {
        count++;
        idx += term.length;
        if (count >= 40) break;
      }
      if (count > 0) {
        score += 1.8 * Math.log2(1 + count);
        termHit = true;
      }
      if (termHit) matchedTerms++;
    }

    if (terms.length > 1 && matchedTerms === terms.length) {
      score += 8;
    }

    if (score > 0) {
      // Build snippet around first hit in body
      let bestPos = bodyLower.indexOf(queryLower);
      if (bestPos === -1) {
        for (const term of terms) {
          const p = bodyLower.indexOf(term);
          if (p !== -1) {
            bestPos = p;
            break;
          }
        }
      }
      let snippet = page.summary;
      if (bestPos !== -1) {
        const start = Math.max(0, bestPos - 70);
        const end = Math.min(page.body.length, bestPos + 150);
        snippet = cleanMarkdownInline(page.body.slice(start, end));
        if (start > 0) snippet = `…${snippet}`;
        if (end < page.body.length) snippet = `${snippet}…`;
      }

      scored.push({ page, score, matchedTerms, snippet });
    }
  }

  scored.sort((a, b) => b.score - a.score || b.matchedTerms - a.matchedTerms);
  const top = scored.slice(0, limit);

  console.log(`\nSearch: "${query}" — ${scored.length} matching page(s) (showing top ${top.length})\n`);
  if (top.length === 0) {
    console.log('  No matches found.');
    return;
  }

  top.forEach((item, i) => {
    console.log(
      `${i + 1}. [[${item.page.basename}]]  (score: ${item.score.toFixed(1)}, path: ${item.page.relPath})`
    );
    if (item.page.tags.length > 0) {
      console.log(`   tags: ${item.page.tags.slice(0, 6).join(', ')}`);
    }
    if (item.snippet) {
      console.log(`   ${item.snippet}`);
    }
    console.log('');
  });
}

// ============================================================================
// COMMAND: index
// ============================================================================
const SECTION_ORDER: Array<{ key: string; title: string; description: string }> = [
  {
    key: 'wiki/sources',
    title: 'Compiled Sources (`wiki/sources/`)',
    description: 'LLM-compiled summaries & takeaways from immutable raw sources in `raw/`.',
  },
  {
    key: 'wiki/concepts',
    title: 'Concepts & Theory (`wiki/concepts/`)',
    description: 'Cross-cutting concepts, mechanics patterns, and evolving research notes.',
  },
  {
    key: 'wiki/entities',
    title: 'General Entities (`wiki/entities/`)',
    description: 'Tracked games, tools, frameworks, references, and entities outside canonical parser folders.',
  },
  {
    key: 'wiki/syntheses',
    title: 'Syntheses & Filed Queries (`wiki/syntheses/`)',
    description: 'Reusable comparisons, query answers, architecture studies, and lint reports compounded back into the wiki.',
  },
  {
    key: '12-World-Bible',
    title: 'World Bible (`12-World-Bible/`)',
    description: 'Cosmology, history, geography, social law, macro map, races, and legendary forge gods of Khor-Vael.',
  },
  {
    key: '00-Core',
    title: 'Core Engine Architecture (`00-Core/`)',
    description: 'Foundational game engine philosophy, Trinity architecture, metallurgy math, enhancement, economy, and master indices.',
  },
  {
    key: '01-Metals',
    title: 'Metals Catalog (`01-Metals/`)',
    description: 'Canonical terrestrial, meteoric, extraterrestrial, and abyssal/wonder metals.',
  },
  {
    key: '02-Weapons',
    title: 'Canonical Weapons (`02-Weapons/`)',
    description: 'Individual weapon blueprints and canonical armaments.',
  },
  {
    key: '03-Cores',
    title: 'Cores Catalog (`03-Cores/`)',
    description: 'Energy/magic cores powering Trinity weapons and gear.',
  },
  {
    key: '04-Armor-and-Gear',
    title: 'Armor, Shields, Relics & Tools (`04-Armor-and-Gear/`)',
    description: 'Modular 3-layer armor system, blueprints, and utility forge gear.',
  },
  {
    key: '05-Freeform-Sandbox',
    title: 'Freeform Kitbashing & Sandbox (`05-Freeform-Sandbox/`)',
    description: 'Open-ended crafting rules, trait matrices, and impossibility laws.',
  },
  {
    key: '06-Primordial-Weapons',
    title: 'Primordial Weapons — The Unforged (`06-Primordial-Weapons/`)',
    description: 'Five cosmic 1-of-1 world-anchor weapons forged by Valkor (0% kitbashing).',
  },
  {
    key: '07-Enchantments-and-Catalysts',
    title: 'Catalysts, Runes & Enchantments (`07-Enchantments-and-Catalysts/`)',
    description: 'Flux/quench media, rune engravings, and soul-infusion enchantments.',
  },
  {
    key: '08-Blacksmiths-and-Guilds',
    title: 'Blacksmiths, Ranks & Constellation (`08-Blacksmiths-and-Guilds/`)',
    description: 'Smith progression, leveling, rare specializations, and passive constellation web.',
  },
  {
    key: '09-Tech-Specs',
    title: 'Technical Specifications & Simulator (`09-Tech-Specs/`)',
    description: 'Implementation blueprints for the Forging Simulator, Constellation App, and Vault Parser.',
  },
  {
    key: '10-World-and-NPCs',
    title: 'Factions, World Events & Legendary NPCs (`10-World-and-NPCs/`)',
    description: 'Customer order loops, major factions, dynamic world events, and legendary smith profiles.',
  },
  {
    key: '11-Organic-Materials',
    title: 'Organic & Non-Metal Materials (`11-Organic-Materials/`)',
    description: 'Fantasy flora, monster fauna parts, and human/taboo soul-link materials.',
  },
  {
    key: '00-Root',
    title: 'Vault Dashboards & Root Docs',
    description: 'Top-level entry points and shared design system documents.',
  },
];

function buildIndexMarkdown(pages: WikiPage[]): string {
  const today = getLocalDateISO();
  const rawFiles = walkRawSourceFiles();
  const bySection = new Map<string, WikiPage[]>();

  for (const p of pages) {
    const arr = bySection.get(p.section) ?? [];
    arr.push(p);
    bySection.set(p.section, arr);
  }

  const lines: string[] = [
    '---',
    'title: "Master Wiki Index"',
    'category: "LLM Wiki Infrastructure"',
    'type: "index"',
    'status: "Active"',
    `updated: "${today}"`,
    `page_count: ${pages.length}`,
    `raw_source_count: ${rawFiles.length}`,
    'tags:',
    '  - llm-wiki',
    '  - index',
    '  - catalog',
    '---',
    '',
    '# Master Wiki Index',
    '',
    '> [!abstract] Content-Oriented Catalog (LLM Wiki Layer)',
    '> Read this index first on any **Query** to locate relevant pages without scanning every file. Updated automatically via `npm run wiki:index -- --write` or maintained on every **Ingest**.',
    '',
    '| Metric | Count | Quick Link |',
    '| :--- | :---: | :--- |',
    `| **Compiled Wiki Pages** | \`${pages.length}\` | [[00-START-HERE\\|Vault Dashboard]] |`,
    `| **Raw Sources (\`raw/\`)** | \`${rawFiles.length}\` | [Raw Sources Guide](raw/README.md) |`,
    `| **Operation Log** | append-only | [[log\\|Chronological Log]] |`,
    `| **Wiki Schema** | canonical | [AGENTS.md](AGENTS.md) |`,
    '',
    '---',
    '',
  ];

  const emittedSections = new Set<string>();

  for (const sec of SECTION_ORDER) {
    emittedSections.add(sec.key);
    const items = (bySection.get(sec.key) ?? []).sort((a, b) =>
      a.relPath.localeCompare(b.relPath)
    );
    const isWikiLayer = sec.key.startsWith('wiki/');
    if (items.length === 0 && !isWikiLayer) continue;

    lines.push(`## ${sec.title} (${items.length})`);
    lines.push(`*${sec.description}*`);
    lines.push('');
    if (items.length === 0) {
      lines.push('_No pages yet — ingest sources from `raw/` or file query syntheses here._');
    } else {
      for (const p of items) {
        const summaryText = p.summary ? ` — ${p.summary}` : '';
        const metaBits: string[] = [];
        if (typeof p.frontmatter.updated === 'string' && p.frontmatter.updated.trim()) {
          metaBits.push(`updated: ${p.frontmatter.updated.trim()}`);
        }
        if (typeof p.frontmatter.source_count === 'number' && p.frontmatter.source_count > 0) {
          metaBits.push(`sources: ${p.frontmatter.source_count}`);
        }
        const metaSuffix = metaBits.length > 0 ? ` _(${metaBits.join(', ')})_` : '';
        lines.push(`- [[${p.basename}]]${summaryText}${metaSuffix}`);
      }
    }
    lines.push('');
  }

  // Catch any unexpected folders
  for (const [secKey, items] of Array.from(bySection.entries()).sort((a, b) =>
    a[0].localeCompare(b[0])
  )) {
    if (emittedSections.has(secKey) || items.length === 0) continue;
    lines.push(`## ${secKey} (${items.length})`);
    lines.push('');
    for (const p of items.sort((a, b) => a.relPath.localeCompare(b.relPath))) {
      const summaryText = p.summary ? ` — ${p.summary}` : '';
      lines.push(`- [[${p.basename}]]${summaryText}`);
    }
    lines.push('');
  }

  return `${lines.join('\n').trimEnd()}\n`;
}

function cmdIndex(args: string[]): void {
  const writeMode = args.includes('--write');
  const pages = loadWikiPages(false);

  if (writeMode) {
    const content = buildIndexMarkdown(pages);
    fs.writeFileSync(INDEX_FILE, content, 'utf-8');
    console.log(`[OK] Wrote index.md (${pages.length} pages cataloged).`);
    return;
  }

  if (!fs.existsSync(INDEX_FILE)) {
    console.log('[WARN] index.md does not exist yet. Run: npm run wiki:index -- --write');
    return;
  }

  const indexRaw = fs.readFileSync(INDEX_FILE, 'utf-8');
  const indexedTargets = new Set(extractWikilinks(indexRaw));
  const missingFromIndex = pages.filter((p) => !indexedTargets.has(p.basename));

  console.log(`\nIndex Drift Check (${pages.length} compiled pages):`);
  if (missingFromIndex.length === 0) {
    console.log('  [OK] Every compiled wiki page is cataloged in index.md!');
  } else {
    console.log(`  [WARN] ${missingFromIndex.length} page(s) missing from index.md:`);
    for (const p of missingFromIndex) {
      console.log(`    - [[${p.basename}]] (${p.relPath})`);
    }
    console.log('\n  Run `npm run wiki:index -- --write` to sync index.md.');
  }
}

// ============================================================================
// COMMAND: lint
// ============================================================================
function cmdLint(args: string[]): void {
  const jsonMode = args.includes('--json');
  const pages = loadWikiPages(false);
  const validTargets = getAllValidWikilinkTargets();

  // 1. Duplicate basenames
  const basenameMap = new Map<string, string[]>();
  for (const p of pages) {
    const arr = basenameMap.get(p.basename) ?? [];
    arr.push(p.relPath);
    basenameMap.set(p.basename, arr);
  }
  const duplicateBasenames = Array.from(basenameMap.entries()).filter(([, paths]) => paths.length > 1);

  // 2. Broken wikilinks & inbound link map
  const inboundCounts = new Map<string, number>();
  for (const p of pages) inboundCounts.set(p.basename, 0);

  const brokenByTarget = new Map<string, string[]>();
  let brokenOccurrenceCount = 0;

  for (const p of pages) {
    for (const target of p.wikilinks) {
      if (validTargets.has(target)) {
        const targetBase = target.includes('/') ? path.basename(target) : target;
        if (targetBase !== p.basename && inboundCounts.has(targetBase)) {
          inboundCounts.set(targetBase, (inboundCounts.get(targetBase) ?? 0) + 1);
        }
      } else {
        brokenOccurrenceCount++;
        const arr = brokenByTarget.get(target) ?? [];
        arr.push(p.relPath);
        brokenByTarget.set(target, arr);
      }
    }
  }

  // Also count inbound links from index.md? No — Karpathy's orphan check measures graph links between wiki pages (index.md links to everything, so excluding index.md reveals true orphan pages!).
  const orphanPages = pages.filter(
    (p) => !ORPHAN_EXEMPT_BASENAMES.has(p.basename) && (inboundCounts.get(p.basename) ?? 0) === 0
  );

  // 3. Missing YAML frontmatter
  const missingFrontmatter = pages.filter(
    (p) => !p.hasFrontmatter && !ORPHAN_EXEMPT_BASENAMES.has(p.basename)
  );

  // 4. Unindexed pages
  let unindexedPages: WikiPage[] = [];
  if (fs.existsSync(INDEX_FILE)) {
    const indexTargets = new Set(extractWikilinks(fs.readFileSync(INDEX_FILE, 'utf-8')));
    unindexedPages = pages.filter((p) => !indexTargets.has(p.basename));
  } else {
    unindexedPages = pages;
  }

  // 5. Unprocessed raw sources
  const unprocessedRaw = findUnprocessedRawSources(pages);

  // 6. Stub pages (< 30 words)
  const stubPages = pages.filter((p) => p.wordCount < 30);

  const report = {
    generatedAt: new Date().toISOString(),
    totalPages: pages.length,
    brokenWikilinks: {
      occurrences: brokenOccurrenceCount,
      uniqueTargets: brokenByTarget.size,
      targets: Array.from(brokenByTarget.entries())
        .sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]))
        .map(([target, files]) => ({ target, count: files.length, files })),
    },
    orphanPages: orphanPages.map((p) => ({ basename: p.basename, relPath: p.relPath })),
    missingFrontmatter: missingFrontmatter.map((p) => p.relPath),
    unindexedPages: unindexedPages.map((p) => p.relPath),
    unprocessedRawSources: unprocessedRaw,
    stubPages: stubPages.map((p) => ({ relPath: p.relPath, wordCount: p.wordCount })),
    duplicateBasenames: duplicateBasenames.map(([basename, files]) => ({ basename, files })),
  };

  if (jsonMode) {
    console.log(JSON.stringify(report, null, 2));
    return;
  }

  console.log('\n============================================================');
  console.log('  LLM WIKI LINT REPORT');
  console.log('============================================================');
  console.log(`Scanned Compiled Pages   : ${report.totalPages}`);
  console.log(
    `Broken / Forward Links   : ${report.brokenWikilinks.occurrences} occurrence(s) across ${report.brokenWikilinks.uniqueTargets} unique target(s)`
  );
  console.log(`Orphan Pages (0 inbound) : ${report.orphanPages.length}`);
  console.log(`Missing Frontmatter      : ${report.missingFrontmatter.length}`);
  console.log(`Missing from index.md    : ${report.unindexedPages.length}`);
  console.log(`Unprocessed raw/ Sources : ${report.unprocessedRawSources.length}`);
  console.log(`Stub Pages (<30 words)   : ${report.stubPages.length}`);
  console.log(`Duplicate Basenames      : ${report.duplicateBasenames.length}`);

  if (report.brokenWikilinks.targets.length > 0) {
    console.log('\n[1] Unresolved / Forward Wikilinks (candidates for new pages):');
    for (const item of report.brokenWikilinks.targets.slice(0, 25)) {
      console.log(`  - [[${item.target}]] (${item.count} ref${item.count > 1 ? 's' : ''})`);
    }
    if (report.brokenWikilinks.targets.length > 25) {
      console.log(`  ... and ${report.brokenWikilinks.targets.length - 25} more.`);
    }
  }

  if (report.orphanPages.length > 0) {
    console.log('\n[2] Orphan Pages (0 inbound links from other wiki pages):');
    for (const p of report.orphanPages.slice(0, 25)) {
      console.log(`  - [[${p.basename}]] (${p.relPath})`);
    }
    if (report.orphanPages.length > 25) {
      console.log(`  ... and ${report.orphanPages.length - 25} more.`);
    }
  }

  if (report.missingFrontmatter.length > 0) {
    console.log('\n[3] Pages Missing YAML Frontmatter:');
    for (const f of report.missingFrontmatter) console.log(`  - ${f}`);
  }

  if (report.unindexedPages.length > 0) {
    console.log('\n[4] Pages Missing from index.md:');
    for (const f of report.unindexedPages.slice(0, 20)) console.log(`  - ${f}`);
  }

  if (report.unprocessedRawSources.length > 0) {
    console.log('\n[5] Unprocessed Raw Sources in raw/:');
    for (const f of report.unprocessedRawSources) console.log(`  - ${f}`);
  }

  if (report.stubPages.length > 0) {
    console.log('\n[6] Stub Pages (<30 words):');
    for (const s of report.stubPages) console.log(`  - ${s.relPath} (${s.wordCount} words)`);
  }

  if (report.duplicateBasenames.length > 0) {
    console.log('\n[7] Duplicate Basenames (ambiguous [[Wikilinks]]):');
    for (const d of report.duplicateBasenames) {
      console.log(`  - "${d.basename}": ${d.files.join(', ')}`);
    }
  }

  console.log('============================================================\n');
}

// ============================================================================
// COMMAND: log
// ============================================================================
function cmdLog(args: string[]): void {
  const [op, title, ...rest] = args;
  const validOps = new Set(['init', 'ingest', 'query', 'lint', 'update']);
  if (!op || !validOps.has(op) || !title) {
    console.error('Usage: npm run wiki:log -- <init|ingest|query|lint|update> "<Title>" "[Details]"');
    process.exit(1);
  }

  const details = rest.join(' ').trim();
  const dateStr = getLocalDateISO();
  const block = [
    '',
    `## [${dateStr}] ${op} | ${title}`,
    ...(details ? [`- ${details}`] : []),
    '',
  ].join('\n');

  if (!fs.existsSync(LOG_FILE)) {
    fs.writeFileSync(LOG_FILE, `# Wiki Operation Log\n${block}`, 'utf-8');
  } else {
    fs.appendFileSync(LOG_FILE, block, 'utf-8');
  }
  console.log(`[OK] Appended to log.md: ## [${dateStr}] ${op} | ${title}`);
}

// ============================================================================
// MAIN DISPATCH
// ============================================================================
function main(): void {
  const [command, ...args] = process.argv.slice(2);
  switch (command) {
    case 'status':
      cmdStatus();
      break;
    case 'search':
      cmdSearch(args);
      break;
    case 'lint':
      cmdLint(args);
      break;
    case 'index':
      cmdIndex(args);
      break;
    case 'log':
      cmdLog(args);
      break;
    default:
      console.log(`
LLM Wiki CLI Toolkit (scripts/wikiTools.ts)

Usage:
  npm run wiki:status
  npm run wiki:search -- "<query>" [--limit 10]
  npm run wiki:lint [-- --json]
  npm run wiki:index [-- --write]
  npm run wiki:log -- <init|ingest|query|lint|update> "<Title>" "[Details]"
`);
      break;
  }
}

main();
