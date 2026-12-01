import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { documents } from '@/data/documents';

describe('materials sync map', () => {
  it('scripts/sync-materials.mjs maps every document id to its source file', () => {
    const script = fs.readFileSync(path.resolve(__dirname, '../../scripts/sync-materials.mjs'), 'utf8');
    for (const d of documents) expect(script).toContain(`'${d.id}': '${d.sourceFile}'`);
  });
});
