import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  Play,
  RotateCcw,
  Shuffle,
  Sparkles,
  ExternalLink,
} from 'lucide-react';
import {
  GAME_PRESETS,
  computeEliminationStages,
  generateGroupCards,
  parseCustomModuli,
  solveCRT,
  type Congruence,
} from '../core/crt';
import { useI18n } from '../i18n/useI18n';
import { NumberGrid } from './NumberGrid';
import { FormulaBreakdown } from './FormulaBreakdown';

interface MindReaderTabProps {
  onOpenInSolver: (congruences: Congruence[]) => void;
}

type GamePhase = 'setup' | 'playing' | 'revealed';

export function MindReaderTab({ onOpenInSolver }: MindReaderTabProps) {
  const { t } = useI18n();

  const [moduli, setModuli] = useState<number[]>([3, 5, 7]);
  const [selectedPreset, setSelectedPreset] = useState<string>('classic');
  const [customInput, setCustomInput] = useState<string>('3, 5, 8');
  const [customError, setCustomError] = useState<string | null>(null);

  const [shuffleMode, setShuffleMode] = useState<boolean>(false);
  const [liveXray, setLiveXray] = useState<boolean>(true);
  const [seed, setSeed] = useState<number>(1337);

  const [phase, setPhase] = useState<GamePhase>('setup');
  const [stepIndex, setStepIndex] = useState<number>(0);
  const [remainders, setRemainders] = useState<number[]>([]);

  // Reveal replay stage: 0 = initial full space, 1..moduli.length = after step k
  const [replayStep, setReplayStep] = useState<number>(3);
  const [isReplaying, setIsReplaying] = useState<boolean>(false);

  const maxExclusive = useMemo(
    () => moduli.reduce((acc, m) => acc * m, 1),
    [moduli],
  );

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

  const liveSurvivors = useMemo(() => {
    if (eliminationStages.length === 0) return fullSpace;
    return eliminationStages[eliminationStages.length - 1]!.survivors;
  }, [eliminationStages, fullSpace]);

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

  // Replay timer effect
  useEffect(() => {
    if (!isReplaying) return;
    if (replayStep >= moduli.length) {
      setIsReplaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setReplayStep((prev) => prev + 1);
    }, 950);
    return () => window.clearTimeout(timer);
  }, [isReplaying, replayStep, moduli.length]);

  const handleSelectPreset = (presetId: string, presetModuli: number[]) => {
    setSelectedPreset(presetId);
    setModuli([...presetModuli]);
    setCustomError(null);
  };

  const handleApplyCustom = () => {
    const parsed = parseCustomModuli(customInput);
    if (!parsed.valid) {
      setCustomError(
        parsed.error ? t.mindReader.customErrors[parsed.error] : null,
      );
      return;
    }
    setCustomError(null);
    setSelectedPreset('custom');
    setModuli(parsed.moduli);
  };

  const startGame = () => {
    setSeed((prev) => (prev + 7919) % 100000);
    setRemainders([]);
    setStepIndex(0);
    setPhase('playing');
  };

  const handleChooseGroup = (rem: number) => {
    const nextRemainders = [...remainders.slice(0, stepIndex), rem];
    setRemainders(nextRemainders);

    if (stepIndex + 1 < moduli.length) {
      setStepIndex(stepIndex + 1);
    } else {
      setReplayStep(moduli.length);
      setIsReplaying(false);
      setPhase('revealed');
    }
  };

  const handleBack = () => {
    if (stepIndex === 0) {
      setPhase('setup');
      setRemainders([]);
    } else {
      const prevIdx = stepIndex - 1;
      setStepIndex(prevIdx);
      setRemainders(remainders.slice(0, prevIdx));
    }
  };

  const triggerReplay = () => {
    setReplayStep(0);
    setIsReplaying(true);
  };

  const handleInspectInSolver = () => {
    const eqs: Congruence[] = moduli.map((m, i) => ({
      remainder: BigInt(remainders[i] ?? 0),
      modulus: BigInt(m),
    }));
    onOpenInSolver(eqs);
  };

  return (
    <section className="space-y-6">
      {/* SETUP PHASE */}
      {phase === 'setup' && (
        <div className="grid gap-6 lg:grid-cols-5">
          <div className="glass-panel rounded-2xl p-6 lg:col-span-3">
            <div className="mb-5">
              <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 font-mono text-xs text-cyan-300">
                <Sparkles className="h-3.5 w-3.5" />
                {moduli.map((m) => `mod ${m}`).join(' · ')}
              </div>
              <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                {t.mindReader.title}
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                {t.mindReader.description}
              </p>
            </div>

            {/* Presets */}
            <div className="mb-5">
              <label className="mb-2.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">
                {t.mindReader.selectPreset}
              </label>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {GAME_PRESETS.map((preset) => {
                  const meta = t.mindReader.presets[preset.id];
                  const active = selectedPreset === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleSelectPreset(preset.id, preset.moduli)}
                      className={`rounded-xl border p-3.5 text-left transition ${
                        active
                          ? 'border-cyan-400/70 bg-cyan-500/12 shadow-[0_0_20px_rgba(34,211,238,0.08)]'
                          : 'border-slate-800 bg-slate-900/60 hover:border-slate-700 hover:bg-slate-900'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-display text-sm font-semibold text-white">
                          {meta.name}
                        </span>
                        <span className="font-mono text-[11px] text-cyan-300">
                          M = {preset.maxExclusive}
                        </span>
                      </div>
                      <p className="mt-1 font-mono text-xs text-slate-400">
                        {meta.detail}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Custom moduli */}
            <div className="mb-6 rounded-xl border border-slate-800/90 bg-slate-950/60 p-4">
              <label
                htmlFor="custom-moduli-input"
                className="mb-2 block text-xs font-medium text-slate-300"
              >
                {t.mindReader.customModuli}
              </label>
              <div className="flex gap-2">
                <input
                  id="custom-moduli-input"
                  type="text"
                  value={customInput}
                  onChange={(e) => setCustomInput(e.target.value)}
                  placeholder={t.mindReader.customPlaceholder}
                  className="w-full rounded-lg border border-slate-700/90 bg-slate-900 px-3 py-2 font-mono text-sm text-white placeholder-slate-500 outline-none transition focus:border-cyan-400"
                />
                <button
                  type="button"
                  onClick={handleApplyCustom}
                  className="shrink-0 rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-100 transition hover:border-cyan-400/60 hover:text-cyan-300"
                >
                  {t.mindReader.applyCustom}
                </button>
              </div>
              {customError && (
                <p className="mt-2 text-xs text-rose-400">{customError}</p>
              )}
            </div>

            {/* Mode switches */}
            <div className="mb-6 grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setShuffleMode((v) => !v)}
                className={`flex items-start gap-3 rounded-xl border p-3.5 text-left transition ${
                  shuffleMode
                    ? 'border-amber-400/50 bg-amber-500/10'
                    : 'border-slate-800 bg-slate-900/50 hover:border-slate-700'
                }`}
              >
                <Shuffle
                  className={`mt-0.5 h-4 w-4 shrink-0 ${
                    shuffleMode ? 'text-amber-300' : 'text-slate-500'
                  }`}
                />
                <div>
                  <div className="text-xs font-semibold text-white">
                    {t.mindReader.shuffleLabel}
                  </div>
                  <p className="mt-0.5 text-[11px] leading-snug text-slate-400">
                    {t.mindReader.shuffleDesc}
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setLiveXray((v) => !v)}
                className={`flex items-start gap-3 rounded-xl border p-3.5 text-left transition ${
                  liveXray
                    ? 'border-cyan-400/50 bg-cyan-500/10'
                    : 'border-slate-800 bg-slate-900/50 hover:border-slate-700'
                }`}
              >
                <Eye
                  className={`mt-0.5 h-4 w-4 shrink-0 ${
                    liveXray ? 'text-cyan-300' : 'text-slate-500'
                  }`}
                />
                <div>
                  <div className="text-xs font-semibold text-white">
                    {t.mindReader.xrayLabel}
                  </div>
                  <p className="mt-0.5 text-[11px] leading-snug text-slate-400">
                    {t.mindReader.xrayDesc}
                  </p>
                </div>
              </button>
            </div>

            <button
              type="button"
              onClick={startGame}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-400 px-6 py-3.5 font-display text-sm font-bold text-slate-950 shadow-[0_0_24px_rgba(34,211,238,0.28)] transition hover:bg-cyan-300 sm:text-base"
            >
              {t.mindReader.startButton}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          {/* Right preview panel */}
          <div className="flex flex-col justify-between gap-4 lg:col-span-2">
            <div className="glass-panel rounded-2xl p-6">
              <p className="font-mono text-xs uppercase tracking-wider text-cyan-400">
                0 — {maxExclusive - 1}
              </p>
              <p className="mt-2 font-display text-xl font-bold text-white">
                {t.mindReader.rangePrompt(maxExclusive)}
              </p>
              <div className="mt-5 space-y-2.5">
                {moduli.map((m, idx) => {
                  const afterCount = moduli
                    .slice(0, idx + 1)
                    .reduce((acc, cur) => Math.floor(acc / cur), maxExclusive);
                  return (
                    <div
                      key={`${m}-${idx}`}
                      className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950/70 px-3.5 py-2.5 font-mono text-xs"
                    >
                      <span className="text-cyan-300">
                        {t.mindReader.stepPreview(idx + 1, m)}
                      </span>
                      <span className="text-slate-400">
                        → <strong className="text-emerald-300">{afterCount}</strong>{' '}
                        {t.mindReader.remainingSuffix}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <NumberGrid
              total={maxExclusive}
              survivors={fullSpace}
              moduli={moduli}
              title={t.mindReader.allCandidates}
            />
          </div>
        </div>
      )}

      {/* PLAYING PHASE */}
      {phase === 'playing' && (
        <div className="space-y-5">
          {/* Top bar */}
          <div className="glass-panel flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3.5 sm:px-5">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleBack}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-slate-500 hover:text-white"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                {t.mindReader.back}
              </button>
              <div>
                <h2 className="font-display text-base font-bold text-white sm:text-lg">
                  {t.mindReader.phaseTitle(stepIndex + 1, moduli.length, currentModulus)}
                </h2>
                <p className="text-xs text-slate-400">{t.mindReader.whichGroup}</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setLiveXray((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                  liveXray
                    ? 'border-cyan-400/50 bg-cyan-500/12 text-cyan-300'
                    : 'border-slate-700 bg-slate-900 text-slate-400 hover:text-slate-200'
                }`}
              >
                <Eye className="h-3.5 w-3.5" />
                X-Ray
              </button>
              <button
                type="button"
                onClick={() => setPhase('setup')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-rose-500/50 hover:text-rose-300"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                {t.mindReader.restart}
              </button>
            </div>
          </div>

          {/* Step progress indicators */}
          <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${moduli.length}, minmax(0, 1fr))` }}>
            {moduli.map((m, idx) => {
              const done = idx < stepIndex;
              const current = idx === stepIndex;
              return (
                <div
                  key={`${m}-${idx}`}
                  className={`rounded-lg border px-3 py-2 font-mono text-xs transition ${
                    done
                      ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                      : current
                        ? 'border-cyan-400/60 bg-cyan-500/12 text-cyan-200'
                        : 'border-slate-800 bg-slate-900/50 text-slate-500'
                  }`}
                >
                  mod {m}
                  {done && remainders[idx] !== undefined && (
                    <span className="ml-1.5 font-bold">→ {remainders[idx]}</span>
                  )}
                </div>
              );
            })}
          </div>

          {/* Selection cards */}
          <div
            className={`grid gap-4 ${
              currentModulus <= 3
                ? 'md:grid-cols-3'
                : currentModulus === 4
                  ? 'md:grid-cols-2'
                  : 'md:grid-cols-2 lg:grid-cols-3'
            }`}
          >
            {cards.map((nums, rem) => (
              <div
                key={rem}
                className="glass-panel flex flex-col justify-between rounded-2xl p-4 transition hover:border-cyan-400/45"
              >
                <div>
                  <div className="mb-3 flex items-center justify-between">
                    <span className="font-display text-sm font-bold text-white">
                      {t.mindReader.groupLabel(rem)}
                    </span>
                    {liveXray && (
                      <span className="rounded-md border border-cyan-500/30 bg-cyan-500/10 px-2 py-0.5 font-mono text-[11px] text-cyan-300">
                        {t.mindReader.groupRemainderHint(rem, currentModulus)}
                      </span>
                    )}
                  </div>

                  <div className="max-h-60 overflow-y-auto rounded-xl border border-slate-800/80 bg-slate-950/75 p-3">
                    <div className="grid grid-cols-5 gap-1.5 text-center font-mono text-xs text-slate-200 sm:grid-cols-6">
                      {nums.map((n) => (
                        <span
                          key={n}
                          className="rounded bg-slate-900/90 py-1 text-slate-200"
                        >
                          {n}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleChooseGroup(rem)}
                  className="mt-4 w-full rounded-xl border border-cyan-400/55 bg-cyan-500/10 py-2.5 text-xs font-semibold text-cyan-200 transition hover:bg-cyan-400 hover:text-slate-950 sm:text-sm"
                >
                  {t.mindReader.selectGroup}
                </button>
              </div>
            ))}
          </div>

          {liveXray && (
            <NumberGrid
              total={maxExclusive}
              survivors={liveSurvivors}
              moduli={moduli}
            />
          )}
        </div>
      )}

      {/* REVEALED PHASE */}
      {phase === 'revealed' && finalSolution?.solvable && finalSolution.solution !== undefined && (
        <div className="space-y-6">
          {/* Hero result banner */}
          <div className="glass-panel relative overflow-hidden rounded-2xl border-emerald-500/35 p-6 text-center sm:p-10">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(16,185,129,0.16),transparent_65%)]" />
            <div className="relative">
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-emerald-300">
                {t.mindReader.revealedLabel}
              </p>
              <div className="my-3 font-display text-7xl font-bold tracking-tight text-emerald-300 drop-shadow-[0_0_28px_rgba(16,185,129,0.35)] sm:text-8xl">
                {finalSolution.solution.toString()}
              </div>
              <div className="mb-6 flex flex-wrap items-center justify-center gap-2 font-mono text-xs text-slate-300">
                {moduli.map((m, idx) => (
                  <span
                    key={`${m}-${idx}`}
                    className="rounded-lg border border-slate-700/80 bg-slate-900/80 px-2.5 py-1"
                  >
                    {finalSolution.solution!.toString()} ≡{' '}
                    <strong className="text-cyan-300">{remainders[idx]}</strong> (mod {m})
                  </span>
                ))}
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setPhase('setup')}
                  className="inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-5 py-2.5 font-display text-sm font-bold text-slate-950 transition hover:bg-cyan-300"
                >
                  <RotateCcw className="h-4 w-4" />
                  {t.mindReader.playAgain}
                </button>
                <button
                  type="button"
                  onClick={handleInspectInSolver}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-5 py-2.5 text-sm font-semibold text-slate-200 transition hover:border-cyan-400/50 hover:text-cyan-300"
                >
                  <ExternalLink className="h-4 w-4" />
                  {t.mindReader.openInSolver}
                </button>
              </div>
            </div>
          </div>

          {/* Interactive Elimination Replay */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-lg font-bold text-white">
                {t.mindReader.howItWorked}
              </h2>
              <button
                type="button"
                onClick={triggerReplay}
                className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-400/50 bg-cyan-500/10 px-3.5 py-1.5 text-xs font-semibold text-cyan-300 transition hover:bg-cyan-500/20"
              >
                <Play className="h-3.5 w-3.5" />
                {t.mindReader.replayElimination}
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setIsReplaying(false);
                  setReplayStep(0);
                }}
                className={`rounded-lg border px-3 py-1.5 font-mono text-xs transition ${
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
                  className={`rounded-lg border px-3 py-1.5 font-mono text-xs transition ${
                    replayStep === stage.step
                      ? 'border-emerald-400 bg-emerald-500/15 text-emerald-200'
                      : 'border-slate-800 bg-slate-900/70 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {t.mindReader.stepOf(stage.step, moduli.length)}: mod {stage.modulus} ≡{' '}
                  {stage.remainder} ({stage.survivors.length})
                </button>
              ))}
            </div>

            <NumberGrid
              total={maxExclusive}
              survivors={replaySurvivors}
              moduli={moduli}
              finalWinner={
                replayStep === moduli.length ? Number(finalSolution.solution) : null
              }
            />
          </div>

          {/* Step-by-step Formula Breakdown */}
          <FormulaBreakdown solution={finalSolution} />
        </div>
      )}
    </section>
  );
}
