import type { PartyInfo, WeddingConfig } from './types';
import { DEFAULT_TEMPLATE_ID, templateIdOf, toneOf } from './templates/ids';
import { AUDIO_PLAYLIST, MUSIC_NONE } from './music';
import { clipUrl, parseClip } from './musicClip';
import { cleanTextEdits, type TextEdit } from './textEdits';

/** Phần thiệp mà cặp đôi được sửa. Dùng chung cho form, bản xem thử và kiểm tra ở máy chủ. */
export interface MyWedding {
  groom: MyPerson;
  bride: MyPerson;
  date: string;
  time: string;
  welcomeTime: string;
  banquetTime: string;
  venue: string;
  address: string;
  mapUrl: string;
  /** Tiệc nhà gái riêng; để trống nếu hai nhà chung một tiệc. Các trường phía trên là tiệc nhà trai. */
  brideParty: PartyInfo;
  quote: string;
  schedule: { time: string; title: string }[];
  hero: string;
  walk: string;
  groomPhoto: string;
  bridePhoto: string;
  album: string[];
  /** Tài khoản mừng cưới của chú rể */
  bank: MyBank;
  /** Tài khoản mừng cưới của cô dâu */
  bankBride: MyBank;
  /** Id mẫu thiệp (xem lib/templates/ids.ts) */
  theme: string;
  /** Tông màu của mẫu; '' khi mẫu không có tuỳ chọn màu (xem TEMPLATE_TONES). */
  tone: string;
  /** Nhạc nền: '' = mặc định của mẫu, 'none' = không nhạc, còn lại là link bài nhạc (xem WeddingConfig.music). */
  music: string;
  musicTitle: string;
  /** Chữ cứng của mẫu đã viết lại (xem lib/textEdits.ts). */
  textEdits: TextEdit[];
  /** Ẩn live lời chúc (bong bóng và thanh gửi lời chúc) trên trang thiệp. */
  hideWishChat: boolean;
}
/** `qr`: ảnh QR tự tải lên; để trống thì thiệp dùng mã VietQR dựng từ số tài khoản. */
export interface MyBank { code: string; number: string; owner: string; qr: string }
export interface MyPerson { name: string; fullName: string; father: string; mother: string; role: string }

export const BANKS: Record<string, string> = {
  vietcombank: 'Vietcombank', vietinbank: 'VietinBank', bidv: 'BIDV', agribank: 'Agribank', techcombank: 'Techcombank',
  mbbank: 'MB Bank', acb: 'ACB', vpbank: 'VPBank', tpbank: 'TPBank', sacombank: 'Sacombank', hdbank: 'HDBank', vib: 'VIB',
  shb: 'SHB', msb: 'MSB', ocb: 'OCB', seabank: 'SeABank', eximbank: 'Eximbank', scb: 'SCB', lpbank: 'LPBank',
};
export const MAX_ALBUM = 20;
export const MAX_SCHEDULE = 12;
export const MAX_WEDDINGS = 3;

const str = (v: unknown, max: number) =>
  typeof v === 'string' ? v.normalize('NFC').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max) : '';
const obj = (v: unknown): Record<string, unknown> => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : {});
const time = (v: unknown) => (typeof v === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(v) ? v : '');

function isDate(v: string) {
  const d = new Date(`${v}T00:00:00Z`);
  return /^20\d{2}-\d{2}-\d{2}$/.test(v) && !isNaN(d.getTime()) && d.toISOString().startsWith(v);
}

const NO_PARTY: PartyInfo = { date: '', time: '', venue: '', address: '', mapUrl: '' };
/** Có tiệc nhà gái riêng khi đã điền nơi tổ chức hoặc địa chỉ. */
export const hasBrideParty = (p?: PartyInfo) => !!(p && (p.venue || p.address));

export function emptyWedding(groom = '', bride = '', date = '', theme = DEFAULT_TEMPLATE_ID): MyWedding {
  const person = (name: string, role: string): MyPerson => ({ name, fullName: '', father: '', mother: '', role });
  return {
    groom: person(groom, 'Chú rể'), bride: person(bride, 'Cô dâu'), date, time: '17:30', welcomeTime: '', banquetTime: '',
    venue: '', address: '', mapUrl: '', brideParty: { ...NO_PARTY }, quote: '', schedule: [], hero: '', walk: '', groomPhoto: '', bridePhoto: '', album: [], bank: { code: '', number: '', owner: '', qr: '' }, bankBride: { code: '', number: '', owner: '', qr: '' },
    theme: templateIdOf(theme),
    tone: toneOf(theme),
    music: '',
    musicTitle: '',
    textEdits: [],
    hideWishChat: false,
  };
}

/** Ảnh mẫu có sẵn trong dự án. Thiệp thật bỏ qua chúng (xem isSample trong lib/templates/shared.ts). */
export const isSamplePhoto = (src: string) => src.startsWith('/assets/images/') || src.startsWith('/assets/stock/');

/**
 * Album giữ đúng vị trí từng ô: ô trống ('') là ô dùng ảnh mẫu của thiệp. Ảnh trùng thành ô trống, bỏ ô trống ở cuối.
 */
function albumOf(raw: unknown, photo: (v: unknown) => string): string[] {
  const seen = new Set<string>();
  const list = (Array.isArray(raw) ? raw : []).slice(0, MAX_ALBUM).map((v) => {
    const src = photo(v);
    if (!src || seen.has(src)) return '';
    seen.add(src);
    return src;
  });
  while (list.length && !list[list.length - 1]) list.pop();
  return list;
}

/** Chuẩn hoá dữ liệu gửi lên. `allowPhoto` quyết định ảnh nào được giữ. */
export function parseMyWedding(raw: unknown, allowPhoto: (src: string) => boolean): { value: MyWedding; errors: Record<string, string> } {
  const r = obj(raw);
  const person = (v: unknown, role: string): MyPerson => {
    const p = obj(v);
    return { name: str(p.name, 24), fullName: str(p.fullName, 60), father: str(p.father, 60), mother: str(p.mother, 60), role: str(p.role, 24) || role };
  };
  const photo = (v: unknown) => (typeof v === 'string' && v.length < 400 && allowPhoto(v) ? v : '');
  const bankOf = (v: unknown): MyBank => {
    const b = obj(v);
    return {
      code: typeof b.code === 'string' && Object.hasOwn(BANKS, b.code) ? b.code : '',
      number: str(b.number, 30).replace(/[\s.-]/g, ''),
      owner: str(b.owner, 60),
      qr: photo(b.qr),
    };
  };
  const value: MyWedding = {
    groom: person(r.groom, 'Chú rể'),
    bride: person(r.bride, 'Cô dâu'),
    date: typeof r.date === 'string' && isDate(r.date) ? r.date : '',
    time: time(r.time) || '17:30',
    welcomeTime: time(r.welcomeTime),
    banquetTime: time(r.banquetTime),
    venue: str(r.venue, 100),
    address: str(r.address, 200),
    mapUrl: str(r.mapUrl, 500),
    brideParty: (() => {
      const p = obj(r.brideParty);
      const date = typeof p.date === 'string' && isDate(p.date) ? p.date : '';
      return { date, time: time(p.time), venue: str(p.venue, 100), address: str(p.address, 200), mapUrl: str(p.mapUrl, 500) };
    })(),
    quote: str(r.quote, 220),
    schedule: (Array.isArray(r.schedule) ? r.schedule : []).slice(0, MAX_SCHEDULE)
      .map((x) => ({ time: time(obj(x).time), title: str(obj(x).title, 80) })).filter((x) => x.time && x.title),
    hero: photo(r.hero),
    walk: photo(r.walk),
    groomPhoto: photo(r.groomPhoto),
    bridePhoto: photo(r.bridePhoto),
    album: albumOf(r.album, photo),
    bank: bankOf(r.bank),
    bankBride: bankOf(r.bankBride),
    theme: templateIdOf(r.theme),
    tone: toneOf(r.theme, r.tone),
    music: musicOf(r.music, allowPhoto),
    musicTitle: str(r.musicTitle, 80),
    textEdits: cleanTextEdits(r.textEdits),
    hideWishChat: r.hideWishChat === true,
  };
  if (!value.music || value.music === MUSIC_NONE || PRESET_MUSIC.has(parseClip(value.music).src)) value.musicTitle = '';
  const errors: Record<string, string> = {};
  if (!value.groom.name) errors['groom.name'] = 'Điền tên chú rể.';
  if (!value.bride.name) errors['bride.name'] = 'Điền tên cô dâu.';
  if (!value.date) errors.date = 'Chọn ngày cưới.';
  if (value.mapUrl && !isMap(value.mapUrl)) errors.mapUrl = 'Dán link Google Maps (bắt đầu bằng https://).';
  if (value.brideParty.mapUrl && !isMap(value.brideParty.mapUrl)) errors['brideParty.mapUrl'] = 'Dán link Google Maps (bắt đầu bằng https://).';
  for (const key of ['bank', 'bankBride'] as const) {
    const b = value[key];
    if (b.number && !/^\d{4,20}$/.test(b.number)) errors[`${key}.number`] = 'Số tài khoản chỉ gồm 4 đến 20 chữ số.';
    if (b.number && !b.code) errors[`${key}.code`] = 'Chọn ngân hàng.';
    if (b.number && !b.owner) errors[`${key}.owner`] = 'Điền tên chủ tài khoản.';
  }
  return { value, errors };
}

const PRESET_MUSIC = new Set(AUDIO_PLAYLIST.map((t) => t.src));

/** Nhạc nền hợp lệ: bài có sẵn, 'none', hoặc link mà người sửa được phép dùng (cùng luật với ảnh). */
function musicOf(v: unknown, allow: (src: string) => boolean): string {
  if (typeof v !== 'string' || !v) return '';
  if (v === MUSIC_NONE) return v;
  // Đoạn yêu thích nằm ở đuôi #t=…: kiểm link bài, rồi ghép lại đoạn đã làm tròn
  const { src, start, end } = parseClip(v);
  if (PRESET_MUSIC.has(src)) return clipUrl(src, start, end);
  return v.length < 400 && /^https:\/\//.test(src) && !src.includes('#') && allow(src) ? clipUrl(src, start, end) : '';
}

function isMap(v: string) {
  try {
    const u = new URL(v);
    return u.protocol === 'https:' && (/(^|\.)google\.com(\.vn)?$/.test(u.hostname) || u.hostname === 'maps.app.goo.gl' || u.hostname === 'goo.gl');
  } catch {
    return false;
  }
}

const blank = { phone: '', facebook: '', bankName: '', bankNumber: '', bankAccountName: '' };
const ceremony = { title: '', time: '', venue: '', address: '', mapUrl: '' };

export function toConfig(w: MyWedding): WeddingConfig {
  const person = (p: MyPerson) => ({ ...blank, name: p.name, fullName: p.fullName || p.name, father: p.father, mother: p.mother, fatherName: p.father, motherName: p.mother });
  const day = w.date ? `${w.date}T${w.time}:00` : '';
  return {
    theme: templateIdOf(w.theme),
    ...(w.tone ? { tone: toneOf(w.theme, w.tone) } : {}),
    coupleQuote: w.quote,
    weddingDate: day,
    groom: person(w.groom),
    bride: person(w.bride),
    ceremonyGroom: { ...ceremony, title: 'Lễ cưới', time: `${w.time} ${w.date.split('-').reverse().join('/')}`.trim(), venue: w.venue, address: w.address, mapUrl: w.mapUrl },
    ceremonyBride: hasBrideParty(w.brideParty)
      ? { ...ceremony, title: 'Tiệc nhà gái', time: `${w.brideParty.time} ${(w.brideParty.date || w.date).split('-').reverse().join('/')}`.trim(), venue: w.brideParty.venue, address: w.brideParty.address, mapUrl: w.brideParty.mapUrl }
      : { ...ceremony },
    images: { hero: w.hero, groom: w.groomPhoto, bride: w.bridePhoto, rings: '', walk: w.walk },
    albumPhotos: w.album.map((src) => ({ src, title: '', caption: '' })),
    guestMap: {},
    bankAccounts: ([[w.bank, 'groom'], [w.bankBride, 'bride']] as const)
      .filter(([b]) => b.number)
      .map(([b, role]) => ({
        role,
        bankName: BANKS[b.code] || '',
        accountNumber: b.number,
        accountName: b.owner,
        qrCode: b.qr || `https://img.vietqr.io/image/${b.code}-${b.number}-compact2.png?addInfo=Mung%20cuoi&accountName=${encodeURIComponent(b.owner)}`,
      })),
    music: w.music,
    musicTitle: w.musicTitle,
    textEdits: w.textEdits,
    hideWishChat: w.hideWishChat,
    invite: {
      venue: w.venue, address: w.address, mapUrl: w.mapUrl, welcomeTime: w.welcomeTime, banquetTime: w.banquetTime,
      groomRole: w.groom.role, brideRole: w.bride.role, schedule: w.schedule,
      ...(hasBrideParty(w.brideParty) ? { brideParty: w.brideParty } : {}),
    },
  };
}

export function fromConfig(c: WeddingConfig): MyWedding {
  const person = (p: WeddingConfig['groom'], role?: string): MyPerson => ({
    name: p?.name || '', fullName: p?.fullName || '', father: p?.fatherName || p?.father || '', mother: p?.motherName || p?.mother || '', role: role || '',
  });
  const accounts = c.bankAccounts || [];
  const pick = (role: 'groom' | 'bride', at: number) => accounts.find((a) => a.role === role) || (accounts[at] && !accounts[at].role ? accounts[at] : undefined);
  const bankOf = (a?: (typeof accounts)[number]): MyBank => ({
    code: Object.keys(BANKS).find((k) => BANKS[k] === a?.bankName) || '',
    number: a?.accountNumber || '', owner: a?.accountName || '',
    qr: a?.qrCode && !a.qrCode.includes('img.vietqr.io') ? a.qrCode : '',
  });
  const v = c.invite;
  return {
    groom: person(c.groom, v?.groomRole || 'Chú rể'),
    bride: person(c.bride, v?.brideRole || 'Cô dâu'),
    date: (c.weddingDate || '').slice(0, 10),
    time: (c.weddingDate || '').slice(11, 16) || '17:30',
    welcomeTime: v?.welcomeTime || '', banquetTime: v?.banquetTime || '',
    venue: v?.venue || '', address: v?.address || '', mapUrl: v?.mapUrl || '',
    brideParty: { ...NO_PARTY, ...(v?.brideParty || {}) },
    quote: c.coupleQuote || '',
    schedule: v?.schedule || [],
    hero: c.images?.hero || '', walk: c.images?.walk || '', groomPhoto: c.images?.groom || '', bridePhoto: c.images?.bride || '',
    album: (c.albumPhotos || []).map((p) => p.src),
    bank: bankOf(pick('groom', 0)),
    bankBride: bankOf(pick('bride', 1)),
    theme: templateIdOf(c.theme),
    tone: toneOf(c.theme, c.tone),
    music: c.music || '',
    musicTitle: c.musicTitle || '',
    textEdits: cleanTextEdits(c.textEdits),
    hideWishChat: c.hideWishChat === true,
  };
}

/** Những thứ khách sẽ thấy thiếu, theo thứ tự nên làm. */
export function missing(w: MyWedding): string[] {
  return [
    // Ảnh chưa thay thì thiệp dùng ảnh mẫu, nên ảnh không tính là thiếu
    !w.venue && 'nơi tổ chức',
    !w.address && 'địa chỉ',
    !w.mapUrl && 'link chỉ đường',
  ].filter((x): x is string => !!x);
}
