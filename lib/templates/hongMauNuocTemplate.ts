import type { WeddingConfig } from '../types';
import { buildView, countdownHtml, documentHtml, galleryHtml, giftsHtml, HEART_PATH, img, mapHtml, photoQueue, rsvpHtml } from './shared';

/**
 * Mẫu Hồng Màu Nước, dựng lại 1:1 theo mẫu CineLove "thiep-cuoi-114" (đo ở khổ 375px, cao 5961px):
 * nền trắng loang hoa màu nước hồng phấn #e9d1d8 kèm nét tulip; Save The Date viết tay; tên in hoa; ảnh lớn;
 * dòng ngày "19.09" lớn; câu thơ; ảnh khung hồng xen thông tin hai họ; Thư Mời với ba ảnh; tên khách; hai khối
 * sự kiện có ngày số lớn phập phồng; thẻ vòm hồng địa điểm có bản đồ; lịch trình biểu tượng; lịch chữ năm mờ;
 * album 6 ảnh; gallery ảnh có ảnh thu nhỏ; hộp quà trái tim; ảnh có đếm ngược và lời nhắn; hồi âm; hình chibi.
 * Font: Quicksand giữ đúng bản gốc; Beezle → Cormorant Garamond in hoa, DFVN Berfilem → Playfair Display,
 * Edwardian Script → Pinyon Script, Alexandria Signature/HoaTay1/Chillatos → Ephesis/Dancing Script,
 * Chetta Vissto → Bodoni Moda, Mallong → Cormorant Garamond. Hoa màu nước, biểu tượng, hộp quà, chibi: CSS và SVG.
 */
export const HONG_MAU_NUOC_ID = 'hong-mau-nuoc';

const FONTS =
  'family=Quicksand:wght@400;700&family=Cormorant+Garamond:wght@500;600&family=Playfair+Display:wght@600&family=Pinyon+Script&family=Ephesis&family=Dancing+Script:wght@500&family=Bodoni+Moda:wght@400;700&family=Mrs+Saint+Delafield';

const CSS = `
:root{--pk:#e9d1d8;--pk2:#f3dfe5;--wine:#631717;--q:'Quicksand',sans-serif;--cg:'Cormorant Garamond',serif;--pf:'Playfair Display',serif;--pin:'Pinyon Script',cursive;--ep:'Ephesis',cursive;--ds:'Dancing Script',cursive;--bm:'Bodoni Moda',serif;--sd:'Mrs Saint Delafield',cursive}
body{background:#f4eef0;font-family:var(--q);color:#000}
/* Bìa: tờ giấy trắng loang hoa màu nước hồng, nét tulip hai góc, ảnh khung vòm; bấm "Mở thiệp" thì giấy nhấc lên và mờ đi */
.hm-cv{position:fixed;inset:0;z-index:70;display:grid;place-items:center;padding:16px;background:#f4eef0;transition:opacity .9s ease .35s,visibility 0s linear 1.25s}
.is-open .hm-cv{opacity:0;visibility:hidden;pointer-events:none}
.hm-card{position:relative;width:min(100%,360px);max-height:calc(100svh - 32px);display:flex;flex-direction:column;align-items:center;padding:clamp(22px,4.5svh,40px) 26px clamp(22px,4svh,34px);background:#fff;text-align:center;overflow:hidden;box-shadow:0 1px 2px rgba(99,23,23,.08),0 18px 40px -18px rgba(99,23,23,.28);transition:transform 1s cubic-bezier(.6,0,.3,1),opacity .8s ease}
.is-open .hm-card{transform:translateY(-6%) scale(.97);opacity:0}
.hm-card::before{content:"";position:absolute;inset:0;pointer-events:none;background:
 radial-gradient(90px 70px at 96% 3%,rgba(233,170,190,.6),transparent 70%),radial-gradient(120px 90px at 104% 13%,rgba(240,190,205,.5),transparent 70%),
 radial-gradient(70px 55px at 84% 9%,rgba(244,200,212,.45),transparent 70%),radial-gradient(110px 90px at -4% 90%,rgba(240,190,205,.55),transparent 70%),
 radial-gradient(80px 60px at 12% 99%,rgba(236,180,198,.5),transparent 70%),radial-gradient(70px 60px at 2% 78%,rgba(244,205,215,.45),transparent 70%)}
.hm-card>*{position:relative}
.hm-card .tulip{position:absolute;top:auto;opacity:.75}
.hm-card .t1{left:6px;bottom:18px;width:46px;height:100px}
.hm-card .t2{right:8px;top:14px;width:40px;height:86px;transform:scaleX(-1) rotate(-8deg)}
.hm-k{font-size:12px;font-weight:700;letter-spacing:.32em;text-transform:uppercase;color:#7a5560}
.hm-g{margin-top:2px;font-family:var(--ds);font-size:26px;line-height:1.35;color:var(--wine)}
.hm-std{margin-top:clamp(4px,1.6svh,14px);font-family:var(--sd);font-size:clamp(40px,6.4svh,52px);line-height:1.15}
.hm-nm{font-family:var(--cg);font-weight:500;font-size:20px;letter-spacing:.06em;text-transform:uppercase;line-height:1.3}
.hm-nm span{display:inline-block} /* tên dài xuống dòng ở dấu &, không ngắt giữa tên */
.hm-ph{display:block;width:clamp(120px,22svh,168px);aspect-ratio:3/4;margin-top:clamp(10px,2.2svh,18px);padding:5px;border-radius:999px 999px 6px 6px;background:var(--pk)}
.hm-ph img{width:100%;height:100%;object-fit:cover;border-radius:999px 999px 3px 3px}
.hm-dt{display:flex;align-items:center;gap:10px;margin-top:clamp(10px,2svh,16px);font-family:var(--bm);font-size:22px;letter-spacing:.04em}
.hm-dt i{width:1px;height:20px;background:#000}
.hm-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:48px;margin-top:clamp(14px,3svh,26px);padding:0 30px;border:0;border-radius:999px;background:var(--wine);color:#fff;font-family:var(--q);font-size:16px;font-weight:700;letter-spacing:.08em;box-shadow:0 0 0 0 rgba(99,23,23,.35);animation:hmRing 2.4s ease-out 1.2s infinite;transition:background .2s}
.hm-btn:hover{background:#7d2222}
.hm-btn:active{background:#4c1010}
.hm-btn:focus-visible{outline:2px solid var(--wine);outline-offset:4px}
.hm-btn svg{width:16px;height:16px}
.hm-card>.hm-k,.hm-card>.hm-g{animation:hmUp .9s ease .15s both}
.hm-card>.hm-std,.hm-card>.hm-nm{animation:hmUp .9s ease .35s both}
.hm-card>.hm-ph,.hm-card>.hm-dt{animation:hmUp .9s ease .55s both}
@keyframes hmUp{from{opacity:0;transform:translateY(12px)}}
@keyframes hmRing{0%{box-shadow:0 0 0 0 rgba(99,23,23,.35)}70%,100%{box-shadow:0 0 0 14px rgba(99,23,23,0)}}
@media (max-height:620px){.hm-ph{display:none}}
@media (prefers-reduced-motion:reduce){.hm-btn,.hm-card>*{animation:none}.hm-card{transition:none}}
.page{background:#fff;overflow:hidden}
.c{text-align:center}
.wc{position:relative}
.wc::before{content:"";position:absolute;inset:0;pointer-events:none;background:
 radial-gradient(60px 50px at 92% 6%,rgba(233,170,190,.55),transparent 70%),radial-gradient(90px 70px at 98% 14%,rgba(240,190,205,.45),transparent 70%),
 radial-gradient(70px 60px at 84% 22%,rgba(244,200,212,.4),transparent 70%),radial-gradient(80px 60px at 6% 72%,rgba(240,190,205,.45),transparent 70%),
 radial-gradient(110px 80px at 92% 80%,rgba(244,205,215,.5),transparent 70%),radial-gradient(60px 50px at 20% 94%,rgba(236,180,198,.4),transparent 70%)}
.std{font-family:var(--sd);font-size:58px;line-height:70px;padding-top:6px}
.names{font-family:var(--cg);font-weight:500;font-size:24.75px;text-transform:uppercase;letter-spacing:.02em;margin-top:4px}
.hph{display:block;width:238px;height:345px;margin:16px auto 0;overflow:hidden}
/* Ảnh chính: khung đứng yên, ảnh bên trong hiện dần và lùi nhẹ về đúng cỡ, thay cho cả khung phóng to */
.hph.in img{animation:hmSettle 2.6s cubic-bezier(.22,.61,.36,1) both}
@keyframes hmSettle{from{transform:scale(1.08)}to{transform:none}}
@media (prefers-reduced-motion:reduce){.hph.in img{animation:none}}
.hph img,.fr img,.trio img,.alb img,.cdp img{width:100%;height:100%;object-fit:cover;display:block}
.drow{display:grid;grid-template-columns:auto auto auto;justify-content:center;align-items:center;gap:6px;margin-top:20px}
.drow .l{font-family:var(--cg);font-weight:600;font-size:15px;line-height:19px;text-align:center}
.drow b{font-family:var(--pf);font-weight:600;font-size:48px;line-height:56px;border-left:1px solid #000;border-right:1px solid #000;padding:0 10px}
.drow .y{font-family:var(--cg);font-size:15px;line-height:15px;width:24px;text-align:center}
.lun{font-family:var(--cg);font-size:15px;margin-top:6px}
.tulip{position:absolute;left:4px;top:360px;width:60px;height:130px;opacity:.7}
.quote{font-family:var(--ep);font-size:24px;line-height:36px;margin-top:40px}
.duo{display:grid;grid-template-columns:176px 1fr;align-items:center;margin:24px 8px 0}
.duo.rev{grid-template-columns:1fr 179px}
.fr{display:block;height:235px;padding:4px;background:var(--pk)}
.info{text-align:center;padding:0 4px}
.info h3{font-weight:700;font-size:15px;text-transform:uppercase}
.info p{font-weight:700;font-size:11.25px;text-transform:uppercase;line-height:16.8px;margin-top:6px}
.info small{display:block;font-size:10.5px;margin-top:6px}
.info .role{font-family:var(--ds);font-size:16.5px;margin-top:22px;color:#777;text-transform:none;font-weight:400}
.info .nm{font-family:var(--pin);font-size:30.75px;line-height:37px;text-transform:none;font-weight:400}
.tm{font-family:var(--ds);font-size:29px;margin-top:40px;border-top:1px solid #000;width:200px;margin-left:auto;margin-right:auto;padding-top:10px}
.sub{font-weight:700;font-size:11.25px;text-transform:uppercase;line-height:20px;margin-top:6px}
.trio{position:relative;height:190px;margin-top:20px}
.trio span{position:absolute;width:107px;height:161px;box-shadow:0 6px 12px -6px rgba(0,0,0,.4)}
.inv{font-weight:700;font-size:13.5px;text-transform:uppercase;line-height:24px}
.guest{font-family:var(--ds);font-size:32px;color:var(--wine);line-height:42px;margin-top:6px}
.ev{margin-top:30px}
.ev h3{font-weight:700;font-size:18.75px;text-transform:uppercase;line-height:33px}
.ev .row{display:grid;grid-template-columns:1fr 101px 1fr;align-items:center;margin:14px 5px 0;font-size:19.5px;line-height:29px}
.ev .row b{font-family:var(--pf);font-weight:600;font-size:50px;color:var(--wine);border-left:1px solid #000;border-right:1px solid #000;line-height:66px}
.ev .lun{font-family:var(--q);font-size:13.5px;margin-top:14px}
.addr h4{display:inline-block;font-weight:700;font-size:16.5px;border-bottom:1px solid #000;padding:0 10px;margin-top:24px}
.addr .big{font-weight:700;font-size:23.25px;text-transform:uppercase;margin-top:12px}
.addr p{font-size:13.5px;margin-top:4px}
.chibi{display:block;width:52px;height:67px;margin:30px auto 0}
.venue{position:relative;margin:30px 20px 0;padding:28px 16px 20px;background:var(--pk);border-radius:160px 160px 0 0}
.venue .t{font-family:var(--ds);font-size:27px}
.venue .pin{position:absolute;top:84px;left:24px;width:40px;height:52px;color:#fff}
.venue .nmv{font-family:var(--bm);font-weight:700;font-size:22.5px;text-transform:uppercase;line-height:40px;margin-top:8px}
.venue .sub2{font-family:var(--bm);font-size:15px;text-transform:uppercase;letter-spacing:.06em}
.venue .ad{font-style:italic;font-size:12px;margin-top:4px}
.venue .go{display:inline-block;margin-top:12px;padding:0 12px;line-height:19px;border-radius:30px;background:#fff;box-shadow:0 0 10px rgba(0,0,0,.5);font-family:var(--bm);font-size:10.5px;text-transform:uppercase;color:#000;text-decoration:none}
.venue .map{height:146px;margin:14px 6px 0;overflow:hidden}
.venue .map iframe{width:100%;height:100%;border:0;display:block}
.tl{display:grid;grid-template-columns:1fr 1fr;margin:40px 8px 0}
.tl div{display:grid;grid-template-columns:60px 1fr;align-items:center;gap:8px;font-family:var(--cg);font-weight:600;font-size:16.5px;line-height:26px;color:#4a4a4a}
.tl b{display:block;letter-spacing:4px;font-weight:600}
.tl svg{width:56px;height:48px}
.calbox{position:relative;margin:24px 22px 0;padding-bottom:16px;background:#fff;box-shadow:0 4px 18px -8px rgba(0,0,0,.25)}
.calbox .hd{background:var(--pk);color:#fff;font-family:Arial,sans-serif;font-size:29px;line-height:35px;padding:2px 0 2px 26px}
.calbox .big{position:absolute;left:0;right:0;top:140px;text-align:center;font-family:Arial,sans-serif;font-size:100px;color:rgba(233,209,216,.6);z-index:0}
.calbox .cal{position:relative;z-index:1;gap:0;padding:14px 8px 0;font-family:Arial,sans-serif}
.calbox .cal-h{font-size:10.5px;opacity:1;line-height:30px}
.calbox .cal-d{height:27px;font-size:10.5px}
.calbox .cal-d.is-day i{font-size:40px;color:#e43a4c}
.ttl{display:flex;align-items:center;gap:10px;font-family:var(--ds);font-size:26px;padding:40px 10px 0}
.ttl::after{content:"";flex:1;height:1px;background:var(--wine)}
.alb{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:14px 12px 0}
.alb span{height:265px}
.more{display:flex;align-items:center;gap:10px;font-family:var(--ds);font-size:24px;color:var(--wine);padding:20px 10px 0}
.more::after{content:"";flex:1;height:1px;background:var(--wine)}
.galw{margin:14px 12px 0}
.galw .gal [data-main]{aspect-ratio:auto;height:276px;border-radius:16px;background:#f3f4f6}
.giftbox{display:block;width:150px;height:110px;margin:40px auto 0;border:0;background:none;padding:0;cursor:pointer}
.gt{font-family:var(--cg);font-weight:500;font-size:22px;margin-top:10px}
.cdp{position:relative;height:460px;margin-top:30px}
.cdp .cd{position:absolute;top:226px;left:0;right:0;display:flex;justify-content:center;gap:17px}
.cdp .cd-cell{display:grid;width:30px;height:36px;align-content:center;background:rgba(243,214,222,.85);color:#fff;font-size:8px;line-height:12px}
.cdp .cd-cell b{font-weight:400}
.cdp .msg{position:absolute;left:0;right:0;top:300px;background:rgba(233,209,216,.85);color:#fff;font-size:10.5px;line-height:16px;padding:10px 12px;text-align:center}
.rsvp-box{position:relative;width:196px;margin:-30px auto 0;background:#fff;border:1px solid #e0e0e0;border-radius:5px;box-shadow:0 2px 10px rgba(0,0,0,.1);padding:16px 16px 14px;font-family:Arial,sans-serif;z-index:2;width:196px}
.rsvp{gap:8px;color:#333}
.rsvp h3{font-size:13px;font-weight:700}
.rsvp label,.rsvp fieldset{font-size:9.5px}
.rsvp input[type=text],.rsvp select,.rsvp textarea{padding:6px 8px;font-size:10px;border-color:#e0e0e0;border-radius:4px}
.rsvp button[type=submit]{background:#f3b8c6;color:#fff;border-radius:4px;font-size:9.5px;font-weight:400;padding:6px}
.gift-list{padding:0 18px}
.gift-card{border:1px solid var(--pk);border-radius:10px;padding:12px;margin-top:12px;text-align:center}
.gift-qr{width:140px;height:140px;margin:8px auto}
.endchibi{display:block;width:90px;height:130px;margin:40px auto 40px}
`;

const HEART = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${HEART_PATH}" fill="currentColor"/></svg>`;
const TULIP = `<svg class="tulip" viewBox="0 0 60 130" aria-hidden="true"><g fill="none" stroke="#c98a9a" stroke-width="1"><path d="M30 128C28 90 30 60 34 38"/><path d="M22 20c-2 12 4 20 12 20s14-8 12-20c-4 4-8 4-12-6-4 10-8 10-12 6z"/><path d="M30 96c-12-6-22-20-24-36 12 8 20 20 24 36zM32 104c10-10 20-26 20-40-10 10-18 24-20 40z"/></g></svg>`;
const PIN = `<svg viewBox="0 0 40 52" aria-hidden="true"><path d="M20 2C10 2 3 9 3 19c0 13 17 31 17 31s17-18 17-31C37 9 30 2 20 2z" fill="none" stroke="currentColor" stroke-width="2.5"/><circle cx="20" cy="19" r="6" fill="none" stroke="currentColor" stroke-width="2.5"/></svg>`;
const CHIBI = `<svg viewBox="0 0 52 67" aria-hidden="true"><circle cx="18" cy="10" r="6" fill="#3a2a22"/><circle cx="18" cy="12" r="5" fill="#f6d7c3"/><path d="M8 66l4-30c2-8 10-8 12 0l4 30z" fill="#fff" stroke="#ccc"/><path d="M6 28c4-8 20-8 24 0" fill="#fff" stroke="#ddd"/><circle cx="36" cy="9" r="5.5" fill="#2b2b2b"/><circle cx="36" cy="11" r="4.5" fill="#f6d7c3"/><path d="M30 20h12v30h-12z" fill="#222"/><path d="M31 50h4v16h-4zM37 50h4v16h-4z" fill="#222"/><path d="M35 20l1 6 1-6" fill="#fff"/><circle cx="12" cy="36" r="3" fill="#f5a9b8"/></svg>`;
const ARCH_ICON = `<svg viewBox="0 0 56 48" fill="none" stroke="#333" stroke-width="1.1" aria-hidden="true"><path d="M8 46V22a20 20 0 0 1 40 0v24"/><path d="M14 46V24a14 14 0 0 1 28 0v22"/><circle cx="10" cy="14" r="3"/><circle cx="18" cy="6" r="3"/><circle cx="38" cy="6" r="3"/><circle cx="46" cy="14" r="3"/><path d="M24 46v-8h8v8M4 46h48"/></svg>`;
const DINE_ICON = `<svg viewBox="0 0 56 48" fill="none" stroke="#333" stroke-width="1.1" aria-hidden="true"><circle cx="28" cy="24" r="16"/><circle cx="28" cy="24" r="11"/><path d="M6 8v10a3 3 0 0 0 3 3v24M9 8v9M12 8v10a3 3 0 0 1-3 3"/><path d="M50 8c-4 4-4 12-4 16h4v21"/></svg>`;
const HEARTBOX = `<svg viewBox="0 0 150 110" aria-hidden="true"><defs><linearGradient id="hb1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff7a8c"/><stop offset="1" stop-color="#e83f5b"/></linearGradient><linearGradient id="hb2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff9aa8"/><stop offset="1" stop-color="#f2536d"/></linearGradient></defs>
<path d="M18 50c0-14 16-22 30-10 14-12 30-4 30 10 0 16-30 34-30 34S18 66 18 50z" transform="translate(-6 14) scale(1.1)" fill="url(#hb1)"/>
<path d="M18 46c0-14 16-22 30-10 14-12 30-4 30 10" transform="translate(-6 10) scale(1.1)" fill="none" stroke="#ffc1cb" stroke-width="2"/>
<path d="M70 32c0-16 18-26 34-12 16-14 34-6 34 12 0 20-34 40-34 40S70 52 70 32z" transform="rotate(12 104 44)" fill="url(#hb2)"/></svg>`;
const WED_CHIBI = `<svg viewBox="0 0 90 130" aria-hidden="true"><path transform="translate(10 18) scale(3)" d="${HEART_PATH}" fill="#d22a32"/><text x="45" y="12" text-anchor="middle" font-family="Dancing Script,cursive" font-size="13" fill="#222">wedding</text>
<circle cx="34" cy="50" r="8" fill="#2b2b2b"/><circle cx="34" cy="53" r="7" fill="#f6d7c3"/><path d="M26 64h16v36H26z" fill="#222"/><path d="M27 100h5v24h-5zM36 100h5v24h-5z" fill="#222"/>
<circle cx="56" cy="52" r="8" fill="#3a2a22"/><circle cx="56" cy="55" r="7" fill="#f6d7c3"/><path d="M42 126l6-50c2-10 14-10 16 0l8 50z" fill="#fff" stroke="#ccc"/><path d="M48 58c6-6 16-6 22 4l6 30" fill="none" stroke="#ddd"/></svg>`;

export function renderHongMauNuocHtml(config: WeddingConfig, guestName = 'Quý Khách'): string {
  const v = buildView(config, guestName);
  const q = photoQueue(v, [v.photos.hero, v.photos.groom, v.photos.bride]);
  const hero = v.photos.hero || q.next();
  const groomP = v.photos.groom || q.next();
  const brideP = v.photos.bride || q.next();
  const trio = q.take(3);
  const alb = q.take(6);
  const gal = q.take(6);
  const cdP = q.next();
  const g = v.groom;
  const b = v.bride;
  const alt = `Ảnh cưới ${g.name} và ${b.name}`;
  const ceremony = v.schedule.length > 1 ? v.schedule[0] : null;
  const lunar = v.lunar.replace(/^\(|\)$/g, '');
  const parents = (x: typeof g) => `${x.father ? `Ông : ${x.father}<br/>` : ''}${x.mother ? `Bà : ${x.mother}` : ''}`;
  const hh = (t: string) => t.replace(':', 'h');
  const ev = (title: string, time: string) =>
    v.hasDate
      ? `<section class="ev c"><h3 data-anim="fadeInUp">${title}</h3><p class="sub" data-anim="fadeInUp">Được tổ chức vào lúc</p>
      <div class="row"><span data-anim="fadeInLeft"><span style="letter-spacing:4px">${hh(time)}</span><br/>${v.weekday}</span><b class="a-pulse" style="animation-duration:2s">${v.day}</b><span data-anim="fadeInRight">Tháng ${v.month}<br/>Năm ${v.yearStr}</span></div>
      ${lunar ? `<p class="lun">(${lunar})</p>` : ''}</section>`
      : '';

  let cal = '';
  if (v.hasDate) {
    const lead = (new Date(v.year, v.monthIndex, 1).getDay() + 6) % 7;
    const days = new Date(v.year, v.monthIndex + 1, 0).getDate();
    const cells = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((h) => `<span class="cal-h" aria-hidden="true">${h}</span>`);
    for (let i = 0; i < lead; i++) cells.push('<span class="cal-d is-empty" aria-hidden="true"></span>');
    for (let n = 1; n <= days; n++) cells.push(n === v.dayNum ? `<span class="cal-d is-day" aria-label="Ngày cưới ${n}"><i aria-hidden="true">${HEART}</i><b>${n}</b></span>` : `<span class="cal-d">${n}</span>`);
    cal = `<p class="std c" style="font-size:44px;margin-top:30px" data-anim="fadeInUp">Save The Date</p>
    <div class="calbox" data-anim="fadeInUp"><p class="hd">${Number(v.month)}.${v.yearStr}</p><span class="big" aria-hidden="true">${v.yearStr}</span><div class="cal" role="group" aria-label="Lịch tháng ${Number(v.month)} năm ${v.yearStr}">${cells.join('')}</div></div>`;
  }

  const tulipCv = (cls: string) => TULIP.replace('class="tulip"', `class="tulip ${cls}"`);
  const coverHtml = `<div class="intro hm-cv" data-cover aria-label="Bìa thiệp">
  <div class="hm-card">
    ${tulipCv('t1')}${tulipCv('t2')}
    <p class="hm-k">Thân mời</p>
    <p class="hm-g">${v.guest}</p>
    <p class="hm-std">Save The Date</p>
    <p class="hm-nm"><span>${g.name} &amp;</span> <span>${b.name}</span></p>
    ${hero ? `<span class="hm-ph">${img(hero, alt, '', true)}</span>` : ''}
    ${v.hasDate ? `<p class="hm-dt"><span>${v.day}</span><i aria-hidden="true"></i><span>${v.month}</span><i aria-hidden="true"></i><span>${v.yearStr}</span></p>` : ''}
    <button type="button" class="hm-btn" data-open aria-label="Mở thiệp của ${g.name} và ${b.name}">Mở thiệp<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${HEART_PATH}" fill="currentColor"/></svg></button>
  </div>
</div>`;

  const body = `
<div class="page">
  <section class="wc" data-after-open style="padding-bottom:30px">
    <p class="std c" data-anim="fadeInDown">Save The Date</p>
    <h1 class="names c" data-anim="fadeInUp">${g.name} &amp; ${b.name}</h1>
    ${hero ? `<span class="hph" data-anim="fadeIn">${img(hero, alt, '', true)}</span>` : ''}
    ${TULIP}
    ${v.hasDate ? `<div class="drow" data-anim="fadeInUp"><span class="l">${v.time}<br/>${v.weekday.toUpperCase()}</span><b>${v.day}.${v.month}</b><span class="y">${v.yearStr.slice(0, 2)}<br/>${v.yearStr.slice(2)}</span></div>
    ${lunar ? `<p class="lun c">(${lunar})</p>` : ''}` : ''}
  </section>
  <p class="quote c" data-anim="fadeInUp">Hôn nhân là chuyện cả đời<br/>Yêu người vừa ý, cưới người mình thương</p>
  <div class="duo">${groomP ? `<span class="fr" data-anim="fadeInLeft">${img(groomP, `Chú rể ${g.name}`)}</span>` : '<span></span>'}
    <div class="info" data-anim="fadeInRight"><h3>Nhà Trai</h3><p>${parents(g)}</p><p class="role">Chú rể</p><p class="nm">${g.fullName}</p></div></div>
  <div class="duo rev"><div class="info" data-anim="fadeInLeft"><h3>Nhà Gái</h3><p>${parents(b)}</p><p class="role">Cô dâu</p><p class="nm">${b.fullName}</p></div>
    ${brideP ? `<span class="fr" data-anim="fadeInRight">${img(brideP, `Cô dâu ${b.name}`)}</span>` : '<span></span>'}</div>
  <p class="tm c" data-anim="fadeInUp">Thư Mời</p>
  <p class="sub c">Tham dự lễ cưới ${g.name} &amp; ${b.name}</p>
  ${trio.length ? `<div class="trio">${trio.map((x, i) => `<span style="${['top:0;left:14px', 'top:15px;left:135px;width:104px;height:159px', 'top:0;left:252px'][i]}" data-anim="${['fadeInLeft', 'fadeInUp', 'fadeInRight'][i]}">${img(x, alt)}</span>`).join('')}</div>` : ''}
  <p class="inv c" style="margin-top:20px">Trân trọng kính mời</p>
  <p class="guest c" data-anim="zoomIn">${v.guest}</p>
  <p class="inv c" style="margin-top:14px">Tới dự bữa tiệc thân mật<br/>chung vui cùng gia đình chúng tôi</p>
  ${ceremony ? ev('Lễ Thành Hôn', ceremony.time) : ''}
  ${ceremony && v.address ? `<div class="addr c"><h4>Địa chỉ</h4><p class="big">Tư gia nhà trai</p><p>${v.address}</p></div>` : ''}
  <span class="chibi" aria-hidden="true">${CHIBI}</span>
  ${ev('Tiệc Mừng Lễ Thành Hôn', v.time)}
  ${v.venue || v.mapEmbed ? `<section class="venue c" data-anim="fadeInUp"><p class="t">Địa điểm tổ chức</p><span class="pin">${PIN}</span>
    ${v.venue ? `<p class="nmv">${v.venue}</p>` : ''}${v.address ? `<p class="ad">${v.address}</p>` : ''}
    ${v.mapUrl ? `<p style="text-align:left"><a class="go a-pulse" href="${v.mapUrl}" target="_blank" rel="noopener">Xem chỉ đường</a></p>` : ''}${mapHtml(v)}</section>` : ''}
  ${v.schedule.length ? `<div class="tl">${v.schedule.slice(0, 2).map((s, i) => `<div data-anim="${i ? 'fadeInRight' : 'fadeInLeft'}">${i ? DINE_ICON : ARCH_ICON}<p><b>${hh(s.time)}</b>${s.title}</p></div>`).join('')}</div>` : ''}
  ${cal}
  ${alb.length ? `<p class="ttl" data-anim="fadeInLeft">Album ảnh cưới</p><div class="alb">${alb.map((x, i) => `<span data-anim="${i % 2 ? 'fadeInRight' : 'fadeInLeft'}">${img(x, alt)}</span>`).join('')}</div>` : ''}
  ${gal.length ? `<p class="more" data-anim="fadeIn">Xem Thêm Album</p><div class="galw">${galleryHtml(gal, alt)}</div>` : ''}
  ${v.gifts.length ? `<button type="button" class="giftbox a-wobble" data-gift-toggle aria-expanded="false" aria-controls="gift-list" aria-label="Xem hộp quà mừng">${HEARTBOX}</button><p class="gt c">Hộp Mừng Cưới</p><div class="gift-list" id="gift-list">${giftsHtml(v)}</div>` : ''}
  ${cdP ? `<div class="cdp" data-anim="fadeIn">${img(cdP, alt)}${countdownHtml(v)}<p class="msg">Tiệc cưới của chúng mình sẽ thật sự trọn vẹn khi có ${v.guest} cùng sẻ chia niềm vui và chứng kiến khoảnh khắc đặc biệt này. Sự hiện diện của ${v.guest} chính là niềm vinh hạnh và là món quà quý giá nhất dành cho chúng mình. Hẹn gặp ${v.guest} trong ngày trọng đại của chúng mình.</p></div>` : countdownHtml(v)}
  <div class="rsvp-box" data-anim="fadeInUp">${rsvpHtml(v)}</div>
  <span class="endchibi" aria-hidden="true">${WED_CHIBI}</span>
</div>`;

  return documentHtml({ title: `${g.name} &amp; ${b.name} - Thiệp cưới`, fonts: FONTS, css: CSS, body, theme: HONG_MAU_NUOC_ID, cover: coverHtml });
}
