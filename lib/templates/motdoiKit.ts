import type { InviteView } from './shared';
import { HEART_PATH, svgUrl, waxSeal } from './shared';

/*
 * Bộ thành phần chung cho các mẫu dựng lại theo thiệp của motdoi.com.vn (đo ở khổ 375px).
 * Các mẫu bên đó dùng chung một khung: bìa gấp đôi có dấu sáp, bấm vào thì hai cánh trượt ra hai bên; tim hồng rơi
 * suốt trang; nút nhạc tròn góc trái dưới; sổ lưu bút có khung chữ ký; biểu mẫu hồi âm hai nút "Tôi sẽ đến" /
 * "Rất tiếc, tôi bận"; hộp mừng cưới là một hộp quà nhịp đập. Mọi hình vẽ ở đây tự vẽ bằng SVG.
 */

const X = "xmlns='http://www.w3.org/2000/svg'";

export interface GateOptions {
  /** Màu giấy hai cánh bìa. */
  paper: string;
  /** Màu chữ "Save the date" và đường chỉ giữa. */
  ink: string;
  /** Ba sắc của dấu sáp: chính, tối, sáng. */
  seal: [string, string, string];
  /** Font chữ viết tay đã nạp trong mẫu. */
  script: string;
  /** Font chữ in đã nạp trong mẫu. */
  serif: string;
  /** Nhành lá dập nổi in chìm trên giấy. */
  emboss?: boolean;
}

/** Hai chiếc nhẫn lồng nhau và nhành ô liu, hình nổi trên dấu sáp. */
export const SEAL_RINGS = `<circle cx="-3.2" cy="-2.6" r="5" fill="none" stroke-width="1.6"/><circle cx="3.2" cy="-2.6" r="5" fill="none" stroke-width="1.6"/><path d="M-6 8.4C-2 6.2 2 6.2 6 8.4" fill="none" stroke-width="1"/><path d="M-3 7.4l-1.4-1.8M0 6.8l0-2M3 7.4l1.4-1.8" fill="none" stroke-width=".8"/>`;

/** Nhành lá mảnh dập nổi màu trắng ngà, dùng làm nền giấy bìa. */
const EMBOSS = svgUrl(`<svg ${X} viewBox='0 0 120 120'><g fill='none' stroke='#fff' stroke-opacity='.9' stroke-width='1.1' stroke-linecap='round'><path d='M8 70C30 62 52 48 70 28'/><path d='M22 64c-2-7 1-13 7-16M34 58c-1-8 3-13 9-15M46 50c0-8 4-12 10-13M30 62c6 2 12 1 16-4M44 54c6 1 11-1 14-6'/></g><g fill='none' stroke='#000' stroke-opacity='.05' stroke-width='1.1' stroke-linecap='round' transform='translate(.8 .8)'><path d='M8 70C30 62 52 48 70 28'/></g></svg>`);

/** Bìa gấp đôi: hai cánh giấy, chữ "Save the date", đường chỉ đôi và dấu sáp; chạm bất kỳ đâu để mở. */
export function gateHtml(v: InviteView, o: GateOptions): string {
  const seal = waxSeal(o.seal[0], o.seal[1], o.seal[2], SEAL_RINGS, 'md-seal');
  const paper = `background:${o.paper} ${o.emboss === false ? '' : `${EMBOSS} 0 0/150px 150px`}`;
  return `<div class="intro md-gate" data-cover aria-label="Bìa thiệp">
  <div class="md-l" style="${paper}"><p class="md-std" style="font-family:${o.script};color:${o.ink}">Save</p><p class="md-std2" style="font-family:${o.serif};color:${o.ink}">THE DATE</p><i class="md-line" style="border-color:${o.ink}"></i></div>
  <div class="md-r" style="${paper}"><i class="md-line" style="border-color:${o.ink}"></i></div>
  <button type="button" class="md-open" data-open aria-label="Mở thiệp của ${v.groom.name} và ${v.bride.name}"><span class="md-seal">${seal}</span></button>
</div>`;
}

export const GATE_CSS = `
.md-gate{position:fixed;inset:0;z-index:70;pointer-events:auto;transition:visibility 0s linear 2.2s}
.is-open .md-gate{visibility:hidden;pointer-events:none}
.md-gate .md-l,.md-gate .md-r{position:absolute;top:0;bottom:0;box-shadow:0 0 24px rgba(0,0,0,.14);transition:transform 2s cubic-bezier(.55,.1,.3,1)}
.md-gate .md-l{left:0;width:58%;z-index:1}
.md-gate .md-r{right:0;width:50%}
.is-open .md-gate .md-l{transform:translateX(-105%)}
.is-open .md-gate .md-r{transform:translateX(105%)}
.md-gate .md-line{position:absolute;top:0;bottom:0;right:14px;width:7px;border-left:1px solid;border-right:1px solid;opacity:.55}
.md-gate .md-r .md-line{right:auto;left:12px}
.md-gate .md-std{position:absolute;left:-8px;top:150px;font-size:76px;line-height:80px;rotate:-6deg}
.md-gate .md-std2{position:absolute;left:4px;top:230px;font-size:30px;letter-spacing:.06em}
.md-gate .md-open{position:absolute;inset:0;z-index:2;border:0;background:none;cursor:pointer}
.md-gate .md-seal{position:absolute;left:calc(58% - 46px);top:46%;width:86px;height:86px;transition:transform 2s cubic-bezier(.55,.1,.3,1),opacity .6s ease 1.4s;filter:drop-shadow(0 4px 6px rgba(0,0,0,.25))}
.md-gate .md-seal svg{width:100%;height:100%}
.is-open .md-gate .md-seal{transform:translateX(-260px);opacity:0}
`;

/** Tim hồng rơi khắp trang (tim đặc lẫn tim viền), lặp mãi. */
export function heartFallHtml(color = '#e58a9a', n = 14): string {
  const items = Array.from({ length: n }, (_, i) => {
    const size = 9 + ((i * 5) % 10);
    const dur = 9 + ((i * 7) % 8);
    const delay = -((i * 2.3) % dur);
    const outline = i % 3 === 1;
    return `<i style="left:${(i * 41 + 5) % 97}%;width:${size}px;height:${size}px;animation-duration:${dur}s;animation-delay:${delay.toFixed(1)}s;--sw:${((i % 5) - 2) * 14}px"><svg viewBox="0 0 24 24"><path d="${HEART_PATH}" ${outline ? `fill="none" stroke="${color}" stroke-width="1.8"` : `fill="${color}"`}/></svg></i>`;
  }).join('');
  return `<div class="md-fall" aria-hidden="true">${items}</div>`;
}

export const FALL_CSS = `
.md-fall{position:fixed;inset:0;z-index:40;pointer-events:none;overflow:hidden}
.md-fall i{position:absolute;top:-24px;display:block;opacity:.85;animation:mdFall linear infinite}
.md-fall svg{display:block;width:100%;height:100%}
@keyframes mdFall{0%{transform:translate(0,0) rotate(0)}50%{transform:translate(var(--sw),52vh) rotate(160deg)}100%{transform:translate(0,108vh) rotate(320deg)}}
@media (prefers-reduced-motion:reduce){.md-fall{display:none}}
`;

/** Nốt nhạc nhún nhẹ trong nút nhạc tròn. */
export const NOTE_SVG = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/></svg>';

/** Hộp quà buộc nơ, vẽ bằng SVG. */
export function giftBoxSvg(box: string, lid: string, ribbon: string): string {
  return `<svg viewBox="0 0 200 200" aria-hidden="true"><ellipse cx="100" cy="186" rx="70" ry="7" fill="#000" opacity=".08"/><rect x="38" y="86" width="124" height="96" rx="3" fill="${box}" stroke="#000" stroke-opacity=".12"/><rect x="38" y="86" width="40" height="96" fill="#000" opacity=".04"/><rect x="30" y="68" width="140" height="26" rx="3" fill="${lid}" stroke="#000" stroke-opacity=".12"/><rect x="90" y="68" width="20" height="114" fill="${ribbon}"/><path d="M100 68C84 40 52 40 58 58C62 70 86 70 100 68ZM100 68C116 40 148 40 142 58C138 70 114 70 100 68Z" fill="${ribbon}"/><path d="M100 68C88 48 68 46 66 56M100 68C112 48 132 46 134 56" fill="none" stroke="#000" stroke-opacity=".12" stroke-width="1.4"/><path d="M96 70L82 100M104 70L118 100" stroke="${ribbon}" stroke-width="6" stroke-linecap="round"/><rect x="38" y="94" width="124" height="4" fill="#000" opacity=".08"/></svg>`;
}

/** Ảnh nền giấy kem có thớ mịn, dùng làm nền trang. */
export const PAPER = svgUrl(`<svg ${X} width='200' height='200'><filter id='p'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' seed='3'/><feColorMatrix values='0 0 0 0 .55  0 0 0 0 .5  0 0 0 0 .42  0 0 0 .07 0'/></filter><rect width='200' height='200' filter='url(#p)'/></svg>`);

/** Lời chúc mẫu của sổ lưu bút; chỉ hiện trên thiệp xem thử, không bao giờ hiện trên thiệp thật. */
export const SAMPLE_WISHES: [string, string, string][] = [
  ['Gia đình cô Ba', '18/08/2026', 'Chúc hai con trăm năm hạnh phúc, mãi yêu thương và đồng hành cùng nhau'],
  ['Hội bạn thân', '17/08/2026', 'Chúc mừng ngày vui của hai bạn. Hạnh phúc thật nhiều nhé!'],
];

/** Lịch tháng dạng bảng như bản gốc: tiêu đề T2…CN, ngày cưới nằm trong tim. */
export function monthTable(v: InviteView, heart: string): string {
  if (!v.hasDate) return '';
  const lead = (new Date(v.year, v.monthIndex, 1).getDay() + 6) % 7;
  const n = new Date(v.year, v.monthIndex + 1, 0).getDate();
  const cells: string[] = [];
  for (let i = 0; i < lead; i++) cells.push('<td></td>');
  for (let d = 1; d <= n; d++) cells.push(d === v.dayNum ? `<td class="is-day" aria-label="Ngày cưới ${d}"><span class="hb" aria-hidden="true">${heart}</span><b>${d}</b></td>` : `<td>${d}</td>`);
  while (cells.length % 7) cells.push('<td></td>');
  const rows = Array.from({ length: cells.length / 7 }, (_, i) => `<tr>${cells.slice(i * 7, i * 7 + 7).join('')}</tr>`).join('');
  return `<table class="mt" aria-label="Lịch tháng ${Number(v.month)} năm ${v.yearStr}"><thead><tr>${['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table>`;
}

export const MONTHS_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** Chữ viết tắt tên đôi (chữ cái đầu của tên gọi). */
export const initials = (v: InviteView) => [v.groom.name, v.bride.name].map((n) => (n.trim().split(/\s+/).pop() || '').charAt(0).toUpperCase());
