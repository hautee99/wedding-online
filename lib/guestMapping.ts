/**
 * Utility to resolve guest name from query parameters or slug
 */

export function resolveGuestName(
  slugOrParam?: string | null,
  guestMap?: Record<string, string>
): string {
  if (!slugOrParam) {
    return 'Quý Khách & Gia Đình';
  }

  const clean = slugOrParam.trim();
  const lowerKey = clean.toLowerCase();

  // 1. Check mapping dictionary if provided
  if (guestMap && guestMap[lowerKey]) {
    return guestMap[lowerKey];
  }

  // 2. Try URL decoding
  try {
    const decoded = decodeURIComponent(clean);
    if (decoded.includes('-') || decoded.includes('_')) {
      return decoded
        .replace(/[-_]+/g, ' ')
        .split(' ')
        .filter(Boolean)
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ');
    }
    return decoded;
  } catch (e) {
    // fallback
    return clean;
  }
}

export function generateGuestSlug(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Tạo slug chuẩn cho cặp đôi: [ten-chu-re]-[ten-co-dau]-[nam-cuoi]
 * Ví dụ: "Mạnh Dũng" + "Mai Chi" + "2026-11-20" -> "manhdung-maichi-2026"
 */
export function generateWeddingSlug(
  groomName: string,
  brideName: string,
  weddingDate?: string
): string {
  const gSlug = generateGuestSlug(groomName || 'chure').replace(/-/g, '');
  const bSlug = generateGuestSlug(brideName || 'codau').replace(/-/g, '');
  let year = '2026';
  if (weddingDate) {
    try {
      const match = weddingDate.match(/\d{4}/);
      if (match) {
        year = match[0];
      }
    } catch {}
  }
  return `${gSlug}-${bSlug}-${year}`.toLowerCase();
}

