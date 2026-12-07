import type { WeddingConfig } from '../types';
import { buildView, documentHtml, HEART_PATH, img, photoQueue, rsvpHtml, svgUrl } from './shared';
import { PAPER, SAMPLE_WISHES } from './motdoiKit';

/**
 * Mẫu Thanh Mảnh, dựng lại 1:1 theo mẫu "Thanh mảnh" của motdoi.com.vn (đo ở khổ 375px, cao 9819px):
 * nền trắng ngà, chữ viết tay nét mảnh, điểm đỏ đô #8b2f30. Mẫu gốc không có bìa: mở ra là ảnh lớn "Save The Date"
 * mờ dần xuống nền trắng, tên đôi viết nghiêng. Trang: lịch tháng "Our wedding day" ngày cưới trong tim màu nước;
 * thẻ ảnh chú rể / cô dâu so le; cuốn sổ gáy lò xo kể chuyện tình lật từng trang (Trước / Tiếp); hai họ; tên đôi lớn
 * và "&"; thân mời, nút Nhà gái / Nhà trai đổi lễ; thẻ lễ "Tháng · ngày lớn · Năm", âm lịch, bản đồ; ảnh rộng;
 * "Timeline" có hình minh hoạ; Dress code; "Our moments" ảnh lớn + lưới so le, chạm để phóng to; "Guestbook" ảnh có
 * nút ký tên rung nhẹ; "Xác nhận tham dự"; "Mừng hạnh phúc" hai thẻ mã QR nghiêng; chân trang ảnh "Countdown" và
 * lời cảm ơn. Font: Ballet, Dancing Script, Caveat, Cormorant Garamond, Playfair Display, Montserrat giữ đúng bản
 * gốc; names / katty / carlytte (chữ viết tay nét mảnh) → Ms Madi, madamGhea → Cormorant Garamond.
 * Không dùng ảnh nào của motdoi: tim màu nước, sổ tay, hình minh hoạ lịch trình đều tự vẽ bằng SVG / CSS.
 */
export const THANH_MANH_ID = 'thanh-manh';

const FONTS =
  'family=Ms+Madi&family=Ballet&family=Dancing+Script:wght@500;600;700&family=Caveat:wght@600&family=Cormorant+Garamond:wght@500;600&family=Playfair+Display:wght@500&family=Montserrat:wght@400;500;600';

const RD = '#8b2f30';

/** Lỗ gáy lò xo của cuốn sổ, lặp theo chiều dọc. */
const HOLES = svgUrl(`<svg xmlns='http://www.w3.org/2000/svg' width='14' height='31'><rect x='2.5' y='6' width='8' height='15' rx='1.6' fill='#fffdf6' stroke='#3b3232' stroke-width='1.2'/></svg>`);

const CSS = `
:root{--rd:${RD};--ink:#161515;--br:#756560;--bd:#51413c;--pp:#fffdf9;--ln:#d8cfc0;--ms:'Ms Madi',cursive;--ba:'Ballet',cursive;--ds:'Dancing Script',cursive;--cv:'Caveat','Dancing Script',cursive;--cg:'Cormorant Garamond',serif;--pf:'Playfair Display',serif;--mo:'Montserrat',sans-serif}
body{background:#fcfcfc;font-family:var(--mo);color:var(--ink)}
.page *{font-variant-numeric:lining-nums}
.page{max-width:430px;background:#fff;box-shadow:0 0 40px rgba(81,57,44,.1)}
.tm-w{position:relative;width:375px;max-width:100%;margin:0 auto}
.tm-h2{font-family:var(--ba);font-weight:400;font-size:37.5px;line-height:60px;text-align:center;padding:19px 0}
.tm-sub{font-family:var(--ds);font-weight:600;font-size:18px;line-height:27px;text-align:center}
@keyframes tmReveal{from{opacity:0}to{opacity:1}}
@keyframes tmPing{75%,100%{opacity:0;transform:scale(2)}}
@keyframes tmWiggle{0%,82%,100%{transform:rotate(0)}84%{transform:rotate(-3deg)}87%{transform:rotate(3deg)}90%{transform:rotate(-2deg)}93%{transform:rotate(1.5deg)}96%{transform:rotate(-.5deg)}}
/* Ảnh đầu "Save The Date" */
.tm-hero{position:relative;height:563px;overflow:hidden;background:linear-gradient(#efe6d8,#fff)}
.tm-hero>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 30%}
.tm-hero::after{content:"";position:absolute;inset:0;z-index:1;background:linear-gradient(180deg,rgba(255,255,255,0) 58%,rgba(255,255,255,.7) 80%,#fff 97%)}
.tm-hero .tm-w{z-index:2;height:100%}
.tm-hero h1{position:absolute;left:20px;top:8px;font-family:var(--ms);font-weight:400;font-size:50px;line-height:89px;color:#000;rotate:-1deg}
.tm-hero p,.tm-hero span{position:absolute;width:250px;text-align:center;font-family:var(--ms);font-weight:400;color:#161515}
.tm-hero .g{left:0;top:348px;font-size:46px;line-height:56px;rotate:-14.3deg}
.tm-hero .a{left:12px;top:387px;font-size:34px;line-height:40px;font-weight:700;rotate:-14.3deg}
.tm-hero .b{left:70px;top:425px;font-size:46px;line-height:56px;rotate:-12.6deg}
/* Lịch tháng */
.tm-cal{height:363px;background:linear-gradient(#fff,#fcf9f5 50%,#fff)}
.tm-cal .hd{display:flex;justify-content:space-between;align-items:baseline;padding:13px 41px 0 41px}
.tm-cal .hd p{font-family:var(--ms);font-size:28px;line-height:36px;white-space:nowrap}
.tm-cal .hd h2{width:117px;font-family:var(--cg);font-weight:500;font-size:27px;line-height:36px;text-align:center}
.tm-cal table{width:315px;margin:26px auto 0;border-collapse:collapse;text-align:center}
.tm-cal th{width:45px;padding-bottom:9px;border-bottom:1px solid #ece4dc;font:500 13px/16.9px var(--mo);color:var(--br)}
.tm-cal th:last-child{color:var(--rd)}
.tm-cal tbody tr:first-child td{padding-top:12px;height:46px}
.tm-cal td{position:relative;height:39.3px;font:500 17.25px/17.25px var(--cg);font-variant-numeric:lining-nums;color:var(--bd)}
.tm-cal .is-day i{position:absolute;left:50%;top:50%;width:38px;height:38px;margin:-19px 0 0 -19px;rotate:8deg}
.tm-cal tbody tr:first-child .is-day i{margin-top:-14.5px}
.tm-cal .is-day i svg{width:100%;height:100%;display:block}
.tm-cal .is-day b{position:relative;font-weight:500;color:#fff}
.tm-cal time{display:block;margin-top:24px;text-align:center;font:500 14.25px/21.4px var(--mo);color:var(--br)}
.tm-cal time span{color:var(--rd);margin:0 6px}
/* Thẻ ảnh chú rể / cô dâu */
.tm-pp{padding:15px 0 0}
.tm-pc{position:relative;margin-left:15px;width:258px;height:333px;border-radius:20px;overflow:hidden;background:#e8dfdc;box-shadow:0 6px 18px rgba(0,0,0,.16)}
.tm-pc img{width:100%;height:100%;object-fit:cover;display:block}
.tm-pc::after{content:"";position:absolute;inset:0;background:linear-gradient(rgba(0,0,0,0) 62%,rgba(0,0,0,.34))}
.tm-pc figcaption{position:absolute;left:24px;bottom:36px;z-index:1;color:#fff}
.tm-pc figcaption span{display:block;font-family:var(--ms);font-size:30px;line-height:30px}
.tm-pc figcaption strong{display:block;font-family:var(--cg);font-weight:500;font-size:24.75px;line-height:34px;letter-spacing:.5px;text-transform:uppercase}
.tm-pc.b{margin:36px 0 0 117px;width:241px;height:328px}
.tm-pc.b::after{background:linear-gradient(rgba(255,255,255,0) 62%,rgba(255,255,255,.55))}
.tm-pc.b figcaption{color:#000;bottom:42px}
/* Sổ tay kể chuyện */
.tm-st{position:relative;padding-top:24px}
.tm-bk{position:relative;width:301px;height:514px;margin:0 0 0 35px}
.tm-bk>i{position:absolute;inset:0;background:#efe7d6 ${PAPER};border:1px solid #6d625a;box-shadow:2px 3px 6px rgba(0,0,0,.18)}
.tm-bk>i.b1{rotate:-3.2deg;translate:-14px -6px}
.tm-bk>i.b1::before{content:"";position:absolute;left:-2px;top:20px;bottom:30px;width:14px;background:${HOLES} 0 0/14px 31px repeat-y}
.tm-bk>i.b2{rotate:3deg;translate:16px 8px}
.tm-sh{position:absolute;inset:0;background:#ece5d4 ${PAPER};border:1px solid #5b514a;box-shadow:2px 4px 8px rgba(0,0,0,.2)}
.tm-sh::before{content:"";position:absolute;left:7px;top:6px;bottom:6px;width:14px;background:${HOLES} 0 0/14px 31px repeat-y}
.tm-pg{position:absolute;left:33px;top:24px;right:20px;bottom:20px;text-align:center;animation:tmReveal .25s ease-out}
.tm-pg[hidden]{display:none}
.tm-pg small{display:block;font:500 16px/24px var(--cg)}
.tm-pg h3{margin-top:8px;font-family:var(--ds);font-weight:500;font-size:24px;line-height:31px}
.tm-pg p{margin-top:15px;text-align:left;font-family:var(--ds);font-weight:600;font-size:18px;line-height:29.7px}
.tm-nav{display:flex;align-items:center;justify-content:center;gap:22px;margin-top:32px}
.tm-nav button{display:flex;align-items:center;justify-content:center;gap:6px;width:82px;height:44px;border-radius:999px;border:1px solid rgba(139,47,48,.19);background:var(--pp);font:500 14px var(--mo);color:var(--rd)}
.tm-nav button:disabled{opacity:.55;cursor:default}
.tm-nav button svg{width:14px;height:14px}
.tm-nav span{min-width:48px;text-align:center;font:500 16px var(--cg);font-variant-numeric:lining-nums;color:var(--br)}
.tm-nav strong{font-weight:500;font-size:22px;color:var(--rd)}
/* Hai họ */
.tm-fam{display:grid;grid-template-columns:159px 159px;justify-content:space-between;width:375px;max-width:100%;margin:0 auto;padding:30px 11px 0;text-align:center}
.tm-fam h2{font-family:var(--cg);font-weight:500;font-size:22.5px;line-height:29px;letter-spacing:.56px;color:#66504b;margin-bottom:11px}
.tm-fam p{font-family:var(--pf);font-weight:500;font-size:12.8px;line-height:19.8px}
/* Tên đôi lớn, thân mời */
.tm-iv{padding:22px 19px 0;text-align:center}
.tm-iv .n{font-family:var(--ms);font-size:48px;line-height:78.75px}
.tm-iv .a{display:block;font-family:var(--ms);font-size:44px;line-height:60px}
.tm-iv .k{margin-top:22px;font-family:var(--ds);font-weight:500;font-size:22.5px;line-height:33.75px;color:#3b3232}
.tm-iv .gu{display:inline-block;min-width:203px;margin-top:4px;padding:0 8px 2px;border-bottom:1px solid #3b3232;font-family:var(--ds);font-weight:500;font-size:24.4px;line-height:36.5px;color:#3b3232}
.tm-sw{display:flex;justify-content:center;gap:8px;margin-top:18px}
.tm-sw button{width:97px;height:39px;border-radius:4px;border:1px solid rgba(139,47,48,.25);background:#fff;font:500 15px var(--mo);color:#3b3232}
.tm-sw button[aria-selected=true]{background:var(--rd);border-color:var(--rd);color:#fff}
.tm-iv .t{margin-top:30px;padding:0 52px;font-size:14px;line-height:24.5px;color:#4a3d3a}
.tm-orn{display:flex;align-items:center;justify-content:center;gap:6px;margin-top:22px}
.tm-orn i{width:45px;height:1px;background:rgba(139,47,48,.55)}
.tm-orn b{width:6px;height:6px;border:1px solid var(--rd);rotate:45deg}
/* Thẻ lễ */
.tm-ev{width:375px;max-width:100%;margin:0 auto;padding:28px 19px 0;text-align:center}
.tm-ev[hidden]{display:none}
.tm-ev+.tm-ev{margin-top:30px;border-top:1px solid #ece4dc;padding-top:34px}
.tm-ev h2{font-family:var(--pf);font-weight:500;font-size:21.75px;line-height:28px;letter-spacing:.22px;color:var(--rd)}
.tm-ev .at{margin-top:13px;font-size:12.4px;font-weight:500;line-height:18.6px;letter-spacing:2.475px;text-transform:uppercase;color:#6b5752}
.tm-ev .dr{display:flex;align-items:center;justify-content:space-between;margin-top:22px}
.tm-ev .dr span{width:106px;height:38px;border-top:1px solid rgba(139,47,48,.35);border-bottom:1px solid rgba(139,47,48,.35);font-size:13.1px;font-weight:500;line-height:36px;letter-spacing:1.84px;text-transform:uppercase;color:#4a3d3a}
.tm-ev .dr strong{width:111px;font-family:var(--ds);font-weight:700;font-size:63.75px;line-height:57.4px;color:var(--rd)}
.tm-ev .lu{margin-top:12px;font-family:var(--ds);font-weight:500;font-size:17.25px;line-height:25.9px;color:#6b5752}
.tm-ev h3{margin-top:24px;padding:0 13px;font-weight:500;font-size:15.4px;line-height:25.4px;color:#3b3232}
.tm-ev .ad{padding:0 13px;font-size:13px;line-height:21px;color:#6b5752}
.tm-ev .map{width:297px;max-width:100%;height:182px;margin:20px auto 0;border:1px solid #e6d9cb;overflow:hidden}
.tm-ev .map iframe{display:block;width:100%;height:100%;border:0}
.tm-ev .go{display:inline-block;margin-top:12px;padding:6px 18px;border:1px solid rgba(139,47,48,.35);border-radius:999px;font-size:12.5px;font-weight:500;color:var(--rd);text-decoration:none}
.tm-wide{height:525px;margin-top:52px;background:#e8dfdc}
.tm-wide img{width:100%;height:100%;object-fit:cover;display:block}
/* Lịch trình */
.tm-sc{width:375px;max-width:100%;margin:0 auto}
.tm-tl{list-style:none;padding:11px 23px 0}
.tm-tl li{display:flex;align-items:center;height:60px}
.tm-tl li+li{margin-top:18.6px}
.tm-tl li>i{flex:none;width:60px;height:60px;margin-right:7px}
.tm-tl li>i svg{width:100%;height:100%;display:block}
.tm-tl time{flex:none;font-family:var(--cv);font-weight:600;font-size:21px;line-height:29.4px;margin-right:7px}
.tm-tl span{font-family:var(--ds);font-weight:600;font-size:21px;line-height:31.5px}
.tm-dc{margin-top:45px;text-align:center}
.tm-dc em{display:block;font-family:var(--ds);font-style:normal;font-size:22.5px;line-height:33.75px}
.tm-dc div{display:flex;justify-content:center;gap:12px;margin-top:11px}
.tm-dc i{width:30px;height:30px;border-radius:50%;border:1px solid rgba(0,0,0,.133)}
/* Album */
.tm-mo{margin-top:49px;padding:15px 0 30px;background:linear-gradient(#fff,#faf7f2 18%,#faf7f2 82%,#fff)}
.tm-mo .tm-w{padding:0 26px}
.tm-ph{position:relative;display:block;width:154px;height:201px;padding:6px 6px 6px 7px;border:1px solid #ded3c7;background:var(--pp);box-shadow:0 4px 14px rgba(81,57,44,.04);cursor:zoom-in}
.tm-ph img{width:100%;height:100%;object-fit:cover;display:block;background:#e8dfdc}
.tm-ph i{position:absolute;right:12px;bottom:12px;display:grid;place-items:center;width:28px;height:28px;border-radius:50%;background:rgba(255,253,249,.9);border:1px solid rgba(255,255,255,.6);color:#3b3232}
.tm-ph i svg{width:12px;height:12px}
.tm-ph.big{width:323px;height:400px;max-width:100%}
.tm-ph.end{width:245px;height:322px;margin:28px auto 0}
.tm-mo .ln{display:flex;align-items:center;gap:12px;margin:9px 0 0 2px;font-family:var(--ds);font-weight:500;font-size:18px;line-height:27px;color:#66504b}
.tm-mo .ln::after{content:"";flex:1;height:1px;background:#e3d8cc}
.tm-grid{display:grid;grid-template-columns:154px 154px;justify-content:space-between;row-gap:48.5px;margin-top:26px}
.tm-grid .tm-ph:nth-child(even){margin-top:30px}
.tm-mo .cap{margin-top:27px;text-align:center;font-size:14px;font-weight:500;line-height:23.8px;color:#796960}
.tm-lb{position:fixed;inset:0;z-index:80;display:grid;place-items:center;padding:20px;background:rgba(20,14,12,.88);opacity:0;visibility:hidden;transition:opacity .3s,visibility 0s linear .3s}
.tm-lb.on{opacity:1;visibility:visible;transition:opacity .3s}
.tm-lb img{max-width:100%;max-height:86vh;object-fit:contain;box-shadow:0 10px 40px rgba(0,0,0,.4)}
.tm-lb button{position:absolute;right:14px;top:14px;width:40px;height:40px;border-radius:50%;border:1px solid rgba(255,255,255,.4);background:rgba(255,255,255,.12);color:#fff;font-size:22px;line-height:1}
/* Sổ lưu bút */
.tm-gb .tm-w{padding:0 19px}
.tm-gb .bx{margin-top:22px;border:1px solid var(--ln);border-radius:3px;background:var(--pp);box-shadow:5px 6px 0 #eee8dc,0 4px 15px rgba(0,0,0,.067);overflow:hidden}
.tm-gb .im{position:relative;height:503px;background:#e8dfdc}
.tm-gb .im img{width:100%;height:100%;object-fit:cover;display:block}
.tm-gb .im::after{content:"";position:absolute;inset:0;background:rgba(0,0,0,.2)}
.tm-gb .im p{position:absolute;left:50%;top:232px;z-index:1;translate:-50% 0;white-space:nowrap;padding:8px 18px;border-radius:9999px;background:rgba(0,0,0,.3);font-size:16px;font-weight:500;line-height:24px;color:rgba(255,255,255,.75)}
.tm-gb .act{position:relative;padding:28px 16px 22px;text-align:center}
.tm-gb .png{position:absolute;left:30px;right:30px;top:28px;height:52px;border-radius:9999px;background:rgba(138,46,47,.12)}
.tm-gb .png::before{content:"";position:absolute;inset:0;border-radius:inherit;background:rgba(138,46,47,.2);animation:tmPing 1.6s cubic-bezier(0,0,.2,1) infinite}
.tm-gb .sg{position:relative;display:inline-flex;align-items:center;gap:10px;margin-top:6px;height:40px;padding:0 28px;border:0;border-radius:9999px;background:#8a2e2f;box-shadow:0 4px 10px rgba(138,46,47,.3);font:500 16px/24px var(--mo);color:#fff;animation:tmWiggle 3s linear infinite}
.tm-gb .sg svg{width:16px;height:16px}
.tm-gb .stp{display:flex;flex-wrap:wrap;justify-content:center;gap:4px 8px;margin-top:22px;padding:0 30px;font-size:14px;line-height:22.4px;color:rgba(147,113,108,.75)}
.tm-gb .stp b{display:inline-grid;place-items:center;width:20px;height:20px;margin-right:4px;border-radius:50%;background:rgba(138,46,47,.12);font-size:12px;font-weight:600;color:#8a2e2f}
.tm-gb .ws{border-top:1px solid #ece4dc;padding:40px 30px 46px;text-align:center}
.tm-gb .ws>svg{width:32px;height:32px;margin:0 auto;display:block;color:#d9a3a4}
.tm-gb .ws>p{margin-top:12px;font-size:16px;line-height:24px;color:rgba(59,45,43,.65)}
.tm-gb .ws.has{padding:26px 22px 22px}
.tm-gb .wi{padding:0 2px 14px;margin-top:16px;border-bottom:1px dashed #e3d8cc;text-align:left}
.tm-gb .wi:first-child{margin-top:0}
.tm-gb .wi:last-child{border-bottom:0;padding-bottom:0}
.tm-gb .wi strong{font-family:var(--ds);font-weight:700;font-size:19px;color:#66504b}
.tm-gb .wi time{float:right;font-size:12px;line-height:28px;color:#9a8a84}
.tm-gb .wi p{margin-top:4px;font-family:var(--ds);font-weight:500;font-size:17px;line-height:25px}
/* Xác nhận tham dự */
.tm-rs{margin-top:23px;padding:15px 0 0;background:linear-gradient(#fff,#faf5ef 40%,#fff)}
.tm-rs .tm-w{padding:0 19px}
.tm-rs .tm-sub{color:var(--bd);line-height:28.8px}
.tm-rs .rsvp{gap:14px;margin-top:26px}
.tm-rs .rsvp h3,.tm-rs .rsvp legend{display:none}
.tm-rs .rsvp fieldset:nth-of-type(2){order:-1}
.tm-rs .rsvp fieldset{grid-template-columns:1fr 1fr;gap:8px}
.tm-rs .rsvp label.opt{display:flex;align-items:center;justify-content:center;gap:8px;height:44px;padding:0 10px;border:1px solid rgba(139,47,48,.15);border-radius:8px;background:rgba(255,255,255,.4);font-size:14px;line-height:22.4px;color:var(--bd);text-align:center;cursor:pointer}
.tm-rs .rsvp fieldset:nth-of-type(2) label.opt{height:61px}
.tm-rs .rsvp label.opt:has(input:checked){background:rgba(139,47,48,.08);border-color:rgba(139,47,48,.4);color:#713e3b}
.tm-rs .rsvp label.opt input{position:absolute;opacity:0;pointer-events:none}
.tm-rs .rsvp label.opt svg{flex:none;width:15px;height:15px}
.tm-rs .rsvp input[type=text],.tm-rs .rsvp textarea{height:50px;padding:0 12px;border:1px solid #e6d9cb;border-radius:2px;background:#fff;font:400 16px var(--mo);color:var(--ink)}
.tm-rs .rsvp textarea{height:84px;padding:12px;resize:none}
.tm-rs .rsvp input::placeholder,.tm-rs .rsvp textarea::placeholder{color:#a0948f}
.tm-rs .rsvp [data-guests]{display:flex;align-items:center;justify-content:space-between;padding:10px 12px;border:1px solid rgba(139,47,48,.15);border-radius:8px;background:rgba(255,255,255,.4)}
.tm-rs .rsvp [data-guests][hidden]{display:none}
.tm-rs .rsvp [data-guests]>span:first-child{font-size:16px;font-weight:500;line-height:25.6px;color:var(--bd)}
.tm-rs .rsvp [data-guests] small{display:block;font-size:14px;line-height:22.4px;color:#796960}
.tm-stp{display:flex;align-items:center;gap:6px}
.tm-stp button{width:44px;height:44px;border-radius:50%;border:1px solid rgba(139,47,48,.15);background:rgba(255,255,255,.4);font-size:20px;line-height:1;color:var(--bd)}
.tm-stp button:disabled{opacity:.4}
.tm-stp output{min-width:22px;text-align:center;font-size:16px;font-weight:500;color:var(--bd)}
.tm-rs .rsvp button[type=submit]{display:flex;align-items:center;justify-content:center;gap:8px;height:56px;border:1px solid rgba(139,47,48,.25);border-radius:8px;background:rgba(139,47,48,.1);font:400 16px/25.6px var(--mo);color:#713e3b}
.tm-rs .rsvp button[type=submit] svg{width:16px;height:16px}
.tm-rs .rsvp-status{color:#713e3b}
/* Quà mừng */
.tm-gf{padding:16px 0 0}
.tm-gf .tm-w{padding:0 26px}
.tm-gf .tm-sub{line-height:28.8px}
.tm-gl{display:flex;justify-content:center;gap:3px;margin:22px -7px 0}
.tm-gc{width:167px;min-height:304px;padding:14px 12px;border:1px solid var(--ln);background:var(--pp);box-shadow:3px 4px 0 #eee8dc;text-align:center;rotate:-3deg}
.tm-gc:nth-child(2){rotate:3deg}
.tm-gc h3{font-family:var(--ds);font-weight:700;font-size:20.25px;line-height:26.3px}
.tm-gc .nm{margin-top:7px;font-family:var(--cg);font-weight:500;font-size:17.25px;line-height:25.9px}
.tm-gc .qr{display:grid;place-items:center;width:134px;height:134px;margin:10px auto 0;background:#fff;border:0;padding:0;cursor:zoom-in}
.tm-gc .qr img{width:134px;height:134px;object-fit:contain;display:block}
.tm-gc .qr.no{cursor:default;border:1px solid #ece4dc;padding:10px;font-size:12.5px;line-height:19px;color:var(--bd)}
.tm-gc .qr.no b{display:block;margin-top:4px;font-family:var(--cg);font-size:19px;font-weight:600;word-break:break-all;color:var(--rd)}
.tm-gc .hn{margin-top:6px;font-size:13px;font-weight:500;line-height:19.5px;color:#796960}
.tm-gc .dl{display:inline-flex;align-items:center;justify-content:center;gap:6px;width:101px;height:41px;margin-top:4px;border:1px solid rgba(120,90,70,.28);border-radius:9999px;background:rgba(255,255,255,.9);font:500 11px var(--mo);color:#665047;text-decoration:none}
.tm-gc .dl svg{width:14px;height:14px}
/* Chân trang đếm ngược */
.tm-ft{position:relative;height:603px;margin-top:22px;background:#77665d;overflow:hidden}
.tm-ft>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.tm-ft::after{content:"";position:absolute;inset:0;background:linear-gradient(rgba(40,28,24,.28),rgba(40,28,24,.12) 45%,rgba(40,28,24,.2))}
.tm-ft .tm-w{z-index:1;padding:22px 23px 0 56px;text-align:right;color:#fff3f3}
.tm-ft h2{font-family:var(--ba);font-weight:400;font-size:42.75px;line-height:64px;text-shadow:0 2px 8px rgba(0,0,0,.3)}
.tm-ft .cd{display:flex;justify-content:space-between;margin-top:16px}
.tm-ft .cd-cell{width:70px;height:61px;padding-top:8px;border:1px solid rgba(255,255,255,.4);border-radius:9.4px 9.4px 3.75px 3.75px;background:rgba(255,249,240,.93);box-shadow:0 3px 12px rgba(35,25,22,.12);color:var(--rd);text-align:center}
.tm-ft .cd-cell b{display:block;font-variant-numeric:lining-nums;font-family:var(--cg);font-weight:600;font-size:22.5px;line-height:22.5px}
.tm-ft .cd-cell span{display:block;margin-top:2px;font-size:13px;font-weight:500;line-height:19.5px;letter-spacing:.26px;text-transform:uppercase}
.tm-ft p{margin-top:22px;font-family:var(--ds);font-weight:600;font-size:18px;line-height:29.7px;text-shadow:0 1px 6px rgba(0,0,0,.35)}
`;

const svg = (vb: string, inner: string) => `<svg viewBox="${vb}" aria-hidden="true" focusable="false">${inner}</svg>`;
const ico = (d: string) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;

/** Tim màu nước đỏ son ôm ngày cưới. */
const WATER_HEART = svg(
  '0 0 38 38',
  `<defs><radialGradient id="tmh" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="#ef9a99"/><stop offset=".5" stop-color="#d4474d"/><stop offset="1" stop-color="#a72a33"/></radialGradient></defs><path transform="translate(1 1.6) scale(1.5)" d="${HEART_PATH}" fill="url(#tmh)" opacity=".95"/><path transform="translate(1 1.6) scale(1.5)" d="${HEART_PATH}" fill="none" stroke="#9b232c" stroke-width=".5" stroke-opacity=".5"/><g fill="#fff" fill-opacity=".28"><circle cx="11" cy="10" r="2.4"/><circle cx="14.5" cy="8" r="1.2"/><circle cx="24" cy="21" r="1.5"/><circle cx="17" cy="26" r="1"/></g>`
);

/** Hình minh hoạ lịch trình: xe cổ, nhà cô dâu, xe nhìn trước, hộp nhẫn, máy ảnh, bánh cưới. */
const C = { cr: '#f2e8d6', ln: '#6d3a33', rd: '#9b2c30', rd2: '#b8414a', gl: '#cfe0e6', gd: '#d2a24c', dk: '#3a2a28', gr: '#7f9a62' };
const TL_ART = [
  svg('0 0 60 60', `<ellipse cx="31" cy="46" rx="25" ry="2.5" fill="#000" opacity=".08"/><path d="M5 40V33Q5 29 9 28L17 26L22 19Q24 17 28 17H38Q42 17 44 20L48 26L54 28Q57 29 57 33V40Z" fill="${C.cr}" stroke="${C.ln}" stroke-width="1.1"/><path d="M23 26L26.5 20H33V26ZM35 20H40.5L44 26H35Z" fill="${C.gl}" stroke="${C.ln}" stroke-width=".8"/><path d="M6 33H56" stroke="${C.rd}" stroke-width="2.4"/><path d="M50 30h4" stroke="${C.gd}" stroke-width="2" stroke-linecap="round"/><circle cx="16" cy="40" r="6" fill="${C.dk}"/><circle cx="16" cy="40" r="2.6" fill="#e8dcc7"/><circle cx="46" cy="40" r="6" fill="${C.dk}"/><circle cx="46" cy="40" r="2.6" fill="#e8dcc7"/>`),
  svg('0 0 60 60', `<ellipse cx="30" cy="52" rx="24" ry="2.5" fill="#000" opacity=".08"/><path d="M13 30V51H47V30" fill="${C.cr}" stroke="${C.ln}" stroke-width="1.1"/><path d="M40 16h5v10h-5z" fill="${C.rd2}" stroke="${C.ln}" stroke-width=".8"/><path d="M7 31L30 11L53 31Z" fill="${C.rd}" stroke="${C.ln}" stroke-width="1.1" stroke-linejoin="round"/><path d="M26 51V40Q30 36 34 40V51Z" fill="${C.rd2}" stroke="${C.ln}" stroke-width=".8"/><rect x="16" y="34" width="7" height="7" fill="${C.gl}" stroke="${C.ln}" stroke-width=".8"/><rect x="37" y="34" width="7" height="7" fill="${C.gl}" stroke="${C.ln}" stroke-width=".8"/><circle cx="30" cy="24" r="3" fill="${C.gl}" stroke="${C.ln}" stroke-width=".8"/><g fill="${C.gr}"><circle cx="9" cy="49" r="4"/><circle cx="14" cy="50" r="3.4"/><circle cx="51" cy="49" r="4"/><circle cx="46" cy="50" r="3.4"/></g><g fill="#e9a5aa"><circle cx="10" cy="47" r="1"/><circle cx="50" cy="47" r="1"/></g>`),
  svg('0 0 60 60', `<ellipse cx="30" cy="50" rx="23" ry="2.5" fill="#000" opacity=".08"/><path d="M17 25L20.5 14H39.5L43 25Z" fill="${C.gl}" stroke="${C.ln}" stroke-width="1"/><rect x="10" y="24" width="40" height="19" rx="5" fill="${C.cr}" stroke="${C.ln}" stroke-width="1.1"/><path d="M10 30H50" stroke="${C.rd}" stroke-width="2"/><circle cx="17" cy="35" r="4" fill="#fff7e0" stroke="${C.ln}" stroke-width=".9"/><circle cx="43" cy="35" r="4" fill="#fff7e0" stroke="${C.ln}" stroke-width=".9"/><rect x="24" y="32" width="12" height="8" rx="1.5" fill="${C.rd}" stroke="${C.ln}" stroke-width=".8"/><path d="M26 34v4M29 34v4M32 34v4M35 34v4" stroke="${C.cr}" stroke-width=".7"/><rect x="12" y="43" width="7" height="6" rx="1.5" fill="${C.dk}"/><rect x="41" y="43" width="7" height="6" rx="1.5" fill="${C.dk}"/><rect x="9" y="41" width="42" height="3" rx="1.5" fill="${C.gd}"/>`),
  svg('0 0 60 60', `<ellipse cx="30" cy="54" rx="20" ry="2.5" fill="#000" opacity=".08"/><path d="M15 33L19 9H44L45 33Z" fill="${C.rd2}" stroke="${C.ln}" stroke-width="1.1" stroke-linejoin="round"/><path d="M19.5 30L22.5 13H41L41.6 30Z" fill="#7d1f27"/><path d="M12 36H48V49Q48 52 45 52H15Q12 52 12 49Z" fill="${C.rd}" stroke="${C.ln}" stroke-width="1.1"/><path d="M12 41H48" stroke="${C.gd}" stroke-width="1.2"/><ellipse cx="30" cy="36" rx="15" ry="4.4" fill="#6e1f24" stroke="${C.ln}" stroke-width=".8"/><ellipse cx="30" cy="31" rx="6.2" ry="5.4" fill="none" stroke="${C.gd}" stroke-width="2.4"/><path d="M27 24.5L30 21L33 24.5L30 28Z" fill="#eef7fa" stroke="#9fb8c0" stroke-width=".7"/>`),
  svg('0 0 60 60', `<ellipse cx="30" cy="51" rx="24" ry="2.5" fill="#000" opacity=".08"/><path d="M20 21L23.5 15H35.5L39 21Z" fill="#7d1f27" stroke="${C.ln}" stroke-width="1"/><rect x="7" y="20" width="46" height="28" rx="4" fill="${C.rd}" stroke="${C.ln}" stroke-width="1.1"/><rect x="7" y="27" width="46" height="7" fill="${C.cr}"/><circle cx="30" cy="34" r="10.5" fill="${C.dk}" stroke="${C.cr}" stroke-width="1.6"/><circle cx="30" cy="34" r="6.6" fill="#5f4d4a"/><circle cx="30" cy="34" r="3.4" fill="${C.gl}"/><circle cx="28.4" cy="32.4" r="1" fill="#fff"/><rect x="43" y="23" width="6" height="3.4" rx="1" fill="${C.cr}"/><circle cx="13" cy="24" r="1.8" fill="${C.gd}"/><path d="M5 40c-2 4 0 8 4 8" fill="none" stroke="${C.rd2}" stroke-width="1.6"/>`),
  svg('0 0 60 60', `<path d="M22 56H38L34 52H26Z" fill="${C.gd}"/><rect x="29" y="47" width="2" height="6" fill="${C.gd}"/><ellipse cx="30" cy="47" rx="15" ry="2" fill="${C.gd}"/><rect x="17" y="34" width="26" height="13" rx="1.5" fill="#fbf7f0" stroke="#cbbfae" stroke-width=".9"/><rect x="21" y="24" width="18" height="10" rx="1.5" fill="#fbf7f0" stroke="#cbbfae" stroke-width=".9"/><rect x="25" y="15" width="10" height="9" rx="1.5" fill="#fbf7f0" stroke="#cbbfae" stroke-width=".9"/><path d="M17 43H43M21 31H39M25 21H35" stroke="${C.rd}" stroke-width="1.8"/><path d="M41 43c4 1 5 5 3 8M43 43c3-1 5 1 5 3" fill="none" stroke="${C.rd}" stroke-width="1.4" stroke-linecap="round"/><g fill="${C.rd2}"><circle cx="28" cy="13" r="2.4"/><circle cx="32" cy="12" r="2.1"/><circle cx="30" cy="9.6" r="1.8"/></g><path d="M25 14c-2-1-3 0-3 1M35 14c2-1 3 0 3 1" stroke="${C.gr}" stroke-width="1.3" fill="none" stroke-linecap="round"/><circle cx="20" cy="38" r="1.4" fill="#e9a5aa"/><circle cx="40" cy="28" r="1.2" fill="#e9a5aa"/>`),
];

const EXPAND = ico('<path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/>');
const CHECK = ico('<path d="M20 6 9 17l-5-5"/>');
const CROSS = ico('<path d="M18 6 6 18M6 6l12 12"/>');
const HEART_O = ico('<path d="M12 20.5 3.6 12.3A4.9 4.9 0 0 1 12 6.1a4.9 4.9 0 0 1 8.4 6.2z"/>');
const PEN = ico('<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>');
const DOWNLOAD = ico('<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>');

/** Chuyện tình mẫu trong sổ tay, chỉ hiện trên thiệp xem thử. */
const SAMPLE_STORY: [string, string, string][] = [
  ['2022', 'Gặp nhau', 'Chúng mình vào cùng công ty từ năm 2022. Nhưng mãi đến nửa cuối năm 2023 mới thực sự biết đến nhau, khi cùng diễn chung một tiết mục văn nghệ. Từ những buổi tập luyện, dần dần quen thân hơn, rồi nhắn tin, rep story qua lại. Lúc nào không hay, lại thích nhau mất rồi.'],
  ['2023', 'Hẹn hò', 'Buổi hẹn đầu tiên là một ly cà phê nhỏ cuối tuần. Câu chuyện kéo dài đến tận khi quán lên đèn, và cả hai đều biết mình muốn có thêm thật nhiều buổi chiều như thế.'],
  ['2024', 'Những chuyến đi', 'Chúng mình cùng nhau đi qua những con đường mới, những bữa ăn vội và cả những lần giận hờn. Mỗi chuyến đi lại cho chúng mình hiểu nhau thêm một chút.'],
  ['2025', 'Lời cầu hôn', 'Một buổi tối thật bình thường, anh ngập ngừng mở hộp nhẫn. Không cần hoa lệ, chỉ cần một câu "Em đồng ý" là đủ để mọi thứ trở nên đặc biệt.'],
  ['2026', 'Về chung một nhà', 'Và rồi chúng mình quyết định nắm tay nhau đi tiếp chặng đường dài phía trước. Cảm ơn bạn đã đến và chứng kiến khoảnh khắc hạnh phúc này.'],
];

const JS = `<script>(function(){
var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
document.querySelectorAll('[data-side]').forEach(function(b){b.addEventListener('click',function(){var k=b.getAttribute('data-side');document.querySelectorAll('[data-side]').forEach(function(x){x.setAttribute('aria-selected',x===b?'true':'false')});document.querySelectorAll('[data-for]').forEach(function(p){p.hidden=p.getAttribute('data-for')!==k&&p.getAttribute('data-for')!=='all'})})});
document.querySelectorAll('.tm-st').forEach(function(st){var pgs=st.querySelectorAll('.tm-pg'),i=0,pv=st.querySelector('[data-prev]'),nx=st.querySelector('[data-next]'),cur=st.querySelector('[data-cur]');if(!pv)return;function go(n){i=Math.max(0,Math.min(pgs.length-1,n));pgs.forEach(function(p,k){p.hidden=k!==i});cur.textContent=(i<9?'0':'')+(i+1);pv.disabled=i===0;nx.disabled=i===pgs.length-1}pv.addEventListener('click',function(){go(i-1)});nx.addEventListener('click',function(){go(i+1)});go(0)});
document.querySelectorAll('.tm-stp').forEach(function(s){var o=s.querySelector('output'),h=s.querySelector('input'),d=s.querySelector('[data-dec]');function set(n){n=Math.max(1,Math.min(10,n));o.textContent=n;h.value=n;d.disabled=n<=1}d.addEventListener('click',function(){set(+h.value-1)});s.querySelector('[data-inc]').addEventListener('click',function(){set(+h.value+1)});var f=s.closest('form');if(f)f.addEventListener('reset',function(){setTimeout(function(){set(1)})});set(1)});
var lb=document.querySelector('.tm-lb');if(lb){var li=lb.querySelector('img');var close=function(){lb.classList.remove('on');lb.setAttribute('aria-hidden','true')};document.querySelectorAll('[data-zoom]').forEach(function(b){b.addEventListener('click',function(){var im=b.querySelector('img');if(!im)return;li.src=im.currentSrc||im.src;li.alt=im.alt;lb.classList.add('on');lb.setAttribute('aria-hidden','false');lb.querySelector('button').focus()})});lb.addEventListener('click',function(e){if(e.target!==li)close()});document.addEventListener('keydown',function(e){if(e.key==='Escape')close()})}
var s=document.querySelector('[data-sign]');if(s)s.addEventListener('click',function(){var f=document.querySelector('.rsvp textarea');if(f){f.scrollIntoView({behavior:reduce?'auto':'smooth',block:'center'});setTimeout(function(){f.focus()},500)}});
})();</script>`;

function calTable(v: ReturnType<typeof buildView>): string {
  const lead = (new Date(v.year, v.monthIndex, 1).getDay() + 6) % 7;
  const n = new Date(v.year, v.monthIndex + 1, 0).getDate();
  const cells: string[] = [];
  for (let i = 0; i < lead; i++) cells.push('<td></td>');
  for (let d = 1; d <= n; d++) cells.push(d === v.dayNum ? `<td class="is-day" aria-label="Ngày cưới ${d}"><i aria-hidden="true">${WATER_HEART}</i><b>${d}</b></td>` : `<td>${d}</td>`);
  while (cells.length % 7) cells.push('<td></td>');
  const rows = Array.from({ length: cells.length / 7 }, (_, i) => `<tr>${cells.slice(i * 7, i * 7 + 7).join('')}</tr>`).join('');
  return `<table aria-label="Lịch tháng ${Number(v.month)} năm ${v.yearStr}"><thead><tr>${['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table>`;
}

export function renderThanhManhHtml(config: WeddingConfig, guestName = 'Quý Khách'): string {
  const v = buildView(config, guestName);
  const q = photoQueue(v, [v.photos.hero, v.photos.groom, v.photos.bride]);
  const hero = v.photos.hero || q.next();
  const groomP = v.photos.groom || q.next();
  const brideP = v.photos.bride || q.next();
  const wide = q.next();
  const alb = q.take(10);
  const gbP = q.next() || hero;
  const endP = q.next() || hero;
  const g = v.groom;
  const b = v.bride;
  const alt = `Ảnh cưới ${g.name} và ${b.name}`;
  const guest = v.guest === 'Quý Khách' || v.guest === 'bạn' ? 'Quý vị &amp; Gia đình' : v.guest;
  const ceremony = v.schedule.length > 1 ? v.schedule[0] : null;
  const lun = v.lunar ? `( ${v.lunar.replace(/^\(tức /, 'Tức ').replace(/\)$/, '')} )` : '';
  const par = (x: typeof g) => `${x.father ? `<p>Ông: ${x.father}</p>` : ''}${x.mother ? `<p>Bà: ${x.mother}</p>` : ''}`;
  const hasFam = !!(g.father || g.mother || b.father || b.mother);

  const ev = (title: string, t: string, side: string, place: string, addr: string, map: boolean) =>
    `<div class="tm-ev" data-for="${side}"${side === 'trai' ? ' hidden' : ''}><h2>${title}</h2>${
      v.hasDate
        ? `<p class="at">Vào lúc ${t ? `${t} ` : ''}${v.weekday}</p><div class="dr"><span>Tháng ${Number(v.month)}</span><strong>${v.dayNum}</strong><span>Năm ${v.yearStr}</span></div>${lun ? `<p class="lu">${lun}</p>` : ''}`
        : ''
    }${place ? `<h3>${place}</h3>` : ''}${addr ? `<p class="ad">${addr}</p>` : ''}${
      map && v.mapEmbed ? `<div class="map"><iframe title="Bản đồ ${v.venue}" src="${v.mapEmbed}" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe></div>` : ''
    }${map && v.mapUrl ? `<a class="go" href="${v.mapUrl}" target="_blank" rel="noopener">Xem bản đồ</a>` : ''}</div>`;

  // Sổ tay: thiệp xem thử có chuyện tình mẫu; thiệp thật chỉ hiện lời nhắn của cặp đôi (nếu có).
  const pages: [string, string, string][] = v.real ? (v.quote ? [['', 'Chuyện của chúng mình', v.quote]] : []) : SAMPLE_STORY;
  const story = pages.length
    ? `<section class="tm-st" aria-label="Chuyện tình của chúng mình"><div class="tm-bk" data-anim="fadeInUp"><i class="b1"></i><i class="b2"></i><div class="tm-sh">${pages
        .map(([y, t, p], i) => `<article class="tm-pg"${i ? ' hidden' : ''}>${y ? `<small>${y}</small>` : ''}<h3>${t}</h3><p>${p}</p></article>`)
        .join('')}</div></div>${
        pages.length > 1
          ? `<div class="tm-nav"><button type="button" data-prev disabled>${ico('<path d="m15 18-6-6 6-6"/>')}Trước</button><span><strong data-cur>01</strong> / ${String(pages.length).padStart(2, '0')}</span><button type="button" data-next>Tiếp${ico('<path d="m9 18 6-6-6-6"/>')}</button></div>`
          : ''
      }</section>`
    : '';

  const ph = (src: string, cls: string, anim: string) =>
    `<button type="button" class="tm-ph ${cls}" data-zoom data-anim="${anim}" aria-label="Phóng to ảnh">${img(src, alt)}<i aria-hidden="true">${EXPAND}</i></button>`;
  const albBig = alb[0] || '';
  const albEnd = alb.length >= 3 ? alb[alb.length - 1] : '';
  const albMid = alb.slice(1, albEnd ? -1 : undefined);

  const rsvp = rsvpHtml(v)
    .replace('<label>Họ và tên<input', '<label><span class="sr">Họ và tên</span><input')
    .replace('/> Nhà trai</label>', '/>Khách nhà trai</label>')
    .replace('/> Nhà gái</label>', '/>Khách nhà gái</label>')
    .replace('/> Có, tôi sẽ tham dự', `/>${CHECK}Mình sẽ tham dự`)
    .replace('/> Tôi bận, rất tiếc không thể tham dự', `/>${CROSS}Rất tiếc, mình bận`)
    .replace('<label data-guests>', '<div data-guests>')
    .replace(
      /Số lượng người tham dự<select name="guestsCount">[\s\S]*?<\/select><\/label>/,
      '<span>Số người tham dự<small>Bao gồm cả bạn</small></span><span class="tm-stp"><button type="button" data-dec aria-label="Bớt một người">−</button><output aria-live="polite">1</output><input type="hidden" name="guestsCount" value="1" /><button type="button" data-inc aria-label="Thêm một người">+</button></span></div>'
    )
    .replace('<label>Lời chúc<textarea', '<label><span class="sr">Lời chúc</span><textarea')
    .replace('<button type="submit">Gửi xác nhận</button>', `<button type="submit">${HEART_O}Gửi lời hồi đáp</button>`);

  const gifts = v.gifts
    .map(
      (x) => `<article class="tm-gc" data-anim="fadeInUp"><h3>${x.label}</h3>${x.owner ? `<p class="nm">${x.owner}</p>` : ''}${
        x.qr
          ? `<button type="button" class="qr" data-zoom aria-label="Phóng to mã QR">${img(x.qr, `Mã QR chuyển khoản ${x.bank}`)}</button><p class="hn">Chạm để phóng to</p><a class="dl" href="${x.qr}" download target="_blank" rel="noopener">${DOWNLOAD}Tải mã QR</a>`
          : `<div class="qr no">${x.bank}<b>${x.number}</b></div><p class="hn">Số tài khoản</p><button type="button" class="dl" data-copy="${x.number}">Sao chép</button>`
      }</article>`
    )
    .join('');
  const cdCell = (k: string, l: string) => `<div class="cd-cell"><b data-cd="${k}">00</b><span>${l}</span></div>`;

  const body = `
<div class="page">
  <section class="tm-hero">
    ${img(hero, alt, '', true)}
    <div class="tm-w">
      <h1 data-anim="fadeIn">Save The Date</h1>
      <p class="g" data-anim="fadeInLeft">${g.name}</p>
      <span class="a" aria-hidden="true" data-anim="zoomIn">&amp;</span>
      <p class="b" data-anim="fadeInRight">${b.name}</p>
    </div>
  </section>
  ${
    v.hasDate
      ? `<section class="tm-cal"><div class="tm-w"><div class="hd"><p>Our wedding day</p><h2>Tháng ${Number(v.month)}</h2></div>${calTable(v)}<time datetime="${v.iso}">${v.weekday}<span>·</span>${v.day}.${v.month}.${v.yearStr}</time></div></section>`
      : ''
  }
  ${
    groomP || brideP
      ? `<section class="tm-pp"><div class="tm-w">${groomP ? `<figure class="tm-pc" data-anim="fadeInLeft">${img(groomP, `Chú rể ${g.name}`)}<figcaption><span>Chú rể</span><strong>${g.name}</strong></figcaption></figure>` : ''}${
          brideP ? `<figure class="tm-pc b" data-anim="fadeInRight">${img(brideP, `Cô dâu ${b.name}`)}<figcaption><span>Cô dâu</span><strong>${b.name}</strong></figcaption></figure>` : ''
        }</div></section>`
      : ''
  }
  <div class="tm-w">${story}</div>
  ${hasFam ? `<section class="tm-fam" data-anim="fadeInUp"><div><h2>Nhà Trai</h2>${par(g)}</div><div><h2>Nhà Gái</h2>${par(b)}</div></section>` : ''}
  <section class="tm-iv">
    <p class="n" data-anim="fadeInLeft">${g.name}</p><span class="a" aria-hidden="true" data-anim="zoomIn">&amp;</span><p class="n" data-anim="fadeInRight">${b.name}</p>
    <p class="k">Thân mời</p>
    <p><span class="gu">${guest}</span></p>
    ${ceremony ? `<div class="tm-sw" role="tablist" aria-label="Xem lễ của nhà gái hoặc nhà trai"><button type="button" role="tab" data-side="gai" aria-selected="true">Nhà gái</button><button type="button" role="tab" data-side="trai" aria-selected="false">Nhà trai</button></div>` : ''}
    <p class="t">Tới dự buổi tiệc thân mật chung vui cùng gia đình chúng tôi</p>
    <span class="tm-orn" aria-hidden="true"><i></i><b></b><i></i></span>
  </section>
  ${ceremony ? `${ev('Lễ Vu Quy', ceremony.time, 'gai', 'Tư gia nhà gái', '', false)}${ev('Lễ Thành Hôn', ceremony.time, 'trai', 'Tư gia nhà trai', '', false)}` : ''}
  ${v.hasDate || v.venue || v.address ? ev('Tiệc Cưới', v.time, 'all', v.venue, v.address, true) : ''}
  ${wide ? `<div class="tm-wide" data-anim="fadeIn">${img(wide, alt)}</div>` : ''}
  ${
    v.schedule.length
      ? `<section class="tm-sc"><h2 class="tm-h2" data-anim="zoomIn">Timeline</h2><ol class="tm-tl">${v.schedule
          .map((s, i) => `<li data-anim="fadeInUp"><i>${TL_ART[i % TL_ART.length]}</i>${s.time ? `<time>${s.time}</time>` : ''}<span>${s.title}</span></li>`)
          .join('')}</ol><div class="tm-dc"><em>Dress code</em><div aria-label="Gợi ý màu trang phục: trắng, be, đỏ rượu"><i style="background:#fff"></i><i style="background:#d9c7b8"></i><i style="background:#8f1d2c"></i></div></div></section>`
      : ''
  }
  ${
    alb.length
      ? `<section class="tm-mo"><div class="tm-w"><h2 class="tm-h2" style="padding-top:0" data-anim="zoomIn">Our moments</h2>${ph(albBig, 'big', 'fadeInUp')}${
          albMid.length ? `<p class="ln">Ngày mình có nhau</p><div class="tm-grid">${albMid.map((x, i) => ph(x, '', i % 2 ? 'fadeInRight' : 'fadeInLeft')).join('')}</div>` : ''
        }${albEnd ? ph(albEnd, 'end', 'fadeInUp') : ''}<p class="cap">Chạm vào ảnh để xem trọn khoảnh khắc</p></div></section>`
      : ''
  }
  <section class="tm-gb"><div class="tm-w"><h2 class="tm-h2" data-anim="zoomIn">Guestbook</h2><p class="tm-sub">Đôi lời yêu thương, lưu lại cùng chúng mình.</p>
    <div class="bx" data-anim="fadeInUp">
      ${gbP ? `<div class="im">${img(gbP, alt)}<p>Hãy là người đầu tiên ký tên!</p></div>` : ''}
      <div class="act"><span class="png" aria-hidden="true"></span><button type="button" class="sg" data-sign>${PEN}Ký tên</button><p class="stp"><span><b>1</b>Ký tên</span><span>·</span><span><b>2</b>Viết lời chúc</span><span>·</span><span><b>3</b>Gửi</span></p></div>
      ${
        v.real
          ? `<div class="ws">${HEART_O}<p>Chưa có lời chúc nào. Hãy là người đầu tiên!</p></div>`
          : `<div class="ws has">${SAMPLE_WISHES.map(([n, d, m]) => `<article class="wi"><time>${d}</time><strong>${n}</strong><p>${m}</p></article>`).join('')}</div>`
      }
    </div>
  </div></section>
  <section class="tm-rs"><div class="tm-w"><h2 class="tm-h2" style="padding-top:0" data-anim="zoomIn">Xác nhận tham dự</h2><p class="tm-sub">Cho chúng mình biết bạn sẽ đến nhé!</p>${rsvp}</div></section>
  ${
    v.gifts.length
      ? `<section class="tm-gf"><div class="tm-w"><h2 class="tm-h2" data-anim="zoomIn">Mừng hạnh phúc</h2><p class="tm-sub">Sự hiện diện của bạn là món quà quý giá nhất đối với chúng tôi</p><div class="tm-gl">${gifts}</div></div></section>`
      : ''
  }
  <footer class="tm-ft">${endP ? img(endP, alt) : ''}<div class="tm-w">
    ${v.iso ? `<h2 data-anim="fadeInRight">Countdown</h2><div class="cd" data-countdown="${v.iso}" role="timer" aria-label="Thời gian đến ngày cưới">${cdCell('d', 'Ngày')}${cdCell('h', 'Giờ')}${cdCell('m', 'Phút')}${cdCell('s', 'Giây')}</div>` : '<h2 data-anim="fadeInRight">Thank you</h2>'}
    <p data-anim="fadeInUp">Cảm ơn bạn đã dành tình cảm cho chúng mình! Sự hiện diện của bạn chính là món quà ý nghĩa nhất, và chúng mình vô cùng trân quý khi được cùng bạn chia sẻ niềm hạnh phúc trong ngày trọng đại này.</p>
  </div></footer>
</div>
<div class="tm-lb" role="dialog" aria-modal="true" aria-label="Xem ảnh" aria-hidden="true"><button type="button" aria-label="Đóng">×</button><img alt="" /></div>
${JS}`;

  return documentHtml({ title: `${g.name} &amp; ${b.name} - Thiệp cưới`, fonts: FONTS, css: CSS, body, theme: THANH_MANH_ID, noCover: true });
}
