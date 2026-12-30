// Small color helpers shared by the Branding module (modal, provider, preview).

export const DEFAULT_BRANDING = {
  name: 'Master',
  loginLogo: '',
  loginBgImage: '',
  sidebarLogo: '',
  smallSidebarLogo: '',
  favicon: '',
  sidebarBgColor: '#ffffff',
  sidebarTextColor: '#000000',
};

export const BRANDING_CACHE_KEY = 'master_branding';

export const isValidHex = (value) =>
  typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value.trim());

// "#FFF" | "fff" | "#FFFFFF" -> "#ffffff"  (returns '' when invalid)
export const normalizeHex = (value) => {
  if (typeof value !== 'string') return '';
  let hex = value.trim().toLowerCase().replace(/^#/, '');
  if (/^[0-9a-f]{3}$/.test(hex)) {
    hex = hex
      .split('')
      .map((c) => c + c)
      .join('');
  }
  return /^[0-9a-f]{6}$/.test(hex) ? `#${hex}` : '';
};

const toRgb = (hex) => {
  const h = normalizeHex(hex).replace('#', '');
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
};

const luminance = (hex) => {
  const [r, g, b] = toRgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

export const contrastRatio = (a, b) => {
  if (!normalizeHex(a) || !normalizeHex(b)) return 21;
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

// Light background -> black text, dark background -> white text
export const readableTextColor = (bg) =>
  normalizeHex(bg) && luminance(bg) > 0.4 ? '#000000' : '#ffffff';

// Writes the colors as CSS variables (used by .brand-* classes in css/components/branding.css
// and Tailwind's --primary / --primary-foreground tokens).
export const applyBrandColors = (branding) => {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const bg = normalizeHex(branding?.sidebarBgColor) || DEFAULT_BRANDING.sidebarBgColor;
  const text =
    normalizeHex(branding?.sidebarTextColor) || DEFAULT_BRANDING.sidebarTextColor;
  const useTextAsPrimary = luminance(bg) > 0.7;
  const primary = useTextAsPrimary ? text : bg;
  const primaryFg = useTextAsPrimary ? bg : text;
  root.style.setProperty('--brand-sidebar-bg', bg);
  root.style.setProperty('--brand-sidebar-text', text);
  root.style.setProperty('--brand-primary', primary);
  root.style.setProperty('--brand-primary-foreground', primaryFg);
  root.style.setProperty('--primary', primary);
  root.style.setProperty('--primary-foreground', primaryFg);
  root.style.setProperty('--color-primary', primary);
  root.style.setProperty('--color-primary-foreground', primaryFg);
};
