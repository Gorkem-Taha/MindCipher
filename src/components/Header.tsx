import { BrainCircuit, Calculator, KeyRound, Globe, Github } from 'lucide-react';
import { useI18n } from '../i18n/useI18n';

export type ActiveTab = 'mind-reader' | 'crt-lab' | 'cipher-lab';

interface HeaderProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
}

export function Header({ activeTab, onSelectTab }: HeaderProps) {
  const { locale, setLocale, t } = useI18n();

  const tabs: Array<{
    id: ActiveTab;
    label: string;
    hint: string;
    icon: typeof BrainCircuit;
  }> = [
    {
      id: 'mind-reader',
      label: t.tabs.mindReader,
      hint: t.tabs.mindReaderHint,
      icon: BrainCircuit,
    },
    {
      id: 'crt-lab',
      label: t.tabs.crtLab,
      hint: t.tabs.crtLabHint,
      icon: Calculator,
    },
    {
      id: 'cipher-lab',
      label: t.tabs.cipherLab,
      hint: t.tabs.cipherLabHint,
      icon: KeyRound,
    },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#090b10]/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3.5 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-400/30 bg-cyan-500/10 shadow-[0_0_20px_rgba(34,211,238,0.12)]">
              <svg viewBox="0 0 64 64" className="h-6 w-6" fill="none" aria-hidden="true">
                <circle cx="24" cy="28" r="13" stroke="#22d3ee" strokeWidth="3.5" />
                <circle cx="40" cy="28" r="13" stroke="#f59e0b" strokeWidth="3.5" />
                <circle cx="32" cy="40" r="13" stroke="#10b981" strokeWidth="3.5" />
                <circle cx="32" cy="32" r="4.5" fill="#22d3ee" />
              </svg>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-display text-lg font-bold tracking-tight text-white">
                  Mind<span className="text-cyan-400">Cipher</span>
                </span>
                <span className="rounded-md border border-cyan-500/30 bg-cyan-500/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-cyan-300">
                  v2.0
                </span>
              </div>
              <p className="text-xs text-slate-400">{t.brand.subtitle}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 lg:hidden">
            <button
              type="button"
              onClick={() => setLocale(locale === 'en' ? 'tr' : 'en')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-900/90 px-2.5 py-1.5 font-mono text-xs font-medium text-slate-200 transition hover:border-cyan-500/50 hover:text-cyan-300"
              aria-label="Toggle language"
            >
              <Globe className="h-3.5 w-3.5 text-cyan-400" />
              {locale.toUpperCase()}
            </button>
          </div>
        </div>

        <nav
          className="grid grid-cols-3 gap-1.5 rounded-xl border border-slate-800 bg-slate-900/75 p-1"
          aria-label="Primary sections"
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectTab(tab.id)}
                title={tab.hint}
                className={`flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition sm:text-sm ${
                  active
                    ? 'bg-cyan-500/15 text-cyan-300 shadow-[inset_0_0_0_1px_rgba(34,211,238,0.35)]'
                    : 'text-slate-400 hover:bg-slate-800/70 hover:text-slate-200'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <button
            type="button"
            onClick={() => setLocale(locale === 'en' ? 'tr' : 'en')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-900/90 px-3 py-1.5 font-mono text-xs font-medium text-slate-200 transition hover:border-cyan-500/50 hover:text-cyan-300"
            aria-label="Toggle language"
          >
            <Globe className="h-3.5 w-3.5 text-cyan-400" />
            {locale === 'en' ? 'EN / TR' : 'TR / EN'}
          </button>
          <a
            href="https://github.com/Gorkem-Taha/MindCipher"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-900/90 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-slate-500 hover:text-white"
          >
            <Github className="h-3.5 w-3.5" />
            {t.brand.github}
          </a>
        </div>
      </div>
    </header>
  );
}
