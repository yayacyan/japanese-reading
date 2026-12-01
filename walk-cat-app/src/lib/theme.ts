import { useColorScheme } from 'react-native';

const light = {
  bg: '#fff7ef', card: '#ffffff', ink: '#3b2f2a', sub: '#8a7a70', line: '#f0e2d6',
  accent: '#ff8a5b', accent2: '#ffc36b', ringBg: '#f6e6d8', lock: '#e3d5c9', ok: '#59b37c',
  paper: '#fffdf8', danger: '#d9534f',
};
const dark: typeof light = {
  bg: '#1f1a17', card: '#2a2420', ink: '#f5ebe3', sub: '#b3a399', line: '#3a312b',
  accent: '#ff9a70', accent2: '#ffcf85', ringBg: '#3a302a', lock: '#4a403a', ok: '#6cc690',
  paper: '#fffdf8', danger: '#ff6b66',
};
export type Colors = typeof light;

export function useColors(): Colors {
  return useColorScheme() === 'dark' ? dark : light;
}

export const fmt = (n: number) => Math.round(n).toLocaleString('zh-TW');

export function dayKey(d: Date = new Date()) {
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
