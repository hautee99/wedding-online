import type { WeddingConfig } from '../types';
import { buildView, giftBoxHtml, countdownHtml, documentHtml, HEART_PATH, img, mapHtml, photoQueue, rsvpHtml } from './shared';

/**
 * Mẫu Scrapbook Đỏ, dựng lại 1:1 theo mẫu CineLove "thiep-cuoi-8" (đo ở khổ 375px, cao 7687px):
 * cắt dán giấy đỏ đô và giấy kraft be có mép xé, băng dính, kẹp giấy, dải phim, ghim; bìa "We're Married" với tên;
 * lời dẫn gạch chân "Khi bạn nhận được chiếc thiệp này…"; ABOUT US với ảnh cô dâu, chú rể và thơ; WELCOME TO OUR
 * WEDDING kiểu nhãn dập; ảnh khung vòm "We got Married"; ảnh kẹp; thời gian và địa chỉ; bản đồ khung đỏ; tờ lịch
 * xếp lớp; đếm ngược ô đỏ; nhiều ảnh dán; hồi âm; chữ 囍 và lời cảm ơn.
 * Font: Signora → Cormorant Garamond, Summerfun/The Hamstter → Ms Madi, Mallong → Dancing Script,
 * nhãn dập → Bebas Neue. Mép giấy xé, băng dính, kẹp, phim: CSS và SVG.
 */
export const SCRAPBOOK_DO_ID = 'scrapbook-do';

const FONTS = 'family=Cormorant+Garamond:wght@500;700&family=Ms+Madi&family=Dancing+Script:wght@500&family=Bebas+Neue&family=Quicksand:wght@500&family=Noto+Serif+SC:wght@700';

const TORN = `url("data:image/svg+xml,${encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 375 20' preserveAspectRatio='none'><path d='M0 20V8l12 4 9-7 14 6 10-5 13 7 11-6 9 5 15-7 12 6 10-4 14 7 9-6 13 5 11-7 12 6 10-5 14 7 9-5 12 6 11-7 13 5 10-4 14 6 9-7 12 6 11-4 13 5 10-6 11 6 V20Z' fill='black'/></svg>")}")`;

const CSS = `
:root{--rd:#913636;--rd2:#ac3a3a;--kr:#d9c9b0;--be:#e6d9c7;--cg:'Cormorant Garamond',serif;--mm:'Ms Madi',cursive;--ds:'Dancing Script',cursive;--bb:'Bebas Neue',sans-serif;--q:'Quicksand',sans-serif}
body{background:#d8cbb8;font-family:var(--cg);font-weight:500;color:#333}
.page{background:var(--be) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.7' numOctaves='3' seed='2'/%3E%3CfeColorMatrix values='0 0 0 0 .45 0 0 0 0 .36 0 0 0 0 .25 0 0 0 .09 0'/%3E%3C/filter%3E%3Crect width='180' height='180' filter='url(%23n)'/%3E%3C/svg%3E");overflow:hidden}
.c{text-align:center}
.red{position:relative;background:var(--rd) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='2' seed='7'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .18 0'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)'/%3E%3C/svg%3E");color:#f7f4f4}
.tear-b::after,.tear-t::before{content:"";position:absolute;left:0;right:0;height:20px;background:#f5efe6;-webkit-mask:${TORN} center/100% 100%;mask:${TORN} center/100% 100%;z-index:2}
.tear-b::after{bottom:-10px}
.tear-t::before{top:-10px;transform:scaleY(-1)}
.tape{position:absolute;width:70px;height:20px;background:rgba(236,222,190,.8);box-shadow:0 1px 2px rgba(0,0,0,.15);z-index:3}
.cut{position:absolute;filter:drop-shadow(0 0 0 #fff) drop-shadow(3px 4px 4px rgba(0,0,0,.3))}
.cut img{width:100%;height:100%;object-fit:cover;display:block;border:5px solid #fff}
.cover{height:600px}
.wm{position:absolute;top:10px;left:8px;font-family:var(--mm);font-size:34px;color:#f5e6e6;line-height:56px;rotate:-6deg}
.cn{position:absolute;font-size:30px;letter-spacing:2px;color:#e6d9c7}
.lead{padding:40px 16px 60px}
.lead p.u{font-size:19px;line-height:40px;border-bottom:1px solid rgba(255,255,255,.7);display:inline-block}
.lead .sm{font-size:14px;line-height:21px;margin-top:20px;color:#f7f4f4}
.lead .en{font-family:var(--q);font-size:12.75px;color:#e6d9c7;margin-top:12px}
.stamp{display:inline-block;font-family:var(--bb);font-size:40px;letter-spacing:2px;color:var(--rd2);background:rgba(230,217,199,.9);padding:0 12px;rotate:-6deg;box-shadow:0 2px 4px rgba(0,0,0,.2)}
.about{position:relative;height:760px;margin-top:20px}
.about .poem{position:absolute;font-size:13.5px;line-height:26px;width:185px}
.about .band{position:absolute;left:0;right:0;height:46px;background:var(--rd);color:#fff;font-size:22px;line-height:46px}
.poemr{font-size:19px;font-weight:700;color:var(--rd);line-height:23px;padding:0 70px;margin-top:20px}
.frm{display:block;width:327px;height:199px;margin:30px auto 0;padding:6px;background:#bbaf7d;box-shadow:0 6px 12px -6px rgba(0,0,0,.4)}
.frm img,.archp img,.pin img{width:100%;height:100%;object-fit:cover;display:block}
.wel{position:relative;height:120px;margin-top:40px}
.wel .s1{position:absolute;top:0;left:4px}
.wel .s2{position:absolute;top:44px;right:10px}
.wel .br{position:absolute;top:70px;left:14px;font-family:var(--ds);font-size:13.5px;color:var(--rd);width:100px}
.archp{position:relative;display:block;width:300px;height:390px;margin:10px auto 0;background:var(--rd);border-radius:150px 150px 0 0;overflow:hidden}
.archp .wg{position:absolute;bottom:20px;left:0;right:0;font-family:var(--mm);font-size:50px;letter-spacing:6px;color:#f5eded;text-align:center;line-height:52px}
.verse{font-size:17.25px;line-height:27px;margin-top:20px}
.film{position:absolute;width:70px;height:24px;background:#222;background-image:repeating-linear-gradient(90deg,#222 0 6px,#ddd 6px 10px);background-size:10px 5px;background-repeat:repeat-x;background-position:0 2px,0 17px;border-radius:2px}
.pin{position:absolute;box-shadow:0 8px 14px -6px rgba(0,0,0,.45);background:#fff;padding:6px}
.info{position:relative;margin:30px 20px 0;padding:16px 10px;border:1px dashed rgba(145,54,54,.6);color:var(--rd);font-family:Arial,sans-serif;font-size:13.5px;line-height:19px;text-align:center}
.info b{font-weight:700}
.mapw{position:relative;margin:20px 0 0 12px;width:293px;height:208px;padding:10px;background:var(--rd2);border-radius:5px}
.mapw .map,.mapw iframe{width:100%;height:100%;border:0;display:block;border-radius:5px}
.paper{position:relative;width:240px;margin:40px auto 0;padding:16px 10px 12px;background:#f6f2ea;box-shadow:6px 6px 0 #e8e1d3,12px 12px 0 #ddd5c4;rotate:-4deg}
.paper .cal{gap:0}
.paper .cal-h{display:none}
.paper .cal-d{height:30px;font-size:10px;color:var(--rd)}
.paper .cal-d.is-day i{font-size:28px;color:#d23b3b}
.cd{display:flex;justify-content:center;gap:21px;margin-top:40px}
.cd-cell{display:grid;width:65px;height:46px;align-content:center;background:var(--rd2);color:#fff;border-radius:4px;font-family:Arial,sans-serif;font-size:10.5px;line-height:16px}
.cd-cell b{font-weight:400}
.rsvp-box{position:relative;width:240px;margin:30px auto 0;background:#fff;border-radius:5px;box-shadow:0 2px 10px rgba(0,0,0,.15);padding:16px 18px 14px;font-family:Arial,sans-serif}
.rsvp{gap:8px;color:#333}
.rsvp h3{font-size:14.5px;font-weight:700}
.rsvp label,.rsvp fieldset{font-size:10.5px}
.rsvp input[type=text],.rsvp select,.rsvp textarea{padding:7px 9px;font-size:11px;border-color:#e0e0e0;border-radius:4px}
.rsvp button[type=submit]{background:var(--rd);color:#fff;border-radius:4px;font-size:10.5px;font-weight:400;padding:6px}
.hy{display:block;width:90px;height:110px;margin:30px auto 40px}
`;

const HEART = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${HEART_PATH}" fill="currentColor"/></svg>`;
const CLIP = `<svg viewBox="0 0 30 40" style="position:absolute;width:30px;height:40px" aria-hidden="true"><path d="M6 36V8a6 6 0 0 1 12 0v24a4 4 0 0 1-8 0V12" fill="none" stroke="#777" stroke-width="2.2" stroke-linecap="round"/></svg>`;
const PUSHPIN = `<svg viewBox="0 0 28 30" style="position:absolute;width:28px;height:30px;z-index:4" aria-hidden="true"><circle cx="14" cy="10" r="8" fill="#d8323a"/><circle cx="11" cy="7" r="2.5" fill="#fff" opacity=".5"/><path d="M14 18l-2 11" stroke="#888" stroke-width="2"/></svg>`;
const HY_COUPLE = `<svg viewBox="0 0 90 110" aria-hidden="true"><text x="45" y="30" text-anchor="middle" font-family="'Noto Serif SC',serif" font-weight="700" font-size="28" fill="#b3262a">囍</text><path d="M14 108V60a31 31 0 0 1 62 0v48z" fill="#f3e3d6" stroke="#b3262a" stroke-width="2"/><circle cx="36" cy="58" r="6" fill="#2b2622"/><circle cx="36" cy="60" r="5" fill="#fbe0cf"/><path d="M30 66h12v24H30z" fill="#222"/><circle cx="54" cy="58" r="6" fill="#3a2a22"/><circle cx="54" cy="60" r="5" fill="#fbe0cf"/><path d="M46 106l4-36c2-4 6-4 8 0l6 36z" fill="#fff" stroke="#ccc"/><g fill="#c94545">${[[20, 100], [30, 104], [62, 102], [72, 98]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4"/>`).join('')}</g></svg>`;

export function renderScrapbookDoHtml(config: WeddingConfig, guestName = 'Quý Khách'): string {
  const v = buildView(config, guestName);
  const q = photoQueue(v, [v.photos.hero, v.photos.groom, v.photos.bride]);
  const cover = v.photos.hero || q.next();
  const brideP = v.photos.bride || q.next();
  const groomP = v.photos.groom || q.next();
  const frm = q.next();
  const arch = q.next();
  const p1 = q.next();
  const p2 = q.next();
  const p3 = q.next();
  const p4 = q.next();
  const p5 = q.next();
  const p6 = q.take(2);
  const g = v.groom;
  const b = v.bride;
  const alt = `Ảnh cưới ${g.name} và ${b.name}`;

  let cal = '';
  if (v.hasDate) {
    const lead = (new Date(v.year, v.monthIndex, 1).getDay() + 6) % 7;
    const days = new Date(v.year, v.monthIndex + 1, 0).getDate();
    const cells: string[] = [];
    for (let i = 0; i < lead; i++) cells.push('<span class="cal-d is-empty" aria-hidden="true"></span>');
    for (let n = 1; n <= days; n++) cells.push(n === v.dayNum ? `<span class="cal-d is-day" aria-label="Ngày cưới ${n}"><i aria-hidden="true">${HEART}</i><b>${n}</b></span>` : `<span class="cal-d">${n}</span>`);
    cal = `<div class="paper" data-anim="fadeInUp"><div class="cal" role="group" aria-label="Lịch tháng ${Number(v.month)} năm ${v.yearStr}">${cells.join('')}</div></div>`;
  }

  const body = `
<div class="page">
  <section class="red cover tear-b" data-after-open>
    <p class="wm" data-anim="fadeIn">We're Married</p>
    <p class="cn" style="top:68px;left:150px" data-anim="fadeInRight">${g.name}</p>
    <p class="cn" style="top:103px;left:220px;font-family:var(--q);font-size:22px" aria-hidden="true">&amp;</p>
    <p class="cn" style="top:126px;left:230px" data-anim="fadeInRight">${b.name}</p>
    ${cover ? `<span class="cut" style="top:190px;left:14px;width:340px;height:340px;rotate:-2deg" data-anim="zoomIn">${img(cover, alt, '', true)}</span>` : ''}
    <span class="tape" style="top:180px;left:30px;rotate:-20deg"></span><span class="tape" style="top:520px;left:280px;rotate:14deg"></span>
  </section>
  <section class="red lead tear-t tear-b" style="margin-top:14px">
    <p class="u" data-anim="fadeInLeft">Khi bạn nhận được chiếc thiệp này</p><br/>
    <p class="u" style="margin-left:80px" data-anim="fadeInRight">Thì đám cưới của chúng tớ...</p><br/>
    <p class="u" style="margin-left:24px" data-anim="fadeInLeft">Đã đến rất gần rồiii</p><br/>
    <p class="u" data-anim="fadeInRight">Và đây là một chiếc thiệp mời chân thành</p>
    <p class="sm c" data-anim="fadeInUp">Trân trọng mời ${v.guest} và người thương đến dự lễ cưới của chúng tôi.<br/>Sự hiện diện của ${v.guest} sẽ là niềm hạnh phúc lớn lao của chúng tôi.</p>
    <p class="en c" data-anim="fadeInUp">"To Our Family And Friends,<br/>Thank You For Celebrating Our Special Day,<br/>Supporting Us And Sharing Our Love."</p>
  </section>
  <p style="padding:30px 0 0 6px"><span class="stamp">ABOUT</span> <span class="stamp" style="font-size:32px;rotate:4deg">US</span></p>
  <section class="about">
    ${brideP ? `<span class="cut" style="top:20px;left:4px;width:160px;height:200px;rotate:-3deg" data-anim="fadeInLeft">${img(brideP, `Cô dâu ${b.name}`)}</span>` : ''}
    <p class="poem" style="top:10px;right:8px;text-align:right" data-anim="fadeInRight">Tình yêu tựa ngọn gió dài,<br/>Cuốn anh về phía em.<br/>Băng qua biển rộng vượt ngàn núi cao,<br/>Nơi nào có em,<br/>Nơi đó chính là điểm dừng chân của anh<br/>Anh yêu em!</p>
    <p class="band" style="top:240px;padding-left:14px">Cô dâu: ${b.fullName}</p>
    <p class="poem" style="top:330px;left:9px" data-anim="fadeInLeft">Em là bức thư tình của những ngày đã qua,<br/>Là ánh hoàng hôn còn vương vấn chưa tàn.<br/>Là cơn gió mãi cuộn trào dưới chân,<br/>Cũng là người anh yêu sâu đậm.</p>
    ${groomP ? `<span class="cut" style="top:300px;left:200px;width:160px;height:200px;rotate:3deg" data-anim="fadeInRight">${img(groomP, `Chú rể ${g.name}`)}</span>` : ''}
    <p class="band" style="top:520px;text-align:right;padding-right:14px">Chú rể: ${g.fullName}</p>
  </section>
  <p class="poemr c" style="margin-top:-150px" data-anim="fadeInUp">Mưa khói tan vào nhân thế,<br/>Trăng sao sáng vì em.<br/>Anh lang thang khắp núi sông biển rộng,<br/>Nhưng trái tim vẫn chỉ hướng về ánh mắt và nụ cười của em.</p>
  ${frm ? `<span class="frm" data-anim="fadeInUp">${img(frm, alt)}</span>` : ''}
  <div class="wel"><span class="stamp s1">WELCOME</span><span class="stamp s2" style="font-size:44px">WEDDING</span><p class="br">Brief is life but love is long.</p></div>
  ${arch ? `<span class="archp" data-anim="fadeInUp">${img(arch, alt)}<p class="wg">We got<br/>Married</p></span>` : ''}
  <p class="verse c" data-anim="fadeInUp">Ánh sáng trời bừng xuống,<br/>Hòa vào chốn nhân gian<br/>Ta vượt ngàn sông núi,<br/>Để cùng chung bốn mùa.</p>
  <section style="position:relative;height:560px;margin-top:30px">
    ${p1 ? `<span class="pin" style="top:0;left:30px;width:300px;height:330px;rotate:3deg" data-anim="fadeInRight">${img(p1, alt)}</span>` : ''}
    ${CLIP.replace('position:absolute;', 'position:absolute;top:-10px;left:150px;')}
    ${p2 ? `<span class="pin" style="top:300px;left:16px;width:170px;height:200px;rotate:-5deg" data-anim="fadeInLeft">${img(p2, alt)}</span>` : ''}
    <span class="film" style="top:520px;left:180px;rotate:-14deg"></span><span class="film" style="top:220px;left:-10px;rotate:-70deg"></span>
  </section>
  ${v.hasDate || v.venue ? `<div class="info" data-anim="fadeInUp">${v.hasDate ? `<b>Thời gian tổ chức</b><br/>${v.weekday}, Ngày ${v.day} tháng ${v.month} năm ${v.yearStr}<br/><small>${v.lunar ? v.lunar.replace(/^\(|\)$/g, '') + ' ' : ''}vào lúc ${v.time}</small><br/>` : ''}${v.venue || v.address ? `Địa chỉ tổ chức tiệc cưới<br/><small>${[v.venue, v.address].filter(Boolean).join(', ')}</small>` : ''}</div>` : ''}
  ${v.mapEmbed ? `<div class="mapw" data-anim="fadeIn">${mapHtml(v)}</div>` : ''}
  ${cal}
  ${countdownHtml(v)}
  ${p3 ? `<span class="pin" style="position:relative;display:block;width:180px;height:116px;margin:30px auto 0;border:1px solid #b3262a" data-anim="zoomIn">${img(p3, alt)}</span>` : ''}
  <p class="verse c" data-anim="fadeInUp">Có người nói,<br/>Nơi trái tim bình yên chính là quê hương.<br/>Từ giây phút ấy,<br/>Ta chỉ muốn cùng em dựng nên một tổ ấm yêu thương.</p>
  <section class="red tear-t tear-b" style="margin-top:30px;padding:30px 0;position:relative">
    ${p4 ? `<span class="pin" style="position:relative;display:block;width:160px;height:210px;margin:0 auto;rotate:2deg" data-anim="zoomIn">${img(p4, alt)}</span>` : ''}
    <p class="verse c" style="color:#f7f4f4" data-anim="fadeInUp">Với anh,<br/>Em là ánh sáng rực rỡ.<br/>Cùng là con gió lặng thầm rơi xuống nhân gian.<br/>Điều duy nhất vạn trọng.</p>
  </section>
  ${p5 ? `<section style="position:relative;height:300px;margin-top:30px">${PUSHPIN.replace('position:absolute;', 'position:absolute;top:-6px;left:60px;')}<span class="pin" style="top:10px;left:20px;width:250px;height:180px;rotate:-4deg" data-anim="fadeInLeft">${img(p5, alt)}</span>${p6[0] ? `<span class="pin" style="top:120px;left:150px;width:200px;height:150px;rotate:5deg" data-anim="fadeInRight">${img(p6[0], alt)}</span>` : ''}</section>` : ''}
  <p class="verse c" data-anim="fadeInUp">Tình yêu như hoa bay trong gió.<br/>Chập chờn lay động.<br/>Gặp được em, thế gian bỗng rực rỡ biết bao.</p>
  <div class="rsvp-box" data-anim="fadeInUp">${rsvpHtml(v)}</div>
  ${giftBoxHtml(v)}
  <p class="c" style="font-family:var(--ds);font-size:20px;color:var(--rd);margin-top:30px">Rất hân hạnh được đón tiếp !</p>
  <span class="hy" aria-hidden="true">${HY_COUPLE}</span>
</div>`;

  return documentHtml({ title: `${g.name} &amp; ${b.name} - Thiệp cưới`, fonts: FONTS, css: CSS, body, theme: SCRAPBOOK_DO_ID, noCover: true });
}
