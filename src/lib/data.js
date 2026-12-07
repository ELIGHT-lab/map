export const floors = [
  { id: 1, name: '1F', image: '/floor1.png' },
  { id: 2, name: '2F', image: '/floor2.png' },
  { id: 3, name: '3F', image: '/floor3.png' },
  { id: 4, name: '4F', image: '/floor4.png' },
  { id: 5, name: '5F', image: '/floor5.png' }
];

// 판 크기: 평면도 비율에 맞춤
export const PLATE = { w: 18, d: 12.7 };

// rect 좌표를 잰 기준 이미지 크기 (비율만 같으면 실제 파일 크기와 달라도 돼요)
export const IMG = { w: 1024, h: 724 };

// ───── 색상 ─────
const BLUE = '#64b5f6', CYAN = '#4fc3f7', PINK = '#f06292', TEAL = '#4db6ac';
const ORANGE = '#ffb74d', RED = '#e57373', GREEN = '#81c784', PURPLE = '#ba68c8';
const BROWN = '#a1887f', GRAY = '#90a4ae';

// 층 번호 + [이름, rect, 색] 목록 → 매장 데이터로 변환 (id 자동 생성)
function make(floor, rows) {
  return rows.map(([name, rect, color], i) => ({
    id: `F${floor}-${String(i + 1).padStart(2, '0')}`,
    name,
    floor,
    rect, // [왼쪽, 위쪽, 가로, 세로]
    color
  }));
}

// ───── 여러 층이 같이 쓰는 구역 ─────
const leftWing = (lecture) => [
  ['연학실 1', [108, 470, 50, 130], TEAL],
  ['연학실 3', [160, 470, 105, 62], TEAL],
  ['연학실 2', [160, 540, 105, 58], TEAL],
  ['세미나실 1', [365, 470, 40, 35], GREEN],
  ['세미나실 2', [408, 470, 40, 35], GREEN],
  [lecture, [262, 553, 60, 45], BLUE],
  ['강의실 1', [323, 553, 40, 45], BLUE],
  ['고교연구실', [365, 553, 40, 45], PINK],
  ['강의실 2', [408, 553, 40, 45], BLUE],
  ['계단실 1', [305, 470, 30, 30], GRAY],
  ['화장실 1', [340, 470, 25, 30], GRAY],
  ['미디어스페이스', [280, 512, 85, 32], PURPLE]
];

const rightUpper12 = [
  ['강의실 1', [715, 228, 42, 48], BLUE],
  ['강의실 2', [852, 228, 45, 48], BLUE],
  ['과학실 1', [665, 288, 80, 50], CYAN],
  ['준비실', [746, 288, 22, 50], GRAY],
  ['과학실 2', [770, 288, 80, 50], CYAN],
  ['고교연구실', [852, 288, 46, 50], PINK],
  ['화장실 5', [658, 226, 52, 46], GRAY],
  ['계단실 6', [900, 228, 22, 48], GRAY]
];

const rightUpper34 = [
  ['강의실 4', [715, 228, 42, 48], BLUE],
  ['강의실 5', [852, 228, 45, 48], BLUE],
  ['강의실 1', [665, 288, 45, 50], BLUE],
  ['강의실 2', [712, 288, 45, 50], BLUE],
  ['과학연구실 1', [758, 288, 45, 50], CYAN],
  ['고교연구실 2', [805, 288, 45, 50], PINK],
  ['강의실 3', [852, 288, 45, 50], BLUE],
  ['세미나실', [898, 288, 22, 50], GREEN],
  ['화장실 5', [658, 226, 52, 46], GRAY],
  ['계단실 6', [900, 228, 22, 48], GRAY]
];

// a, b = 윗줄 강의실 번호
const rightLower = (a, b) => [
  [`강의실 ${a}`, [712, 470, 45, 48], BLUE],
  [`강의실 ${b}`, [852, 470, 45, 48], BLUE],
  ['강의실 1', [662, 525, 48, 47], BLUE],
  ['강의실 2', [712, 525, 45, 47], BLUE],
  ['고교연구실', [759, 525, 46, 47], PINK],
  ['강의실 3', [807, 525, 45, 47], BLUE],
  ['강의실 4', [852, 525, 46, 47], BLUE],
  ['화장실 6', [658, 470, 52, 50], GRAY],
  ['계단실 7', [900, 470, 22, 50], GRAY]
];

// ───── 1층 ─────
const main1 = [
  ['로비', [532, 95, 128, 90], ORANGE],
  ['홀 5', [495, 128, 33, 50], GRAY],
  ['계단실 4', [495, 98, 32, 30], GRAY],
  ['화장실 4', [625, 130, 28, 50], GRAY],
  ['편의점', [492, 225, 35, 45], RED],
  ['휴게실', [492, 278, 35, 38], GREEN],
  ['숙직실', [492, 342, 32, 32], BROWN],
  ['방통실 7', [545, 198, 30, 22], GRAY],
  ['동측실 1', [575, 222, 45, 42], PINK],
  ['동측실 2', [575, 300, 45, 48], PINK],
  ['동측실 3', [575, 350, 45, 38], PINK],
  ['화장실 3', [575, 395, 45, 35], GRAY],
  ['동측실 4', [575, 435, 45, 45], PINK],
  ['홍보라운지', [492, 430, 60, 35], PURPLE],
  ['중앙계단 1', [535, 405, 40, 75], GRAY]
];

const left1 = [
  ['무대', [100, 440, 65, 130], TEAL],
  ['강당', [165, 470, 105, 95], BLUE],
  ['스튜디오', [138, 570, 35, 28], RED],
  ['방송실', [172, 572, 35, 28], RED],
  ['홀 1', [262, 515, 25, 22], GRAY],
  ['미디어스페이스', [280, 512, 85, 32], PURPLE],
  ['계단실 1', [305, 470, 30, 30], GRAY],
  ['화장실 1', [340, 470, 25, 30], GRAY],
  ['좌측동 동측실', [362, 552, 50, 45], PINK]
];

// ───── 2층 ─────
const main2 = [
  ['대형 전시실', [535, 90, 225, 90], ORANGE],
  ['홀 5', [495, 128, 33, 50], GRAY],
  ['계단실 4', [495, 98, 32, 30], GRAY],
  ['전시 공간', [495, 195, 95, 70], PURPLE],
  ['전시실 1', [595, 180, 25, 35], ORANGE],
  ['전시실 2', [595, 258, 25, 32], ORANGE],
  ['교무센터', [575, 300, 45, 42], BLUE],
  ['교장실', [575, 345, 45, 40], PINK],
  ['화장실 3', [575, 395, 45, 35], GRAY],
  ['방송실', [575, 430, 45, 32], RED],
  ['인성교육실', [575, 462, 45, 28], GREEN],
  ['생활상담실', [575, 490, 45, 32], GREEN],
  ['중앙계단 2', [535, 340, 40, 95], GRAY],
  ['도서관 1', [492, 527, 128, 70], TEAL]
];

// ───── 3층 ─────
const main3 = [
  ['VIP 라운지', [535, 90, 130, 45], ORANGE],
  ['천장 마감 구역', [660, 118, 100, 70], GRAY],
  ['홀 5', [495, 128, 33, 50], GRAY],
  ['계단실 4', [495, 98, 32, 30], GRAY],
  ['직원 화장실', [540, 148, 70, 35], GRAY],
  ['대강의실', [575, 300, 45, 45], BLUE],
  ['소강의실', [575, 350, 45, 40], BLUE],
    ['화장실 3', [575, 395, 45, 35], GRAY],
  ['제2회의실 3', [575, 432, 45, 22], GREEN],
  ['제2회의실 2', [575, 458, 45, 22], GREEN],
  ['제2회의실 1', [575, 483, 45, 30], GREEN],
  ['중앙계단 3', [535, 285, 40, 85], GRAY],
  ['도서관 2', [492, 527, 128, 70], TEAL]
];

// ───── 4층 ─────
const main4 = [
  ['옥상 정원', [497, 88, 190, 95], GREEN],
  ['세미나실', [575, 300, 45, 42], GREEN],
  ['연산·처리실', [575, 345, 45, 42], CYAN],
  ['화장실 3', [575, 395, 45, 35], GRAY],
  ['대강의실', [575, 432, 45, 85], BLUE],
  ['도서관 3', [492, 527, 128, 70], TEAL]
];

// ───── 5층 ─────
const all5 = [
  ['환경교육실', [492, 265, 35, 28], GREEN],
  ['데크', [597, 262, 22, 35], BROWN],
  ['고시휴게실 1 (남)', [492, 310, 32, 28], GRAY],
  ['고시휴게실 1 (여)', [492, 340, 32, 28], GRAY],
  ['강의실 1', [575, 300, 45, 45], BLUE],
  ['강의실 2', [575, 348, 45, 40], BLUE],
  ['화장실 3', [575, 395, 45, 35], GRAY],
  ['고객연구실', [575, 432, 45, 38], PINK],
  ['연습실 1', [492, 428, 32, 19], RED],
  ['연습실 2', [492, 449, 32, 19], RED],
  ['연습실 3', [492, 470, 32, 19], RED],
  ['연습실 4', [492, 491, 32, 19], RED],
  ['미디어스페이스', [525, 470, 95, 38], PURPLE],
  ['음악실', [492, 510, 65, 85], ORANGE],
  ['미술실', [557, 510, 63, 85], ORANGE],
  ['옥상 (좌측동)', [100, 465, 350, 135], GREEN],
  ['옥상 (우측 상단동)', [655, 225, 265, 115], GREEN],
  ['옥상 (우측 하단동)', [655, 462, 265, 115], GREEN]
];

export const stores = [
  ...make(1, [...main1, ...left1, ...rightUpper12, ...rightLower(5, 6)]),
  ...make(2, [...main2, ...leftWing('대강의실'), ...rightUpper12, ...rightLower(5, 6)]),
  ...make(3, [...main3, ...leftWing('대강의실'), ...rightUpper34, ...rightLower(4, 5)]),
  ...make(4, [...main4, ...leftWing('멀티미디어실 1'), ...rightUpper34, ...rightLower(5, 6)]),
  ...make(5, all5)
];

// 픽셀 사각형 → 3D 좌표 변환
export function toWorld([left, top, width, height]) {
  return {
    x: ((left + width / 2) / IMG.w - 0.5) * PLATE.w,
    z: ((top + height / 2) / IMG.h - 0.5) * PLATE.d,
    w: (width / IMG.w) * PLATE.w,
    d: (height / IMG.h) * PLATE.d
  };
}
import traces from './rooms.json';

const PDF = { w: 1191, h: 842 };

// 범례에 쓰는 분류와 색
export const CATS = [
  { key: 'class', name: '강의실·사무실', hue: 215 },
  { key: 'lab', name: '실험·준비실', hue: 140 },
  { key: 'restroom', name: '화장실', hue: 265 },
  { key: 'vertical', name: '계단', hue: 38 },
  { key: 'hall', name: '홀', hue: 175 },
  { key: 'public', name: '공용·면학·락커·도서관', hue: 325 },
  { key: 'etc', name: '기타', hue: null }
];
export const catHsl = (cat, l = 52) => {
  const c = CATS.find((c) => c.key === cat);
  return !c || c.hue == null ? `hsl(215, 8%, ${l + 5}%)` : `hsl(${c.hue}, 65%, ${l}%)`;
};

export const isStairRoom = (r) => r.name.includes('계단') && r.area < 5000;

const polyArea = (p) => {
  let a = 0;
  for (let i = 0; i < p.length; i++) {
    const [x1, y1] = p[i], [x2, y2] = p[(i + 1) % p.length];
    a += x1 * y2 - x2 * y1;
  }
  return Math.abs(a) / 2;
};

export const rooms = traces.rooms.map((r) => {
  const pts = r.points.map(([x, y]) => [
    (x / PDF.w - 0.5) * PLATE.w,
    (y / PDF.h - 0.5) * PLATE.d
  ]);
  const [bx, by, bw, bh] = r.bbox;
  return {
    id: r.id,
    floor: r.floor,
    name: r.name.trim(),
    category: r.category,
    area: polyArea(r.points),
    pts, // 판 좌표 [x, z]
    center: [
      ((bx + bw / 2) / PDF.w - 0.5) * PLATE.w,
      ((by + bh / 2) / PDF.h - 0.5) * PLATE.d
    ],
    w: (bw / PDF.w) * PLATE.w,
    d: (bh / PDF.h) * PLATE.d
  };
});

export const roomsByFloor = {};
for (const r of rooms) (roomsByFloor[r.floor] ??= []).push(r);

const inPoly = (x, z, p) => {
  let c = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [xi, zi] = p[i], [xj, zj] = p[j];
    if (zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) c = !c;
  }
  return c;
};

// 길찾기 노드(PDF 좌표) → 3D 방. 이름이 같은 방 > 안에 포함된 방 > 가까운 방 순서
export function roomForNode(n) {
  const x = (n.x / PDF.w - 0.5) * PLATE.w;
  const z = (n.y / PDF.h - 0.5) * PLATE.d;
  const cand = (roomsByFloor[n.floor] ?? []).filter((r) =>
    n.type === 'stair' ? isStairRoom(r) : !isStairRoom(r)
  );
  const dist = (r) => Math.hypot(r.center[0] - x, r.center[1] - z);
  const same = cand.filter((r) => r.name === n.name);
  if (same.length) return same.sort((a, b) => dist(a) - dist(b))[0];
  const inside = cand.filter((r) => inPoly(x, z, r.pts)).sort((a, b) => a.area - b.area)[0];
  if (inside) return inside;
  let best = null, bd = 0.9;
  for (const r of cand) {
    const d = dist(r);
    if (d < bd) { bd = d; best = r; }
  }
  return best;
}