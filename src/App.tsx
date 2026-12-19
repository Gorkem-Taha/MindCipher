import { useState } from 'react';
import { I18nProvider } from './i18n/context';
import { useI18n } from './i18n/useI18n';
import { Header } from './components/Header';
import { MindReaderTab } from './components/MindReaderTab';

function AppShell() {
  const { t } = useI18n();
  const [resetSignal, setResetSignal] = useState(0);

  return (
    <div className="bg-grid-subtle flex min-h-screen flex-col">
      <Header onBrandClick={() => setResetSignal((n) => n + 1)} />

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center px-4 py-6 sm:px-6">
        <MindReaderTab resetSignal={resetSignal} />
      </main>

      <footer className="border-t border-slate-800/50 py-4">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 px-4 text-xs text-slate-500 sm:px-6">
          <span>
            <strong className="font-display text-slate-300">MindCipher</strong> ·{' '}
            {t.footer.tagline}
          </span>
          <a
            href="https://github.com/Gorkem-Taha"
            target="_blank"
            rel="noreferrer"
            className="text-slate-400 transition hover:text-cyan-300"
          >
            Görkem Taha Çanakcı
          </a>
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
