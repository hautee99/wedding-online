import type { WeddingConfig } from '../types';
import { buildView, giftBoxHtml, countdownHtml, documentHtml, HEART_PATH, img, mapHtml, photoQueue, rsvpHtml } from './shared';

/**
 * Mẫu Hỷ Vàng Đỏ, dựng lại 1:1 theo mẫu CineLove "thiep-cuoi-17" (đo ở khổ 375px, cao 7324px):
 * ảnh studio phông đỏ phủ kim tuyến vàng rơi; bìa có chữ "Chúng mình về chung một nhà" vàng, chữ 囍 vàng, tên và
 * GROOM / BRIDE; các khổ chữ tiếng Anh nhỏ hai bên; ảnh ngang có ngày; "My lover"; hai ảnh đôi; câu chuyện; ảnh vòm;
 * "LOVE 20/08 YOU"; lịch trên nền đỏ; "Save the date" kèm đếm ngược ô đỏ; bản đồ viền đỏ; hồi âm; Thank you.
 * Font: Signora → Cormorant Garamond, Moon Light → Dancing Script, chữ tiêu đề dạng ảnh → Italiana.
 * Chữ 囍, kim tuyến: CSS và chữ Hán Noto Serif SC.
 */
export const HY_VANG_DO_ID = 'hy-vang-do';

const FONTS =
  'family=Cormorant+Garamond:ital,wght@0,500;0,700;1,500&family=Dancing+Script:wght@700&family=Italiana&family=Noto+Serif+SC:wght@700&family=Mrs+Saint+Delafield';

const CSS = `
:root{--r:#b30e0e;--rd:#7a1516;--gd:#ffe094;--cg:'Cormorant Garamond',serif;--ds:'Dancing Script',cursive;--it:'Italiana',serif;--sd:'Mrs Saint Delafield',cursive}
body{background:#efe5e5;font-family:var(--cg);font-weight:500;color:#000;letter-spacing:.5px}
.page{background:#fff;overflow:hidden}
.c{text-align:center}
.red{position:relative;color:#fff}
.red>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.gold{position:absolute;inset:0;z-index:1;pointer-events:none;overflow:hidden}
.gold i{position:absolute;width:4px;height:6px;background:#f5cf6a;border-radius:1px;opacity:.9;animation:gfall 6s linear infinite}
@keyframes gfall{from{transform:translateY(-30px) rotate(0)}to{transform:translateY(760px) rotate(360deg)}}
.cover{height:738px}
.cover::after{content:"";position:absolute;inset:0;z-index:1;background:linear-gradient(rgba(110,10,12,.55),rgba(110,10,12,0) 45%)}
.cover .tx{position:absolute;z-index:2;left:0;right:0}
.cv1{top:7px;font-size:19.5px;color:var(--gd)}
.hy{top:34px;font-family:'Noto Serif SC',serif;font-weight:700;font-size:40px;color:#f2c14e;line-height:48px}
.mot{top:100px;font-size:11px;line-height:14px;color:#ffe9c3;padding:0 70px}
.cpl{top:188px;display:grid;grid-template-columns:1fr 26px 1fr;align-items:center;font-size:19.5px}
.cpl span:first-child{text-align:right}.cpl span:last-child{text-align:left}
.cpl svg{width:17px;height:20px;color:#f2c14e;justify-self:center}
.gb{top:222px;display:grid;grid-template-columns:1fr 1fr;font-size:16.5px;color:var(--gd);padding:0 60px}
.side{display:grid;grid-template-columns:1fr 1fr;gap:20px;padding:12px 6px 0;font-size:11px;line-height:15px}
.side p:last-child{text-align:right}
.hp{display:block;width:260px;height:190px;margin:60px auto 0}
.hp img,.duo img,.arch img,.ph img{width:100%;height:100%;object-fit:cover;display:block}
.dt{font-size:18px;margin-top:12px}
.verse{font-size:18px;line-height:24.3px;margin-top:20px}
.en{font-size:16.5px;color:var(--r);margin-top:18px}
.born{font-size:18px;letter-spacing:6px;color:var(--r);margin-top:30px;padding:0 20px}
.story{font-size:15px;line-height:23px;padding:0 40px;margin-top:14px}
.ttl{font-family:var(--it);font-size:46px;color:var(--r);margin-top:40px}
.duo{display:grid;grid-template-columns:185px 184px;justify-content:space-between;position:relative;margin-top:20px}
.duo span{height:287px}
.gbr{display:grid;grid-template-columns:1fr 26px 1fr;align-items:center;margin-top:14px;text-align:center}
.gbr .l{font-size:19.5px;color:var(--r)}
.gbr b{display:block;font-weight:700;font-size:18px;margin-top:6px}
.gbr svg{width:26px;height:23px;color:var(--r)}
.ph{display:block}
.arch{position:relative;height:420px;margin-top:20px}
.arch .a{position:absolute;top:0;left:0;width:246px;height:356px;border-radius:123px 123px 0 0;overflow:hidden}
.arch .vl{position:absolute;top:50px;left:310px;width:1px;height:80px;background:#999}
.arch .tp{position:absolute;top:286px;right:12px;font-size:15px;line-height:24.9px;text-align:right}
.lyou{display:grid;grid-template-columns:1fr auto 1fr;margin:14px 17px 0;font-family:var(--ds);font-size:18px;text-transform:uppercase;color:var(--r)}
.lyou b{font-family:var(--cg);font-size:19.5px;font-weight:700}
.calw{position:relative;margin-top:30px;background:var(--rd);color:#fff;padding:20px 12px 16px}
.calw .cal{gap:0}
.calw .cal-h{display:none}
.calw .cal-d{height:32px;font-size:12px}
.calw .cal-d.is-day i{font-size:30px;color:#e0303c}
.std{font-family:var(--it);font-size:40px;color:var(--r);margin-top:30px}
.std+p{font-size:15px;color:var(--r);margin-top:-6px}
.cd{display:flex;justify-content:center;gap:24px;margin-top:20px}
.cd-cell{display:grid;width:40px;height:38px;align-content:center;background:var(--rd);color:#fff;border-radius:4px;font-family:Arial,sans-serif;font-size:9px;line-height:13px}
.cd-cell b{font-weight:400}
.mapw{width:270px;height:160px;margin:24px auto 0;border:4px solid var(--rd);border-radius:6px;overflow:hidden}
.mapw .map,.mapw iframe{width:100%;height:100%;border:0;display:block}
.info{font-size:15px;line-height:22px;margin-top:12px}
.rsvp-box{width:240px;margin:30px auto 0;background:#fff;border:1px solid #e0e0e0;border-radius:5px;box-shadow:0 2px 10px rgba(0,0,0,.1);padding:16px 18px 14px;font-family:Arial,sans-serif;letter-spacing:0}
.rsvp{gap:8px;color:#333}
.rsvp h3{font-size:14.5px;font-weight:700}
.rsvp label,.rsvp fieldset{font-size:10.5px}
.rsvp input[type=text],.rsvp select,.rsvp textarea{padding:7px 9px;font-size:11px;border-color:#e0e0e0;border-radius:4px}
.rsvp button[type=submit]{background:var(--rd);color:#fff;border-radius:4px;font-size:10.5px;font-weight:400;padding:6px}
.end{font-size:15px;line-height:26px;padding:0 20px;margin-top:40px}
.thx{font-family:var(--it);font-size:44px;color:var(--r);margin:40px 0 50px}
`;

const HEART = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${HEART_PATH}" fill="currentColor"/></svg>`;
const gold = (n: number, h: number) => `<div class="gold" aria-hidden="true">${Array.from({ length: n }, (_, i) => `<i style="left:${(i * 41) % 100}%;top:${-((i * 23) % 100)}%;animation-duration:${(h / 120 + (i % 4)).toFixed(1)}s;animation-delay:${-((i * 0.7) % 6).toFixed(1)}s;transform:scale(${0.6 + (i % 3) * 0.3})"></i>`).join('')}</div>`;

export function renderHyVangDoHtml(config: WeddingConfig, guestName = 'Quý Khách'): string {
  const v = buildView(config, guestName);
  const q = photoQueue(v, [v.photos.hero, v.photos.groom, v.photos.bride]);
  const cover = v.photos.hero || q.next();
  const hp = q.next();
  const red2 = q.next();
  const groomP = v.photos.groom || q.next();
  const brideP = v.photos.bride || q.next();
  const sq = q.next();
  const archP = q.next();
  const red3 = q.next();
  const tall = q.next();
  const big = q.next();
  const red4 = q.next();
  const endP = q.next();
  const g = v.groom;
  const b = v.bride;
  const alt = `Ảnh cưới ${g.name} và ${b.name}`;
  const ddmm = v.hasDate ? `${v.day}/${v.month}` : '';

  let cal = '';
  if (v.hasDate) {
    const lead = (new Date(v.year, v.monthIndex, 1).getDay() + 6) % 7;
    const days = new Date(v.year, v.monthIndex + 1, 0).getDate();
    const cells: string[] = [];
    for (let i = 0; i < lead; i++) cells.push('<span class="cal-d is-empty" aria-hidden="true"></span>');
    for (let n = 1; n <= days; n++) cells.push(n === v.dayNum ? `<span class="cal-d is-day" aria-label="Ngày cưới ${n}"><i aria-hidden="true">${HEART}</i><b>${n}</b></span>` : `<span class="cal-d">${n}</span>`);
    cal = `<div class="calw" data-anim="fadeIn"><p class="c" style="font-size:11px;font-style:italic;opacity:.8;margin-bottom:8px">When you are not, love is not.</p><div class="cal" role="group" aria-label="Lịch tháng ${Number(v.month)} năm ${v.yearStr}">${cells.join('')}</div></div>`;
  }
  const redBlock = (src: string | undefined, h: number, inner = '') => (src ? `<section class="red" style="height:${h}px" data-anim="fadeIn">${img(src, alt)}${gold(22, h)}${inner}</section>` : '');

  const body = `
<div class="page">
  <section class="red cover" data-after-open>
    ${cover ? img(cover, alt, '', true) : ''}${gold(34, 738)}
    <p class="tx cv1 c" data-anim="fadeInDown">Chúng mình về chung một nhà</p>
    <p class="tx hy c a-pulse" aria-hidden="true">囍</p>
    <p class="tx mot c" data-anim="fadeIn">No measure of time with you will be long enough, but let's start with forever.</p>
    <h1 class="tx cpl" style="font-weight:500" data-anim="fadeInUp"><span>${g.fullName}</span>${HEART}<span>${b.fullName}</span></h1>
    <p class="tx gb c" aria-hidden="true"><span>GROOM</span><span>BRIDE</span></p>
  </section>
  <div class="side"><p data-anim="fadeInLeft">When I met you, I knew I would forever be by your side. Forever your partner and forever your love.</p><p data-anim="fadeInRight">You don't know how long I've waited for you. I'd rather die than stay away from you.</p></div>
  ${hp ? `<span class="hp" data-anim="zoomIn">${img(hp, alt)}</span>` : ''}
  ${v.hasDate ? `<p class="dt c">${v.day}/${v.month}/${v.yearStr}</p>` : ''}
  <p class="verse c" data-anim="fadeInUp">Gặp em là chuyện tình cờ<br/>Yêu em là cả giấc mơ trong đời.</p>
  <p class="en c" data-anim="fadeInUp">Love has no definition, you are in it.</p>
  ${redBlock(red2, 430)}
  <p class="born c" data-anim="fadeInUp">Born free, loving and fearless</p>
  <p class="story c" data-anim="fadeInUp">Bạn từng bảo: người xứng đáng rồi sẽ đến. Hôm nay, người ấy đang bên cạnh mình. Khi bạn mở tấm thiệp này, chúng mình đang đếm từng ngày hạnh phúc, và mong rằng bạn sẽ có mặt trong khoảnh khắc ý nghĩa nhất cuộc đời.</p>
  <p class="ttl c" data-anim="fadeIn">My lover</p>
  ${groomP || brideP ? `<div class="duo">${groomP ? `<span data-anim="fadeInLeft">${img(groomP, `Chú rể ${g.name}`)}</span>` : '<span></span>'}${brideP ? `<span data-anim="fadeInRight">${img(brideP, `Cô dâu ${b.name}`)}</span>` : '<span></span>'}${gold(14, 290)}</div>` : ''}
  <div class="gbr"><div><p class="l">GROOM</p><b>${g.fullName}</b></div><span class="a-pulse">${HEART}</span><div><p class="l">BRIDE</p><b>${b.fullName}</b></div></div>
  <p class="story c" style="padding:0 11px;line-height:22px;margin-top:20px" data-anim="fadeInUp">Chúng ta – hai con người nhỏ bé giữa thế gian rộng lớn,<br/>vẫn tìm thấy nhau giữa vô vàn ngã rẽ.<br/>Em tin rằng, có một điều gì đó rất đẹp,<br/>Đã dẫn lối để chúng ta gặp nhau,<br/>Chia sẻ cùng một bầu trời,<br/>Bước vào cuộc đời nhau như một phép nhiệm màu</p>
  ${sq ? `<section class="red" style="height:374px;margin-top:40px" data-anim="fadeIn">${img(sq, alt)}${gold(18, 374)}</section>` : ''}
  <p class="en c" style="padding:0 30px" data-anim="fadeInUp">Because of you, I really feel happy at many times.</p>
  ${archP ? `<section class="arch"><span class="a" data-anim="fadeInLeft">${img(archP, alt)}</span><span class="vl"></span><p class="tp" data-anim="fadeInRight">Tình yêu là những tháng năm<br/>Cùng nhau đi hết trăm năm cuộc đời<br/>Dài như bốn mùa rong chơi<br/>Tóc xanh hóa bạc vẫn cười bên nhau</p></section>` : ''}
  ${redBlock(red3, 262)}
  ${tall ? `<span class="ph" style="height:504px" data-anim="fadeIn">${img(tall, alt)}</span>` : ''}
  ${big ? `<section class="arch" style="height:400px;margin-top:40px"><span class="a" style="left:53px;width:267px;height:376px" data-anim="zoomIn">${img(big, alt)}</span></section>` : ''}
  <p class="lyou"><span>Love</span><b>${ddmm}</b><span style="text-align:right">You</span></p>
  <p class="c" style="font-size:16.5px;margin-top:14px;padding:0 20px" data-anim="fadeInUp">Giữa muôn trùng thế giới, em là rung động duy nhất của anh</p>
  ${redBlock(red4, 500)}
  ${cal}
  <p class="std c" data-anim="zoomIn">Save the date</p><p class="c">(Hẹn nhau ở đám cưới nhé)</p>
  ${countdownHtml(v)}
  ${v.mapEmbed ? `<div class="mapw">${mapHtml(v)}</div>` : ''}
  <p class="info c" data-anim="fadeInUp">${[v.venue, v.address].filter(Boolean).join(', ')}${v.hasDate ? `<br/>${v.weekday} ngày ${v.day} tháng ${v.month} năm ${v.yearStr}<br/>${v.lunar ? v.lunar.replace(/^\(|\)$/g, '') + ' ' : ''}${v.time}` : ''}</p>
  ${endP ? `<section class="red" style="height:300px;margin-top:40px" data-anim="fadeIn">${img(endP, alt)}${gold(16, 300)}</section>` : ''}
  <div class="rsvp-box" data-anim="fadeInUp">${rsvpHtml(v)}</div>
  ${giftBoxHtml(v)}
  <p class="c" style="font-size:15px;line-height:22px;margin-top:20px">Love triumphs over everything<br/>Love has no age,<br/>no limit and no death.</p>
  <p class="end c" data-anim="fadeInUp">Hôn lễ là nghi thức long trọng nhất cho một lời hứa trọn đời. Chúng mình đã quyết định nắm tay nhau đi hết cuộc đời, yêu nhau bằng cả tấm lòng, dưới danh nghĩa là một gia đình. Và hôm nay, chúng mình mong được chia sẻ hạnh phúc ấy, để niềm vui lan tỏa cùng bốn mùa trong tim các bạn.</p>
  <p class="thx c" data-anim="fadeInUp">Thank you</p>
</div>`;

  return documentHtml({ title: `${g.name} &amp; ${b.name} - Thiệp cưới`, fonts: FONTS, css: CSS, body, theme: HY_VANG_DO_ID, noCover: true });
}
