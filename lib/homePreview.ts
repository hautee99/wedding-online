import { DEFAULT_CONFIG } from './defaultData';
import { renderInvitation, templateIdOf } from './templates';
import type { PersonInfo, WeddingConfig } from './types';

/** Tên khách gõ được chèn vào HTML: chỉ giữ chữ, dấu, khoảng trắng và vài dấu nối. */
export const cleanName = (v: string) => v.normalize('NFC').replace(/[^\p{L}\p{M}\s.'-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 24);

/** Thiệp xem thử với cặp đôi hư cấu: chỉ dựng trên máy khách, không đọc hay ghi Firebase. */
export function previewHtml(groom: string, bride: string, date: string, templateId?: string): string {
  const person = (base: PersonInfo, name: string, father: string, mother: string): PersonInfo => ({
    ...base, name, fullName: name, fatherName: father, motherName: mother,
  });
  const config: WeddingConfig = {
    ...DEFAULT_CONFIG,
    theme: templateIdOf(templateId),
    weddingDate: /^\d{4}-\d{2}-\d{2}$/.test(date) ? `${date}T17:30:00` : '2027-02-14T17:30:00',
    coupleQuote: '',
    groom: person(DEFAULT_CONFIG.groom, cleanName(groom) || 'Minh', 'Tên bố', 'Tên mẹ'),
    bride: person(DEFAULT_CONFIG.bride, cleanName(bride) || 'An', 'Tên bố', 'Tên mẹ'),
    albumPhotos: [],
    bankAccounts: [],
  };
  return renderInvitation(config, 'bạn');
}
