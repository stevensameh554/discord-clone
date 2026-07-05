import { Platform } from 'react-native';

// Central design tokens so every surface shares one visual language.
// Two accent colors, used with discipline:
//   - `accent` (iris) is the ONLY interactive/brand color.
//   - `live` (mint) is reserved for realtime + presence semantics.
export const colors = {
  appBg: '#0B0D12',
  rail: '#070809',
  surface: '#13151B',
  surfaceRaised: '#1B1E26',
  surfaceInput: '#0E1015',
  surfaceHover: '#20242E',
  border: '#23272F',
  borderStrong: '#333A46',

  textPrimary: '#F2F4F8',
  textSecondary: '#A6AEBD',
  textMuted: '#69707E',

  accent: '#7C82FF',
  accentHover: '#9AA0FF',
  onAccent: '#FFFFFF',

  live: '#3FE0A0',
  liveSoft: 'rgba(63, 224, 160, 0.16)',
  onLive: '#06140D',

  owner: '#F5B14C',
  danger: '#FF6B6B',
  dangerHover: '#FF8585',
  onDanger: '#2A0D0D',

  online: '#3FE0A0',
  offline: '#4B5563',
  overlay: 'rgba(5, 6, 9, 0.74)',
};

export const radius = {
  sm: 8,
  md: 10,
  lg: 14,
  xl: 18,
  pill: 999,
};

export const space = {
  xs: 6,
  sm: 10,
  md: 14,
  lg: 18,
  xl: 24,
};

export const duration = {
  fast: 140,
  base: 220,
  slow: 380,
};

export const mono = Platform.select({
  web: 'ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace',
  default: 'monospace',
}) as string;

// Soft elevation for cards / modals. react-native-web maps this to box-shadow.
export const shadowCard = {
  shadowColor: '#000000',
  shadowOpacity: 0.4,
  shadowRadius: 24,
  shadowOffset: { width: 0, height: 16 },
  elevation: 16,
};

export const shadowSoft = {
  shadowColor: '#000000',
  shadowOpacity: 0.28,
  shadowRadius: 12,
  shadowOffset: { width: 0, height: 6 },
  elevation: 6,
};

// Deterministic accent-ish tint for a server avatar based on its id.
export function serverTint(seed: string): [string, string] {
  const palette: [string, string][] = [
    ['#7C82FF', '#5A61E8'],
    ['#3FE0A0', '#22B37D'],
    ['#EB6F92', '#C24E71'],
    ['#F5B14C', '#D68B2A'],
    ['#57C3E8', '#2E97C4'],
    ['#B98CF0', '#8E5FD6'],
    ['#F08A5D', '#CC6438'],
  ];
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) & 0xffffffff;
  }
  return palette[Math.abs(hash) % palette.length];
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return '?';
  }
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return (parts[0][0] + parts[1][0]).toUpperCase();
}
