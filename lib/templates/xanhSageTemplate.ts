import type { WeddingConfig } from '../types';
import { buildView, countdownHtml, documentHtml, giftsHtml, HEART_PATH, img, mapHtml, photoQueue, rsvpHtml } from './shared';

/**
 * Mẫu Xanh Sage, dựng lại 1:1 theo mẫu CineLove "thiep-cuoi-tone-xanh" (đo ở khổ 375px, cao 4167px):
 * nền màu nước xanh sage, chữ xanh rêu #32533c; thẻ vòm trắng có lá bạch đàn: kính mời, tên khách, tên đôi, khối
 * ngày "Chủ Nhật | Tháng / 14 / Năm | 12h00", chibi; câu thơ; lời nhắn chữ trắng; chibi trước cửa; dải "Wedding
 * Invitation"; hai họ với ảnh khung vòm viền trắng; hai thẻ "Nhà Có Hỷ" địa chỉ tiệc nhà trai, nhà gái kèm nút chỉ
 * đường và phong bì quà lắc lư; ảnh lớn có đếm ngược và lịch trong mờ; hồi âm; Album ảnh cưới; tờ giấy sổ xé lời cảm ơn.
 * Font: Poppins, Quicksand, Monsieur La Doulaise giữ đúng bản gốc; BucThu/Belinda Avenue → Imperial Script,
 * HoaTay1 → Dancing Script, Scarlet Bradley → Prata. Lá, chibi, phong bì, tờ giấy: SVG.
 */
export const XANH_SAGE_ID = 'xanh-sage';

const FONTS =
  'family=Poppins:wght@500&family=Quicksand:wght@500&family=Pinyon+Script&family=Imperial+Script&family=Dancing+Script:wght@500&family=Prata&family=Patrick+Hand';

const CSS = `
:root{--g:#2c4a36;--sg:#b7cfbf;--cr:#fffdf8;--gl:#b89b5e;--wh:#fffbfb;--red:#b80d12;--pp:'Poppins',sans-serif;--q:'Quicksand',sans-serif;--mld:'Pinyon Script',cursive;--is:'Imperial Script',cursive;--ds:'Dancing Script',cursive;--pr:'Prata',serif}
body{background:#a7c2b0;font-family:var(--q);color:var(--g)}
.page{position:relative;overflow:hidden;background:var(--sg) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.012' numOctaves='4' seed='4'/%3E%3CfeColorMatrix values='0 0 0 0 .35 0 0 0 0 .5 0 0 0 0 .42 0 0 0 .35 0'/%3E%3C/filter%3E%3Crect width='300' height='300' filter='url(%23n)'/%3E%3C/svg%3E")}
.c{text-align:center}
.arch{position:relative;margin:14px 28px 0;background:var(--cr);border-radius:160px 160px 0 0;padding:52px 0 22px;box-shadow:0 18px 36px -24px rgba(28,52,38,.55)}
.arch::after{content:'';position:absolute;inset:9px 9px 0;border:1px solid var(--gl);border-bottom:0;border-radius:151px 151px 0 0;opacity:.7;pointer-events:none}
.leaf{position:absolute;pointer-events:none}
.k{font-family:var(--pp);font-size:11px;letter-spacing:.22em;text-transform:uppercase;color:var(--gl)}
.gn{font-family:var(--is);font-size:32px;line-height:44px;margin-top:2px}
.t2{font-family:var(--pp);font-size:12px;letter-spacing:.08em;margin-top:6px}
.orn{display:flex;align-items:center;justify-content:center;gap:8px;margin:14px auto 0;width:150px;color:var(--gl)}
.orn::before,.orn::after{content:'';flex:1;height:1px;background:currentColor;opacity:.6}
.orn i{width:5px;height:5px;rotate:45deg;background:currentColor}
.nm{display:flex;flex-direction:column;align-items:center;margin-top:8px;padding:0 18px;font-family:var(--is);font-size:38px;line-height:46px;text-align:center}
.nm svg{width:24px;height:25px;margin:-2px 0}
.dt{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;margin-top:10px;padding:0 10px}
.dt .s{font-family:var(--is);font-size:22px}
.dt .m{border-left:1.5px solid var(--gl);border-right:1.5px solid var(--gl);padding:2px 14px;font-family:var(--pp);font-size:12px;letter-spacing:.12em;text-transform:uppercase;line-height:22px}
.dt .m b{display:block;font-family:var(--pr);font-weight:400;font-size:46px;line-height:52px;letter-spacing:0}
.chibi{display:block;margin:12px auto 0}
.quote{font-family:var(--mld);font-size:19px;line-height:27px;margin-top:6px;padding:0 14px}
.msg{font-size:13px;line-height:22px;color:var(--g);padding:0 30px;margin-top:22px;text-align:center}
.door{display:block;width:154px;height:103px;margin:14px auto 0}
.band{background:var(--g);color:var(--wh);font-family:var(--is);font-size:22px;letter-spacing:2px;line-height:44px;text-align:center;margin-top:8px}
.fam{position:relative;height:290px;margin-top:10px;color:var(--g)}
.fam .ph{position:absolute;width:146px;height:236px;border:4px solid #fff;border-radius:73px 73px 0 0;overflow:hidden}
.fam img,.bigp img,.alb img{width:100%;height:100%;object-fit:cover;display:block}
.fam h3{position:absolute;font-family:var(--is);font-weight:400;font-size:26px}
.fam .p{position:absolute;font-size:14.25px;line-height:25px;width:190px}
.fam .r{position:absolute;font-family:var(--pr);font-size:17.25px;line-height:23px;width:194px}
.vc{position:relative;width:252px;background:var(--cr);text-align:center;padding-bottom:16px;box-shadow:0 10px 20px -12px rgba(0,0,0,.35)}
.vc .top{background:var(--cr);border-radius:126px 126px 0 0;padding-top:12px;margin-top:-34px;font-family:var(--ds);font-size:27px;color:var(--red);line-height:47px}
.vc .lab{background:#c9dccf;font-family:var(--mld);font-size:22px;line-height:36px;box-shadow:inset 0 -3px 0 rgba(0,0,0,.08)}
.vc .v{font-family:var(--pr);font-size:21px;line-height:37px;margin-top:6px}
.vc .a{font-size:10.5px;color:#000;padding:0 8px}
.vc .go{display:inline-block;margin-top:10px;padding:4px 18px;border-radius:999px;background:var(--g);color:var(--wh);font-family:Arial,sans-serif;font-size:14.25px;text-decoration:none;box-shadow:0 4px 8px -4px rgba(0,0,0,.4)}
.vc .row{display:grid;grid-template-columns:auto auto auto;justify-content:center;align-items:center;gap:6px;margin-top:10px;font-family:var(--pr);font-size:17.25px}
.vc .row b{font-weight:400;font-size:21px;border-left:2px solid var(--g);border-right:2px solid var(--g);padding:0 6px}
.vc .l{font-size:10.5px;color:#000;margin-top:4px}
.gift{position:absolute;width:98px;text-align:center;font-size:12px;color:var(--g);background:none;border:0;padding:0;cursor:pointer;font-family:var(--q)}
.gift svg{display:block;width:86px;height:94px;margin:0 auto}
.bigp{position:relative;height:561px;margin-top:40px}
.bigp .cd{position:absolute;top:44px;left:5px;display:grid;gap:20px}
.bigp .cd-cell{display:flex;gap:4px;align-items:center;justify-content:center;width:53px;height:38px;background:var(--g);color:#fff;border-radius:4px;font-family:Arial,sans-serif;font-size:10.5px}
.bigp .cd-cell b{font-weight:400}
.bigp .calw{position:absolute;right:0;bottom:0;width:240px;padding:8px 6px;background:rgba(255,255,255,.6);color:#333}
.bigp .cal{gap:0}
.bigp .cal-h{display:none}
.bigp .cal-d{height:44px;font-size:11px}
.bigp .cal-d.is-day i{font-size:34px;color:#e02e3b}
.rsvp-wrap{position:relative;margin-top:26px}
.rsvp-box{width:228px;margin:0 auto;background:#fff;border-radius:6px;padding:16px 16px 14px;font-family:Arial,sans-serif;box-shadow:0 6px 18px -10px rgba(0,0,0,.4)}
.rsvp{gap:8px;color:#333}
.rsvp h3{font-size:14.5px;font-weight:500}
.rsvp label,.rsvp fieldset{font-size:10.5px}
.rsvp input[type=text],.rsvp select,.rsvp textarea{padding:7px 9px;font-size:11px;border-color:#9aa;border-radius:4px}
.rsvp button[type=submit]{background:var(--g);color:#fff;border-radius:4px;font-size:10.5px;font-weight:400;padding:6px}
.albl{margin:28px 12px 0;background:#c9dccf;border-radius:4px;font-family:var(--is);font-size:28px;line-height:42px;text-align:center;box-shadow:0 4px 8px -4px rgba(0,0,0,.3)}
.alb{display:grid;grid-template-columns:repeat(6,1fr);gap:6px;margin:12px 8px 0}
.alb span{position:relative;min-height:156px;overflow:hidden;border-radius:4px}
.alb span img{position:absolute;inset:0}
.alb .s2{grid-column:span 2}.alb .s3{grid-column:span 3;min-height:230px}.alb .s4{grid-column:span 4;min-height:290px}.alb .s6{grid-column:span 6;min-height:260px}
.note{position:relative;width:300px;margin:40px auto 50px;padding:26px 22px 24px 40px;background:#efe9da;rotate:-6deg;box-shadow:8px 10px 0 -2px #e2dccb,0 10px 20px -10px rgba(0,0,0,.4);font-family:'Patrick Hand',cursive;font-size:14px;line-height:21px;color:#444}
.note::before{content:"";position:absolute;left:12px;top:10px;bottom:10px;width:10px;background:radial-gradient(circle,#9dbcaa 3px,transparent 3.5px) 0 0/10px 20px repeat-y}
.gift-list{padding:0 18px}
.gift-card{background:#fff;border-radius:10px;padding:12px;margin-top:12px;text-align:center;color:#333}
.gift-qr{width:140px;height:140px;margin:8px auto}
`;

const HEART = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${HEART_PATH}" fill="currentColor"/></svg>`;
/** Cành bạch đàn: thân cong, lá tròn xanh xám. */
const EUCA = (w: number, h: number, flip = false) => `<svg viewBox="0 0 120 126" width="${w}" height="${h}" style="${flip ? 'transform:scaleX(-1)' : ''}" aria-hidden="true"><path d="M8 120C30 80 60 40 112 8" fill="none" stroke="#6d8a73" stroke-width="1.6"/>${[[22, 96, 9], [34, 80, 10], [46, 64, 11], [60, 50, 10], [74, 38, 9], [88, 26, 8], [100, 16, 7]].map(([x, y, r], i) => `<ellipse cx="${x + (i % 2 ? 10 : -10)}" cy="${y + (i % 2 ? 4 : -4)}" rx="${r}" ry="${r * 0.8}" fill="${i % 2 ? '#8eac93' : '#7c9a82'}" opacity=".85"/>`).join('')}</svg>`;
const RINGS = `<svg viewBox="0 0 20 21" aria-hidden="true"><circle cx="7" cy="13" r="5" fill="none" stroke="#32533c" stroke-width="1.6"/><circle cx="13" cy="13" r="5" fill="none" stroke="#32533c" stroke-width="1.6"/><path d="M5 6l2-3 2 3-2 2z" fill="#9fd0e6"/></svg>`;
const chibiCouple = (w: number, h: number) => `<svg viewBox="0 0 90 67" width="${w}" height="${h}" aria-hidden="true"><circle cx="32" cy="14" r="9" fill="#2b2622"/><circle cx="32" cy="17" r="7.5" fill="#fbe0cf"/><circle cx="29" cy="17" r="1" fill="#333"/><circle cx="35" cy="17" r="1" fill="#333"/><path d="M24 26h16v26H24z" fill="#222"/><path d="M31 26l1 8 1-8" fill="#fff"/><path d="M25 52h5v14h-5zM34 52h5v14h-5z" fill="#222"/>
<circle cx="56" cy="16" r="9" fill="#3a2a22"/><circle cx="56" cy="19" r="7.5" fill="#fbe0cf"/><circle cx="53" cy="19" r="1" fill="#333"/><circle cx="59" cy="19" r="1" fill="#333"/><path d="M42 66l6-36c2-6 14-6 16 0l6 36z" fill="#fff" stroke="#d8d8d8"/><circle cx="50" cy="38" r="3" fill="#f6a5b4"/><circle cx="62" cy="13" r="3" fill="#fff" stroke="#ddd"/><path transform="translate(39 2) scale(.4)" d="${HEART_PATH}" fill="#e5484d"/></svg>`;
const chibiOne = (bride: boolean) => bride
  ? `<svg viewBox="0 0 34 62" width="34" height="62" aria-hidden="true"><circle cx="17" cy="10" r="8" fill="#3a2a22"/><circle cx="17" cy="13" r="6.5" fill="#fbe0cf"/><path d="M4 61l6-34c2-6 12-6 14 0l6 34z" fill="#fff" stroke="#d8d8d8"/><circle cx="12" cy="34" r="3" fill="#f6a5b4"/></svg>`
  : `<svg viewBox="0 0 34 62" width="34" height="62" aria-hidden="true"><circle cx="17" cy="9" r="8" fill="#2b2622"/><circle cx="17" cy="12" r="6.5" fill="#fbe0cf"/><path d="M9 21h16v26H9z" fill="#222"/><path d="M16 21l1 8 1-8" fill="#fff"/><path d="M10 47h5v14h-5zM19 47h5v14h-5z" fill="#222"/></svg>`;
const DOOR = `<svg class="door" viewBox="0 0 154 103" aria-hidden="true"><rect x="2" y="2" width="150" height="99" fill="#f6efe3" stroke="#d8cdb6"/><path d="M10 100V20a10 10 0 0 1 10-10h40v90M144 100V20a10 10 0 0 0-10-10H94v90" fill="#fff" stroke="#c9bca4"/><path d="M10 100L34 92V18L10 10M144 100l-24-8V18l24-8" fill="#e8f1f6" stroke="#9cb3c0"/><g transform="translate(32 30) scale(1.05)">${chibiCouple(90, 67).replace('<svg viewBox="0 0 90 67" width="90" height="67" aria-hidden="true">', '').replace('</svg>', '')}</g></svg>`;
const ENVLOVE = `<svg viewBox="0 0 86 94" aria-hidden="true"><path d="M6 44L43 14l37 30v40H6z" fill="#f8d7dc" stroke="#e5a3ae"/><rect x="14" y="24" width="58" height="42" rx="3" fill="#fff"/><path transform="translate(22 22) scale(1.8)" d="${HEART_PATH}" fill="#e5484d"/><text x="43" y="47" text-anchor="middle" font-family="Dancing Script,cursive" font-size="11" fill="#fff">love</text><path d="M6 44l37 26 37-26v40H6z" fill="#f4c2cb" stroke="#e5a3ae"/></svg>`;

export function renderXanhSageHtml(config: WeddingConfig, guestName = 'Quý Khách'): string {
  const v = buildView(config, guestName);
  const q = photoQueue(v, [v.photos.hero, v.photos.groom, v.photos.bride]);
  const groomP = v.photos.groom || q.next();
  const brideP = v.photos.bride || q.next();
  const big = v.photos.hero || q.next();
  const alb = q.take(8);
  const g = v.groom;
  const b = v.bride;
  const alt = `Ảnh cưới ${g.name} và ${b.name}`;
  const ceremony = v.schedule.length > 1 ? v.schedule[0] : null;
  const hh = (t: string) => t.replace(':', 'h');
  const dots = v.hasDate ? `${v.day}.${v.month}.${v.yearStr}` : '';
  const giftFor = (i: number) => v.gifts[i] || v.gifts[0];
  const lunar = v.lunar.replace(/^\(|\)$/g, '').replace(/^tức /i, '');

  let cal = '';
  if (v.hasDate) {
    const lead = (new Date(v.year, v.monthIndex, 1).getDay() + 6) % 7;
    const days = new Date(v.year, v.monthIndex + 1, 0).getDate();
    const cells: string[] = [];
    for (let i = 0; i < lead; i++) cells.push('<span class="cal-d is-empty" aria-hidden="true"></span>');
    for (let n = 1; n <= days; n++) cells.push(n === v.dayNum ? `<span class="cal-d is-day" aria-label="Ngày cưới ${n}"><i aria-hidden="true">${HEART}</i><b>${n}</b></span>` : `<span class="cal-d">${n}</span>`);
    cal = `<div class="calw"><div class="cal" role="group" aria-label="Lịch tháng ${Number(v.month)} năm ${v.yearStr}">${cells.join('')}</div></div>`;
  }

  const vcard = (label: string, place: string, addr: string, time: string, style: string) => `<article class="vc" style="${style}" data-anim="fadeInUp">
    <p class="top">Nhà Có Hỷ</p><p class="lab">${label}</p>${place ? `<p class="v">${place}</p>` : ''}${addr ? `<p class="a">${addr}</p>` : ''}
    ${v.mapUrl ? `<a class="go a-pulse" href="${v.mapUrl}" target="_blank" rel="noopener">Chỉ Đường</a>` : ''}
    ${v.hasDate ? `<div class="row"><span>${hh(time)}</span><b>${dots}</b><span>${v.weekday}</span></div>${lunar ? `<p class="l">(Nhằm ${lunar})</p>` : ''}` : ''}</article>`;

  const body = `
<div class="page">
  <section class="arch" data-after-open>
    <span class="leaf" style="top:-6px;left:-34px">${EUCA(122, 126)}</span>
    <span class="leaf" style="top:-4px;right:-30px">${EUCA(110, 115, true)}</span>
    <p class="k c" data-anim="fadeInDown">Trân trọng kính mời</p>
    <p class="gn c" data-anim="zoomIn">${v.guest}</p>
    <p class="t2 c">Tham dự Lễ Thành Hôn</p>
    <p class="orn" aria-hidden="true"><i></i></p>
    <p class="nm" data-anim="fadeInUp"><span>${b.name}</span>${RINGS}<span>${g.name}</span></p>
    ${v.hasDate ? `<div class="dt c" data-anim="zoomIn"><span class="s">${v.weekday}</span><span class="m">Tháng ${v.month}<b>${v.day}</b>Năm ${v.yearStr}</span><span class="s">${hh(v.time)}</span></div>` : ''}
    <span class="chibi a-float" style="width:90px">${chibiCouple(90, 67)}</span>
    <p class="quote c" data-anim="fadeInUp">Hôn nhân là chuyện cả đời<br/>Yêu người mình muốn,<br/>cưới người mình thương</p>
    <span class="leaf" style="bottom:20px;left:-40px">${EUCA(149, 149)}</span>
  </section>
  <p class="msg" data-anim="fadeInUp">Gửi đến bạn tấm thiệp cưới đầy yêu thương. Những ai nhận được lời mời này đều là những người đặc biệt với bọn mình. Mong bạn và gia đình sẽ đến chung vui, cùng chứng kiến khoảnh khắc hạnh phúc nhất của hai đứa. Cảm ơn vì luôn bên cạnh và yêu thương. Bọn mình rất mong được gặp bạn trong ngày vui này! ❤️</p>
  ${DOOR}
  <p class="band">Wedding Invitation</p>
  <section class="fam">
    ${groomP ? `<span class="ph" style="top:0;left:13px" data-anim="fadeInLeft">${img(groomP, `Chú rể ${g.name}`)}</span>` : ''}
    <h3 style="top:6px;left:201px">Nhà Trai</h3>
    <p class="p" style="top:60px;left:182px">${g.father ? `Ông : ${g.father}<br/>` : ''}${g.mother ? `Bà : ${g.mother}` : ''}</p>
    <span style="position:absolute;top:158px;left:297px">${chibiOne(false)}</span>
    <p class="r" style="top:196px;left:176px">Chú Rể<br/>${g.fullName}</p>
  </section>
  <section class="fam" style="height:270px">
    ${brideP ? `<span class="ph" style="top:0;left:219px;width:145px" data-anim="fadeInRight">${img(brideP, `Cô dâu ${b.name}`)}</span>` : ''}
    <h3 style="top:16px;left:28px">Nhà Gái</h3>
    <p class="p" style="top:74px;left:5px;text-align:right">${b.father ? `Ông : ${b.father}<br/>` : ''}${b.mother ? `Bà : ${b.mother}` : ''}</p>
    <span style="position:absolute;top:164px;left:13px">${chibiOne(true)}</span>
    <p class="r" style="top:200px;left:2px;text-align:right">Cô Dâu<br/>${b.fullName}</p>
  </section>
  <div style="position:relative;height:340px;margin-top:40px">
    ${vcard('Địa chỉ tiệc cưới chú rể', v.venue, v.address, v.time, 'position:absolute;top:30px;left:0')}
    <span style="position:absolute;top:0;left:259px">${chibiCouple(80, 60)}</span>
    ${v.gifts.length ? `<button type="button" class="gift" style="top:137px;left:264px" data-gift-toggle aria-expanded="false" aria-controls="gift-list"><span class="a-wobble" style="display:block;animation-duration:2s">${ENVLOVE}</span>Gửi quà mừng<br/>tới Chú Rể${giftFor(0).owner ? '' : ''}</button>` : ''}
  </div>
  <div style="position:relative;height:330px">
    ${vcard('Địa chỉ tiệc cưới cô dâu', ceremony ? 'Tư Gia Nhà Gái' : v.venue, v.address, ceremony ? ceremony.time : v.time, 'position:absolute;top:30px;right:0;width:254px')}
    <span style="position:absolute;top:0;left:30px">${chibiCouple(80, 60)}</span>
    ${v.gifts.length ? `<button type="button" class="gift" style="top:120px;left:7px" data-gift-toggle aria-expanded="false" aria-controls="gift-list"><span class="a-wobble" style="display:block;animation-duration:2s">${ENVLOVE}</span>Gửi quà mừng<br/>tới Cô Dâu</button>` : ''}
  </div>
  <div class="gift-list" id="gift-list">${giftsHtml(v)}</div>
  ${v.mapEmbed ? `<div style="margin:20px 12px 0;height:180px;overflow:hidden;border-radius:10px">${mapHtml(v).replace('class="map"', 'class="map" style="height:100%"')}</div>` : ''}
  ${big ? `<section class="bigp" data-anim="fadeIn">${img(big, alt)}${countdownHtml(v)}${cal}</section>` : countdownHtml(v)}
  <div class="rsvp-wrap"><div class="rsvp-box" data-anim="fadeInUp">${rsvpHtml(v)}</div><span style="position:absolute;right:20px;bottom:30px">${chibiCouple(80, 60)}</span></div>
  ${alb.length ? `<p class="albl" data-anim="fadeIn">Album ảnh cưới</p><div class="alb">${alb.map((x, i) => `<span class="${['s2', 's2', 's2', 's4', 's2', 's3', 's3', 's6'][i]}" data-anim="fadeInUp">${img(x, alt)}</span>`).join('')}</div>` : ''}
  <div class="note" data-anim="fadeInUp">Cảm ơn bạn vì đã cùng chúng mình lưu giữ khoảnh khắc đẹp nhất trong hành trình yêu thương. Thật hạnh phúc khi được bắt đầu chặng đường mới trong tình yêu, và càng hạnh phúc hơn khi hành trình đó có bạn đồng hành và chứng kiến. Sự hiện diện của bạn làm ngày hôm nay thêm rực rỡ và đáng nhớ.</div>
</div>`;

  return documentHtml({ title: `${g.name} &amp; ${b.name} - Thiệp cưới`, fonts: FONTS, css: CSS, body, theme: XANH_SAGE_ID, noCover: true });
}
