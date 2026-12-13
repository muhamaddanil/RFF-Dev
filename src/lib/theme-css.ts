import { theme, RADIUS } from './site';
import { fontSetup } from './fonts';

/** CSS variables tema (dari theme.json) + @font-face font terpilih. */
export function themeStyles() {
  const c = theme.colors;
  const fonts = fontSetup(theme.fontBody, theme.fontHeading);
  const css =
    `:root{--c-primary:${c.primary};--c-secondary:${c.secondary};--c-accent:${c.accent};--c-bg:${c.background};` +
    `--c-surface:${c.surface};--c-text:${c.text};--c-muted:${c.muted};--c-whatsapp:${c.whatsapp};` +
    `--font-body:${fonts.bodyStack};--font-heading:${fonts.headingStack};--radius:${RADIUS[theme.radius]};color-scheme:light}` +
    fonts.css;
  return { css, preload: fonts.preload };
}
