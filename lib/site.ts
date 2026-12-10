/** Tên miền chính thức của trang. */
export const PRODUCTION_URL = 'https://foreverlove.info.vn';

/**
 * Địa chỉ gốc của trang (không có "/" ở cuối), dùng cho SEO, sitemap, ảnh chia sẻ và JSON-LD.
 * Thứ tự: NEXT_PUBLIC_SITE_URL → tên miền chính khi build production → localhost khi chạy trên máy.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || (process.env.NODE_ENV === 'production' ? PRODUCTION_URL : 'http://localhost:3000')
).replace(/\/+$/, '');
