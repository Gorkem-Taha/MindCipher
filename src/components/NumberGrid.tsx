import { useMemo } from 'react';
import { useI18n } from '../i18n/useI18n';

interface NumberGridProps {
  total: number;
  survivors: readonly number[];
  moduli?: readonly number[];
  finalWinner?: number | null;
  title?: string;
}

const MAX_FULL_GRID = 225;

export function NumberGrid({
  total,
  survivors,
  moduli = [],
  finalWinner = null,
  title,
}: NumberGridProps) {
  const { t } = useI18n();

  const survivorSet = useMemo(() => new Set(survivors), [survivors]);
  const survivalPercent = total > 0 ? Math.max(1, (survivors.length / total) * 100) : 0;

  const formatTooltip = (n: number) => {
    if (moduli.length === 0) return String(n);
    const residues = moduli.map((m) => `${n % m} (mod ${m})`).join(', ');
    return `${n} ≡ ${residues}`;
  };

  return (
    <div className="glass-panel rounded-2xl p-4 sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-display text-sm font-semibold text-slate-100">
          {title ?? t.mindReader.liveEliminationTitle}
        </h3>
        <span className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-0.5 font-mono text-xs font-medium text-cyan-300">
          {t.mindReader.candidatesRemaining(survivors.length, total)}
        </span>
      </div>

      {/* Survival funnel bar */}
      <div className="mb-4 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
        <div
          className={`h-full rounded-full transition-all duration-500 ${
            survivors.length === 1 ? 'bg-emerald-400' : 'bg-cyan-400'
          }`}
          style={{ width: `${survivalPercent}%` }}
        />
      </div>

      {total <= MAX_FULL_GRID ? (
        <div
          className="grid gap-1.5"
          style={{
            gridTemplateColumns:
              total <= 20
                ? 'repeat(5, minmax(0, 1fr))'
                : total <= 105
                  ? 'repeat(auto-fill, minmax(2.25rem, 1fr))'
                  : 'repeat(auto-fill, minmax(2.1rem, 1fr))',
          }}
        >
          {Array.from({ length: total }, (_, n) => {
            const isSurvivor = survivorSet.has(n);
            const isWinner =
              finalWinner !== null ? n === finalWinner : survivors.length === 1 && isSurvivor;

            return (
              <div
                key={n}
                title={formatTooltip(n)}
                className={`flex h-8 items-center justify-center rounded-md border font-mono text-xs transition-all duration-300 ${
                  isWinner
                    ? 'animate-winner-glow scale-105 border-emerald-400 bg-emerald-500/25 font-bold text-emerald-200'
                    : isSurvivor
                      ? 'border-cyan-400/45 bg-cyan-500/15 font-semibold text-cyan-100'
                      : 'border-slate-800/70 bg-slate-900/40 text-slate-600 opacity-30'
                }`}
              >
                {n}
              </div>
            );
          })}
        </div>
      ) : (
        <div>
          <p className="mb-3 text-xs text-slate-400">
            {t.mindReader.gridTooLargeHint(total, survivors.length)}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {survivors.slice(0, 120).map((n) => {
              const isWinner =
                finalWinner !== null ? n === finalWinner : survivors.length === 1;
              return (
                <span
                  key={n}
                  title={formatTooltip(n)}
                  className={`inline-flex min-w-[3rem] items-center justify-center rounded-md border px-2 py-1 font-mono text-xs transition-all ${
                    isWinner
                      ? 'animate-winner-glow border-emerald-400 bg-emerald-500/25 font-bold text-emerald-200'
                      : 'border-cyan-400/40 bg-cyan-500/15 font-medium text-cyan-100'
                  }`}
                >
                  {n}
                </span>
              );
            })}
            {survivors.length > 120 && (
              <span className="inline-flex items-center rounded-md border border-slate-700 bg-slate-800/80 px-2.5 py-1 font-mono text-xs text-slate-400">
                {t.mindReader.moreCandidates(survivors.length - 120)}
              </span>
            )}
          </div>
        </div>
      )}

      {/* Legend */}
      <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-slate-800/80 pt-3 text-[11px] text-slate-400">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm border border-cyan-400/60 bg-cyan-500/25" />
          {t.mindReader.survivor}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm border border-slate-700 bg-slate-900 opacity-40" />
          {t.mindReader.eliminated}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm border border-emerald-400 bg-emerald-500/35" />
          {t.mindReader.targetNumber}
        </span>
      </div>
    </div>
  );
}
