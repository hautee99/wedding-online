import type { WeddingConfig } from '../types';
import { buildView, calendarHtml, countdownHtml, documentHtml, giftsHtml, img, mapHtml, pickPhotos, rsvpHtml, scheduleHtml, sprockets } from './shared';

const LEADER = `<svg class="leader-art" viewBox="0 0 120 120" aria-hidden="true" focusable="false"><g fill="none" stroke="#2a231c">
<circle cx="60" cy="60" r="56" stroke-width="2"/><circle cx="60" cy="60" r="44" stroke-width="1.2" opacity=".7"/>
<path d="M60 0V120M0 60H120" stroke-width="1" opacity=".55"/></g>
<g class="sweep"><path d="M60 60L60 4A56 56 0 0 1 116 60Z" fill="#2a231c" opacity=".14"/></g>
<text x="60" y="76" text-anchor="middle" font-family="Playfair Display, serif" font-weight="700" font-size="46" fill="#2a231c">1</text></svg>`;
const STAMP = `<svg class="stamp-art" viewBox="0 0 120 40" aria-hidden="true" focusable="false"><g filter="url(#hd-ink)" fill="none" stroke="#b8442c"><path d="M4 5C40 3 80 4.6 116 3.6C117 15 116.6 26 116.4 36.4C80 37.6 40 36.6 3.6 37C3 26 3.4 15 4 5Z" stroke-width="2.4"/><path d="M8 9.4C42 8 80 9.2 112 8.4" stroke-width=".8" opacity=".6"/>
<text x="60" y="27" text-anchor="middle" fill="#b8442c" stroke="none" font-family="IBM Plex Mono, monospace" font-weight="600" font-size="13" letter-spacing="2.5">ĐÃ TRÁNG</text></g></svg>`;
const ARROW = (d: number) => `<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path d="${d < 0 ? 'M15.4 4.6C12 8 9.6 10.4 7.8 12.2C9.8 14 12.4 16.6 15.6 19.6' : 'M8.6 4.6C12 8 14.4 10.4 16.2 12.2C14.2 14 11.6 16.6 8.4 19.6'}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const CLOSE = `<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path d="M6 5.6C10 9.6 14 14 18.4 18.2M18 5.4C14.4 9.4 10 13.8 5.6 18.4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>`;


/**
 * Mẫu Cuộn Phim: thiệp như một cuộn phim máy ảnh cũ. Bìa là một khung phim đã tráng có ảnh cưới, chạm Mở thiệp
 * thì đèn flash loé và màn trập kêu. Ảnh cưới nằm trên dải phim lướt ngang có lỗ răng cưa,
 * số khung và tem ngày màu cam. Bảng ảnh thu nhỏ mở xem lớn được. Thông tin tiệc in trên
 * phong bì tráng ảnh, đếm ngược kiểu bộ đếm phim.
 */
export const CUON_PHIM_ID = 'cuon-phim';

const FONTS =
  'family=Playfair+Display:ital,wght@0,500;0,700;1,500&family=IBM+Plex+Mono:wght@400;500;600&family=Be+Vietnam+Pro:wght@300;400;500;600&family=VT323';

const CSS = () => `
:root{--film:#141210;--film-2:#1f1c19;--cream:#f2e9d8;--paper:#ece2cf;--paper-d:#d9ccb3;--ink:#2a231c;--muted:#6f6252;--bg:#f1e9db;--rust:#9c3a24;--amber:#e3a03a;--stamp:#ff7a2f;--red:#b8442c;
  --serif:'Playfair Display',serif;--mono:'IBM Plex Mono',monospace;--sans:'Be Vietnam Pro',sans-serif;--lcd:'VT323',monospace}
body{background:#e9e0cf;color:var(--ink);font-family:var(--sans);font-size:15px;line-height:1.65}
.page{background:var(--bg)}
.page::before{content:"";position:fixed;inset:0;pointer-events:none;z-index:50;opacity:.05;
  background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")}
.sec{padding:52px 22px;text-align:center;position:relative}
.label{font-family:var(--mono);font-size:11px;letter-spacing:.32em;text-transform:uppercase;color:var(--rust)}
.h{font-family:var(--serif);font-weight:500;font-size:34px;line-height:1.15;margin-top:8px}

/* Bìa: một khung phim 35mm đã tráng, ảnh cưới in trên đó, tem ngày như máy ảnh du lịch */
.cover{min-height:100svh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;padding:40px 24px;text-align:center}
.neg-frame{position:relative;width:min(78%,300px);margin:0 0 10px;padding:12px 30px;background:#0c0b0a;box-shadow:0 18px 36px -20px rgba(60,40,20,.55)}
.neg-frame::before,.neg-frame::after{content:"";position:absolute;top:0;bottom:0;width:14px;pointer-events:none;
  background:${sprockets('#e9e1d0')} 0 0/14px 24px repeat-y;opacity:.85}
.neg-frame::before{left:8px}.neg-frame::after{right:8px}
.neg-frame .edge{display:flex;justify-content:space-between;font-family:var(--mono);font-size:9px;letter-spacing:.18em;color:var(--amber);opacity:.85;margin:0 0 6px}
.neg-frame .edge:last-of-type{margin:6px 0 0}
.neg-frame .shot{position:relative}
.neg-frame img{display:block;width:100%;aspect-ratio:2/3;object-fit:cover;filter:saturate(.9) contrast(1.05) sepia(.1)}
.neg-frame .date{position:absolute;right:8px;bottom:6px;font-family:var(--lcd);font-size:20px;color:var(--stamp);letter-spacing:.06em;opacity:.92}
.cover .label{color:var(--muted)}
.cover .names{font-family:var(--serif);font-weight:500;font-size:40px;line-height:1.12}
.cover .names span{display:block;font-family:var(--serif);font-style:italic;font-size:22px;color:var(--muted);margin:2px 0}
.cover .when{font-family:var(--mono);font-size:14px;letter-spacing:.32em;color:var(--ink)}
.tap{min-height:44px;margin-top:6px;padding:0 28px;border:1px solid var(--ink);background:var(--ink);color:var(--cream);border-radius:2px;font-family:var(--mono);font-weight:500;font-size:13px;letter-spacing:.2em;text-transform:uppercase;cursor:pointer;transition:background .2s,color .2s}
.tap:hover{background:transparent;color:var(--ink)}
.tap:active{transform:translateY(1px)}
.tap:focus-visible{outline:2px solid var(--rust);outline-offset:3px}
.guest{font-size:14px;color:#5c5145}
.guest b{color:var(--ink);font-weight:500}
.flash{position:fixed;inset:0;background:#fff;opacity:0;pointer-events:none;z-index:60}
.flash.go{animation:flash .7s ease-out}
@keyframes flash{0%{opacity:0}8%{opacity:1}100%{opacity:0}}
.is-open .tap{visibility:hidden}

/* Dải phim lướt ngang */
.roll-head{display:flex;justify-content:space-between;align-items:baseline;padding:0 22px 12px}
.roll-head .count{font-family:var(--lcd);font-size:26px;color:var(--rust)}
.strip{position:relative;background:#0c0b0a;padding:30px 0;overflow:hidden}
.strip::before,.strip::after{content:"";position:absolute;left:0;right:0;height:14px;z-index:2;pointer-events:none;
  background:${sprockets('#e9e1d0')} 0 0/24px 14px repeat-x;opacity:.9}
.strip::before{top:8px}.strip::after{bottom:8px}
.track{display:flex;gap:14px;overflow-x:auto;scroll-snap-type:x mandatory;padding:0 11%;scrollbar-width:none;-webkit-overflow-scrolling:touch}
.track::-webkit-scrollbar{display:none}
.frame{flex:0 0 78%;scroll-snap-align:center;position:relative;margin:0}
.frame img{width:100%;aspect-ratio:3/2;object-fit:cover;filter:saturate(.92) contrast(1.04) sepia(.08)}
.frame .stamp{position:absolute;right:10px;bottom:8px;font-family:var(--lcd);font-size:22px;color:var(--stamp);letter-spacing:.06em}
.frame .no{position:absolute;z-index:1;left:8px;top:6px;text-shadow:0 1px 3px rgba(0,0,0,.8);font-family:var(--mono);font-size:10px;color:var(--amber);letter-spacing:.2em}
.roll-nav{display:flex;justify-content:center;gap:14px;padding:16px 0 0}
.roll-nav button{width:44px;height:44px;border-radius:50%;border:1px solid rgba(42,35,28,.3);background:var(--paper);color:var(--ink);display:grid;place-items:center}
.hint{font-family:var(--mono);font-size:11px;color:var(--muted);text-align:center;margin-top:10px;letter-spacing:.1em}

/* Phong bì tráng ảnh */
.lab{background:var(--paper);color:var(--ink);border-radius:4px;padding:22px 20px 24px;text-align:left;position:relative;
  box-shadow:0 24px 40px -28px rgba(60,40,20,.5);background-image:linear-gradient(transparent 96%,rgba(0,0,0,.04) 96%);background-size:100% 30px}
.lab::before{content:"";position:absolute;left:0;right:0;top:-10px;height:20px;background:radial-gradient(circle at 10px -4px,transparent 12px,var(--paper) 12.5px) 0 0/20px 20px repeat-x}
.lab h3{font-family:var(--mono);font-weight:600;font-size:13px;letter-spacing:.28em;text-transform:uppercase;display:flex;justify-content:space-between;border-bottom:2px solid var(--ink);padding-bottom:8px}
.lab dl{display:grid;grid-template-columns:96px 1fr;gap:10px 12px;margin-top:16px;font-size:15px}
.lab dt{font-family:var(--mono);font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:var(--muted);padding-top:3px}
.lab dd{border-bottom:1px dashed var(--paper-d);padding-bottom:6px;font-family:var(--serif);font-size:18px;line-height:1.35}
.lab .stamp-box{position:absolute;right:12px;bottom:-16px;width:118px;transform:rotate(-8deg);opacity:.92}
.stamp-art{display:block;width:100%;height:auto}
.lab .btn{display:inline-block;margin-top:16px;font-family:var(--mono);font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:var(--ink);text-decoration:underline;text-underline-offset:4px}
.map{margin-top:22px;border:6px solid var(--paper);background:var(--paper);box-shadow:0 20px 36px -26px rgba(60,40,20,.5);transform:rotate(-1.2deg)}
.map iframe{display:block;width:100%;height:210px;border:0;filter:sepia(.35) saturate(.8)}

.family{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:26px;text-align:center}
.family h4{font-family:var(--mono);font-size:11px;letter-spacing:.24em;color:var(--rust);text-transform:uppercase;margin-bottom:6px}
.family p{font-size:14px;color:#5c5145}

/* Bảng ảnh thu nhỏ */
.sheet{display:grid;grid-template-columns:repeat(3,1fr);gap:10px 8px;margin-top:22px;background:#0c0b0a;padding:16px 10px;border-radius:2px}
.sheet button{border:0;background:none;padding:0;position:relative;text-align:left}
.sheet img{width:100%;aspect-ratio:1;object-fit:cover;filter:grayscale(.15) contrast(1.05)}
.sheet span{display:block;font-family:var(--mono);font-size:9px;color:var(--amber);letter-spacing:.14em;margin-top:3px}
.sheet button:hover img,.sheet button:focus-visible img{outline:2px solid var(--stamp);outline-offset:2px}
.loupe{border:0;padding:0;background:rgba(10,9,8,.96);color:var(--cream);width:100%;height:100%;max-width:none;max-height:none;margin:0}
.loupe::backdrop{background:rgba(0,0,0,.8)}
.loupe-in{height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:16px}
.loupe img{max-width:100%;max-height:72vh;object-fit:contain;border:8px solid #f6f1e6;box-shadow:0 20px 40px rgba(0,0,0,.7)}
.loupe-bar{display:flex;gap:12px;align-items:center;font-family:var(--lcd);font-size:24px;color:var(--stamp)}
.loupe-bar button{width:44px;height:44px;border-radius:50%;border:1px solid rgba(242,233,216,.4);background:none;color:var(--cream);display:grid;place-items:center}

/* Bộ đếm */
.counter{background:var(--paper);border-top:1px solid var(--paper-d);border-bottom:1px solid var(--paper-d)}
.cd{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:16px;background:#fbf7ef;border-radius:6px;padding:14px 8px;box-shadow:inset 0 0 0 1px var(--paper-d)}
.cd-cell{display:grid;line-height:1}
.cd-cell b{font-family:var(--lcd);font-weight:400;font-size:46px;color:var(--rust)}
.cd-cell span{font-family:var(--mono);font-size:10px;letter-spacing:.2em;color:var(--muted);margin-top:6px;text-transform:uppercase}

/* Lịch âm bản */
.neg{background:#fbf7ef;color:var(--ink);border-radius:2px;padding:20px 14px;margin-top:20px}
.neg .when{font-family:var(--serif);font-size:22px}
.neg .lunar{font-size:13px;color:var(--muted)}
.cal{margin-top:14px}
.cal-d.is-day i{color:var(--red)}
.tl{list-style:none;margin:26px auto 0;max-width:320px;text-align:left}
.tl li{display:grid;grid-template-columns:70px 1fr;gap:12px;align-items:center;padding:12px 0;border-bottom:1px dashed rgba(42,35,28,.22)}
.tl time{font-family:var(--lcd);font-size:28px;color:var(--rust)}
.tl span{font-family:var(--serif);font-size:18px}

.quote{font-family:var(--serif);font-style:italic;font-size:21px;line-height:1.6;max-width:30ch;margin:18px auto 0;color:#4a3f33}
.polaroid{display:inline-block;background:#f6f1e6;padding:10px 10px 44px;transform:rotate(2deg);box-shadow:0 22px 36px -22px rgba(60,40,20,.5);margin-top:24px;position:relative;width:78%}
.polaroid img{width:100%;aspect-ratio:1;object-fit:cover}
.polaroid figcaption{position:absolute;left:0;right:0;bottom:10px;font-family:var(--serif);font-style:italic;font-size:19px;color:var(--ink)}

.rsvp{background:#fbf7ef;box-shadow:inset 0 0 0 1px var(--paper-d);color:var(--ink);border-radius:4px;padding:22px 20px;margin-top:18px}
.rsvp h3{font-family:var(--mono);font-weight:600;font-size:14px;letter-spacing:.24em;text-transform:uppercase}
.rsvp input[type=text],.rsvp select,.rsvp textarea{border-radius:2px;border-color:var(--paper-d);font-family:var(--sans)}
.rsvp input[type=radio]{accent-color:var(--red)}
.rsvp button[type=submit]{background:var(--film);color:var(--cream);border-radius:2px;font-family:var(--mono);letter-spacing:.18em;text-transform:uppercase;font-size:13px}

.gift-card{background:#fbf7ef;border:1px solid var(--paper-d);border-radius:6px;padding:18px;margin-top:14px}
.gift-label{font-family:var(--mono);font-size:11px;letter-spacing:.24em;text-transform:uppercase;color:var(--rust)}
.gift-owner{font-family:var(--serif);font-size:21px}
.gift-bank{font-size:14px;color:#5c5145}
.gift-qr{width:120px;height:120px;margin:10px auto 0;background:#fff;padding:5px;border-radius:4px}
.gift-copy{color:var(--ink)}

.end{padding:44px 22px 96px;text-align:center}
.leader{width:120px;height:120px;margin:0 auto}
.leader-art{display:block;width:100%;height:100%}
.leader .sweep{transform-origin:60px 60px}
@media (prefers-reduced-motion:no-preference){.leader .sweep{animation:spin 2.4s linear infinite}}
@keyframes spin{to{transform:rotate(360deg)}}
.end h2{font-family:var(--serif);font-style:italic;font-weight:500;font-size:40px;margin-top:26px}
.end p{font-family:var(--mono);font-size:11px;letter-spacing:.28em;text-transform:uppercase;color:var(--muted)}
`;

/** Script riêng: flash + tiếng màn trập khi mở, đếm khung trên dải phim, xem lớn ảnh. */
const SCRIPT = `
(function(){
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ctx;
  function click(){
    try{
      ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();
      var len=Math.floor(ctx.sampleRate*.06), buf=ctx.createBuffer(1,len,ctx.sampleRate), d=buf.getChannelData(0);
      for(var i=0;i<len;i++){ d[i]=(Math.random()*2-1)*Math.pow(1-i/len,3); }
      var src=ctx.createBufferSource(); src.buffer=buf;
      var f=ctx.createBiquadFilter(); f.type='highpass'; f.frequency.value=1800;
      var g=ctx.createGain(); g.gain.value=.5;
      src.connect(f); f.connect(g); g.connect(ctx.destination); src.start();
    }catch(e){}
  }
  var flash=document.querySelector('.flash');
  document.querySelectorAll('[data-open]').forEach(function(b){ b.addEventListener('click',function(){
    click();
    if(flash&&!reduce){ flash.classList.remove('go'); void flash.offsetWidth; flash.classList.add('go'); }
  }); });

  var track=document.querySelector('.track');
  if(track){
    var frames=track.querySelectorAll('.frame'), out=document.querySelector('[data-frame-count]'), last=-1;
    var pad=function(n){return n<10?'0'+n:String(n);};
    function current(){
      var mid=track.scrollLeft+track.clientWidth/2, best=0, dist=1e9;
      frames.forEach(function(f,i){ var c=f.offsetLeft+f.offsetWidth/2, x=Math.abs(c-mid); if(x<dist){dist=x;best=i;} });
      return best;
    }
    function update(){ var i=current(); if(i!==last){ if(last!==-1) click(); last=i; if(out) out.textContent=pad(i+1)+' / '+pad(frames.length); } }
    var t; track.addEventListener('scroll',function(){ clearTimeout(t); t=setTimeout(update,90); },{passive:true});
    update();
    document.querySelectorAll('[data-roll]').forEach(function(b){ b.addEventListener('click',function(){
      var i=Math.max(0,Math.min(frames.length-1,current()+Number(b.getAttribute('data-roll'))));
      track.scrollTo({left:frames[i].offsetLeft-(track.clientWidth-frames[i].offsetWidth)/2,behavior:reduce?'auto':'smooth'});
    }); });
  }

  var loupe=document.querySelector('.loupe');
  if(loupe&&loupe.showModal){
    var shots=[].slice.call(document.querySelectorAll('[data-shot]')), big=loupe.querySelector('img'), no=loupe.querySelector('[data-no]'), at=0;
    var pad2=function(n){return n<10?'0'+n:String(n);};
    function show(i){ at=(i+shots.length)%shots.length; var s=shots[at].querySelector('img'); big.src=s.src; big.alt=s.alt; no.textContent=pad2(at+1)+' / '+pad2(shots.length); }
    shots.forEach(function(b,i){ b.addEventListener('click',function(){ show(i); loupe.showModal(); click(); }); });
    loupe.querySelector('[data-close]').addEventListener('click',function(){ loupe.close(); });
    loupe.querySelectorAll('[data-step]').forEach(function(b){ b.addEventListener('click',function(){ show(at+Number(b.getAttribute('data-step'))); }); });
    loupe.addEventListener('keydown',function(e){ if(e.key==='ArrowRight') show(at+1); if(e.key==='ArrowLeft') show(at-1); });
    loupe.addEventListener('click',function(e){ if(e.target===loupe||e.target.classList.contains('loupe-in')) loupe.close(); });
  }
})();
`;

export function renderCuonPhimHtml(config: WeddingConfig, guestName = 'Quý Khách'): string {
  const v = buildView(config, guestName);
  const photos = pickPhotos(v);
  const g = v.groom;
  const b = v.bride;
  const roll = photos.slice(0, 10);
  const sheet = photos.slice(0, 12);
  const stamp = v.hasDate ? `'${v.yearStr.slice(2)} ${Number(v.month)} ${Number(v.day)}` : '';
  const pad = (n: number) => String(n).padStart(2, '0');

  const fam = (title: string, p: typeof g) =>
    p.father || p.mother ? `<div><h4>${title}</h4>${p.father ? `<p>Ông ${p.father}</p>` : ''}${p.mother ? `<p>Bà ${p.mother}</p>` : ''}</div>` : '';
  const family = fam('Nhà trai', g) + fam('Nhà gái', b);

  const row = (label: string, value: string) => (value ? `<dt>${label}</dt><dd>${value}</dd>` : '');

  const body = `
<div class="page">
  <div class="flash" aria-hidden="true"></div>
  <header class="cover" data-cover>
    ${photos[0] ? `<figure class="neg-frame" aria-hidden="true"><p class="edge"><span>SAFETY FILM 400</span><span>▸ 1A</span></p><div class="shot">${img(v.photos.hero || photos[0], '', '', true)}${stamp ? `<span class="date">${stamp}</span>` : ''}</div><p class="edge"><span>1</span><span>2</span></p></figure>` : ''}
    <p class="label">Phim cưới của</p>
    <h1 class="names">${g.name}<span>&amp;</span>${b.name}</h1>
    ${v.hasDate ? `<p class="when" aria-label="Ngày cưới ${v.day}/${v.month}/${v.yearStr}">${v.day} · ${v.month} · ${v.yearStr}</p>` : ''}
    <p class="guest">Gửi <b>${v.guest}</b></p>
    <button type="button" class="tap" data-open>Mở thiệp</button>
  </header>

  <main>
    ${roll.length >= 2 ? `<section class="roll" data-after-open style="padding-top:44px">
      <div class="roll-head"><span class="label">Roll 01 · ${roll.length} exp</span><span class="count" data-frame-count aria-live="polite">01 / ${pad(roll.length)}</span></div>
      <div class="strip">
        <div class="track" tabindex="0" role="region" aria-label="Dải phim ảnh cưới, lướt ngang để xem">
          ${roll.map((s, i) => `<figure class="frame"><span class="no" aria-hidden="true">${i + 1}  ▸ ${i + 1}A</span>${img(s, `Ảnh cưới ${i + 1}`)}${stamp ? `<span class="stamp" aria-hidden="true">${stamp}</span>` : ''}</figure>`).join('')}
        </div>
      </div>
      <div class="roll-nav"><button type="button" data-roll="-1" aria-label="Ảnh trước">${ARROW(-1)}</button><button type="button" data-roll="1" aria-label="Ảnh sau">${ARROW(1)}</button></div>
      <p class="hint">Lướt ngang để kéo phim</p>
    </section>` : '<span data-after-open></span>'}

    <section class="sec">
      <p class="label" data-reveal>Thư mời</p>
      <h2 class="h" data-reveal>Trân trọng kính mời<br/>bạn đến chung vui</h2>
      ${v.quote ? `<p class="quote" data-reveal>“${v.quote}”</p>` : ''}
      ${family ? `<div class="family" data-reveal>${family}</div>` : ''}
    </section>

    ${v.hasDate || v.venue ? `<section class="sec" style="padding-top:20px">
      <div class="lab" data-reveal>
        <h3><span>Phong bì tráng ảnh</span><span>№ ${v.day}${v.month}</span></h3>
        <dl>
          ${row('Khách', v.guest)}
          ${row('Lễ', `Thành hôn của ${g.fullName} &amp; ${b.fullName}`)}
          ${v.hasDate ? row('Ngày', `${v.weekday}, ${v.day}/${v.month}/${v.yearStr}`) : ''}
          ${row('Giờ', v.time)}
          ${row('Nơi', v.venue)}
          ${row('Địa chỉ', v.address)}
        </dl>
        ${v.mapUrl ? `<a class="btn" href="${v.mapUrl}" target="_blank" rel="noopener">Xem đường đi →</a>` : ''}
        <span class="stamp-box" aria-hidden="true">${STAMP}</span>
      </div>
      ${mapHtml(v)}
    </section>` : ''}

    ${v.iso ? `<section class="sec counter"><p class="label">Bộ đếm phim</p><h2 class="h">Còn lại đến ngày vui</h2>${countdownHtml(v)}</section>` : ''}

    ${sheet.length >= 3 ? `<section class="sec">
      <p class="label" data-reveal>Contact sheet</p>
      <h2 class="h" data-reveal>Bảng ảnh của hai đứa</h2>
      <div class="sheet" data-reveal>${sheet.map((s, i) => `<button type="button" data-shot aria-label="Xem lớn ảnh ${i + 1}">${img(s, `Ảnh cưới ${i + 1}`)}<span aria-hidden="true">${pad(i + 1)}A</span></button>`).join('')}</div>
    </section>
    <dialog class="loupe" aria-label="Xem ảnh lớn"><div class="loupe-in"><img src="" alt="" /><div class="loupe-bar"><button type="button" data-step="-1" aria-label="Ảnh trước">${ARROW(-1)}</button><span data-no></span><button type="button" data-step="1" aria-label="Ảnh sau">${ARROW(1)}</button><button type="button" data-close aria-label="Đóng">${CLOSE}</button></div></div></dialog>` : ''}

    ${v.hasDate || v.schedule.length ? `<section class="sec">
      <p class="label" data-reveal>Lịch tráng phim</p>
      ${v.hasDate ? `<div class="neg" data-reveal><p class="when">${v.weekday}, ${v.day}/${v.month}/${v.yearStr}</p>${v.lunar ? `<p class="lunar">${v.lunar}</p>` : ''}${calendarHtml(v)}</div>` : ''}
      ${scheduleHtml(v)}
    </section>` : ''}

    ${v.photos.walk || photos[1] ? `<section class="sec" style="padding-top:10px"><figure class="polaroid" data-reveal>${img(v.photos.walk || photos[1], `Ảnh cưới ${g.name} và ${b.name}`)}<figcaption>${g.name} &amp; ${b.name}</figcaption></figure></section>` : ''}

    <section class="sec"><p class="label">Phiếu hồi âm</p>${rsvpHtml(v)}</section>

    ${v.gifts.length ? `<section class="sec"><p class="label" data-reveal>Hộp mừng cưới</p>${giftsHtml(v)}</section>` : ''}

    <footer class="end">
      <div class="leader" aria-hidden="true">${LEADER}</div>
      <h2>Hết phim, cảm ơn bạn</h2>
      <p>${g.name} &amp; ${b.name}${v.hasDate ? ` · ${v.day}.${v.month}.${v.yearStr}` : ''}</p>
    </footer>
  </main>
</div>
<script>${SCRIPT}</script>`;

  return documentHtml({ title: `${g.name} &amp; ${b.name} - Thiệp cưới`, fonts: FONTS, css: CSS(), body, theme: CUON_PHIM_ID });
}
