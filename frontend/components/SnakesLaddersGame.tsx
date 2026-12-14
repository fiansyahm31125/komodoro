import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Bot,
  Crown,
  Dices,
  Footprints,
  RotateCcw,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Trophy,
  User,
  Users,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { SnakesLaddersPlayMode, SnakesLaddersSave } from '../types/komodoro';
import {
  playBoardStep,
  playBoardWin,
  playDiceRoll,
  playLadderClimb,
  playSnakeSlide,
} from '../utils/sound';
import { DEFAULT_SNAKES_LADDERS_SAVE } from '../utils/storage';
import { SnakesLaddersLogo } from './SnakesLaddersLogo';

interface BoardJump {
  from: number;
  to: number;
  color: string;
}

const LADDERS: BoardJump[] = [
  { from: 4, to: 25, color: '#0F766E' },
  { from: 13, to: 46, color: '#15803D' },
  { from: 33, to: 49, color: '#0D9488' },
  { from: 42, to: 63, color: '#16A34A' },
  { from: 50, to: 69, color: '#0F766E' },
  { from: 74, to: 92, color: '#15803D' },
];

const SNAKES: BoardJump[] = [
  { from: 27, to: 5, color: '#E11D48' },
  { from: 40, to: 3, color: '#EA580C' },
  { from: 54, to: 31, color: '#DC2626' },
  { from: 66, to: 45, color: '#D97706' },
  { from: 89, to: 53, color: '#BE123C' },
  { from: 98, to: 62, color: '#E11D48' },
];

const LADDER_MAP = new Map(LADDERS.map((l) => [l.from, l.to]));
const SNAKE_MAP = new Map(SNAKES.map((s) => [s.from, s.to]));

/**
 * Returns (rowFromTop 0..9, col 0..9) for square 1..100 in classic boustrophedon layout.
 */
function getSquareGridPos(square: number): { rowFromTop: number; col: number } {
  const clamped = Math.max(1, Math.min(100, square));
  const idx = clamped - 1;
  const rowFromBottom = Math.floor(idx / 10);
  const colInRow = idx % 10;
  const col = rowFromBottom % 2 === 0 ? colInRow : 9 - colInRow;
  return { rowFromTop: 9 - rowFromBottom, col };
}

function getSquareCenter(square: number): { x: number; y: number } {
  const { rowFromTop, col } = getSquareGridPos(square);
  return { x: col * 100 + 50, y: rowFromTop * 100 + 50 };
}

function buildBoardSquares(): number[] {
  const cells: number[] = [];
  for (let rowFromTop = 0; rowFromTop < 10; rowFromTop += 1) {
    const rowFromBottom = 9 - rowFromTop;
    for (let col = 0; col < 10; col += 1) {
      const num =
        rowFromBottom % 2 === 0
          ? rowFromBottom * 10 + col + 1
          : rowFromBottom * 10 + (10 - col);
      cells.push(num);
    }
  }
  return cells;
}

const BOARD_SQUARES = buildBoardSquares();

function renderSnakeSvg(snake: BoardJump) {
  const start = getSquareCenter(snake.from);
  const end = getSquareCenter(snake.to);
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const amp = Math.min(58, Math.max(32, len * 0.14));

  const c1x = start.x + dx * 0.25 + nx * amp;
  const c1y = start.y + dy * 0.25 + ny * amp;
  const midX = start.x + dx * 0.5;
  const midY = start.y + dy * 0.5;
  const c2x = start.x + dx * 0.75 - nx * amp;
  const c2y = start.y + dy * 0.75 - ny * amp;

  const d = `M ${start.x} ${start.y} Q ${c1x} ${c1y} ${midX} ${midY} T ${end.x} ${end.y}`;
  const headAngle = Math.atan2(c1y - start.y, c1x - start.x);

  return (
    <g key={`snake-${snake.from}`} opacity={0.92}>
      {/* Outer outline */}
      <path d={d} stroke="#1F1209" strokeWidth={18} strokeLinecap="round" fill="none" opacity={0.28} />
      {/* Body */}
      <path d={d} stroke={snake.color} strokeWidth={13} strokeLinecap="round" fill="none" />
      {/* Dotted scale pattern */}
      <path
        d={d}
        stroke="#FFE89E"
        strokeWidth={5}
        strokeLinecap="round"
        strokeDasharray="2 18"
        fill="none"
        opacity={0.75}
      />
      {/* Snake head at `from` */}
      <g transform={`translate(${start.x}, ${start.y}) rotate(${(headAngle * 180) / Math.PI})`}>
        <ellipse cx={0} cy={0} rx={15} ry={12} fill={snake.color} stroke="#1F1209" strokeWidth={2} />
        <circle cx={-3} cy={-5} r={3.2} fill="#FFFFFF" />
        <circle cx={-3} cy={5} r={3.2} fill="#FFFFFF" />
        <circle cx={-3.5} cy={-5} r={1.6} fill="#181C1A" />
        <circle cx={-3.5} cy={5} r={1.6} fill="#181C1A" />
        {/* Forked tongue */}
        <path
          d="M -14 0 L -24 0 M -24 0 L -29 -4 M -24 0 L -29 4"
          stroke="#991B1B"
          strokeWidth={2.2}
          strokeLinecap="round"
        />
      </g>
    </g>
  );
}

function renderLadderSvg(ladder: BoardJump) {
  const start = getSquareCenter(ladder.from);
  const end = getSquareCenter(ladder.to);
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const len = Math.hypot(dx, dy) || 1;
  const nx = (-dy / len) * 14;
  const ny = (dx / len) * 14;

  const rungCount = Math.max(4, Math.floor(len / 44));
  const rungs: Array<{ x1: number; y1: number; x2: number; y2: number }> = [];
  for (let i = 1; i < rungCount; i += 1) {
    const t = i / rungCount;
    const rx = start.x + dx * t;
    const ry = start.y + dy * t;
    rungs.push({
      x1: rx - nx,
      y1: ry - ny,
      x2: rx + nx,
      y2: ry + ny,
    });
  }

  return (
    <g key={`ladder-${ladder.from}`} opacity={0.9}>
      {/* Shadow */}
      <g stroke="rgba(0,0,0,0.22)" strokeWidth={7} strokeLinecap="round" transform="translate(3, 4)">
        <line x1={start.x - nx} y1={start.y - ny} x2={end.x - nx} y2={end.y - ny} />
        <line x1={start.x + nx} y1={start.y + ny} x2={end.x + nx} y2={end.y + ny} />
      </g>
      {/* Rungs */}
      {rungs.map((r, idx) => (
        <line
          key={idx}
          x1={r.x1}
          y1={r.y1}
          x2={r.x2}
          y2={r.y2}
          stroke="#F59E0B"
          strokeWidth={5.5}
          strokeLinecap="round"
        />
      ))}
      {/* Side rails */}
      <line
        x1={start.x - nx}
        y1={start.y - ny}
        x2={end.x - nx}
        y2={end.y - ny}
        stroke={ladder.color}
        strokeWidth={6.5}
        strokeLinecap="round"
      />
      <line
        x1={start.x + nx}
        y1={start.y + ny}
        x2={end.x + nx}
        y2={end.y + ny}
        stroke={ladder.color}
        strokeWidth={6.5}
        strokeLinecap="round"
      />
    </g>
  );
}

const DICE_PIPS: Record<number, Array<[number, number]>> = {
  1: [[50, 50]],
  2: [
    [28, 28],
    [72, 72],
  ],
  3: [
    [28, 28],
    [50, 50],
    [72, 72],
  ],
  4: [
    [28, 28],
    [72, 28],
    [28, 72],
    [72, 72],
  ],
  5: [
    [28, 28],
    [72, 28],
    [50, 50],
    [28, 72],
    [72, 72],
  ],
  6: [
    [28, 24],
    [72, 24],
    [28, 50],
    [72, 50],
    [28, 76],
    [72, 76],
  ],
};

function DiceFace({ value, rolling }: { value: number; rolling: boolean }) {
  const pips = DICE_PIPS[value] ?? DICE_PIPS[1];
  return (
    <svg
      viewBox="0 0 100 100"
      className={`w-9 h-9 rounded-lg bg-white border-2 border-light-outline-variant shadow-sm shrink-0 transition-transform duration-100 ${
        rolling ? 'animate-spin' : ''
      }`}
      aria-hidden="true"
    >
      {pips.map(([cx, cy], idx) => (
        <circle
          key={idx}
          cx={cx}
          cy={cy}
          r={9}
          fill={value === 1 || value === 6 ? '#BA1A1A' : '#181C1A'}
        />
      ))}
    </svg>
  );
}

interface SnakesLaddersGameProps {
  saved?: SnakesLaddersSave;
  soundEnabled: boolean;
  timerBadge: string;
  onSave: (next: SnakesLaddersSave) => void;
  onToggleSound: () => void;
  onClose: () => void;
}

export function SnakesLaddersGame({
  saved,
  soundEnabled,
  timerBadge,
  onSave,
  onToggleSound,
  onClose,
}: SnakesLaddersGameProps) {
  const [game, setGame] = useState<SnakesLaddersSave>(() => ({
    ...DEFAULT_SNAKES_LADDERS_SAVE,
    ...(saved ?? {}),
  }));
  const [displayP1, setDisplayP1] = useState(game.playerPos);
  const [displayP2, setDisplayP2] = useState(game.botPos);
  const [rolling, setRolling] = useState(false);
  const [animating, setAnimating] = useState(false);
  const [dicePreview, setDicePreview] = useState(game.lastDice ?? 6);

  const gameRef = useRef(game);
  gameRef.current = game;

  const soundRef = useRef(soundEnabled);
  soundRef.current = soundEnabled;

  const animCancelledRef = useRef(false);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    animCancelledRef.current = false;
    return () => {
      mountedRef.current = false;
      animCancelledRef.current = true;
    };
  }, []);

  const sleep = (ms: number) =>
    new Promise<void>((resolve) => {
      window.setTimeout(resolve, ms);
    });

  const commitState = useCallback(
    (next: SnakesLaddersSave) => {
      gameRef.current = next;
      if (mountedRef.current) {
        setGame(next);
        setDisplayP1(next.playerPos);
        setDisplayP2(next.botPos);
      }
      onSave(next);
    },
    [onSave],
  );

  const executeTurn = useCallback(
    async (actor: 'p1' | 'p2') => {
      const cur = gameRef.current;
      if (rolling || animating || cur.winner) return;

      setRolling(true);
      setAnimating(true);
      if (soundRef.current) playDiceRoll();

      // Quick dice tumble
      for (let i = 0; i < 6; i += 1) {
        if (animCancelledRef.current) return;
        setDicePreview(1 + Math.floor(Math.random() * 6));
        await sleep(55);
      }

      const roll = 1 + Math.floor(Math.random() * 6);
      if (animCancelledRef.current) return;
      setDicePreview(roll);
      setRolling(false);

      const startPos = actor === 'p1' ? cur.playerPos : cur.botPos;
      const steps: number[] = [];
      let cursor = startPos;
      let dir = 1;
      for (let s = 0; s < roll; s += 1) {
        if (cursor + dir > 100) dir = -1;
        cursor += dir;
        steps.push(cursor);
      }

      const landedBeforeJump = steps[steps.length - 1] ?? startPos;
      let finalPos = landedBeforeJump;
      let eventLabel = '';

      if (LADDER_MAP.has(landedBeforeJump)) {
        finalPos = LADDER_MAP.get(landedBeforeJump)!;
        eventLabel = `up:${landedBeforeJump}:${finalPos}`;
      } else if (SNAKE_MAP.has(landedBeforeJump)) {
        finalPos = SNAKE_MAP.get(landedBeforeJump)!;
        eventLabel = `down:${landedBeforeJump}:${finalPos}`;
      } else if (finalPos === 100) {
        eventLabel = 'win:100';
      } else if (roll === 6) {
        eventLabel = `bonus:${finalPos}`;
      } else {
        eventLabel = `step:${landedBeforeJump}:${finalPos}`;
      }

      const won = finalPos === 100;
      const nextTurn: 'p1' | 'p2' = won
        ? actor
        : roll === 6
          ? actor
          : actor === 'p1'
            ? 'p2'
            : 'p1';

      // Prepare final committed snapshot immediately so even if user closes mid-animation, progress is saved
      const finalSnapshot: SnakesLaddersSave = {
        ...cur,
        playerPos: actor === 'p1' ? finalPos : cur.playerPos,
        botPos: actor === 'p2' ? finalPos : cur.botPos,
        turn: nextTurn,
        lastDice: roll,
        lastEvent: eventLabel,
        winner: won ? actor : null,
        rollsCount: cur.rollsCount + 1,
        p1Wins: won && actor === 'p1' ? cur.p1Wins + 1 : cur.p1Wins,
        p2Wins: won && actor === 'p2' ? cur.p2Wins + 1 : cur.p2Wins,
      };
      onSave(finalSnapshot);
      gameRef.current = finalSnapshot;

      // Animate token step by step
      for (let i = 0; i < steps.length; i += 1) {
        if (animCancelledRef.current) return;
        const pos = steps[i];
        if (actor === 'p1') setDisplayP1(pos);
        else setDisplayP2(pos);
        if (soundRef.current) playBoardStep(i);
        await sleep(125);
      }

      if (finalPos !== landedBeforeJump && !animCancelledRef.current) {
        await sleep(180);
        if (animCancelledRef.current) return;
        if (soundRef.current) {
          if (finalPos > landedBeforeJump) playLadderClimb();
          else playSnakeSlide();
        }
        if (actor === 'p1') setDisplayP1(finalPos);
        else setDisplayP2(finalPos);
        await sleep(180);
      }

      if (won && soundRef.current && !animCancelledRef.current) {
        playBoardWin();
      }

      if (!animCancelledRef.current && mountedRef.current) {
        setGame(finalSnapshot);
        setAnimating(false);
      }
    },
    [rolling, animating, onSave],
  );

  // Bot auto-turn when playMode === 'bot' and turn === 'p2'
  useEffect(() => {
    if (game.playMode !== 'bot' || game.turn !== 'p2' || game.winner || rolling || animating) {
      return;
    }
    const timer = window.setTimeout(() => {
      void executeTurn('p2');
    }, 480);
    return () => window.clearTimeout(timer);
  }, [game.playMode, game.turn, game.winner, rolling, animating, executeTurn]);

  // Escape closes, Space rolls for active human player
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        const cur = gameRef.current;
        if (cur.winner) return;
        if (cur.playMode === 'bot' && cur.turn !== 'p1') return;
        void executeTurn(cur.turn);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, executeTurn]);

  function handleResetRound() {
    if (rolling || animating) return;
    const reset: SnakesLaddersSave = {
      ...game,
      playerPos: 1,
      botPos: 1,
      turn: 'p1',
      lastDice: null,
      lastEvent: '',
      winner: null,
      rollsCount: 0,
    };
    setDicePreview(6);
    commitState(reset);
  }

  function handleSwitchPlayMode(nextMode: SnakesLaddersPlayMode) {
    if (rolling || animating || nextMode === game.playMode) return;
    commitState({
      ...game,
      playMode: nextMode,
    });
  }

  const p1Coords = useMemo(() => getSquareCenter(displayP1), [displayP1]);
  const p2Coords = useMemo(() => getSquareCenter(displayP2), [displayP2]);
  const sameCell = displayP1 === displayP2;

  const canHumanRoll =
    !rolling && !animating && !game.winner && (game.playMode === '2p' || game.turn === 'p1');

  const parsedEvent = useMemo(() => {
    const raw = game.lastEvent || '';
    const parts = raw.split(':');
    if (parts[0] === 'up' && parts[1] && parts[2]) {
      return { kind: 'up' as const, a: parts[1], b: parts[2] };
    }
    if (parts[0] === 'down' && parts[1] && parts[2]) {
      return { kind: 'down' as const, a: parts[1], b: parts[2] };
    }
    if (parts[0] === 'win') {
      return { kind: 'win' as const, a: '100', b: '100' };
    }
    if (parts[0] === 'bonus' && parts[1]) {
      return { kind: 'bonus' as const, a: parts[1], b: '' };
    }
    if (parts[0] === 'step' && parts[2]) {
      return { kind: 'step' as const, a: parts[2], b: '' };
    }
    return null;
  }, [game.lastEvent]);

  return (
    <div
      id="snakes-ladders-modal"
      role="dialog"
      aria-modal="true"
      aria-label="Permainan papan"
      className="fixed inset-0 z-[110] flex items-center justify-center bg-on-cream/65 backdrop-blur-[2px] p-2 sm:p-4"
    >
      <div className="relative flex flex-col w-full max-w-[460px] max-h-[95dvh] rounded-xl border border-light-outline-variant bg-cream text-on-cream shadow-2xl overflow-hidden select-none">
        {/* Full-icon Header (no text labels) */}
        <header className="flex items-center justify-between gap-2 px-3 py-2 bg-light-surface-container-low border-b border-light-outline-variant shrink-0">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-mint text-on-mint shrink-0">
              <SnakesLaddersLogo className="w-6 h-6" />
            </span>

            <div className="inline-flex items-center rounded-full border border-light-outline-variant bg-light-surface-container p-0.5">
              <button
                type="button"
                aria-pressed={game.playMode === 'bot'}
                onClick={() => handleSwitchPlayMode('bot')}
                aria-label="Mode lawan bot"
                className={`inline-flex items-center justify-center w-7 h-6 rounded-full transition-colors cursor-pointer ${
                  game.playMode === 'bot'
                    ? 'bg-light-primary text-light-on-primary'
                    : 'text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                <Bot className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-pressed={game.playMode === '2p'}
                onClick={() => handleSwitchPlayMode('2p')}
                aria-label="Mode 2 pemain"
                className={`inline-flex items-center justify-center w-7 h-6 rounded-full transition-colors cursor-pointer ${
                  game.playMode === '2p'
                    ? 'bg-light-primary text-light-on-primary'
                    : 'text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                <Users className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <span
              title="Timer Pomodoro aktif"
              className="inline-flex items-center px-2 py-0.5 rounded-full bg-light-primary text-light-on-primary font-label text-[11px] tabular-nums"
            >
              {timerBadge}
            </span>

            <button
              type="button"
              onClick={onToggleSound}
              aria-label="Aktifkan atau matikan suara"
              className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-light-surface-container text-light-on-surface hover:bg-mint hover:text-on-mint transition-colors cursor-pointer"
            >
              {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            </button>

            <button
              type="button"
              onClick={handleResetRound}
              disabled={rolling || animating}
              aria-label="Mulai ronde baru"
              className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-light-surface-container text-light-on-surface hover:bg-butter hover:text-on-butter transition-colors cursor-pointer disabled:opacity-50"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>

            <button
              id="close-snakes-ladders-btn"
              type="button"
              onClick={onClose}
              aria-label="Tutup papan"
              className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-light-surface-container text-light-on-surface hover:bg-[#e81123] hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Full-icon Score / Turn Strip */}
        <div className="flex items-center justify-between gap-2 px-3 py-1.5 bg-light-surface-container/60 border-b border-light-outline-variant text-[11px] font-label shrink-0">
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#00563E] text-white shrink-0">
              <User className="w-3 h-3" aria-hidden="true" />
            </span>
            <span className="font-semibold text-light-on-surface tabular-nums">
              #{displayP1}
            </span>
            <span className="inline-flex items-center gap-0.5 text-light-on-surface-variant tabular-nums">
              <Trophy className="w-3 h-3 text-tangerine" aria-hidden="true" />
              {game.p1Wins}
            </span>
          </div>

          <span
            aria-label="Status giliran"
            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full ${
              game.winner
                ? 'bg-tangerine text-on-tangerine'
                : 'bg-butter text-on-butter'
            }`}
          >
            {game.winner ? (
              <>
                <Crown className="w-3.5 h-3.5" aria-hidden="true" />
                <span
                  className={`inline-block w-2.5 h-2.5 rounded-full border border-white ${
                    game.winner === 'p1' ? 'bg-[#00563E]' : 'bg-[#FF7A45]'
                  }`}
                />
              </>
            ) : game.turn === 'p1' ? (
              <User className="w-3.5 h-3.5 text-[#00563E]" aria-hidden="true" />
            ) : game.playMode === 'bot' ? (
              <Bot className="w-3.5 h-3.5 text-[#D9480F]" aria-hidden="true" />
            ) : (
              <Users className="w-3.5 h-3.5 text-[#D9480F]" aria-hidden="true" />
            )}
          </span>

          <div className="flex items-center gap-1.5 min-w-0">
            <span className="inline-flex items-center gap-0.5 text-light-on-surface-variant tabular-nums">
              <Trophy className="w-3 h-3 text-cobalt" aria-hidden="true" />
              {game.p2Wins}
            </span>
            <span className="font-semibold text-light-on-surface tabular-nums">
              #{displayP2}
            </span>
            <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#FF7A45] text-[#1E0A00] shrink-0">
              {game.playMode === 'bot' ? (
                <Bot className="w-3 h-3" aria-hidden="true" />
              ) : (
                <User className="w-3 h-3" aria-hidden="true" />
              )}
            </span>
          </div>
        </div>

        {/* 10x10 Board Stage */}
        <div className="p-2 sm:p-3 flex items-center justify-center flex-1 min-h-0 overflow-hidden">
          <div className="relative w-full max-w-[390px] aspect-square rounded-lg overflow-hidden border-2 border-light-outline-variant shadow-inner">
            {/* 100 numbered squares */}
            <div className="grid grid-cols-10 grid-rows-10 w-full h-full">
              {BOARD_SQUARES.map((num) => {
                const { rowFromTop, col } = getSquareGridPos(num);
                const isAlt = (rowFromTop + col) % 2 === 0;
                const isGoal = num === 100;
                const isLadderStart = LADDER_MAP.has(num);
                const isSnakeHead = SNAKE_MAP.has(num);

                const cellBg = isGoal
                  ? 'bg-tangerine text-on-tangerine'
                  : isLadderStart
                    ? 'bg-[#D7F5E6] text-[#053B29]'
                    : isSnakeHead
                      ? 'bg-[#FFE1E6] text-[#5C0E1E]'
                      : isAlt
                        ? 'bg-[#FAF6EE] text-[#2F3A35]'
                        : 'bg-[#EDE6D8] text-[#2F3A35]';

                return (
                  <div
                    key={num}
                    className={`relative border-[0.5px] border-black/10 flex items-start justify-start p-0.5 ${cellBg}`}
                  >
                    <span className="font-label text-[9px] sm:text-[10px] leading-none font-bold opacity-85 tabular-nums">
                      {num}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Snakes, Ladders, and Animated Tokens SVG Overlay */}
            <svg
              viewBox="0 0 1000 1000"
              className="absolute inset-0 w-full h-full pointer-events-none"
            >
              {LADDERS.map(renderLadderSvg)}
              {SNAKES.map(renderSnakeSvg)}

              {/* Player 2 / Bot Token */}
              <g
                style={{
                  transform: `translate(${p2Coords.x + (sameCell ? 14 : 0)}px, ${p2Coords.y + (sameCell ? 10 : 0)}px)`,
                  transition: 'transform 120ms ease-out',
                }}
              >
                <circle r={24} fill="rgba(0,0,0,0.28)" cy={5} />
                <circle r={23} fill="#FF7A45" stroke="#FFFFFF" strokeWidth={5} />
                {game.playMode === 'bot' ? (
                  <g fill="none" stroke="#1E0A00" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
                    <rect x={-10} y={-7} width={20} height={15} rx={4} fill="#1E0A00" stroke="none" />
                    <line x1={0} y1={-12} x2={0} y2={-7} />
                    <circle cx={-4.5} cy={-0.5} r={2} fill="#FFE89E" stroke="none" />
                    <circle cx={4.5} cy={-0.5} r={2} fill="#FFE89E" stroke="none" />
                  </g>
                ) : (
                  <text
                    textAnchor="middle"
                    dy="6"
                    fill="#1E0A00"
                    fontSize="20"
                    fontWeight="800"
                    fontFamily="Fragment Mono, monospace"
                  >
                    2
                  </text>
                )}
              </g>

              {/* Player 1 Token */}
              <g
                style={{
                  transform: `translate(${p1Coords.x - (sameCell ? 14 : 0)}px, ${p1Coords.y - (sameCell ? 10 : 0)}px)`,
                  transition: 'transform 120ms ease-out',
                }}
              >
                <circle r={25} fill="rgba(0,0,0,0.28)" cy={5} />
                <circle r={24} fill="#00563E" stroke="#FFE89E" strokeWidth={5} />
                <text
                  textAnchor="middle"
                  dy="6"
                  fill="#FFFFFF"
                  fontSize="20"
                  fontWeight="800"
                  fontFamily="Fragment Mono, monospace"
                >
                  1
                </text>
              </g>
            </svg>
          </div>
        </div>

        {/* Bottom Icon-only Dice & Action Footer */}
        <footer className="flex items-center justify-between gap-2 px-3 py-2 bg-light-surface-container-low border-t border-light-outline-variant shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <DiceFace value={dicePreview} rolling={rolling} />
            <div className="flex items-center gap-2 font-label text-xs text-light-on-surface tabular-nums">
              {parsedEvent && (
                <span
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-semibold ${
                    parsedEvent.kind === 'up'
                      ? 'bg-mint text-on-mint'
                      : parsedEvent.kind === 'down'
                        ? 'bg-blush text-on-blush'
                        : parsedEvent.kind === 'win'
                          ? 'bg-tangerine text-on-tangerine'
                          : 'bg-butter text-on-butter'
                  }`}
                >
                  {parsedEvent.kind === 'up' ? (
                    <>
                      <TrendingUp className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>#{parsedEvent.a}</span>
                      <ArrowRight className="w-3 h-3" aria-hidden="true" />
                      <span>#{parsedEvent.b}</span>
                    </>
                  ) : parsedEvent.kind === 'down' ? (
                    <>
                      <TrendingDown className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>#{parsedEvent.a}</span>
                      <ArrowRight className="w-3 h-3" aria-hidden="true" />
                      <span>#{parsedEvent.b}</span>
                    </>
                  ) : parsedEvent.kind === 'win' ? (
                    <>
                      <Crown className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>#100</span>
                    </>
                  ) : parsedEvent.kind === 'bonus' ? (
                    <>
                      <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>#{parsedEvent.a}</span>
                    </>
                  ) : (
                    <>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>#{parsedEvent.a}</span>
                    </>
                  )}
                </span>
              )}

              <span className="inline-flex items-center gap-1 text-light-on-surface-variant">
                <Footprints className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{game.rollsCount}</span>
              </span>
            </div>
          </div>

          {game.winner ? (
            <button
              id="snakes-ladders-play-again-btn"
              type="button"
              onClick={handleResetRound}
              aria-label="Main lagi"
              className="inline-flex items-center justify-center w-11 h-10 rounded-full bg-butter text-on-butter hover:bg-tangerine hover:text-on-tangerine transition-colors cursor-pointer shrink-0 shadow-sm"
            >
              <RotateCcw className="w-5 h-5" aria-hidden="true" />
            </button>
          ) : (
            <button
              id="snakes-ladders-roll-btn"
              type="button"
              disabled={!canHumanRoll}
              onClick={() => void executeTurn(game.turn)}
              aria-label="Lempar dadu"
              className="inline-flex items-center justify-center w-12 h-10 rounded-full bg-light-primary text-light-on-primary hover:bg-cobalt hover:text-on-cobalt transition-colors cursor-pointer disabled:opacity-50 shrink-0 shadow-sm"
            >
              <Dices className={`w-5 h-5 ${rolling ? 'animate-spin' : ''}`} aria-hidden="true" />
            </button>
          )}
        </footer>
      </div>
    </div>
  );
}
