import type { WeddingConfig } from '../types';
import { buildView, countdownHtml, documentHtml, giftsHtml, HEART_PATH, img, photoQueue, rsvpHtml } from './shared';

/**
 * Mẫu Đồi Cỏ Rêu, dựng lại 1:1 theo mẫu CineLove "thiep-cuoi-48" (đo ở khổ 375px, cao 6843px):
 * nền giấy kem vân sợi, chữ xanh rêu #3a4a3a; đầu thiệp là phong bì rêu khép dấu sáp đồng trôi nhẹ với dòng
 * "Chạm để mở thiệp"; ảnh đồi cỏ; hai họ; tên lớn có cành lan; tên khách; giờ, ngày số lớn; nơi làm lễ và nút chỉ
 * đường phập phồng; ảnh "All of me loves All of you"; polaroid chú rể, cô dâu lắc nhẹ; Our story; lịch trên nền
 * ảnh; Timeline biểu tượng nét; khối ảnh và câu chữ; đếm ngược ô rêu; ALBUM of LOVE; hồi âm; quà mừng; cảm ơn.
 * Font: Quicksand, Playfair Display, Monsieur La Doulaise giữ đúng bản gốc; Aquarelle/HoaTay1/Summerfun →
 * Dancing Script, Soul Note Display → Cormorant Garamond in hoa, Carlytte → Corinthia, Scarlet Bradley → Prata,
 * Signora → Moon Dance, The Artisan → Ephesis. Hoa lan: tranh Curtis's Botanical Magazine (phạm vi công cộng).
 */
export const DOI_CO_REU_ID = 'doi-co-reu';

const FONTS =
  'family=Quicksand:ital,wght@0,400;0,500;0,700;1,400&family=Playfair+Display&family=Monsieur+La+Doulaise&family=Dancing+Script:wght@400;500&family=Cormorant+Garamond:wght@600&family=Corinthia:wght@700&family=Prata&family=Moon+Dance&family=Ephesis';

const O = '/assets/orchid';
const CSS = `
:root{--g:#3a4a3a;--g2:#465c3d;--o:#4b5320;--q:'Quicksand',sans-serif;--pf:'Playfair Display',serif;--mld:'Monsieur La Doulaise',cursive;--ds:'Dancing Script',cursive;--cg:'Cormorant Garamond',serif;--co:'Corinthia',cursive;--pr:'Prata',serif;--md:'Moon Dance',cursive;--ep:'Ephesis',cursive}
body{background:#e6e3da;font-family:var(--q);color:var(--g)}
.page{position:relative;background:#f4f1ea url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.55' numOctaves='3' seed='9'/%3E%3CfeColorMatrix values='0 0 0 0 .5 0 0 0 0 .46 0 0 0 0 .38 0 0 0 .08 0'/%3E%3C/filter%3E%3Crect width='200' height='200' filter='url(%23n)'/%3E%3C/svg%3E");overflow:hidden}
.c{text-align:center}
.fl{position:absolute;pointer-events:none;background:center/contain no-repeat}
.tall{background-image:url(${O}/orchid-tall.webp)}
.spray{background-image:url(${O}/orchid-spray.webp)}
.cluster{background-image:url(${O}/orchid-cluster.webp)}
.cover{position:relative;height:496px}
.cover .so{position:absolute;top:0;left:0;right:15px;font-family:var(--ds);font-size:48.75px;line-height:87px;color:var(--g2)}
.envw{position:absolute;top:171px;left:49px;width:276px;height:184px;text-decoration:none}
.envw .bx{position:absolute;inset:0;background:#3c4e34;border-radius:0 0 6px 6px;box-shadow:0 4px 20px rgba(0,0,0,.2)}
.envw svg{position:absolute;inset:0;width:100%;height:100%}
.envw .seal{position:absolute;top:74px;left:120px;width:36px;height:36px}
.shadow{position:absolute;top:388px;left:40px;width:295px;height:16px;border-radius:50%;background:radial-gradient(rgba(0,0,0,.18),transparent 70%)}
.tap{position:absolute;top:412px;left:9px;right:6px;font-family:var(--md);font-size:24px;color:#4b5320;text-decoration:none}
.wide{display:block;height:247px}
.wide img,.pz img,.calp img,.duo img,.alb img,.endp img{width:100%;height:100%;object-fit:cover;display:block}
.fam{display:grid;grid-template-columns:1fr 30px 1fr;margin-top:30px;font-size:14.25px;line-height:18px}
.fam h3{font-weight:700;font-size:19.5px;line-height:25px}
.fam .l{text-align:right}.fam .r{text-align:left}
.fam i{font-style:italic}
.fam .mid{position:relative;display:grid;justify-items:center}
.fam .mid span{width:13px;height:52px;margin-top:4px;background:#3a4a3a;border-radius:2px}
.nmb{position:relative;height:150px;margin-top:22px;font-family:var(--cg);font-weight:600;font-size:36px;text-transform:uppercase;color:var(--g)}
.nmb p{position:absolute}
.kinh{font-family:Tinos,'Times New Roman',serif;font-size:16.5px;text-transform:uppercase;margin-top:6px}
.guest{font-family:var(--co);font-weight:700;font-size:40px;color:#c71515;line-height:50px}
.thamdu{font-family:var(--pf);font-size:19.5px;text-transform:uppercase;line-height:26px;color:#4b5320;margin-top:14px}
.tm{font-size:22.5px;margin-top:22px}
.drow{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;margin:8px 4px 0;font-size:27.75px;line-height:40px}
.drow span{border-top:1px solid var(--g);border-bottom:1px solid var(--g)}
.drow b{font-weight:400;font-size:50px;padding:0 10px}
.lun{font-size:15.75px;color:#333;margin-top:12px}
.at{font-weight:700;font-size:16.5px;margin-top:14px}
.pl{font-family:var(--pr);font-size:31.5px;text-transform:uppercase;line-height:45px;margin-top:6px}
.pa{font-size:14.25px}
.go{display:inline-flex;align-items:center;gap:6px;margin-top:10px;font-family:var(--pr);font-size:24.75px;text-transform:uppercase;color:var(--g);text-decoration:none}
.go svg{width:22px;height:28px}
.pz{position:relative;display:block;height:612px;margin-top:60px}
.pz p{position:absolute;font-family:var(--ds);font-size:40.5px;color:#faf7f7;text-shadow:0 2px 8px rgba(0,0,0,.3)}
.duo{position:relative;height:500px;margin-top:20px}
.duo .pol{position:absolute;background:#fff;padding:9px 9px 22px;box-shadow:0 8px 16px -8px rgba(0,0,0,.45)}
.duo .t{position:absolute;width:136px;text-align:center}
.duo .t span{display:block;font-family:var(--ds);font-size:22px;color:#333}
.duo .t b{display:block;font-family:var(--ds);font-weight:500;font-size:36px;color:#4b5320;line-height:43px}
.story h2{font-family:var(--mld);font-weight:400;font-size:58.5px;line-height:91px;color:#4b5320}
.story p{font-size:14.25px;line-height:25.9px;color:#4b5320;padding:0 20px;font-weight:500}
.calp{position:relative;height:530px;margin-top:40px;color:#fff}
.calp img{filter:brightness(.62) saturate(1.1)}
.calp .mh{position:absolute;top:245px;right:40px;font-family:var(--ds);font-size:34px}
.calp .cal{position:absolute;left:10px;right:10px;bottom:16px;gap:0}
.calp .cal-h{display:none}
.calp .cal-d{height:34px;font-size:13px}
.calp .cal-d.is-day i{font-size:40px;color:#d32b2b}
.tlh{font-family:var(--ds);font-size:45.75px;margin-top:40px;color:#4b5320}
.tl{display:grid;grid-template-columns:repeat(var(--n),1fr);margin-top:14px;text-align:center;font-family:Arial,sans-serif;font-size:15px;line-height:25.5px;color:#4b5320}
.tl svg{display:block;height:80px;width:90px;margin:0 auto 6px}
.mix{display:grid;grid-template-columns:183px 1fr;height:180px;margin-top:40px;position:relative}
.mix .p{height:180px}
.mix .t{background:#566a46;color:#faf7f7;display:grid;place-items:center;text-align:center;font-family:var(--ep);font-size:19px;line-height:22px;padding:0 10px}
.cdh{font-family:var(--ds);font-size:47.25px;margin-top:60px;color:#4b5320}
.cd{display:flex;justify-content:center;gap:20px;margin-top:10px}
.cd-cell{display:grid;width:53px;height:53px;align-content:center;background:var(--g2);color:#fff;border-radius:4px;font-family:Arial,sans-serif;font-size:10.5px;line-height:16px}
.cd-cell b{font-weight:400}
.albh{position:relative;height:150px;margin-top:50px;color:#4b5320}
.albh span{position:absolute;font-family:var(--pf);font-size:48.75px}
.albh i{position:absolute;font-family:var(--mld);font-style:normal;font-size:47px}
.alb{position:relative;height:1100px;margin-top:4px}
.alb span{position:absolute;box-shadow:0 3px 8px -4px rgba(0,0,0,.3)}
.ask{padding:0 28px;font-size:14.25px;line-height:22px;margin-top:30px;color:#3a4a3a}
.rsvp-box{width:231px;margin:26px auto 0;background:#fff;border:1px solid #e0e0e0;border-radius:5px;box-shadow:0 2px 10px rgba(0,0,0,.1);padding:16px 16px 14px;font-family:Arial,sans-serif}
.rsvp{gap:8px;color:#333}
.rsvp h3{font-size:14.5px;font-weight:700}
.rsvp label,.rsvp fieldset{font-size:10.5px}
.rsvp input[type=text],.rsvp select,.rsvp textarea{padding:7px 9px;font-size:11px;border-color:#e0e0e0;border-radius:4px}
.rsvp button[type=submit]{background:var(--g);color:#fff;border-radius:4px;font-size:10.5px;font-weight:400;padding:6px}
.gm{font-family:var(--ds);font-size:34px;margin-top:60px;color:#4b5320}
.giftb{display:block;width:90px;height:90px;margin:14px auto 0;border:0;background:none;padding:0;cursor:pointer}
.gift-list{padding:0 18px}
.gift-card{background:#fff;border-radius:10px;padding:12px;margin-top:12px;text-align:center}
.gift-qr{width:140px;height:140px;margin:8px auto}
.endp{position:relative;height:300px;margin-top:30px}
.endp p{position:absolute;top:10px;left:10px;right:10px;color:#fff;font-size:12px;line-height:18px;text-align:center;text-shadow:0 1px 4px rgba(0,0,0,.6)}
.thx{font-family:var(--ds);font-size:40px;color:#4b5320;padding:40px 0 60px}
`;

const HEART = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${HEART_PATH}" fill="currentColor"/></svg>`;
const ENV = `<svg viewBox="0 0 276 184" aria-hidden="true"><path d="M0 0L138 100L276 0" fill="none" stroke="#2f3e29" stroke-width="1.2"/><path d="M0 184L112 86M276 184L164 86" stroke="#2f3e29" stroke-opacity=".6"/></svg>`;
const SEAL = `<svg class="seal" viewBox="0 0 36 36" aria-hidden="true"><defs><radialGradient id="cu" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="#e7b07a"/><stop offset=".55" stop-color="#b56d3c"/><stop offset="1" stop-color="#7a4220"/></radialGradient></defs><path d="M18 1.4C22 1.2 24.4 3.4 27.6 5C31.4 6.8 34 10.4 33.6 15C34.8 19 33 23 30.6 26.2C28 30 23.6 33 18.6 33.2C13.8 33.6 9.4 31.6 6.6 28.6C3.4 25.6 1.6 21 2.2 16.4C2 12 4.4 8.2 7.6 5.6C10.6 3 14 1.6 18 1.4Z" fill="url(#cu)"/><circle cx="18" cy="17.5" r="9" fill="none" stroke="#6b3a1a" stroke-opacity=".5"/><path transform="translate(12 11.6) scale(.5)" d="${HEART_PATH}" fill="#8e4f26"/></svg>`;
const PIN = `<svg viewBox="0 0 22 28" aria-hidden="true"><path d="M11 1C5.5 1 1 5.4 1 11c0 7.4 10 16 10 16s10-8.6 10-16C21 5.4 16.5 1 11 1z" fill="#2f7a3e"/><circle cx="11" cy="11" r="4" fill="#fff"/></svg>`;
/** Biểu tượng nét: máy ảnh, ly chạm, nhẫn. */
const TL = [
  '<svg viewBox="0 0 90 80" fill="none" stroke="#333" stroke-width="2" stroke-linejoin="round"><rect x="10" y="26" width="70" height="44" rx="6"/><path d="M30 26l6-10h18l6 10"/><circle cx="45" cy="48" r="14"/><circle cx="45" cy="48" r="7"/><path d="M68 34h4"/><path transform="translate(62 2) scale(.45)" d="' + HEART_PATH + '" fill="#e0303c" stroke="none"/></svg>',
  '<svg viewBox="0 0 90 80" fill="none" stroke="#333" stroke-width="2" stroke-linecap="round"><path d="M26 10l10 0 2 22a7 7 0 0 1-14 0zM31 39v26M24 66h14"/><path d="M54 10h10l2 22a7 7 0 0 1-14 0zM59 39v26M52 66h14"/><path d="M28 18h8M56 18h8"/><path transform="translate(38 0) scale(.4)" d="' + HEART_PATH + '" fill="#e0303c" stroke="none"/></svg>',
  '<svg viewBox="0 0 90 80" fill="none" stroke="#333" stroke-width="2"><circle cx="36" cy="48" r="20"/><circle cx="56" cy="48" r="20"/><path d="M40 22l6-8 6 8-6 6z"/><path transform="translate(16 4) scale(.35)" d="' + HEART_PATH + '" fill="#e0303c" stroke="none"/><path transform="translate(64 6) scale(.35)" d="' + HEART_PATH + '" fill="#e0303c" stroke="none"/></svg>',
];
const GIFT = `<svg viewBox="0 0 90 90" aria-hidden="true"><rect x="14" y="40" width="62" height="44" fill="#f4a9b6" stroke="#d46f86" stroke-width="2"/><rect x="10" y="28" width="70" height="14" fill="#f7bfca" stroke="#d46f86" stroke-width="2"/><rect x="40" y="28" width="10" height="56" fill="#f7d36a"/><path d="M45 28c-12-16-28-12-24-2 3 6 16 4 24 2zM45 28c12-16 28-12 24-2-3 6-16 4-24 2z" fill="#f7d36a" stroke="#d9a637" stroke-width="1.5"/></svg>`;

export function renderDoiCoReuHtml(config: WeddingConfig, guestName = 'Quý Khách'): string {
  const v = buildView(config, guestName);
  const q = photoQueue(v, [v.photos.hero, v.photos.groom, v.photos.bride]);
  const w1 = v.photos.hero || q.next();
  const pz = q.next();
  const groomP = v.photos.groom || q.next();
  const brideP = v.photos.bride || q.next();
  const calP = q.next();
  const mixP = q.next();
  const albTop = q.next();
  const alb = q.take(7);
  const endP = q.next();
  const g = v.groom;
  const b = v.bride;
  const alt = `Ảnh cưới ${g.name} và ${b.name}`;
  const par = (x: typeof g) => `${x.father ? `Ông . ${x.father}<br/>` : ''}${x.mother ? `Bà . ${x.mother}` : ''}`;
  const sched = v.schedule.slice(0, 3);

  let cal = '';
  if (v.hasDate) {
    const lead = (new Date(v.year, v.monthIndex, 1).getDay() + 6) % 7;
    const days = new Date(v.year, v.monthIndex + 1, 0).getDate();
    const cells: string[] = [];
    for (let i = 0; i < lead; i++) cells.push('<span class="cal-d is-empty" aria-hidden="true"></span>');
    for (let n = 1; n <= days; n++) cells.push(n === v.dayNum ? `<span class="cal-d is-day" aria-label="Ngày cưới ${n}"><i aria-hidden="true">${HEART}</i><b>${n}</b></span>` : `<span class="cal-d">${n}</span>`);
    cal = `<section class="calp" data-anim="fadeIn">${calP ? img(calP, alt) : ''}<p class="mh">Tháng ${Number(v.month)}</p><div class="cal" role="group" aria-label="Lịch tháng ${Number(v.month)} năm ${v.yearStr}">${cells.join('')}</div></section>`;
  }

  const albPos = [
    'top:0;left:9px;width:357px;height:235px',
    'top:239px;left:9px;width:169px;height:176px',
    'top:239px;left:188px;width:177px;height:233px',
    'top:425px;left:7px;width:174px;height:251px',
    'top:483px;left:189px;width:177px;height:250px',
    'top:686px;left:1px;width:174px;height:298px',
    'top:744px;left:194px;width:177px;height:106px',
    'top:862px;left:194px;width:177px;height:118px',
  ];
  const albAll = [albTop, ...alb].filter(Boolean) as string[];

  const body = `
<div class="page">
  <section class="cover">
    <p class="so c" data-anim="fadeIn">Save our date</p>
    <span class="fl tall" style="top:24px;left:-6px;width:62px;height:120px;scale:-1 1" data-anim="fadeIn" aria-hidden="true"></span>
    <span class="fl spray" style="top:44px;left:300px;width:80px;height:60px" data-anim="fadeIn" aria-hidden="true"></span>
    <a class="envw a-float" href="#tiep" aria-label="Mở thiệp"><span class="bx"></span>${ENV}${SEAL}</a>
    <span class="shadow"></span>
    <a class="tap c" href="#tiep">Chạm để mở thiệp</a>
  </section>
  <div id="tiep" data-after-open>${w1 ? `<span class="wide" data-anim="fadeIn">${img(w1, alt, '', true)}</span>` : ''}</div>
  <div class="fam" data-anim="fadeInUp"><div class="l"><h3>Nhà Trai</h3>${par(g)}</div><div class="mid">${HEART.replace('<svg', '<svg style="width:19px;height:22px;color:#e0303c"')}<span class="a-pulse"></span></div><div class="r"><h3>Nhà Gái</h3>${par(b)}</div></div>
  <div class="nmb"><p style="top:14px;left:20px" data-anim="fadeInLeft">${g.name}</p><p style="top:63px;left:0;right:0;text-align:center;font-size:40px" data-anim="zoomIn">&amp;</p><p style="top:116px;right:34px;text-align:right" data-anim="fadeInRight">${b.name}</p>
    <span class="fl spray a-float" style="top:0;left:190px;width:176px;height:92px;animation-duration:4s" aria-hidden="true"></span></div>
  <p class="kinh c" data-anim="fadeInUp">Trân trọng kính mời</p>
  <p class="guest c" data-anim="fadeIn">${v.guest}</p>
  <p class="thamdu c" data-anim="fadeInUp">Tham dự tiệc chung vui<br/>cùng gia đình chúng tôi</p>
  ${v.hasDate ? `<p class="tm c" data-anim="fadeInUp">${v.time.replace(':', ' : ')} , ${v.weekday.toUpperCase()}</p>
  <div class="drow c" data-anim="zoomIn"><span>THÁNG ${v.month}</span><b>${v.day}</b><span>NĂM ${v.yearStr}</span></div>
  ${v.lunar ? `<p class="lun c">${v.lunar}</p>` : ''}` : ''}
  ${v.venue || v.address ? `<p class="at c" data-anim="fadeInUp">Hôn Lễ được tổ chức tại</p><p class="pl c" data-anim="fadeInUp">${v.venue || ''}</p>${v.address ? `<p class="pa c">${v.address}</p>` : ''}` : ''}
  ${v.mapUrl ? `<p class="c"><a class="go a-pulse" style="animation-duration:1s" href="${v.mapUrl}" target="_blank" rel="noopener">${PIN}Chỉ đường</a></p>` : ''}
  <div style="position:relative;height:0"><span class="fl spray" style="top:-10px;left:-12px;width:150px;height:78px;scale:-1 1" aria-hidden="true"></span></div>
  ${pz ? `<span class="pz" data-anim="fadeIn">${img(pz, alt)}<p style="top:9px;left:5px" data-anim="fadeIn">All of me loves</p><p style="top:52px;left:123px" data-anim="fadeIn">All of you</p></span>` : ''}
  ${groomP || brideP ? `<section class="duo">
    <span class="fl tall" style="top:-34px;left:-20px;width:139px;height:227px" aria-hidden="true"></span>
    ${groomP ? `<span class="pol a-wiggle" style="top:0;left:45px;width:182px;height:212px">${img(groomP, `Chú rể ${g.name}`)}</span>` : ''}
    <p class="t" style="top:7px;left:231px" data-anim="fadeIn"><span>Chú rể</span><b>${g.name}</b></p>
    <span class="fl spray" style="top:130px;left:155px;width:150px;height:112px" aria-hidden="true"></span>
    ${brideP ? `<span class="pol a-wiggle" style="top:180px;left:147px;width:216px;height:238px;animation-delay:-1s">${img(brideP, `Cô dâu ${b.name}`)}</span>` : ''}
    <p class="t" style="top:242px;left:24px" data-anim="fadeIn"><span>Cô dâu</span><b>${b.name}</b></p>
    <span class="fl tall" style="top:334px;left:235px;width:131px;height:214px" aria-hidden="true"></span>
  </section>` : ''}
  <section class="story c"><h2 data-anim="fadeIn">Our story</h2><p data-anim="fadeInUp">${v.quote || 'Mọi thứ bắt đầu từ một lời chào giản đơn, nhưng đã thay đổi cả cuộc đời chúng tôi. Qua những khoảnh khắc cười đùa, những buổi tối ấm áp bên nhau, chúng tôi đã cùng nhau lớn lên, học hỏi và yêu thương. Hôm nay, chúng tôi hân hoan chia sẻ hành trình này với những người thân yêu, và mong chờ được cùng các bạn ăn mừng tình yêu của chúng tôi.'}</p></section>
  ${cal}
  ${sched.length ? `<p class="tlh c" data-anim="fadeIn">Timeline</p><div class="tl" style="--n:${sched.length}">${sched.map((s, i) => `<div data-anim="fadeInUp">${TL[i % TL.length]}${s.time}<br/>${s.title}</div>`).join('')}</div>` : ''}
  ${mixP ? `<section class="mix"><span class="p" data-anim="fadeInLeft">${img(mixP, alt)}</span><p class="t" data-anim="fadeIn">Being with you turns ordinary moments into timeless memories</p><span class="fl tall" style="top:112px;left:160px;width:86px;height:150px" aria-hidden="true"></span></section>` : ''}
  ${v.iso ? `<p class="cdh c" data-anim="fadeIn">Countdown</p>${countdownHtml(v)}` : ''}
  ${albAll.length ? `<div class="albh"><span style="top:0;left:20px" data-anim="fadeIn">ALBUM</span><i style="top:52px;left:100px" data-anim="fadeIn">of</i><span style="top:68px;left:190px" data-anim="fadeIn">LOVE</span></div>
  <div class="alb" style="height:${albAll.length > 5 ? 990 : 740}px">${albAll.map((x, i) => `<span style="${albPos[i]}" data-anim="${i % 2 ? 'fadeInRight' : 'fadeInLeft'}">${img(x, alt)}</span>`).join('')}</div>` : ''}
  <p class="ask c" data-anim="fadeInUp">Hãy xác nhận sự có mặt của ${v.guest} để chúng mình chuẩn bị đón tiếp một cách chu đáo nhất.<br/>Trân trọng!</p>
  <div class="rsvp-box" data-anim="fadeInUp">${rsvpHtml(v)}</div>
  ${v.gifts.length ? `<p class="gm c" data-anim="fadeIn">Hộp mừng cưới</p><button type="button" class="giftb a-wobble" data-gift-toggle aria-expanded="false" aria-controls="gift-list" aria-label="Xem thông tin mừng cưới">${GIFT}</button><div class="gift-list" id="gift-list">${giftsHtml(v)}</div>` : ''}
  ${endP ? `<div class="endp" data-anim="fadeIn">${img(endP, alt)}<p>Cảm ơn ${v.guest} đã dành tình cảm cho chúng mình! Sự hiện diện của ${v.guest} chính là món quà ý nghĩa nhất, và chúng mình vô cùng trân quý khi được cùng ${v.guest} chia sẻ niềm hạnh phúc trong ngày trọng đại này.</p></div>` : ''}
  <p class="thx c" data-anim="fadeInUp">Thankyou !</p>
</div>`;

  return documentHtml({ title: `${g.name} &amp; ${b.name} - Thiệp cưới`, fonts: FONTS + '&family=Tinos', css: CSS, body, theme: DOI_CO_REU_ID, noCover: true });
}
