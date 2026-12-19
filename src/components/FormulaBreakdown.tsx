import { useState } from 'react';
import { CheckCircle2, ChevronDown, ChevronRight, XCircle } from 'lucide-react';
import type { CrtSolution } from '../core/crt';
import { useI18n } from '../i18n/useI18n';

interface FormulaBreakdownProps {
  solution: CrtSolution;
}

export function FormulaBreakdown({ solution }: FormulaBreakdownProps) {
  const { t } = useI18n();
  const [expandedTerm, setExpandedTerm] = useState<number | null>(null);
  const [hoveredTerm, setHoveredTerm] = useState<number | null>(null);

  if (!solution.solvable && solution.mergeSteps.length === 0) {
    return null;
  }

  return (
    <div className="glass-panel rounded-2xl p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-display text-base font-semibold text-white">
          {solution.isPairwiseCoprime ? t.formula.title : t.formula.generalTitle}
        </h3>
        <span
          className={`rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-medium ${
            solution.isPairwiseCoprime
              ? 'border-cyan-500/35 bg-cyan-500/10 text-cyan-300'
              : 'border-amber-500/35 bg-amber-500/10 text-amber-300'
          }`}
        >
          {solution.isPairwiseCoprime
            ? t.formula.coprimeBadge
            : t.formula.generalBadge}
        </span>
      </div>

      {/* Pairwise coprime constructive breakdown */}
      {solution.isPairwiseCoprime && solution.solvable && solution.modulus !== undefined && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950/70 px-4 py-3 font-mono text-xs sm:text-sm">
            <span className="text-slate-400">{t.formula.productLabel}:</span>
            <span className="text-cyan-300">
              M = {solution.terms.map((term) => term.modulus.toString()).join(' × ')} ={' '}
              <strong className="text-white">{solution.modulus.toString()}</strong>
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left font-mono text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-400">
                  <th className="py-2 pr-3">{t.formula.termHeader.eq}</th>
                  <th className="py-2 pr-3">{t.formula.termHeader.partial}</th>
                  <th className="py-2 pr-3">{t.formula.termHeader.inverse}</th>
                  <th className="py-2 text-right">{t.formula.termHeader.contribution}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {solution.terms.map((term) => {
                  const isOpen = expandedTerm === term.index;
                  const isHighlighted = hoveredTerm === term.index;
                  return (
                    <tr
                      key={term.index}
                      onMouseEnter={() => setHoveredTerm(term.index)}
                      onMouseLeave={() => setHoveredTerm(null)}
                      className={`transition-colors ${
                        isHighlighted ? 'bg-cyan-500/5' : ''
                      }`}
                    >
                      <td className="py-2.5 pr-3 align-top">
                        <div className="text-slate-100">
                          x ≡ <span className="font-bold text-cyan-300">{term.remainder.toString()}</span>{' '}
                          <span className="text-slate-400">(mod {term.modulus.toString()})</span>
                        </div>
                        {term.euclidSteps.length > 0 && (
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedTerm(isOpen ? null : term.index)
                            }
                            className="mt-1 inline-flex items-center gap-1 font-sans text-[11px] text-slate-400 transition hover:text-cyan-300"
                          >
                            {isOpen ? (
                              <ChevronDown className="h-3 w-3" />
                            ) : (
                              <ChevronRight className="h-3 w-3" />
                            )}
                            {t.formula.euclidToggle}
                          </button>
                        )}
                        {isOpen && (
                          <div className="mt-2 space-y-1 rounded-lg border border-slate-800 bg-slate-950/90 p-2 text-[11px] text-slate-300">
                            {term.euclidSteps.map((st, idx) => (
                              <div key={idx}>
                                {st.a.toString()} = {st.quotient.toString()} × {st.b.toString()} +{' '}
                                <span className="text-amber-300">{st.remainder.toString()}</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </td>
                      <td className="py-2.5 pr-3 align-top text-slate-300">
                        {term.partialProduct.toString()}
                      </td>
                      <td className="py-2.5 pr-3 align-top">
                        <span className="rounded bg-amber-500/15 px-1.5 py-0.5 font-semibold text-amber-300">
                          {term.inverse.toString()}
                        </span>
                      </td>
                      <td className="py-2.5 text-right align-top">
                        <span className="text-slate-400">
                          {term.remainder.toString()}×{term.partialProduct.toString()}×
                          {term.inverse.toString()} ={' '}
                        </span>
                        <span className="font-bold text-emerald-300">
                          {term.contribution.toString()}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Final assembled formula */}
          {solution.rawSum !== undefined && solution.solution !== undefined && (
            <div className="space-y-2.5 rounded-xl border border-emerald-500/25 bg-emerald-500/5 p-4 font-mono text-xs sm:text-sm">
              <div className="flex flex-wrap items-baseline gap-1.5 text-slate-300">
                <span className="font-sans text-xs font-medium text-slate-400">
                  {t.formula.rawSumLabel}:
                </span>
                <span>
                  x = (
                  {solution.terms.map((term, idx) => (
                    <span key={term.index}>
                      {idx > 0 && ' + '}
                      <span
                        className={`rounded px-1 transition ${
                          hoveredTerm === term.index
                            ? 'bg-cyan-500/25 text-cyan-200'
                            : 'text-slate-200'
                        }`}
                      >
                        {term.contribution.toString()}
                      </span>
                    </span>
                  ))}
                  ) mod {solution.modulus.toString()}
                </span>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-emerald-500/20 pt-2.5">
                <span className="text-slate-300">
                  x = {solution.rawSum.toString()} mod {solution.modulus.toString()}
                </span>
                <span className="rounded-lg border border-emerald-400/40 bg-emerald-500/20 px-3 py-1 text-base font-bold text-emerald-200">
                  x = {solution.solution.toString()}
                </span>
              </div>

              {/* Verification badges */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="font-sans text-[11px] text-slate-400">
                  {t.formula.verificationLabel}:
                </span>
                {solution.terms.map((term) => (
                  <span
                    key={term.index}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-800 bg-slate-900/80 px-2 py-0.5 text-[11px] text-slate-300"
                  >
                    <CheckCircle2 className="h-3 w-3 text-emerald-400" />
                    {solution.solution!.toString()} mod {term.modulus.toString()} ={' '}
                    <strong className="text-cyan-300">{term.remainder.toString()}</strong>
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Non-coprime iterative merge trace */}
      {!solution.isPairwiseCoprime && solution.mergeSteps.length > 0 && (
        <div className="space-y-3">
          {solution.mergeSteps.map((step) => (
            <div
              key={step.stepIndex}
              className={`rounded-xl border p-3.5 font-mono text-xs sm:text-sm ${
                step.consistent
                  ? 'border-slate-800 bg-slate-950/70'
                  : 'border-rose-500/40 bg-rose-500/10'
              }`}
            >
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="font-sans text-xs font-semibold text-slate-200">
                  {t.formula.mergeStepLabel(step.stepIndex)}
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-sans text-[11px] font-medium ${
                    step.consistent
                      ? 'bg-emerald-500/15 text-emerald-300'
                      : 'bg-rose-500/20 text-rose-300'
                  }`}
                >
                  {step.consistent ? (
                    <CheckCircle2 className="h-3 w-3" />
                  ) : (
                    <XCircle className="h-3 w-3" />
                  )}
                  {step.consistent
                    ? t.formula.mergeConsistent
                    : t.formula.mergeInconsistent}
                </span>
              </div>
              <div className="space-y-1 text-slate-300">
                <div>
                  x ≡ {step.leftRemainder.toString()} (mod {step.leftModulus.toString()}){' '}
                  <span className="text-slate-500">∧</span> x ≡{' '}
                  {step.rightRemainder.toString()} (mod {step.rightModulus.toString()})
                </div>
                <div className="text-xs text-slate-400">
                  gcd({step.leftModulus.toString()}, {step.rightModulus.toString()}) ={' '}
                  <span className="text-amber-300">{step.gcd.toString()}</span> · Δ = (
                  {step.rightRemainder.toString()} − {step.leftRemainder.toString()}) ={' '}
                  {(step.rightRemainder - step.leftRemainder).toString()}
                </div>
                {step.consistent &&
                  step.mergedRemainder !== undefined &&
                  step.mergedModulus !== undefined && (
                    <div className="pt-1 font-semibold text-emerald-300">
                      ⇒ x ≡ {step.mergedRemainder.toString()} (mod{' '}
                      {step.mergedModulus.toString()})
                    </div>
                  )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
