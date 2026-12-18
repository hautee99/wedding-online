'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import Gate from '@/components/my/Gate';
import { api, errorText } from '@/components/my/api';
import my from '@/components/my/my.module.css';
import { HOME_TEMPLATES } from '@/lib/homeTemplates';
import { EVENT_NAMES, EXTRAS, MAX_PHOTO_MB, MIN_PHOTOS, PACKAGES, money, quoteOf, type OrderEvent, type OrderPerson } from '@/lib/quickOrder';
import { TEMPLATE_TONES, templateIdOf, toneOf } from '@/lib/templates/ids';
import s from './order.module.css';
import TemplatePicker from './TemplatePicker';
import PreviewDialog from './PreviewDialog';

/** Lưu nháp trên máy để không mất khi đi đăng nhập Google hoặc tải lại trang. */
const DRAFT_KEY = 'thiepcuoi_tao_thiep';

interface Photo { key: string; name: string; preview: string; src: string; state: 'up' | 'done' | 'error'; error?: string }
interface Sign { draftId: string; folder: string; timestamp: number; allowed_formats: string; signature: string; apiKey: string; cloudName: string }
interface Draft {
  template: string; tone: string; pkg: string; extras: string[];
  groom: OrderPerson; bride: OrderPerson; groomEvent: OrderEvent; brideEvent: OrderEvent;
  phone: string; note: string;
  draftId: string; photos: string[];
}

type Side = 'groom' | 'bride';
const EMPTY_PERSON: OrderPerson = { name: '', father: '', mother: '', home: '' };
const EMPTY_EVENT: OrderEvent = { date: '', time: '', venue: '', address: '' };
const TEMPLATES = HOME_TEMPLATES.map((t) => ({ ...t, tid: templateIdOf(t.id) }));
const firstTemplate = TEMPLATES[0]?.tid || '';

function initialDraft(): Draft {
  const blank: Draft = {
    template: firstTemplate, tone: '', pkg: 'day-du', extras: [],
    groom: { ...EMPTY_PERSON }, bride: { ...EMPTY_PERSON },
    groomEvent: { ...EMPTY_EVENT, time: '11:00' }, brideEvent: { ...EMPTY_EVENT, time: '09:00' },
    phone: '', note: '', draftId: '', photos: [],
  };
  if (typeof window === 'undefined') return blank;
  let saved: Partial<Draft> & { date?: string; time?: string; venue?: string; address?: string } = {};
  try { saved = JSON.parse(sessionStorage.getItem(DRAFT_KEY) || '{}'); } catch { /* nháp hỏng thì bỏ */ }
  const d: Draft = {
    ...blank, ...saved,
    groom: { ...EMPTY_PERSON, ...saved.groom }, bride: { ...EMPTY_PERSON, ...saved.bride },
    // Nháp cũ chỉ có một ngày và một nơi tổ chức: đưa sang lễ nhà trai
    groomEvent: { ...blank.groomEvent, ...(saved.groomEvent ?? { date: saved.date || '', time: saved.time || '11:00', venue: saved.venue || '', address: saved.address || '' }) },
    brideEvent: { ...blank.brideEvent, ...saved.brideEvent },
  };
  // Từ nút "Tạo thiệp nhanh" trong màn xem thử: mang theo mẫu, màu, tên và ngày vừa gõ
  const q = new URLSearchParams(window.location.search);
  const tpl = q.get('template') ?? q.get('mau'); // 'mau' là tên cũ, giữ cho link đã gửi
  if (tpl && TEMPLATES.some((t) => t.tid === tpl)) d.template = tpl;
  if (q.get('tone')) d.tone = q.get('tone') as string;
  // Từ phần Báo giá ở trang chủ: chọn sẵn gói khách vừa bấm
  const pk = q.get('package');
  if (pk && PACKAGES.some((p) => p.id === pk)) d.pkg = pk;
  if (q.get('groom')) d.groom.name = (q.get('groom') as string).slice(0, 40);
  if (q.get('bride')) d.bride.name = (q.get('bride') as string).slice(0, 40);
  if (/^\d{4}-\d{2}-\d{2}$/.test(q.get('date') || '')) d.groomEvent.date = q.get('date') as string;
  return d;
}

export default function QuickOrder() {
  // Nháp nằm trong sessionStorage: chỉ dựng form trên trình duyệt để khỏi lệch với bản dựng sẵn ở server
  const [ready, setReady] = useState(false);
  useEffect(() => {
    // Ghi ngay lựa chọn từ màn xem thử vào nháp, trước khi đi đăng nhập Google (trang quay về không còn tham số)
    if (window.location.search) {
      try { sessionStorage.setItem(DRAFT_KEY, JSON.stringify(initialDraft())); } catch { /* hết chỗ thì thôi */ }
      window.history.replaceState(null, '', window.location.pathname);
    }
    setReady(true);
  }, []);
  if (!ready) return null;
  return (
    <Gate googleFirst title="Đăng nhập để tạo thiệp" lede="Đăng nhập bằng Google để gửi ảnh và thông tin cho chúng tôi. Mẫu và tên bạn vừa chọn vẫn được giữ.">
      <Form />
    </Gate>
  );
}

/** Thu nhỏ ảnh còn cạnh dài 2000px trước khi tải lên. Ảnh trình duyệt không đọc được (HEIC…) thì gửi nguyên bản. */
async function shrink(file: File): Promise<Blob> {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return file;
  try {
    const bmp = await createImageBitmap(file);
    const k = Math.min(1, 2000 / Math.max(bmp.width, bmp.height));
    if (k === 1 && file.size < 2.5 * 1024 * 1024) return file;
    const c = document.createElement('canvas');
    c.width = Math.round(bmp.width * k);
    c.height = Math.round(bmp.height * k);
    c.getContext('2d')?.drawImage(bmp, 0, 0, c.width, c.height);
    const out = await new Promise<Blob | null>((r) => c.toBlob(r, 'image/jpeg', 0.86));
    return out && out.size < file.size ? out : file;
  } catch {
    return file;
  }
}

function Form() {
  const [d, setD] = useState<Draft>(initialDraft);
  const [photos, setPhotos] = useState<Photo[]>(() => d.photos.map((src, i) => ({ key: `s${i}`, name: '', preview: src, src, state: 'done' })));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState<{ id: string; mailed: boolean } | null>(null);
  const [formError, setFormError] = useState('');
  const sign = useRef<Sign | null>(null);
  const errorBox = useRef<HTMLParagraphElement>(null);

  const pkg = PACKAGES.find((p) => p.id === d.pkg) ?? PACKAGES[0];
  const quote = useMemo(() => quoteOf(d.pkg, d.extras), [d.pkg, d.extras]);
  const tones = TEMPLATE_TONES[d.template];
  const tpl = TEMPLATES.find((t) => t.tid === d.template);
  const [previewing, setPreviewing] = useState(false);
  const done = photos.filter((p) => p.state === 'done');
  const uploading = photos.some((p) => p.state === 'up');

  // Giữ nháp mỗi khi đổi, kèm danh sách ảnh đã tải xong
  useEffect(() => {
    const keep = { ...d, photos: photos.filter((p) => p.state === 'done').map((p) => p.src) };
    try { sessionStorage.setItem(DRAFT_KEY, JSON.stringify(keep)); } catch { /* hết chỗ thì thôi */ }
  }, [d, photos]);

  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((x) => ({ ...x, [k]: v }));
  const setPerson = (who: Side, k: keyof OrderPerson, v: string) => setD((x) => ({ ...x, [who]: { ...x[who], [k]: v } }));
  const setEvent = (who: Side, k: keyof OrderEvent, v: string) => setD((x) => ({ ...x, [`${who}Event`]: { ...x[`${who}Event`], [k]: v } }));

  async function getSign(): Promise<Sign> {
    // Chữ ký Cloudinary có hạn 1 giờ: xin lại sau 50 phút
    if (sign.current && Date.now() / 1000 - sign.current.timestamp < 3000) return sign.current;
    const fresh = await api<Sign>('/api/requests/upload-sign', 'POST', { draftId: d.draftId || undefined });
    sign.current = fresh;
    if (fresh.draftId !== d.draftId) set('draftId', fresh.draftId);
    return fresh;
  }

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    const room = pkg.maxPhotos - photos.filter((p) => p.state !== 'error').length;
    const list = Array.from(files).filter((f) => f.type.startsWith('image/') || /\.(heic|heif)$/i.test(f.name)).slice(0, Math.max(0, room));
    if (!list.length) {
      setErrors((e) => ({ ...e, photos: room <= 0 ? `Gói ${pkg.name} nhận tối đa ${pkg.maxPhotos} ảnh.` : 'Bạn chọn file ảnh nhé.' }));
      return;
    }
    setErrors(({ photos: _p, ...rest }) => rest);
    const items: Photo[] = list.map((f, i) => ({ key: `${Date.now()}-${i}`, name: f.name, preview: URL.createObjectURL(f), src: '', state: 'up' }));
    setPhotos((p) => [...p, ...items]);
    let signed: Sign;
    try {
      signed = await getSign();
    } catch (e) {
      setPhotos((p) => p.map((x) => (items.some((i) => i.key === x.key) ? { ...x, state: 'error', error: errorText(e) } : x)));
      return;
    }
    // Tải lần lượt 3 ảnh một lúc cho mạng điện thoại đỡ nghẽn
    let next = 0;
    const work = async () => {
      while (next < list.length) {
        const i = next++;
        const f = list[i];
        const it = items[i];
        try {
          if (f.size > MAX_PHOTO_MB * 1024 * 1024) throw new Error(`Ảnh lớn hơn ${MAX_PHOTO_MB}MB.`);
          const body = new FormData();
          body.append('file', await shrink(f), f.name);
          body.append('api_key', signed.apiKey);
          body.append('timestamp', String(signed.timestamp));
          body.append('folder', signed.folder);
          body.append('allowed_formats', signed.allowed_formats);
          body.append('signature', signed.signature);
          const res = await fetch(`https://api.cloudinary.com/v1_1/${signed.cloudName}/image/upload`, { method: 'POST', body });
          const data = await res.json().catch(() => null);
          if (!res.ok || !data?.secure_url) throw new Error('Ảnh này chưa tải lên được.');
          setPhotos((p) => p.map((x) => (x.key === it.key ? { ...x, src: data.secure_url as string, state: 'done' } : x)));
        } catch (e) {
          setPhotos((p) => p.map((x) => (x.key === it.key ? { ...x, state: 'error', error: e instanceof Error ? e.message : 'Lỗi tải ảnh.' } : x)));
        }
      }
    };
    await Promise.all([work(), work(), work()]);
  }

  const remove = (key: string) => setPhotos((p) => p.filter((x) => x.key !== key));
  const move = (key: string, dir: -1 | 1) => setPhotos((p) => {
    const i = p.findIndex((x) => x.key === key);
    const j = i + dir;
    if (i < 0 || j < 0 || j >= p.length) return p;
    const n = [...p];
    [n[i], n[j]] = [n[j], n[i]];
    return n;
  });

  function check(): Record<string, string> {
    const e: Record<string, string> = {};
    if (!d.groom.name.trim()) e.groomName = 'Nhập tên chú rể.';
    if (!d.bride.name.trim()) e.brideName = 'Nhập tên cô dâu.';
    if (!d.groomEvent.date && !d.brideEvent.date) e.groomDate = 'Chọn ngày lễ của ít nhất một bên.';
    if (!/^[0-9+ .()-]{8,20}$/.test(d.phone.trim())) e.phone = 'Nhập số điện thoại hoặc Zalo để chúng tôi liên hệ.';
    if (uploading) e.photos = 'Ảnh đang tải lên, bạn chờ chút nhé.';
    else if (done.length < MIN_PHOTOS) e.photos = `Cần ít nhất ${MIN_PHOTOS} ảnh cưới.`;
    else if (done.length > pkg.maxPhotos) e.photos = `Gói ${pkg.name} nhận tối đa ${pkg.maxPhotos} ảnh. Bỏ bớt ảnh hoặc chọn gói lớn hơn.`;
    return e;
  }

  async function submit(ev: React.FormEvent) {
    ev.preventDefault();
    setFormError('');
    const e = check();
    setErrors(e);
    if (Object.keys(e).length) {
      setFormError('Còn vài chỗ cần điền, bạn xem các ô báo đỏ nhé.');
      requestAnimationFrame(() => errorBox.current?.focus());
      return;
    }
    setSending(true);
    try {
      const tone = toneOf(d.template, d.tone);
      const res = await api<{ id: string; mailed: boolean }>('/api/requests', 'POST', { ...d, tone, photos: done.map((p) => p.src) });
      sessionStorage.removeItem(DRAFT_KEY);
      setSent(res);
      window.scrollTo({ top: 0 });
    } catch (err) {
      setFormError(errorText(err));
      requestAnimationFrame(() => errorBox.current?.focus());
    } finally {
      setSending(false);
    }
  }

  if (sent) {
    return (
      <main className={my.narrow}>
        <h1>Đã gửi yêu cầu</h1>
        <p>Chúng tôi đã nhận ảnh và thông tin của hai bạn. Trong 24 giờ chúng tôi sẽ gọi hoặc nhắn Zalo số <b>{d.phone}</b> để xác nhận báo giá <b>{money(quote.total)}</b> rồi bắt đầu làm thiệp.</p>
        <p>Bản nháp thiệp sẽ hiện ở mục <b>Thiệp của mình</b> khi chúng tôi làm xong.</p>
        <div className={my.acts}>
          <Link href="/my-weddings" className={my.dark} style={{ display: 'inline-flex', alignItems: 'center', textDecoration: 'none' }}>Xem yêu cầu của mình</Link>
          <Link href="/#templates" className={my.text}>Về trang mẫu thiệp</Link>
        </div>
      </main>
    );
  }

  const err = (k: string) => (errors[k] ? <span className={my.error} id={`e-${k}`}>{errors[k]}</span> : null);
  const aria = (k: string) => (errors[k] ? { 'aria-invalid': true, 'aria-describedby': `e-${k}` } : {});

  return (
    <form className={s.wrap} onSubmit={submit} noValidate>
      <div className={s.main}>
        <h1>Gửi yêu cầu tạo thiệp nhanh</h1>
        <p className={s.lede}>Chọn mẫu và gói, điền thông tin, tải ảnh cưới lên. Chúng tôi sẽ làm thiệp và gửi bản nháp để hai bạn xem trước.</p>

        <fieldset className={s.step}>
          <legend><span className={s.num}>1</span>Mẫu thiệp và gói</legend>
          <div className={s.tpl}>
            {tpl && (
              <button type="button" className={s.cover} onClick={() => setPreviewing(true)} aria-label={`Xem thử mẫu ${tpl.name}`}>
                <img src={tpl.cover} alt="" width={120} height={260} />
                <span aria-hidden="true">Xem thử</span>
              </button>
            )}
            <div>
              <TemplatePicker templates={TEMPLATES} value={d.template} onChange={(tid) => setD((x) => ({ ...x, template: tid, tone: '' }))} />
              {tones && (
                <div className={s.tones} role="radiogroup" aria-label="Màu thiệp">
                  <p className={s.sub}>Màu thiệp</p>
                  {tones.map((t) => (
                    <label key={t.id} className={s.tone}>
                      <input type="radio" name="tone" value={t.id} checked={toneOf(d.template, d.tone) === t.id} onChange={() => set('tone', t.id)} />
                      <span className={s.dot} style={{ background: `linear-gradient(135deg, ${t.swatch[0]} 50%, ${t.swatch[1]} 50%)` }} aria-hidden="true" />
                      {t.name}
                    </label>
                  ))}
                </div>
              )}
              <button type="button" className={s.try} onClick={() => setPreviewing(true)} aria-haspopup="dialog">
                <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="2.5" width="12" height="19" rx="2.5" /><path d="M10.5 18.5h3" /></svg>
                <span><b>Xem thử mẫu này</b><small>Xem thiệp trên điện thoại với tên hai bạn</small></span>
                <svg className={s.ext} viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
              </button>
              {tpl && (
                <PreviewDialog
                  open={previewing}
                  onClose={() => setPreviewing(false)}
                  template={tpl.id}
                  name={tpl.name}
                  tone={toneOf(d.template, d.tone)}
                  groom={d.groom.name.trim()}
                  bride={d.bride.name.trim()}
                  date={d.groomEvent.date || d.brideEvent.date}
                />
              )}
            </div>
          </div>

          <div className={s.pkgs} role="radiogroup" aria-label="Gói thiệp">
            {PACKAGES.map((p) => (
              <label key={p.id} className={s.pkg}>
                <input type="radio" name="pkg" value={p.id} checked={d.pkg === p.id} onChange={() => set('pkg', p.id)} />
                <span className={s.pkgHead}><b>{p.name}</b><span>{money(p.price)}</span></span>
                <ul>{p.perks.map((x) => <li key={x}>{x}</li>)}</ul>
              </label>
            ))}
          </div>
          <p className={s.priceNote}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></svg>
            <span><b>Giá tham khảo.</b> Chúng tôi sẽ liên hệ xác nhận trước khi làm, bạn chưa cần thanh toán bây giờ.</span>
          </p>
          {EXTRAS.length > 0 && <div className={s.extras}>
            {EXTRAS.map((x) => (
              <label key={x.id} className={s.extra}>
                <input type="checkbox" checked={d.extras.includes(x.id)} onChange={(e) => set('extras', e.target.checked ? [...d.extras, x.id] : d.extras.filter((y) => y !== x.id))} />
                <span><b>{x.name}</b> +{money(x.price)}<small>{x.hint}</small></span>
              </label>
            ))}
          </div>}
        </fieldset>

        <fieldset className={s.step}>
          <legend><span className={s.num}>2</span>Thông tin cưới</legend>
          <p className={s.hint}>Điền lễ của bên nào tổ chức; bên nào chưa có lịch thì để trống.</p>
          <div className={s.fams}>
            {(['groom', 'bride'] as const).map((who) => {
              const p = d[who];
              const ev = d[`${who}Event`];
              const is = who === 'groom';
              const nha = is ? 'nhà trai' : 'nhà gái';
              const ai = is ? 'chú rể' : 'cô dâu';
              return (
                <fieldset key={who} className={s.fam}>
                  <legend>{is ? 'Nhà trai' : 'Nhà gái'}</legend>
                  <label>Tên {ai}<input value={p.name} maxLength={40} autoComplete="off" onChange={(e) => setPerson(who, 'name', e.target.value)} {...aria(`${who}Name`)} />{err(`${who}Name`)}</label>
                  <label>Bố {ai}<input value={p.father} maxLength={60} onChange={(e) => setPerson(who, 'father', e.target.value)} /></label>
                  <label>Mẹ {ai}<input value={p.mother} maxLength={60} onChange={(e) => setPerson(who, 'mother', e.target.value)} /></label>
                  <label>Địa chỉ {nha}<input value={p.home} maxLength={200} autoComplete="off" onChange={(e) => setPerson(who, 'home', e.target.value)} /></label>

                  <p className={s.event}>{EVENT_NAMES[who]}</p>
                  <div className={s.pair}>
                    <label>Ngày<input type="date" value={ev.date} min="2020-01-01" max="2099-12-31" onChange={(e) => setEvent(who, 'date', e.target.value)} {...aria(`${who}Date`)} />{err(`${who}Date`)}</label>
                    <label>Giờ<input type="time" value={ev.time} onChange={(e) => setEvent(who, 'time', e.target.value)} {...aria(`${who}Time`)} />{err(`${who}Time`)}</label>
                  </div>
                  <label>Nơi tổ chức<input value={ev.venue} maxLength={120} placeholder={`Tư gia ${nha}, nhà hàng…`} onChange={(e) => setEvent(who, 'venue', e.target.value)} /></label>
                  <label>Địa chỉ nơi tổ chức<input value={ev.address} maxLength={200} placeholder="Để trống nếu tổ chức tại nhà" onChange={(e) => setEvent(who, 'address', e.target.value)} /></label>
                </fieldset>
              );
            })}
          </div>
          <label>Số điện thoại hoặc Zalo<input type="tel" inputMode="tel" autoComplete="tel" value={d.phone} maxLength={20} onChange={(e) => set('phone', e.target.value)} {...aria('phone')} />{err('phone')}</label>
          <label>Ghi chú cho chúng tôi<textarea rows={3} maxLength={1000} value={d.note} placeholder="Màu yêu thích, lời mời riêng, số tài khoản mừng cưới…" onChange={(e) => set('note', e.target.value)} /></label>
        </fieldset>

        <fieldset className={s.step}>
          <legend><span className={s.num}>3</span>Ảnh cưới</legend>
          <p className={s.hint}>Từ {MIN_PHOTOS} đến {pkg.maxPhotos} ảnh, mỗi ảnh dưới {MAX_PHOTO_MB}MB.</p>
          <label className={s.drop} {...aria('photos')}>
            <input type="file" accept="image/*,.heic,.heif" multiple onChange={(e) => { upload(e.target.files); e.target.value = ''; }} />
            <b>Chọn ảnh từ máy</b>
            <span>{done.length}/{pkg.maxPhotos} ảnh{uploading ? ' · đang tải lên…' : ''}</span>
          </label>
          {err('photos')}
          {photos.length > 0 && (
            <ul className={s.grid} aria-label="Ảnh đã chọn">
              {photos.map((p, i) => (
                <li key={p.key} className={p.state === 'up' ? s.busy : p.state === 'error' ? s.bad : ''}>
                  <img src={p.preview} alt={`Ảnh ${i + 1}`} />
                  {i === 0 && p.state === 'done' && <span className={s.badge}>Ảnh bìa</span>}
                  {p.state === 'up' && <span className={s.state} role="status">Đang tải…</span>}
                  {p.state === 'error' && <span className={s.state}>{p.error}</span>}
                  <div className={s.tools}>
                    <button type="button" onClick={() => move(p.key, -1)} disabled={i === 0} aria-label={`Đưa ảnh ${i + 1} lên trước`}>←</button>
                    <button type="button" onClick={() => move(p.key, 1)} disabled={i === photos.length - 1} aria-label={`Đưa ảnh ${i + 1} ra sau`}>→</button>
                    <button type="button" onClick={() => remove(p.key)} aria-label={`Bỏ ảnh ${i + 1}`}>Bỏ</button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </fieldset>
      </div>

      <aside className={s.side} aria-labelledby="summary">
        <h2 id="summary">Yêu cầu của bạn</h2>
        <p className={s.sub}>{tpl?.name}{tones ? ` · ${tones.find((t) => t.id === toneOf(d.template, d.tone))?.name ?? ''}` : ''}</p>
        <ul className={s.quote}>
          {quote.lines.map((l) => <li key={l.name}>{l.name}</li>)}
        </ul>
        {formError && <p className={my.error} role="alert" tabIndex={-1} ref={errorBox}>{formError}</p>}
        <button type="submit" className={`${my.dark} ${s.send}`} disabled={sending || uploading} aria-busy={sending}>
          {sending ? 'Đang gửi…' : uploading ? 'Chờ ảnh tải xong…' : 'Gửi yêu cầu'}
        </button>
      </aside>
    </form>
  );
}
