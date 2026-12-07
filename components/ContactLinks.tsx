/**
 * Cách liên hệ admin để làm thiệp. Lấy từ biến môi trường để đổi số mà không sửa code:
 * NEXT_PUBLIC_CONTACT_ZALO (số Zalo), NEXT_PUBLIC_CONTACT_PHONE (số gọi), NEXT_PUBLIC_CONTACT_FACEBOOK (link trang hoặc Messenger).
 * Chưa đặt biến Zalo thì dùng số Zalo của chủ trang.
 */
const zalo = (process.env.NEXT_PUBLIC_CONTACT_ZALO || '0365489128').replace(/[^\d+]/g, '');
const phone = (process.env.NEXT_PUBLIC_CONTACT_PHONE || '').replace(/[^\d+]/g, '');
const facebook = /^https:\/\/(www\.|m\.)?(facebook\.com|fb\.com|m\.me)\//.test(process.env.NEXT_PUBLIC_CONTACT_FACEBOOK || '')
  ? process.env.NEXT_PUBLIC_CONTACT_FACEBOOK || ''
  : '';

export const hasContact = Boolean(zalo || phone || facebook);

export function ContactLinks({ primary, secondary }: { primary?: string; secondary?: string }) {
  const links = [
    zalo && { href: `https://zalo.me/${zalo.replace(/^\+84/, '0')}`, label: 'Nhắn Zalo', ext: true },
    facebook && { href: facebook, label: 'Nhắn Facebook', ext: true },
    phone && { href: `tel:${phone}`, label: `Gọi ${phone}`, ext: false },
  ].filter((x): x is { href: string; label: string; ext: boolean } => !!x);
  if (!links.length) return <span>Chúng tôi chưa để số liên hệ, bạn quay lại sau ít phút nhé.</span>;
  return (
    <>
      {links.map((l, i) => (
        <a key={l.href} href={l.href} className={i === 0 ? primary : secondary} {...(l.ext ? { target: '_blank', rel: 'noreferrer' } : {})}>
          {l.label}
        </a>
      ))}
    </>
  );
}

/** Cách liên hệ ưu tiên (Zalo trước, rồi Facebook, rồi gọi) cho nút gọn trên thanh menu. */
export const mainContact: { href: string; ext: boolean } | null = zalo
  ? { href: `https://zalo.me/${zalo.replace(/^\+84/, '0')}`, ext: true }
  : facebook
    ? { href: facebook, ext: true }
    : phone
      ? { href: `tel:${phone}`, ext: false }
      : null;

/** Link Zalo cho nút Zalo nổi (không hiện số ra trang); null khi không có số Zalo. */
export const zaloHref: string | null = zalo ? `https://zalo.me/${zalo.replace(/^\+84/, '0')}` : null;
