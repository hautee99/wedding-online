import 'server-only';
import nodemailer, { type Transporter } from 'nodemailer';
import { ADMIN_EMAIL } from './authServer';

/**
 * Gửi mail qua Gmail bằng mật khẩu ứng dụng (App Password).
 * Cần trong .env.local: GMAIL_USER, GMAIL_APP_PASSWORD; tuỳ chọn ADMIN_NOTIFY_EMAIL (mặc định là ADMIN_EMAIL).
 * Chưa cấu hình thì bỏ qua và trả về false: yêu cầu vẫn được lưu, admin vẫn thấy trong trang quản trị.
 */
export const isMailConfigured = () => Boolean(process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD);

let transport: Transporter | null = null;

export async function mailAdmin(subject: string, html: string, text: string, replyTo?: string): Promise<boolean> {
  if (!isMailConfigured()) {
    console.warn('[mailer] Chưa cấu hình GMAIL_USER / GMAIL_APP_PASSWORD, bỏ qua gửi mail.');
    return false;
  }
  transport ??= nodemailer.createTransport({
    service: 'gmail',
    auth: { user: process.env.GMAIL_USER, pass: (process.env.GMAIL_APP_PASSWORD || '').replace(/\s+/g, '') },
  });
  try {
    await transport.sendMail({
      from: { name: 'Thiệp cưới online', address: process.env.GMAIL_USER as string },
      to: process.env.ADMIN_NOTIFY_EMAIL || ADMIN_EMAIL,
      subject,
      html,
      text,
      ...(replyTo ? { replyTo } : {}),
    });
    return true;
  } catch (err) {
    console.error('[mailer] Gửi mail thất bại:', err);
    return false;
  }
}

/** Thoát ký tự HTML cho nội dung người dùng gõ. */
export const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] as string);
