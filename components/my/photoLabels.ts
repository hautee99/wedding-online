/** Ghi nhãn ảnh lên khung xem trước của màn sửa thiệp (chạy trên document của iframe cùng nguồn). */

export const LAYER_CSS = `#__ed{position:fixed;inset:0;pointer-events:none;z-index:2147483647;font:600 11px/1.2 system-ui,sans-serif}
#__ed i{position:absolute;box-sizing:border-box;border:2px solid rgba(255,255,255,.95);box-shadow:0 0 0 1px rgba(42,36,32,.45);border-radius:3px}
#__ed i.on{border:3px solid #6b1e2b;box-shadow:0 0 0 3px rgba(255,255,255,.9)}
#__ed button{position:absolute;pointer-events:auto;max-width:180px;min-height:26px;margin:0;padding:4px 8px;border:0;border-radius:4px;background:rgba(42,36,32,.9);color:#fff;font:inherit;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;cursor:pointer;box-shadow:0 1px 3px rgba(0,0,0,.3)}
#__ed button:hover,#__ed button.on{background:#6b1e2b}
#__ed button:focus-visible{outline:2px solid #fff;outline-offset:1px;box-shadow:0 0 0 4px #6b1e2b}`;

/** Tìm mọi ảnh của cặp đôi trong thiệp xem trước: thẻ img lẫn ảnh nền. */
export function findPhotos(doc: Document, slots: Map<string, string>) {
  const out: { el: Element; src: string; label: string }[] = [];
  const win = doc.defaultView;
  if (!win) return out;
  // Ảnh nền trả về đường dẫn tuyệt đối, ảnh trong thiệp có thể là đường dẫn tương đối
  const byAbs = new Map<string, string>();
  for (const k of slots.keys()) {
    try {
      byAbs.set(new URL(k, doc.baseURI).href, k);
    } catch {
      /* bỏ qua đường dẫn lạ */
    }
  }
  doc.querySelectorAll('body *').forEach((el) => {
    if (el.closest('#__ed')) return;
    const tag = el.tagName.toLowerCase();
    const cands: string[] = [];
    if (tag === 'img') cands.push(el.getAttribute('src') || '');
    // Ảnh cắt theo hình (cổng, đèn lồng…) thường là thẻ SVG <image href>
    else if (tag === 'image') cands.push(el.getAttribute('href') || el.getAttribute('xlink:href') || '');
    for (const pseudo of [null, '::before', '::after']) {
      const bg = win.getComputedStyle(el, pseudo).backgroundImage;
      if (bg && bg !== 'none') for (const m of bg.matchAll(/url\(["']?([^"')]+)["']?\)/g)) cands.push(m[1]);
    }
    for (const src of cands) {
      if (!src) continue;
      const key = slots.has(src) ? src : byAbs.get(src) || '';
      const label = key && slots.get(key);
      if (label) {
        out.push({ el, src: key, label });
        break;
      }
    }
  });
  return out;
}


/**
 * Cuộn khung thiệp tới ảnh mà không kéo theo trang sửa bên ngoài
 * (scrollIntoView trong iframe sẽ cuộn cả trang cha).
 */
export function scrollToPhoto(doc: Document, el: Element) {
  const win = doc.defaultView;
  if (!win) return;
  let box: Element | null = el.parentElement;
  while (box && box !== doc.body && box !== doc.documentElement) {
    const oy = win.getComputedStyle(box).overflowY;
    if ((oy === 'auto' || oy === 'scroll') && box.scrollHeight > box.clientHeight + 1) break;
    box = box.parentElement;
  }
  const scroller = box && box !== doc.body && box !== doc.documentElement ? box : doc.scrollingElement || doc.documentElement;
  const r = el.getBoundingClientRect();
  const view = scroller === doc.scrollingElement || scroller === doc.documentElement ? { top: 0, height: win.innerHeight } : scroller.getBoundingClientRect();
  const reduce = win.matchMedia('(prefers-reduced-motion: reduce)').matches;
  scroller.scrollBy({ top: r.top - view.top - (view.height - Math.min(r.height, view.height)) / 2, behavior: reduce ? 'auto' : 'smooth' });
}
