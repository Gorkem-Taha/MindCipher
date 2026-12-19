import { Globe, Github } from 'lucide-react';
import { useI18n } from '../i18n/useI18n';

interface HeaderProps {
  onBrandClick?: () => void;
}

export function Header({ onBrandClick }: HeaderProps) {
  const { locale, setLocale, t } = useI18n();

  return (
    <header className="sticky top-0 z-30 border-b border-slate-800/60 bg-[#090b10]/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3.5 sm:px-6">
        <button
          type="button"
          onClick={onBrandClick}
          className="group flex items-center gap-2.5 text-left"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-400/30 bg-cyan-500/10 transition group-hover:border-cyan-400/60">
            <svg viewBox="0 0 64 64" className="h-5 w-5" fill="none" aria-hidden="true">
              <circle cx="24" cy="28" r="13" stroke="#22d3ee" strokeWidth="3.5" />
              <circle cx="40" cy="28" r="13" stroke="#f59e0b" strokeWidth="3.5" />
              <circle cx="32" cy="40" r="13" stroke="#10b981" strokeWidth="3.5" />
              <circle cx="32" cy="32" r="4.5" fill="#22d3ee" />
            </svg>
          </div>
          <span className="font-display text-lg font-bold tracking-tight text-white">
            Mind<span className="text-cyan-400">Cipher</span>
          </span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setLocale(locale === 'en' ? 'tr' : 'en')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/80 px-2.5 py-1.5 font-mono text-xs font-medium text-slate-300 transition hover:border-cyan-500/50 hover:text-cyan-300"
            aria-label="Toggle language"
          >
            <Globe className="h-3.5 w-3.5 text-cyan-400" />
            {locale.toUpperCase()}
          </button>
          <a
            href="https://github.com/Gorkem-Taha/MindCipher"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/80 px-2.5 py-1.5 text-xs font-medium text-slate-300 transition hover:border-slate-600 hover:text-white"
          >
            <Github className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{t.brand.github}</span>
          </a>
        </div>
      </div>
    </header>
  );
}
