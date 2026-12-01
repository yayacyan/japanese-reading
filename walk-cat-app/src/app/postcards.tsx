import { useEffect, useState } from 'react';
import { Alert, Modal, Platform, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CatImage } from '../components/CatImage';
import { PostcardView } from '../components/PostcardView';
import { Button, Card } from '../components/ui';
import { CATS } from '../lib/cats';
import { currentCity, deletePhoto, newId, pickPhoto, storePhoto } from '../lib/postcards';
import { useStore, type Postcard } from '../lib/store';
import { useColors } from '../lib/theme';

function confirmAsync(msg: string): Promise<boolean> {
  if (Platform.OS === 'web') return Promise.resolve(!!globalThis.confirm?.(msg));
  return new Promise((ok) => Alert.alert(msg, undefined, [
    { text: '取消', style: 'cancel', onPress: () => ok(false) },
    { text: '刪除', style: 'destructive', onPress: () => ok(true) },
  ]));
}
function notify(msg: string) {
  if (Platform.OS === 'web') globalThis.alert?.(msg);
  else Alert.alert(msg);
}

export default function Postcards() {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const { data } = useStore();
  const width = Math.min(useWindowDimensions().width, 560) - 32;
  const [draftPhoto, setDraftPhoto] = useState<string | null>(null);
  const [viewing, setViewing] = useState<Postcard | null>(null);

  async function start(from: 'camera' | 'library') {
    try {
      const uri = await pickPhoto(from);
      if (uri) setDraftPhoto(uri);
    } catch (e) {
      notify(e instanceof Error ? e.message : '沒辦法開啟相機或相簿');
    }
  }

  const half = (width - 12) / 2;
  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={[s.wrap, { paddingTop: insets.top + 12 }]}>
        <Text style={[s.h1, { color: c.ink }]}>明信片 <Text style={{ fontSize: 16, color: c.sub }}>{data.postcards.length} 張</Text></Text>

        <Card>
          <Text style={{ color: c.sub, fontSize: 14, marginBottom: 12 }}>把散步時看到的風景做成明信片，蓋上貓貓郵戳收藏起來。</Text>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            {Platform.OS !== 'web' && <View style={{ flex: 1 }}><Button label="📷 拍一張" onPress={() => start('camera')} /></View>}
            <View style={{ flex: 1 }}><Button kind={Platform.OS === 'web' ? 'primary' : 'ghost'} label="🖼 從相簿選" onPress={() => start('library')} /></View>
          </View>
        </Card>

        {data.postcards.length === 0 ? (
          <Text style={{ color: c.sub, textAlign: 'center', marginTop: 24 }}>還沒有明信片。下次散步時拍一張吧！</Text>
        ) : (
          <View style={s.grid}>
            {data.postcards.map((p) => (
              <Pressable key={p.id} onPress={() => setViewing(p)} style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}>
                <PostcardView p={p} width={half} />
              </Pressable>
            ))}
          </View>
        )}
      </ScrollView>

      <Compose photo={draftPhoto} onDone={() => setDraftPhoto(null)} width={width} />
      <Viewer p={viewing} onClose={() => setViewing(null)} width={width} />
    </View>
  );
}

/** 做明信片：寫一句話、選郵戳貓、要不要標城市 */
function Compose({ photo, onDone, width }: { photo: string | null; onDone: () => void; width: number }) {
  const c = useColors();
  const { data, today, total, addPostcard, setRecordCity } = useStore();
  const unlocked = CATS.filter((x) => total >= x.need);
  const [note, setNote] = useState('');
  const [catId, setCatId] = useState<number | undefined>();
  const [city, setCity] = useState<string | undefined>();
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!photo) return;
    setNote('');
    setCity(undefined);
    setCatId(unlocked.length ? unlocked[Math.floor(Math.random() * unlocked.length)].id : undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [photo]);

  useEffect(() => {
    if (!photo || !data.recordCity || Platform.OS === 'web') return;
    let alive = true;
    currentCity().then((x) => { if (alive) setCity(x); });
    return () => { alive = false; };
  }, [photo, data.recordCity]);

  if (!photo) return null;
  const draft: Postcard = {
    id: 'draft', file: photo, createdAt: new Date().toISOString(), steps: today,
    city: data.recordCity ? city : undefined, catId, note: note.trim() || undefined,
  };

  function save() {
    if (!photo) return;
    setSaving(true);
    try {
      const id = newId();
      addPostcard({ ...draft, id, file: storePhoto(photo, id) });
      onDone();
    } catch {
      notify('存檔失敗，請再試一次');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal visible animationType="slide" onRequestClose={onDone}>
      <ScrollView style={{ backgroundColor: c.bg }} contentContainerStyle={[s.wrap, { paddingTop: 48 }]} keyboardShouldPersistTaps="handled">
        <Text style={[s.h1, { color: c.ink }]}>做一張明信片</Text>
        <View style={{ alignItems: 'center', marginBottom: 20 }}>
          <PostcardView p={draft} width={width} photo={photo} />
        </View>

        <Card>
          <Text style={[s.label, { color: c.ink }]}>寫一句話（可以不寫）</Text>
          <TextInput value={note} onChangeText={setNote} maxLength={30} placeholder="例如：河堤的夕陽好漂亮" placeholderTextColor={c.sub}
            style={[s.input, { color: c.ink, borderColor: c.line, backgroundColor: c.bg }]} />

          <Text style={[s.label, { color: c.ink, marginTop: 16 }]}>郵戳貓貓</Text>
          {unlocked.length ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
              {unlocked.map((cat) => (
                <Pressable key={cat.id} onPress={() => setCatId(cat.id)} accessibilityLabel={cat.name}
                  style={[s.stampPick, { borderColor: catId === cat.id ? c.accent : c.line, backgroundColor: c.bg }]}>
                  <CatImage cat={cat} size={52} />
                </Pressable>
              ))}
            </ScrollView>
          ) : (
            <Text style={{ color: c.sub, fontSize: 13 }}>解鎖第一隻貓貓後，就能幫明信片蓋上貓貓郵戳。</Text>
          )}

          {Platform.OS !== 'web' && (
            <View style={s.switchRow}>
              <View style={{ flex: 1 }}>
                <Text style={[s.label, { color: c.ink, marginBottom: 0 }]}>標上城市名稱</Text>
                <Text style={{ color: c.sub, fontSize: 12 }}>{data.recordCity ? (city ? `📍${city}` : '定位中…') : '只會記城市，不會記精確位置'}</Text>
              </View>
              <Switch value={data.recordCity} onValueChange={setRecordCity} trackColor={{ true: c.accent, false: c.line }} />
            </View>
          )}
        </Card>

        <View style={{ flexDirection: 'row', gap: 10 }}>
          <View style={{ flex: 1 }}><Button kind="ghost" label="取消" onPress={onDone} /></View>
          <View style={{ flex: 1 }}><Button label="收進明信片冊" onPress={save} disabled={saving} /></View>
        </View>
      </ScrollView>
    </Modal>
  );
}

function Viewer({ p, onClose, width }: { p: Postcard | null; onClose: () => void; width: number }) {
  const { removePostcard } = useStore();
  return (
    <Modal visible={!!p} transparent animationType="fade" onRequestClose={onClose}>
      <View style={s.backdrop}>
        {p && <PostcardView p={p} width={width} />}
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 20, width }}>
          <View style={{ flex: 1 }}><Button kind="danger" label="刪除" onPress={async () => {
            if (!p || !(await confirmAsync('要刪除這張明信片嗎？'))) return;
            deletePhoto(p.file);
            removePostcard(p.id);
            onClose();
          }} /></View>
          <View style={{ flex: 1 }}><Button label="關閉" onPress={onClose} /></View>
        </View>
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  wrap: { padding: 16, paddingBottom: 40, maxWidth: 560, width: '100%', alignSelf: 'center' },
  h1: { fontSize: 24, fontWeight: '800', marginBottom: 16 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  label: { fontSize: 15, fontWeight: '700', marginBottom: 8 },
  input: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, fontSize: 16 },
  stampPick: { borderWidth: 2, borderRadius: 14, padding: 4 },
  switchRow: { flexDirection: 'row', alignItems: 'center', marginTop: 16, gap: 12 },
  backdrop: { flex: 1, backgroundColor: 'rgba(30,20,15,0.85)', alignItems: 'center', justifyContent: 'center', padding: 16 },
});
