import { useState } from 'react';
import { Alert, Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CatImage } from '../components/CatImage';
import { Ring } from '../components/Ring';
import { Button, Card, Title } from '../components/ui';
import { CATS } from '../lib/cats';
import { useStepStatus, type StepStatus } from '../lib/steps';
import { useStore } from '../lib/store';
import { dayKey, fmt, useColors } from '../lib/theme';

const STATUS: Record<StepStatus, string> = {
  loading: '正在讀取步數…',
  ok: '手機會自動記錄步數，App 關著也沒關係',
  'foreground-only': '目前只有 App 開著時會計步，其他時間的步數可以補登',
  denied: '沒有步數權限：請到手機「設定」允許「動作與健身」，或手動補登',
  unavailable: '這台裝置不能自動計步，可以用下面的「補登步數」',
};

function notify(msg: string) {
  if (Platform.OS === 'web') globalThis.alert?.(msg);
  else Alert.alert(msg);
}

export default function Today() {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const st = useStore();
  const status = useStepStatus();
  const { data, today, total, nextCat } = st;
  const [add, setAdd] = useState('');
  const [goal, setGoal] = useState(String(data.goal));

  const prevNeed = nextCat ? (CATS[CATS.indexOf(nextCat) - 1]?.need ?? 0) : 0;
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - 6 + i);
    return { d, v: st.dayTotal(dayKey(d)) };
  });
  const max = Math.max(data.goal, ...week.map((w) => w.v));
  const done = today >= data.goal;

  return (
    <ScrollView contentContainerStyle={[s.wrap, { paddingTop: insets.top + 12 }]}>
      <Text style={[s.h1, { color: c.ink }]}>🐾 散步貓貓</Text>

      <Card style={{ alignItems: 'center' }}>
        <View style={s.ringBox}>
          <Ring size={220} progress={today / data.goal} />
          <View style={s.ringCenter}>
            <Text style={[s.big, { color: c.ink }]}>{fmt(today)}</Text>
            <Text style={{ color: c.sub, fontSize: 14, marginTop: 6 }}>今天／目標 {fmt(data.goal)} 步</Text>
            {done && <Text style={{ color: c.ok, fontWeight: '800', marginTop: 4 }}>今日目標達成！</Text>}
          </View>
        </View>
        <Text style={[s.status, { color: c.sub }]}>{STATUS[status]}</Text>
      </Card>

      <Card>
        <Title>下一隻貓貓</Title>
        {nextCat ? (
          <View style={s.next}>
            <CatImage cat={nextCat} size={72} locked />
            <View style={{ flex: 1 }}>
              <Text style={{ color: c.ink, fontWeight: '700' }}>？？？</Text>
              <Text style={{ color: c.sub, fontSize: 13, marginTop: 2 }}>累積再走 {fmt(nextCat.need - total)} 步就能見到牠</Text>
              <View style={[s.bar, { backgroundColor: c.ringBg }]}>
                <View style={{ height: '100%', borderRadius: 99, backgroundColor: c.accent, width: `${(100 * (total - prevNeed)) / (nextCat.need - prevNeed)}%` }} />
              </View>
            </View>
          </View>
        ) : (
          <Text style={{ color: c.ink }}>全部貓貓都收集完了！你是散步大師 👑</Text>
        )}
      </Card>

      <Card>
        <Title>最近 7 天</Title>
        <View style={s.week}>
          {week.map(({ d, v }, i) => (
            <View key={i} style={s.weekCol}>
              <View style={{ width: '100%', height: Math.max(3, (70 * v) / max), borderRadius: 6, backgroundColor: v >= data.goal ? c.accent : c.ringBg }} />
              <Text style={{ fontSize: 11, color: c.sub, marginTop: 4 }}>{i === 6 ? '今天' : '日一二三四五六'[d.getDay()]}</Text>
            </View>
          ))}
        </View>
        <Text style={{ color: c.sub, fontSize: 13, marginTop: 10 }}>累積總步數：{fmt(total)} 步</Text>
      </Card>

      <Card>
        <Title>補登步數與設定</Title>
        <Text style={{ color: c.sub, fontSize: 13, marginBottom: 8 }}>沒帶手機散步時，可以從手錶或其他 App 看了步數再補登到今天。</Text>
        <View style={s.row}>
          <TextInput value={add} onChangeText={setAdd} keyboardType="number-pad" placeholder="補登今天的步數" placeholderTextColor={c.sub}
            style={[s.input, { color: c.ink, borderColor: c.line, backgroundColor: c.bg }]} />
          <Button kind="ghost" label="加上" onPress={() => {
            const n = /^\d+$/.test(add.trim()) ? Number(add.trim()) : 0;
            if (n > 0 && n < 100000) { st.addManual(n); setAdd(''); notify(`已補登 ${fmt(n)} 步`); }
          }} />
        </View>
        <View style={[s.row, { marginTop: 10 }]}>
          <TextInput value={goal} onChangeText={setGoal} keyboardType="number-pad" placeholder="每日目標"
            style={[s.input, { color: c.ink, borderColor: c.line, backgroundColor: c.bg }]} />
          <Button kind="ghost" label="設為目標" onPress={() => {
            const n = /^\d+$/.test(goal.trim()) ? Number(goal.trim()) : 0;
            if (n >= 500 && n <= 100000) { st.setGoal(n); notify(`每日目標改成 ${fmt(n)} 步`); }
          }} />
        </View>
      </Card>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  wrap: { padding: 16, paddingBottom: 32, maxWidth: 560, width: '100%', alignSelf: 'center' },
  h1: { fontSize: 24, fontWeight: '800', marginBottom: 16 },
  ringBox: { width: 220, height: 220 },
  ringCenter: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
  big: { fontSize: 46, fontWeight: '800', fontVariant: ['tabular-nums'] },
  status: { fontSize: 13, marginTop: 12, textAlign: 'center' },
  next: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  bar: { height: 10, borderRadius: 99, overflow: 'hidden', marginTop: 8 },
  week: { flexDirection: 'row', alignItems: 'flex-end', gap: 6, height: 92 },
  weekCol: { flex: 1, alignItems: 'center', justifyContent: 'flex-end', height: '100%' },
  row: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  input: { flex: 1, borderWidth: 1, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, fontSize: 16 },
});
