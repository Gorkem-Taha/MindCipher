import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Play,
  RotateCcw,
  Shuffle,
  Sparkles,
} from 'lucide-react';
import {
  computeEliminationStages,
  generateGroupCards,
  solveCRT,
  type Congruence,
} from '../core/crt';
import { useI18n } from '../i18n/useI18n';
import { NumberGrid } from './NumberGrid';
import { FormulaBreakdown } from './FormulaBreakdown';

type GamePhase = 'intro' | 'playing' | 'reading' | 'revealed';

interface RangeOption {
  id: 'quick' | 'classic' | 'extended';
  label: string;
  moduli: number[];
}

const RANGE_OPTIONS: readonly RangeOption[] = [
  { id: 'quick', label: '0–14', moduli: [3, 5] },
  { id: 'classic', label: '0–104', moduli: [3, 5, 7] },
  { id: 'extended', label: '0–139', moduli: [4, 5, 7] },
] as const;

interface MindReaderTabProps {
  resetSignal: number;
}

export function MindReaderTab({ resetSignal }: MindReaderTabProps) {
  const { t } = useI18n();

  const [rangeId, setRangeId] = useState<RangeOption['id']>('classic');
  const [shuffleMode, setShuffleMode] = useState<boolean>(true);
  const [seed, setSeed] = useState<number>(1337);

  const [phase, setPhase] = useState<GamePhase>('intro');
  const [stepIndex, setStepIndex] = useState<number>(0);
  const [remainders, setRemainders] = useState<number[]>([]);

  const [showMath, setShowMath] = useState<boolean>(false);
  const [replayStep, setReplayStep] = useState<number>(3);
  const [isReplaying, setIsReplaying] = useState<boolean>(false);

  const activeRange =
    RANGE_OPTIONS.find((opt) => opt.id === rangeId) ?? RANGE_OPTIONS[1]!;
  const moduli = activeRange.moduli;

  const maxExclusive = useMemo(
    () => moduli.reduce((acc, m) => acc * m, 1),
    [moduli],
  );

  // Reset to intro if user clicks brand logo
  useEffect(() => {
    if (resetSignal > 0) {
      setPhase('intro');
      setStepIndex(0);
      setRemainders([]);
      setShowMath(false);
      setIsReplaying(false);
    }
  }, [resetSignal]);

  // Brief suspense transition before revealing the number
  useEffect(() => {
    if (phase !== 'reading') return;
    const timer = window.setTimeout(() => {
      setReplayStep(moduli.length);
      setPhase('revealed');
    }, 1050);
    return () => window.clearTimeout(timer);
  }, [phase, moduli.length]);

  // Replay timer when user watches the elimination funnel
  useEffect(() => {
    if (!isReplaying) return;
    if (replayStep >= moduli.length) {
      setIsReplaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setReplayStep((prev) => prev + 1);
    }, 900);
    return () => window.clearTimeout(timer);
  }, [isReplaying, replayStep, moduli.length]);

  const currentModulus = moduli[stepIndex] ?? moduli[0] ?? 3;

  const cards = useMemo(
    () =>
      generateGroupCards(
        currentModulus,
        maxExclusive,
        shuffleMode,
        seed + stepIndex * 97,
      ),
    [currentModulus, maxExclusive, shuffleMode, seed, stepIndex],
  );

  const eliminationStages = useMemo(
    () => computeEliminationStages(moduli, remainders),
    [moduli, remainders],
  );

  const fullSpace = useMemo(
    () => Array.from({ length: maxExclusive }, (_, i) => i),
    [maxExclusive],
  );

  const replaySurvivors = useMemo(() => {
    if (replayStep === 0) return fullSpace;
    return eliminationStages[replayStep - 1]?.survivors ?? fullSpace;
  }, [replayStep, eliminationStages, fullSpace]);

  const finalSolution = useMemo(() => {
    if (remainders.length !== moduli.length) return null;
    const eqs: Congruence[] = moduli.map((m, i) => ({
      remainder: BigInt(remainders[i] ?? 0),
      modulus: BigInt(m),
    }));
    return solveCRT(eqs);
  }, [moduli, remainders]);

  const startTrick = () => {
    setSeed((prev) => (prev + 7919) % 100000);
    setRemainders([]);
    setStepIndex(0);
    setShowMath(false);
    setIsReplaying(false);
    setPhase('playing');
  };

  const handleChooseCard = (rem: number) => {
    const nextRemainders = [...remainders.slice(0, stepIndex), rem];
    setRemainders(nextRemainders);

    if (stepIndex + 1 < moduli.length) {
      setStepIndex(stepIndex + 1);
    } else {
      setPhase('reading');
    }
  };

  const handleBack = () => {
    if (stepIndex === 0) {
      setPhase('intro');
      setRemainders([]);
    } else {
      const prevIdx = stepIndex - 1;
      setStepIndex(prevIdx);
      setRemainders(remainders.slice(0, prevIdx));
    }
  };

  const toggleExplanation = () => {
    setShowMath((prev) => {
      const next = !prev;
      if (next) {
        setReplayStep(0);
        setIsReplaying(true);
      } else {
        setIsReplaying(false);
      }
      return next;
    });
  };

  const triggerReplay = () => {
    setReplayStep(0);
    setIsReplaying(true);
  };

  return (
    <section className="mx-auto w-full max-w-4xl">
      {/* INTRO STAGE — Clean, focused, mysterious */}
      {phase === 'intro' && (
        <div className="animate-fade-up flex min-h-[72vh] flex-col items-center justify-center py-8 text-center">
          <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-cyan-400/30 bg-cyan-500/10 shadow-[0_0_40px_rgba(34,211,238,0.16)]">
            <svg viewBox="0 0 64 64" className="h-9 w-9" fill="none" aria-hidden="true">
              <circle cx="24" cy="28" r="13" stroke="#22d3ee" strokeWidth="3" />
              <circle cx="40" cy="28" r="13" stroke="#f59e0b" strokeWidth="3" />
              <circle cx="32" cy="40" r="13" stroke="#10b981" strokeWidth="3" />
              <circle cx="32" cy="32" r="4" fill="#22d3ee" />
            </svg>
          </div>

          <span className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-slate-800 bg-slate-900/80 px-3.5 py-1 font-mono text-xs text-cyan-300">
            <Sparkles className="h-3.5 w-3.5" />
            {t.mindReader.badge}
          </span>

          <h1 className="font-display text-4xl font-bold tracking-tight text-white sm:text-6xl">
            {t.mindReader.heroTitle}
          </h1>

          <p className="mt-4 max-w-lg text-base leading-relaxed text-slate-400 sm:text-lg">
            {t.mindReader.heroSubtitle(maxExclusive, moduli.length)}
          </p>

          <button
            type="button"
            onClick={startTrick}
            className="mt-9 inline-flex items-center gap-2.5 rounded-full bg-cyan-400 px-9 py-4 font-display text-base font-bold text-slate-950 shadow-[0_0_32px_rgba(34,211,238,0.32)] transition hover:scale-[1.02] hover:bg-cyan-300 active:scale-[0.99]"
          >
            {t.mindReader.startButton}
            <ArrowRight className="h-5 w-5" />
          </button>

          {/* Subtle minimal preferences strip */}
          <div className="mt-12 flex flex-wrap items-center justify-center gap-3 text-xs text-slate-400">
            <div className="inline-flex items-center gap-1 rounded-full border border-slate-800/90 bg-slate-900/60 p-1">
              <span className="px-2.5 text-[11px] text-slate-500">
                {t.mindReader.rangeLabel}
              </span>
              {RANGE_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setRangeId(opt.id)}
                  className={`rounded-full px-3 py-1 font-mono text-xs transition ${
                    rangeId === opt.id
                      ? 'bg-cyan-500/20 font-semibold text-cyan-300'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setShuffleMode((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs transition ${
                shuffleMode
                  ? 'border-cyan-500/35 bg-cyan-500/10 text-cyan-300'
                  : 'border-slate-800 bg-slate-900/60 text-slate-500 hover:text-slate-300'
              }`}
            >
              <Shuffle className="h-3.5 w-3.5" />
              {t.mindReader.shuffleToggle}
            </button>
          </div>
        </div>
      )}

      {/* PLAYING STAGE — Pure card selection, no math spoilers */}
      {phase === 'playing' && (
        <div className="animate-fade-up space-y-6 py-2">
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleBack}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/80 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-slate-600 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              {t.mindReader.back}
            </button>

            {/* Minimal step dots */}
            <div className="flex items-center gap-2">
              {moduli.map((_, idx) => (
                <span
                  key={idx}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    idx < stepIndex
                      ? 'w-6 bg-emerald-400'
                      : idx === stepIndex
                        ? 'w-8 bg-cyan-400'
                        : 'w-2 bg-slate-700'
                  }`}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={() => setPhase('intro')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/80 px-3 py-1.5 text-xs font-medium text-slate-400 transition hover:border-slate-600 hover:text-slate-200"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t.mindReader.restart}</span>
            </button>
          </div>

          <div className="text-center">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-cyan-400">
              {t.mindReader.stepBadge(stepIndex + 1, moduli.length)}
            </p>
            <h2 className="mt-1.5 font-display text-2xl font-bold text-white sm:text-3xl">
              {t.mindReader.whichCard}
            </h2>
          </div>

          <div
            className={`grid gap-4 ${
              currentModulus <= 3
                ? 'md:grid-cols-3'
                : currentModulus === 4
                  ? 'md:grid-cols-2'
                  : 'md:grid-cols-2 lg:grid-cols-3'
            }`}
          >
            {cards.map((nums, cardIdx) => (
              <div
                key={cardIdx}
                className="glass-panel group flex flex-col justify-between rounded-2xl p-4 transition duration-200 hover:border-cyan-400/50"
              >
                <div>
                  <div className="mb-3 flex items-center justify-between">
                    <span className="font-display text-sm font-bold tracking-wide text-slate-100">
                      {t.mindReader.cardLabel(cardIdx)}
                    </span>
                    <span className="font-mono text-[11px] text-slate-500">
                      {nums.length}
                    </span>
                  </div>

                  <div className="rounded-xl border border-slate-800/80 bg-slate-950/70 p-3">
                    <div className="grid grid-cols-5 gap-1.5 text-center font-mono text-xs text-slate-200 sm:grid-cols-6">
                      {nums.map((n) => (
                        <span
                          key={n}
                          className="rounded bg-slate-900/80 py-1 text-slate-200"
                        >
                          {n}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleChooseCard(cardIdx)}
                  className="mt-4 w-full rounded-xl border border-cyan-400/45 bg-cyan-500/10 py-2.5 text-xs font-semibold text-cyan-200 transition hover:bg-cyan-400 hover:text-slate-950 sm:text-sm"
                >
                  {t.mindReader.selectCard}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* READING SUSPENSE STAGE */}
      {phase === 'reading' && (
        <div className="animate-fade-up flex min-h-[65vh] flex-col items-center justify-center text-center">
          <div className="relative mb-6 flex h-24 w-24 items-center justify-center">
            <div className="animate-spin-slow absolute inset-0 rounded-full border-2 border-cyan-400/20 border-t-cyan-400" />
            <svg viewBox="0 0 64 64" className="h-12 w-12" fill="none" aria-hidden="true">
              <circle cx="24" cy="28" r="13" stroke="#22d3ee" strokeWidth="3" />
              <circle cx="40" cy="28" r="13" stroke="#f59e0b" strokeWidth="3" />
              <circle cx="32" cy="40" r="13" stroke="#10b981" strokeWidth="3" />
              <circle cx="32" cy="32" r="4.5" fill="#22d3ee" />
            </svg>
          </div>
          <p className="font-mono text-sm tracking-[0.2em] text-cyan-300 uppercase">
            {t.mindReader.readingMind}
          </p>
        </div>
      )}

      {/* REVEALED STAGE — Big reveal first, math unlocked on demand */}
      {phase === 'revealed' &&
        finalSolution?.solvable &&
        finalSolution.solution !== undefined && (
          <div className="animate-fade-up space-y-6 py-4">
            <div className="glass-panel relative overflow-hidden rounded-3xl border-emerald-500/35 px-6 py-12 text-center sm:py-16">
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(16,185,129,0.18),transparent_65%)]" />
              <div className="relative">
                <p className="font-mono text-xs uppercase tracking-[0.25em] text-emerald-300">
                  {t.mindReader.revealedLabel}
                </p>
                <div className="my-4 font-display text-8xl font-bold tracking-tight text-emerald-300 drop-shadow-[0_0_36px_rgba(16,185,129,0.38)] sm:text-9xl">
                  {finalSolution.solution.toString()}
                </div>

                <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setShowMath(false);
                      setPhase('intro');
                    }}
                    className="inline-flex items-center gap-2 rounded-full bg-cyan-400 px-7 py-3 font-display text-sm font-bold text-slate-950 shadow-[0_0_24px_rgba(34,211,238,0.28)] transition hover:bg-cyan-300"
                  >
                    <RotateCcw className="h-4 w-4" />
                    {t.mindReader.playAgain}
                  </button>

                  <button
                    type="button"
                    onClick={toggleExplanation}
                    className="inline-flex items-center gap-2 rounded-full border border-slate-700 bg-slate-900/90 px-6 py-3 text-sm font-semibold text-slate-200 transition hover:border-cyan-400/50 hover:text-cyan-300"
                  >
                    {showMath
                      ? t.mindReader.hideExplanation
                      : t.mindReader.howDidItWork}
                    {showMath ? (
                      <ChevronUp className="h-4 w-4" />
                    ) : (
                      <ChevronDown className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Progressive disclosure: CRT explanation revealed only when asked */}
            {showMath && (
              <div className="animate-fade-up space-y-5">
                <div className="glass-panel rounded-2xl p-5">
                  <p className="text-sm leading-relaxed text-slate-300">
                    {t.mindReader.explanationSummary(
                      moduli.length,
                      moduli.join(', '),
                      maxExclusive,
                    )}
                  </p>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setIsReplaying(false);
                          setReplayStep(0);
                        }}
                        className={`rounded-lg border px-2.5 py-1 font-mono text-xs transition ${
                          replayStep === 0
                            ? 'border-cyan-400 bg-cyan-500/15 text-cyan-200'
                            : 'border-slate-800 bg-slate-900/70 text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {t.mindReader.allCandidates} ({maxExclusive})
                      </button>
                      {eliminationStages.map((stage) => (
                        <button
                          key={stage.step}
                          type="button"
                          onClick={() => {
                            setIsReplaying(false);
                            setReplayStep(stage.step);
                          }}
                          className={`rounded-lg border px-2.5 py-1 font-mono text-xs transition ${
                            replayStep === stage.step
                              ? 'border-emerald-400 bg-emerald-500/15 text-emerald-200'
                              : 'border-slate-800 bg-slate-900/70 text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          {t.mindReader.stepOf(stage.step, moduli.length)}: mod{' '}
                          {stage.modulus} ≡ {stage.remainder} ({stage.survivors.length})
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={triggerReplay}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-400/45 bg-cyan-500/10 px-3 py-1 text-xs font-semibold text-cyan-300 transition hover:bg-cyan-500/20"
                    >
                      <Play className="h-3.5 w-3.5" />
                      {t.mindReader.replayElimination}
                    </button>
                  </div>
                </div>

                <NumberGrid
                  total={maxExclusive}
                  survivors={replaySurvivors}
                  moduli={moduli}
                  finalWinner={
                    replayStep === moduli.length
                      ? Number(finalSolution.solution)
                      : null
                  }
                />

                <FormulaBreakdown solution={finalSolution} />
              </div>
            )}
          </div>
        )}
    </section>
  );
}
