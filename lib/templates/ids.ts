/** Id và tên các mẫu thiệp; tách riêng để máy chủ và form kiểm tra id mà không phải nạp HTML của mẫu. */
export const DEFAULT_TEMPLATE_ID = 'song-hy-v2-do';

export const TEMPLATE_OPTIONS = [
  { id: DEFAULT_TEMPLATE_ID, name: 'Song Hỷ' },
  { id: 'giay-phac-thao', name: 'Giấy Phác Thảo' },
  { id: 'thu-may-chu', name: 'Thư Máy Chữ' },
  { id: 'hong-pastel', name: 'Hồng Pastel' },
  { id: 'kem-hoa-cuc', name: 'Kem Hoa Cúc' },
  { id: 'hoa-hong-do', name: 'Hoa Hồng Đỏ' },
  { id: 'cuon-phim', name: 'Cuộn Phim' },
  { id: 'bach-lua', name: 'Bạch Lụa' },
  { id: 'nhung-do', name: 'Nhung Đỏ' },
  { id: 'vang-do', name: 'Vang Đỏ' },
  { id: 'nha-co-hy', name: 'Nhà Có Hỷ' },
  { id: 'xanh-o-liu', name: 'Xanh Ô Liu' },
  { id: 'do-ruou', name: 'Đỏ Rượu' },
  { id: 'bac-ha', name: 'Bạc Hà' },
  { id: 'lan-trang', name: 'Lan Trắng' },
  { id: 'do-do-viet-tay', name: 'Đỏ Đô Viết Tay' },
  { id: 'vom-trang-do', name: 'Vòm Trắng Đỏ' },
  { id: 'trang-bac', name: 'Trắng Bạc' },
  { id: 'reu-polaroid', name: 'Rêu Polaroid' },
  { id: 'hong-mau-nuoc', name: 'Hồng Màu Nước' },
  { id: 'lich-kep-giay', name: 'Lịch Kẹp Giấy' },
  { id: 'doi-co-reu', name: 'Đồi Cỏ Rêu' },
  { id: 'tap-chi-love', name: 'Tạp Chí Love' },
  { id: 'hong-nang-ly', name: 'Hồng Nâng Ly' },
  { id: 'no-do', name: 'Nơ Đỏ' },
  { id: 'phong-bi-do', name: 'Phong Bì Đỏ' },
  { id: 'xanh-sage', name: 'Xanh Sage' },
  { id: 'rung-trang', name: 'Rừng Trăng' },
  { id: 'hy-vang-do', name: 'Hỷ Vàng Đỏ' },
  { id: 'scrapbook-do', name: 'Scrapbook Đỏ' },
  { id: 'hy-co-dien', name: 'Hỷ Cổ Điển' },
  { id: 'san-vuon-trang', name: 'Sân Vườn Trắng' },
  { id: 'chu-ky-hong', name: 'Chữ Ký Hồng' },
  { id: 'hong-phan', name: 'Hồng Phấn' },
  { id: 'den-trang', name: 'Đen Trắng' },
  { id: 'tulip-be', name: 'Tulip Be' },
  { id: 'giay-xam', name: 'Giấy Xám' },
  { id: 'vang-hoat-hinh', name: 'Vàng Hoạt Hình' },
  { id: 'rong-phuong', name: 'Rồng Phượng' },
  { id: 'chu-sa', name: 'Chu Sa' },
  { id: 'phuc-hy', name: 'Phúc Hỷ' },
  { id: 'ho-phach', name: 'Hổ Phách' },
  { id: 'hy-ren-do', name: 'Hỷ Ren Đỏ' },
  { id: 'sac-be', name: 'Sắc Be Thanh Lịch' },
  { id: 'nang-trang', name: 'Nắng Trắng Ngời' },
  { id: 'ruby', name: 'Ruby Thanh Lịch' },
  { id: 'duyen-dang-04', name: 'Duyên Dáng 04' },
  { id: 'duyen-dang-pastel', name: 'Duyên Dáng Pastel' },
  { id: 'duyen-dang-01', name: 'Duyên Dáng 01' },
  { id: 'hoa-rum', name: 'Hoa Rum' },
  { id: 'hoa-dau-biec', name: 'Hoa Đậu Biếc' },
  { id: 'o-liu', name: 'Ô Liu' },
  { id: 'la-thu', name: 'Lá Thư' },
  { id: 'thu-hy', name: 'Thư Hỷ' },
  { id: 'truyen-thong-01', name: 'Truyền Thống 01' },
  { id: 'duyen-dang-02', name: 'Duyên Dáng 02' },
  { id: 'thien-nhien-01', name: 'Thiên Nhiên 01' },
  { id: 'chuyen-bay', name: 'Chuyến Bay' },
  { id: 'nau-moc', name: 'Nâu Mộc' },
  { id: 'thanh-manh', name: 'Thanh Mảnh' },
  { id: 'ngoc-lan', name: 'Ngọc Lan' },
  { id: 'ho-chieu', name: 'Hộ Chiếu' },
  { id: 'mau-don-do', name: 'Mẫu Đơn Đỏ' },
  { id: 'duyen-dang-blue', name: 'Duyên Dáng Blue' },
  { id: 'hoa-be', name: 'Hoa Be' },
  { id: 'song-hy', name: 'Song Hỷ 1' },
] as const;

/** Id mẫu hợp lệ; id lạ hoặc id cũ đã bỏ thì quay về Song Hỷ. */
export const templateIdOf = (theme?: unknown): string =>
  typeof theme === 'string' && TEMPLATE_OPTIONS.some((t) => t.id === theme) ? theme : DEFAULT_TEMPLATE_ID;

/** Tông màu chọn được cho từng mẫu; tông đầu tiên là mặc định. `swatch` là [nền, màu nhấn] để vẽ ô chọn. */
export interface TemplateTone { id: string; name: string; swatch: [string, string] }
const PASTEL_TONES: TemplateTone[] = [
  { id: 'hong', name: 'Hồng phấn', swatch: ['#ffc8d8', '#d6336c'] },
  { id: 'trang', name: 'Trắng', swatch: ['#ffffff', '#7a5c3e'] },
  { id: 'tim-nhe', name: 'Tím nhẹ', swatch: ['#e6dcf8', '#7a52c7'] },
];
export const TEMPLATE_TONES: Record<string, TemplateTone[]> = {
  [DEFAULT_TEMPLATE_ID]: [
    { id: 'do-son', name: 'Đỏ son', swatch: ['#f5f0e8', '#6b1e2b'] },
    { id: 'hong-dao', name: 'Hồng đào', swatch: ['#f5f0e8', '#823047'] },
    { id: 'tim-man', name: 'Tím mận', swatch: ['#f5f0e8', '#673257'] },
    { id: 'xanh-than', name: 'Xanh than', swatch: ['#f5f0e8', '#314063'] },
    { id: 'trang', name: 'Trắng đỏ', swatch: ['#ffffff', '#7a1521'] },
  ],
  'giay-phac-thao': PASTEL_TONES,
  'thu-may-chu': PASTEL_TONES,
};
/** Tông hợp lệ của mẫu; tông lạ thì về tông mặc định, mẫu không có tông thì ''. */
export const toneOf = (theme: unknown, tone?: unknown): string => {
  const list = TEMPLATE_TONES[templateIdOf(theme)];
  if (!list) return '';
  return list.find((t) => t.id === tone)?.id || list[0].id;
};
