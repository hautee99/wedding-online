/**
 * CSS riêng cho từng thiệp: admin chỉnh chút giao diện cho một cặp đôi mà không đụng tới mẫu gốc
 * hay thiệp khác dùng chung mẫu. CSS được chèn cuối <head>, sau CSS của mẫu, nên luật cùng độ ưu tiên sẽ thắng.
 * Phía cặp đôi lưu thiệp theo danh sách trường cố định (toConfig) nên họ không tự đặt được trường này.
 */
export const CUSTOM_CSS_MAX = 20_000;

/** Làm sạch CSS: cắt độ dài, bỏ mọi dấu "<" để không đóng được thẻ <style> hay chèn thẻ HTML. */
export function cleanCustomCss(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw.slice(0, CUSTOM_CSS_MAX).replace(/</g, '').trim();
}

/** Chèn CSS riêng vào HTML thiệp đã dựng (ngay trước </head>). Không có CSS thì trả nguyên HTML. */
export function withCustomCss(html: string, raw: unknown): string {
  const css = cleanCustomCss(raw);
  if (!css) return html;
  const at = html.lastIndexOf('</head>');
  const tag = `<style id="css-rieng">\n${css}\n</style>\n`;
  return at < 0 ? tag + html : html.slice(0, at) + tag + html.slice(at);
}
