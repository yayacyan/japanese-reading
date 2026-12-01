// 貓貓資料。need = 解鎖需要的「累積總步數」
export type Cat = {
  id: number;
  name: string;
  need: number;
  desc: string;
  fur: string;
  dark: string;
  eye: string;
  innerEar?: string;
  pattern?: 'tabby' | 'tux' | 'calico' | 'point' | 'spots' | 'belly' | 'stars';
  acc?: 'bowtie' | 'scarf' | 'crown';
};

export const CATS: Cat[] = [
  { id: 1, name: '小麻糬', need: 1000, desc: '軟綿綿的白貓，最喜歡曬太陽。', fur: '#fbf7f2', dark: '#e9dfd4', eye: '#6fb7e8' },
  { id: 2, name: '橘子', need: 3000, desc: '愛吃的橘虎斑，散步完要吃點心。', fur: '#f6a54a', dark: '#d97a22', eye: '#7cb342', pattern: 'tabby' },
  { id: 3, name: '黑豆', need: 6000, desc: '神秘的黑貓，晚上散步時會出現。', fur: '#2e2a2b', dark: '#1b1819', eye: '#f2c84b', innerEar: '#7a5a60' },
  { id: 4, name: '西裝先生', need: 10000, desc: '穿著燕尾服的紳士，萬步達成賀喜！', fur: '#2f2b2c', dark: '#1b1819', eye: '#9ccc65', pattern: 'tux', acc: 'bowtie' },
  { id: 5, name: '阿虎', need: 15000, desc: '鯖魚虎斑，覺得自己是一隻老虎。', fur: '#b39a7c', dark: '#5e4a3a', eye: '#c5a020', pattern: 'tabby' },
  { id: 6, name: '三花', need: 25000, desc: '有三種顏色的幸運貓，帶來好運。', fur: '#fbf7f2', dark: '#e9dfd4', eye: '#d4a017', pattern: 'calico' },
  { id: 7, name: '奶茶', need: 35000, desc: '暹羅貓，臉和腳像沾了巧克力。', fur: '#f3e6d3', dark: '#5b4234', eye: '#4aa3e0', pattern: 'point' },
  { id: 8, name: '灰灰', need: 50000, desc: '優雅的藍灰貓，五萬步的好朋友。', fur: '#8e9aa6', dark: '#6c7884', eye: '#58c27d' },
  { id: 9, name: '芝麻', need: 70000, desc: '白底黑點點，像一顆芝麻湯圓。', fur: '#fbf7f2', dark: '#e9dfd4', eye: '#e0a030', pattern: 'spots' },
  { id: 10, name: '布丁', need: 100000, desc: '奶油色的貓，圍著溫暖的圍巾。十萬步！', fur: '#f4d9a6', dark: '#dcb578', eye: '#a0703a', pattern: 'belly', acc: 'scarf' },
  { id: 11, name: '星空', need: 150000, desc: '身上有星星的夜空貓，只在走很遠的人面前現身。', fur: '#3c4a8a', dark: '#2a3466', eye: '#ffe27a', pattern: 'stars' },
  { id: 12, name: '貓咪國王', need: 200000, desc: '散步王國的國王，恭喜你走完二十萬步！', fur: '#f6a54a', dark: '#d97a22', eye: '#4aa3e0', pattern: 'tabby', acc: 'crown' },
];

export function catById(id: number): Cat | undefined {
  return CATS.find((c) => c.id === id);
}

/* ---------- 把貓畫成 SVG 字串 ---------- */
const cache = new Map<string, string>();

export function catSvg(c: Cat, silhouette = false, silhouetteColor = '#d9cbbf'): string {
  const key = c.id + (silhouette ? 's' + silhouetteColor : '');
  const hit = cache.get(key);
  if (hit) return hit;
  const svg = silhouette ? drawSilhouette(c, silhouetteColor) : drawCat(c);
  cache.set(key, svg);
  return svg;
}

const BODY = '<ellipse cx="100" cy="145" rx="50" ry="45"/><path d="M62 70 L55 24 L92 50 Z M138 70 L145 24 L108 50 Z"/><ellipse cx="100" cy="88" rx="52" ry="42"/>';
const TAIL = 'M145 165 C185 160 182 115 165 105';
const CROWN = 'M72 50 L76 22 L88 38 L100 16 L112 38 L124 22 L128 50 Z';

function drawSilhouette(c: Cat, col: string): string {
  let s = '<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">';
  s += `<path d="${TAIL}" fill="none" stroke="${col}" stroke-width="18" stroke-linecap="round"/>`;
  s += `<g fill="${col}">${BODY}<ellipse cx="84" cy="186" rx="14" ry="10"/><ellipse cx="116" cy="186" rx="14" ry="10"/></g>`;
  if (c.acc === 'crown') s += `<path d="${CROWN}" fill="${col}"/>`;
  return s + '</svg>';
}

function drawCat(c: Cat): string {
  const p = 'c' + c.id;
  const { fur, dark } = c;
  const white = '#fffdf9';
  const inner = c.innerEar || '#f7b8c2';
  const ol = lum(fur) > 0.85 ? '#cdbcae' : dark; // 輪廓線
  let s = '<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">';
  s += `<defs><clipPath id="${p}b">${BODY}</clipPath></defs>`;
  // 尾巴（先畫輪廓再畫毛色）
  s += `<path d="${TAIL}" fill="none" stroke="${ol}" stroke-width="21" stroke-linecap="round"/>`;
  s += `<g fill="${ol}" stroke="${ol}" stroke-width="5" stroke-linejoin="round">${BODY}</g>`;
  s += `<path d="${TAIL}" fill="none" stroke="${c.pattern === 'point' ? dark : fur}" stroke-width="16" stroke-linecap="round"/>`;
  if (c.pattern === 'tabby') s += `<path d="M176 128 l-14 2 M174 145 l-14 -2" stroke="${dark}" stroke-width="5" stroke-linecap="round"/>`;
  // 身體、耳朵、頭（花紋裁在身體形狀裡）
  s += `<g clip-path="url(#${p}b)"><rect x="0" y="0" width="200" height="200" fill="${fur}"/>`;
  if (c.pattern === 'tabby') {
    s += `<g stroke="${dark}" stroke-width="6" stroke-linecap="round" fill="none">` +
      '<path d="M100 50 v16 M88 52 l3 13 M112 52 l-3 13"/>' +
      '<path d="M50 130 q12 4 18 0 M48 150 q12 4 20 0 M150 130 q-12 4 -18 0 M152 150 q-12 4 -20 0"/>' +
      '<path d="M50 88 l12 2 M150 88 l-12 2"/></g>';
  }
  if (c.pattern === 'tux' || c.pattern === 'belly') {
    s += `<ellipse cx="100" cy="155" rx="28" ry="40" fill="${white}"/>`;
    if (c.pattern === 'tux') s += `<path d="M100 82 C80 92 74 118 100 124 C126 118 120 92 100 82 Z" fill="${white}"/>`;
  }
  if (c.pattern === 'calico') {
    s += '<path d="M40 40 C70 30 95 55 92 80 C80 95 50 90 40 75 Z" fill="#f29a3d"/>' +
      '<path d="M160 38 C130 40 112 60 120 76 C135 86 158 78 165 64 Z" fill="#3a3233"/>' +
      '<path d="M140 125 C160 115 175 140 160 160 C140 165 128 145 140 125 Z" fill="#f29a3d"/>' +
      '<path d="M45 150 C60 140 75 160 62 178 C48 182 38 165 45 150 Z" fill="#3a3233"/>';
  }
  if (c.pattern === 'point') {
    s += `<ellipse cx="100" cy="102" rx="26" ry="20" fill="${dark}" opacity="0.85"/>` +
      `<path d="M62 70 L55 24 L92 50 Z M138 70 L145 24 L108 50 Z" fill="${dark}"/>`;
  }
  if (c.pattern === 'spots') {
    s += '<g fill="#2f2b2c"><circle cx="72" cy="62" r="9"/><circle cx="134" cy="72" r="6"/><circle cx="60" cy="140" r="10"/><circle cx="140" cy="150" r="8"/><circle cx="118" cy="172" r="5"/><circle cx="78" cy="170" r="6"/></g>';
  }
  if (c.pattern === 'stars') {
    s += '<g fill="#ffe27a">' + star(70, 60, 5) + star(140, 150, 6) + star(60, 150, 4) + star(128, 60, 3.5) + star(100, 175, 4) + '</g>' +
      '<g fill="#ffffff" opacity="0.7"><circle cx="85" cy="135" r="1.8"/><circle cx="120" cy="125" r="1.5"/><circle cx="150" cy="95" r="1.5"/><circle cx="50" cy="100" r="1.5"/></g>';
  }
  s += '</g>';
  s += `<path d="M65 62 L61 34 L84 52 Z M135 62 L139 34 L116 52 Z" fill="${inner}"/>`;
  if (c.pattern === 'tux') s += `<ellipse cx="100" cy="108" rx="20" ry="13" fill="${white}"/>`;
  s += eye(78, 90, c.eye) + eye(122, 90, c.eye);
  s += '<ellipse cx="66" cy="106" rx="8" ry="5" fill="#ff8fa3" opacity="0.35"/><ellipse cx="134" cy="106" rx="8" ry="5" fill="#ff8fa3" opacity="0.35"/>';
  const line = lum(fur) < 0.25 && c.pattern !== 'tux' ? '#e8d8cc' : '#5a3f36';
  s += '<path d="M95 101 h10 l-5 6 Z" fill="#f08a9b"/>';
  s += `<path d="M100 107 q-5 7 -10 2 M100 107 q5 7 10 2" fill="none" stroke="${line}" stroke-width="2.2" stroke-linecap="round"/>`;
  s += `<g stroke="${line}" stroke-width="1.6" stroke-linecap="round" opacity="0.55"><path d="M70 104 l-24 -4 M70 109 l-24 3 M130 104 l24 -4 M130 109 l24 3"/></g>`;
  const paw = c.pattern === 'tux' ? white : c.pattern === 'point' ? dark : fur;
  const pawLine = lum(fur) < 0.25 ? '#000000' : ol;
  s += `<ellipse cx="84" cy="186" rx="13" ry="9" fill="${paw}" stroke="${pawLine}" stroke-width="2"/>`;
  s += `<ellipse cx="116" cy="186" rx="13" ry="9" fill="${paw}" stroke="${pawLine}" stroke-width="2"/>`;
  if (c.acc === 'bowtie') s += '<path d="M100 128 L82 119 L82 137 Z M100 128 L118 119 L118 137 Z" fill="#e04b5a"/><circle cx="100" cy="128" r="5" fill="#b83242"/>';
  if (c.acc === 'scarf') s += '<path d="M58 122 Q100 140 142 122 L144 134 Q100 152 56 134 Z" fill="#e2574c"/><path d="M122 136 l6 30 l12 -3 l-6 -30 Z" fill="#e2574c"/>';
  if (c.acc === 'crown') s += `<path d="${CROWN}" fill="#ffcc33" stroke="#d99a00" stroke-width="2" stroke-linejoin="round"/><circle cx="100" cy="40" r="4" fill="#e04b5a"/><circle cx="84" cy="44" r="3" fill="#4aa3e0"/><circle cx="116" cy="44" r="3" fill="#4aa3e0"/>`;
  return s + '</svg>';
}

function eye(x: number, y: number, col: string) {
  return `<ellipse cx="${x}" cy="${y}" rx="8" ry="10" fill="${col}"/>` +
    `<ellipse cx="${x}" cy="${y + 1}" rx="4.5" ry="7.5" fill="#1d1717"/>` +
    `<circle cx="${x + 2.5}" cy="${y - 4}" r="2.6" fill="#ffffff"/>`;
}

function star(x: number, y: number, r: number) {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const a = (Math.PI / 5) * i - Math.PI / 2;
    const rr = i % 2 ? r * 0.45 : r;
    pts.push((x + rr * Math.cos(a)).toFixed(1) + ',' + (y + rr * Math.sin(a)).toFixed(1));
  }
  return `<polygon points="${pts.join(' ')}"/>`;
}

function lum(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
}
