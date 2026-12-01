import Svg, { Circle } from 'react-native-svg';
import { useColors } from '../lib/theme';

export function Ring({ size, progress, stroke = 14 }: { size: number; progress: number; stroke?: number }) {
  const c = useColors();
  const r = (size - stroke) / 2;
  const len = 2 * Math.PI * r;
  const p = Math.max(0, Math.min(1, progress));
  return (
    <Svg width={size} height={size} style={{ transform: [{ rotate: '-90deg' }] }}>
      <Circle cx={size / 2} cy={size / 2} r={r} stroke={c.ringBg} strokeWidth={stroke} fill="none" />
      {p > 0 && (
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={p >= 1 ? c.ok : c.accent} strokeWidth={stroke} fill="none"
          strokeLinecap="round" strokeDasharray={`${len} ${len}`} strokeDashoffset={len * (1 - p)} />
      )}
    </Svg>
  );
}
