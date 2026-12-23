import { KDCI_VENTURE_METADATA } from '../data/nodeMetadata';
import type { KDCINode, EcosystemLink } from '../components/KDCICanvas';

/**
 * Build the spatial-graph node set from venture metadata.
 * Layout: core at origin, ventures in a ring. Positions are deterministic so
 * web/native exports match. Status defaults to 'active'; the 7 canonical
 * subsidiaries are all live, so no gap nodes.
 */
const RING_RADIUS = 320;
const CORE = KDCI_VENTURE_METADATA['kdci-core'];

export function buildEcosystemNodes(): { nodes: KDCINode[]; links: EcosystemLink[] } {
  // game-design is a tool page, not a canonical subsidiary - exclude it.
const SUBSIDIARY_IDS = new Set([
  'travel-index',
  'shoe-brand',
  'kids-channel',
  'quantum-wearables',
  'innovation-hub',
  'ewaste-recycling',
  'still-alive-arcade',
]);
const ventures = Object.entries(KDCI_VENTURE_METADATA).filter(
  ([id]) => id !== 'kdci-core' && SUBSIDIARY_IDS.has(id)
);

  const nodes: KDCINode[] = [
    {
      id: 'kdci-core',
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      radius: 48,
      fixed: true,
      title: CORE.title,
      sectorTag: CORE.sectorTag,
      route: CORE.route,
      health: CORE.health,
      projects: CORE.projects,
      agents: CORE.agents,
      status: 'active',
    },
  ];

  ventures.forEach(([id, v], i) => {
    const angle = (i / ventures.length) * Math.PI * 2;
    nodes.push({
      id,
      x: Math.cos(angle) * RING_RADIUS,
      y: Math.sin(angle) * RING_RADIUS,
      vx: 0,
      vy: 0,
      radius: 34,
      title: v.title,
      sectorTag: v.sectorTag,
      route: v.route,
      health: v.health,
      projects: v.projects,
      agents: v.agents,
      status: 'active',
    });
  });

  const links: EcosystemLink[] = nodes
    .filter((n) => n.id !== 'kdci-core')
    .map((n) => ({ source: 'kdci-core', target: n.id, type: 'supports' as const }));

  return { nodes, links };
}
