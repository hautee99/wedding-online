import type { WeddingConfig } from '../types';
import { buildView, giftBoxHtml, countdownHtml, documentHtml, HEART_PATH, img, mapHtml, photoQueue, rsvpHtml } from './shared';

/**
 * Mẫu Đỏ Đô Viết Tay, dựng lại 1:1 theo mẫu CineLove "thiep-cuoi-38" (đo ở khổ 375px, cao 4324px):
 * nền đỏ đô #752323, chữ viết tay trắng; ảnh cặp đôi với dấu 囍; thẻ trắng đầu vòm có rãnh vé hai bên
 * (lời mời, hai họ ảnh tròn, đếm ngược ô đen, ba ảnh, giờ tiệc, lịch có chữ năm mờ, địa điểm, bản đồ, hồi âm);
 * dải hình vẽ đồ cưới; ba chương ảnh trên nền trắng; ảnh kết với dải "Thank You !".
 * Font: Lobster giữ đúng bản gốc; Faugllin Balseyn → Great Vibes, Scarlet Bradley → Prata, Right Here → Ms Madi,
 * Carlytte → Corinthia, Sacramento → Ephesis (có dấu tiếng Việt), Signora → Moon Dance, Mentawai → Dancing Script.
 * Hình vẽ đồ cưới, dấu 囍 vẽ bằng SVG; không dùng ảnh của CineLove.
 */
export const DO_DO_VIET_TAY_ID = 'do-do-viet-tay';

const FONTS =
  'family=Great+Vibes&family=Prata&family=Ms+Madi&family=Corinthia:wght@700&family=Ephesis&family=Moon+Dance&family=Dancing+Script:wght@500&family=Lobster&family=Noto+Serif+SC:wght@700';

const CSS = `
:root{--wine:#752323;--red:#a90000;--ink:#050000;--card:#fffffa;--gv:'Great Vibes',cursive;--pr:'Prata',serif;--rh:'Ms Madi',cursive;--co:'Corinthia',cursive;--ep:'Ephesis',cursive;--md:'Moon Dance',cursive;--ds:'Dancing Script',cursive;--lob:'Lobster',cursive}
body{background:#5d1b1b;font-family:var(--pr);color:var(--ink)}
.page{background:var(--wine);overflow:hidden}
.c{text-align:center}
.hero{position:relative;height:500px;color:#fff}
.std{position:absolute;top:11px;left:13px;font-family:var(--gv);font-size:27px;line-height:46px}
.std-d{position:absolute;top:47px;left:13px;font-family:var(--ds);font-size:15px}
.hn{position:absolute;top:75px;left:0;right:0;text-align:center;font-family:var(--gv);font-weight:700;font-size:28.5px;line-height:48px}
.hero-ph{position:absolute;z-index:1;top:128px;left:52px;width:295px;height:347px;-webkit-mask-image:radial-gradient(75% 70% at 50% 52%,#000 62%,transparent 100%);mask-image:radial-gradient(75% 70% at 50% 52%,#000 62%,transparent 100%)}
.hero-ph img{width:100%;height:100%;object-fit:cover}
.hy{position:absolute;display:grid;place-items:center;border:3px solid #c4161c;border-radius:10px;color:#c4161c;font-family:'Noto Serif SC',serif;font-weight:700;line-height:1;background:rgba(255,255,255,.06)}
.hy::after{content:"";position:absolute;inset:4px;border:1px solid #c4161c;border-radius:6px;opacity:.8}

/* Thẻ trắng đầu vòm, rãnh vé */
.card{position:relative;margin:12px 22px 0;background:var(--card);color:var(--ink);border-radius:50% 50% 0 0 / 64px 64px 0 0;padding-top:26px}
.card .notch{position:relative;height:0;border-top:2px solid var(--wine);margin:0 -22px}
.card .notch::before,.card .notch::after{content:"";position:absolute;top:-17px;width:32px;height:32px;border-radius:50%;background:var(--wine)}
.card .notch::before{left:-16px}.card .notch::after{right:-16px}
.wi{font-family:var(--rh);font-weight:700;font-size:27px;line-height:39px}
.fam{display:grid;grid-template-columns:1fr 1fr;margin:16px 14px 0;font-size:9px;line-height:10px}
.fam b{display:block;font-size:10.5px;margin-bottom:4px}
.duo{display:grid;grid-template-columns:1fr 1fr;justify-items:center;margin-top:14px}
.duo span{display:block;width:129px;height:128px;border-radius:50%;overflow:hidden;border:3px solid var(--wine);box-shadow:0 6px 12px -6px rgba(0,0,0,.5)}
.duo img{width:100%;height:100%;object-fit:cover}
.dnames{position:relative;display:grid;grid-template-columns:1fr 1fr;margin-top:16px;font-family:var(--gv);font-size:17.25px;color:var(--wine);line-height:29px}
.dnames i{position:absolute;left:50%;top:0;margin-left:-8px;font-style:normal;font-size:22px;color:var(--red)}
.cd{display:flex;justify-content:center;gap:17px;margin:18px 0 26px}
.cd-cell{display:grid;width:40px;height:53px;align-content:center;border-radius:4px;background:#000;color:#fff;font-family:Arial,sans-serif;font-size:12px;line-height:20px}
.cd-cell b{font-weight:400}
.tk{font-family:var(--gv);font-weight:700;font-size:27px;line-height:46px;margin-top:14px}
.three{position:relative;height:200px;margin-top:4px}
.three span{position:absolute;overflow:hidden;box-shadow:0 8px 14px -8px rgba(0,0,0,.5)}
.three img{width:100%;height:100%;object-fit:cover}
.tline{font-size:12px;text-transform:uppercase;margin-top:14px}
.at{font-size:13.5px;margin-top:12px}
.trow{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;margin:8px 44px 0;font-size:15px}
.trow .mid{border-left:1px solid #000;border-right:1px solid #000;padding:2px 22px;line-height:22px}
.trow .mid b{display:block;font-family:var(--lob);font-weight:400;font-size:18px;font-style:italic}
.calc{position:relative;margin:24px 28px 30px;border:1px solid #888;border-radius:4px;overflow:hidden;font-family:Arial,sans-serif;background:#fff}
.cal-top{background:var(--wine);color:#fff;font-size:29px;line-height:35px;padding:6px 0 4px 32px;border-bottom:8px solid #fff}
.cal-g{position:relative;display:grid;grid-template-columns:repeat(7,1fr);text-align:center;font-size:10.5px;padding:0 3px 14px}
.cal-g span{position:relative;z-index:1;line-height:27px}
.cal-g .big{position:absolute;left:0;right:0;top:44px;z-index:0;font-size:100px;line-height:100px;color:rgba(115,35,35,.18);letter-spacing:-2px}
.cal-g .day{color:#fff}
.cal-g .day svg{position:absolute;left:50%;top:-1px;width:35px;height:29px;margin-left:-17px;z-index:-1;color:#e0262e}
.place{font-family:var(--gv);font-weight:700;font-size:27px;line-height:46px;margin-top:20px}
.place svg{width:33px;height:30px;vertical-align:-4px;margin-left:6px}
.ven{font-family:var(--lob);font-size:13.5px;line-height:17px;margin-top:4px;padding:0 30px}
.map{margin:18px 46px 34px;height:188px;overflow:hidden}
.map iframe{width:100%;height:100%;border:0;display:block}
.xn{font-family:var(--co);font-weight:700;font-size:44px;line-height:39px;margin-top:20px}
.rsvp-box{margin:14px 13px 18px;background:#fffffa;border:1px solid #e0e0e0;border-radius:5px;box-shadow:0 2px 10px rgba(0,0,0,.1);padding:16px 25px 14px;font-family:Arial,sans-serif}
.rsvp{gap:8px;color:#333}
.rsvp h3{font-size:15.25px;font-weight:700}
.rsvp label,.rsvp fieldset{font-size:11.25px}
.rsvp input[type=text],.rsvp select,.rsvp textarea{padding:7px 10px;font-size:12px;border-color:#e0e0e0;border-radius:4px}
.rsvp button[type=submit]{background:#c40000;color:#fff;border-radius:4px;font-size:11.25px;font-weight:400;padding:7px}

.props{position:relative;height:200px;margin-top:20px}
.props svg{position:absolute}
.quote1{position:relative;margin:4px 21px 0;color:#fff;font-family:var(--ep);font-size:23px;line-height:33px;text-align:center}
.panel{background:#fff;margin:14px 21px 0;padding:18px 0 22px;position:relative}
.ch1{display:grid;grid-template-columns:123px 1fr;align-items:center}
.ch1 .nm{font-family:var(--gv);font-weight:700;font-size:44px;overflow-wrap:anywhere;line-height:60px;color:var(--wine);text-align:center}
.ch1 .nm i{display:block;font-family:var(--rh);font-style:normal;font-size:36px;line-height:43px}
.ch1 .ph{width:199px;height:286px;box-shadow:-12px 14px 24px -10px rgba(0,0,0,.45)}
.ch1 img,.ch2 img,.ch3 img{width:100%;height:100%;object-fit:cover;display:block}
.q2{font-family:var(--ep);font-size:20.25px;line-height:26.3px;color:var(--wine);padding:0 4px}
.ch2{display:grid;grid-template-columns:155px 153px;justify-content:space-between;gap:8px;padding:12px 6px 0}
.ch2 .w{grid-column:1/-1;height:210px}
.ch2 .s{height:100px}
.chap{font-family:var(--rh);font-weight:700;font-size:36px;line-height:47px;color:var(--wine);text-align:right;padding-right:22px}
.q3{font-family:var(--md);font-weight:700;font-size:13px;line-height:16px;color:var(--wine);text-align:center;margin-top:8px}
.ch3{display:grid;grid-template-columns:1fr 1fr;gap:12px;padding:14px 6px 0}
.ch3 span{height:224px}
.end{position:relative;height:534px;margin-top:36px}
.end img{width:100%;height:100%;object-fit:cover}
.band{position:absolute;left:0;right:0;top:263px;background:rgba(60,12,12,.6);color:#fffffa;font-family:var(--rh);font-weight:700;font-size:36px;letter-spacing:5px;line-height:81px;text-align:center}
.end.plain{height:160px;background:var(--wine)}
.end.plain .band{top:40px}
`;

const HEART = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${HEART_PATH}" fill="currentColor"/></svg>`;
const hy = (size: number, style: string) =>
  `<span class="hy" style="width:${size}px;height:${size}px;font-size:${Math.round(size * 0.62)}px;${style}" aria-hidden="true">囍</span>`;
const PIN = `<svg viewBox="0 0 33 30" aria-hidden="true"><path d="M3 24l10-4 8 4 9-4v-2l-9 4-8-4-10 4z" fill="#9bbf6a"/><path d="M3 24l10-4v4l-10 4zM21 24l9-4v4l-9 4z" fill="#79a04a"/><path d="M17 3a6 6 0 0 0-6 6c0 4.5 6 11 6 11s6-6.5 6-11a6 6 0 0 0-6-6z" fill="#e2452e"/><circle cx="17" cy="9" r="2.4" fill="#fff"/></svg>`;

/** Hình vẽ đồ cưới: váy, bao lì xì, hộp nhẫn, giày, bó hoa. */
const PROPS = `
<svg viewBox="0 0 163 163" style="top:20px;left:100px;width:163px;height:163px" aria-hidden="true">
  <path d="M81 8c-6 0-10 4-10 8 0 4 4 7 10 7s10-3 10-7c0-4-4-8-10-8z" fill="#fff" opacity=".9"/>
  <path d="M60 20c10 6 32 6 42 0l-6 30c-4 4-26 4-30 0z" fill="#f7f3ef" stroke="#d9cfc5"/>
  <path d="M66 50c-10 30-34 64-50 100 20 10 110 10 130 0-16-36-40-70-50-100-8 5-22 5-30 0z" fill="#fbf8f5" stroke="#d9cfc5"/>
  <path d="M70 60c-4 30-14 60-24 88M92 60c4 30 14 60 24 88M81 58v94" stroke="#e7ded5" fill="none"/>
  <path d="M40 18c18-12 66-12 84 0 8 30-10 60-42 60S32 48 40 18z" fill="#fff" opacity=".35"/>
</svg>
<svg viewBox="0 0 54 54" style="top:0;left:29px;width:54px;height:54px" aria-hidden="true"><rect x="6" y="10" width="22" height="30" rx="2" fill="#e23b2e" transform="rotate(-12 17 25)"/><rect x="22" y="12" width="22" height="30" rx="2" fill="#d22a22" transform="rotate(8 33 27)"/><circle cx="33" cy="24" r="5" fill="#f4c04f"/><circle cx="16" cy="22" r="4" fill="#f4c04f"/></svg>
<svg viewBox="0 0 39 39" style="top:7px;left:298px;width:39px;height:39px" aria-hidden="true"><rect x="6" y="18" width="27" height="16" rx="3" fill="#f2a7a7"/><path d="M6 18q13-14 27 0" fill="#f6c4c4"/><circle cx="19.5" cy="14" r="5" fill="none" stroke="#f4c04f" stroke-width="2"/><path d="M17 9l2.5-3 2.5 3z" fill="#bfe3f2"/></svg>
<svg viewBox="0 0 42 42" style="top:136px;left:46px;width:42px;height:42px" aria-hidden="true"><path d="M6 30c6-2 14-10 18-16 2 6 4 12 10 14l2 6H8z" fill="#f5d6c9"/><path d="M24 14l-2 24" stroke="#e8bfb0" stroke-width="2.5"/><path d="M6 30l2 6h28" fill="none" stroke="#d9a998"/></svg>
<svg viewBox="0 0 60 64" style="top:120px;left:276px;width:60px;height:64px" aria-hidden="true"><path d="M28 40l-6 22M32 40l2 22M30 40l-1 22" stroke="#7aa15a" stroke-width="2"/><path d="M18 34l12 10 12-10" fill="#8fb36d"/>${[[22, 18, '#f6a7b8'], [36, 16, '#f48fa6'], [29, 8, '#f9c3cf'], [16, 28, '#f9c3cf'], [42, 28, '#f6a7b8'], [29, 24, '#f27d98']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="8" fill="${c}"/><circle cx="${x}" cy="${y}" r="3" fill="#fff" opacity=".5"/>`).join('')}</svg>`;

export function renderDoDoVietTayHtml(config: WeddingConfig, guestName = 'Quý Khách'): string {
  const v = buildView(config, guestName);
  const q = photoQueue(v, [v.photos.hero, v.photos.groom, v.photos.bride]);
  const hero = v.photos.hero || q.next();
  const groomP = v.photos.groom || q.next();
  const brideP = v.photos.bride || q.next();
  const three = q.take(3);
  const ch1 = q.next();
  const ch2 = q.take(3);
  const ch3 = q.take(2);
  const endP = q.next();
  const g = v.groom;
  const b = v.bride;
  const alt = `Ảnh cưới ${g.name} và ${b.name}`;
  const parents = (p: typeof g) => `${p.father ? `Ông ${p.father}<br/>` : ''}${p.mother ? `Bà ${p.mother}` : ''}`;
  const hasFamily = !!(g.father || g.mother || b.father || b.mother);

  let cal = '';
  if (v.hasDate) {
    const lead = (new Date(v.year, v.monthIndex, 1).getDay() + 6) % 7;
    const days = new Date(v.year, v.monthIndex + 1, 0).getDate();
    const cells = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((h) => `<span aria-hidden="true">${h}</span>`);
    for (let i = 0; i < lead; i++) cells.push('<span aria-hidden="true"></span>');
    for (let n = 1; n <= days; n++) cells.push(n === v.dayNum ? `<span class="day" aria-label="Ngày cưới ${n}">${HEART}${n}</span>` : `<span>${n}</span>`);
    cal = `<div class="calc" data-anim="fadeInUp"><p class="cal-top">${Number(v.month)}.${v.yearStr}</p><div class="cal-g" role="group" aria-label="Lịch tháng ${Number(v.month)} năm ${v.yearStr}"><span class="big" aria-hidden="true">${v.yearStr}</span>${cells.join('')}</div></div>`;
  }

  const body = `
<div class="page">
  <section class="hero" data-after-open>
    <p class="std" data-anim="fadeInLeft">Save The Date</p>
    ${v.hasDate ? `<p class="std-d" data-anim="fadeInLeft">${v.day}.${v.month}.${v.yearStr}</p>` : ''}
    <h1 class="hn" data-anim="fadeInDown">${g.name} - ${b.name}</h1>
    ${hero ? `<div class="hero-ph" data-anim="zoomIn">${img(hero, alt, '', true)}</div>` : ''}
    ${hy(112, 'position:absolute;top:118px;left:214px;transform:rotate(8deg);z-index:0')}
  </section>

  <article class="card">
    <h2 class="wi c" data-anim="fadeInUp">Wedding Invitation</h2>
    ${hasFamily ? `<div class="fam c"><div data-anim="fadeInLeft"><b>Nhà trai</b>${parents(g)}</div><div data-anim="fadeInRight"><b>Nhà gái</b>${parents(b)}</div></div>` : ''}
    ${groomP || brideP ? `<div class="duo"><span data-anim="zoomIn">${groomP ? img(groomP, `Chú rể ${g.name}`) : ''}</span><span data-anim="zoomIn">${brideP ? img(brideP, `Cô dâu ${b.name}`) : ''}</span></div>` : ''}
    <p class="dnames c" data-anim="fadeInUp"><span>${g.fullName}</span><i aria-hidden="true">&amp;</i><span>${b.fullName}</span></p>
    ${countdownHtml(v)}
    <div class="notch"></div>
    <p class="tk c" data-anim="fadeInUp">Trân Trọng Kính Mời</p>
    ${three.length ? `<div class="three">${three
      .map((p, i) => {
        const pos = ['top:14px;left:6px;width:94px;height:137px', 'top:0;left:111px;width:109px;height:170px', 'top:14px;left:230px;width:96px;height:137px'][i];
        return `<span style="${pos}" data-anim="${['fadeInLeft', 'fadeInUp', 'fadeInRight'][i]}">${img(p, alt)}</span>`;
      })
      .join('')}</div>` : ''}
    <p class="tline c" data-anim="fadeInUp">Tham dự tiệc mừng lễ thành hôn</p>
    ${v.hasDate ? `<p class="at c" data-anim="fadeInUp">Vào lúc</p>
    <div class="trow c" data-anim="zoomIn"><span>${v.time}</span><span class="mid">${v.weekday}<b>${v.day}</b>Tháng ${Number(v.month)}</span><span>${v.yearStr}</span></div>` : ''}
    ${cal}
    ${v.venue || v.address || v.mapEmbed ? `<div class="notch"></div>
    <p class="place c" data-anim="fadeInUp">Địa Điểm Tổ Chức${PIN}</p>
    <p class="ven c" data-anim="fadeInUp">${[v.venue, v.address].filter(Boolean).join(',<br/>')}</p>
    ${mapHtml(v)}` : ''}
    <div class="notch"></div>
    <p class="xn c" data-anim="fadeInUp">Xác nhận tham dự</p>
    <div class="c" style="margin-top:10px" data-anim="zoomIn">${hy(85, 'position:relative;display:inline-grid')}</div>
    <div class="rsvp-box" data-anim="fadeInUp">${rsvpHtml(v)}</div>
  ${giftBoxHtml(v)}
  </article>

  <div class="props" data-anim="fadeIn">${PROPS}</div>
  <p class="quote1" data-anim="fadeInUp">Hạnh phúc lớn nhất chính là có thể đặt tay mình vào tay em.</p>

  ${ch1 ? `<div class="panel" data-anim="fadeInUp"><div class="ch1"><p class="nm" data-anim="fadeInLeft">${g.name}<i>&amp;</i>${b.name}</p><span class="ph" data-anim="fadeInRight">${img(ch1, alt)}</span></div></div>` : ''}
  ${ch2.length ? `<div class="panel" data-anim="fadeInUp"><p class="q2 c">${v.quote || 'Em không phải là điểm cuối của tình yêu, mà là động lực nguyên sơ của nó. Vì em, anh đã yêu thế giới này.'}</p>
    <div class="ch2">${ch2.map((p, i) => `<span class="${i < 2 ? 's' : 'w'}" data-anim="${i < 2 ? 'zoomIn' : 'fadeInUp'}">${img(p, alt)}</span>`).join('')}</div></div>` : ''}
  ${ch3.length ? `<div class="panel" data-anim="fadeInUp"><p class="chap">Chapter Three</p><p class="q3">" Giữa thế gian huyên náo, em là điều duy nhất đáng giá ."</p>
    <div class="ch3">${ch3.map((p, i) => `<span data-anim="${i ? 'fadeInRight' : 'fadeInLeft'}">${img(p, alt)}</span>`).join('')}</div></div>` : ''}

  <footer class="end${endP ? '' : ' plain'}">${endP ? img(endP, alt) : ''}<p class="band" data-anim="fadeIn">Thank You !</p></footer>
</div>`;

  return documentHtml({ title: `${g.name} &amp; ${b.name} - Thiệp cưới`, fonts: FONTS, css: CSS, body, theme: DO_DO_VIET_TAY_ID, noCover: true });
}
