import type { WeddingConfig } from '../types';
import { buildView, coverGateHtml, calendarHtml, countdownHtml, documentHtml, giftsHtml, iconFor, img, mapHtml, photoQueue, rsvpHtml } from './shared';

/**
 * Mẫu Bạch Lụa (dựng lại theo bố cục "Thiệp Cưới 11 Pre" của ZenLove): ảnh cưới tràn màn hình
 * với "We get married!", tên in hoa đỏ rượu, "SAVE the DATE" chữ lớn, lịch có kẹp giấy,
 * thẻ cô dâu chú rể, lịch trình ngang có biểu tượng. Hiệu ứng fadeInUp/Left/Right, zoomIn 1.5s.
 * Font gốc Aquarelle, Scarlet Bradley, Katty Diona, Belinda Avenue, Signora là font thương mại,
 * thay bằng Dancing Script, Prata, Great Vibes, Imperial Script, Moon Dance. Playfair Display,
 * Montserrat, Open Sans giữ đúng.
 */
export const BACH_LUA_ID = 'bach-lua';

const FONTS =
  'family=Dancing+Script:wght@500;600&family=Prata&family=Great+Vibes&family=Imperial+Script&family=Moon+Dance&family=Playfair+Display:wght@400;500&family=Montserrat:wght@300;400;500&family=Open+Sans:wght@400;600';

const CSS = `
:root{--wine:#6e2b2f;--rose:#c46b73;--ink:#222;--muted:#6b6262;--paper:#fff;--blush:#f6eeee;
  --brush:'Dancing Script',cursive;--caps:'Prata',serif;--amp:'Great Vibes',cursive;--role:'Imperial Script',cursive;--thanks:'Moon Dance',cursive;
  --serif:'Playfair Display',serif;--mont:'Montserrat',sans-serif;--sans:'Open Sans',sans-serif}
body{background:#efe8e8;color:var(--ink);font-family:var(--sans);font-size:14.25px;line-height:1.6}
.page{background:var(--paper)}
.sec{padding:44px 22px;text-align:center;position:relative}

.hero{position:relative;height:100svh;min-height:620px;overflow:hidden;color:var(--wine)}
.hero > img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.hero::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(255,255,255,0) 30%,rgba(255,255,255,.25) 55%,rgba(255,255,255,.9) 100%)}
.hero-in{position:absolute;left:0;right:0;bottom:118px;z-index:1;padding:0 26px}
.hero .married{font-family:var(--brush);font-size:32px;text-align:right;color:var(--wine);margin-bottom:18px}
.hero .names{font-family:var(--caps);font-size:24px;letter-spacing:.06em;line-height:1.25}
.hero .names i{display:block;font-family:var(--amp);font-style:normal;font-size:30px;margin:2px 0 2px 34px}
.hero .date{font-family:var(--mont);font-size:21px;letter-spacing:.08em;text-align:center;margin-top:22px}
.hero .become{font-family:var(--brush);font-size:21px;text-align:center;margin-top:8px}
.hero .cd{position:absolute;left:22px;right:22px;bottom:26px;z-index:1}
.cd{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}
.cd-cell{background:var(--wine);color:#fff;border-radius:8px;padding:8px 0;display:grid;line-height:1.3}
.cd-cell b{font-size:17px;font-weight:600}
.cd-cell span{font-size:12px}
.guest{position:absolute;top:20px;left:0;right:0;z-index:1;text-align:center;font-family:var(--serif);color:#fff;text-shadow:0 1px 8px rgba(0,0,0,.5);font-size:14px}

.pair{position:relative;height:300px;margin:24px 0 0}
.pair span{position:absolute;box-shadow:0 14px 26px -16px rgba(0,0,0,.55)}
.pair span:first-child{left:20px;top:0;width:42%}
.pair span:last-child{right:14px;top:70px;width:47%}
.pair img{width:100%;object-fit:cover}
.pair span:first-child img{aspect-ratio:158/227}
.pair span:last-child img{aspect-ratio:174/134}
.save{font-family:var(--caps);color:var(--wine);line-height:.95;margin-top:6px}
.save b{display:block;font-weight:400;font-size:62px;letter-spacing:.04em}
.save i{display:block;font-family:var(--amp);font-style:normal;font-size:44px;margin:4px 0}
.fam{display:grid;grid-template-columns:1fr 1px 1fr;gap:16px;margin-top:26px;font-family:var(--serif);font-size:15.75px;line-height:1.45}
.fam hr{border:0;background:var(--wine);width:1px}
.fam h3{font-family:var(--serif);font-weight:500;font-size:17px;margin-bottom:6px}
.lead{font-family:var(--serif);font-size:17px;margin-top:28px}
.couple{font-family:var(--brush);font-size:37.5px;color:var(--ink);line-height:1.3;margin-top:18px}
.couple i{display:block;font-family:var(--amp);font-style:normal;font-size:24px}
.when-lead{font-family:var(--serif);font-size:17px;margin-top:18px}
.when{font-family:var(--mont);font-size:32px;line-height:1.25;letter-spacing:.02em;margin-top:6px}
.lunar{font-family:var(--serif);font-size:15px;margin-top:6px}

.cal-card{position:relative;margin:28px 6px 0;padding:34px 16px 16px;background:#fff;box-shadow:0 10px 30px -14px rgba(0,0,0,.35)}
.cal-card::before{content:"";position:absolute;left:0;right:0;top:12px;height:10px;background:radial-gradient(circle,#d9d2d2 3px,transparent 3.5px) 0 0/22px 10px repeat-x}
.clip{position:absolute;left:14px;top:-26px;width:26px;height:64px;border:3px solid #9a9a9a;border-radius:13px;transform:rotate(-22deg)}
.clip::after{content:"";position:absolute;left:4px;right:4px;top:10px;bottom:6px;border:3px solid #9a9a9a;border-radius:9px;border-top:0}
.cal-d.is-day i{color:var(--rose)}

.venue{font-family:var(--serif);font-size:19.5px;line-height:1.5;margin-top:10px}
.map{margin-top:16px;border-radius:6px;overflow:hidden}
.map iframe{display:block;width:100%;height:230px;border:0}

.person{display:grid;grid-template-columns:1fr 1fr;gap:16px;align-items:center;margin-top:26px}
.person.rev .ph{order:2}
.person img{width:100%;aspect-ratio:3/4;object-fit:cover;box-shadow:0 12px 24px -14px rgba(0,0,0,.5)}
.person .role{font-family:var(--role);font-size:28px;color:var(--rose)}
.person .nm{font-family:var(--serif);font-size:19.5px}

.tline{position:relative;color:#fff;padding:0}
.tline-bg{position:absolute;inset:0}
.tline-bg img{width:100%;height:100%;object-fit:cover}
.tline-bg::after{content:"";position:absolute;inset:0;background:rgba(255,255,255,.55)}
.tline-in{position:relative;padding:40px 14px 36px;color:var(--ink);text-align:center}
.tline h2{font-family:var(--caps);font-weight:400;font-size:46px;color:var(--wine);letter-spacing:.03em}
.trow{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;margin-top:20px;position:relative}
.trow::before{content:"";position:absolute;left:8%;right:8%;top:52px;height:2px;background:var(--wine)}
.trow li{list-style:none;display:grid;justify-items:center;gap:6px;font-size:13.5px}
.trow .ic{width:36px;height:36px;color:var(--rose)}
.trow .dot{width:16px;height:16px;color:var(--wine);position:relative;z-index:1}
.trow time{font-weight:600}

.note{font-size:14.25px;color:var(--muted);max-width:32ch;margin:0 auto 18px}
.rsvp{background:#fff;border-radius:10px;padding:20px;box-shadow:0 10px 30px -16px rgba(0,0,0,.4)}
.rsvp h3{font-size:18px}
.rsvp button[type=submit]{background:var(--rose);color:#fff}
.rsvp input[type=radio]{accent-color:var(--rose)}
.giftbar{display:inline-block;background:var(--wine);color:#fff;padding:8px 22px;font-size:18px;margin-bottom:16px}
.gift-ic{width:84px;height:84px;margin:0 auto 8px;color:var(--rose)}
.gift-card{margin-top:10px}
.gift-label{font-size:19.5px}
.gift-owner{font-size:19.5px;font-weight:600}
.gift-qr{width:120px;height:120px;margin:8px auto}
.thanks{font-family:var(--thanks);font-size:44px;color:var(--wine);padding:20px 0 70px}
`;

export function renderBachLuaHtml(config: WeddingConfig, guestName = 'Quý Khách'): string {
  const v = buildView(config, guestName);
  const q = photoQueue(v, [v.photos.hero, v.photos.bride, v.photos.groom]);
  const heroPhoto = v.photos.hero || q.next();
  const pair = q.take(2);
  const tlBg = q.next();
  const g = v.groom;
  const b = v.bride;
  const fam = (title: string, p: typeof g) =>
    `<div data-anim="${title === 'Nhà gái' ? 'fadeInLeft' : 'fadeInRight'}"><h3>${title}</h3>${p.father ? `<p>Ông. ${p.father}</p>` : ''}${p.mother ? `<p>Bà. ${p.mother}</p>` : ''}</div>`;
  const hasFam = !!(g.father || g.mother || b.father || b.mother);

  const person = (p: typeof g, photo: string, rev: boolean) =>
    `<div class="person${rev ? ' rev' : ''}"><div class="ph" data-anim="${rev ? 'fadeInRight' : 'fadeInLeft'}">${img(photo, `Ảnh ${p.role.toLowerCase()} ${p.name}`)}</div><div data-anim="${rev ? 'fadeInLeft' : 'fadeInRight'}"><p class="role">${p.role}</p><p class="nm">${p.fullName}</p></div></div>`;

  const body = `
<div class="page">
  <header class="hero">
    ${img(heroPhoto, `Ảnh cưới ${g.name} và ${b.name}`, '', true)}
    <p class="guest">Trân trọng kính mời ${v.guest}</p>
    <div class="hero-in">
      <p class="married" data-anim="fadeInRight">We get married!</p>
      <h1 class="names" data-anim="fadeInLeft">${b.name.toUpperCase()}<i>&amp;</i>${g.name.toUpperCase()}</h1>
      ${v.hasDate ? `<p class="date" data-anim="zoomIn">${v.day}.${v.month}.${v.yearStr}</p>` : ''}
      <p class="become" data-anim="fadeInUp">We will become husband and wife in</p>
    </div>
    ${countdownHtml(v)}
  </header>

  <main>
    ${pair.length === 2 ? `<div class="pair" aria-hidden="true"><span data-anim="fadeInLeft">${img(pair[0], '')}</span><span data-anim="fadeInRight">${img(pair[1], '')}</span></div>` : ''}
    <section class="sec" data-after-open>
      <p class="save" data-anim="zoomIn"><b>SAVE</b><i>the</i><b>DATE</b></p>
      ${hasFam ? `<div class="fam">${fam('Nhà gái', b)}<hr/>${fam('Nhà trai', g)}</div>` : ''}
      <p class="lead" data-anim="fadeInUp">Thân mời đến dự lễ thành hôn của chúng mình!</p>
      <p class="couple" data-anim="fadeInUp">${b.fullName}<i>&amp;</i>${g.fullName}</p>
      ${v.hasDate ? `<p class="when-lead" data-anim="fadeInUp">Được tổ chức vào lúc</p>
      <p class="when" data-anim="zoomIn">${v.time} - ${v.weekday.toUpperCase()}<br/>${v.day}.${v.month}.${v.yearStr}</p>
      ${v.lunar ? `<p class="lunar">${v.lunar}</p>` : ''}
      <div class="cal-card" data-anim="fadeInUp"><span class="clip" aria-hidden="true"></span>${calendarHtml(v)}</div>` : ''}
    </section>

    ${v.venue ? `<section class="sec" style="padding-top:10px">
      <p class="venue" data-anim="fadeInUp">Địa điểm:<br/>${v.venue}${v.address ? `<br/>${v.address}` : ''}</p>
      ${mapHtml(v)}
    </section>` : ''}

    ${v.photos.bride || v.photos.groom ? `<section class="sec" style="padding-top:10px">
      ${v.photos.bride ? person(b, v.photos.bride, false) : ''}
      ${v.photos.groom ? person(g, v.photos.groom, true) : ''}
    </section>` : ''}

    ${v.schedule.length ? `<section class="tline">
      ${tlBg ? `<div class="tline-bg">${img(tlBg, '')}</div>` : ''}
      <div class="tline-in">
        <h2 data-anim="zoomIn">TIMELINE</h2>
        <ol class="trow">${v.schedule.slice(0, 5).map((r, i) => `<li data-anim="fadeInUp"><span class="ic" aria-hidden="true">${iconFor(i)}</span><span class="dot" aria-hidden="true">${iconFor(4)}</span><time>${r.time}</time><span>${r.title}</span></li>`).join('')}</ol>
      </div>
    </section>` : ''}

    <section class="sec">
      <p class="note" data-anim="fadeInUp">Hãy xác nhận sự có mặt của bạn để chúng mình chuẩn bị đón tiếp một cách chu đáo nhất. Trân trọng!</p>
      ${rsvpHtml(v)}
    </section>

    ${v.gifts.length ? `<section class="sec" style="padding-top:0">
      <p class="giftbar" data-anim="fadeInUp">Hộp mừng cưới</p>
      <div class="gift-ic loop-wobble" aria-hidden="true">${iconFor(5)}</div>
      ${giftsHtml(v)}
    </section>` : ''}

    <p class="sec thanks" data-anim="zoomIn">Thank you!</p>
  </main>
</div>`;

  return documentHtml({ title: `${g.name} &amp; ${b.name} - Thiệp cưới`, fonts: FONTS, css: CSS, body, theme: BACH_LUA_ID, cover: coverGateHtml(v, { color: '#6e2b2f', script: "'Great Vibes',cursive", brideFirst: true }) });
}
