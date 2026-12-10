import type { WeddingConfig } from '../types';
import { SEAL_DAISY, buildView, calendarHtml, countdownHtml, documentHtml, envelopeArt, giftsHtml, heartSvg, img, jitter, mapHtml, pickPhotos, rsvpHtml, scheduleHtml, sketchBox, svgLine, svgUrl, waxSeal } from './shared';

const ENV = envelopeArt({ paper: '#d8d1c6', side: '#cfc7ba', bottom: '#e3ddd2', flap: '#d3cbbe', crease: '#ada393' });
const SEAL = waxSeal('#94623f', '#5f3a22', '#c08e68', SEAL_DAISY, 'seal-brown');

/** Bông cúc nhỏ: cánh dài ngắn lệch nhau như vẽ tay. */
function daisyHead(r: number, seed: number, stroke = '#e2dccf') {
  const j = jitter(seed);
  const n = 11 + (seed % 3);
  const petals = Array.from({ length: n }, (_, i) => {
    const len = r * (0.86 + j(0.16));
    return `<ellipse rx="${(r * 0.3 + j(0.6)).toFixed(1)}" ry="${(len / 2).toFixed(1)}" transform="rotate(${((i * 360) / n + j(9)).toFixed(1)}) translate(${j(0.6).toFixed(1)} ${(-len * 0.62).toFixed(1)})" fill="#fffdf8" stroke="${stroke}" stroke-width=".6"/>`;
  }).join('');
  return `${petals}<circle r="${(r * 0.42).toFixed(1)}" fill="#e7b94a"/><circle r="${(r * 0.42).toFixed(1)}" fill="none" stroke="#c99a2e" stroke-width=".7" stroke-dasharray="1 1.4"/>`;
}
const DIVIDER = svgUrl(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 160 24'><path d='M4 13C30 11 52 14 66 12M94 12C110 14 132 11 156 13' fill='none' stroke='#a8998a' stroke-width='1.1' stroke-linecap='round'/><g transform='translate(80 12)'>${daisyHead(8, 4, '#a8998a')}</g></svg>`);
const DOT = svgUrl(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='-12 -12 24 24'>${daisyHead(9, 2, '#a8998a')}</svg>`);
const HOLES = svgUrl(`<svg xmlns='http://www.w3.org/2000/svg' width='14' height='24'><rect x='2.5' y='6' width='9' height='13' rx='2.2' fill='#e8e2d8'/></svg>`);

/**
 * Mẫu Kem Hoa Cúc: nền kem tối giản, chữ in hoa giãn rộng, phong bì be dấu sáp nâu,
 * cành cúc dại vẽ tay bằng SVG, dải phim ảnh và đồng hồ đếm ngược trên nền đen.
 * Bố cục lấy cảm hứng từ mẫu thiệp phong bì kem phổ biến; ảnh, hình vẽ và chữ là của dự án.
 */
export const KEM_HOA_CUC_ID = 'kem-hoa-cuc';

const FONTS =
  'family=Allura&family=Cormorant+Garamond:ital,wght@0,400;0,500;1,400&family=Montserrat:wght@300;400;500';

const CSS = () => `
:root{--bg:#fbfaf6;--cream:#f2eee6;--ink:#3a3530;--muted:#8d8379;--taupe:#a8998a;--env:#d8d1c6;--env-d:#c9c1b4;--seal:#94623f;--black:#141210;
  --script:'Allura',cursive;--serif:'Cormorant Garamond',serif;--sans:'Montserrat',sans-serif}
body{background:#ece7de;color:var(--ink);font-family:var(--sans);font-weight:300;font-size:14px;line-height:1.75}
.page{background:var(--bg)}
.sec{padding:52px 24px;text-align:center;position:relative}
.caps{text-transform:uppercase;letter-spacing:.14em}
.row3{display:flex;justify-content:space-between;padding:10px 18px;font-size:13px;letter-spacing:.14em;text-transform:uppercase;font-weight:400}
.script{font-family:var(--script);font-weight:400}

/* Bìa */
.cover{min-height:100svh;padding-bottom:40px;position:relative;text-align:center}
.cover .title{font-family:var(--script);font-size:clamp(40px,12vw,54px);line-height:1.1;margin:34px 16px 0;color:var(--ink)}
.daisy{position:absolute;pointer-events:none;width:120px}
.daisy.l{left:-14px;top:110px}
.daisy.r{right:-10px;bottom:8px;transform:scaleX(-1) rotate(-8deg);width:100px;z-index:0}
.cover .tap{display:block;margin:34px auto 0;border:0;background:none;font-size:16px;letter-spacing:.06em;color:var(--ink);font-weight:400}
.env-wrap{width:min(78%,300px);margin:44px auto 0}
.env{position:relative;aspect-ratio:3/2;background:${ENV.back} center/100% 100% no-repeat;rotate:1.2deg}
.env::before{content:"";position:absolute;inset:0;z-index:3;background:${ENV.pocket} center/100% 100% no-repeat}
.env-photo{position:absolute;left:8%;right:8%;top:8%;bottom:6%;z-index:2;overflow:hidden;transition:transform 1.2s cubic-bezier(.3,.7,.2,1) .45s;box-shadow:0 4px 14px rgba(0,0,0,.15)}
.env-photo img{width:100%;height:100%;object-fit:cover}
.env-flap{position:absolute;inset:0 0 auto 0;height:60%;z-index:4;transform-origin:top;transition:transform .7s ease,z-index 0s .35s}
.env-flap::before{content:"";position:absolute;inset:0;background:${ENV.flap} center/100% 100% no-repeat}
.seal{position:absolute;left:50%;top:60%;width:44px;height:44px;margin:-22px 0 0 -22px;z-index:5;transition:opacity .4s;rotate:-10deg;filter:drop-shadow(0 2px 3px rgba(60,40,20,.35))}
.is-open .env-flap{transform:rotateX(180deg);z-index:1}
.is-open .seal{opacity:0}
.is-open .env-photo{transform:translateY(-46%)}
.is-open .cover .tap{visibility:hidden}
.shadow{width:70%;height:18px;margin:30px auto 0;border-radius:50%;background:radial-gradient(closest-side,rgba(60,55,50,.35),transparent)}
.cover .invite{font-family:var(--serif);font-size:19px;letter-spacing:.08em;margin-top:6px}
.cover .guest{font-family:var(--serif);font-style:italic;font-size:22px;color:var(--taupe)}

/* Thông tin tiệc */
.info .big{font-family:var(--serif);font-size:30px;letter-spacing:.04em;color:var(--taupe);line-height:1.25;margin:10px 0}
.info .small{font-size:12px;color:var(--muted)}
.divider{width:160px;height:24px;margin:20px auto;background:${DIVIDER} center/contain no-repeat}
.info .venue{font-family:var(--serif);font-size:28px;letter-spacing:.06em;color:var(--taupe);text-transform:uppercase;line-height:1.2;margin-top:6px}
.btn{display:inline-block;margin-top:14px;padding:9px 22px;border:1px solid var(--ink);color:var(--ink);text-decoration:none;font-size:12px;letter-spacing:.16em;text-transform:uppercase}
.map{margin-top:18px}
.map iframe{display:block;width:100%;height:210px;border:0;filter:grayscale(.4) sepia(.15)}

/* Thư mời */
.letter p{font-family:var(--serif);font-size:18px;line-height:1.7}
.names{display:flex;justify-content:center;align-items:center;gap:16px;margin-top:22px;font-family:var(--serif);font-size:24px}
.names i{font-style:normal;color:var(--taupe)}

.full{position:relative}
.full img{width:100%;aspect-ratio:4/3;object-fit:cover}
.full figcaption{background:var(--black);color:#eee;font-size:12px;padding:8px 14px;text-align:center;letter-spacing:.04em}

.heart{color:var(--taupe);font-size:22px;margin:10px 0}
.lovers{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:22px}
.lover img{width:100%;aspect-ratio:3/4;object-fit:cover}
.lover p{font-family:var(--serif);font-size:22px;margin-top:8px}
.lover small{display:block;color:var(--muted);font-size:12px;line-height:1.6}
.outline{font-family:var(--serif);font-size:54px;font-weight:500;letter-spacing:.06em;color:transparent;-webkit-text-stroke:1px var(--taupe);line-height:1}

.quote p{font-family:var(--serif);font-style:italic;font-size:20px;line-height:1.6;max-width:30ch;margin:0 auto}

/* Dải phim */
.film{background:var(--black);color:#d9d3c9;padding:18px 26px;position:relative}
.film::before,.film::after{content:"";position:absolute;top:0;bottom:0;width:14px;background:${HOLES} 0 0/14px 24px repeat-y;opacity:.85}
.film::before{left:6px}.film::after{right:6px}
.frame{position:relative;margin:0 0 14px}
.frame img{width:100%;aspect-ratio:4/3;object-fit:cover}
.frame span{position:absolute;left:10px;bottom:8px;font-size:11px;letter-spacing:.12em;color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.7)}
.frame b{position:absolute;right:-21px;top:50%;transform:rotate(90deg);font-size:9px;letter-spacing:.2em;font-weight:500;color:#c8a24a}

.count{background:var(--black);color:#f2ede4;padding:28px 18px 34px;text-align:center}
.count p{font-family:var(--serif);font-size:17px}
.cd{display:grid;grid-template-columns:repeat(4,1fr);margin-top:14px}
.cd-cell{display:grid;line-height:1.3}
.cd-cell b{font-family:var(--serif);font-size:30px;font-weight:400}
.cd-cell span{font-size:11px;letter-spacing:.12em;color:#b9b0a4}

.forever{display:grid;grid-template-columns:48px 1fr;gap:10px;align-items:center;padding:40px 18px}
.forever .v{writing-mode:vertical-rl;transform:rotate(180deg);letter-spacing:.42em;color:#c8a24a;font-size:13px;display:flex;justify-content:space-between;height:100%;min-height:340px}
.forever img{width:100%;aspect-ratio:3/4;object-fit:cover;outline:1px solid var(--taupe);outline-offset:8px}

.save .day{font-family:var(--serif);font-size:24px}
.save .lunar{color:var(--muted);font-size:13px}
.cal{margin:22px auto 0;max-width:320px}
.cal-d.is-day i{color:var(--taupe)}

.tl{list-style:none;margin:26px auto 0;max-width:300px;background:${svgLine('#a8998a')} 0 0/6px 100% no-repeat;padding-left:3px;text-align:left}
.tl li{position:relative;padding:0 0 18px 22px}
.tl li::before{content:"";position:absolute;left:-10px;top:5px;width:19px;height:19px;background:${DOT} center/contain no-repeat}
.tl li:nth-child(even)::before{rotate:20deg}
.tl time{display:block;font-family:var(--serif);font-size:20px;line-height:1.3}
.tl span{color:var(--muted)}

.rsvp-wrap{background:var(--cream)}
.rsvp h3{font-family:var(--serif);font-weight:500;font-size:24px}
.rsvp button[type=submit]{background:var(--ink);color:var(--bg);border-radius:0;letter-spacing:.14em;text-transform:uppercase;font-size:13px}
.rsvp input[type=text],.rsvp select,.rsvp textarea{border-radius:0}
.rsvp input[type=radio]{accent-color:var(--ink)}

.gifts h2{font-family:var(--serif);font-weight:500;font-size:28px}
.gift-card{padding:6px 4px;margin-top:16px;background:#fff;border:12px solid transparent;border-image:${sketchBox('#a8998a')} 24 stretch;background-clip:padding-box;rotate:-.6deg}
.gift-label{font-size:11px;letter-spacing:.2em;text-transform:uppercase;color:var(--muted)}
.gift-owner{font-family:var(--serif);font-size:21px}
.gift-qr{width:120px;height:120px;margin:10px auto 0}

.end{padding:40px 24px 90px;text-align:center}
.end .script{font-size:60px;line-height:1}
.end p:not(.script){font-size:12px;letter-spacing:.24em;text-transform:uppercase;color:var(--muted)}
`;

/** Cành cúc dại vẽ tay: hoa trắng nhuỵ vàng, lá xanh. */
/** Cành cúc dại vẽ tay: hoa trắng nhuỵ vàng, lá xanh, cánh dài ngắn không đều. */
const DAISY = `<svg viewBox="0 0 120 200" aria-hidden="true" fill="none" stroke-linecap="round"><g filter="url(#hd-rough)">
<path d="M20 196C34 150 40 110 62 60M38 140c10-10 26-14 40-12M46 112c-12-6-24-4-34 4M54 88c10-8 22-10 34-6" stroke="#7d9468" stroke-width="2"/>
<path d="M78 128c-6 4-14 6-20 4 4-6 12-8 20-4zM14 118c6-2 14 0 18 6-6 2-14 0-18-6zM88 82c-6 4-14 4-18 0 6-4 14-4 18 0z" fill="#9db387"/>
${[
  [62, 52, 13, 1, -8],
  [36, 34, 10, 5, 12],
  [88, 26, 9, 8, 30],
  [24, 78, 7, 3, -20],
]
  .map(([cx, cy, r, seed, rot]) => `<g transform="translate(${cx} ${cy}) rotate(${rot}) scale(1 .9)">${daisyHead(r, seed)}</g>`)
  .join('')}
</g></svg>`;

export function renderKemHoaCucHtml(config: WeddingConfig, guestName = 'Quý Khách'): string {
  const v = buildView(config, guestName);
  const photos = pickPhotos(v);
  const at = (i: number) => photos[i % Math.max(photos.length, 1)] || '';
  const g = v.groom;
  const b = v.bride;
  const film = v.photos.album.slice(1, 4);
  const time = v.time ? v.time.replace(':', ' GIỜ ') : '';

  const lover = (p: typeof g, photo: string) =>
    `<div class="lover" data-reveal>${img(photo, `Ảnh ${p.role.toLowerCase()} ${p.name}`)}<p>${p.fullName}</p><small>${p.role}${p.father ? `<br/>Con ông ${p.father}` : ''}${p.mother ? `<br/>Con bà ${p.mother}` : ''}</small></div>`;

  const body = `
<div class="page">
  <header class="cover" data-cover>
    <p class="row3" aria-hidden="true"><span>You are</span><span>the love of</span><span>my life</span></p>
    <h1 class="title">Wedding Invitation</h1>
    <div class="daisy l">${DAISY}</div>
    <button type="button" class="tap" data-open>Chạm để mở thiệp</button>
    <div class="env-wrap">
      <div class="env">
        <div class="env-photo">${img(v.photos.hero || at(0), `Ảnh cưới ${g.name} và ${b.name}`, '', true)}</div>
        <div class="env-flap" aria-hidden="true"></div>
        <div class="seal" aria-hidden="true">${SEAL}</div>
      </div>
    </div>
    <div class="shadow" aria-hidden="true"></div>
    <p class="invite caps">Trân trọng kính mời</p>
    <p class="guest">${v.guest}</p>
    <div class="daisy r">${DAISY}</div>
  </header>

  <main>
    <section class="sec info" data-after-open>
      ${v.hasDate ? `<p class="caps" data-reveal>Đến dự buổi tiệc chung vui<br/>cùng gia đình chúng tôi vào lúc</p>
      <p class="big" data-reveal>${time ? `${time} | ` : ''}${v.weekday.toUpperCase()} | ${v.day}.${v.month}.${v.yearStr}</p>
      ${v.lunar ? `<p class="small" data-reveal>${v.lunar}</p>` : ''}
      <div class="divider" aria-hidden="true"></div>` : ''}
      ${v.venue ? `<p class="caps" data-reveal>Hôn lễ được cử hành tại</p><p class="venue" data-reveal>${v.venue}</p>${v.address ? `<p data-reveal>${v.address}</p>` : ''}` : ''}
      ${v.mapUrl ? `<a class="btn" href="${v.mapUrl}" target="_blank" rel="noopener">Xem đường đi</a>` : ''}
      ${mapHtml(v)}
    </section>

    <section class="sec letter">
      ${v.quote ? `<p data-reveal>${v.quote}</p>` : ''}
      <p class="names" data-reveal><i>|</i>${g.name}<i>|</i>${b.name}<i>|</i></p>
    </section>

    ${v.photos.walk || at(1) ? `<p class="row3" aria-hidden="true"><span>Fall in</span><span>love</span><span>wedding</span></p>
    <figure class="full" data-reveal>${img(v.photos.walk || at(1), `Ảnh cưới ${g.name} và ${b.name}`)}<figcaption>As the clouds drift away, I love you and everyone knows it</figcaption></figure>` : ''}

    <section class="sec">
      <p data-reveal>To our family and friends,<br/>thank you for celebrating our special day,<br/>supporting us and sharing our love.</p>
      <p class="heart" aria-hidden="true">${heartSvg()}</p>
      <p class="outline" aria-hidden="true">MY LOVER</p>
      <div class="lovers">${lover(g, v.photos.groom)}${lover(b, v.photos.bride)}</div>
    </section>

    ${film.length >= 2 ? `<p class="row3" aria-hidden="true"><span>Welcome</span><span>to</span><span>wedding</span></p>
    <section class="film" aria-label="Dải phim ảnh cưới">
      ${film.map((s, i) => `<figure class="frame" data-reveal>${img(s, `Ảnh cưới ${i + 1}`)}<span>${['I love three things in this world', 'Sun, moon and you', 'Sun for morning, moon for night, and you forever'][i] || ''}</span><b aria-hidden="true">FILM 400 · ${String(i + 11).padStart(2, '0')}</b></figure>`).join('')}
    </section>` : ''}

    ${v.iso ? `<section class="count"><p>Đếm ngược đến ngày vui</p>${countdownHtml(v)}</section>` : ''}

    <section class="sec quote"><p data-reveal>Có lẽ thế gian này có vô vàn điều tươi đẹp, nhưng trong lòng em, đẹp nhất vẫn chỉ có anh.</p></section>

    ${at(4) ? `<section class="forever"><p class="v" aria-hidden="true"><span>MY LOVE</span><span>FOREVER</span></p><div data-reveal>${img(at(4), `Ảnh cưới ${g.name} và ${b.name}`)}</div></section>` : ''}

    ${v.hasDate ? `<section class="sec save">
      <p class="day" data-reveal>${v.weekday}, ${v.day}/${v.month}/${v.yearStr}</p>
      ${v.lunar ? `<p class="lunar">${v.lunar}${v.time ? ` · ${v.time}` : ''}</p>` : ''}
      ${calendarHtml(v)}
      ${scheduleHtml(v)}
    </section>` : v.schedule.length ? `<section class="sec">${scheduleHtml(v)}</section>` : ''}

    <section class="sec rsvp-wrap">${rsvpHtml(v)}</section>

    ${v.gifts.length ? `<section class="sec gifts"><h2 data-reveal>Hộp mừng cưới</h2>${giftsHtml(v)}</section>` : ''}

    <footer class="end">
      <p class="script">Thank you</p>
      <p>${g.name} &amp; ${b.name}</p>
    </footer>
  </main>
</div>`;

  return documentHtml({ title: `${g.name} &amp; ${b.name} - Thiệp cưới`, fonts: FONTS, css: CSS(), body, theme: KEM_HOA_CUC_ID });
}
