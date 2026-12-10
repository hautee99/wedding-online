import type { WeddingConfig } from '../types';
import { buildView, documentHtml, img, mapHtml, photoQueue, rsvpHtml } from './shared';

/**
 * Mẫu Rồng Phượng, dựng lại 1:1 theo mẫu ZenLove "thiep-cuoi-do-truyen-thong-07" (đo ở khổ 375px, cao 2700px):
 * nền đỏ son #7a0f12 với nét rồng phượng và cành lá vàng mờ; tên viết tay vàng #e9ce9e; ảnh trong vòm viền vàng có
 * cánh hoa rơi; "Save The Date" viết tay; hai họ; báo tin với tên đầy đủ, Trưởng nam / Út nữ; hôn lễ tại tư gia, giờ,
 * ngày số lớn có vạch; nơi tổ chức trong khung vàng bo tròn; bản đồ; hồi âm; hộp mừng cưới hai mã QR; dấu 囍 tròn.
 * Font: UNI Truyen Thong → Great Vibes, BaskervilleBook → EB Garamond. Rồng phượng, cánh hoa, dấu 囍: SVG.
 */
export const RONG_PHUONG_ID = 'rong-phuong';

const FONTS = 'family=Great+Vibes&family=EB+Garamond:ital,wght@0,400;0,700;1,400&family=Mrs+Saint+Delafield&family=Noto+Serif+SC:wght@700';

const CSS = `
:root{--r:#7a0f12;--g:#e9ce9e;--g2:#d9bc86;--gv:'Great Vibes',cursive;--eb:'EB Garamond',serif}
body{background:#5a0a0c;font-family:var(--eb);color:var(--g2)}
.page{position:relative;background:var(--r);overflow:hidden}
.page::before{content:"";position:absolute;inset:0;pointer-events:none;background-image:radial-gradient(circle,rgba(233,206,158,.18) 1.2px,transparent 1.8px);background-size:23px 29px}
.c{text-align:center}
.orn{position:absolute;pointer-events:none;opacity:.32}
.nm{font-family:var(--gv);font-size:44px;line-height:72px;color:var(--g)}
.arch{position:relative;display:block;width:300px;height:400px;margin:20px auto 0;border:1.5px solid var(--g);border-radius:150px 150px 0 0;overflow:hidden}
.arch img,.ph img{width:100%;height:100%;object-fit:cover;display:block}
.petal{position:absolute;z-index:2;width:8px;height:10px;border-radius:60% 0;background:#fff;opacity:.85;animation:pf 7s linear infinite}
@keyframes pf{from{transform:translate(0,-20px) rotate(0)}to{transform:translate(30px,420px) rotate(260deg)}}
.ph{display:block;width:300px;height:240px;margin:30px auto 0;border:1.5px solid var(--g)}
.std{font-family:'Mrs Saint Delafield',cursive;font-size:56px;color:var(--g);margin-top:-30px;position:relative}
.fam{display:grid;grid-template-columns:1fr 1fr;margin-top:30px;font-size:15px;line-height:31px}
.fam small{display:block;font-size:12px;line-height:17px;padding:0 6px}
.bt{font-weight:700;font-size:13.5px;line-height:19px;text-transform:uppercase;padding:0 30px;margin-top:40px}
.fn{font-family:var(--gv);font-size:38px;line-height:52px;color:var(--g);margin-top:20px}
.fn+small{display:block;font-size:12px}
.amp{font-family:var(--gv);font-size:31px;color:var(--g);margin-top:14px}
.lbl{font-size:13.5px;text-transform:uppercase;margin-top:40px}
.big{font-weight:700;font-size:16.5px;text-transform:uppercase}
.t{font-weight:700;font-size:18px}
.drow{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;margin:14px 10px 0;font-weight:700;font-size:16.5px;text-transform:uppercase}
.drow b{font-size:44px;line-height:52px;color:var(--g);border-left:1px solid var(--g2);border-right:1px solid var(--g2);padding:0 18px}
.venue{width:312px;margin:14px auto 0;padding:6px 10px;border-radius:26px;background:var(--g);color:#5a0a0c;font-size:15px;line-height:21px}
.mapw{width:266px;height:193px;margin:20px auto 0;border-radius:18.75px;overflow:hidden}
.mapw .map,.mapw iframe{width:100%;height:100%;border:0;display:block}
.pres{font-size:14px;line-height:19px;padding:0 70px;margin-top:20px}
.rsvp-box{width:280px;margin:30px auto 0;background:#fff8ee;border-radius:10px;padding:16px 16px 14px;font-family:var(--eb);color:#5a0a0c}
.rsvp{gap:8px;color:#5a0a0c}
.rsvp h3{font-size:17px;font-weight:700}
.rsvp label,.rsvp fieldset{font-size:13px}
.rsvp input[type=text],.rsvp select,.rsvp textarea{padding:6px 9px;font-size:12px;border-color:#e0c9a0;border-radius:4px}
.rsvp input[type=radio]{accent-color:var(--r)}
.rsvp button[type=submit]{background:var(--r);color:var(--g);border-radius:4px;font-size:13px;font-weight:400;padding:6px}
.gift h3{font-weight:700;font-size:18px;margin-top:40px}
.gift .o{font-size:16.5px;margin-top:14px}
.gift .q{display:block;width:150px;height:150px;margin:12px auto 0;padding:8px;background:#fff;border-radius:14px}
.gift .q img{width:100%;height:100%;object-fit:contain}
.gift .k{font-size:13px;margin-top:6px}
.seal{display:block;width:56px;height:56px;margin:40px auto 0}
.end{font-style:italic;font-size:14px;line-height:19px;padding:0 20px 50px;margin-top:14px}
`;

/** Rồng uốn khúc và phượng vẽ nét vàng. */
const DRAGON = `<svg viewBox="0 0 160 260" fill="none" stroke="#e9ce9e" stroke-width="1.2" stroke-linecap="round" aria-hidden="true"><path d="M120 20c-30-6-50 10-46 30 4 18 30 20 34 40 4 22-30 30-40 50-12 22 10 44 30 52 26 10 30 40 6 54"/><path d="M118 20l12-10M120 22l14 2M118 26l6 10"/><circle cx="112" cy="24" r="2"/>${Array.from({ length: 14 }, (_, i) => `<path d="M${80 + Math.sin(i * 0.9) * 26} ${50 + i * 14}l8 -4"/>`).join('')}<path d="M60 150c-14 4-24-4-26-14M90 200c14 2 22 12 20 24"/><path d="M50 90c-10-4-14-14-10-22M100 120c10 0 16 8 14 16"/></svg>`;
const PHOENIX = `<svg viewBox="0 0 160 260" fill="none" stroke="#e9ce9e" stroke-width="1.2" stroke-linecap="round" aria-hidden="true"><path d="M40 40c14-14 34-10 36 6 2 14-12 20-6 34 8 20 40 14 50 36 12 26-10 50-36 60"/><path d="M40 40l-10-8M42 38l-4-14"/><circle cx="48" cy="42" r="2"/><path d="M76 80c20-20 50-24 70-10-20 2-40 10-54 26M80 96c24-10 50-6 64 10-22-2-42 2-58 12"/><path d="M84 176c-10 20-30 36-56 40M90 180c0 24-14 44-36 56M96 178c10 22 8 46-8 64"/>${[0, 1, 2, 3, 4].map((i) => `<circle cx="${50 + i * 8}" cy="${220 + i * 6}" r="4"/>`).join('')}</svg>`;
const SPRIG = `<svg viewBox="0 0 120 120" fill="none" stroke="#e9ce9e" stroke-width="1" aria-hidden="true"><path d="M6 114C40 80 70 50 114 8"/>${Array.from({ length: 8 }, (_, i) => `<ellipse cx="${20 + i * 12}" cy="${100 - i * 12}" rx="3" ry="8" transform="rotate(${40 + (i % 2) * 60} ${20 + i * 12} ${100 - i * 12})"/>`).join('')}</svg>`;
const SEAL = `<svg class="seal a-spin" style="animation-duration:20s" viewBox="0 0 56 56" aria-hidden="true"><circle cx="28" cy="28" r="26" fill="none" stroke="#e9ce9e" stroke-width="2" stroke-dasharray="3 2"/><circle cx="28" cy="28" r="20" fill="none" stroke="#e9ce9e" stroke-width="1.2"/><text x="28" y="37" text-anchor="middle" font-family="'Noto Serif SC',serif" font-weight="700" font-size="24" fill="#e9ce9e">囍</text></svg>`;

export function renderRongPhuongHtml(config: WeddingConfig, guestName = 'Quý Khách'): string {
  const v = buildView(config, guestName);
  const q = photoQueue(v, [v.photos.hero]);
  const hero = v.photos.hero || q.next();
  const g = v.groom;
  const b = v.bride;
  const alt = `Ảnh cưới ${g.name} và ${b.name}`;
  const petals = Array.from({ length: 14 }, (_, i) => `<i class="petal" style="left:${(i * 47) % 100}%;top:${-((i * 31) % 80)}px;animation-delay:${-((i * 0.6) % 7).toFixed(1)}s"></i>`).join('');
  const par = (x: typeof g) => `Ông Bà<br/>${x.father || '&nbsp;'}<br/>${x.mother || '&nbsp;'}`;

  const body = `
<div class="page">
  <span class="orn" style="top:60px;left:10px;width:120px;height:200px">${DRAGON}</span>
  <span class="orn" style="top:60px;right:10px;width:120px;height:200px">${PHOENIX}</span>
  <span class="orn" style="top:980px;left:-20px;width:120px;height:120px">${SPRIG}</span>
  <span class="orn" style="top:1700px;right:-20px;width:140px;height:140px;transform:scaleX(-1)">${SPRIG}</span>
  <section data-after-open style="position:relative;padding-top:60px">
    <h1 style="font-weight:400"><span class="nm c" style="display:block" data-anim="fadeInDown">${g.name}</span><span class="nm c" style="display:block;font-size:34px" aria-hidden="true">&amp;</span><span class="nm c" style="display:block" data-anim="fadeInUp">${b.name}</span></h1>
    ${hero ? `<span class="arch" data-anim="zoomIn">${img(hero, alt, '', true)}${petals}</span>` : ''}
  </section>
  <p class="std c" data-anim="fadeIn">Save The Date</p>
  <div class="fam c" data-anim="fadeInUp"><div>${par(g)}${v.address ? `<small>${v.address}</small>` : ''}</div><div>${par(b)}</div></div>
  <p class="bt c" data-anim="fadeInUp">Trân trọng báo tin lễ thành hôn của con chúng tôi</p>
  <p class="fn c" data-anim="fadeInLeft">${g.fullName}</p><small class="c">Trưởng nam</small>
  <p class="amp c" aria-hidden="true">&amp;</p>
  <p class="fn c" data-anim="fadeInRight">${b.fullName}</p><small class="c">Út nữ</small>
  ${v.hasDate ? `<p class="lbl c" data-anim="fadeInUp">Hôn lễ được cử hành tại</p><p class="big c">Tư gia</p>
  <p class="lbl c" style="margin-top:14px">Vào lúc</p><p class="t c">${v.time}</p>
  <div class="drow c" data-anim="zoomIn"><span>${v.weekday}</span><b>${v.day}</b><span>Tháng ${Number(v.month)}</span></div>
  <p class="t c" style="margin-top:6px">${v.yearStr}</p>` : ''}
  ${v.venue || v.address ? `<p class="lbl c" data-anim="fadeInUp">Tiệc cưới sẽ tổ chức tại</p><p class="venue c" data-anim="zoomIn">${[v.venue, v.address].filter(Boolean).join(', ')}</p>` : ''}
  ${v.mapEmbed ? `<div class="mapw" data-anim="fadeIn">${mapHtml(v)}</div>` : ''}
  <p class="pres c">Sự hiện diện của ${v.guest} là niềm vinh hạnh của gia đình chúng tôi!</p>
  <div class="rsvp-box" data-anim="fadeInUp">${rsvpHtml(v)}</div>
  ${v.gifts.length ? `<section class="gift c"><h3 data-anim="fadeIn">HỘP MỪNG CƯỚI</h3><p class="gift-note" data-anim="fadeIn">Sự hiện diện của bạn là món quà quý giá nhất đối với chúng tôi</p>${v.gifts.map((x) => `<p class="o">${x.label}${x.owner ? ` - ${x.owner}` : ''}</p>${x.qr ? `<span class="q" data-anim="zoomIn"><img src="${x.qr}" alt="Mã QR ${x.bank}" loading="lazy"/></span>` : ''}<p class="k">${x.bank} - ${x.number}</p><button type="button" class="gift-copy" style="color:#e9ce9e" data-copy="${x.number}">Sao chép số tài khoản</button>`).join('')}</section>` : ''}
  ${SEAL}
  <p class="end c" data-anim="fadeInUp">Cảm ơn tất cả tình cảm của cô dì chú bác, bạn bè và anh chị em đã dành cho ${g.name} &amp; ${b.name}!</p>
</div>`;

  return documentHtml({ title: `${g.name} &amp; ${b.name} - Thiệp cưới`, fonts: FONTS, css: CSS, body, theme: RONG_PHUONG_ID, noCover: true });
}


