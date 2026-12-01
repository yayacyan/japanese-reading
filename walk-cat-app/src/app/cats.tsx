import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CatImage } from '../components/CatImage';
import { CatModal } from '../components/CatModal';
import { CATS, type Cat } from '../lib/cats';
import { useStore } from '../lib/store';
import { fmt, useColors } from '../lib/theme';

export default function Cats() {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const { total } = useStore();
  const [open, setOpen] = useState<Cat | undefined>();
  const width = Math.min(useWindowDimensions().width, 560);
  const cell = (width - 32 - 20) / 3;
  const unlocked = CATS.filter((x) => total >= x.need).length;

  return (
    <ScrollView contentContainerStyle={[s.wrap, { paddingTop: insets.top + 12 }]}>
      <Text style={[s.h1, { color: c.ink }]}>貓貓圖鑑 <Text style={{ fontSize: 16, color: c.sub }}>{unlocked} / {CATS.length}</Text></Text>
      <View style={s.grid}>
        {CATS.map((cat) => {
          const on = total >= cat.need;
          return (
            <Pressable key={cat.id} disabled={!on} onPress={() => setOpen(cat)} accessibilityLabel={on ? cat.name : '還沒解鎖的貓'}
              style={({ pressed }) => [s.cell, { width: cell, backgroundColor: c.card, borderColor: c.line, opacity: pressed ? 0.7 : 1 }]}>
              <CatImage cat={cat} size={cell - 16} locked={!on} />
              <Text style={[s.name, { color: c.ink }]}>{on ? cat.name : '？？？'}</Text>
              <Text style={{ fontSize: 12, color: c.sub }}>{fmt(cat.need)} 步</Text>
            </Pressable>
          );
        })}
      </View>
      <CatModal cat={open} isNew={false} onClose={() => setOpen(undefined)} />
    </ScrollView>
  );
}

const s = StyleSheet.create({
  wrap: { padding: 16, paddingBottom: 32, maxWidth: 560, width: '100%', alignSelf: 'center' },
  h1: { fontSize: 24, fontWeight: '800', marginBottom: 16 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  cell: { borderRadius: 16, borderWidth: 1, alignItems: 'center', paddingVertical: 10 },
  name: { fontSize: 14, fontWeight: '700', marginTop: 2 },
});
