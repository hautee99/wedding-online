import 'server-only';
import { DEFAULT_CONFIG } from './defaultData';
import { renderInvitation, templateIdOf } from './templates';
import type { PersonInfo, WeddingConfig } from './types';

/** Tên khách gõ được chèn vào HTML: chỉ giữ chữ, dấu, khoảng trắng và vài dấu nối. */
export const cleanName = (v: string) => v.normalize('NFC').replace(/[^\p{L}\p{M}\s.'-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 24);

/** Thiệp xem thử với cặp đôi hư cấu: chỉ dựng trên máy khách, không đọc hay ghi Firebase. */
export function previewHtml(groom: string, bride: string, date: string, templateId?: string, tone?: string): string {
  const person = (base: PersonInfo, name: string, father: string, mother: string): PersonInfo => ({
    ...base, name, fullName: name, fatherName: father, motherName: mother,
  });
  const config: WeddingConfig = {
    ...DEFAULT_CONFIG,
    theme: templateIdOf(templateId),
    tone: tone || undefined,
    weddingDate: /^\d{4}-\d{2}-\d{2}$/.test(date) ? `${date}T17:30:00` : '2027-02-14T17:30:00',
    coupleQuote: '',
    groom: person(DEFAULT_CONFIG.groom, cleanName(groom) || 'Minh', 'Tên bố', 'Tên mẹ'),
    bride: person(DEFAULT_CONFIG.bride, cleanName(bride) || 'An', 'Tên bố', 'Tên mẹ'),
    albumPhotos: [],
    // Tạm thời: mẫu Song Hỷ hiện hộp mừng cưới có QR của cả chú rể lẫn cô dâu. Số tài khoản toàn số 0, chỉ để xem giao diện.
    bankAccounts: templateIdOf(templateId) === 'song-hy-v2-do' ? [
      { role: 'groom', bankName: 'Vietcombank', accountNumber: '0000000000', accountName: `Chú rể ${cleanName(groom) || 'Minh'}`, qrCode: 'https://img.vietqr.io/image/vietcombank-0000000000-compact2.png?addInfo=Thiep%20mau' },
      { role: 'bride', bankName: 'Techcombank', accountNumber: '0000000000', accountName: `Cô dâu ${cleanName(bride) || 'An'}`, qrCode: 'https://img.vietqr.io/image/techcombank-0000000000-compact2.png?addInfo=Thiep%20mau' },
    ] : [],
  };
  return renderInvitation(config, 'bạn');
}
