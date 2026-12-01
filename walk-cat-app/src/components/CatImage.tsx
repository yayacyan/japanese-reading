import { Image, View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { CAT_IMAGES } from '../lib/catImages';
import { catSvg, type Cat } from '../lib/cats';
import { useColors } from '../lib/theme';

export function CatImage({ cat, size, locked = false }: { cat: Cat; size: number; locked?: boolean }) {
  const c = useColors();
  const img = CAT_IMAGES[cat.id];
  if (img) {
    return (
      <View style={{ width: size, height: size }}>
        <Image source={img} style={{ width: size, height: size, tintColor: locked ? c.lock : undefined }} resizeMode="contain" />
      </View>
    );
  }
  return <SvgXml xml={catSvg(cat, locked, c.lock)} width={size} height={size} />;
}
