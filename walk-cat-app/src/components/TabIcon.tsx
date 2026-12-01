import type { ColorValue } from 'react-native';
import Svg, { Circle, Ellipse, Path, Rect } from 'react-native-svg';

export function TabIcon({ name, color, size = 26 }: { name: 'today' | 'cats' | 'postcards'; color: ColorValue; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {name === 'today' && (<>
        <Ellipse cx="12" cy="15.5" rx="4.6" ry="4" fill={color} />
        <Circle cx="6" cy="10" r="2" fill={color} /><Circle cx="9.5" cy="6.2" r="2" fill={color} />
        <Circle cx="14.5" cy="6.2" r="2" fill={color} /><Circle cx="18" cy="10" r="2" fill={color} />
      </>)}
      {name === 'cats' && (
        <Path d="M4 20 C3 14 4 9 5 4 L9 8 C11 7.4 13 7.4 15 8 L19 4 C20 9 21 14 20 20 Z" fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" />
      )}
      {name === 'cats' && (<><Circle cx="9.5" cy="13.5" r="1.3" fill={color} /><Circle cx="14.5" cy="13.5" r="1.3" fill={color} /></>)}
      {name === 'postcards' && (<>
        <Rect x="3" y="5" width="18" height="14" rx="2" fill="none" stroke={color} strokeWidth="2" />
        <Rect x="14.5" y="8" width="4" height="4.5" rx="0.6" fill={color} />
        <Path d="M6 10 h6 M6 13.5 h6 M6 17 h4" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
      </>)}
    </Svg>
  );
}
