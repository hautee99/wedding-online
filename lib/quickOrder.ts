/**
 * "Tạo thiệp nhanh": cặp đôi chọn mẫu, gói, điền thông tin và tải ảnh; admin nhận yêu cầu rồi làm thiệp.
 * File này dùng chung cho trình duyệt và server (bảng giá, giới hạn, kiểm tra dữ liệu).
 *
 * Bảng giá là giá mẫu: sửa số ở PACKAGES và EXTRAS là trang tạo thiệp, email và trang quản trị đổi theo.
 */

export interface OrderPackage { id: string; name: string; price: number; maxPhotos: number; perks: string[] }
export interface OrderExtra { id: string; name: string; price: number; hint: string }

export const PACKAGES: OrderPackage[] = [
  {
    id: 'co-ban',
    name: 'Cơ bản',
    price: 149_000,
    maxPhotos: 20,
    perks: ['Thiệp theo các mẫu có sẵn', 'Link mời chung cho khách', 'Đầy đủ thông tin lịch trình cưới'],
  },
  {
    id: 'day-du',
    name: 'Đầy đủ',
    price: 299_000,
    maxPhotos: 20,
    perks: [
      'Chỉnh sửa nội dung, thông tin theo yêu cầu từ một mẫu có sẵn',
      'Link mời ghi tên riêng từng khách',
      'File xác nhận dự tiệc',
      'Sửa đến khi ưng',
    ],
  },
  {
    id: 'rieng',
    name: 'Thiết kế riêng',
    price: 499_000,
    maxPhotos: 20,
    perks: [
      'Tư vấn và tạo thiệp theo ý cô dâu chú rể: phong cách, sở thích hoặc theo concept của bộ ảnh cưới',
      'Thiết kế riêng theo yêu cầu, hoặc duy nhất',
      'Hỗ trợ từ A đến Z',
    ],
  },
];

/** Dịch vụ thêm (đang tắt). Thêm mục vào đây là trang tạo thiệp hiện lại phần chọn. */
export const EXTRAS: OrderExtra[] = [];

export const MIN_PHOTOS = 3;
export const MAX_PHOTO_MB = 20;

export const STATUSES = [
  { id: 'new', name: 'Mới' },
  { id: 'doing', name: 'Đang làm' },
  { id: 'sent', name: 'Đã gửi bản nháp' },
  { id: 'done', name: 'Hoàn tất' },
  { id: 'cancel', name: 'Đã huỷ' },
] as const;
export type OrderStatus = (typeof STATUSES)[number]['id'];
export const statusName = (id: string) => STATUSES.find((s) => s.id === id)?.name || id;

/** Một bên gia đình: tên, bố mẹ và địa chỉ nhà. */
export interface OrderPerson { name: string; father: string; mother: string; home: string }
/** Lễ cưới của một bên: nhà trai là lễ thành hôn, nhà gái là lễ vu quy. */
export interface OrderEvent { date: string; time: string; venue: string; address: string }

export const EVENT_NAMES = { groom: 'Lễ thành hôn', bride: 'Lễ vu quy' } as const;

/** Thông tin cặp đôi gửi lên. */
export interface QuickOrderInput {
  draftId: string;
  template: string;
  tone: string;
  pkg: string;
  extras: string[];
  groom: OrderPerson;
  bride: OrderPerson;
  groomEvent: OrderEvent;
  brideEvent: OrderEvent;
  /** Ngày giờ chính (lễ nhà trai, không có thì lễ nhà gái): dùng cho tiêu đề, danh sách, đường dẫn thiệp. */
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  /** Chỉ có ở yêu cầu gửi trước khi tách lễ hai bên. */
  venue?: string;
  address?: string;
  phone: string;
  note: string;
  photos: string[];
}

export interface QuoteLine { name: string; price: number }
export interface Quote { lines: QuoteLine[]; total: number }

export function quoteOf(pkgId: string, extraIds: string[]): Quote {
  const pkg = PACKAGES.find((p) => p.id === pkgId) ?? PACKAGES[0];
  const lines: QuoteLine[] = [{ name: `Gói ${pkg.name}`, price: pkg.price }];
  for (const e of EXTRAS) if (extraIds.includes(e.id)) lines.push({ name: e.name, price: e.price });
  return { lines, total: lines.reduce((n, l) => n + l.price, 0) };
}

export const money = (n: number) => `${n.toLocaleString('vi-VN')}đ`;

const str = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const person = (v: unknown): OrderPerson => {
  const o = (v && typeof v === 'object' ? v : {}) as Record<string, unknown>;
  return { name: str(o.name, 40), father: str(o.father, 60), mother: str(o.mother, 60), home: str(o.home, 200) };
};
const event = (v: unknown): OrderEvent => {
  const o = (v && typeof v === 'object' ? v : {}) as Record<string, unknown>;
  return { date: str(o.date, 10), time: str(o.time, 5), venue: str(o.venue, 120), address: str(o.address, 200) };
};
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^\d{2}:\d{2}$/;

/** "2027-02-14" → "14/02/2027" */
export const vnDate = (d: string) => d.split('-').reverse().join('/');
/** "14/02/2027 lúc 11:00" hoặc chuỗi rỗng khi chưa có ngày. */
export const eventWhen = (e?: Partial<OrderEvent>) => (e?.date ? `${vnDate(e.date)}${e.time ? ` lúc ${e.time}` : ''}` : '');

/**
 * Kiểm tra và làm sạch dữ liệu. `photoOk` quyết định link ảnh nào được nhận (server chỉ nhận ảnh trong thư mục
 * nháp của chính người gửi). Trả về lỗi theo từng ô để trình duyệt hiện cạnh ô đó.
 */
export function parseOrder(raw: unknown, templateOk: (id: string) => boolean, photoOk: (src: string) => boolean): { value: QuickOrderInput; errors: Record<string, string> } {
  const o = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const value: QuickOrderInput = {
    draftId: str(o.draftId, 40),
    template: str(o.template, 40),
    tone: str(o.tone, 30),
    pkg: str(o.pkg, 20),
    extras: Array.isArray(o.extras) ? o.extras.filter((e): e is string => typeof e === 'string' && EXTRAS.some((x) => x.id === e)) : [],
    groom: person(o.groom),
    bride: person(o.bride),
    groomEvent: event(o.groomEvent),
    brideEvent: event(o.brideEvent),
    date: '',
    time: '',
    phone: str(o.phone, 20),
    note: str(o.note, 1000),
    photos: Array.isArray(o.photos) ? o.photos.filter((p): p is string => typeof p === 'string').slice(0, 40) : [],
  };
  const main = value.groomEvent.date ? value.groomEvent : value.brideEvent;
  value.date = main.date;
  value.time = main.time;
  const errors: Record<string, string> = {};
  const pkg = PACKAGES.find((p) => p.id === value.pkg);
  if (!templateOk(value.template)) errors.template = 'Bạn chọn một mẫu thiệp nhé.';
  if (!pkg) errors.pkg = 'Bạn chọn một gói nhé.';
  if (!value.groom.name) errors.groomName = 'Nhập tên chú rể.';
  if (!value.bride.name) errors.brideName = 'Nhập tên cô dâu.';
  for (const [k, e] of [['groom', value.groomEvent], ['bride', value.brideEvent]] as const) {
    if (e.date && !DATE_RE.test(e.date)) errors[`${k}Date`] = 'Ngày chưa đúng.';
    if (e.time && !TIME_RE.test(e.time)) errors[`${k}Time`] = 'Giờ chưa đúng.';
  }
  if (!value.groomEvent.date && !value.brideEvent.date) errors.groomDate = 'Chọn ngày lễ của ít nhất một bên.';
  if (!/^[0-9+ .()-]{8,20}$/.test(value.phone)) errors.phone = 'Nhập số điện thoại hoặc Zalo để chúng tôi liên hệ.';
  const bad = value.photos.some((p) => !photoOk(p));
  if (bad) errors.photos = 'Có ảnh chưa tải lên xong, bạn tải lại nhé.';
  else if (value.photos.length < MIN_PHOTOS) errors.photos = `Cần ít nhất ${MIN_PHOTOS} ảnh cưới.`;
  else if (pkg && value.photos.length > pkg.maxPhotos) errors.photos = `Gói ${pkg.name} nhận tối đa ${pkg.maxPhotos} ảnh.`;
  return { value, errors };
}
