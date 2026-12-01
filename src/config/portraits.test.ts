import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  getAdjacentPortraitId,
  getPortraitById,
  getPrimaryPortrait,
  PORTRAIT_COLLECTION,
  PRIMARY_PORTRAIT_ID,
} from './portraits';

describe('PORTRAIT_COLLECTION', () => {
  it('contains all nine portraits with unique IDs and local paths', () => {
    expect(PORTRAIT_COLLECTION).toHaveLength(9);

    const ids = new Set(PORTRAIT_COLLECTION.map((p) => p.id));
    const paths = new Set(PORTRAIT_COLLECTION.map((p) => p.path));

    expect(ids.size).toBe(9);
    expect(paths.size).toBe(9);

    for (const portrait of PORTRAIT_COLLECTION) {
      expect(portrait.path.startsWith('/assets/portrait/')).toBe(true);
      expect(portrait.dimensions).toEqual({ width: 1280, height: 720 });
      expect(portrait.orientation).toBe('landscape');

      const diskPath = resolve(process.cwd(), 'public', portrait.path.slice(1));
      expect(existsSync(diskPath)).toBe(true);
    }
  });

  it('designates photo-05 as the primary portrait candidate', () => {
    const primary = getPrimaryPortrait();
    expect(PRIMARY_PORTRAIT_ID).toBe('photo-05');
    expect(primary.id).toBe('photo-05');
    expect(primary.filename).toBe('photo-05-primary-portrait.jpg');
    expect(PORTRAIT_COLLECTION.filter((p) => p.isPrimary)).toHaveLength(1);
  });

  it('resolves portraits by ID and wraps adjacent navigation cleanly', () => {
    expect(getPortraitById('photo-01').code).toBe('01');
    expect(getAdjacentPortraitId('photo-09', 'next')).toBe('photo-01');
    expect(getAdjacentPortraitId('photo-01', 'prev')).toBe('photo-09');
  });
});

