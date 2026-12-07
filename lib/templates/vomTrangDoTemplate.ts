import type { WeddingConfig } from '../types';
import { buildView, countdownHtml, documentHtml, HEART_PATH, img, photoQueue, rsvpHtml, giftsHtml } from './shared';

/**
 * Mẫu Vòm Trắng Đỏ, dựng lại 1:1 theo mẫu CineLove "thiep-cuoi-46" (đo ở khổ 375px, cao 5166px):
 * dải đỏ đô #631717 với ảnh khung vòm trắng, chữ cong "I LOVE YOU", lịch hai buổi lễ; chữ WEDDING;
 * hai họ có chữ 囍; ba ảnh khung trắng; giờ cưới; hai thẻ tiệc nhà trai, nhà gái; lịch tháng có tim;
 * các khối ảnh đôi với câu chữ tiếng Anh; ảnh lớn có đếm ngược ô đỏ; khung LOVE; hồi âm; hộp quà lắc lư.
 * Font: Quicksand giữ đúng bản gốc; Scarlet Bradley → Prata, BucThu/HoaTay1/Aquarelle → Dancing Script,
 * Chillatos → Birthstone, Belinda Avenue → Imperial Script. Nét hoa hồng, đường xoắn, hộp quà vẽ SVG.
 */
export const VOM_TRANG_DO_ID = 'vom-trang-do';

const FONTS =
  'family=Quicksand:wght@500;700&family=Prata&family=Dancing+Script:wght@500;600&family=Birthstone&family=Imperial+Script&family=Noto+Serif+SC:wght@700';

const CSS = `
:root{--w:#631717;--cr:#faf5f5;--pr:'Prata',serif;--q:'Quicksand',sans-serif;--ds:'Dancing Script',cursive;--bs:'Birthstone',cursive;--is:'Imperial Script',cursive}
body{background:#efe7e7;font-family:var(--q);font-weight:500;color:#000}
.page{background:#fff;overflow:hidden}
.c{text-align:center}
.wband{background:var(--w);color:#f0f0f0}
.top{position:relative;height:362px}
.top .std{position:absolute;top:8px;left:0;right:0;font-size:16.5px;letter-spacing:.02em}
.arch{position:absolute;top:69px;left:29px;width:229px;height:359px;background:#fff;padding:7px;border-radius:115px 115px 0 0;box-shadow:0 10px 20px -12px rgba(0,0,0,.45);z-index:2}
.arch img{width:100%;height:100%;object-fit:cover;border-radius:108px 108px 0 0}
.ily{position:absolute;top:0;left:-4px;width:130px;height:150px;z-index:3;pointer-events:none}
.rose{position:absolute;pointer-events:none}
.ev{position:absolute;right:2px;width:122px;text-align:center;font-family:var(--pr);font-size:10.5px;line-height:16px}
.ev b{display:block;font-weight:400;font-size:11.25px;line-height:17px;border-bottom:1px solid rgba(240,240,240,.7);padding-bottom:3px;margin-bottom:3px}
.wed{margin-top:92px;font-family:var(--pr);font-size:44px;letter-spacing:.12em;color:var(--w);position:relative}
.wed svg{position:absolute;top:-4px;right:58px;width:26px;height:30px}
.fam{display:grid;grid-template-columns:1fr 26px 1fr;align-items:start;margin:24px 14px 0}
.fam .l{text-align:right}.fam .r{text-align:left}
.fam h3{font-family:var(--pr);font-weight:400;font-size:19.5px;line-height:23px}
.fam p{font-size:11.25px;line-height:20px}
.fam small{display:block;font-size:8.5px;line-height:15px}
.hy{display:inline-grid;place-items:center;color:#c4161c;font-family:'Noto Serif SC',serif;font-weight:700;line-height:1}
.nm{display:grid;grid-template-columns:1fr 26px 1fr;align-items:center;margin:8px 4px 0;font-family:var(--ds);font-weight:600;font-size:22.5px;color:var(--w);line-height:31px}
.tm{font-family:var(--ds);font-size:26.25px;margin-top:20px;line-height:31px}
.tm+p{font-size:9px;font-weight:700;text-transform:uppercase;margin-top:4px}
.trio{position:relative;height:170px;margin-top:14px}
.trio span{position:absolute;background:#fff;padding:3px;box-shadow:0 6px 12px -6px rgba(0,0,0,.5)}
.trio img{width:100%;height:100%;object-fit:cover;display:block}
.at{font-size:9px;margin-top:6px}
.trow{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;margin:4px 30px 0;font-family:var(--pr);color:var(--w);font-size:17.25px}
.trow b{font-weight:400;font-size:21px;border-left:1px solid var(--w);border-right:1px solid var(--w);padding:0 10px}
.small{font-size:11.25px;margin-top:8px}
.big{font-family:var(--pr);font-size:20.25px;color:var(--w);margin-top:8px}
.go{display:inline-block;margin-top:10px;padding:0 22px;line-height:19px;border-radius:999px;background:var(--w);color:var(--cr);font-size:11.25px;text-decoration:none}
.parties{display:grid;grid-template-columns:1fr 1fr;gap:30px;margin-top:40px}
.pt{position:relative;padding-top:6px}
.pt h4{display:inline-block;background:var(--w);color:var(--cr);font-family:var(--pr);font-weight:400;font-size:13.5px;line-height:19px;padding:2px 10px}
.pt .bd{padding:12px 14px 0;font-size:11.25px;line-height:17px}
.pt .bd b{font-weight:700}
.pt.l .bd{border-left:2px solid var(--w);margin-left:12px;text-align:left}
.pt.r{text-align:right}.pt.r .bd{border-right:2px solid var(--w);margin-right:12px;text-align:right}
.calh{margin-top:44px;padding:8px 6px 60px;font-family:var(--pr);font-size:19.5px;color:var(--cr)}
.calw{position:relative;margin:-50px 8px 0;background:#fff;box-shadow:0 10px 20px -10px rgba(0,0,0,.35);padding:16px 6px 10px}
.calw .cal{gap:0}
.calw .cal-h{display:none}
.calw .cal-d{height:48px;font-size:12px}
.calw .cal-d.is-day i{font-size:46px;color:#e0262e}
.sep{height:3px;background:var(--w);margin:28px 0 0}
.ily2{position:relative;height:620px;margin-top:28px}
.ily2 .tall{position:absolute;top:52px;left:0;width:164px;height:397px}
.ily2 .tall img,.ily2 .rt img,.ily2 .gp img,.full img,.lv img{width:100%;height:100%;object-fit:cover;display:block}
.ily2 .box{position:absolute;top:0;right:0;width:194px;height:520px;background:var(--w)}
.ily2 .rt{position:absolute;left:186px;width:171px;height:229px}
.ily2 .cap1{position:absolute;top:233px;left:170px;width:205px;color:var(--cr);font-size:15.75px}
.ily2 .ww{position:absolute;top:475px;left:166px;width:220px;color:var(--cr);font-family:var(--bs);font-size:30px}
.ily2 .q{position:absolute;top:458px;left:0;width:165px;font-size:12px;line-height:15px}
.ily2 .q2{position:absolute;top:484px;left:178px;width:190px;color:var(--cr);font-size:9.75px;line-height:12px}
.hn{padding:14px 20px 18px;font-family:var(--ds);font-size:19px;line-height:26px}
.grid4{position:relative;display:grid;grid-template-columns:152px 151px;justify-content:center;gap:12px 13px;padding:18px 0 10px}
.grid4 span{height:203px;box-shadow:0 6px 12px -6px rgba(0,0,0,.4)}
.withyou{position:relative;padding:28px 14px 24px}
.withyou h3{font-family:var(--pr);font-weight:400;font-size:19.5px;color:var(--w);letter-spacing:.04em}
.withyou p{font-size:12px;line-height:19.4px;margin-top:10px}
.lbl{display:block;width:max-content;max-width:90%;margin:0 auto;background:var(--w);color:var(--cr);font-size:11.25px;line-height:18px;padding:6px 12px}
.st{display:grid;gap:0;margin:0 13px}
.st span{height:230px}
.st img{width:100%;height:100%;object-fit:cover;display:block}
.full{position:relative;height:496px;margin-top:36px}
.full .cd{position:absolute;top:172px;right:4px;display:grid;gap:19px}
.full .cd-cell{display:grid;width:53px;height:38px;align-content:center;border-radius:4px;background:var(--w);color:#fff;font-family:Arial,sans-serif;font-size:10.5px;line-height:15px}
.full .cd-cell b{font-weight:400}
.lv{position:relative;height:350px;margin-top:20px;background:var(--w);padding:17px 42px 0}
.lv span.ph{display:block;height:338px;position:relative;z-index:1}
.lv i{position:absolute;top:10px;color:#fff;font-style:normal;font-family:var(--pr);font-size:19.5px;writing-mode:vertical-rl;letter-spacing:.1em}
.rs{position:relative;padding:60px 0 0}
.rsvp-box{position:relative;z-index:1;width:225px;margin:0 auto;background:#fff;border:1px solid #e0e0e0;border-radius:5px;box-shadow:0 2px 10px rgba(0,0,0,.1);padding:16px 16px 14px;font-family:Arial,sans-serif}
.rsvp{gap:8px;color:#333}
.rsvp h3{font-size:14.5px;font-weight:700}
.rsvp label,.rsvp fieldset{font-size:10.5px}
.rsvp input[type=text],.rsvp select,.rsvp textarea{padding:7px 9px;font-size:11px;border-color:#e0e0e0;border-radius:4px}
.rsvp button[type=submit]{background:var(--w);color:#fff;border-radius:4px;font-size:10.5px;font-weight:400;padding:6px}
.gift{margin:56px 15px 30px;background:var(--w);color:#fff;padding:22px 20px 26px;text-align:center}
.gift h3{font-family:var(--pr);font-weight:400;font-size:19.5px;line-height:40px;text-transform:uppercase}
.gift button{display:block;width:87px;height:87px;margin:26px auto 0;border:0;background:none;padding:0;cursor:pointer}
.gift p{font-size:11.25px;line-height:18.2px;margin-top:20px;padding:0 10px}
.gift .gift-card{background:#fff;color:#333;border-radius:10px;padding:12px;margin-top:12px}
.gift-qr{width:140px;height:140px;margin:8px auto}
`;

const HEART = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${HEART_PATH}" fill="currentColor"/></svg>`;
const hy = (size: number) => `<span class="hy" style="width:${size}px;height:${size}px;font-size:${size}px" aria-hidden="true">囍</span>`;

/** Chữ cong "I LOVE YOU" theo cung tròn cạnh ảnh vòm, kèm nét hoa nhỏ. */
const ILY = `<svg class="ily" viewBox="0 0 130 150" aria-hidden="true"><defs><path id="arcily" d="M14 140C14 80 50 30 110 14"/></defs>
<text font-family="Prata,serif" font-size="17" fill="#fff" letter-spacing="2"><textPath href="#arcily">I LOVE YOU</textPath></text>
<g fill="none" stroke="#fff" stroke-width="1" stroke-linecap="round"><path d="M18 128c-6-2-10 2-8 6 3 4 9 2 10-2"/><path d="M14 126c2-6 8-6 10-2"/><path d="M20 134c6 4 12 2 12-4"/></g></svg>`;

/** Nét vẽ hoa hồng mảnh. */
const ROSE = (color: string) => `<svg viewBox="0 0 96 86" aria-hidden="true"><g fill="none" stroke="${color}" stroke-width="1.1" stroke-linecap="round"><path d="M44 30c-6-8 4-16 12-10 8 6 2 18-8 16-8-2-8-12-2-14"/><path d="M40 24c-8 2-10 14-2 20 8 6 22 2 24-10"/><path d="M48 44c-2 12-6 24-14 36"/><path d="M42 58c-10-4-18 0-20 6 8 2 16 0 20-6zM40 66c8-6 18-6 22-2-6 4-16 6-22 2z"/></g></svg>`;

/** Đường xoắn mảnh vắt qua ảnh. */
const SWIRL = (color: string) => `<svg viewBox="0 0 305 375" aria-hidden="true"><path d="M10 360C80 300 60 190 140 170c60-15 90 40 50 70-35 26-80-10-60-50 30-60 140-40 160-120" fill="none" stroke="${color}" stroke-width="1.2"/></svg>`;

const GIFT = `<svg viewBox="0 0 87 87" aria-hidden="true"><rect x="14" y="36" width="59" height="44" rx="3" fill="#f6a9b8"/><rect x="10" y="26" width="67" height="14" rx="3" fill="#f8bccb"/><rect x="39" y="26" width="9" height="54" fill="#f7d36a"/><rect x="10" y="30" width="67" height="5" fill="#f7d36a" opacity=".7"/><path d="M43 26c-10-14-24-12-22-4 2 6 14 4 22 4zM44 26c10-14 24-12 22-4-2 6-14 4-22 4z" fill="#f7d36a"/></svg>`;

export function renderVomTrangDoHtml(config: WeddingConfig, guestName = 'Quý Khách'): string {
  const v = buildView(config, guestName);
  const q = photoQueue(v, [v.photos.hero]);
  const hero = v.photos.hero || q.next();
  const trio = q.take(3);
  const tall = q.next();
  const rt = q.take(2);
  const g4 = q.take(4);
  const st = q.take(2);
  const full = q.next();
  const lv = q.next();
  const g = v.groom;
  const b = v.bride;
  const alt = `Ảnh cưới ${g.name} và ${b.name}`;
  const ceremony = v.schedule.length > 1 ? v.schedule[0] : null;
  const dmy = v.hasDate ? `${v.day} . ${v.month} . ${v.yearStr}` : '';
  const p = (x: typeof g) => `${x.father ? `<p>Ông : ${x.father}</p>` : ''}${x.mother ? `<p>Bà : ${x.mother}</p>` : ''}`;

  const body = `
<div class="page">
  <section class="wband top" data-after-open>
    <p class="std c" data-anim="fadeInDown">SAVE THE DATE</p>
    ${ILY}
    <span class="rose" style="top:-12px;left:175px;width:96px;height:86px;opacity:.55">${ROSE('#fff')}</span>
    ${hero ? `<div class="arch" data-anim="zoomIn">${img(hero, alt, '', true)}</div>` : ''}
    ${v.hasDate ? `<div class="ev" style="top:227px" data-anim="fadeInRight"><b>THƯ MỜI TIỆC CƯỚI</b>${v.weekday.toUpperCase()} - ${v.time}<br/>${dmy}</div>
    ${ceremony ? `<div class="ev" style="top:297px" data-anim="fadeInRight"><b>LỄ THÀNH HÔN</b>${ceremony.time}<br/>${dmy}</div>` : ''}` : ''}
  </section>

  <h1 class="wed c" data-anim="zoomIn">WEDDING<svg viewBox="0 0 26 30" aria-hidden="true"><path d="M2 28C10 20 16 10 18 2" fill="none" stroke="#631717" stroke-width="1.2"/><path transform="translate(12 0) scale(.5)" d="${HEART_PATH}" fill="#631717"/></svg></h1>
  <div class="fam" data-anim="fadeInUp"><div class="l"><h3>Nhà Trai</h3>${p(g)}</div><div class="c" style="padding-top:4px">${hy(16)}</div><div class="r"><h3>Nhà Gái</h3>${p(b)}</div></div>
  <p class="nm c" data-anim="fadeInUp"><span>${g.name}</span>${hy(19)}<span>${b.name}</span></p>
  <p class="tm c" data-anim="fadeInUp">Thư Mời</p>
  <p class="c" data-anim="fadeInUp">Tham dự lễ thành hôn của chúng mình</p>
  ${trio.length ? `<div class="trio">${trio.map((x, i) => `<span style="${['top:11px;left:39px;width:87px;height:139px', 'top:0;left:145px;width:87px;height:133px', 'top:11px;left:252px;width:93px;height:144px'][i]}" data-anim="${['fadeInLeft', 'zoomIn', 'fadeInRight'][i]}">${img(x, alt)}</span>`).join('')}</div>` : ''}
  ${v.hasDate ? `<p class="at c">Vào Lúc</p>
  <div class="trow c" data-anim="zoomIn"><span>${v.time}</span><b>${v.day}.${v.month}.${v.yearStr}</b><span>${v.weekday}</span></div>
  ${v.lunar ? `<p class="small c">${v.lunar.replace(/^\(|\)$/g, '')}</p>` : ''}` : ''}
  ${v.venue ? `<p class="small c" style="font-weight:700">Tại</p><p class="big c" data-anim="fadeInUp">${v.venue}</p>${v.address ? `<p class="small c">${v.address}</p>` : ''}` : ''}
  ${v.mapUrl ? `<p class="c"><a class="go a-pulse" href="${v.mapUrl}" target="_blank" rel="noopener">Chỉ đường</a></p>` : ''}

  ${v.hasDate ? `<div class="parties">
    <div class="pt l" data-anim="fadeInLeft"><h4>${ceremony ? ceremony.title : 'Lễ Thành Hôn'}</h4><div class="bd"><b>${ceremony ? ceremony.time : v.time} - ${v.weekday}</b><br/><b>${dmy}</b><br/>${v.lunar ? v.lunar.replace(/^\(|\)$/g, '') + '<br/>' : ''}${v.venue || ''}</div>${v.mapUrl ? `<a class="go" style="margin-left:12px" href="${v.mapUrl}" target="_blank" rel="noopener">Chỉ đường</a>` : ''}</div>
    <div class="pt r" data-anim="fadeInRight"><h4>Tiệc Cưới</h4><div class="bd"><b>${v.time} - ${v.weekday}</b><br/><b>${dmy}</b><br/>${v.lunar ? v.lunar.replace(/^\(|\)$/g, '') + '<br/>' : ''}${v.address || v.venue || ''}</div>${v.mapUrl ? `<a class="go" style="margin-right:12px" href="${v.mapUrl}" target="_blank" rel="noopener">Chỉ đường</a>` : ''}</div>
  </div>
  <div class="wband calh">Tháng ${Number(v.month)}</div>
  <div class="calw" data-anim="fadeInUp">${calendarFor(v)}</div>` : ''}
  <div class="sep"></div>

  ${tall || rt.length ? `<section class="ily2">
    <div class="box" data-anim="fadeIn"></div>
    ${tall ? `<span class="tall" data-anim="fadeInLeft">${img(tall, alt)}</span>` : ''}
    ${rt[0] ? `<span class="rt" style="top:14px" data-anim="fadeInRight">${img(rt[0], alt)}</span>` : ''}
    <p class="cap1 c">I love you all I can</p>
    ${rt[1] ? `<span class="rt" style="top:260px;height:230px" data-anim="fadeInRight">${img(rt[1], alt)}</span>` : ''}
    <p class="q c" data-anim="fadeInUp">If I know what love is,<br/>it is because of you.</p>
    <p class="ww c" style="top:478px">With You</p>
    <p class="q2 c" style="top:530px">Khoảnh khắc gặp được em,<br/>anh đã quyết định sẽ cùng em đi đến<br/>hết cuộc đời.</p>
    <span class="rose" style="top:520px;left:313px;width:62px;height:56px">${ROSE('#fff')}</span>
  </section>` : ''}

  ${g4.length ? `<div class="wband hn c" data-anim="fadeIn">Hôn nhân là chuyện cả đời<br/>Yêu người vừa ý, Cưới người Mình thương</div>
  <div class="grid4"><span class="rose" style="top:150px;left:-150px;width:305px;height:375px">${SWIRL('#631717')}</span>${g4.map((x, i) => `<span data-anim="${i % 2 ? 'fadeInRight' : 'fadeInLeft'}">${img(x, alt)}</span>`).join('')}</div>` : ''}

  <section class="withyou c"><h3 data-anim="fadeInUp">WITH YOU</h3><p data-anim="fadeInUp">Every moment of each day,<br/>loving and missing you<br/>dominates every inch of my brain.</p>
    <span class="rose" style="top:20px;right:-12px;width:114px;height:111px">${ROSE('#631717')}</span></section>

  ${st.length ? `<p class="lbl c" data-anim="fadeInUp">You make me want to be a better man.</p>
  <div class="st">${st.map((x) => `<span data-anim="fadeInUp">${img(x, alt)}</span>`).join('')}</div>
  <p class="lbl c" data-anim="fadeInUp">Em khiến anh muốn trở thành phiên bản<br/>tốt nhất của chính mình</p>` : ''}

  ${full ? `<div class="full" data-anim="fadeIn">${img(full, alt)}${countdownHtml(v)}</div>` : countdownHtml(v)}

  ${lv ? `<div class="lv"><i style="left:8px">LOVE</i><span class="ph" data-anim="zoomIn">${img(lv, alt)}</span><i style="right:8px">LOVE</i></div>` : ''}

  <section class="rs"><span class="rose" style="top:-20px;left:-149px;width:291px;height:353px">${SWIRL('#631717')}</span><div class="rsvp-box" data-anim="fadeInUp">${rsvpHtml(v)}</div></section>

  <section class="gift" data-anim="fadeInUp">
    <h3>Hộp Quà Yêu Thương</h3>
    ${v.gifts.length ? `<button type="button" class="a-wobble" style="animation-duration:2s" data-gift-toggle aria-expanded="false" aria-controls="gift-list" aria-label="Xem thông tin mừng cưới">${GIFT}</button><div class="gift-list" id="gift-list">${giftsHtml(v)}</div>` : `<span class="a-wobble" style="display:block;width:87px;height:87px;margin:26px auto 0;animation-duration:2s">${GIFT}</span>`}
    <p>Cảm ơn ${v.guest} đã đồng hành và chúc phúc cho hành trình yêu thương của chúng mình. Niềm vui hôm nay trọn vẹn hơn khi có ${v.guest} cùng sẻ chia! 🌷</p>
  </section>
</div>`;

  return documentHtml({ title: `${g.name} &amp; ${b.name} - Thiệp cưới`, fonts: FONTS, css: CSS, body, theme: VOM_TRANG_DO_ID, noCover: true });
}

/** Lịch tháng (tuần từ thứ Hai) có tim ở ngày cưới. */
function calendarFor(v: ReturnType<typeof buildView>): string {
  const lead = (new Date(v.year, v.monthIndex, 1).getDay() + 6) % 7;
  const days = new Date(v.year, v.monthIndex + 1, 0).getDate();
  const cells: string[] = [];
  for (let i = 0; i < lead; i++) cells.push('<span class="cal-d is-empty" aria-hidden="true"></span>');
  for (let n = 1; n <= days; n++) cells.push(n === v.dayNum ? `<span class="cal-d is-day" aria-label="Ngày cưới ${n}"><i aria-hidden="true">${HEART}</i><b>${n}</b></span>` : `<span class="cal-d">${n}</span>`);
  return `<div class="cal" role="group" aria-label="Lịch tháng ${Number(v.month)} năm ${v.yearStr}">${cells.join('')}</div>`;
}
