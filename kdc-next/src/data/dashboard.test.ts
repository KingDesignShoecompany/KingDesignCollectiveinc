import { describe, it, expect } from 'vitest';
import { KPIS, ACTIVITY, INSIGHTS, MODULES, searchModules } from './dashboard';
import {
  CANONICAL_SUBSIDIARIES,
  canonicalNames,
  filterSubsidiaries,
  getSubsidiaryRoute,
} from '../lib/subsidiaries';

const CANONICAL_NAMES = [
  'Vagary Index',
  'KingDesignShoeCo',
  "Seven Minute Story Sessions",
  'KingDesignQollective',
  'BreightColletive',
  'Still Alive Arcade',
  'KDCI reclamation and restoration',
];

describe('dashboard data', () => {
  it('has 4 KPIs with value, label, delta', () => {
    expect(KPIS).toHaveLength(4);
    for (const k of KPIS) {
      expect(k.value).toBeTruthy();
      expect(k.label).toBeTruthy();
      expect(k.delta).toMatch(/^\+\d/);
    }
  });

  it('has activity and insights entries', () => {
    expect(ACTIVITY.length).toBeGreaterThanOrEqual(3);
    expect(INSIGHTS.length).toBeGreaterThanOrEqual(2);
    expect(INSIGHTS.every((i) => i.tag)).toBe(true);
  });

  it('has 9 module entries: 7 subsidiaries + KDCI Gaming + PTA Business Suite', () => {
    expect(MODULES).toHaveLength(9);
  });

  it('includes KDCI Gaming and PTA Business Suite entry points', () => {
    const hrefs = MODULES.map((m) => m.href.replace(/\/+$/, ''));
    expect(hrefs).toContain('/gaming');
    expect(hrefs).toContain('/tma');
  });

  it('canonical subsidiaries are exactly the 7 approved names/sectors', () => {
    expect(CANONICAL_SUBSIDIARIES).toHaveLength(7);
    expect(canonicalNames()).toEqual(CANONICAL_NAMES);
    expect(CANONICAL_SUBSIDIARIES.map((s) => s.sector)).toEqual([
      'Travel',
      'Shoes',
      "Children's Videos, Coloring Books, Bedtime Stories",
      'Quantum Wearables and Accessories',
      'Innovation',
      'Gaming',
      'E-waste Recycling and Recovery',
    ]);
  });

  it('every canonical id resolves to its /ventures/<id> route', () => {
    for (const s of CANONICAL_SUBSIDIARIES) {
      expect(getSubsidiaryRoute(s.id)).toBe(`/ventures/${s.id}`);
    }
  });

  it('filterSubsidiaries matches by name/sector/id, and never returns legacy labels', () => {
    expect(filterSubsidiaries('shoe').map((s) => s.name)).toContain('KingDesignShoeCo');
    expect(filterSubsidiaries('arcade').map((s) => s.name)).toContain('Still Alive Arcade');
    expect(filterSubsidiaries('').length).toBe(7);
    for (const legacy of ['KingDesignShoeCompany', 'Quantum Mode', 'KDCI Gaming', 'Gooniversity', 'KingDesign E-Collective']) {
      expect(filterSubsidiaries(legacy)).toHaveLength(0);
    }
  });

  it('searchModules filters by title/tagline, case-insensitive', () => {
    expect(searchModules('shoe').map((m) => m.title)).toContain('KingDesignShoeCo');
    expect(searchModules('arcade').map((m) => m.title)).toContain('Still Alive Arcade');
    expect(searchModules('').length).toBe(9);
    const mod = searchModules('travel');
    expect(mod.length).toBeGreaterThan(0);
  });
});
