import type { WeddingConfig } from '../types';
import { buildView, countdownHtml, documentHtml, HEART_PATH, img, photoQueue, rsvpHtml } from './shared';
import { FALL_CSS, heartFallHtml, PAPER, SAMPLE_WISHES } from './motdoiKit';

/**
 * Mẫu Hoa Đậu Biếc, dựng lại 1:1 theo mẫu "Hoa đậu biếc" của motdoi.com.vn (đo ở khổ 375px, cao 8307px):
 * giấy trắng thớ mịn, xanh chàm #3e5b83. Mở trang là hai cánh cổng giấy viền hoa văn tự trượt ra; ảnh bìa tên đôi
 * chữ Playfair trắng; "Thư mời tham dự lễ cưới" với tên khách viết tay, "We've been writing our love story…" và
 * đếm ngược bốn cột; ảnh lớn; lịch tháng nền chàm, ngày cưới trong tim trắng nhịp đập; thân mời, tên đôi và "&"
 * mờ lớn, hai ảnh polaroid; hai họ; nút Nhà gái / Nhà trai, chùm hoa đậu biếc, thẻ lễ (tháng | ngày lớn | năm),
 * nhẫn cưới, nút Chỉ đường; Timeline trên ảnh, biểu tượng từng mốc, dải sóng biển có thuyền và chim; Dresscode;
 * Our memories nền chàm ghép ảnh; Sổ Lưu Bút khung ảnh và lời chúc; Will you attend?; thẻ mã QR mừng cưới;
 * ảnh cuối "Thank you".
 * Font: Playfair Display, Literata, Yeseva One, Great Vibes, Inter giữ đúng bản gốc; FZ Manstein → Great Vibes.
 * Hoa đậu biếc, lá, nhẫn, biểu tượng lịch trình, sóng biển và hoa văn cổng tự vẽ bằng SVG.
 */
export const HOA_DAU_BIEC_ID = 'hoa-dau-biec';

const FONTS = 'family=Playfair+Display:wght@400;500;700&family=Literata:ital,wght@0,400;0,700;1,400&family=Yeseva+One&family=Great+Vibes&family=Inter:wght@700';

const B = '#3e5b83';

/** Hoa văn mép cổng: dây lá cuốn xanh chàm. */
const ORN = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 64'><rect width='16' height='64' fill='%23263e5e'/><path d='M8 0C2 8 2 24 8 32S14 56 8 64' fill='none' stroke='%23c9d6ec' stroke-width='1.2'/><circle cx='8' cy='16' r='2' fill='%23c9d6ec'/><circle cx='8' cy='48' r='2' fill='%23c9d6ec'/></svg>`).replace(/%2523/g, '%23')}")`;

const CSS = `
:root{--b:${B};--bd:#263e5e;--pf:'Playfair Display',serif;--li:'Literata',serif;--ye:'Yeseva One',serif;--gv:'Great Vibes',cursive}
body{background:#fcfcfc;font-family:var(--pf);color:var(--b)}
.page{background:#fff}
.c{text-align:center}
.pp-bg{background:#f4f5f6 ${PAPER}}
${FALL_CSS}
@keyframes hdL{to{transform:translateX(-101%)}}
@keyframes hdR{to{transform:translateX(101%)}}
@keyframes hdBeat{0%,100%{transform:scale(1)}50%{transform:scale(1.1)}}
.gate{position:fixed;inset:0;z-index:80;pointer-events:none;animation:hdHide 0s linear 3.3s forwards}
@keyframes hdHide{to{visibility:hidden}}
.gate i{position:absolute;top:0;bottom:0;width:50.2%;background:#f6f6f4 ${PAPER};box-shadow:0 0 18px rgba(0,0,0,.18)}
.gate i:first-child{left:0;animation:hdL 2.8s cubic-bezier(.6,0,.3,1) .4s forwards}
.gate i:last-child{right:0;animation:hdR 2.8s cubic-bezier(.6,0,.3,1) .4s forwards}
.gate i::after{content:"";position:absolute;top:0;bottom:0;width:16px;background:${ORN} 0 0/16px 64px repeat-y}
.gate i:first-child::after{right:0}
.gate i:last-child::after{left:0;transform:scaleX(-1)}
@media (prefers-reduced-motion:reduce){.gate{display:none}}
.deco{position:absolute;pointer-events:none}
.deco svg{display:block;width:100%;height:100%}
.hero{position:relative;height:563px;background:#dbe4ef;color:#fff;overflow:hidden}
.hero>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.hero::after{content:"";position:absolute;left:0;right:0;top:355px;height:213px;background:linear-gradient(rgba(0,0,0,0) 4%,rgba(0,0,0,.5))}
.hero h1{position:absolute;left:0;right:0;top:405px;z-index:1;font-weight:400;font-size:41px;line-height:47px}
.hero h1 span{display:block;padding-left:30px}
.hero h1 span+span{padding-left:47px}
.hero h1 b{font-size:30.5px;font-weight:700;margin-right:8px}
.hero p{position:absolute;left:40px;top:520px;z-index:1;font-family:var(--li);font-style:italic;font-size:17.9px}
.lt{position:relative;height:714px;overflow:hidden}
.lt h2{font-weight:500;font-size:19.6px;line-height:22px;padding-top:25px}
.lt .g{font-family:var(--gv);font-size:31px;line-height:40px;margin-top:10px}
.lt .ln{display:block;width:144px;height:2px;margin:4px auto 0;background:var(--b)}
.lt .wr{font-size:15.2px;line-height:23px;text-transform:uppercase;margin-top:27px}
.cd{display:flex;justify-content:center;margin-top:14px}
.cd-cell{display:flex;flex-direction:column;align-items:center;width:81px}
.cd-cell+.cd-cell{border-left:1px solid var(--b)}
.cd-cell b{font-weight:400;font-size:26.8px;line-height:33px}
.cd-cell span{font-family:var(--li);font-size:10px;line-height:12px;letter-spacing:1.4px;text-transform:uppercase;color:var(--bd);margin-top:2px}
.lt .tl{font-family:var(--li);font-style:italic;font-size:12px;line-height:17.4px;margin-top:12px}
.lt .ph{position:absolute;left:58px;top:333px;width:261px;height:325px;background:#fff;box-shadow:0 3.6px 3.6px rgba(0,0,0,.25)}
.lt .ph img{width:100%;height:100%;object-fit:cover;display:block}
.mc{position:relative;height:330px;background:var(--b);color:#fff;overflow:hidden}
.mc h2{position:relative;font-family:var(--gv);font-weight:400;font-size:40px;line-height:43px;text-align:center;padding-top:30px}
.mc table{position:relative;width:346px;margin:16px auto 0;border-collapse:collapse;text-align:center}
.mc th{height:27px;background:#fff;font-family:var(--li);font-weight:400;font-size:12px;color:var(--b)}
.mc td{position:relative;height:36px;font-family:var(--li);font-size:15.2px}
.mc tr:first-child td{padding-top:6px}
.mc .is-day i{position:absolute;left:50%;top:50%;width:39px;height:39px;margin:-19.5px 0 0 -19.5px;color:#fff;animation:hdBeat 1.4s ease-in-out infinite}
.mc tr:first-child .is-day i{margin-top:-16.5px}
.mc .is-day i svg{width:100%;height:100%;display:block}
.mc .is-day b{position:relative;font-weight:400;color:var(--b)}
.iv{position:relative;height:736px;text-align:center;overflow:hidden}
.iv .k{font-size:17px;line-height:21px;padding-top:35px}
.iv .q{font-weight:700;font-size:24.1px;line-height:29px;text-transform:uppercase;margin-top:2px}
.iv .t{font-size:17px;line-height:21px;text-transform:uppercase}
.iv .n{font-size:42.9px;line-height:43px;margin-top:3px;position:relative;z-index:1}
.iv .a{display:block;height:43px;font-size:73.2px;line-height:43px;color:rgba(62,91,131,.24)}
.iv .pol{position:absolute;background:#fff;box-shadow:0 3.6px 3.6px rgba(0,0,0,.24)}
.iv .pol img{position:absolute;object-fit:cover;display:block}
.iv .fam{position:absolute;left:14px;right:14px;top:604px;display:grid;grid-template-columns:1fr 1fr}
.iv .fam div+div{border-left:1px solid var(--b)}
.iv .fam h3{font:700 17px/24.8px Inter,sans-serif}
.iv .fam p{font-weight:500;font-size:13.4px;line-height:20px;margin-top:2px}
.iv .fam h3+p{margin-top:10px}
.evs{position:relative;padding:15px 16px 50px;overflow:hidden}
.sw{display:flex;width:176px;height:49px;margin:0 auto;padding:4px;border-radius:88px;border:1px solid rgba(62,91,131,.2);background:rgba(255,255,255,.7)}
.sw button{height:40px;padding:0 13px;border:0;border-radius:88px;background:none;font:600 14px/16.8px var(--li);color:var(--b);cursor:pointer}
.sw button[aria-selected=true]{background:var(--b);color:#fff}
.evs .fl{display:block;width:166px;height:100px;margin:4px auto 0}
.evs .fl svg{width:100%;height:100%;display:block}
.ev{position:relative;margin-top:1px;padding:14px 10px 18px;border-radius:14.3px;border:1px solid rgba(62,91,131,.2);background:rgba(255,255,255,.18);box-shadow:0 8.9px 25px rgba(62,91,131,.08);text-align:center}
.ev[hidden]{display:none}
.ev+.ev{margin-top:9px}
.ev h3{font-family:var(--ye);font-weight:400;font-size:19.6px;line-height:24.5px;text-transform:uppercase}
.ev .at{font-family:var(--ye);font-size:13px;line-height:19.5px;margin-top:4px}
.ev .row{display:grid;grid-template-columns:1fr 82px 1fr;align-items:center;margin-top:18px;font-family:var(--ye)}
.ev .row span{font-size:12px;line-height:15px}
.ev .row span b{display:block;font-weight:400;font-size:15.2px;line-height:19px;margin-top:2px}
.ev .row strong{font-weight:400;font-size:56px;line-height:53px;border-left:2px solid var(--b);border-right:2px solid var(--b)}
.ev .lu{font-family:var(--li);font-style:italic;font-size:12px;line-height:16.2px;margin-top:8px}
.ev .rg{display:block;width:85px;height:85px;margin:8px auto 0}
.ev .rg svg{width:100%;height:100%}
.ev .ad{font-family:var(--li);font-style:italic;font-size:12px;line-height:16.2px;margin-top:8px}
.ev a{display:inline-flex;align-items:center;justify-content:center;gap:8px;width:168px;height:36px;margin-top:16px;border-radius:12.5px;background:var(--b);box-shadow:0 4.5px 10.7px rgba(62,91,131,.2);font:700 13px/19.5px var(--pf);color:#fff;text-decoration:none}
.ev a svg{width:14px;height:14px}
.tlw{position:relative;overflow:hidden}
.tlh{position:relative;height:338px;background:#d5dee8}
.tlh>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.tlh::after{content:"";position:absolute;inset:0;background:linear-gradient(rgba(17,29,46,.03),rgba(17,29,46,.1))}
.tlh p{position:absolute;left:0;right:0;bottom:0;height:89px;z-index:1;padding-top:15px;background:rgba(255,255,255,.3);font-family:var(--gv);font-size:44px;line-height:44px;color:#fff;text-align:center;text-shadow:0 2px 6px rgba(0,0,0,.2)}
.tli{position:relative;list-style:none;padding:42px 0 0}
.tli li{display:flex;align-items:center;height:73px}
.tli .ic{width:67px;height:65px;margin-left:24px}
.tli .ic svg{width:100%;height:100%;display:block}
.tli time{width:59px;margin-left:0;text-align:right;font-family:var(--li);font-size:16px}
.tli h3{margin-left:8px;font-weight:700;font-size:14.3px;line-height:17px;text-transform:uppercase}
.wv{display:block;width:100%;height:188px;margin-top:-6px}
.dcw{text-align:center;padding:0 0 60px}
.dcw h3{font-family:var(--gv);font-weight:400;font-size:38px;line-height:36px;margin-top:22px}
.dcw div{display:flex;justify-content:center;gap:11px;margin-top:20px}
.dcw span{width:56px;height:56px;border-radius:50%;border:1px solid rgba(255,255,255,.42);box-shadow:0 3.6px 3.6px rgba(0,0,0,.25)}
.mem{position:relative;background:var(--b);color:#fff;padding:16px 12px 40px}
.mem h2{display:flex;align-items:center;gap:10px;font-family:var(--gv);font-weight:400;font-size:38px;line-height:36px}
.mem h2::after{content:"";flex:1;height:1px;background:rgba(255,255,255,.8);margin-top:8px}
.mem>p{font-family:var(--li);font-size:12px;line-height:19.4px;letter-spacing:.9px;text-align:center;padding:0 16px;margin-top:39px}
.mem .gr{position:relative;height:1349px;margin-top:65px}
.mem .gr span{position:absolute;background:#fff;overflow:hidden}
.mem .gr img{width:100%;height:100%;object-fit:cover;display:block}
.gk{position:relative;padding:34px 17px 0;overflow:hidden}
.gk .kk{font-weight:700;font-size:10px;line-height:15px;letter-spacing:2px;text-transform:uppercase;color:#966905;text-align:center}
.gk h2{font-family:var(--gv);font-weight:400;font-size:45.5px;line-height:46px;text-align:center;margin-top:7px}
.gk .s{font-family:var(--li);font-style:italic;font-size:12px;line-height:18.6px;text-align:center;padding:0 12px;margin-top:15px}
.box{position:relative;margin-top:21px;border-radius:16px;border:1px solid rgba(62,91,131,.22);background:rgba(255,255,255,.58);box-shadow:0 12.5px 37.5px rgba(38,62,94,.14);overflow:hidden}
.box .hd{display:flex;align-items:center;justify-content:space-between;height:41px;padding:0 14px;background:rgba(255,255,255,.64);border-bottom:1px solid rgba(62,91,131,.12)}
.box .hd span{display:flex;align-items:center;gap:6px;font-weight:700;font-size:12px;color:var(--bd)}
.box .hd span svg{width:15px;height:15px}
.box .hd small{font-style:italic;font-size:10px;color:rgba(38,62,94,.75)}
.box .pi{position:relative;height:509px;background:#e9eef4}
.box .pi img{width:100%;height:100%;object-fit:cover;display:block}
.box .pi::after{content:"";position:absolute;inset:8px;border:1px solid rgba(255,255,255,.7)}
.box .go{display:flex;align-items:center;justify-content:center;gap:8px;width:313px;height:40px;margin:12px auto 12px;border:0;border-radius:8.9px;background:var(--b);box-shadow:0 5.4px 12px rgba(38,62,94,.18);font:400 16px/24px var(--li);letter-spacing:.96px;color:#fff;cursor:pointer}
.box .go svg{width:16px;height:16px}
.box .hd .sc{font-family:var(--gv);font-weight:400;font-size:21.4px;color:var(--bd)}
.wl{padding:12px 11px 13px}
.wi{margin-top:9px;padding:11px 14px 12px;border-radius:8.9px;border:1px solid rgba(62,91,131,.16);border-left:2px solid #c9a86a;background:rgba(255,255,255,.67);box-shadow:0 4.5px 12.5px rgba(38,62,94,.06)}
.wi:first-child{margin-top:0}
.wi .h{display:flex;align-items:center;gap:12px}
.wi .h svg{width:58px;height:24px;flex:none}
.wi .h strong{flex:1;font-weight:500;font-size:12px}
.wi .h time{font-family:var(--li);font-style:italic;font-size:10px;color:rgba(38,62,94,.72)}
.wi p{font-weight:500;font-size:13px;line-height:20.8px;color:var(--bd);margin-top:8px;padding-top:9px;border-top:1px dashed rgba(62,91,131,.3)}
.at2{position:relative;padding:43px 40px 40px;background:linear-gradient(rgba(255,255,255,.52),rgba(255,255,255,.2));overflow:hidden}
.at2 h2{font-family:var(--gv);font-weight:400;font-size:44px;line-height:38px;text-align:center}
.at2>p{font-family:var(--li);font-style:italic;font-size:12px;line-height:18.6px;text-align:center;margin-top:15px}
.rsvp{position:relative;gap:12px;margin-top:20px;color:var(--b)}
.rsvp h3{display:none}
.rsvp>label:first-of-type{font-size:0;gap:0}
.rsvp input[type=text],.rsvp textarea,.rsvp select{height:41px;padding:0 13px;border-radius:7.1px;border:1px solid rgba(62,91,131,.28);background:rgba(255,255,255,.78);font:400 15px var(--li);color:var(--bd)}
.rsvp textarea{height:64px;padding:9px 13px;resize:none}
.rsvp input::placeholder,.rsvp textarea::placeholder{color:rgba(62,91,131,.6)}
.rsvp label,.rsvp legend{font-family:var(--li);font-size:12px;color:var(--b)}
.rsvp fieldset:nth-of-type(1){display:grid;grid-template-columns:1fr 1fr;gap:8px}
.rsvp fieldset:nth-of-type(1) legend{grid-column:1/-1;margin-bottom:4px}
.rsvp fieldset:nth-of-type(1) label.opt{display:flex;align-items:center;justify-content:center;height:34px;border-radius:8.9px;border:1px solid rgba(62,91,131,.28);background:rgba(255,255,255,.62);cursor:pointer}
.rsvp fieldset:nth-of-type(1) label.opt:has(input:checked){background:var(--b);border-color:var(--b);color:#fff}
.rsvp label.opt input{position:absolute;opacity:0;pointer-events:none}
.rsvp fieldset:nth-of-type(2){position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
.rsvp [data-guests]{display:flex;align-items:center;justify-content:space-between;height:46px;padding:0 10px 0 12px;border-radius:8.9px;border:1px solid rgba(62,91,131,.18);background:rgba(255,255,255,.62)}
.rsvp [data-guests][hidden]{display:none}
.stp{display:flex;align-items:center;gap:9px}
.stp button{width:26px;height:26px;border:0;border-radius:50%;background:var(--b);color:#fff;font-size:16px;line-height:1;cursor:pointer}
.stp button:first-child{opacity:.4}
.stp output{min-width:20px;text-align:center;font-family:var(--li);font-weight:700;font-size:12px}
.two{display:grid;grid-template-columns:1fr 1fr;gap:11px}
.rsvp .two button{display:flex;align-items:center;justify-content:center;gap:8px;height:43px;border-radius:8.9px;border:1px solid rgba(62,91,131,.35);background:rgba(255,255,255,.82);font:700 12px/18px var(--pf);color:var(--b);text-transform:uppercase;cursor:pointer}
.rsvp .two button svg{width:14px;height:14px}
.rsvp .two button[disabled]{opacity:.6}
.gq{position:relative;padding:28px 14px 34px;background:linear-gradient(rgba(255,255,255,.08),rgba(255,255,255,.3))}
.gq .card{display:flex;align-items:center;gap:7px;padding:9px;margin-top:14px;border-radius:16px;border:1px solid rgba(62,91,131,.18);background:rgba(255,255,255,.12);box-shadow:0 6.25px 19.6px rgba(40,58,82,.16)}
.gq .card:first-child{margin-top:0}
.gq .qr{flex:none;display:grid;place-items:center;width:129px;height:129px;border-radius:11.6px;background:rgba(255,255,255,.66);overflow:hidden}
.gq .qr img{width:100%;height:100%;object-fit:contain;display:block}
.gq .qr b{font-family:var(--li);font-size:13px;word-break:break-all;padding:8px;text-align:center}
.gq .in{flex:1;text-align:center}
.gq .in strong{display:block;font-weight:400;font-size:17px;line-height:20px;padding-bottom:6px;border-bottom:1px solid rgba(62,91,131,.3)}
.gq .in p{font-family:var(--li);font-size:12px;line-height:14.4px;letter-spacing:.24px;margin-top:10px}
.gq .in small{display:block;font-family:var(--li);font-size:11px;margin-top:4px;color:rgba(62,91,131,.8)}
.gq .in a,.gq .in button{display:inline-flex;align-items:center;gap:6px;height:36px;margin-top:10px;padding:0 15px;border-radius:9999px;border:1px solid rgba(62,91,131,.35);background:rgba(255,255,255,.78);font:600 12px var(--pf);color:var(--b);text-decoration:none;cursor:pointer}
.gq .in svg{width:13px;height:13px}
.gq>p{font-family:var(--li);font-style:italic;font-size:12px;line-height:17.4px;color:rgba(62,91,131,.82);text-align:center;margin-top:17px}
.ft{position:relative;height:385px;background:#cbd7e5;overflow:hidden}
.ft>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.ft .bd{position:absolute;left:0;right:0;bottom:0;height:128px;padding:7px 25px 0;background:rgba(0,0,0,.45);color:#fff;text-align:center}
.ft h2{font-family:var(--gv);font-weight:400;font-size:34px;line-height:34px}
.ft p{font-family:var(--li);font-style:italic;font-size:12px;line-height:16.6px;margin-top:6px}
.ft small{display:block;font-size:11px;line-height:16.5px;letter-spacing:.88px;margin-top:5px}
`;

/** Một bông đậu biếc: cánh cờ lớn xanh tím, lòng trắng có vệt vàng. */
function pea(x: number, y: number, r: number, rot: number): string {
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${r / 20})"><path d="M0 18C-14 18-22 6-20-6S-8-22 0-22 18-16 20-4 12 18 0 18Z" fill="#3f5fc8"/><path d="M0 14C-10 13-15 4-13-5S-5-17 1-17 14-11 14-2 8 14 0 14Z" fill="#5a7be0"/><path d="M0 10C-5 8-7 2-5-3S0-9 2-8 6-3 5 2 3 10 0 10Z" fill="#eef2fb"/><path d="M0 6C-1 2 0-2 2-4" stroke="#e8c24a" stroke-width="2" stroke-linecap="round"/><path d="M-2 18C-1 22 1 24 3 26" stroke="#5e8a46" stroke-width="2" fill="none"/></g>`;
}
const pleaf = (x: number, y: number, rot: number, s: number, c = '#6b9a56') =>
  `<path transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" d="M0 0C6-8 18-10 28-6C20 2 8 4 0 0Z" fill="${c}" opacity=".9"/>`;
/** Chùm hoa đậu biếc kèm lá và nụ. */
const CLUSTER = `<svg viewBox="0 0 166 100" aria-hidden="true">${pleaf(70, 60, -150, 1.2)}${pleaf(92, 58, -30, 1.1)}${pleaf(80, 72, 80, 0.9)}<path d="M84 98C82 84 80 70 82 56" stroke="#5e8a46" stroke-width="1.6" fill="none"/>${pea(66, 40, 17, -30)}${pea(98, 34, 18, 24)}${pea(82, 60, 15, 4)}<ellipse cx="118" cy="56" rx="4" ry="8" transform="rotate(40 118 56)" fill="#3f5fc8"/><ellipse cx="50" cy="62" rx="3.5" ry="7" transform="rotate(-40 50 62)" fill="#5a7be0"/></svg>`;
/** Nhánh lá xám mảnh in mờ lên giấy. */
const GREY = `<svg viewBox="0 0 120 220" aria-hidden="true"><g fill="none" stroke="#8a9a8a" stroke-width="1" stroke-linecap="round"><path d="M100 218C80 170 60 110 70 4"/><path d="M74 60c-14-6-22-18-22-30M70 100c-16-2-28-12-32-26M78 140c-16 0-30-8-38-20M86 180c-16 2-30-4-40-14M72 40c10-8 22-10 32-6M74 82c12-6 24-6 34 0M80 122c12-4 24-2 32 6"/></g><g fill="#a9b7a6" opacity=".55">${[[52, 30, -60], [38, 74, -40], [40, 120, -30], [46, 166, -20], [104, 34, 20], [108, 82, 10], [112, 128, 30]]
  .map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="5" ry="12" transform="rotate(${r} ${x} ${y})"/>`)
  .join('')}</g></svg>`;
/** Cụm hoa đậu biếc nhạt làm nền góc. */
const SOFT = `<svg viewBox="0 0 200 200" aria-hidden="true" opacity=".9">${pleaf(90, 110, -140, 2)}${pleaf(110, 100, -20, 1.8)}${pleaf(100, 130, 70, 1.6)}${pea(80, 80, 30, -24)}${pea(130, 70, 26, 30)}${pea(110, 120, 22, 10)}</svg>`;

/** Hai chiếc nhẫn cưới đan nhau, đính đá xanh. */
const RINGS = `<svg viewBox="0 0 85 85" aria-hidden="true"><ellipse cx="34" cy="48" rx="20" ry="17" fill="none" stroke="#c9a65a" stroke-width="5"/><ellipse cx="34" cy="48" rx="20" ry="17" fill="none" stroke="#f3dfa6" stroke-width="1.4"/><ellipse cx="52" cy="44" rx="19" ry="16" fill="none" stroke="#b8bcc4" stroke-width="5"/><ellipse cx="52" cy="44" rx="19" ry="16" fill="none" stroke="#eef0f4" stroke-width="1.4"/><path d="M47 28l5-5 5 5-5 5z" fill="#4a6fd4" stroke="#fff" stroke-width=".8"/><circle cx="20" cy="38" r="2.4" fill="#4a6fd4"/><circle cx="26" cy="33" r="2" fill="#4a6fd4"/></svg>`;

const ic = (d: string) => `<svg viewBox="0 0 67 65" fill="none" stroke="${B}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
/** Biểu tượng từng mốc lịch trình: xe hoa, cổng nhà, xe cổ, nhẫn, máy ảnh, bánh cưới. */
const T_ICONS = [
  ic('<path d="M8 40v-7l6-9h30l9 9h6v7z" fill="#eef2f8"/><circle cx="19" cy="41" r="5" fill="#fff"/><circle cx="49" cy="41" r="5" fill="#fff"/><path d="M24 24v9M38 24v9"/>'),
  ic('<path d="M10 22l24-12 24 12" fill="#dbe4f5"/><path d="M14 22v30h40V22" fill="#f4f6fa"/><path d="M26 52V34h16v18M34 34v18"/><path d="M8 52h52"/>'),
  ic('<rect x="14" y="20" width="40" height="22" rx="7" fill="#f6efd9"/><path d="M14 31h40M20 42v6M48 42v6"/><circle cx="21" cy="36" r="3" fill="#fff"/><circle cx="47" cy="36" r="3" fill="#fff"/><path d="M22 20l3-6h18l3 6"/>'),
  ic('<ellipse cx="28" cy="38" rx="13" ry="11" stroke="#c9a65a" stroke-width="3"/><ellipse cx="40" cy="35" rx="12" ry="10" stroke="#9aa1ad" stroke-width="3"/><path d="M36 22l4-4 4 4-4 4z" fill="#4a6fd4" stroke="none"/>'),
  ic('<rect x="11" y="22" width="46" height="30" rx="5" fill="#dbe4f5"/><circle cx="34" cy="37" r="9" fill="#fff"/><circle cx="34" cy="37" r="4"/><path d="M24 22l4-6h12l4 6"/>'),
  ic('<path d="M18 54h32M22 54V42h24v12M26 42V32h16v10M30 32v-8h8v8" fill="#f4f6fa"/><path d="M34 24v-6"/><circle cx="34" cy="16" r="2" fill="#4a6fd4" stroke="none"/>'),
];

/** Dải sóng biển lớp lớp, thuyền buồm và đàn chim. */
const WAVES = `<svg class="wv" viewBox="0 0 375 188" preserveAspectRatio="none" aria-hidden="true"><g fill="none" stroke="${B}" stroke-linecap="round"><path d="M300 30l8 4 8-4M322 44l6 3 6-3M282 52l7 3 7-3M340 20l5 3 5-3M260 40l5 2 5-2" stroke-width="1.4"/><path d="M60 128V82l22 40H60zM60 86l-16 36h16" stroke-width="1.2"/><path d="M44 128h44l-6 8H50z" fill="${B}" stroke="none"/></g><path d="M0 136C30 120 50 140 80 130S120 110 150 126 200 140 230 124 290 110 320 126 360 140 375 130V188H0Z" fill="#c9d6ec"/><path d="M0 150C24 136 48 156 76 146S118 128 146 142 196 158 226 142 286 128 316 144 356 156 375 146V188H0Z" fill="#8ea6d1"/><path d="M0 164C26 152 50 170 78 162S122 146 150 158 198 172 228 160 288 148 318 162 356 170 375 162V188H0Z" fill="${B}"/><g fill="none" stroke="#fff" stroke-width="1.2" stroke-opacity=".8"><path d="M20 148c8-6 16-4 20 2M120 140c8-6 16-4 20 2M210 150c8-6 16-4 20 2M300 142c8-6 16-4 20 2"/><path d="M60 164c6-5 12-3 16 1M170 168c6-5 12-3 16 1M260 166c6-5 12-3 16 1M340 164c6-5 12-3 16 1"/></g></svg>`;

const HEART = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${HEART_PATH}" fill="currentColor"/></svg>`;
const sv = (d: string) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const PIN = sv('<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>');
const PEN = sv('<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>');
const DL = sv('<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>');
const sig = (k: number) => `<svg viewBox="0 0 58 24" aria-hidden="true"><path d="M3 ${14 + k}C9 6 12 18 18 10s8 6 12 2 6-6 10-1 8 1 14-3" fill="none" stroke="#111" stroke-width="1.3" stroke-linecap="round"/></svg>`;

const JS = `<script>(function(){
document.querySelectorAll('[data-side]').forEach(function(b){b.addEventListener('click',function(){var k=b.getAttribute('data-side');document.querySelectorAll('[data-side]').forEach(function(x){x.setAttribute('aria-selected',x===b?'true':'false')});document.querySelectorAll('[data-for]').forEach(function(p){p.hidden=p.getAttribute('data-for')!==k&&p.getAttribute('data-for')!=='all'})})});
document.querySelectorAll('.stp').forEach(function(s){var o=s.querySelector('output'),h=s.querySelector('input');function set(n){n=Math.max(1,Math.min(10,n));o.textContent=n;h.value=n}s.querySelector('[data-dec]').addEventListener('click',function(){set(+h.value-1)});s.querySelector('[data-inc]').addEventListener('click',function(){set(+h.value+1)});var f=s.closest('form');if(f)f.addEventListener('reset',function(){setTimeout(function(){set(1)})})});
document.querySelectorAll('[data-att]').forEach(function(b){b.addEventListener('click',function(){var r=b.form.querySelector('input[name=attending][value='+b.getAttribute('data-att')+']');if(r)r.checked=true})});
var s=document.querySelector('[data-sign]');if(s)s.addEventListener('click',function(){var f=document.querySelector('.rsvp textarea');if(f){f.scrollIntoView({behavior:'smooth',block:'center'});setTimeout(function(){f.focus()},500)}});
})();</script>`;

function calTable(v: ReturnType<typeof buildView>): string {
  const lead = (new Date(v.year, v.monthIndex, 1).getDay() + 6) % 7;
  const n = new Date(v.year, v.monthIndex + 1, 0).getDate();
  const cells: string[] = [];
  for (let i = 0; i < lead; i++) cells.push('<td></td>');
  for (let d = 1; d <= n; d++) cells.push(d === v.dayNum ? `<td class="is-day" aria-label="Ngày cưới ${d}"><i aria-hidden="true">${HEART}</i><b>${d}</b></td>` : `<td>${d}</td>`);
  while (cells.length % 7) cells.push('<td></td>');
  const rows = Array.from({ length: cells.length / 7 }, (_, i) => `<tr>${cells.slice(i * 7, i * 7 + 7).join('')}</tr>`).join('');
  return `<table aria-label="Lịch tháng ${Number(v.month)} năm ${v.yearStr}"><thead><tr>${['MON', 'TUE', 'WED', 'THUR', 'FRI', 'SAT', 'SUN'].map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table>`;
}

export function renderHoaDauBiecHtml(config: WeddingConfig, guestName = 'Quý Khách'): string {
  const v = buildView(config, guestName);
  const q = photoQueue(v, [v.photos.hero, v.photos.groom, v.photos.bride]);
  const hero = v.photos.hero || q.next();
  const bigP = q.next() || hero;
  const groomP = v.photos.groom || q.next();
  const brideP = v.photos.bride || q.next();
  const tlP = q.next() || hero;
  const mem = q.take(10);
  const gbP = q.next() || hero;
  const endP = q.next() || hero;
  const g = v.groom;
  const b = v.bride;
  const alt = `Ảnh cưới ${g.name} và ${b.name}`;
  const isDefault = v.guest === 'Quý Khách' || v.guest === 'bạn';
  const guest = isDefault ? 'Quý vị &amp; Gia đình' : v.guest;
  const ceremony = v.schedule.length > 1 ? v.schedule[0] : null;
  const lun = v.lunar ? `( ${v.lunar.replace(/^\(tức /, 'Nhằm ').replace(/\)$/, '')} )` : '';
  const hm = (t: string) => {
    const m = /^(\d{1,2}):(\d{2})$/.exec(t);
    return m ? `Vào lúc ${m[1].padStart(2, '0')} giờ ${m[2]} phút` : `Vào lúc ${t}`;
  };
  const par = (x: typeof g) => `${x.father ? `<p>Ông: ${x.father}</p>` : ''}${x.mother ? `<p>Bà: ${x.mother}</p>` : ''}`;
  const ev = (title: string, t: string, side: string, addr: string, rings: boolean) =>
    `<article class="ev" data-for="${side}"${side === 'trai' ? ' hidden' : ''} data-anim="fadeInUp"><h3>${title}</h3>${
      v.hasDate ? `<p class="at">${hm(t).toUpperCase()}</p><div class="row"><span>THÁNG<b>${v.month}</b></span><strong>${v.day}</strong><span>NĂM<b>${v.yearStr}</b></span></div>${lun ? `<p class="lu">${lun}</p>` : ''}` : ''
    }${rings ? `<span class="rg">${RINGS}</span>` : ''}${addr ? `<p class="ad">${addr}</p>` : ''}${v.mapUrl ? `<a href="${v.mapUrl}" target="_blank" rel="noopener">${PIN}CHỈ ĐƯỜNG</a>` : ''}</article>`;
  const venue = [v.venue, v.address].filter(Boolean).join('<br/>');
  const memBox: [number, number, number, number][] = [
    [0, 0, 351, 221],
    [0, 239, 215, 420],
    [228, 239, 122, 203],
    [228, 456, 122, 203],
    [0, 667, 171, 213],
    [185, 667, 166, 213],
    [0, 895, 171, 213],
    [185, 895, 166, 213],
    [0, 1122, 171, 213],
    [185, 1122, 166, 213],
  ];
  const rsvp = rsvpHtml(v)
    .replace('placeholder="Nhập tên của bạn"', 'placeholder="Tên của bạn"')
    .replace('<label data-guests>', '<div data-guests>')
    .replace(
      /Số lượng người tham dự<select name="guestsCount">[\s\S]*?<\/select><\/label>/,
      '<span>Số người tham dự</span><span class="stp"><button type="button" data-dec aria-label="Bớt một người">−</button><output aria-live="polite">1</output><input type="hidden" name="guestsCount" value="1" /><button type="button" data-inc aria-label="Thêm một người">+</button></span></div>'
    )
    .replace('placeholder="Gửi lời chúc tới hai bạn"', 'placeholder="Lời chúc gửi cô dâu chú rể"')
    .replace('<button type="submit">Gửi xác nhận</button>', `<div class="two"><button type="submit" data-att="yes">${sv('<path d="M5 12l5 5 9-10"/>')}Sẽ tham dự</button><button type="submit" data-att="no">${sv('<path d="M6 6l12 12M18 6L6 18"/>')}Rất tiếc</button></div>`);
  const gifts = v.gifts
    .map(
      (x) => `<div class="card" data-anim="fadeInUp"><span class="qr">${x.qr ? `<img src="${x.qr}" alt="Mã QR chuyển khoản ${x.bank}" loading="lazy" />` : `<b>${x.number}</b>`}</span><div class="in"><strong>${x.owner || x.label}</strong><p>${x.label}</p>${x.bank ? `<small>${x.bank} · ${x.number}</small>` : ''}${
        x.qr ? `<a href="${x.qr}" download target="_blank" rel="noopener">${DL}Tải mã QR</a>` : `<button type="button" data-copy="${x.number}">Sao chép số tài khoản</button>`
      }</div></div>`
    )
    .join('');

  const body = `
<div class="gate" aria-hidden="true"><i></i><i></i></div>
${heartFallHtml('#e7748f', 10)}
<div class="page">
  <section class="hero">${hero ? img(hero, alt, '', true) : ''}<h1><span>${g.name}</span><span><b>&amp;</b>${b.name}</span></h1>${v.hasDate ? `<p>${v.day}.${v.month}.${v.yearStr}</p>` : ''}</section>
  <section class="lt pp-bg c">
    <span class="deco" style="left:290px;top:-20px;width:110px;height:220px;opacity:.5">${GREY}</span>
    <span class="deco" style="left:-40px;top:300px;width:130px;height:260px;opacity:.35;transform:scaleX(-1)">${GREY}</span>
    <h2 data-anim="fadeInUp">THƯ MỜI THAM DỰ LỄ CƯỚI</h2>
    <p class="g" data-anim="fadeInUp">${guest}</p><i class="ln"></i>
    <p class="wr" data-anim="fadeInUp">We've been writing<br/>our love story for years...<br/>and the next chapter begins in</p>
    ${countdownHtml(v)}
    <p class="tl">Một tình yêu được khắc trên tim</p>
    ${bigP ? `<span class="ph" data-anim="zoomIn">${img(bigP, alt)}</span>` : ''}
  </section>
  ${v.hasDate ? `<section class="mc"><span class="deco" style="left:0;top:0;width:188px;height:188px;opacity:.25">${SOFT}</span><span class="deco" style="left:188px;top:143px;width:188px;height:188px;opacity:.25">${SOFT}</span><h2>Tháng ${Number(v.month)}</h2>${calTable(v)}</section>` : ''}
  <section class="iv pp-bg">
    <span class="deco" style="left:145px;top:346px;width:85px;height:85px;opacity:.26">${SOFT}</span>
    <p class="k">THÂN MỜI</p>
    <p class="q">${guest}</p>
    <p class="t">Tham dự tiệc chung vui<br/>cùng gia đình chúng tôi</p>
    <p class="n" data-anim="fadeInLeft">${g.name}</p>
    <span class="a" aria-hidden="true">&amp;</span>
    <p class="n" data-anim="fadeInRight">${b.name}</p>
    ${brideP ? `<span class="pol" style="left:160px;top:254px;width:207px;height:254px;rotate:8deg" data-anim="fadeInRight"><img src="${brideP}" alt="Cô dâu ${b.name}" loading="lazy" style="left:8px;top:8px;width:191px;height:217px" /></span>` : ''}
    ${groomP ? `<span class="pol" style="left:7px;top:313px;width:211px;height:257px;rotate:-9deg" data-anim="fadeInLeft"><img src="${groomP}" alt="Chú rể ${g.name}" loading="lazy" style="left:7px;top:7px;width:196px;height:219px" /></span>` : ''}
    <div class="fam"><div data-anim="fadeInUp"><h3>NHÀ TRAI</h3>${par(g)}</div><div data-anim="fadeInUp"><h3>NHÀ GÁI</h3>${par(b)}</div></div>
  </section>
  <section class="evs pp-bg">
    <span class="deco" style="left:-109px;top:667px;width:289px;height:289px;opacity:.12;rotate:40deg">${SOFT}</span>
    ${ceremony ? `<div class="sw" role="tablist" aria-label="Xem lễ của nhà gái hoặc nhà trai"><button type="button" role="tab" data-side="gai" aria-selected="true">Nhà gái</button><button type="button" role="tab" data-side="trai" aria-selected="false">Nhà trai</button></div>` : ''}
    <span class="fl">${CLUSTER}</span>
    ${ceremony ? `${ev('Lễ Vu Quy', ceremony.time, 'gai', 'Tư gia nhà gái', true)}${ev('Lễ Thành Hôn', ceremony.time, 'trai', 'Tư gia nhà trai', true)}` : ''}
    ${ev('Tiệc Cưới', v.time, 'all', venue, !ceremony)}
  </section>
  <section class="tlw pp-bg">
    <div class="tlh">${tlP ? img(tlP, alt) : ''}<p>Timeline</p></div>
    <span class="deco" style="left:215px;top:257px;width:213px;height:213px;opacity:.14;rotate:192deg">${SOFT}</span>
    ${v.schedule.length ? `<ol class="tli">${v.schedule.map((s, i) => `<li data-anim="fadeInUp"><span class="ic">${T_ICONS[i % T_ICONS.length]}</span><time>${s.time}</time><h3>${s.title}</h3></li>`).join('')}</ol>` : ''}
    ${WAVES}
    <div class="dcw"><h3>Dresscode</h3><div aria-label="Gợi ý màu trang phục: trắng, be, đỏ rượu"><span style="background:#fff;border-color:rgba(24,24,27,.28)"></span><span style="background:#d9c7b8"></span><span style="background:#8f1d2c"></span></div></div>
  </section>
  ${mem.length ? `<section class="mem"><h2>Our memories</h2><p>Những khoảnh khắc đẹp nhất trên hành trình yêu thương, được lưu giữ để cùng nhau nhớ mãi.</p><div class="gr" style="height:${Math.max(...memBox.slice(0, mem.length).map(([, y, , h]) => y + h))}px">${mem.map((x, i) => {
    const [l, t, w, h] = memBox[i];
    return `<span style="left:${l}px;top:${t}px;width:${w}px;height:${h}px" data-anim="${i % 2 ? 'fadeInRight' : 'fadeInLeft'}">${img(x, alt)}</span>`;
  }).join('')}</div></section>` : ''}
  <section class="gk pp-bg">
    <span class="deco" style="left:-91px;top:-44px;width:332px;height:332px;opacity:.3;rotate:-26deg">${SOFT}</span>
    <span class="deco" style="left:156px;top:305px;width:408px;height:408px;opacity:.3;rotate:-33deg">${SOFT}</span>
    <p class="kk">Sổ lưu giữ những dấu yêu</p>
    <h2>Sổ Lưu Bút</h2>
    <p class="s">Ký tên và gửi những lời chúc tốt đẹp nhất đến cô dâu chú rể trong ngày trọng đại.</p>
    <div class="box" data-anim="fadeInUp"><p class="hd"><span>${PEN}Những chữ ký thân thương</span>${v.real ? '' : '<small>2 chữ ký</small>'}</p><div class="pi">${gbP ? img(gbP, alt) : ''}</div><button type="button" class="go" data-sign>${PEN}Ký tên &amp; gửi lời chúc</button></div>
    ${v.real ? '' : `<div class="box" data-anim="fadeInUp"><p class="hd" style="height:56px"><span class="sc">Lời chúc từ những người thương</span><small>${SAMPLE_WISHES.length} lời chúc</small></p><div class="wl">${SAMPLE_WISHES.map(([n, d, m], i) => `<article class="wi"><p class="h">${sig(i)}<strong>${n}</strong><time>${d}</time></p><p>${m}</p></article>`).join('')}</div></div>`}
  </section>
  <section class="at2 pp-bg"><span class="deco" style="left:-113px;top:-79px;width:298px;height:298px;opacity:.17;rotate:20deg">${SOFT}</span><h2>Will you attend?</h2><p>Vui lòng xác nhận để chúng mình chuẩn bị đón tiếp bạn chu đáo nhất.</p>${rsvp}</section>
  ${v.gifts.length ? `<section class="gq pp-bg">${gifts}<p>Sự hiện diện của bạn là món quà quý giá nhất đối với chúng tôi</p></section>` : ''}
  <footer class="ft">${endP ? img(endP, alt) : ''}<div class="bd"><h2>Thank you</h2><p>Cảm ơn bạn đã dành tình cảm cho chúng mình! Sự hiện diện của bạn là món quà quý giá nhất, khiến ngày trọng đại của chúng mình thêm trọn vẹn và đáng nhớ.</p><small>${g.name} &amp; ${b.name}${v.hasDate ? ` · ${v.day}.${v.month}.${v.yearStr}` : ''}</small></div></footer>
</div>
${JS}`;

  return documentHtml({ title: `${g.name} &amp; ${b.name} - Thiệp cưới`, fonts: FONTS, css: CSS, body, theme: HOA_DAU_BIEC_ID, noCover: true });
}
