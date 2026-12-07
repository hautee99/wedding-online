'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { BANKS, MAX_ALBUM, MAX_SCHEDULE, isSamplePhoto, missing, parseMyWedding, toConfig, type MyPerson, type MyWedding } from '@/lib/myWedding';
import { TEMPLATE_OPTIONS } from '@/lib/templates/ids';
import { AUDIO_PLAYLIST, MUSIC_NONE } from '@/lib/music';
import { useAuth } from '@/context/AuthContext';
import { ContactLinks } from '@/components/ContactLinks';
import Gate from './Gate';
import { ApiError, api, errorText } from './api';
import s from './my.module.css';
import { LAYER_CSS, findPhotos, scrollToPhoto } from './photoLabels';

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
        {user?.isAdmin && <> · <Link href={`/admin/sua/${slug}`}>Sửa bằng quyền admin</Link></>}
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
          <nav aria-label="Admin"><Link href="/admin">Danh sách thiệp</Link></nav>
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
  const [spot, setSpot] = useState<{ src: string; n: number } | null>(null);
  const [used, setUsed] = useState<Set<string> | null>(null);
  /** Cuộn khung xem trước tới ảnh này (trên điện thoại thì mở khung xem trước trước). */
  const show = (src: string) => {
    setPeek(true);
    setSpot((o) => ({ src, n: (o?.n || 0) + 1 }));
  };
  const swapInput = useRef<HTMLInputElement>(null);
  const swapSlot = useRef<{ id: SlotId; label: string } | null>(null);
  /** Thay ảnh ở một ô; ô album chưa có ảnh thì thêm vào cuối. */
  const putSlot = (id: SlotId, src: string) =>
    setW((v) => {
      if (!v) return v;
      if (!id.startsWith('album-')) return { ...v, [id]: src };
      const i = Number(id.slice(6));
      if (i < v.album.length) return { ...v, album: v.album.map((x, k) => (k === i ? src : x)) };
      return v.album.length < MAX_ALBUM ? { ...v, album: [...v.album, src] } : v;
    });
  const unused = (src: string) => !!src && !!used && !used.has(src);
  /** Lý do một ảnh không hiện trong thiệp, rỗng nếu ảnh có hiện. */
  const why = (src: string) => (!src ? '' : isSamplePhoto(src) ? 'Ảnh mẫu có sẵn, thiệp gửi khách không hiện.' : unused(src) ? 'Mẫu đang chọn không dùng tới ảnh này.' : '');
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
        break;
      }
      try {
        const body = new FormData();
        body.append('file', file);
        const { url: src } = await api<{ url: string }>(`${url}/photo`, 'POST', body);
        put(src);
        setNote({ text: 'Ảnh đã lên. Nhớ bấm Lưu nhé.' });
      } catch (e) {
        setNote({ text: errorText(e), bad: true });
        break;
      }
    }
    setUploading('');
  }
  const picker = (label: string, put: (url: string) => void, max = 1) => (
    <label className={s.pick}>
      {uploading === label ? 'Đang tải' : label}
      <input type="file" accept="image/jpeg,image/png,image/webp" multiple={max > 1} disabled={!!uploading} onChange={(e) => { upload(e.target.files, put, label, max); e.target.value = ''; }} />
    </label>
  );
  const single = (key: 'hero' | 'walk' | 'groomPhoto' | 'bridePhoto', title: string, hint: string) => (
    <div className={s.photo}>
      {w[key] ? <img src={w[key]} alt={title} /> : <div aria-hidden="true" />}
      <p><b>{title}</b><span>{hint}</span>{why(w[key]) && <span className={s.unused}>{why(w[key])}</span>}</p>
      <div className={s.acts}>
        {w[key] && !why(w[key]) && <button type="button" className={s.text} onClick={() => show(w[key])}>Xem trong thiệp</button>}
        {picker(w[key] ? `Đổi ${title.toLowerCase()}` : `Thêm ${title.toLowerCase()}`, (src) => set({ [key]: src }))}
        {w[key] && <button type="button" className={s.text} onClick={() => set({ [key]: '' })}>Bỏ</button>}
      </div>
    </div>
  );

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (busy || !w) return;
    const sent = w;
    const { errors: found } = parseMyWedding(sent, () => true);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      setNote({ text: Object.values(found)[0], bad: true });
      const el = formRef.current?.elements.namedItem(first);
      if (el instanceof HTMLElement) el.focus();
      return;
    }
    if (sent.schedule.some((r) => !r.time !== !r.title.trim())) {
      setNote({ text: 'Mỗi dòng lịch trình cần cả giờ và việc.', bad: true });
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
    } catch (err) {
      setNote({ text: errorText(err), bad: true });
    } finally {
      setBusy(false);
    }
  }

  const todo = missing(w);
  return (
    <main className={`${s.editor} ${peek ? s.peek : ''}`}>
      <form ref={formRef} onSubmit={save} noValidate className={s.form}>
        <h1>{w.groom.name || 'Chú rể'} và {w.bride.name || 'Cô dâu'}</h1>
        {todo.length > 0 && <p className={s.todo}>Thiệp còn thiếu {todo.join(', ')}. Phần nào thiếu sẽ chưa hiện trong thiệp.</p>}

        <fieldset>
          <legend>Mẫu thiệp</legend>
          <label>Kiểu thiệp khách sẽ thấy
            <select value={w.theme} onChange={(e) => set({ theme: e.target.value })}>
              {TEMPLATE_OPTIONS.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
          </label>
        </fieldset>

        <fieldset>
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

        <fieldset><legend>Hai bạn và gia đình</legend><div className={s.two}>{person('groom', 'Nhà trai')}{person('bride', 'Nhà gái')}</div></fieldset>

        <fieldset>
          <legend>Ngày giờ và địa điểm</legend>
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

        <fieldset>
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

        <fieldset>
          <legend>Ảnh</legend>
          {single('hero', 'Ảnh chính', 'Nằm trong khung vòm đầu thiệp, nên chọn ảnh dọc.')}
          {single('walk', 'Ảnh lớn', 'Trải hết màn hình giữa thiệp. Chưa có thì dùng ảnh chính.')}
          {single('groomPhoto', 'Ảnh chú rể', 'Khung ảnh riêng chú rể, ở các mẫu có giới thiệu từng người.')}
          {single('bridePhoto', 'Ảnh cô dâu', 'Khung ảnh riêng cô dâu, ở các mẫu có giới thiệu từng người.')}
          <p className={s.small}>Album: thiệp lấy ảnh theo đúng thứ tự này, mỗi mẫu dùng số ảnh khác nhau. Khung xem trước ghi tên từng ảnh ngay trên ảnh, bấm vào một ảnh dưới đây để cuộn tới chỗ nó trong thiệp.</p>
          {w.album.some(isSamplePhoto) && (
            <div className={s.notice}>
              <p><b>{w.album.filter(isSamplePhoto).length} ảnh album là ảnh mẫu có sẵn.</b> Thiệp gửi khách không hiện ảnh mẫu, nên chúng đang mờ. Bỏ chúng đi rồi thêm ảnh cưới của hai bạn.</p>
              <button type="button" className={s.text} onClick={() => set({ album: w.album.filter((x) => !isSamplePhoto(x)) })}>Bỏ hết ảnh mẫu</button>
            </div>
          )}
          {w.album.length > 0 && (
            <ol className={s.album}>
              {w.album.map((src, i) => (
                <li key={src} className={why(src) ? s.dim : undefined}>
                  <button type="button" className={s.thumb} disabled={!!why(src)} onClick={() => show(src)} aria-label={why(src) ? `Album ${i + 1}: ${why(src)}` : `Xem album ${i + 1} trong thiệp`}>
                    <img src={src} alt="" loading="lazy" />
                    <span>Album {i + 1}</span>
                  </button>
                  {why(src) && <p className={s.status}>{isSamplePhoto(src) ? 'Ảnh mẫu' : 'Mẫu này không dùng'}</p>}
                  <div>
                    <button type="button" className={s.text} disabled={!i} aria-label={`Đưa ảnh ${i + 1} lên trước`} onClick={() => { const a = [...w.album]; [a[i - 1], a[i]] = [a[i], a[i - 1]]; set({ album: a }); }}>Lên</button>
                    <button type="button" className={s.text} aria-label={`Bỏ ảnh ${i + 1}`} onClick={() => set({ album: w.album.filter((_, k) => k !== i) })}>Bỏ</button>
                  </div>
                </li>
              ))}
            </ol>
          )}
          {w.album.length < MAX_ALBUM && picker('Thêm ảnh album', (src) => setW((v) => (v && v.album.length < MAX_ALBUM ? { ...v, album: [...v.album, src] } : v)), MAX_ALBUM - w.album.length)}
        </fieldset>

        <fieldset>
          <legend>Lời nhắn và mừng cưới</legend>
          <label>Câu hai bạn muốn viết<textarea value={w.quote} maxLength={220} rows={3} onChange={(e) => set({ quote: e.target.value })} /></label>
          <label>
            Ngân hàng
            <select name="bank.code" value={w.bank.code} aria-invalid={!!errors['bank.code']} onChange={(e) => { set({ bank: { ...w.bank, code: e.target.value } }); clear('bank.code'); }}>
              <option value="">Không hiện hộp mừng</option>
              {Object.entries(BANKS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
            {errors['bank.code'] && <span className={s.error}>{errors['bank.code']}</span>}
          </label>
          <div className={s.two}>
            {field('bank.number', 'Số tài khoản', w.bank.number, (v) => set({ bank: { ...w.bank, number: v } }), { inputMode: 'numeric', maxLength: 30, autoComplete: 'off' })}
            {field('bank.owner', 'Chủ tài khoản', w.bank.owner, (v) => set({ bank: { ...w.bank, owner: v } }), { maxLength: 60, autoComplete: 'off' })}
          </div>
          <p className={s.small}>Số tài khoản sẽ hiện công khai với người có link thiệp. Quét thử mã QR trước khi gửi.</p>
        </fieldset>

        <Guests slug={slug} ready={!dirty && todo.length === 0} why={dirty ? 'Lưu thiệp trước khi gửi.' : `Thiệp còn thiếu ${todo.join(', ')}.`} />

        <div className={s.save}>
          <button type="submit" className={s.dark} disabled={busy || !!uploading} aria-busy={busy}>{busy ? 'Đang lưu' : 'Lưu'}</button>
          <button type="button" className={`${s.text} ${s.onlyPhone}`} onClick={() => setPeek(true)}>Xem thiệp</button>
          <a className={s.text} href={`/w/${slug}`} target="_blank" rel="noreferrer">Mở trang thật</a>
          <p role={note.bad ? 'alert' : 'status'} className={note.bad ? s.error : undefined}>{note.text || (dirty ? 'Chưa lưu' : '')}</p>
        </div>
      </form>
      <input ref={swapInput} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => { const t = swapSlot.current; if (t) upload(e.target.files, (src) => putSlot(t.id, src), t.label); e.target.value = ''; }} />
      <Preview w={w} spot={spot} onUsed={setUsed} onPick={(id, label) => { if (uploading) return; swapSlot.current = { id, label }; swapInput.current?.click(); }} onClose={() => setPeek(false)} />
    </main>
  );
}

type SlotId = 'hero' | 'walk' | 'groomPhoto' | 'bridePhoto' | `album-${number}`;
const SINGLE: [Exclude<SlotId, `album-${number}`>, string][] = [['hero', 'Ảnh chính'], ['walk', 'Ảnh lớn'], ['groomPhoto', 'Ảnh chú rể'], ['bridePhoto', 'Ảnh cô dâu']];
/** Ô trống trong bản xem trước: ảnh giữ chỗ, mỗi ô một đường dẫn riêng để biết ô nào. */
const hole = (id: SlotId) => `/editor/trong.svg?o=${id}`;
const EMPTY_ALBUM = 8;

/**
 * Bản dùng để xem trước: ô trống hoặc đang là ảnh mẫu được thay bằng ảnh giữ chỗ để thấy chỗ của nó,
 * kèm bảng đường dẫn ảnh → ô để ghi nhãn và thay ảnh ngay trên thiệp.
 */
function previewModel(w: MyWedding, holes: boolean) {
  const slots = new Map<string, { id: SlotId; label: string; empty: boolean }>();
  const fill = (src: string, id: SlotId, label: string) => {
    const empty = !src || isSamplePhoto(src);
    const use = empty ? (holes ? hole(id) : '') : src;
    if (use && !slots.has(use)) slots.set(use, { id, label, empty });
    return empty && !holes ? src : use;
  };
  const view: MyWedding = { ...w };
  for (const [k, label] of SINGLE) view[k] = fill(w[k], k, label);
  const count = holes ? Math.max(w.album.length, EMPTY_ALBUM) : w.album.length;
  view.album = Array.from({ length: Math.min(count, MAX_ALBUM) }, (_, i) => fill(w.album[i] || '', `album-${i}`, `Album ${i + 1}`)).filter(Boolean);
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
    const src = music || AUDIO_PLAYLIST[0].src;
    const own = music !== MUSIC_NONE;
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
      if (a.paused) a.play().catch(() => {});
    };
    window.addEventListener('wedding:play-audio', start);
    window.addEventListener('wedding:opened', start);
    if (wasOpen.current) start();
    return () => {
      window.removeEventListener('wedding:play-audio', start);
      window.removeEventListener('wedding:opened', start);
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

function Preview({ w, spot, onUsed, onPick, onClose }: { w: MyWedding; spot: { src: string; n: number } | null; onUsed(s: Set<string>): void; onPick(id: SlotId, label: string): void; onClose(): void }) {
  const ref = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const [html, setHtml] = useState('');
  const [guest, setGuest] = useState('');
  const [box, setBox] = useState({ w: 0, h: 0 });
  const [labels, setLabels] = useState(true);
  const [doc, setDoc] = useState<Document | null>(null);
  const hot = useRef<{ src: string; until: number }>({ src: '', until: 0 });
  /** Chỗ đang xem trong thiệp, giữ lại khi thiệp dựng lại sau mỗi lần sửa. */
  const keep = useRef({ top: 0, open: false });
  const pick = useRef(onPick);
  pick.current = onPick;
  const json = useMemo(() => JSON.stringify(w), [w]);
  const tune = usePreviewMusic(w.music);
  const model = useMemo(() => previewModel(JSON.parse(json), labels), [json, labels]);
  const names = useMemo(() => new Map([...model.slots].map(([src, s]) => [src, s.label])), [model]);

  useEffect(() => {
    const t = setTimeout(async () => {
      const { renderInvitation } = await import('@/lib/templates');
      const real: MyWedding = JSON.parse(json);
      const name = guest.trim() || 'bạn';
      const shown = renderInvitation(toConfig(real), name);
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
      setHtml(labels ? renderInvitation(toConfig(model.view), name) : shown);
    }, 700);
    return () => clearTimeout(t);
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
      if (s) pick.current(s.id, s.label);
    };
    lay.addEventListener('click', onClick);
    let found = findPhotos(doc, names);
    let raf = 0;
    const draw = () => {
      raf = 0;
      const vw = doc.documentElement.clientWidth;
      const vh = doc.documentElement.clientHeight;
      const now = Date.now();
      const want: { kind: 'i' | 'button'; on: boolean; css: string; src?: string; text?: string }[] = [];
      const taken: { x: number; y: number }[] = [];
      for (const f of found) {
        const r = f.el.getBoundingClientRect();
        if (r.width < 28 || r.height < 28 || r.bottom < 0 || r.top > vh || r.right < 0 || r.left > vw) continue;
        const on = hot.current.src === f.src && now < hot.current.until;
        want.push({ kind: 'i', on, css: `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px` });
        const x = Math.max(4, Math.min(vw - 120, r.left + 6));
        const y = Math.max(4, Math.min(vh - 30, r.top + 6));
        // Dải ảnh tự trượt có nhiều ảnh chồng chỗ: chỉ một nút
        if (taken.some((t) => Math.abs(t.x - x) < 60 && Math.abs(t.y - y) < 26)) continue;
        taken.push({ x, y });
        const empty = model.slots.get(f.src)?.empty;
        want.push({ kind: 'button', on, css: `left:${x}px;top:${y}px`, src: f.src, text: `${f.label} · ${empty ? 'Thêm ảnh' : 'Đổi ảnh'}` });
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
          if (el.textContent !== p.text) {
            el.textContent = p.text!;
            el.setAttribute('aria-label', p.text!);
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
      <label className={s.guestAs}>Xem như khách<input value={guest} maxLength={60} placeholder="Anh Nam và gia đình" onChange={(e) => setGuest(e.target.value)} /></label>
      <label className={s.labelsToggle}>
        <input type="checkbox" checked={labels} onChange={(e) => setLabels(e.target.checked)} />
        Sửa ảnh trên thiệp
      </label>
      {tune.show && <button type="button" className={s.text} onClick={tune.toggle}>{tune.playing ? 'Tắt nhạc xem trước' : 'Bật nhạc xem trước'}</button>}
      <p className={s.sideHint}>{labels ? 'Bấm nút trên ảnh để đổi ảnh đó. Ô gạch chéo là chỗ chưa có ảnh.' : 'Đang xem đúng như khách thấy.'}</p>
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
function Guests({ slug, ready, why }: { slug: string; ready: boolean; why: string }) {
  const [names, setNames] = useState('');
  const [done, setDone] = useState('');
  const key = `thiep_khach_${slug}`;
  useEffect(() => {
    try {
      setNames(localStorage.getItem(key) || '');
    } catch {
      /* bỏ qua */
    }
  }, [key]);
  const list = [...new Set(names.split('\n').map((n) => n.trim().slice(0, 60)).filter(Boolean))].slice(0, 500);
  // Thiệp hiểu gạch nối trong link là dấu cách của mã khách, nên bỏ gạch trước khi ghép
  const link = (n: string) => `${window.location.origin}/w/${slug}?to=${encodeURIComponent(n.replace(/[-_]+/g, ' ').replace(/\s+/g, ' '))}`;
  const copy = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setDone(label);
    } catch {
      setDone('Trình duyệt chưa cho chép, bạn chọn link rồi chép tay nhé.');
    }
  };
  return (
    <fieldset>
      <legend>Gửi khách</legend>
      <label>Tên khách, mỗi người một dòng
        <textarea value={names} rows={5} placeholder={'Anh Nam và gia đình\nCô Lan'} onChange={(e) => {
          setNames(e.target.value);
          try {
            localStorage.setItem(key, e.target.value);
          } catch {
            /* bỏ qua */
          }
        }} />
      </label>
      {!ready ? <p className={s.small}>{why}</p> : list.length > 0 && (
        <>
          <ul className={s.guests}>
            {list.map((n) => (
              <li key={n}><b>{n}</b><a href={link(n)} target="_blank" rel="noreferrer">{link(n)}</a><button type="button" className={s.text} aria-label={`Chép link của ${n}`} onClick={() => copy(link(n), `Đã chép link của ${n}.`)}>Chép</button></li>
            ))}
          </ul>
          <button type="button" className={s.text} onClick={() => copy(list.map((n) => `${n}: ${link(n)}`).join('\n'), `Đã chép ${list.length} link.`)}>Chép tất cả</button>
        </>
      )}
      <p className={s.small} role="status">{done || 'Danh sách này chỉ nằm trên máy của bạn.'}</p>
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
  const preset = AUDIO_PLAYLIST.some((t) => t.src === music);
  const [own, setOwn] = useState(!!music && music !== MUSIC_NONE && !preset);
  const [playing, setPlaying] = useState('');
  const player = useRef<HTMLAudioElement | null>(null);
  const choice = own ? 'own' : music === MUSIC_NONE ? MUSIC_NONE : music;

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
            <input type="url" value={music} maxLength={399} placeholder="https://…/bai-hat.mp3" onChange={(e) => onChange(e.target.value.trim(), title)} />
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
            {/^https:\/\//.test(music) && (
              <button type="button" className={s.text} onClick={() => listen(music)}>{playing === music ? 'Dừng' : 'Nghe thử'}</button>
            )}
          </div>
          <p className={s.small}>MP3 hoặc M4A, tối đa 20MB. Nhạc tự phát khi khách mở thiệp; trình duyệt chặn thì khách bấm nút nhạc để nghe.</p>
        </div>
      )}
    </div>
  );
}
