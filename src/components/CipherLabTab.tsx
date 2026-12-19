import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  KeyRound,
  Lock,
  RefreshCw,
  ShieldCheck,
  Unlock,
} from 'lucide-react';
import {
  bigIntToText,
  createAsmuthBloomShares,
  reconstructAsmuthBloomSecret,
  textToBigInt,
  type AsmuthBloomBundle,
} from '../core/secretSharing';
import { useI18n } from '../i18n/useI18n';

type SecretMode = 'text' | 'number';

export function CipherLabTab() {
  const { t } = useI18n();

  const [mode, setMode] = useState<SecretMode>('text');
  const [textSecret, setTextSecret] = useState<string>('CIPHER');
  const [numberSecret, setNumberSecret] = useState<string>('4209');
  const [threshold, setThreshold] = useState<number>(3);
  const [totalShares, setTotalShares] = useState<number>(5);
  const [error, setError] = useState<string | null>(null);

  const [bundle, setBundle] = useState<AsmuthBloomBundle>(() =>
    createAsmuthBloomShares(textToBigInt('CIPHER'), 3, 5),
  );
  const [bundleMode, setBundleMode] = useState<SecretMode>('text');
  const [selectedIds, setSelectedIds] = useState<number[]>([1, 2]);

  const handleTotalChange = (nextTotal: number) => {
    setTotalShares(nextTotal);
    if (threshold > nextTotal) {
      setThreshold(nextTotal);
    }
  };

  const handleGenerate = () => {
    let secretValue: bigint;
    if (mode === 'text') {
      const cleaned = textSecret.trim();
      if (cleaned.length === 0 || new TextEncoder().encode(cleaned).length > 6) {
        setError(t.cipherLab.invalidSecretError);
        return;
      }
      secretValue = textToBigInt(cleaned);
    } else {
      const cleaned = numberSecret.trim();
      if (!/^\d{1,15}$/.test(cleaned)) {
        setError(t.cipherLab.invalidSecretError);
        return;
      }
      secretValue = BigInt(cleaned);
    }

    setError(null);
    const nextBundle = createAsmuthBloomShares(secretValue, threshold, totalShares);
    setBundle(nextBundle);
    setBundleMode(mode);
    // Start with k-1 shares selected so the user immediately sees the decoy vs unlock moment!
    setSelectedIds(
      nextBundle.shares.slice(0, Math.max(1, threshold - 1)).map((s) => s.id),
    );
  };

  const toggleShare = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const activeShares = useMemo(
    () => bundle.shares.filter((share) => selectedIds.includes(share.id)),
    [bundle.shares, selectedIds],
  );

  const reconstruction = useMemo(
    () =>
      reconstructAsmuthBloomSecret(
        activeShares,
        bundle.basePrime,
        bundle.threshold,
      ),
    [activeShares, bundle.basePrime, bundle.threshold],
  );

  const unlocked =
    activeShares.length > 0 &&
    reconstruction.success &&
    reconstruction.meetsThreshold;

  return (
    <section className="space-y-6">
      {/* Header & Concept */}
      <div className="glass-panel rounded-2xl p-6">
        <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-amber-500/35 bg-amber-500/10 px-3 py-1 font-mono text-xs text-amber-300">
          <KeyRound className="h-3.5 w-3.5" />
          (k, n) Threshold Cryptography · CRT
        </div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
          {t.cipherLab.title}
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-400">
          {t.cipherLab.description}
        </p>
        <p className="mt-3 rounded-xl border border-slate-800 bg-slate-950/70 p-3.5 font-mono text-xs leading-relaxed text-slate-300">
          {t.cipherLab.conceptNote}
        </p>
      </div>

      {/* Config + Crypto Params */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="glass-panel rounded-2xl p-5 lg:col-span-6">
          <div className="mb-4 grid grid-cols-2 gap-1.5 rounded-xl border border-slate-800 bg-slate-950/70 p-1">
            <button
              type="button"
              onClick={() => setMode('text')}
              className={`rounded-lg py-2 text-xs font-semibold transition ${
                mode === 'text'
                  ? 'bg-amber-500/15 text-amber-300 shadow-[inset_0_0_0_1px_rgba(245,158,11,0.4)]'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {t.cipherLab.inputMode.text}
            </button>
            <button
              type="button"
              onClick={() => setMode('number')}
              className={`rounded-lg py-2 text-xs font-semibold transition ${
                mode === 'number'
                  ? 'bg-amber-500/15 text-amber-300 shadow-[inset_0_0_0_1px_rgba(245,158,11,0.4)]'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {t.cipherLab.inputMode.number}
            </button>
          </div>

          <div className="space-y-4">
            <div>
              <label
                htmlFor="secret-input"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                {t.cipherLab.secretLabel}
              </label>
              {mode === 'text' ? (
                <>
                  <input
                    id="secret-input"
                    type="text"
                    maxLength={6}
                    value={textSecret}
                    onChange={(e) => setTextSecret(e.target.value)}
                    placeholder={t.cipherLab.secretTextPlaceholder}
                    className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 font-mono text-sm text-white outline-none focus:border-amber-400"
                  />
                  <p className="mt-1 text-[11px] text-slate-500">
                    {t.cipherLab.secretTextLimit}
                  </p>
                </>
              ) : (
                <input
                  id="secret-input"
                  type="text"
                  inputMode="numeric"
                  value={numberSecret}
                  onChange={(e) => setNumberSecret(e.target.value)}
                  placeholder={t.cipherLab.secretNumberPlaceholder}
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 font-mono text-sm text-white outline-none focus:border-amber-400"
                />
              )}
              {error && <p className="mt-1.5 text-xs text-rose-400">{error}</p>}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className="text-slate-300">{t.cipherLab.thresholdLabel}</span>
                  <span className="font-mono font-bold text-amber-300">
                    k = {threshold}
                  </span>
                </div>
                <input
                  type="range"
                  min={2}
                  max={totalShares}
                  value={threshold}
                  onChange={(e) => setThreshold(Number(e.target.value))}
                  className="w-full accent-amber-400"
                />
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className="text-slate-300">{t.cipherLab.totalSharesLabel}</span>
                  <span className="font-mono font-bold text-cyan-300">
                    n = {totalShares}
                  </span>
                </div>
                <input
                  type="range"
                  min={2}
                  max={7}
                  value={totalShares}
                  onChange={(e) => handleTotalChange(Number(e.target.value))}
                  className="w-full accent-cyan-400"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={handleGenerate}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-amber-400 px-5 py-3 font-display text-sm font-bold text-slate-950 transition hover:bg-amber-300"
            >
              <RefreshCw className="h-4 w-4" />
              {t.cipherLab.generateButton}
            </button>
          </div>
        </div>

        {/* Cryptographic Parameters */}
        <div className="glass-panel rounded-2xl p-5 lg:col-span-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-white">
              {t.cipherLab.parametersTitle}
            </h2>
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[11px] text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              ({bundle.threshold}, {bundle.totalShares})
            </span>
          </div>

          <div className="space-y-2.5 font-mono text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950/70 px-3.5 py-2.5">
              <span className="font-sans text-slate-400">{t.cipherLab.basePrimeLabel}</span>
              <span className="break-all font-semibold text-cyan-300">
                {bundle.basePrime.toString()}
              </span>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950/70 px-3.5 py-2.5">
              <span className="font-sans text-slate-400">{t.cipherLab.maskAlphaLabel}</span>
              <span className="break-all font-semibold text-amber-300">
                {bundle.alpha.toString()}
              </span>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950/70 px-3.5 py-2.5">
              <span className="font-sans text-slate-400">{t.cipherLab.liftedSecretLabel}</span>
              <span className="break-all font-semibold text-slate-100">
                {bundle.liftedSecret.toString()}
              </span>
            </div>
            <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/5 px-3.5 py-2.5">
              <div className="flex items-center gap-1.5 font-sans text-xs font-medium text-emerald-300">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                {t.cipherLab.securityConditionMet}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Shares & Live Reconstruction */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Distributed Share Cards */}
        <div className="glass-panel rounded-2xl p-5 lg:col-span-6">
          <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-base font-semibold text-white">
              {t.cipherLab.sharesTitle}
            </h2>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setSelectedIds(bundle.shares.map((s) => s.id))}
                className="rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] font-medium text-slate-300 transition hover:border-cyan-400/50 hover:text-cyan-300"
              >
                {t.cipherLab.selectAll}
              </button>
              <button
                type="button"
                onClick={() => setSelectedIds([])}
                className="rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] font-medium text-slate-300 transition hover:border-rose-400/50 hover:text-rose-300"
              >
                {t.cipherLab.clearSelection}
              </button>
            </div>
          </div>
          <p className="mb-4 text-xs text-slate-400">
            {t.cipherLab.sharesSubtitle(bundle.threshold, bundle.totalShares)}
          </p>

          <div className="grid gap-2.5 sm:grid-cols-2">
            {bundle.shares.map((share) => {
              const active = selectedIds.includes(share.id);
              return (
                <button
                  key={share.id}
                  type="button"
                  onClick={() => toggleShare(share.id)}
                  className={`rounded-xl border p-3.5 text-left transition ${
                    active
                      ? 'border-cyan-400/70 bg-cyan-500/12 shadow-[0_0_20px_rgba(34,211,238,0.08)]'
                      : 'border-slate-800 bg-slate-950/60 hover:border-slate-700'
                  }`}
                >
                  <div className="mb-2 flex items-center justify-between">
                    <span className="font-display text-xs font-bold text-white">
                      {t.cipherLab.shareCardTitle(share.id)}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold ${
                        active
                          ? 'bg-cyan-400/20 text-cyan-200'
                          : 'bg-slate-800 text-slate-500'
                      }`}
                    >
                      {active ? t.cipherLab.selectedBadge : t.cipherLab.clickToToggle}
                    </span>
                  </div>
                  <div className="break-all font-mono text-[11px] leading-relaxed text-slate-300">
                    <div>
                      y<sub>{share.id}</sub> ={' '}
                      <span className="text-cyan-300">{share.remainder.toString()}</span>
                    </div>
                    <div className="text-slate-400">
                      m<sub>{share.id}</sub> = {share.modulus.toString()}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Live Reconstruction Vault */}
        <div
          className={`glass-panel rounded-2xl p-6 transition lg:col-span-6 ${
            unlocked
              ? 'border-emerald-500/45'
              : activeShares.length > 0
                ? 'border-amber-500/40'
                : 'border-slate-800'
          }`}
        >
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2 className="font-display text-base font-semibold text-white">
              {t.cipherLab.reconstructionTitle}
            </h2>
            <span className="rounded-full border border-slate-700 bg-slate-900 px-2.5 py-0.5 font-mono text-xs text-slate-300">
              {t.cipherLab.selectedCount(activeShares.length, bundle.threshold)}
            </span>
          </div>

          <div
            className={`mb-5 flex items-center gap-3 rounded-xl border p-4 ${
              unlocked
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                : activeShares.length > 0
                  ? 'border-amber-500/40 bg-amber-500/10 text-amber-200'
                  : 'border-slate-800 bg-slate-950/60 text-slate-400'
            }`}
          >
            {unlocked ? (
              <Unlock className="h-5 w-5 shrink-0 text-emerald-400" />
            ) : (
              <Lock className="h-5 w-5 shrink-0 text-amber-400" />
            )}
            <span className="text-sm font-semibold">
              {activeShares.length === 0
                ? t.cipherLab.statusEmpty
                : unlocked
                  ? t.cipherLab.statusUnlocked
                  : t.cipherLab.statusLocked}
            </span>
          </div>

          {activeShares.length > 0 && reconstruction.success && (
            <div className="space-y-3 font-mono text-xs">
              <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-3.5">
                <div className="font-sans text-[11px] text-slate-400">
                  {t.cipherLab.crtResultLabel}
                </div>
                <div className="mt-1 break-all text-sm text-slate-200">
                  {reconstruction.reconstructedLifted.toString()}
                </div>
              </div>

              <div
                className={`rounded-xl border p-4 ${
                  unlocked
                    ? 'border-emerald-500/40 bg-emerald-500/10'
                    : 'border-rose-500/35 bg-rose-500/10'
                }`}
              >
                <div className="font-sans text-[11px] text-slate-300">
                  {t.cipherLab.recoveredModPLabel}
                </div>
                <div
                  className={`mt-1 break-all text-xl font-bold ${
                    unlocked ? 'text-emerald-300' : 'text-rose-300'
                  }`}
                >
                  {reconstruction.recoveredSecret.toString()}
                </div>

                {bundleMode === 'text' && (
                  <div className="mt-3 border-t border-white/10 pt-3">
                    <div className="font-sans text-[11px] text-slate-300">
                      {t.cipherLab.decodedTextLabel}
                    </div>
                    <div
                      className={`mt-1 font-display text-2xl font-bold tracking-wider ${
                        unlocked ? 'text-white' : 'text-rose-200/80'
                      }`}
                    >
                      {unlocked
                        ? bigIntToText(reconstruction.recoveredSecret)
                        : `"${bigIntToText(reconstruction.recoveredSecret).replace(/[^\x20-\x7E]/g, '·')}"`}
                    </div>
                  </div>
                )}
              </div>

              <p className="font-sans text-xs leading-relaxed text-slate-400">
                {unlocked
                  ? t.cipherLab.sufficientExplanation
                  : t.cipherLab.insufficientExplanation}
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
