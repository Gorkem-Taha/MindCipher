import { useState } from 'react';
import { I18nProvider } from './i18n/context';
import { useI18n } from './i18n/useI18n';
import { Header, type ActiveTab } from './components/Header';
import { MindReaderTab } from './components/MindReaderTab';
import { CrtLabTab } from './components/CrtLabTab';
import { CipherLabTab } from './components/CipherLabTab';
import type { Congruence } from './core/crt';

function AppShell() {
  const { t } = useI18n();
  const [activeTab, setActiveTab] = useState<ActiveTab>('mind-reader');
  const [solverTransfer, setSolverTransfer] = useState<{
    version: number;
    equations: Congruence[] | null;
  }>({ version: 0, equations: null });

  const handleOpenInSolver = (equations: Congruence[]) => {
    setSolverTransfer((prev) => ({
      version: prev.version + 1,
      equations,
    }));
    setActiveTab('crt-lab');
  };

  return (
    <div className="bg-grid-subtle flex min-h-screen flex-col">
      <Header activeTab={activeTab} onSelectTab={setActiveTab} />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {activeTab === 'mind-reader' && (
          <MindReaderTab onOpenInSolver={handleOpenInSolver} />
        )}
        {activeTab === 'crt-lab' && (
          <CrtLabTab
            key={solverTransfer.version}
            initialEquations={solverTransfer.equations}
          />
        )}
        {activeTab === 'cipher-lab' && <CipherLabTab />}
      </main>

      <footer className="border-t border-slate-800/70 bg-[#090b10]/70 py-5">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 text-xs text-slate-500 sm:px-6">
          <span>
            <strong className="font-display text-slate-300">MindCipher</strong> ·{' '}
            {t.footer.builtWith}
          </span>
          <span>
            {t.footer.license} ·{' '}
            <a
              href="https://github.com/Gorkem-Taha"
              target="_blank"
              rel="noreferrer"
              className="text-slate-400 underline-offset-2 transition hover:text-cyan-300 hover:underline"
            >
              Görkem Taha Çanakcı
            </a>
          </span>
        </div>
      </footer>
    </div>
  );
}

export function App() {
  return (
    <I18nProvider>
      <AppShell />
    </I18nProvider>
  );
}

export default App;
