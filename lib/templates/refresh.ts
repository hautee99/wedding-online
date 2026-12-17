import { RUNTIME_JS } from './shared';

/**
 * Làm mới chuyển động và phông chữ cho các mẫu từ "Chuyến Bay" trở về sau trong danh sách trang chủ.
 * Các mẫu phía trước (và Song Hỷ, đã có GSAP riêng) giữ nguyên.
 *
 * - Phông: đổi các phông không có dấu tiếng Việt sang phông cùng dáng có đủ dấu,
 *   để tên như "Trằng Đức" không bị lẫn chữ của phông dự phòng.
 * - Chuyển động (GSAP + ScrollTrigger, chạy sau khi mở thiệp): khối [data-anim] hiện mềm hơn,
 *   có nhòe và so le giữa các khối cạnh nhau; ảnh lớn hiện từ nhòe và trôi nhẹ theo cuộn;
 *   nét vẽ SVG tự vẽ ra; số đếm ngược lật nhẹ khi đổi. Không tải được GSAP hoặc khách bật
 *   giảm chuyển động thì thiệp chạy hiệu ứng CSS cũ.
 */
export const REFRESH_IDS = new Set([
  'chuyen-bay', 'thien-nhien-01', 'hoa-rum', 'nhung-do', 'ngoc-lan', 'hoa-dau-biec', 'o-liu', 'nau-moc',
  'duyen-dang-01', 'hoa-be', 'cuon-phim', 'duyen-dang-02', 'truyen-thong-01', 'thanh-manh', 'la-thu', 'bac-ha',
  'hoa-hong-do', 'vang-do', 'kem-hoa-cuc', 'do-do-viet-tay', 'hy-co-dien', 'phong-bi-do', 'reu-polaroid',
  'hong-nang-ly', 'bach-lua', 'vom-trang-do', 'xanh-o-liu', 'chu-ky-hong', 'rong-phuong', 'sac-be', 'scrapbook-do',
  'trang-bac', 'doi-co-reu', 'chu-sa', 'giay-xam', 'ruby', 'ho-phach', 'nha-co-hy', 'hy-ren-do', 'rung-trang',
  'do-ruou', 'nang-trang', 'hy-vang-do', 'lich-kep-giay', 'phuc-hy', 'no-do', 'san-vuon-trang',
]);

/** Phông thiếu dấu tiếng Việt → phông cùng dáng có đủ dấu (tên dùng trong CSS, tham số Google Fonts). */
const FONT_SWAPS: [string, string, string][] = [
  ['Italiana', 'Cormorant Garamond', 'Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500'],
  ['Mrs Saint Delafield', 'Allura', 'Allura'],
  ['Monsieur La Doulaise', 'Great Vibes', 'Great+Vibes'],
  ['Bodoni Moda', 'Playfair Display', 'Playfair+Display:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500'],
  ['Instrument Serif', 'Playfair Display', 'Playfair+Display:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500'],
  ['Jost', 'Be Vietnam Pro', 'Be+Vietnam+Pro:wght@300;400;500;600;700'],
  ['Poppins', 'Be Vietnam Pro', 'Be+Vietnam+Pro:wght@300;400;500;600;700'],
  ['Bebas Neue', 'Oswald', 'Oswald:wght@400;500;600'],
  ['Sofia Sans Extra Condensed', 'Barlow Condensed', 'Barlow+Condensed:wght@300;400;500;600'],
  ['Homemade Apple', 'Dancing Script', 'Dancing+Script:wght@400;500;600;700'],
];

function swapFonts(html: string): string {
  const need = new Set<string>();
  for (const [from, to, param] of FONT_SWAPS) {
    // Bỏ qua tên nằm trong đường dẫn Google Fonts (family=...), chỉ đổi trong CSS
    const re = new RegExp(`(?<![=+\\w-])(['"]?)${from}\\1(?![\\w+-])`, 'g');
    let hit = false;
    html = html.replace(re, (_m, q: string) => {
      hit = true;
      return `${q || "'"}${to}${q || "'"}`;
    });
    if (hit) need.add(param);
  }
  if (!need.size) return html;
  const link = `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${[...need].map((p) => `family=${p}`).join('&')}&display=swap" />`;
  return html.replace('</head>', `${link}\n</head>`);
}

/** Chữ hiển thị mượt hơn: khử răng cưa, xuống dòng cân cho tiêu đề. */
const TYPE_CSS = `<style>
html{-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale;text-rendering:optimizeLegibility;font-kerning:normal}
h1,h2,h3,h4{text-wrap:balance}
p{text-wrap:pretty}
[data-cd]{display:inline-block}
</style>`;

/**
 * Cuộn mượt bằng GSAP ScrollSmoother, gọi window.fvSmooth() sau khi khách mở thiệp.
 * Chỉ bật cho chuột và bàn di (điện thoại vốn cuộn mượt, ép làm mượt cảm ứng sẽ thấy trễ tay),
 * tắt khi khách bật giảm chuyển động. Bọc nội dung vào #smooth-wrapper > #smooth-content,
 * giữ các lớp position:fixed (bìa, cánh hoa rơi, popup) ngay dưới body để không bị trôi theo nội dung.
 */
export const SMOOTH_SRC = '<script src="https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/ScrollSmoother.min.js"></script>';
export const SMOOTH_JS = `<script>
window.fvSmooth=function(){
  if(window.__fvSmoother!==undefined)return window.__fvSmoother;
  window.__fvSmoother=null;
  if(typeof gsap==='undefined'||typeof ScrollTrigger==='undefined'||typeof ScrollSmoother==='undefined'||!window.matchMedia)return null;
  if(!matchMedia('(hover: hover) and (pointer: fine)').matches||matchMedia('(prefers-reduced-motion: reduce)').matches)return null;
  gsap.registerPlugin(ScrollTrigger,ScrollSmoother);
  var b=document.body, SKIP=/^(SCRIPT|STYLE|LINK|TEMPLATE|NOSCRIPT|DIALOG|AUDIO)$/;
  function isFixed(el){ return el.nodeType===1&&getComputedStyle(el).position==='fixed'; }
  // Lớp cố định nằm lồng bên trong nội dung: đưa ra ngay dưới body
  var sels=[];
  (function walk(rules){ for(var i=0;i<rules.length;i++){ var r=rules[i];
    if(r.cssRules&&!r.selectorText){ walk(r.cssRules); continue; }
    if(r.style&&r.style.position==='fixed'&&r.selectorText) r.selectorText.split(',').forEach(function(s){ if(!/:(:|before|after)/.test(s)) sels.push(s.trim()); });
  } })([].concat.apply([],[].map.call(document.styleSheets,function(s){ try{ return [].slice.call(s.cssRules); }catch(e){ return []; } })));
  sels.forEach(function(s){ var list; try{ list=document.querySelectorAll(s); }catch(e){ return; }
    [].forEach.call(list,function(el){
      if(el.parentElement===b)return;
      for(var p=el.parentElement;p&&p!==b;p=p.parentElement) if(p.hasAttribute('data-fv-fixed')||isFixed(p))return; // đã nằm trong một lớp cố định
      el.setAttribute('data-fv-fixed',''); b.appendChild(el);
    });
  });
  var wrap=document.createElement('div'); wrap.id='smooth-wrapper';
  var content=document.createElement('div'); content.id='smooth-content';
  var bs=getComputedStyle(b);
  // Giữ cách body căn giữa nội dung (flex/grid) cho lớp bọc
  if(/flex|grid/.test(bs.display)) ['display','flexDirection','alignItems','justifyContent','justifyItems','placeItems','gap'].forEach(function(k){ content.style[k]=bs[k]; });
  [].slice.call(b.children).forEach(function(el){ if(SKIP.test(el.tagName)||isFixed(el)||el.hasAttribute('data-fv-fixed'))return; content.appendChild(el); });
  wrap.appendChild(content); b.insertBefore(wrap,b.firstChild);
  // Lớp cố định sinh ra về sau bên trong nội dung cũng đưa ra body
  new MutationObserver(function(ms){ ms.forEach(function(m){ [].forEach.call(m.addedNodes,function(n){ if(n.nodeType===1&&n.parentElement&&n.parentElement!==b&&isFixed(n)) b.appendChild(n); }); }); }).observe(content,{childList:true,subtree:true});
  var sm=ScrollSmoother.create({wrapper:wrap,content:content,smooth:1.1,effects:false,smoothTouch:false,normalizeScroll:false});
  window.__fvSmoother=sm;
  // Liên kết nội trang (#xac-nhan...) cuộn mượt tới đích
  document.addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('a[href^="#"]'); if(!a)return;
    var id=a.getAttribute('href').slice(1); var t=id&&document.getElementById(decodeURIComponent(id)); if(!t||!content.contains(t))return;
    e.preventDefault(); sm.scrollTo(t,true,'top 24px');
  });
  ScrollTrigger.refresh();
  if(document.fonts&&document.fonts.ready) document.fonts.ready.then(function(){ ScrollTrigger.refresh(); });
  return sm;
};
</script>`;

const MOTION_JS = `<script src="https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/gsap.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/ScrollTrigger.min.js"></script>
${SMOOTH_SRC}
${SMOOTH_JS}
<script>
(function(){
  if(typeof gsap==='undefined'||typeof ScrollTrigger==='undefined')return;
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  gsap.registerPlugin(ScrollTrigger);
  var root=document.documentElement;
  var $=function(s,c){ return gsap.utils.toArray((c||document).querySelectorAll(s)); };
  // Nhận các khối [data-anim] về cho GSAP trước khi runtime của thiệp kịp gắn IntersectionObserver
  $('[data-anim]').forEach(function(e){ var t=e.getAttribute('data-anim'); if(t==='wipe')return; e.setAttribute('data-gs',t); e.removeAttribute('data-anim'); });
  var CLEAR='transform,opacity,translate,filter,transition,visibility';
  var COVER='[data-cover],.intro,.cg,[data-open],dialog';
  function st(t,start){ return {trigger:t,start:start||'top 90%',once:true}; }
  function hidden(e){ var r=e.getBoundingClientRect(); return !r.width||!r.height; }
  var started=false;
  function run(){
    if(started)return; started=true;
    // Tạo lớp cuộn mượt trước, để mọi ScrollTrigger phía dưới đo theo nó
    window.fvSmooth();
    // 1. Khối nội dung: trồi lên từ nhòe, khối đứng cạnh nhau chạy so le
    var FROM={fadeInLeft:{x:-56,y:0},fadeInRight:{x:56,y:0},slideInLeft:{x:-56,y:0},slideInRight:{x:56,y:0},fadeInDown:{y:-36},slideInDown:{y:-36},zoomIn:{scale:.86,y:12},zoomOut:{scale:1.12,y:0},bounceIn:{scale:.7,y:0,ease:'back.out(1.8)'},flipInX:{rotationX:-70,y:0,transformPerspective:600},fadeIn:{y:14}};
    var seen=new Map();
    $('[data-gs]').forEach(function(e){
      if(e.closest(COVER)&&!root.classList.contains('is-open'))return;
      var p=e.parentElement, i=seen.get(p)||0; seen.set(p,i+1);
      e.style.transition='none';
      gsap.from(e,Object.assign({opacity:0,y:40,scale:.985,filter:'blur(8px)',duration:1.15,ease:'expo.out',delay:Math.min(i,5)*.11,clearProps:CLEAR,scrollTrigger:st(e)},FROM[e.getAttribute('data-gs')]||{}));
    });
    // 2. Ảnh lớn: hiện từ nhòe, ảnh trong khung cắt thì thu dần về khung và trôi nhẹ theo cuộn
    $('img').forEach(function(img){
      if(img.closest(COVER)||img.closest('[data-show],[data-fade],[data-autoslide],[data-gallery],.fall,[aria-hidden="true"]'))return;
      var r=img.getBoundingClientRect(); if(r.width<140||r.height<140)return;
      var cs=getComputedStyle(img); if(cs.animationName&&cs.animationName!=='none')return;
      var box=img.parentElement, ov=getComputedStyle(box).overflow==='hidden'||getComputedStyle(box).overflow==='clip';
      gsap.fromTo(img,{filter:'blur(10px) saturate(.6)',opacity:.4},{filter:'blur(0px) saturate(1)',opacity:1,duration:1.6,ease:'power2.out',clearProps:'filter,opacity',scrollTrigger:st(img,'top 96%')});
      if(ov&&r.height>=220){
        gsap.fromTo(img,{scale:1.16,yPercent:-4},{scale:1.08,yPercent:4,ease:'none',scrollTrigger:{trigger:box,start:'top bottom',end:'bottom top',scrub:.6}});
      }
    });
    // 3. Nét trang trí SVG (đường viền, cành lá) tự vẽ ra
    $('svg path, svg line, svg polyline, svg circle, svg ellipse').forEach(function(p){
      if(p.closest(COVER)||p.closest('defs,symbol,mask,clipPath,pattern,button,a'))return;
      var cs=getComputedStyle(p); if(cs.stroke==='none'||(cs.fill!=='none'&&cs.fill!=='transparent'&&cs.fill!=='rgba(0, 0, 0, 0)'))return;
      if(!p.getTotalLength||hidden(p))return;
      var L; try{ L=p.getTotalLength(); }catch(e){ return; } if(!L||L<40||L>5000)return;
      gsap.fromTo(p,{strokeDasharray:L,strokeDashoffset:L},{strokeDashoffset:0,duration:Math.min(2.4,.8+L/600),ease:'power2.inOut',scrollTrigger:st(p,'top 94%'),onComplete:function(){ p.style.strokeDasharray=''; p.style.strokeDashoffset=''; }});
    });
    // 4. Đếm ngược: số lật nhẹ mỗi lần đổi
    $('[data-cd]').forEach(function(el){
      var last=el.textContent;
      new MutationObserver(function(){ if(el.textContent===last)return; last=el.textContent; gsap.fromTo(el,{yPercent:-35,opacity:.2},{yPercent:0,opacity:1,duration:.45,ease:'back.out(2)'}); }).observe(el,{childList:true,characterData:true,subtree:true});
    });
    ScrollTrigger.refresh();
    if(document.fonts&&document.fonts.ready) document.fonts.ready.then(function(){ ScrollTrigger.refresh(); });
    window.addEventListener('load',function(){ ScrollTrigger.refresh(); });
    // Phần tử sát đáy trang có thể không chạm vạch kích hoạt: cuộn tới đáy thì chạy nốt
    window.addEventListener('scroll',function(){ if(innerHeight+scrollY<root.scrollHeight-4)return; ScrollTrigger.getAll().forEach(function(t){ if(t.vars.once&&t.animation&&t.trigger&&t.trigger.getBoundingClientRect().top<innerHeight) t.animation.play(); }); },{passive:true});
  }
  if(root.classList.contains('is-open')||!document.querySelector('[data-open]')) run();
  else new MutationObserver(function(m,o){ if(root.classList.contains('is-open')){ o.disconnect(); setTimeout(run,80); } }).observe(root,{attributes:true,attributeFilter:['class']});
})();
</script>`;

/** Thêm phông và chuyển động mới cho mẫu trong REFRESH_IDS; mẫu khác trả nguyên. */
export function withRefresh(html: string, theme: string): string {
  if (!REFRESH_IDS.has(theme)) return html;
  let out = swapFonts(html).replace('</head>', `${TYPE_CSS}\n</head>`);
  const rt = `<script>${RUNTIME_JS}</script>`;
  const at = out.indexOf(rt);
  // Chèn trước runtime để nhận [data-anim] trước; mẫu không dùng runtime chung thì chèn cuối trang
  out = at >= 0 ? out.slice(0, at) + MOTION_JS + out.slice(at) : out.replace('</body>', `${MOTION_JS}\n</body>`);
  return out;
}
