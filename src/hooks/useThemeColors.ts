import { useEffect, useState } from 'react';

export interface ThemeColors {
  brand: string;
  brandSoft: string;
  positive: string;
  negative: string;
  warning: string;
  text: string;
  textMuted: string;
  textSubtle: string;
  border: string;
  surface: string;
  surface2: string;
}

function read(): ThemeColors {
  const css = getComputedStyle(document.documentElement);
  const v = (n: string) => `rgb(${css.getPropertyValue(n).trim() || '0 0 0'})`;
  return {
    brand: v('--c-brand'),
    brandSoft: v('--c-brand-soft'),
    positive: v('--c-positive'),
    negative: v('--c-negative'),
    warning: v('--c-warning'),
    text: v('--c-text'),
    textMuted: v('--c-text-muted'),
    textSubtle: v('--c-text-subtle'),
    border: v('--c-border'),
    surface: v('--c-surface'),
    surface2: v('--c-surface-2'),
  };
}

/**
 * Resolves the current theme's CSS variables to concrete `rgb(...)` strings so
 * Recharts (which needs real color values) re-colors when the theme toggles.
 * Watches the <html> class instead of React state so it works app-wide.
 */
export function useThemeColors(): ThemeColors {
  const [colors, setColors] = useState<ThemeColors>(read);
  useEffect(() => {
    const obs = new MutationObserver(() => setColors(read()));
    obs.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });
    return () => obs.disconnect();
  }, []);
  return colors;
}
