import { Image, StyleSheet, Text, View } from 'react-native';
import { catById } from '../lib/cats';
import { photoUri } from '../lib/postcards';
import type { Postcard } from '../lib/store';
import { fmt } from '../lib/theme';
import { CatImage } from './CatImage';

/** 明信片：照片＋貓貓郵戳＋日期／步數／城市。紙張固定用米白色，深色模式也一樣 */
export function PostcardView({ p, width, photo }: { p: Postcard; width: number; photo?: string }) {
  const cat = p.catId ? catById(p.catId) : undefined;
  const d = new Date(p.createdAt);
  const date = `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`;
  const pad = Math.round(width * 0.04);
  const stamp = Math.round(width * 0.22);
  return (
    <View style={[s.paper, { width, padding: pad, borderRadius: pad }]}>
      <Image source={{ uri: photo ?? photoUri(p.file) }} style={{ width: width - pad * 2, aspectRatio: 4 / 3, borderRadius: pad / 2, backgroundColor: '#eee3d8' }} />
      <View style={[s.bottom, { marginTop: pad }]}>
        <View style={{ flex: 1 }}>
          {!!p.note && <Text style={[s.note, { fontSize: Math.max(13, width * 0.045) }]} numberOfLines={2}>{p.note}</Text>}
          <Text style={[s.meta, { fontSize: Math.max(11, width * 0.034) }]} numberOfLines={1}>
            {date}{p.city ? `　📍${p.city}` : ''}
          </Text>
          <Text style={[s.meta, { fontSize: Math.max(11, width * 0.034) }]} numberOfLines={1}>🐾 {fmt(p.steps)} 步</Text>
        </View>
        {cat && (
          <View style={[s.stamp, { width: stamp, height: stamp, borderRadius: stamp / 2, marginTop: -stamp * 0.45 }]}>
            <CatImage cat={cat} size={stamp * 0.8} />
          </View>
        )}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  paper: { backgroundColor: '#fffdf8', shadowColor: '#5a3f36', shadowOpacity: 0.15, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 3 },
  bottom: { flexDirection: 'row', alignItems: 'flex-end', gap: 8 },
  note: { color: '#3b2f2a', fontWeight: '700', marginBottom: 4 },
  meta: { color: '#8a7a70' },
  stamp: { backgroundColor: '#fff4e6', borderWidth: 2, borderStyle: 'dashed', borderColor: '#e0a98a', alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '-8deg' }] },
});
