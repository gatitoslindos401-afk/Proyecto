import { Outlet } from 'react-router';
import { Moon, Sparkles, Sun } from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';

export function PublicLayout() {
  const { tema, alternarTema } = useTheme();

  return (
    <div className="min-h-screen flex flex-col justify-between p-4">
      <header className="mx-auto flex w-full max-w-[1200px] items-center justify-between py-2">
        <div className="flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-[12px] bg-[#6D3C52] text-[#F8F7FF]">
            <Sparkles className="h-5 w-5" />
          </span>
          <span className="font-display text-lg font-extrabold text-[var(--app-text)]">
            Spelling Bee · NovaUniversitas
          </span>
        </div>

        <button
          type="button"
          onClick={alternarTema}
          aria-label="Alternar tema claro u oscuro"
          className="flex h-11 w-11 items-center justify-center rounded-[12px] border border-[var(--app-border)] bg-[var(--app-surface)] text-[var(--app-text)]"
        >
          {tema === 'dark' ? <Sun className="h-5 w-5 text-[#FFD8BE]" /> : <Moon className="h-5 w-5" />}
        </button>
      </header>

      <main className="mx-auto flex w-full max-w-[1200px] flex-1 items-center justify-center py-8">
        <Outlet />
      </main>
    </div>
  );
}