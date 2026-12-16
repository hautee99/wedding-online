import type { TextEdit } from './textEdits';
export interface WeddingTheme {
  id: string;
  alias: string[];
  name: string;
  badge: string;
  desc: string;
  icon: string;
  colors: string[];
  customHtml?: string;
  previewImage?: string;
  isCustom?: boolean;
  createdAt?: string;
}

export interface PersonInfo {
  name: string;
  fullName: string;
  father: string;
  mother: string;
  phone: string;
  facebook: string;
  bankName: string;
  bankNumber: string;
  bankAccountName: string;
  /** Trường cũ mà template Song Hỷ V2 còn đọc (dữ liệu hiện tại dùng father/mother). */
  fatherName?: string;
  motherName?: string;
}

export interface BankAccountInfo {
  bankName?: string;
  accountNumber?: string;
  accountName?: string;
  qrCode?: string;
  /** Tài khoản của ai. Thiếu thì tài khoản đầu là chú rể, tài khoản thứ hai là cô dâu. */
  role?: 'groom' | 'bride';
}

export interface CeremonyInfo {
  title: string;
  time: string;
  venue: string;
  address: string;
  mapUrl: string;
  calendarUrl?: string;
  embedMapUrl?: string;
}

export interface LookbookPhoto {
  src: string;
  title: string;
  caption: string;
}

export interface ScheduleItem {
  time: string;
  title: string;
}

/** Phần nội dung chỉ thiệp do cặp đôi tự làm mới có. */
export interface InviteDetails {
  venue: string;
  address: string;
  mapUrl: string;
  welcomeTime: string;
  banquetTime: string;
  groomRole: string;
  brideRole: string;
  schedule: ScheduleItem[];
  /** Tiệc nhà gái riêng (Song Hỷ hiện hai thẻ Nhà Trai / Nhà Gái). Thiếu hoặc trống = hai nhà chung một tiệc. */
  brideParty?: PartyInfo;
}

/** Một buổi tiệc: ngày YYYY-MM-DD, giờ HH:MM, nơi tổ chức. */
export interface PartyInfo {
  date: string;
  time: string;
  venue: string;
  address: string;
  mapUrl: string;
}

export interface WeddingConfig {
  theme: string;
  coupleQuote?: string;
  weddingDate: string;
  groom: PersonInfo;
  bride: PersonInfo;
  ceremonyGroom: CeremonyInfo;
  ceremonyBride: CeremonyInfo;
  images: {
    hero: string;
    groom: string;
    bride: string;
    rings: string;
    walk: string;
  };
  albumPhotos: LookbookPhoto[];
  guestMap: Record<string, string>;
  customAiHtml?: string;
  customAiPrompt?: string;
  /** Có trường này là thiệp do cặp đôi tự làm: không hiện bất kỳ dữ liệu mẫu nào. */
  invite?: InviteDetails;
  /** Tuỳ chọn: template Song Hỷ V2 đọc tài khoản đầu tiên để thay thông tin VietQR. */
  bankAccounts?: BankAccountInfo[];
  /** Nhạc nền riêng của thiệp: '' (hoặc thiếu) = mặc định của mẫu, 'none' = tắt nhạc, còn lại là link bài nhạc. */
  music?: string;
  /** Tên bài hiện trên trình phát khi dùng nhạc riêng. */
  musicTitle?: string;
  /** Tông màu của mẫu (xem TEMPLATE_TONES trong lib/templates/ids.ts); thiếu thì dùng tông mặc định. */
  tone?: string;
  /** CSS riêng của thiệp này (chỉ admin sửa), chèn sau CSS của mẫu nên chỉ đè lên đúng thiệp này. Xem lib/customCss.ts. */
  customCss?: string;
  /** Ẩn live lời chúc (bong bóng lời chúc và thanh gửi lời chúc) trên trang thiệp. Chỉ admin bật. */
  hideWishChat?: boolean;
  /** Chữ cứng của mẫu mà cặp đôi viết lại, theo từng mẫu. Xem lib/textEdits.ts. */
  textEdits?: TextEdit[];
}

export interface RsvpEntry {
  id: number | string;
  name: string;
  side: 'Nhà Trai' | 'Nhà Gái';
  attending: 'yes' | 'no';
  guestsCount: number;
  message: string;
  createdAt: string;
}

export interface AudioTrack {
  title: string;
  src: string;
}
