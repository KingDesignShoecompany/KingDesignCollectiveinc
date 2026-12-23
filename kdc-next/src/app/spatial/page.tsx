'use client';

import { useCallback, useState } from 'react';
import KDCICanvas, { type KDCINode, type EcosystemLink } from '../../components/KDCICanvas';
import { MobileRadarView } from '../../components/MobileRadarView';
import { SearchCommandBar } from '../../components/SearchCommandBar';
import { buildEcosystemNodes } from '../../lib/ecosystemNodes';
import { triggerTactilePulse } from '../../lib/nativeBridge';

/**
 * Spatial Mode: the node-graph canvas + mobile radar + command bar.
 * Mounted at /spatial so the classic dashboard (/) and all 7 subsidiary routes
 * are untouched. This is the surface that carries the 480ms radial menu,
 * 3-finger search, haptic tiers, and @capacitor/preferences lifecycle.
 */
export default function SpatialPage() {
  const { nodes, links } = buildEcosystemNodes();
  const [commandOpen, setCommandOpen] = useState(false);
  const [selectedId, setSelectedId] = useState('kdci-core');

  const openCommand = useCallback(() => {
    setCommandOpen(true);
  }, []);

  const closeCommand = useCallback(() => {
    setCommandOpen(false);
  }, []);

  const handleNavigate = useCallback((route: string) => {
    triggerTactilePulse('heavy');
    window.location.assign(route);
  }, []);

  const handleSelectNode = useCallback((nodeId: string) => {
    setSelectedId(nodeId);
    const n = nodes.find((x) => x.id === nodeId);
    if (n) triggerTactilePulse('light');
  }, [nodes]);

  const handleFocusNode = useCallback((node: KDCINode) => {
    setSelectedId(node.id);
    triggerTactilePulse('light');
  }, []);

  const handleOpenWorkspace = useCallback((nodeId: string) => {
    const n = nodes.find((x) => x.id === nodeId);
    if (n) handleNavigate(n.route);
  }, [handleNavigate, nodes]);

  const handleLongPressNode = useCallback(
    (_x: number, _y: number, nodeId: string) => {
      // RadialMenu opens from the canvas; long-press here just selects the node.
      setSelectedId(nodeId);
      triggerTactilePulse('medium');
    },
    []
  );

  const handleLaunchRoute = useCallback(
    (route: string) => {
      triggerTactilePulse('heavy');
      window.location.assign(route);
    },
    []
  );

  const handleFitAll = useCallback(() => {
    // Canvas owns its own fit; no-op to satisfy the command-bar contract.
  }, []);

  const handleResetView = useCallback(() => {
    triggerTactilePulse('medium');
  }, []);

  return (
    <div style={{ position: 'fixed', inset: 0, background: '#050505' }}>
      <KDCICanvas
        initialNodes={nodes}
        links={links as EcosystemLink[]}
        onNavigate={handleNavigate}
        onOpenCommandBar={openCommand}
        onFocusNode={handleFocusNode}
        onLaunchRoute={handleLaunchRoute}
      />
      <MobileRadarView
        nodes={nodes}
        links={links}
        selectedId={selectedId}
        onSelectNode={handleSelectNode}
        onOpenWorkspace={handleOpenWorkspace}
        onOpenCommandBar={openCommand}
        onLongPressNode={handleLongPressNode}
      />
      <SearchCommandBar
        open={commandOpen}
        nodes={nodes}
        onClose={closeCommand}
        onFocusNode={handleFocusNode}
        onLaunchRoute={handleLaunchRoute}
        onFitAll={handleFitAll}
        onResetView={handleResetView}
        onFocusNodeId={selectedId}
      />
    </div>
  );
}
