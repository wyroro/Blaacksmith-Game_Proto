import React, { useEffect, useRef } from 'react';
import { UI_KIT_SCENES } from '../../data/uiKitManifest';
import type { QuenchMediumId, RaceId, StudioStep } from '../../types/forge';
import { getMiningZoneBgUrl } from '../../utils/assetIcons';
import type { AnvilStrikeEvent } from '../../types/forge';
import { BlacksmithActor } from './BlacksmithActor';

export type SceneId = 'home' | 'mining' | 'smelting' | 'forging' | 'shop';

interface SceneDirectorProps {
  activeScene: SceneId;
  activeRace: RaceId;
  activeMiningZoneId?: string;
  showActor: boolean;
  actorActionPulseId: number;
  actorStatusText: string;
  actorStatusKind: 'home' | 'mining' | 'smelting' | 'forging' | 'shop' | 'buff';
  cinemaMode: boolean;
  actorStageOffset?: 'center' | 'right';
  // Forge / Anvil / Quench VFX props
  forgeStep: StudioStep;
  heat: number;
  burnLimit: number;
  burned: boolean;
  coreSoak: number;
  bellowsPulseId: number;
  isHoldingBellows: boolean;
  strikeEvent: AnvilStrikeEvent | null;
  structuralStress: number;
  comboStreak: number;
  anvilFractured: boolean;
  kintsugiActive: boolean;
  quenchMediumId: QuenchMediumId;
  submerging: boolean;
  quenched: boolean;
  kintsugiRescued: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
  kind: 'ember' | 'spark' | 'smoke' | 'steam' | 'dust' | 'glint' | 'gold' | 'splash';
  gravity: number;
  bounceY?: number;
}

interface ShockwaveRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  life: number;
  maxLife: number;
  color: string;
}

const SCENE_BG: Record<SceneId, string> = {
  home: UI_KIT_SCENES.home,
  mining: UI_KIT_SCENES.mining,
  smelting: UI_KIT_SCENES.smelting,
  forging: UI_KIT_SCENES.forging,
  shop: UI_KIT_SCENES.shop,
};

const SCENE_VIDEO: Record<SceneId, string> = {
  home: '/assets/videos/scene-home.mp4',
  mining: '/assets/videos/scene-mining.mp4',
  smelting: '/assets/videos/scene-forge.mp4',
  forging: '/assets/videos/scene-forge.mp4',
  shop: '/assets/videos/scene-merchant.mp4',
};

const QUENCH_STEAM_COLOR: Record<QuenchMediumId, { steam: string; splash: string }> = {
  water: { steam: 'rgba(224,242,254,0.52)', splash: '#38bdf8' },
  'pine-resin-oil': { steam: 'rgba(254,243,199,0.5)', splash: '#f59e0b' },
  'cryo-brine': { steam: 'rgba(207,250,254,0.58)', splash: '#22d3ee' },
  'liquid-mana': { steam: 'rgba(233,213,255,0.54)', splash: '#c084fc' },
  'blood-quench': { steam: 'rgba(255,228,230,0.5)', splash: '#f43f5e' },
};

const MINING_ZONE_ATMOSPHERE: Record<
  string,
  { particlePrimary: string; particleSecondary: string; glowRgba: string; driftDown?: boolean }
> = {
  'copper-vein': {
    particlePrimary: '#fbbf24',
    particleSecondary: '#f97316',
    glowRgba: 'rgba(249, 115, 22, 0.42)',
  },
  'iron-cavern': {
    particlePrimary: 'rgba(203, 213, 225, 0.55)',
    particleSecondary: '#fbbf24',
    glowRgba: 'rgba(251, 191, 36, 0.36)',
  },
  'deep-basalt': {
    particlePrimary: '#22d3ee',
    particleSecondary: '#14b8a6',
    glowRgba: 'rgba(6, 182, 212, 0.46)',
  },
  'glacier-meteor-ridge': {
    particlePrimary: '#e0f2fe',
    particleSecondary: '#60a5fa',
    glowRgba: 'rgba(96, 165, 250, 0.42)',
    driftDown: true,
  },
  'volcanic-rift': {
    particlePrimary: '#fb923c',
    particleSecondary: '#ef4444',
    glowRgba: 'rgba(239, 68, 68, 0.50)',
  },
  'abyssal-spire-trench': {
    particlePrimary: '#67e8f9',
    particleSecondary: '#38bdf8',
    glowRgba: 'rgba(34, 211, 238, 0.46)',
  },
  'fractured-starfall-abyss': {
    particlePrimary: '#c084fc',
    particleSecondary: '#fde047',
    glowRgba: 'rgba(168, 85, 247, 0.48)',
  },
};

/**
 * Dynamic 100vh Scene Director
 * - Smooth 500ms cross-fade across Home, 7 Dynamic Mining Zone BGs, Outdoor Smithy, Anvil Close-Up, & Weapon Shop
 * - Scene-tailored 60 FPS HTML5 Canvas ambient & combat/forging VFX anchored to exact artwork % coordinates
 */
export const SceneDirector: React.FC<SceneDirectorProps> = ({
  activeScene,
  activeRace,
  activeMiningZoneId = 'copper-vein',
  showActor,
  actorActionPulseId,
  actorStatusText,
  actorStatusKind,
  cinemaMode,
  actorStageOffset = 'center',
  forgeStep,
  heat,
  burnLimit,
  burned,
  coreSoak,
  bellowsPulseId,
  isHoldingBellows,
  strikeEvent,
  structuralStress,
  comboStreak,
  anvilFractured,
  kintsugiActive,
  quenchMediumId,
  submerging,
  quenched,
  kintsugiRescued,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const activeVideoRef = useRef<HTMLVideoElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const ringsRef = useRef<ShockwaveRing[]>([]);

  const lastBellowsRef = useRef(0);
  const lastStrikeRef = useRef(0);
  const prevQuenchedRef = useRef(false);

  const isAnvilCloseup = activeScene === 'forging' && forgeStep === 3;
  const isOutdoorSmithy =
    activeScene === 'smelting' || (activeScene === 'forging' && forgeStep !== 3);

  const sceneRef = useRef(activeScene);
  const miningZoneRef = useRef(activeMiningZoneId);
  const stepRef = useRef(forgeStep);
  const heatRef = useRef(heat);
  const burnedRef = useRef(burned);
  const holdingRef = useRef(isHoldingBellows);
  const anvilRef = useRef(isAnvilCloseup);

  sceneRef.current = activeScene;
  miningZoneRef.current = activeMiningZoneId;
  stepRef.current = forgeStep;
  heatRef.current = heat;
  burnedRef.current = burned;
  holdingRef.current = isHoldingBellows;
  anvilRef.current = isAnvilCloseup;

  const activeVideoKey: SceneId =
    activeScene === 'smelting' ? 'forging' : activeScene;

  // Mount & play ONLY the single currently active scene video (75% less GPU VRAM & decode overhead!)
  useEffect(() => {
    const vid = activeVideoRef.current;
    if (!vid) return;
    if (isAnvilCloseup) {
      vid.pause();
    } else {
      vid.play().catch(() => {
        // Ignore browser autoplay policy interruptions until first interaction
      });
    }
  }, [activeVideoKey, isAnvilCloseup]);

  // Pump Bellows burst at Outdoor Stone Furnace mouth (65% X, 52% Y)
  useEffect(() => {
    if (
      activeScene !== 'forging' ||
      forgeStep !== 2 ||
      bellowsPulseId === 0 ||
      bellowsPulseId === lastBellowsRef.current
    ) {
      return;
    }
    lastBellowsRef.current = bellowsPulseId;
    const arr = particlesRef.current;
    for (let i = 0; i < 28; i++) {
      arr.push({
        x: 0.65 + (Math.random() - 0.5) * 0.08,
        y: 0.52 + (Math.random() - 0.5) * 0.06,
        vx: (Math.random() - 0.5) * 0.1,
        vy: -(0.14 + Math.random() * 0.25),
        size: 2 + Math.random() * 3.2,
        life: 0,
        maxLife: 0.85 + Math.random() * 0.85,
        color: Math.random() > 0.35 ? '#fef08a' : '#f97316',
        kind: 'ember',
        gravity: -0.04,
      });
    }
  }, [activeScene, forgeStep, bellowsPulseId]);

  // Step 3 Anvil Impact Sparks (47.5%, 58%)
  useEffect(() => {
    if (!isAnvilCloseup || !strikeEvent || strikeEvent.id === lastStrikeRef.current) return;
    lastStrikeRef.current = strikeEvent.id;

    const ix = 0.475;
    const iy = 0.58;
    const arr = particlesRef.current;

    const count =
      strikeEvent.quality === 'perfect' ? 40 : strikeEvent.technique === 'heavy' ? 34 : 26;
    const palette =
      strikeEvent.quality === 'perfect'
        ? ['#ffffff', '#fef08a', '#f59e0b', '#fde047']
        : strikeEvent.quality === 'sloppy'
        ? ['#ef4444', '#dc2626', '#991b1b', '#7f1d1d']
        : ['#fef08a', '#fb923c', '#f97316', '#ea580c'];

    for (let i = 0; i < count; i++) {
      const angle = -Math.PI + Math.random() * Math.PI * 1.15 - 0.08;
      const speed =
        (strikeEvent.quality === 'perfect' ? 0.34 : strikeEvent.quality === 'sloppy' ? 0.2 : 0.27) +
        Math.random() * 0.38;
      arr.push({
        x: ix + (Math.random() - 0.5) * 0.03,
        y: iy + (Math.random() - 0.5) * 0.018,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.09,
        size: strikeEvent.quality === 'perfect' ? 3 + Math.random() * 2.5 : 2.2 + Math.random() * 2.2,
        life: 0,
        maxLife: 0.65 + Math.random() * 0.65,
        color: palette[Math.floor(Math.random() * palette.length)],
        kind: 'spark',
        gravity: 0.92,
        bounceY: 0.72 + Math.random() * 0.16,
      });
    }

    ringsRef.current.push({
      x: ix,
      y: iy,
      radius: 0.015,
      maxRadius: strikeEvent.quality === 'perfect' ? 0.2 : strikeEvent.technique === 'fold' ? 0.15 : 0.11,
      life: 0,
      maxLife: strikeEvent.quality === 'perfect' ? 0.52 : 0.38,
      color:
        strikeEvent.quality === 'perfect'
          ? '#fde047'
          : strikeEvent.quality === 'sloppy'
          ? '#ef4444'
          : strikeEvent.technique === 'fold'
          ? '#c084fc'
          : '#fb923c',
    });
  }, [isAnvilCloseup, strikeEvent]);

  // Step 4 Quench Steam Burst
  useEffect(() => {
    if (activeScene !== 'forging' || forgeStep !== 4) {
      prevQuenchedRef.current = false;
      return;
    }
    const triggerNow = (submerging || quenched) && !prevQuenchedRef.current;
    if (triggerNow) {
      prevQuenchedRef.current = true;
      const arr = particlesRef.current;
      const qCol = QUENCH_STEAM_COLOR[quenchMediumId];

      for (let i = 0; i < 42; i++) {
        arr.push({
          x: (i % 3 === 0 ? 0.11 : 0.5) + (Math.random() - 0.5) * 0.18,
          y: (i % 3 === 0 ? 0.65 : 0.56) + (Math.random() - 0.5) * 0.06,
          vx: (Math.random() - 0.5) * 0.09,
          vy: -(0.11 + Math.random() * 0.16),
          size: 26 + Math.random() * 40,
          life: 0,
          maxLife: 1.2 + Math.random() * 1.0,
          color: qCol.steam,
          kind: 'steam',
          gravity: -0.02,
        });
      }
      for (let i = 0; i < 20; i++) {
        const angle = -Math.PI + Math.random() * Math.PI;
        const speed = 0.14 + Math.random() * 0.2;
        arr.push({
          x: 0.5 + (Math.random() - 0.5) * 0.1,
          y: 0.56,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.05,
          size: 3 + Math.random() * 2.5,
          life: 0,
          maxLife: 0.55 + Math.random() * 0.35,
          color: qCol.splash,
          kind: 'splash',
          gravity: 0.78,
        });
      }
    }
    if (!submerging && !quenched) prevQuenchedRef.current = false;
  }, [activeScene, forgeStep, submerging, quenched, quenchMediumId]);

  // Kintsugi Golden Motes
  useEffect(() => {
    if (activeScene !== 'forging' || forgeStep !== 4 || !quenched || !kintsugiRescued) return;
    const arr = particlesRef.current;
    for (let i = 0; i < 30; i++) {
      arr.push({
        x: 0.5 + (Math.random() - 0.5) * 0.2,
        y: 0.54 + (Math.random() - 0.5) * 0.08,
        vx: (Math.random() - 0.5) * 0.08,
        vy: -(0.09 + Math.random() * 0.16),
        size: 3 + Math.random() * 2.8,
        life: 0,
        maxLife: 1.3 + Math.random() * 0.8,
        color: i % 2 === 0 ? '#fef08a' : '#f59e0b',
        kind: 'gold',
        gravity: -0.025,
      });
    }
  }, [activeScene, forgeStep, quenched, kintsugiRescued]);

  // 60 FPS Scene-Adaptive Ambient & Active Particle Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let viewW = Math.max(1, window.innerWidth);
    let viewH = Math.max(1, window.innerHeight);

    const resize = () => {
      // Lightweight 1x canvas DPR cuts GPU pixel fill by 4x while keeping embers & sparks crisp
      viewW = Math.max(1, window.innerWidth);
      viewH = Math.max(1, window.innerHeight);
      canvas.width = viewW;
      canvas.height = viewH;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    let rafId = 0;
    let lastTime = performance.now();
    let emitTimer = 0;

    const CRYSTAL_SPOTS = [
      { x: 0.2, y: 0.36, color: '#fbbf24' },
      { x: 0.26, y: 0.54, color: '#38bdf8' },
      { x: 0.46, y: 0.63, color: '#fbbf24' },
      { x: 0.76, y: 0.38, color: '#38bdf8' },
      { x: 0.67, y: 0.61, color: '#fbbf24' },
    ];

    const loop = (now: number) => {
      if (document.hidden) {
        lastTime = now;
        rafId = requestAnimationFrame(loop);
        return;
      }
      const w = viewW;
      const h = viewH;
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      emitTimer += dt;

      if (emitTimer > 0.24 && particlesRef.current.length < 48) {
        emitTimer = 0;
        const arr = particlesRef.current;
        const sc = sceneRef.current;
        const st = stepRef.current;

        if (sc === 'home') {
          // Warm hearth embers & soft fireplace smoke at center (53% X, 66% Y)
          arr.push({
            x: 0.53 + (Math.random() - 0.5) * 0.08,
            y: 0.66 + (Math.random() - 0.5) * 0.04,
            vx: (Math.random() - 0.5) * 0.025,
            vy: -(0.04 + Math.random() * 0.06),
            size: 1.5 + Math.random() * 2.2,
            life: 0,
            maxLife: 1.4 + Math.random() * 1.1,
            color: Math.random() > 0.4 ? '#fb923c' : '#fef08a',
            kind: 'ember',
            gravity: -0.008,
          });
          if (Math.random() < 0.35) {
            arr.push({
              x: 0.53 + (Math.random() - 0.5) * 0.05,
              y: 0.55,
              vx: (Math.random() - 0.5) * 0.015,
              vy: -(0.04 + Math.random() * 0.03),
              size: 18 + Math.random() * 18,
              life: 0,
              maxLife: 2.0 + Math.random() * 1.0,
              color: 'rgba(226,232,240,0.16)',
              kind: 'steam',
              gravity: -0.004,
            });
          }
        } else if (sc === 'mining') {
          // Per-Zone Biome Weather & Mineral Glints (Thunder, Lantern Dust, Leyline, Snow, Magma, Abyssal, Cosmic)
          const zAtmo =
            MINING_ZONE_ATMOSPHERE[miningZoneRef.current] ?? MINING_ZONE_ATMOSPHERE['copper-vein'];
          arr.push({
            x: Math.random(),
            y: zAtmo.driftDown ? Math.random() * 0.25 : 0.15 + Math.random() * 0.8,
            vx: (Math.random() - 0.5) * 0.022,
            vy: zAtmo.driftDown
              ? 0.022 + Math.random() * 0.032
              : -(0.014 + Math.random() * 0.034),
            size: 1.4 + Math.random() * 2.1,
            life: 0,
            maxLife: 2.2 + Math.random() * 1.6,
            color: Math.random() > 0.45 ? zAtmo.particlePrimary : zAtmo.particleSecondary,
            kind: zAtmo.driftDown ? 'dust' : 'glint',
            gravity: 0,
          });
          if (Math.random() < 0.5) {
            const spot = CRYSTAL_SPOTS[Math.floor(Math.random() * CRYSTAL_SPOTS.length)];
            arr.push({
              x: spot.x + (Math.random() - 0.5) * 0.06,
              y: spot.y + (Math.random() - 0.5) * 0.06,
              vx: (Math.random() - 0.5) * 0.015,
              vy: -(0.02 + Math.random() * 0.028),
              size: 1.7 + Math.random() * 2.2,
              life: 0,
              maxLife: 1.2 + Math.random() * 0.9,
              color: zAtmo.particleSecondary,
              kind: 'glint',
              gravity: 0,
            });
          }
        } else if (sc === 'shop') {
          // Golden dust motes drifting diagonally through left sunbeams (10%–38% X)
          arr.push({
            x: 0.08 + Math.random() * 0.34,
            y: 0.25 + Math.random() * 0.5,
            vx: 0.014 + Math.random() * 0.014,
            vy: 0.006 + Math.random() * 0.01,
            size: 1.4 + Math.random() * 2.1,
            life: 0,
            maxLife: 2.4 + Math.random() * 1.6,
            color: '#fde68a',
            kind: 'dust',
            gravity: 0,
          });
        } else if (anvilRef.current) {
          // Subtle floating forge sparks in Anvil Close-Up
          arr.push({
            x: Math.random(),
            y: 0.92 + Math.random() * 0.1,
            vx: (Math.random() - 0.5) * 0.03,
            vy: -(0.06 + Math.random() * 0.09),
            size: 1.5 + Math.random() * 2.2,
            life: 0,
            maxLife: 1.5 + Math.random() * 1.2,
            color: Math.random() > 0.4 ? '#fb923c' : '#fef08a',
            kind: 'ember',
            gravity: -0.01,
          });
        } else {
          // Outdoor Smithy (`smelting` or `forging` non-closeup):
          // 1) Stone Furnace mouth embers at (65% X, 52% Y)
          if (st === 2 && burnedRef.current) {
            arr.push({
              x: 0.65 + (Math.random() - 0.5) * 0.08,
              y: 0.5,
              vx: (Math.random() - 0.5) * 0.03,
              vy: -(0.08 + Math.random() * 0.06),
              size: 28 + Math.random() * 28,
              life: 0,
              maxLife: 1.5 + Math.random() * 0.6,
              color: '#09090b',
              kind: 'smoke',
              gravity: -0.012,
            });
          } else {
            const count = holdingRef.current ? 4 : 2;
            for (let i = 0; i < count; i++) {
              arr.push({
                x: 0.65 + (Math.random() - 0.5) * 0.08,
                y: 0.52 + (Math.random() - 0.5) * 0.05,
                vx: (Math.random() - 0.5) * (holdingRef.current ? 0.09 : 0.035),
                vy: -(0.06 + Math.random() * (holdingRef.current ? 0.18 : 0.09)),
                size: 1.6 + Math.random() * 2.4,
                life: 0,
                maxLife: 1.3 + Math.random() * 1.1,
                color: heatRef.current > 75 && st === 2 ? '#fef08a' : '#f97316',
                kind: 'ember',
                gravity: -0.012,
              });
            }
          }

          // 2) Molten Crucible sparks at (71% X, 70% Y)
          if (Math.random() < 0.65) {
            arr.push({
              x: 0.71 + (Math.random() - 0.5) * 0.04,
              y: 0.69,
              vx: (Math.random() - 0.5) * 0.025,
              vy: -(0.05 + Math.random() * 0.06),
              size: 1.5 + Math.random() * 2,
              life: 0,
              maxLife: 1.0 + Math.random() * 0.8,
              color: '#fbbf24',
              kind: 'ember',
              gravity: -0.01,
            });
          }

          // 3) Rising steam from Quench Barrel & Trough at (11% X, 65% Y)
          if (Math.random() < 0.45) {
            arr.push({
              x: 0.11 + (Math.random() - 0.5) * 0.05,
              y: 0.65 + (Math.random() - 0.5) * 0.04,
              vx: (Math.random() - 0.5) * 0.015,
              vy: -(0.04 + Math.random() * 0.035),
              size: 18 + Math.random() * 20,
              life: 0,
              maxLife: 1.8 + Math.random() * 1.0,
              color: 'rgba(226,232,240,0.22)',
              kind: 'steam',
              gravity: -0.005,
            });
          }
        }
      }

      ctx.clearRect(0, 0, w, h);

      // Shockwave rings
      const rings = ringsRef.current;
      for (let i = rings.length - 1; i >= 0; i--) {
        const r = rings[i];
        r.life += dt;
        if (r.life >= r.maxLife) {
          rings.splice(i, 1);
          continue;
        }
        const p = r.life / r.maxLife;
        r.radius = 0.015 + (r.maxRadius - 0.015) * (1 - Math.pow(1 - p, 3));
        ctx.save();
        ctx.globalAlpha = (1 - p) * 0.88;
        ctx.strokeStyle = r.color;
        ctx.lineWidth = 4 * (1 - p) + 0.8;
        ctx.shadowColor = r.color;
        ctx.shadowBlur = 16;
        ctx.beginPath();
        ctx.arc(r.x * w, r.y * h, r.radius * Math.min(w, h), 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Particles
      const arr = particlesRef.current;
      for (let i = arr.length - 1; i >= 0; i--) {
        const p = arr[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          arr.splice(i, 1);
          continue;
        }
        const t = p.life / p.maxLife;
        p.vy += p.gravity * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;

        if (p.kind === 'spark' && p.bounceY !== undefined && p.y > p.bounceY) {
          p.y = p.bounceY;
          p.vy = -Math.abs(p.vy) * 0.45;
          p.vx *= 0.8;
        }

        const px = p.x * w;
        const py = p.y * h;

        ctx.save();
        if (p.kind === 'steam' || p.kind === 'smoke') {
          const radius = p.size * (0.75 + t * 1.25);
          const alpha = (1 - t) * (p.kind === 'smoke' ? 0.65 : 0.36);
          const grad = ctx.createRadialGradient(px, py, 2, px, py, radius);
          grad.addColorStop(
            0,
            p.kind === 'smoke'
              ? `rgba(12,10,11,${alpha})`
              : p.color.startsWith('rgba')
              ? p.color.replace(/[\d.]+\)$/, `${alpha})`)
              : `rgba(241,245,249,${alpha})`
          );
          grad.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(px, py, radius, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.kind === 'spark') {
          ctx.globalAlpha = Math.max(0, 1 - t);
          ctx.strokeStyle = p.color;
          ctx.lineWidth = p.size * 0.9;
          ctx.lineCap = 'round';
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(px - p.vx * w * 0.025, py - p.vy * h * 0.025);
          ctx.stroke();
        } else if (p.kind === 'dust' || p.kind === 'glint') {
          const fade = Math.sin(t * Math.PI);
          ctx.globalAlpha = fade * (p.kind === 'glint' ? 0.92 : 0.65);
          ctx.fillStyle = p.color;
          ctx.shadowColor = p.color;
          ctx.shadowBlur = p.kind === 'glint' ? 12 : 4;
          ctx.beginPath();
          ctx.arc(px, py, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.globalAlpha = Math.max(0, 1 - t);
          ctx.fillStyle = p.color;
          ctx.shadowColor = p.color;
          ctx.shadowBlur = p.kind === 'splash' ? 5 : 10;
          ctx.beginPath();
          ctx.arc(px, py, p.size * (1 - t * 0.35), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  const heatNorm = Math.max(0, Math.min(1, heat / 100));
  const isBurnDanger =
    activeScene === 'forging' && forgeStep === 2 && !burned && burnLimit - heat <= 7;
  const isStressDanger = isAnvilCloseup && !anvilFractured && structuralStress >= 75;
  const isCoreSoaked =
    activeScene === 'forging' && forgeStep === 2 && !burned && coreSoak >= 100;

  return (
    <div
      key={isAnvilCloseup && strikeEvent ? `scene-shake-${strikeEvent.id}` : 'scene-steady'}
      className={`pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#090D14] ${
        isAnvilCloseup && strikeEvent ? 'animate-anvil-shake' : ''
      }`}
    >
      {/* Single Active Scene Video OR Dynamic Per-Zone Mining Background */}
      <div className="absolute inset-0">
        {!isAnvilCloseup && activeScene !== 'mining' && (
          <video
            key={activeVideoKey}
            ref={activeVideoRef}
            src={SCENE_VIDEO[activeVideoKey]}
            poster={SCENE_BG[activeVideoKey]}
            autoPlay
            loop
            muted
            playsInline
            preload="metadata"
            className="absolute inset-0 w-full h-full object-cover"
          />
        )}

        {/* Dynamic Per-Zone Mining Biome Background (cross-fades on every zone click!) */}
        {activeScene === 'mining' && (
          <img
            key={activeMiningZoneId}
            src={getMiningZoneBgUrl(activeMiningZoneId)}
            alt={`Mining Zone: ${activeMiningZoneId}`}
            draggable={false}
            className="absolute inset-0 w-full h-full object-cover animate-step-enter"
          />
        )}

        {/* Active Hammering Close-Up (Only mounted on Forging Step 3) */}
        {isAnvilCloseup && (
          <img
            src="/assets/forge-anvil-closeup.jpg"
            alt="Anvil Hammering Close-Up"
            draggable={false}
            className="absolute inset-0 w-full h-full object-cover"
          />
        )}
      </div>

      {/* Subtle Peripheral Vignette for LoR HUD Legibility */}
      <div
        className="absolute inset-0 transition-opacity duration-500"
        style={{
          background: cinemaMode
            ? 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 45%, rgba(9,13,20,0.45) 100%)'
            : 'radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0.06) 15%, rgba(9,13,20,0.42) 70%, rgba(7,10,16,0.88) 100%)',
        }}
      />

      {/* SCENE-SPECIFIC GLOW OVERLAYS (mix-blend-mode: screen) */}
      {/* 1. HOME: Warm Fireplace & Candle Flicker */}
      {activeScene === 'home' && (
        <>
          <div
            className="absolute rounded-full animate-candle-flicker"
            style={{
              left: '53%',
              top: '65%',
              width: '28vw',
              height: '26vh',
              mixBlendMode: 'screen',
              background:
                'radial-gradient(circle, rgba(251,146,60,0.62) 0%, rgba(234,88,12,0.24) 48%, transparent 78%)',
            }}
          />
          <div
            className="absolute rounded-full animate-candle-flicker"
            style={{
              left: '86%',
              top: '57%',
              width: '12vw',
              height: '14vh',
              mixBlendMode: 'screen',
              background:
                'radial-gradient(circle, rgba(254,240,138,0.48) 0%, transparent 72%)',
            }}
          />
        </>
      )}

      {/* 2. MINING ZONES: Biome Atmospheric Rim Glow + Lantern Flicker */}
      {activeScene === 'mining' && (
        <>
          <div
            className="absolute rounded-full animate-candle-flicker"
            style={{
              left: '84%',
              top: '23%',
              width: '18vw',
              height: '20vh',
              mixBlendMode: 'screen',
              background:
                'radial-gradient(circle, rgba(251,191,36,0.42) 0%, rgba(234,88,12,0.16) 50%, transparent 75%)',
            }}
          />
          <div
            className="absolute rounded-full transition-all duration-500"
            style={{
              left: '36%',
              top: '22%',
              width: '32vw',
              height: '40vh',
              mixBlendMode: 'screen',
              background: `radial-gradient(circle, ${
                (
                  MINING_ZONE_ATMOSPHERE[activeMiningZoneId] ??
                  MINING_ZONE_ATMOSPHERE['copper-vein']
                ).glowRgba
              } 0%, transparent 74%)`,
            }}
          />
        </>
      )}

      {/* 3. OUTDOOR SMITHY: Stone Furnace (65% X, 52% Y) & Crucible (71% X, 70% Y) */}
      {isOutdoorSmithy && (
        <>
          <div
            className="absolute rounded-full animate-furnace-pulse transition-opacity duration-200"
            style={{
              left: '65%',
              top: '52%',
              width: forgeStep === 2 && isHoldingBellows ? '30vw' : '22vw',
              height: forgeStep === 2 && isHoldingBellows ? '28vh' : '22vh',
              mixBlendMode: 'screen',
              opacity: burned ? 0.14 : forgeStep === 2 ? 0.4 + heatNorm * 0.6 : 0.55,
              background:
                heat >= 75 && forgeStep === 2 && !burned
                  ? 'radial-gradient(circle, rgba(255,251,235,0.92) 0%, rgba(251,191,36,0.72) 40%, rgba(234,88,12,0.3) 70%, transparent 86%)'
                  : 'radial-gradient(circle, rgba(251,146,60,0.82) 0%, rgba(220,38,38,0.38) 52%, transparent 82%)',
            }}
          />
          <div
            className="absolute rounded-full animate-candle-flicker"
            style={{
              left: '71%',
              top: '70%',
              width: '15vw',
              height: '16vh',
              mixBlendMode: 'screen',
              background:
                'radial-gradient(circle, rgba(251,191,36,0.7) 0%, rgba(234,88,12,0.32) 48%, transparent 78%)',
            }}
          />
        </>
      )}

      {/* 4. WEAPON SHOP: Shop Hearth & Chandelier Warmth */}
      {activeScene === 'shop' && (
        <div
          className="absolute rounded-full animate-candle-flicker"
          style={{
            left: '71%',
            top: '55%',
            width: '18vw',
            height: '20vh',
            mixBlendMode: 'screen',
            background:
              'radial-gradient(circle, rgba(251,146,60,0.52) 0%, rgba(234,88,12,0.22) 50%, transparent 78%)',
          }}
        />
      )}

      {/* 5. STEP 3 ANVIL CLOSE-UP: Blade Heat Aura + Impact Flash + Streak Badge */}
      {isAnvilCloseup && (
        <>
          <div
            className="absolute rounded-full transition-all duration-200"
            style={{
              left: '47.5%',
              top: '58%',
              width: '26vw',
              height: '18vh',
              transform: 'translate(-50%, -50%)',
              mixBlendMode: heat < 28 ? 'multiply' : 'screen',
              opacity: heat < 28 ? 0.65 : 0.35 + heatNorm * 0.6,
              background:
                heat < 28
                  ? 'radial-gradient(ellipse, rgba(15,23,42,0.85) 0%, transparent 75%)'
                  : heat >= 75
                  ? 'radial-gradient(ellipse, rgba(255,255,255,0.92) 0%, rgba(254,240,138,0.75) 45%, transparent 80%)'
                  : 'radial-gradient(ellipse, rgba(251,146,60,0.82) 0%, rgba(220,38,38,0.35) 55%, transparent 80%)',
            }}
          />
          {strikeEvent && (
            <div
              key={`anvil-flash-${strikeEvent.id}`}
              className="absolute rounded-full animate-impact-flash"
              style={{
                left: '47.5%',
                top: '58%',
                width: strikeEvent.quality === 'perfect' ? '34vw' : '24vw',
                height: strikeEvent.quality === 'perfect' ? '30vh' : '22vh',
                mixBlendMode: 'screen',
                background:
                  strikeEvent.quality === 'sloppy'
                    ? 'radial-gradient(circle, rgba(248,113,113,0.92) 0%, rgba(220,38,38,0.55) 48%, transparent 78%)'
                    : 'radial-gradient(circle, rgba(255,255,255,1) 0%, rgba(254,240,138,0.9) 38%, rgba(245,158,11,0.45) 68%, transparent 84%)',
              }}
            />
          )}
          {(kintsugiActive || anvilFractured || strikeEvent?.quality === 'sloppy') && (
            <svg
              viewBox="0 0 180 70"
              className="absolute z-10"
              style={{
                left: '47.5%',
                top: '58%',
                width: '22vw',
                height: '10vh',
                transform: 'translate(-50%, -50%) rotate(-18deg)',
              }}
              aria-hidden="true"
            >
              {kintsugiActive && (anvilFractured || strikeEvent) ? (
                <g stroke="#facc15" strokeWidth="3" fill="none" strokeLinecap="round">
                  <path d="M 18 36 L 56 24 L 88 46 L 126 24 L 164 36" />
                </g>
              ) : anvilFractured || strikeEvent?.quality === 'sloppy' ? (
                <g stroke="#f43f5e" strokeWidth="3.2" fill="none" strokeLinecap="round">
                  <path d="M 28 32 L 72 48 L 106 20 L 150 42" />
                </g>
              ) : null}
            </svg>
          )}
          {strikeEvent && (
            <div
              key={`hud-callout-${strikeEvent.id}`}
              style={{ left: '47.5%', top: '38%' }}
              className={`absolute z-30 font-display text-lg sm:text-2xl font-black tracking-[0.2em] uppercase whitespace-nowrap drop-shadow-[0_4px_14px_rgba(0,0,0,0.98)] animate-float-callout ${
                strikeEvent.quality === 'perfect'
                  ? 'text-yellow-300'
                  : strikeEvent.quality === 'sloppy'
                  ? 'text-rose-400'
                  : strikeEvent.technique === 'fold'
                  ? 'text-purple-300'
                  : 'text-amber-200'
              }`}
            >
              {strikeEvent.callout}
            </div>
          )}
          {comboStreak >= 2 && !anvilFractured && (
            <div
              key={`streak-${comboStreak}`}
              className="absolute left-1/2 top-24 -translate-x-1/2 z-30 px-4 py-1.5 rounded-full bg-gradient-to-r from-[#451a03]/90 via-[#92400e]/95 to-[#451a03]/90 border border-yellow-300/80 shadow-[0_0_24px_rgba(250,204,21,0.55)] animate-step-enter"
            >
              <span className="font-display text-xs sm:text-sm font-black tracking-[0.18em] uppercase text-yellow-200">
                🔥 PERFECT STREAK ×{comboStreak}
              </span>
            </div>
          )}
        </>
      )}

      {/* WARM TORCHLIT LEFT GRADIENT BLENDING THE LEFT ARTISAN FOLIO INTO THE SCENE */}
      {!cinemaMode && actorStageOffset === 'right' && (
        <div
          aria-hidden="true"
          className="absolute inset-y-0 left-0 w-[46%] z-[11] pointer-events-none transition-opacity duration-500"
          style={{
            background:
              'linear-gradient(90deg, rgba(16,10,7,0.78) 0%, rgba(16,10,7,0.44) 55%, transparent 100%)',
          }}
        />
      )}

      {/* HERO FOREGROUND BLACKSMITH AVATAR (represents the player across scenes; auto-hides on Anvil Close-Up) */}
      <BlacksmithActor
        scene={activeScene}
        race={activeRace}
        visible={showActor && !isAnvilCloseup}
        actionPulseId={actorActionPulseId}
        statusText={actorStatusText}
        statusKind={actorStatusKind}
        cinemaMode={cinemaMode}
        stageOffset={actorStageOffset}
      />

      {/* DIEGETIC DANGER VIGNETTES */}
      {isBurnDanger && (
        <div
          className="absolute inset-0 z-20 animate-pulse"
          style={{
            boxShadow:
              'inset 0 0 115px rgba(234, 88, 12, 0.78), inset 0 0 42px rgba(220, 38, 38, 0.65)',
          }}
        >
          <div className="absolute left-1/2 top-24 -translate-x-1/2 px-4 py-1 rounded-full bg-[#450a0a]/90 border border-orange-400/80 text-orange-200 font-display text-xs font-extrabold tracking-[0.16em] uppercase">
            ⚠ BURN LIMIT CRITICAL — LEPAS BELLOWS!
          </div>
        </div>
      )}
      {isCoreSoaked && !isBurnDanger && (
        <div
          className="absolute inset-0 z-20"
          style={{ boxShadow: 'inset 0 0 70px rgba(245, 158, 11, 0.28)' }}
        />
      )}
      {isStressDanger && (
        <div
          className="absolute inset-0 z-20 animate-pulse"
          style={{
            boxShadow:
              'inset 0 0 120px rgba(220, 38, 38, 0.82), inset 0 0 44px rgba(159, 18, 57, 0.7)',
          }}
        >
          <div className="absolute left-1/2 top-24 -translate-x-1/2 px-4 py-1 rounded-full bg-[#450a0a]/92 border border-rose-400/80 text-rose-200 font-display text-xs font-extrabold tracking-[0.16em] uppercase">
            ⚠ STRESS CRITICAL — GUNAKAN PRECISION TAP [2]!
          </div>
        </div>
      )}

      {/* 60 FPS FULLSCREEN HTML5 CANVAS PARTICLE LAYER */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full z-[15]" />
    </div>
  );
};
