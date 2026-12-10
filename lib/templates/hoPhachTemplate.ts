import type { WeddingConfig } from '../types';
import { buildView, giftBoxHtml, countdownHtml, documentHtml, HEART_PATH, img, mapHtml, photoQueue, rsvpHtml } from './shared';

/**
 * Mẫu Hổ Phách, dựng lại 1:1 theo mẫu ZenLove "thiep-cuoi-99-premium" (đo ở khổ 375px, cao 5212px):
 * nền trắng ngà loang màu nước be; "Save THE Date" viết tay vàng nâu #c4995e; chữ tròn màu hổ phách #bf690a; ảnh rộng;
 * lời nhắn "Hi!"; đếm ngược ô hổ phách; thơ; hai ảnh; Invitation; ảnh vòm bo chú rể, cô dâu với nút Liên hệ; ảnh
 * xếp chồng; lịch thanh hổ phách chữ năm mờ; bản đồ viền hổ phách; giờ và nơi tổ chức; cụm ảnh so le; hồi âm.
 * Font: Paris Regular → Mali, Chillatos → Birthstone, Edwardian → Pinyon Script.
 */
export const HO_PHACH_ID = 'ho-phach';

const FONTS = 'family=Mali:wght@400;500&family=Birthstone&family=Pinyon+Script&family=Italiana';

const CSS = `
:root{--gd:#c4995e;--am:#bf690a;--ml:'Mali',cursive;--bs:'Birthstone',cursive;--pin:'Pinyon Script',cursive}
body{background:#efe8de;font-family:var(--ml);color:var(--am)}
.page{background:#fbf8f3;overflow:hidden;letter-spacing:.75px}
.c{text-align:center}
.top{position:relative;height:330px;background:radial-gradient(140px 100px at 10% 20%,rgba(214,190,160,.35),transparent 70%),radial-gradient(160px 120px at 90% 70%,rgba(214,190,160,.3),transparent 70%)}
.top p{position:absolute;color:var(--gd)}
.top .s{top:20px;left:-3px;width:193px;text-align:right;font-family:var(--bs);font-size:84px;line-height:102px}
.top .t{top:100px;left:109px;width:182px;text-align:center;font-family:'Italiana',serif;font-size:35px}
.top .d{top:150px;left:145px;font-family:var(--bs);font-size:84px;line-height:102px}
.top .q{top:266px;left:11px;right:11px;text-align:center;font-size:12px;line-height:23px;color:var(--am)}
.wide{display:block;height:200px;margin:0 20px}
.wide img,.duo img,.arch img,.st img,.col img{width:100%;height:100%;object-fit:cover;display:block}
.txt{font-size:12px;line-height:22px;padding:0 12px;margin-top:30px}
.cd{display:flex;justify-content:center;gap:15px;margin-top:24px}
.cd-cell{display:grid;width:57px;height:62px;align-content:center;background:var(--am);color:#fff;border-radius:7.5px;font-size:14px;line-height:21px}
.cd-cell b{font-weight:400}
.duo{display:grid;grid-template-columns:1fr 1fr;gap:2px;margin:30px 21px 0}
.duo span{height:205px}
.inv{font-family:var(--pin);font-size:37px;color:var(--gd);margin-top:40px}
.arch{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:30px 20px 0}
.arch span{height:170px;border-radius:60px;overflow:hidden}
.who{position:relative;display:grid;grid-template-columns:1fr 1fr;margin-top:14px;font-size:13px}
.who::after{content:"";position:absolute;left:50%;top:-6px;width:1px;height:90px;background:var(--am)}
.who a{display:inline-flex;align-items:center;gap:6px;margin-top:14px;padding:4px 14px;border-radius:7.5px;background:var(--am);color:#fff;font-family:Arial,sans-serif;font-size:12px;letter-spacing:0;text-decoration:none}
.st{display:grid;gap:6px;margin:30px 20px 0}
.st span{height:155px}
.calw{position:relative;margin:30px 50px 0;background:#fff;padding-bottom:8px;overflow:hidden}
.calw .hd{background:var(--am);color:#fff;font-family:Arial,sans-serif;font-size:24px;line-height:32px;padding-left:20px;letter-spacing:0}
.calw .big{position:absolute;left:0;right:0;top:70px;text-align:center;font-family:Arial,sans-serif;font-size:80px;color:rgba(214,190,160,.4);letter-spacing:0}
.calw .cal{position:relative;z-index:1;gap:0;font-family:Arial,sans-serif;letter-spacing:0;color:#222}
.calw .cal-h{opacity:1;font-size:9px;line-height:24px}
.calw .cal-d{height:20px;font-size:9px}
.calw .cal-d.is-day i{font-size:26px;color:#e5484d}
.mapw{width:192px;height:138px;margin:30px auto 0;border:4px solid var(--am);overflow:hidden}
.mapw .map,.mapw iframe{width:100%;height:100%;border:0;display:block}
.col{position:relative;height:300px;margin-top:40px}
.col span{position:absolute}
.rsvp-box{width:240px;margin:30px auto 0;background:#fff;padding:16px 12px 14px;box-shadow:0 4px 14px rgba(0,0,0,.08);font-family:Arial,sans-serif;letter-spacing:0}
.rsvp{gap:8px;color:#333}
.rsvp h3{font-size:13px;font-weight:700}
.rsvp label,.rsvp fieldset{font-size:9.5px}
.rsvp input[type=text],.rsvp select,.rsvp textarea{padding:5px 8px;font-size:10px;border-color:#e6ddd0;border-radius:3px}
.rsvp input[type=radio]{accent-color:#c0303c}
.rsvp button[type=submit]{background:var(--am);color:#fff;border-radius:3px;font-size:9.5px;font-weight:400;padding:5px}
.end{font-size:12px;margin:30px 0 50px}
`;

const HEART = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${HEART_PATH}" fill="currentColor"/></svg>`;
const PHONE = '<svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true"><path d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.6 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.6 3.6a1 1 0 0 1-.25 1z" fill="#fff"/></svg>';

export function renderHoPhachHtml(config: WeddingConfig, guestName = 'Quý Khách'): string {
  const v = buildView(config, guestName);
  const q = photoQueue(v, [v.photos.hero, v.photos.groom, v.photos.bride]);
  const hero = v.photos.hero || q.next();
  const duo = q.take(2);
  const groomP = v.photos.groom || q.next();
  const brideP = v.photos.bride || q.next();
  const st = q.take(3);
  const col = q.take(3);
  const big = q.next();
  const g = v.groom;
  const b = v.bride;
  const alt = `Ảnh cưới ${g.name} và ${b.name}`;
  const lun = v.lunar.replace(/^\(|\)$/g, '');

  let cal = '';
  if (v.hasDate) {
    const lead = (new Date(v.year, v.monthIndex, 1).getDay() + 6) % 7;
    const days = new Date(v.year, v.monthIndex + 1, 0).getDate();
    const cells = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'].map((h) => `<span class="cal-h" aria-hidden="true">${h}</span>`);
    for (let i = 0; i < lead; i++) cells.push('<span class="cal-d is-empty" aria-hidden="true"></span>');
    for (let n = 1; n <= days; n++) cells.push(n === v.dayNum ? `<span class="cal-d is-day" aria-label="Ngày cưới ${n}"><i aria-hidden="true">${HEART}</i><b>${n}</b></span>` : `<span class="cal-d">${n}</span>`);
    cal = `<div class="calw" data-anim="fadeInUp"><p class="hd">${Number(v.month)}.${v.yearStr}</p><span class="big" aria-hidden="true">${v.yearStr}</span><div class="cal" role="group" aria-label="Lịch tháng ${Number(v.month)} năm ${v.yearStr}">${cells.join('')}</div></div>`;
  }

  const body = `
<div class="page">
  <section class="top" data-after-open aria-label="Save the date">
    <p class="s" data-anim="fadeInLeft">Save</p><p class="t" data-anim="zoomIn">THE</p><p class="d" data-anim="fadeInRight">Date</p>
    <p class="q" data-anim="fadeIn">At this moment<br/>love and being loved happen at the same time</p>
  </section>
  ${hero ? `<span class="wide" data-anim="fadeIn">${img(hero, alt, '', true)}</span>` : ''}
  <h1 style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">${g.name} &amp; ${b.name}</h1>
  <p class="txt c" data-anim="fadeInUp">Hi!<br/>Khi ${v.guest} nhận được thiệp mời này,<br/>thời gian đếm ngược đến ngày cưới<br/>của chúng tớ đã bắt đầu rồi!</p>
  ${countdownHtml(v)}
  <p class="txt c" style="line-height:26px" data-anim="fadeInUp">Trước đây tôi cứ nghĩ đám cưới<br/>chỉ là một thông báo chính thức,<br/>nhưng giờ tôi nhận ra đó là một dịp hiếm hoi,<br/>một cuộc hành trình từ phương xa,<br/>và sự hỗ trợ vô điều kiện.<br/>Lâu rồi không gặp,<br/>hẹn gặp lại ở đám cưới! ❤</p>
  ${duo.length ? `<div class="duo">${duo.map((x, i) => `<span data-anim="${i ? 'fadeInRight' : 'fadeInLeft'}">${img(x, alt)}</span>`).join('')}</div>` : ''}
  <p class="inv c" data-anim="fadeIn">Invitation</p>
  <p class="txt c" style="margin-top:10px" data-anim="fadeInUp">Từ khi gặp bạn,<br/>tôi nhận ra rằng ngày mai<br/>và những điều bất ngờ trở nên quan trọng hơn.</p>
  ${groomP || brideP ? `<div class="arch">${groomP ? `<span data-anim="fadeInLeft">${img(groomP, `Chú rể ${g.name}`)}</span>` : '<span></span>'}${brideP ? `<span data-anim="fadeInRight">${img(brideP, `Cô dâu ${b.name}`)}</span>` : '<span></span>'}</div>` : ''}
  <div class="who c"><div>chú rể: ${g.fullName}${v.mapUrl ? `<br/><a href="${v.mapUrl}" target="_blank" rel="noopener">${PHONE}Liên hệ</a>` : ''}</div><div>cô dâu: ${b.fullName}${v.mapUrl ? `<br/><a href="${v.mapUrl}" target="_blank" rel="noopener">${PHONE}Liên hệ</a>` : ''}</div></div>
  <p class="txt c" style="line-height:26px" data-anim="fadeInUp">Sẽ luôn có một khoảnh khắc trong cuộc đời<br/>mỗi người khi họ cần phải kiên định với quyết định của mình,<br/>một khoảnh khắc để nói:<br/>"Đây là con người tôi, đây là sự lựa chọn của tôi."</p>
  ${st.length ? `<div class="st">${st.map((x) => `<span data-anim="fadeInUp">${img(x, alt)}</span>`).join('')}</div>` : ''}
  <p class="txt c" style="line-height:26px" data-anim="fadeInUp">Cuộc đời tôi trôi qua rất nhanh.<br/>Tôi chỉ muốn nắm tay bạn.<br/>Từ ánh bình minh đầu tiên đến<br/>mái tóc bạc trắng của hoàng hôn.</p>
  ${cal}
  ${v.mapEmbed ? `<div class="mapw">${mapHtml(v)}</div>` : ''}
  <p class="txt c" style="line-height:26px" data-anim="fadeInUp">${v.hasDate ? `Vào lúc ${v.time},<br/>${v.weekday}, ngày ${v.day} tháng ${v.month} năm ${v.yearStr}${lun ? `<br/>(${lun})` : ''}<br/>/<br/>` : ''}${[v.venue, v.address].filter(Boolean).join(',<br/>')}</p>
  ${col.length ? `<section class="col">${col[0] ? `<span style="top:0;left:10px;width:170px;height:256px" data-anim="fadeInLeft">${img(col[0], alt)}</span>` : ''}${col[1] ? `<span style="top:40px;left:190px;width:115px;height:160px" data-anim="fadeInRight">${img(col[1], alt)}</span>` : ''}${col[2] ? `<span style="top:210px;left:200px;width:165px;height:90px" data-anim="fadeInRight">${img(col[2], alt)}</span>` : ''}</section>` : ''}
  <p class="txt c" style="line-height:26px" data-anim="fadeInUp">Một người sẽ gặp 29,2 triệu người trong đời,<br/>nhưng xác suất hai người yêu nhau chỉ là 0,000049.<br/>Và rồi tôi gặp bạn.</p>
  ${big ? `<span class="wide" style="height:220px;margin-top:30px" data-anim="zoomIn">${img(big, alt)}</span>` : ''}
  <div class="rsvp-box" data-anim="fadeInUp">${rsvpHtml(v)}</div>
  ${giftBoxHtml(v)}
  <p class="end c" data-anim="fadeIn">Lâu rồi không gặp, hẹn gặp lại ở đám cưới!</p>
</div>`;

  return documentHtml({ title: `${g.name} &amp; ${b.name} - Thiệp cưới`, fonts: FONTS, css: CSS, body, theme: HO_PHACH_ID, noCover: true });
}
