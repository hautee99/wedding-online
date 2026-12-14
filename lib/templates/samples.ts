/**
 * Ảnh mẫu của từng mẫu thiệp, tách khỏi phần dựng thiệp để trình sửa thiệp dùng được mà không phải tải cả bộ mẫu.
 */

/** Ảnh mẫu: ảnh Unsplash (giấy phép Unsplash, nguồn từng ảnh ở public/assets/stock/credits.json). */
const STOCK = (f: string) => `/assets/stock/${f}.jpg`;
/**
 * Năm bộ ảnh mẫu, mỗi bộ là trọn một buổi chụp của MỘT cặp đôi để cả thiệp không lẫn ảnh nhiều cặp:
 * nui (Reborn Filmes, Pexels: chụp trước cưới trên núi lúc hoàng hôn), rung (Reborn Filmes, Pexels: rừng và đồng cỏ),
 * kimono (@hieuanhcauam, Unsplash: áo kimono trong vườn kiểu Nhật), aodai và cuoi (HACA Wedding Film, Unsplash:
 * lễ cưới Việt áo dài đỏ và ngày cưới váy trắng; đã bỏ mọi ảnh lộ tên thật). Ảnh 01–05 là bìa, cô dâu, chú rể, đi dạo, cận tay.
 */
export type SampleSet = { hero: string; bride: string; groom: string; walk: string; rings: string; album: string[] };
const sampleSet = (name: string, count: number): SampleSet => {
  const f = (n: number) => STOCK(`${name}-${String(n).padStart(2, '0')}`);
  return { hero: f(1), bride: f(2), groom: f(3), walk: f(4), rings: f(5), album: Array.from({ length: count - 5 }, (_, i) => f(i + 6)) };
};
const SAMPLE_SETS = {
  nui: sampleSet('nui', 31), rung: sampleSet('rung', 31), kimono: sampleSet('kimono', 21),
  aodai: sampleSet('aodai', 20), cuoi: sampleSet('cuoi', 17),
};
/**
 * Mẫu nào dùng bộ ảnh nào: hỷ, truyền thống Việt dùng áo dài đỏ; đỏ hoa lá dùng kimono; xanh, pastel dùng rừng;
 * trắng, kem sang trọng dùng ngày cưới váy trắng; còn lại (nâu, hiện đại) dùng núi.
 */
const SET_OF: Record<string, keyof typeof SAMPLE_SETS> = {};
for (const id of ['song-hy', 'thu-hy', 'nha-co-hy', 'hy-vang-do', 'hy-co-dien', 'phuc-hy', 'hy-ren-do', 'truyen-thong-01', 'chu-sa',
  'rong-phuong', 'do-do-viet-tay', 'vang-do', 'lich-to']) SET_OF[id] = 'aodai';
for (const id of ['mau-don-do', 'hoa-be', 'duyen-dang-01', 'nhung-do', 'do-ruou', 'scrapbook-do', 'ruby', 'phong-bi-do', 'hoa-rum',
  'bach-lua', 'hoa-hong-do']) SET_OF[id] = 'kimono';
for (const id of ['thien-nhien-01', 'o-liu', 'xanh-o-liu', 'xanh-sage', 'doi-co-reu', 'reu-polaroid', 'rung-trang', 'bac-ha', 'hoa-dau-biec',
  'duyen-dang-blue', 'la-thu', 'hong-pastel', 'hong-phan', 'hong-mau-nuoc', 'chu-ky-hong', 'tulip-be', 'lan-trang', 'vang-hoat-hinh',
  'duyen-dang-pastel', 'thu-may-chu', 'khoi-men']) SET_OF[id] = 'rung';
for (const id of ['ngoc-lan', 'vom-trang-do', 'trang-bac', 'nang-trang', 'san-vuon-trang', 'no-do', 'lich-kep-giay', 'hong-nang-ly',
  'duyen-dang-02', 'sac-be']) SET_OF[id] = 'cuoi';
export const samplesFor = (theme?: string): SampleSet => SAMPLE_SETS[(theme && SET_OF[theme]) || 'nui'];

/** Song Hỷ dựng từ bản thiết kế gốc nên có bộ ảnh riêng: khung vòm, ảnh nền câu nói, 9 ảnh album, 1 ảnh cửa và 5 đèn lồng. */
const SH = (id: string) => `https://assets.chungdoi.com/photo-library/design/${id}.webp`;
const SONG_HY_ORIGINALS: SampleSet = {
  hero: SH('c0c85699ec961efa2db8747663ff1a34ad9237b8f5c4bc9c18db8e5c33e16f76'),
  walk: SH('47fc6849f535d2209a08e0cf9a194cda339ef7d3d2bf972e9a7f52cb0f02123e'),
  bride: '',
  groom: '',
  rings: '',
  album: [
    'c0c85699ec961efa2db8747663ff1a34ad9237b8f5c4bc9c18db8e5c33e16f76', '4d6e1c30ebc284cd280f15c6eaec1bcaf217e11ae77ebd6d3ab2451862b4cb16',
    '67bc491069e7000fb81801493762b54b2ce50ec17480bf130c57a80070d3cd07', '6838b166521568b23a25f69ee82521ce4a139e19cd62421ca29b914617acb26c',
    '47fc6849f535d2209a08e0cf9a194cda339ef7d3d2bf972e9a7f52cb0f02123e', 'aafe53b0d5d87b34515c07c01477fe0d0f73c3f147db4991c338e87dba8b6774',
    'ebb7a7e1bbe7e4924b4b406da9f6eff2ced994c56ce215db53c8754e1e9507f2', '7520b82ba87951110cb2eb9db56e70d3df7c333f0da9159890e1567c627aaada',
    'dc51ba0f561fe4b6da94ab1e78ea3839e6dc15b94536fc3285ff562ed73313bf',
    // ảnh cửa và 5 đèn lồng
    'ebb7a7e1bbe7e4924b4b406da9f6eff2ced994c56ce215db53c8754e1e9507f2', '4d6e1c30ebc284cd280f15c6eaec1bcaf217e11ae77ebd6d3ab2451862b4cb16',
    '67bc491069e7000fb81801493762b54b2ce50ec17480bf130c57a80070d3cd07', '6838b166521568b23a25f69ee82521ce4a139e19cd62421ca29b914617acb26c',
    'aafe53b0d5d87b34515c07c01477fe0d0f73c3f147db4991c338e87dba8b6774', '7520b82ba87951110cb2eb9db56e70d3df7c333f0da9159890e1567c627aaada',
  ].map(SH),
};

/** Ảnh gốc khách thấy khi thiệp chưa có ảnh riêng; trình sửa đặt chúng vào ô trống để giữ nguyên vẻ của mẫu. */
export const originalPhotos = (theme?: string): SampleSet => (theme === 'song-hy-v2-do' ? SONG_HY_ORIGINALS : samplesFor(theme));
