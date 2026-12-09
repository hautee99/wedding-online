/**
 * Đoạn nhạc yêu thích: ghi gọn vào đuôi link bài theo kiểu Media Fragments, `bai.mp3#t=65,150`
 * (giây bắt đầu, giây kết thúc; không có kết thúc là phát tới hết bài). Thiệp cũ không có đuôi thì phát từ đầu.
 */
export interface MusicClip {
  /** Link bài, đã bỏ đuôi #t. */
  src: string;
  start: number;
  /** 0 = tới hết bài. */
  end: number;
}

const FRAG = /#t=(\d{1,5}(?:\.\d+)?)(?:,(\d{1,5}(?:\.\d+)?))?$/;

export function parseClip(music: string): MusicClip {
  const m = FRAG.exec(music || '');
  if (!m) return { src: music || '', start: 0, end: 0 };
  const start = Math.max(0, Math.round(Number(m[1])));
  const end = m[2] ? Math.round(Number(m[2])) : 0;
  return { src: music.slice(0, m.index), start, end: end > start ? end : 0 };
}

/** Ghép link bài với đoạn đã chọn; chọn cả bài thì trả link trơn. */
export function clipUrl(src: string, start: number, end: number): string {
  const s = Math.max(0, Math.round(start));
  const e = Math.round(end);
  if (!src || (!s && !(e > s))) return src;
  return e > s ? `${src}#t=${s},${e}` : `${src}#t=${s}`;
}

/** 65 → "1:05" */
export function mmss(sec: number): string {
  const s = Math.max(0, Math.round(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/** "1:05" hoặc "65" → 65; sai dạng thì NaN. */
export function fromMmss(text: string): number {
  const t = text.trim();
  const m = /^(\d{1,3}):([0-5]?\d)$/.exec(t);
  if (m) return Number(m[1]) * 60 + Number(m[2]);
  return /^\d{1,5}$/.test(t) ? Number(t) : NaN;
}

const FADE_IN = 0.8;
const FADE_OUT = 1.5;

/**
 * Giữ một thẻ audio phát đúng đoạn: vào bài là nhảy tới điểm bắt đầu, gần điểm kết thúc thì nhỏ dần
 * rồi quay lại đầu đoạn. Phát cả bài thì không làm gì. Trả hàm gỡ.
 */
export function keepClip(a: HTMLAudioElement, clip: Pick<MusicClip, 'start' | 'end'>): () => void {
  const { start, end } = clip;
  if (!start && !end) {
    a.volume = 1;
    return () => {};
  }
  const toStart = () => {
    try {
      a.currentTime = start;
    } catch {
      /* chưa có dữ liệu, chờ loadedmetadata */
    }
  };
  const onMeta = () => { if (a.currentTime < start - 0.3 || (end && a.currentTime >= end)) toStart(); };
  const onTime = () => {
    const t = a.currentTime;
    const stop = end || a.duration || 0;
    if (t < start - 0.3 || (end && t >= end - 0.05)) {
      toStart();
      return;
    }
    // iOS không cho đổi âm lượng: bỏ qua, chỉ lặp đoạn
    const v = Math.min(1, (t - start) / FADE_IN + 0.15, stop ? (stop - t) / FADE_OUT : 1);
    a.volume = Math.max(0, Math.min(1, v));
  };
  const onEnded = () => {
    toStart();
    a.play().catch(() => {});
  };
  a.loop = false;
  a.addEventListener('loadedmetadata', onMeta);
  a.addEventListener('timeupdate', onTime);
  a.addEventListener('ended', onEnded);
  if (a.readyState >= 1) onMeta();
  return () => {
    a.removeEventListener('loadedmetadata', onMeta);
    a.removeEventListener('timeupdate', onTime);
    a.removeEventListener('ended', onEnded);
    a.volume = 1;
  };
}

/** Bản chuỗi của keepClip để chạy trong thiệp (HTML tĩnh, không import được). */
export const KEEP_CLIP_JS = `function keepClip(a,start,end){if(!start&&!end)return;a.loop=false;
function go(){try{a.currentTime=start}catch(e){}}
a.addEventListener('loadedmetadata',function(){if(a.currentTime<start-.3||(end&&a.currentTime>=end))go()});
a.addEventListener('timeupdate',function(){var t=a.currentTime,s=end||a.duration||0;if(t<start-.3||(end&&t>=end-.05)){go();return}
a.volume=Math.max(0,Math.min(1,(t-start)/${FADE_IN}+.15,s?(s-t)/${FADE_OUT}:1))});
a.addEventListener('ended',function(){go();a.play().catch(function(){})});}`;
