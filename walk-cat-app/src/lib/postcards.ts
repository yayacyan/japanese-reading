import { Directory, File, Paths } from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { Platform } from 'react-native';

const DIR = 'postcards';

/** 取得明信片照片要顯示的 uri（只存檔名，App 更新後 documents 路徑變了也找得到） */
export function photoUri(file: string): string {
  if (Platform.OS === 'web' || file.includes('://')) return file;
  return new File(Paths.document, DIR, file).uri;
}

/** 拍照或從相簿選。取消時回傳 null */
export async function pickPhoto(from: 'camera' | 'library'): Promise<string | null> {
  const opts: ImagePicker.ImagePickerOptions = {
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect: [4, 3],
    quality: 0.7,
    exif: false, // 不要帶出 GPS 等拍攝資訊
  };
  if (from === 'camera') {
    const p = await ImagePicker.requestCameraPermissionsAsync();
    if (!p.granted) throw new Error('需要相機權限才能拍照，可以到手機的「設定」打開。');
  }
  const r = from === 'camera' ? await ImagePicker.launchCameraAsync(opts) : await ImagePicker.launchImageLibraryAsync(opts);
  if (r.canceled || !r.assets?.length) return null;
  return r.assets[0].uri;
}

/** 把挑好的照片複製到 App 自己的資料夾，回傳檔名 */
export function storePhoto(uri: string, id: string): string {
  if (Platform.OS === 'web') return uri;
  const dir = new Directory(Paths.document, DIR);
  if (!dir.exists) dir.create({ intermediates: true });
  const name = id + '.jpg';
  new File(uri).copySync(new File(dir, name));
  return name;
}

export function deletePhoto(file: string) {
  if (Platform.OS === 'web' || file.includes('://')) return;
  try {
    const f = new File(Paths.document, DIR, file);
    if (f.exists) f.delete();
  } catch {
    // 檔案已經不在了
  }
}

/** 取得目前所在城市名稱（只取城市，不保留座標）。拿不到就回傳 undefined */
export async function currentCity(): Promise<string | undefined> {
  try {
    const p = await Location.requestForegroundPermissionsAsync();
    if (!p.granted) return undefined;
    const pos = (await Location.getLastKnownPositionAsync({ maxAge: 30 * 60 * 1000 }))
      ?? (await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }));
    const [a] = await Location.reverseGeocodeAsync({ latitude: pos.coords.latitude, longitude: pos.coords.longitude });
    return a?.city ?? a?.subregion ?? a?.region ?? undefined;
  } catch {
    return undefined;
  }
}

export const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
