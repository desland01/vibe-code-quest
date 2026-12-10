import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { ESLint } from 'eslint';
import { describe, expect, it } from 'vitest';

const root = process.cwd();
const eslint = new ESLint({ cwd: root });

function collectTsFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = path.join(dir, entry);
    if (statSync(full).isDirectory()) {
      if (entry === '__tests__' || entry === 'node_modules' || entry === '.next') continue;
      out.push(...collectTsFiles(full));
    } else if (/\.(ts|tsx|mjs)$/.test(entry) && !/\.test\./.test(entry)) {
      out.push(full);
    }
  }
  return out;
}

async function restrictedImportMessages(relPath: string, code: string): Promise<string[]> {
  const [result] = await eslint.lintText(code, { filePath: path.join(root, relPath) });
  return result!.messages
    .filter((m) => m.ruleId === 'no-restricted-imports')
    .map((m) => m.message);
}

describe('AI gateway single-seam boundary', () => {
  it('ESLint rejects direct ai / @ai-sdk imports outside src/server/ai.ts', async () => {
    const directAi = await restrictedImportMessages(
      'app/api/guide/probe.ts',
      "import { generateText } from 'ai';\nexport const x = generateText;\n",
    );
    expect(directAi.length).toBeGreaterThan(0);
    expect(directAi[0]).toContain('@/server/ai');

    const directSdk = await restrictedImportMessages(
      'src/components/Probe.tsx',
      "import { openai } from '@ai-sdk/openai';\nexport const x = openai;\n",
    );
    expect(directSdk.length).toBeGreaterThan(0);
    expect(directSdk[0]).toContain('@/server/ai');
  });

  it('ESLint allows importing ai inside src/server/ai.ts', async () => {
    const msgs = await restrictedImportMessages(
      'src/server/ai.ts',
      "import { generateText } from 'ai';\nexport const x = generateText;\n",
    );
    expect(msgs).toEqual([]);
  });

  it('no committed app/ or src/ file imports ai or @ai-sdk/* outside src/server/ai.ts', () => {
    const files = [...collectTsFiles(path.join(root, 'app')), ...collectTsFiles(path.join(root, 'src'))];
    const offenders: string[] = [];
    for (const file of files) {
      const rel = path.relative(root, file);
      if (rel === 'src/server/ai.ts') continue;
      const text = readFileSync(file, 'utf8');
      if (/from\s+['"](?:ai|@ai-sdk\/[^'"]+)['"]/.test(text)) {
        offenders.push(rel);
      }
    }
    expect(offenders).toEqual([]);
  });
});

describe('repo operational invariants', () => {
  it('excludes .claude/** sibling worktrees from both eslint and vitest', () => {
    expect(readFileSync(path.join(root, 'eslint.config.mjs'), 'utf8')).toContain('.claude/**');
    expect(readFileSync(path.join(root, 'vitest.config.ts'), 'utf8')).toContain('.claude/**');
  });

  it('keeps draft-forbid build wiring and serial Neon integration suite flags in package.json', () => {
    const pkg = JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8')) as {
      scripts: Record<string, string>;
    };
    expect(pkg.scripts.build).toContain('build:manifest -- --forbid-drafts');
    expect(pkg.scripts['test:db']).toContain('--no-file-parallelism');
  });

  it('keeps CLAUDE.md as a single-source pointer to AGENTS.md', () => {
    expect(readFileSync(path.join(root, 'CLAUDE.md'), 'utf8').trim()).toBe('@AGENTS.md');
  });
});
