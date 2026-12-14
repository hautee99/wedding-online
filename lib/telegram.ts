import 'server-only';

/**
 * Báo tin qua Telegram (cùng bot với project portfolio).
 * Cần trong .env.local: TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID. Chỉ dùng ở server, không bao giờ để NEXT_PUBLIC_.
 * Chưa cấu hình thì bỏ qua và trả về false.
 */
export const isTelegramConfigured = () => Boolean(process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID);

/** Thoát ký tự cho parse_mode HTML của Telegram. */
export const tgEsc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

async function call(method: string, body: Record<string, unknown>): Promise<boolean> {
  try {
    const r = await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/${method}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      cache: 'no-store',
      signal: AbortSignal.timeout(8000),
    });
    if (!r.ok) console.error(`[telegram] ${method} lỗi ${r.status}:`, (await r.text()).slice(0, 300));
    return r.ok;
  } catch (err) {
    console.error(`[telegram] ${method} thất bại:`, err);
    return false;
  }
}

/**
 * Gửi tin (HTML). Có ảnh https thì gửi kèm ảnh, chú thích tối đa 1024 ký tự; ảnh lỗi thì gửi lại dạng chữ.
 * Nút chỉ gắn khi link là https công khai (Telegram không nhận localhost).
 */
export async function notifyTelegram(text: string, opts: { photo?: string; button?: { text: string; url: string } } = {}): Promise<boolean> {
  if (!isTelegramConfigured()) {
    console.warn('[telegram] Chưa cấu hình TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID, bỏ qua.');
    return false;
  }
  const chat_id = process.env.TELEGRAM_CHAT_ID;
  const reply_markup = opts.button?.url.startsWith('https://') ? { inline_keyboard: [[opts.button]] } : undefined;
  if (opts.photo?.startsWith('https://') && text.length <= 1024) {
    if (await call('sendPhoto', { chat_id, photo: opts.photo, caption: text, parse_mode: 'HTML', reply_markup })) return true;
  }
  return call('sendMessage', { chat_id, text: text.slice(0, 4096), parse_mode: 'HTML', reply_markup, link_preview_options: { is_disabled: true } });
}
