import type { WeddingConfig } from '../types';
import { buildView, countdownHtml, documentHtml, HEART_PATH, img, photoQueue, rsvpHtml } from './shared';
import type { InviteView } from './shared';
import { initials, SAMPLE_WISHES } from './motdoiKit';

/**
 * Mẫu Thiên Nhiên 01, dựng lại 1:1 theo mẫu "Thiên nhiên 01" (nature-01) của motdoi.com.vn (đo ở khổ 375px, cao
 * 6115px): giấy ngà #faf9f6, xanh lá rừng #2a4e30, xanh mạ #a0daa0.
 * Bìa: nền xanh rừng thẫm có lá bay, thẻ trắng bo góc: tim trong vòng tròn, tên đôi chữ viết tay, bó hoa nhỏ giữa
 * hai vạch, "Thân mời Quý vị & Gia đình", lời mời khám phá và nút "Bắt đầu khám phá"; bấm thì thẻ phóng nhẹ, bìa mờ.
 * Trang: lá màu nước lớn phủ nền, "Một tình yêu được khắc trên tim", hai khung ảnh vuông nghiêng chú rể / cô dâu;
 * tên đôi, thứ ngày giờ, ảnh lớn và hai ảnh nhỏ; vòng lá hình tim có chữ lồng; hai họ; "Thông Tin Lễ Cưới" có
 * nhẫn và hoa, nút Nhà gái / Nhà trai đổi thẻ lễ; Dress code; lịch tháng trên ảnh tối, ngày cưới trong vòng xanh;
 * đếm ngược bốn ô; xe hoa; Lịch Trình có biểu tượng tròn; Album Ảnh Cưới 2×2 có ô "+N"; Sổ Lưu Bút; Xác Nhận Tham
 * Dự hai thẻ chọn; Hộp Mừng Cưới bay lơ lửng; ảnh cuối "Thank you".
 * Font: Montserrat, Inter giữ đúng bản gốc; Quarzo → Great Vibes.
 * Lá màu nước, bó hoa, vòng tim, nhẫn, xe hoa, ly rượu và hộp quà đều tự vẽ bằng SVG.
 */
export const THIEN_NHIEN_01_ID = 'thien-nhien-01';

const FONTS = 'family=Great+Vibes&family=Montserrat:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500&family=Inter:wght@400;500;600';

const G = '#2a4e30';

const CSS = `
:root{--g:${G};--gd:#142a19;--gl:#a0daa0;--pp:#faf9f6;--sc:'Great Vibes',cursive;--mo:'Montserrat',sans-serif;--it:'Inter',sans-serif}
body{background:#fcfcfc;font-family:var(--mo);color:#000}
.page{max-width:430px;background:var(--pp);box-shadow:0 0 40px rgba(42,78,48,.12)}
.n1-art{position:absolute;pointer-events:none}
.n1-art svg{display:block;width:100%;height:100%;overflow:visible}
.n1-sc{font-family:var(--sc);font-weight:400;color:var(--g)}
.n1-h{font-family:var(--sc);font-weight:400;font-size:24px;line-height:30px;letter-spacing:.06em;color:var(--g);text-align:center}
/* Bìa */
.n1-cv{position:fixed;inset:0;z-index:70;display:grid;place-items:center;overflow:hidden;background:var(--gd);transition:opacity .9s ease .5s,visibility 0s linear 1.4s}
.is-open .n1-cv{opacity:0;visibility:hidden;pointer-events:none}
.n1-cv .lv{position:absolute;inset:0;pointer-events:none}
.n1-cv .lf{position:absolute;top:-60px;width:26px;height:40px;opacity:0;animation:n1Leaf linear infinite}
.n1-cv .lf svg{display:block;width:100%;height:100%}
@keyframes n1Leaf{0%{transform:translate(0,0) rotate(0);opacity:0}12%{opacity:.5}100%{transform:translate(var(--sw),900px) rotate(var(--rt));opacity:0}}
.n1-cv .cd{position:relative;z-index:1;width:335px;max-width:calc(100vw - 40px);padding:44px 28px 37px;border-radius:16px;background:#fff;box-shadow:0 12px 60px rgba(0,0,0,.42);text-align:center;transition:transform .9s cubic-bezier(.5,.1,.3,1),opacity .7s ease .2s}
.is-open .n1-cv .cd{transform:scale(1.08) translateY(-20px);opacity:0}
.n1-cv .hc{display:grid;place-items:center;width:56px;height:56px;margin:0 auto;border-radius:50%;background:var(--g)}
.n1-cv .hc svg{width:22px;height:22px}
.n1-cv h2{font-size:34px;line-height:33px;margin-top:20px}
.n1-cv h2+p{font-size:19.2px;line-height:29px;color:rgba(42,78,48,.6)}
.n1-cv h2.b{margin-top:4px}
.n1-cv .bq{position:relative;height:64px;margin-top:16px}
.n1-cv .bq::before,.n1-cv .bq::after{content:"";position:absolute;top:31px;width:96px;height:1px;background:rgba(42,78,48,.16)}
.n1-cv .bq::before{left:0}
.n1-cv .bq::after{right:0}
.n1-cv .bq span{display:block;width:64px;height:64px;margin:0 auto;opacity:.75}
.n1-cv .bq svg{display:block;width:100%;height:100%}
.n1-cv .k{margin-top:16px;font-size:13px;font-weight:500;line-height:19.5px;letter-spacing:3.38px;text-transform:uppercase;color:rgba(42,78,48,.88)}
.n1-cv .gu{margin-top:5px;font-size:19.2px;line-height:26.4px;color:var(--g)}
.n1-cv .tx{margin-top:21px;padding:0 14px;font-size:15px;line-height:25.5px;color:rgba(42,78,48,.9)}
.n1-cv button{display:block;width:100%;height:48px;margin-top:23px;border:0;border-radius:999px;background:var(--g);color:#fff;font:600 13.44px/20.16px var(--mo);letter-spacing:1.0752px;cursor:pointer;box-shadow:0 6px 18px rgba(42,78,48,.28)}
.n1-cv button:focus-visible{outline:2px solid var(--gl);outline-offset:3px}
/* Mở đầu */
.n1-hero{position:relative;height:681px}
.n1-hero .in{position:relative;width:375px;height:100%;margin:0 auto}
.n1-hero .kk{position:absolute;left:25px;top:80px;width:325px;font-size:11.25px;font-weight:600;line-height:16.875px;letter-spacing:4.275px;text-transform:uppercase;color:var(--g);text-align:center}
.n1-hero .fr{position:absolute;width:211px;height:211px;padding:6px;background:#fff;box-shadow:0 6px 18px rgba(0,0,0,.16)}
.n1-hero .fr img{width:100%;height:100%;object-fit:cover;display:block;background:#dfe6da}
.n1-hero .lb{position:absolute;width:100px}
.n1-hero .lb p{font-size:12.375px;font-weight:500;font-style:italic;line-height:18.56px;color:rgba(42,78,48,.9)}
.n1-hero .lb h2{font-size:17.5px;line-height:20px;margin-top:3px}
.n1-hero .lb.r{text-align:right}
/* Tên đôi */
.n1-nm{position:relative;padding:40px 17px 32px;text-align:center}
.n1-nm h1{font-size:29px;line-height:26px;font-weight:400}
.n1-nm .am{font-size:22.4px;line-height:33.6px;letter-spacing:3.136px;color:rgba(42,78,48,.6);margin:4px 0 4px}
.n1-nm .dt{margin-top:16px;font-size:12.8px;font-weight:500;line-height:19.2px;letter-spacing:.64px;color:rgba(0,0,0,.82)}
.n1-nm .dt span{color:rgba(42,78,48,.9)}
.n1-nm .bg{display:block;width:100%;aspect-ratio:341/426;margin-top:21px;border-radius:12px;object-fit:cover;background:#dfe6da}
.n1-nm .two{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}
.n1-nm .two img{width:100%;aspect-ratio:167/222;border-radius:12px;object-fit:cover;background:#dfe6da}
/* Hai họ */
.n1-fa{position:relative;height:350px;text-align:center}
.n1-fa .hw{position:absolute;left:50%;top:44px;width:154px;height:150px;margin-left:-77px}
.n1-fa .hw svg{display:block;width:100%;height:100%;opacity:.85;overflow:visible}
.n1-fa .mn{position:absolute;left:50%;top:44px;width:154px;height:150px;margin-left:-77px;pointer-events:none}
.n1-fa .mn b,.n1-fa .mn i{position:absolute;font-family:var(--sc);font-weight:400;font-style:normal;font-size:30px;line-height:30px;color:var(--g)}
.n1-fa .mn b{left:58px;top:44px}
.n1-fa .mn i{left:70px;top:60px}
.n1-fa .cols{position:absolute;left:0;right:0;top:246px;display:grid;grid-template-columns:1fr 24px 1fr;padding:0 13px}
.n1-fa h3{font-size:11.25px;font-weight:600;line-height:16.875px;letter-spacing:1.575px;text-transform:uppercase;color:var(--g);margin-bottom:12px}
.n1-fa .cols p{font-size:11.92px;line-height:19.37px;color:rgba(0,0,0,.88);margin-top:5px}
.n1-fa .dv{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px}
.n1-fa .dv::before,.n1-fa .dv::after{content:"";width:1px;height:18px;background:rgba(42,78,48,.3)}
.n1-fa .dv svg{width:11px;height:11px;opacity:.65}
/* Thông tin lễ cưới */
.n1-ev{position:relative;padding:16px 17px 40px;text-align:center;overflow:hidden}
.n1-ev .rg{display:block;width:56px;height:56px;margin:0 auto;opacity:.7}
.n1-ev .rg svg{display:block;width:100%;height:100%}
.n1-ev .n1-h{margin-top:12px}
.n1-sw{display:flex;justify-content:center;gap:8px;margin-top:20px}
.n1-sw button{height:34px;padding:0 20px;border-radius:999px;border:1px solid rgba(42,78,48,.15);background:#fff;font:600 13px/19.5px var(--mo);color:rgba(42,78,48,.85);cursor:pointer;transition:background .25s,color .25s}
.n1-sw button[aria-selected=true]{background:var(--g);border-color:var(--g);color:#fff}
.n1-ev .iv{margin:16px auto 0;max-width:210px;font-size:14px;line-height:22.75px;color:rgba(42,78,48,.85)}
.n1-ev .cdx{position:relative;z-index:1;margin-top:18px;padding:21px 17px 24px;border-radius:14px;border:1px solid rgba(42,78,48,.15);background:rgba(255,255,255,.7)}
.n1-e[hidden]{display:none}
.n1-e+.n1-e{margin-top:43px}
.n1-e h3{font-size:14px;font-weight:700;line-height:20px;letter-spacing:1.96px;text-transform:uppercase;color:var(--g)}
.n1-e .tm{display:flex;align-items:center;justify-content:center;gap:12px;margin-top:12px;font-size:13.5px;font-weight:600;line-height:20.25px;letter-spacing:2.16px;text-transform:uppercase;color:rgba(0,0,0,.75)}
.n1-e .tm::before,.n1-e .tm::after{content:"";width:33px;height:1px;background:rgba(42,78,48,.3)}
.n1-e .tm b{color:var(--g)}
.n1-e .dd{margin-top:8px;font-size:20px;font-weight:600;line-height:24px;letter-spacing:1.2px;color:rgba(0,0,0,.85)}
.n1-e .dd b{font-weight:700;color:var(--g)}
.n1-e .dd i{font-style:normal;font-weight:500;color:rgba(0,0,0,.3);margin:0 4px}
.n1-e .lu{margin-top:6px;font-size:14px;font-style:italic;line-height:21px;color:rgba(0,0,0,.78)}
.n1-e .ad{margin-top:12px;font-size:14px;line-height:19.25px;color:rgba(0,0,0,.85)}
.n1-e a{display:inline-flex;align-items:center;gap:6px;margin-top:8px;font:600 14px/20px var(--it);color:var(--g);text-decoration:none}
.n1-e a svg{width:14px;height:14px}
.n1-dc{position:relative;z-index:1;margin-top:20px;padding:21px 17px 24px;border-radius:14px;border:1px solid rgba(42,78,48,.15);background:rgba(255,253,248,.9)}
.n1-dc .or{display:flex;align-items:center;justify-content:center;gap:10px;height:16px;font:16px/16px var(--it);color:var(--g)}
.n1-dc .or::before,.n1-dc .or::after{content:"";width:46px;height:1px;background:rgba(42,78,48,.25)}
.n1-dc .t{font-family:var(--sc);font-size:23px;line-height:28px;color:var(--g);margin-top:4px}
.n1-dc .s{font-size:12px;font-weight:500;line-height:16px;letter-spacing:1.2px;text-transform:uppercase;color:rgba(42,78,48,.8);margin-top:4px}
.n1-dc .sw{display:flex;justify-content:center;gap:10px;margin-top:16px}
.n1-dc .sw i{width:36px;height:36px;border-radius:50%;border:1px solid rgba(235,244,224,.55);box-shadow:0 3px 8px rgba(42,78,48,.12)}
.n1-dc .sw i:first-child{border-color:rgba(42,78,48,.32)}
/* Lịch, đếm ngược, lịch trình */
.n1-cl{position:relative;padding:32px 21px 32px;text-align:center}
.n1-mc{position:relative;height:326px;border-radius:16px;overflow:hidden;background:var(--g);color:#fff;text-align:center}
.n1-mc>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.n1-mc::before{content:"";position:absolute;inset:0;z-index:1;background:rgba(0,0,0,.52)}
.n1-mc .ct{position:relative;z-index:2;padding:0 1px}
.n1-mc .hd{display:flex;justify-content:space-between;align-items:center;height:48px;padding:0 17px;border-bottom:1px solid rgba(255,255,255,.18)}
.n1-mc .hd span{font-family:var(--sc);font-size:21px;line-height:24px}
.n1-mc .hd b{font-size:16px;font-weight:700;line-height:24px;letter-spacing:.8px;color:var(--gl)}
.n1-mc .gr{display:grid;grid-template-columns:repeat(7,1fr)}
.n1-mc .wk{height:34px;border-bottom:1px solid rgba(255,255,255,.18)}
.n1-mc .wk span{display:grid;place-items:center;font-size:12px;font-weight:600;letter-spacing:.6px;color:rgba(255,255,255,.92)}
.n1-mc .wk span:nth-child(n+6){color:var(--gl)}
.n1-mc .dy{padding-top:7px}
.n1-mc .dy span{position:relative;display:grid;place-items:center;height:45.5px;font-size:13px;line-height:19.5px}
.n1-mc .dy span.we{color:var(--gl)}
.n1-mc .dy .is-day i{position:absolute;left:50%;top:50%;width:33px;height:33px;margin:-16.5px 0 0 -16.5px;border-radius:50%;border:1px solid var(--gl);background:rgba(160,218,160,.275);box-shadow:0 0 5px 2.5px rgba(160,218,160,.31)}
.n1-mc .dy .is-day i::before{content:"";position:absolute;inset:-5px;border-radius:50%;border:1px dashed rgba(160,218,160,.6);animation:zSpin 12s linear infinite}
.n1-mc .dy .is-day b{position:relative;display:flex;flex-direction:column;align-items:center;font-size:12px;font-weight:700;line-height:12px;color:var(--gl)}
.n1-mc .dy .is-day b svg{width:8px;height:8px;margin-top:1px}
.n1-cl .cap{margin-top:24px;font-size:13px;font-style:italic;line-height:19.5px;color:rgba(0,0,0,.72)}
.n1-cd{display:flex;justify-content:center;gap:10px;margin-top:15px}
.n1-cd-cell{width:56px;text-align:center}
.n1-cd-cell b{display:grid;place-items:center;height:56px;border-radius:12px;border:1px solid rgba(42,78,48,.28);background:rgba(42,78,48,.1);font-size:20.8px;font-weight:700;line-height:20.8px}
.n1-cd-cell span{display:block;margin-top:4px;font-size:11px;font-weight:600;line-height:16.5px;letter-spacing:1.1px;text-transform:uppercase;color:rgba(0,0,0,.72)}
.n1-cl .car{display:block;width:120px;height:120px;margin:25px auto 0;opacity:.82}
.n1-cl .car svg{display:block;width:100%;height:100%}
.n1-sc2{margin-top:24px;padding:33px 21px 34px;border-radius:16px;border:1px solid rgba(42,78,48,.18);background:rgba(240,249,240,.5)}
.n1-sc2 .n1-h{font-size:31px;line-height:34px;letter-spacing:.1em}
.n1-sc2 ol{list-style:none;margin-top:33px}
.n1-sc2 li{display:grid;grid-template-columns:56px 36px 1fr;column-gap:14px;align-items:center;height:36px;text-align:left}
.n1-sc2 time{text-align:right;font-size:14px;font-weight:600;line-height:20px;color:var(--g)}
.n1-sc2 li i{position:relative;display:grid;place-items:center;width:36px;height:36px;border-radius:50%;background:rgba(240,249,240,.6)}
.n1-sc2 li i::before{content:"";position:absolute;left:6px;top:6px;width:24px;height:24px;border-radius:50%;border:1px solid rgba(42,78,48,.28);background:rgba(42,78,48,.1);box-sizing:border-box}
.n1-sc2 li i svg{position:relative;width:12px;height:12px;color:var(--g)}
.n1-sc2 li span{font-size:14px;line-height:19.25px;color:rgba(0,0,0,.88)}
/* Album */
.n1-al{position:relative;padding:32px 17px 30px;text-align:center}
.n1-al .sub{margin-top:5px;font-size:11.52px;line-height:17px;letter-spacing:2.304px;text-transform:uppercase;color:rgba(42,78,48,.88)}
.n1-ag{position:relative;z-index:1;display:grid;grid-template-columns:1fr 1fr;gap:7px 8px;margin-top:24px}
.n1-ag>span{position:relative;aspect-ratio:1;border-radius:12px;overflow:hidden;background:#dfe6da}
.n1-ag>span[hidden]{display:none}
.n1-ag img{width:100%;height:100%;object-fit:cover;display:block}
.n1-ag button{position:absolute;inset:0;border:0;background:rgba(0,0,0,.46);color:#fff;font:700 22.5px/33.75px var(--mo);cursor:pointer}
.n1-ag.all button{display:none}
/* Sổ lưu bút */
.n1-gb{padding:32px 21px 32px;text-align:center}
.n1-gb .sub{margin-top:6px;font-size:13px;font-style:italic;line-height:19.5px;color:rgba(0,0,0,.7)}
.n1-gb .bx{margin-top:23px;background:rgba(255,255,255,.6)}
.n1-gb .ph{position:relative;height:500px;overflow:hidden;background:#dfe6da}
.n1-gb .ph img{width:100%;height:100%;object-fit:cover;display:block}
.n1-gb .ph::after{content:"";position:absolute;inset:0;background:rgba(0,0,0,.2)}
.n1-gb .ph p{position:absolute;left:50%;top:232px;z-index:1;transform:translateX(-50%);white-space:nowrap;padding:8px 16px;border-radius:999px;background:rgba(0,0,0,.3);font:500 14px/20px var(--it);color:rgba(255,255,255,.75)}
.n1-gb .ac{position:relative;padding:28px 12px 22px;border-bottom:1px solid rgba(42,78,48,.1)}
.n1-gb .bt{position:relative;display:inline-flex;align-items:center;justify-content:center;gap:8px;height:40px;padding:0 26px;border:0;border-radius:999px;background:#2b5030;color:#fff;font:500 14px/20px var(--mo);cursor:pointer;animation:n1Wig 4s linear infinite}
.n1-gb .bt::before{content:"";position:absolute;inset:0;z-index:-1;border-radius:inherit;background:rgba(43,80,48,.2);animation:n1Ping 1.6s cubic-bezier(0,0,.2,1) infinite}
.n1-gb .bt svg{width:16px;height:16px}
@keyframes n1Ping{75%,100%{opacity:0;transform:scale(1.5,1.9)}}
@keyframes n1Wig{0%,82%,100%{transform:rotate(0)}84%{transform:rotate(-3deg)}87%{transform:rotate(3deg)}90%{transform:rotate(-2deg)}93%{transform:rotate(1.5deg)}96%{transform:rotate(-.5deg)}}
.n1-gb .st{display:flex;justify-content:center;align-items:center;gap:6px;margin-top:14px;font:400 12px/16px var(--it);color:rgba(147,113,108,.7);white-space:nowrap}
.n1-gb .st b{display:inline-grid;place-items:center;width:16px;height:16px;margin-right:4px;border-radius:50%;background:rgba(42,78,48,.12);font-size:10px;font-weight:600;color:#2b5030}
.n1-gb .em{padding:56px 16px 56px;font:400 14px/20px var(--it);color:rgba(59,45,43,.65)}
.n1-gb .em svg{display:block;width:32px;height:32px;margin:0 auto 12px;color:rgba(42,78,48,.45)}
.n1-gb .wl{padding:8px 16px 24px;text-align:left}
.n1-gb .wi{padding:14px 0 12px;border-bottom:1px solid rgba(42,78,48,.12)}
.n1-gb .wi:last-child{border-bottom:0}
.n1-gb .wi header{display:flex;justify-content:space-between;align-items:baseline;gap:8px}
.n1-gb .wi strong{font-size:13px;font-weight:600;color:var(--g)}
.n1-gb .wi time{font:400 11px var(--it);color:rgba(0,0,0,.45)}
.n1-gb .wi p{margin-top:6px;font-size:13px;line-height:20px;color:rgba(0,0,0,.78)}
/* Xác nhận tham dự */
.n1-rs{padding:32px 33px 34px;text-align:center}
.n1-rs .rsvp{gap:12px;margin-top:28px}
.n1-rs .rsvp h3{display:none}
.n1-rs:not(.on) .rsvp>:not(.att){display:none}
.n1-rs .rsvp .att{order:-1;display:grid;grid-template-columns:1fr 1fr;gap:12px}
.n1-rs .rsvp .att label.opt{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;height:97px;padding:0 8px;border-radius:12px;border:1px solid rgba(0,0,0,.1);background:rgba(255,255,255,.7);font-size:12px;font-weight:600;line-height:16.5px;letter-spacing:.3px;color:rgba(0,0,0,.75);text-align:center;cursor:pointer;transition:border-color .25s,background .25s,box-shadow .25s}
.n1-rs .rsvp .att label.opt:first-of-type{border-color:rgba(42,78,48,.28)}
.n1-rs .rsvp .att label.opt b{font-weight:700;letter-spacing:0;color:rgba(0,0,0,.85)}
.n1-rs .rsvp .att label.opt input{position:absolute;opacity:0;pointer-events:none}
.n1-rs .rsvp .att label.opt i{width:12px;height:12px;border-radius:50%;border:1px solid rgba(0,0,0,.3);background:#fff}
.n1-rs .rsvp .att label.opt:has(input:checked){border-color:var(--g);background:rgba(240,249,240,.9);box-shadow:0 4px 14px rgba(42,78,48,.12)}
.n1-rs .rsvp .att label.opt:has(input:checked) i{border:4px solid var(--g)}
.n1-rs .rsvp .att label.opt:has(input:focus-visible){outline:2px solid var(--g);outline-offset:2px}
.n1-rs .rsvp label,.n1-rs .rsvp legend{font-size:12px;font-weight:600;letter-spacing:.3px;color:rgba(42,78,48,.9);text-align:left}
.n1-rs .rsvp fieldset:not(.att){display:grid;grid-template-columns:1fr 1fr;gap:8px}
.n1-rs .rsvp fieldset:not(.att) legend{grid-column:1/-1}
.n1-rs .rsvp fieldset:not(.att) .opt{justify-content:center;height:36px;border-radius:999px;border:1px solid rgba(42,78,48,.2);background:#fff;font-weight:500;color:rgba(0,0,0,.75);cursor:pointer}
.n1-rs .rsvp fieldset:not(.att) .opt input{position:absolute;opacity:0;pointer-events:none}
.n1-rs .rsvp fieldset:not(.att) .opt:has(input:checked){background:var(--g);border-color:var(--g);color:#fff}
.n1-rs .rsvp input[type=text],.n1-rs .rsvp select,.n1-rs .rsvp textarea{border-radius:12px;border:1px solid rgba(42,78,48,.2);background:rgba(255,255,255,.85);font:400 14px var(--mo);color:#000}
.n1-rs .rsvp textarea{resize:none}
.n1-rs .rsvp [data-guests][hidden]{display:none}
.n1-rs .rsvp button[type=submit]{height:46px;border-radius:999px;background:var(--g);color:#fff;font:600 13.44px var(--mo);letter-spacing:1px}
.n1-rs .rsvp-status{color:var(--g)}
/* Hộp mừng cưới */
.n1-gf{padding:32px 21px 32px;text-align:center}
.n1-gf .bxw{position:relative;width:161px;height:193px;margin:6px auto 0}
.n1-gf .gl{position:absolute;inset:0;border-radius:50%;background:radial-gradient(rgba(42,78,48,.12) 0%,rgba(0,0,0,0) 68%);animation:n1Glow 3.5s ease-in-out infinite}
.n1-gf .box{position:absolute;left:24px;top:24px;width:113px;height:113px;padding:0;border:0;background:none;cursor:pointer;animation:n1Float 4s ease-in-out infinite;filter:drop-shadow(0 4px 3px rgba(0,0,0,.07)) drop-shadow(0 2px 2px rgba(0,0,0,.06))}
.n1-gf .box svg{display:block;width:100%;height:100%}
.n1-gf .gs{position:absolute;left:110px;top:104px;width:37px;height:37px;opacity:.55}
.n1-gf .gs svg{display:block;width:100%;height:100%}
.n1-gf .lb{position:absolute;left:0;right:0;top:148px;font-size:12px;font-weight:600;line-height:18px;letter-spacing:2.4px;text-transform:uppercase;color:var(--g)}
@keyframes n1Float{0%,100%{transform:translateY(0) rotate(-2deg)}50%{transform:translateY(-8px) rotate(2deg)}}
@keyframes n1Glow{0%,100%{opacity:0;transform:scale(.9)}50%{opacity:1;transform:scale(1.08)}}
.n1-gf .tx{margin:-5px 8px 0;font-size:14px;line-height:23.1px;color:rgba(0,0,0,.75)}
.n1-gf .gift-list{margin-top:18px}
.n1-bk{display:flex;gap:12px;align-items:center;margin-top:12px;padding:12px;border-radius:14px;border:1px solid rgba(42,78,48,.15);background:rgba(255,255,255,.8);text-align:left}
.n1-bk .qr{flex:none;display:grid;place-items:center;width:112px;height:112px;border-radius:8px;background:#fff;border:1px solid rgba(42,78,48,.15);overflow:hidden}
.n1-bk .qr img{width:100%;height:100%;object-fit:contain}
.n1-bk .qr b{padding:6px;font-size:12px;word-break:break-all;text-align:center;color:var(--g)}
.n1-bk .if{flex:1;min-width:0;font-size:12.5px;line-height:19px;color:rgba(0,0,0,.8)}
.n1-bk .if strong{display:block;font-size:11px;font-weight:600;letter-spacing:1.4px;text-transform:uppercase;color:var(--g)}
.n1-bk .if em{display:block;margin-top:4px;font-style:normal;font-weight:600;color:#000;word-break:break-word}
.n1-bk .if button{margin-top:8px;height:30px;padding:0 14px;border-radius:999px;border:1px solid var(--g);background:none;font:600 11px var(--mo);color:var(--g);cursor:pointer}
/* Cảm ơn */
.n1-ft{position:relative;height:249px;overflow:hidden;background:var(--g);color:#fff;text-align:center}
.n1-ft>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.n1-ft::before{content:"";position:absolute;left:0;right:0;bottom:0;top:25px;z-index:1;background:linear-gradient(to top,rgba(0,0,0,.52) 0%,rgba(0,0,0,0) 100%)}
.n1-ft div{position:absolute;left:25px;right:25px;top:100px;z-index:2}
.n1-ft h2{font-family:var(--sc);font-weight:400;font-size:38px;line-height:44px;letter-spacing:1.3px;color:rgba(255,255,255,.95);filter:drop-shadow(0 10px 8px rgba(0,0,0,.04)) drop-shadow(0 4px 3px rgba(0,0,0,.1))}
.n1-ft p{margin-top:4px;font-size:14px;font-style:italic;line-height:20px;color:rgba(255,255,255,.95);filter:drop-shadow(0 1px 2px rgba(0,0,0,.1))}
@media (prefers-reduced-motion:reduce){.n1-cv .lv{position:absolute;inset:0;pointer-events:none}
.n1-cv .lf{display:none}}
`;

const svg = (vb: string, inner: string, defs = '') => `<svg viewBox="${vb}" aria-hidden="true" focusable="false">${defs ? `<defs>${defs}</defs>` : ''}${inner}</svg>`;

/** Lá màu nước: hai nửa phiến lá đậm nhạt, gân giữa sáng; đi từ gốc (x1,y1) tới ngọn (x2,y2), nửa bề rộng w. */
function leaf(x1: number, y1: number, x2: number, y2: number, w: number, op = 1, grad = 'n1g'): string {
  const L = Math.hypot(x2 - x1, y2 - y1);
  const a = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
  const f = (n: number) => n.toFixed(1);
  return `<g transform="translate(${f(x1)} ${f(y1)}) rotate(${f(a)})" opacity="${op}"><path d="M0 0C${f(L * 0.25)} ${f(-w * 1.05)} ${f(L * 0.68)} ${f(-w * 0.9)} ${f(L)} 0Q${f(L * 0.5)} ${f(-w * 0.08)} 0 0Z" fill="url(#${grad}a)"/><path d="M0 0C${f(L * 0.25)} ${f(w * 1.05)} ${f(L * 0.68)} ${f(w * 0.9)} ${f(L)} 0Q${f(L * 0.5)} ${f(-w * 0.08)} 0 0Z" fill="url(#${grad}b)"/><path d="M${f(L * 0.04)} 0Q${f(L * 0.5)} ${f(-w * 0.08)} ${f(L * 0.96)} 0" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="${f(Math.max(0.6, w * 0.05))}"/></g>`;
}
/** Hai dải màu cho lá: nửa trên đậm, nửa dưới nhạt, nhạt dần ở ngọn như màu nước loang. */
const leafGrad = (id: string, dark: string, light: string) =>
  `<linearGradient id="${id}a" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="${dark}" stop-opacity=".95"/><stop offset=".7" stop-color="${dark}" stop-opacity=".75"/><stop offset="1" stop-color="${light}" stop-opacity=".55"/></linearGradient><linearGradient id="${id}b" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="${light}" stop-opacity=".9"/><stop offset="1" stop-color="${light}" stop-opacity=".5"/></linearGradient>`;
const stem = (d: string, c = '#a9bea3', w = 1.6) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;

/** Nền lá màu nước của phần mở đầu (thay cho hai tấm lá cây lớn của bản gốc). */
const HERO_LEAVES = svg(
  '0 0 375 820',
  stem('M20 96C26 128 30 150 40 172', '#b7c9b1', 1.8) +
    leaf(38, 170, 164, 146, 24) +
    leaf(28, 190, 14, 310, 10, 0.55) +
    leaf(236, 296, 308, 288, 15) +
    leaf(240, 334, 304, 388, 17) +
    leaf(100, 392, 156, 452, 16, 0.85) +
    leaf(80, 536, 140, 552, 11, 0.6) +
    leaf(370, 398, 352, 456, 11, 0.7) +
    stem('M375 630C330 632 262 646 216 660', '#b7c9b1', 1.6) +
    leaf(220, 650, -6, 712, 46) +
    leaf(230, 640, 258, 804, 30) +
    leaf(212, 668, 80, 796, 28, 0.9) +
    leaf(288, 632, 334, 702, 16, 0.85) +
    leaf(276, 640, 346, 612, 11, 0.7) +
    leaf(214, 662, 140, 610, 12, 0.6),
  leafGrad('n1g', '#a3bd9b', '#d3e1cc'),
);

/** Hoa trắng năm cánh nhỏ. */
const blossom = (x: number, y: number, r: number, c = '#fff', core = '#e6d7a6') =>
  `<g transform="translate(${x} ${y})">${Array.from({ length: 5 }, (_, i) => `<ellipse rx="${(r * 0.55).toFixed(1)}" ry="${r.toFixed(1)}" transform="rotate(${i * 72}) translate(0 ${(-r * 0.8).toFixed(1)})" fill="${c}" stroke="#d9dccd" stroke-width=".4"/>`).join('')}<circle r="${(r * 0.38).toFixed(1)}" fill="${core}"/></g>`;
/** Lá bạch đàn tròn nhỏ. */
const dot = (x: number, y: number, r: number, c: string) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${(r * 0.8).toFixed(1)}" fill="${c}"/>`;

/** Bó hoa nhỏ buộc nơ: hoa trắng, bạch đàn, nhánh lá, cuống bó chéo. */
const bouquet = (id: string) =>
  svg(
    '0 0 64 64',
    stem('M32 40L27 61M32 40L33 62M32 40L38 60', '#9aa88a', 1) +
      leaf(30, 34, 10, 22, 4.5, 0.9, id) +
      leaf(34, 34, 56, 22, 4.5, 0.9, id) +
      leaf(30, 30, 16, 8, 3.5, 0.8, id) +
      leaf(34, 30, 48, 8, 3.5, 0.8, id) +
      dot(14, 30, 3, '#b9cbb6') + dot(50, 30, 3, '#b9cbb6') + dot(22, 14, 2.6, '#c7d6c3') + dot(42, 14, 2.6, '#c7d6c3') + dot(32, 10, 2.6, '#aebfa9') +
      blossom(26, 24, 4.5) + blossom(37, 22, 5) + blossom(31, 32, 4.6) + blossom(20, 34, 3.4) + blossom(44, 32, 3.6) + blossom(32, 15, 3.4) +
      `<path d="M28 44C24 46 22 50 24 51C26 49 28 47 31 45M36 44C40 46 42 50 40 51C38 49 36 47 33 45" fill="#efe2c8" stroke="#d8c39b" stroke-width=".6"/><path d="M29 43H35V46H29Z" fill="#e4d2ae"/>`,
    leafGrad(id, '#8fae8d', '#c9d9c4'),
  );

/** Vòng lá hình trái tim, điểm hoa hồng phấn và trắng. */
function heartWreath(): string {
  const pt = (t: number) => {
    const x = 16 * Math.sin(t) ** 3;
    const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
    return [77 + x * 4.1, 70 + y * 4.1];
  };
  const parts: string[] = [];
  const N = 64;
  for (let i = 0; i < N; i++) {
    const t = (i / N) * Math.PI * 2;
    const [x, y] = pt(t);
    const [x2, y2] = pt(t + 0.05);
    const a = Math.atan2(y2 - y, x2 - x);
    const side = i % 2 ? 1 : -1;
    const len = 13 + (i % 3) * 2.6;
    const tx = x + Math.cos(a + side * 0.9) * len;
    const ty = y + Math.sin(a + side * 0.9) * len;
    parts.push(i % 4 === 1 ? dot(Number(((x + tx) / 2).toFixed(1)), Number(((y + ty) / 2).toFixed(1)), 3.4, i % 8 === 1 ? '#a9c2b6' : '#9fb7a3') : leaf(x, y, tx, ty, 4.6, 0.95, i % 3 ? 'n1w' : 'n1v'));
  }
  const fl = [0.35, 1.05, 2.2, 3.15, 4.1, 5.25, 5.95].map((t, i) => {
    const [x, y] = pt(t);
    return i % 2 ? blossom(Number(x.toFixed(1)), Number(y.toFixed(1)), 4.2, '#f3d9dc', '#d99aa5') : blossom(Number(x.toFixed(1)), Number(y.toFixed(1)), 3.8);
  });
  const line: string[] = [];
  for (let i = 0; i <= 60; i++) {
    const [x, y] = pt((i / 60) * Math.PI * 2);
    line.push(`${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return svg('0 0 154 150', `<path d="${line.join('')}" fill="none" stroke="#9db195" stroke-width="1"/>${parts.join('')}${fl.join('')}`, leafGrad('n1v', '#8fae96', '#cfe0d2') + leafGrad('n1w', '#a7bfa0', '#dbe7d5'));
}

/** Hai nhẫn cưới vàng lồng nhau bên đoá hồng phấn. */
const RINGS = svg(
  '0 0 56 56',
  `${leaf(18, 30, 4, 18, 4, 0.9, 'n1r')}${leaf(20, 34, 8, 44, 3.6, 0.9, 'n1r')}${leaf(22, 24, 24, 8, 3.4, 0.8, 'n1r')}
<g transform="translate(19 27)"><circle r="10" fill="#f1cfd2"/><circle r="7.4" fill="#e9b7bd"/><path d="M-5 -2C-3 -6 3 -6 5 -2M-6 2C-3 6 3 7 6 2M-2.6 -.4C-1 -2.4 1.6 -2 2.2 0" fill="none" stroke="#d4949d" stroke-width=".9" stroke-linecap="round"/><circle r="2" fill="#dba1a9"/></g>
${blossom(10, 38, 3.2)}${blossom(30, 14, 2.6)}
<g fill="none" stroke-width="3.2"><ellipse cx="34" cy="32" rx="9.6" ry="9" stroke="url(#n1au)"/><ellipse cx="43" cy="34" rx="9.6" ry="9" stroke="url(#n1au)"/></g>
<g fill="none" stroke="#fff4d2" stroke-opacity=".7" stroke-width=".8"><path d="M27 27C29 24 33 23 36 24"/><path d="M37 28C39 26 42 25 45 26"/></g>`,
  leafGrad('n1r', '#8fae8d', '#c9d9c4') + `<linearGradient id="n1au" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f3d88d"/><stop offset=".5" stop-color="#c99a3e"/><stop offset="1" stop-color="#e8c56f"/></linearGradient>`,
);

/** Cụm lá hoa mờ làm nền thẻ Dress code. */
const CLUSTER = svg(
  '0 0 120 120',
  `${stem('M20 110C40 80 70 50 110 20', '#b9cbb3', 1.2)}${leaf(40, 84, 20, 60, 7, 0.9, 'n1c')}${leaf(52, 70, 76, 82, 7, 0.9, 'n1c')}${leaf(66, 56, 52, 32, 6, 0.9, 'n1c')}${leaf(80, 44, 102, 54, 6, 0.9, 'n1c')}${leaf(94, 32, 86, 12, 5, 0.9, 'n1c')}${blossom(30, 96, 5)}${blossom(62, 62, 5.5, '#f3dfe1', '#d9a2aa')}${blossom(98, 30, 4.5)}${dot(46, 52, 4, '#c8d6c3')}${dot(86, 70, 3.6, '#c8d6c3')}`,
  leafGrad('n1c', '#a7bfa0', '#dbe7d5'),
);

/** Xe hoa cổ màu trắng nhìn từ phía sau, mui kết hoa, biển "Just Married". */
const CAR = svg(
  '0 0 120 120',
  `<ellipse cx="60" cy="96" rx="44" ry="4" fill="#000" opacity=".1"/>
<rect x="22" y="80" width="14" height="16" rx="4" fill="#3c3f3c"/><rect x="84" y="80" width="14" height="16" rx="4" fill="#3c3f3c"/>
<path d="M30 54C32 40 40 33 60 33S88 40 90 54Z" fill="#f4f3ee" stroke="#b9bab2" stroke-width="1"/>
<path d="M37 53C39 43 45 38 60 38S81 43 83 53Z" fill="#c9d6d8" stroke="#a5b1b2" stroke-width=".8"/>
<path d="M40 52C42 45 47 41 60 41" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="1.2"/>
<path d="M18 62C18 56 24 53 30 53H90C96 53 102 56 102 62V82C102 86 99 88 95 88H25C21 88 18 86 18 82Z" fill="#fbfaf6" stroke="#b9bab2" stroke-width="1"/>
<path d="M20 70H100" stroke="#d9d9d2" stroke-width="1"/>
<circle cx="27" cy="64" r="4" fill="#e7b0a9" stroke="#b9bab2" stroke-width=".6"/><circle cx="93" cy="64" r="4" fill="#e7b0a9" stroke="#b9bab2" stroke-width=".6"/>
<rect x="44" y="72" width="32" height="10" rx="1.5" fill="#fff" stroke="#8f9a8a" stroke-width=".8"/>
<text x="60" y="79.4" text-anchor="middle" font-family="Great Vibes,cursive" font-size="7.4" fill="#2a4e30">Just Married</text>
<rect x="16" y="84" width="88" height="5" rx="2.5" fill="#c9c9c1"/>
<path d="M46 60C49 56 53 58 54 61M66 61C67 58 71 56 74 60" fill="none" stroke="#c98a94" stroke-width="1"/><path d="M54 61C57 58 63 58 66 61" fill="none" stroke="#c98a94" stroke-width="1"/>
${leaf(44, 33, 30, 28, 3.4, 0.95, 'n1k')}${leaf(76, 33, 90, 28, 3.4, 0.95, 'n1k')}${leaf(52, 30, 44, 20, 3, 0.9, 'n1k')}${leaf(68, 30, 76, 20, 3, 0.9, 'n1k')}
${blossom(50, 31, 3.6)}${blossom(60, 28, 4.6, '#f3d9dc', '#d99aa5')}${blossom(70, 31, 3.6)}${blossom(55, 24, 2.8)}${blossom(65, 24, 2.8)}`,
  leafGrad('n1k', '#8fae8d', '#c9d9c4'),
);

/** Hai ly sâm banh chạm nhau. */
const GLASSES = svg(
  '0 0 37 37',
  `<path d="M6.2 13.4L14.2 14.8L13.6 17C13 19.6 10.6 20.8 8.4 20.2C6.2 19.6 5 17.4 5.8 14.8Z M30.8 13.4L22.8 14.8L23.4 17C24 19.6 26.4 20.8 28.6 20.2C30.8 19.6 32 17.4 31.2 14.8Z" fill="#f1c9cf"/><g fill="none" stroke="#b46b78" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6L15 7.4L13.6 17C13 19.6 10.6 20.8 8.4 20.2C6.2 19.6 5 17.4 5.8 14.8Z"/><path d="M10.6 20.4L8.6 30M5 29.4L12.4 31"/><path d="M28 6L22 7.4L23.4 17C24 19.6 26.4 20.8 28.6 20.2C30.8 19.6 32 17.4 31.2 14.8Z"/><path d="M26.4 20.4L28.4 30M24.6 31L32 29.4"/></g><path d="M18.5 2V4.6M15.6 3.4L16.8 5.2M21.4 3.4L20.2 5.2" stroke="#d9a1aa" stroke-width="1" stroke-linecap="round"/>`,
);

/** Hộp quà xanh mạ, nắp và ruy băng xanh rừng, nơ to trên nắp. */
const GIFT_BOX = svg(
  '0 0 113 113',
  `<rect x="20" y="44" width="73" height="60" rx="4" fill="#e6f1e6" stroke="#2a4e30" stroke-width="2"/>
<rect x="49.5" y="44" width="14" height="60" fill="#2a4e30"/>
<rect x="14" y="32" width="85" height="16" rx="3" fill="#3b6a42" stroke="#2a4e30" stroke-width="1.5"/>
<rect x="49.5" y="32" width="14" height="16" fill="#2a4e30"/>
<path d="M56.5 32C46 18 30 16 31 25C32 32 46 33 56.5 32ZM56.5 32C67 18 83 16 82 25C81 32 67 33 56.5 32Z" fill="#3b6a42" stroke="#2a4e30" stroke-width="1.5"/>
<ellipse cx="56.5" cy="30" rx="6" ry="5" fill="#2a4e30"/>
<path d="M22 50H91" stroke="#2a4e30" stroke-opacity=".15" stroke-width="3"/>`,
);

const HEART = (c: string) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${HEART_PATH}" fill="${c}"/></svg>`;
const ico = (d: string) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const PIN = ico('<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>');
const PEN = ico('<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>');
/** Biểu tượng lịch trình theo thứ tự bản gốc: xe, nhà, xe, kim cương, máy ảnh, bánh cưới. */
const SCHED_ICONS = [
  '<path d="M5 15l1.6-5h10.8L19 15v3H5z"/><circle cx="8" cy="18" r="1.6"/><circle cx="16" cy="18" r="1.6"/>',
  '<path d="M4 11l8-6 8 6v9H4z"/><path d="M10 20v-5h4v5"/>',
  '<path d="M5 15l1.6-5h10.8L19 15v3H5z"/><circle cx="8" cy="18" r="1.6"/><circle cx="16" cy="18" r="1.6"/>',
  '<path d="M6 4h12l3 5-9 11L3 9z"/><path d="M3 9h18M12 20 9 9l3-5 3 5z"/>',
  '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7l2-3h4l2 3"/><circle cx="12" cy="13.5" r="3.5"/>',
  '<path d="M5 20h14v-6H5z"/><path d="M7 14v-4h10v4"/><path d="M12 10V6M12 6c-1-1-1-2 0-3 1 1 1 2 0 3z"/>',
].map(ico);

/** Lá rơi chậm trên nền bìa. */
function coverLeaves(): string {
  return Array.from({ length: 12 }, (_, i) => {
    const s = 0.6 + ((i * 7) % 6) / 10;
    return `<i class="lf" style="left:${(i * 37 + 8) % 96}%;width:${(18 * s).toFixed(0)}px;height:${(30 * s).toFixed(0)}px;--sw:${((i % 5) - 2) * 40}px;--rt:${i % 2 ? 260 : -220}deg;animation-duration:${11 + ((i * 3) % 7)}s;animation-delay:${-((i * 2.7) % 14).toFixed(1)}s"><svg viewBox="0 0 18 30"><path d="M9 1C17 9 16 22 9 29C2 22 1 9 9 1Z" fill="${i % 3 ? '#4e7a52' : '#7fae7f'}"/><path d="M9 4V27" stroke="#a0daa0" stroke-opacity=".5" stroke-width=".8"/></svg></i>`;
  }).join('');
}

/** Lịch tháng trên ảnh: tiêu đề T2…CN, cuối tuần xanh mạ, ngày cưới trong vòng tròn sáng. */
function monthCard(v: InviteView, photo: string): string {
  if (!v.hasDate) return '';
  const lead = (new Date(v.year, v.monthIndex, 1).getDay() + 6) % 7;
  const n = new Date(v.year, v.monthIndex + 1, 0).getDate();
  const cells: string[] = [];
  for (let i = 0; i < lead; i++) cells.push('<span aria-hidden="true"></span>');
  for (let d = 1; d <= n; d++) {
    const we = (lead + d - 1) % 7 >= 5 ? ' class="we"' : '';
    cells.push(d === v.dayNum ? `<span class="is-day" aria-label="Ngày cưới ${d}"><i aria-hidden="true"></i><b>${d}${HEART('#a0daa0')}</b></span>` : `<span${we}>${String(d).padStart(2, '0')}</span>`);
  }
  const head = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((h) => `<span>${h}</span>`).join('');
  return `<div class="n1-mc" data-anim="fadeInUp" role="group" aria-label="Lịch tháng ${Number(v.month)} năm ${v.yearStr}">${photo ? img(photo, '') : ''}<div class="ct"><div class="hd"><span>Tháng ${v.month}</span><b>${v.yearStr}</b></div><div class="gr wk" aria-hidden="true">${head}</div><div class="gr dy">${cells.join('')}</div></div></div>`;
}

/** "(tức ngày 30 tháng 1 năm Đinh Mùi)" → "( Nhằm Ngày 30 Tháng 01 Năm Đinh Mùi )" như bản gốc. */
const lunarLine = (s: string) =>
  s.replace(/^\(tức ngày (\d+) tháng (\d+)( nhuận)? năm (.+)\)$/, (_m: string, d: string, m: string, leap: string | undefined, y: string) => `( Nhằm Ngày ${d.padStart(2, '0')} Tháng ${m.padStart(2, '0')}${leap ? ' Nhuận' : ''} Năm ${y} )`);

const JS = `<script>(function(){
document.querySelectorAll('[data-side]').forEach(function(b){b.addEventListener('click',function(){var k=b.getAttribute('data-side');document.querySelectorAll('[data-side]').forEach(function(x){x.setAttribute('aria-selected',x===b?'true':'false')});document.querySelectorAll('[data-for]').forEach(function(p){p.hidden=p.getAttribute('data-for')!==k&&p.getAttribute('data-for')!=='all'})})});
var ag=document.querySelector('[data-alb]');if(ag){var mb=ag.querySelector('button');if(mb)mb.addEventListener('click',function(){ag.classList.add('all');ag.querySelectorAll('[hidden]').forEach(function(x){x.hidden=false;x.querySelectorAll('[data-anim]').forEach(function(a){a.classList.add('in')})})})}
var rs=document.querySelector('.n1-rs');
if(rs){rs.addEventListener('change',function(e){if(e.target&&e.target.name==='attending')rs.classList.add('on')});}
var s=document.querySelector('[data-sign]');if(s)s.addEventListener('click',function(){if(!rs)return;var y=rs.querySelector('input[name=attending][value=yes]');if(y&&!rs.querySelector('input[name=attending]:checked'))y.checked=true;rs.classList.add('on');var f=rs.querySelector('textarea');if(f){f.scrollIntoView({behavior:'smooth',block:'center'});setTimeout(function(){f.focus({preventScroll:true})},600)}});
})();</script>`;

export function renderThienNhien01Html(config: WeddingConfig, guestName = 'Quý Khách'): string {
  const v = buildView(config, guestName);
  const q = photoQueue(v, [v.photos.hero, v.photos.groom, v.photos.bride]);
  const groomP = v.photos.groom || q.next();
  const brideP = v.photos.bride || q.next();
  const big = v.photos.hero || q.next();
  const two = q.take(2);
  const calP = q.next() || big;
  const album = q.take(Math.min(24, Math.max(0, q.left() - 2)));
  const gbP = q.next() || big;
  const endP = q.next() || big;
  const g = v.groom;
  const b = v.bride;
  const alt = `Ảnh cưới ${g.name} và ${b.name}`;
  const [i1, i2] = initials(v);
  const guest = v.guest === 'Quý Khách' || v.guest === 'bạn' ? 'Quý vị &amp; Gia đình' : v.guest;
  const ceremony = v.schedule.length > 1 ? v.schedule[0] : null;
  const lun = v.lunar ? lunarLine(v.lunar) : '';
  const par = (x: typeof g) => `${x.father ? `<p>Ông ${x.father}</p>` : ''}${x.mother ? `<p>Bà ${x.mother}</p>` : ''}`;
  const hasFam = !!(g.father || g.mother || b.father || b.mother);

  const ev = (title: string, t: string, side: string, place: string, addr: string) =>
    `<div class="n1-e" data-for="${side}"${side === 'trai' ? ' hidden' : ''}><h3>${title}</h3>${
      v.hasDate
        ? `<p class="tm">${t ? `${t} <b>·</b> ` : ''}${v.weekday}</p><p class="dd"><b>${v.day}</b><i>.</i>${v.month}<i>.</i>${v.yearStr}</p>${lun ? `<p class="lu">${lun}</p>` : ''}`
        : ''
    }${place || addr ? `<p class="ad">${[place, addr].filter(Boolean).join('<br/>')}</p>` : ''}${v.mapUrl ? `<a href="${v.mapUrl}" target="_blank" rel="noopener">${PIN}Xem bản đồ</a>` : ''}</div>`;

  const rsvp = rsvpHtml(v)
    .replace('<fieldset><legend>Bạn sẽ tham dự chứ?</legend>', '<fieldset class="att"><legend class="sr">Bạn sẽ tham dự chứ?</legend>')
    .replace('value="yes" checked />', 'value="yes" />')
    .replace(' /> Có, tôi sẽ tham dự', ' /><i aria-hidden="true"></i><span>Có, tôi sẽ<br/><b>tham dự</b></span>')
    .replace(' /> Tôi bận, rất tiếc không thể tham dự', ' /><i aria-hidden="true"></i><span>Rất tiếc,<br/><b>chưa sắp xếp được</b></span>')
    .replace('placeholder="Gửi lời chúc tới hai bạn"', 'placeholder="Lời chúc gửi cô dâu chú rể"')
    .replace('<button type="submit">Gửi xác nhận</button>', '<button type="submit">Gửi xác nhận tham dự</button>');

  const gifts = v.gifts
    .map(
      (x) => `<div class="n1-bk"><span class="qr">${x.qr ? `<img src="${x.qr}" alt="Mã QR chuyển khoản ${x.bank}" loading="lazy" />` : `<b>${x.number}</b>`}</span><div class="if"><strong>${x.label}</strong>${x.owner ? `<em>${x.owner}</em>` : ''}<p>${x.bank}${x.bank ? ' · ' : ''}${x.number}</p><button type="button" data-copy="${x.number}">Sao chép số tài khoản</button></div></div>`,
    )
    .join('');

  const more = album.length - 4;
  const albumHtml =
    album.length >= 2
      ? `<section class="n1-al"><span class="n1-art" style="left:-10px;top:140px;width:100px;height:176px;opacity:.9">${svg('0 0 100 176', `${stem('M2 170C20 120 30 70 26 10', '#b7c9b1', 1.4)}${leaf(14, 140, 70, 118, 11, 1, 'n1m')}${leaf(22, 100, 80, 70, 12, 1, 'n1m')}${leaf(26, 60, 70, 24, 10, 1, 'n1m')}${leaf(18, 120, 0, 96, 7, 0.7, 'n1m')}`, leafGrad('n1m', '#aec4a6', '#dbe6d4'))}</span>
    <h2 class="n1-h" data-anim="fadeInUp">Album Ảnh Cưới</h2><p class="sub" data-anim="fadeInUp">Wedding Album</p>
    <div class="n1-ag" data-alb>${album
      .map((x, i) => `<span${i >= 4 ? ' hidden' : ''}><img src="${x}" alt="${alt} ${i + 1}" loading="lazy" decoding="async" data-anim="zoomIn" />${i === 3 && more > 0 ? `<button type="button" aria-label="Xem thêm ${more} ảnh">+ ${more}</button>` : ''}</span>`)
      .join('')}</div></section>`
      : '';

  const body = `
<div class="intro n1-cv" data-cover aria-label="Bìa thiệp">
  <div class="lv" aria-hidden="true">${coverLeaves()}</div>
  <div class="cd">
    <span class="hc" aria-hidden="true">${HEART('#fff')}</span>
    <h2 class="n1-sc">${g.name}</h2><p aria-hidden="true">&amp;</p><h2 class="n1-sc b">${b.name}</h2>
    <div class="bq" aria-hidden="true"><span>${bouquet('n1q')}</span></div>
    <p class="k">Thân mời</p>
    <p class="gu">${guest}</p>
    <p class="tx">Hãy cùng khám phá câu chuyện tình yêu và những khoảnh khắc đáng nhớ của chúng tôi.</p>
    <button type="button" data-open aria-label="Mở thiệp của ${g.name} và ${b.name}">Bắt đầu khám phá</button>
  </div>
</div>
<div class="page">
  <section class="n1-hero"><div class="in">
    <span class="n1-art" style="left:0;top:0;width:375px;height:820px">${HERO_LEAVES}</span>
    <p class="kk" data-anim="fadeInDown">Một tình yêu được khắc trên tim</p>
    ${groomP ? `<span class="fr" style="left:25px;top:181px;rotate:-3deg" data-anim="fadeInLeft">${img(groomP, `Chú rể ${g.name}`, '', true)}</span><div class="lb" style="left:255px;top:202px" data-anim="fadeInRight"><p>${g.role}</p><h2 class="n1-sc">${g.name}</h2></div>` : ''}
    ${brideP ? `<span class="fr" style="left:140px;top:419px;rotate:3deg" data-anim="fadeInRight">${img(brideP, `Cô dâu ${b.name}`, '', true)}</span><div class="lb r" style="left:21px;top:439px" data-anim="fadeInLeft"><p>${b.role}</p><h2 class="n1-sc">${b.name}</h2></div>` : ''}
  </div></section>
  <section class="n1-nm">
    <span class="n1-art" style="right:0;bottom:0;width:90px;height:90px;opacity:.17">${bouquet('n1p')}</span>
    <h1 class="n1-sc" data-anim="fadeInUp">${g.name}</h1><p class="am" data-anim="zoomIn">&amp;</p><h1 class="n1-sc" data-anim="fadeInUp">${b.name}</h1>
    ${v.hasDate ? `<p class="dt" data-anim="fadeIn">${v.weekday}, ${v.day}/${v.month}/${v.yearStr}${v.time ? ` <span>· ${v.time}</span>` : ''}</p>` : ''}
    ${big ? `<img class="bg" src="${big}" alt="${alt}" loading="lazy" decoding="async" data-anim="fadeInUp" />` : ''}
    ${two.length === 2 ? `<div class="two">${img(two[0], alt).replace('<img', '<img data-anim="fadeInLeft"')}${img(two[1], alt).replace('<img', '<img data-anim="fadeInRight"')}</div>` : ''}
  </section>
  <section class="n1-fa"${hasFam ? '' : ' style="height:250px"'}>
    <span class="hw" data-anim="zoomIn">${heartWreath()}</span>
    <span class="mn" aria-hidden="true"><b>${i1}</b><i>${i2}</i></span>
    ${hasFam ? `<div class="cols"><div data-anim="fadeInLeft"><h3>Nhà Trai</h3>${par(g)}</div><span class="dv" aria-hidden="true">${HEART(G)}</span><div data-anim="fadeInRight"><h3>Nhà Gái</h3>${par(b)}</div></div>` : ''}
  </section>
  <section class="n1-ev">
    <span class="n1-art" style="right:-60px;bottom:60px;width:200px;height:200px;opacity:.6;rotate:-70deg">${CLUSTER}</span>
    <span class="rg" data-anim="zoomIn">${RINGS}</span>
    <h2 class="n1-h" data-anim="fadeInUp">Thông Tin Lễ Cưới</h2>
    ${ceremony ? `<div class="n1-sw" role="tablist" aria-label="Xem lễ của nhà gái hoặc nhà trai"><button type="button" role="tab" data-side="gai" aria-selected="true">Nhà gái</button><button type="button" role="tab" data-side="trai" aria-selected="false">Nhà trai</button></div>` : ''}
    <p class="iv" data-anim="fadeIn">tham dự tiệc chung vui cùng gia đình chúng tôi</p>
    <div class="cdx" data-anim="fadeInUp">
      ${ceremony ? `${ev('Lễ Vu Quy', ceremony.time, 'gai', 'Tư gia nhà gái', '')}${ev('Lễ Thành Hôn', ceremony.time, 'trai', 'Tư gia nhà trai', '')}` : ''}
      ${ev('Tiệc Cưới', v.time, 'all', v.venue, v.address)}
    </div>
    <div class="n1-dc" data-anim="fadeInUp"><p class="or" aria-hidden="true">❧</p><p class="t">Dress code</p><p class="s">Màu sắc trang phục gợi ý</p><div class="sw" role="img" aria-label="Gợi ý màu trang phục: trắng, be, đỏ rượu"><i style="background:#fff"></i><i style="background:#d9c7b8"></i><i style="background:#8f1d2c"></i></div></div>
  </section>
  <section class="n1-cl">
    ${monthCard(v, calP)}
    ${v.iso ? `<p class="cap" data-anim="fadeIn">Cùng đếm ngược đến ngày trọng đại</p>${countdownHtml(v, 'n1-cd')}` : ''}
    <span class="car" data-anim="fadeInLeft">${CAR}</span>
    ${v.schedule.length ? `<div class="n1-sc2" data-anim="fadeInUp"><h2 class="n1-h">Lịch Trình</h2><ol>${v.schedule.map((s, i) => `<li><time>${s.time}</time><i>${SCHED_ICONS[i % SCHED_ICONS.length]}</i><span>${s.title}</span></li>`).join('')}</ol></div>` : ''}
  </section>
  ${albumHtml}
  <section class="n1-gb">
    <h2 class="n1-h" data-anim="fadeInUp">Sổ Lưu Bút</h2><p class="sub">Những lời chúc mừng hạnh phúc</p>
    <div class="bx" data-anim="fadeInUp">
      <div class="ph">${gbP ? img(gbP, alt) : ''}<p>Hãy là người đầu tiên ký tên!</p></div>
      <div class="ac"><button type="button" class="bt" data-sign>${PEN}Ký tên gửi lời chúc</button><p class="st"><span><b>1</b>Ký tên</span>·<span><b>2</b>Chọn vị trí</span>·<span><b>3</b>Viết lời chúc &amp; gửi</span></p></div>
      ${v.real ? `<p class="em">${ico('<path d="M12 20.5 3.6 12.3A4.9 4.9 0 0 1 12 6.1a4.9 4.9 0 0 1 8.4 6.2z"/>')}Chưa có lời chúc nào. Hãy là người đầu tiên!</p>` : `<div class="wl">${SAMPLE_WISHES.map(([n, d, m]) => `<article class="wi"><header><strong>${n}</strong><time>${d}</time></header><p>${m}</p></article>`).join('')}</div>`}
    </div>
  </section>
  <section class="n1-rs" id="n1-rsvp">
    <h2 class="n1-h" data-anim="fadeInUp">Xác Nhận Tham Dự</h2>
    ${rsvp}
  </section>
  ${v.gifts.length ? `<section class="n1-gf">
    <h2 class="n1-h" data-anim="fadeInUp">Hộp Mừng Cưới</h2>
    <div class="bxw"><i class="gl" aria-hidden="true"></i><button type="button" class="box" data-gift-toggle aria-controls="n1-gl" aria-expanded="false" aria-label="Mở hộp mừng cưới">${GIFT_BOX}</button><span class="gs" aria-hidden="true">${GLASSES}</span><p class="lb">Mừng cưới</p></div>
    <p class="tx" data-anim="fadeIn">Sự hiện diện của quý khách là món quà quý giá nhất đối với chúng tôi</p>
    <div class="gift-list" id="n1-gl">${gifts}</div>
  </section>` : ''}
  <footer class="n1-ft">${endP ? img(endP, alt) : ''}<div><h2 data-anim="zoomIn">Thank you</h2><p data-anim="fadeInUp">Cảm ơn bạn đã dành tình cảm cho chúng mình! Sự hiện diện của bạn là món quà quý giá nhất, khiến ngày trọng đại của chúng mình thêm trọn vẹn và đáng nhớ.</p></div></footer>
</div>
${JS}`;

  return documentHtml({ title: `${g.name} &amp; ${b.name} - Thiệp cưới`, fonts: FONTS, css: CSS, body, theme: THIEN_NHIEN_01_ID });
}
