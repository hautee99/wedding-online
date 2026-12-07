import type { WeddingConfig } from '../types';
import { brush, buildView, calendarHtml, countdownHtml, documentHtml, giftsHtml, heartSvg, heartUrl, img, mapHtml, pickPhotos, roseSprig, rsvpHtml, scheduleHtml, scribble, sketchBox, svgUrl } from './shared';

const ROSE = roseSprig('#7a1626', 'rgba(165,29,49,.28)', '#6f8559');
/** Băng dính giấy mờ, hai đầu xé răng cưa. */
const TAPE = svgUrl(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 90 26' preserveAspectRatio='none'><path d='M3 3L6 1L9 3L12 1L86 2L88 6L86 9L89 13L86 17L88 21L86 24L10 25L7 23L4 25L2 21L4 17L1 13L4 9L1 5Z' fill='#e8c8c8' fill-opacity='.78'/><path d='M8 8H82M8 18H82' stroke='#fff' stroke-opacity='.35' stroke-width='1'/></svg>`);

/**
 * Mẫu Hoa Hồng Đỏ: bìa ảnh tràn màn hình với "Save The Date" và tên viết tay,
 * lịch tim đỏ, thẻ ảnh bo góc cô dâu chú rể, mảnh giấy "Our love story",
 * đếm ngược trên ảnh nền và lịch trình chữ serif lớn. Nền trắng, đỏ rượu vang.
 * Bố cục lấy cảm hứng từ mẫu thiệp hoa hồng đỏ phổ biến; ảnh, hình vẽ và chữ là của dự án.
 */
export const HOA_HONG_DO_ID = 'hoa-hong-do';

const FONTS =
  'family=Great+Vibes&family=Bodoni+Moda:ital,wght@0,400;0,500;1,400&family=Be+Vietnam+Pro:wght@300;400;500;600';

const CSS = () => `
:root{--bg:#ffffff;--ink:#1f1a1a;--muted:#6f6464;--wine:#7a1626;--red:#a51d31;--blush:#f7ecec;--paper:#ece5da;
  --script:'Great Vibes',cursive;--display:'Bodoni Moda',serif;--sans:'Be Vietnam Pro',sans-serif}
body{background:#f1e6e6;color:var(--ink);font-family:var(--sans);font-size:15px;line-height:1.7}
.page{background:var(--bg)}
.sec{padding:52px 22px;text-align:center;position:relative}
.script{font-family:var(--script);font-weight:400}
.disp{font-family:var(--display);font-weight:400}

/* Bìa */
.cover{position:relative;min-height:100svh;display:flex;flex-direction:column;justify-content:space-between;overflow:hidden;color:var(--ink)}
.cover-photo{position:absolute;inset:0}
.cover-photo img{width:100%;height:100%;object-fit:cover;object-position:center 30%}
.cover-photo::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(255,255,255,.75) 0,rgba(255,255,255,0) 22%,rgba(255,255,255,0) 52%,rgba(255,255,255,.85) 78%,#fff 100%)}
.cover-top{position:relative;padding:22px 20px 0;font-family:var(--script);font-size:46px;line-height:1}
.cover-bottom{position:relative;padding:0 24px 34px}
.cover-names{font-family:var(--script);font-size:52px;line-height:1.05;color:var(--ink)}
.cover-names .amp{display:block;font-size:40px;padding-left:34%}
.cover-names .b{display:block;padding-left:20%}
.cover-guest{margin-top:16px;font-size:13px;letter-spacing:.06em;color:var(--muted)}
.cover-guest b{color:var(--wine);font-weight:600}
.open{margin-top:18px;display:inline-flex;align-items:center;gap:8px;padding:13px 32px;min-height:48px;border:0;background:${brush('#7a1626')} center/100% 100% no-repeat;color:#fff;font-weight:500;letter-spacing:.04em;rotate:-1.5deg}
.open .hd-heart{width:18px;height:18px}
.is-open .open{opacity:0;pointer-events:none;transition:opacity .4s}
@media (prefers-reduced-motion:no-preference){.open{animation:beat 1.8s ease-in-out infinite}}
@keyframes beat{0%,100%{transform:scale(1)}12%{transform:scale(1.06)}24%{transform:scale(1)}}

/* Lịch */
.cal-head{display:flex;align-items:flex-end;justify-content:space-between;background:${scribble('#1f1a1a')} center bottom/100% 10px no-repeat;padding-bottom:12px;margin-bottom:18px}
.cal-head .script{font-size:34px;line-height:1}
.cal-head .disp{font-size:26px}
.cal{gap:10px 0}
.cal-d{font-size:16px}
.cal-d.is-day i{color:var(--red);font-size:40px}

/* Thẻ ảnh */
.cards{position:relative;padding:10px 18px 40px}
.pcard{position:relative;width:74%;border-radius:22px;overflow:hidden;box-shadow:0 22px 40px -26px rgba(60,10,20,.7)}
.pcard img{width:100%;aspect-ratio:3/4;object-fit:cover}
.pcard figcaption{position:absolute;left:0;right:0;bottom:0;padding:60px 18px 16px;background:linear-gradient(180deg,transparent,rgba(255,255,255,.95) 60%);text-align:left}
.pcard .script{font-size:30px;line-height:1}
.pcard .nm{font-family:var(--display);font-size:22px;letter-spacing:.04em;text-transform:uppercase;line-height:1.2}
.pcard.g{margin:16px 0 0 auto}
.pcard.g figcaption{text-align:right}

/* Câu chuyện */
.story h2{font-family:var(--display);font-size:28px;letter-spacing:.1em;color:var(--wine)}
.story > p{max-width:36ch;margin:14px auto 0;color:var(--muted)}
.notes{position:relative;margin-top:30px}
.note{position:absolute;left:50%;width:84%;padding:16px 18px 18px 30px;background:var(--paper);text-align:left;font-family:'Courier New',monospace;font-size:13px;line-height:1.55;color:#3b342c;box-shadow:0 10px 18px -12px rgba(40,30,20,.6)}
.note::before{content:"";position:absolute;left:10px;top:12px;bottom:12px;width:6px;background:radial-gradient(circle,#fff 2px,transparent 2.5px) 0 0/6px 14px repeat-y}
.note::after{content:"";position:absolute;left:50%;top:-11px;width:78px;height:22px;margin-left:-39px;background:${TAPE} center/100% 100% no-repeat;rotate:-3deg}
.n2::after{rotate:4deg;left:30%}.n3::after{rotate:-6deg;left:68%}
.n1{top:0;transform:translateX(-50%) rotate(-4deg)}
.n2{top:96px;transform:translateX(-46%) rotate(3deg)}
.n3{top:192px;transform:translateX(-54%) rotate(-2deg)}

.fam{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.fam h3{font-family:var(--display);font-weight:500;font-size:20px;margin-bottom:6px}
.fam p{font-family:var(--display);font-size:15px;line-height:1.6}
.big-names{font-family:var(--script);font-size:64px;color:var(--wine);line-height:1.1;margin-top:26px}
.big-names .amp{display:block;font-size:44px;color:var(--ink)}

.party h2{font-family:var(--display);font-size:21px;letter-spacing:.04em}
.party .when{font-family:var(--display);font-size:15px;letter-spacing:.06em;margin-top:4px}
.date-row{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;margin:12px 0 4px;font-family:var(--display);font-size:18px}
.date-row b{font-size:68px;font-weight:400;color:var(--red);line-height:1;padding:0 16px}
.lunar{color:var(--muted);font-size:14px;font-family:var(--display)}
.venue{margin-top:26px;font-family:var(--display);font-size:19px;letter-spacing:.04em;text-transform:uppercase;line-height:1.4}
.addr{color:var(--muted);font-size:14px}
.btn{display:inline-block;margin-top:14px;padding:12px 30px;min-height:44px;background:${brush('#7a1626')} center/100% 100% no-repeat;color:#fff;text-decoration:none;font-weight:500;font-size:14px;rotate:1deg}
.map{margin-top:18px;border-radius:18px;overflow:hidden}
.map iframe{display:block;width:100%;height:220px;border:0}

.photo-full img{width:100%;aspect-ratio:4/5;object-fit:cover}

.timeline h2{font-family:var(--display);font-size:40px}
.tl{list-style:none;margin-top:18px}
.tl li{display:grid;gap:2px;padding:14px 0;position:relative}
.tl li + li::before{content:"";position:absolute;top:-10px;left:50%;width:18px;height:18px;margin-left:-9px;background:${heartUrl('#a51d31')} center/contain no-repeat;rotate:-8deg}
.tl li:nth-child(odd)::before{rotate:9deg}
.tl time{font-family:var(--display);font-size:22px}
.tl span{font-family:var(--display);font-size:24px;font-style:italic}

.rsvp-wrap > p{font-size:13px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);max-width:34ch;margin:0 auto 22px}
.rsvp{background:#fff;border:14px solid transparent;border-image:${sketchBox('#7a1626')} 24 stretch;background-clip:padding-box;padding:14px 10px}
.rsvp h3{font-family:var(--display);font-weight:500;font-size:22px}
.rsvp button[type=submit]{background:${brush('#7a1626')} center/100% 100% no-repeat;color:#fff;border-radius:0;min-height:48px}
.rsvp input[type=radio]{accent-color:var(--wine)}

.count{position:relative;color:#fff;text-align:center;overflow:hidden}
.count-bg{position:absolute;inset:0}
.count-bg img{width:100%;height:100%;object-fit:cover}
.count-bg::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(40,5,10,.55),rgba(40,5,10,.25) 45%,rgba(40,5,10,.6))}
.count-in{position:relative;padding:46px 22px 120px}
.count h2{font-family:var(--display);font-size:46px;font-weight:400}
.cd{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:18px 0 22px}
.cd-cell{background:#fff;color:var(--ink);border-radius:6px;padding:8px 0;display:grid;line-height:1.3}
.cd-cell b{font-size:20px;font-weight:500}
.cd-cell span{font-size:13px}
.count p{font-family:var(--display);font-size:17px;line-height:1.7;text-shadow:0 1px 8px rgba(0,0,0,.4)}
.count .script{font-family:var(--script);font-size:56px;display:block;text-align:right;margin-top:12px}

.gifts h2{font-family:var(--display);font-size:28px;color:var(--wine)}
.gift-card{margin-top:16px;border-radius:18px;background:var(--blush);padding:18px}
.gift-label{font-size:13px;color:var(--muted)}
.gift-owner{font-family:var(--display);font-size:20px;text-transform:uppercase}
.gift-qr{width:120px;height:120px;margin:10px auto 0;border-radius:8px}

.end{padding:36px 22px 90px;text-align:center}
.end .script{font-size:58px;color:var(--wine);line-height:1}
.hd-rose{display:block;width:58px;margin:0 auto 6px;rotate:-10deg}
.story .hd-rose{width:46px;margin-bottom:4px;rotate:12deg}
.end p:not(.script){font-size:12px;letter-spacing:.24em;text-transform:uppercase;color:var(--muted)}
`;

/** Ba câu mở đầu trên mảnh giấy; thiệp thật chỉ dùng lời của cặp đôi. */
function notes(quote: string, real: boolean): string[] {
  if (real) return quote ? [quote] : [];
  return [
    'Giữa muôn vàn gặp gỡ, chúng mình may mắn tìm thấy nhau.',
    'Qua bao vui buồn và thử thách, tình yêu lớn dần thành sự thấu hiểu và đồng hành.',
    'Hạnh phúc là có một người để cùng sẻ chia, cùng nắm tay đi hết chặng đường dài.',
  ];
}

export function renderHoaHongDoHtml(config: WeddingConfig, guestName = 'Quý Khách'): string {
  const v = buildView(config, guestName);
  const photos = pickPhotos(v);
  const at = (i: number) => photos[i % Math.max(photos.length, 1)] || '';
  const g = v.groom;
  const b = v.bride;
  const tall = v.photos.album[0] || v.photos.hero || at(0);
  const paper = notes(v.quote, v.real);

  const card = (p: typeof g, photo: string, cls: string) =>
    photo
      ? `<figure class="pcard ${cls}" data-reveal>${img(photo, `Ảnh ${p.role.toLowerCase()} ${p.name}`)}<figcaption><span class="script">${p.role}</span><p class="nm">${p.fullName}</p></figcaption></figure>`
      : '';

  const fam = (title: string, p: typeof g) =>
    p.father || p.mother ? `<div><h3>${title}</h3>${p.father ? `<p>Ông. ${p.father}</p>` : ''}${p.mother ? `<p>Bà. ${p.mother}</p>` : ''}</div>` : '';
  const family = fam('Nhà Trai', g) + fam('Nhà Gái', b);

  const body = `
<div class="page">
  <header class="cover" data-cover>
    <div class="cover-photo">${img(tall, `Ảnh cưới ${g.name} và ${b.name}`, '', true)}</div>
    <p class="cover-top">Save The Date</p>
    <div class="cover-bottom">
      <h1 class="cover-names">${b.name}<span class="amp">&amp;</span><span class="b">${g.name}</span></h1>
      <p class="cover-guest">Trân trọng kính mời <b>${v.guest}</b></p>
      <button type="button" class="open" data-open>Chạm để mở thiệp ${heartSvg()}</button>
    </div>
  </header>

  <main>
    ${v.hasDate ? `<section class="sec" data-after-open>
      <div class="cal-head" data-reveal><span class="script">Our wedding day</span><span class="disp">Tháng ${v.month}</span></div>
      ${calendarHtml(v)}
    </section>` : '<span data-after-open></span>'}

    ${v.photos.bride || v.photos.groom ? `<section class="cards">${card(b, v.photos.bride, 'b')}${card(g, v.photos.groom, 'g')}</section>` : ''}

    ${paper.length ? `<section class="sec story">
      ${ROSE}
      <h2 data-reveal>OUR LOVE STORY</h2>
      ${v.quote && !v.real ? `<p data-reveal>${v.quote}</p>` : ''}
      <div class="notes" data-reveal style="height:${paper.length === 1 ? 140 : 300}px">${paper.map((t, i) => `<p class="note n${i + 1}">${t}</p>`).join('')}</div>
    </section>` : ''}

    <section class="sec">
      ${family ? `<div class="fam" data-reveal>${family}</div>` : ''}
      <p class="big-names" data-reveal>${b.name}<span class="amp">&amp;</span>${g.name}</p>
    </section>

    ${v.hasDate || v.venue ? `<section class="sec party">
      ${v.hasDate ? `<h2 data-reveal>TIỆC MỪNG LỄ THÀNH HÔN</h2>
      <p class="when" data-reveal>VÀO LÚC ${v.time} ${v.weekday.toUpperCase()}</p>
      <div class="date-row" data-reveal><span>THÁNG ${v.month}</span><b>${v.day}</b><span>NĂM ${v.yearStr}</span></div>
      ${v.lunar ? `<p class="lunar">${v.lunar}</p>` : ''}` : ''}
      ${v.venue ? `<p class="venue" data-reveal>TẠI ${v.venue}</p>${v.address ? `<p class="addr">Địa chỉ: ${v.address}</p>` : ''}` : ''}
      ${v.mapUrl ? `<a class="btn" href="${v.mapUrl}" target="_blank" rel="noopener">Xem chỉ đường</a>` : ''}
      ${mapHtml(v)}
    </section>` : ''}

    ${at(2) ? `<div class="photo-full" data-reveal>${img(v.photos.walk || at(2), `Ảnh cưới ${g.name} và ${b.name}`)}</div>` : ''}

    ${v.schedule.length ? `<section class="sec timeline"><h2 data-reveal>Timeline</h2>${scheduleHtml(v)}</section>` : ''}

    <section class="sec rsvp-wrap">
      <p>Hãy xác nhận sự có mặt của bạn để chúng mình chuẩn bị đón tiếp chu đáo nhất. Trân trọng!</p>
      ${rsvpHtml(v)}
    </section>

    ${v.iso ? `<section class="count">
      ${at(3) ? `<div class="count-bg">${img(at(3), '')}</div>` : ''}
      <div class="count-in">
        <h2>Countdown</h2>
        ${countdownHtml(v)}
        <p>Cảm ơn bạn đã dành tình cảm cho chúng mình! Sự hiện diện của bạn chính là món quà ý nghĩa nhất trong ngày trọng đại này.</p>
        <span class="script" aria-hidden="true">forever</span>
      </div>
    </section>` : ''}

    ${v.gifts.length ? `<section class="sec gifts"><h2 data-reveal>Hộp Yêu Thương</h2>${giftsHtml(v)}</section>` : ''}

    <footer class="end">
      ${ROSE}
      <p class="script">Thank you</p>
      <p>${b.name} &amp; ${g.name}</p>
    </footer>
  </main>
</div>`;

  return documentHtml({ title: `${g.name} &amp; ${b.name} - Thiệp cưới`, fonts: FONTS, css: CSS(), body, theme: HOA_HONG_DO_ID });
}
