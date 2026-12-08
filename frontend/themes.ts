export const COLOR_MODES = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
] as const;

export const STYLES = [
  { value: 'komodoro', label: 'Komodoro', defaultMode: 'light' },
  { value: 'minimalism', label: 'Minimalism', defaultMode: 'dark' },
  { value: 'liquid-glass', label: 'Liquid Glass', defaultMode: 'dark' },
  { value: 'material-you', label: 'Material You', defaultMode: 'light' },
  { value: 'terminal', label: 'Terminal', defaultMode: 'dark' },
  { value: 'hand-drawn', label: 'Hand-drawn', defaultMode: 'light' },
  { value: 'y2k-chrome', label: 'Y2K Chrome', defaultMode: 'light' },
  { value: 'bauhaus', label: 'Bauhaus', defaultMode: 'light' },
  { value: 'pixel-art', label: 'Pixel Art', defaultMode: 'dark' },
  { value: 'aurora-gradient', label: 'Aurora Gradient', defaultMode: 'dark' },
  { value: 'vaporwave', label: 'Vaporwave', defaultMode: 'dark' },
  { value: 'manga', label: 'Manga', defaultMode: 'light' },
] as const;

export type ColorMode = (typeof COLOR_MODES)[number]['value'];
export type StylePreset = (typeof STYLES)[number]['value'];

export interface Appearance {
  mode: ColorMode;
  style: StylePreset;
}

export function resolveAppearance(saved?: Partial<Appearance>): Appearance {
  const style = STYLES.find((option) => option.value === saved?.style);
  const mode = COLOR_MODES.find((option) => option.value === saved?.mode);
  return {
    mode: mode?.value ?? style?.defaultMode ?? 'light',
    style: style?.value ?? 'komodoro',
  };
}
