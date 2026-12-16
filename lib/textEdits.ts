/**
 * Chữ sửa riêng trên thiệp: cặp đôi bấm vào một đoạn chữ cứng của mẫu (lời mời, lời nhắn, tiêu đề…) và viết lại.
 *
 * Mỗi chỗ sửa nhớ theo mẫu (`t`), chữ gốc (`from`) và thứ tự của đoạn đó giữa các đoạn cùng chữ (`n`),
 * nên không phụ thuộc cấu trúc HTML; đổi mẫu thì chỗ sửa của mẫu cũ không áp, quay lại mẫu cũ thì có lại.
 * Tên khách trong chữ được giữ dưới dạng GUEST_TOKEN để mỗi link mời vẫn ghi đúng tên người nhận.
 * Chữ được đặt bằng textContent (xuống dòng thành <br>), không bao giờ chèn HTML.
 */
export interface TextEdit {
  /** Id mẫu thiệp lúc sửa */
  t: string;
  /** Chữ gốc của đoạn, tên khách thay bằng GUEST_TOKEN, xuống dòng là \n */
  from: string;
  /** Thứ tự (từ 0) của đoạn này giữa các đoạn có cùng chữ gốc */
  n: number;
  /** Chữ mới */
  to: string;
}

export const GUEST_TOKEN = '{khách}';
/** Tên khách giả dùng trong trình sửa, để biết chỗ nào trong chữ là tên khách. */
export const EDITOR_GUEST = 'Tên Khách';
export const MAX_TEXT_EDITS = 120;
const MAX_FROM = 800;
const MAX_TO = 1000;

/** Làm sạch danh sách chỗ sửa nhận từ trình duyệt hoặc Firestore. */
export function cleanTextEdits(raw: unknown): TextEdit[] {
  if (!Array.isArray(raw)) return [];
  const out: TextEdit[] = [];
  const seen = new Set<string>();
  for (const x of raw) {
    if (!x || typeof x !== 'object') continue;
    const o = x as Record<string, unknown>;
    const t = typeof o.t === 'string' ? o.t.slice(0, 60) : '';
    const from = typeof o.from === 'string' ? normText(o.from).slice(0, MAX_FROM) : '';
    const to = typeof o.to === 'string' ? o.to.replace(/\r\n?/g, '\n').slice(0, MAX_TO) : '';
    const n = typeof o.n === 'number' && Number.isInteger(o.n) && o.n >= 0 && o.n < 100 ? o.n : 0;
    if (!t || !from) continue;
    const key = `${t}\u0000${from}\u0000${n}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ t, from, n, to });
    if (out.length >= MAX_TEXT_EDITS) break;
  }
  return out;
}

/** Gộp khoảng trắng trong từng dòng, bỏ dòng trống thừa ở đầu cuối. */
export function normText(s: string): string {
  return s
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((l) => l.replace(/[ \t\u00a0]+/g, ' ').trim())
    .join('\n')
    .replace(/^\n+|\n+$/g, '');
}

/**
 * Hàm chạy trong thiệp (cả trang khách lẫn trình sửa): đoạn chữ nào sửa được và chữ của nó.
 * Viết dạng chuỗi để nhúng vào HTML thiệp; trình sửa dùng lại qua `new Function`.
 * - teOk(el): phần tử có chữ trực tiếp, không chứa ảnh, nút, link; chữ dài từ 2 ký tự và có con chữ
 *   (bỏ số đếm ngược và chữ tách từng ký tự để chạy hiệu ứng).
 * - teText(el): chữ của phần tử, <br> thành xuống dòng. Nhãn có ô nhập bên trong (form xác nhận) chỉ lấy và sửa
 *   phần chữ của nhãn, ô nhập giữ nguyên.
 */
export const TEXT_HELPERS_JS = `
var TE_SKIP=/^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE|SVG|IMG|PICTURE|VIDEO|AUDIO|CANVAS|IFRAME|BUTTON|INPUT|SELECT|TEXTAREA|OPTION|A)$/i;
function teNorm(s){ return s.replace(/\\r\\n?/g,'\\n').split('\\n').map(function(l){return l.replace(/[ \\t\\u00a0]+/g,' ').trim();}).join('\\n').replace(/^\\n+|\\n+$/g,''); }
function teMixed(el){ return !!el.querySelector('input,select,textarea'); }
function teText(el){
  var out='';
  if(teMixed(el)){
    for(var c=el.firstChild;c;c=c.nextSibling){ if(c.nodeType===3) out+=c.data+' '; }
    return teNorm(out.replace(/\\n/g,' '));
  }
  (function walk(n){
    for(var c=n.firstChild;c;c=c.nextSibling){
      if(c.nodeType===3) out+=c.data;
      else if(c.nodeType===1){ if(c.tagName==='BR') out+='\\n'; else walk(c); }
    }
  })(el);
  return teNorm(out);
}
function teOk(el){
  if(!el||el.nodeType!==1||TE_SKIP.test(el.tagName)) return false;
  if(el.closest&&el.closest('script,style,svg,button,a,select,textarea,[contenteditable],#__ed,[data-no-edit]')) return false;
  var direct=false;
  for(var c=el.firstChild;c;c=c.nextSibling){ if(c.nodeType===3&&c.data.trim()){ direct=true; break; } }
  if(!direct) return false;
  if(el.querySelector('img,svg,video,canvas,iframe,button,a,picture')) return false;
  var t=teText(el);
  return t.length>1&&t.length<=800&&/\\p{L}/u.test(t);
}
function teAll(doc){ var all=doc.body?doc.body.getElementsByTagName('*'):[]; var out=[]; for(var i=0;i<all.length;i++){ if(teOk(all[i])) out.push(all[i]); } return out; }
function teSet(el,s){
  if(teMixed(el)){
    var first=null;
    for(var c=el.firstChild;c;c=c.nextSibling){ if(c.nodeType===3&&c.data.trim()){ if(!first){ first=c; c.data=' '+s.replace(/\\n/g,' ')+' '; } else c.data=' '; } }
    return;
  }
  el.textContent='';
  s.split('\\n').forEach(function(line,i){ if(i) el.appendChild(el.ownerDocument.createElement('br')); el.appendChild(el.ownerDocument.createTextNode(line)); });
}
`;

/** Script áp chỗ sửa, chèn ngay sau nội dung thiệp và trước script của mẫu (chữ đổi trước khi hiệu ứng chạy). */
function applyScript(edits: TextEdit[], guest: string): string {
  const data = JSON.stringify({ e: edits.map(({ from, n, to }) => ({ from, n, to })), g: guest, k: GUEST_TOKEN }).replace(/</g, '\\u003c');
  return `<script>(function(){
${TEXT_HELPERS_JS}
var D=${data};
function sub(s){ return s.split(D.k).join(D.g); }
var low=function(s){ return s.toLocaleLowerCase('vi'); };
// Chạy ngay (chữ đổi trước khi hiệu ứng chạy) và lần nữa khi trang tải xong, cho chữ do script của mẫu dựng sau.
// Đoạn đã đổi vẫn được đếm theo chữ gốc để thứ tự các đoạn trùng chữ không lệch.
function run(){
var els=teAll(document), seen={};
els.forEach(function(el){
  var done=el.getAttribute('data-te-from');
  var t=low(done!=null?sub(done):teText(el));
  D.e.forEach(function(e,i){
    if(t!==low(sub(e.from))) return;
    var c=seen[i]||0; seen[i]=c+1;
    if(c!==e.n||done!=null) return;
    el.setAttribute('data-te',String(i));
    el.setAttribute('data-te-from',e.from);
    el.setAttribute('data-te-n',String(e.n));
    teSet(el,sub(e.to));
  });
});
}
run();
window.addEventListener('load',run);
})();</script>`;
}

/** Chỗ chèn script trong HTML do documentHtml dựng (giữa nội dung và script của mẫu). */
export const TEXT_EDIT_SLOT = '<!--text-edits-->';

/** Áp chỗ sửa của đúng mẫu đang dùng vào HTML thiệp. */
export function withTextEdits(html: string, raw: unknown, theme: string, guest: string): string {
  const edits = cleanTextEdits(raw).filter((e) => e.t === theme);
  const tag = edits.length ? applyScript(edits, guest) : '';
  if (html.includes(TEXT_EDIT_SLOT)) return html.replace(TEXT_EDIT_SLOT, tag);
  if (!tag) return html;
  const at = html.lastIndexOf('</body>');
  return at < 0 ? html + tag : html.slice(0, at) + tag + html.slice(at);
}
