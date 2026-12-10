import type { WeddingConfig } from '../types';
import { buildView, documentHtml, HEART_PATH, img, photoQueue, rsvpHtml, svgUrl, waxSeal } from './shared';
import type { InviteView } from './shared';

/**
 * Mẫu Mẫu Đơn Đỏ, dựng lại 1:1 theo mẫu "Mẫu đơn đỏ" của motdoi.com.vn (đo ở khổ 375px, cao 5750px):
 * giấy kem #fff7eb vân xoắn, đỏ đô #511419, hoa mẫu đơn đỏ và hồng kem, bóng lâu đài mờ phía sau.
 * Bìa: nền đỏ đô đậm dần, tim đỏ / vàng / kem rơi, thẻ giấy kem có hai nhành mẫu đơn ở hai góc, dấu tim đỏ nhịp đập,
 * tên đôi, ngày, "Thân mời Quý vị & Gia đình", nút "Mở thiệp" có vệt sáng; bấm mở thì dấu vỡ, thẻ thu nhỏ, bìa mờ đi.
 * Trang: phong bì đỏ đô mở có ảnh polaroid nổi, nhành mẫu đơn và dấu sáp vàng; tên đôi với "&" lớn mờ;
 * thẻ đỏ đô "Thông tin lễ cưới" (hai họ, tên đôi, nút Nhà gái / Nhà trai đổi lễ, thân mời, lễ và tiệc kèm ngày âm,
 * "Chỉ đường", nút "Xác nhận tham dự" mở biểu mẫu); Dress code; Album ảnh xoay vòng 3D có chấm; thẻ "Lịch trình
 * ngày cưới" (lịch tháng, "Thêm vào lịch", các mốc giờ có hình minh hoạ); Sổ lưu bút; Hộp quà mừng hai bao lì xì
 * "Nhấn để mở"; "Thank you".
 * Font: Viaoda Libre, The Nautigal, Lora, Cormorant Garamond giữ đúng bản gốc; Baskerville → Crimson Text,
 * Times New Roman → Tinos. Phong bì, hoa, lâu đài, bao lì xì và hình minh hoạ lịch trình tự vẽ bằng SVG.
 */
export const MAU_DON_DO_ID = 'mau-don-do';

/** Ba font sang trọng có dấu tiếng Việt: Prata (tên, tiêu đề, số), Imperial Script (chữ viết tay), Cormorant Garamond (chữ thân). */
const FONTS = 'family=Prata&family=Imperial+Script&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500';

const M = '#511419';
const C = '#ece4d8';
const X = "xmlns='http://www.w3.org/2000/svg'";
/** Mặt nạ trái tim cho khung ảnh bìa, co giãn theo khung. */
const HEART_MASK = svgUrl(`<svg ${X} viewBox='0 0 100 90' preserveAspectRatio='none'><path d='M50 89C21 67 1 50 1 27C1 12 12 1 26 1C37 1 45 7 50 15C55 7 63 1 74 1C88 1 99 12 99 27C99 50 79 67 50 89Z'/></svg>`);

/** Vân xoắn chìm trên giấy kem. */
const SWIRL = svgUrl(`<svg ${X} width='240' height='240' fill='none' stroke='#b0906a' stroke-opacity='.07' stroke-width='1.1' stroke-linecap='round'><path d='M-10 60C30 20 80 30 90 70S60 130 30 110 20 60 60 55M120 -10C150 30 200 30 220 0M130 240C140 190 190 170 230 190S250 250 210 250M240 110C200 120 170 150 175 185S215 215 220 180'/><path d='M60 170C90 150 120 170 115 200S80 235 60 215 70 180 90 185M150 90C170 70 200 80 200 105S175 135 160 120' stroke-opacity='.05'/></svg>`);
/** Thớ giấy mịn phủ lên thẻ đỏ đô. */
const GRAIN = svgUrl(`<svg ${X} width='200' height='200'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' seed='7'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 .95  0 0 0 0 .9  0 0 0 .06 0'/></filter><rect width='200' height='200' filter='url(#n)'/></svg>`);
/** Hoa tim nhỏ ngăn giữa hai lễ. */
const ORN = svgUrl(`<svg ${X} viewBox='0 0 40 16'><path d='M20 14C17 11 13 9 13 6A3.3 3.3 0 0 1 20 5A3.3 3.3 0 0 1 27 6C27 9 23 11 20 14Z' fill='${C}'/><path d='M12 8C8 8 6 5 3 6M28 8C32 8 34 5 37 6' fill='none' stroke='${C}' stroke-width='.9' stroke-linecap='round'/></svg>`);

const svg = (vb: string, inner: string) => `<svg viewBox="${vb}" aria-hidden="true" focusable="false">${inner}</svg>`;

/** Bông mẫu đơn nhiều lớp cánh. */
function bloom(x: number, y: number, r: number, tone: 'red' | 'cream' | 'white'): string {
  const P = {
    red: ['#5e0f18', '#7d1a24', '#9a2a32', '#b8454a', '#d8a24a'],
    cream: ['#c9ae86', '#e8d7b8', '#f2e6cf', '#f8efdc', '#c99a4a'],
    white: ['#d9cdb8', '#f4ede0', '#fbf7ef', '#fffaf2', '#d8b25a'],
  }[tone];
  const f = (n: number) => n.toFixed(1);
  const ring = (n: number, d: number, rx: number, ry: number, fill: string, rot: number) =>
    Array.from({ length: n }, (_, i) => `<ellipse cy="${f(-d)}" rx="${f(rx)}" ry="${f(ry)}" transform="rotate(${(rot + (i * 360) / n).toFixed(0)})" fill="${fill}" stroke="${P[0]}" stroke-opacity=".45" stroke-width=".5"/>`).join('');
  if (tone === 'white') return `<g transform="translate(${x} ${y})">${ring(5, r * 0.5, r * 0.45, r * 0.5, P[1], 0)}<circle r="${f(r * 0.22)}" fill="${P[4]}"/></g>`;
  return `<g transform="translate(${x} ${y})"><circle r="${f(r * 0.95)}" fill="${P[0]}"/>${ring(8, r * 0.5, r * 0.5, r * 0.46, P[1], 0)}${ring(7, r * 0.3, r * 0.4, r * 0.34, P[2], 24)}${ring(5, r * 0.14, r * 0.3, r * 0.24, P[3], 50)}<path d="M${f(-r * 0.2)} 0C${f(-r * 0.1)} ${f(-r * 0.25)} ${f(r * 0.2)} ${f(-r * 0.2)} ${f(r * 0.18)} ${f(r * 0.05)}" fill="none" stroke="${P[0]}" stroke-width=".7" opacity=".6"/>${tone === 'cream' ? `<circle r="${f(r * 0.1)}" fill="${P[4]}" opacity=".7"/>` : ''}</g>`;
}
/** Lá xanh xám có gân. */
const leaf = (x: number, y: number, rot: number, s: number, c = '#8d8f5e') =>
  `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><path d="M0 0C5-7 5-18 0-26C-5-18-5-7 0 0Z" fill="${c}"/><path d="M0-1V-23" stroke="#e8e2c8" stroke-opacity=".5" stroke-width=".6"/></g>`;
/** Cành quả mọng đỏ sẫm. */
const berries = (x: number, y: number, rot: number) =>
  `<g transform="translate(${x} ${y}) rotate(${rot})"><path d="M0 0C-1-14 2-28 0-44M0-18L-7-28M0-30L6-38" fill="none" stroke="#6b4a30" stroke-width=".9"/>${[[0, -44], [-7, -28], [6, -38], [-2, -36], [3, -24], [-4, -42], [5, -46]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="2" fill="#6e1220"/>`).join('')}</g>`;

/** Nhành mẫu đơn dài (khung 110×260). */
const SPRIG = svg(
  '0 0 110 260',
  `<path d="M60 258C56 210 48 160 52 100S58 40 54 12" fill="none" stroke="#6b5a3a" stroke-width="1.6"/>${berries(54, 70, -8)}${berries(70, 96, 22)}${leaf(44, 110, -50, 1)}${leaf(64, 92, 40, 0.9, '#a3a271')}${leaf(52, 200, -70, 1.1)}${leaf(60, 220, 60, 1, '#a3a271')}${leaf(38, 150, -100, 0.8)}${leaf(86, 150, 80, 0.9)}${bloom(38, 140, 30, 'red')}${bloom(78, 124, 21, 'cream')}${bloom(60, 184, 29, 'red')}${bloom(24, 172, 8, 'white')}${bloom(86, 164, 7, 'white')}${bloom(70, 100, 5, 'white')}`
);
/** Nhành mẫu đơn ngắn cho góc thẻ (khung 115×156). */
const CORNER = svg(
  '0 0 115 156',
  `<path d="M100 150C80 120 60 90 40 40S30 10 28 4" fill="none" stroke="#6b5a3a" stroke-width="1.4"/>${berries(34, 40, -10)}${berries(48, 56, 25)}${leaf(54, 64, 40, 0.9)}${leaf(40, 74, -60, 0.8, '#a3a271')}${leaf(80, 116, 50, 0.9)}${bloom(48, 92, 18, 'red')}${bloom(70, 76, 11, 'cream')}${bloom(62, 124, 16, 'red')}${bloom(34, 116, 6, 'white')}`
);

/** Lâu đài cổ điển vẽ mờ, khung 640×490 (toà nhà nằm nửa dưới). */
const CASTLE = svg(
  '0 0 640 490',
  `<g fill="#6a4a2c">
<path d="M0 476H640V490H0ZM40 462H600V476H40ZM60 450H580V462H60Z"/>
<path d="M20 300H620" stroke="#6a4a2c" stroke-width="2"/>
<rect x="210" y="250" width="220" height="200" fill-opacity=".18"/>
<path d="M200 250L320 196L440 250Z" fill-opacity=".5"/>
<path d="M14 292H626V300H14ZM200 242H440V250H200Z"/>
${Array.from({ length: 30 }, (_, i) => `<rect x="${22 + i * 20.4}" y="284" width="4" height="8"/>`).join('')}
${[226, 256, 384, 414].map((x) => `<rect x="${x}" y="258" width="10" height="192" fill-opacity=".7"/>`).join('')}
<path d="M285 450V350A35 35 0 0 1 355 350V450Z" fill-opacity=".55"/>
${[50, 120, 470, 540].map((x) => `<path d="M${x} 440V372A25 25 0 0 1 ${x + 50} 372V440Z" fill-opacity=".45"/><rect x="${x + 6}" y="320" width="38" height="28" fill-opacity=".35"/>`).join('')}
${[36, 106, 176, 456, 526, 596].map((x) => `<rect x="${x}" y="300" width="7" height="150" fill-opacity=".6"/>`).join('')}
<circle cx="320" cy="226" r="10" fill-opacity=".5"/>
${[20, 200, 432, 612].map((x) => `<path d="M${x} 284h8v-14a4 4 0 0 0-8 0Z"/>`).join('')}
</g>`
);

/** Phong bì đỏ đô mở: thân sau có viền ren, túi trước. */
const ENV_BACK = svg(
  '0 0 248 287',
  `<defs><linearGradient id="mddEb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5b1119"/><stop offset="1" stop-color="#3f0a10"/></linearGradient></defs><path d="M2 110L94 26Q124 4 154 26L246 110V283Q246 287 242 287H6Q2 287 2 283Z" fill="url(#mddEb)"/><path d="M10 110L96 34Q124 14 152 34L238 110" fill="none" stroke="#7a2a30" stroke-width="3" stroke-dasharray="2 3"/><path d="M16 110L98 42Q124 22 150 42L232 110" fill="none" stroke="#6a1c24" stroke-width="1"/>`
);
const ENV_FRONT = svg(
  '0 0 248 164',
  `<defs><linearGradient id="mddEf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6a1620"/><stop offset="1" stop-color="#4a0c13"/></linearGradient></defs><path d="M2 4L124 82L246 4V160Q246 164 242 164H6Q2 164 2 160Z" fill="url(#mddEf)"/><path d="M2 164L124 88L246 164Z" fill="#5a1119"/><path d="M4 162L122 90M244 162L126 90" stroke="#7d2a32" stroke-width="1"/><path d="M2 4L124 82L246 4" fill="none" stroke="#7a2730" stroke-width="1.2"/>`
);
const GOLD_SEAL = waxSeal('#c89a42', '#8a5f1c', '#f2d38a', `<path transform="translate(-8 -8.6) scale(.68)" d="${HEART_PATH}" fill="none" stroke="#7a5318" stroke-width="2"/>`, 'mdd-gs');

/** Bao lì xì đỏ đô có hoa hồng kem (khung 130×250). */
const ENVELOPE = svg(
  '0 0 130 250',
  `<defs><linearGradient id="mddLx" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7a1824"/><stop offset="1" stop-color="#55101a"/></linearGradient></defs><rect width="130" height="250" rx="8" fill="url(#mddLx)"/><path d="M0 10Q0 0 10 0H120Q130 0 130 10V44L72 94Q65 100 58 94L0 44Z" fill="#6b1420"/><path d="M0 44L58 94Q65 100 72 94L130 44" fill="none" stroke="#45080f" stroke-opacity=".6" stroke-width="1.2"/>${bloom(65, 62, 5, 'white')}<path d="M52 60C56 58 58 60 60 62M78 60C74 58 72 60 70 62" fill="none" stroke="#c9a356" stroke-width=".8"/><g transform="translate(-8 40)">${leaf(40, 170, -40, 0.8, '#8a8a58')}${leaf(66, 178, 60, 0.8, '#8a8a58')}${leaf(30, 150, -80, 0.6, '#8a8a58')}<path d="M24 120C30 140 40 156 52 168" fill="none" stroke="#7a6a40" stroke-width=".8"/>${bloom(34, 150, 16, 'red')}${bloom(54, 166, 22, 'cream')}</g>`
);

/** Hình minh hoạ cho từng mốc lịch trình (khung 60×60). */
const ILL: Record<string, string> = {
  car: svg('0 0 60 60', `<path d="M6 38V32Q6 28 10 27L18 25L24 18H40L48 26Q54 27 55 31V38Z" fill="#f2e7d2" stroke="#8a6a45"/><path d="M26 20H38L44 26H24Z" fill="#cfd8d6" stroke="#8a6a45" stroke-width=".7"/><circle cx="16" cy="39" r="5" fill="#5a4630"/><circle cx="16" cy="39" r="2" fill="#e9dcc2"/><circle cx="46" cy="39" r="5" fill="#5a4630"/><circle cx="46" cy="39" r="2" fill="#e9dcc2"/>${bloom(12, 27, 4, 'red')}${bloom(17, 25, 3, 'white')}<path d="M20 27L8 34" stroke="#f6efe2" stroke-width="1"/>`),
  home: svg('0 0 60 60', `<path d="M8 26L30 10L52 26Z" fill="#b8865a" stroke="#7a5532"/><rect x="12" y="26" width="36" height="24" fill="#f3e7d2" stroke="#8a6a45"/><rect x="25" y="34" width="10" height="16" fill="#9a6a3e"/><rect x="15" y="31" width="7" height="7" fill="#cfd8d6" stroke="#8a6a45" stroke-width=".6"/><rect x="38" y="31" width="7" height="7" fill="#cfd8d6" stroke="#8a6a45" stroke-width=".6"/>${leaf(12, 50, -20, 0.5, '#7d8a4c')}${leaf(48, 50, 20, 0.5, '#7d8a4c')}<rect x="8" y="50" width="44" height="3" fill="#c9b18a"/>`),
  carFront: svg('0 0 60 60', `<path d="M10 46V30Q10 24 16 22L20 14H40L44 22Q50 24 50 30V46Z" fill="#f2e7d2" stroke="#8a6a45"/><path d="M22 16H38L41 23H19Z" fill="#cfd8d6" stroke="#8a6a45" stroke-width=".7"/><rect x="22" y="32" width="16" height="8" rx="1" fill="none" stroke="#8a6a45"/><path d="M24 34V38M28 34V38M32 34V38M36 34V38" stroke="#8a6a45" stroke-width=".6"/><circle cx="16" cy="33" r="3.5" fill="#fbf6ea" stroke="#8a6a45"/><circle cx="44" cy="33" r="3.5" fill="#fbf6ea" stroke="#8a6a45"/><rect x="12" y="46" width="6" height="5" fill="#5a4630"/><rect x="42" y="46" width="6" height="5" fill="#5a4630"/>${bloom(30, 26, 3.5, 'red')}${bloom(25, 27, 2.5, 'white')}${bloom(35, 27, 2.5, 'white')}`),
  rings: svg('0 0 60 60', `<ellipse cx="24" cy="32" rx="10" ry="9" fill="none" stroke="#c9973f" stroke-width="3.2"/><ellipse cx="36" cy="32" rx="10" ry="9" fill="none" stroke="#e0b65e" stroke-width="3.2"/>${leaf(8, 34, -70, 0.5, '#8a8a58')}${leaf(52, 34, 70, 0.5, '#8a8a58')}${bloom(10, 38, 4, 'white')}${bloom(50, 26, 4, 'cream')}${bloom(48, 40, 3, 'red')}${bloom(12, 26, 3, 'red')}`),
  camera: svg('0 0 60 60', `<rect x="10" y="20" width="42" height="28" rx="4" fill="#f2e7d2" stroke="#8a6a45"/><path d="M22 20L25 15H35L38 20Z" fill="#e2d4b8" stroke="#8a6a45"/><circle cx="31" cy="34" r="9" fill="#5a4630"/><circle cx="31" cy="34" r="5.5" fill="#2e241a"/><circle cx="29" cy="32" r="1.6" fill="#fff" opacity=".6"/><rect x="44" y="23" width="5" height="3" fill="#c9b18a"/>${leaf(10, 52, -30, 0.5, '#8a8a58')}${bloom(12, 46, 5, 'red')}${bloom(18, 50, 4, 'cream')}${bloom(10, 18, 3, 'red')}`),
  cake: svg('0 0 60 60', `<path d="M14 52H46L42 56H18Z" fill="#c9973f"/><rect x="16" y="40" width="28" height="12" rx="2" fill="#fbf6ea" stroke="#b8a888"/><rect x="20" y="29" width="20" height="11" rx="2" fill="#fbf6ea" stroke="#b8a888"/><rect x="24" y="19" width="12" height="10" rx="2" fill="#fbf6ea" stroke="#b8a888"/>${bloom(30, 16, 4, 'red')}${bloom(38, 36, 3.5, 'red')}${bloom(22, 46, 3, 'cream')}${bloom(41, 48, 3, 'red')}`),
};
/** Chọn hình theo nội dung mốc giờ; không đoán được thì lấy lần lượt. */
function illFor(title: string, i: number): string {
  const t = ` ${title.toLowerCase()} `;
  if (/xuất phát|rước|xe hoa/.test(t)) return ILL.car;
  if (/ về /.test(t)) return ILL.carFront;
  if (/ảnh|chụp/.test(t)) return ILL.camera;
  if (/tiệc|bánh/.test(t)) return ILL.cake;
  if (/lễ|hôn|vu quy/.test(t)) return ILL.rings;
  if (/nhà|đón/.test(t)) return ILL.home;
  return [ILL.car, ILL.home, ILL.carFront, ILL.rings, ILL.camera, ILL.cake][i % 6];
}

const HEART = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${HEART_PATH}" fill="currentColor"/></svg>`;
const ico = (d: string) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const NAV = ico('<path d="M3 11 22 2l-9 19-2-8z"/>');
const PEN = ico('<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>');
const DL = ico('<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>');

/** Kim tuyến bốn cánh lấp lánh, vị trí cố định để bản dựng máy chủ và máy khách giống nhau. */
const glints = (pts: [number, number, number][]) =>
  `<span class="mdd-glints" aria-hidden="true">${pts.map(([x, y, s], i) => `<i style="left:${x}%;top:${y}%;--s:${s}px;--d:${(2.6 + (i % 4) * 0.7).toFixed(1)}s;--t:${((i * 0.83) % 3).toFixed(2)}s"></i>`).join('')}</span>`;
/** Bụi vàng bay lên khắp trang. */
const dust = (n: number) =>
  `<div class="mdd-dust" aria-hidden="true">${Array.from({ length: n }, (_, i) => `<i style="left:${(i * 29 + 7) % 97}%;--s:${3 + (i % 3) * 1.5}px;--d:${(12 + ((i * 3.7) % 9)).toFixed(1)}s;--t:${(-((i * 2.9) % 14)).toFixed(1)}s;--dx:${((i % 5) - 2) * 18}px"></i>`).join('')}</div>`;

/** Tim rơi đỏ, vàng, kem. */
function hearts(n: number, cls: string): string {
  const tones = ['#9a2a32', '#c99a42', '#f3e8de', '#7d1a24'];
  return `<div class="${cls}" aria-hidden="true">${Array.from({ length: n }, (_, i) => {
    const s = 14 + ((i * 5) % 13);
    const dur = 16 + ((i * 3.3) % 7);
    return `<i style="left:${(i * 37 + 4) % 96}%;width:${s}px;height:${s}px;color:${tones[i % 4]};opacity:${(0.5 + ((i * 7) % 4) / 10).toFixed(2)};--sw:${((i % 5) - 2) * 16}px;animation-duration:${dur.toFixed(1)}s;animation-delay:${(-((i * 4.1) % dur)).toFixed(1)}s">${HEART}</i>`;
  }).join('')}</div>`;
}

/** Bỏ thực thể HTML đã thoát, để ghép vào đường dẫn Google Lịch (rồi mã hoá lại bằng encodeURIComponent). */
const unesc = (s: string) => s.replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n))).replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

function calendarLink(v: InviteView): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(v.iso);
  if (!m) return '';
  const t = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]);
  const f = (x: number) => new Date(x).toISOString().replace(/[-:]/g, '').slice(0, 15);
  const where = [v.venue, v.address].filter(Boolean).join(', ');
  const q = [
    'action=TEMPLATE',
    `text=${encodeURIComponent(`Đám cưới ${unesc(v.groom.name)} & ${unesc(v.bride.name)}`)}`,
    `dates=${f(t)}/${f(t + 3 * 3600000)}`,
    'ctz=Asia%2FHo_Chi_Minh',
    where ? `location=${encodeURIComponent(unesc(where))}` : '',
  ].filter(Boolean);
  return `https://calendar.google.com/calendar/render?${q.join('&amp;')}`;
}

function monthGrid(v: InviteView): string {
  const lead = (new Date(v.year, v.monthIndex, 1).getDay() + 6) % 7;
  const n = new Date(v.year, v.monthIndex + 1, 0).getDate();
  const cells: string[] = [];
  for (let i = 0; i < lead; i++) cells.push('<td></td>');
  for (let d = 1; d <= n; d++) cells.push(d === v.dayNum ? `<td class="on" aria-label="Ngày cưới ${d}"><i aria-hidden="true">${HEART}</i><b>${d}</b></td>` : `<td>${d}</td>`);
  while (cells.length % 7) cells.push('<td></td>');
  const rows = Array.from({ length: cells.length / 7 }, (_, i) => `<tr>${cells.slice(i * 7, i * 7 + 7).join('')}</tr>`).join('');
  return `<table aria-label="Lịch tháng ${v.monthIndex + 1} năm ${v.yearStr}"><thead><tr>${['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table>`;
}

const CSS = `
:root{--m:${M};--c:${C};--c2:rgba(236,228,216,.82);--gold:#c99a42;--gold2:#f2d38a;--vi:'Prata',serif;--na:'Imperial Script',cursive;--lo:'Cormorant Garamond',serif;--cr:'Cormorant Garamond',serif;--ti:'Cormorant Garamond',serif;--co:'Cormorant Garamond',serif}
body{background:#fcfcfc;font-family:var(--ti);color:var(--m)}
.page{max-width:375px;background:#fff7eb ${SWIRL} 0 0/240px 240px;box-shadow:0 0 40px rgba(81,20,25,.12)}
.mdd-fl{position:absolute;pointer-events:none;display:block}
.mdd-fl svg{display:block;width:100%;height:100%;overflow:visible}
.mdd-sh svg{filter:drop-shadow(3px 4px 3px rgba(0,0,0,.3))}
.mdd-flt{animation:mddFloat 5s ease-in-out infinite}
@keyframes mddFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}
.mdd-castle{position:absolute;opacity:.1;pointer-events:none}
.mdd-castle svg{display:block;width:100%;height:100%}
.mdd-fall,.mdd-cfall{position:fixed;inset:0;pointer-events:none;overflow:hidden;z-index:40}
.mdd-cfall{position:absolute;z-index:0}
.mdd-fall i,.mdd-cfall i{position:absolute;top:-30px;display:block;animation:mddFall linear infinite}
.mdd-fall svg,.mdd-cfall svg{display:block;width:100%;height:100%}
@keyframes mddFall{0%{transform:translate(0,0) rotate(-15deg)}50%{transform:translate(var(--sw),55vh) rotate(20deg)}100%{transform:translate(calc(var(--sw)*-1),110vh) rotate(-10deg)}}
/* Bìa */
.mdd-cv{position:fixed;inset:0;z-index:70;display:grid;place-items:center;overflow:hidden;background:linear-gradient(to right bottom,#6e1a20,#511419,#380a0e);transition:opacity .7s ease .5s,visibility 0s linear 1.2s}
.is-open .mdd-cv{opacity:0;visibility:hidden;pointer-events:none}
.mdd-card{position:relative;z-index:2;width:310px;height:488px;max-height:calc(100vh - 32px);border-radius:8px;border:1px solid rgba(81,20,25,.15);background:rgba(255,250,243,.96);overflow:hidden;text-align:center;box-shadow:0 25px 60px -12px rgba(0,0,0,.5),0 8px 24px rgba(0,0,0,.25);transition:transform .9s cubic-bezier(.5,0,.3,1) .2s}
.is-open .mdd-card{transform:scale(.92) translateY(14px)}
.mdd-card .cn{width:115px;height:156px;opacity:.85}
.mdd-card .cn svg{filter:drop-shadow(2px 3px 3px rgba(0,0,0,.25))}
.mdd-card .cn.a{left:-41px;top:-29px;rotate:25deg}
.mdd-card .cn.b{left:234px;top:361px;rotate:205deg}
.mdd-seal{position:absolute;left:125px;top:22px;width:58px;height:58px;border-radius:50%;display:grid;place-items:center;background:radial-gradient(circle at 30% 30%,#7a1f26,#511419 60%,#380a0e);box-shadow:0 4px 20px rgba(81,20,25,.5),inset 0 2px 4px rgba(255,255,255,.25);animation:mddSeal 2s ease-in-out infinite}
.mdd-seal svg{width:26px;height:26px;color:#f6ede3}
@keyframes mddSeal{0%,100%{transform:scale(1)}50%{transform:scale(1.08);box-shadow:0 4px 28px rgba(81,20,25,.7),0 0 0 8px rgba(81,20,25,.1),inset 0 2px 4px rgba(255,255,255,.25)}}
.is-open .mdd-seal{animation:mddBreak .6s ease-in forwards}
@keyframes mddBreak{60%{transform:scale(1.2) rotate(15deg);opacity:1}100%{transform:scale(0) rotate(15deg);opacity:0}}
.mdd-card .tx{position:absolute;left:0;right:0;top:114px;padding:0 24px}
.mdd-card h1{font:400 32px/36.8px var(--vi)}
.mdd-card h1 span{display:block}
.mdd-card h1 .and{font:400 18px/18px var(--cr)}
.mdd-card .dv{display:flex;align-items:center;justify-content:center;gap:10px;margin-top:10px;height:21px;font-size:14px;opacity:.7}
.mdd-card .dv i{width:36px;height:1px;background:var(--m)}
.mdd-card .dt,.mdd-card .km{font:400 18px/27px var(--lo);color:rgba(81,20,25,.72);margin-top:8px}
.mdd-card .km{margin-top:20px}
.mdd-card .gu{font:400 24px/36px var(--vi);margin-top:4px}
.mdd-card .bt{position:relative;overflow:hidden;margin-top:24px;width:141px;height:47px;border:0;border-radius:999px;background:var(--m);color:#f3e8de;font:600 18px/27px var(--lo);box-shadow:0 4px 14px rgba(81,20,25,.35);cursor:pointer}
.mdd-card .bt i{position:absolute;top:0;left:-40px;width:32px;height:100%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.35),transparent);animation:mddShine 3s ease-in-out infinite}
.mdd-card .bt:focus-visible{outline:2px solid var(--m);outline-offset:3px}
@keyframes mddShine{0%{left:-40px}45%,100%{left:calc(100% + 40px)}}
@media (max-height:540px){.mdd-card .tx{top:92px}.mdd-card .km{margin-top:8px}.mdd-card .bt{margin-top:12px}}
/* Đầu trang: phong bì mở */
.mdd-hero{position:relative;height:690px}
.mdd-hero .eb{position:absolute;left:63px;top:179px;width:248px;height:287px}
.mdd-hero .ef{position:absolute;left:63px;top:301px;width:248px;height:164px;z-index:4;filter:drop-shadow(0 -2px 4px rgba(0,0,0,.18))}
.mdd-hero .eb svg,.mdd-hero .ef svg{display:block;width:100%;height:100%}
.mdd-hero .ph{position:absolute;left:145px;top:170px;width:159px;height:222px;z-index:2}
.is-open .mdd-hero .ph{animation:mddRise 1.8s cubic-bezier(.3,.7,.3,1) .6s both}
@keyframes mddRise{from{transform:translateY(90px)}to{transform:none}}
.mdd-hero .ph .fr{display:block;width:100%;height:100%;border:7px solid #fff;background:#fff;box-shadow:2px 2px 4px rgba(0,0,0,.25);rotate:12deg;animation:mddFloat 6.5s ease-in-out .4s infinite}
.mdd-hero .ph img{width:100%;height:100%;object-fit:cover}
.mdd-hero .sp{left:58px;top:137px;width:104px;height:249px;z-index:3}
.mdd-hero .sp svg{rotate:-17deg}
.mdd-hero .seal{position:absolute;left:165px;top:365px;width:46px;height:46px;z-index:5;filter:drop-shadow(0 3px 4px rgba(0,0,0,.35))}
.mdd-hero .nm{position:absolute;left:0;right:0;font:400 41.25px/41.25px var(--vi);text-align:center;z-index:2}
.mdd-hero .amp{position:absolute;left:0;right:0;top:534px;font:400 92px/92px var(--na);color:rgba(81,20,25,.15);text-align:center;z-index:1}
/* Thẻ đỏ đô */
.mdd-bx{position:relative;margin:0 22px 0 23px;border-radius:13px;background:${GRAIN} 0 0/200px 200px,var(--m);box-shadow:4px 4px 10px rgba(0,0,0,.25);color:var(--c);text-align:center}
.mdd-bx h2{position:relative;font:700 20px/25px var(--ti);letter-spacing:.6px;text-transform:uppercase}
.mdd-info{padding:36px 14px 40px}
.mdd-fam{display:grid;grid-template-columns:137px 137px;justify-content:space-between;margin-top:24px;position:relative}
.mdd-fam::after{content:"";position:absolute;left:50%;top:4px;bottom:0;width:1px;background:rgba(236,228,216,.5)}
.mdd-fam h3{font:400 14px/21px var(--cr);color:var(--c2)}
.mdd-fam p{font:600 11.16px/16.74px var(--cr)}
.mdd-fam h3+p{margin-top:3px}
.mdd-info .n{font:400 40px/52px var(--vi);margin-top:28px}
.mdd-info .n+.r{margin-top:12px}
.mdd-info .r{font:400 12px/18px var(--cr);letter-spacing:1.68px;text-transform:uppercase;color:var(--c2)}
.mdd-info .a{display:block;font:400 40px/40px var(--na);margin-top:10px}
.mdd-info .a+.n{margin-top:14px}
.mdd-sw{display:inline-flex;gap:3px;margin-top:24px;padding:4px;border-radius:999px;border:1px solid rgba(236,228,216,.4);background:rgba(0,0,0,.12)}
.mdd-sw button{height:33px;padding:0 18px;border:0;border-radius:999px;background:none;font:400 14px/21px var(--cr);letter-spacing:.84px;text-transform:uppercase;color:var(--c2);cursor:pointer}
.mdd-sw button[aria-selected=true]{background:var(--c);color:var(--m)}
.mdd-info .k{font:400 14px/20px var(--cr);letter-spacing:1.96px;text-transform:uppercase;color:var(--c2);margin-top:32px}
.mdd-info .g{font:400 32px/41.6px var(--vi);margin-top:8px}
.mdd-info .t{font:italic 400 20px/31px var(--cr);margin-top:14px}
.mdd-ev{margin-top:32px}
.mdd-ev[hidden]{display:none}
.mdd-ev+.mdd-ev:not([hidden]),.mdd-ev[hidden]+.mdd-ev{margin-top:30px}
.mdd-ev+.mdd-ev::before,.mdd-ev[hidden]+.mdd-ev::before{content:"";display:block;width:40px;height:16px;margin:0 auto 26px;background:${ORN} center/contain no-repeat}
.mdd-ev:first-of-type::before{display:none}
.mdd-ev h3{font:400 18px/26.1px var(--cr);letter-spacing:.36px;text-transform:uppercase}
.mdd-ev .tm{display:flex;justify-content:center;gap:34px;margin-top:16px;font:400 15px/22.5px var(--cr);text-transform:uppercase}
.mdd-ev .tm small{font-size:15px;color:var(--c2)}
.mdd-ev .dd{display:flex;justify-content:center;align-items:center;gap:16px;margin-top:17px}
.mdd-ev .dd b{font:400 44px/44px var(--ti);padding-right:16px;border-right:1px solid rgba(236,228,216,.6)}
.mdd-ev .dd span{text-align:left;font:400 15px/15px var(--ti);text-transform:uppercase}
.mdd-ev .dd em{display:block;font-style:normal;font-size:17px;line-height:17px;margin-top:8px}
.mdd-ev .lu{font:400 13px/21px var(--cr);letter-spacing:.65px;text-transform:uppercase;color:var(--c2);margin-top:16px}
.mdd-ev .at{font:700 15px/23px var(--co);letter-spacing:4px;text-transform:uppercase;color:var(--c2);margin-top:16px}
.mdd-ev .pl{font:700 16px/23px var(--ti);letter-spacing:.16px;text-transform:uppercase;margin-top:6px}
.mdd-ev .ad{font:400 15px/24px var(--cr);color:rgba(236,228,216,.86);margin-top:6px}
.mdd-ev a{display:inline-flex;align-items:center;justify-content:center;gap:8px;width:142px;height:42px;margin-top:16px;border:1px solid rgba(236,228,216,.7);border-radius:999px;font:700 15px/22.5px var(--ti);letter-spacing:.6px;color:var(--c);text-decoration:none}
.mdd-ev a svg{width:15px;height:15px}
.mdd-rb{display:inline-block;margin-top:28px;width:205px;height:36px;border:0;border-radius:999px;background:var(--c);font:400 14px/19.6px var(--cr);letter-spacing:.56px;text-transform:uppercase;color:var(--m);cursor:pointer}
.mdd-rs{margin-top:22px;text-align:left}
.mdd-rs .rsvp{gap:12px;padding:20px 16px;border-radius:10px;background:rgba(0,0,0,.14);border:1px solid rgba(236,228,216,.25)}
.mdd-rs .rsvp h3{font:400 16px/24px var(--cr);letter-spacing:1px;text-transform:uppercase}
.mdd-rs .rsvp label,.mdd-rs .rsvp legend{font:400 14px/20px var(--cr);color:var(--c2)}
.mdd-rs .rsvp input[type=text],.mdd-rs .rsvp textarea{border:1px solid rgba(236,228,216,.5);border-radius:999px;background:rgba(255,247,235,.95);color:var(--m);font:400 15px var(--ti)}
.mdd-rs .rsvp textarea{border-radius:14px;resize:none}
.mdd-rs .rsvp fieldset{grid-template-columns:1fr 1fr;gap:8px}
.mdd-rs .rsvp fieldset legend{grid-column:1/-1}
.mdd-rs .rsvp label.opt{justify-content:center;height:34px;border:1px solid rgba(236,228,216,.5);border-radius:999px;font-size:13px;color:var(--c);cursor:pointer}
.mdd-rs .rsvp label.opt:has(input:checked){background:var(--c);color:var(--m)}
.mdd-rs .rsvp label.opt input{position:absolute;opacity:0;pointer-events:none}
.mdd-rs [data-guests]{display:flex;align-items:center;justify-content:space-between;font:400 14px var(--cr);color:var(--c2)}
.mdd-rs [data-guests][hidden]{display:none}
.mdd-stp{display:flex;align-items:center;gap:8px}
.mdd-stp button{width:28px;height:28px;border:0;border-radius:50%;background:var(--c);color:var(--m);font-size:17px;line-height:1;cursor:pointer}
.mdd-stp output{min-width:22px;text-align:center;font:700 16px var(--ti);color:var(--c)}
.mdd-rs .rsvp button[type=submit]{height:40px;border-radius:999px;background:var(--c);color:var(--m);font:400 14px var(--cr);letter-spacing:.56px;text-transform:uppercase}
.mdd-rs .rsvp-status{color:var(--c)}
/* Tiêu đề trên giấy */
.mdd-h{position:relative;font:700 20px/25px var(--ti);letter-spacing:.6px;text-transform:uppercase;text-align:center}
.mdd-dc{margin-top:48px;text-align:center}
.mdd-dc p{font:400 15px/22.5px var(--ti);color:rgba(81,20,25,.8);margin-top:4px}
.mdd-dc div{display:flex;justify-content:center;gap:16px;margin-top:19.5px}
.mdd-dc i{width:40px;height:40px;border-radius:50%;box-shadow:0 4px 6px -1px rgba(0,0,0,.1),0 2px 4px -2px rgba(0,0,0,.1)}
/* Album xoay vòng */
.mdd-al{position:relative;padding-top:80px}
.mdd-cf{position:relative;height:313px;margin-top:34px;perspective:1000px;touch-action:pan-y}
.mdd-ci{position:absolute;left:81px;top:0;width:213px;height:313px;padding:0;border:0;border-radius:14px;overflow:hidden;background:#efe5d9;box-shadow:0 20px 25px -5px rgba(0,0,0,.1),0 8px 10px -6px rgba(0,0,0,.1);transition:transform .7s cubic-bezier(.3,.7,.3,1),opacity .7s;cursor:pointer}
.mdd-ci[aria-current=true]{box-shadow:0 0 0 2px rgba(255,255,255,.7),0 20px 25px -5px rgba(0,0,0,.14)}
.mdd-ci img{width:100%;height:100%;object-fit:cover;pointer-events:none}
.mdd-dots{display:flex;justify-content:center;gap:6px;margin-top:31px;height:8px}
.mdd-dots button{width:8px;height:8px;padding:0;border:0;border-radius:999px;background:rgba(81,20,25,.18);cursor:pointer;transition:width .3s}
.mdd-dots button[aria-current=true]{width:24px;background:var(--m)}
/* Lịch trình */
.mdd-sc{margin-top:56px;padding:36px 24px}
.mdd-mc{position:relative;margin-top:24px;padding:8px 16px 14px;border-radius:10px;background:var(--c);color:var(--m)}
.mdd-mc h3{font:400 26px/50px var(--na)}
.mdd-mc table{width:100%;border-collapse:collapse;table-layout:fixed;font-family:var(--ti)}
.mdd-mc th{height:29px;font:500 11px/16.5px var(--ti);opacity:.65;border-bottom:1.5px solid var(--m)}
.mdd-mc tbody tr:first-child td{padding-top:8px}
.mdd-mc td{height:32px;font-size:14px;line-height:21px;position:relative}
.mdd-mc td.on i{position:absolute;left:50%;top:50%;width:26px;height:24px;margin:-12px 0 0 -13px;color:var(--m);animation:mddBeat 2.4s ease-in-out infinite}
.mdd-mc tbody tr:first-child td.on i{margin-top:-8px}
.mdd-mc td.on i svg{width:100%;height:100%;display:block}
.mdd-mc td.on b{position:relative;font-size:12px;color:var(--c)}
@keyframes mddBeat{0%,60%,100%{transform:scale(1)}15%{transform:scale(1.14)}30%{transform:scale(1.02)}45%{transform:scale(1.1)}}
.mdd-cal{position:relative;display:inline-block;margin-top:14px;font:400 15px/22.5px var(--ti);color:var(--c);text-decoration:underline;text-underline-offset:4px}
.mdd-tl{position:relative;list-style:none;margin-top:23.5px;text-align:left}
.mdd-tl li{display:flex;align-items:center;height:60px;padding-left:5px}
.mdd-tl li+li{margin-top:10px}
.mdd-tl i{flex:none;width:60px;height:60px;filter:drop-shadow(0 2px 3px rgba(0,0,0,.28))}
.mdd-tl i svg{width:100%;height:100%;display:block}
.mdd-tl time{flex:none;width:64px;margin-left:14px;font:400 21px/25.2px var(--ti);letter-spacing:.42px}
.mdd-tl span{font:400 16px/22px var(--ti);color:rgba(236,228,216,.86)}
.mdd-sc h2+.mdd-tl{margin-top:30px}
/* Sổ lưu bút */
.mdd-gb{position:relative;margin:87px 22px 0 23px;padding:31px 21px 44px;border-radius:12px;background:linear-gradient(160deg,rgba(255,252,248,.92),rgba(246,236,230,.92));box-shadow:4px 6px 12px rgba(81,20,25,.16);text-align:center}
.mdd-gb .s{font:400 15px/24px var(--ti);color:#7a4a4b;margin-top:8px}
.mdd-fr{position:relative;height:425px;margin-top:22px;padding:6px;background:#fff;box-shadow:2px 2px 6px rgba(0,0,0,.22)}
.mdd-fr>span{position:relative;display:block;height:100%;background:#efe5d9;overflow:hidden}
.mdd-fr>span img{width:100%;height:100%;object-fit:cover}
.mdd-fr>span::after{content:"";position:absolute;inset:0;background:rgba(0,0,0,.15)}
.mdd-fr a{position:absolute;left:14px;bottom:20px;z-index:2;display:grid;place-items:center;width:30px;height:30px;border-radius:50%;background:rgba(255,247,235,.92);box-shadow:0 2px 6px rgba(40,10,12,.2);color:var(--m)}
.mdd-fr a svg{width:15px;height:15px}
.mdd-gb .bb{display:inline-flex;align-items:center;justify-content:center;gap:8px;width:237px;height:38px;margin-top:16px;border:0;border-radius:999px;background:var(--m);color:#f3e8de;font:400 14px/19.6px var(--cr);letter-spacing:.28px;text-transform:uppercase;cursor:pointer}
.mdd-gb .bb svg{width:16px;height:16px}
/* Hộp quà */
.mdd-gf{position:relative;padding-top:97px;text-align:center}
.mdd-gf .stg{position:relative;display:block;width:100%;height:306px;margin-top:37px;border:0;background:none;cursor:pointer}
.mdd-gf .lx{position:absolute;display:block}
.mdd-gf .lx svg{width:100%;height:100%;display:block}
.mdd-gf .lx.a{left:78px;top:22px;width:122px;height:235px;rotate:-18deg;filter:drop-shadow(0 10px 18px rgba(0,0,0,.22));animation:mddFloat 3s ease-in-out infinite}
.mdd-gf .lx.b{left:222px;top:48px;width:98px;height:188px;rotate:22deg;filter:drop-shadow(0 8px 14px rgba(0,0,0,.18));animation:mddFloat 5.2s ease-in-out .5s infinite}
.mdd-gf .sha{position:absolute;left:125px;top:283px;width:125px;height:11px;border-radius:50%;background:rgba(0,0,0,.45);opacity:.28;filter:blur(4px)}
.mdd-gf .tw{position:absolute;color:#b58b2f;font:400 16px/1 var(--cr);animation:mddTw 2s ease-in-out infinite}
@keyframes mddTw{0%,100%{opacity:0;transform:scale(.4)}50%{opacity:1;transform:scale(1.15)}}
.mdd-gf .hint{display:block;font:500 13px/19.5px var(--ti);margin-top:10px;animation:mddHint 2s ease-in-out infinite}
@keyframes mddHint{0%,100%{opacity:.45}50%{opacity:1}}
.mdd-gl{position:relative;padding:16px 22px 0 23px}
.mdd-gl.open{display:grid;gap:12px}
.mdd-gq{display:flex;gap:12px;padding:12px;border-radius:10px;background:var(--m);color:var(--c);text-align:left;box-shadow:4px 4px 10px rgba(0,0,0,.2)}
.mdd-gq .qr{flex:none;display:grid;place-items:center;width:120px;height:120px;background:#fff;border-radius:6px}
.mdd-gq .qr img{width:112px;height:112px;object-fit:contain}
.mdd-gq .qr b{padding:6px;font:700 13px var(--ti);color:var(--m);word-break:break-all;text-align:center}
.mdd-gq .in{flex:1;min-width:0;font:400 14px/21px var(--cr);overflow-wrap:anywhere}
.mdd-gq .in strong{display:block;font:700 15px/22px var(--ti);text-transform:uppercase;padding-bottom:4px;border-bottom:1px solid rgba(236,228,216,.4);margin-bottom:6px}
.mdd-gq button{margin-top:10px;height:30px;padding:0 12px;border:1px solid rgba(236,228,216,.7);border-radius:999px;background:none;color:var(--c);font:400 12px var(--cr);letter-spacing:.5px;text-transform:uppercase;cursor:pointer}
/* Lời cảm ơn */
.mdd-ty{position:relative;padding:56px 28px;text-align:center}
.mdd-ty h2{font:400 64px/64px var(--na)}
.mdd-ty p{font:400 15px/25.5px var(--ti);color:rgba(81,20,25,.82);margin-top:12px}
/* Chữ theo bộ font mới: Prata cho tiêu đề và số, Cormorant cỡ lớn hơn vì mắt chữ nhỏ */
.mdd-h,.mdd-bx h2{font:400 18px/26px var(--vi);letter-spacing:.12em}
.mdd-bx h2{font-size:17px;letter-spacing:.08em;white-space:nowrap}
.mdd-card h1{font-size:30px;line-height:40px}
.mdd-card h1 .and{font:400 30px/30px var(--na);color:var(--gold)}
.mdd-card .dt,.mdd-card .km{font-weight:500;font-size:19px}
.mdd-card .gu{font-size:22px;line-height:32px}
.mdd-card .bt{font:600 16px/27px var(--cr);letter-spacing:.14em;text-transform:uppercase;border:1px solid rgba(242,211,138,.6)}
.mdd-hero .nm{font-size:36px;line-height:44px}
.mdd-hero .amp{font-size:100px;line-height:92px;color:rgba(201,154,66,.2)}
.mdd-info .n{font-size:34px;line-height:48px}
.mdd-info .g{font-size:28px;line-height:40px}
.mdd-info .t{font-size:21px}
.mdd-fam h3{font-size:16px}
.mdd-fam p{font-size:14px;line-height:20px;font-weight:600}
.mdd-ev h3{font:400 16px/26px var(--vi);letter-spacing:.14em}
.mdd-ev .tm,.mdd-ev .tm small{font-size:16px;font-weight:500}
.mdd-ev .dd b{font-family:var(--vi);font-size:42px}
.mdd-ev .dd span{font:500 16px/16px var(--cr);letter-spacing:.08em}
.mdd-ev .dd em{font-family:var(--vi);font-size:16px}
.mdd-ev .pl{font:400 15px/23px var(--vi);letter-spacing:.06em}
.mdd-ev .ad{font-size:17px}
.mdd-ev a{font:600 15px/22px var(--cr);letter-spacing:.08em}
.mdd-rb,.mdd-gb .bb{font-weight:600;font-size:15px;letter-spacing:.12em}
.mdd-gb .bb{width:auto;min-height:44px;padding:0 22px;letter-spacing:.08em}
.mdd-dc p,.mdd-gb .s,.mdd-ty p{font-size:17px;line-height:26px}
.mdd-mc h3{font-size:30px}
.mdd-mc th{font:600 12px/16.5px var(--cr);letter-spacing:.08em}
.mdd-mc td{font-size:16px;font-weight:500}
.mdd-tl time{font:400 18px/25px var(--vi)}
.mdd-tl span{font-size:18px;font-weight:500}
.mdd-cal{font-size:17px;font-weight:500}
.mdd-gf .hint{font:600 14px/20px var(--cr);letter-spacing:.2em;text-transform:uppercase}
.mdd-ty h2{font-size:68px;line-height:80px}
.mdd-rs .rsvp label,.mdd-rs .rsvp legend,.mdd-rs [data-guests]{font-size:16px;font-weight:500}
.mdd-rs .rsvp input[type=text],.mdd-rs .rsvp textarea{font:500 16px var(--cr)}
/* Lung linh: ánh vàng kim quét qua chữ, viền chỉ vàng, kim tuyến lấp lánh, bụi vàng bay lên */
@keyframes mddFoil{0%{background-position:120% 0}55%,100%{background-position:-20% 0}}
@keyframes mddGlint{0%,100%{opacity:0;transform:scale(.2) rotate(0)}45%{opacity:1;transform:scale(1) rotate(45deg)}60%{opacity:.9;transform:scale(.85) rotate(60deg)}}
@keyframes mddRiseDust{0%{opacity:0;transform:translate(0,0)}15%{opacity:.9}85%{opacity:.7}100%{opacity:0;transform:translate(var(--dx),-70vh)}}
@keyframes mddSheen{0%{transform:translateX(-120%) skewX(-18deg)}60%,100%{transform:translateX(260%) skewX(-18deg)}}
@keyframes mddHalo{from{opacity:.7;transform:scale(.85)}to{opacity:0;transform:scale(1.7)}}
@keyframes mddLine{from{transform:scaleX(0)}to{transform:scaleX(1)}}
@keyframes mddGlow{0%,100%{opacity:.55}50%{opacity:.9}}
.mdd-foil{background:linear-gradient(100deg,currentColor 0 38%,var(--gold2) 47%,#fff6dc 50%,var(--gold2) 53%,currentColor 62% 100%) 0 0/260% 100%;-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;animation:mddFoil 6s ease-in-out infinite}
.mdd-bx .mdd-foil,.mdd-bx h2{color:var(--gold2)}
.mdd-bx h2{text-shadow:0 0 14px rgba(242,211,138,.25)}
.mdd-cv::before{content:"";position:absolute;inset:-20%;background:radial-gradient(circle at 50% 42%,rgba(242,211,138,.28),transparent 46%),radial-gradient(circle at 18% 85%,rgba(201,154,66,.16),transparent 30%),radial-gradient(circle at 85% 12%,rgba(201,154,66,.14),transparent 28%);animation:mddGlow 5s ease-in-out infinite;pointer-events:none}
.mdd-card::before{content:"";position:absolute;inset:9px;z-index:1;border:1px solid rgba(201,154,66,.7);border-radius:5px;box-shadow:inset 0 0 0 3px rgba(255,250,243,.96),inset 0 0 0 4px rgba(201,154,66,.45);pointer-events:none}
.mdd-card::after{content:"";position:absolute;top:0;bottom:0;left:0;width:38%;z-index:3;background:linear-gradient(90deg,transparent,rgba(255,240,200,.55),transparent);transform:translateX(-120%) skewX(-18deg);animation:mddSheen 7s ease-in-out 1.2s infinite;pointer-events:none;mix-blend-mode:soft-light}
.mdd-seal::before{content:"";position:absolute;inset:-4px;border-radius:50%;border:1.5px solid var(--gold);animation:mddHalo 2s ease-out infinite}
.mdd-glints{position:absolute;inset:0;pointer-events:none;z-index:3}
.mdd-glints i{position:absolute;display:block;width:var(--s,14px);height:var(--s,14px);opacity:0;animation:mddGlint var(--d,3s) ease-in-out var(--t,0s) infinite}
.mdd-glints i{background:radial-gradient(circle,#fff 0 12%,var(--gold2) 30%,var(--gold) 70%);clip-path:polygon(50% 0,58% 42%,100% 50%,58% 58%,50% 100%,42% 58%,0 50%,42% 42%);filter:drop-shadow(0 0 4px rgba(242,211,138,.9))}
.mdd-cv .mdd-glints{z-index:1}
.mdd-dust{position:fixed;inset:0;z-index:39;pointer-events:none;overflow:hidden}
.mdd-dust i{position:absolute;bottom:-10px;display:block;width:var(--s,4px);height:var(--s,4px);border-radius:50%;background:radial-gradient(circle,#fff6dc,var(--gold2) 45%,rgba(201,154,66,0) 72%);box-shadow:0 0 6px rgba(242,211,138,.8);opacity:0;animation:mddRiseDust var(--d,14s) linear var(--t,0s) infinite}
.mdd-bx{overflow:visible}
.mdd-bx::before{content:"";position:absolute;inset:8px;border:1px solid rgba(242,211,138,.5);border-radius:8px;box-shadow:inset 0 0 0 3px var(--m),inset 0 0 0 4px rgba(242,211,138,.25);pointer-events:none}
.mdd-bx .shn{position:absolute;inset:0;border-radius:13px;overflow:hidden;pointer-events:none}
.mdd-bx .shn::after{content:"";position:absolute;top:0;bottom:0;left:0;width:34%;background:linear-gradient(90deg,transparent,rgba(242,211,138,.16),transparent);transform:translateX(-120%) skewX(-18deg);animation:mddSheen 9s ease-in-out 2s infinite}
.mdd-h::before,.mdd-h::after{content:"";display:inline-block;vertical-align:middle;width:34px;height:1px;margin:0 12px;background:linear-gradient(90deg,transparent,var(--gold));transform:scaleX(0)}
.mdd-h::after{background:linear-gradient(90deg,var(--gold),transparent)}
.mdd-h.in::before{transform-origin:right;animation:mddLine 1.2s ease .3s both}
.mdd-h.in::after{transform-origin:left;animation:mddLine 1.2s ease .3s both}
.mdd-hero .ph .fr{box-shadow:2px 2px 4px rgba(0,0,0,.25),0 0 0 1px rgba(201,154,66,.35)}
.mdd-ty h2{color:var(--m)}
.is-open .mdd-card .mdd-glints{opacity:0;transition:opacity .4s}
/* Bìa có ảnh: thẻ xếp dọc ảnh vòm, dấu tim đè mép dưới ảnh, rồi chữ */
.mdd-card{display:flex;flex-direction:column;align-items:center;height:auto;max-height:none;padding:22px 16px 24px}
.mdd-card .pw{position:relative;z-index:2;flex:none;margin:12px 0 50px}
.mdd-card .pw{filter:drop-shadow(0 12px 18px rgba(81,20,25,.24))}
.mdd-card .pw::before,.mdd-card .pw::after{content:"";position:absolute;pointer-events:none;-webkit-mask:${HEART_MASK} center/100% 100% no-repeat;mask:${HEART_MASK} center/100% 100% no-repeat}
.mdd-card .pw::before{inset:-10px -11px -12px;z-index:0;background:linear-gradient(135deg,#e9c983,#b8862f 45%,#f2d38a 70%,#a87a28)}
.mdd-card .pw::after{inset:-7px -8px -8px;z-index:1;background:#fffaf3}
.mdd-card .cph{position:relative;z-index:2;display:block;width:min(200px,28vh);aspect-ratio:10/9;overflow:hidden;background:#efe5d9;-webkit-mask:${HEART_MASK} center/100% 100% no-repeat;mask:${HEART_MASK} center/100% 100% no-repeat}
.mdd-card .cph img{width:100%;height:100%;object-fit:cover;display:block;animation:mddCph 14s cubic-bezier(.2,.6,.3,1) both}
@keyframes mddCph{from{transform:scale(1.12)}to{transform:none}}
.mdd-card .pw .mdd-seal{z-index:3;left:calc(50% - 29px);top:auto;bottom:-44px}
.mdd-card .pw:not(:has(.cph)) .mdd-seal{position:relative;left:auto;bottom:auto;display:grid}
.mdd-card .tx{position:relative;top:auto;padding:0 8px}
.mdd-card h1{font-size:28px;line-height:34px}
.mdd-card h1 .and{font-size:26px;line-height:24px}
.mdd-card .dv{margin-top:6px}
.mdd-card .dt{margin-top:4px}
.mdd-card .km{margin-top:10px}
.mdd-card .bt{margin-top:16px}
.mdd-card .cn.b{top:auto;bottom:-29px}
@media (max-height:640px){.mdd-card .cph{width:min(160px,25vh)}.mdd-card{padding-top:18px;padding-bottom:18px}.mdd-card .km{margin-top:6px}.mdd-card .bt{margin-top:10px}}
/* Chuyển động theo đoạn: chớp sáng vàng khi mở bìa, dấu sáp đóng xuống, chữ hiện từ mờ nhoè, thẻ đỏ mở ra */
@keyframes mddFlash{0%{opacity:0;transform:scale(.6)}35%{opacity:.85}100%{opacity:0;transform:scale(1.4)}}
@keyframes mddStamp{from{opacity:0;transform:scale(1.8) rotate(-12deg)}60%{opacity:1;transform:scale(.92)}to{opacity:1;transform:none}}
@keyframes mddAmp{from{opacity:0;transform:scale(.6)}to{opacity:1;transform:none}}
@keyframes mddBlurIn{from{opacity:0;filter:blur(8px);transform:translateY(10px)}to{opacity:1;filter:none;transform:none}}
@keyframes mddUnfold{from{opacity:0;transform:perspective(900px) rotateX(-16deg) translateY(36px)}to{opacity:1;transform:none}}
@keyframes mddWrite{from{opacity:0;clip-path:inset(-20% 100% -20% 0)}20%{opacity:1}to{opacity:1;clip-path:inset(-20% -6% -20% 0)}}
@keyframes mddPop{from{opacity:0;transform:scale(.3)}70%{transform:scale(1.12)}to{opacity:1;transform:none}}
@keyframes mddSlide{from{opacity:0;transform:translateX(-28px)}to{opacity:1;transform:none}}
@keyframes mddBob{0%{transform:scale(.4) rotate(-10deg)}60%{transform:scale(1.12) rotate(4deg)}100%{transform:none}}
@keyframes mddTilt{from{opacity:0;transform:translateY(34px) rotate(-5deg)}to{opacity:1;transform:none}}
[data-anim="mddBlur"].in{animation-name:mddBlurIn;animation-duration:1.6s;animation-timing-function:cubic-bezier(.2,.7,.2,1)}
[data-anim="mddUnfold"].in{animation-name:mddUnfold;animation-duration:1.3s;animation-timing-function:cubic-bezier(.2,.7,.2,1);transform-origin:50% 0}
[data-anim="mddWrite"].in{animation-name:mddWrite;animation-duration:2s;animation-timing-function:cubic-bezier(.6,.1,.3,1)}
[data-anim="mddSlide"].in{animation-name:mddSlide;animation-duration:1s;animation-timing-function:cubic-bezier(.2,.7,.2,1)}
[data-anim="mddTilt"].in{animation-name:mddTilt;animation-duration:1.4s;animation-timing-function:cubic-bezier(.2,.7,.2,1)}
.mdd-cv::after{content:"";position:absolute;inset:0;z-index:3;background:radial-gradient(circle at 50% 45%,rgba(255,244,214,.95),rgba(242,211,138,.4) 28%,transparent 62%);opacity:0;pointer-events:none}
.is-open .mdd-cv::after{animation:mddFlash 1.1s ease-out .15s both}
.mdd-hero .seal{opacity:0}
.is-open .mdd-hero .seal{animation:mddStamp .8s ease-out 2.1s both}
.mdd-hero .amp{opacity:0}
.is-open .mdd-hero .amp{animation:mddAmp 2s ease 1.4s both}
.mdd-hero .nm[data-anim].in{animation-delay:.35s}
.mdd-ev .dd b{display:inline-block}
.mdd-ev.in .dd b{animation:mddPop .8s ease-out .35s both}
.mdd-ev.in .dd span{animation:mddBlurIn 1.2s ease .55s both}
.mdd-dc .sw i{opacity:0}
.mdd-dc .sw.in i{animation:mddPop .7s ease-out both}
.mdd-dc .sw.in i:nth-child(2){animation-delay:.15s}.mdd-dc .sw.in i:nth-child(3){animation-delay:.3s}
.mdd-tl li.in i{animation:mddBob .9s ease-out .25s both}
.mdd-mc td.on i{animation-delay:.8s}
.mdd-gf .lx{transition:translate .7s cubic-bezier(.2,.8,.2,1)}
.mdd-gf .stg[aria-expanded=true] .lx.a{translate:-26px -8px}
.mdd-gf .stg[aria-expanded=true] .lx.b{translate:22px 4px}
.mdd-gf .stg:focus-visible{outline:2px solid var(--m);outline-offset:4px;border-radius:12px}
.mdd-gl.open>*{animation:mddBlurIn .9s ease both}
.mdd-gl.open>*+*{animation-delay:.15s}
@media (prefers-reduced-motion:reduce){.mdd-hero .seal,.mdd-hero .amp,.mdd-dc .sw i{opacity:1}.mdd-cv::after{display:none}}
@media (prefers-reduced-motion:reduce){.mdd-dust,.mdd-glints{display:none}.mdd-foil{animation:none;background:none;-webkit-text-fill-color:currentColor}.mdd-card::after,.mdd-bx .shn::after{display:none}}
@media (forced-colors:active){.mdd-foil{background:none;-webkit-text-fill-color:currentColor}}
@media (prefers-reduced-motion:reduce){.mdd-fall,.mdd-cfall{display:none}}
`;

const JS = `<script>(function(){
document.querySelectorAll('[data-side]').forEach(function(b){b.addEventListener('click',function(){var k=b.getAttribute('data-side');document.querySelectorAll('[data-side]').forEach(function(x){x.setAttribute('aria-selected',x===b?'true':'false')});document.querySelectorAll('[data-for]').forEach(function(p){p.hidden=p.getAttribute('data-for')!==k&&p.getAttribute('data-for')!=='all'})})});
document.querySelectorAll('.mdd-stp').forEach(function(s){var o=s.querySelector('output'),h=s.querySelector('input');function set(n){n=Math.max(1,Math.min(10,n));o.textContent=n;h.value=n}s.querySelector('[data-dec]').addEventListener('click',function(){set(+h.value-1)});s.querySelector('[data-inc]').addEventListener('click',function(){set(+h.value+1)});var f=s.closest('form');if(f)f.addEventListener('reset',function(){setTimeout(function(){set(1)})})});
var sg=document.querySelector('[data-sign]');if(sg)sg.addEventListener('click',function(){var p=document.getElementById('mdd-rsvp'),t=document.querySelector('[aria-controls=mdd-rsvp]');if(p&&!p.classList.contains('open')&&t)t.click();var f=document.querySelector('#mdd-rsvp textarea');if(f)setTimeout(function(){f.scrollIntoView({behavior:'smooth',block:'center'});setTimeout(function(){f.focus({preventScroll:true})},600)},50)});
var OP=[1,.75,.5,.3,.3];
document.querySelectorAll('.mdd-cf').forEach(function(cf){var it=[].slice.call(cf.querySelectorAll('.mdd-ci')),dots=[].slice.call(cf.parentNode.querySelectorAll('.mdd-dots button')),n=it.length,a=0,hold=0,x0=null;
function go(k){a=(k%n+n)%n;it.forEach(function(e,i){var o=i-a;if(o>n/2)o-=n;if(o<-n/2)o+=n;var d=Math.abs(o),s=d===0?1:d===1?.85:.7;e.style.transform='translateX('+(o*60)+'%) translateZ('+(-150*d)+'px) rotateY('+(45*o)+'deg) scale('+s+')';e.style.opacity=d<OP.length?OP[d]:0;e.style.zIndex=20-d;e.setAttribute('aria-current',o===0?'true':'false');e.tabIndex=o===0?0:-1});dots.forEach(function(b,i){b.setAttribute('aria-current',i===a?'true':'false')})}
it.forEach(function(e,i){e.addEventListener('click',function(){hold=Date.now();go(i)})});dots.forEach(function(b,i){b.addEventListener('click',function(){hold=Date.now();go(i)})});
cf.addEventListener('pointerdown',function(e){x0=e.clientX});cf.addEventListener('pointerup',function(e){if(x0!==null&&Math.abs(e.clientX-x0)>30){hold=Date.now();go(a+(e.clientX<x0?1:-1))}x0=null});
go(0);if(n>1&&!matchMedia('(prefers-reduced-motion: reduce)').matches)setInterval(function(){if(document.hidden||Date.now()-hold<6000)return;go(a+1)},3800)});
})();</script>`;

export function renderMauDonDoHtml(config: WeddingConfig, guestName = 'Quý Khách'): string {
  const v = buildView(config, guestName);
  const g = v.groom;
  const b = v.bride;
  const q = photoQueue(v, [v.photos.hero]);
  const hero = v.photos.hero || q.next();
  const coverP = q.next() || hero;
  const alb = q.take(10);
  const gbP = q.next() || hero;
  const alt = `Ảnh cưới ${g.name} và ${b.name}`;
  const guest = v.guest === 'Quý Khách' || v.guest === 'bạn' ? 'Quý vị &amp; Gia đình' : v.guest;
  const ceremony = v.schedule.length > 1 ? v.schedule[0] : null;
  const lun = v.lunar ? `( ${v.lunar.replace(/^\(tức /, 'Nhằm ').replace(/\)$/, '')} )` : '';
  const par = (x: typeof g) => `${x.father ? `<p>Ông ${x.father}</p>` : ''}${x.mother ? `<p>Bà ${x.mother}</p>` : ''}`;
  const hasFam = !!(g.father || g.mother || b.father || b.mother);
  const ev = (title: string, t: string, side: string, place: string, addr: string) =>
    `<div class="mdd-ev" data-anim="fadeInUp" data-for="${side}"${side === 'trai' ? ' hidden' : ''}><h3>${title}</h3>${
      v.hasDate
        ? `${t ? `<p class="tm"><span><small>Vào lúc</small> ${t}</span><span>${v.weekday}</span></p>` : ''}<p class="dd"><b>${v.day}</b><span>Tháng ${v.month}<em>${v.yearStr}</em></span></p>${lun ? `<p class="lu">${lun}</p>` : ''}`
        : ''
    }${place ? `<p class="at">Tại</p><p class="pl">${place}</p>` : ''}${addr ? `<p class="ad">${addr}</p>` : ''}${side === 'all' && v.mapUrl ? `<a href="${v.mapUrl}" target="_blank" rel="noopener">${NAV}Chỉ đường</a>` : ''}</div>`;
  const rsvp = rsvpHtml(v)
    .replace('placeholder="Nhập tên của bạn"', 'placeholder="Tên của bạn là gì?"')
    .replace('/> Có, tôi sẽ tham dự', '/>Tôi sẽ đến')
    .replace('/> Tôi bận, rất tiếc không thể tham dự', '/>Rất tiếc, tôi bận')
    .replace('<label data-guests>', '<div data-guests>')
    .replace(
      /Số lượng người tham dự<select name="guestsCount">[\s\S]*?<\/select><\/label>/,
      '<span>Số người tham dự</span><span class="mdd-stp"><button type="button" data-dec aria-label="Bớt một người">−</button><output aria-live="polite">1</output><input type="hidden" name="guestsCount" value="1" /><button type="button" data-inc aria-label="Thêm một người">+</button></span></div>'
    )
    .replace('placeholder="Gửi lời chúc tới hai bạn"', 'placeholder="Lời chúc gửi cô dâu chú rể"');
  const gifts = v.gifts
    .map(
      (x) => `<div class="mdd-gq"><span class="qr">${x.qr ? `<img src="${x.qr}" alt="Mã QR chuyển khoản ${x.bank}" loading="lazy" />` : `<b>${x.number}</b>`}</span><div class="in"><strong>${x.label}</strong>${x.owner ? `<p>${x.owner}</p>` : ''}${x.bank ? `<p>${x.bank}</p>` : ''}<p>${x.number}</p><button type="button" data-copy="${x.number}">Sao chép số tài khoản</button></div></div>`
    )
    .join('');
  const calLink = calendarLink(v);
  const castle = (style: string) => `<span class="mdd-castle" style="${style}">${CASTLE}</span>`;

  const cover = `<div class="intro mdd-cv" data-cover aria-label="Bìa thiệp">
  ${hearts(14, 'mdd-cfall')}
  ${glints([[8, 12, 16], [86, 9, 12], [92, 46, 18], [5, 58, 12], [14, 88, 14], [80, 84, 16], [50, 4, 10], [66, 94, 10]])}
  <div class="mdd-card">
    ${glints([[18, 22, 12], [82, 30, 10], [12, 62, 9], [88, 70, 12]])}
    <span class="mdd-fl cn a">${CORNER}</span><span class="mdd-fl cn b">${CORNER}</span>
    <div class="pw">${coverP ? `<span class="cph">${img(coverP, alt, '', true)}</span>` : ''}<span class="mdd-seal" aria-hidden="true">${HEART}</span></div>
    <div class="tx">
      <h1><span class="mdd-foil">${g.name}</span><span class="and">&amp;</span><span class="mdd-foil">${b.name}</span></h1>
      <p class="dv" aria-hidden="true"><i></i>❦<i></i></p>
      ${v.hasDate ? `<p class="dt">${v.dayNum} tháng ${v.monthIndex + 1}, ${v.yearStr}</p>` : ''}
      <p class="km">Thân mời</p>
      <p class="gu">${guest}</p>
      <button type="button" class="bt" data-open>Mở thiệp<i aria-hidden="true"></i></button>
    </div>
  </div>
</div>`;

  const body = `${cover}
${hearts(12, 'mdd-fall')}
${dust(18)}
<div class="page">
  <section class="mdd-hero">
    ${castle('left:-131px;top:179px;width:638px;height:491px')}
    <span class="eb">${ENV_BACK}</span>
    ${hero ? `<span class="ph"><span class="fr">${img(hero, alt, '', true)}</span></span>` : ''}
    <span class="mdd-fl mdd-sh sp mdd-flt">${SPRIG}</span>
    <span class="ef">${ENV_FRONT}</span>
    <span class="seal">${GOLD_SEAL}</span>
    ${glints([[40, 24, 14], [86, 22, 12], [80, 52, 16], [14, 46, 10], [56, 66, 10]])}
    <span class="amp" aria-hidden="true">&amp;</span>
    <p class="nm" style="top:541px" data-anim="mddBlur"><span class="mdd-foil">${g.name}</span></p>
    <p class="nm" style="top:604px;animation-delay:.7s" data-anim="mddBlur"><span class="mdd-foil">${b.name}</span></p>
  </section>
  <section class="mdd-bx mdd-info" data-anim="mddUnfold">
    <span class="shn" aria-hidden="true"></span>
    <span class="mdd-fl mdd-sh mdd-flt" style="left:306px;top:777px;width:125px;height:300px;animation-duration:5.5s">${SPRIG}</span>
    <h2 data-anim="fadeInUp">Thông tin lễ cưới</h2>
    ${hasFam ? `<div class="mdd-fam" data-anim="fadeIn"><div><h3>Nhà trai</h3>${par(g)}</div><div><h3>Nhà gái</h3>${par(b)}</div></div>` : ''}
    <p class="n" data-anim="mddBlur"><span class="mdd-foil">${g.name}</span></p><p class="r">${g.role}</p>
    <span class="a" aria-hidden="true">&amp;</span>
    <p class="n" data-anim="mddBlur"><span class="mdd-foil">${b.name}</span></p><p class="r">${b.role}</p>
    ${ceremony ? `<div><div class="mdd-sw" role="tablist" aria-label="Xem lễ của nhà gái hoặc nhà trai"><button type="button" role="tab" data-side="gai" aria-selected="true">Nhà gái</button><button type="button" role="tab" data-side="trai" aria-selected="false">Nhà trai</button></div></div>` : ''}
    <p class="k">Thân mời</p>
    <p class="g" data-anim="zoomIn">${guest}</p>
    <p class="t">tham dự tiệc chung vui<br />cùng gia đình chúng tôi</p>
    ${ceremony ? `${ev('Lễ Vu Quy', ceremony.time, 'gai', 'Tư gia nhà gái', '')}${ev('Lễ Thành Hôn', ceremony.time, 'trai', 'Tư gia nhà trai', '')}` : ''}
    ${ev('Tiệc Cưới', v.time, 'all', v.venue, v.address)}
    <button type="button" class="mdd-rb" data-gift-toggle aria-controls="mdd-rsvp" aria-expanded="false">Xác nhận tham dự</button>
    <div class="mdd-rs gift-list" id="mdd-rsvp">${rsvp}</div>
  </section>
  <section class="mdd-dc"><h2 class="mdd-h" data-anim="fadeInUp">Dress code</h2><p>Trang phục dự tiệc</p><div class="sw" data-anim="fadeIn" aria-label="Gợi ý màu trang phục: trắng, be, đỏ đô"><i style="background:#fff;border:1px solid rgba(81,20,25,.16)"></i><i style="background:#d9c7b8"></i><i style="background:#8f1d2c"></i></div></section>
  ${alb.length ? `<section class="mdd-al">${castle('left:-94px;top:11px;width:563px;height:433px')}<h2 class="mdd-h" data-anim="fadeInUp">Album ảnh</h2>
    <div class="mdd-cf" role="region" aria-label="Album ảnh cưới">${alb.map((x, i) => `<button type="button" class="mdd-ci" aria-label="Xem ảnh ${i + 1}">${img(x, `${alt} ${i + 1}`)}</button>`).join('')}</div>
    ${alb.length > 1 ? `<div class="mdd-dots">${alb.map((_, i) => `<button type="button" aria-label="Ảnh ${i + 1}"></button>`).join('')}</div>` : ''}</section>` : ''}
  ${v.hasDate || v.schedule.length ? `<section class="mdd-bx mdd-sc" data-anim="mddUnfold">
    <span class="shn" aria-hidden="true"></span>
    <span class="mdd-fl mdd-sh mdd-flt" style="left:283px;top:-13px;width:99px;height:237px;z-index:2;animation-duration:5.2s">${SPRIG}</span>
    <span class="mdd-fl mdd-sh" style="left:-60px;top:437px;width:79px;height:189px;transform:scaleX(-1)">${SPRIG}</span>
    <h2 data-anim="fadeInUp">Lịch trình ngày cưới</h2>
    ${v.hasDate ? `<div class="mdd-mc" data-anim="fadeInUp"><h3 data-anim="mddWrite">Tháng ${v.monthIndex + 1} / ${v.yearStr}</h3>${monthGrid(v)}</div>${calLink ? `<a class="mdd-cal" href="${calLink}" target="_blank" rel="noopener">Thêm vào lịch</a>` : ''}` : ''}
    ${v.schedule.length ? `<ol class="mdd-tl">${v.schedule.map((s, i) => `<li data-anim="mddSlide" style="animation-delay:${(i % 4) * 0.12}s"><i>${illFor(s.title, i)}</i><time>${s.time}</time><span>${s.title}</span></li>`).join('')}</ol>` : ''}
  </section>` : ''}
  <section class="mdd-gb">
    <span class="mdd-fl mdd-sh" style="left:-30px;bottom:-34px;width:100px;height:136px;z-index:2;rotate:-30deg">${CORNER}</span>
    <h2 class="mdd-h" data-anim="fadeInUp">Sổ lưu bút</h2>
    <p class="s">Ký tên và gửi lời chúc đến chúng tôi — chữ ký của bạn sẽ ở lại trên tấm ảnh này.</p>
    ${gbP ? `<div class="mdd-fr" data-anim="mddTilt"><span>${img(gbP, alt)}</span><a href="${gbP}" download target="_blank" rel="noopener" aria-label="Tải ảnh">${DL}</a></div>` : ''}
    <p class="s" style="margin-top:22px">Để lại một nét chữ ký và đôi lời chúc phúc — mỗi chữ ký sẽ là một kỷ niệm trên tấm ảnh cưới.</p>
    <button type="button" class="bb" data-sign>${PEN}Ký tên &amp; gửi lời chúc</button>
  </section>
  ${v.gifts.length ? `<section class="mdd-gf">${castle('left:-103px;top:93px;width:581px;height:448px')}<h2 class="mdd-h" data-anim="fadeInUp">Hộp mừng cưới</h2><p class="gift-note" data-anim="fadeInUp" style="position:relative">Sự hiện diện của bạn là món quà quý giá nhất đối với chúng tôi</p>
    <button type="button" class="stg" data-gift-toggle aria-controls="mdd-gifts" aria-expanded="false" aria-label="Mở hộp quà mừng">
      <span class="sha" aria-hidden="true"></span>
      <span class="lx b" aria-hidden="true">${ENVELOPE}</span><span class="lx a" aria-hidden="true">${ENVELOPE}</span>
      <span class="tw" aria-hidden="true" style="left:97px;top:4px">✦</span><span class="tw" aria-hidden="true" style="left:281px;top:28px;animation-delay:.6s">✦</span><span class="tw" aria-hidden="true" style="left:70px;top:98px;animation-delay:1.2s;font-size:12px">✦</span><span class="tw" aria-hidden="true" style="left:297px;top:66px;animation-delay:1.7s;font-size:12px">✦</span>
    </button>
    <span class="hint">Nhấn để mở</span>
    <div class="mdd-gl gift-list" id="mdd-gifts">${gifts}</div></section>` : ''}
  <footer class="mdd-ty">${glints([[18, 14, 14], [80, 10, 12], [88, 40, 10], [10, 46, 10]])}<h2 data-anim="mddWrite"><span class="mdd-foil">Thank you</span></h2><p data-anim="fadeInUp">Cảm ơn bạn đã dành tình cảm cho chúng mình! Sự hiện diện của bạn là món quà quý giá nhất, khiến ngày trọng đại của chúng mình thêm trọn vẹn và đáng nhớ.</p></footer>
</div>
${JS}`;

  return documentHtml({ title: `${g.name} &amp; ${b.name} - Thiệp cưới`, fonts: FONTS, css: CSS, body, theme: MAU_DON_DO_ID });
}
