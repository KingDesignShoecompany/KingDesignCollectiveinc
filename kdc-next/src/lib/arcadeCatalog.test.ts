import { describe, it, expect } from 'vitest';
import { ARCADE_ENTRIES, filterCatalog, CATEGORY_LABELS, type ArcadeCategory } from './arcadeCatalog';

describe('arcadeCatalog: data integrity', () => {
  it('includes the playable first-party title with a route', () => {
    const d = ARCADE_ENTRIES.find((e) => e.id === 'dodge-collect');
    expect(d).toBeDefined();
    expect(d!.playable).toBe(true);
    expect(d!.href).toBe('/gaming/still-alive-arcade/play/');
  });

  it('has no duplicate ids and every entry has a valid category', () => {
    const ids = ARCADE_ENTRIES.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
    const valid: ArcadeCategory[] = ['retro', 'browser', 'mobile', 'ar', 'kids'];
    for (const e of ARCADE_ENTRIES) expect(valid).toContain(e.category);
  });

  it('has entries in every category', () => {
    const cats = new Set(ARCADE_ENTRIES.map((e) => e.category));
    for (const c of ['retro', 'browser', 'mobile', 'ar', 'kids'] as const) expect(cats).toContain(c);
  });
});

describe('arcadeCatalog: filterCatalog', () => {
  it('returns all when no filter', () => {
    expect(filterCatalog(ARCADE_ENTRIES)).toHaveLength(ARCADE_ENTRIES.length);
  });

  it('filters by category', () => {
    const r = filterCatalog(ARCADE_ENTRIES, { category: 'retro' });
    expect(r.length).toBe(4);
    expect(r.every((e) => e.category === 'retro')).toBe(true);
  });

  it('excludes other categories when filtered', () => {
    const kids = filterCatalog(ARCADE_ENTRIES, { category: 'kids' });
    expect(kids.length).toBeGreaterThan(0);
    expect(kids.every((e) => e.category === 'kids')).toBe(true);
    expect(kids.some((e) => e.title === 'Pac-Man')).toBe(false);
  });

  it('matches query by title (case-insensitive, trimmed)', () => {
    const r = filterCatalog(ARCADE_ENTRIES, { query: '  PAC-MAN ' });
    expect(r.length).toBe(1);
    expect(r[0].title).toBe('Pac-Man');
  });

  it('matches query by keywords/tags (multi-term AND)', () => {
    // "tactical 3v3" should surface Aura Champions
    const r = filterCatalog(ARCADE_ENTRIES, { query: 'tactical 3v3' });
    expect(r.some((e) => e.title === 'Aura Champions')).toBe(true);
  });

  it('matches the playable entry via keyword query', () => {
    const r = filterCatalog(ARCADE_ENTRIES, { query: 'dodge collect' });
    expect(r.some((e) => e.id === 'dodge-collect')).toBe(true);
  });

  it('combines category + query', () => {
    const r = filterCatalog(ARCADE_ENTRIES, { category: 'browser', query: 'playable' });
    expect(r.length).toBeGreaterThanOrEqual(1);
    expect(r.every((e) => e.category === 'browser')).toBe(true);
    expect(r.every((e) => (e.meta ?? '').toLowerCase().includes('playable') || (e.keywords ?? '').toLowerCase().includes('playable'))).toBe(true);
  });

  it('returns empty for no match', () => {
    expect(filterCatalog(ARCADE_ENTRIES, { query: 'zzzznotreal' })).toHaveLength(0);
  });

  it('returns empty for a category with no entries', () => {
    expect(filterCatalog(ARCADE_ENTRIES, { category: 'modding' as ArcadeCategory })).toHaveLength(0);
  });

  it('CATEGORY_LABELS covers all categories + all', () => {
    expect(CATEGORY_LABELS.all).toBe('All');
    expect(CATEGORY_LABELS.retro).toBe('Retro Classic');
  });
});
