import { useCallback, useEffect, useRef, useState } from 'react';
import { RotateCcw, Swords, Trophy, Volume2, VolumeX, X } from 'lucide-react';
import dojoBgSrc from '../assets/game/dojo-bg.jpg';
import watermelonSrc from '../assets/game/watermelon.png';
import orangeSrc from '../assets/game/orange.png';
import appleSrc from '../assets/game/apple.png';
import mangoSrc from '../assets/game/mango.png';
import {
  playBombExplosion,
  playFruitSlice,
  playMissFruit,
  playSwordSwipe,
} from '../utils/sound';

type FruitKind = 'watermelon' | 'orange' | 'apple' | 'mango';
type EntityKind = FruitKind | 'bomb';

interface FruitSpec {
  src: string;
  juiceColor: string;
  innerColor: string;
  radius: number;
  points: number;
}

const FRUIT_SPECS: Record<FruitKind, FruitSpec> = {
  watermelon: {
    src: watermelonSrc,
    juiceColor: '#E11D48',
    innerColor: '#F43F5E',
    radius: 34,
    points: 1,
  },
  orange: {
    src: orangeSrc,
    juiceColor: '#FB923C',
    innerColor: '#F97316',
    radius: 28,
    points: 1,
  },
  apple: {
    src: appleSrc,
    juiceColor: '#84CC16',
    innerColor: '#BEF264',
    radius: 27,
    points: 1,
  },
  mango: {
    src: mangoSrc,
    juiceColor: '#FBBF24',
    innerColor: '#F59E0B',
    radius: 29,
    points: 2,
  },
};

const FRUIT_KINDS: FruitKind[] = ['watermelon', 'orange', 'apple', 'mango'];

interface Entity {
  id: number;
  kind: EntityKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  angle: number;
  spin: number;
  sliced: boolean;
}

interface SlicedHalf {
  kind: FruitKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  angle: number;
  spin: number;
  sliceAngle: number;
  side: -1 | 1;
  alpha: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  alpha: number;
  decay: number;
  gravity: number;
}

interface Splatter {
  x: number;
  y: number;
  radius: number;
  color: string;
  alpha: number;
  blobs: Array<{ dx: number; dy: number; r: number }>;
}

interface FloatingText {
  x: number;
  y: number;
  text: string;
  color: string;
  alpha: number;
  vy: number;
  scale: number;
}

interface TrailPoint {
  x: number;
  y: number;
  life: number;
}

interface FruitNinjaGameProps {
  bestScore: number;
  soundEnabled: boolean;
  timerBadge: string;
  onBestScore: (score: number) => void;
  onToggleSound: () => void;
  onClose: () => void;
}

function segmentCircleHit(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  cx: number,
  cy: number,
  r: number,
): boolean {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq < 0.0001) {
    return (cx - x1) ** 2 + (cy - y1) ** 2 <= r * r;
  }
  const t = Math.max(0, Math.min(1, ((cx - x1) * dx + (cy - y1) * dy) / lenSq));
  const px = x1 + t * dx;
  const py = y1 + t * dy;
  return (cx - px) ** 2 + (cy - py) ** 2 <= r * r;
}

function createDojoWoodCanvas(width: number, height: number): HTMLCanvasElement {
  const off = document.createElement('canvas');
  off.width = Math.max(1, Math.floor(width));
  off.height = Math.max(1, Math.floor(height));
  const ctx = off.getContext('2d');
  if (!ctx) return off;

  const plankCount = Math.max(5, Math.round(width / 64));
  const plankW = width / plankCount;

  for (let i = 0; i < plankCount; i += 1) {
    const x = i * plankW;
    const toneShift = (i % 3) * 7 - 7;
    const baseGrad = ctx.createLinearGradient(x, 0, x + plankW, 0);
    baseGrad.addColorStop(0, `rgb(${76 + toneShift}, ${44 + toneShift}, ${22 + toneShift})`);
    baseGrad.addColorStop(0.5, `rgb(${102 + toneShift}, ${60 + toneShift}, ${30 + toneShift})`);
    baseGrad.addColorStop(1, `rgb(${68 + toneShift}, ${38 + toneShift}, ${18 + toneShift})`);
    ctx.fillStyle = baseGrad;
    ctx.fillRect(x, 0, plankW + 1, height);

    // Subtle wood grain lines
    ctx.strokeStyle = 'rgba(35, 18, 8, 0.22)';
    ctx.lineWidth = 1;
    for (let g = 0; g < 6; g += 1) {
      const gx = x + ((g + 0.5) / 6) * plankW;
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.bezierCurveTo(
        gx + (g % 2 === 0 ? 4 : -4),
        height * 0.33,
        gx + (g % 2 === 0 ? -4 : 4),
        height * 0.66,
        gx,
        height,
      );
      ctx.stroke();
    }

    // Plank seam
    ctx.fillStyle = 'rgba(20, 10, 4, 0.65)';
    ctx.fillRect(x, 0, 2, height);
  }

  // Warm dojo spotlight vignette
  const vig = ctx.createRadialGradient(
    width * 0.5,
    height * 0.45,
    Math.min(width, height) * 0.12,
    width * 0.5,
    height * 0.5,
    Math.max(width, height) * 0.72,
  );
  vig.addColorStop(0, 'rgba(255, 224, 160, 0.08)');
  vig.addColorStop(0.65, 'rgba(0, 0, 0, 0.12)');
  vig.addColorStop(1, 'rgba(12, 6, 2, 0.58)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, width, height);

  return off;
}

function drawIronBomb(ctx: CanvasRenderingContext2D, r: number, nowSec: number): void {
  // Subtle danger aura
  const pulse = 0.25 + 0.15 * Math.sin(nowSec * 12);
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.18, 0, Math.PI * 2);
  ctx.fillStyle = `rgba(255, 80, 40, ${pulse})`;
  ctx.fill();

  // Metallic sphere body
  const grad = ctx.createRadialGradient(-r * 0.32, -r * 0.32, r * 0.1, 0, 0, r);
  grad.addColorStop(0, '#5B6470');
  grad.addColorStop(0.35, '#252A30');
  grad.addColorStop(1, '#0C0E11');
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#07080A';
  ctx.stroke();

  // Painted red warning X
  ctx.strokeStyle = '#EF4444';
  ctx.lineWidth = Math.max(4, r * 0.16);
  ctx.lineCap = 'round';
  const cross = r * 0.38;
  ctx.beginPath();
  ctx.moveTo(-cross, -cross);
  ctx.lineTo(cross, cross);
  ctx.moveTo(cross, -cross);
  ctx.lineTo(-cross, cross);
  ctx.stroke();

  // Fuse cap
  ctx.fillStyle = '#3B424D';
  ctx.fillRect(-r * 0.22, -r - 4, r * 0.44, 8);

  // Curved fuse cord
  ctx.beginPath();
  ctx.moveTo(0, -r - 4);
  ctx.quadraticCurveTo(r * 0.35, -r - 16, r * 0.55, -r - 8);
  ctx.strokeStyle = '#D6B88D';
  ctx.lineWidth = 3.5;
  ctx.stroke();

  // Animated spark at fuse tip
  const sparkX = r * 0.55;
  const sparkY = -r - 8;
  const sparkR = 5 + Math.sin(nowSec * 30) * 2.5;
  const sparkGrad = ctx.createRadialGradient(sparkX, sparkY, 1, sparkX, sparkY, sparkR * 2.1);
  sparkGrad.addColorStop(0, '#FFFFFF');
  sparkGrad.addColorStop(0.4, '#FFE89E');
  sparkGrad.addColorStop(0.8, '#FF7A45');
  sparkGrad.addColorStop(1, 'rgba(255, 122, 69, 0)');
  ctx.fillStyle = sparkGrad;
  ctx.beginPath();
  ctx.arc(sparkX, sparkY, sparkR * 2.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function FruitNinjaGame({
  bestScore,
  soundEnabled,
  timerBadge,
  onBestScore,
  onToggleSound,
  onClose,
}: FruitNinjaGameProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [phase, setPhase] = useState<'ready' | 'playing' | 'gameover'>('ready');
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [gameOverReason, setGameOverReason] = useState<'bomb' | 'miss'>('miss');
  const [newBestAchieved, setNewBestAchieved] = useState(false);

  const soundRef = useRef(soundEnabled);
  soundRef.current = soundEnabled;

  const bestScoreRef = useRef(bestScore);
  bestScoreRef.current = bestScore;

  const phaseRef = useRef(phase);
  phaseRef.current = phase;

  const scoreRef = useRef(0);
  const livesRef = useRef(3);

  const spritesRef = useRef<Partial<Record<FruitKind, HTMLImageElement>>>({});
  const dojoImgRef = useRef<HTMLImageElement | null>(null);
  const woodBgRef = useRef<HTMLCanvasElement | null>(null);

  // Mutable simulation state inside refs for silky 60fps
  const entitiesRef = useRef<Entity[]>([]);
  const halvesRef = useRef<SlicedHalf[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const splattersRef = useRef<Splatter[]>([]);
  const textsRef = useRef<FloatingText[]>([]);
  const trailRef = useRef<TrailPoint[]>([]);

  const pointerDownRef = useRef(false);
  const lastPointerRef = useRef<{ x: number; y: number } | null>(null);
  const lastSwipeSoundRef = useRef(0);
  const nextEntityIdRef = useRef(1);
  const spawnCooldownRef = useRef(0.5);
  const elapsedRef = useRef(0);
  const shakeRef = useRef(0);
  const flashAlphaRef = useRef(0);
  const flashColorRef = useRef('#FFFFFF');

  const comboCountRef = useRef(0);
  const comboTimerRef = useRef(0);
  const comboPosRef = useRef({ x: 180, y: 200 });

  // Preload Gemini-generated dojo background & fruit sprites
  useEffect(() => {
    const bg = new Image();
    bg.src = dojoBgSrc;
    dojoImgRef.current = bg;
    for (const kind of FRUIT_KINDS) {
      const img = new Image();
      img.src = FRUIT_SPECS[kind].src;
      spritesRef.current[kind] = img;
    }
  }, []);

  // Escape key closes modal
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const startNewGame = useCallback(() => {
    entitiesRef.current = [];
    halvesRef.current = [];
    particlesRef.current = [];
    splattersRef.current = [];
    textsRef.current = [];
    trailRef.current = [];
    scoreRef.current = 0;
    livesRef.current = 3;
    elapsedRef.current = 0;
    spawnCooldownRef.current = 0.45;
    shakeRef.current = 0;
    flashAlphaRef.current = 0;
    comboCountRef.current = 0;
    comboTimerRef.current = 0;
    setScore(0);
    setLives(3);
    setNewBestAchieved(false);
    setPhase('playing');
  }, []);

  const triggerGameOver = useCallback(
    (reason: 'bomb' | 'miss') => {
      setGameOverReason(reason);
      setPhase('gameover');
      if (scoreRef.current > bestScoreRef.current) {
        setNewBestAchieved(true);
        onBestScore(scoreRef.current);
      }
    },
    [onBestScore],
  );

  // Main Canvas Resize + 60fps Game Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = container.clientWidth || 336;
    let height = container.clientHeight || 420;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      width = Math.max(260, Math.floor(rect.width));
      height = Math.max(300, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      woodBgRef.current = createDojoWoodCanvas(width, height);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    const spawnWave = () => {
      const difficulty = Math.min(1, elapsedRef.current / 55);
      const count = 1 + Math.floor(Math.random() * (2 + Math.floor(difficulty * 3)));
      const scale = Math.min(1, width / 420);
      const gravity = height * 1.15;

      for (let i = 0; i < count; i += 1) {
        const isBomb = elapsedRef.current > 3 && Math.random() < 0.14 + difficulty * 0.08;
        const kind: EntityKind = isBomb
          ? 'bomb'
          : FRUIT_KINDS[Math.floor(Math.random() * FRUIT_KINDS.length)];
        const baseRadius = kind === 'bomb' ? 26 : FRUIT_SPECS[kind].radius;
        const radius = Math.max(20, Math.round(baseRadius * (0.78 + scale * 0.28)));

        const margin = radius + 18;
        const x = margin + Math.random() * Math.max(20, width - margin * 2);
        const y = height + radius + 12 + i * 18;

        // Aim gently toward center so fruits stay inside the window
        const targetX = width * (0.25 + Math.random() * 0.5);
        const flightTime = 1.15 + Math.random() * 0.35;
        const vx = (targetX - x) / flightTime;
        const peakHeight = height * (0.62 + Math.random() * 0.25);
        const vy = -Math.sqrt(2 * gravity * peakHeight);

        entitiesRef.current.push({
          id: nextEntityIdRef.current++,
          kind,
          x,
          y,
          vx,
          vy,
          radius,
          angle: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 5.2,
          sliced: false,
        });
      }
    };

    const sliceSegment = (x1: number, y1: number, x2: number, y2: number) => {
      if (phaseRef.current !== 'playing') return;
      const dist = Math.hypot(x2 - x1, y2 - y1);
      if (dist < 2) return;

      const nowMs = performance.now();
      if (soundRef.current && dist > 18 && nowMs - lastSwipeSoundRef.current > 130) {
        lastSwipeSoundRef.current = nowMs;
        playSwordSwipe();
      }

      const sliceAngle = Math.atan2(y2 - y1, x2 - x1);

      for (const entity of entitiesRef.current) {
        if (entity.sliced) continue;
        if (!segmentCircleHit(x1, y1, x2, y2, entity.x, entity.y, entity.radius * 1.05)) {
          continue;
        }

        entity.sliced = true;

        if (entity.kind === 'bomb') {
          if (soundRef.current) playBombExplosion();
          shakeRef.current = 18;
          flashColorRef.current = '#FFF7ED';
          flashAlphaRef.current = 0.92;
          for (let p = 0; p < 34; p += 1) {
            const a = Math.random() * Math.PI * 2;
            const sp = 90 + Math.random() * 290;
            particlesRef.current.push({
              x: entity.x,
              y: entity.y,
              vx: Math.cos(a) * sp,
              vy: Math.sin(a) * sp,
              radius: 3 + Math.random() * 6,
              color: p % 3 === 0 ? '#FFE89E' : p % 2 === 0 ? '#FF7A45' : '#EF4444',
              alpha: 1,
              decay: 1.4,
              gravity: 240,
            });
          }
          triggerGameOver('bomb');
          return;
        }

        // Fruit sliced!
        const spec = FRUIT_SPECS[entity.kind];
        scoreRef.current += spec.points;
        setScore(scoreRef.current);

        // Combo tracking
        comboCountRef.current += 1;
        comboTimerRef.current = 0.2;
        comboPosRef.current = { x: entity.x, y: entity.y };

        if (soundRef.current) playFruitSlice(comboCountRef.current);

        // Two flying fruit halves
        const perpX = -Math.sin(sliceAngle);
        const perpY = Math.cos(sliceAngle);
        for (const side of [-1, 1] as const) {
          halvesRef.current.push({
            kind: entity.kind,
            x: entity.x + perpX * side * 4,
            y: entity.y + perpY * side * 4,
            vx: entity.vx + perpX * side * (70 + Math.random() * 45),
            vy: entity.vy - 40 + perpY * side * 40,
            radius: entity.radius,
            angle: entity.angle,
            spin: entity.spin + side * (4 + Math.random() * 3),
            sliceAngle: sliceAngle - entity.angle,
            side,
            alpha: 1,
          });
        }

        // Juice droplets
        for (let p = 0; p < 16; p += 1) {
          const a = Math.random() * Math.PI * 2;
          const sp = 60 + Math.random() * 210;
          particlesRef.current.push({
            x: entity.x,
            y: entity.y,
            vx: Math.cos(a) * sp,
            vy: Math.sin(a) * sp - 40,
            radius: 2.5 + Math.random() * 4.5,
            color: p % 3 === 0 ? spec.innerColor : spec.juiceColor,
            alpha: 1,
            decay: 1.35 + Math.random() * 0.4,
            gravity: 520,
          });
        }

        // Dojo wall juice splatter
        const blobs = Array.from({ length: 6 }, () => {
          const a = Math.random() * Math.PI * 2;
          const d = 10 + Math.random() * (entity.radius * 0.9);
          return {
            dx: Math.cos(a) * d,
            dy: Math.sin(a) * d,
            r: 3 + Math.random() * 8,
          };
        });
        splattersRef.current.push({
          x: entity.x,
          y: entity.y,
          radius: entity.radius * 0.72,
          color: spec.juiceColor,
          alpha: 0.42,
          blobs,
        });
        if (splattersRef.current.length > 14) {
          splattersRef.current.shift();
        }

        textsRef.current.push({
          x: entity.x,
          y: entity.y - 12,
          text: `+${spec.points}`,
          color: '#FFE89E',
          alpha: 1,
          vy: -55,
          scale: 1,
        });
      }
    };

    const getLocalPos = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    };

    const onPointerDown = (e: PointerEvent) => {
      canvas.setPointerCapture(e.pointerId);
      pointerDownRef.current = true;
      const pos = getLocalPos(e);
      lastPointerRef.current = pos;
      trailRef.current.push({ x: pos.x, y: pos.y, life: 1 });
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!pointerDownRef.current) return;
      const pos = getLocalPos(e);
      const prev = lastPointerRef.current;
      if (prev) {
        sliceSegment(prev.x, prev.y, pos.x, pos.y);
      }
      lastPointerRef.current = pos;
      trailRef.current.push({ x: pos.x, y: pos.y, life: 1 });
      if (trailRef.current.length > 22) {
        trailRef.current.shift();
      }
    };

    const onPointerUp = () => {
      pointerDownRef.current = false;
      lastPointerRef.current = null;
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerUp);

    let rafId = 0;
    let lastTime = performance.now();

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const nowSec = now / 1000;
      const gravity = height * 1.15;

      // Update simulation
      if (phaseRef.current === 'playing') {
        elapsedRef.current += dt;
        spawnCooldownRef.current -= dt;
        if (spawnCooldownRef.current <= 0) {
          spawnWave();
          const difficulty = Math.min(1, elapsedRef.current / 55);
          spawnCooldownRef.current = Math.max(0.72, 1.55 - difficulty * 0.65) + Math.random() * 0.35;
        }

        // Combo flush
        if (comboTimerRef.current > 0) {
          comboTimerRef.current -= dt;
          if (comboTimerRef.current <= 0) {
            if (comboCountRef.current >= 3) {
              const bonus = comboCountRef.current;
              scoreRef.current += bonus;
              setScore(scoreRef.current);
              textsRef.current.push({
                x: Math.min(width - 70, Math.max(70, comboPosRef.current.x)),
                y: Math.max(52, comboPosRef.current.y - 26),
                text: `COMBO ${comboCountRef.current}×! +${bonus}`,
                color: '#A5F2D0',
                alpha: 1,
                vy: -42,
                scale: 1.25,
              });
            }
            comboCountRef.current = 0;
          }
        }
      }

      // Update active entities
      const nextEntities: Entity[] = [];
      for (const e of entitiesRef.current) {
        if (e.sliced) continue;
        e.x += e.vx * dt;
        e.y += e.vy * dt;
        e.vy += gravity * dt;
        e.angle += e.spin * dt;

        // Bounce gently off side walls
        if (e.x < e.radius && e.vx < 0) {
          e.x = e.radius;
          e.vx = -e.vx * 0.6;
        } else if (e.x > width - e.radius && e.vx > 0) {
          e.x = width - e.radius;
          e.vx = -e.vx * 0.6;
        }

        if (e.y > height + e.radius + 36 && e.vy > 0) {
          if (phaseRef.current === 'playing' && e.kind !== 'bomb') {
            livesRef.current = Math.max(0, livesRef.current - 1);
            setLives(livesRef.current);
            flashColorRef.current = '#E11D48';
            flashAlphaRef.current = 0.28;
            if (soundRef.current) playMissFruit();
            if (livesRef.current <= 0) {
              triggerGameOver('miss');
            }
          }
          continue;
        }
        nextEntities.push(e);
      }
      entitiesRef.current = nextEntities;

      // Update sliced halves
      const nextHalves: SlicedHalf[] = [];
      for (const h of halvesRef.current) {
        h.x += h.vx * dt;
        h.y += h.vy * dt;
        h.vy += gravity * dt;
        h.angle += h.spin * dt;
        h.alpha -= dt * 0.65;
        if (h.y < height + h.radius + 60 && h.alpha > 0.02) {
          nextHalves.push(h);
        }
      }
      halvesRef.current = nextHalves;

      // Update particles
      const nextParticles: Particle[] = [];
      for (const p of particlesRef.current) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += p.gravity * dt;
        p.alpha -= p.decay * dt;
        if (p.alpha > 0.02) nextParticles.push(p);
      }
      particlesRef.current = nextParticles;

      // Fade splatters slowly
      splattersRef.current = splattersRef.current.filter((s) => {
        s.alpha -= dt * 0.045;
        return s.alpha > 0.01;
      });

      // Update floating texts
      textsRef.current = textsRef.current.filter((t) => {
        t.y += t.vy * dt;
        t.alpha -= dt * 1.1;
        return t.alpha > 0.02;
      });

      // Decay katana trail
      trailRef.current = trailRef.current.filter((pt) => {
        pt.life -= dt * 5.8;
        return pt.life > 0;
      });

      if (shakeRef.current > 0) {
        shakeRef.current = Math.max(0, shakeRef.current - dt * 36);
      }
      if (flashAlphaRef.current > 0) {
        flashAlphaRef.current = Math.max(0, flashAlphaRef.current - dt * 2.2);
      }

      // === RENDER ===
      ctx.save();
      if (shakeRef.current > 0.2) {
        ctx.translate(
          (Math.random() - 0.5) * shakeRef.current,
          (Math.random() - 0.5) * shakeRef.current,
        );
      }

      // 1. Dojo wooden wall background (Gemini-generated with cover scaling)
      const bgImg = dojoImgRef.current;
      if (bgImg && bgImg.complete && bgImg.naturalWidth > 0) {
        const scaleBg = Math.max(width / bgImg.naturalWidth, height / bgImg.naturalHeight);
        const bw = bgImg.naturalWidth * scaleBg;
        const bh = bgImg.naturalHeight * scaleBg;
        ctx.drawImage(bgImg, (width - bw) / 2, (height - bh) / 2, bw, bh);
      } else if (woodBgRef.current) {
        ctx.drawImage(woodBgRef.current, 0, 0, width, height);
      } else {
        ctx.fillStyle = '#4A2B16';
        ctx.fillRect(0, 0, width, height);
      }

      // 2. Juice splatters on wood
      for (const s of splattersRef.current) {
        ctx.save();
        ctx.globalAlpha = s.alpha;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
        ctx.fill();
        for (const b of s.blobs) {
          ctx.beginPath();
          ctx.arc(s.x + b.dx, s.y + b.dy, b.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // 3. Sliced fruit halves
      for (const h of halvesRef.current) {
        const img = spritesRef.current[h.kind];
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, h.alpha));
        ctx.translate(h.x, h.y);
        ctx.rotate(h.angle);
        ctx.beginPath();
        ctx.rotate(h.sliceAngle);
        if (h.side === -1) {
          ctx.rect(-h.radius * 1.4, -h.radius * 1.4, h.radius * 2.8, h.radius * 1.4);
        } else {
          ctx.rect(-h.radius * 1.4, 0, h.radius * 2.8, h.radius * 1.4);
        }
        ctx.clip();
        ctx.rotate(-h.sliceAngle);
        if (img && img.complete && img.naturalWidth > 0) {
          ctx.drawImage(img, -h.radius, -h.radius, h.radius * 2, h.radius * 2);
        }
        ctx.restore();
      }

      // 4. Active whole fruits & bombs
      for (const e of entitiesRef.current) {
        ctx.save();
        ctx.translate(e.x, e.y);
        ctx.rotate(e.angle);
        if (e.kind === 'bomb') {
          drawIronBomb(ctx, e.radius, nowSec);
        } else {
          const img = spritesRef.current[e.kind];
          if (img && img.complete && img.naturalWidth > 0) {
            ctx.shadowColor = 'rgba(0, 0, 0, 0.35)';
            ctx.shadowBlur = 10;
            ctx.shadowOffsetY = 5;
            ctx.drawImage(img, -e.radius, -e.radius, e.radius * 2, e.radius * 2);
          } else {
            ctx.fillStyle = FRUIT_SPECS[e.kind].juiceColor;
            ctx.beginPath();
            ctx.arc(0, 0, e.radius, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.restore();
      }

      // 5. Juice & explosion particles
      for (const p of particlesRef.current) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 6. Katana blade slash trail
      const trail = trailRef.current;
      if (trail.length >= 2) {
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        for (let i = 1; i < trail.length; i += 1) {
          const p0 = trail[i - 1];
          const p1 = trail[i];
          const ratio = i / trail.length;
          const alpha = Math.min(1, p1.life);

          // Outer mint glow
          ctx.strokeStyle = `rgba(165, 242, 208, ${alpha * 0.55})`;
          ctx.lineWidth = Math.max(2, ratio * 15);
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.stroke();

          // White katana core
          ctx.strokeStyle = `rgba(255, 255, 255, ${alpha * 0.95})`;
          ctx.lineWidth = Math.max(1.2, ratio * 6);
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.stroke();
        }
        ctx.restore();
      }

      // 7. Floating score & combo text
      for (const t of textsRef.current) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, t.alpha);
        ctx.font = `700 ${Math.round(18 * t.scale)}px "Fredoka", sans-serif`;
        ctx.textAlign = 'center';
        ctx.lineWidth = 4;
        ctx.strokeStyle = 'rgba(24, 16, 10, 0.85)';
        ctx.strokeText(t.text, t.x, t.y);
        ctx.fillStyle = t.color;
        ctx.fillText(t.text, t.x, t.y);
        ctx.restore();
      }

      // 8. Screen flash (bomb explosion / missed fruit)
      if (flashAlphaRef.current > 0.01) {
        ctx.fillStyle = flashColorRef.current;
        ctx.globalAlpha = flashAlphaRef.current;
        ctx.fillRect(0, 0, width, height);
      }

      ctx.restore();
      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerUp);
    };
  }, [triggerGameOver]);

  return (
    <div
      id="fruit-ninja-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="fruit-ninja-title"
      className="fixed inset-0 z-[110] flex items-center justify-center bg-on-cream/65 backdrop-blur-[2px] p-2 sm:p-4"
    >
      <div className="relative flex flex-col w-full max-w-[680px] h-[min(92dvh,560px)] rounded-xl border border-light-outline-variant bg-[#2A180D] text-white shadow-2xl overflow-hidden select-none">
        {/* Compact Game HUD Header */}
        <header className="flex items-center justify-between gap-2 px-3 py-2 bg-[#1F1108] border-b border-white/10 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <span className="inline-flex items-center justify-center w-7 h-7 rounded-md bg-mint text-on-mint shrink-0">
              <Swords className="w-4 h-4" />
            </span>
            <div className="flex flex-col min-w-0">
              <h2 id="fruit-ninja-title" className="font-headline text-label-lg leading-tight truncate">
                Komodoro Fruit Ninja
              </h2>
              <div className="flex items-center gap-2 font-label text-[10px] text-white/75 tabular-nums">
                <span>SKOR: <strong className="text-butter">{score}</strong></span>
                <span className="inline-flex items-center gap-0.5">
                  <Trophy className="w-3 h-3 text-tangerine" />
                  {Math.max(bestScore, score)}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {/* Live Pomodoro timer pill while playing */}
            <span
              title="Timer Pomodoro aktif"
              className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full bg-light-primary text-light-on-primary font-label text-[11px] tabular-nums"
            >
              {timerBadge}
            </span>

            {/* 3 Lives X indicators */}
            <div className="flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-black/35" aria-label={`Sisa nyawa ${lives} dari 3`}>
              {[0, 1, 2].map((idx) => {
                const lost = idx >= lives;
                return (
                  <span
                    key={idx}
                    className={`font-headline text-xs font-bold leading-none px-0.5 ${
                      lost ? 'text-red-500 scale-110' : 'text-white/30'
                    }`}
                  >
                    ✕
                  </span>
                );
              })}
            </div>

            <button
              type="button"
              onClick={onToggleSound}
              aria-label="Aktifkan atau matikan suara game"
              className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 transition-colors cursor-pointer"
            >
              {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup Fruit Ninja"
              className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-white/10 hover:bg-red-500 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Interactive Dojo Canvas Stage */}
        <div ref={containerRef} className="relative flex-1 min-h-0 overflow-hidden touch-none">
          <canvas
            ref={canvasRef}
            className="block w-full h-full cursor-crosshair touch-none"
          />

          {/* Ready Overlay */}
          {phase === 'ready' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/35 p-4 text-center">
              <div className="flex items-center gap-2">
                <img src={watermelonSrc} alt="Semangka" className="w-12 h-12 drop-shadow-md" />
                <img src={orangeSrc} alt="Jeruk" className="w-10 h-10 drop-shadow-md" />
                <img src={appleSrc} alt="Apel hijau" className="w-10 h-10 drop-shadow-md" />
                <img src={mangoSrc} alt="Mangga" className="w-10 h-10 drop-shadow-md" />
              </div>
              <h3 className="font-headline text-headline-lg text-butter drop-shadow">
                FRUIT NINJA
              </h3>
              <p className="max-w-xs font-body text-label-sm text-white/90">
                Gesek mouse atau layar untuk memotong buah saat jeda istirahat. Hindari bom &amp; jangan biarkan 3 buah jatuh!
              </p>
              <button
                id="fruit-ninja-start-btn"
                type="button"
                onClick={startNewGame}
                className="mt-1 inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-butter text-on-butter font-headline text-title-md hover:bg-tangerine hover:text-on-tangerine transition-colors cursor-pointer shadow-lg"
              >
                <Swords className="w-4 h-4" />
                <span>Mulai Tebas!</span>
              </button>
            </div>
          )}

          {/* Game Over Overlay */}
          {phase === 'gameover' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/55 p-4 text-center">
              <span className="px-3 py-1 rounded-full bg-tangerine text-on-tangerine font-label text-label-sm uppercase">
                {gameOverReason === 'bomb' ? 'KENA BOM!' : '3 BUAH TERLEWAT'}
              </span>
              <h3 className="font-headline text-headline-lg text-white">Game Over</h3>
              <div className="flex items-center gap-4 px-5 py-2.5 rounded-xl bg-black/40 border border-white/10">
                <div className="flex flex-col">
                  <span className="font-label text-[10px] text-white/65">SKOR</span>
                  <span className="font-headline text-headline-lg text-butter tabular-nums">
                    {score}
                  </span>
                </div>
                <div className="w-px h-8 bg-white/15" />
                <div className="flex flex-col">
                  <span className="font-label text-[10px] text-white/65">TERBAIK</span>
                  <span className="font-headline text-headline-lg text-mint tabular-nums">
                    {Math.max(bestScore, score)}
                  </span>
                </div>
              </div>
              {newBestAchieved && (
                <span className="font-label text-label-sm text-mint">
                  Rekor baru tercapai!
                </span>
              )}
              <div className="flex items-center gap-2 mt-1">
                <button
                  type="button"
                  onClick={startNewGame}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-butter text-on-butter font-body text-label-lg hover:bg-tangerine hover:text-on-tangerine transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Main Lagi</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex items-center px-4 py-2 rounded-full bg-white/15 text-white font-body text-label-sm hover:bg-white/25 transition-colors cursor-pointer"
                >
                  Kembali Fokus
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
