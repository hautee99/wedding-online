import type { WeddingConfig } from '../types';
import { SEAL_HEART, brush, svgLine, buildView, calendarHtml, countdownHtml, documentHtml, envelopeArt, giftsHtml, heartSvg, heartUrl, hySeal, img, leafWreath, mapHtml, pickPhotos, roseSprig, rsvpHtml, scheduleHtml, scribble, sketchBox, waxSeal } from './shared';

const ENV = envelopeArt({ paper: '#8b3a3e', side: '#94403f', bottom: '#a34b4d', flap: '#7a3034', crease: '#5e2226' });

/**
 * Mẫu Hồng Pastel: nền hồng phấn, phong bì đỏ đô dấu sáp, chữ "Marry me? Yes I do!",
 * thẻ giới thiệu cô dâu chú rể khung kép, lịch đánh dấu tim và quà mừng khung tròn.
 * Bố cục lấy cảm hứng từ mẫu thiệp hồng pastel phổ biến; ảnh, hình vẽ và chữ là của dự án.
 */
export const HONG_PASTEL_ID = 'hong-pastel';

const FONTS =
  'family=Great+Vibes&family=Playfair+Display:ital,wght@0,400;0,600;1,400&family=Quicksand:wght@400;500;600';

const CSS = () => `
:root{--bg:#f6e8e7;--paper:#fbf4f3;--wine:#8b3a3e;--wine-d:#6e2b2f;--rose:#cf9a98;--ink:#4b3535;--muted:#86706f;--gold:#b88e57;
  --script:'Great Vibes',cursive;--serif:'Playfair Display',serif;--sans:'Quicksand',sans-serif}
body{background:#ead8d7;color:var(--ink);font-family:var(--sans);font-size:15px;line-height:1.65}
.page{background:var(--bg)}
.script{font-family:var(--script);font-weight:400}
.serif{font-family:var(--serif)}
.spaced{letter-spacing:.42em;text-transform:uppercase}
.sec{padding:56px 24px;text-align:center;position:relative}
.h-script{font-family:var(--script);font-size:46px;color:var(--wine);line-height:1.1}

/* Bìa + phong bì */
.cover{min-height:100svh;display:flex;flex-direction:column;align-items:center;padding:28px 20px 40px;text-align:center}
.cover .kicker{font-size:12px;letter-spacing:.6em;color:var(--wine);margin-top:6px}
.cover h1{font-family:var(--serif);font-weight:400;font-size:24px;letter-spacing:.12em;color:var(--wine);margin-top:8px}
.cover .names{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:8px;width:100%;margin-top:18px}
.cover .names span{font-family:var(--script);font-size:34px;color:#2f2222;line-height:1.1}
.cover .names .amp{font-family:var(--serif);font-size:30px;color:var(--wine)}
.hy{width:46px;height:46px;margin:18px auto 0;rotate:-4deg}
.hy svg{display:block;width:100%;height:100%}
.guest{margin-top:18px;font-size:14px;color:var(--muted)}
.guest b{display:block;font-family:var(--serif);font-weight:600;font-size:19px;color:var(--wine)}
.env-wrap{position:relative;width:min(100%,340px);margin:34px auto 0;perspective:1200px}
.env{position:relative;width:100%;aspect-ratio:3/2;background:${ENV.back} center/100% 100% no-repeat;filter:drop-shadow(0 16px 16px rgba(80,25,28,.35));rotate:-1deg}
.env::before{content:"";position:absolute;inset:0;z-index:3;background:${ENV.pocket} center/100% 100% no-repeat}
.env-letter{position:absolute;left:7%;right:7%;top:6%;bottom:8%;background:var(--paper);border-radius:4px;overflow:hidden;z-index:2;
  transition:transform 1.1s cubic-bezier(.3,.7,.2,1) .45s;box-shadow:0 6px 18px rgba(0,0,0,.18)}
.env-letter img{width:100%;height:100%;object-fit:cover}
.env-flap{position:absolute;left:0;right:0;top:0;height:58%;transform-origin:top;z-index:4;transition:transform .7s ease,z-index 0s .35s}
.env-flap::before{content:"";position:absolute;inset:0;background:${ENV.flap} center/100% 100% no-repeat}
.seal{position:absolute;left:50%;top:58%;width:46px;height:46px;margin:-23px 0 0 -23px;border-radius:50%;z-index:5;transition:opacity .4s;
  width:52px;height:52px;margin:-26px 0 0 -26px;rotate:8deg;filter:drop-shadow(0 3px 3px rgba(60,20,20,.35))}
.is-open .env-flap{transform:rotateX(180deg);z-index:1}
.is-open .seal{opacity:0}
.is-open .env-letter{transform:translateY(-48%)}
.tap{margin-top:46px;border:0;background:none;font-family:var(--script);font-size:30px;color:var(--wine);position:relative}
.tap::after{content:"";position:absolute;left:-6px;right:-6px;bottom:-12px;height:12px;background:${scribble('#cf9a98')} center/100% 100% no-repeat}
.is-open .tap{opacity:0;pointer-events:none;transition:opacity .4s}
@media (prefers-reduced-motion:no-preference){.tap{animation:pulse 2.2s ease-in-out infinite}}
@keyframes pulse{50%{transform:scale(1.05)}}

/* Ảnh lớn + đếm ngược */
.hero{position:relative}
.hero img{width:100%;aspect-ratio:3/4;object-fit:cover}
.hero .cd{position:absolute;left:16px;right:16px;bottom:18px}
.cd{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}
.cd-cell{background:${brush('rgba(139,58,62,.86)')} center/100% 100% no-repeat;color:#fff;padding:10px 0;display:grid;line-height:1.25}
.cd-cell:nth-child(even){transform:rotate(1.2deg)}.cd-cell:nth-child(odd){transform:rotate(-1deg)}
.cd-cell b{font-family:var(--serif);font-size:22px;font-weight:600}
.cd-cell span{font-size:12px;opacity:.9}

.letter p{max-width:34ch;margin:14px auto 0;color:var(--muted)}
.letter .spaced{color:var(--wine);font-size:13px}

/* Lễ thành hôn */
.vows{display:grid;grid-template-columns:56px 1fr;gap:12px;align-items:center;text-align:left}
.vows-label{display:flex;flex-direction:column;align-items:center;gap:6px;font-family:var(--script);font-size:26px;color:#2f2222;line-height:1}
.vows-label::before,.vows-label::after{content:"";width:1px;height:46px;background:var(--wine)}
.vows-names{font-family:var(--script);font-size:38px;color:var(--wine);line-height:1.25}
.vows-names .amp{display:block;font-size:30px;padding-left:28%}
.vows-names .b{display:block;text-align:right}
.parents{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:34px;font-size:14px}
.parents h3{font-family:var(--serif);font-weight:400;font-size:21px;color:#2f2222;margin-bottom:6px}

/* Tiệc */
.party h2{font-family:var(--serif);font-weight:400;font-size:20px;letter-spacing:.04em}
.party .when{font-family:var(--serif);font-size:16px;margin-top:6px}
.date-row{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:12px;margin:14px 0 6px;font-family:var(--serif);font-size:18px}
.date-row b{font-size:64px;font-weight:400;color:var(--wine);line-height:1;padding:0 14px;border-left:1px solid var(--rose);border-right:1px solid var(--rose)}
.lunar{font-size:14px;color:var(--muted)}
.place{margin-top:26px}
.place h3{font-family:var(--serif);font-weight:400;font-size:15px;letter-spacing:.12em}
.place p.v{font-family:var(--serif);font-size:22px;color:var(--wine);text-transform:uppercase;margin-top:4px;line-height:1.3}
.map{margin-top:18px;border-radius:12px;overflow:hidden;border:4px solid #fff;box-shadow:0 8px 20px -12px rgba(0,0,0,.35)}
.map iframe{display:block;width:100%;height:220px;border:0}
.btn{display:inline-block;margin-top:16px;padding:12px 30px;min-height:44px;background:${brush('#8b3a3e')} center/100% 100% no-repeat;color:#fff;text-decoration:none;font-weight:600;font-size:15px;rotate:-1deg}
.btn:hover{translate:0 -2px}

/* Marry me */
.marry{padding:56px 0 64px;overflow:hidden;text-align:center}
.marry .kick{font-family:var(--serif);color:var(--wine);font-size:15px}
.marry-stage{position:relative;height:530px;margin-top:18px}
.marry-word{position:absolute;font-family:var(--serif);font-weight:600;font-size:64px;letter-spacing:.08em;color:var(--bg);-webkit-text-stroke:1.2px var(--wine);paint-order:stroke fill;line-height:1;z-index:2;pointer-events:none;text-shadow:0 2px 12px rgba(110,43,47,.25)}
.marry-word.solid{color:var(--wine);-webkit-text-stroke:0}
.marry-a{position:absolute;right:16px;top:20px;width:62%;z-index:1}
.marry-b{position:absolute;left:16px;top:250px;width:52%;z-index:1}
.marry-a img,.marry-b img{width:100%;aspect-ratio:4/5;object-fit:cover;border:6px solid #fff;box-shadow:0 14px 30px -18px rgba(70,30,30,.6)}
.marry-block{position:absolute;right:0;top:0;width:44%;height:240px;background:#e7c9c7;z-index:0}
.w1{left:14px;top:90px}.w2{left:40px;top:160px}.w3{right:22px;top:330px}.w4{right:56px;top:400px;font-size:46px}.w5{right:30px;top:458px;font-size:58px}

/* About us */
.about .h-script{margin-bottom:24px}
.person{display:grid;grid-template-columns:1fr 1.15fr;gap:0;align-items:center;margin-bottom:34px}
.person.rev{grid-template-columns:1.15fr 1fr}
.person.rev .p-card{order:2}
.p-card{position:relative;padding:14px 4px;border:14px solid transparent;border-image:${sketchBox('#8b3a3e')} 24 stretch;background:var(--paper);background-clip:padding-box;margin:0 -14px 0 0;z-index:1;rotate:-1.2deg}
.person.rev .p-card{rotate:1.4deg}
.person.rev .p-card{margin:0 0 0 -14px}
.p-card .script{font-size:28px;color:#2f2222;line-height:1.15}
.p-card small{display:block;margin-top:6px;letter-spacing:.3em;text-transform:uppercase;font-size:11px;color:var(--wine)}
.p-photo img{width:100%;aspect-ratio:3/4;object-fit:cover}

/* Lịch */
.save .h-script{display:flex;align-items:center;justify-content:center;gap:12px}
.cal-card{position:relative;margin-top:20px;background:var(--paper);border-radius:6px;padding:22px 18px 18px;box-shadow:0 10px 30px -20px rgba(80,30,30,.5)}
.cal-card .tag{position:absolute;right:-6px;top:-18px;background:var(--rose);color:#fff;font-family:var(--serif);padding:4px 12px;font-size:14px}
.cal-d.is-day i{color:var(--wine)}

/* Lịch trình */
.tl{list-style:none;position:relative;margin:26px auto 0;max-width:300px}
.tl::before{content:"";position:absolute;left:50%;top:6px;bottom:6px;width:6px;margin-left:-3px;background:${svgLine('#cf9a98')} center/6px 100% no-repeat}
.tl li{display:grid;grid-template-columns:1fr 28px 1fr;align-items:center;margin:0 0 26px;font-family:var(--serif)}
.tl li::before{content:"";grid-column:2;grid-row:1;justify-self:center;width:20px;height:20px;background:${heartUrl('#8b3a3e')} center/contain no-repeat;position:relative;rotate:-8deg}
.tl li:nth-child(even)::before{rotate:10deg}
.tl time{grid-column:1;grid-row:1;text-align:right;padding-right:10px;font-size:17px}
.tl span{grid-column:3;grid-row:1;text-align:left;padding-left:10px;font-size:16px}

.gallery{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:22px}
.gallery img{width:100%;height:100%;aspect-ratio:3/4;object-fit:cover}
.gallery img:first-child{grid-column:span 2;aspect-ratio:3/2}

.rsvp-wrap{background:linear-gradient(180deg,var(--bg),#efd8d6)}
.rsvp{background:#fff;border-radius:14px;padding:22px 20px;box-shadow:0 18px 40px -26px rgba(80,30,30,.6)}
.rsvp h3{font-family:var(--serif);font-size:20px;font-weight:600;color:#2f2222}
.rsvp button[type=submit]{background:${brush('#cf9a98')} center/100% 100% no-repeat;color:#fff;border-radius:0;min-height:48px}
.rsvp input[type=radio]{accent-color:var(--wine)}

.gifts .intro{color:var(--muted);max-width:34ch;margin:12px auto 26px}
.gifts h2{font-family:var(--serif);font-weight:400;color:var(--wine);font-size:24px;letter-spacing:.08em}
.gift{display:flex;align-items:center;gap:14px;margin-bottom:22px;text-align:left}
.gift:nth-child(odd of .gift){flex-direction:row-reverse}
.gift-ring{position:relative;flex:0 0 96px;height:96px;margin:10px}
.gift-ring img{width:100%;height:100%;border-radius:50%;object-fit:cover}
.gift-card{flex:1;background:#f4ebe9;padding:10px 6px;border:12px solid transparent;border-image:${sketchBox('#cf9a98')} 24 stretch;background-clip:padding-box}
.gift-label{font-size:14px;color:var(--muted)}
.gift-owner{font-family:var(--serif);font-size:18px;color:#2f2222}
.gift-bank{font-size:13px}
.gift-qr{width:96px;height:96px;margin-top:8px;background:#fff;padding:4px;border-radius:6px}

.thanks{padding:40px 24px 90px}
.thanks .script{font-size:64px;color:var(--wine)}
.thanks{position:relative}
.hd-rose{position:absolute;width:62px;right:30px;top:6px;rotate:14deg}
.cover .hd-rose{position:absolute;left:10px;right:auto;top:auto;bottom:14px;width:54px;rotate:-12deg;opacity:.9}
.cover{position:relative}
.thanks p:not(.script){color:var(--muted);font-size:13px;letter-spacing:.3em;text-transform:uppercase}
`;

const SEAL = waxSeal('#b88e57', '#7a5428', '#ecd3a4', SEAL_HEART, 'seal-gold');
const ROSE = roseSprig('#8b3a3e', 'rgba(207,154,152,.45)', '#8a9a6e');

export function renderHongPastelHtml(config: WeddingConfig, guestName = 'Quý Khách'): string {
  const v = buildView(config, guestName);
  const photos = pickPhotos(v);
  const at = (i: number) => photos[i % Math.max(photos.length, 1)] || '';
  const g = v.groom;
  const b = v.bride;

  const coverPhoto = v.photos.hero || at(0);
  const heroPhoto = v.photos.walk || at(1);
  const marryA = at(2);
  const marryB = at(3);
  const rest = v.photos.album.slice(4, 9);

  const parent = (title: string, p: typeof g) =>
    p.father || p.mother
      ? `<div><h3>${title}</h3>${p.father ? `<p>Ông: ${p.father}</p>` : ''}${p.mother ? `<p>Bà: ${p.mother}</p>` : ''}</div>`
      : '';
  const parents = parent('Nhà Trai', g) + parent('Nhà Gái', b);

  const person = (p: typeof g, photo: string, rev: boolean) =>
    photo
      ? `<div class="person${rev ? ' rev' : ''}" data-reveal>
          <div class="p-card"><p class="script">${p.fullName}</p><small>${p.role}</small></div>
          <div class="p-photo">${img(photo, `Ảnh ${p.role.toLowerCase()} ${p.name}`)}</div>
        </div>`
      : `<div class="p-card" data-reveal style="margin:0 0 20px"><p class="script">${p.fullName}</p><small>${p.role}</small></div>`;

  const body = `
<div class="page">
  <header class="cover" data-cover>
    <p class="kicker">WEDDING INVITATION</p>
    <h1>THIỆP MỜI CƯỚI</h1>
    <div class="names"><span>${b.name}</span><span class="amp">&amp;</span><span>${g.name}</span></div>
    <div class="hy">${hySeal('#8b3a3e')}</div>
    <p class="guest">Trân trọng kính mời<b>${v.guest}</b></p>
    <div class="env-wrap">
      <div class="env">
        <div class="env-letter">${img(coverPhoto, `Ảnh cưới ${g.name} và ${b.name}`, '', true)}</div>
        <div class="env-flap" aria-hidden="true"></div>
        <div class="seal" aria-hidden="true">${SEAL}</div>
      </div>
    </div>
    <button type="button" class="tap" data-open>Chạm để mở thiệp</button>
    ${ROSE}
  </header>

  <main>
    ${heroPhoto || v.iso ? `<section class="hero" data-after-open>${img(heroPhoto, `Ảnh cưới ${g.name} và ${b.name}`)}${countdownHtml(v)}</section>` : '<span data-after-open></span>'}

    <section class="sec letter">
      <p class="spaced" data-reveal>Invitation</p>
      ${v.quote ? `<p data-reveal>${v.quote}</p>` : ''}
      <p data-reveal>Trân trọng kính mời bạn đến dự lễ cưới của chúng mình.</p>
    </section>

    <section class="sec">
      <div class="vows" data-reveal>
        <div class="vows-label" aria-hidden="true">Lễ<br/>Thành<br/>Hôn</div>
        <p class="vows-names"><span class="sr">Lễ thành hôn của </span>${g.fullName}<span class="amp">&amp;</span><span class="b">${b.fullName}</span></p>
      </div>
      ${parents ? `<div class="parents" data-reveal>${parents}</div>` : ''}
    </section>

    ${v.hasDate || v.venue ? `<section class="sec party">
      ${v.hasDate ? `<h2 data-reveal>TIỆC MỪNG LỄ THÀNH HÔN</h2>
      <p class="when" data-reveal>VÀO LÚC ${v.time} ${v.weekday.toUpperCase()}</p>
      <div class="date-row" data-reveal><span>THÁNG ${v.month}</span><b>${v.day}</b><span>NĂM ${v.yearStr}</span></div>
      ${v.lunar ? `<p class="lunar" data-reveal>${v.lunar}</p>` : ''}` : ''}
      ${v.venue ? `<div class="place" data-reveal><h3>ĐỊA ĐIỂM TỔ CHỨC</h3><p class="v">${v.venue}</p>${v.address ? `<p>${v.address}</p>` : ''}</div>` : ''}
      ${mapHtml(v)}
      ${v.mapUrl ? `<a class="btn" href="${v.mapUrl}" target="_blank" rel="noopener">Chỉ đường</a>` : ''}
    </section>` : ''}

    ${marryA && marryB ? `<section class="marry" aria-label="Marry me? Yes I do!">
      <p class="kick spaced" data-reveal>Sweet wedding</p>
      <div class="marry-stage" aria-hidden="true">
        <div class="marry-block"></div>
        <div class="marry-a" data-reveal>${img(marryA, '')}</div>
        <div class="marry-b" data-reveal>${img(marryB, '')}</div>
        <span class="marry-word w1">MARRY</span><span class="marry-word solid w2">ME?</span>
        <span class="marry-word w3">YES</span><span class="marry-word solid w4">I DO</span><span class="marry-word w5">!</span>
      </div>
    </section>` : ''}

    <section class="sec about">
      <h2 class="h-script" data-reveal>About us</h2>
      ${person(b, v.photos.bride, false)}
      ${person(g, v.photos.groom, true)}
    </section>

    ${v.hasDate ? `<section class="sec save">
      <h2 class="h-script" data-reveal>Save the date</h2>
      <div class="cal-card" data-reveal><span class="tag">${v.yearStr} / ${v.monthEn}</span>${calendarHtml(v)}</div>
      ${scheduleHtml(v)}
    </section>` : v.schedule.length ? `<section class="sec">${scheduleHtml(v)}</section>` : ''}

    ${rest.length >= 3 ? `<section class="sec"><h2 class="h-script" data-reveal>Our moments</h2><div class="gallery">${rest.map((s, i) => img(s, `Ảnh cưới ${i + 1}`)).join('')}</div></section>` : ''}

    <section class="sec rsvp-wrap">${rsvpHtml(v)}</section>

    ${v.gifts.length ? `<section class="sec gifts">
      <h2 data-reveal>GỬI QUÀ MỪNG</h2>
      <p class="intro" data-reveal>Sự hiện diện của bạn là món quà ý nghĩa nhất. Nếu không thể đến chung vui, bạn có thể gửi lời chúc và quà mừng qua đây.</p>
      ${giftsHtml(v, (gift, i) => {
        const face = gift.label === 'Cô dâu' ? v.photos.bride : gift.label === 'Chú rể' ? v.photos.groom : at(i);
        return face ? `<div class="gift-ring">${img(face, '')}${leafWreath('#a8b38f', i + 3)}</div>` : '';
      })}
    </section>` : ''}

    <footer class="thanks">
      ${ROSE}
      <p class="script">Thank you</p>
      <p>${g.name} &amp; ${b.name}</p>
    </footer>
  </main>
</div>`;

  return documentHtml({ title: `${g.name} &amp; ${b.name} - Thiệp cưới`, fonts: FONTS, css: CSS(), body, theme: HONG_PASTEL_ID });
}
