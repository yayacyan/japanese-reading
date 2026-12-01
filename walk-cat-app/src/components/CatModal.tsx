import { useEffect, useRef } from 'react';
import { Animated, Easing, Modal, Platform, StyleSheet, Text, Vibration, View } from 'react-native';
import type { Cat } from '../lib/cats';
import { fmt, useColors } from '../lib/theme';
import { CatImage } from './CatImage';
import { Button } from './ui';

/** 解鎖新貓貓／在圖鑑點貓貓時跳出的視窗 */
export function CatModal({ cat, isNew, onClose }: { cat: Cat | undefined; isNew: boolean; onClose: () => void }) {
  const c = useColors();
  const pop = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!cat) return;
    pop.setValue(0);
    Animated.timing(pop, { toValue: 1, duration: 650, easing: Easing.out(Easing.back(2)), useNativeDriver: Platform.OS !== 'web' }).start();
    if (isNew && Platform.OS !== 'web') Vibration.vibrate([0, 80, 60, 80]);
  }, [cat, isNew, pop]);

  return (
    <Modal visible={!!cat} transparent animationType="fade" onRequestClose={onClose}>
      <View style={s.backdrop}>
        {cat && (
          <View style={[s.box, { backgroundColor: c.card }]}>
            {isNew && <Text style={[s.badge, { color: c.accent }]}>新貓貓解鎖！</Text>}
            <Animated.View style={{ transform: [{ scale: pop.interpolate({ inputRange: [0, 1], outputRange: [0.3, 1] }) }, { rotate: pop.interpolate({ inputRange: [0, 1], outputRange: ['-12deg', '0deg'] }) }], opacity: pop }}>
              <CatImage cat={cat} size={220} />
            </Animated.View>
            <Text style={[s.name, { color: c.ink }]}>{cat.name}</Text>
            <Text style={[s.desc, { color: c.sub }]}>{cat.desc}</Text>
            <Text style={[s.req, { color: c.sub }]}>累積 {fmt(cat.need)} 步解鎖</Text>
            <Button label={isNew ? '好可愛！' : '關閉'} onPress={onClose} />
          </View>
        )}
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(30,20,15,0.55)', alignItems: 'center', justifyContent: 'center', padding: 20 },
  box: { width: '100%', maxWidth: 380, borderRadius: 24, padding: 24, alignItems: 'center' },
  badge: { fontSize: 15, fontWeight: '800', marginBottom: 4 },
  name: { fontSize: 24, fontWeight: '800', marginTop: 6 },
  desc: { fontSize: 15, marginTop: 6, textAlign: 'center' },
  req: { fontSize: 13, marginTop: 4, marginBottom: 18 },
});
