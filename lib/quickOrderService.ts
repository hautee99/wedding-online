import 'server-only';
import { randomBytes } from 'crypto';
import { FieldValue, type Firestore, type Timestamp } from 'firebase-admin/firestore';
import cloudinary, { isCloudinaryConfigured } from './cloudinary';
import { AdminServiceError, adminCreateWedding, requireAdminDb } from './adminWeddingService';
import type { ClientUser } from './auth';
import { DEFAULT_CONFIG } from './defaultData';
import { generateWeddingSlug } from './guestMapping';
import { esc, mailAdmin } from './mailer';
import { EVENT_NAMES, STATUSES, eventWhen, money, parseOrder, quoteOf, statusName, vnDate, type OrderEvent, type OrderStatus, type Quote, type QuickOrderInput } from './quickOrder';
import { SITE_URL } from './site';
import { notifyTelegram, tgEsc } from './telegram';
import { TEMPLATE_OPTIONS, TEMPLATE_TONES } from './templates/ids';
import type { CeremonyInfo, WeddingConfig } from './types';

/**
 * Yêu cầu "Tạo thiệp nhanh" lưu ở collection `cardRequests`. Chỉ server (Admin SDK) đọc ghi:
 * cặp đôi xem yêu cầu của mình qua API, admin xem tất cả trong trang quản trị.
 */
const requests = (db: Firestore) => db.collection('cardRequests');
const owners = (db: Firestore) => db.collection('weddingOwners');

/** Mỗi tài khoản có tối đa chừng này yêu cầu đang chờ xử lý, chống gửi dồn. */
const MAX_OPEN = 3;

export interface CardRequest extends QuickOrderInput {
  id: string;
  uid: string;
  email: string;
  account: string;
  quote: Quote;
  status: OrderStatus;
  weddingSlug?: string;
  createdAt: string;
  mailed?: boolean;
  telegram?: boolean;
}

const safeUid = (uid: string) => uid.replace(/[^\w-]/g, '').slice(0, 60) || 'user';
const folderOf = (uid: string, draftId: string) => `requests/${safeUid(uid)}/${draftId}`;
const DRAFT_RE = /^[a-f0-9]{16}$/;

/** Ký một lượt tải ảnh thẳng lên Cloudinary vào thư mục nháp riêng của người dùng. */
export function signUpload(user: ClientUser, rawDraft: unknown) {
  if (!isCloudinaryConfigured) throw new AdminServiceError('Trang chưa bật phần tải ảnh. Bạn gửi ảnh qua Zalo giúp chúng tôi nhé.', 503);
  const draftId = typeof rawDraft === 'string' && DRAFT_RE.test(rawDraft) ? rawDraft : randomBytes(8).toString('hex');
  const timestamp = Math.round(Date.now() / 1000);
  const params = { folder: folderOf(user.id, draftId), timestamp, allowed_formats: 'jpg,jpeg,png,webp,heic,heif' };
  const signature = cloudinary.utils.api_sign_request(params, process.env.CLOUDINARY_API_SECRET as string);
  return { ...params, draftId, signature, apiKey: process.env.CLOUDINARY_API_KEY, cloudName: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME };
}

const photoOkFor = (uid: string, draftId: string) => {
  const prefix = `https://res.cloudinary.com/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload/`;
  const folder = `/${folderOf(uid, draftId)}/`;
  return (src: string) => src.startsWith(prefix) && src.includes(folder) && /^[\w:/.%-]+$/.test(src) && !src.includes('..');
};

const templateOk = (id: string) => TEMPLATE_OPTIONS.some((t) => t.id === id);
const templateName = (id: string) => TEMPLATE_OPTIONS.find((t) => t.id === id)?.name || id;
const toneName = (template: string, tone: string) => TEMPLATE_TONES[template]?.find((t) => t.id === tone)?.name || '';
const thumb = (src: string, w = 240, h = 320) => src.replace('/image/upload/', `/image/upload/c_fill,g_auto,w_${w},h_${h},q_auto,f_auto/`);

function toItem(id: string, d: FirebaseFirestore.DocumentData): CardRequest {
  const at = d.createdAt as Timestamp | undefined;
  return { ...(d as CardRequest), id, createdAt: at?.toDate ? at.toDate().toISOString() : '' };
}

export async function createRequest(user: ClientUser, raw: unknown, db: Firestore = requireAdminDb()): Promise<{ id: string; mailed: boolean }> {
  const draft = typeof (raw as { draftId?: unknown })?.draftId === 'string' ? (raw as { draftId: string }).draftId : '';
  if (!DRAFT_RE.test(draft)) throw new AdminServiceError('Ảnh chưa tải lên được, bạn tải lại ảnh nhé.', 422);
  const { value, errors } = parseOrder(raw, templateOk, photoOkFor(user.id, draft));
  const first = Object.values(errors)[0];
  if (first) throw new AdminServiceError(first, 422);
  if (!TEMPLATE_TONES[value.template]?.some((t) => t.id === value.tone)) value.tone = TEMPLATE_TONES[value.template]?.[0]?.id || '';

  // Lọc trạng thái trong bộ nhớ để khỏi cần chỉ mục ghép trên Firestore
  const mine = await requests(db).where('uid', '==', user.id).get();
  if (mine.docs.filter((d) => ['new', 'doing'].includes(d.data().status)).length >= MAX_OPEN) throw new AdminServiceError('Bạn đang có vài yêu cầu chờ làm. Chúng tôi sẽ liên hệ sớm, bạn chờ chút nhé.', 429);

  const quote = quoteOf(value.pkg, value.extras);
  const ref = requests(db).doc();
  await ref.set({ ...value, uid: user.id, email: user.email, account: user.name, quote, status: 'new', createdAt: FieldValue.serverTimestamp() });

  // Mail và Telegram chạy song song; cái nào lỗi cũng không chặn việc lưu yêu cầu
  const [mailed, telegram] = await Promise.all([
    mailAdmin(...requestMail(ref.id, value, quote, user), user.email),
    notifyTelegram(...requestTelegram(ref.id, value, quote, user)),
  ]);
  await ref.update({ mailed, telegram });
  return { id: ref.id, mailed: mailed || telegram };
}

/** "14/02/2027 lúc 11:00 · Nhà hàng A, 12 Phố B" */
const eventLine = (e: OrderEvent) => [eventWhen(e), [e.venue, e.address].filter(Boolean).join(', ')].filter(Boolean).join(' · ') || 'Chưa có';

function requestTelegram(id: string, v: QuickOrderInput, quote: Quote, user: ClientUser): Parameters<typeof notifyTelegram> {
  const link = `${SITE_URL}/admin?request=${id}`;
  const tone = toneName(v.template, v.tone);
  const pkg = quote.lines[0]?.name || '';
  const line = (label: string, e: OrderEvent) => (e.date ? `${label}: ${tgEsc(eventLine(e))}` : '');
  const note = v.note.length > 180 ? `${v.note.slice(0, 180)}…` : v.note;
  const text = [
    '💌 <b>Yêu cầu thiệp mới</b>',
    `<b>${tgEsc(v.groom.name)} &amp; ${tgEsc(v.bride.name)}</b>`,
    `🎨 ${tgEsc(templateName(v.template))}${tone ? ` · ${tgEsc(tone)}` : ''}`,
    `📦 ${tgEsc(pkg)} · <b>${money(quote.total)}</b>`,
    line(`💒 ${EVENT_NAMES.groom}`, v.groomEvent),
    line(`🏮 ${EVENT_NAMES.bride}`, v.brideEvent),
    `📞 ${tgEsc(v.phone)} · ${tgEsc(user.email)}`,
    `📷 ${v.photos.length} ảnh`,
    note && `📝 ${tgEsc(note)}`,
    !link.startsWith('https://') && `→ ${tgEsc(link)}`,
  ].filter(Boolean).join('\n');
  return [text, { photo: v.photos[0] ? thumb(v.photos[0], 600, 800) : undefined, button: { text: 'Mở yêu cầu', url: link } }];
}

function requestMail(id: string, v: QuickOrderInput, quote: Quote, user: ClientUser): [string, string, string] {
  const link = `${SITE_URL}/admin?request=${id}`;
  const tone = toneName(v.template, v.tone);
  const subject = `Yêu cầu thiệp mới: ${v.groom.name} & ${v.bride.name} · ${vnDate(v.date)} · ${money(quote.total)}`;
  const rows: [string, string][] = [
    ['Mẫu thiệp', `${templateName(v.template)}${tone ? ` · ${tone}` : ''}`],
    ['Chú rể', `${v.groom.name}${v.groom.father || v.groom.mother ? ` (bố ${v.groom.father || '…'}, mẹ ${v.groom.mother || '…'})` : ''}`],
    ['Địa chỉ nhà trai', v.groom.home || 'Chưa có'],
    [EVENT_NAMES.groom, eventLine(v.groomEvent)],
    ['Cô dâu', `${v.bride.name}${v.bride.father || v.bride.mother ? ` (bố ${v.bride.father || '…'}, mẹ ${v.bride.mother || '…'})` : ''}`],
    ['Địa chỉ nhà gái', v.bride.home || 'Chưa có'],
    [EVENT_NAMES.bride, eventLine(v.brideEvent)],
    ['Liên hệ', `${v.phone} · ${user.email} (${user.name})`],
    ['Ghi chú', v.note || 'Không có'],
  ];
  const html = `<div style="font:15px/1.55 Arial,sans-serif;color:#2a2420;max-width:640px">
<h2 style="margin:0 0 12px;font-size:20px">Yêu cầu làm thiệp mới</h2>
<table style="border-collapse:collapse;width:100%">${rows.map(([k, val]) => `<tr><td style="padding:6px 12px 6px 0;color:#6b625a;vertical-align:top;white-space:nowrap">${k}</td><td style="padding:6px 0">${esc(val)}</td></tr>`).join('')}</table>
<h3 style="margin:20px 0 8px;font-size:16px">Báo giá</h3>
<table style="border-collapse:collapse;width:100%">${quote.lines.map((l) => `<tr><td style="padding:4px 0">${esc(l.name)}</td><td style="padding:4px 0;text-align:right">${money(l.price)}</td></tr>`).join('')}
<tr><td style="padding:8px 0;border-top:1px solid #ddd"><b>Tổng</b></td><td style="padding:8px 0;border-top:1px solid #ddd;text-align:right"><b>${money(quote.total)}</b></td></tr></table>
<h3 style="margin:20px 0 8px;font-size:16px">Ảnh cưới (${v.photos.length})</h3>
<div>${v.photos.map((p) => `<a href="${esc(p)}"><img src="${esc(thumb(p, 120, 160))}" width="120" height="160" alt="" style="margin:0 6px 6px 0;border-radius:4px;object-fit:cover"></a>`).join('')}</div>
<p style="margin:24px 0"><a href="${link}" style="display:inline-block;padding:12px 22px;background:#6b1e2b;color:#fff;text-decoration:none;border-radius:999px">Mở yêu cầu trong trang quản trị</a></p>
</div>`;
  const text = `${rows.map(([k, val]) => `${k}: ${val}`).join('\n')}\n\nBáo giá:\n${quote.lines.map((l) => `- ${l.name}: ${money(l.price)}`).join('\n')}\nTổng: ${money(quote.total)}\n\nẢnh:\n${v.photos.join('\n')}\n\nMở yêu cầu: ${link}`;
  return [subject, html, text];
}

export async function listMyRequests(uid: string, db: Firestore = requireAdminDb()) {
  const snap = await requests(db).where('uid', '==', uid).get();
  return snap.docs
    .map((d) => toItem(d.id, d.data()))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map((r) => ({ id: r.id, groom: r.groom.name, bride: r.bride.name, date: r.date, template: templateName(r.template), total: r.quote.total, status: r.status, statusName: statusName(r.status), weddingSlug: r.weddingSlug || '' }));
}

export async function listAllRequests(db: Firestore = requireAdminDb()): Promise<(CardRequest & { templateName: string; toneName: string })[]> {
  const snap = await requests(db).orderBy('createdAt', 'desc').limit(200).get();
  return snap.docs.map((d) => {
    const r = toItem(d.id, d.data());
    return { ...r, templateName: templateName(r.template), toneName: toneName(r.template, r.tone) };
  });
}

export async function setRequestStatus(id: string, raw: unknown, db: Firestore = requireAdminDb()) {
  const status = typeof raw === 'string' && STATUSES.some((s) => s.id === raw) ? (raw as OrderStatus) : null;
  if (!status) throw new AdminServiceError('Trạng thái không hợp lệ.', 422);
  const ref = requests(db).doc(String(id));
  if (!(await ref.get()).exists) throw new AdminServiceError('Không tìm thấy yêu cầu.', 404);
  await ref.update({ status, updatedAt: FieldValue.serverTimestamp() });
  return { status };
}

/**
 * Tạo thiệp nháp từ yêu cầu: đúng mẫu, tông, tên, ngày giờ, nơi tổ chức và ảnh; gắn thiệp vào tài khoản cặp đôi
 * để họ thấy ở "Thiệp của mình". Gọi lại lần nữa thì trả về thiệp đã tạo.
 */
export async function weddingFromRequest(id: string, db: Firestore = requireAdminDb()): Promise<{ slug: string }> {
  const ref = requests(db).doc(String(id));
  const doc = await ref.get();
  if (!doc.exists) throw new AdminServiceError('Không tìm thấy yêu cầu.', 404);
  const r = toItem(doc.id, doc.data() as FirebaseFirestore.DocumentData);
  if (r.weddingSlug) return { slug: r.weddingSlug };

  const when = `${r.date}T${r.time || '11:00'}`;
  const [p0, p1 = p0, p2 = p0, p3 = p1, p4 = p2] = r.photos;
  // Yêu cầu cũ chỉ có một nơi tổ chức chung cho cả hai bên
  const legacy: OrderEvent = { date: r.date, time: r.time, venue: r.venue || '', address: r.address || '' };
  const ceremonyOf = (base: CeremonyInfo, e: OrderEvent | undefined, home: string | undefined): CeremonyInfo => {
    const ev = e?.date ? e : { ...legacy, ...(e?.venue || e?.address ? { venue: e.venue, address: e.address } : {}) };
    return { ...base, time: `${ev.date}T${ev.time || r.time || '11:00'}`, venue: ev.venue || base.venue, address: ev.address || home || base.address };
  };
  const data: Partial<WeddingConfig> = {
    theme: r.template,
    tone: r.tone,
    weddingDate: when,
    groom: { ...DEFAULT_CONFIG.groom, name: r.groom.name, fullName: r.groom.name, father: r.groom.father, mother: r.groom.mother, phone: r.phone },
    bride: { ...DEFAULT_CONFIG.bride, name: r.bride.name, fullName: r.bride.name, father: r.bride.father, mother: r.bride.mother },
    ceremonyGroom: ceremonyOf(DEFAULT_CONFIG.ceremonyGroom, r.groomEvent, r.groom.home),
    ceremonyBride: ceremonyOf(DEFAULT_CONFIG.ceremonyBride, r.brideEvent, r.bride.home),
    images: { hero: p0, groom: p1, bride: p2, rings: p3, walk: p4 },
    albumPhotos: r.photos.map((src) => ({ src, title: '', caption: '' })),
  };

  const base = generateWeddingSlug(r.groom.name, r.bride.name, r.date).replace(/^-+/, '').slice(0, 70) || 'thiep';
  for (const slug of [base, `${base}-${randomBytes(2).toString('hex')}`, `${base}-${randomBytes(4).toString('hex')}`]) {
    if ((await owners(db).doc(slug).get()).exists) continue;
    try {
      await adminCreateWedding(slug, data);
    } catch (err) {
      if (err instanceof AdminServiceError && err.status === 409) continue;
      throw err;
    }
    await owners(db).doc(slug).set({ uid: r.uid, createdAt: FieldValue.serverTimestamp() });
    await ref.update({ weddingSlug: slug, status: r.status === 'new' ? 'doing' : r.status, updatedAt: FieldValue.serverTimestamp() });
    return { slug };
  }
  throw new AdminServiceError('Chưa tạo được đường dẫn cho thiệp, bạn thử lại nhé.', 409);
}

