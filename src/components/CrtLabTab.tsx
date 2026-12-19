import { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Plus, Trash2, XCircle } from 'lucide-react';
import { solveCRT, type Congruence } from '../core/crt';
import { useI18n } from '../i18n/useI18n';
import { FormulaBreakdown } from './FormulaBreakdown';
import { NumberGrid } from './NumberGrid';

interface EquationRow {
  id: number;
  remainder: string;
  modulus: string;
}

interface CrtLabTabProps {
  initialEquations?: Congruence[] | null;
}

let nextRowId = 100;

function toRows(congruences: Congruence[]): EquationRow[] {
  return congruences.map((eq) => ({
    id: nextRowId++,
    remainder: eq.remainder.toString(),
    modulus: eq.modulus.toString(),
  }));
}

const DEFAULT_EQUATIONS: Congruence[] = [
  { remainder: 2n, modulus: 3n },
  { remainder: 3n, modulus: 5n },
  { remainder: 2n, modulus: 7n },
];

export function CrtLabTab({ initialEquations }: CrtLabTabProps) {
  const { t } = useI18n();
  const [rows, setRows] = useState<EquationRow[]>(() =>
    toRows(initialEquations && initialEquations.length > 0 ? initialEquations : DEFAULT_EQUATIONS),
  );

  const parsed = useMemo(() => {
    const eqs: Congruence[] = [];
    for (const row of rows) {
      const rTrim = row.remainder.trim();
      const mTrim = row.modulus.trim();
      if (!/^-?\d+$/.test(rTrim) || !/^\d+$/.test(mTrim)) {
        return { valid: false as const, congruences: [] as Congruence[] };
      }
      const mod = BigInt(mTrim);
      if (mod < 1n) {
        return { valid: false as const, congruences: [] as Congruence[] };
      }
      eqs.push({ remainder: BigInt(rTrim), modulus: mod });
    }
    return { valid: true as const, congruences: eqs };
  }, [rows]);

  const solution = useMemo(() => {
    if (!parsed.valid) return null;
    return solveCRT(parsed.congruences);
  }, [parsed]);

  const updateRow = (id: number, field: 'remainder' | 'modulus', value: string) => {
    setRows((prev) =>
      prev.map((row) => (row.id === id ? { ...row, [field]: value } : row)),
    );
  };

  const addRow = () => {
    setRows((prev) => [
      ...prev,
      { id: nextRowId++, remainder: '1', modulus: '11' },
    ]);
  };

  const removeRow = (id: number) => {
    if (rows.length <= 2) return;
    setRows((prev) => prev.filter((row) => row.id !== id));
  };

  const loadPreset = (eqs: Congruence[]) => {
    setRows(toRows(eqs));
  };

  const nextSolutions = useMemo(() => {
    if (!solution?.solvable || solution.solution === undefined || solution.modulus === undefined) {
      return [];
    }
    return Array.from(
      { length: 6 },
      (_, k) => solution.solution! + BigInt(k) * solution.modulus!,
    );
  }, [solution]);

  const conflictStep =
    solution && !solution.solvable && solution.conflictStepIndex !== undefined
      ? solution.mergeSteps[solution.mergeSteps.length - 1]
      : null;

  const canShowGrid =
    parsed.valid &&
    solution?.solvable &&
    solution.modulus !== undefined &&
    solution.modulus <= 225n &&
    solution.solution !== undefined;

  return (
    <section className="space-y-6">
      <div className="glass-panel rounded-2xl p-6">
        <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
          {t.crtLab.title}
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-400">
          {t.crtLab.description}
        </p>

        {/* Presets bar */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-400">
            {t.crtLab.loadExample}
          </span>
          <button
            type="button"
            onClick={() =>
              loadPreset([
                { remainder: 1n, modulus: 3n },
                { remainder: 3n, modulus: 5n },
                { remainder: 3n, modulus: 7n },
              ])
            }
            className="rounded-lg border border-slate-700/80 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-cyan-400/50 hover:text-cyan-300"
          >
            {t.crtLab.examples.classic}
          </button>
          <button
            type="button"
            onClick={() =>
              loadPreset([
                { remainder: 2n, modulus: 3n },
                { remainder: 3n, modulus: 5n },
                { remainder: 2n, modulus: 7n },
              ])
            }
            className="rounded-lg border border-slate-700/80 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-cyan-400/50 hover:text-cyan-300"
          >
            {t.crtLab.examples.sunTzu}
          </button>
          <button
            type="button"
            onClick={() =>
              loadPreset([
                { remainder: 2n, modulus: 4n },
                { remainder: 4n, modulus: 6n },
                { remainder: 1n, modulus: 9n },
              ])
            }
            className="rounded-lg border border-slate-700/80 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-amber-400/50 hover:text-amber-300"
          >
            {t.crtLab.examples.nonCoprimeValid}
          </button>
          <button
            type="button"
            onClick={() =>
              loadPreset([
                { remainder: 1n, modulus: 4n },
                { remainder: 2n, modulus: 6n },
              ])
            }
            className="rounded-lg border border-slate-700/80 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-rose-400/50 hover:text-rose-300"
          >
            {t.crtLab.examples.nonCoprimeConflict}
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Equations Editor */}
        <div className="glass-panel rounded-2xl p-5 lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-white">
              {t.crtLab.equationsTitle}
            </h2>
            <button
              type="button"
              onClick={addRow}
              disabled={rows.length >= 8}
              className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-3 py-1.5 text-xs font-semibold text-cyan-300 transition hover:bg-cyan-500/20 disabled:opacity-40"
            >
              <Plus className="h-3.5 w-3.5" />
              {t.crtLab.addEquation}
            </button>
          </div>

          <div className="space-y-2.5">
            <div className="grid grid-cols-[2rem_1fr_auto_1fr_2rem] items-center gap-2 px-1 text-[11px] font-medium text-slate-400">
              <span />
              <span>{t.crtLab.remainderCol}</span>
              <span />
              <span>{t.crtLab.modulusCol}</span>
              <span />
            </div>
            {rows.map((row) => (
              <div
                key={row.id}
                className="grid grid-cols-[2rem_1fr_auto_1fr_2rem] items-center gap-2 rounded-xl border border-slate-800 bg-slate-950/70 px-2.5 py-2"
              >
                <span className="font-mono text-sm font-semibold text-cyan-400">
                  x ≡
                </span>
                <input
                  type="text"
                  inputMode="numeric"
                  value={row.remainder}
                  onChange={(e) => updateRow(row.id, 'remainder', e.target.value)}
                  aria-label={t.crtLab.remainderCol}
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 font-mono text-sm text-white outline-none focus:border-cyan-400"
                />
                <span className="font-mono text-xs text-slate-400">mod</span>
                <input
                  type="text"
                  inputMode="numeric"
                  value={row.modulus}
                  onChange={(e) => updateRow(row.id, 'modulus', e.target.value)}
                  aria-label={t.crtLab.modulusCol}
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 font-mono text-sm text-white outline-none focus:border-cyan-400"
                />
                <button
                  type="button"
                  onClick={() => removeRow(row.id)}
                  disabled={rows.length <= 2}
                  aria-label={t.crtLab.remove}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition hover:bg-rose-500/10 hover:text-rose-400 disabled:opacity-25"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>

          <p className="mt-4 text-xs text-slate-500">{t.crtLab.residueExplanation}</p>
        </div>

        {/* Solution Summary */}
        <div className="space-y-4 lg:col-span-7">
          {!parsed.valid && (
            <div className="glass-panel flex items-start gap-3 rounded-2xl border-amber-500/40 bg-amber-500/5 p-5">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
              <div>
                <h3 className="font-display text-sm font-semibold text-amber-200">
                  {t.crtLab.solveStatus.invalid}
                </h3>
                <p className="mt-1 text-xs text-slate-400">{t.crtLab.invalidHint}</p>
              </div>
            </div>
          )}

          {parsed.valid && solution && !solution.solvable && (
            <div className="glass-panel flex items-start gap-3 rounded-2xl border-rose-500/40 bg-rose-500/5 p-5">
              <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
              <div>
                <h3 className="font-display text-base font-bold text-rose-200">
                  {t.crtLab.solveStatus.inconsistent}
                </h3>
                {conflictStep && (
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                    {t.crtLab.inconsistentHint(
                      conflictStep.gcd.toString(),
                      (conflictStep.rightRemainder - conflictStep.leftRemainder).toString(),
                    )}
                  </p>
                )}
              </div>
            </div>
          )}

          {parsed.valid &&
            solution?.solvable &&
            solution.solution !== undefined &&
            solution.modulus !== undefined && (
              <div className="glass-panel rounded-2xl border-emerald-500/35 p-6">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-emerald-300">
                    <CheckCircle2 className="h-4 w-4" />
                    {solution.isPairwiseCoprime
                      ? t.crtLab.solveStatus.unique
                      : t.crtLab.solveStatus.general}
                  </span>
                </div>

                {!solution.isPairwiseCoprime && (
                  <div className="mb-4 flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                    <span>{t.crtLab.nonCoprimeWarning}</span>
                  </div>
                )}

                <div className="rounded-xl border border-emerald-500/25 bg-slate-950/75 p-4 font-mono">
                  <div className="text-2xl font-bold text-emerald-300 sm:text-3xl">
                    x ≡ {solution.solution.toString()}{' '}
                    <span className="text-slate-400">
                      (mod {solution.modulus.toString()})
                    </span>
                  </div>
                </div>

                <div className="mt-4">
                  <p className="mb-2 text-xs font-medium text-slate-400">
                    {t.crtLab.nextSolutions}
                  </p>
                  <div className="flex flex-wrap gap-1.5 font-mono text-xs">
                    {nextSolutions.map((val, idx) => (
                      <span
                        key={idx}
                        className={`rounded-md border px-2.5 py-1 ${
                          idx === 0
                            ? 'border-emerald-400/50 bg-emerald-500/15 font-bold text-emerald-200'
                            : 'border-slate-800 bg-slate-900/80 text-slate-300'
                        }`}
                      >
                        {val.toString()}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}

          {canShowGrid ? (
            <NumberGrid
              total={Number(solution.modulus)}
              survivors={[Number(solution.solution)]}
              moduli={parsed.congruences.map((eq) => Number(eq.modulus))}
              finalWinner={Number(solution.solution)}
              title={t.crtLab.gridPreviewTitle}
            />
          ) : (
            parsed.valid &&
            solution?.solvable && (
              <div className="glass-panel rounded-2xl p-4 text-xs text-slate-400">
                {t.crtLab.gridPreviewHidden}
              </div>
            )
          )}
        </div>
      </div>

      {parsed.valid && solution && <FormulaBreakdown solution={solution} />}
    </section>
  );
}
