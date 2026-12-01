import type { ImageSourcePropType } from 'react-native';

/**
 * 想用 AI 生成的圖取代內建 SVG 貓貓時：
 * 1. 把圖片放到 assets/cats/（例如 cat-01.png）
 * 2. 把下面對應那行的註解拿掉
 * 沒有設定的貓會繼續用 SVG。
 */
export const CAT_IMAGES: Partial<Record<number, ImageSourcePropType>> = {
  // 1: require('../../assets/cats/cat-01.png'),
  // 2: require('../../assets/cats/cat-02.png'),
  // 3: require('../../assets/cats/cat-03.png'),
  // 4: require('../../assets/cats/cat-04.png'),
  // 5: require('../../assets/cats/cat-05.png'),
  // 6: require('../../assets/cats/cat-06.png'),
  // 7: require('../../assets/cats/cat-07.png'),
  // 8: require('../../assets/cats/cat-08.png'),
  // 9: require('../../assets/cats/cat-09.png'),
  // 10: require('../../assets/cats/cat-10.png'),
  // 11: require('../../assets/cats/cat-11.png'),
  // 12: require('../../assets/cats/cat-12.png'),
};
