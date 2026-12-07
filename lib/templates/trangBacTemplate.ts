import type { WeddingConfig } from '../types';
import { buildView, countdownHtml, documentHtml, giftsHtml, HEART_PATH, img, mapHtml, photoQueue, rsvpHtml } from './shared';

/**
 * Mẫu Trắng Bạc, dựng lại 1:1 theo mẫu CineLove "thiep-cuoi-36" (đo ở khổ 375px, cao 6733px):
 * nền trắng phủ vệt nắng qua rèm; ảnh trong khung vòm lượn sóng với chữ cong WEDDING INVITATION / WE GOT
 * MARRIED và sao lấp lánh; ô ngày giờ kẻ khung; các khổ thơ viết tay; ảnh oval kèm đếm ngược ô trắng;
 * cụm ảnh so le với chữ tiếng Anh; lịch khung hồng có gáy lò xo; TIME, ADDRESS, TIPS; hồi âm; bao lì xì và
 * thẻ QR mừng cưới; THANK YOU với nét vẽ cô dâu chú rể.
 * Font: Playfair Display, Open Sans, Poppins giữ đúng bản gốc; Aquarelle → Dancing Script, Carlytte → Corinthia,
 * Mallong → Great Vibes, chữ tiêu đề dạng ảnh → Italiana. Khung vòm, sao, bao lì xì, nét vẽ: SVG.
 */
export const TRANG_BAC_ID = 'trang-bac';

const FONTS =
  'family=Playfair+Display:wght@500&family=Open+Sans:wght@500;600&family=Poppins&family=Dancing+Script:wght@500&family=Corinthia:wght@700&family=Great+Vibes&family=Italiana&family=Mrs+Saint+Delafield';

const CSS = `
:root{--ink:#454139;--red:#c44b4b;--pink:#f396a1;--pf:'Playfair Display',serif;--os:'Open Sans',sans-serif;--ds:'Dancing Script',cursive;--co:'Corinthia',cursive;--gv:'Great Vibes',cursive;--it:'Italiana',serif}
body{background:#ecebea;font-family:var(--os);font-weight:500;color:#000}
.page{position:relative;background:#fff;overflow:hidden}
.page::before{content:"";position:absolute;inset:0;pointer-events:none;z-index:5;background:
 repeating-linear-gradient(115deg,rgba(255,255,255,0) 0 60px,rgba(120,112,100,.028) 60px 140px,rgba(255,255,255,0) 110px 190px),
 radial-gradient(120% 40% at 80% 0%,rgba(255,250,235,.35),transparent 60%);mix-blend-mode:multiply}
.c{text-align:center}
.r{text-align:right}
.motto{padding:15px 40px 0 30px;font-size:9.75px;color:var(--ink);text-align:center;line-height:13px}
.hero{position:relative;height:560px}
.frame{position:absolute;top:100px;left:20px;width:336px;height:505px}
.frame .ph{position:absolute;inset:0;-webkit-mask:var(--arch) center/100% 100% no-repeat;mask:var(--arch) center/100% 100% no-repeat}
.frame img{width:100%;height:100%;object-fit:cover}
.frame svg.edge{position:absolute;inset:-4px;width:calc(100% + 8px);height:calc(100% + 8px)}
.arcs{position:absolute;top:50px;left:25px;width:325px;height:560px;pointer-events:none;z-index:3;overflow:visible}
.wscript{position:absolute;top:500px;left:106px;width:192px;text-align:center;color:#fff;font-family:var(--it);font-size:40px;letter-spacing:.04em;text-shadow:0 2px 10px rgba(0,0,0,.25)}
.star{position:absolute;width:19px;height:25px;color:#fff}
.vt{position:absolute;font-family:var(--it);color:#6d6a64;writing-mode:vertical-rl;font-size:38px;letter-spacing:.06em}
.nm{font-family:var(--pf);font-size:19.5px;margin-top:104px;padding-left:20px;text-align:left;padding-left:90px}
.dt{display:grid;grid-template-columns:1fr 62px 1fr;width:240px;margin:12px 0 0 50px;border-top:1px solid #000;border-bottom:1px solid #000;font-size:14.25px;line-height:21px;text-align:center}
.dt b{display:grid;place-items:center;font-size:22px;font-weight:600;border-left:1px solid #000;border-right:1px solid #000}
.addr{display:flex;gap:14px;align-items:baseline;padding:16px 0 0 7px;font-size:14.25px}
.addr i{font-family:var(--co);font-style:normal;font-weight:700;font-size:28px;color:var(--red)}
.st2{display:grid;gap:8px;margin:44px 0 0 47px;width:311px}
.st2 span{height:207px}
.st2 img,.ab img,.ov img,.col img,.full img,.lv img,.ovs img,.end img{width:100%;height:100%;object-fit:cover;display:block}
.poem{font-family:var(--ds);color:var(--ink);font-size:17.25px;line-height:31px}
.tt{font-family:var(--it);color:#3d3a35;font-size:30px;letter-spacing:.05em;line-height:1}
.ab{position:relative;height:440px;margin-top:22px}
.ab span{position:absolute}
.ab .nm2{position:absolute;top:288px;right:22px;width:151px;font-family:var(--gv);font-size:30px;line-height:46px;color:var(--red);text-align:right}
.ov{position:relative;height:440px;margin-top:40px}
.ov .o{position:absolute;top:0;left:3px;width:303px;height:429px;border-radius:50%;overflow:hidden}
.ov .cd{position:absolute;top:90px;right:14px;display:grid;gap:20px}
.ov .cd-cell{display:grid;width:46px;height:47px;align-content:center;border-radius:4px;background:#fff;box-shadow:0 2px 8px rgba(0,0,0,.12);color:var(--red);font-family:'Poppins',sans-serif;font-size:12.75px;line-height:16px}
.ov .cd-cell b{font-weight:400}
.lovet{display:flex;align-items:center;gap:10px;padding-left:19px}
.lovet::after{content:"";width:1px;height:46px;background:#3d3a35;display:block;position:relative;top:34px;left:-58px}
.col{position:relative;height:560px;margin-top:20px}
.col span{position:absolute;box-shadow:0 4px 10px -6px rgba(0,0,0,.3)}
.col p{position:absolute;font-size:14.25px;line-height:24px;color:var(--ink);text-transform:uppercase}
.full{height:564px;margin-top:40px}
.lv{position:relative;height:470px;margin-top:40px}
.lv .big{position:absolute;top:0;left:14px;width:266px;height:401px}
.lv .vt{top:0;right:6px;font-size:44px}
.lv .ovs{position:absolute;top:238px;left:216px;width:157px;height:238px;padding:5px;background:#fff;border-radius:50%;box-shadow:0 4px 14px -6px rgba(0,0,0,.35)}
.lv .ovs img{border-radius:50%}
.std{font-family:'Mrs Saint Delafield',cursive;font-size:52px;color:var(--red);transform:rotate(-8deg);margin:-6px 0 0 30px;line-height:1}
.calc{position:relative;width:268px;margin:24px 0 0 49px;border:2px solid var(--pink);background:#fff;padding:14px 10px 12px 24px;box-shadow:-11px -19px 0 -2px #fff,-11px -19px 0 0 #eee}
.calc .hd{display:flex;justify-content:space-between;color:var(--pink);font-family:Arial,sans-serif;font-size:24px;line-height:20px;padding:0 6px}
.calc .bar{height:16px;border-radius:10px;background:var(--pink);margin:12px 0 4px}
.calc .ring{position:absolute;left:-10px;width:16px;height:42px;border-radius:8px;background:var(--pink)}
.calc .cal{gap:0;font-family:Arial,sans-serif}
.calc .cal-h{font-size:9px;color:#333;opacity:1;margin-top:-17px;color:#fff}
.calc .cal-d{height:22px;font-size:10px;color:#666}
.calc .cal-d.is-day i{font-size:28px;color:#e43a4c}
.tm{display:flex;gap:10px;align-items:center;margin:32px 0 0 15px;font-size:12.75px;line-height:20px}
.mapw{margin:18px 50px 0 48px;height:163px;overflow:hidden}
.mapw iframe,.mapw .map,.mapw .map iframe{width:100%;height:100%;border:0;display:block}
.end{position:relative;height:248px;margin-top:30px;-webkit-mask-image:linear-gradient(#000 70%,transparent);mask-image:linear-gradient(#000 70%,transparent)}
.tips{padding:10px 18px 0 38px;font-size:13.5px;line-height:22.3px}
.tips li{position:relative;list-style:none}
.tips li::before{content:"";position:absolute;left:-12px;top:9px;width:5px;height:5px;border-radius:50%;background:#d33}
.rsvp-box{width:260px;margin:30px auto 0;background:#fff;border:1px solid #e0e0e0;border-radius:5px;box-shadow:0 2px 10px rgba(0,0,0,.1);padding:16px 22px 14px;font-family:Arial,sans-serif;position:relative;z-index:6}
.rsvp{gap:8px;color:#333}
.rsvp h3{font-size:14.5px;font-weight:700}
.rsvp label,.rsvp fieldset{font-size:10.5px}
.rsvp input[type=text],.rsvp select,.rsvp textarea{padding:7px 9px;font-size:11px;border-color:#e0e0e0;border-radius:4px}
.rsvp button[type=submit]{background:#f45b5b;color:#fff;border-radius:4px;font-size:10.5px;font-weight:400;padding:6px}
.qrcard{position:relative;width:150px;margin:20px auto 0;padding:26px 12px 14px;border:4px solid #a94a5a;border-radius:6px;background:#fff;text-align:center;font-family:Arial,sans-serif;z-index:6}
.qrcard::before,.qrcard::after{content:"";position:absolute;top:-12px;width:8px;height:18px;border-radius:4px;background:#a94a5a}
.qrcard::before{left:30px}.qrcard::after{right:30px}
.qrcard b{display:block;font-size:14px;font-weight:400;color:#222;margin-bottom:8px}
.qrcard button{border:0;background:none;padding:0;cursor:pointer;font:inherit;color:#222;font-size:11px;text-decoration:underline}
.gift-list{padding:0 18px;position:relative;z-index:6}
.gift-card{border:1px solid #eee;border-radius:10px;padding:12px;margin-top:10px;text-align:center}
.gift-qr{width:140px;height:140px;margin:8px auto}
.verse{font-size:12.75px;line-height:27px;margin-top:14px}
.thx{position:relative;height:160px;margin-top:12px}
.thx .tt{position:absolute;top:60px;left:0;right:0;text-align:center;font-size:36px;z-index:1}
.thx svg{position:absolute;top:0;left:50%;width:110px;height:150px;margin-left:-55px;opacity:.55}
`;

const ARCH_PATH =
  'M0 1000V230C0 200 22 190 40 180C60 170 70 150 75 120C85 60 160 20 250 10C340 20 415 60 425 120C430 150 440 170 460 180C478 190 500 200 500 230V1000Z';
const ARCH = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 500 1000' preserveAspectRatio='none'><path d='${ARCH_PATH}'/></svg>`)}")`;
const HEART = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${HEART_PATH}" fill="currentColor"/></svg>`;
const STAR = `<svg viewBox="0 0 19 25" aria-hidden="true"><path d="M9.5 0C10.4 8 11.2 11 19 12.5 11.2 14 10.4 17 9.5 25 8.6 17 7.8 14 0 12.5 7.8 11 8.6 8 9.5 0Z" fill="currentColor"/></svg>`;

/** Chữ cong trên và dưới khung vòm. */
const ARCS = `<svg class="arcs" viewBox="0 0 325 560" aria-hidden="true"><defs><path id="tarc" d="M40 125C60 15 265 15 285 125"/><path id="barc" d="M80 486C120 520 205 520 245 486"/></defs>
<text font-family="Italiana,serif" font-size="13" letter-spacing="5" fill="#4b4740" style="font-family:Italiana,serif"><textPath href="#tarc" startOffset="50%" text-anchor="middle">WEDDING INVITATION</textPath></text>
<text font-family="Italiana,serif" font-size="11" letter-spacing="5" fill="#4b4740"><textPath href="#barc" startOffset="50%" text-anchor="middle">WE GOT MARRIED</textPath></text></svg>`;

/** Bao lì xì đỏ kiểu "kết hôn chứng" đặt chéo. */
const ENVS = `<svg viewBox="0 0 90 60" style="display:block;width:90px;height:60px;margin:40px auto 0;position:relative;z-index:6" aria-hidden="true">
<g transform="rotate(-10 25 30)"><rect x="8" y="8" width="34" height="46" rx="3" fill="#d6262c"/><rect x="13" y="14" width="24" height="9" fill="#f2c14e"/><text x="25" y="21.5" font-size="6" text-anchor="middle" fill="#b0161b" font-family="serif">结婚证</text></g>
<g transform="rotate(8 62 30)"><rect x="46" y="6" width="34" height="46" rx="3" fill="#e0353a"/><rect x="51" y="12" width="24" height="9" fill="#f2c14e"/><text x="63" y="19.5" font-size="6" text-anchor="middle" fill="#b0161b" font-family="serif">结婚证</text></g></svg>`;

/** Nét vẽ cô dâu chú rể mảnh sau chữ THANK YOU. */
const COUPLE_LINE = `<svg viewBox="0 0 110 150" aria-hidden="true"><g fill="none" stroke="#8c8577" stroke-width="1" stroke-linecap="round"><circle cx="40" cy="22" r="9"/><path d="M40 31v10M30 44c6-4 14-4 20 0l4 46H26z"/><path d="M34 90l-2 50M46 90l2 50"/><circle cx="72" cy="26" r="8"/><path d="M64 22c-4 6-2 14 4 16M72 34v6"/><path d="M60 46c6-6 18-6 24 0l18 96H44z"/><path d="M66 60c4 20 4 50 0 80M82 60c6 26 12 54 16 80"/></g></svg>`;

const TIPS = [
  'Xin vui lòng xác nhận trước với chúng mình số lượng người tham dự để tiện sắp xếp chỗ ngồi (bạn có thể điền vào phần phản hồi trong thiệp mời nhé~).',
  'Nếu có việc bận đột xuất không thể đến được, mong bạn báo trước.',
  'Bạn nào cần chỗ nghỉ, vui lòng liên hệ trước để mình sắp xếp~',
  'Nếu bạn không có thời gian hoặc đã có kế hoạch khác nên không thể tham dự, cũng cứ nói thẳng với chúng mình nhé, đừng ngại gì cả. Chúng ta còn nhiều dịp để gặp nhau mà~',
  'Ngày vui chủ yếu là ăn uống vui vẻ, hôm đó có thể bận rộn không kịp chăm sóc chu đáo hết mọi người, mong được thông cảm. Hẹn gặp bạn tại đám cưới nhé~',
];

export function renderTrangBacHtml(config: WeddingConfig, guestName = 'Quý Khách'): string {
  const v = buildView(config, guestName);
  const q = photoQueue(v, [v.photos.hero]);
  const hero = v.photos.hero || q.next();
  const st2 = q.take(2);
  const ab = q.take(2);
  const ov = q.next();
  const col = q.take(4);
  const full = q.next();
  const lvBig = q.next();
  const lvSmall = q.next();
  const end = q.next();
  const g = v.groom;
  const b = v.bride;
  const alt = `Ảnh cưới ${g.name} và ${b.name}`;
  const hour = v.time;

  let cal = '';
  if (v.hasDate) {
    const lead = (new Date(v.year, v.monthIndex, 1).getDay() + 6) % 7;
    const days = new Date(v.year, v.monthIndex + 1, 0).getDate();
    const cells = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((h) => `<span class="cal-h" aria-hidden="true">${h}</span>`);
    for (let i = 0; i < lead; i++) cells.push('<span class="cal-d is-empty" aria-hidden="true"></span>');
    for (let n = 1; n <= days; n++) cells.push(n === v.dayNum ? `<span class="cal-d is-day" aria-label="Ngày cưới ${n}"><i aria-hidden="true">${HEART}</i><b>${n}</b></span>` : `<span class="cal-d">${n}</span>`);
    cal = `<div class="calc" data-anim="fadeInUp"><span class="ring" style="top:20px"></span><span class="ring" style="top:150px"></span>
      <p class="hd"><span>${Number(v.month)}</span><span>${v.yearStr}</span></p><div class="bar"></div>
      <div class="cal" role="group" aria-label="Lịch tháng ${Number(v.month)} năm ${v.yearStr}">${cells.join('')}</div></div>`;
  }

  const body = `
<div class="page" style="--arch:${ARCH}">
  <p class="motto" data-anim="fadeIn">I love three things in this world. Sun, moon and you. Sun for morning, moon for night, and you forever.</p>
  <section class="hero" data-after-open>
    ${ARCS}
    ${hero ? `<div class="frame" data-anim="zoomIn"><div class="ph">${img(hero, alt, '', true)}</div><svg class="edge" viewBox="0 0 500 1000" preserveAspectRatio="none" aria-hidden="true"><path d="${ARCH_PATH}" fill="none" stroke="#fff" stroke-width="6" vector-effect="non-scaling-stroke"/></svg></div>` : ''}
    <span class="star a-pulse" style="top:62px;left:50px">${STAR}</span>
    <span class="star a-pulse" style="top:60px;left:319px;color:#fff">${STAR}</span>
    <span class="star a-pulse" style="top:534px;left:193px">${STAR}</span>
    <p class="wscript" data-anim="fadeInUp">WEDDING</p>
  </section>
  <p class="vt" style="top:666px;right:4px" aria-hidden="true">INVITATION</p>
  <h1 class="nm" data-anim="fadeInUp">${g.name} &amp; ${b.name}</h1>
  ${v.hasDate ? `<div class="dt" data-anim="fadeInUp"><span>${v.weekday}<br/>${hour}</span><b>${v.day}</b><span>Tháng ${Number(v.month)}<br/>${v.yearStr}</span></div>` : ''}
  ${v.venue ? `<p class="addr" data-anim="fadeInLeft"><i>Address /</i><span>${v.venue}</span></p>` : ''}
  ${st2.length ? `<div class="st2">${st2.map((x) => `<span data-anim="fadeInRight">${img(x, alt)}</span>`).join('')}</div>` : ''}
  <p class="poem" style="padding:40px 17px 0" data-anim="fadeInUp">Mời bạn tới dự lễ thành hôn của chúng mình<br/>Để cùng chứng kiến khoảnh khắc thiêng liêng nhất</p>
  <section class="ab">
    <p class="tt" style="position:absolute;top:2px;left:3px" data-anim="fadeInLeft">ABOUT US</p>
    ${ab[0] ? `<span style="top:38px;left:0;width:165px;height:380px" data-anim="fadeInLeft">${img(ab[0], alt)}</span>` : ''}
    ${ab[1] ? `<span style="top:0;left:175px;width:200px;height:281px" data-anim="fadeInRight">${img(ab[1], alt)}</span>` : ''}
    <p class="nm2" data-anim="fadeInRight">${g.name}<br/>&amp;<br/>${b.name}</p>
  </section>
  <p class="poem c" style="padding:30px 25px 0;font-size:18.75px;line-height:31.7px" data-anim="fadeInUp">Đời dài muôn mảnh bình yên<br/>Em mang lãng mạn dịu hiền bước qua.<br/>Sáng ngời dáng ngọc ngọc ngà<br/>Cùng anh sánh bước chan hòa trọn đời.</p>
  ${ov ? `<section class="ov"><span class="o" data-anim="zoomIn">${img(ov, alt)}</span>${countdownHtml(v)}</section>` : countdownHtml(v)}
  <p class="poem r" style="padding:28px 10px 0 0;font-size:16.5px;line-height:32.8px" data-anim="fadeInRight">Đường đời muôn dặm thênh thang<br/>Bao nhiêu phong cảnh rỡ ràng trước sau.<br/>Quan trọng vẫn mãi bền lâu<br/>Là người sánh bước, cùng nhau vui buồn.</p>
  <p class="tt" style="padding-left:19px;margin-top:-58px" data-anim="fadeInLeft">LOVE</p>
  ${col.length ? `<section class="col">
    <p style="top:10px;left:24px;width:128px" data-anim="fadeInLeft">You are my end<br/>and my beginning</p>
    ${col[0] ? `<span style="top:86px;left:21px;width:167px;height:215px" data-anim="fadeInLeft">${img(col[0], alt)}</span>` : ''}
    ${col[1] ? `<span style="top:6px;left:199px;width:162px;height:243px" data-anim="fadeInRight">${img(col[1], alt)}</span>` : ''}
    ${col[2] ? `<span style="top:262px;left:175px;width:186px;height:186px" data-anim="fadeInRight">${img(col[2], alt)}</span>` : ''}
    ${col[3] ? `<span style="top:312px;left:20px;width:145px;height:218px" data-anim="fadeInLeft">${img(col[3], alt)}</span>` : ''}
    <p style="top:458px;left:191px;width:152px;text-align:center" data-anim="fadeInUp">Love and freedom<br/>you and gentleness</p>
  </section>` : ''}
  <p class="poem c" style="padding:10px 30px 0;font-size:20.25px;line-height:34.2px" data-anim="fadeInUp">Đời này quý giá vô ngần<br/>Có anh chung bước, muôn phần đẹp tươi.</p>
  ${full ? `<div class="full" data-anim="fadeIn">${img(full, alt)}</div>` : ''}
  <p class="r" style="padding:20px 24px 0 0;font-size:12px;line-height:23.9px;color:var(--ink)" data-anim="fadeInRight">Đường đời muôn dặm thênh thang<br/>Bao nhiêu phong cảnh rỡ ràng trước sau.<br/>Quan trọng vẫn mãi bền lâu<br/>Là người sánh bước, cùng nhau vui buồn.</p>
  <p class="poem c" style="padding:30px 30px 0;line-height:34.3px" data-anim="fadeInUp">Gặp anh nắng rót vàng tơ<br/>Mây trôi cũng hóa nên thơ dịu hiền.<br/>Chiều về gió thoảng êm đềm<br/>Hình như cũng ngọt như men rượu hồng.</p>
  ${lvBig ? `<section class="lv"><span class="big" data-anim="fadeInLeft">${img(lvBig, alt)}</span><p class="vt" aria-hidden="true">I LOVE YOU</p>${lvSmall ? `<span class="ovs" data-anim="zoomIn">${img(lvSmall, alt)}</span>` : ''}</section>` : ''}
  <p class="std" data-anim="fadeInLeft">Save the Date</p>
  ${cal}
  ${v.hasDate ? `<div class="tm" data-anim="fadeInUp"><p class="tt">TIME</p><p>${v.weekday} ngày ${v.day} tháng ${v.month} năm ${v.yearStr}${v.lunar ? `<br/>${v.lunar.replace(/^\(|\)$/g, '')}` : ''}</p></div>` : ''}
  ${v.mapEmbed ? `<div class="mapw" data-anim="fadeIn">${mapHtml(v)}</div>` : ''}
  ${v.venue || v.address ? `<div class="tm" data-anim="fadeInUp"><p class="tt">ADDRESS</p><p>${[v.venue, v.address].filter(Boolean).join(', ')}</p></div>` : ''}
  ${end ? `<div class="end" data-anim="fadeIn">${img(end, alt)}</div>` : ''}
  <p class="tt" style="padding:20px 0 0 25px;font-size:40px" data-anim="fadeInLeft">TIPS</p>
  <ul class="tips" data-anim="fadeInUp">${TIPS.map((t) => `<li>${t}</li>`).join('')}</ul>
  <div class="rsvp-box" data-anim="fadeInUp">${rsvpHtml(v)}</div>
  ${v.gifts.length ? `${ENVS}<div class="qrcard" data-anim="zoomIn"><b>${v.gifts[0].owner || 'Mừng cưới'}</b>${v.gifts[0].qr ? `<img src="${v.gifts[0].qr}" alt="Mã QR mừng cưới" style="width:110px;height:110px;margin:0 auto" loading="lazy"/>` : ''}<button type="button" data-gift-toggle aria-expanded="false" aria-controls="gift-list">Xem thông tin mừng cưới</button></div>
  <p class="c" style="font-size:9px;margin-top:8px">Quét mã QR để gửi quà mừng tới<br/>chúng mình nhé</p>
  <div class="gift-list" id="gift-list">${giftsHtml(v)}</div>` : ''}
  <p class="verse c" data-anim="fadeInUp">Non sông một chặng đường dài<br/>Ba sinh hữu hạnh, duyên này thành đôi.<br/>Tiệc vui ngắn ngủi mà thôi<br/>Nếu điều sơ suất, mong người lượng thương.</p>
  <div class="thx" data-anim="fadeIn">${COUPLE_LINE}<p class="tt">THANK YOU</p></div>
</div>`;

  return documentHtml({ title: `${g.name} &amp; ${b.name} - Thiệp cưới`, fonts: FONTS, css: CSS, body, theme: TRANG_BAC_ID, noCover: true });
}
