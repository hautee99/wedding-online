'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import { BANKS, MAX_ALBUM, MAX_SCHEDULE, isSamplePhoto, missing, parseMyWedding, toConfig, type MyBank, type MyPerson, type MyWedding } from '@/lib/myWedding';
import { TEMPLATE_OPTIONS, TEMPLATE_TONES, templateIdOf, toneOf } from '@/lib/templates/ids';
import { originalPhotos } from '@/lib/templates/samples';
import { fetchInvitationHtml } from '@/lib/renderClient';
import { EDITOR_GUEST } from '@/lib/textEdits';
import { AUDIO_PLAYLIST, MUSIC_NONE } from '@/lib/music';
import { clipUrl, fromMmss, keepClip, mmss, parseClip } from '@/lib/musicClip';
import { GUEST_FORMATS, guestNames, guestUrl, type GuestFormat, type GuestLink } from '@/lib/guestLinks';
import { useAuth } from '@/context/AuthContext';
import { ContactLinks } from '@/components/ContactLinks';
import Gate from './Gate';
import { ApiError, api, errorText } from './api';
import s from './my.module.css';
import { LAYER_CSS, findPhotos, scrollToPhoto } from './photoLabels';
import { TextPanel, useTextEditing } from './textEditing';
import { TemplatePicker } from './TemplatePicker';

const FRAME_W = 375;

/** Tạm thời cặp đôi không tự sửa thiệp: chỉ xem và liên hệ để admin sửa giúp. */
export default function WeddingEditor({ slug }: { slug: string }) {
  return <Gate><Closed slug={slug} /></Gate>;
}

function Closed({ slug }: { slug: string }) {
  const { user } = useAuth();
  return (
    <main className={s.narrow}>
      <h1>Thiệp do chúng tôi sửa giúp bạn</h1>
      <p>Bạn muốn đổi ảnh, tên, giờ hay địa điểm thì nhắn cho chúng tôi kèm link thiệp. Chúng tôi sửa xong sẽ báo lại.</p>
      <div className={s.acts}><ContactLinks primary={s.dark} secondary={s.text} /></div>
      <p className={s.small}>
        <a href={`/w/${slug}`} target="_blank" rel="noreferrer">Mở thiệp</a>
        {user?.isAdmin && <> · <Link href={`/admin/edit/${slug}`}>Sửa bằng quyền admin</Link></>}
      </p>
    </main>
  );
}

/** Cùng màn sửa nhưng dành cho admin: sửa được mọi thiệp, mọi mẫu. */
export function AdminWeddingEditor({ slug }: { slug: string }) {
  return <AdminGate><Editor key={slug} slug={slug} base="/api/admin/weddings" home={{ href: '/admin', label: 'Về trang quản lý' }} draft="thiep_nhap_admin_" admin /></AdminGate>;
}

function AdminGate({ children }: { children: React.ReactNode }) {
  const { user, isLoading, openAuthModal } = useAuth();
  if (isLoading && !user) return <div className={s.page}><main className={s.narrow}><p role="status">Đang mở</p></main></div>;
  if (user?.isAdmin) {
    return (
      <div className={s.page}>
        <header className={s.bar}>
          <Link href="/admin" className={s.brand}>Quản lý thiệp</Link>
          <nav aria-label="Admin">
            <Link href="/">Trang chủ</Link>
            <Link href="/admin">Danh sách thiệp</Link>
          </nav>
        </header>
        {children}
      </div>
    );
  }
  return (
    <div className={s.page}>
      <main className={s.narrow}>
        <h1>Chỉ admin mới sửa được thiệp</h1>
        <p>{user ? 'Tài khoản này không phải admin.' : 'Bạn đăng nhập bằng tài khoản admin nhé.'}</p>
        <div className={s.acts}>
          {!user && <button type="button" className={s.dark} onClick={() => openAuthModal('login')}>Đăng nhập</button>}
          <Link href="/" className={s.text}>Về trang chủ</Link>
        </div>
      </main>
    </div>
  );
}

interface EditorProps { slug: string; base: string; home: { href: string; label: string }; draft: string; admin?: boolean }

function Editor({ slug, base, home, draft, admin = false }: EditorProps) {
  const url = `${base}/${encodeURIComponent(slug)}`;
  const draftKey = `${draft}${slug}`;
  const [w, setW] = useState<MyWedding | null>(null);
  const [saved, setSaved] = useState('');
  const [fail, setFail] = useState<{ text: string; status: number } | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [note, setNote] = useState<{ text: string; bad?: boolean }>({ text: '' });
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState('');
  const [peek, setPeek] = useState(false);

  const swapInput = useRef<HTMLInputElement>(null);
  const swapSlot = useRef<{ id: SlotId; label: string } | null>(null);
  /** Thay ảnh ở một ô, giữ đúng vị trí ô album. `src` rỗng: ô đó quay về dùng ảnh mẫu của thiệp. */
  const putSlot = (id: SlotId, src: string) =>
    setW((v) => {
      if (!v) return v;
      if (!id.startsWith('album-')) return { ...v, [id]: src };
      const i = Number(id.slice(6));
      if (i >= MAX_ALBUM) return v;
      const album = Array.from({ length: Math.max(v.album.length, i + 1) }, (_, k) => (k === i ? src : v.album[k] || ''));
      while (album.length && !album[album.length - 1]) album.pop();
      return { ...v, album };
    });
  const useSample = (id: SlotId, label: string) => {
    putSlot(id, '');
    setNote({ text: `${label} đã về ảnh mẫu. Nhớ bấm Lưu nhé.` });
  };
  const useAllSamples = () => {
    if (!window.confirm('Bỏ hết ảnh của hai bạn và dùng toàn bộ ảnh mẫu? Ảnh đã tải lên sẽ không còn trên thiệp sau khi Lưu.')) return;
    setW((v) => (v ? { ...v, hero: '', walk: '', groomPhoto: '', bridePhoto: '', album: [] } : v));
    setNote({ text: 'Thiệp đã về bộ ảnh mẫu. Nhớ bấm Lưu nhé.' });
  };
  const formRef = useRef<HTMLFormElement>(null);
  const dirty = !!w && JSON.stringify(w) !== saved;

  const load = useCallback(() => {
    setFail(null);
    api<MyWedding>(url).then(
      (v) => {
        setSaved(JSON.stringify(v));
        let next = v;
        try {
          const raw = localStorage.getItem(draftKey);
          if (raw) {
            // Bản nháp trên máy có thể cũ hoặc bị sửa tay: lọc lại như dữ liệu gửi lên
            next = parseMyWedding(JSON.parse(raw), (src) => (admin ? /^(https:\/\/|\/(?!\/))[^\s"'<>\\]+$/.test(src) : src.startsWith('https://res.cloudinary.com/'))).value;
            setNote({ text: 'Đây là bản bạn sửa dở lần trước, chưa lưu.' });
          }
        } catch {
          /* bản nháp hỏng thì dùng bản đã lưu */
        }
        setW(next);
      },
      (e) => setFail({ text: errorText(e), status: e instanceof ApiError ? e.status : 0 })
    );
  }, [url, draftKey, admin]);
  useEffect(load, [load]);

  useEffect(() => {
    if (!w) return;
    const t = setTimeout(() => {
      try {
        if (dirty) localStorage.setItem(draftKey, JSON.stringify(w));
        else localStorage.removeItem(draftKey);
      } catch {
        /* không giữ nháp được */
      }
    }, 400);
    return () => clearTimeout(t);
  }, [w, dirty, draftKey]);

  // Ctrl/Cmd + S để lưu như trình soạn thảo quen thuộc
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        formRef.current?.requestSubmit();
      }
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, []);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  if (fail) {
    return (
      <main className={s.narrow}>
        <h1>Chưa mở được thiệp</h1>
        <p role="alert">{fail.text}</p>
        <div className={s.acts}>
          {fail.status !== 404 && <button type="button" className={s.dark} onClick={load}>Thử lại</button>}
          <Link href={home.href} className={s.text}>{home.label}</Link>
        </div>
      </main>
    );
  }
  if (!w) return <main className={s.narrow}><p role="status">Đang mở thiệp</p></main>;

  const set = (patch: Partial<MyWedding>) => setW((v) => (v ? { ...v, ...patch } : v));
  const clear = (key: string) => setErrors(({ [key]: _gone, ...rest }) => rest);
  const field = (key: string, label: string, value: string, onChange: (v: string) => void, extra: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <label>
      {label}
      <input
        {...extra}
        name={key}
        value={value}
        aria-invalid={!!errors[key]}
        aria-describedby={errors[key] ? `loi-${key}` : undefined}
        onChange={(e) => { onChange(e.target.value); clear(key); }}
      />
      {errors[key] && <span id={`loi-${key}`} className={s.error}>{errors[key]}</span>}
    </label>
  );
  const person = (side: 'groom' | 'bride', title: string) => {
    const p = w[side];
    const put = (k: keyof MyPerson) => (v: string) => set({ [side]: { ...p, [k]: v } });
    return (
      <div>
        <h3>{title}</h3>
        {field(`${side}.name`, 'Tên gọi', p.name, put('name'), { maxLength: 24 })}
        {field(`${side}.fullName`, 'Họ và tên', p.fullName, put('fullName'), { maxLength: 60 })}
        {field(`${side}.father`, 'Bố', p.father, put('father'), { maxLength: 60 })}
        {field(`${side}.mother`, 'Mẹ', p.mother, put('mother'), { maxLength: 60 })}
        {field(`${side}.role`, 'Thứ trong nhà', p.role, put('role'), { maxLength: 24, placeholder: side === 'groom' ? 'Trưởng nam' : 'Út nữ' })}
      </div>
    );
  };

  async function upload(files: FileList | null, put: (url: string) => void, where: string, max = 1) {
    const list = Array.from(files || []).slice(0, max);
    for (const [i, file] of list.entries()) {
      setUploading(where);
      setNote({ text: list.length > 1 ? `Đang tải ảnh ${i + 1} trên ${list.length}` : 'Đang tải ảnh' });
      if (file.size > 10 * 1024 * 1024) {
        setNote({ text: `${file.name} lớn hơn 10MB, bạn chọn ảnh nhẹ hơn nhé.`, bad: true });
        if (admin) toast.error(`${file.name} lớn hơn 10MB.`);
        break;
      }
      try {
        const body = new FormData();
        body.append('file', file);
        const { url: src } = await api<{ url: string }>(`${url}/photo`, 'POST', body);
        put(src);
        setNote({ text: 'Ảnh đã lên. Nhớ bấm Lưu nhé.' });
        if (admin && i === list.length - 1) toast.success(list.length > 1 ? `Đã tải ${list.length} ảnh. Nhớ bấm Lưu.` : 'Ảnh đã lên. Nhớ bấm Lưu.');
      } catch (e) {
        setNote({ text: errorText(e), bad: true });
        if (admin) toast.error(`Lỗi tải ảnh: ${errorText(e)}`);
        break;
      }
    }
    setUploading('');
  }
  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (busy || !w) return;
    const sent = w;
    const { errors: found } = parseMyWedding(sent, () => true);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      setNote({ text: Object.values(found)[0], bad: true });
      if (admin) toast.error(Object.values(found)[0]);
      const el = formRef.current?.elements.namedItem(first);
      if (el instanceof HTMLElement) el.focus();
      return;
    }
    if (sent.schedule.some((r) => !r.time !== !r.title.trim())) {
      setNote({ text: 'Mỗi dòng lịch trình cần cả giờ và việc.', bad: true });
      if (admin) toast.error('Mỗi dòng lịch trình cần cả giờ và việc.');
      return;
    }
    setBusy(true);
    setNote({ text: 'Đang lưu' });
    try {
      const v = await api<MyWedding>(url, 'PUT', sent);
      setSaved(JSON.stringify(v));
      // Gõ thêm trong lúc lưu thì giữ phần mới gõ
      setW((now) => (now === sent ? v : now));
      setNote({ text: 'Đã lưu.' });
      if (admin) toast.success(`Đã lưu thiệp /${slug}.`);
    } catch (err) {
      setNote({ text: errorText(err), bad: true });
      if (admin) toast.error(`Chưa lưu được: ${errorText(err)}`);
    } finally {
      setBusy(false);
    }
  }

  const todo = missing(w);
  const themeName = TEMPLATE_OPTIONS.find((t) => t.id === w.theme)?.name || w.theme;
  const state = busy ? 'Đang lưu' : uploading ? 'Đang tải ảnh' : dirty ? 'Chưa lưu' : 'Đã lưu';
  return (
    <main className={`${s.editor} ${peek ? s.peek : ''}`}>
      <form ref={formRef} onSubmit={save} noValidate className={s.form}>
        <header className={s.edHead}>
          <div>
            <h1>{w.groom.name || 'Chú rể'} và {w.bride.name || 'Cô dâu'}</h1>
            <p className={s.edMeta}>
              <span>/{slug}</span>
              <span>Mẫu {themeName}</span>
              <span className={`${s.chip} ${dirty || busy ? s.chipWarn : s.chipOk}`} aria-live="polite">{state}</span>
            </p>
          </div>
        </header>

        <nav className={s.secNav} aria-label="Các phần của thiệp">
          {SECTIONS.map(([id, label]) => <a key={id} href={`#${id}`}>{label}</a>)}
        </nav>

        {todo.length > 0 && (
          <div className={s.todo} role="note">
            <b>Thiệp còn thiếu {todo.length} mục</b>
            <span>{todo.join(', ')}. Phần nào thiếu sẽ chưa hiện trong thiệp.</span>
          </div>
        )}

        <fieldset id="sec-template">
          <legend>Mẫu thiệp</legend>
          <TemplatePicker label="Kiểu thiệp khách sẽ thấy" value={w.theme} onChange={(theme) => set({ theme, tone: toneOf(theme, w.tone) })} />
          {TEMPLATE_TONES[w.theme] && (
            <div className={s.tones} role="radiogroup" aria-label="Tông màu thiệp">
              <p className={s.tonesTitle}>Tông màu</p>
              {TEMPLATE_TONES[w.theme].map((t) => (
                <label key={t.id} className={s.tone}>
                  <input type="radio" name="tone" value={t.id} checked={toneOf(w.theme, w.tone) === t.id} onChange={() => set({ tone: t.id })} />
                  <span className={s.toneDot} style={{ background: `linear-gradient(135deg, ${t.swatch[0]} 50%, ${t.swatch[1]} 50%)` }} aria-hidden="true" />
                  {t.name}
                </label>
              ))}
            </div>
          )}
        </fieldset>

        <fieldset id="sec-music">
          <legend>Nhạc nền</legend>
          <MusicPicker
            music={w.music}
            title={w.musicTitle}
            onChange={(music, musicTitle) => set({ music, musicTitle })}
            uploadUrl={admin ? `${url}/music` : ''}
            uploading={uploading}
            setUploading={setUploading}
            onNote={setNote}
          />
        </fieldset>

        <fieldset id="sec-couple"><legend>Hai bạn và gia đình</legend><div className={s.two}>{person('groom', 'Nhà trai')}{person('bride', 'Nhà gái')}</div></fieldset>

        <fieldset id="sec-groom-party">
          <legend>Ngày giờ và địa điểm tiệc nhà trai</legend>
          <div className={s.two}>
            {field('date', 'Ngày cưới', w.date, (v) => set({ date: v }), { type: 'date', min: '2020-01-01', max: '2099-12-31' })}
            {field('time', 'Giờ tiệc', w.time, (v) => set({ time: v }), { type: 'time' })}
            {field('welcomeTime', 'Giờ đón khách', w.welcomeTime, (v) => set({ welcomeTime: v }), { type: 'time' })}
            {field('banquetTime', 'Giờ khai tiệc', w.banquetTime, (v) => set({ banquetTime: v }), { type: 'time' })}
          </div>
          {field('venue', 'Nơi tổ chức', w.venue, (v) => set({ venue: v }), { maxLength: 100 })}
          {field('address', 'Địa chỉ', w.address, (v) => set({ address: v }), { maxLength: 200 })}
          {field('mapUrl', 'Link Google Maps', w.mapUrl, (v) => set({ mapUrl: v }), { type: 'url', inputMode: 'url', maxLength: 500, placeholder: 'https://maps.app.goo.gl/' })}
          <p className={s.small}>Ngày âm lịch tự tính theo ngày cưới, bạn xem lại với gia đình giúp nhé.</p>
        </fieldset>

        <fieldset id="sec-bride-party">
          <legend>Tiệc nhà gái</legend>
          <p className={s.small}>Để trống nếu hai nhà tổ chức chung một tiệc. Đã điền thì thiệp hiện hai thẻ Nhà Trai / Nhà Gái.</p>
          <div className={s.two}>
            {field('brideParty.date', 'Ngày tiệc', w.brideParty.date, (v) => set({ brideParty: { ...w.brideParty, date: v } }), { type: 'date', min: '2020-01-01', max: '2099-12-31' })}
            {field('brideParty.time', 'Giờ tiệc', w.brideParty.time, (v) => set({ brideParty: { ...w.brideParty, time: v } }), { type: 'time' })}
          </div>
          {field('brideParty.venue', 'Nơi tổ chức', w.brideParty.venue, (v) => set({ brideParty: { ...w.brideParty, venue: v } }), { maxLength: 100, placeholder: 'Tư gia nhà gái' })}
          {field('brideParty.address', 'Địa chỉ', w.brideParty.address, (v) => set({ brideParty: { ...w.brideParty, address: v } }), { maxLength: 200 })}
          {field('brideParty.mapUrl', 'Link Google Maps', w.brideParty.mapUrl, (v) => set({ brideParty: { ...w.brideParty, mapUrl: v } }), { type: 'url', inputMode: 'url', maxLength: 500, placeholder: 'https://maps.app.goo.gl/' })}
        </fieldset>

        <fieldset id="sec-schedule">
          <legend>Lịch trong ngày</legend>
          {w.schedule.map((r, i) => {
            const put = (patch: Partial<typeof r>) => set({ schedule: w.schedule.map((x, k) => (k === i ? { ...x, ...patch } : x)) });
            return (
              <div key={i} className={s.row}>
                <input type="time" aria-label={`Giờ, dòng ${i + 1}`} value={r.time} onChange={(e) => put({ time: e.target.value })} />
                <input aria-label={`Việc, dòng ${i + 1}`} value={r.title} maxLength={80} placeholder="Đón khách" onChange={(e) => put({ title: e.target.value })} />
                <button type="button" className={s.text} aria-label={`Bỏ dòng ${i + 1}`} onClick={() => set({ schedule: w.schedule.filter((_, k) => k !== i) })}>Bỏ</button>
              </div>
            );
          })}
          {w.schedule.length < MAX_SCHEDULE && <button type="button" className={s.text} onClick={() => set({ schedule: [...w.schedule, { time: '', title: '' }] })}>Thêm dòng</button>}
        </fieldset>

        <fieldset id="sec-gifts">
          <legend>Lời chúc và mừng cưới</legend>
          {/* Câu hai bạn muốn viết: sửa thẳng trên thiệp (Sửa chữ trên thiệp), giá trị cũ vẫn giữ trong dữ liệu */}
          <label className={s.check}>
            <input type="checkbox" checked={!w.hideWishChat} aria-describedby="live-chuc-goi-y" onChange={(e) => set({ hideWishChat: !e.target.checked })} />
            <span>Live lời chúc trên thiệp</span>
          </label>
          <p id="live-chuc-goi-y" className={s.small}>{w.hideWishChat
            ? 'Đang tắt: khách không thấy và không gửi được lời chúc trên thiệp. Lời chúc đã gửi vẫn được giữ.'
            : 'Lời chúc của khách nổi lên góc thiệp như bình luận livestream, kèm thanh gửi lời chúc ở dưới. Bỏ chọn để ẩn.'}</p>
          {([['bank', `Tài khoản chú rể${w.groom.name ? ` (${w.groom.name})` : ''}`], ['bankBride', `Tài khoản cô dâu${w.bride.name ? ` (${w.bride.name})` : ''}`]] as const).map(([key, title]) => {
            const b = w[key];
            const put = (patch: Partial<MyBank>) => set({ [key]: { ...b, ...patch } });
            return (
              <div key={key} className={s.bankGroup} role="group" aria-label={title}>
                <p className={s.bankTitle}>{title}</p>
                <label>
                  Ngân hàng
                  <select name={`${key}.code`} value={b.code} aria-invalid={!!errors[`${key}.code`]} onChange={(e) => { put({ code: e.target.value }); clear(`${key}.code`); }}>
                    <option value="">Không có</option>
                    {Object.entries(BANKS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                  </select>
                  {errors[`${key}.code`] && <span className={s.error}>{errors[`${key}.code`]}</span>}
                </label>
                <div className={s.two}>
                  {field(`${key}.number`, 'Số tài khoản', b.number, (v) => put({ number: v }), { inputMode: 'numeric', maxLength: 30, autoComplete: 'off' })}
                  {field(`${key}.owner`, 'Chủ tài khoản', b.owner, (v) => put({ owner: v }), { maxLength: 60, autoComplete: 'off' })}
                </div>
                <div className={s.qrRow}>
                  {b.qr && <img src={b.qr} alt={`Ảnh QR đã tải cho ${title.toLowerCase()}`} width={72} height={72} />}
                  <div>
                    <p className={s.small}>{b.qr ? 'Thiệp dùng ảnh QR bạn tải lên.' : 'Thiệp tự tạo mã VietQR từ số tài khoản. Có ảnh QR riêng (MoMo, ngân hàng khác) thì tải lên để thay.'}</p>
                    <div className={s.acts}>
                      <label className={s.pick}>
                        {uploading === `qr-${key}` ? 'Đang tải' : b.qr ? 'Đổi ảnh QR' : 'Tải ảnh QR lên'}
                        <input type="file" accept="image/jpeg,image/png,image/webp" disabled={!!uploading} onChange={(e) => { upload(e.target.files, (src) => setW((v) => (v ? { ...v, [key]: { ...v[key], qr: src } } : v)), `qr-${key}`); e.target.value = ''; }} />
                      </label>
                      {b.qr && <button type="button" className={s.text} onClick={() => put({ qr: '' })}>Dùng mã VietQR tự tạo</button>}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
          <p className={s.small}>Điền một hoặc cả hai tài khoản; để trống cả hai thì thiệp không hiện hộp mừng. Có hai tài khoản thì khách chọn gửi cho chú rể hay cô dâu. Số tài khoản hiện công khai với người có link thiệp, nên quét thử mã QR trước khi gửi.</p>
        </fieldset>

        <Guests slug={slug} url={url} ready={!dirty && todo.length === 0} why={dirty ? 'Thiệp có phần chưa lưu: khách mở link lúc này sẽ thấy bản đã lưu trước đó.' : `Thiệp còn thiếu ${todo.join(', ')}: khách mở link sẽ chưa thấy phần này.`} />

        <div className={s.save}>
          <p role={note.bad ? 'alert' : 'status'} className={note.bad ? s.error : undefined}>{note.text || (dirty ? 'Có thay đổi chưa lưu' : 'Mọi thay đổi đã được lưu')}</p>
          <div className={s.saveActs}>
            <a className={s.text} href={`/w/${slug}`} target="_blank" rel="noreferrer">Mở trang thật</a>
            <button type="button" className={`${s.ghost} ${s.onlyPhone}`} onClick={() => setPeek(true)}>Xem thiệp</button>
            <button type="submit" className={s.dark} disabled={busy || !!uploading} aria-busy={busy} aria-keyshortcuts="Control+S Meta+S" title="Lưu (Ctrl/⌘ + S)">{busy ? 'Đang lưu' : dirty ? 'Lưu thay đổi' : 'Lưu'}</button>
          </div>
        </div>
      </form>
      <input ref={swapInput} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => { const t = swapSlot.current; if (t) upload(e.target.files, (src) => putSlot(t.id, src), t.label); e.target.value = ''; }} />
      <Preview w={w} spot={null} onUsed={noop} onPick={(id, label) => { if (uploading) return; swapSlot.current = { id, label }; swapInput.current?.click(); }} onSample={useSample} onAllSamples={useAllSamples} onClose={() => setPeek(false)} onTextEdits={(textEdits) => setW((v) => (v ? { ...v, textEdits } : v))} />
    </main>
  );
}

/** Mục lục màn sửa: id khung và tên ngắn. */
const SECTIONS: [string, string][] = [
  ['sec-template', 'Mẫu'], ['sec-music', 'Nhạc'], ['sec-couple', 'Hai bạn'], ['sec-groom-party', 'Tiệc nhà trai'], ['sec-bride-party', 'Tiệc nhà gái'],
  ['sec-schedule', 'Lịch'], ['sec-gifts', 'Mừng cưới'], ['sec-guests', 'Link khách'],
];

/** Ảnh có đang thật sự hiện không: bỏ qua phần tử hay tổ tiên đang ẩn hoặc trong suốt. */
function shownNow(el: Element): boolean {
  const check = (el as Element & { checkVisibility?: (o: Record<string, boolean>) => boolean }).checkVisibility;
  if (check) return check.call(el, { opacityProperty: true, visibilityProperty: true, checkOpacity: true, checkVisibilityCSS: true });
  const win = el.ownerDocument.defaultView;
  for (let e: Element | null = el; e && win; e = e.parentElement) {
    const cs = win.getComputedStyle(e);
    if (cs.visibility === 'hidden' || cs.display === 'none' || Number(cs.opacity) === 0) return false;
  }
  return true;
}

/**
 * Ảnh có đang lộ ra không: lấy vài điểm trên ảnh, xem phần tử nằm trên cùng ở đó.
 * Ảnh bị lớp khác của thiệp đè kín (như phần trong thiệp nằm dưới màn bìa) thì không gắn nút.
 * Trang trí sát ảnh (khung, băng dính, chữ đè lên ảnh) cùng nhánh gần với ảnh nên vẫn tính là lộ.
 */
function uncovered(el: Element, r: DOMRect, vw: number, vh: number): boolean {
  const doc = el.ownerDocument;
  const near = new Set<Element>();
  for (let e: Element | null = el, i = 0; e && e !== doc.body && i < 5; e = e.parentElement, i++) near.add(e);
  const left = Math.max(1, r.left), right = Math.min(vw - 1, r.right);
  const top = Math.max(1, r.top), bottom = Math.min(vh - 1, r.bottom);
  if (right <= left || bottom <= top) return false;
  const pts: [number, number][] = [[0.5, 0.5], [0.25, 0.25], [0.75, 0.25], [0.25, 0.75], [0.75, 0.75]];
  const win = doc.defaultView;
  // Lớp trong suốt (nút bấm phủ bìa, khung chứa hiệu ứng) không che ảnh: bỏ qua, xét lớp bên dưới
  const clear = (x: Element) => {
    if (!win || /^(img|video|canvas|svg|picture|iframe)$/i.test(x.tagName)) return false;
    const cs = win.getComputedStyle(x);
    return cs.backgroundImage === 'none' && /^(transparent|rgba\(.*,\s*0\))$/.test(cs.backgroundColor);
  };
  return pts.some(([fx, fy]) => {
    for (const t of doc.elementsFromPoint(left + (right - left) * fx, top + (bottom - top) * fy)) {
      if (t.closest('#__ed')) continue;
      if (t === el || el.contains(t) || t.contains(el)) return true;
      for (let e: Element | null = t; e && e !== doc.body; e = e.parentElement) if (near.has(e)) return true;
      if (!clear(t)) return false;
    }
    return false;
  });
}

type SlotId = 'hero' | 'walk' | 'groomPhoto' | 'bridePhoto' | `album-${number}`;
const noop = () => {};
type SingleId = 'hero' | 'walk' | 'groomPhoto' | 'bridePhoto';
const SINGLE_IDS: SingleId[] = ['hero', 'walk', 'groomPhoto', 'bridePhoto'];
type Shape = 'arch' | 'tall' | '';
interface PhotoText extends Record<SingleId, [string, string, Shape]> {
  /** Nhãn ảnh album thứ i (tính từ 0) theo chỗ nó nằm trong thiệp. */
  album(i: number): string;
  /** Chú thích album nhóm theo chỗ, nếu mẫu chia album ra nhiều chỗ. */
  legend?: [string, string][];
}
/** Tên và gợi ý từng ô ảnh: mặc định cho mọi mẫu, mẫu nào có chỗ đặt ảnh riêng thì ghi đè. */
const PHOTO_TEXT_DEFAULT: PhotoText = {
  hero: ['Ảnh chính', 'Ảnh lớn ở đầu thiệp. Nên chọn ảnh dọc, mặt hai bạn ở nửa trên.', ''],
  walk: ['Ảnh toàn màn hình', 'Phủ kín màn hình ở giữa thiệp. Chưa chọn thì thiệp dùng ảnh chính.', 'tall'],
  groomPhoto: ['Ảnh chú rể', 'Khung ảnh riêng, cạnh phần giới thiệu chú rể.', ''],
  bridePhoto: ['Ảnh cô dâu', 'Khung ảnh riêng, cạnh phần giới thiệu cô dâu.', ''],
  album: (i) => `Album ${i + 1}`,
};
const PHOTO_TEXT: Record<string, Partial<PhotoText>> = {
  'song-hy-v2-do': {
    hero: ['Ảnh khung vòm', 'Ảnh đầu tiên khách thấy sau khi mở bìa. Nên chọn ảnh dọc, mặt hai bạn ở nửa trên.', 'arch'],
    walk: ['Ảnh nền câu nói', 'Phủ kín màn hình, nằm sau câu hai bạn viết. Chưa chọn thì thiệp dùng ảnh khung vòm.', 'tall'],
    album: (i) => (i < 9 ? `Album ${i + 1}` : i === 9 ? 'Cánh cửa' : i < 15 ? `Đèn lồng ${i - 9}` : `Ảnh ${i + 1}`),
    legend: [['Ảnh 1–9', 'xoay vòng trong album'], ['Ảnh 10', 'hiện sau cánh cửa mở'], ['Ảnh 11–15', 'nằm trong đèn lồng']],
  },
};
const photoText = (theme: string): PhotoText => ({ ...PHOTO_TEXT_DEFAULT, ...PHOTO_TEXT[theme] });

/** Ô trống trong bản xem trước: ảnh giữ chỗ, mỗi ô một đường dẫn riêng để biết ô nào. */
const hole = (id: SlotId) => `/editor/trong.svg?o=${id}`;
const EMPTY_ALBUM = 8;

/** Ảnh gốc của mẫu cho từng ô, như khách thấy khi thiệp chưa có ảnh riêng. */
const ORIGINAL_KEY: Record<SingleId, 'hero' | 'walk' | 'groom' | 'bride'> = { hero: 'hero', walk: 'walk', groomPhoto: 'groom', bridePhoto: 'bride' };

/**
 * Bản dùng để xem trước: ô trống hoặc đang là ảnh mẫu được giữ nguyên ảnh gốc của mẫu (gắn đuôi #o=<ô> cho mỗi ô
 * một đường dẫn riêng), mẫu không có ảnh gốc cho ô đó mới dùng ô gạch chéo; kèm bảng đường dẫn ảnh → ô để ghi nhãn
 * và thay ảnh ngay trên thiệp. Chỉ để xem: dữ liệu lưu của thiệp không đổi.
 */
function previewModel(w: MyWedding, holes: boolean) {
  const slots = new Map<string, { id: SlotId; label: string; empty: boolean }>();
  const orig = originalPhotos(templateIdOf(w.theme));
  const originalOf = (id: SlotId) => (id.startsWith('album-') ? orig.album[Number(id.slice(6))] : orig[ORIGINAL_KEY[id as SingleId]]) || '';
  const fill = (src: string, id: SlotId, label: string) => {
    const empty = !src || isSamplePhoto(src);
    const o = originalOf(id);
    const use = empty ? (holes ? (o ? `${o}#o=${id}` : hole(id)) : '') : src;
    if (use && !slots.has(use)) slots.set(use, { id, label, empty });
    return empty && !holes ? src : use;
  };
  const view: MyWedding = { ...w };
  const text = photoText(w.theme);
  for (const k of SINGLE_IDS) view[k] = fill(w[k], k, text[k][0]);
  const count = holes ? Math.max(w.album.length, Math.min(orig.album.length || EMPTY_ALBUM, 15), EMPTY_ALBUM) : w.album.length;
  view.album = Array.from({ length: Math.min(count, MAX_ALBUM) }, (_, i) => fill(w.album[i] || '', `album-${i}`, text.album(i))).filter(Boolean);
  return { view, slots };
}

/**
 * Khung xem trước không có trình phát của trang thiệp thật: tự phát bài đã chọn khi bìa mở,
 * giống trang thật. Thiệp dựng lại sau mỗi lần sửa nhưng nhạc vẫn chạy tiếp, không phát lại từ đầu.
 */
function usePreviewMusic(music: string) {
  const audio = useRef<HTMLAudioElement | null>(null);
  const [opened, setOpened] = useState(false);
  const [playing, setPlaying] = useState(false);
  /** Bìa đã mở rồi thì đổi bài là phát luôn: mẫu chung không dựng lại thiệp nên không báo mở lần nữa. */
  const wasOpen = useRef(false);

  useEffect(() => {
    const seen = () => { wasOpen.current = true; };
    window.addEventListener('wedding:play-audio', seen);
    window.addEventListener('wedding:opened', seen);
    return () => {
      window.removeEventListener('wedding:play-audio', seen);
      window.removeEventListener('wedding:opened', seen);
    };
  }, []);

  useEffect(() => {
    // Chưa chọn bài thì phát nhạc mặc định, như trang thật: mẫu nào cũng có nhạc
    const clip = parseClip(music || AUDIO_PLAYLIST[0].src);
    const src = clip.src;
    const own = music !== MUSIC_NONE;
    let unclip = () => {};
    const start = (e?: Event) => {
      if (e?.type === 'wedding:play-audio') e.preventDefault(); // mẫu có nhạc riêng (Song Hỷ) khỏi tự phát
      if (!own) return;
      setOpened(true);
      let a = audio.current;
      if (!a) {
        a = audio.current = new Audio();
        a.loop = true;
        a.onplay = () => setPlaying(true);
        a.onpause = () => setPlaying(false);
      }
      if (a.getAttribute('src') !== src) a.src = src;
      unclip();
      unclip = keepClip(a, clip);
      if (a.paused) a.play().catch(() => {});
    };
    window.addEventListener('wedding:play-audio', start);
    window.addEventListener('wedding:opened', start);
    if (wasOpen.current) start();
    return () => {
      window.removeEventListener('wedding:play-audio', start);
      window.removeEventListener('wedding:opened', start);
      unclip();
      audio.current?.pause();
      setOpened(false);
    };
  }, [music]);

  useEffect(() => () => audio.current?.pause(), []);

  const toggle = () => {
    const a = audio.current;
    if (!a) return;
    if (a.paused) a.play().catch(() => {});
    else a.pause();
  };
  return { show: opened && music !== MUSIC_NONE, playing, toggle };
}

interface PreviewProps {
  w: MyWedding;
  spot: { src: string; n: number } | null;
  onUsed(s: Set<string>): void;
  onPick(id: SlotId, label: string): void;
  /** Ô đang có ảnh riêng quay về ảnh mẫu. */
  onSample(id: SlotId, label: string): void;
  onAllSamples(): void;
  onClose(): void;
  /** Cập nhật danh sách chữ đã sửa trên thiệp. */
  onTextEdits(edits: MyWedding['textEdits']): void;
}

function Preview({ w, spot, onUsed, onPick, onSample, onAllSamples, onClose, onTextEdits }: PreviewProps) {
  const ref = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const [html, setHtml] = useState('');
  /** Bản xem trước luôn ở chế độ sửa ảnh, chào khách mặc định. */
  const guest = '';
  const [box, setBox] = useState({ w: 0, h: 0 });
  const labels = true;
  const [doc, setDoc] = useState<Document | null>(null);
  const hot = useRef<{ src: string; until: number }>({ src: '', until: 0 });
  /** Chỗ đang xem trong thiệp, giữ lại khi thiệp dựng lại sau mỗi lần sửa. */
  const keep = useRef({ top: 0, open: false });
  const pick = useRef(onPick);
  pick.current = onPick;
  const sample = useRef(onSample);
  sample.current = onSample;
  const ownPhotos = [w.hero, w.walk, w.groomPhoto, w.bridePhoto, ...w.album].some((src) => src && !isSamplePhoto(src));
  const json = useMemo(() => JSON.stringify(w), [w]);
  const tune = usePreviewMusic(w.music);
  const words = useTextEditing(doc, w.theme, w.textEdits, onTextEdits);
  const model = useMemo(() => previewModel(JSON.parse(json), labels), [json, labels]);
  const names = useMemo(() => new Map([...model.slots].map(([src, s]) => [src, s.label])), [model]);

  useEffect(() => {
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      const real: MyWedding = JSON.parse(json);
      // Tên khách giả để trình sửa chữ biết chỗ nào là tên khách (lib/textEdits.ts)
      const name = guest.trim() || EDITOR_GUEST;
      let shown: string;
      let next: string;
      try {
        // Thiệp dựng trên máy chủ: trình duyệt không tải code mẫu, chỉ nhận HTML của thiệp đang sửa
        [shown, next] = await Promise.all([
          fetchInvitationHtml(toConfig(real), name, ctrl.signal),
          labels ? fetchInvitationHtml(toConfig(model.view), name, ctrl.signal) : Promise.resolve(''),
        ]);
      } catch (err) {
        if (!ctrl.signal.aborted) console.error('Không dựng được thiệp xem trước:', err);
        return;
      }
      if (ctrl.signal.aborted) return;
      const all = [real.hero, real.walk, real.groomPhoto, real.bridePhoto, ...real.album].filter(Boolean);
      onUsed(new Set(all.filter((src) => shown.includes(src))));
      const old = frame.current?.contentDocument;
      if (old?.documentElement) {
        keep.current = {
          top: old.scrollingElement?.scrollTop || 0,
          open: old.documentElement.classList.contains('is-open') || !!old.querySelector('.envelope-screen.opened'),
        };
      }
      setDoc(null);
      setHtml(labels ? next : shown);
    }, 500);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [json, guest, labels, model, onUsed]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setBox({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Khung và nút "Đổi ảnh" trên từng ảnh, bám theo khi thiệp cuộn hay chạy hiệu ứng
  useEffect(() => {
    if (!doc || !doc.body) return;
    let layer = doc.getElementById('__ed');
    if (!layer) {
      const st = doc.createElement('style');
      st.textContent = LAYER_CSS;
      doc.head.appendChild(st);
      layer = doc.createElement('div');
      layer.id = '__ed';
      doc.body.appendChild(layer);
    }
    const lay = layer;
    if (!labels) {
      lay.replaceChildren();
      return;
    }
    const onClick = (e: Event) => {
      const b = (e.target as Element).closest<HTMLElement>('button[data-slot]');
      const s = b && model.slots.get(b.dataset.slot || '');
      if (!s) return;
      if (b.dataset.act === 'sample') sample.current(s.id, s.label);
      else pick.current(s.id, s.label);
    };
    lay.addEventListener('click', onClick);
    let found = findPhotos(doc, names);
    let raf = 0;
    const draw = () => {
      raf = 0;
      const vw = doc.documentElement.clientWidth;
      const vh = doc.documentElement.clientHeight;
      const now = Date.now();
      const want: { kind: 'i' | 'button'; on: boolean; css: string; src?: string; text?: string; act?: string; label?: string }[] = [];
      const taken: { x: number; y: number }[] = [];
      for (const f of found) {
        const r = f.el.getBoundingClientRect();
        if (r.width < 28 || r.height < 28 || r.bottom < 0 || r.top > vh || r.right < 0 || r.left > vw) continue;
        // Ảnh đang ẩn (như cảnh phong bì mở của Lá Thư nằm sẵn trong bìa) thì không gắn nút, kẻo nút nổi lên trên bìa
        if (!shownNow(f.el) || !uncovered(f.el, r, vw, vh)) continue;
        const on = hot.current.src === f.src && now < hot.current.until;
        want.push({ kind: 'i', on, css: `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px` });
        const x = Math.max(4, Math.min(vw - 120, r.left + 6));
        const y = Math.max(4, Math.min(vh - 64, r.top + 6));
        // Dải ảnh tự trượt có nhiều ảnh chồng chỗ: chỉ một nút
        if (taken.some((t) => Math.abs(t.x - x) < 60 && Math.abs(t.y - y) < 26)) continue;
        taken.push({ x, y });
        const empty = model.slots.get(f.src)?.empty;
        want.push({ kind: 'button', on, css: `left:${x}px;top:${y}px`, src: f.src, text: `${f.label} · ${empty ? 'Thêm ảnh' : 'Đổi ảnh'}` });
        // Ảnh riêng của hai bạn: thêm nút quay về ảnh mẫu ngay dưới
        if (empty === false) want.push({ kind: 'button', on, css: `left:${x}px;top:${y + 32}px`, src: f.src, text: 'Dùng ảnh mẫu', act: 'sample', label: `${f.label}: dùng ảnh mẫu` });
      }
      // Giữ nguyên phần tử cũ khi có thể để cú bấm không rơi vào nút vừa bị thay
      const kids = Array.from(lay.children) as HTMLElement[];
      want.forEach((p, i) => {
        let el = kids[i];
        if (!el || el.tagName.toLowerCase() !== p.kind) {
          el = doc.createElement(p.kind);
          if (p.kind === 'button') (el as HTMLButtonElement).type = 'button';
          if (kids[i]) lay.replaceChild(el, kids[i]);
          else lay.appendChild(el);
          kids[i] = el;
        }
        el.className = p.on ? 'on' : '';
        if (el.style.cssText !== p.css) el.style.cssText = p.css;
        if (p.kind === 'button') {
          if (el.dataset.slot !== p.src) el.dataset.slot = p.src;
          if ((el.dataset.act || '') !== (p.act || '')) {
            if (p.act) el.dataset.act = p.act;
            else delete el.dataset.act;
          }
          if (el.textContent !== p.text) {
            el.textContent = p.text!;
            el.setAttribute('aria-label', p.label || p.text!);
          }
        }
      });
      for (let i = kids.length - 1; i >= want.length; i--) kids[i].remove();
    };
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };
    const rescan = window.setInterval(() => {
      found = findPhotos(doc, names);
      queue();
    }, 1500);
    const tick = window.setInterval(queue, 250);
    doc.addEventListener('scroll', queue, true);
    doc.defaultView?.addEventListener('resize', queue);
    queue();
    return () => {
      clearInterval(rescan);
      clearInterval(tick);
      cancelAnimationFrame(raf);
      lay.removeEventListener('click', onClick);
      doc.removeEventListener('scroll', queue, true);
      doc.defaultView?.removeEventListener('resize', queue);
      lay.replaceChildren();
    };
  }, [doc, labels, model, names]);

  // Bấm "Xem trong thiệp": mở thiệp nếu còn ở màn bìa, rồi cuộn tới ảnh và tô đậm khung
  useEffect(() => {
    if (!spot || !doc) return;
    const go = () => {
      const hit = findPhotos(doc, names).find((f) => f.src === spot.src && f.el.getBoundingClientRect().width > 0);
      if (!hit) return false;
      scrollToPhoto(doc, hit.el);
      hot.current = { src: spot.src, until: Date.now() + 2400 };
      return true;
    };
    if (go()) return;
    if (!doc.documentElement.classList.contains('is-open')) {
      doc.querySelector<HTMLElement>('[data-open], #btn-open-envelope, .btn-open-envelope')?.click();
    }
    const t = setTimeout(go, 900);
    return () => clearTimeout(t);
  }, [spot, doc, names]);

  const k = box.w ? box.w / FRAME_W : 1;
  return (
    <aside className={s.side} aria-label="Xem trước thiệp">
      <button type="button" className={`${s.dark} ${s.onlyPhone}`} onClick={onClose}>Quay lại sửa</button>
      <div className={s.toolActs}>
        <button type="button" className={s.text} aria-pressed={words.on} onClick={words.toggle}>{words.on ? 'Xong sửa chữ' : 'Sửa chữ trên thiệp'}</button>
        {words.count > 0 && <button type="button" className={s.text} onClick={words.resetAll}>Về chữ gốc ({words.count})</button>}
        {ownPhotos && <button type="button" className={s.text} onClick={onAllSamples}>Dùng ảnh mẫu cho tất cả</button>}
        {tune.show && <button type="button" className={s.text} onClick={tune.toggle}>{tune.playing ? 'Tắt nhạc' : 'Bật nhạc'}</button>}
      </div>
      <p className={s.sideHint}>{words.on
        ? 'Bấm vào đoạn chữ bất kỳ trên thiệp để viết lại. Bấm nút trên thiệp (như Mở thiệp) vẫn dùng được như thường.'
        : 'Bấm nút trên ảnh để đổi ảnh đó. Ảnh có nút Thêm ảnh là ảnh mẫu: chưa thay thì khách sẽ thấy ảnh mẫu này.'}</p>
      {words.editing && <TextPanel {...words.panel} />}
      <div className={s.phone}><div ref={ref} className={s.screen}>
        {html && box.w > 0 && (
          <iframe
            ref={frame}
            title="Thiệp xem trước"
            srcDoc={html}
            onLoad={() => {
              const d = frame.current?.contentDocument ?? null;
              setDoc(d);
              const { top, open } = keep.current;
              if (!d || (!top && !open)) return;
              if (open) d.querySelector<HTMLElement>('[data-open], #btn-open-envelope')?.click();
              // Đợi màn bìa mở xong rồi cuộn về chỗ cũ; ảnh tải dần làm thiệp dài ra nên thử lại vài lần
              const sc = d.scrollingElement;
              if (!sc) return;
              let tries = 0;
              let last = -1;
              const back = () => {
                if (last >= 0 && Math.abs(sc.scrollTop - last) > 4) return; // người dùng đã tự cuộn
                sc.scrollTop = top;
                last = sc.scrollTop;
                if (Math.abs(last - top) > 4 && ++tries < 12) setTimeout(back, 300);
              };
              setTimeout(back, open ? 700 : 0);
            }}
            style={{ width: FRAME_W, height: box.h / k, transform: `scale(${k})` }}
          />
        )}
      </div></div>
    </aside>
  );
}

/** Danh sách khách chỉ nằm trên máy này, không gửi lên máy chủ. */
/**
 * Link mời từng khách: cùng cách với công cụ tạo link hàng loạt ở trang admin. Danh sách khách lưu trong thiệp
 * (guestMap) nên admin và trang sửa thấy cùng một danh sách; link dạng /{thiệp}?to={mã}.
 */
function Guests({ slug, url, ready, why }: { slug: string; url: string; ready: boolean; why: string }) {
  const [names, setNames] = useState('');
  const [format, setFormat] = useState<GuestFormat>('slug');
  const [saved, setSaved] = useState<GuestLink[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<{ text: string; bad?: boolean }>({ text: '' });
  const origin = typeof window === 'undefined' ? '' : window.location.origin;

  useEffect(() => {
    let live = true;
    api<GuestLink[]>(`${url}/guests`).then(
      (list) => {
        if (!live) return;
        setSaved(list);
        // Danh sách cũ chỉ nằm trong trình duyệt: đưa vào ô để tạo link một lần cho đồng bộ
        let local = '';
        try { local = localStorage.getItem(`thiep_khach_${slug}`) || ''; } catch { /* bỏ qua */ }
        setNames(list.length ? list.map((g) => g.name).join('\n') : local);
      },
      (e) => live && setDone({ text: errorText(e), bad: true })
    );
    return () => { live = false; };
  }, [url, slug]);

  const list = guestNames(names);
  const fresh = list.filter((n) => !saved?.some((g) => g.name === n));

  async function make() {
    if (!list.length || busy) return;
    setBusy(true);
    setDone({ text: 'Đang tạo link' });
    try {
      const next = await api<GuestLink[]>(`${url}/guests`, 'PUT', { names: list, format });
      setSaved(next);
      try { localStorage.removeItem(`thiep_khach_${slug}`); } catch { /* bỏ qua */ }
      setDone({ text: `Đã tạo và lưu link cho ${list.length} khách.` });
    } catch (e) {
      setDone({ text: errorText(e), bad: true });
    }
    setBusy(false);
  }
  async function remove(name: string) {
    if (busy || !window.confirm(`Xoá link của ${name}? Link đã gửi cho người này sẽ không còn hiện tên trên thiệp.`)) return;
    setBusy(true);
    setDone({ text: `Đang xoá link của ${name}` });
    try {
      const next = await api<GuestLink[]>(`${url}/guests`, 'DELETE', { name });
      setSaved(next);
      // Bỏ tên khỏi ô nhập để lần Tạo link sau không thêm lại
      setNames((t) => t.split('\n').filter((n) => n.trim() !== name).join('\n'));
      setDone({ text: `Đã xoá link của ${name}.` });
    } catch (e) {
      setDone({ text: errorText(e), bad: true });
    }
    setBusy(false);
  }
  const copy = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setDone({ text: label });
    } catch {
      setDone({ text: 'Trình duyệt chưa cho chép, bạn chọn link rồi chép tay nhé.', bad: true });
    }
  };
  const rows = (saved || []).map((g) => ({ ...g, link: guestUrl(origin, slug, g.code) }));
  const csv = () => {
    const q = (v: string) => `"${v.replace(/"/g, '""')}"`;
    const body = ['STT,Tên khách,Mã,Link', ...rows.map((r, i) => [i + 1, q(r.name), q(r.code), q(r.link)].join(','))].join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\ufeff' + body], { type: 'text/csv;charset=utf-8' }));
    a.download = `link-khach-${slug}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <fieldset id="sec-guests">
      <legend>Link mời từng khách</legend>
      <p className={s.small}>Mỗi khách một link riêng. Khách mở link sẽ thấy tên mình trên thiệp, thay cho dòng “Thân mời quý khách”. Danh sách này dùng chung với công cụ tạo link ở trang admin.</p>
      <label>Tên khách, mỗi người một dòng
        <textarea value={names} rows={6} placeholder={'Anh Nam & Gia Đình\nChị Hoa & Người Thương\nBác Ba & Gia Đình'} onChange={(e) => setNames(e.target.value)} />
      </label>
      <div className={s.formats} role="radiogroup" aria-label="Kiểu link">
        <p>Kiểu link</p>
        {GUEST_FORMATS.map((f) => (
          <label key={f.id}>
            <input type="radio" name="guest-format" value={f.id} checked={format === f.id} onChange={() => setFormat(f.id)} />
            {f.label} <code>{f.example}</code>
          </label>
        ))}
      </div>
      <div className={s.acts}>
        <button type="button" className={s.dark} disabled={busy || !list.length || saved === null} aria-busy={busy} onClick={make}>
          {busy ? 'Đang tạo link' : fresh.length && saved?.length ? `Tạo link cho ${fresh.length} khách mới` : 'Tạo link'}
        </button>
      </div>
      {!ready && rows.length > 0 && <p className={s.unused}>{why}</p>}
      {rows.length > 0 && (
        <>
          <div className={s.guestHead}>
            <p><b>Kết quả: {rows.length} khách</b></p>
            <div className={s.acts}>
              <button type="button" className={s.text} onClick={() => copy(rows.map((r) => `${r.name}: ${r.link}`).join('\n'), `Đã chép ${rows.length} link.`)}>Chép tất cả</button>
              <button type="button" className={s.text} onClick={csv}>Tải file Excel (CSV)</button>
            </div>
          </div>
          <ol className={s.guests}>
            {rows.map((r, i) => (
              <li key={r.code}>
                <span className={s.guestNo}>{i + 1}</span>
                <b>{r.name}</b>
                <a href={r.link} target="_blank" rel="noreferrer">{r.link}</a>
                <button type="button" className={s.text} aria-label={`Chép link của ${r.name}`} onClick={() => copy(r.link, `Đã chép link của ${r.name}.`)}>Chép</button>
                <button type="button" className={`${s.text} ${s.danger}`} disabled={busy} aria-label={`Xoá link của ${r.name}`} onClick={() => remove(r.name)}>Xoá</button>
              </li>
            ))}
          </ol>
        </>
      )}
      <p role={done.bad ? 'alert' : 'status'} className={done.bad ? s.error : s.small}>
        {done.text || (saved === null ? 'Đang tải danh sách khách…' : rows.length ? '' : 'Gõ tên rồi bấm Tạo link, link của từng người sẽ hiện ngay dưới đây.')}
      </p>
    </fieldset>
  );
}

interface MusicPickerProps {
  music: string;
  title: string;
  onChange: (music: string, title: string) => void;
  /** Link API tải nhạc; rỗng thì không cho tải (chỉ admin tải được). */
  uploadUrl: string;
  uploading: string;
  setUploading: (v: string) => void;
  onNote: (n: { text: string; bad?: boolean }) => void;
}

/** Chọn nhạc nền cho thiệp: mặc định của mẫu, một trong các bài có sẵn, nhạc riêng hoặc tắt nhạc. */
function MusicPicker({ music, title, onChange, uploadUrl, uploading, setUploading, onNote }: MusicPickerProps) {
  const clip = parseClip(music);
  const preset = AUDIO_PLAYLIST.some((t) => t.src === clip.src);
  const [own, setOwn] = useState(!!music && music !== MUSIC_NONE && !preset);
  const [playing, setPlaying] = useState('');
  const player = useRef<HTMLAudioElement | null>(null);
  const choice = own ? 'own' : music === MUSIC_NONE ? MUSIC_NONE : clip.src;
  /** Bài đang chọn có link phát được thì cho chọn đoạn; "mặc định của mẫu" và "không nhạc" thì không. */
  const clipSrc = music && music !== MUSIC_NONE && (preset || /^https:\/\/\S+$/.test(clip.src)) ? clip.src : '';

  useEffect(() => () => player.current?.pause(), []);

  const listen = (src: string) => {
    if (!player.current) {
      player.current = new Audio();
      player.current.onended = () => setPlaying('');
    }
    const a = player.current;
    if (playing === src) {
      a.pause();
      setPlaying('');
      return;
    }
    a.src = src;
    a.play().then(() => setPlaying(src)).catch(() => {
      setPlaying('');
      onNote({ text: 'Không phát thử được bài này. Kiểm tra lại link nhạc nhé.', bad: true });
    });
  };

  const pick = (v: string) => {
    setOwn(v === 'own');
    if (v === 'own') onChange(preset || music === MUSIC_NONE ? '' : music, title);
    else onChange(v, '');
  };

  async function upload(file: File | undefined) {
    if (!file || !uploadUrl) return;
    if (file.size > 20 * 1024 * 1024) {
      onNote({ text: `${file.name} lớn hơn 20MB, bạn chọn bản nhẹ hơn nhé.`, bad: true });
      return;
    }
    setUploading('nhac');
    onNote({ text: 'Đang tải nhạc' });
    try {
      const body = new FormData();
      body.append('file', file);
      const { url: src } = await api<{ url: string }>(uploadUrl, 'POST', body);
      onChange(src, title || file.name.replace(/\.[^.]+$/, '').slice(0, 80));
      onNote({ text: 'Nhạc đã lên. Nhớ bấm Lưu nhé.' });
    } catch (e) {
      onNote({ text: errorText(e), bad: true });
    }
    setUploading('');
  }

  const options: { value: string; label: string; src?: string }[] = [
    { value: '', label: 'Mặc định của mẫu thiệp' },
    ...AUDIO_PLAYLIST.map((t) => ({ value: t.src, label: t.title, src: t.src })),
    { value: 'own', label: 'Nhạc riêng của hai bạn' },
    { value: MUSIC_NONE, label: 'Không phát nhạc' },
  ];

  return (
    <div className={s.tunes} role="radiogroup" aria-label="Nhạc nền">
      {options.map((o) => (
        <div key={o.value || 'mac-dinh'} className={s.tune}>
          <label>
            <input type="radio" name="music" value={o.value} checked={choice === o.value} onChange={() => pick(o.value)} />
            {o.label}
          </label>
          {o.src && (
            <button type="button" className={s.text} onClick={() => listen(o.src!)} aria-label={`${playing === o.src ? 'Dừng' : 'Nghe thử'} ${o.label}`}>
              {playing === o.src ? 'Dừng' : 'Nghe thử'}
            </button>
          )}
        </div>
      ))}
      {own && (
        <div className={s.tuneOwn}>
          <label>Link nhạc (MP3, bắt đầu bằng https://)
            <input type="url" value={clip.src} maxLength={380} placeholder="https://…/bai-hat.mp3" onChange={(e) => onChange(e.target.value.trim(), title)} />
          </label>
          <label>Tên bài hiện trên thiệp
            <input value={title} maxLength={80} placeholder="Nhạc nền" onChange={(e) => onChange(music, e.target.value)} />
          </label>
          <div className={s.acts}>
            {uploadUrl && (
              <label className={s.pick}>
                {uploading === 'nhac' ? 'Đang tải' : music ? 'Tải bài khác lên' : 'Tải tệp nhạc lên'}
                <input type="file" accept="audio/mpeg,audio/mp4,audio/x-m4a,.mp3,.m4a" disabled={!!uploading} onChange={(e) => { upload(e.target.files?.[0]); e.target.value = ''; }} />
              </label>
            )}
            {/^https:\/\//.test(clip.src) && (
              <button type="button" className={s.text} onClick={() => listen(clip.src)}>{playing === clip.src ? 'Dừng' : 'Nghe cả bài'}</button>
            )}
          </div>
          <p className={s.small}>MP3 hoặc M4A, tối đa 20MB. Nhạc tự phát khi khách mở thiệp; trình duyệt chặn thì khách bấm nút nhạc để nghe.</p>
        </div>
      )}
      {clipSrc && (
        <ClipRange
          key={clipSrc}
          src={clipSrc}
          start={clip.start}
          end={clip.end}
          onChange={(a, b) => onChange(clipUrl(clipSrc, a, b), title)}
          onListen={() => { player.current?.pause(); setPlaying(''); }}
        />
      )}
    </div>
  );
}

const MIN_CLIP = 5;

/**
 * Chọn đoạn yêu thích của bài: hai thanh kéo Bắt đầu / Kết thúc kèm ô phút:giây, và nút nghe thử đúng đoạn.
 * Kéo kết thúc tới cuối bài nghĩa là phát tới hết bài.
 */
function ClipRange({ src, start, end, onChange, onListen }: { src: string; start: number; end: number; onChange(start: number, end: number): void; onListen(): void }) {
  const [dur, setDur] = useState(0);
  const [bad, setBad] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [at, setAt] = useState(0);
  const player = useRef<HTMLAudioElement | null>(null);
  const stop = end || dur;

  useEffect(() => {
    const m = new Audio();
    m.preload = 'metadata';
    const ok = () => setDur(Math.floor(m.duration) || 0);
    const fail = () => setBad(true);
    m.addEventListener('loadedmetadata', ok);
    m.addEventListener('error', fail);
    m.src = src;
    return () => {
      m.removeEventListener('loadedmetadata', ok);
      m.removeEventListener('error', fail);
      m.removeAttribute('src');
      m.load();
    };
  }, [src]);
  useEffect(() => () => player.current?.pause(), []);

  // Nghe thử: phát từ điểm bắt đầu, tới điểm kết thúc thì dừng
  const range = useRef({ start, stop });
  range.current = { start, stop };
  const listen = () => {
    let a = player.current;
    if (!a) {
      a = player.current = new Audio(src);
      a.onpause = () => setPlaying(false);
      a.onplay = () => setPlaying(true);
      a.ontimeupdate = () => {
        setAt(a!.currentTime);
        if (range.current.stop && a!.currentTime >= range.current.stop) a!.pause();
      };
    }
    if (!a.paused) {
      a.pause();
      return;
    }
    onListen();
    a.currentTime = range.current.start;
    a.play().catch(() => setBad(true));
  };

  const setStart = (v: number) => {
    const max = (stop || v + MIN_CLIP) - MIN_CLIP;
    onChange(Math.max(0, Math.min(Math.round(v), max)), end);
  };
  const setEnd = (v: number) => {
    const e = Math.max(Math.round(v), start + MIN_CLIP);
    onChange(start, dur && e >= dur ? 0 : e);
  };

  if (bad) return <p className={s.small}>Không đọc được bài này nên chưa chọn đoạn được. Kiểm tra lại link nhạc.</p>;
  if (!dur) return <p className={s.small}>Đang đọc độ dài bài…</p>;
  const pct = (v: number) => `${(Math.min(v, dur) / dur) * 100}%`;
  return (
    <div className={s.clip} role="group" aria-label="Đoạn nhạc phát trên thiệp">
      <p className={s.clipHead}>
        <b>Đoạn phát trên thiệp</b>
        <span>{start || end ? `${mmss(start)} → ${end ? mmss(end) : 'hết bài'} · ${mmss(stop - start)}` : `Cả bài · ${mmss(dur)}`}</span>
      </p>
      <div className={s.clipBar} aria-hidden="true">
        <i style={{ left: pct(start), width: `calc(${pct(stop)} - ${pct(start)})` }} />
        {playing && <b style={{ left: pct(at) }} />}
      </div>
      <div className={s.two}>
        <ClipField label="Bắt đầu" value={start} max={dur} onCommit={setStart} />
        <ClipField label="Kết thúc" value={stop} max={dur} onCommit={setEnd} />
      </div>
      <div className={s.acts}>
        <button type="button" className={s.text} onClick={listen}>{playing ? 'Dừng' : 'Nghe thử đoạn này'}</button>
        {(start > 0 || end > 0) && <button type="button" className={s.text} onClick={() => onChange(0, 0)}>Phát cả bài</button>}
      </div>
      <p className={s.small}>Khách mở thiệp sẽ nghe từ điểm bắt đầu; tới điểm kết thúc nhạc nhỏ dần rồi lặp lại đoạn này.</p>
    </div>
  );
}

/** Một mốc của đoạn nhạc: thanh kéo (phím mũi tên 1 giây) và ô gõ phút:giây. */
function ClipField({ label, value, max, onCommit }: { label: string; value: number; max: number; onCommit(v: number): void }) {
  const [text, setText] = useState(mmss(value));
  const [err, setErr] = useState(false);
  useEffect(() => { setText(mmss(value)); setErr(false); }, [value]);
  const commit = () => {
    const v = fromMmss(text);
    if (Number.isNaN(v) || v > max) {
      setErr(true);
      return;
    }
    setErr(false);
    onCommit(v);
  };
  return (
    <div className={s.clipField}>
      <label>
        {label}
        <input type="range" min={0} max={max} step={1} value={Math.min(value, max)} aria-valuetext={mmss(value)} onChange={(e) => onCommit(Number(e.target.value))} />
      </label>
      <label className={s.clipTime}>
        <input value={text} inputMode="numeric" maxLength={6} aria-label={`${label}, phút:giây`} aria-invalid={err} onChange={(e) => setText(e.target.value)} onBlur={commit} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); commit(); } }} />
      </label>
      {err && <span className={s.error}>Gõ dạng phút:giây, tối đa {mmss(max)}.</span>}
    </div>
  );
}
