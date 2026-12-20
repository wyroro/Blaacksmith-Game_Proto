import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Compass,
  Download,
  Gem,
  RotateCcw,
  Search,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import type { RaceId } from '../../types/forge';
import type {
  BuildExportJSON,
  ConstellationBuildState,
  SkillNode,
  StatModifierMap,
} from '../../types/constellation';
import {
  getConstellationGraph,
  RELIC_CORES,
  SECTOR_META,
} from '../../data/treeGenerator';
import {
  getCachedSkillImage,
  getRelicCoreIconUrl,
  getSkillIconUrl,
  preloadAllSkillIcons,
} from '../../utils/skillIconMap';
import { forgeAudio } from '../../utils/forgeAudio';
import {
  RuneterraButton,
  RuneterraKeywordPill,
  RuneterraModal,
  RuneterraPanel,
  RuneterraTooltip,
} from '../ui/RuneterraPrimitives';
import {
  buildExportJson,
  canRefundNode,
  computeConstellationSummary,
  findShortestPathToNode,
  getNodesInRelicRadius,
  getStartNodeIdForRace,
  reconcileAllocatedForRace,
} from '../../utils/graphEngine';
import { RACES } from '../../utils/metallurgyMath';

interface ConstellationModalProps {
  isOpen: boolean;
  embedded?: boolean;
  race: RaceId;
  maxForgePoints: number; // Equal to smith.level (1-100)
  build: ConstellationBuildState;
  onChangeBuild: (next: ConstellationBuildState) => void;
  onChangeRace: (race: RaceId) => void;
  onClose: () => void;
}

const STAT_LABELS: Array<{ key: keyof StatModifierMap; label: string; suffix?: string }> = [
  { key: 'thermalControl', label: 'Thermal Control' },
  { key: 'hammerPrecision', label: 'Hammer Precision' },
  { key: 'manaConductivity', label: 'Mana Capacity (C)' },
  { key: 'anomalyChance', label: 'Anomaly Mastery' },
  { key: 'aisReduction', label: 'AIS / Clash Red.' },
  { key: 'durabilityBonus', label: 'Durability Bonus' },
  { key: 'weightReduction', label: 'Weight Reduction', suffix: '%' },
  { key: 'hazardResist', label: 'Hazard Resist', suffix: '%' },
  { key: 'runeSlots', label: 'Extra Rune Slots' },
  { key: 'kitbashingLimit', label: 'Kitbashing Limit' },
  { key: 'egoControl', label: 'Ego Control' },
  { key: 'critPrecision', label: 'Crit Precision', suffix: '%' },
];

function getNodeRadius(type: SkillNode['type']): number {
  if (type === 'keystone') return 31;
  if (type === 'start') return 27;
  if (type === 'relic') return 22;
  if (type === 'notable') return 21;
  return 13;
}

export const ConstellationModal: React.FC<ConstellationModalProps> = ({
  isOpen,
  embedded = false,
  race,
  maxForgePoints,
  build,
  onChangeBuild,
  onChangeRace,
  onClose,
}) => {
  const { nodes, nodeMap } = useMemo(() => getConstellationGraph(), []);
  const rootStartId = getStartNodeIdForRace(race);

  const allocatedSet = useMemo(() => {
    const s = new Set(build.allocatedNodeIds);
    s.add(rootStartId);
    return s;
  }, [build.allocatedNodeIds, rootStartId]);

  const summary = useMemo(
    () => computeConstellationSummary(build.allocatedNodeIds, build.socketedRelics, race),
    [build.allocatedNodeIds, build.socketedRelics, race]
  );

  const remainingPoints = Math.max(0, maxForgePoints - summary.spentPoints);

  // UI state
  const [searchQuery, setSearchQuery] = useState('');
  const [panelOpen, setPanelOpen] = useState(true);
  const [hoveredNode, setHoveredNode] = useState<SkillNode | null>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [activeRelicSocket, setActiveRelicSocket] = useState<SkillNode | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [importOpen, setImportOpen] = useState(false);
  const [importText, setImportText] = useState('');

  // Camera state stored in ref for 60 FPS pan/zoom without React re-renders
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const camRef = useRef({ x: 0, y: 0, zoom: 0.42 });
  const dragRef = useRef({
    dragging: false,
    moved: false,
    startX: 0,
    startY: 0,
    camStartX: 0,
    camStartY: 0,
  });

  // Search matching IDs
  const searchMatchSet = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return new Set<string>();
    const matches = new Set<string>();
    for (const n of nodes) {
      const statText = Object.keys(n.stats).join(' ').toLowerCase();
      const hay = `${n.name} ${n.type} ${n.sector} ${SECTOR_META[n.sector].name} ${n.description ?? ''} ${n.tradeOff ?? ''} ${statText}`.toLowerCase();
      if (hay.includes(q)) matches.add(n.id);
    }
    return matches;
  }, [nodes, searchQuery]);

  // Hovered BFS Shortest-Path Preview
  const previewPath = useMemo(() => {
    if (!hoveredNode || allocatedSet.has(hoveredNode.id)) return [];
    return findShortestPathToNode(hoveredNode.id, allocatedSet);
  }, [hoveredNode, allocatedSet]);

  const previewPathSet = useMemo(() => new Set(previewPath), [previewPath]);

  const hoveredCanRefund = useMemo(() => {
    if (!hoveredNode || !allocatedSet.has(hoveredNode.id)) return false;
    return canRefundNode(hoveredNode.id, allocatedSet, rootStartId);
  }, [hoveredNode, allocatedSet, rootStartId]);

  // Keep latest render data in refs for the 60 FPS canvas loop
  const renderDataRef = useRef({
    allocatedSet,
    socketedRelics: build.socketedRelics,
    hoveredNode,
    previewPathSet,
    searchMatchSet,
    rootStartId,
    amplifiedNodeIds: summary.amplifiedNodeIds,
  });
  renderDataRef.current = {
    allocatedSet,
    socketedRelics: build.socketedRelics,
    hoveredNode,
    previewPathSet,
    searchMatchSet,
    rootStartId,
    amplifiedNodeIds: summary.amplifiedNodeIds,
  };

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg((cur) => (cur === msg ? null : cur)), 2400);
  }, []);

  const resetCamera = useCallback(() => {
    const rootNode = nodeMap.get(rootStartId);
    camRef.current = {
      x: rootNode ? -rootNode.x * 0.35 : 0,
      y: rootNode ? -rootNode.y * 0.35 : 0,
      zoom: 0.44,
    };
  }, [nodeMap, rootStartId]);

  // Center camera & preload all 56 painted PNG icons when modal opens
  useEffect(() => {
    if (isOpen) {
      preloadAllSkillIcons();
      resetCamera();
    }
  }, [isOpen, resetCamera]);

  // ESC closes modal
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (activeRelicSocket) {
          setActiveRelicSocket(null);
        } else if (importOpen) {
          setImportOpen(false);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, activeRelicSocket, importOpen, onClose]);

  // Screen <-> World Coordinate Helpers
  const screenToWorld = (sx: number, sy: number, canvas: HTMLCanvasElement) => {
    const rect = canvas.getBoundingClientRect();
    const cx = rect.width / 2;
    const cy = rect.height / 2;
    const { x: camX, y: camY, zoom } = camRef.current;
    return {
      wx: (sx - cx - camX) / zoom,
      wy: (sy - cy - camY) / zoom,
    };
  };

  const findNodeAt = (sx: number, sy: number): SkillNode | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const { wx, wy } = screenToWorld(sx, sy, canvas);
    let best: SkillNode | null = null;
    let bestDist = Infinity;
    for (const n of nodes) {
      const hitR = getNodeRadius(n.type) + 8;
      const d = Math.hypot(n.x - wx, n.y - wy);
      if (d <= hitR && d < bestDist) {
        best = n;
        bestDist = d;
      }
    }
    return best;
  };

  // =========================================================================
  // 60 FPS HTML5 CANVAS RENDER LOOP
  // =========================================================================
  useEffect(() => {
    if (!isOpen) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let viewW = 1;
    let viewH = 1;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      viewW = Math.max(1, rect.width);
      viewH = Math.max(1, rect.height);
      canvas.width = Math.round(viewW * dpr);
      canvas.height = Math.round(viewH * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    // Precompute deterministic starfield dots
    const stars = Array.from({ length: 140 }, (_, i) => {
      const a = (i * 137.5 * Math.PI) / 180;
      const r = 120 + ((i * 97) % 1350);
      return {
        x: Math.cos(a) * r,
        y: Math.sin(a) * r,
        size: 1 + (i % 3) * 0.8,
        alpha: 0.15 + ((i * 19) % 45) / 100,
      };
    });

    // Deduplicated edge pairs
    const edges: Array<[SkillNode, SkillNode]> = [];
    const seenEdge = new Set<string>();
    for (const n of nodes) {
      for (const nbId of n.connections) {
        const key = n.id < nbId ? `${n.id}|${nbId}` : `${nbId}|${n.id}`;
        if (seenEdge.has(key)) continue;
        seenEdge.add(key);
        const nb = nodeMap.get(nbId);
        if (nb) edges.push([n, nb]);
      }
    }

    let rafId = 0;

    const draw = (now: number) => {
      const t = now / 1000;
      const pulse = 0.5 + 0.5 * Math.sin(t * 5);
      const {
        allocatedSet: alloc,
        socketedRelics,
        hoveredNode: hovered,
        previewPathSet: pSet,
        searchMatchSet: sSet,
        rootStartId: rootId,
        amplifiedNodeIds,
      } = renderDataRef.current;

      const { x: camX, y: camY, zoom } = camRef.current;

      ctx.clearRect(0, 0, viewW, viewH);

      // Deep Obsidian Background Gradient
      const bgGrad = ctx.createRadialGradient(
        viewW / 2 + camX * 0.25,
        viewH / 2 + camY * 0.25,
        30,
        viewW / 2,
        viewH / 2,
        Math.max(viewW, viewH) * 0.78
      );
      bgGrad.addColorStop(0, '#141724');
      bgGrad.addColorStop(0.55, '#0b0d14');
      bgGrad.addColorStop(1, '#06070b');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, viewW, viewH);

      ctx.save();
      ctx.translate(viewW / 2 + camX, viewH / 2 + camY);
      ctx.scale(zoom, zoom);

      // 1. Ambient Starfield
      for (const st of stars) {
        ctx.fillStyle = `rgba(226, 232, 240, ${st.alpha})`;
        ctx.beginPath();
        ctx.arc(st.x, st.y, st.size, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Subtle Polar Grid Rings & Sector Rays
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
      ctx.lineWidth = 1.5;
      for (const r of [220, 490, 780, 980]) {
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.stroke();
      }

      const sectorIds = ['north', 'northeast', 'southeast', 'southwest', 'northwest'] as const;
      for (const sid of sectorIds) {
        const meta = SECTOR_META[sid];
        const rad = (meta.angleDeg * Math.PI) / 180;
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.07)';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(rad) * 1080, Math.sin(rad) * 1080);
        ctx.stroke();

        // Sector Title Banner near outer rim
        ctx.save();
        ctx.fillStyle = meta.color;
        ctx.globalAlpha = 0.65;
        ctx.font = 'bold 26px Cinzel, Georgia, serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(meta.name.toUpperCase(), Math.cos(rad) * 1110, Math.sin(rad) * 1110);
        ctx.restore();
      }

      // 3. Relic Socket Radius Auras (for socketed OR hovered relic sockets)
      const radiusAffected = new Set<string>();
      for (const n of nodes) {
        if (n.type !== 'relic' || !n.radius) continue;
        const socketedId = socketedRelics[n.id];
        const isHoveredRelic = hovered?.id === n.id;
        if (!socketedId && !isHoveredRelic) continue;

        const coreDef = RELIC_CORES.find((c) => c.id === socketedId);
        const auraColor = coreDef?.color ?? '#38bdf8';

        ctx.save();
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.radius, 0, Math.PI * 2);
        ctx.fillStyle = `${auraColor}18`;
        ctx.fill();
        ctx.strokeStyle = auraColor;
        ctx.lineWidth = isHoveredRelic ? 3 : 2;
        ctx.setLineDash([10, 6]);
        ctx.stroke();
        ctx.restore();

        if (isHoveredRelic) {
          for (const target of getNodesInRelicRadius(n)) {
            radiusAffected.add(target.id);
          }
        }
      }

      // 4. Edges (Inactive vs Active Glow vs BFS Preview Path)
      for (const [a, b] of edges) {
        const bothActive = alloc.has(a.id) && alloc.has(b.id);
        const inPreview =
          (pSet.has(a.id) || alloc.has(a.id)) &&
          (pSet.has(b.id) || alloc.has(b.id)) &&
          (pSet.has(a.id) || pSet.has(b.id));

        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);

        if (bothActive) {
          const secColor = SECTOR_META[b.sector].color;
          ctx.strokeStyle = secColor;
          ctx.lineWidth = 4.2;
          ctx.shadowColor = secColor;
          ctx.shadowBlur = 12;
          ctx.stroke();
          ctx.shadowBlur = 0;
        } else if (inPreview) {
          ctx.strokeStyle = '#fde047';
          ctx.lineWidth = 3.5;
          ctx.setLineDash([8, 6]);
          ctx.shadowColor = '#facc15';
          ctx.shadowBlur = 10;
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.shadowBlur = 0;
        } else {
          ctx.strokeStyle = 'rgba(100, 116, 139, 0.34)';
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      }

      // 5. Nodes (Painted Ornate Square PNG Skill Icons!)
      for (const n of nodes) {
        const r = getNodeRadius(n.type);
        const size = r * 2;
        const isActive = alloc.has(n.id);
        const isRoot = n.id === rootId;
        const isHovered = hovered?.id === n.id;
        const isPreview = pSet.has(n.id);
        const isMatch = sSet.has(n.id);
        const isAmp = amplifiedNodeIds.has(n.id) || radiusAffected.has(n.id);
        const secColor = SECTOR_META[n.sector].color;
        const socketedCoreId = n.type === 'relic' ? socketedRelics[n.id] : undefined;
        const socketedCore = socketedCoreId
          ? RELIC_CORES.find((c) => c.id === socketedCoreId)
          : undefined;

        // Search Match pulsing radar frame
        if (isMatch) {
          ctx.save();
          ctx.strokeStyle = '#fde047';
          ctx.lineWidth = 3.5;
          ctx.globalAlpha = 0.6 + pulse * 0.4;
          ctx.shadowColor = '#fde047';
          ctx.shadowBlur = 20;
          const pad = 7 + pulse * 6;
          ctx.strokeRect(n.x - r - pad, n.y - r - pad, size + pad * 2, size + pad * 2);
          ctx.restore();
        }

        // Relic-amplified shimmer frame
        if (isAmp && !isMatch) {
          ctx.save();
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 2;
          ctx.globalAlpha = 0.78;
          ctx.strokeRect(n.x - r - 4, n.y - r - 4, size + 8, size + 8);
          ctx.restore();
        }

        ctx.save();
        // Outer glow halo for active / hovered / preview nodes
        if (isActive || isHovered || isPreview || socketedCore) {
          ctx.shadowColor =
            socketedCore?.color ??
            (isPreview ? '#fde047' : isRoot ? '#fbbf24' : secColor);
          ctx.shadowBlur = isHovered ? 24 : n.type === 'keystone' ? 20 : isActive ? 14 : 10;
        }

        // Dark backing plate so edges don't bleed behind corners
        ctx.fillStyle = '#090b10';
        ctx.fillRect(n.x - r, n.y - r, size, size);

        // Draw Painted Ornate PNG Skill Icon!
        const iconUrl = getSkillIconUrl(n, socketedCoreId);
        const img = getCachedSkillImage(iconUrl);

        ctx.save();
        ctx.globalAlpha = isActive || isHovered ? 1.0 : isPreview ? 0.92 : 0.46;
        if (img) {
          ctx.drawImage(img, n.x - r, n.y - r, size, size);
        } else {
          ctx.fillStyle = '#181c2a';
          ctx.fillRect(n.x - r, n.y - r, size, size);
        }
        ctx.restore();

        // Subtle cool dim veil over unallocated nodes for instant Path-of-Exile readability
        if (!isActive && !isHovered && !isPreview) {
          ctx.fillStyle = 'rgba(7, 10, 18, 0.36)';
          ctx.fillRect(n.x - r, n.y - r, size, size);
        }

        // Luminous selection / active / preview border frame
        ctx.lineWidth = isHovered ? 3.2 : isActive ? 2.6 : isPreview ? 2.6 : 1.2;
        ctx.strokeStyle = isPreview
          ? '#fde047'
          : isHovered
          ? '#ffffff'
          : isActive
          ? socketedCore?.color ?? (isRoot ? '#fde047' : secColor)
          : `${secColor}55`;
        ctx.strokeRect(n.x - r, n.y - r, size, size);

        // Labels for Keystones, Start Nodes, & zoomed-in Notables
        if (n.type === 'keystone' || isRoot || (zoom >= 0.65 && n.type === 'notable')) {
          ctx.shadowBlur = 0;
          ctx.font =
            n.type === 'keystone' || isRoot
              ? 'bold 14px Cinzel, Georgia, serif'
              : '600 12px Inter, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'top';
          ctx.fillStyle = isActive ? '#fef3c7' : '#cbd5e1';
          ctx.fillText(n.name, n.x, n.y + r + 7);
        }

        ctx.restore();
      }

      ctx.restore();
      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [isOpen, nodes, nodeMap]);

  if (!isOpen) return null;

  // =========================================================================
  // CANVAS POINTER HANDLERS (Pan, Zoom-to-Cursor, Left-Allocate, Right-Refund)
  // =========================================================================
  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const cx = rect.width / 2;
    const cy = rect.height / 2;

    const oldZoom = camRef.current.zoom;
    const factor = e.deltaY < 0 ? 1.13 : 0.88;
    const nextZoom = Math.max(0.24, Math.min(1.85, oldZoom * factor));

    // Zoom smoothly toward cursor point
    const wx = (mx - cx - camRef.current.x) / oldZoom;
    const wy = (my - cy - camRef.current.y) / oldZoom;
    camRef.current = {
      x: mx - cx - wx * nextZoom,
      y: my - cy - wy * nextZoom,
      zoom: nextZoom,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.button !== 0) return;
    dragRef.current = {
      dragging: true,
      moved: false,
      startX: e.clientX,
      startY: e.clientY,
      camStartX: camRef.current.x,
      camStartY: camRef.current.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;
    setMousePos({ x: e.clientX, y: e.clientY });

    if (dragRef.current.dragging) {
      const dx = e.clientX - dragRef.current.startX;
      const dy = e.clientY - dragRef.current.startY;
      if (Math.hypot(dx, dy) > 4) dragRef.current.moved = true;
      camRef.current.x = dragRef.current.camStartX + dx;
      camRef.current.y = dragRef.current.camStartY + dy;
      return;
    }

    const hit = findNodeAt(sx, sy);
    setHoveredNode(hit);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const wasMoved = dragRef.current.moved;
    dragRef.current.dragging = false;
    if (wasMoved || e.button !== 0) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const hit = findNodeAt(e.clientX - rect.left, e.clientY - rect.top);
    if (!hit) {
      setActiveRelicSocket(null);
      return;
    }

    // If clicking an already-allocated Relic Socket -> open Relic Core selector!
    if (hit.type === 'relic' && allocatedSet.has(hit.id)) {
      forgeAudio.playUiFoley('tick');
      setActiveRelicSocket(hit);
      return;
    }

    if (allocatedSet.has(hit.id)) return;

    const path = findShortestPathToNode(hit.id, allocatedSet);
    if (path.length === 0) return;

    if (path.length > remainingPoints) {
      forgeAudio.playUiFoley('tick');
      showToast(`Forge Points kurang! Butuh ${path.length} FP (sisa ${remainingPoints} FP).`);
      return;
    }

    forgeAudio.playUiFoley('metal');
    const nextAllocated = Array.from(new Set([...allocatedSet, ...path]));
    onChangeBuild({ ...build, allocatedNodeIds: nextAllocated });

    if (hit.type === 'keystone') {
      forgeAudio.playForgeComplete(false, true);
      showToast(`✦ Keystone Aktif: ${hit.name}!`);
    } else if (hit.type === 'relic') {
      setActiveRelicSocket(hit);
    }
  };

  const handleContextMenu = (e: React.MouseEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const hit = findNodeAt(e.clientX - rect.left, e.clientY - rect.top);
    if (!hit || !allocatedSet.has(hit.id)) return;

    if (hit.id === rootStartId) {
      showToast('Starting Node ras tidak dapat di-refund.');
      return;
    }

    if (!canRefundNode(hit.id, allocatedSet, rootStartId)) {
      forgeAudio.playUiFoley('tick');
      showToast('Refund ditolak: node ini menopang jalur node aktif lain (Orphan Check).');
      return;
    }

    forgeAudio.playUiFoley('tick');
    const nextAllocated = Array.from(allocatedSet).filter((id) => id !== hit.id);
    const nextRelics = { ...build.socketedRelics };
    delete nextRelics[hit.id];
    onChangeBuild({ allocatedNodeIds: nextAllocated, socketedRelics: nextRelics });
    if (activeRelicSocket?.id === hit.id) setActiveRelicSocket(null);
  };

  const handleResetTree = () => {
    forgeAudio.playUiFoley('tick');
    setActiveRelicSocket(null);
    onChangeBuild({ allocatedNodeIds: [rootStartId], socketedRelics: {} });
    showToast('Constellation di-reset ke Starting Node.');
  };

  const handleExportJson = () => {
    const payload = buildExportJson(
      race,
      maxForgePoints,
      Array.from(allocatedSet),
      build.socketedRelics
    );
    const json = JSON.stringify(payload, null, 2);
    void navigator.clipboard?.writeText(json);
    setImportText(json);
    setImportOpen(true);
    showToast('Build JSON disalin ke clipboard & dibuka untuk dilihat!');
  };

  const handleImportJson = () => {
    try {
      const parsed = JSON.parse(importText) as Partial<BuildExportJSON>;
      if (!parsed || !Array.isArray(parsed.allocatedNodeIds)) {
        showToast('Format JSON tidak valid (butuh allocatedNodeIds).');
        return;
      }
      const nextRace = parsed.race && RACES.some((r) => r.id === parsed.race) ? parsed.race : race;
      if (nextRace !== race) onChangeRace(nextRace);

      const reconciled = reconcileAllocatedForRace(parsed.allocatedNodeIds, nextRace);
      const capped = reconciled.slice(0, maxForgePoints + 1);
      onChangeBuild({
        allocatedNodeIds: capped,
        socketedRelics: parsed.socketedRelics ?? {},
      });
      setImportOpen(false);
      showToast(`Build berhasil diimpor (${capped.length - 1} node aktif)!`);
    } catch {
      showToast('Gagal parse JSON. Periksa tanda kutip & kurung kurawal.');
    }
  };

  return (
    <div
      className={
        embedded
          ? 'relative w-full h-full bg-[#070b12] flex flex-col overflow-hidden select-none border-t border-[#C8AA6E]/35'
          : 'fixed inset-0 z-50 bg-[#070b12] flex flex-col overflow-hidden select-none'
      }
    >
      {/* TOP CONSTELLATION CONTROL STRIP (RuneterraPrimitives) */}
      <div className="relative z-20 px-4 py-2 flex items-center justify-between gap-3 bg-[#090d14]/94 border-b border-[#C8AA6E]/40 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#C8AA6E]" />
            <div>
              <h2 className="font-display text-xs sm:text-sm font-bold tracking-[0.16em] uppercase text-[#F0E6D2] leading-none">
                THE FORGE CONSTELLATION
              </h2>
              <p className="text-[10px] font-mono-num text-[#A09B8C] mt-0.5">
                {nodes.length} NODES · DRAG PAN · WHEEL ZOOM · LEFT ALLOCATE · RIGHT REFUND
              </p>
            </div>
          </div>

          <RuneterraKeywordPill tone="amber">
            FP: {remainingPoints} / {maxForgePoints}
          </RuneterraKeywordPill>
        </div>

        {/* Search & Controls */}
        <div className="flex items-center gap-1.5">
          <div className="relative hidden md:block">
            <Search className="w-3.5 h-3.5 text-[#A09B8C] absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search: Anomaly, Thermal, Kintsugi..."
              className="rt-chamfer-4 w-56 pl-8 pr-10 py-1.5 bg-[#070B12] border border-[#C8AA6E]/45 focus:border-[#F0E6D2] outline-none text-xs text-[#F0E6D2] placeholder-[#6e6a60]"
            />
            {searchQuery && (
              <span className="absolute right-2.5 top-1/2 -translate-y-1/2 font-mono-num text-[10px] text-[#F59E0B] font-bold">
                {searchMatchSet.size}
              </span>
            )}
          </div>

          <RuneterraButton variant="obsidian" size="xs" onClick={resetCamera} title="Reset Camera">
            <Compass className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">CENTER</span>
          </RuneterraButton>

          <RuneterraButton variant="danger" size="xs" onClick={handleResetTree} title="Reset Tree">
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">RESET</span>
          </RuneterraButton>

          <RuneterraButton
            variant="obsidian"
            size="xs"
            onClick={() => setPanelOpen((p) => !p)}
            title="Toggle Build Summary"
          >
            {panelOpen ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
          </RuneterraButton>

          <RuneterraButton variant="gold" size="xs" onClick={onClose}>
            <X className="w-3.5 h-3.5" />
            <span>CLOSE</span>
          </RuneterraButton>
        </div>
      </div>

      {/* MAIN CANVAS STAGE + COLLAPSIBLE RUNETERRA BUILD INSPECTOR */}
      <div className="relative flex-1 overflow-hidden">
        <canvas
          ref={canvasRef}
          onWheel={handleWheel}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={() => {
            dragRef.current.dragging = false;
            setHoveredNode(null);
          }}
          onContextMenu={handleContextMenu}
          className="w-full h-full cursor-grab active:cursor-grabbing block"
        />

        {/* Toast Notification */}
        {toastMsg && (
          <div className="pointer-events-none fixed left-1/2 top-20 -translate-x-1/2 z-40 animate-step-enter">
            <RuneterraTooltip>{toastMsg}</RuneterraTooltip>
          </div>
        )}

        {/* FLOATING HOVER TOOLTIP (RuneterraTooltip) */}
        {hoveredNode && (
          <RuneterraTooltip
            className="fixed z-40 w-72"
            style={{
              left: Math.min(window.innerWidth - 304, mousePos.x + 18),
              top: Math.min(window.innerHeight - 260, Math.max(64, mousePos.y - 16)),
            }}
          >
            <div className="space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <img
                    src={getSkillIconUrl(hoveredNode, build.socketedRelics[hoveredNode.id])}
                    alt={hoveredNode.name}
                    className="w-11 h-11 border object-cover shrink-0"
                    style={{ borderColor: `${SECTOR_META[hoveredNode.sector].color}cc` }}
                  />
                  <div>
                    <div className="font-display text-xs font-bold uppercase text-[#F0E6D2] leading-tight">
                      {hoveredNode.name}
                    </div>
                    <div
                      className="text-[9.5px] font-mono-num font-bold uppercase mt-0.5"
                      style={{ color: SECTOR_META[hoveredNode.sector].color }}
                    >
                      {hoveredNode.type} · {SECTOR_META[hoveredNode.sector].name}
                    </div>
                  </div>
                </div>
                {allocatedSet.has(hoveredNode.id) && (
                  <RuneterraKeywordPill tone="teal">ACTIVE</RuneterraKeywordPill>
                )}
              </div>

              {hoveredNode.description && (
                <p className="text-[11px] text-[#d6cfc0] leading-snug">{hoveredNode.description}</p>
              )}

              {Object.keys(hoveredNode.stats).length > 0 && (
                <div className="bg-[#070B12]/90 p-2 border border-[#C8AA6E]/25 space-y-0.5 font-mono-num text-[10px]">
                  {STAT_LABELS.map((sl) => {
                    const val = hoveredNode.stats[sl.key];
                    if (!val) return null;
                    return (
                      <div key={sl.key} className="flex justify-between text-[#0AC8B9]">
                        <span>{sl.label}</span>
                        <strong>
                          +{val}
                          {sl.suffix ?? ''}
                        </strong>
                      </div>
                    );
                  })}
                </div>
              )}

              {hoveredNode.tradeOff && (
                <RuneterraKeywordPill tone="danger" fullWidth>
                  TRADE-OFF: {hoveredNode.tradeOff}
                </RuneterraKeywordPill>
              )}

              <div className="pt-1 border-t border-[#C8AA6E]/25 text-[10px] font-mono-num">
                {allocatedSet.has(hoveredNode.id) ? (
                  hoveredNode.type === 'relic' ? (
                    <span className="text-[#0AC8B9]">
                      Left-Click: Socket Relic · {hoveredCanRefund ? 'Right-Click: Refund' : 'Supporting path'}
                    </span>
                  ) : hoveredCanRefund ? (
                    <span className="text-[#C8AA6E]">Right-Click: Refund (+1 FP)</span>
                  ) : (
                    <span className="text-[#A09B8C]">
                      {hoveredNode.id === rootStartId
                        ? 'Race Starting Node'
                        : 'Cannot refund (supports child nodes)'}
                    </span>
                  )
                ) : previewPath.length > 0 ? (
                  <span
                    className={
                      previewPath.length <= remainingPoints
                        ? 'text-[#F59E0B] font-bold'
                        : 'text-[#EF4444] font-bold'
                    }
                  >
                    Left-Click: Allocate shortest path ({previewPath.length} FP)
                  </span>
                ) : null}
              </div>
            </div>
          </RuneterraTooltip>
        )}

        {/* RELIC SOCKET PICKER (RuneterraPanel) */}
        {activeRelicSocket && (
          <div className="fixed left-20 bottom-6 z-40 w-80 animate-step-enter">
            <RuneterraPanel
              title={activeRelicSocket.name}
              subtitle="RADIUS 210PX · RELIC SOCKET"
              titleIcon={<Gem className="w-3.5 h-3.5 text-[#0AC8B9]" />}
              accent="teal"
              headerRight={
                <button
                  type="button"
                  onClick={() => setActiveRelicSocket(null)}
                  className="p-1 border border-[#C8AA6E]/40 text-[#A09B8C] hover:text-[#F0E6D2]"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              }
            >
              <div className="p-3 space-y-1.5 max-h-60 overflow-y-auto rt-scroll">
                <RuneterraButton
                  variant="obsidian"
                  size="xs"
                  className="w-full"
                  onClick={() => {
                    const next = { ...build.socketedRelics };
                    delete next[activeRelicSocket.id];
                    onChangeBuild({ ...build, socketedRelics: next });
                    setActiveRelicSocket(null);
                  }}
                >
                  EMPTY SOCKET
                </RuneterraButton>
                {RELIC_CORES.map((core) => {
                  const isEquipped = build.socketedRelics[activeRelicSocket.id] === core.id;
                  return (
                    <button
                      key={core.id}
                      type="button"
                      onClick={() => {
                        forgeAudio.playUiFoley('metal');
                        onChangeBuild({
                          ...build,
                          socketedRelics: { ...build.socketedRelics, [activeRelicSocket.id]: core.id },
                        });
                        setActiveRelicSocket(null);
                        showToast(`Relic Core socketed: ${core.name}`);
                      }}
                      className={`rt-chamfer-4 w-full p-2 text-left border transition flex items-start gap-2.5 ${
                        isEquipped
                          ? 'bg-[#251f14] border-[#C8AA6E] text-[#F0E6D2]'
                          : 'bg-[#080d16] border-[#C8AA6E]/25 hover:border-[#0AC8B9] text-[#c7c0b0]'
                      }`}
                    >
                      <img
                        src={getRelicCoreIconUrl(core.id)}
                        alt={core.name}
                        className="w-9 h-9 border border-[#C8AA6E]/60 shrink-0 object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between text-[11px] font-bold">
                          <span style={{ color: core.color }}>{core.name}</span>
                          <span className="font-mono-num text-[9px] text-[#C8AA6E]">
                            ×{core.radiusMultiplier}
                          </span>
                        </div>
                        <p className="text-[10px] text-[#A09B8C] mt-0.5 leading-snug">{core.desc}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </RuneterraPanel>
          </div>
        )}

        {/* COLLAPSIBLE RIGHT BUILD & LIVE STATS SIDEBAR (RuneterraPanel) */}
        <aside
          className={`absolute right-4 top-3 bottom-3 w-[280px] z-30 transition-transform duration-300 ${
            panelOpen ? 'translate-x-0' : 'translate-x-[120%]'
          }`}
        >
          <RuneterraPanel
            title="CONSTELLATION BUILD"
            className="h-full"
            footer={
              <div className="grid grid-cols-2 gap-1.5">
                <RuneterraButton variant="obsidian" size="xs" onClick={handleExportJson}>
                  <Download className="w-3 h-3" /> EXPORT
                </RuneterraButton>
                <RuneterraButton
                  variant="obsidian"
                  size="xs"
                  onClick={() => {
                    setImportText('');
                    setImportOpen(true);
                  }}
                >
                  <Upload className="w-3 h-3" /> IMPORT
                </RuneterraButton>
              </div>
            }
          >
            <div className="flex-1 overflow-y-auto rt-scroll p-3 space-y-3">
              {/* Race Starting Node Selector */}
              <div className="space-y-1">
                <div className="font-display text-[10px] font-bold uppercase tracking-[0.14em] text-[#C8AA6E]">
                  RACE STARTING NODE
                </div>
                <select
                  value={race}
                  onChange={(e) => {
                    const nextRace = e.target.value as RaceId;
                    forgeAudio.playUiFoley('tick');
                    onChangeRace(nextRace);
                  }}
                  className="rt-chamfer-4 w-full bg-[#070B12] border border-[#C8AA6E]/45 px-2.5 py-1.5 text-xs text-[#F0E6D2] outline-none focus:border-[#F0E6D2]"
                >
                  {RACES.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name} ({r.startSector})
                    </option>
                  ))}
                </select>
              </div>

              {/* Aggregated Stats */}
              <div className="space-y-1">
                <div className="font-display text-[10px] font-bold uppercase tracking-[0.14em] text-[#C8AA6E]">
                  LIVE PASSIVE BONUSES
                </div>
                <div className="bg-[#070B12]/90 border border-[#C8AA6E]/25 p-2 space-y-1 font-mono-num text-[10.5px]">
                  {STAT_LABELS.map((sl) => {
                    const val = summary.stats[sl.key];
                    return (
                      <div
                        key={sl.key}
                        className={`flex justify-between ${
                          val > 0 ? 'text-[#F0E6D2] font-bold' : 'text-[#5c5a54]'
                        }`}
                      >
                        <span>{sl.label}</span>
                        <span className={val > 0 ? 'text-[#0AC8B9]' : ''}>
                          {val > 0 ? `+${val}` : '0'}
                          {sl.suffix ?? ''}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Active Keystones */}
              <div className="space-y-1.5">
                <div className="font-display text-[10px] font-bold uppercase tracking-[0.14em] text-[#C8AA6E]">
                  KEYSTONES ({summary.activeKeystoneNodes.length}/8)
                </div>
                {summary.activeKeystoneNodes.length === 0 ? (
                  <p className="text-[10px] font-mono-num text-[#8c8577]">
                    Belum ada Keystone aktif.
                  </p>
                ) : (
                  summary.activeKeystoneNodes.map((ks) => (
                    <div
                      key={ks.id}
                      className="rt-chamfer-4 p-2 bg-[#16120d] border border-[#C8AA6E]/55 space-y-1"
                    >
                      <div className="flex items-center gap-2">
                        <img
                          src={getSkillIconUrl(ks)}
                          alt={ks.name}
                          className="w-8 h-8 border object-cover shrink-0"
                          style={{ borderColor: SECTOR_META[ks.sector].color }}
                        />
                        <div className="font-display text-[11px] font-bold uppercase text-[#F0E6D2]">
                          {ks.name}
                        </div>
                      </div>
                      <p className="text-[10px] text-[#c7c0b0] leading-snug">{ks.description}</p>
                      {ks.tradeOff && (
                        <RuneterraKeywordPill tone="danger" fullWidth>
                          {ks.tradeOff}
                        </RuneterraKeywordPill>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          </RuneterraPanel>
        </aside>

        {/* EXPORT / IMPORT JSON MODAL (RuneterraModal) */}
        <RuneterraModal
          isOpen={importOpen}
          onClose={() => setImportOpen(false)}
          title="EXPORT / IMPORT BUILD JSON"
          maxWidthClass="max-w-lg"
          footer={
            <div className="flex justify-end gap-2">
              <RuneterraButton variant="obsidian" size="xs" onClick={() => setImportOpen(false)}>
                TUTUP
              </RuneterraButton>
              <RuneterraButton variant="gold" size="xs" onClick={handleImportJson}>
                TERAPKAN BUILD JSON
              </RuneterraButton>
            </div>
          }
        >
          <textarea
            value={importText}
            onChange={(e) => setImportText(e.target.value)}
            rows={10}
            placeholder="Tempel JSON hasil Export Build di sini..."
            className="w-full bg-[#070B12] border border-[#C8AA6E]/45 p-2.5 font-mono-num text-[11px] text-[#F0E6D2] outline-none focus:border-[#F0E6D2]"
          />
        </RuneterraModal>
      </div>
    </div>
  );
};
