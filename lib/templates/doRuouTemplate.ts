import type { WeddingConfig } from '../types';
import { buildView, coverGateHtml, calendarHtml, countdownHtml, documentHtml, giftsHtml, img, photoQueue, rsvpHtml } from './shared';

/**
 * Mẫu Đỏ Rượu (dựng lại theo bố cục "Thiệp Cưới 18 Pre" của ZenLove): ảnh cưới với ô thông tin
 * đỏ rượu ở góc, chữ "WEDDING" giãn rộng, Nhà Trai | Nhà Gái, tên viết tay, "Thư Mời", hai thẻ tiệc,
 * lịch tháng đánh dấu tim, lưới 4 ảnh trên dải đỏ có câu thơ, "WITH YOU", ảnh lớn có đếm ngược dọc
 * và chữ "LOVE" dọc. Quicksand giữ đúng font gốc; Scarlet Bradley, Aquarelle, Chillatos, HoaTay1,
 * BucThu, Belinda Avenue thay bằng Prata, Dancing Script, Birthstone, Ephesis, Imperial Script.
 * Hiệu ứng slideInUp/Left/Right, zoomIn 1.5s.
 */
export const DO_RUOU_ID = 'do-ruou';

const FONTS =
  'family=Quicksand:wght@400;500;600&family=Prata&family=Dancing+Script:wght@500;600&family=Birthstone&family=Ephesis&family=Imperial+Script';

const CSS = `
:root{--wine:#6a1a22;--wine-d:#4e1118;--ink:#262020;--muted:#6c6262;--rose:#d0545f;
  --q:'Quicksand',sans-serif;--caps:'Prata',serif;--brush:'Dancing Script',cursive;--bs:'Birthstone',cursive;--eph:'Ephesis',cursive;--imp:'Imperial Script',cursive}
body{background:#eee6e4;color:var(--ink);font-family:var(--q);font-size:13.5px;line-height:1.6}
.page{background:#fff}
.sec{padding:34px 20px;text-align:center;position:relative}

.hero{position:relative;background:var(--wine);padding-top:24px}
.hero > img{width:76%;aspect-ratio:3/4.3;object-fit:cover;display:block}
.hero-box{position:absolute;right:0;top:24px;width:24%;min-width:104px;background:var(--wine);color:#fff;font-family:var(--caps);font-size:11px;letter-spacing:.04em;line-height:1.5;padding:12px 6px;text-align:center}
.hero-box b{display:block;font-weight:400;font-size:12px}
.hero-box hr{border:0;border-top:1px solid rgba(255,255,255,.35);margin:8px 4px}
.hero .script{position:absolute;left:12px;top:-2px;font-family:var(--eph);color:#f0d8d8;font-size:22px}

.wedding{font-family:var(--caps);font-size:46px;letter-spacing:.32em;color:var(--wine);margin-right:-.32em;line-height:1}
.fam{display:grid;grid-template-columns:1fr 1px 1fr;gap:12px;margin-top:18px}
.fam hr{border:0;background:var(--wine)}
.fam h3{font-family:var(--q);font-weight:600;font-size:18px;color:var(--ink)}
.fam p{font-size:12px}
.names{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;margin-top:10px;font-family:var(--bs);font-size:30px;color:var(--wine)}
.names i{font-style:normal;font-family:var(--imp);font-size:24px;color:var(--ink)}
.thu{font-family:var(--brush);font-size:30px;color:var(--wine);margin-top:18px}
.thu + p{font-size:12px;letter-spacing:.04em;text-transform:uppercase}

.cards{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:18px}
.card{border:1px solid #ead7d7;text-align:left;font-size:12px}
.card h4{background:var(--wine);color:#fff;font-family:var(--caps);font-weight:400;font-size:13px;padding:6px 8px;text-align:center}
.card div{padding:10px}
.card b{display:block;font-size:15px;color:var(--wine)}
.card a{display:inline-block;margin-top:8px;background:var(--wine);color:#fff;padding:4px 10px;text-decoration:none;font-size:11px}

.month{font-family:var(--caps);font-size:24px;color:var(--wine);text-align:left;border-bottom:2px solid var(--wine);padding-bottom:6px;margin-bottom:12px}
.cal-d{color:var(--wine)}
.cal-d.is-day i{color:var(--rose)}

.grid4{background:var(--wine);padding:18px 14px 22px}
.grid4 .quote{font-family:var(--eph);font-size:22px;color:#f3dede;line-height:1.3;margin-bottom:12px;text-align:center}
.grid4 .g{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.grid4 img{width:100%;aspect-ratio:3/4;object-fit:cover;border:3px solid #fff}
.tri{display:grid;grid-template-columns:44% 1fr;grid-template-rows:auto auto;gap:12px;padding:10px 20px 30px}
.tri .t1{grid-row:span 2}
.tri img{width:100%;height:100%;object-fit:cover;border:3px solid #fff;box-shadow:0 12px 22px -14px rgba(0,0,0,.5)}
.tri .t1 img{aspect-ratio:164/397}
.tri .t2 img,.tri .t3 img{aspect-ratio:171/229}
.wide{margin-top:16px}
.wide img{width:100%;aspect-ratio:349/232;object-fit:cover}
.lovebox{position:relative;background:var(--wine);color:#fff;overflow:hidden}
.lovebox .lv-l,.lovebox .lv-r{position:absolute;top:50%;font-family:var(--caps);font-size:30px;letter-spacing:.3em;writing-mode:vertical-rl;transform:translateY(-50%);opacity:.9}
.lovebox .lv-l{left:6px;transform:translateY(-50%) rotate(180deg)}.lovebox .lv-r{right:6px}
.lovebox .frame{width:78%;margin:0 auto;border:6px solid #fff}
.lovebox .frame img{width:100%;aspect-ratio:296/338;object-fit:cover}
.lovebox .sub{margin-top:12px;font-size:13px}
.with{font-family:var(--caps);font-size:28px;letter-spacing:.12em;color:var(--wine)}
.with + p{max-width:30ch;margin:8px auto 0;color:var(--muted)}

.big{position:relative}
.big img{width:100%;aspect-ratio:3/4;object-fit:cover}
.big .cd{position:absolute;right:10px;top:50%;transform:translateY(-50%);display:grid;gap:8px}
.cd-cell{background:rgba(106,26,34,.92);color:#fff;border-radius:6px;width:54px;padding:6px 0;display:grid;text-align:center;line-height:1.25}
.cd-cell b{font-size:16px;font-weight:600}
.cd-cell span{font-size:10px}
.lovev{position:absolute;left:6px;bottom:20px;writing-mode:vertical-rl;transform:rotate(180deg);font-family:var(--caps);font-size:34px;letter-spacing:.2em;color:#fff;text-shadow:0 2px 10px rgba(0,0,0,.4)}

.rsvp{border:1px solid #ecdcdc;border-radius:10px;padding:20px}
.rsvp button[type=submit]{background:var(--wine);color:#fff}
.rsvp input[type=radio]{accent-color:var(--wine)}
.gift-h{font-family:var(--imp);font-size:30px;color:var(--wine)}
.gift-card{border:1px solid #ecdcdc;border-radius:10px;padding:16px;margin-top:12px}
.gift-qr{width:120px;height:120px;margin:8px auto}
.thanks{font-family:var(--brush);font-size:40px;color:var(--wine);padding:20px 0 80px}
`;

export function renderDoRuouHtml(config: WeddingConfig, guestName = 'Quý Khách'): string {
  const v = buildView(config, guestName);
  const q = photoQueue(v, [v.photos.hero, v.photos.walk]);
  const heroPhoto = v.photos.hero || q.next();
  const tri = q.take(3);
  const g = v.groom;
  const b = v.bride;
  const grid = q.take(4);
  const wides = q.take(2);
  const bigPhoto = v.photos.walk || q.next();
  const lovePhoto = q.next();
  const fam = (title: string, p: typeof g, dir: string) =>
    `<div data-anim="${dir}"><h3>${title}</h3>${p.father ? `<p>Ông : ${p.father}</p>` : ''}${p.mother ? `<p>Bà : ${p.mother}</p>` : ''}</div>`;
  const card = (title: string, dir: string) =>
    `<div class="card" data-anim="${dir}"><h4>${title}</h4><div>${v.hasDate ? `${v.time} - ${v.weekday}<b>${v.day} . ${v.month} . ${v.yearStr}</b>${v.lunar ? `<small>${v.lunar}</small>` : ''}` : ''}${v.venue ? `<p style="margin-top:6px">${v.venue}</p>` : ''}${v.mapUrl ? `<a href="${v.mapUrl}" target="_blank" rel="noopener">Chỉ đường</a>` : ''}</div></div>`;

  const body = `
<div class="page">
  <header class="hero">
    <span class="script" aria-hidden="true">Hôn nhân là chuyện cả đời</span>
    ${img(heroPhoto, `Ảnh cưới ${g.name} và ${b.name}`, '', true)}
    ${v.hasDate ? `<div class="hero-box" data-anim="slideInRight"><b>THƯ MỜI TIỆC CƯỚI</b>${v.weekday} - ${v.time}<br/>${v.day} . ${v.month} . ${v.yearStr}<hr/><b>LỄ THÀNH HÔN</b>${v.weekday} - ${v.time}<br/>${v.day} . ${v.month} . ${v.yearStr}</div>` : ''}
  </header>
  <main>
    <section class="sec">
      <h1 class="wedding" data-anim="zoomIn">WEDDING</h1>
      <div class="fam">${fam('Nhà Trai', g, 'slideInLeft')}<hr/>${fam('Nhà Gái', b, 'slideInRight')}</div>
      <p class="names" data-anim="slideInUp"><span>${g.name}</span><i>&amp;</i><span>${b.name}</span></p>
      <p class="thu" data-anim="slideInUp">Thư Mời</p>
      <p>Tham dự lễ thành hôn của chúng mình</p>
      <p style="margin-top:6px">Kính mời <b>${v.guest}</b></p>
      ${v.hasDate || v.venue ? `<div class="cards">${card('Tiệc Cưới Nhà Trai', 'slideInLeft')}${card('Tiệc Cưới Nhà Gái', 'slideInRight')}</div>` : ''}
    </section>

    ${v.hasDate ? `<section class="sec" style="padding-top:0"><p class="month" data-anim="slideInLeft">Tháng ${v.month}</p>${calendarHtml(v)}</section>` : ''}

    ${tri.length === 3 ? `<section class="tri"><span class="t1" data-anim="slideInLeft">${img(tri[0], `Ảnh cưới ${g.name} và ${b.name}`)}</span><span class="t2" data-anim="slideInRight">${img(tri[1], `Ảnh cưới ${g.name} và ${b.name}`)}</span><span class="t3" data-anim="slideInRight">${img(tri[2], `Ảnh cưới ${g.name} và ${b.name}`)}</span></section>` : ''}
    ${grid.length >= 4 ? `<section class="grid4">
      <p class="quote" data-anim="slideInUp">Hôn nhân là chuyện cả đời,<br/>Yêu người vừa ý, cưới người mình thương</p>
      <div class="g">${grid.map((s, i) => `<div data-anim="${i % 2 ? 'slideInRight' : 'slideInLeft'}">${img(s, `Ảnh cưới ${i + 1}`)}</div>`).join('')}</div>
    </section>` : ''}

    <section class="sec">
      <p class="with" data-anim="zoomIn">WITH YOU</p>
      <p data-anim="slideInUp">${v.quote || 'Every moment of each day, loving and missing you dominates every inch of my brain.'}</p>
      ${wides.map((s, i) => `<div class="wide" data-anim="${i ? 'slideInRight' : 'slideInLeft'}">${img(s, `Ảnh cưới ${g.name} và ${b.name}`)}</div>`).join('')}
    </section>

    ${bigPhoto ? `<div class="big">${img(bigPhoto, `Ảnh cưới ${g.name} và ${b.name}`)}${countdownHtml(v)}<span class="lovev" aria-hidden="true">LOVE</span></div>` : v.iso ? `<section class="sec">${countdownHtml(v)}</section>` : ''}

    ${lovePhoto ? `<section class="sec lovebox"><span class="lv-l" aria-hidden="true">LOVE</span><span class="lv-r" aria-hidden="true">LOVE</span><div class="frame" data-anim="zoomIn">${img(lovePhoto, `Ảnh cưới ${g.name} và ${b.name}`)}</div><p class="sub" data-anim="slideInUp">Em khiến anh muốn trở thành phiên bản tốt nhất của chính mình</p></section>` : ''}
    <section class="sec">${rsvpHtml(v)}</section>
    ${v.gifts.length ? `<section class="sec" style="padding-top:0"><p class="gift-h" data-anim="slideInUp">Hộp quà yêu thương</p>${giftsHtml(v)}</section>` : ''}
    <p class="sec thanks" data-anim="zoomIn">Thank you</p>
  </main>
</div>`;

  return documentHtml({ title: `${g.name} &amp; ${b.name} - Thiệp cưới`, fonts: FONTS, css: CSS, body, theme: DO_RUOU_ID, cover: coverGateHtml(v, { color: '#6a1a22', script: "'Imperial Script',cursive", size: 34 }) });
}
