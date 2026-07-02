import { useEffect } from 'react';
import { miniApp, themeParams, useSignal } from '@telegram-apps/sdk-react';

/** "#17212b" -> "23 33 43" (a Tailwind rgb() triplet). Returns null if unparseable. */
function hexToTriplet(hex?: string): string | null {
  if (!hex) return null;
  let h = hex.trim().replace('#', '');
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  if (h.length !== 6) return null;
  const n = parseInt(h, 16);
  if (Number.isNaN(n)) return null;
  return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`;
}

/**
 * Applies Telegram's theme to our CSS variables so the whole UI follows the
 * user's Telegram light/dark theme automatically. Reactive to theme changes.
 */
export function useTelegramTheme(): void {
  const tp = useSignal(themeParams.state) as Record<string, string | undefined>;
  const isDark = useSignal(miniApp.isDark);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', !!isDark);

    const set = (cssVar: string, hex?: string) => {
      const triplet = hexToTriplet(hex);
      if (triplet) root.style.setProperty(cssVar, triplet);
    };

    set('--app-bg', tp.bgColor);
    set('--app-section-bg', tp.sectionBgColor ?? tp.bgColor);
    set('--app-secondary-bg', tp.secondaryBgColor);
    set('--app-text', tp.textColor);
    set('--app-hint', tp.hintColor);
    set('--app-link', tp.linkColor);
    set('--app-button', tp.buttonColor);
    set('--app-button-text', tp.buttonTextColor);
    set('--app-destructive', tp.destructiveTextColor);
  }, [tp, isDark]);
}
