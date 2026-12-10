import type { WeddingConfig } from '../types';
import { buildView, giftBoxHtml, documentHtml, HEART_PATH, img, mapHtml, photoQueue, rsvpHtml } from './shared';

/**
 * Mẫu Rừng Trăng, dựng lại 1:1 theo mẫu CineLove "thiep-cuoi-23" (đo ở khổ 375px, cao 5497px):
 * nền trắng, ảnh phim; bìa có "25 / 12" mảnh, tiêu đề hồng "ĐÁM CƯỚI CỦA CHÚNG TỚ", "our love" và tên hai người;
 * thẻ nhạc "Cầu hôn"; 婚礼邀请函 / welcome to our wedding; các chương "Định Mệnh", "Tương Phùng" với nét hoa hồng,
 * ảnh tròn hai người và các khổ thơ chữ mảnh; lịch đè trên ảnh; Thời gian | Time; Address | Địa điểm; bản đồ;
 * hồi âm nút hồng; chibi; Thanks.
 * Font: Signora → Sofia Sans Extra Condensed mảnh, Carlytte → Corinthia, Mallong → Sofia Sans Extra Condensed đậm,
 * chữ thư pháp → Zhi Mang Xing, chữ máy chữ tay → Homemade Apple. Nét hoa, chibi: SVG.
 */
export const RUNG_TRANG_ID = 'rung-trang';

const FONTS =
  'family=Sofia+Sans+Extra+Condensed:wght@300;400;700&family=Corinthia:wght@700&family=Zhi+Mang+Xing&family=Homemade+Apple&family=Quicksand:wght@500';

const CSS = `
:root{--pk:#e8307a;--sf:'Sofia Sans Extra Condensed',sans-serif;--co:'Corinthia',cursive;--zm:'Zhi Mang Xing',cursive;--ha:'Homemade Apple',cursive}
body{background:#eee;font-family:var(--sf);font-weight:300;color:#000}
.page{background:#fff;overflow:hidden}
.c{text-align:center}
.cover{position:relative;height:632px;color:#fff}
.cover>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.cover::after{content:"";position:absolute;inset:0;background:linear-gradient(rgba(0,0,0,0) 50%,rgba(0,0,0,.25))}
.cover p{position:absolute;z-index:1}
.dd{top:296px;left:0;right:0;font-size:56px;font-weight:300;letter-spacing:.02em}
.tt{position:absolute;z-index:1;top:381px;left:0;right:0;white-space:nowrap;font-weight:700;font-size:33px;color:var(--pk);letter-spacing:.01em}
.ol{top:446px;left:0;right:0;font-family:var(--ha);font-size:22px}
.cn{bottom:52px;width:115px;font-size:26px;font-weight:400;color:var(--pk);text-shadow:0 1px 4px rgba(0,0,0,.25)}
.cr{bottom:24px;width:115px;font-size:19.5px}
.snow{position:absolute;inset:0;z-index:1;pointer-events:none}
.snow i{position:absolute;width:3px;height:3px;border-radius:50%;background:#fff;opacity:.8;animation:sn 7s linear infinite}
@keyframes sn{from{transform:translateY(-20px)}to{transform:translateY(640px)}}
.player{display:grid;grid-template-columns:1fr auto;align-items:center;margin:28px 22px 0;padding:14px 18px;background:#efefef;border-radius:6px}
.player .t{font-size:15px}
.player .bar{grid-column:1;height:2px;background:#ccc;margin-top:14px;position:relative}
.player .bar::after{content:"";position:absolute;left:30%;top:-3px;width:8px;height:8px;border-radius:50%;background:#999}
.player .tm{grid-column:1;display:flex;justify-content:space-between;font-family:Arial,sans-serif;font-size:7.5px;color:#999;margin-top:6px}
.player .eq{grid-row:1/4;grid-column:2;display:flex;gap:3px;align-items:flex-end;height:20px}
.player .eq i{width:4px;background:#111;animation:eq 1s ease-in-out infinite}
@keyframes eq{0%,100%{height:6px}50%{height:20px}}
.cal-cn{font-family:var(--zm);font-size:30px;margin-top:22px}
.wel{font-family:var(--ha);font-size:13px;letter-spacing:3px;margin-top:6px}
.ph{display:block;margin:20px auto 0}
.ph img,.pair img,.calp img{width:100%;height:100%;object-fit:cover;display:block}
.ch{display:flex;justify-content:center;align-items:center;gap:8px;margin-top:40px;font-family:var(--co);font-weight:700;font-size:34px}
.ch svg{width:30px;height:57px}
.kids{display:grid;grid-template-columns:1fr 1fr;justify-items:center;margin-top:20px;font-family:'Quicksand',sans-serif;font-weight:500;font-size:12.75px}
.kids span{display:block;width:121px;height:121px;border-radius:50%;overflow:hidden;border:2px solid #f3c0d3;margin-bottom:10px}
.kids img{width:100%;height:100%;object-fit:cover}
.nm{font-size:19.5px;margin-top:14px}
.poem{font-size:18px;line-height:27.2px;margin-top:22px}
.pair{display:grid;grid-template-columns:170px 174px;justify-content:center;gap:8px;margin-top:8px}
.pair span{height:236px}
.calp{position:relative;height:467px;margin:18px 14px 0}
.calp .cal{position:absolute;left:0;right:0;bottom:0;gap:0;background:rgba(0,0,0,.45);color:#fff;padding:10px 4px}
.calp .cal-h{display:none}
.calp .cal-d{height:34px;font-size:12px}
.calp .cal-d.is-day i{font-size:30px;color:#d62a36}
.lbl{font-size:19.5px;margin-top:24px}
.inf{font-size:18px;line-height:24px;margin-top:6px}
.wgm{font-family:var(--ha);font-size:16px;letter-spacing:2px;text-align:right;padding-right:6px;margin-top:20px}
.mapw{width:270px;height:164px;margin:12px auto 0;border-radius:7px;overflow:hidden}
.mapw .map,.mapw iframe{width:100%;height:100%;border:0;display:block}
.rsvp-box{width:237px;margin:30px auto 0;background:#fff;border:1px solid #e0e0e0;border-radius:5px;box-shadow:0 2px 10px rgba(0,0,0,.1);padding:16px 18px 14px;font-family:Arial,sans-serif;font-weight:400}
.rsvp{gap:8px;color:#333}
.rsvp h3{font-size:14.5px;font-weight:700}
.rsvp label,.rsvp fieldset{font-size:10.5px}
.rsvp input[type=text],.rsvp select,.rsvp textarea{padding:7px 9px;font-size:11px;border-color:#e0e0e0;border-radius:4px}
.rsvp button[type=submit]{background:var(--pk);color:#fff;border-radius:4px;font-size:10.5px;font-weight:400;padding:6px}
.chibi{display:block;width:52px;height:66px;margin:40px auto 0}
.thx{font-family:var(--ha);font-size:30px;margin:40px 0 50px}
`;

const HEART = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${HEART_PATH}" fill="currentColor"/></svg>`;
const ROSE = `<svg viewBox="0 0 30 57" fill="none" stroke="#111" stroke-width="1" stroke-linecap="round" aria-hidden="true"><path d="M15 56V22"/><path d="M8 12c0-6 6-9 9-6 4-4 8 2 6 6 2 4-2 9-7 9s-8-4-8-9z"/><path d="M12 10c2 2 5 2 7 0M13 14c2 1 4 1 6-1"/><path d="M15 34c-5-1-9-4-9-8 5 0 8 3 9 8zM15 42c5-2 8-6 8-10-5 1-8 5-8 10z"/></svg>`;
const CHIBI = `<svg viewBox="0 0 52 66" aria-hidden="true"><circle cx="18" cy="10" r="7" fill="#2b2622"/><circle cx="18" cy="12.5" r="6" fill="#fbe0cf"/><path d="M11 20h14v26H11z" fill="#222"/><path d="M12 46h5v18h-5zM20 46h5v18h-5z" fill="#222"/><path d="M17 20l1 7 1-7" fill="#fff"/><circle cx="36" cy="11" r="7" fill="#3a2a22"/><circle cx="36" cy="13.5" r="6" fill="#fbe0cf"/><path d="M26 65l5-38c2-6 10-6 12 0l5 38z" fill="#fff" stroke="#ccc"/><circle cx="30" cy="34" r="3" fill="#f6a5b4"/></svg>`;

export function renderRungTrangHtml(config: WeddingConfig, guestName = 'Quý Khách'): string {
  const v = buildView(config, guestName);
  const q = photoQueue(v, [v.photos.hero, v.photos.groom, v.photos.bride]);
  const cover = v.photos.hero || q.next();
  const p1 = q.next();
  const groomP = v.photos.groom || q.next();
  const brideP = v.photos.bride || q.next();
  const wide1 = q.next();
  const wide2 = q.next();
  const pair = q.take(2);
  const tall = q.next();
  const w3 = q.take(2);
  const calP = q.next();
  const g = v.groom;
  const b = v.bride;
  const alt = `Ảnh cưới ${g.name} và ${b.name}`;
  const snow = Array.from({ length: 26 }, (_, i) => `<i style="left:${(i * 37) % 100}%;top:${-((i * 29) % 100)}%;animation-delay:${-((i * 0.9) % 7).toFixed(1)}s;animation-duration:${6 + (i % 4)}s"></i>`).join('');

  let cal = '';
  if (v.hasDate) {
    const lead = (new Date(v.year, v.monthIndex, 1).getDay() + 6) % 7;
    const days = new Date(v.year, v.monthIndex + 1, 0).getDate();
    const cells: string[] = [];
    for (let i = 0; i < lead; i++) cells.push('<span class="cal-d is-empty" aria-hidden="true"></span>');
    for (let n = 1; n <= days; n++) cells.push(n === v.dayNum ? `<span class="cal-d is-day" aria-label="Ngày cưới ${n}"><i aria-hidden="true">${HEART}</i><b>${n}</b></span>` : `<span class="cal-d">${n}</span>`);
    cal = `<div class="cal" role="group" aria-label="Lịch tháng ${Number(v.month)} năm ${v.yearStr}">${cells.join('')}</div>`;
  }
  const poem = (lines: string[]) => `<p class="poem c" data-anim="fadeInUp">${lines.join('<br/>')}</p>`;

  const body = `
<div class="page">
  <section class="cover" data-after-open>
    ${cover ? img(cover, alt, '', true) : ''}
    <div class="snow" aria-hidden="true">${snow}</div>
    ${v.hasDate ? `<p class="dd c" data-anim="fadeIn">${v.day} / ${v.month}</p>` : ''}
    <h1 class="tt c" data-anim="fadeInUp">ĐÁM CƯỚI CỦA CHÚNG TỚ</h1>
    <p class="ol c" data-anim="fadeIn">our love</p>
    <p class="cn c" style="left:10px" data-anim="fadeInLeft">${g.name}</p><p class="cr c" style="left:10px">Chú Rể</p>
    <p class="cn c" style="right:27px" data-anim="fadeInRight">${b.name}</p><p class="cr c" style="right:27px">Cô Dâu</p>
  </section>
  <div class="player" aria-hidden="true"><p class="t">Cầu hôn</p><span class="eq"><i></i><i style="animation-delay:-.3s"></i><i style="animation-delay:-.6s"></i><i style="animation-delay:-.2s"></i></span><span class="bar"></span><span class="tm"><span>00:00</span><span>05:20</span></span></div>
  <p class="cal-cn c" data-anim="fadeIn" lang="zh">婚礼邀请函</p>
  <p class="wel c" data-anim="fadeIn">welcome to our wedding</p>
  ${p1 ? `<span class="ph" style="width:332px;height:455px" data-anim="fadeIn">${img(p1, alt)}</span>` : ''}
  <p class="ch" data-anim="fadeIn">${ROSE}<span>Định Mệnh</span></p>
  <div class="kids" data-anim="fadeInUp"><div>${groomP ? `<span>${img(groomP, `Chú rể ${g.name}`)}</span>` : ''}${g.fullName}</div><div>${brideP ? `<span>${img(brideP, `Cô dâu ${b.name}`)}</span>` : ''}${b.fullName}</div></div>
  <p class="nm c">${g.name} &amp; ${b.name}</p>
  ${wide1 ? `<span class="ph" style="width:338px;height:220px" data-anim="fadeIn">${img(wide1, alt)}</span>` : ''}
  ${poem(['Vầng trăng soi buổi chào đời', 'Giữa muôn vũ trụ, duyên trời trao nhau', 'Ngẫu nhiên may mắn nhiệm mầu', 'Gặp nhau lãng mạn tựa sao giữa trời.'])}
  <p class="ch" style="margin-top:24px" data-anim="fadeIn">${ROSE}<span>Tương Phùng</span></p>
  ${wide2 ? `<span class="ph" style="width:351px;height:223px;margin-top:10px" data-anim="fadeIn">${img(wide2, alt)}</span>` : ''}
  ${pair.length ? `<div class="pair">${pair.map((x, i) => `<span data-anim="${i ? 'fadeInRight' : 'fadeInLeft'}">${img(x, alt)}</span>`).join('')}</div>` : ''}
  ${poem(['Mờ sương lạc chốn thần tiên,', 'Cùng nhau đi hết bốn miền xuân thu.'])}
  ${tall ? `<span class="ph" style="width:351px;height:472px" data-anim="fadeIn">${img(tall, alt)}</span>` : ''}
  ${poem(['Chỉ cần người ấy kề bên,', 'Mọi điều giản dị cũng nên tuyệt vời.'])}
  ${w3.map((x) => `<span class="ph" style="width:351px;height:206px;margin-top:6px" data-anim="fadeIn">${img(x, alt)}</span>`).join('')}
  ${poem(['Thời gian gửi gắm duyên trời,', 'Cho ta bên mãi, một đời vấn vương.', 'Xuân qua hạ đến thu thường,', 'Đông sang vẫn thắm tình thương vẹn đầy.'])}
  <p class="lbl c" style="margin-top:40px">/ It ' s romantic to meet you /</p>
  ${calP ? `<div class="calp" data-anim="fadeIn">${img(calP, alt)}${cal}</div>` : ''}
  ${v.hasDate ? `<p class="lbl c">Thời gian | Time</p><p class="inf c">${v.weekday} ngày ${v.day} tháng ${v.month} năm ${v.yearStr}<br/>${v.lunar ? `${v.lunar.replace(/^\(|\)$/g, '').replace(/^tức /i, '')} ` : ''}${v.time}</p>` : ''}
  <p class="wgm" data-anim="fadeInRight">we got married</p>
  ${v.venue || v.mapEmbed ? `<p class="lbl c" style="margin-top:40px">Address | Địa điểm</p>${v.mapEmbed ? `<div class="mapw">${mapHtml(v)}</div>` : ''}<p class="lbl c" style="margin-top:14px">${[v.venue, v.address].filter(Boolean).join(', ')}</p>` : ''}
  <div class="rsvp-box" data-anim="fadeInUp">${rsvpHtml(v)}</div>
  ${giftBoxHtml(v)}
  ${poem(['Biển trời rộng lớn mênh mông,', 'Chúng mình hẹn ước trọn vòng yêu thương.', 'Thời gian dẫu có vô thường,', 'Bên nhau mãi mãi tình vương chẳng rời.'])}
  <span class="chibi a-float" aria-hidden="true">${CHIBI}</span>
  <p class="thx c" data-anim="fadeInUp">Thanks</p>
</div>`;

  return documentHtml({ title: `${g.name} &amp; ${b.name} - Thiệp cưới`, fonts: FONTS, css: CSS, body, theme: RUNG_TRANG_ID, noCover: true });
}
