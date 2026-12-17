import 'server-only';
import { withCustomCss } from '../customCss';
import { withTextEdits } from '../textEdits';
import { withRefresh } from './refresh';
import type { WeddingConfig } from '../types';
import { DEFAULT_TEMPLATE_ID, templateIdOf } from './ids';
import { renderDynamicSongHyHtml } from './songHyV2DoTemplate';
import { HONG_PASTEL_ID, renderHongPastelHtml } from './hongPastelTemplate';
import { KEM_HOA_CUC_ID, renderKemHoaCucHtml } from './kemHoaCucTemplate';
import { HOA_HONG_DO_ID, renderHoaHongDoHtml } from './hoaHongDoTemplate';
import { CUON_PHIM_ID, renderCuonPhimHtml } from './cuonPhimTemplate';
import { BACH_LUA_ID, renderBachLuaHtml } from './bachLuaTemplate';
import { NHUNG_DO_ID, renderNhungDoHtml } from './nhungDoTemplate';
import { VANG_DO_ID, renderVangDoHtml } from './vangDoTemplate';
import { NHA_CO_HY_ID, renderNhaCoHyHtml } from './nhaCoHyTemplate';
import { XANH_O_LIU_ID, renderXanhOLiuHtml } from './xanhOLiuTemplate';
import { DO_RUOU_ID, renderDoRuouHtml } from './doRuouTemplate';
import { BAC_HA_ID, renderBacHaHtml } from './bacHaTemplate';
import { LAN_TRANG_ID, renderLanTrangHtml } from './lanTrangTemplate';
import { DO_DO_VIET_TAY_ID, renderDoDoVietTayHtml } from './doDoVietTayTemplate';
import { VOM_TRANG_DO_ID, renderVomTrangDoHtml } from './vomTrangDoTemplate';
import { TRANG_BAC_ID, renderTrangBacHtml } from './trangBacTemplate';
import { REU_POLAROID_ID, renderReuPolaroidHtml } from './reuPolaroidTemplate';
import { GIAY_PHAC_THAO_ID, renderGiayPhacThaoHtml } from './giayPhacThaoTemplate';
import { THU_MAY_CHU_ID, renderThuMayChuHtml } from './thuMayChuTemplate';
import { LICH_TO_ID, renderLichToHtml } from './lichToTemplate';
import { MEN_SU_ID, renderMenSuHtml } from './menSuTemplate';
import { KHOI_MEN_ID, renderKhoiMenHtml } from './khoiMenTemplate';
import { HONG_MAU_NUOC_ID, renderHongMauNuocHtml } from './hongMauNuocTemplate';
import { LICH_KEP_GIAY_ID, renderLichKepGiayHtml } from './lichKepGiayTemplate';
import { DOI_CO_REU_ID, renderDoiCoReuHtml } from './doiCoReuTemplate';
import { TAP_CHI_LOVE_ID, renderTapChiLoveHtml } from './tapChiLoveTemplate';
import { HONG_NANG_LY_ID, renderHongNangLyHtml } from './hongNangLyTemplate';
import { NO_DO_ID, renderNoDoHtml } from './noDoTemplate';
import { PHONG_BI_DO_ID, renderPhongBiDoHtml } from './phongBiDoTemplate';
import { XANH_SAGE_ID, renderXanhSageHtml } from './xanhSageTemplate';
import { RUNG_TRANG_ID, renderRungTrangHtml } from './rungTrangTemplate';
import { HY_VANG_DO_ID, renderHyVangDoHtml } from './hyVangDoTemplate';
import { SCRAPBOOK_DO_ID, renderScrapbookDoHtml } from './scrapbookDoTemplate';
import { HY_CO_DIEN_ID, renderHyCoDienHtml } from './hyCoDienTemplate';
import { SAN_VUON_TRANG_ID, renderSanVuonTrangHtml } from './sanVuonTrangTemplate';
import { CHU_KY_HONG_ID, renderChuKyHongHtml } from './chuKyHongTemplate';
import { HONG_PHAN_ID, renderHongPhanHtml } from './phongBiDoTemplate';
import { TULIP_BE_ID, renderTulipBeHtml } from './tulipBeTemplate';
import { GIAY_XAM_ID, renderGiayXamHtml } from './giayXamTemplate';
import { VANG_HOAT_HINH_ID, renderVangHoatHinhHtml } from './vangHoatHinhTemplate';
import { RONG_PHUONG_ID, renderRongPhuongHtml } from './rongPhuongTemplate';
import { CHU_SA_ID, renderChuSaHtml } from './chuSaTemplate';
import { PHUC_HY_ID, renderPhucHyHtml } from './phucHyTemplate';
import { HO_PHACH_ID, renderHoPhachHtml } from './hoPhachTemplate';
import { HY_REN_DO_ID, renderHyRenDoHtml } from './hyRenDoTemplate';
import { SAC_BE_ID, renderSacBeHtml } from './sacBeTemplate';
import { NANG_TRANG_ID, renderNangTrangHtml } from './nangTrangTemplate';
import { RUBY_ID, renderRubyHtml } from './rubyTemplate';
import { DUYEN_DANG_04_ID, DUYEN_DANG_PASTEL_ID, renderDuyenDang04Html, renderDuyenDangPastelHtml } from './duyenDang04Template';
import { DUYEN_DANG_01_ID, renderDuyenDang01Html } from './duyenDang01Template';
import { HOA_RUM_ID, renderHoaRumHtml } from './hoaRumTemplate';
import { HOA_DAU_BIEC_ID, renderHoaDauBiecHtml } from './hoaDauBiecTemplate';
import { O_LIU_ID, renderOLiuHtml } from './oLiuTemplate';
import { LA_THU_ID, renderLaThuHtml, renderThuHyHtml, THU_HY_ID } from './laThuTemplate';
import { TRUYEN_THONG_01_ID, renderTruyenThong01Html } from './truyenThong01Template';
import { DUYEN_DANG_02_ID, renderDuyenDang02Html } from './duyenDang02Template';
import { THIEN_NHIEN_01_ID, renderThienNhien01Html } from './thienNhien01Template';
import { CHUYEN_BAY_ID, renderChuyenBayHtml } from './chuyenBayTemplate';
import { NAU_MOC_ID, renderNauMocHtml } from './nauMocTemplate';
import { THANH_MANH_ID, renderThanhManhHtml } from './thanhManhTemplate';
import { NGOC_LAN_ID, renderNgocLanHtml } from './ngocLanTemplate';
import { HO_CHIEU_ID, renderHoChieuHtml } from './hoChieuTemplate';
import { MAU_DON_DO_ID, renderMauDonDoHtml } from './mauDonDoTemplate';
import { DUYEN_DANG_BLUE_ID, renderDuyenDangBlueHtml } from './duyenDangBlueTemplate';
import { HOA_BE_ID, renderHoaBeHtml } from './hoaBeTemplate';
import { SONG_HY_ID, renderSongHyHtml } from './songHyTemplate';

export { DEFAULT_TEMPLATE_ID, TEMPLATE_OPTIONS, templateIdOf } from './ids';

type Render = (config: WeddingConfig, guestName?: string) => string;

/** Mọi mẫu thiệp dựng được, theo id lưu trong WeddingConfig.theme. */
export const TEMPLATE_RENDERERS: Record<string, Render> = {
  [DEFAULT_TEMPLATE_ID]: renderDynamicSongHyHtml,
  [HONG_PASTEL_ID]: renderHongPastelHtml,
  [KEM_HOA_CUC_ID]: renderKemHoaCucHtml,
  [HOA_HONG_DO_ID]: renderHoaHongDoHtml,
  [CUON_PHIM_ID]: renderCuonPhimHtml,
  [BACH_LUA_ID]: renderBachLuaHtml,
  [NHUNG_DO_ID]: renderNhungDoHtml,
  [VANG_DO_ID]: renderVangDoHtml,
  [NHA_CO_HY_ID]: renderNhaCoHyHtml,
  [XANH_O_LIU_ID]: renderXanhOLiuHtml,
  [DO_RUOU_ID]: renderDoRuouHtml,
  [BAC_HA_ID]: renderBacHaHtml,
  [LAN_TRANG_ID]: renderLanTrangHtml,
  [DO_DO_VIET_TAY_ID]: renderDoDoVietTayHtml,
  [VOM_TRANG_DO_ID]: renderVomTrangDoHtml,
  [TRANG_BAC_ID]: renderTrangBacHtml,
  [REU_POLAROID_ID]: renderReuPolaroidHtml,
  [GIAY_PHAC_THAO_ID]: renderGiayPhacThaoHtml,
  [THU_MAY_CHU_ID]: renderThuMayChuHtml,
  [LICH_TO_ID]: renderLichToHtml,
  [MEN_SU_ID]: renderMenSuHtml,
  [KHOI_MEN_ID]: renderKhoiMenHtml,
  [HONG_MAU_NUOC_ID]: renderHongMauNuocHtml,
  [LICH_KEP_GIAY_ID]: renderLichKepGiayHtml,
  [DOI_CO_REU_ID]: renderDoiCoReuHtml,
  [TAP_CHI_LOVE_ID]: renderTapChiLoveHtml,
  [HONG_NANG_LY_ID]: renderHongNangLyHtml,
  [NO_DO_ID]: renderNoDoHtml,
  [PHONG_BI_DO_ID]: renderPhongBiDoHtml,
  [XANH_SAGE_ID]: renderXanhSageHtml,
  [RUNG_TRANG_ID]: renderRungTrangHtml,
  [HY_VANG_DO_ID]: renderHyVangDoHtml,
  [SCRAPBOOK_DO_ID]: renderScrapbookDoHtml,
  [HY_CO_DIEN_ID]: renderHyCoDienHtml,
  [SAN_VUON_TRANG_ID]: renderSanVuonTrangHtml,
  [CHU_KY_HONG_ID]: renderChuKyHongHtml,
  [HONG_PHAN_ID]: renderHongPhanHtml,
  [TULIP_BE_ID]: renderTulipBeHtml,
  [GIAY_XAM_ID]: renderGiayXamHtml,
  [VANG_HOAT_HINH_ID]: renderVangHoatHinhHtml,
  [RONG_PHUONG_ID]: renderRongPhuongHtml,
  [CHU_SA_ID]: renderChuSaHtml,
  [PHUC_HY_ID]: renderPhucHyHtml,
  [HO_PHACH_ID]: renderHoPhachHtml,
  [HY_REN_DO_ID]: renderHyRenDoHtml,
  [SAC_BE_ID]: renderSacBeHtml,
  [NANG_TRANG_ID]: renderNangTrangHtml,
  [RUBY_ID]: renderRubyHtml,
  [DUYEN_DANG_04_ID]: renderDuyenDang04Html,
  [DUYEN_DANG_PASTEL_ID]: renderDuyenDangPastelHtml,
  [DUYEN_DANG_01_ID]: renderDuyenDang01Html,
  [HOA_RUM_ID]: renderHoaRumHtml,
  [HOA_DAU_BIEC_ID]: renderHoaDauBiecHtml,
  [O_LIU_ID]: renderOLiuHtml,
  [LA_THU_ID]: renderLaThuHtml,
  [THU_HY_ID]: renderThuHyHtml,
  [TRUYEN_THONG_01_ID]: renderTruyenThong01Html,
  [DUYEN_DANG_02_ID]: renderDuyenDang02Html,
  [THIEN_NHIEN_01_ID]: renderThienNhien01Html,
  [CHUYEN_BAY_ID]: renderChuyenBayHtml,
  [NAU_MOC_ID]: renderNauMocHtml,
  [THANH_MANH_ID]: renderThanhManhHtml,
  [NGOC_LAN_ID]: renderNgocLanHtml,
  [HO_CHIEU_ID]: renderHoChieuHtml,
  [MAU_DON_DO_ID]: renderMauDonDoHtml,
  [DUYEN_DANG_BLUE_ID]: renderDuyenDangBlueHtml,
  [HOA_BE_ID]: renderHoaBeHtml,
  [SONG_HY_ID]: renderSongHyHtml,
};

/** Dựng HTML thiệp theo mẫu cặp đôi đã chọn. */
export function renderInvitation(config: WeddingConfig, guestName = 'Quý Khách'): string {
  const theme = templateIdOf(config.theme);
  const html = TEMPLATE_RENDERERS[theme](config, guestName);
  // Chữ cặp đôi sửa riêng trên mẫu này (lib/textEdits.ts), rồi CSS riêng của admin
  return withCustomCss(withRefresh(withTextEdits(html, config.textEdits, theme, guestName || 'Quý Khách'), theme), config.customCss);
}
