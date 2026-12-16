import type { WeddingConfig } from '../types';
import { solarToLunar } from '../lunar';
import { samplesFor } from './samples';
import { BANKS } from '../myWedding';

/**
 * Phần dùng chung cho các mẫu thiệp dựng bằng hàm (Hồng Pastel, Kem Hoa Cúc, Hoa Hồng Đỏ):
 * chuẩn hoá dữ liệu cưới thành một "view" đã thoát ký tự, các khối HTML lặp lại
 * (lịch, đếm ngược, xác nhận tham dự, quà mừng) và đoạn script chạy trong iframe.
 */

/**
 * Chữ người dùng nhập được chèn thẳng vào HTML (và vào chuỗi thay thế của replace() ở mẫu Song Hỷ),
 * nên phải vô hiệu cả ký tự HTML lẫn "$" trước khi dùng.
 */
const ENTITIES: Record<string, string> = {
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;', '`': '&#96;', '$': '&#36;', '\\': '&#92;',
};
export const esc = (v: string) => v.replace(/[&<>"'`$\\]/g, (c) => ENTITIES[c]);
export function escDeep<T>(v: T): T {
  if (typeof v === 'string') return esc(v) as T;
  if (Array.isArray(v)) return v.map(escDeep) as T;
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, escDeep(x)])) as T;
  return v;
}

const CAN = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'];
const CHI = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];

/** Ngày âm lịch Việt Nam, tự tính nên máy chủ và trình duyệt luôn ra cùng một kết quả. */
export function lunarText(d: Date): string {
  if (Number.isNaN(d.getTime())) return '';
  const l = solarToLunar(d.getDate(), d.getMonth() + 1, d.getFullYear());
  return `(tức ngày ${l.day} tháng ${l.month}${l.leap ? ' nhuận' : ''} năm ${CAN[(l.year + 6) % 10]} ${CHI[(l.year + 8) % 12]})`;
}

export const WEEKDAYS = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
const MONTHS_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export interface ViewPerson {
  name: string;
  fullName: string;
  father: string;
  mother: string;
  role: string;
}

export interface ViewGift {
  label: string;
  bank: string;
  number: string;
  owner: string;
  qr: string;
}

/** Mọi chuỗi trong view đã được thoát ký tự, chèn thẳng vào HTML được. */
export interface InviteView {
  guest: string;
  /** Thiệp do cặp đôi tự làm: không bao giờ hiện ảnh hay chữ mẫu. */
  real: boolean;
  groom: ViewPerson;
  bride: ViewPerson;
  /** Ngày giờ dạng ISO cho đồng hồ đếm ngược; rỗng khi chưa có ngày. */
  iso: string;
  hasDate: boolean;
  year: number;
  /** Tháng 0-11, dùng để dựng lịch */
  monthIndex: number;
  dayNum: number;
  day: string;
  month: string;
  monthEn: string;
  yearStr: string;
  weekday: string;
  time: string;
  lunar: string;
  venue: string;
  address: string;
  mapUrl: string;
  mapEmbed: string;
  schedule: { time: string; title: string }[];
  quote: string;
  photos: { hero: string; bride: string; groom: string; walk: string; rings: string; album: string[] };
  gifts: ViewGift[];
}

/** Lịch trình mẫu bám theo giờ cưới: đón khách trước 30 phút, khai tiệc sau 30 phút. */
const sampleSchedule = (d: Date) => {
  const at = (min: number) => {
    const t = new Date(d.getTime() + min * 60000);
    return `${String(t.getHours()).padStart(2, '0')}:${String(t.getMinutes()).padStart(2, '0')}`;
  };
  return [
    { time: at(-30), title: 'Đón khách' },
    { time: at(0), title: 'Lễ thành hôn' },
    { time: at(30), title: 'Khai tiệc' },
  ];
};
const SAMPLE_QUOTE =
  'Cảm ơn bạn đã dành thời gian quý báu để cùng chúng mình chung vui trong ngày đặc biệt này. Thật vinh hạnh khi được chia sẻ niềm hạnh phúc của chúng mình cùng bạn.';

/** Chỉ nhận ảnh https hoặc đường dẫn trong site. */
const okUrl = (v?: string) => {
  const s = typeof v === 'string' ? v.trim() : '';
  return /^https:\/\/[^\s"'<>]+$/.test(s) || /^\/(?!\/)[^\s"'<>]*$/.test(s) ? s : '';
};
/** Mã VietQR dựng từ tên ngân hàng và số tài khoản, khi tài khoản chưa có ảnh QR riêng. */
const vietQr = (bank = '', number = '', owner = '') => {
  const key = (x: string) => x.toLowerCase().replace(/[^a-z0-9]/g, '');
  const b = key(bank);
  const code = b && Object.keys(BANKS).find((k) => b.startsWith(key(BANKS[k])) || b.startsWith(k));
  const num = number.replace(/\s+/g, '');
  if (!code || !/^\d{6,19}$/.test(num)) return '';
  return `https://img.vietqr.io/image/${code}-${num}-compact2.png?addInfo=Mung%20cuoi${owner ? `&accountName=${encodeURIComponent(owner)}` : ''}`;
};
/** Ảnh mẫu thì không hiện trên thiệp thật; ảnh mẫu trình sửa gắn đuôi #o=<ô> để chỉ chỗ đặt ảnh thì vẫn hiện. */
const isSample = (src: string) => !src.includes('#o=') && (src.startsWith('/assets/images/') || src.startsWith('/assets/stock/'));

/** Chuẩn hoá cấu hình cưới thành dữ liệu sẵn sàng cho mẫu. */
export function buildView(raw: WeddingConfig, rawGuest = 'Quý Khách'): InviteView {
  const invite = raw.invite;
  const real = !!invite;

  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?/.exec(raw.weddingDate || '');
  const iso = isoMatch ? `${isoMatch[1]}-${isoMatch[2]}-${isoMatch[3]}T${isoMatch[4] || '10'}:${isoMatch[5] || '30'}:00` : real ? '' : '2027-02-14T10:30:00';
  const date = iso ? new Date(iso) : null;
  const hasDate = !!date && !isNaN(date.getTime());
  const d = hasDate ? date! : new Date(2027, 1, 14, 10, 30);

  const person = (p: WeddingConfig['groom'] | undefined, fallback: string, role: string): ViewPerson => ({
    name: p?.name || fallback,
    fullName: p?.fullName || p?.name || fallback,
    father: p?.fatherName || p?.father || '',
    mother: p?.motherName || p?.mother || '',
    role,
  });

  const SAMPLE = samplesFor(raw.theme);
  // Ô ảnh nào chưa thay (hoặc đã xoá) thì dùng ảnh mẫu của mẫu thiệp, để thiệp luôn đủ ảnh như bản demo
  const own = (src: string) => !!src && !isSample(src);
  const photo = (key: 'hero' | 'bride' | 'groom' | 'walk' | 'rings') => {
    const src = okUrl(raw.images?.[key]);
    return own(src) ? src : SAMPLE[key];
  };
  // Album giữ đúng vị trí từng ô: ô trống lấy ảnh mẫu cùng vị trí
  const albumSrc = (raw.albumPhotos || []).map((p) => okUrl(p?.src));
  const album = !albumSrc.some(own)
    ? SAMPLE.album
    : Array.from({ length: Math.max(albumSrc.length, Math.min(SAMPLE.album.length, 15)) }, (_, i) => (own(albumSrc[i] || '') ? albumSrc[i] : SAMPLE.album[i] || '')).filter(Boolean);

  const venue = real ? invite!.venue : raw.ceremonyGroom?.venue || 'Trung tâm tiệc cưới';
  const address = real ? invite!.address : raw.ceremonyGroom?.address || '';
  const mapRaw = real ? invite!.mapUrl : raw.ceremonyGroom?.mapUrl || '';
  const mapUrl = /^https:\/\//.test(mapRaw) ? mapRaw : address ? `https://maps.google.com/?q=${encodeURIComponent(address)}` : '';
  const mapQuery = address || venue;
  const mapEmbed = mapQuery ? `https://maps.google.com/maps?q=${encodeURIComponent(mapQuery)}&z=15&output=embed` : '';

  let gifts: ViewGift[];
  if (raw.bankAccounts && raw.bankAccounts.length) {
    gifts = raw.bankAccounts
      .filter((b) => b.accountNumber)
      .slice(0, 2)
      .map((b) => ({ label: b.role === 'bride' ? 'Cô dâu' : b.role === 'groom' ? 'Chú rể' : 'Hộp mừng cưới', bank: b.bankName || '', number: b.accountNumber || '', owner: b.accountName || '', qr: okUrl(b.qrCode) || vietQr(b.bankName, b.accountNumber, b.accountName) }));
  } else if (!real) {
    gifts = [
      { p: raw.groom, label: 'Chú rể' },
      { p: raw.bride, label: 'Cô dâu' },
    ]
      .filter(({ p }) => p?.bankNumber)
      .map(({ p, label }) => ({ label, bank: p.bankName, number: p.bankNumber, owner: p.bankAccountName, qr: vietQr(p.bankName, p.bankNumber, p.bankAccountName) }));
  } else gifts = [];

  const time = hasDate ? `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}` : '';

  return escDeep<InviteView>({
    guest: rawGuest || 'Quý Khách',
    real,
    groom: person(raw.groom, 'Chú Rể', invite?.groomRole || 'Chú rể'),
    bride: person(raw.bride, 'Cô Dâu', invite?.brideRole || 'Cô dâu'),
    iso: hasDate ? iso : '',
    hasDate,
    year: d.getFullYear(),
    monthIndex: d.getMonth(),
    dayNum: d.getDate(),
    day: String(d.getDate()).padStart(2, '0'),
    month: String(d.getMonth() + 1).padStart(2, '0'),
    monthEn: MONTHS_EN[d.getMonth()],
    yearStr: String(d.getFullYear()),
    weekday: WEEKDAYS[d.getDay()],
    time,
    lunar: hasDate ? lunarText(d) : '',
    venue,
    address,
    mapUrl,
    mapEmbed,
    schedule: (real ? invite!.schedule : sampleSchedule(d)).filter((r) => r.time || r.title),
    quote: raw.coupleQuote?.trim() || (real ? '' : SAMPLE_QUOTE),
    photos: { hero: photo('hero'), bride: photo('bride'), groom: photo('groom'), walk: photo('walk'), rings: photo('rings'), album },
    gifts,
  });
}

/** Lấy ảnh lần lượt, không lặp; hết ảnh thì trả về chuỗi rỗng để khối đó tự ẩn. */
export function photoQueue(v: InviteView, skip: string[] = []) {
  const pool = pickPhotos(v).filter((s) => !skip.includes(s));
  let k = 0;
  return {
    next: () => pool[k++] || '',
    take: (n: number) => { const out = pool.slice(k, k + n); k += out.length; return out; },
    left: () => pool.length - k,
  };
}

/** Dải ảnh tự trượt, chạm để dừng. */
export function slideHtml(photos: string[], alt: string, cls = ''): string {
  if (photos.length < 2) return '';
  return `<div class="slide ${cls}" data-autoslide tabindex="0" role="region" aria-label="${alt}">${photos.map((s, i) => `<img src="${s}" alt="${alt} ${i + 1}" loading="lazy" decoding="async" />`).join('')}</div>`;
}

/** Ảnh lớn + hàng ảnh nhỏ, chạm ảnh nhỏ để xem. */
/** Slider chuyển mờ giữa các ảnh. */
export function fadeShowHtml(photos: string[], alt: string, cls = 'fade'): string {
  if (!photos.length) return '';
  return `<div class="${cls}" data-fade role="region" aria-label="${alt}">${photos.map((s, i) => `<img src="${s}" alt="${alt} ${i + 1}" loading="lazy" decoding="async" />`).join('')}</div>`;
}

/** Slider trượt-thu-phóng: ảnh mới trượt vào từ phải và thu từ 1.5 lần, ảnh cũ trượt ra trái. */
export function zoomShowHtml(photos: string[], alt: string, cls = 'show'): string {
  if (photos.length < 1) return '';
  return `<div class="${cls}" data-show role="region" aria-label="${alt}">${photos.map((s, i) => `<img src="${s}" alt="${alt} ${i + 1}" loading="lazy" decoding="async" />`).join('')}</div>`;
}

export function galleryHtml(photos: string[], alt: string): string {
  if (photos.length < 3) return '';
  return `<div class="gal" data-gallery><img data-main src="${photos[0]}" alt="${alt} 1" loading="lazy" decoding="async" /><div class="thumbs">${photos.map((s, i) => `<button type="button" data-thumb aria-pressed="${i === 0}" aria-label="Xem ảnh ${i + 1}"><img src="${s}" alt="${alt} ${i + 1}" loading="lazy" decoding="async" /></button>`).join('')}</div></div>`;
}

/** Ảnh thứ n trong bộ ảnh của thiệp: album trước, rồi tới ảnh lẻ. */
export function pickPhotos(v: InviteView): string[] {
  const p = v.photos;
  return [...p.album, p.hero, p.walk, p.bride, p.groom, p.rings].filter((s, i, a) => s && a.indexOf(s) === i);
}

export const img = (src: string, alt: string, cls = '', eager = false) =>
  src ? `<img${cls ? ` class="${cls}"` : ''} src="${src}" alt="${alt}"${eager ? '' : ' loading="lazy"'} decoding="async" />` : '';

/** Lịch tháng cưới, tuần bắt đầu từ thứ Hai, ngày cưới được đánh dấu. */
export function calendarHtml(v: InviteView, mark = heartSvg()): string {
  if (!v.hasDate) return '';
  const first = new Date(v.year, v.monthIndex, 1).getDay();
  const lead = (first + 6) % 7;
  const days = new Date(v.year, v.monthIndex + 1, 0).getDate();
  const head = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((h) => `<span class="cal-h" aria-hidden="true">${h}</span>`).join('');
  const cells: string[] = [];
  for (let i = 0; i < lead; i++) cells.push('<span class="cal-d is-empty" aria-hidden="true"></span>');
  for (let n = 1; n <= days; n++) {
    cells.push(
      n === v.dayNum
        ? `<span class="cal-d is-day" aria-label="Ngày cưới ${n}"><i aria-hidden="true">${mark}</i><b>${n}</b></span>`
        : `<span class="cal-d">${n}</span>`
    );
  }
  return `<div class="cal" role="group" aria-label="Lịch tháng ${v.monthIndex + 1} năm ${v.year}">${head}${cells.join('')}</div>`;
}

/** Bốn ô đếm ngược; script tự cập nhật theo data-countdown. */
export function countdownHtml(v: InviteView, cls = 'cd'): string {
  if (!v.iso) return '';
  const cell = (k: string, label: string) => `<div class="${cls}-cell"><b data-cd="${k}">00</b><span>${label}</span></div>`;
  return `<div class="${cls}" data-countdown="${v.iso}" role="timer" aria-label="Thời gian đến ngày cưới">${cell('d', 'ngày')}${cell('h', 'giờ')}${cell('m', 'phút')}${cell('s', 'giây')}</div>`;
}

export function scheduleHtml(v: InviteView, cls = 'tl'): string {
  if (!v.schedule.length) return '';
  return `<ol class="${cls}">${v.schedule.map((r) => `<li data-reveal><time>${r.time}</time><span>${r.title}</span></li>`).join('')}</ol>`;
}

export function rsvpHtml(v: InviteView, title = 'Xác nhận tham dự'): string {
  const opts = Array.from({ length: 10 }, (_, i) => `<option value="${i + 1}">${i + 1} người</option>`).join('');
  return `<form class="rsvp" data-rsvp novalidate>
    <h3>${title}</h3>
    <label>Họ và tên<input name="name" type="text" autocomplete="name" maxlength="60" placeholder="Nhập tên của bạn" value="${v.guest === 'Quý Khách' || v.guest === 'bạn' || v.guest === 'Tên Khách' ? '' : v.guest}" required /></label>
    <fieldset><legend>Bạn là khách của</legend>
      <label class="opt"><input type="radio" name="side" value="Nhà Trai" checked /> Nhà trai</label>
      <label class="opt"><input type="radio" name="side" value="Nhà Gái" /> Nhà gái</label>
    </fieldset>
    <fieldset><legend>Bạn sẽ tham dự chứ?</legend>
      <label class="opt"><input type="radio" name="attending" value="yes" checked /> Có, tôi sẽ tham dự</label>
      <label class="opt"><input type="radio" name="attending" value="no" /> Tôi bận, rất tiếc không thể tham dự</label>
    </fieldset>
    <label data-guests>Số lượng người tham dự<select name="guestsCount">${opts}</select></label>
    <label>Lời chúc<textarea name="message" rows="3" maxlength="300" placeholder="Gửi lời chúc tới hai bạn"></textarea></label>
    <button type="submit">Gửi xác nhận</button>
    <p class="rsvp-status" role="status" aria-live="polite"></p>
  </form>`;
}

/** Chữ chung cho phần mừng cưới ở mọi mẫu. */
export const GIFT_TITLE = 'Hộp mừng cưới';
export const GIFT_NOTE = 'Sự hiện diện của bạn là món quà quý giá nhất đối với chúng tôi';

export function giftsHtml(v: InviteView, photoFor?: (g: ViewGift, i: number) => string, note = true): string {
  if (!v.gifts.length) return '';
  return (note ? `<p class="gift-note">${GIFT_NOTE}</p>` : '') + v.gifts
    .map(
      (g, i) => `<div class="gift" data-reveal>
      ${photoFor ? photoFor(g, i) : ''}
      <div class="gift-card">
        <p class="gift-label">${g.label}</p>
        ${g.owner ? `<p class="gift-owner">${g.owner}</p>` : ''}
        <p class="gift-bank">${g.bank}${g.bank ? ': ' : ''}<b>${g.number}</b></p>
        ${g.qr ? `<img class="gift-qr" src="${g.qr}" alt="Mã QR chuyển khoản ${g.bank}" loading="lazy" />` : ''}
        <button type="button" class="gift-copy" data-copy="${g.number}">Sao chép số tài khoản</button>
      </div>
    </div>`
    )
    .join('');
}

/** Khối Hộp mừng cưới đầy đủ (tiêu đề, lời nhắn, mã QR, số tài khoản) cho mẫu chưa có phần mừng cưới riêng. */
export function giftBoxHtml(v: InviteView): string {
  if (!v.gifts.length) return '';
  return `<section class="gbox" aria-labelledby="gbox-t"><h2 id="gbox-t" data-anim="fadeInUp">${GIFT_TITLE}</h2><p class="gbox-n" data-anim="fadeInUp">${GIFT_NOTE}</p>${v.gifts
    .map(
      (g) => `<div class="gbox-c" data-anim="fadeInUp">${g.qr ? `<img src="${g.qr}" alt="Mã QR chuyển khoản ${g.bank}" loading="lazy" />` : ''}<div><p class="gbox-l">${g.label}</p>${g.owner ? `<p class="gbox-o">${g.owner}</p>` : ''}<p class="gbox-b">${g.bank}${g.bank ? ' · ' : ''}<b>${g.number}</b></p><button type="button" data-copy="${g.number}">Sao chép số tài khoản</button></div></div>`
    )
    .join('')}</section>`;
}

export function mapHtml(v: InviteView, cls = 'map'): string {
  if (!v.mapEmbed) return '';
  return `<div class="${cls}"><iframe title="Bản đồ ${v.venue}" src="${v.mapEmbed}" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe></div>`;
}

/** Ẩn các khối có data-need khi không có dữ liệu (phòng khi mẫu quên kiểm tra). */
export const BASE_CSS = `
*,*::before,*::after{margin:0;padding:0;box-sizing:border-box}
html{-webkit-text-size-adjust:100%;scroll-behavior:smooth}
html:not(.is-open){overflow:hidden}
body{min-height:100vh;overflow-x:hidden;-webkit-font-smoothing:antialiased;font-variant-numeric:lining-nums}
img{display:block;max-width:100%}
button,input,select,textarea{font:inherit;color:inherit}
h1,h2,h3,h4,p{color:inherit}
button{cursor:pointer}
:focus-visible{outline:2px solid currentColor;outline-offset:3px}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.page{position:relative;max-width:480px;margin:0 auto;overflow:hidden}
[data-reveal]{opacity:0;transform:translateY(24px);transition:opacity .8s ease,transform .8s cubic-bezier(.2,.7,.2,1)}
[data-reveal].in{opacity:1;transform:none}
.cal{display:grid;grid-template-columns:repeat(7,1fr);gap:6px 0;text-align:center}
.cd-cell{text-align:center}
.cal-h{font-size:12px;opacity:.6;letter-spacing:.04em}
.cal-d{position:relative;display:grid;place-items:center;height:34px;font-size:14px}
.cal-d.is-day i{position:absolute;inset:0;display:grid;place-items:center;font-style:normal;font-size:34px;line-height:1}
.cal-d.is-day i svg{width:1.1em;height:1.1em;display:block;rotate:-6deg}
.hd-heart{display:inline-block;width:1em;height:1em;vertical-align:-.12em}
.hd-seal{display:block;width:100%;height:100%;overflow:visible}
.hd-wreath{position:absolute;inset:-12%;width:124%;height:124%;pointer-events:none}
.cal-d.is-day b{position:relative;color:#fff;font-size:13px}
.rsvp{display:grid;gap:14px;text-align:left}
.rsvp h3{text-align:center}
.rsvp label{display:grid;gap:6px;font-size:14px}
.rsvp fieldset{border:0;display:grid;gap:8px;font-size:14px}
.rsvp legend{margin-bottom:6px}
.rsvp .opt{display:flex;gap:10px;align-items:center}
.rsvp input[type=text],.rsvp select,.rsvp textarea{width:100%;padding:11px 12px;border-radius:8px;border:1px solid rgba(0,0,0,.18);background:#fff;font-size:15px}
.rsvp input[type=radio]{width:18px;height:18px}
.rsvp button[type=submit]{padding:12px;border:0;border-radius:8px;font-weight:600}
.rsvp button[disabled]{opacity:.6;cursor:progress}
.rsvp-status{min-height:1.2em;text-align:center;font-size:14px}
.gift-note{text-align:center;font-size:14px;line-height:1.6;margin:0 auto 14px;max-width:320px;opacity:.85}
.gbox{margin:56px auto 24px;padding:0 20px;max-width:420px;text-align:center}
.gbox h2{font-size:30px;font-weight:400;margin:0 0 8px;line-height:1.25}
.gbox-n{font-size:14px;line-height:1.6;margin:0 auto 20px;max-width:320px;opacity:.85}
.gbox-c{display:flex;gap:16px;align-items:center;text-align:left;padding:14px;margin-top:14px;border:1px solid currentColor;border-color:color-mix(in srgb,currentColor 22%,transparent);border-radius:14px;background:rgba(255,255,255,.72)}
.gbox-c img{flex:none;width:116px;height:116px;object-fit:contain;border-radius:8px;background:#fff}
.gbox-c>div{display:grid;gap:4px;min-width:0}
.gbox-l{font-size:12px;letter-spacing:.12em;text-transform:uppercase;opacity:.75}
.gbox-o{font-size:16px;font-weight:600;overflow-wrap:anywhere}
.gbox-b{font-size:14px;overflow-wrap:anywhere}
.gbox-c button{justify-self:start;min-height:44px;margin-top:4px;padding:0 16px;border-radius:999px;border:1px solid currentColor;background:transparent;color:inherit;font:inherit;font-size:13px;cursor:pointer}
.gbox-c button:focus-visible{outline:2px solid currentColor;outline-offset:2px}
@media (max-width:360px){.gbox-c{flex-direction:column;text-align:center}.gbox-c>div{justify-items:center}.gbox-c button{justify-self:center}}
.gift-copy{border:0;background:none;text-decoration:underline;text-underline-offset:3px;font-size:13px;padding:4px 0}


.slide{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none}
.slide::-webkit-scrollbar{display:none}
.slide > *{flex:0 0 100%;scroll-snap-align:center}
.gal [data-main]{width:100%;aspect-ratio:2/3;object-fit:cover;display:block}
.gal .thumbs{display:flex;gap:8px;overflow-x:auto;padding:10px 0;scrollbar-width:none}
.gal .thumbs button{flex:0 0 62px;height:62px;padding:0;border:2px solid transparent;background:none;border-radius:4px;overflow:hidden}
.gal .thumbs button[aria-pressed=true]{border-color:currentColor}
.gal .thumbs img{width:100%;height:100%;object-fit:cover}
/* Hiệu ứng vào cảnh kiểu animate.css: đặt data-anim="fadeInUp" ... trên phần tử, chạy 1.5s khi cuộn tới */
[data-anim]{opacity:0}
[data-anim].in{opacity:1;animation-duration:1.5s;animation-fill-mode:both;animation-timing-function:ease}
[data-anim="fadeIn"].in{animation-name:zFadeIn}
[data-anim="fadeInUp"].in{animation-name:zFadeInUp}
[data-anim="fadeInLeft"].in{animation-name:zFadeInLeft}
[data-anim="fadeInRight"].in{animation-name:zFadeInRight}
[data-anim="zoomIn"].in{animation-name:zZoomIn}
[data-anim="zoomOut"].in{animation-name:zZoomOut}
[data-anim="slideInUp"].in{animation-name:zSlideInUp}
[data-anim="slideInLeft"].in{animation-name:zSlideInLeft}
[data-anim="slideInRight"].in{animation-name:zSlideInRight}
[data-anim="bounceIn"].in{animation-name:zBounceIn}
[data-anim="fadeInDown"].in{animation-name:zFadeInDown}
[data-anim="slideInDown"].in{animation-name:zSlideInDown}
[data-anim="zoomInUp"].in{animation-name:zZoomInUp}
[data-anim="zoomInDown"].in{animation-name:zZoomInDown}
[data-anim="flipInX"].in{animation-name:zFlipInX;backface-visibility:visible}
[data-anim="flipInY"].in{animation-name:zFlipInY;backface-visibility:visible}
[data-anim="rollIn"].in{animation-name:zRollIn}
[data-anim="rotateIn"].in{animation-name:zRotateIn}
[data-anim="rotateInDownLeft"].in{animation-name:zRotDL}
[data-anim="rotateInDownRight"].in{animation-name:zRotDR}
[data-anim="rotateInUpLeft"].in{animation-name:zRotUL}
[data-anim="rotateInUpRight"].in{animation-name:zRotUR}
[data-anim="lightSpeedInLeft"].in{animation-name:zLightL;animation-timing-function:ease-out}
[data-anim="lightSpeedInRight"].in{animation-name:zLightR;animation-timing-function:ease-out}
[data-anim="backInUp"].in{animation-name:zBackInUp}
[data-anim="backInDown"].in{animation-name:zBackInDown}
[data-anim="backInLeft"].in{animation-name:zBackInLeft}
[data-anim="backInRight"].in{animation-name:zBackInRight}
[data-anim="jackInTheBox"].in{animation-name:zJack}
[data-anim="pulse"].in{animation-name:zPulseOnce}
[data-anim="swing"].in{animation-name:zSwing;transform-origin:top center}
[data-anim="tada"].in{animation-name:zTada}
.d5.in{animation-delay:.5s!important}
.d1.in{animation-delay:1s!important}
@keyframes zFadeInDown{from{opacity:0;transform:translate3d(0,-40px,0)}to{opacity:1;transform:none}}
@keyframes zSlideInDown{from{opacity:0;transform:translate3d(0,-100%,0)}to{opacity:1;transform:none}}
@keyframes zZoomInUp{from{opacity:0;transform:scale3d(.1,.1,.1) translate3d(0,1000px,0)}60%{opacity:1;transform:scale3d(.475,.475,.475) translate3d(0,-60px,0)}to{opacity:1;transform:none}}
@keyframes zZoomInDown{from{opacity:0;transform:scale3d(.1,.1,.1) translate3d(0,-1000px,0)}60%{opacity:1;transform:scale3d(.475,.475,.475) translate3d(0,60px,0)}to{opacity:1;transform:none}}
@keyframes zFlipInX{from{opacity:0;transform:perspective(400px) rotateX(90deg)}40%{transform:perspective(400px) rotateX(-20deg)}60%{opacity:1;transform:perspective(400px) rotateX(10deg)}80%{transform:perspective(400px) rotateX(-5deg)}to{opacity:1;transform:perspective(400px)}}
@keyframes zFlipInY{from{opacity:0;transform:perspective(400px) rotateY(90deg)}40%{transform:perspective(400px) rotateY(-20deg)}60%{opacity:1;transform:perspective(400px) rotateY(10deg)}80%{transform:perspective(400px) rotateY(-5deg)}to{opacity:1;transform:perspective(400px)}}
@keyframes zRollIn{from{opacity:0;transform:translate3d(-100%,0,0) rotate(-120deg)}to{opacity:1;transform:none}}
@keyframes zRotateIn{from{opacity:0;transform:rotate(-200deg)}to{opacity:1;transform:none}}
@keyframes zRotDL{from{opacity:0;transform-origin:left bottom;transform:rotate(-45deg)}to{opacity:1;transform-origin:left bottom;transform:none}}
@keyframes zRotDR{from{opacity:0;transform-origin:right bottom;transform:rotate(45deg)}to{opacity:1;transform-origin:right bottom;transform:none}}
@keyframes zRotUL{from{opacity:0;transform-origin:left bottom;transform:rotate(45deg)}to{opacity:1;transform-origin:left bottom;transform:none}}
@keyframes zRotUR{from{opacity:0;transform-origin:right bottom;transform:rotate(-90deg)}to{opacity:1;transform-origin:right bottom;transform:none}}
@keyframes zLightL{from{opacity:0;transform:translate3d(-100%,0,0) skewX(30deg)}60%{opacity:1;transform:skewX(-20deg)}80%{transform:skewX(5deg)}to{opacity:1;transform:none}}
@keyframes zLightR{from{opacity:0;transform:translate3d(100%,0,0) skewX(-30deg)}60%{opacity:1;transform:skewX(20deg)}80%{transform:skewX(-5deg)}to{opacity:1;transform:none}}
@keyframes zBackInUp{0%{opacity:.7;transform:translateY(1200px) scale(.7)}80%{opacity:.7;transform:translateY(0) scale(.7)}to{opacity:1;transform:none}}
@keyframes zBackInDown{0%{opacity:.7;transform:translateY(-1200px) scale(.7)}80%{opacity:.7;transform:translateY(0) scale(.7)}to{opacity:1;transform:none}}
@keyframes zBackInLeft{0%{opacity:.7;transform:translateX(-2000px) scale(.7)}80%{opacity:.7;transform:translateX(0) scale(.7)}to{opacity:1;transform:none}}
@keyframes zBackInRight{0%{opacity:.7;transform:translateX(2000px) scale(.7)}80%{opacity:.7;transform:translateX(0) scale(.7)}to{opacity:1;transform:none}}
@keyframes zJack{from{opacity:0;transform:scale(.1) rotate(30deg);transform-origin:center bottom}50%{transform:rotate(-10deg)}70%{transform:rotate(3deg)}to{opacity:1;transform:none}}
@keyframes zPulseOnce{0%{transform:scale(1)}50%{transform:scale(1.05)}to{transform:scale(1)}}
@keyframes zSwing{20%{transform:rotate(15deg)}40%{transform:rotate(-10deg)}60%{transform:rotate(5deg)}80%{transform:rotate(-5deg)}to{opacity:1;transform:none}}
@keyframes zTada{from{transform:scale(1)}10%,20%{transform:scale(.9) rotate(-3deg)}30%,50%,70%,90%{transform:scale(1.1) rotate(3deg)}40%,60%,80%{transform:scale(1.1) rotate(-3deg)}to{transform:none}}
/* Chuyển động lặp đúng tên và thông số của nền tảng gốc (ZenLove/CineLove) */
.a-float{animation:animation-float 3s ease-in-out infinite}
.a-bounce{animation:animation-bounce 4.7s ease-in-out infinite}
.a-wobble{animation:animation-wobble 4s ease-in-out infinite}
.a-pulse{animation:animation-pulse 1.5s ease-in-out infinite}
.a-wiggle{animation:animation-wiggle 2s ease-in-out infinite}
.a-hop{animation:bounce-delay 5s ease infinite}
.a-spin{animation:zSpin 8s linear infinite}
@keyframes animation-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-10px)}}
@keyframes animation-bounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-15px)}}
@keyframes animation-wobble{0%{transform:scale(1)}10%,20%{transform:scale(.9) rotate(-3deg)}30%,50%,70%,90%{transform:scale(1.1) rotate(3deg)}40%,60%,80%{transform:scale(1.1) rotate(-3deg)}100%{transform:scale(1) rotate(0)}}
@keyframes animation-pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.05)}}
@keyframes animation-wiggle{0%,100%{transform:rotate(-3deg)}50%{transform:rotate(3deg)}}
@keyframes bounce-delay{0%,20%{transform:translateY(-25%);animation-timing-function:cubic-bezier(.8,0,1,1)}10%,30%{transform:translateY(0);animation-timing-function:cubic-bezier(0,0,.2,1)}100%{transform:translateY(0)}}
/* Slider trượt-thu-phóng (aniZoomIn/aniZoomOut 1.9s) */
[data-show]{position:relative;overflow:hidden}
[data-show] img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0}
[data-show] img.on{opacity:1}
[data-show] img.out{opacity:1;animation:aniZoomOut 1.9s cubic-bezier(.8,0,.2,1) both}
[data-show] img.in{opacity:1;z-index:1;transform-origin:0 50%;animation:aniZoomIn 1.9s cubic-bezier(.8,0,.2,1) both}
@keyframes aniZoomIn{0%{transform:translate3d(100%,0,0) scale(1.5)}100%{transform:none}}
@keyframes aniZoomOut{0%{transform:none}100%{transform:translate3d(-100%,0,0)}}
.gift-list{display:none}
/* Slider chuyển mờ (crossfade) */
[data-fade]{position:relative;overflow:hidden}
[data-fade] img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity 1.2s ease}
[data-fade] img.on{opacity:1}
.gift-list.open{display:block}
@keyframes zFadeIn{from{opacity:0}to{opacity:1}}
@keyframes zFadeInUp{from{opacity:0;transform:translate3d(0,40px,0)}to{opacity:1;transform:none}}
@keyframes zFadeInLeft{from{opacity:0;transform:translate3d(-60px,0,0)}to{opacity:1;transform:none}}
@keyframes zFadeInRight{from{opacity:0;transform:translate3d(60px,0,0)}to{opacity:1;transform:none}}
@keyframes zZoomIn{from{opacity:0;transform:scale3d(.3,.3,.3)}50%{opacity:1}to{opacity:1;transform:none}}
@keyframes zZoomOut{from{opacity:0;transform:scale(1.3)}to{opacity:1;transform:none}}
@keyframes zSlideInUp{from{opacity:0;transform:translate3d(0,100%,0)}to{opacity:1;transform:none}}
@keyframes zSlideInLeft{from{opacity:0;transform:translate3d(-100%,0,0)}to{opacity:1;transform:none}}
@keyframes zSlideInRight{from{opacity:0;transform:translate3d(100%,0,0)}to{opacity:1;transform:none}}
@keyframes zBounceIn{0%,20%,40%,60%,80%,to{animation-timing-function:cubic-bezier(.215,.61,.355,1)}0%{opacity:0;transform:scale3d(.3,.3,.3)}20%{transform:scale3d(1.1,1.1,1.1)}40%{transform:scale3d(.9,.9,.9)}60%{opacity:1;transform:scale3d(1.03,1.03,1.03)}80%{transform:scale3d(.97,.97,.97)}to{opacity:1;transform:none}}
/* Chuyển động lặp */
.loop-float{animation:zFloat 3s ease-in-out infinite}
.loop-wobble{animation:zWobble 2s ease-in-out infinite}
.loop-pulse{animation:zPulse 2s ease-in-out infinite}
.loop-heart{animation:zHeart 1.3s ease-in-out infinite}
.loop-spin{animation:zSpin 6s linear infinite}
@keyframes zFloat{50%{transform:translateY(-8px)}}
@keyframes zWobble{0%,100%{transform:rotate(0)}25%{transform:rotate(-6deg)}75%{transform:rotate(6deg)}}
@keyframes zPulse{50%{transform:scale(1.06)}}
@keyframes zHeart{0%,100%{transform:scale(1)}15%{transform:scale(1.18)}30%{transform:scale(1)}45%{transform:scale(1.12)}}
@keyframes zSpin{to{transform:rotate(360deg)}}
.fall{position:fixed;inset:0;pointer-events:none;z-index:40;overflow:hidden}
.fall i{position:absolute;top:-10%;font-style:normal;animation:zFall linear infinite;opacity:.8}
@keyframes zFall{to{transform:translate3d(30px,115vh,0) rotate(220deg)}}
@media (prefers-reduced-motion:reduce){
  html{scroll-behavior:auto}
  *,*::before,*::after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important}
  [data-reveal],[data-anim]{opacity:1;transform:none;animation:none!important}
  .fall{display:none}
}
`;

/**
 * Pháo giấy khi khách mở thiệp: phun từ hai góc dưới rồi nổ giữa, như Song Hỷ. Màu lấy từ chính thiệp
 * (chữ, tiêu đề, nút) trộn với vàng kim và trắng ngà. Thư viện canvas-confetti tải sau khi trang tải xong;
 * thiệp không có bìa thì bắn ngay khi hiện. Khách bật giảm chuyển động thì không bắn.
 */
export const CONFETTI_JS = `
(function(){
  var root=document.documentElement;
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var fired=false, wantFire=false;
  function load(){
    if(window.confetti||document.getElementById('fx-confetti')) return;
    var sc=document.createElement('script'); sc.id='fx-confetti'; sc.async=true;
    sc.src='https://cdn.jsdelivr.net/npm/canvas-confetti@1.9.2/dist/confetti.browser.min.js';
    sc.onload=function(){ if(wantFire) shoot(); };
    document.head.appendChild(sc);
  }
  function colors(){
    var out=[], seen={};
    function add(c){ if(!c||/rgba?\\([^)]*,\\s*0\\)|transparent/.test(c)||seen[c]) return; seen[c]=1; out.push(c); }
    ['h1','h2','.btn,button','a'].forEach(function(sel){ var el=document.querySelector(sel); if(!el) return; var cs=getComputedStyle(el); add(cs.color); add(cs.backgroundColor); });
    out=out.slice(0,3);
    return out.concat(['#d4af37','#f0dc9c','#fffdf8','#f3c6d0']);
  }
  function shoot(){
    if(fired) return;
    if(typeof window.confetti!=='function'){ wantFire=true; load(); return; }
    fired=true;
    var shot={particleCount:60,spread:60,startVelocity:55,ticks:240,gravity:0.9,scalar:0.9,zIndex:10001,colors:colors(),disableForReducedMotion:true};
    window.confetti(Object.assign({},shot,{angle:60,origin:{x:0,y:0.9}}));
    window.confetti(Object.assign({},shot,{angle:120,origin:{x:1,y:0.9}}));
    setTimeout(function(){ window.confetti(Object.assign({},shot,{particleCount:80,spread:100,startVelocity:40,angle:90,origin:{x:0.5,y:0.7}})); },250);
  }
  var openAtLoad=root.classList.contains('is-open');
  window.addEventListener('load',function(){ load(); if(openAtLoad) setTimeout(shoot,500); });
  if(!openAtLoad&&window.MutationObserver){
    new MutationObserver(function(m,o){ if(root.classList.contains('is-open')){ o.disconnect(); setTimeout(shoot,300); } }).observe(root,{attributes:true,attributeFilter:['class']});
  }
})();
`;

/** Script chạy trong thiệp: mở phong bì, hiện dần khi cuộn, đếm ngược, gửi xác nhận, sao chép số tài khoản. */
export const RUNTIME_JS = `
(function(){
  var root=document.documentElement;
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Trang ngoài (/w/...) chạy live lời chúc: báo cho nó biết khách đã mở thiệp, và gửi RSVP qua nó.
  function host(){ try{ return window.parent!==window&&window.parent.document?window.parent:null; }catch(e){ return null; } }
  var told=false;
  function tellOpened(){
    if(told)return; var h=host(); if(!h)return; told=true;
    if(h.weddingHostBar){ var pad=document.createElement('style'); pad.textContent='body{padding-bottom:76px}'; document.head.appendChild(pad); }
    try{ h.dispatchEvent(new h.CustomEvent('wedding:opened')); }catch(e){}
  }
  if(window.MutationObserver) new MutationObserver(function(){ if(root.classList.contains('is-open')) tellOpened(); }).observe(root,{attributes:true,attributeFilter:['class']});
  window.addEventListener('scroll',function(){ if(window.scrollY>window.innerHeight*0.5) tellOpened(); },{passive:true});
  window.addEventListener('load',function(){ if(root.classList.contains('is-open')||!document.querySelector('[data-open]')) setTimeout(tellOpened,600); });
  function open(){
    if(root.classList.contains('is-open'))return;
    root.classList.add('is-open');
    tellOpened();
    var next=document.querySelector('[data-after-open]');
    setTimeout(function(){ if(next) next.scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'}); }, reduce?0:1500);
  }
  document.querySelectorAll('[data-open]').forEach(function(el){ el.addEventListener('click',open); });
  document.querySelectorAll('[data-show]').forEach(function(box){
    var imgs=box.querySelectorAll('img'); if(!imgs.length) return;
    var i=0; imgs[0].classList.add('on'); if(imgs.length<2) return;
    setInterval(function(){
      if(document.hidden) return;
      var cur=imgs[i], nxt=imgs[(i+1)%imgs.length];
      imgs.forEach(function(im){ im.classList.remove('in','out'); });
      cur.classList.remove('on');
      if(reduce){ nxt.classList.add('on'); }
      else { cur.classList.add('out'); nxt.classList.add('in');
        setTimeout(function(){ cur.classList.remove('out'); nxt.classList.remove('in'); nxt.classList.add('on'); },1900); }
      i=(i+1)%imgs.length;
    },4200);
  });
  document.querySelectorAll('[data-fade]').forEach(function(box){
    var imgs=box.querySelectorAll('img'); if(!imgs.length) return; var i=0; imgs[0].classList.add('on'); if(imgs.length<2) return;
    setInterval(function(){ if(document.hidden) return; imgs[i].classList.remove('on'); i=(i+1)%imgs.length; imgs[i].classList.add('on'); },3500);
  });
  document.querySelectorAll('[data-gift-toggle]').forEach(function(b){ b.addEventListener('click',function(){
    var list=document.getElementById(b.getAttribute('aria-controls')); if(!list) return;
    var opened=list.classList.toggle('open'); b.setAttribute('aria-expanded',opened?'true':'false');
    if(opened) list.scrollIntoView({behavior:reduce?'auto':'smooth',block:'nearest'});
  }); });

  var els=document.querySelectorAll('[data-reveal],[data-anim]');
  if(reduce||!('IntersectionObserver' in window)){ els.forEach(function(e){e.classList.add('in');}); }
  else{
    var io=new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } }); },{threshold:.12,rootMargin:'0px 0px -6% 0px'});
    var watch=function(){ els.forEach(function(e){ io.observe(e); }); };
    // Bìa thẻ mời phủ cả màn: chỉ bắt đầu hiệu ứng khi khách đã mở thiệp.
    if(document.querySelector('.cg,.intro[data-cover]')&&!root.classList.contains('is-open')){
      document.querySelectorAll('[data-open]').forEach(function(el){ el.addEventListener('click',function(){ setTimeout(watch,350); }); });
    } else watch();
  }

  document.querySelectorAll('[data-countdown]').forEach(function(box){
    var target=new Date(box.getAttribute('data-countdown')).getTime();
    if(isNaN(target))return;
    var pad=function(n){return n<10?'0'+n:String(n);};
    function tick(){
      var left=Math.max(0,target-Date.now());
      var s=Math.floor(left/1000);
      var map={d:Math.floor(s/86400),h:Math.floor(s%86400/3600),m:Math.floor(s%3600/60),s:s%60};
      box.querySelectorAll('[data-cd]').forEach(function(el){ var k=el.getAttribute('data-cd'); el.textContent=k==='d'?String(map.d):pad(map[k]); });
      if(left<=0)clearInterval(t);
    }
    var t=setInterval(tick,1000); tick();
  });

  document.querySelectorAll('form[data-rsvp]').forEach(function(form){
    var status=form.querySelector('.rsvp-status');
    var guests=form.querySelector('[data-guests]');
    var f=function(n){ return form.elements.namedItem(n); };
    form.addEventListener('change',function(){ var no=f('attending').value==='no'; if(guests) guests.hidden=no; });
    form.addEventListener('submit',function(e){
      e.preventDefault();
      var name=f('name').value.trim();
      if(!name){ status.textContent='Bạn nhập họ tên giúp chúng mình nhé.'; f('name').focus(); return; }
      var btn=form.querySelector('button[type=submit]'); btn.disabled=true; status.textContent='Đang gửi…';
      var data={ name:name, side:f('side').value, attending:f('attending').value,
        guestsCount:Number(f('guestsCount').value)||1, message:f('message')?f('message').value.trim():'' };
      var h=host();
      (h&&typeof h.weddingSendRsvp==='function'
        ? Promise.resolve(h.weddingSendRsvp(data))
        : fetch(((function(){try{var o=window.parent.location.origin;return o&&o!=='null'?o:'';}catch(e){return '';}})())+'/api/rsvp',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
            .then(function(r){ return r.json().catch(function(){return {};}).then(function(j){ if(!r.ok||j.success===false) throw new Error(j.message||'Gửi chưa được'); }); }))
        .then(function(){ var no=f('attending').value==='no'; status.textContent=no?'Cảm ơn bạn đã báo cho chúng mình.':'Cảm ơn bạn! Hẹn gặp bạn trong ngày vui.'; form.reset(); if(guests) guests.hidden=false; })
        .catch(function(err){ status.textContent=(err&&err.message)||'Gửi chưa được, bạn thử lại nhé.'; })
        .finally(function(){ btn.disabled=false; });
    });
  });


  document.querySelectorAll('[data-autoslide]').forEach(function(track){
    var i=0, hold=false, n=track.children.length;
    if(n<2||reduce) return;
    ['pointerdown','touchstart','mouseenter'].forEach(function(ev){ track.addEventListener(ev,function(){hold=true;},{passive:true}); });
    ['mouseleave','touchend'].forEach(function(ev){ track.addEventListener(ev,function(){ setTimeout(function(){hold=false;},2500); },{passive:true}); });
    setInterval(function(){ if(hold||document.hidden) return; i=(Math.round(track.scrollLeft/track.clientWidth)+1)%n; track.scrollTo({left:i*track.clientWidth,behavior:'smooth'}); }, 3200);
  });
  document.querySelectorAll('[data-gallery]').forEach(function(g){
    var main=g.querySelector('[data-main]');
    g.querySelectorAll('[data-thumb]').forEach(function(b){ b.addEventListener('click',function(){
      var im=b.querySelector('img'); main.src=im.src; main.alt=im.alt;
      g.querySelectorAll('[data-thumb]').forEach(function(x){ x.setAttribute('aria-pressed', x===b?'true':'false'); });
    }); });
  });
  document.querySelectorAll('[data-copy]').forEach(function(btn){
    btn.addEventListener('click',function(){
      var text=btn.getAttribute('data-copy'); var old=btn.textContent;
      var done=function(){ btn.textContent='Đã sao chép'; setTimeout(function(){btn.textContent=old;},1600); };
      if(navigator.clipboard&&navigator.clipboard.writeText){ navigator.clipboard.writeText(text).then(done,function(){ fallback(); }); } else fallback();
      function fallback(){ var t=document.createElement('textarea'); t.value=text; document.body.appendChild(t); t.select(); try{document.execCommand('copy'); done();}catch(e){} t.remove(); }
    });
  });
})();
`;

/** Tim hoặc cánh hoa rơi nhẹ phủ cả trang. */
export function fallHtml(chars = ['♥'], color = '#c0505a', n = 12): string {
  const items = Array.from({ length: n }, (_, i) => {
    const left = (i * 83) % 100;
    const size = 10 + ((i * 7) % 12);
    const dur = 9 + ((i * 5) % 9);
    const delay = -((i * 3.7) % dur);
    return `<i style="left:${left}%;font-size:${size}px;color:${color};animation-duration:${dur}s;animation-delay:${delay.toFixed(1)}s">${chars[i % chars.length]}</i>`;
  }).join('');
  return `<div class="fall" aria-hidden="true">${items}</div>`;
}

/* ------------------------------------------------------------------ */
/* Bìa thiệp kiểu thẻ mời (theo bìa mẫu Hồng Phong của ZenLove):        */
/* nền màu chủ đạo đậm dần, tim rơi, thẻ giấy kem có con dấu tim,       */
/* tên đôi, ngày cưới, tên khách và nút "Mở thiệp" có vệt sáng chạy qua. */
/* Bấm mở: con dấu vỡ ra, vòng sóng lan, cả bìa mờ đi.                   */
/* ------------------------------------------------------------------ */

/** Trộn màu hex với đen (t<0) hoặc trắng (t>0). */
function mix(hex: string, t: number): string {
  const n = parseInt(hex.replace('#', ''), 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) =>
    Math.round(t < 0 ? c * (1 + t) : c + (255 - c) * t),
  );
  return `#${ch.map((c) => c.toString(16).padStart(2, '0')).join('')}`;
}

/** Nét chỉ uốn lượn có một vòng hình tim, dùng ở hai góc thẻ. */
const COVER_DOODLE = (cls: string) =>
  `<svg class="cg-doodle ${cls}" viewBox="0 0 211 149" aria-hidden="true" focusable="false"><path d="M2 132C30 128 44 112 52 94C60 76 50 58 38 60C24 62 24 84 46 98C58 106 66 110 70 108C80 98 88 78 78 64C68 50 52 58 56 76C60 94 82 104 104 98C136 88 150 52 178 40C192 34 202 30 209 22" fill="none" stroke="currentColor" stroke-width="1.1" stroke-dasharray="1.6 2.2" stroke-linecap="round"/><path d="M116 92C132 86 140 70 154 66" fill="none" stroke="currentColor" stroke-width=".8" stroke-linecap="round" opacity=".6"/></svg>`;

export interface CoverOptions {
  /** Màu chủ đạo của mẫu (hex 6 chữ số). */
  color: string;
  /** Font chữ viết tay cho tên đôi, mẫu phải nạp sẵn. */
  script: string;
  /** Tên cô dâu đứng trước. */
  brideFirst?: boolean;
  /** Cỡ chữ tên (px); font nét mảnh cần lớn hơn 26px của bản gốc. */
  size?: number;
  /** Ảnh cưới hình vuông đầu thẻ bìa; dấu tim nằm ở mép dưới ảnh. */
  photo?: string;
  /** Alt cho ảnh bìa. */
  photoAlt?: string;
}

/** HTML bìa thiệp; truyền vào documentHtml({ cover }). */
export function coverGateHtml(v: InviteView, o: CoverOptions): string {
  const c = o.color;
  const tones = [c, mix(c, 0.25), mix(c, 0.12), '#ffffff'];
  const hearts = Array.from({ length: 12 }, (_, i) => {
    const size = 11 + ((i * 7) % 13);
    const dur = 8.5 + ((i * 1.3) % 4.5);
    const delay = -((i * 2.9) % dur);
    const sway = ((i % 5) - 2) * 7;
    return `<i style="left:${(i * 37 + 6) % 96}%;top:${-4 - ((i * 13) % 20)}%;width:${size}px;height:${size}px;color:${tones[i % tones.length]};--sway:${sway}px;animation-duration:${dur.toFixed(1)}s;animation-delay:${delay.toFixed(1)}s"><svg viewBox="0 0 24 24"><path d="${HEART_PATH}" fill="currentColor"/></svg></i>`;
  }).join('');
  const [first, second] = o.brideFirst ? [v.bride, v.groom] : [v.groom, v.bride];
  const style = `--cg:${c};--cg-d:${mix(c, -0.28)};--cg-dd:${mix(c, -0.51)};--cg-l:${mix(c, 0.2)};--cg-s:${o.script};--cg-fs:${o.size ?? 26}px`;
  const ph = o.photo ? `<div class="cg-ph">${img(o.photo, o.photoAlt ?? `Ảnh cưới ${v.groom.name} và ${v.bride.name}`, '', true)}</div>` : '';
  return `<div class="cg${ph ? ' cg--photo' : ''}" data-cover style="${style}">
  <div class="cg-fall" aria-hidden="true">${hearts}</div>
  <div class="cg-frame">
    <span class="cg-seal" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="${HEART_PATH}" fill="#fff"/></svg></span>
    <div class="cg-card">
      ${ph}${COVER_DOODLE('tl')}${COVER_DOODLE('br')}
      <div class="cg-text">
        <h2 class="cg-names"><span>${first.name}</span><span class="cg-and">&amp;</span><span>${second.name}</span></h2>
        <div class="cg-div" aria-hidden="true"><i></i><span>❦</span><i></i></div>
        ${v.hasDate ? `<p class="cg-date">${Number(v.day)} tháng ${Number(v.month)}, ${v.yearStr}</p>` : ''}
        <p class="cg-label">Kính mời</p>
        <p class="cg-guest">${v.guest}</p>
        <p class="cg-note">đến dự buổi tiệc chung vui cùng gia đình</p>
        <button type="button" class="cg-btn" data-open><span>Mở thiệp</span><i aria-hidden="true"></i></button>
      </div>
    </div>
  </div>
</div>`;
}

const COVER_CSS = `
.cg{position:fixed;inset:0;z-index:60;display:grid;place-items:center;overflow:hidden;background:linear-gradient(to right bottom,var(--cg),var(--cg-d),var(--cg-dd));transition:opacity .55s ease .3s,visibility 0s linear .85s}
.is-open .cg{opacity:0;visibility:hidden;pointer-events:none}
.cg-fall{position:absolute;inset:0;pointer-events:none}
.cg-fall i{position:absolute;display:block;opacity:0;animation:cgFall 10s linear infinite}
.cg-fall svg{display:block;width:100%;height:100%}
@keyframes cgFall{0%{transform:translate(0,0);opacity:0}20%{opacity:.45}100%{transform:translate(var(--sway),110vh);opacity:0}}
.cg-frame{position:relative;z-index:10;width:min(310px,calc(100vw - 48px));height:min(480px,calc(100vh - 32px))}
.cg-card{position:relative;height:100%;overflow:hidden;border-radius:8px;background:rgba(255,250,247,.95);color:var(--cg);text-align:center;box-shadow:0 25px 60px -12px rgba(0,0,0,.45),0 8px 24px rgba(0,0,0,.2),0 0 40px color-mix(in srgb,var(--cg) 15%,transparent)}
.cg-doodle{position:absolute;z-index:1;width:211px;height:149px;opacity:.8;color:var(--cg);pointer-events:none}
.cg-doodle.tl{left:-25px;top:-28px;transform:rotate(-25deg)}
.cg-doodle.br{right:-24px;bottom:-28px;transform:scaleX(-1) rotate(-25deg)}
.cg-seal{position:absolute;z-index:30;left:50%;top:50px;width:56px;height:56px;border-radius:50%;display:grid;place-items:center;transform:translate(-50%,-50%);background:radial-gradient(circle at 30% 30%,var(--cg-l),var(--cg-dd));box-shadow:0 4px 20px color-mix(in srgb,var(--cg) 50%,transparent),inset 0 2px 4px rgba(255,255,255,.3);animation:cgPulse 2s ease-in-out infinite}
.cg-seal svg{width:28px;height:28px}
.cg-seal::after{content:"";position:absolute;inset:0;border-radius:50%;border:2px solid var(--cg-l);opacity:0}
.is-open .cg-seal{animation:cgBreak .6s ease-in forwards}
.is-open .cg-seal::after{animation:cgRing .7s ease-out forwards}
@keyframes cgPulse{0%,100%{transform:translate(-50%,-50%) scale(1)}50%{transform:translate(-50%,-50%) scale(1.04)}}
@keyframes cgBreak{0%{transform:translate(-50%,-50%) scale(1) rotate(0);opacity:1}60%{transform:translate(-50%,-50%) scale(1.18) rotate(15deg);opacity:1;filter:brightness(1.2)}100%{transform:translate(-50%,-50%) scale(0) rotate(15deg);opacity:0;filter:brightness(2)}}
@keyframes cgRing{0%{transform:scale(.8);opacity:.8}100%{transform:scale(2.5);opacity:0}}
.cg-text{position:relative;z-index:2;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:84px 24px 40px;font-family:'Lora',serif}
.cg-names{font-family:var(--cg-s);font-weight:400;font-size:var(--cg-fs);line-height:1.15;margin:0}
.cg-names span{display:block}
.cg-names .cg-and{font-family:'Lora',serif;font-size:15px;line-height:15px}
.cg-div{display:flex;align-items:center;justify-content:center;gap:10px;margin-top:8px;height:15px;font-size:10px}
.cg-div i{width:30px;height:1px;background:linear-gradient(to right,transparent,var(--cg))}
.cg-div i:last-child{background:linear-gradient(to left,transparent,var(--cg))}
.cg-date{margin:10px 0 0;font-size:15px;line-height:23px}
.cg-label{margin:14px 0 0;font-size:16px;font-weight:300;line-height:24px}
.cg-guest{margin:8px 0 0;padding:7px 16px;border-radius:12px;background:color-mix(in srgb,var(--cg) 10%,transparent);font-size:16px;font-weight:600;line-height:18px;max-width:100%}
.cg-note{margin:7px 0 0;padding:0 14px;font-size:14px;font-weight:300;line-height:19px}
.cg-btn{position:relative;overflow:hidden;margin-top:16px;border:0;border-radius:999px;padding:8px 30px;background:var(--cg);color:#fff;font-family:'Lora',serif;font-size:17px;font-weight:600;line-height:23px;cursor:pointer;box-shadow:0 4px 14px color-mix(in srgb,var(--cg) 35%,transparent)}
.cg-btn i{position:absolute;top:0;left:-100%;width:32px;height:100%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.4),transparent);animation:cgShine 3s ease-in-out infinite}
.cg-btn:focus-visible{outline:2px solid #fff;outline-offset:3px}
@keyframes cgShine{0%{left:-100%}50%,100%{left:100%}}
@media (max-height:560px){.cg-text{padding-top:70px;padding-bottom:20px}}
/* Bìa có ảnh vuông: ảnh ở đầu thẻ, dấu tim đè mép dưới ảnh, chữ xếp gọn bên dưới */
.cg--photo .cg-frame{--ph:min(calc(min(310px,100vw - 48px) - 24px),calc(100vh - 470px));height:auto;max-height:calc(100vh - 24px)}
.cg--photo .cg-card{height:auto;padding:12px 12px 0}
.cg-ph{position:relative;z-index:2;height:var(--ph);min-height:150px;overflow:hidden;border-radius:4px;box-shadow:0 0 0 1px color-mix(in srgb,var(--cg) 18%,transparent)}
.cg-ph img{width:100%;height:100%;object-fit:cover;object-position:50% 30%}
.cg--photo .cg-seal{top:calc(12px + max(var(--ph),150px))}
.cg--photo .cg-doodle{display:none}
.cg--photo .cg-text{height:auto;justify-content:flex-start;padding:38px 16px 24px}
.cg--photo .cg-label{margin-top:10px}
`;

/** Biểu tượng nét mảnh tự vẽ cho lịch trình. */
export const ICONS: Record<string, string> = {
  camera: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="14" width="38" height="26" rx="4"/><path d="M16 14l3-5h10l3 5"/><circle cx="24" cy="27" r="7"/><path d="M36 20h2"/></svg>',
  glasses: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 6h12l-1 13a5 5 0 0 1-10 0z"/><path d="M16 24v14M11 38h10"/><path d="M26 6h12l-1 13a5 5 0 0 1-10 0z" transform="rotate(12 32 20)"/><path d="M33 25l-3 13M27 37l9 2"/></svg>',
  rings: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2"><circle cx="18" cy="28" r="11"/><circle cx="30" cy="28" r="11"/><path d="M14 10l4-4 4 4-4 4z"/></svg>',
  heart: '<svg viewBox="0 0 48 48" fill="currentColor"><path d="M24 41S6 30 6 17a9 9 0 0 1 18-3 9 9 0 0 1 18 3c0 13-18 24-18 24z"/></svg>',
  car: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 30l4-10h24l8 10v6H6z"/><circle cx="14" cy="36" r="4"/><circle cx="34" cy="36" r="4"/><path d="M12 20l3-6h14l5 6"/></svg>',
  gift: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="8" y="18" width="32" height="24" rx="2"/><path d="M6 12h36v6H6zM24 12v30M24 12c-4-8-12-6-10-1 1 2 6 1 10 1zM24 12c4-8 12-6 10-1-1 2-6 1-10 1z"/></svg>',
  pin: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6a2.5 2.5 0 0 1 0 5.5z"/></svg>',
};
const TL_ICONS = ['car', 'glasses', 'rings', 'camera', 'heart', 'gift'];
export const iconFor = (i: number) => ICONS[TL_ICONS[i % TL_ICONS.length]];

/** Khung tài liệu chung cho mọi mẫu dựng bằng hàm. */
export function documentHtml(opts: { title: string; fonts: string; css: string; body: string; theme: string; noCover?: boolean; cover?: string; scripts?: string; confetti?: boolean }): string {
  const fonts = opts.cover ? `${opts.fonts}&family=Lora:wght@300;400;600` : opts.fonts;
  return `<!DOCTYPE html>
<html lang="vi" data-theme="${opts.theme}"${opts.noCover && !opts.cover ? ' class="is-open"' : ''}>
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${opts.title}</title>
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${fonts}&display=swap" />
<style>${BASE_CSS}${opts.cover ? COVER_CSS : ''}${opts.css}</style>
</head>
<body>
${HAND_DEFS}
${opts.cover ?? ''}
${opts.body}
<!--text-edits-->
${opts.scripts ?? ''}
<script>${RUNTIME_JS}</script>
${opts.confetti === false ? '' : `<script>${CONFETTI_JS}</script>`}
</body>
</html>`;
}

/**
 * Hiệu ứng GSAP + ScrollTrigger cho một mẫu thiệp. Chèn trước RUNTIME_JS để lấy lại các phần tử [data-anim]
 * (trừ "wipe") trước khi IntersectionObserver của runtime nhận chúng; nếu GSAP không tải được hoặc khách bật
 * giảm chuyển động thì không làm gì, thiệp vẫn chạy hiệu ứng CSS cũ.
 * Trong `cover` và `inside` dùng được: $(sel, ctx) lấy mảng phần tử, take(sel) nhận phần tử về cho GSAP,
 * st(trigger, start) tạo ScrollTrigger chạy một lần, sweep(sel) quét bút dạ nền gradient, draw(sel, vars) vẽ nét SVG,
 * fx(vars) thêm clearProps để trả phần tử về CSS gốc khi xong.
 * `cover` chạy ngay khi tải (bìa), `inside` chạy khi khách mở thiệp (hoặc ngay nếu thiệp đã mở sẵn).
 */
export function gsapScripts(cover: string, inside: string): string {
  return `<script src="https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/gsap.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/ScrollTrigger.min.js"></script>
<script>
(function(){
  if(typeof gsap==='undefined'||typeof ScrollTrigger==='undefined')return;
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  gsap.registerPlugin(ScrollTrigger);
  var root=document.documentElement;
  var $=function(s,c){ return gsap.utils.toArray((c||document).querySelectorAll(s)); };
  $('[data-anim]').forEach(function(e){ var t=e.getAttribute('data-anim'); if(t==='wipe')return; e.setAttribute('data-gs',t); e.removeAttribute('data-anim'); });
  var CLEAR='transform,opacity,translate,filter,transition,visibility';
  function fx(v){ v=v||{}; v.clearProps=v.clearProps||CLEAR; return v; }
  function take(s){ var a=$(s); a.forEach(function(e){ e.setAttribute('data-gs-done',''); e.style.transition='none'; }); return a; }
  function st(t,start){ return {trigger:t,start:start||'top 92%',once:true}; }
  function sweep(s){ $(s).forEach(function(e){ gsap.fromTo(e,{backgroundSize:'0% 100%'},{backgroundSize:'100% 100%',duration:1.1,ease:'power2.inOut',delay:.35,scrollTrigger:st(e,'top 90%')}); }); }
  function draw(s,v){ $(s).forEach(function(p){ if(!p.getTotalLength)return; var L=p.getTotalLength(); gsap.fromTo(p,{strokeDasharray:L,strokeDashoffset:L},Object.assign({strokeDashoffset:0,duration:1.2,ease:'power2.inOut',scrollTrigger:st(p,'top 92%'),onComplete:function(){ p.style.strokeDasharray=''; p.style.strokeDashoffset=''; }},v||{})); }); }
  try{ ${cover} }catch(e){}
  var started=false;
  function run(){
    if(started)return; started=true;
    try{ ${inside} }catch(e){}
    var FROM={fadeInLeft:{x:-50},fadeInRight:{x:50},fadeInDown:{y:-40},zoomIn:{scale:.8},fadeIn:{}};
    $('[data-gs]:not([data-gs-done])').forEach(function(e){
      e.style.transition='none';
      gsap.from(e,fx(Object.assign({opacity:0,y:36,duration:.9,ease:'power3.out',scrollTrigger:st(e)},FROM[e.getAttribute('data-gs')]||{})));
    });
    ScrollTrigger.refresh();
    if(document.fonts&&document.fonts.ready) document.fonts.ready.then(function(){ ScrollTrigger.refresh(); });
    window.addEventListener('load',function(){ ScrollTrigger.refresh(); });
    // Phần tử sát đáy trang có thể không bao giờ chạm vạch kích hoạt: cuộn tới đáy thì chạy nốt những gì đang trong màn hình.
    window.addEventListener('scroll',function(){ if(innerHeight+scrollY<root.scrollHeight-4)return; ScrollTrigger.getAll().forEach(function(t){ if(t.animation&&t.trigger&&t.trigger.getBoundingClientRect().top<innerHeight) t.animation.play(); }); },{passive:true});
  }
  if(root.classList.contains('is-open')||!document.querySelector('[data-open]')) run();
  else new MutationObserver(function(m,o){ if(root.classList.contains('is-open')){ o.disconnect(); setTimeout(run,60); } }).observe(root,{attributes:true,attributeFilter:['class']});
})();
</script>`;
}

/* ------------------------------------------------------------------ */
/* Hình vẽ tay bằng SVG dùng chung: thay cho khối CSS tròn đều, gradient */
/* và ký tự ♥ ✦, để thiệp trông như vẽ và in tay chứ không như máy dựng. */
/* ------------------------------------------------------------------ */

/** SVG thành url() dùng được trong CSS. */
export const svgUrl = (svg: string) =>
  `url("data:image/svg+xml,${svg
    .replace(/\s*\n\s*/g, ' ')
    .replace(/"/g, "'")
    .replace(/%/g, '%25')
    .replace(/#/g, '%23')
    .replace(/</g, '%3C')
    .replace(/>/g, '%3E')}")`;

const X = "xmlns='http://www.w3.org/2000/svg'";

/** Vân giấy mịn phủ lên hình. */
const GRAIN = `<filter id='g'><feTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='2' seed='5'/><feColorMatrix values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .09 0'/></filter>`;

/** Tim vẽ tay: hai thuỳ lệch nhau, thêm một nét chì chạy lệch viền. */
export const HEART_PATH =
  'M12 21.2C9.4 19 3.2 14.6 2.6 9.4C2.1 5.6 4.6 3 7.6 3.2C9.6 3.3 11 4.6 12.1 6.4C13.2 4.4 14.8 3.1 17 3.2C20 3.4 22.1 6 21.4 9.6C20.6 14.4 14.8 18.8 12 21.2Z';
export const heartSvg = (cls = 'hd-heart') =>
  `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${HEART_PATH}" fill="currentColor"/><path d="M11.4 20.2C8.4 17.6 3.6 13.8 3.4 9C3.3 6 5.4 4.2 7.8 4.4" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width=".9" stroke-linecap="round"/></svg>`;
export const heartUrl = (color: string) =>
  svgUrl(`<svg ${X} viewBox='0 0 24 24'><path d='${HEART_PATH}' fill='${color}'/></svg>`);

/** Khung nét chì hai lượt, dùng với border-image (độ dày 24). */
export const sketchBox = (color: string) =>
  svgUrl(`<svg ${X} width='240' height='240' fill='none' stroke='${color}' stroke-linecap='round'>
<path d='M3 12C60 8 150 13 236 9M10 3C13 70 7 160 11 237M231 4C228 80 233 170 229 236M4 230C80 233 160 227 237 231' stroke-width='1.8'/>
<path d='M8 15C80 12 170 10 232 13M14 8C11 90 14 170 13 233M227 9C230 90 226 160 231 233M9 226C90 229 170 231 233 227' stroke-width='.8' opacity='.6'/></svg>`);

/** Vệt cọ làm nền nút bấm. */
export const brush = (color: string) =>
  svgUrl(`<svg ${X} viewBox='0 0 200 56' preserveAspectRatio='none'><path d='M5 8C40 2 70 6 110 3S170 5 196 4L193 14L199 22L194 35L198 49C160 54 120 49 84 53S30 49 3 52L6 40L1 30L6 18Z' fill='${color}'/></svg>`);

/** Nét gạch chân viết tay. */
export const scribble = (color: string) =>
  svgUrl(`<svg ${X} viewBox='0 0 300 14' preserveAspectRatio='none' fill='none' stroke='${color}' stroke-linecap='round'><path d='M4 8C60 3 120 10 180 5S270 6 296 7' stroke-width='2.2'/><path d='M30 11C110 8 200 12 270 10' stroke-width='1' opacity='.6'/></svg>`);

/** Hàng lỗ răng cưa của phim, lỗ bo góc như phim thật. */
export const sprockets = (hole: string) =>
  svgUrl(`<svg ${X} width='24' height='14'><rect x='5' y='2.5' width='13' height='9' rx='2.2' fill='${hole}'/></svg>`);

export interface EnvColors {
  /** Mặt giấy chính */
  paper: string;
  /** Hai cánh bên, tối hơn một chút */
  side: string;
  /** Cánh dưới, sáng hơn */
  bottom: string;
  /** Nắp trên */
  flap: string;
  /** Nét gấp */
  crease: string;
}

/** Phong bì giấy vẽ bằng SVG: thân sau, túi trước (ba cánh có nếp gấp) và nắp. */
export function envelopeArt(c: EnvColors) {
  const back = svgUrl(`<svg ${X} viewBox='0 0 300 200' preserveAspectRatio='none'><defs>${GRAIN}</defs>
<path d='M2 3C80 1 220 2 298 3C299 70 298 140 297 197C200 199 100 199 3 197C1 130 2 60 2 3Z' fill='${c.flap}'/>
<rect width='300' height='200' filter='url(#g)'/></svg>`);
  const pocket = svgUrl(`<svg ${X} viewBox='0 0 300 200' preserveAspectRatio='none'><defs>${GRAIN}</defs>
<path d='M0 0L150 116L300 0V197C200 199.5 100 199.5 0 197Z' fill='${c.side}'/>
<path d='M0 200L148 104Q150 102.6 152 104L300 200Z' fill='${c.bottom}'/>
<path d='M1 1L149 114M299 1L151 114M2 199L148 105.4M298 199L152 105.4' fill='none' stroke='${c.crease}' stroke-width='1.1' stroke-linecap='round'/>
<path d='M8 14C40 40 90 78 140 112' fill='none' stroke='#fff' stroke-opacity='.18' stroke-width='1'/>
<path d='M0 0L150 116L300 0V200H0Z' filter='url(#g)'/></svg>`);
  const flap = svgUrl(`<svg ${X} viewBox='0 0 300 120' preserveAspectRatio='none'><defs>${GRAIN}</defs>
<path d='M0 0H300L163 111Q150 121 137 111Z' fill='${c.flap}'/>
<path d='M2 2L137.6 109.6Q150 119 162.4 109.6L298 2' fill='none' stroke='${c.crease}' stroke-width='1.2' stroke-linecap='round'/>
<path d='M0 0H300L163 111Q150 121 137 111Z' filter='url(#g)'/></svg>`);
  return { back, pocket, flap };
}

/** Dấu sáp méo tự nhiên: viền chảy không tròn, vòng ép bên trong, hình nổi ở giữa. */
export function waxSeal(color: string, dark: string, light: string, emblem: string, id = 'w') {
  return `<svg class="hd-seal" viewBox="0 0 48 48" aria-hidden="true" focusable="false"><defs><radialGradient id="${id}" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="${light}"/><stop offset=".55" stop-color="${color}"/><stop offset="1" stop-color="${dark}"/></radialGradient></defs>
<path d="M24 2.6C29.4 2.2 33.2 5.4 37.8 7.6C42.6 10 45.6 15 45.2 21C46.4 26.6 44 31.6 41.6 35.8C38.6 41.2 32.4 45 25.8 45.4C19.6 46.2 13.8 43.8 9.6 39.6C5.2 35.6 2.4 29.8 3 23.6C2.4 17.6 5.6 12.2 9.8 8.4C13.6 4.8 18.6 2.8 24 2.6Z" fill="url(#${id})"/>
<path d="M24.2 9.4C32.4 9.2 38.8 15.4 38.6 23.8C38.4 31.6 32 38.6 23.6 38.4C15.6 38.2 9.2 31.8 9.4 23.8C9.6 15.6 16.2 9.6 24.2 9.4Z" fill="none" stroke="${dark}" stroke-opacity=".55" stroke-width="1.4"/>
<path d="M14 13.4C17 11 20.4 10.2 23.4 10.2" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1.2" stroke-linecap="round"/>
<g transform="translate(24 24)" fill="${dark}" fill-opacity=".7" stroke="${light}" stroke-opacity=".45" stroke-width=".6">${emblem}</g></svg>`;
}

/** Hình nổi cho dấu sáp */
export const SEAL_HEART = `<path transform="translate(-8 -8.6) scale(.68)" d="${HEART_PATH}"/>`;
export const SEAL_DAISY = Array.from({ length: 8 }, (_, i) => `<ellipse rx="1.7" ry="4.6" transform="rotate(${i * 45 + (i % 2) * 6}) translate(0 -5.4)"/>`).join('') + '<circle r="2.4"/>';

/** Số giả ngẫu nhiên cố định theo hạt giống, để nét "lệch tay" giống nhau mỗi lần dựng. */
export function jitter(seed: number) {
  let s = seed;
  return (amp: number) => {
    s = (s * 9301 + 49297) % 233280;
    return (s / 233280 - 0.5) * 2 * amp;
  };
}

/** Vòng lá vẽ tay quanh ảnh tròn. */
export function leafWreath(color: string, seed = 7) {
  const j = jitter(seed);
  const leaves = Array.from({ length: 22 }, (_, i) => {
    const a = (i / 22) * 360 + j(5);
    const r = 46 + j(1.6);
    const s = 0.8 + Math.abs(j(0.35));
    return `<path transform="rotate(${a.toFixed(1)} 50 50) translate(50 ${(50 - r).toFixed(1)}) rotate(${(70 + j(14)).toFixed(1)}) scale(${s.toFixed(2)})" d="M0 0C2.6 -2.2 6.6 -2.4 9 0C6.6 2.2 2.6 2.4 0 0Z"/>`;
  }).join('');
  return `<svg class="hd-wreath" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><path d="M50 5.2C75 4.6 95.4 25 94.8 50.4C94.4 75 74.6 95.2 49.6 94.8C24.8 94.4 5 74.2 5.2 49.6C5.6 25 25.6 5.6 50 5.2Z" fill="none" stroke="${color}" stroke-width=".8" opacity=".7"/><g fill="${color}" opacity=".85">${leaves}</g></svg>`;
}

/** Bộ lọc nét run tay cho SVG đặt ngay trong trang. */
export const HAND_DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>
<filter id="hd-rough" x="-4%" y="-4%" width="108%" height="108%"><feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" seed="3" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.2" xChannelSelector="R" yChannelSelector="G"/></filter>
<filter id="hd-ink" x="-6%" y="-6%" width="112%" height="112%"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="1" seed="9" result="grain"/><feColorMatrix in="grain" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -2.2 0 0 0 1.9" result="holes"/><feComposite in="SourceGraphic" in2="holes" operator="in" result="inked"/><feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="2" seed="4" result="w"/><feDisplacementMap in="inked" in2="w" scale="1.8" xChannelSelector="R" yChannelSelector="G"/></filter>
</defs></svg>`;

/** Cành hồng vẽ nét: nụ xoắn, cánh ngoài, thân và hai lá. */
export const roseSprig = (stroke: string, petal: string, leaf: string, cls = 'hd-rose') =>
  `<svg class="${cls}" viewBox="0 0 60 92" aria-hidden="true" focusable="false"><g filter="url(#hd-rough)" stroke-linecap="round" stroke-linejoin="round">
<path d="M19.2 33.8C15.4 27.4 17 19.8 22.4 16.6C25.4 12.4 33.6 12 37.4 16.8C41.6 20.6 41.2 29.6 39.8 34.2C38.2 39.6 34 42.4 29.8 42.4C25.6 42.4 21.2 39.6 19.2 33.8Z" fill="${petal}" stroke="none"/>
<path d="M30 42.4C30.8 54 28.8 66 31 89" fill="none" stroke="${leaf}" stroke-width="1.6"/>
<path d="M30.4 58C25 53.4 18 54.4 14.8 58.2C19.6 61.8 26.4 61.8 30.4 58Z M30.6 70.4C35.8 65.8 42.8 66.2 46.2 69.8C41.4 73.6 34.6 73.6 30.6 70.4Z" fill="${leaf}" stroke="none" opacity=".85"/>
<g fill="none" stroke="${stroke}" stroke-width="1.3"><path d="M30 22C27 21 25.4 23.6 27.2 25.6C29.4 27.8 33.6 26 33.4 22.4C33.2 18.6 28.4 16.8 25 18.8C21 21.2 21.4 27.6 25.4 30.4"/>
<path d="M21.6 19.6C17 22 15.6 29 19.4 33.6C23.4 38.4 32 38.8 36.6 34.6C40.6 31 40.6 23.6 37 20.2"/><path d="M24 16.4C27 12.6 33.8 12.4 37 16.6"/><path d="M19.2 33.8C21 39.6 26 42 30 42.4C34.6 42.6 38.6 39.4 40 34"/></g></g></svg>`;

/** Dấu son 囍 cắt tay: chữ được khoét khỏi khối son mép không đều. */
export const hySeal = (color: string, cls = 'hd-hy') =>
  `<svg class="${cls}" viewBox="0 0 64 64" aria-hidden="true" focusable="false"><defs><mask id="hd-hy-cut" maskContentUnits="userSpaceOnUse"><rect width="64" height="64" fill="#fff"/><text x="32.6" y="45.5" font-size="37" text-anchor="middle" fill="#000" font-family="'Noto Serif SC','Songti SC','SimSun',serif" font-weight="700" transform="rotate(-2 32 32)">囍</text></mask></defs><path filter="url(#hd-ink)" mask="url(#hd-hy-cut)" fill="${color}" d="M8.6 7.6C20 5.6 44.2 6.8 56 7.7C57.9 19.4 58.2 43.6 56.7 56.3C43.4 58.1 21.2 58.5 8 57C6.2 44.2 6.1 20.8 8.6 7.6Z"/></svg>`;

/** Đường dọc vẽ tay, nét đứt không đều, kéo giãn theo chiều cao. */
export const svgLine = (color: string) =>
  svgUrl(`<svg ${X} viewBox='0 0 6 400' preserveAspectRatio='none'><path d='M3 2C4.4 50 1.8 96 3.3 150S2.1 250 3.6 300S2.4 370 3 398' fill='none' stroke='${color}' stroke-width='1.4' stroke-linecap='round' stroke-dasharray='10 7' vector-effect='non-scaling-stroke'/></svg>`);
