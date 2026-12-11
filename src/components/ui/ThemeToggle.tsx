import { Moon, Sun } from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';

interface ThemeToggleProps {
  compact?: boolean;
  className?: string;
}

export function ThemeToggle({ compact = false, className = '' }: ThemeToggleProps) {
  const { theme, toggleTheme } = useTheme();
  const isLight = theme === 'light';

  return (
    <button
      type="button"
      onClick={(e) => toggleTheme(e)}
      aria-label={isLight ? 'Switch to dark mode' : 'Switch to light mode'}
      title={isLight ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
      className={`inline-flex items-center justify-center gap-1.5 rounded-full border border-[#333] bg-[#121212] text-xs font-medium text-white transition-transform duration-150 hover:border-[#666] active:scale-95 cursor-pointer ${
        compact ? 'h-8 w-8 p-0' : 'px-3 py-1.5'
      } ${className}`}
    >
      {isLight ? (
        <Moon className="h-3.5 w-3.5 text-emerald-700" />
      ) : (
        <Sun className="h-3.5 w-3.5 text-[#ededed]" />
      )}
      {!compact && <span>{isLight ? 'Dark' : 'Light'}</span>}
    </button>
  );
}
