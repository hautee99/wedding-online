import { InviteDetails, PartyInfo, PersonInfo, WeddingConfig } from '../types';
import { esc, escDeep, lunarText } from './shared';
import { KEEP_CLIP_JS, parseClip } from '../musicClip';
import { INVITATION_SVG, RINGS_SVG } from './weddingIcons';
import { originalPhotos } from './samples';
import { toneOf } from './ids';
import { SONG_HY_SHIFTS, shiftCss } from './tone';
import { SMOOTH_JS, SMOOTH_SRC } from './refresh';

/**
 * Mẫu Template HTML độc lập: Song Hỷ V2 Đỏ (Imperial Red & Gold)
 * Tái hiện trọn vẹn UI chuẩn, khung vòm Cung Đình, hiệu ứng Swiper 3D Coverflow Slide,
 * dập nổi mạ vàng, phong bì mở thư, và mã QR VietQR.
 */
export const SONG_HY_V2_DO_HTML = `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Trung Hiếu &amp; Thanh Hà - Thiệp Cưới Online (Song Hỷ V2 Đỏ)</title>
  
  <!-- Google Fonts: EB Garamond, Lora, Cinzel, Montserrat -->
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600&family=Be+Vietnam+Pro:wght@400;500;600;700&family=Dancing+Script:wght@600;700&family=Great+Vibes&family=Patrick+Hand&family=Sedgwick+Ave+Display&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css" />
  
  <!-- Swiper 11 CSS for 3D Coverflow Slide Animation -->
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/swiper@11/swiper-bundle.min.css" />

  <!-- Canvas Confetti -->
  <script src="https://cdn.jsdelivr.net/npm/canvas-confetti@1.9.2/dist/confetti.browser.min.js"></script>
  <!-- Swiper 11 JS -->
  <script src="https://cdn.jsdelivr.net/npm/swiper@11/swiper-bundle.min.js"></script>
  <!-- GSAP 3.13 + ScrollTrigger + SplitText (miễn phí từ 3.13) -->
  <script src="https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/gsap.min.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/ScrollTrigger.min.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/SplitText.min.js"></script>
  <!-- Cuộn mượt (chuột và bàn di), bật sau khi mở thiệp -->
  ${SMOOTH_SRC}
  ${SMOOTH_JS}
  <!-- Chẩn đoán 3D: mở thiệp với đuôi &debug3d=1 để xem vì sao cảnh 3D không hiện trên máy khách -->
  <script>
    (function () {
      var on = false;
      try { on = /[?&]debug3d=1/.test(window.parent.location.search + window.location.search); } catch (e) {}
      if (!on) return;
      var errs = [];
      window.addEventListener('error', function (e) { errs.push((e.message || 'lỗi tải') + (e.filename ? ' @' + e.filename.split('/').pop() + ':' + e.lineno : '')); }, true);
      window.addEventListener('unhandledrejection', function (e) { errs.push('promise: ' + (e.reason && (e.reason.message || e.reason))); });
      function gl2() {
        try { var c = document.createElement('canvas').getContext('webgl2'); if (!c) return 'không có'; var l = c.getExtension('WEBGL_lose_context'); if (l) l.loseContext(); return 'có'; } catch (e) { return 'lỗi ' + e.message; }
      }
      var g = gl2();
      function report() {
        var box = document.getElementById('__d3');
        if (!box) {
          box = document.createElement('pre');
          box.id = '__d3';
          box.style.cssText = 'position:fixed;left:6px;top:6px;z-index:2147483647;max-width:calc(100vw - 12px);margin:0;padding:8px;background:rgba(0,0,0,.82);color:#fff;font:11px/1.35 ui-monospace,monospace;white-space:pre-wrap;border-radius:6px;pointer-events:none';
          document.body.appendChild(box);
        }
        var door = document.querySelector('.photo-doors');
        box.textContent = [
          'UA: ' + navigator.userAgent.replace(/^Mozilla\\/5\\.0 /, '').slice(0, 120),
          'WebGL2: ' + g + ' | giảm chuyển động: ' + (matchMedia('(prefers-reduced-motion: reduce)').matches ? 'BẬT' : 'tắt'),
          'dpr: ' + devicePixelRatio + ' | khung: ' + innerWidth + 'x' + innerHeight,
          'file 3D: ' + (window.WeddingScene ? 'đã tải' : 'CHƯA tải' + (window.scene3dError ? ' (' + window.scene3dError + ')' : '')),
          'album 3D: ' + (document.querySelector('.album3d') ? 'có (' + document.querySelectorAll('.album3d-item').length + ' ảnh đang vẽ)' : 'không'),
          'cổng 3D: ' + (door ? (door.classList.contains('has-door3d') ? 'có' : 'không') + ' | canvas: ' + door.querySelectorAll('canvas').length : 'không có khung cổng'),
          'canvas toàn trang: ' + document.querySelectorAll('canvas').length,
          'lỗi: ' + (errs.length ? errs.slice(-4).join(' || ') : 'không')
        ].join('\\n');
      }
      window.addEventListener('load', function () {
        report();
        setInterval(report, 1500);
        // &auto=1: tự mở bìa rồi cuộn tới cánh cổng, để chụp màn hình là đọc được kết quả
        if (!/[?&]auto=1/.test(window.parent.location.search)) return;
        setTimeout(function () { var b = document.getElementById('btn-open-envelope'); if (b) b.click(); }, 2500);
        setTimeout(function () { var d = document.querySelector('.photo-doors'); if (d) d.scrollIntoView({ block: 'center' }); }, 9000);
      });
    })();
  </script>
  <!-- dotLottie player: phong bì mở, cánh hoa rơi, sao lấp lánh (file .lottie tự host ở /lottie) -->
  <script type="module">
    import { DotLottie } from 'https://cdn.jsdelivr.net/npm/@lottiefiles/dotlottie-web@0.38.2/+esm';
    window.DotLottie = DotLottie;
    window.dispatchEvent(new Event('dotlottie:ready'));
  </script>
  <!-- Three.js: cánh hoa và nhẫn cưới 3D (nguồn: lib/three/weddingScene.ts, build bằng bun run build:three) -->
  <script type="module">
    // Thiệp nằm trong iframe srcdoc: Safari (cả iPhone) không phân giải đường dẫn tương đối trong import(),
    // nên ghép đủ địa chỉ từ trang ngoài
    var origin3d = '';
    try { origin3d = window.parent.location.origin; } catch (e) {}
    if (!origin3d || origin3d === 'null') origin3d = location.origin && location.origin !== 'null' ? location.origin : '';
    import(origin3d + '/three/wedding-scene.js').then(function (m) {
      window.WeddingScene = m;
      window.dispatchEvent(new Event('scene3d:ready'));
    }).catch(function (err) {
      window.scene3dError = String(err && err.message || err);
      var rings = document.getElementById('rings3d');
      if (rings) rings.hidden = true;
    });
  </script>

  <style>
    :root {
      /* Design tokens (DESIGN.md · Maya & Arjun) */
      --font-family-display: 'Cormorant Garamond', 'Be Vietnam Pro', serif;
      --font-family-stack: 'Be Vietnam Pro', sans-serif;
      --font-weight-base: 500;
      --color-text-primary: #2a2420;
      --color-text-secondary: #8a7f74;
      --color-text-tertiary: #6b1e2b;
      --color-text-inverse: #fffdf8;
      --color-surface-base: #000000;
      --color-surface-strong: #f5f0e8;
      --radius-xs: 15px;
      --radius-sm: 999px;
      --shadow-1: rgba(107, 30, 43, 0.2) 0px 1px 2px 0px, rgba(107, 30, 43, 0.18) 0px 8px 20px 0px;
      --shadow-2: rgba(0, 0, 0, 0.1) 0px 2px 4px 0px, rgba(0, 0, 0, 0.05) 0px 1px 0px 0px, rgba(255, 255, 255, 0.15) 0px 0px 0px 1px;
      --motion-duration-instant: 200ms;
      /* Ảnh bao lì xì là ảnh đỏ: tông khác xoay sắc ảnh theo (xem tonedHtml) */
      --ienv-tint: hue-rotate(0deg);

      /* Biến của mẫu ánh xạ sang token */
      --bg-cream: var(--color-surface-strong);
      --card-cream: var(--color-text-inverse);
      --card-border-gold: rgba(107, 30, 43, 0.25);
      --crimson-red: var(--color-text-tertiary);
      --deep-red: var(--color-text-tertiary);
      --dark-red-bg: var(--color-text-tertiary);
      --gold-bright: var(--color-surface-strong);
      --gold-accent: var(--color-surface-strong);
      --text-dark: var(--color-text-primary);
      --text-muted: var(--color-text-primary);
    }

    /* Focus-visible bắt buộc (WCAG 2.2 AA) */
    :focus-visible {
      outline: 2px solid currentColor;
      outline-offset: 3px;
    }
    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after {
        animation-duration: 0.01ms !important;
        animation-iteration-count: 1 !important;
        transition-duration: 0.01ms !important;
      }
    }

    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      background: var(--bg-cream);
      color: var(--text-dark);
      font-family: var(--font-family-stack);
      min-height: 100vh;
      overflow-x: hidden;
      line-height: 1.6;
    }

    /* Ambient Rising 囍 Particles */
    .ambient-particles-container {
      position: absolute;
      inset: 0;
      pointer-events: none;
      overflow: hidden;
      z-index: 1;
    }
    .ambient-particle {
      position: absolute;
      user-select: none;
      pointer-events: none;
      animation: ambient-rise linear infinite;
    }
    @keyframes ambient-rise {
      0% {
        transform: translateY(0) translateX(0);
        opacity: 0;
      }
      15% {
        opacity: 0.85;
      }
      85% {
        opacity: 0.85;
      }
      100% {
        transform: translateY(-115vh) translateX(var(--sway, 0px));
        opacity: 0;
      }
    }

    /* Envelope Screen */
    .envelope-screen {
      position: fixed;
      inset: 0;
      z-index: 9999;
      background:
        radial-gradient(ellipse at 50% 45%, rgba(255, 253, 248, 0.9) 0%, rgba(255, 253, 248, 0) 60%),
        radial-gradient(ellipse at 50% 50%, var(--color-surface-strong) 55%, rgba(107, 30, 43, 0.14) 130%),
        var(--color-surface-strong);
      padding: 72px 0 96px; /* chừa thanh công cụ phía trên và thanh nhạc phía dưới */
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden auto; /* màn rất thấp: cuộn được tới nút Mở thiệp */
      transition: opacity 1.3s cubic-bezier(0.4, 0, 0.2, 1), transform 1.3s cubic-bezier(0.4, 0, 0.2, 1), visibility 1.3s;
    }
    .envelope-screen.opened {
      opacity: 0;
      visibility: hidden;
      transform: translateY(-100%);
      pointer-events: none;
    }
    .envelope-card-wrap {
      position: relative;
      z-index: 10;
      width: 90%;
      max-width: 440px;
      margin: auto;
    }
    .wax-seal-badge {
      position: absolute;
      top: 0;
      left: 50%;
      transform: translate(-50%, -50%);
      width: 68px;
      height: 68px;
      border-radius: 50%;
      background: radial-gradient(circle at 35% 30%, rgba(255, 253, 248, 0.2) 0%, rgba(255, 253, 248, 0) 45%), var(--color-text-tertiary);
      border: 3px solid var(--color-surface-strong);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 30;
      animation: seal-pulse 2s ease-in-out infinite;
      box-shadow: 0 4px 20px rgba(245, 240, 232, 0.5);
    }
    .wax-seal-badge span {
      font-size: 32px;
      color: var(--color-surface-strong);
      font-weight: bold;
    }
    @keyframes seal-pulse {
      0%, 100% {
        transform: translate(-50%, -50%) scale(1);
        box-shadow: 0 0 14px rgba(245, 240, 232, 0.4);
      }
      50% {
        transform: translate(-50%, -50%) scale(1.08);
        box-shadow: 0 0 28px rgba(245, 240, 232, 0.85);
      }
    }
    /* Lottie trên màn mở thiệp */
    .seal-stars-lottie {
      position: absolute;
      top: 0;
      left: 50%;
      width: 200px;
      height: 200px;
      transform: translate(-50%, -50%);
      z-index: -1; /* sao nằm sau thẻ, không đè lên chữ */
      pointer-events: none;
    }
    /* Phong bì mở thư: cùng chất liệu với thiệp bìa (đỏ rượu màu nước, viền kem, lót kem) */
    .env3d {
      --env-w: min(82vw, 340px);
      position: absolute;
      top: 50%;
      left: 50%;
      width: var(--env-w);
      height: calc(var(--env-w) * 11 / 16);
      margin-left: calc(var(--env-w) / -2);
      margin-top: calc(var(--env-w) * -11 / 32);
      perspective: 1000px;
      z-index: 20;
      display: none;
      pointer-events: none;
      filter: drop-shadow(0 2px 3px rgba(107, 30, 43, 0.3)) drop-shadow(0 22px 34px rgba(107, 30, 43, 0.32));
    }
    .env3d-back, .env3d-front, .env3d-flap, .env3d-flap svg {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      overflow: visible;
    }
    .env3d-back { z-index: 1; }
    .env3d-front { z-index: 3; }
    .env3d svg .shape-fill { fill: var(--color-text-tertiary); }
    .env3d svg .paper-fill { fill: var(--color-text-inverse); }
    .env3d svg .paper-line {
      fill: none;
      stroke: var(--color-text-tertiary);
      stroke-opacity: 0.35;
      stroke-width: 1;
    }
    .env3d svg .shape-line {
      fill: none;
      stroke: var(--color-surface-strong);
      stroke-opacity: 0.55;
      stroke-width: 1;
    }
    .env3d svg .liner-fill { fill: var(--color-surface-strong); }
    .env3d svg .liner-line {
      fill: none;
      stroke: var(--color-text-tertiary);
      stroke-opacity: 0.45;
      stroke-width: 1;
    }
    .env3d-flap {
      bottom: auto;
      height: 61.8%;
      z-index: 4;
      transform-origin: 50% 0;
      transform-style: preserve-3d;
    }
    .env3d-flap svg { backface-visibility: hidden; -webkit-backface-visibility: hidden; }
    .env3d-flap .flap-inner { transform: rotateX(180deg); }
    .env3d-letter {
      position: absolute;
      left: 6%;
      right: 6%;
      top: 6%;
      height: 88%;
      z-index: 2;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 6px;
      background: var(--color-surface-strong);
      border-radius: 4px;
      box-shadow: 0 1px 2px rgba(107, 30, 43, 0.2), 0 8px 20px rgba(107, 30, 43, 0.18);
      color: var(--color-text-tertiary);
      text-align: center;
    }
    .env3d-letter::before {
      content: '';
      position: absolute;
      inset: 8px;
      border: 1px solid rgba(107, 30, 43, 0.4);
      border-radius: 2px;
    }
    .env3d-letter-hy {
      font-family: var(--font-family-display);
      font-size: 34px;
      line-height: 1;
    }
    .env3d-letter-names {
      font-family: var(--font-family-display);
      font-weight: 700;
      font-size: 16px;
      letter-spacing: 1px;
      text-transform: uppercase;
      line-height: 1.2;
      padding: 0 18px;
    }
    .env3d-letter-names span { display: block; }
    .env3d-letter-eyebrow {
      font-family: var(--font-family-stack);
      font-size: 12px;
      font-weight: 600;
      letter-spacing: 3px;
      text-transform: uppercase;
      color: var(--color-text-primary);
    }
    .env3d-seal {
      position: absolute;
      top: 59%;
      left: 50%;
      width: 52px;
      height: 52px;
      margin: -26px 0 0 -26px;
      z-index: 5;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      background: radial-gradient(circle at 35% 30%, rgba(255, 253, 248, 0.25) 0%, rgba(255, 253, 248, 0) 45%), var(--color-text-tertiary);
      border: 3px solid rgba(107, 30, 43, 0.85);
      box-shadow: 0 0 0 1px rgba(255, 253, 248, 0.35) inset, 0 4px 12px rgba(107, 30, 43, 0.35);
      color: var(--color-surface-strong);
      font-size: 24px;
      font-weight: 700;
    }
    /* Three.js */
    .petals3d {
      position: fixed;
      inset: 0;
      width: 100%;
      height: 100%;
      z-index: 2; /* trên bìa: rơi phía sau thẻ */
      pointer-events: none;
    }
    .petals3d.is-burst { z-index: 10000; } /* lúc mở: bung ra trước phong bì */
    .envelope-screen.has-petals3d .ambient-particles-container { display: none; }
    .rings3d {
      position: relative;
      z-index: 2;
      width: 100%;
      max-width: 460px;
      height: min(260px, 60vw);
      margin: 0 auto 16px;
      pointer-events: none;
    }
    .seal3d {
      position: absolute;
      top: 0;
      left: 50%;
      width: 300px;
      height: 300px;
      margin: -150px 0 0 -150px;
      z-index: 31;
      pointer-events: none;
    }
    .seal3d.is-flying { position: fixed; z-index: 50; }
    .seal3d canvas, .lantern3d canvas, .silk3d canvas, .gift3d canvas, .date3d canvas, .fireworks3d canvas {
      display: block;
      width: 100%;
      height: 100%;
    }
    .has-seal3d .wax-seal-badge, .has-seal3d .seal-stars-lottie, .has-seal3d .env3d-seal { visibility: hidden; }
    .date3d { position: absolute; pointer-events: none; z-index: 2; }
    .giant-date-display { position: relative; }
    .giant-date-display > :not(.date3d) { transition: opacity 0.7s ease; }
    .giant-date-display.is-forming > :not(.date3d) { opacity: 0; }
    .lantern3d { position: absolute; inset: 0; z-index: -1; pointer-events: none; }
    .silk3d { position: absolute; inset: 0; pointer-events: none; }
    .lantern-btn {
      display: none;
      align-items: center;
      justify-content: center;
      min-height: 44px;
      margin-top: 28px;
      padding: 10px 28px;
      border: 1px solid var(--color-text-inverse);
      border-radius: var(--radius-sm);
      background: rgba(107, 30, 43, 0.72);
      color: var(--color-text-inverse);
      font: 500 14px/1.4 var(--font-family-stack);
      cursor: pointer;
      touch-action: manipulation;
      transition: background var(--motion-duration-instant) ease;
    }
    .has-lanterns .lantern-btn { display: inline-flex; }
    .lantern-btn:hover { background: var(--color-text-tertiary); }
    .lantern-btn:active { transform: scale(0.98); }
    .lantern-btn:focus-visible, .album3d-btn:focus-visible, .album3d:focus-visible {
      outline: 2px solid var(--color-text-inverse);
      outline-offset: 3px;
    }
    .gift3d { position: absolute; inset: -20px -30px 30px; pointer-events: none; }
    .gift3d.is-ready ~ .ienv-inner-wrap { visibility: hidden; }
    .fireworks3d { position: fixed; inset: 0; z-index: 9000; pointer-events: none; }
    .has-album3d .album-swiper { display: none; }
    .album3d {
      position: relative;
      width: calc(100% + 32px);
      margin: 16px -16px 0;
      height: 420px;
      overflow: hidden;
      cursor: grab;
      touch-action: pan-y;
      user-select: none;
      -webkit-user-select: none;
    }
    .album3d:active { cursor: grabbing; }
    .album3d-view { position: absolute; inset: 0; pointer-events: none; }
    .album3d-item {
      width: 220px;
      height: 330px;
      border-radius: var(--radius-xs);
      overflow: hidden;
      background: var(--color-text-primary);
      border: 2px solid rgba(245, 240, 232, 0.6);
    }
    .album3d-item img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .album3d-controls { display: flex; justify-content: center; gap: 12px; margin-top: 10px; }
    .album3d-btn {
      width: 44px;
      height: 44px;
      border: 1px solid rgba(245, 240, 232, 0.6);
      border-radius: var(--radius-sm);
      background: transparent;
      color: var(--color-text-inverse);
      font-size: 14px;
      cursor: pointer;
      touch-action: manipulation;
      transition: background var(--motion-duration-instant) ease;
    }
    .album3d-btn:hover { background: rgba(245, 240, 232, 0.16); }
    .album3d-btn:active { background: rgba(245, 240, 232, 0.28); }
    .rings3d[hidden], .floating-music-btn[hidden] { display: none; }
    .rings3d canvas { display: block; width: 100%; height: 100%; }
    .petals-lottie {
      position: fixed;
      inset: 0;
      width: 100%;
      height: 100%;
      z-index: 9000;
      pointer-events: none;
      transition: opacity 0.8s ease;
    }
    .petals-lottie.is-done { opacity: 0; }
    /* Thiệp bìa: giấy kem, vòng nguyệt quế đỏ rượu, tên chữ đứng in hoa */
    .envelope-card {
      position: relative;
      width: min(86vw, 360px);
      margin: 0 auto;
      padding: 44px 24px 28px;
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      background: var(--color-text-inverse);
      border-radius: var(--radius-xs, 15px);
      box-shadow: rgba(107, 30, 43, 0.2) 0px 1px 2px 0px, rgba(107, 30, 43, 0.18) 0px 8px 20px 0px;
      color: var(--color-text-tertiary);
    }
    .envelope-card::before {
      content: '';
      position: absolute;
      inset: 10px;
      border: 1px solid rgba(107, 30, 43, 0.22);
      border-radius: 9px;
      pointer-events: none;
    }
    .cover-eyebrow {
      font-family: var(--font-family-stack);
      font-size: 12px;
      font-weight: 600;
      letter-spacing: 3px;
      text-transform: uppercase;
      color: var(--color-text-primary);
      margin: 0;
    }
    .cover-eyebrow + .cover-eyebrow {
      color: var(--color-text-tertiary);
      letter-spacing: 2px;
      margin-top: 4px;
    }
    .envelope-title {
      position: relative;
      max-width: 68%;
      margin: 0;
      font-family: var(--font-family-display);
      font-weight: 700;
      font-size: clamp(14px, 8.6cqi, 23px);
      line-height: 1.1;
      letter-spacing: 1px;
      text-transform: uppercase;
      color: var(--color-text-tertiary);
      overflow-wrap: anywhere;
    }
    .envelope-title span { display: block; }
    .envelope-ampersand {
      font-size: 1.15em;
      font-weight: 500;
      margin: 2px 0;
    }
    .cover-date {
      display: grid;
      grid-template-columns: 1fr auto 1fr;
      align-items: center;
      width: 86%;
      margin: 8px 0 14px;
      color: var(--color-text-tertiary);
    }
    .cover-date-side {
      font-family: var(--font-family-stack);
      font-size: 12px;
      font-weight: 600;
      letter-spacing: 1px;
      line-height: 1.5;
      text-transform: uppercase;
      white-space: nowrap;
      padding: 6px 0;
    }
    .cover-date-side:first-child { border-right: 1px solid rgba(107, 30, 43, 0.4); padding-right: 12px; }
    .cover-date-side:last-child { border-left: 1px solid rgba(107, 30, 43, 0.4); padding-left: 12px; }
    .cover-date-day {
      font-family: var(--font-family-display);
      font-size: 44px;
      font-weight: 600;
      line-height: 1;
      padding: 0 12px;
    }
    .envelope-guest {
      font-family: var(--font-family-display);
      font-size: 19px;
      font-weight: 600;
      color: var(--color-text-primary);
      margin: 0 0 16px;
      line-height: 1.3;
      overflow-wrap: anywhere;
      text-wrap: balance;
    }
    @media (max-height: 740px) {
      .envelope-screen .envelope-card { padding: 40px 20px 18px; }
      .cover-date { margin: 4px 0 10px; }
      .envelope-guest { margin-bottom: 10px; }
      .envelope-screen .btn-open-envelope { margin-top: 0; }
    }
    @media (max-height: 600px) {
      .envelope-screen .envelope-guest { font-size: 16px; }
      .envelope-screen .envelope-card { padding-bottom: 14px; }
    }
    /* Điện thoại xoay ngang: khung vòm ảnh bên trái, thông tin bên phải */
    @media (max-height: 500px) and (orientation: landscape) {
      .envelope-screen { padding: 48px 0 84px; }
      .envelope-screen .envelope-card-wrap { max-width: 560px; }
      .envelope-screen .envelope-card {
        width: min(86vw, 540px);
        padding: 38px 24px 16px;
        display: grid;
        grid-template-columns: 1fr 1fr;
        justify-items: center;
        align-items: center;
        column-gap: 16px;
      }
      .envelope-screen .cover-arch { grid-column: 1; grid-row: 1 / span 5; width: 150px; margin: 0; }
      .envelope-screen .envelope-card > :not(.cover-arch) { grid-column: 2; }
      .envelope-screen .cover-eyebrow { letter-spacing: 1px; }
      .envelope-screen .cover-date { width: 100%; }
    }
    .btn-open-envelope {
      position: relative;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      background-color: var(--color-text-tertiary);
      color: var(--color-text-inverse);
      font-family: var(--font-family-stack);
      font-weight: 700;
      font-size: 1.1rem;
      padding: 13px 42px;
      border-radius: 9999px;
      border: none;
      cursor: pointer;
      box-shadow: rgba(107, 30, 43, 0.2) 0px 1px 2px 0px, rgba(107, 30, 43, 0.18) 0px 8px 20px 0px;
      transition: transform 0.25s ease, box-shadow 0.25s ease;
      overflow: hidden;
      margin-top: 10px;
    }
    .btn-open-envelope:focus-visible {
      outline: 2px solid var(--color-text-tertiary);
      outline-offset: 4px;
    }
    .btn-open-envelope:active { transform: scale(0.98); }
    .envelope-screen .ambient-particle { filter: opacity(0.3); }
    .btn-open-envelope:hover {
      transform: translateY(-2px) scale(1.03);
      box-shadow: rgba(107, 30, 43, 0.25) 0px 2px 4px 0px, rgba(107, 30, 43, 0.25) 0px 12px 26px 0px;
    }
    .btn-shine-bar {
      position: absolute;
      top: 0;
      width: 35px;
      height: 100%;
      background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.65), transparent);
      animation: shine 3s ease-in-out infinite;
      pointer-events: none;
    }
    @keyframes shine {
      0% { left: -100%; }
      25% { left: 160%; }
      100% { left: 160%; }
    }

    /* Top Section (Cream Parchment Background) */
    .top-hero-section {
      background: var(--bg-cream);
      position: relative;
      padding: 24px 16px 0;
      text-align: center;
    }

    /* Couple Names Top Bar */
    .top-couple-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      max-width: 440px;
      margin: 0 auto 20px;
      padding: 12px 10px;
      text-align: center;
    }
    .person-header-item {
      flex: 1;
    }
    .role-badge {
      display: block;
      font-family: var(--font-family-stack);
      font-size: 0.95rem;
      color: var(--crimson-red);
      margin-bottom: 2px;
    }
    .name-serif {
      font-family: var(--font-family-display);
      font-size: 1.35rem;
      font-weight: 700;
      letter-spacing: 1.5px;
      color: var(--crimson-red);
      text-transform: uppercase;
      line-height: 1.2;
    }
    .emblem-center {
      padding: 0 12px;
    }
    .double-hy-circle {
      width: 42px;
      height: 42px;
      border-radius: 50%;
      border: 1.5px solid var(--crimson-red);
      color: var(--crimson-red);
      font-size: 22px;
      font-weight: bold;
      display: flex;
      align-items: center;
      justify-content: center;
      line-height: 1;
    }

    /* Pagoda Arch Frame for Hero Photo */
    .pagoda-hero-wrap {
      width: 100%;
      max-width: 330px;
      margin: 0 auto;
      position: relative;
      z-index: 5;
      filter: drop-shadow(0 14px 28px rgba(0, 0, 0, 0.18));
    }
    .pagoda-hero-svg {
      width: 100%;
      height: auto;
      display: block;
    }

    /* Wavy Transition to Red Section */
    .wave-transition-wrap {
      position: relative;
      margin-top: -65px;
      z-index: 3;
      line-height: 0;
    }
    .wave-transition-svg {
      width: 100%;
      height: 120px;
      display: block;
    }

    /* Red Section (Imperial Crimson) */
    .red-body-section {
      background: var(--dark-red-bg);
      background-image: radial-gradient(circle at 50% 20%, var(--color-text-tertiary) 0%, var(--color-text-tertiary) 60%, var(--color-text-tertiary) 100%);
      position: relative;
      padding: 0 16px 60px;
      z-index: 4;
      margin-top: -1px;
    }

    /* Background Watermarks 囍 */
    .red-section-watermarks {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 420px;
      pointer-events: none;
      overflow: hidden;
      z-index: 1;
    }
    .watermark-hy {
      position: absolute;
      font-size: 180px;
      color: var(--color-text-tertiary);
      opacity: 0.35;
      user-select: none;
      line-height: 1;
    }
    .wm-left {
      left: -40px;
      top: -20px;
    }
    .wm-right {
      right: -40px;
      top: -20px;
    }

    /* Oriental Bracket Plaque Card (Bo góc giật cấp uốn lượn Cung Đình chuẩn ảnh mẫu) */
    .oriental-bracket-card {
      position: relative;
      background: transparent;
      border: 34px solid transparent;
      border-image-source: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200' viewBox='0 0 200 200'%3E%3Cpath d='M 60 1 L 140 1 A 24 24 0 0 0 175 25 L 175 36 A 24 24 0 0 1 199 60 L 199 140 A 24 24 0 0 1 175 164 L 175 175 A 24 24 0 0 0 140 199 L 60 199 A 24 24 0 0 0 25 175 L 25 164 A 24 24 0 0 1 1 140 L 1 60 A 24 24 0 0 1 25 36 L 25 25 A 24 24 0 0 0 60 1 Z' fill='%23FFFDF5' stroke='%23E5C38F' stroke-width='2'/%3E%3C/svg%3E");
      border-image-slice: 60 fill;
      filter: drop-shadow(0 16px 45px rgba(0, 0, 0, 0.45));
      max-width: 460px;
      margin: 0 auto 36px;
      text-align: center;
      color: var(--text-dark);
      z-index: 10;
      padding: 6px 12px;
      box-sizing: border-box;
    }
    .oriental-bracket-card::before {
      display: none;
    }

    /* Card Titles */
    .card-title-red {
      font-family: var(--font-family-display);
      font-size: 1.45rem;
      font-weight: 700;
      letter-spacing: 1.5px;
      color: var(--crimson-red);
      text-transform: uppercase;
      margin-bottom: 18px;
    }

    /* Family Section */
    .parents-two-col {
      display: grid;
      grid-template-columns: 1fr 1fr;
      position: relative;
      margin-top: 10px;
    }
    .col-divider {
      position: absolute;
      left: 50%;
      top: 10px;
      bottom: 10px;
      width: 1px;
      background: var(--card-border-gold);
      transform: translateX(-50%);
    }
    .parent-col {
      padding: 0 10px;
    }
    .parent-role {
      font-family: var(--font-family-stack);
      font-size: 0.95rem;
      color: var(--text-muted);
      margin-bottom: 2px;
    }
    .parent-name-red {
      font-family: var(--font-family-display);
      font-size: 1.15rem;
      font-weight: 700;
      color: var(--crimson-red);
      line-height: 1.35;
    }
    .child-subrole {
      font-size: 0.85rem;
      color: var(--color-text-primary);
      font-style: italic;
      margin-top: 12px;
    }
    .child-fullname {
      font-family: var(--font-family-display);
      font-size: 1.1rem;
      font-weight: 700;
      color: var(--crimson-red);
      letter-spacing: 0.5px;
      margin-top: 2px;
    }

    /* Wedding Party Section */
    .event-time-heading {
      font-family: var(--font-family-display);
      font-size: 1.05rem;
      font-weight: 700;
      color: var(--color-text-primary);
      letter-spacing: 0.8px;
      text-transform: uppercase;
      margin-bottom: 10px;
    }
    .time-day-row {
      display: flex;
      justify-content: space-around;
      max-width: 240px;
      margin: 0 auto 8px;
      font-family: var(--font-family-display);
      font-size: 1.15rem;
      font-weight: 700;
      color: var(--color-text-primary);
    }
    .giant-date-display {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 16px;
      margin: 8px 0;
    }
    .giant-day-num {
      font-family: var(--font-family-display);
      font-size: 4.2rem;
      font-weight: 700;
      line-height: 0.95;
      color: var(--crimson-red);
    }
    .giant-date-sep {
      width: 2px;
      height: 52px;
      background: var(--crimson-red);
    }
    .giant-month-year {
      text-align: left;
    }
    .giant-month-text, .giant-year-text {
      font-family: var(--font-family-display);
      font-size: 1.2rem;
      font-weight: 700;
      color: var(--crimson-red);
      letter-spacing: 1px;
      line-height: 1.25;
    }
    .lunar-date-text {
      font-size: 0.88rem;
      color: var(--color-text-primary);
      font-style: italic;
      margin: 8px 0 18px;
    }
    .reception-banquet-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      max-width: 260px;
      margin: 0 auto 16px;
    }
    .rb-label {
      font-family: var(--font-family-stack);
      font-size: 0.85rem;
      font-weight: 700;
      color: var(--color-text-primary);
      letter-spacing: 0.5px;
      text-transform: uppercase;
      margin-bottom: 2px;
    }
    .rb-time {
      font-family: var(--font-family-display);
      font-size: 1.55rem;
      font-weight: 700;
      color: var(--crimson-red);
    }

    /* Countdown Section */
    .countdown-heading {
      font-family: var(--font-family-display);
      font-size: 1.3rem;
      font-weight: 700;
      color: var(--crimson-red);
      letter-spacing: 1.5px;
      text-transform: uppercase;
      margin-top: 24px;
      margin-bottom: 12px;
    }
    .countdown-wrapper {
      display: flex;
      justify-content: center;
      gap: 12px;
      margin-bottom: 8px;
    }
    .cd-item {
      background: rgba(107, 30, 43, 0.08);
      border: 1px solid rgba(107, 30, 43, 0.2);
      border-radius: 12px;
      padding: 8px 12px;
      min-width: 62px;
      text-align: center;
    }
    .cd-num {
      font-family: var(--font-family-display);
      font-size: 1.8rem;
      font-weight: 700;
      color: var(--crimson-red);
      line-height: 1.1;
    }
    .cd-txt {
      font-family: var(--font-family-stack);
      font-size: 12px;
      font-weight: 600;
      color: var(--color-text-primary);
      letter-spacing: 0.5px;
    }

    /* Venue details inside Card */
    .venue-title-bold {
      font-family: var(--font-family-display);
      font-size: 1.25rem;
      font-weight: 700;
      color: var(--color-text-primary);
      margin-top: 14px;
    }
    .venue-address-text {
      font-size: 0.95rem;
      color: var(--color-text-primary);
      margin-bottom: 16px;
    }
    .btn-maps-link {
      min-height: 44px;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      background: var(--crimson-red);
      color: var(--color-text-inverse);
      padding: 9px 24px;
      border-radius: 9999px;
      text-decoration: none;
      font-family: var(--font-family-stack);
      font-weight: 700;
      font-size: 1rem;
      letter-spacing: 0.5px;
      transition: background 0.2s, transform 0.2s;
    }
    .btn-maps-link:hover {
      background: var(--color-text-tertiary);
      transform: translateY(-2px);
    }

    /* ALBUM ẢNH (3D Coverflow Slide Animation) */
    .album-section-wrap {
      max-width: 580px;
      margin: 10px auto 36px;
      text-align: center;
      position: relative;
    }
    .album-title-gold {
      font-family: var(--font-family-display);
      font-size: 1.7rem;
      font-weight: 700;
      color: var(--gold-bright);
      letter-spacing: 2.5px;
      text-transform: uppercase;
      margin-bottom: 8px;
      text-shadow: 0 2px 8px rgba(0, 0, 0, 0.6);
    }
    .album-swiper {
      width: 100%;
      padding: 30px 0 20px;
      overflow: hidden;
      perspective: 1200px;
    }
    .album-swiper .swiper-slide {
      width: 250px;
      height: 375px;
      border-radius: 20px;
      overflow: hidden;
      box-shadow: 0 16px 45px rgba(0, 0, 0, 0.7);
      transition: all 0.3s ease;
      background: var(--color-text-primary);
    }
    .album-swiper .swiper-slide img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      border-radius: 20px;
      display: block;
    }
    .slide-counter-gold {
      font-family: var(--font-family-display);
      font-size: 1.15rem;
      color: var(--gold-bright);
      letter-spacing: 2px;
      margin-top: 10px;
      font-weight: 600;
    }

    /* Timeline Section (Chuẩn UI Song Hỷ V2 Lịch Trình Ngày Cưới) */
    .timeline-container-v2 {
      position: relative;
      max-width: 400px;
      margin: 24px auto 14px;
      padding: 6px 0;
    }
    .timeline-vertical-line {
      position: absolute;
      top: 14px;
      bottom: 14px;
      left: 38%;
      width: 1.5px;
      background: var(--color-surface-strong);
      transform: translateX(-50%);
      z-index: 1;
    }
    .timeline-row-v2 {
      display: flex;
      align-items: center;
      position: relative;
      z-index: 2;
      margin-bottom: 24px;
    }
    .timeline-row-v2:last-child {
      margin-bottom: 0;
    }
    .timeline-time-col {
      width: 38%;
      display: flex;
      align-items: center;
      justify-content: flex-end;
      gap: 10px;
      padding-right: 18px;
      box-sizing: border-box;
    }
    .timeline-icon-box {
      width: 28px;
      height: 28px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .timeline-time-text {
      font-family: var(--font-family-display);
      font-size: 1.08rem;
      font-weight: 500;
      color: var(--color-text-primary);
      letter-spacing: 0.5px;
      white-space: nowrap;
    }
    .timeline-center-dot {
      position: absolute;
      left: 38%;
      top: 50%;
      transform: translate(-50%, -50%);
      width: 10px;
      height: 10px;
      border-radius: 50%;
      background: var(--color-text-tertiary);
      box-shadow: 0 0 0 1.5px var(--color-surface-strong);
      z-index: 3;
    }
    .timeline-desc-col {
      width: 62%;
      padding-left: 20px;
      text-align: left;
      font-family: var(--font-family-stack);
      font-size: 1.08rem;
      color: var(--color-text-primary);
      line-height: 1.35;
      box-sizing: border-box;
    }

    /* VietQR Box */
    .qr-card-container {
      background: var(--color-text-inverse);
      border-radius: 18px;
      padding: 20px;
      margin: 14px auto 8px;
      max-width: 320px;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
      border: 1px solid var(--color-surface-strong);
    }
    .qr-img {
      width: 180px;
      height: 180px;
      margin: 0 auto 10px;
      display: block;
      border-radius: 8px;
    }
    .bank-name-tag {
      font-family: var(--font-family-stack);
      font-weight: 700;
      color: var(--color-text-tertiary);
      font-size: 1.05rem;
    }
    .acc-name-tag {
      font-size: 0.95rem;
      font-weight: 600;
      color: var(--color-text-primary);
      margin-bottom: 6px;
    }
    .btn-copy-acc-btn {
      background: var(--crimson-red);
      color: var(--color-text-inverse);
      border: none;
      padding: 6px 16px;
      border-radius: 20px;
      font-size: 0.85rem;
      cursor: pointer;
      font-family: var(--font-family-stack);
      font-weight: 600;
      margin-top: 6px;
      transition: background 0.2s;
    }

    /* --------------------------------------------------------
       HỘP QUÀ MỪNG - 2 BAO LÌ XÌ THEO CHUẨN MẪU & POPUP QR
       -------------------------------------------------------- */
    .gift-box-section {
      text-align: center;
      margin: 45px auto 25px;
      position: relative;
      max-width: 480px;
      padding: 0 16px;
      z-index: 10;
    }
    .gift-box-note { max-width: 300px; margin: -6px auto 18px; text-align: center; font-family: 'Cormorant Garamond', serif; font-size: 17px; line-height: 1.5; color: var(--cv-gold-hi, #f3dfa6); }
    .gift-box-heading {
      font-family: var(--font-family-display);
      font-size: 2.1rem;
      font-weight: 700;
      letter-spacing: 4px;
      color: var(--color-surface-strong);
      text-transform: uppercase;
      margin-bottom: 24px;
      text-shadow: 0 2px 10px rgba(0, 0, 0, 0.5);
    }
    .ienv-btn {
      position: relative;
      width: 250px;
      height: 357px;
      cursor: pointer;
      outline: none;
      border: none;
      background: transparent;
      margin: 0 auto;
      display: block;
      user-select: none;
      -webkit-tap-highlight-color: transparent;
    }
    .ienv-inner-wrap {
      position: relative;
      width: 100%;
      height: 100%;
      display: flex;
      align-items: flex-end;
      justify-content: center;
      padding-bottom: 48px;
    }
    .ienv-sparkle {
      position: absolute;
      pointer-events: none;
      z-index: 20;
      top: 6%;
      left: 12%;
      color: var(--color-text-inverse);
      font-size: 20.9px;
      animation: ienv-twinkle 2.4s ease-in-out infinite;
    }
    .ienv-sparkle-2 {
      position: absolute;
      pointer-events: none;
      z-index: 20;
      top: 14%;
      right: 8%;
      color: var(--color-text-inverse);
      font-size: 15.2px;
      animation: ienv-twinkle 2.4s ease-in-out infinite 0.6s;
    }
    .ienv-sparkle-3 {
      position: absolute;
      pointer-events: none;
      z-index: 20;
      top: 34%;
      left: 3%;
      color: var(--color-text-inverse);
      font-size: 13.3px;
      animation: ienv-twinkle 2.4s ease-in-out infinite 1.2s;
    }
    .ienv-sparkle-4 {
      position: absolute;
      pointer-events: none;
      z-index: 20;
      top: 24%;
      right: 3%;
      color: var(--color-text-inverse);
      font-size: 13.3px;
      animation: ienv-twinkle 2.4s ease-in-out infinite 1.8s;
    }
    @keyframes ienv-twinkle {
      0%, 100% { transform: scale(0.75); opacity: 0.35; }
      50% { transform: scale(1.3); opacity: 1; filter: drop-shadow(0 0 8px var(--color-surface-strong)); }
    }
    .ienv-img-container {
      position: relative;
      width: 190px;
      height: 275px;
    }
    .ienv-shadow {
      position: absolute;
      pointer-events: none;
      left: 50%;
      bottom: -6px;
      width: 125.4px;
      height: 11px;
      margin-left: -62.7px;
      border-radius: 50%;
      background-color: rgba(0, 0, 0, 0.45);
      filter: blur(4px);
      z-index: 0;
      will-change: transform, opacity;
      animation: ienv-shadow-anim 4.2s ease-in-out infinite;
      transition: transform 0.4s ease, opacity 0.4s ease;
    }
    .ienv-back {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: contain;
      object-position: center bottom;
      transform-origin: 50% 100%;
      transform: translateX(20%) translateY(-10%) scale(-0.8, 0.8) rotate(-15deg);
      z-index: 1;
      filter: var(--ienv-tint) drop-shadow(rgba(0, 0, 0, 0.18) 0px 8px 14px);
      will-change: transform;
      animation: ienv-back-anim 4.5s ease-in-out infinite;
      transition: transform 0.4s cubic-bezier(0.2, 0.8, 0.2, 1), filter 0.4s ease;
    }
    .ienv-card {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: contain;
      object-position: center bottom;
      transform-origin: 50% 100%;
      transform: rotate(-10deg);
      z-index: 2;
      filter: var(--ienv-tint) drop-shadow(rgba(0, 0, 0, 0.22) 0px 10px 18px);
      will-change: transform;
      animation: ienv-card-anim 4.2s ease-in-out infinite;
      transition: transform 0.4s cubic-bezier(0.2, 0.8, 0.2, 1), filter 0.4s ease;
    }

    @keyframes ienv-card-anim {
      0%, 100% { transform: translateY(0px) rotate(-10deg); }
      50% { transform: translateY(-10px) rotate(-8deg); }
    }
    @keyframes ienv-back-anim {
      0%, 100% { transform: translateX(20%) translateY(-10%) scale(-0.8, 0.8) rotate(-15deg); }
      50% { transform: translateX(22%) translateY(-18%) scale(-0.8, 0.8) rotate(-12deg); }
    }
    @keyframes ienv-shadow-anim {
      0%, 100% { transform: scale(1); opacity: 0.45; }
      50% { transform: scale(0.85); opacity: 0.25; }
    }

    .ienv-btn:hover .ienv-card {
      transform: translateY(-14px) rotate(-6deg) scale(1.05);
      filter: var(--ienv-tint) drop-shadow(rgba(0, 0, 0, 0.35) 0px 16px 26px) drop-shadow(rgba(245, 240, 232, 0.4) 0px 0px 14px);
    }
    .ienv-btn:hover .ienv-back {
      transform: translateX(25%) translateY(-22%) scale(-0.82, 0.82) rotate(-18deg);
      filter: var(--ienv-tint) drop-shadow(rgba(0, 0, 0, 0.28) 0px 14px 22px);
    }
    .ienv-btn:hover .ienv-shadow {
      transform: scale(0.75);
      opacity: 0.2;
    }

    .ienv-hint {
      position: absolute;
      bottom: 0;
      left: 50%;
      transform: translateX(-50%);
      font-size: 0.88rem;
      font-weight: 500;
      white-space: nowrap;
      color: var(--color-surface-strong);
      font-family: var(--font-family-stack);
      letter-spacing: 1.2px;
      animation: ienv-breathe 2.4s ease-in-out infinite;
      transition: transform 0.2s ease, color 0.2s ease;
    }
    .ienv-btn:hover .ienv-hint {
      color: var(--color-text-inverse);
      transform: translateX(-50%) scale(1.1);
    }
    @keyframes ienv-breathe {
      0%, 100% { opacity: 0.85; transform: translateX(-50%) scale(1); }
      50% { opacity: 1; transform: translateX(-50%) scale(1.05); }
    }

    /* Seigaiha wave pattern */
    .seigaiha-pattern-wrap {
      width: 100%;
      height: 60px;
      overflow: hidden;
      margin-top: 24px;
      opacity: 0.35;
    }
    .seigaiha-pattern-svg {
      width: 100%;
      height: 100%;
    }

    /* POPUP MODAL MÃ VIETQR */
    .gift-popup-overlay {
      position: fixed;
      inset: 0;
      z-index: 999999;
      background: rgba(42, 36, 32, 0.82);
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 72px 20px 96px; /* chừa thanh công cụ và thanh nhạc */
      opacity: 0;
      visibility: hidden;
      pointer-events: none;
      transition: opacity 0.35s ease, visibility 0.35s ease;
    }
    .gift-popup-overlay.active {
      transition: opacity 0.35s ease, visibility 0s; /* hiện ngay để nhận focus */
      opacity: 1;
      visibility: visible;
      pointer-events: auto;
    }
    .gift-popup-card {
      background: var(--color-text-inverse);
      border: 2px solid var(--color-surface-strong);
      border-radius: 28px;
      padding: 34px 24px 28px;
      max-width: 420px;
      width: 100%;
      max-height: 100%;
      overflow-y: auto;
      text-align: center;
      position: relative;
      box-shadow: 0 25px 60px rgba(0, 0, 0, 0.65), 0 0 40px rgba(245, 240, 232, 0.35);
      transform: scale(0.85) translateY(20px);
      transition: transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
    }
    .gift-popup-overlay.active .gift-popup-card {
      transform: scale(1) translateY(0);
    }
    .gift-popup-close-btn {
      position: absolute;
      top: 10px;
      right: 10px;
      width: 44px;
      height: 44px;
      background: none;
      border: none;
      font-size: 2.2rem;
      line-height: 1;
      color: var(--color-text-tertiary);
      cursor: pointer;
      transition: transform 0.2s ease;
    }
    .gift-popup-close-btn:hover {
      transform: scale(1.2);
    }
    .gift-popup-emblem {
      font-size: 2.4rem;
      color: var(--color-text-tertiary);
      margin-bottom: 4px;
    }
    .gift-popup-title {
      font-family: var(--font-family-display);
      font-size: 1.8rem;
      color: var(--color-text-tertiary);
      font-weight: 700;
      margin-bottom: 6px;
    }
    .gift-popup-desc {
      font-size: 0.95rem;
      color: var(--color-text-primary);
      margin-bottom: 18px;
    }
    .gift-popup-qr-box {
      background: var(--color-text-inverse);
      border: 1px dashed var(--color-surface-strong);
      border-radius: 18px;
      padding: 20px 16px;
      margin-bottom: 16px;
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.05);
    }
    .gift-popup-bank-name {
      font-family: var(--font-family-stack);
      font-size: 0.92rem;
      font-weight: 700;
      color: var(--color-text-tertiary);
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    .gift-popup-owner-name {
      font-size: 0.85rem;
      color: var(--color-text-primary);
      margin-top: 2px;
      text-transform: uppercase;
    }
    .gift-popup-qr-img {
      width: 210px;
      height: 210px;
      object-fit: contain;
      margin: 14px auto;
      border-radius: 12px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
      display: block;
    }
    .gift-popup-acc-number {
      font-family: var(--font-family-stack);
      font-size: 1.35rem;
      font-weight: 700;
      color: var(--color-text-primary);
      letter-spacing: 2px;
      margin: 8px 0 12px;
    }
    .gift-popup-copy-btn {
      min-height: 44px;
      background: var(--color-text-tertiary);
      color: var(--color-text-inverse);
      border: none;
      padding: 10px 22px;
      border-radius: 24px;
      font-size: 0.95rem;
      cursor: pointer;
      font-family: var(--font-family-stack);
      font-weight: 600;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      transition: background 0.2s, transform 0.15s;
      box-shadow: 0 4px 14px rgba(107, 30, 43, 0.35);
    }
    .gift-popup-copy-btn:hover {
      background: var(--color-text-tertiary);
      transform: scale(1.04);
    }

    /* --------------------------------------------------------
       CINEMATIC BREAK - NGHỈ MẮT ĐIỆN ẢNH TRÀN MÀN HÌNH
       -------------------------------------------------------- */
    .cinematic-break-section {
      position: relative;
      width: calc(100% + 32px);
      margin-left: -16px;
      margin-right: -16px;
      margin-top: 40px;
      margin-bottom: 40px;
      height: 68vh;
      min-height: 460px;
      max-height: 640px;
      overflow: hidden;
      display: flex;
      align-items: center;
      justify-content: center;
      border-top: 1px solid rgba(245, 240, 232, 0.45);
      border-bottom: 1px solid rgba(245, 240, 232, 0.45);
      box-shadow: 0 15px 35px rgba(0, 0, 0, 0.55);
    }
    .cinematic-bg-img {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: center 30%;
      will-change: transform;
      animation: cinematic-slow-zoom 22s ease-in-out infinite alternate;
      filter: brightness(0.92) contrast(1.05);
    }
    @keyframes cinematic-slow-zoom {
      0% {
        transform: scale(1.02);
      }
      100% {
        transform: scale(1.12);
      }
    }
    .cinematic-overlay-gradient {
      position: absolute;
      inset: 0;
      background: linear-gradient(
        180deg,
        rgba(107, 30, 43, 0.8) 0%,
        rgba(42, 36, 32, 0.35) 25%,
        rgba(42, 36, 32, 0.35) 75%,
        rgba(107, 30, 43, 0.9) 100%
      );
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      padding: 24px 20px;
      z-index: 2;
    }
    /* Staggered Entrance Animation (Framer Motion style) */
    .cinematic-tag {
      opacity: 0.95;
      animation: cinematic-fade-up 0.8s cubic-bezier(0.16, 1, 0.3, 1) both;
    }
    .cinematic-quote {
      opacity: 1;
      animation: cinematic-fade-up 0.9s cubic-bezier(0.16, 1, 0.3, 1) 0.18s both;
    }
    .cinematic-signature-row {
      opacity: 1;
      animation: cinematic-fade-up 1s cubic-bezier(0.16, 1, 0.3, 1) 0.36s both;
    }
    @keyframes cinematic-fade-up {
      0% {
        opacity: 0;
        transform: translateY(26px) scale(0.97);
      }
      100% {
        opacity: 1;
        transform: translateY(0) scale(1);
      }
    }

    /* Hover Interaction (whileHover) */
    .cinematic-break-section:hover .cinematic-quote {
      transform: scale(1.02);
      text-shadow: 0 4px 20px rgba(0, 0, 0, 0.95), 0 0 16px rgba(245, 240, 232, 0.3);
      transition: transform 0.4s ease, text-shadow 0.4s ease;
    }
    .cinematic-break-section:hover .cinematic-bg-img {
      filter: brightness(0.96) contrast(1.08);
      transition: filter 0.5s ease;
    }

    .cinematic-tag {
      font-family: var(--font-family-stack);
      font-size: 0.76rem;
      letter-spacing: 5px;
      color: var(--color-surface-strong);
      text-transform: uppercase;
      margin-bottom: 14px;
      display: inline-flex;
      align-items: center;
      gap: 10px;
      text-shadow: 0 2px 8px rgba(0, 0, 0, 0.8);
    }
    .cinematic-tag::before,
    .cinematic-tag::after {
      content: "";
      width: 28px;
      height: 1px;
      background: linear-gradient(90deg, transparent, var(--color-surface-strong));
    }
    .cinematic-tag::after {
      background: linear-gradient(90deg, var(--color-surface-strong), transparent);
    }
    .cinematic-quote {
      font-family: var(--font-family-display);
      font-style: italic;
      font-size: 1.35rem;
      line-height: 1.65;
      color: var(--color-text-inverse);
      max-width: 440px;
      margin: 0 auto 16px;
      text-shadow: 0 3px 15px rgba(0, 0, 0, 0.95), 0 1px 4px rgba(0, 0, 0, 0.9);
      padding: 0 10px;
    }
    .cinematic-signature-row {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-top: 4px;
    }
    .cinematic-couple-signature {
      font-family: var(--font-family-display);
      font-size: 1.15rem;
      letter-spacing: 3px;
      color: var(--color-surface-strong);
      text-transform: uppercase;
      text-shadow: 0 2px 10px rgba(0, 0, 0, 0.9);
      font-weight: 600;
    }
    .cinematic-seal {
      font-size: 1rem;
      color: var(--color-surface-strong);
      opacity: 0.85;
    }

    /* Floating Music Toggle */
    .floating-music-btn {
      position: fixed;
      bottom: 96px; /* nằm trên thanh nhạc */
      right: 24px;
      width: 48px;
      height: 48px;
      border-radius: 50%;
      background: linear-gradient(135deg, var(--color-surface-strong) 0%, var(--color-surface-strong) 100%);
      color: var(--crimson-red);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.2rem;
      box-shadow: 0 6px 20px rgba(0, 0, 0, 0.5);
      cursor: pointer;
      z-index: 9990;
      border: 2px solid var(--color-text-inverse);
    }
    .floating-music-btn.playing {
      animation: spin-vinyl 4s linear infinite;
    }
    @keyframes spin-vinyl {
      100% { transform: rotate(360deg); }
    }

    /* Custom Toast */
    .custom-toast {
      position: fixed;
      top: 24px;
      left: 50%;
      transform: translateX(-50%) translateY(-30px);
      background: rgba(255, 255, 255, 0.95);
      color: var(--color-text-primary);
      padding: 12px 24px;
      border-radius: 30px;
      font-family: var(--font-family-stack);
      font-weight: 600;
      font-size: 0.9rem;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.4);
      z-index: 1000000; /* trên hộp quà, nếu không thông báo sao chép bị che */
      opacity: 0;
      pointer-events: none;
      transition: all 0.3s ease;
    }
    .custom-toast.active {
      transform: translateX(-50%) translateY(0);
      opacity: 1;
    }
    /* ẢNH TRONG ĐÈN LỒNG */
    .photo-lanterns {
      --lantern-red: color-mix(in srgb, var(--color-text-tertiary) 58%, #ff0000);
      position: relative;
      z-index: 2;
      max-width: 460px;
      margin: 0 auto 36px;
    }
    .lantern-row {
      position: relative;
      display: flex;
      justify-content: space-around;
      align-items: flex-start;
      margin: 0 -16px;
      padding: 0 16px;
    }
    .lantern-row + .lantern-row { margin-top: 16px; }
    .lantern-rope {
      position: absolute;
      inset: 0 0 auto;
      width: 100%;
      height: 48px;
      overflow: visible;
      pointer-events: none;
    }
    .lantern-rope path {
      fill: none;
      stroke: var(--color-surface-strong);
      stroke-width: 1.5;
      opacity: 0.6;
      vector-effect: non-scaling-stroke;
    }
    .photo-lantern {
      position: relative;
      width: 40%;
      max-width: 168px;
      min-height: 44px;
      padding: 0;
      border: 0;
      background: none;
      font: inherit;
      color: var(--color-text-inverse);
      cursor: pointer;
      display: block;
      transform-origin: 50% 0;
      animation: lantern-sway 5.6s ease-in-out infinite alternate;
      -webkit-tap-highlight-color: transparent;
    }
    .lantern-row.is-single .photo-lantern { width: 52%; max-width: 220px; }
    .photo-lantern:nth-of-type(2) { animation-duration: 6.4s; animation-delay: -2.5s; }
    .photo-lantern:focus-visible { outline: none; }
    .photo-lantern:focus-visible .lantern-body { outline: 2px solid var(--color-text-inverse); outline-offset: 4px; }
    @keyframes lantern-sway {
      from { transform: rotate(-1.8deg); }
      to { transform: rotate(1.8deg); }
    }
    .lantern-cord { display: block; width: 2px; height: 56px; margin: 0 auto; background: linear-gradient(transparent 0 30px, var(--color-surface-strong) 30px); opacity: 0.6; }
    .lantern-row.is-single .lantern-cord { height: 72px; }
    .lantern-cap {
      display: block;
      width: 42%;
      height: 10px;
      margin: 0 auto;
      border-radius: 2px;
      background: var(--color-surface-strong);
    }
    .lantern-body {
      position: relative;
      display: block;
      aspect-ratio: 4 / 5;
      border-radius: 46% / 24%;
      padding: 8px;
      background: var(--lantern-red);
      border: 1px solid var(--color-surface-strong);
      transition: box-shadow 1.2s ease;
    }
    .lantern-body img {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
      border-radius: 46% / 24%;
      transition: filter 1.4s ease, opacity 1.4s ease;
    }
    /* Nan đèn và bóng cong hai bên thân đèn */
    .lantern-body::after {
      content: '';
      position: absolute;
      inset: 8px;
      border-radius: 46% / 24%;
      pointer-events: none;
      background:
        linear-gradient(90deg, rgba(107, 30, 43, 0.6), transparent 16% 84%, rgba(107, 30, 43, 0.6));
    }
    .lantern-tassel {
      display: block;
      width: 10px;
      height: 40px;
      margin: 0 auto;
      background: repeating-linear-gradient(90deg, var(--lantern-red) 0 2px, transparent 2px 4px);
      border-top: 8px solid var(--color-surface-strong);
    }
    .photo-lantern.is-lit .lantern-body {
      box-shadow: 0 0 28px 2px rgba(245, 240, 232, 0.28);
    }
    .lanterns-wait .photo-lantern:not(.is-lit) img { filter: brightness(0.35) saturate(0.5); opacity: 0.35; }
    .photo-lantern:hover .lantern-body { box-shadow: 0 0 36px 6px rgba(245, 240, 232, 0.4); }
    .photo-lantern:active .lantern-body { box-shadow: 0 0 16px 0 rgba(245, 240, 232, 0.28); }

    /* Cửa 3D. "cats-layout" chừa chỗ cho mái và bậc thềm, "has-door3d" khi cảnh đang chạy */
    .cats-layout.photo-doors { padding: 128px 0 88px; }
    /* CỬA SONG HỶ */
    .photo-doors { position: relative; z-index: 2; margin: 0 auto 56px; padding: 32px 0; overflow: hidden; margin-inline: -16px; }
    .doors-frame {
      position: relative;
      width: 60%;
      max-width: 300px;
      aspect-ratio: 3 / 4;
      margin: 0 auto;
      perspective: 1100px;
      box-shadow: 0 0 0 6px var(--color-surface-strong), 0 0 60px rgba(245, 240, 232, 0.18);
    }
    .doors-photo {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      padding: 0;
      border: 0;
      overflow: hidden;
      background: var(--color-surface-strong);
      cursor: pointer;
    }
    .doors-photo img { display: block; width: 100%; height: 100%; object-fit: cover; }
    .doors-photo:hover img { filter: brightness(1.06); }
    .doors-photo:active img { filter: brightness(0.94); }
    .doors-photo:focus-visible { outline: 2px solid var(--color-text-inverse); outline-offset: 10px; }
    .door-leaf {
      position: absolute;
      top: 0;
      bottom: 0;
      width: 50%;
      background: color-mix(in srgb, var(--color-text-tertiary) 58%, #ff0000);
      box-shadow: inset 0 0 0 1px var(--color-surface-strong), inset 0 0 0 6px var(--color-text-tertiary), inset 0 0 0 7px rgba(245, 240, 232, 0.6);
      transform-style: preserve-3d;
      pointer-events: none;
      display: grid;
      place-items: center;
      overflow: visible;
    }
    .door-left { left: 0; transform-origin: 0 50%; transform: rotateY(-112deg); }
    .door-right { right: 0; transform-origin: 100% 50%; transform: rotateY(112deg); }
    .door-hy {
      font-size: 56px;
      line-height: 1;
      color: var(--color-surface-strong);
      backface-visibility: hidden;
      -webkit-backface-visibility: hidden;
    }

    .door3d canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
    .door3d { position: absolute; inset: 0; pointer-events: none; }
    .has-door3d .door-leaf { visibility: hidden; }
    .has-door3d .doors-frame { box-shadow: none; }

    /* XEM ẢNH LỚN */
    .photo-viewer {
      position: fixed;
      inset: 0;
      width: 100%;
      height: 100%;
      max-width: none;
      max-height: none;
      padding: 56px 16px 80px;
      border: 0;
      background: color-mix(in srgb, var(--color-text-primary) 96%, transparent);
      color: var(--color-text-inverse);
    }
    .photo-viewer[open] { display: grid; grid-template-rows: minmax(0, 1fr); place-items: center; }
    .photo-viewer img { max-width: 100%; max-height: 100%; object-fit: contain; }
    .photo-viewer button {
      position: absolute;
      min-width: 48px;
      min-height: 48px;
      border: 0;
      background: none;
      color: inherit;
      font: 500 14px var(--font-family-stack);
      cursor: pointer;
    }
    .photo-viewer button:hover { text-decoration: underline; }
    .photo-viewer button:active { opacity: 0.7; }
    .photo-viewer button[hidden] { display: none; }
    .viewer-close { top: 4px; left: 16px; /* góc phải đã có nút trái tim của trang ngoài */ padding: 0 12px; }
    .viewer-prev { bottom: 16px; left: 16px; padding: 0 12px; }
    .viewer-next { bottom: 16px; right: 16px; padding: 0 12px; }
    .viewer-note { position: absolute; bottom: 28px; left: 96px; right: 96px; text-align: center; font-size: 14px; margin: 0; }
    @media (prefers-reduced-motion: reduce) {
      .photo-lantern { animation: none; }
    }

    /* Chừa chỗ cho thanh công cụ cố định ở góc trên */
    @media (max-width: 640px) {
      .top-hero-section { padding-top: 76px; }
    }
  </style>
  <!-- Nét vẽ tay: cỡ chữ và kiểu dáng theo hau-profile, giữ màu Song Hỷ -->
  <style>
    /* Marker chỉ dùng cho tiêu đề: số 0 của phông này có gạch chéo, dễ đọc nhầm giờ và ngày */
    :root {
      --font-marker: 'Sedgwick Ave Display', 'Patrick Hand', cursive;
      --font-hand: 'Dancing Script', 'Patrick Hand', cursive;
      --font-family-display: var(--font-hand);
      --font-family-stack: 'Patrick Hand', 'Be Vietnam Pro', sans-serif;
      --hand-xs: 16px;
      --hand-sm: 18px;
      --hand-md: 20px;
      --hand-lg: 24px;
      --hand-xl: 30px;
      --hand-title: 40px;
      --hand-hero: 52px;
      --sketch-box: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='240' fill='none' stroke='%232a2420' stroke-linecap='round'%3E%3Cpath d='M3 12C60 8 150 13 236 9M10 3C13 70 7 160 11 237M231 4C228 80 233 170 229 236M4 230C80 233 160 227 237 231' stroke-width='2'/%3E%3Cpath d='M8 15C80 12 170 10 232 13M14 8C11 90 14 170 13 233M227 9C230 90 226 160 231 233M9 226C90 229 170 231 233 227' stroke-width='.9' opacity='.6'/%3E%3C/svg%3E");
      --sketch-line: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 300 10' preserveAspectRatio='none' fill='none' stroke='%236b1e2b' stroke-linecap='round'%3E%3Cpath d='M3 6C50 2 110 7 170 4S260 3 297 5' stroke-width='2.4'/%3E%3Cpath d='M18 8C90 5 190 9 280 7' stroke-width='1' opacity='.7'/%3E%3C/svg%3E");
      --brush: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 56' preserveAspectRatio='none'%3E%3Cpath d='M5 8C40 2 70 6 110 3S170 5 196 4L193 14L199 22L194 35L198 49C160 54 120 49 84 53S30 49 3 52L6 40L1 30L6 18Z' fill='%236b1e2b'/%3E%3C/svg%3E");
      --brush-paper: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 56' preserveAspectRatio='none'%3E%3Cpath d='M5 8C40 2 70 6 110 3S170 5 196 4L193 14L199 22L194 35L198 49C160 54 120 49 84 53S30 49 3 52L6 40L1 30L6 18Z' fill='%23fffdf8'/%3E%3C/svg%3E");
    }
    body { font-size: var(--hand-sm); line-height: 1.4; }
    /* Khung che của SplitText: chừa chỗ cho dấu tiếng Việt và nét hất */
    .js-anim [style*="overflow: clip"], .split-line-mask { padding: 0.3em 0.12em !important; margin: -0.3em -0.12em !important; }
    .red-body-section { overflow-x: clip; }

    /* Bìa */
    .envelope-screen .envelope-card, .oriental-bracket-card {
      border: 14px solid transparent;
      border-image: var(--sketch-box) 24 stretch;
      border-radius: 0;
      background: var(--color-text-inverse);
      background-clip: padding-box;
      box-shadow: none;
      filter: none;
    }
    .envelope-screen .envelope-card, .oriental-bracket-card { background-clip: border-box; }
    .envelope-screen .envelope-card { padding: 34px 12px 16px; }
    .envelope-screen .envelope-card::before { content: none; }
    .cover-eyebrow { font: 600 var(--hand-lg)/1.15 var(--font-hand); letter-spacing: 0; text-transform: none; }
    .cover-eyebrow + .cover-eyebrow { letter-spacing: 0; margin-top: 0; }
    .envelope-screen .cover-eyebrow { letter-spacing: 0; }
    /* Ảnh cưới trong khung vòm vẽ tay, dấu 囍 đậu trên đỉnh vòm */
    .envelope-screen .envelope-card { padding-top: 20px; }
    .cover-arch { width: clamp(132px, calc((100dvh - 540px) * 0.8), 232px); max-width: 80%; margin: 0 auto 4px; }
    .cover-arch svg { display: block; width: 100%; height: auto; overflow: visible; }
    .cover-arch-fill { fill: var(--color-text-tertiary); }
    .cover-arch-hy { fill: var(--color-surface-strong); font: 700 110px/1 var(--font-family-display), serif; }
    .cover-arch-line { fill: none; stroke: var(--color-text-tertiary); stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; }
    .envelope-title { font: 700 clamp(28px, 8.6vw, 36px)/1.15 var(--font-hand); letter-spacing: 0; text-transform: none; max-width: 100%; margin-top: 2px; text-wrap: balance; }
    .envelope-title span { display: inline-block; max-width: 100%; }
    .envelope-title .envelope-ampersand { font-size: 0.7em; margin: 0 0.25em; }
    .cover-date-side { font: 400 var(--hand-sm)/1.2 var(--font-family-stack); letter-spacing: 0; text-transform: none; }
    .cover-date-day { font: 700 48px/1 var(--font-hand); }
    .envelope-screen .envelope-guest { font: 600 var(--hand-lg)/1.2 var(--font-hand); }
    .btn-open-envelope, .btn-maps-link, .gift-popup-copy-btn {
      border-radius: 0;
      border: 0;
      background: var(--brush) center / 100% 100% no-repeat;
      box-shadow: none;
      font: 600 var(--hand-lg)/1.1 var(--font-hand);
      letter-spacing: 0;
      min-height: 52px;
      padding: 10px 32px;
      rotate: -0.8deg;
    }
    .btn-open-envelope:hover, .btn-maps-link:hover, .gift-popup-copy-btn:hover { background: var(--brush) center / 100% 100% no-repeat; box-shadow: none; transform: translateY(-2px); }
    .btn-open-envelope:active, .btn-maps-link:active, .gift-popup-copy-btn:active { transform: scale(0.98); }
    .btn-open-envelope i, .btn-maps-link i, .gift-popup-copy-btn i { font-size: 16px; }
    .btn-shine-bar { display: none; }
    .env3d-letter-eyebrow { font-family: var(--font-hand); letter-spacing: 0; text-transform: none; }
    .env3d-letter-names { font-family: var(--font-hand); letter-spacing: 0; text-transform: none; }

    /* Đầu thiệp */
    .role-badge { font: 400 var(--hand-sm)/1.2 var(--font-family-stack); margin: 0; }
    .name-serif { font: 700 clamp(28px, 8.6vw, 38px)/1.3 var(--font-hand); letter-spacing: 0; text-transform: none; overflow-wrap: anywhere; }
    .emblem-center { padding: 0 4px; }
    .top-couple-header { padding: 12px 0; }
    .pagoda-hero-wrap { filter: none; rotate: 1deg; }

    /* Thẻ giấy */
    .oriental-bracket-card { padding: 26px 16px 30px; rotate: -0.4deg; }
    .oriental-bracket-card:nth-of-type(even) { rotate: 0.4deg; }
    .card-title-red, .album-title-gold, .countdown-heading, .gift-box-heading, .gift-popup-title {
      font: 400 var(--hand-title)/1.28 var(--font-marker);
      letter-spacing: 0;
      text-transform: uppercase;
      text-shadow: none;
    }
    .card-title-red { display: inline-block; padding: 0 8px 12px; margin-bottom: 16px; background: var(--sketch-line) center bottom / 100% 10px no-repeat; }
    .countdown-heading { font-size: 34px; }
    .gift-box-heading { font-size: var(--hand-title); }
    .parent-role, .child-subrole { font: 400 var(--hand-sm)/1.3 var(--font-family-stack); }
    .parent-name-red { font: 600 22px/1.25 var(--font-hand); }
    .child-fullname { font: 700 var(--hand-lg)/1.15 var(--font-hand); letter-spacing: 0; }
    .parent-col { padding: 0 8px; min-width: 0; overflow-wrap: anywhere; }
    .event-time-heading { font: 600 var(--hand-lg)/1.2 var(--font-hand); letter-spacing: 0; text-transform: none; }
    .time-day-row { font: 400 22px/1.3 var(--font-family-stack); }
    .giant-day-num { font: 700 88px/0.95 var(--font-hand); }
    .giant-month-text, .giant-year-text { font: 700 26px/1.15 var(--font-hand); letter-spacing: 0; }
    .lunar-date-text { font: 400 var(--hand-sm)/1.3 var(--font-family-stack); }
    .rb-label { font: 400 var(--hand-sm)/1.2 var(--font-family-stack); letter-spacing: 0; text-transform: none; }
    .rb-time { font: 400 34px/1.1 var(--font-family-stack); }
    .cd-item { background: var(--sketch-line) center bottom / 100% 8px no-repeat; border: 0; border-radius: 0; padding: 0 4px 12px; min-width: 56px; }
    .cd-num { font: 400 38px/1 var(--font-family-stack); }
    .cd-txt { font: 400 var(--hand-xs)/1.2 var(--font-family-stack); letter-spacing: 0; }
    .venue-title-bold { font: 700 26px/1.15 var(--font-hand); margin-bottom: 4px; }
    .venue-address-text { font-size: var(--hand-sm); }
    .timeline-time-text { font: 400 var(--hand-lg)/1.1 var(--font-family-stack); letter-spacing: 0; }
    .timeline-desc-col { font: 400 var(--hand-md)/1.25 var(--font-family-stack); }
    .timeline-vertical-line { background: none; width: 0; border-left: 2px dashed rgba(107, 30, 43, 0.45); }
    .timeline-center-dot { box-shadow: 0 0 0 3px var(--color-text-inverse); }

    /* Ảnh như ảnh in: viền giấy, hơi nghiêng */
    .album-swiper .swiper-slide, .album3d-item {
      background: var(--color-text-inverse);
      border: 8px solid var(--color-text-inverse);
      border-bottom-width: 30px;
      border-radius: 0;
      box-shadow: rgba(0, 0, 0, 0.18) 0 6px 18px;
    }
    .album-swiper .swiper-slide img { border-radius: 0; }
    .slide-counter-gold { font: 700 22px/1.2 var(--font-hand); letter-spacing: 0; }
    .cinematic-break-section { box-shadow: none; border: 0; }
    .cinematic-tag { font: 600 var(--hand-lg)/1.2 var(--font-hand); letter-spacing: 0; text-transform: none; }
    .cinematic-tag::before, .cinematic-tag::after { content: none; }
    .cinematic-quote { font: 600 24px/1.35 var(--font-hand); }
    .cinematic-seal { display: none; }
    .cinematic-couple-signature { font: 700 32px/1.2 var(--font-hand); letter-spacing: 0; text-transform: none; }
    .lantern-btn {
      border: 0;
      border-radius: 0;
      background: var(--brush-paper) center / 100% 100% no-repeat;
      color: var(--color-text-tertiary);
      font: 600 22px/1.1 var(--font-hand);
      letter-spacing: 0;
      padding: 10px 26px;
      box-shadow: none;
      backdrop-filter: none;
      -webkit-backdrop-filter: none;
      rotate: -1deg;
    }
    .lantern-btn:hover { background: var(--brush-paper) center / 100% 100% no-repeat; translate: 0 -2px; }

    /* Hộp quà, thông báo, xem ảnh */
    .ienv-hint { font: 600 22px/1.2 var(--font-hand); letter-spacing: 0; }
    .gift-popup-overlay { backdrop-filter: none; -webkit-backdrop-filter: none; }
    .gift-popup-card { border: 14px solid transparent; border-image: var(--sketch-box) 24 stretch; border-radius: 0; box-shadow: none; padding: 20px 12px; }
    .gift-popup-desc { font-size: var(--hand-sm); line-height: 1.35; }
    .gift-popup-qr-box { border: 0; border-radius: 0; box-shadow: none; padding: 4px; background: none; }
    .gift-popup-qr-img { border-radius: 0; box-shadow: none; }
    .gift-popup-bank-name, .gift-popup-owner-name { font: 400 var(--hand-sm)/1.3 var(--font-family-stack); letter-spacing: 0; }
    /* Số tài khoản giữ phông thường để khách không đọc nhầm số */
    .gift-popup-acc-number { font: 600 22px/1.3 'Be Vietnam Pro', sans-serif; letter-spacing: 1px; }
    .gift-popup-copy-btn { font-size: 20px; padding: 10px 20px; }
    .custom-toast { border-radius: 0; box-shadow: none; background: var(--brush-paper) center / 100% 100% no-repeat; font-size: var(--hand-sm); font-weight: 400; padding: 14px 28px; }
    .photo-viewer button, .viewer-note { font: 600 22px/1.2 var(--font-hand); }
    footer p { font-size: var(--hand-md) !important; }
    footer p:last-child { font: 700 34px/1.2 var(--font-hand) !important; letter-spacing: 0 !important; }

    /* Hình vẽ tay bằng SVG thay cho khối CSS */
    .hd-defs { position: absolute; width: 0; height: 0; overflow: hidden; }
    .hd-blossom { display: block; width: 1em; height: 1em; --hd-petal: currentColor; --hd-heart: var(--color-text-inverse); }
    .ambient-particle { animation-direction: reverse !important; }
    .double-hy-circle { width: 46px; height: 46px; border: 0; border-radius: 0; background: none; rotate: -4deg; }
    .hd-seal-svg { display: block; width: 100%; height: 100%; --hd-ink: var(--color-text-tertiary); overflow: visible; }
    .pagoda-hero-wrap { position: relative; }
    .hero-sprig { position: absolute; width: 50%; max-width: 170px; left: -9%; top: -3%; rotate: -12deg; pointer-events: none;
      --hd-branch: var(--color-text-primary); --hd-petal: color-mix(in srgb, var(--color-text-tertiary) 52%, var(--color-text-inverse)); --hd-heart: var(--color-text-tertiary); }
    .watermark-hy { width: 220px; height: auto; font-size: 0; opacity: 0.16; top: 24px;
      --hd-branch: var(--color-surface-strong); --hd-petal: var(--color-surface-strong); --hd-heart: var(--color-text-tertiary); }
    .wm-left { left: -56px; }
    .wm-right { right: -56px; top: 150px; }
    .timeline-vertical-line { border: 0; width: 6px; background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 6 400' preserveAspectRatio='none'%3E%3Cpath d='M3 2C4.4 50 1.8 96 3.3 150S2.1 250 3.6 300S2.4 370 3 398' fill='none' stroke='%236b1e2b' stroke-opacity='.5' stroke-width='1.6' stroke-linecap='round' stroke-dasharray='10 7' vector-effect='non-scaling-stroke'/%3E%3C/svg%3E") center / 6px 100% no-repeat; }
    .timeline-center-dot { width: 18px; height: 18px; border-radius: 0; box-shadow: none; background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='-12 -12 24 24'%3E%3Cg fill='%236b1e2b'%3E%3Cpath d='M0 -1.4C-3.4 -2.8 -4.6 -8.2 -1.6 -10.3C-.7 -9.2 .5 -9.5 1.1 -10.6C4.5 -8.4 3.5 -3 0 -1.4Z' transform='rotate(0)'/%3E%3Cpath d='M0 -1.4C-3.4 -2.8 -4.6 -8.2 -1.6 -10.3C-.7 -9.2 .5 -9.5 1.1 -10.6C4.5 -8.4 3.5 -3 0 -1.4Z' transform='rotate(73)'/%3E%3Cpath d='M0 -1.4C-3.4 -2.8 -4.6 -8.2 -1.6 -10.3C-.7 -9.2 .5 -9.5 1.1 -10.6C4.5 -8.4 3.5 -3 0 -1.4Z' transform='rotate(142)'/%3E%3Cpath d='M0 -1.4C-3.4 -2.8 -4.6 -8.2 -1.6 -10.3C-.7 -9.2 .5 -9.5 1.1 -10.6C4.5 -8.4 3.5 -3 0 -1.4Z' transform='rotate(216)'/%3E%3Cpath d='M0 -1.4C-3.4 -2.8 -4.6 -8.2 -1.6 -10.3C-.7 -9.2 .5 -9.5 1.1 -10.6C4.5 -8.4 3.5 -3 0 -1.4Z' transform='rotate(289)'/%3E%3C/g%3E%3Ccircle r='2.3' fill='%23f5f0e8'/%3E%3C/svg%3E") center / contain no-repeat; }
    .timeline-row-v2:nth-child(odd) .timeline-center-dot { rotate: 24deg; }
    .gift-popup-emblem { width: 48px; height: 48px; margin: 0 auto 6px; rotate: 3deg; font-size: 0; }
    .footer-mark { position: relative; width: 52px; height: 52px; margin: 0 auto 10px; rotate: -3deg; }
    .footer-mark .hd-seal-svg { --hd-ink: var(--color-surface-strong); }
    .footer-sprig { position: absolute; width: 120px; left: 34px; top: -26px; rotate: 8deg;
      --hd-branch: var(--color-surface-strong); --hd-petal: var(--color-text-inverse); --hd-heart: var(--color-text-tertiary); opacity: 0.85; }

    /* Đèn lồng ảnh vẽ bằng SVG, ảnh cắt theo dáng đèn */
    .photo-lantern { aspect-ratio: 120 / 200; margin-top: 24px; width: 44%; max-width: 184px; }
    .lantern-row.is-single .photo-lantern { width: 56%; max-width: 236px; }
    .lantern-row.is-single .photo-lantern { margin-top: 32px; }
    .lantern-art { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; pointer-events: none; }
    .lantern-art-back { transition: filter 1.2s ease; }
    .photo-lantern .lantern-body { position: absolute; left: 8.33%; top: 19%; width: 83.34%; height: 58%; aspect-ratio: auto; padding: 0; border: 0; border-radius: 0; background: none; box-shadow: none !important; clip-path: url(#hd-lantern-clip); }
    .photo-lantern .lantern-body img { border-radius: 0; }
    .photo-lantern .lantern-body::after { content: none; }
    .photo-lantern.is-lit .lantern-art-back { filter: drop-shadow(0 0 16px rgba(255, 196, 120, 0.5)); }
    .photo-lantern:hover .lantern-art-back { filter: drop-shadow(0 0 22px rgba(255, 196, 120, 0.65)); }
    .photo-lantern:focus-visible { outline: 2px solid var(--color-text-inverse); outline-offset: 6px; }
    .photo-lantern:focus-visible .lantern-body { outline: none; }
    @media (prefers-reduced-motion: reduce) { .ambient-particle { display: none; } }

    @media (max-width: 360px) {
      .oriental-bracket-card { padding-left: 8px; padding-right: 8px; }
      .parent-name-red { font-size: 20px; }
      .card-title-red { font-size: 34px; }
    }
    @media (max-height: 740px) {
      .envelope-screen .envelope-card { padding: 18px 12px 8px; }
      .cover-eyebrow, .envelope-screen .envelope-guest { font-size: 20px; }
      .cover-date-day { font-size: 42px; }
    }
    @media (max-height: 500px) and (orientation: landscape) {
      .envelope-screen .envelope-card { padding: 24px 16px 8px; }
    }

    /* ===== Bìa kiểu thiệp in truyền thống: giấy đỏ son hoa văn chỉ vàng, thẻ ngà viền vàng kép,
       chữ serif in hoa giãn chữ, tên đôi viết thư pháp, icon nhẫn và thiệp mời (SVG Repo) ===== */
    .envelope-screen {
      --cv-red: #7a1521; --cv-red-2: #5c0e18; --cv-gold: #b8914a; --cv-gold-ink: #85642a; --cv-gold-hi: #ecd09a; --cv-ivory: #fdf9f1;
      background: radial-gradient(ellipse 90% 70% at 50% 42%, #9a2230 0%, var(--cv-red) 48%, var(--cv-red-2) 100%);
    }
    .envelope-screen::before {
      content: ''; position: absolute; inset: 0; pointer-events: none; opacity: .13;
      background: url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='64' height='64'><g fill='none' stroke='%23e9c98a' stroke-width='1'><path d='M32 6L58 32L32 58L6 32Z'/><path d='M32 20L44 32L32 44L20 32Z'/><circle cx='0' cy='0' r='4'/><circle cx='64' cy='0' r='4'/><circle cx='0' cy='64' r='4'/><circle cx='64' cy='64' r='4'/></g></svg>") center / 64px 64px;
    }
    .envelope-screen .envelope-card {
      border: 0; border-image: none; border-radius: 2px;
      background: radial-gradient(ellipse at 50% 0%, #fffdf8 0%, var(--cv-ivory) 55%, #f6eedf 100%);
      box-shadow: 0 1px 2px rgba(40, 4, 10, .35), 0 30px 60px -24px rgba(30, 2, 8, .75);
      padding: 34px 26px 26px; color: var(--cv-red);
    }
    /* Khung chỉ vàng kép */
    .envelope-screen .envelope-card::before {
      content: ''; position: absolute; inset: 9px; border: 1px solid var(--cv-gold); border-radius: 0; pointer-events: none;
      box-shadow: inset 0 0 0 3px var(--cv-ivory), inset 0 0 0 4px rgba(184, 145, 74, .55);
    }
    /* Hoa góc */
    .envelope-screen .envelope-card::after {
      content: ''; position: absolute; inset: 4px; pointer-events: none;
      background: url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='48' height='48'><g fill='none' stroke='%23b8914a' stroke-width='1.2' stroke-linecap='round'><path d='M3 44V15C3 8 8 3 15 3H44'/><path d='M9 44V19C9 13 13 9 19 9H44'/><path d='M15 30c0-9 6-15 15-15'/><circle cx='15' cy='15' r='2.2' fill='%23b8914a' stroke='none'/></g></svg>") top left / 48px no-repeat, url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='48' height='48'><g fill='none' stroke='%23b8914a' stroke-width='1.2' stroke-linecap='round' transform='matrix(-1 0 0 1 48 0)'><path d='M3 44V15C3 8 8 3 15 3H44'/><path d='M9 44V19C9 13 13 9 19 9H44'/><path d='M15 30c0-9 6-15 15-15'/><circle cx='15' cy='15' r='2.2' fill='%23b8914a' stroke='none'/></g></svg>") top right / 48px no-repeat, url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='48' height='48'><g fill='none' stroke='%23b8914a' stroke-width='1.2' stroke-linecap='round' transform='matrix(1 0 0 -1 0 48)'><path d='M3 44V15C3 8 8 3 15 3H44'/><path d='M9 44V19C9 13 13 9 19 9H44'/><path d='M15 30c0-9 6-15 15-15'/><circle cx='15' cy='15' r='2.2' fill='%23b8914a' stroke='none'/></g></svg>") bottom left / 48px no-repeat, url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='48' height='48'><g fill='none' stroke='%23b8914a' stroke-width='1.2' stroke-linecap='round' transform='matrix(-1 0 0 -1 48 48)'><path d='M3 44V15C3 8 8 3 15 3H44'/><path d='M9 44V19C9 13 13 9 19 9H44'/><path d='M15 30c0-9 6-15 15-15'/><circle cx='15' cy='15' r='2.2' fill='%23b8914a' stroke='none'/></g></svg>") bottom right / 48px no-repeat;
    }
    /* Hoa SVG trên bìa và phong bì lúc mở: mẫu đơn đỏ son, lá chỉ vàng */
    .sh-flora { position: absolute; display: block; overflow: visible; pointer-events: none; }
    .envelope-screen .envelope-card .cover-flora { width: 190px; height: auto; z-index: 3; filter: drop-shadow(0 2px 2px rgba(60, 8, 16, .22)); }
    .cover-flora-tl { left: -16px; top: -18px; }
    /* Góc dưới: nằm dưới nút và tên khách, không đè chữ */
    .envelope-screen .envelope-card .cover-flora-br { right: -18px; bottom: -18px; width: 140px; z-index: 0; transform: rotate(180deg); }
    .envelope-screen .btn-open-envelope, .envelope-screen .envelope-guest { position: relative; z-index: 1; }
    .env3d-flora { left: -16px; bottom: -16px; width: 50%; transform: scaleY(-1); height: auto; z-index: 3; }
    .letter-flora { right: -14px; top: -14px; width: 28%; height: auto; transform: scaleX(-1); opacity: .95; }
    @media (prefers-reduced-motion: no-preference) {
      .cover-flora { animation: flora-in 1.1s cubic-bezier(.2, .8, .2, 1) both .25s; }
      .cover-flora-br { animation-delay: .45s; }
      @keyframes flora-in { from { opacity: 0; scale: .6; } to { opacity: 1; scale: 1; } }
    }
    @media (max-width: 380px) { .envelope-screen .envelope-card .cover-flora { width: 164px; } .envelope-screen .envelope-card .cover-flora-br { width: 120px; } }
    @media (max-height: 500px) and (orientation: landscape) { .envelope-screen .envelope-card .cover-flora { width: 120px; } }
    .envelope-screen .cover-arch { margin-bottom: 14px; }
    .envelope-screen .cover-arch-fill { fill: var(--cv-red); }
    .envelope-screen .cover-arch-line { stroke: var(--cv-gold); stroke-width: 1.4; }
    .envelope-screen .cover-eyebrow {
      font: 600 13px/1.2 'Cormorant Garamond', serif; letter-spacing: .34em; text-indent: .34em; text-transform: uppercase; color: var(--cv-gold-ink);
    }
    .envelope-screen .envelope-title { margin-top: 6px; font: 400 clamp(34px, 10vw, 44px)/1.05 'Great Vibes', cursive; color: var(--cv-red); text-wrap: balance; }
    .envelope-screen .envelope-title .envelope-ampersand { font: italic 500 .62em/1 'Cormorant Garamond', serif; color: var(--cv-gold); margin: 0 .3em; vertical-align: .12em; }
    /* "&" luôn đi cùng tên cô dâu: tên dài thì xuống dòng cả cụm, không treo "&" cuối dòng trên */
    .envelope-screen .envelope-title .envelope-pair { white-space: nowrap; }
    .cover-rule { display: flex; align-items: center; gap: 10px; width: 72%; margin: 8px 0 12px; color: var(--cv-gold); }
    .cover-rule i { flex: 1; height: 1px; background: linear-gradient(90deg, transparent, var(--cv-gold)); }
    .cover-rule i:last-child { background: linear-gradient(90deg, var(--cv-gold), transparent); }
    .cover-rule svg { width: 24px; height: 24px; flex: none; }
    .envelope-screen .cover-date { width: 88%; margin: 0 0 14px; color: var(--cv-red); }
    .envelope-screen .cover-date-side {
      font: 600 12px/1.45 'Cormorant Garamond', serif; letter-spacing: .18em; text-transform: uppercase; font-variant-numeric: lining-nums; color: #5a1a20; padding: 4px 0;
    }
    .envelope-screen .cover-date-side:first-child { border-right: 1px solid var(--cv-gold); padding-right: 14px; }
    .envelope-screen .cover-date-side:last-child { border-left: 1px solid var(--cv-gold); padding-left: 14px; }
    .envelope-screen .cover-date-day { font: 600 46px/1 'Cormorant Garamond', serif; font-variant-numeric: lining-nums; padding: 0 14px; color: var(--cv-red); }
    .envelope-invite { margin: 0; font: italic 500 16px/1.3 'Cormorant Garamond', serif; color: #6b5a4a; letter-spacing: .02em; }
    .envelope-screen .envelope-guest { margin: 2px 0 18px; font: 600 21px/1.25 'Cormorant Garamond', serif; color: #2a2420; letter-spacing: .02em; }
    .envelope-screen .btn-open-envelope {
      min-height: 48px; margin-top: 0; padding: 12px 30px 12px 26px; rotate: 0deg; border-radius: 999px; gap: 10px;
      background: linear-gradient(180deg, #8f1d2a, #6a121d); color: #f7e6c2;
      box-shadow: inset 0 0 0 1px rgba(236, 208, 154, .55), inset 0 0 0 4px #7a1521, inset 0 0 0 5px rgba(236, 208, 154, .35), 0 10px 22px -10px rgba(70, 6, 16, .7);
      font: 700 14px/1 'Cormorant Garamond', serif; letter-spacing: .28em; text-transform: uppercase;
    }
    .envelope-screen .btn-open-envelope:hover {
      background: linear-gradient(180deg, #9c2231, #74141f);
      box-shadow: inset 0 0 0 1px rgba(236, 208, 154, .75), inset 0 0 0 4px #7a1521, inset 0 0 0 5px rgba(236, 208, 154, .5), 0 14px 26px -10px rgba(70, 6, 16, .75);
      transform: translateY(-2px);
    }
    .envelope-screen .btn-open-envelope svg { width: 19px; height: 19px; flex: none; color: var(--cv-gold-hi); }
    .envelope-screen .btn-open-envelope:focus-visible { outline: 2px solid var(--cv-gold-hi); outline-offset: 4px; }
    @media (max-height: 740px) {
      .envelope-screen .envelope-card { padding: 24px 20px 18px; }
      .envelope-screen .envelope-title { font-size: 34px; }
      .envelope-screen .cover-date-day { font-size: 40px; }
      .envelope-screen .envelope-guest { margin-bottom: 12px; font-size: 19px; }
    }
    /* ===== Bên trong thiệp theo bìa: thẻ ngà khung chỉ vàng kép, tiêu đề serif in hoa giãn chữ,
       tên viết thư pháp Great Vibes, số Cormorant; bỏ nét vẽ tay, chữ marker và khung phác ===== */
    :root {
      --cv-red: #7a1521; --cv-gold: #b8914a; --cv-gold-ink: #85642a; --cv-gold-hi: #ecd09a; --cv-ivory: #fdf9f1; --cv-muted: #6b5a4a;
      --font-serif: 'Cormorant Garamond', 'Be Vietnam Pro', serif;
      --font-script: 'Great Vibes', 'Cormorant Garamond', cursive;
      --font-hand: var(--font-serif);
      --font-marker: var(--font-serif);
      --font-family-display: var(--font-serif);
      --font-family-stack: var(--font-serif);
      /* Khung chỉ vàng kép vẽ bằng bóng trong, không đụng tới ::before / ::after của thẻ */
      --cv-frame: inset 0 0 0 9px var(--cv-ivory), inset 0 0 0 10px var(--cv-gold), inset 0 0 0 13px var(--cv-ivory), inset 0 0 0 14px rgba(184, 145, 74, .55);
      --cv-lift: 0 1px 2px rgba(40, 4, 10, .35), 0 30px 60px -24px rgba(30, 2, 8, .75);
      --cv-corners: url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='48' height='48'><g fill='none' stroke='%23b8914a' stroke-width='1.2' stroke-linecap='round'><path d='M3 44V15C3 8 8 3 15 3H44'/><path d='M9 44V19C9 13 13 9 19 9H44'/><path d='M15 30c0-9 6-15 15-15'/><circle cx='15' cy='15' r='2.2' fill='%23b8914a' stroke='none'/></g></svg>") top 4px left 4px / 48px no-repeat, url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='48' height='48'><g fill='none' stroke='%23b8914a' stroke-width='1.2' stroke-linecap='round' transform='matrix(-1 0 0 1 48 0)'><path d='M3 44V15C3 8 8 3 15 3H44'/><path d='M9 44V19C9 13 13 9 19 9H44'/><path d='M15 30c0-9 6-15 15-15'/><circle cx='15' cy='15' r='2.2' fill='%23b8914a' stroke='none'/></g></svg>") top 4px right 4px / 48px no-repeat, url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='48' height='48'><g fill='none' stroke='%23b8914a' stroke-width='1.2' stroke-linecap='round' transform='matrix(1 0 0 -1 0 48)'><path d='M3 44V15C3 8 8 3 15 3H44'/><path d='M9 44V19C9 13 13 9 19 9H44'/><path d='M15 30c0-9 6-15 15-15'/><circle cx='15' cy='15' r='2.2' fill='%23b8914a' stroke='none'/></g></svg>") bottom 4px left 4px / 48px no-repeat, url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='48' height='48'><g fill='none' stroke='%23b8914a' stroke-width='1.2' stroke-linecap='round' transform='matrix(-1 0 0 -1 48 48)'><path d='M3 44V15C3 8 8 3 15 3H44'/><path d='M9 44V19C9 13 13 9 19 9H44'/><path d='M15 30c0-9 6-15 15-15'/><circle cx='15' cy='15' r='2.2' fill='%23b8914a' stroke='none'/></g></svg>") bottom 4px right 4px / 48px no-repeat;
      --cv-paper: radial-gradient(ellipse at 50% 0%, #fffdf8 0%, var(--cv-ivory) 55%, #f6eedf 100%);
    }
    body { font: 500 17px/1.5 var(--font-serif); }
    /* Cormorant mặc định dùng số kiểu cũ (17:30 thấp lệch); ép số thẳng hàng cho mọi chỗ, kể cả chỗ đặt font viết tắt */
    body, body * { font-variant-numeric: lining-nums !important; }

    /* Đầu thiệp */
    .role-badge { font: 600 12px/1.3 var(--font-serif); letter-spacing: .3em; text-indent: .3em; text-transform: uppercase; color: var(--cv-gold-ink); margin-bottom: 4px; }
    .name-serif { font: 400 clamp(34px, 10vw, 44px)/1.15 var(--font-script); color: var(--cv-red); letter-spacing: 0; text-transform: none; }
    .pagoda-hero-wrap { rotate: 0deg; }
    .pagoda-hero-svg g[filter] { filter: none; }
    .pagoda-hero-svg g[filter] path { stroke: var(--cv-gold); stroke-width: 1.4; }
    .pagoda-hero-svg g[filter] path + path { display: none; }
    .wave-transition-svg path { filter: none; }

    /* Nền đỏ có hoa văn chỉ vàng như bìa */
    .red-body-section::before {
      content: ''; position: absolute; inset: 0; pointer-events: none; opacity: .1; z-index: 0;
      background: url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='64' height='64'><g fill='none' stroke='%23e9c98a' stroke-width='1'><path d='M32 6L58 32L32 58L6 32Z'/><path d='M32 20L44 32L32 44L20 32Z'/><circle cx='0' cy='0' r='4'/><circle cx='64' cy='0' r='4'/><circle cx='0' cy='64' r='4'/><circle cx='64' cy='64' r='4'/></g></svg>") center top / 64px 64px;
    }

    /* Thẻ ngà khung chỉ vàng kép, hoa góc */
    .oriental-bracket-card, .oriental-bracket-card:nth-of-type(even), .gift-popup-card {
      border: 0; border-image: none; border-radius: 2px; rotate: 0deg; filter: none;
      background: var(--cv-corners), var(--cv-paper);
      box-shadow: var(--cv-frame), var(--cv-lift);
      color: var(--color-text-primary);
    }
    .oriental-bracket-card { padding: 40px 26px 38px; }
    .gift-popup-card { padding: 36px 24px 30px; }
    @media (max-width: 360px) { .oriental-bracket-card { padding: 36px 18px 32px; } }

    /* Tiêu đề: serif in hoa giãn chữ, gạch chỉ vàng bên dưới */
    .card-title-red, .countdown-heading, .gift-popup-title {
      display: block; font: 600 21px/1.35 var(--font-serif); letter-spacing: .2em; text-indent: .2em; text-transform: uppercase;
      color: var(--cv-red); text-shadow: none; padding: 0 0 14px; margin-bottom: 18px;
      background: linear-gradient(90deg, transparent, var(--cv-gold), transparent) center bottom / 56% 1px no-repeat;
    }
    .album-title-gold, .gift-box-heading {
      font: 600 22px/1.35 var(--font-serif); letter-spacing: .22em; text-indent: .22em; text-transform: uppercase;
      color: var(--cv-gold-hi); text-shadow: none; padding-bottom: 14px;
      background: linear-gradient(90deg, transparent, var(--cv-gold-hi), transparent) center bottom / 40% 1px no-repeat;
    }
    @media (max-width: 360px) { .card-title-red, .countdown-heading { font-size: 19px; letter-spacing: .14em; text-indent: .14em; } }

    /* Gia đình */
    .col-divider { background: linear-gradient(180deg, transparent, var(--cv-gold), transparent); }
    .parent-role, .child-subrole { font: italic 500 16px/1.35 var(--font-serif); color: var(--cv-muted); letter-spacing: .02em; }
    .child-subrole { margin-top: 10px; }
    .parent-name-red { font: 600 19px/1.35 var(--font-serif); color: var(--cv-red); }
    .child-fullname { font: 400 30px/1.2 var(--font-script); color: var(--cv-red); letter-spacing: 0; }
    @media (max-width: 360px) { .parent-name-red { font-size: 17px; } }

    /* Thời gian, đếm ngược, địa điểm */
    .event-time-heading { font: 600 13px/1.4 var(--font-serif); letter-spacing: .22em; text-indent: .22em; text-transform: uppercase; color: var(--cv-gold-ink); }
    .time-day-row { font: 500 18px/1.4 var(--font-serif); letter-spacing: .04em; }
    .giant-day-num { font: 600 84px/1 var(--font-serif); font-variant-numeric: lining-nums; color: var(--cv-red); }
    .giant-month-text, .giant-year-text { font: 600 18px/1.3 var(--font-serif); letter-spacing: .18em; text-transform: uppercase; font-variant-numeric: lining-nums; }
    .lunar-date-text { font: italic 500 16px/1.4 var(--font-serif); color: var(--cv-muted); }
    .rb-label { font: 600 12px/1.3 var(--font-serif); letter-spacing: .28em; text-indent: .28em; text-transform: uppercase; color: var(--cv-gold-ink); }
    .rb-time { font: 600 32px/1.1 var(--font-serif); font-variant-numeric: lining-nums; color: var(--cv-red); }
    .cd-item { background: none; border: 0; border-bottom: 1px solid var(--cv-gold); border-radius: 0; padding: 0 6px 10px; }
    .cd-num { font: 600 36px/1 var(--font-serif); font-variant-numeric: lining-nums tabular-nums; color: var(--cv-red); }
    .cd-txt { font: 600 12px/1.3 var(--font-serif); letter-spacing: .2em; text-transform: uppercase; color: var(--cv-gold-ink); margin-top: 4px; }
    .venue-title-bold { font: 600 24px/1.25 var(--font-serif); color: var(--cv-red); letter-spacing: .02em; }
    .venue-address-text { font: 500 17px/1.45 var(--font-serif); color: var(--cv-muted); }
    .timeline-time-text { font: 600 20px/1.2 var(--font-serif); font-variant-numeric: lining-nums; color: var(--cv-red); }
    .timeline-desc-col { font: 500 18px/1.35 var(--font-serif); }
    .timeline-vertical-line { width: 1px; background: linear-gradient(180deg, transparent, var(--cv-gold) 8%, var(--cv-gold) 92%, transparent); }
    .timeline-center-dot, .timeline-row-v2:nth-child(odd) .timeline-center-dot {
      width: 9px; height: 9px; rotate: 45deg; border-radius: 0; background: var(--cv-gold); box-shadow: 0 0 0 3px var(--cv-ivory), 0 0 0 4px rgba(184, 145, 74, .55);
    }

    /* Nút: viên đỏ son viền chỉ vàng như nút Mở thiệp */
    .btn-maps-link, .gift-popup-copy-btn {
      min-height: 48px; padding: 12px 28px; rotate: 0deg; border: 0; border-radius: 999px; gap: 10px;
      background: linear-gradient(180deg, #8f1d2a, #6a121d); color: #f7e6c2;
      box-shadow: inset 0 0 0 1px rgba(236, 208, 154, .55), inset 0 0 0 4px var(--cv-red), inset 0 0 0 5px rgba(236, 208, 154, .35), 0 10px 22px -10px rgba(70, 6, 16, .7);
      font: 700 14px/1 var(--font-serif); letter-spacing: .24em; text-transform: uppercase;
    }
    .btn-maps-link:hover, .gift-popup-copy-btn:hover {
      background: linear-gradient(180deg, #9c2231, #74141f);
      box-shadow: inset 0 0 0 1px rgba(236, 208, 154, .75), inset 0 0 0 4px var(--cv-red), inset 0 0 0 5px rgba(236, 208, 154, .5), 0 14px 26px -10px rgba(70, 6, 16, .75);
      transform: translateY(-2px);
    }
    .btn-maps-link:active, .gift-popup-copy-btn:active { transform: translateY(0) scale(.98); }
    .btn-maps-link:focus-visible, .gift-popup-copy-btn:focus-visible { outline: 2px solid var(--cv-red); outline-offset: 4px; }
    .btn-maps-link i, .gift-popup-copy-btn i { color: var(--cv-gold-hi); }

    /* Ảnh: khung ngà như thiệp in, chỉ vàng kép và hoa góc */
    .album-swiper .swiper-slide, .album3d-item {
      border: 0; border-radius: 2px; padding: 12px;
      background: linear-gradient(160deg, #fffcf5, #f4e9d3);
      box-shadow: 0 0 0 1px rgba(184, 145, 74, .85), 0 0 0 4px rgba(122, 21, 33, .55), 0 0 0 5px rgba(236, 208, 154, .55), 0 22px 36px -14px rgba(30, 2, 8, .75);
    }
    .album-swiper .swiper-slide img, .album3d-item img {
      border-radius: 0;
      box-shadow: 0 0 0 1px rgba(184, 145, 74, .9), 0 0 0 3px #fdf9f1, 0 0 0 3.6px rgba(184, 145, 74, .6);
    }
    .album-swiper .swiper-slide::before, .album3d-item::before {
      content: ''; position: absolute; inset: 5px; pointer-events: none;
      border: 1px solid rgba(184, 145, 74, .7);
    }
    .album-swiper .swiper-slide::after, .album3d-item::after {
      content: ''; position: absolute; inset: 0; pointer-events: none;
      background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 26 26'%3E%3Cg transform='matrix(1 0 0 1 0 0)'%3E%3Cpath d='M9.5 5C13 2.2 16.5 2.2 20 5M5 9.5C2.2 13 2.2 16.5 5 20' fill='none' stroke='%23b8914a' stroke-width='.9' stroke-linecap='round'/%3E%3Ccircle cx='21.6' cy='5' r='.9' fill='%23b8914a'/%3E%3Ccircle cx='5' cy='21.6' r='.9' fill='%23b8914a'/%3E%3Cpath d='M5 1.6 8.4 5 5 8.4 1.6 5Z' fill='%23b8914a'/%3E%3Cpath d='M5 3.4 6.6 5 5 6.6 3.4 5Z' fill='%23fdf9f1'/%3E%3C/g%3E%3C/svg%3E") left top / 26px no-repeat, url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 26 26'%3E%3Cg transform='matrix(-1 0 0 1 26 0)'%3E%3Cpath d='M9.5 5C13 2.2 16.5 2.2 20 5M5 9.5C2.2 13 2.2 16.5 5 20' fill='none' stroke='%23b8914a' stroke-width='.9' stroke-linecap='round'/%3E%3Ccircle cx='21.6' cy='5' r='.9' fill='%23b8914a'/%3E%3Ccircle cx='5' cy='21.6' r='.9' fill='%23b8914a'/%3E%3Cpath d='M5 1.6 8.4 5 5 8.4 1.6 5Z' fill='%23b8914a'/%3E%3Cpath d='M5 3.4 6.6 5 5 6.6 3.4 5Z' fill='%23fdf9f1'/%3E%3C/g%3E%3C/svg%3E") right top / 26px no-repeat, url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 26 26'%3E%3Cg transform='matrix(1 0 0 -1 0 26)'%3E%3Cpath d='M9.5 5C13 2.2 16.5 2.2 20 5M5 9.5C2.2 13 2.2 16.5 5 20' fill='none' stroke='%23b8914a' stroke-width='.9' stroke-linecap='round'/%3E%3Ccircle cx='21.6' cy='5' r='.9' fill='%23b8914a'/%3E%3Ccircle cx='5' cy='21.6' r='.9' fill='%23b8914a'/%3E%3Cpath d='M5 1.6 8.4 5 5 8.4 1.6 5Z' fill='%23b8914a'/%3E%3Cpath d='M5 3.4 6.6 5 5 6.6 3.4 5Z' fill='%23fdf9f1'/%3E%3C/g%3E%3C/svg%3E") left bottom / 26px no-repeat, url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 26 26'%3E%3Cg transform='matrix(-1 0 0 -1 26 26)'%3E%3Cpath d='M9.5 5C13 2.2 16.5 2.2 20 5M5 9.5C2.2 13 2.2 16.5 5 20' fill='none' stroke='%23b8914a' stroke-width='.9' stroke-linecap='round'/%3E%3Ccircle cx='21.6' cy='5' r='.9' fill='%23b8914a'/%3E%3Ccircle cx='5' cy='21.6' r='.9' fill='%23b8914a'/%3E%3Cpath d='M5 1.6 8.4 5 5 8.4 1.6 5Z' fill='%23b8914a'/%3E%3Cpath d='M5 3.4 6.6 5 5 6.6 3.4 5Z' fill='%23fdf9f1'/%3E%3C/g%3E%3C/svg%3E") right bottom / 26px no-repeat;
    }
    .slide-counter-gold { font: 600 15px/1.2 var(--font-serif); letter-spacing: .24em; font-variant-numeric: lining-nums; color: var(--cv-gold-hi); }

    /* Khoảnh khắc, lời chúc, chân trang */
    .cinematic-tag { font: 600 13px/1.4 var(--font-serif); letter-spacing: .32em; text-transform: uppercase; color: var(--cv-gold-hi); }
    .cinematic-quote { font: italic 500 22px/1.4 var(--font-serif); }
    .cinematic-couple-signature { font: 400 42px/1.2 var(--font-script); letter-spacing: 0; text-transform: none; }
    .env3d-letter-eyebrow { font-family: var(--font-serif); letter-spacing: .3em; text-transform: uppercase; }
    .env3d-letter-names { font-family: var(--font-script); font-weight: 400; letter-spacing: 0; text-transform: none; }
    .ienv-hint { font: italic 500 19px/1.35 var(--font-serif); letter-spacing: .02em; }
    .gift-popup-desc { font: 500 17px/1.45 var(--font-serif); color: var(--cv-muted); }
    .gift-popup-bank-name { font: 600 13px/1.35 var(--font-serif); letter-spacing: .2em; text-transform: uppercase; color: var(--cv-gold-ink); }
    .gift-popup-owner-name { font: 600 19px/1.35 var(--font-serif); color: var(--cv-red); }
    .custom-toast {
      background: linear-gradient(180deg, #8f1d2a, #6a121d); color: #f7e6c2; border-radius: 999px;
      box-shadow: inset 0 0 0 1px rgba(236, 208, 154, .55), 0 12px 26px -10px rgba(40, 4, 10, .6);
      font: 600 16px/1.3 var(--font-serif); letter-spacing: .04em; padding: 12px 26px;
    }
    .photo-viewer button, .viewer-note { font: 600 14px/1.2 var(--font-serif); letter-spacing: .2em; text-transform: uppercase; }
    footer p { font-family: var(--font-serif) !important; font-style: italic; font-size: 18px !important; }
    footer p:last-child { font: 400 44px/1.2 var(--font-script) !important; font-style: normal; letter-spacing: 0 !important; }

    /* ===== Đèn lồng ảnh kiểu mới: ảnh chiếm gần trọn thân đèn, chóp vàng, viền chỉ vàng, tua đỏ, dây treo.
       Đôi đèn rộng 44% hàng, đèn đơn 74%, nên ảnh to hơn khoảng 1,6 lần so với dáng đèn vẽ cũ ===== */
    .photo-lanterns { max-width: 480px; }
    .lantern-row { justify-content: center; gap: 7%; }
    .lantern-row + .lantern-row { margin-top: 22px; }
    .photo-lantern, .lantern-row.is-single .photo-lantern {
      width: 44%; max-width: 210px; aspect-ratio: auto; margin-top: 0; padding: 40px 0 36px;
      background: linear-gradient(rgba(236, 208, 154, .75), rgba(236, 208, 154, .75)) center top / 1.5px 28px no-repeat;
    }
    .lantern-row.is-single .photo-lantern { width: 74%; max-width: 320px; margin-top: 0; padding-top: 52px; background-size: 1.5px 40px; }
    .photo-lantern .lantern-art { display: none; }
    .photo-lantern .lantern-body {
      position: relative; left: auto; top: auto; width: 100%; height: auto; aspect-ratio: 4 / 5; clip-path: none; overflow: hidden;
      border: 2px solid var(--cv-gold-hi); border-radius: 26% / 14%;
      box-shadow: 0 0 0 4px #7a1521, 0 0 0 5px rgba(236, 208, 154, .5), 0 20px 34px -16px rgba(20, 0, 4, .7) !important;
      transition: box-shadow 1.2s ease;
    }
    .photo-lantern .lantern-body img { width: 100%; height: 100%; object-fit: cover; border-radius: 0; }
    /* Thân đèn cong: hai mép tối dần, vài nan mảnh */
    .photo-lantern .lantern-body::after {
      content: ''; position: absolute; inset: 0; border-radius: inherit; pointer-events: none;
      background: linear-gradient(90deg, rgba(60, 6, 14, .42), transparent 16% 84%, rgba(60, 6, 14, .42)),
        linear-gradient(180deg, rgba(236, 208, 154, .35) 0 1px, transparent 1px calc(100% - 1px), rgba(236, 208, 154, .35) calc(100% - 1px));
    }
    .photo-lantern.is-lit .lantern-body { box-shadow: 0 0 0 4px #7a1521, 0 0 0 5px rgba(236, 208, 154, .6), 0 0 38px 4px rgba(255, 196, 120, .38) !important; }
    .photo-lantern:hover .lantern-body { box-shadow: 0 0 0 4px #7a1521, 0 0 0 5px rgba(236, 208, 154, .8), 0 0 46px 8px rgba(255, 196, 120, .5) !important; }
    /* Chóp trên */
    .photo-lantern::before {
      content: ''; position: absolute; z-index: 1; left: 50%; top: 26px; translate: -50% 0; width: 38%; height: 16px; border-radius: 4px 4px 8px 8px;
      background: linear-gradient(180deg, #f5e2b0, #b8914a); box-shadow: inset 0 -2px 0 rgba(92, 14, 24, .35);
    }
    .lantern-row.is-single .photo-lantern::before { top: 38px; }
    /* Chóp dưới và tua đỏ */
    .photo-lantern::after {
      content: ''; position: absolute; left: 50%; bottom: 0; translate: -50% 0; width: 30%; height: 38px;
      background: linear-gradient(180deg, #f5e2b0, #b8914a) top center / 100% 10px no-repeat,
        linear-gradient(#b8914a, #b8914a) center 10px / 1.5px 6px no-repeat,
        repeating-linear-gradient(90deg, #c8283a 0 2px, transparent 2px 3.5px) center bottom / 16px 22px no-repeat;
      border-radius: 0 0 4px 4px;
    }
    .photo-lantern:focus-visible { outline: none; }
    .photo-lantern:focus-visible .lantern-body { outline: 2px solid var(--cv-gold-hi); outline-offset: 7px; }

    /* Mừng cưới: thẻ chọn chú rể / cô dâu, mỗi người một mã QR */
    .gift-tabs { display: grid; grid-template-columns: 1fr 1fr; gap: 4px; padding: 4px; margin: 6px 0 14px; border: 1px solid rgba(184, 145, 74, .6); border-radius: 999px; }
    .gift-tab {
      display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; min-height: 52px; padding: 4px 8px;
      border: 0; border-radius: 999px; background: none; color: var(--cv-red); cursor: pointer;
      font: 600 11px/1.2 var(--font-serif); letter-spacing: .2em; text-transform: uppercase; transition: background-color .2s, color .2s;
    }
    .gift-tab b { max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font: 400 22px/1.1 var(--font-script); letter-spacing: 0; text-transform: none; }
    .gift-tab[aria-selected="true"] { background: linear-gradient(180deg, #8f1d2a, #6a121d); color: #f7e6c2; box-shadow: inset 0 0 0 1px rgba(236, 208, 154, .55); }
    .gift-tab:not([aria-selected="true"]):hover { background: rgba(184, 145, 74, .12); }
    .gift-tab:active { transform: scale(.98); }
    .gift-tab:focus-visible { outline: 2px solid var(--cv-red); outline-offset: 2px; }
    .gift-popup-qr-box[hidden] { display: none; }
    .gift-popup-copy-btn { white-space: nowrap; font-size: 13px; letter-spacing: .12em; padding: 12px 22px; }
    .gift-popup-owner-name { text-transform: uppercase; }
  </style>
</head>
<body>
  <!-- Bộ hình vẽ tay dùng chung: nét mực run, con dấu 囍, cành mai, đèn lồng -->
  <svg class="hd-defs" width="0" height="0" aria-hidden="true" focusable="false">
    <defs>
      <filter id="hd-rough" x="-4%" y="-4%" width="108%" height="108%">
        <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" seed="3" result="n"/>
        <feDisplacementMap in="SourceGraphic" in2="n" scale="2.4" xChannelSelector="R" yChannelSelector="G"/>
      </filter>
      <filter id="hd-stamp" x="-6%" y="-6%" width="112%" height="112%">
        <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="1" seed="9" result="grain"/>
        <feColorMatrix in="grain" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -2.2 0 0 0 1.9" result="holes"/>
        <feComposite in="SourceGraphic" in2="holes" operator="in" result="inked"/>
        <feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="2" seed="4" result="w"/>
        <feDisplacementMap in="inked" in2="w" scale="2" xChannelSelector="R" yChannelSelector="G"/>
      </filter>
      <filter id="hd-brush-edge" x="0" y="-20%" width="100%" height="140%">
        <feTurbulence type="fractalNoise" baseFrequency="0.006 0.09" numOctaves="3" seed="12" result="n"/>
        <feDisplacementMap in="SourceGraphic" in2="n" scale="7" xChannelSelector="R" yChannelSelector="G"/>
      </filter>
      <mask id="hd-hy-cut" maskContentUnits="userSpaceOnUse">
        <rect width="64" height="64" fill="#fff"/>
        <text x="32.6" y="45.5" font-size="37" text-anchor="middle" fill="#000" font-family="'Noto Serif SC','Songti SC','SimSun',serif" font-weight="700" transform="rotate(-2 32 32)">囍</text>
      </mask>
      <g id="hd-seal">
        <path mask="url(#hd-hy-cut)" fill="var(--hd-ink, currentColor)" d="M8.6 7.6C20 5.6 44.2 6.8 56 7.7C57.9 19.4 58.2 43.6 56.7 56.3C43.4 58.1 21.2 58.5 8 57C6.2 44.2 6.1 20.8 8.6 7.6Z"/>
      </g>
      <!-- Hoa bìa: mẫu đơn đỏ son nhuỵ vàng, lá chỉ vàng, hoa mai nhỏ -->
      <g id="sh-peony">
        <g fill="var(--pe-a, #a3283a)" stroke="var(--pe-edge, #ecd09a)" stroke-width=".5" stroke-opacity=".5"><path d="M0 0C-12 -2 -17 -14 -9 -21C-7 -23 -5 -21 -3 -23.5C-1 -25 1.5 -23.5 3.5 -23.5C8 -24 12.5 -20 12 -15C13.5 -9 10 -3 0 0Z" transform="rotate(0.0) scale(1)"/><path d="M0 0C-12 -2 -17 -14 -9 -21C-7 -23 -5 -21 -3 -23.5C-1 -25 1.5 -23.5 3.5 -23.5C8 -24 12.5 -20 12 -15C13.5 -9 10 -3 0 0Z" transform="rotate(45.0) scale(1)"/><path d="M0 0C-12 -2 -17 -14 -9 -21C-7 -23 -5 -21 -3 -23.5C-1 -25 1.5 -23.5 3.5 -23.5C8 -24 12.5 -20 12 -15C13.5 -9 10 -3 0 0Z" transform="rotate(90.0) scale(1)"/><path d="M0 0C-12 -2 -17 -14 -9 -21C-7 -23 -5 -21 -3 -23.5C-1 -25 1.5 -23.5 3.5 -23.5C8 -24 12.5 -20 12 -15C13.5 -9 10 -3 0 0Z" transform="rotate(135.0) scale(1)"/><path d="M0 0C-12 -2 -17 -14 -9 -21C-7 -23 -5 -21 -3 -23.5C-1 -25 1.5 -23.5 3.5 -23.5C8 -24 12.5 -20 12 -15C13.5 -9 10 -3 0 0Z" transform="rotate(180.0) scale(1)"/><path d="M0 0C-12 -2 -17 -14 -9 -21C-7 -23 -5 -21 -3 -23.5C-1 -25 1.5 -23.5 3.5 -23.5C8 -24 12.5 -20 12 -15C13.5 -9 10 -3 0 0Z" transform="rotate(225.0) scale(1)"/><path d="M0 0C-12 -2 -17 -14 -9 -21C-7 -23 -5 -21 -3 -23.5C-1 -25 1.5 -23.5 3.5 -23.5C8 -24 12.5 -20 12 -15C13.5 -9 10 -3 0 0Z" transform="rotate(270.0) scale(1)"/><path d="M0 0C-12 -2 -17 -14 -9 -21C-7 -23 -5 -21 -3 -23.5C-1 -25 1.5 -23.5 3.5 -23.5C8 -24 12.5 -20 12 -15C13.5 -9 10 -3 0 0Z" transform="rotate(315.0) scale(1)"/></g>
        <g fill="var(--pe-b, #8a1a2b)" stroke="var(--pe-edge, #ecd09a)" stroke-width=".5" stroke-opacity=".5"><path d="M0 0C-12 -2 -17 -14 -9 -21C-7 -23 -5 -21 -3 -23.5C-1 -25 1.5 -23.5 3.5 -23.5C8 -24 12.5 -20 12 -15C13.5 -9 10 -3 0 0Z" transform="rotate(22.0) scale(0.8)"/><path d="M0 0C-12 -2 -17 -14 -9 -21C-7 -23 -5 -21 -3 -23.5C-1 -25 1.5 -23.5 3.5 -23.5C8 -24 12.5 -20 12 -15C13.5 -9 10 -3 0 0Z" transform="rotate(73.4) scale(0.8)"/><path d="M0 0C-12 -2 -17 -14 -9 -21C-7 -23 -5 -21 -3 -23.5C-1 -25 1.5 -23.5 3.5 -23.5C8 -24 12.5 -20 12 -15C13.5 -9 10 -3 0 0Z" transform="rotate(124.9) scale(0.8)"/><path d="M0 0C-12 -2 -17 -14 -9 -21C-7 -23 -5 -21 -3 -23.5C-1 -25 1.5 -23.5 3.5 -23.5C8 -24 12.5 -20 12 -15C13.5 -9 10 -3 0 0Z" transform="rotate(176.3) scale(0.8)"/><path d="M0 0C-12 -2 -17 -14 -9 -21C-7 -23 -5 -21 -3 -23.5C-1 -25 1.5 -23.5 3.5 -23.5C8 -24 12.5 -20 12 -15C13.5 -9 10 -3 0 0Z" transform="rotate(227.7) scale(0.8)"/><path d="M0 0C-12 -2 -17 -14 -9 -21C-7 -23 -5 -21 -3 -23.5C-1 -25 1.5 -23.5 3.5 -23.5C8 -24 12.5 -20 12 -15C13.5 -9 10 -3 0 0Z" transform="rotate(279.1) scale(0.8)"/><path d="M0 0C-12 -2 -17 -14 -9 -21C-7 -23 -5 -21 -3 -23.5C-1 -25 1.5 -23.5 3.5 -23.5C8 -24 12.5 -20 12 -15C13.5 -9 10 -3 0 0Z" transform="rotate(330.6) scale(0.8)"/></g>
        <g fill="var(--pe-a, #a3283a)" stroke="var(--pe-edge, #ecd09a)" stroke-width=".5" stroke-opacity=".5"><path d="M0 0C-12 -2 -17 -14 -9 -21C-7 -23 -5 -21 -3 -23.5C-1 -25 1.5 -23.5 3.5 -23.5C8 -24 12.5 -20 12 -15C13.5 -9 10 -3 0 0Z" transform="rotate(8.0) scale(0.6)"/><path d="M0 0C-12 -2 -17 -14 -9 -21C-7 -23 -5 -21 -3 -23.5C-1 -25 1.5 -23.5 3.5 -23.5C8 -24 12.5 -20 12 -15C13.5 -9 10 -3 0 0Z" transform="rotate(68.0) scale(0.6)"/><path d="M0 0C-12 -2 -17 -14 -9 -21C-7 -23 -5 -21 -3 -23.5C-1 -25 1.5 -23.5 3.5 -23.5C8 -24 12.5 -20 12 -15C13.5 -9 10 -3 0 0Z" transform="rotate(128.0) scale(0.6)"/><path d="M0 0C-12 -2 -17 -14 -9 -21C-7 -23 -5 -21 -3 -23.5C-1 -25 1.5 -23.5 3.5 -23.5C8 -24 12.5 -20 12 -15C13.5 -9 10 -3 0 0Z" transform="rotate(188.0) scale(0.6)"/><path d="M0 0C-12 -2 -17 -14 -9 -21C-7 -23 -5 -21 -3 -23.5C-1 -25 1.5 -23.5 3.5 -23.5C8 -24 12.5 -20 12 -15C13.5 -9 10 -3 0 0Z" transform="rotate(248.0) scale(0.6)"/><path d="M0 0C-12 -2 -17 -14 -9 -21C-7 -23 -5 -21 -3 -23.5C-1 -25 1.5 -23.5 3.5 -23.5C8 -24 12.5 -20 12 -15C13.5 -9 10 -3 0 0Z" transform="rotate(308.0) scale(0.6)"/></g>
        <g fill="var(--pe-c, #66101d)"><path d="M0 0C-12 -2 -17 -14 -9 -21C-7 -23 -5 -21 -3 -23.5C-1 -25 1.5 -23.5 3.5 -23.5C8 -24 12.5 -20 12 -15C13.5 -9 10 -3 0 0Z" transform="rotate(40.0) scale(0.42)"/><path d="M0 0C-12 -2 -17 -14 -9 -21C-7 -23 -5 -21 -3 -23.5C-1 -25 1.5 -23.5 3.5 -23.5C8 -24 12.5 -20 12 -15C13.5 -9 10 -3 0 0Z" transform="rotate(112.0) scale(0.42)"/><path d="M0 0C-12 -2 -17 -14 -9 -21C-7 -23 -5 -21 -3 -23.5C-1 -25 1.5 -23.5 3.5 -23.5C8 -24 12.5 -20 12 -15C13.5 -9 10 -3 0 0Z" transform="rotate(184.0) scale(0.42)"/><path d="M0 0C-12 -2 -17 -14 -9 -21C-7 -23 -5 -21 -3 -23.5C-1 -25 1.5 -23.5 3.5 -23.5C8 -24 12.5 -20 12 -15C13.5 -9 10 -3 0 0Z" transform="rotate(256.0) scale(0.42)"/><path d="M0 0C-12 -2 -17 -14 -9 -21C-7 -23 -5 -21 -3 -23.5C-1 -25 1.5 -23.5 3.5 -23.5C8 -24 12.5 -20 12 -15C13.5 -9 10 -3 0 0Z" transform="rotate(328.0) scale(0.42)"/></g>
        <circle r="4" fill="#d9b46a"/>
        <g fill="#f3dca8"><circle cx="-3.8" cy="-2.6" r=".95"/><circle cx="3.4" cy="-3.2" r=".95"/><circle cx="4.2" cy="2.4" r=".95"/><circle cx="-.4" cy="4.4" r=".95"/><circle cx="-4.4" cy="1.8" r=".95"/></g>
      </g>
      <g id="sh-leaf">
        <path d="M0 0C7 -8 19 -10 28 -5C19 1 8 4 0 0Z" fill="#b8914a"/>
        <path d="M1 -.6C9 -4 17 -5.4 26 -5" fill="none" stroke="#fdf9f1" stroke-width=".7" stroke-opacity=".7" stroke-linecap="round"/>
      </g>
      <g id="sh-bud">
        <path d="M0 0C-4 -3 -4 -9 0 -12C4 -9 4 -3 0 0Z" fill="#a3283a"/>
        <path d="M0 1C-3 -1 -5 -4 -5 -6M0 1C3 -1 5 -4 5 -6" fill="none" stroke="#b8914a" stroke-width="1.1" stroke-linecap="round"/>
      </g>
      <g id="sh-flora" style="--hd-petal:#b8303f;--hd-heart:#ecd09a">
        <!-- Chùm hoa góc: lá vàng toả ra, mẫu đơn đỏ, đỏ đậm và kem xếp sát, chen hoa mai và nụ -->
        <use href="#sh-leaf" transform="translate(70 60) rotate(-8) scale(1.5)"/>
        <use href="#sh-leaf" transform="translate(70 60) rotate(18) scale(1.35)"/>
        <use href="#sh-leaf" transform="translate(70 60) rotate(44) scale(1.45)"/>
        <use href="#sh-leaf" transform="translate(70 60) rotate(70) scale(1.35)"/>
        <use href="#sh-leaf" transform="translate(70 60) rotate(96) scale(1.5)"/>
        <use href="#sh-leaf" transform="translate(60 70) rotate(-30) scale(1.1)"/>
        <use href="#sh-leaf" transform="translate(60 70) rotate(120) scale(1.1)"/>
        <use href="#sh-leaf" transform="translate(110 50) rotate(-20) scale(1.1)"/>
        <use href="#sh-leaf" transform="translate(50 110) rotate(110) scale(1.1)"/>
        <use href="#sh-leaf" transform="translate(120 90) rotate(30) scale(1)"/>
        <use href="#sh-leaf" transform="translate(90 120) rotate(60) scale(1)"/>
        <g fill="none" stroke="#b8914a" stroke-width="1.4" stroke-linecap="round"><path d="M96 40C120 30 142 22 168 20"/><path d="M40 96C30 120 22 142 20 168"/><path d="M110 74C126 70 140 64 154 54"/><path d="M74 110C70 126 64 140 54 154"/></g>
        <use href="#sh-bud" transform="translate(168 20) rotate(80) scale(1.1)"/>
        <use href="#sh-bud" transform="translate(20 168) rotate(190) scale(1.1)"/>
        <use href="#sh-bud" transform="translate(154 54) rotate(60) scale(.9)"/>
        <use href="#sh-bud" transform="translate(54 154) rotate(210) scale(.9)"/>
        <use href="#hd-blossom" transform="translate(146 30) rotate(10) scale(1.15)"/>
        <use href="#hd-blossom" transform="translate(30 146) rotate(-30) scale(1.15)"/>
        <use href="#hd-blossom" transform="translate(132 80) rotate(40) scale(1.05)"/>
        <use href="#hd-blossom" transform="translate(80 132) rotate(-10) scale(1.05)"/>
        <use href="#sh-peony" style="--pe-a:#7c1424;--pe-b:#66101d;--pe-c:#4d0a15" transform="translate(48 112) rotate(-20) scale(1.05)"/>
        <use href="#sh-peony" style="--pe-a:#f4e8d4;--pe-b:#e8d5b6;--pe-c:#d7bd92;--pe-edge:#b8914a" transform="translate(114 46) rotate(15) scale(1.1)"/>
        <use href="#sh-peony" transform="translate(104 100) rotate(30) scale(.78)"/>
        <use href="#sh-peony" transform="translate(58 58) rotate(5) scale(1.6)"/>
        <use href="#hd-blossom" transform="translate(94 76) rotate(20) scale(.9)"/>
        <use href="#hd-blossom" transform="translate(78 92) rotate(-40) scale(.85)"/>
      </g>
      <g id="hd-blossom">
        <path fill="var(--hd-petal, currentColor)" d="M0 -1.4C-3.4 -2.8 -4.6 -8.2 -1.6 -10.3C-.7 -9.2 .5 -9.5 1.1 -10.6C4.5 -8.4 3.5 -3 0 -1.4Z"/>
        <path fill="var(--hd-petal, currentColor)" d="M0 -1.4C-3.4 -2.8 -4.6 -8.2 -1.6 -10.3C-.7 -9.2 .5 -9.5 1.1 -10.6C4.5 -8.4 3.5 -3 0 -1.4Z" transform="rotate(73) scale(1.06 .96)"/>
        <path fill="var(--hd-petal, currentColor)" d="M0 -1.4C-3.4 -2.8 -4.6 -8.2 -1.6 -10.3C-.7 -9.2 .5 -9.5 1.1 -10.6C4.5 -8.4 3.5 -3 0 -1.4Z" transform="rotate(142) scale(.94)"/>
        <path fill="var(--hd-petal, currentColor)" d="M0 -1.4C-3.4 -2.8 -4.6 -8.2 -1.6 -10.3C-.7 -9.2 .5 -9.5 1.1 -10.6C4.5 -8.4 3.5 -3 0 -1.4Z" transform="rotate(216) scale(1.02 1.05)"/>
        <path fill="var(--hd-petal, currentColor)" d="M0 -1.4C-3.4 -2.8 -4.6 -8.2 -1.6 -10.3C-.7 -9.2 .5 -9.5 1.1 -10.6C4.5 -8.4 3.5 -3 0 -1.4Z" transform="rotate(289) scale(.97)"/>
        <circle r="2.2" fill="var(--hd-heart, #f5f0e8)"/>
        <path d="M0 0L-1.6 -4.2M0 0L2.8 -3.1M0 0L3.9 1.2M0 0L.6 4.1M0 0L-3.6 1.8" stroke="var(--hd-heart, #f5f0e8)" stroke-width=".7" stroke-linecap="round"/>
      </g>
      <g id="hd-sprig">
        <path fill="var(--hd-branch, currentColor)" d="M2 78C30 70 52 64 74 52C92 42 112 30 150 20C152.2 20.6 152.2 23.2 150 24C116 34.4 96 46 78 57C56 70.4 32 78.4 3 82.2C.8 81.4 .6 79 2 78Z"/>
        <path fill="var(--hd-branch, currentColor)" d="M73 53C79 40 84 29.6 95.4 17.4C96.8 17 98 18.4 97.2 19.8C88.4 31 84 42 78.6 55.4Z"/>
        <path fill="var(--hd-branch, currentColor)" d="M111 33C121.6 36.6 129.8 44.2 136 53.6C136.4 55.6 134.6 56.4 133.2 55.2C127 46.4 120 40.4 109.6 36.2Z"/>
        <path fill="var(--hd-branch, currentColor)" d="M40 70C44 62 46 56 52.6 50.2C53.8 50 54.6 51.2 54 52.2C48.6 58 46.4 63.4 43.4 71.4Z"/>
        <use href="#hd-blossom" transform="translate(96 15) rotate(12) scale(1.75)"/>
        <use href="#hd-blossom" transform="translate(148 21) rotate(-20) scale(1.3)"/>
        <use href="#hd-blossom" transform="translate(62 57) rotate(40) scale(1.95)"/>
        <use href="#hd-blossom" transform="translate(135 55) rotate(-48) scale(1.25)"/>
        <use href="#hd-blossom" transform="translate(24 73) rotate(8) scale(1.45)"/>
        <path fill="var(--hd-petal, currentColor)" d="M120.4 27.4C118 24.6 119.4 20.6 122.6 20.4C124.6 22.6 123.8 26.4 120.4 27.4Z"/>
        <path fill="var(--hd-petal, currentColor)" d="M52.2 49.6C49.6 47.6 50 43.6 53 42.8C55.2 44.6 55.2 48.4 52.2 49.6Z"/>
        <path fill="var(--hd-petal, currentColor)" d="M108.8 40.2C106 39.4 105.4 35.6 107.8 34.2C110.4 35.2 111 38.8 108.8 40.2Z"/>
      </g>
      <clipPath id="hd-lantern-clip" clipPathUnits="objectBoundingBox">
        <path d="M.3 0C.03 .05 0 .3 0 .5C0 .7 .03 .95 .3 1L.7 1C.97 .95 1 .7 1 .5C1 .3 .97 .05 .7 0Z"/>
      </clipPath>
      <g id="hd-lantern-back">
        <path fill="var(--lantern-red, #b4232f)" d="M37.6 32C6.2 38.4 4 64 4 96C4 128 6.2 153.6 37.6 160L82.4 160C113.8 153.6 116 128 116 96C116 64 113.8 38.4 82.4 32Z"/>
      </g>
      <g id="hd-lantern-front">
        <path fill="rgba(58, 8, 18, 0.42)" d="M37.6 32C6.2 38.4 4 64 4 96C4 128 6.2 153.6 37.6 160C22 150 15 128 15 96C15 64 22 42 37.6 32Z"/>
        <path fill="rgba(58, 8, 18, 0.42)" d="M82.4 32C113.8 38.4 116 64 116 96C116 128 113.8 153.6 82.4 160C98 150 105 128 105 96C105 64 98 42 82.4 32Z"/>
        <g fill="none" stroke="rgba(58, 8, 18, 0.38)" stroke-width="1" stroke-linecap="round">
          <path d="M60 34C61 70 59 122 60.4 158"/>
          <path d="M44 33.6C30.6 60 31 131 44.4 158.6"/>
          <path d="M76 33.6C89.4 60.4 89 131.4 75.8 158.6"/>
        </g>
        <g filter="url(#hd-rough)" fill="none" stroke="var(--color-surface-strong, #f5f0e8)" stroke-linecap="round">
          <path stroke-width="1.6" d="M60.2 0C60.8 7 59.4 14.4 60.3 23"/>
          <path stroke-width="1.3" d="M37.6 32C6.2 38.4 4 64 4 96C4 128 6.2 153.6 37.6 160M82.4 32C113.8 38.4 116 64 116 96C116 128 113.8 153.6 82.4 160"/>
          <path stroke-width=".7" opacity=".6" d="M36 34.4C9 41 6.6 66 6.8 96.8C6.6 126 9.6 150 35.4 157.6M84.2 34C111 41 113.4 67 113.2 95.4"/>
          <path stroke-width="1.1" stroke="var(--lantern-red, #b4232f)" d="M57 177C56.6 185 57.6 191 56.4 198.6M59 177C59.2 186 58.6 192 59.3 199.4M61 177C61.4 185 60.6 193 61.7 199M63.1 177C63.5 184 62.8 191 63.9 197.6"/>
        </g>
        <g fill="var(--color-surface-strong, #f5f0e8)" filter="url(#hd-rough)">
          <path d="M38 22.4C50 21.2 70 21.6 82.6 22.8L84.2 33.4C70 34.6 50 34.2 36.2 33Z"/>
          <path d="M37 157.4C50 156.6 70 157 83.2 158L82 168.6C70 169.6 50 169.2 38.2 168.2Z"/>
          <path d="M56.4 172.6C56.6 169.6 63.2 169.4 63.6 172.8C63.8 176 56.2 176 56.4 172.6Z"/>
          <path d="M56 177.2C58.6 176.4 61.6 176.6 64.2 177.4L64 179.8C61.4 179.2 58.6 179.2 56.2 179.8Z"/>
        </g>
        <path fill="none" stroke="var(--lantern-red, #b4232f)" stroke-width=".8" opacity=".7" d="M41 27.6C54 26.8 68 27 79.6 27.8M41.4 163C54 162.4 67 162.6 79 163.4"/>
      </g>
    </defs>
  </svg>

  <!-- Floating Ambient Rising 囍 Particles -->
  <div class="ambient-particles-container" id="ambient-particles" aria-hidden="true">
    <div class="ambient-particle" style="left:8%; bottom:-30px; color:var(--color-text-tertiary); font-size:15px; --sway:-20px; animation:ambient-rise 21s ease-in-out infinite;"><svg class="hd-blossom" viewBox="-12 -12 24 24" aria-hidden="true" focusable="false"><use href="#hd-blossom"/></svg></div>
    <div class="ambient-particle" style="left:22%; bottom:-30px; color:var(--color-surface-strong); font-size:20px; --sway:24px; animation:ambient-rise 25s ease-in-out -5s infinite;"><svg class="hd-blossom" viewBox="-12 -12 24 24" aria-hidden="true" focusable="false"><use href="#hd-blossom"/></svg></div>
    <div class="ambient-particle" style="left:50%; bottom:-30px; color:var(--color-surface-strong); font-size:16px; --sway:-18px; animation:ambient-rise 19s ease-in-out -12s infinite;"><svg class="hd-blossom" viewBox="-12 -12 24 24" aria-hidden="true" focusable="false"><use href="#hd-blossom"/></svg></div>
    <div class="ambient-particle" style="left:75%; bottom:-30px; color:var(--color-text-tertiary); font-size:22px; --sway:-25px; animation:ambient-rise 24s ease-in-out -3s infinite;"><svg class="hd-blossom" viewBox="-12 -12 24 24" aria-hidden="true" focusable="false"><use href="#hd-blossom"/></svg></div>
    <div class="ambient-particle" style="left:88%; bottom:-30px; color:var(--color-surface-strong); font-size:14px; --sway:18px; animation:ambient-rise 22s ease-in-out -9s infinite;"><svg class="hd-blossom" viewBox="-12 -12 24 24" aria-hidden="true" focusable="false"><use href="#hd-blossom"/></svg></div>
  </div>

  <!-- 1. ENVELOPE MODAL ENTRANCE -->
  <div class="envelope-screen" id="envelope-screen">
    <div class="ambient-particles-container" aria-hidden="true">
      <div class="ambient-particle" style="left:12%; bottom:-30px; color:var(--color-text-tertiary); font-size:16px; --sway:-25px; animation:ambient-rise 18s ease-in-out infinite;"><svg class="hd-blossom" viewBox="-12 -12 24 24" aria-hidden="true" focusable="false"><use href="#hd-blossom"/></svg></div>
      <div class="ambient-particle" style="left:28%; bottom:-30px; color:var(--color-text-tertiary); font-size:24px; --sway:-30px; animation:ambient-rise 22s ease-in-out -4s infinite;"><svg class="hd-blossom" viewBox="-12 -12 24 24" aria-hidden="true" focusable="false"><use href="#hd-blossom"/></svg></div>
      <div class="ambient-particle" style="left:45%; bottom:-30px; color:var(--color-text-tertiary); font-size:18px; --sway:20px; animation:ambient-rise 19s ease-in-out -8s infinite;"><svg class="hd-blossom" viewBox="-12 -12 24 24" aria-hidden="true" focusable="false"><use href="#hd-blossom"/></svg></div>
      <div class="ambient-particle" style="left:65%; bottom:-30px; color:var(--color-text-tertiary); font-size:20px; --sway:-22px; animation:ambient-rise 24s ease-in-out -2s infinite;"><svg class="hd-blossom" viewBox="-12 -12 24 24" aria-hidden="true" focusable="false"><use href="#hd-blossom"/></svg></div>
      <div class="ambient-particle" style="left:82%; bottom:-30px; color:var(--color-text-tertiary); font-size:15px; --sway:25px; animation:ambient-rise 20s ease-in-out -10s infinite;"><svg class="hd-blossom" viewBox="-12 -12 24 24" aria-hidden="true" focusable="false"><use href="#hd-blossom"/></svg></div>
    </div>

    <div class="env3d" id="env3d" aria-hidden="true">
      <svg class="env3d-back" viewBox="0 0 320 220" preserveAspectRatio="none" focusable="false">
        <defs>
          <filter id="env-watercolor" x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.006 0.011" numOctaves="4" seed="11" result="noise"/>
            <feColorMatrix in="noise" type="matrix" values="0 0 0 0 0.12  0 0 0 0 0.02  0 0 0 0 0.04  0 0 0 2.2 -0.8"/>
          </filter>
        </defs>
        <rect class="shape-fill" width="320" height="220" rx="6"/>
        <rect width="320" height="220" rx="6" filter="url(#env-watercolor)"/>
        <rect width="320" height="220" rx="6" fill="#000" opacity="0.18"/>
      </svg>
      <div class="env3d-letter">
        <svg class="sh-flora letter-flora" viewBox="0 0 180 180" aria-hidden="true" focusable="false"><use href="#sh-flora"/></svg>
        <span class="env3d-letter-eyebrow">Lễ Thành Hôn</span>
        <span class="env3d-letter-hy">囍</span>
        <span class="env3d-letter-names"><span>Trung Hiếu</span><span>&amp;</span><span>Thanh Hà</span></span>
      </div>
      <svg class="env3d-front" viewBox="0 0 320 220" preserveAspectRatio="none" focusable="false">
        <path class="paper-fill" d="M0 0L160 125L320 0V214Q320 220 314 220H6Q0 220 0 214Z"/>
        <path class="paper-line" vector-effect="non-scaling-stroke" d="M0 0L160 125L320 0M0 220L138 108M320 220L182 108"/>
        <path class="paper-line" vector-effect="non-scaling-stroke" d="M10 24L10 210H310V24" stroke-dasharray="2 4"/>
      </svg>
      <svg class="sh-flora env3d-flora" viewBox="0 0 180 180" aria-hidden="true" focusable="false"><use href="#sh-flora"/></svg>
      <div class="env3d-flap">
        <svg class="flap-outer" viewBox="0 0 320 136" preserveAspectRatio="none" focusable="false">
          <path class="paper-fill" d="M0 0H320L172 128Q160 138 148 128Z"/>
          <path class="paper-line" vector-effect="non-scaling-stroke" d="M16 8H304L168 118Q160 124 152 118Z"/>
        </svg>
        <svg class="flap-inner" viewBox="0 0 320 136" preserveAspectRatio="none" focusable="false">
          <clipPath id="env3d-liner-clip"><path d="M0 136H320L172 8Q160 -2 148 8Z"/></clipPath>
          <g clip-path="url(#env3d-liner-clip)">
            <rect class="shape-fill" width="320" height="136"/>
            <rect width="320" height="136" filter="url(#env-watercolor)"/>
          </g>
          <path class="shape-line" vector-effect="non-scaling-stroke" d="M16 128H304L168 18Q160 12 152 18Z"/>
        </svg>
      </div>
      <div class="env3d-seal"><span>囍</span></div>
    </div>

    <div class="envelope-card-wrap">
      <canvas class="seal-stars-lottie" id="seal-stars-lottie" aria-hidden="true"></canvas>
      <div class="seal3d" id="seal3d" aria-hidden="true"></div>
      <!-- Pulsing Wax Seal -->
      <div class="wax-seal-badge" aria-hidden="true">
        <span>囍</span>
      </div>

      <div class="envelope-card">
        <svg class="sh-flora cover-flora cover-flora-tl" viewBox="0 0 180 180" aria-hidden="true" focusable="false"><use href="#sh-flora"/></svg>
        <svg class="sh-flora cover-flora cover-flora-br" viewBox="0 0 180 180" aria-hidden="true" focusable="false"><use href="#sh-flora"/></svg>
        <div class="cover-arch">
          <svg viewBox="-6 -6 212 264" aria-hidden="true" focusable="false">
            <defs><clipPath id="cover-arch-clip"><path d="M10 250V104A90 90 0 0 1 190 104V250Z"/></clipPath></defs>
            <g clip-path="url(#cover-arch-clip)">
              <rect class="cover-arch-fill" width="200" height="252"/>
              <text class="cover-arch-hy" x="100" y="188" text-anchor="middle">囍</text>
              <image href="https://assets.chungdoi.com/photo-library/design/c0c85699ec961efa2db8747663ff1a34ad9237b8f5c4bc9c18db8e5c33e16f76.webp" x="10" y="14" width="180" height="236" preserveAspectRatio="xMidYMid slice"/>
            </g>
            <g class="cover-arch-line">
              <path d="M10 250V104A90 90 0 0 1 190 104V250Z"/>
              <path d="M3 252V104A97 97 0 0 1 197 104V252" opacity="0.55"/>
            </g>
          </svg>
        </div>
        <p class="cover-eyebrow">Lễ Thành Hôn</p>
        <h1 class="envelope-title">
          <span>Trung Hiếu</span>
          <span class="envelope-pair"><span class="envelope-ampersand">&amp;</span> <span>Thanh Hà</span></span>
        </h1>
        <div class="cover-rule" aria-hidden="true"><i></i>${RINGS_SVG}<i></i></div>
        <div class="cover-date">
          <span class="cover-date-side" data-cover="weekday">Thứ Hai</span>
          <span class="cover-date-day" data-cover="day">04</span>
          <span class="cover-date-side" data-cover="monthyear">Tháng 01<br />2027</span>
        </div>
        <p class="envelope-invite">Trân trọng kính mời</p>
        <p class="envelope-guest">Thân Mời Quý Khách</p>
        <button class="btn-open-envelope" id="btn-open-envelope" type="button">
          ${INVITATION_SVG}
          <span>Mở thiệp</span>
          <div class="btn-shine-bar"></div>
        </button>
      </div>
    </div>
  </div>

  <!-- AUDIO PLAYER -->
  <audio id="wedding-audio" loop preload="none">
    <source src="/assets/audio/wedding-melody-2.mp3" type="audio/mpeg">
  </audio>
  <button class="floating-music-btn" id="music-toggle-btn" title="Bật/Tắt nhạc nền" aria-label="Bật/Tắt nhạc nền" type="button">
    <i class="fa-solid fa-music"></i>
  </button>

  <!-- 2. TOP HERO SECTION (CREAM BACKGROUND) -->
  <div class="top-hero-section">
    
    <!-- Top Couple Header -->
    <header class="top-couple-header">
      <div class="person-header-item">
        <span class="role-badge">Chú Rể</span>
        <h2 class="name-serif">Trung Hiếu</h2>
      </div>
      <div class="emblem-center">
        <div class="double-hy-circle"><svg class="hd-seal-svg" viewBox="0 0 64 64" aria-hidden="true" focusable="false"><use href="#hd-seal" filter="url(#hd-stamp)"/></svg></div>
      </div>
      <div class="person-header-item">
        <span class="role-badge">Cô Dâu</span>
        <h2 class="name-serif">Thanh Hà</h2>
      </div>
    </header>

    <!-- Pagoda Arch Frame for Hero Photo -->
    <div class="pagoda-hero-wrap">
      <svg viewBox="0 0 320 440" class="pagoda-hero-svg">
        <defs>
          <clipPath id="pagodaHeroClip">
            <path d="M 160 8 C 85 8 52 30 40 52 L 24 52 L 24 74 L 24 372 C 45 398 105 428 160 428 C 215 428 275 398 296 372 L 296 74 L 296 52 L 280 52 C 268 30 235 8 160 8 Z" />
          </clipPath>
        </defs>
        <!-- Background base -->
        <path d="M 160 8 C 85 8 52 30 40 52 L 24 52 L 24 74 L 24 372 C 45 398 105 428 160 428 C 215 428 275 398 296 372 L 296 74 L 296 52 L 280 52 C 268 30 235 8 160 8 Z" fill="var(--color-text-tertiary)" />
        <!-- Hero photo clipped -->
        <image 
          href="https://assets.chungdoi.com/photo-library/design/c0c85699ec961efa2db8747663ff1a34ad9237b8f5c4bc9c18db8e5c33e16f76.webp" 
          x="16" y="6" width="288" height="424" 
          preserveAspectRatio="xMidYMid slice" 
          clip-path="url(#pagodaHeroClip)" 
        />
        <!-- Gold Pagoda Arch Border -->
        <g filter="url(#hd-rough)" fill="none" stroke-linecap="round" stroke-linejoin="round">
          <path d="M 160 8 C 85 8 52 30 40 52 L 24 52 L 24 74 L 24 372 C 45 398 105 428 160 428 C 215 428 275 398 296 372 L 296 74 L 296 52 L 280 52 C 268 30 235 8 160 8 Z" stroke="var(--color-text-tertiary)" stroke-width="2.6" />
          <path d="M 160 8 C 85 8 52 30 40 52 L 24 52 L 24 74 L 24 372 C 45 398 105 428 160 428 C 215 428 275 398 296 372 L 296 74 L 296 52 L 280 52 C 268 30 235 8 160 8 Z" stroke="var(--color-text-tertiary)" stroke-width="1" opacity="0.55" transform="translate(-3.5 4) rotate(0.6 160 220)" />
        </g>
      </svg>
      <svg class="hero-sprig" viewBox="0 0 160 90" aria-hidden="true" focusable="false"><use href="#hd-sprig"/></svg>
    </div>

  </div>

  <!-- Wavy Curved Transition -->
  <div class="wave-transition-wrap">
    <svg viewBox="0 0 1440 220" preserveAspectRatio="none" class="wave-transition-svg">
      <path filter="url(#hd-brush-edge)" d="M -20 6 C 300 150 620 176 820 164 C 1060 150 1260 90 1460 4 L 1460 240 L -20 240 Z" fill="var(--color-text-tertiary)" />
    </svg>
  </div>

  <!-- 3. RED SECTION (IMPERIAL CRIMSON BODY) -->
  <div class="red-body-section">
    <!-- Faint Watermark 囍 on Left & Right -->
    <div class="red-section-watermarks">
      <svg class="watermark-hy wm-left" viewBox="0 0 160 90" aria-hidden="true" focusable="false"><use href="#hd-sprig" transform="rotate(-8 80 45)"/></svg>
      <svg class="watermark-hy wm-right" viewBox="0 0 160 90" aria-hidden="true" focusable="false"><g transform="translate(160 0) scale(-1 1)"><use href="#hd-sprig" transform="rotate(10 80 45)"/></g></svg>
    </div>

    <!-- CARD 1: THÔNG TIN LỄ CƯỚI -->
    <div class="oriental-bracket-card">
      <h3 class="card-title-red">Lễ cưới</h3>
      <div class="parents-two-col">
        <!-- Nhà Trai -->
        <div class="parent-col">
          <div class="parent-role">Ông Bà</div>
          <div class="parent-name-red">Hồ Vân An</div>
          <div class="parent-name-red">Hồ Mỹ Linh</div>
          <div class="child-subrole">Trưởng Nam</div>
          <div class="child-fullname">Hồ Trung Hiếu</div>
        </div>
        <!-- Divider -->
        <div class="col-divider"></div>
        <!-- Nhà Gái -->
        <div class="parent-col">
          <div class="parent-role">Ông Bà</div>
          <div class="parent-name-red">Đặng Quốc Đạt</div>
          <div class="parent-name-red">Đặng Quỳnh Anh</div>
          <div class="child-subrole">Út Nữ</div>
          <div class="child-fullname">Đặng Thanh Hà</div>
        </div>
      </div>
    </div>

    <!-- ALBUM ẢNH (3D COVERFLOW SLIDE ANIMATION) -->
    <div class="album-section-wrap">
      <h3 class="album-title-gold">Album ảnh</h3>
      
      <!-- Swiper Container -->
      <div class="swiper album-swiper">
        <div class="swiper-wrapper">
          <div class="swiper-slide">
            <img src="https://assets.chungdoi.com/photo-library/design/c0c85699ec961efa2db8747663ff1a34ad9237b8f5c4bc9c18db8e5c33e16f76.webp" alt="Ảnh 1" />
          </div>
          <div class="swiper-slide">
            <img src="https://assets.chungdoi.com/photo-library/design/4d6e1c30ebc284cd280f15c6eaec1bcaf217e11ae77ebd6d3ab2451862b4cb16.webp" alt="Ảnh 2" />
          </div>
          <div class="swiper-slide">
            <img src="https://assets.chungdoi.com/photo-library/design/67bc491069e7000fb81801493762b54b2ce50ec17480bf130c57a80070d3cd07.webp" alt="Ảnh 3" />
          </div>
          <div class="swiper-slide">
            <img src="https://assets.chungdoi.com/photo-library/design/6838b166521568b23a25f69ee82521ce4a139e19cd62421ca29b914617acb26c.webp" alt="Ảnh 4" />
          </div>
          <!-- 5th slide (as in screenshot 2) -->
          <div class="swiper-slide">
            <img src="https://assets.chungdoi.com/photo-library/design/47fc6849f535d2209a08e0cf9a194cda339ef7d3d2bf972e9a7f52cb0f02123e.webp" alt="Ảnh 5" />
          </div>
          <div class="swiper-slide">
            <img src="https://assets.chungdoi.com/photo-library/design/aafe53b0d5d87b34515c07c01477fe0d0f73c3f147db4991c338e87dba8b6774.webp" alt="Ảnh 6" />
          </div>
          <div class="swiper-slide">
            <img src="https://assets.chungdoi.com/photo-library/design/ebb7a7e1bbe7e4924b4b406da9f6eff2ced994c56ce215db53c8754e1e9507f2.webp" alt="Ảnh 7" />
          </div>
          <div class="swiper-slide">
            <img src="https://assets.chungdoi.com/photo-library/design/7520b82ba87951110cb2eb9db56e70d3df7c333f0da9159890e1567c627aaada.webp" alt="Ảnh 8" />
          </div>
          <div class="swiper-slide">
            <img src="https://assets.chungdoi.com/photo-library/design/dc51ba0f561fe4b6da94ab1e78ea3839e6dc15b94536fc3285ff562ed73313bf.webp" alt="Ảnh 9" />
          </div>
        </div>
      </div>

      <!-- Slide Indicator -->
    </div>

    <!-- NHẪN CƯỚI 3D (Three.js) -->
    <div class="rings3d" id="rings3d" aria-hidden="true"></div>

    <!-- CARD 2: THÔNG TIN TIỆC CƯỚI -->
    <div class="oriental-bracket-card">
      <h3 class="card-title-red">Tiệc cưới</h3>
      <!-- PARTY_TABS -->
      <!-- PARTY_A -->
      <div class="event-time-heading">Tiệc cưới bắt đầu lúc</div>
      
      <div class="time-day-row">
        <span>17:30</span>
        <span>Thứ Hai</span>
      </div>

      <!-- Giant Date Block -->
      <div class="giant-date-display">
        <div class="giant-day-num">04</div>
        <div class="giant-date-sep"></div>
        <div class="giant-month-year">
          <div class="giant-month-text">Tháng 01</div>
          <div class="giant-year-text">2027</div>
        </div>
      </div>

      <!-- Lunar Date -->
      <div class="lunar-date-text">(tức ngày 27 tháng 11 năm Bính Ngọ)</div>

      <!-- Reception & Banquet times -->
      <div class="reception-banquet-grid">
        <div>
          <div class="rb-label">Đón khách</div>
          <div class="rb-time">16:30</div>
        </div>
        <div>
          <div class="rb-label">Khai tiệc</div>
          <div class="rb-time">19:00</div>
        </div>
      </div>

      <!-- /PARTY_A -->
      <!-- Countdown -->
      <div class="countdown-heading">Ngày vui còn</div>
      <div class="countdown-wrapper" id="countdown-timer">
        <div class="cd-item">
          <div class="cd-num" id="cd-days">--</div>
          <div class="cd-txt">Ngày</div>
        </div>
        <div class="cd-item">
          <div class="cd-num" id="cd-hours">--</div>
          <div class="cd-txt">Giờ</div>
        </div>
        <div class="cd-item">
          <div class="cd-num" id="cd-minutes">--</div>
          <div class="cd-txt">Phút</div>
        </div>
        <div class="cd-item">
          <div class="cd-num" id="cd-seconds">--</div>
          <div class="cd-txt">Giây</div>
        </div>
      </div>

      <!-- Venue & Directions -->
      <!-- PARTY_B -->
      <div class="venue-title-bold">Trung Tâm Tiệc Cưới Sen Vàng Palace</div>
      <div class="venue-address-text">TP. Việt Trì, Tỉnh Phú Thọ</div>
      <a href="https://maps.google.com/?q=Sen+Vang+Palace+Phu+Tho" target="_blank" class="btn-maps-link">
        <i class="fa-solid fa-map-location-dot"></i> Xem Chỉ Đường
      </a>
      <!-- /PARTY_B -->
    </div>

    <!-- PHOTO_LANTERNS -->

    <!-- CARD 3: LỊCH TRÌNH NGÀY CƯỚI -->
    <div class="oriental-bracket-card">
      <h3 class="card-title-red">Lịch trình ngày cưới</h3>
      <div class="timeline-container-v2">
        <div class="timeline-vertical-line"></div>

        <!-- 13:30 -->
        <div class="timeline-row-v2">
          <div class="timeline-time-col">
            <span class="timeline-time-text">13:30</span>
          </div>
          <div class="timeline-center-dot"></div>
          <div class="timeline-desc-col">Lễ gia tiên tại nhà gái</div>
        </div>

        <!-- 15:00 -->
        <div class="timeline-row-v2">
          <div class="timeline-time-col">
            <span class="timeline-time-text">15:00</span>
          </div>
          <div class="timeline-center-dot"></div>
          <div class="timeline-desc-col">Đón dâu</div>
        </div>

        <!-- 16:30 -->
        <div class="timeline-row-v2">
          <div class="timeline-time-col">
            <span class="timeline-time-text">16:30</span>
          </div>
          <div class="timeline-center-dot"></div>
          <div class="timeline-desc-col">Lễ gia tiên tại nhà trai</div>
        </div>

        <!-- 17:30 (Icon Nhẫn cưới) -->
        <div class="timeline-row-v2">
          <div class="timeline-time-col">
            <span class="timeline-icon-box" title="Nhẫn cưới">
              <svg width="26" height="26" viewBox="0 0 32 32" fill="none">
                <ellipse cx="12" cy="18" rx="8" ry="6" transform="rotate(-25 12 18)" stroke="var(--color-surface-strong)" stroke-width="2.5" fill="none" />
                <ellipse cx="20" cy="16" rx="8" ry="6" transform="rotate(25 20 16)" stroke="var(--color-text-tertiary)" stroke-width="2.5" fill="none" />
                <circle cx="25" cy="10" r="2.2" fill="var(--color-surface-strong)" />
                <path d="M10 11 L14 15 M14 11 L10 15" stroke="var(--color-surface-strong)" stroke-width="1.2" stroke-linecap="round" />
              </svg>
            </span>
            <span class="timeline-time-text">17:30</span>
          </div>
          <div class="timeline-center-dot"></div>
          <div class="timeline-desc-col">Đón khách</div>
        </div>

        <!-- 18:00 (Icon Rót rượu chúc mừng) -->
        <div class="timeline-row-v2">
          <div class="timeline-time-col">
            <span class="timeline-icon-box" title="Rót rượu chúc mừng">
              <svg width="26" height="26" viewBox="0 0 32 32" fill="none">
                <path d="M9 7 L14 15 L14 23 M11 23 L17 23" stroke="var(--color-surface-strong)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                <path d="M23 7 L18 15 L18 23 M15 23 L21 23" stroke="var(--color-surface-strong)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                <path d="M10 9 C11 12 13 13 13.5 13 C14 13 14 12 14 9 Z" fill="var(--color-surface-strong)" />
                <path d="M22 9 C21 12 19 13 18.5 13 C18 13 18 12 18 9 Z" fill="var(--color-surface-strong)" />
                <circle cx="16" cy="7" r="1.5" fill="var(--color-surface-strong)" />
                <circle cx="14" cy="5" r="1" fill="var(--color-surface-strong)" />
                <circle cx="18" cy="5" r="1" fill="var(--color-surface-strong)" />
                <path d="M12 15 C13 17 15 17 16 15" stroke="var(--color-text-tertiary)" stroke-width="1.5" stroke-linecap="round" />
              </svg>
            </span>
            <span class="timeline-time-text">18:00</span>
          </div>
          <div class="timeline-center-dot"></div>
          <div class="timeline-desc-col">Nghi thức thành hôn</div>
        </div>

        <!-- 18:30 (Icon Bánh cưới) -->
        <div class="timeline-row-v2">
          <div class="timeline-time-col">
            <span class="timeline-icon-box" title="Bánh cưới">
              <svg width="26" height="26" viewBox="0 0 32 32" fill="none">
                <path d="M6 25 L26 25" stroke="var(--color-surface-strong)" stroke-width="2" stroke-linecap="round" />
                <rect x="8" y="19" width="16" height="6" rx="2" fill="var(--color-text-inverse)" stroke="var(--color-surface-strong)" stroke-width="1.5" />
                <path d="M8 22 C11 23 13 21 16 22 C19 23 21 21 24 22" stroke="var(--color-text-tertiary)" stroke-width="1.2" fill="none" />
                <rect x="11" y="14" width="10" height="5" rx="1.5" fill="var(--color-text-inverse)" stroke="var(--color-surface-strong)" stroke-width="1.5" />
                <path d="M11 16.5 C13 17.5 14 16 16 17 C18 17.5 19 16 21 16.5" stroke="var(--color-text-tertiary)" stroke-width="1" fill="none" />
                <rect x="13" y="10" width="6" height="4" rx="1" fill="var(--color-text-inverse)" stroke="var(--color-surface-strong)" stroke-width="1.5" />
                <circle cx="16" cy="8" r="1.8" fill="var(--color-text-tertiary)" />
                <circle cx="14.5" cy="9" r="1.2" fill="var(--color-surface-strong)" />
                <circle cx="17.5" cy="9" r="1.2" fill="var(--color-surface-strong)" />
              </svg>
            </span>
            <span class="timeline-time-text">18:30</span>
          </div>
          <div class="timeline-center-dot"></div>
          <div class="timeline-desc-col">Rót rượu giao bôi và cắt bánh</div>
        </div>

        <!-- 19:00 -->
        <div class="timeline-row-v2">
          <div class="timeline-time-col">
            <span class="timeline-time-text">19:00</span>
          </div>
          <div class="timeline-center-dot"></div>
          <div class="timeline-desc-col">Khai tiệc</div>
        </div>

        <!-- 20:00 -->
        <div class="timeline-row-v2">
          <div class="timeline-time-col">
            <span class="timeline-time-text">20:00</span>
          </div>
          <div class="timeline-center-dot"></div>
          <div class="timeline-desc-col">Cô dâu chú rể chúc mừng từng bàn</div>
        </div>

        <!-- 21:30 -->
        <div class="timeline-row-v2">
          <div class="timeline-time-col">
            <span class="timeline-time-text">21:30</span>
          </div>
          <div class="timeline-center-dot"></div>
          <div class="timeline-desc-col">Kết thúc tiệc</div>
        </div>
      </div>
    </div>

    <!-- CINEMATIC BREAK (NGHỈ MẮT ĐIỆN ẢNH TRÀN MÀN HÌNH) -->
    <section class="cinematic-break-section">
      <img
        src="https://assets.chungdoi.com/photo-library/design/47fc6849f535d2209a08e0cf9a194cda339ef7d3d2bf972e9a7f52cb0f02123e.webp"
        onerror="this.src='/assets/images/wedding-walk.jpg'"
        alt="Khoảnh khắc tình yêu"
        class="cinematic-bg-img"
        loading="lazy"
      />
      <div class="cinematic-overlay-gradient">
        <div class="lantern3d" id="lantern3d" aria-hidden="true"></div>
        <span class="cinematic-tag">Về chung một nhà</span>
        <p class="cinematic-quote">
          “Hành trình đẹp nhất là hành trình có anh và em cùng bước chung một đường.”
        </p>
        <div class="cinematic-signature-row">
          <span class="cinematic-seal">✦</span>
          <span class="cinematic-couple-signature">Trung Hiếu &amp; Thanh Hà</span>
          <span class="cinematic-seal">✦</span>
        </div>
      </div>
    </section>

    <!-- PHOTO_DOORS -->

    <!-- RSVP -->

    <!-- 4. HỘP QUÀ MỪNG (Bao lì xì mừng cưới & Popup QR) -->
    <section class="gift-box-section">
      <h2 class="gift-box-heading">Hộp mừng cưới</h2>
      <p class="gift-box-note">Sự hiện diện của bạn là món quà quý giá nhất đối với chúng tôi</p>

      <button type="button" aria-label="Mở hộp mừng cưới" class="ienv-btn" onclick="openGiftBox(this)">
        <div class="gift3d" id="gift3d" aria-hidden="true"></div>
        <div class="ienv-inner-wrap">
          <span class="ienv-sparkle"><svg viewBox="0 0 20 20" width="1em" height="1em" aria-hidden="true" focusable="false"><path fill="currentColor" d="M10.2 1.4C10.7 6.6 12.5 8.8 18.6 9.9C12.7 10.8 10.9 12.9 10.1 18.7C9.2 13 7.5 11.1 1.6 10.4C7.3 9.3 9.3 7.1 10.2 1.4Z"/></svg></span>
          <span class="ienv-sparkle-2"><svg viewBox="0 0 20 20" width="1em" height="1em" aria-hidden="true" focusable="false"><path fill="currentColor" d="M10.2 1.4C10.7 6.6 12.5 8.8 18.6 9.9C12.7 10.8 10.9 12.9 10.1 18.7C9.2 13 7.5 11.1 1.6 10.4C7.3 9.3 9.3 7.1 10.2 1.4Z"/></svg></span>
          <span class="ienv-sparkle-3"><svg viewBox="0 0 20 20" width="1em" height="1em" aria-hidden="true" focusable="false"><path fill="currentColor" d="M10.2 1.4C10.7 6.6 12.5 8.8 18.6 9.9C12.7 10.8 10.9 12.9 10.1 18.7C9.2 13 7.5 11.1 1.6 10.4C7.3 9.3 9.3 7.1 10.2 1.4Z"/></svg></span>
          <span class="ienv-sparkle-4"><svg viewBox="0 0 20 20" width="1em" height="1em" aria-hidden="true" focusable="false"><path fill="currentColor" d="M10.2 1.4C10.7 6.6 12.5 8.8 18.6 9.9C12.7 10.8 10.9 12.9 10.1 18.7C9.2 13 7.5 11.1 1.6 10.4C7.3 9.3 9.3 7.1 10.2 1.4Z"/></svg></span>
          <div class="ienv-img-container">
            <div class="ienv-shadow"></div>
            <img alt="Bao lì xì mừng cưới" loading="lazy" decoding="async" class="ienv-back" src="/images/envelope/song_hy_v2_red.webp" onerror="this.src='https://chungdoi.com/images/envelope/song_hy_v2_red.webp'" />
            <img alt="Bao lì xì mừng cưới" loading="lazy" decoding="async" class="ienv-card" src="/images/envelope/song_hy_v2_red.webp" onerror="this.src='https://chungdoi.com/images/envelope/song_hy_v2_red.webp'" />
          </div>
        </div>
        <p class="ienv-hint"><span>Chạm để mở</span></p>
      </button>

      <!-- Seigaiha wave scale pattern at bottom -->
      <div class="seigaiha-pattern-wrap">
        <svg class="seigaiha-pattern-svg" viewBox="0 0 1000 60" preserveAspectRatio="none">
          <defs>
            <pattern id="seigaiha-pat" width="40" height="20" patternUnits="userSpaceOnUse">
              <path d="M 0 20 A 20 20 0 0 1 40 20" stroke="var(--color-text-tertiary)" stroke-width="1.5" fill="none"/>
              <path d="M 5 20 A 15 15 0 0 1 35 20" stroke="var(--color-text-tertiary)" stroke-width="1.2" fill="none"/>
              <path d="M 10 20 A 10 10 0 0 1 30 20" stroke="var(--color-text-tertiary)" stroke-width="1" fill="none"/>
              <path d="M -20 10 A 20 20 0 0 1 20 10" stroke="var(--color-text-tertiary)" stroke-width="1.5" fill="none"/>
              <path d="M -15 10 A 15 15 0 0 1 15 10" stroke="var(--color-text-tertiary)" stroke-width="1.2" fill="none"/>
              <path d="M 20 10 A 20 20 0 0 1 60 10" stroke="var(--color-text-tertiary)" stroke-width="1.5" fill="none"/>
              <path d="M 25 10 A 15 15 0 0 1 55 10" stroke="var(--color-text-tertiary)" stroke-width="1.2" fill="none"/>
            </pattern>
          </defs>
          <rect width="1000" height="60" fill="url(#seigaiha-pat)"/>
        </svg>
      </div>
    </section>

    <!-- POPUP MODAL MÃ VIETQR KHI BẤM VÀO HỘP QUÀ -->
    <div class="gift-popup-overlay" id="gift-qr-popup" onclick="if(event.target === this) closeGiftQrModal()">
      <div class="gift-popup-card" role="dialog" aria-modal="true" aria-labelledby="gift-popup-title">
        <button class="gift-popup-close-btn" onclick="closeGiftQrModal()" type="button" aria-label="Đóng">&times;</button>
        <div class="gift-popup-emblem"><svg class="hd-seal-svg" viewBox="0 0 64 64" aria-hidden="true" focusable="false"><use href="#hd-seal" filter="url(#hd-stamp)"/></svg></div>
        <h3 class="gift-popup-title" id="gift-popup-title">Mừng cưới</h3>
        <p class="gift-popup-desc">Nếu ở xa không về được, bạn có thể gửi mừng qua mã này.</p>

        <div class="gift-popup-qr-box">
          <div class="gift-popup-bank-name">Vietcombank (VCB)</div>
          <div class="gift-popup-owner-name">HỒ TRUNG HIẾU</div>
          <img 
            src="https://img.vietqr.io/image/970436-0000000000-compact2.png?amount=0&addInfo=MungCuoiTrungHieuThanhHa&accountName=HO%20TRUNG%20HIEU" 
            alt="Mã QR Mừng Cưới" 
            class="gift-popup-qr-img" 
          />
          <div class="gift-popup-acc-number" id="acc-num-val">0000000000</div>
          <button type="button" class="gift-popup-copy-btn" data-acc="0000000000" onclick="copyAccountNumber(this)">
            <i class="fa-regular fa-copy"></i> Sao chép số tài khoản
          </button>
        </div>

        <p style="font-size: 0.88rem; color: var(--color-text-primary); font-style: italic; margin: 0;">
          Hai vợ chồng xin cảm ơn.
        </p>
      </div>
    </div>

    <!-- FOOTER -->
    <footer style="text-align: center; color: var(--gold-bright); padding: 20px 0 56px;">
      <div class="footer-mark"><svg class="hd-seal-svg" viewBox="0 0 64 64" aria-hidden="true" focusable="false"><use href="#hd-seal" filter="url(#hd-stamp)"/></svg><svg class="footer-sprig" viewBox="0 0 160 90" aria-hidden="true" focusable="false"><use href="#hd-sprig"/></svg></div>
      <p style="font-size: 1.05rem;">Cảm ơn mọi người đã đến chung vui với gia đình.</p>
      <p style="font-family: var(--font-family-display); font-size: 1.6rem; margin-top: 6px; letter-spacing: 2px;">
        Trung Hiếu &amp; Thanh Hà
      </p>
    </footer>

  </div>

  <dialog class="photo-viewer" id="photo-viewer" aria-label="Xem ảnh lớn">
    <img alt="" />
    <p class="viewer-note" role="status"></p>
    <button type="button" class="viewer-prev">Trước</button>
    <button type="button" class="viewer-next">Sau</button>
    <button type="button" class="viewer-close">Đóng</button>
  </dialog>

  <!-- TOAST -->
  <div class="custom-toast" id="custom-toast" role="status"></div>

  <!-- JAVASCRIPT -->
  <script>
    // 1. Initialize Swiper 11 3D Coverflow
    document.addEventListener('DOMContentLoaded', function () {
      window.albumSwiper = new Swiper('.album-swiper', {
        effect: 'coverflow',
        grabCursor: true,
        centeredSlides: true,
        slidesPerView: 'auto',
        initialSlide: 4, // 5th slide (5 / 9)
        loop: true,
        speed: 600,
        coverflowEffect: {
          rotate: 32,
          stretch: 0,
          depth: 160,
          modifier: 1,
          slideShadows: true,
        },
        autoplay: {
          delay: 2000,
          disableOnInteraction: false,
        },
        on: {
          slideChange: function () {
            const current = (this.realIndex !== undefined ? this.realIndex : this.activeIndex) + 1;
            const counter = document.getElementById('slide-counter');
            if (counter) counter.textContent = current + ' / 9';
          }
        }
      });
    });

    // 2. Countdown Timer
    function updateCountdown() {
      const targetDate = new Date('2027-01-04T17:30:00').getTime();
      const now = new Date().getTime();
      const diff = targetDate - now;

      if (diff > 0) {
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);

        document.getElementById('cd-days').textContent = String(days).padStart(2, '0');
        document.getElementById('cd-hours').textContent = String(hours).padStart(2, '0');
        document.getElementById('cd-minutes').textContent = String(minutes).padStart(2, '0');
        document.getElementById('cd-seconds').textContent = String(seconds).padStart(2, '0');
      }
    }
    setInterval(updateCountdown, 1000);
    updateCountdown();

    // 3. Open Envelope Action
    const envelopeScreen = document.getElementById('envelope-screen');
    const btnOpenEnvelope = document.getElementById('btn-open-envelope');
    const audioEl = document.getElementById('wedding-audio');
    const musicBtn = document.getElementById('music-toggle-btn');
    let isPlaying = false;
    // Báo trang ngoài ẩn live chat khi hộp mã QR đang mở
    function tellHostPopup(open) {
      try {
        if (window.parent !== window) window.parent.dispatchEvent(new window.parent.CustomEvent('wedding:popup', { detail: open }));
      } catch (e) {}
    }
    // Báo trang ngoài bìa đã mở xong: lúc này live lời chúc mới hiện
    function tellHostOpened() {
      try {
        var h = window.parent;
        if (h === window) return;
        if (h.weddingHostBar) { var pad = document.createElement('style'); pad.textContent = 'body{padding-bottom:76px}'; document.head.appendChild(pad); }
        h.dispatchEvent(new h.CustomEvent('wedding:opened'));
      } catch (e) {}
    }
    function playOnHost() {
      try {
        if (window.parent === window) return false;
        var ev = new window.parent.CustomEvent('wedding:play-audio', { cancelable: true });
        return !window.parent.dispatchEvent(ev);
      } catch (e) { return false; }
    }

    // Lottie: sao vàng quanh con dấu → phong bì mở → cánh hoa rơi
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // Đủ địa chỉ: thiệp nằm trong iframe srcdoc, Safari phân giải đường dẫn ngắn không ổn định ở đây
    var LOTTIE_BASE = (function () {
      var o = '';
      try { o = window.parent.location.origin; } catch (e) {}
      if (!o || o === 'null') o = location.origin && location.origin !== 'null' ? location.origin : '';
      return o + '/lottie/';
    })();
    var sealStars = null;
    var envelopeOpened = false;

    // Khi bìa chưa mở: khoá nội dung phía sau khỏi phím Tab, trình đọc màn hình và cuộn
    var coverBlocked = [];
    document.addEventListener('DOMContentLoaded', function () {
      if (envelopeOpened) return;
      Array.from(document.body.children).forEach(function (el) {
        if (el === envelopeScreen || el.inert || /^(SCRIPT|STYLE|AUDIO)$/.test(el.tagName) || el.id === 'custom-toast') return;
        el.inert = true;
        coverBlocked.push(el);
      });
      document.body.style.overflowY = 'hidden';
    });
    function unblockContent() {
      coverBlocked.forEach(function (el) { el.inert = false; });
      coverBlocked = [];
      document.body.style.overflowY = '';
      envelopeScreen.inert = true;
      if (window.fvSmooth) window.fvSmooth();
      // Chỉ chuyển focus nếu khách đang ở trong thiệp
      var heading = document.querySelector('.top-couple-header');
      if (heading && document.hasFocus()) {
        heading.setAttribute('tabindex', '-1');
        heading.style.outline = 'none';
        heading.focus({ preventScroll: true });
      }
    }

    function whenDotLottie(cb) {
      if (window.DotLottie) return cb(window.DotLottie);
      window.addEventListener('dotlottie:ready', function () { cb(window.DotLottie); }, { once: true });
    }

    // Sao vàng lấp lánh quanh con dấu 囍; giảm chuyển động thì giữ một khung tĩnh
    whenDotLottie(function (DotLottie) {
      var canvas = document.getElementById('seal-stars-lottie');
      if (!canvas || envelopeOpened) return;
      sealStars = new DotLottie({ canvas: canvas, src: LOTTIE_BASE + 'sparkle-stars.lottie', autoplay: !reduceMotion, loop: true });
      if (reduceMotion) sealStars.addEventListener('load', function () { sealStars.setFrame(75); });
    });

    // Three.js: cánh hoa 3D rơi sau thẻ bìa, nhẫn 3D. Không có WebGL thì dùng lại cánh hoa Lottie và ẩn nhẫn
    var petals3d = null;
    var seal3d = null;
    var gift3d = null;
    // Kiểm tra sớm để GSAP không tranh phần hiện ngày cưới với cảnh hạt sáng
    var has3d = !reduceMotion && (function () {
      try {
        var gl = document.createElement('canvas').getContext('webgl2');
        if (!gl) return false;
        var lose = gl.getExtension('WEBGL_lose_context');
        if (lose) lose.loseContext();
        return true;
      } catch (e) { return false; }
    })();

    // Trang ngoài bớt tim bay khi có cảnh 3D đang hiện
    function quietHearts(els) {
      var seen = new Set();
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { if (e.isIntersecting) seen.add(e.target); else seen.delete(e.target); });
        try { window.parent.weddingScene3d = seen.size > 0; } catch (err) {}
      }, { threshold: 0.15 });
      els.forEach(function (el) { if (el) io.observe(el); });
    }
    function initSongHyScenes(scene3d) {
      var q = function (sel) { return document.querySelector(sel); };
      // 1. Dấu sáp
      if (!envelopeOpened) {
        seal3d = scene3d.mountSeal(q('#seal3d'));
        if (seal3d) envelopeScreen.classList.add('has-seal3d');
      }
      // 2. Ngày cưới
      scene3d.mountDate(q('.giant-date-display'));
      // 3 + 5. Đèn lồng và ảnh lụa
      var cine = q('.cinematic-break-section');
      var lanterns = scene3d.mountNear(q('#lantern3d'), function () {
        var l = scene3d.mountLanterns(q('#lantern3d'));
        cine.classList.toggle('has-lanterns', !!l);
        return l;
      });
      cine.addEventListener('click', function (e) {
        if (lanterns.current) lanterns.current.release(e.clientX, e.clientY);
      });
      scene3d.mountNear(cine, function () { return scene3d.mountSilk(cine, q('.cinematic-bg-img')); });
      // 4. Hộp quà
      gift3d = scene3d.mountNear(q('#gift3d'), function () { return scene3d.mountGift(q('#gift3d')); });
      // 5b. Cửa Song Hỷ 3D (mái ngói, cột, biển 囍), không có mèo
      var catDoor = q('.photo-doors');
      if (catDoor) {
        catDoor.classList.add('cats-layout');
        scene3d.mountNear(catDoor, function () { return scene3d.mountCatDoor(catDoor, { cats: false }); });
      }
      if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.refresh();
      // 6. Vòng ảnh thay cho Swiper
      mountAlbum3d(scene3d);
      // 7. Pháo hoa
      scene3d.mountFireworks(q('footer'));
      quietHearts([q('#seal3d'), q('#rings3d'), q('.album3d'), q('.giant-date-display'), cine, q('#gift3d'), q('footer'), catDoor].filter(Boolean));
    }
    // Vòng ảnh xoay dùng CSS 3D, không cần WebGL: máy không có WebGL2 (iPhone iOS 14) vẫn xoay được
    var albumMounted = false;
    function mountAlbum3d(scene3d) {
      if (albumMounted || reduceMotion) return;
      albumMounted = true;
      var wrap = document.querySelector('.album-section-wrap');
      if (!wrap) return;
      var slides = Array.from(wrap.querySelectorAll('.swiper-slide'));
      if (slides.every(function (el) { return el.dataset.swiperSlideIndex; })) {
        slides.sort(function (a, b) { return a.dataset.swiperSlideIndex - b.dataset.swiperSlideIndex; });
      }
      var photos = slides.map(function (el) { var im = el.querySelector('img'); return { src: im.src, alt: im.alt }; });
      if (scene3d.mountAlbum(wrap, photos)) {
        if (window.albumSwiper) window.albumSwiper.destroy(true, true);
        wrap.classList.add('has-album3d');
        if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.refresh();
      }
    }
    function hideRings(el) {
      el.hidden = true;
      if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.refresh();
    }
    function initScene3d() {
      var scene3d = window.WeddingScene;
      if (!envelopeOpened && !reduceMotion) {
        var canvas = document.createElement('canvas');
        canvas.className = 'petals3d';
        canvas.setAttribute('aria-hidden', 'true');
        envelopeScreen.appendChild(canvas);
        petals3d = scene3d.createPetals(canvas);
        if (petals3d) envelopeScreen.classList.add('has-petals3d');
        else canvas.remove();
      }
      if (has3d) initSongHyScenes(scene3d);
      else mountAlbum3d(scene3d);
      var rings = document.getElementById('rings3d');
      if (!rings) return;
      if (!('IntersectionObserver' in window)) return hideRings(rings);
      new IntersectionObserver(function (entries, io) {
        if (!entries.some(function (e) { return e.isIntersecting; })) return;
        io.disconnect();
        if (!scene3d.mountRings(rings)) hideRings(rings);
      }, { rootMargin: '500px' }).observe(rings);
    }
    if (window.WeddingScene) initScene3d();
    else window.addEventListener('scene3d:ready', initScene3d, { once: true });

    // Pháo giấy phun từ hai góc dưới lên giữa thiệp, đi kèm cánh hoa khi mở bìa
    function playConfetti() {
      if (typeof confetti !== 'function') return;
      var colors = ['#d4af37', '#f0dc9c', '#fffdf8', '#f5f0e8', '#6b1e2b', '#b8323f'];
      var shot = { particleCount: 70, spread: 60, startVelocity: 55, ticks: 260, gravity: 0.9, scalar: 0.95, zIndex: 10001, colors: colors };
      confetti(Object.assign({}, shot, { angle: 60, origin: { x: 0, y: 0.9 } }));
      confetti(Object.assign({}, shot, { angle: 120, origin: { x: 1, y: 0.9 } }));
      setTimeout(function () {
        confetti(Object.assign({}, shot, { particleCount: 90, spread: 100, startVelocity: 40, angle: 90, origin: { x: 0.5, y: 0.7 } }));
      }, 250);
    }

    function playPetals() {
      if (reduceMotion) return;
      playConfetti();
      if (petals3d) {
        petals3d.burst();
        return;
      }
      if (!window.DotLottie) return;
      var canvas = document.createElement('canvas');
      canvas.className = 'petals-lottie';
      canvas.setAttribute('aria-hidden', 'true');
      document.body.appendChild(canvas);
      var petals = new window.DotLottie({
        canvas: canvas,
        src: LOTTIE_BASE + 'petals-falling.lottie',
        autoplay: true,
        loop: false,
        layout: { fit: 'cover', align: [0.5, 0] }
      });
      function cleanup() {
        canvas.classList.add('is-done');
        setTimeout(function () { petals.destroy(); canvas.remove(); }, 900);
      }
      petals.addEventListener('complete', cleanup);
      petals.addEventListener('loadError', cleanup);
    }

    var finishedOpen = false;
    function finishOpen() {
      if (finishedOpen) return;
      finishedOpen = true;
      envelopeScreen.classList.add('opened');
      unblockContent();
      window.dispatchEvent(new Event('invite:opened'));
      tellHostOpened();
      if (sealStars) { sealStars.destroy(); sealStars = null; }
      if (seal3d) { seal3d.destroy(); seal3d = null; }
      playPetals();
    }

    // Thẻ bìa lùi đi → phong bì cùng chất liệu hiện ra → dấu 囍 toả sáng rồi tan → nắp lật → lá thư trượt lên
    function playEnvelope(done) {
      var env = document.getElementById('env3d');
      if (!env || typeof gsap === 'undefined') return done();
      var flap = env.querySelector('.env3d-flap');
      var seal = env.querySelector('.env3d-seal');
      var letter = env.querySelector('.env3d-letter');
      var wrap = document.querySelector('.envelope-card-wrap');
      var tl = gsap.timeline({ onComplete: done });
      var wax = seal3d;
      var clock = { t: 0 };
      if (wax) {
        // Dấu sáp 3D rời thẻ, bay tới phong bì, xoay một vòng toả sáng rồi tan
        var host = document.getElementById('seal3d');
        var from = host.getBoundingClientRect();
        host.classList.add('is-flying');
        envelopeScreen.appendChild(host);
        gsap.set(host, { left: from.left + 150, top: from.top + 150 });
        var envH = Math.min(window.innerWidth * 0.82, 340) * 11 / 16;
        tl.to(host, { left: window.innerWidth / 2, top: window.innerHeight / 2 + envH * 0.09, scale: 0.8, duration: 0.7, ease: 'power2.inOut' }, 0);
      }
      tl
        .to(wrap, { opacity: 0, scale: 0.92, y: 16, duration: 0.3, ease: 'power2.in' }, 0)
        .set(env, { display: 'block' })
        .from(env, { opacity: 0, y: 40, scale: 0.92, duration: 0.4, ease: 'power3.out' }, '-=0.05')
        .to(clock, { t: wax ? 1.2 : 0.01, duration: wax ? 1.5 : 0.01, ease: 'none', onUpdate: function () { if (wax) wax.release(clock.t); } }, '+=0.15')
        .to(seal, { scale: 1.35, opacity: 0, duration: 0.28, ease: 'power2.in' }, wax ? '-=0.6' : '<')
        .to(flap, { rotationX: 180, duration: 1.1, ease: 'sine.inOut' }, '-=0.05')
        .set(flap, { zIndex: 0 }, '-=0.55')
        .to(letter, { yPercent: -58, duration: 1.4, ease: 'power2.inOut' }, '-=0.15')
        .to(env, { y: 40, duration: 1.4, ease: 'power2.inOut' }, '<')
        .to({}, { duration: 0.6 });
    }

    btnOpenEnvelope.addEventListener('click', function() {
      if (envelopeOpened) return;
      envelopeOpened = true;

      if (reduceMotion) {
        finishOpen();
      } else {
        playEnvelope(finishOpen);
        setTimeout(finishOpen, 9000); // phòng khi animation bị gián đoạn
      }

      // Trang ngoài có trình phát thì dùng trình phát đó; không có (trang xem trước) mới dùng nhạc trong thiệp
      if (playOnHost()) musicBtn.hidden = true;
      else if (audioEl) {
        audioEl.play().then(() => {
          isPlaying = true;
          musicBtn.classList.add('playing');
        }).catch(() => {});
      }
    });

    // 4. Music Toggle
    musicBtn.addEventListener('click', function() {
      if (!audioEl) return;
      if (isPlaying) {
        audioEl.pause();
        isPlaying = false;
        musicBtn.classList.remove('playing');
      } else {
        audioEl.play().then(() => {
          isPlaying = true;
          musicBtn.classList.add('playing');
        });
      }
    });

    // 5. Copy Account Number
    function copyAccountNumber(btn) {
      const acc = (btn && btn.dataset.acc) || '';
      navigator.clipboard.writeText(acc).then(() => {
        showToast('Đã chép số tài khoản ' + acc);
      }).catch(() => {
        showToast('Số tài khoản: ' + acc);
      });
    }

    // 5b. Thẻ chọn gửi mừng cho chú rể hay cô dâu: bấm hoặc dùng phím mũi tên
    function selectGiftTab(tab) {
      var tabs = Array.from(tab.parentNode.querySelectorAll('.gift-tab'));
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        var panel = document.getElementById(t.getAttribute('aria-controls'));
        if (panel) panel.hidden = !on;
      });
    }
    document.addEventListener('click', function (e) {
      var tab = e.target.closest && e.target.closest('.gift-tab');
      if (tab) selectGiftTab(tab);
    });
    document.addEventListener('keydown', function (e) {
      var tab = e.target.closest && e.target.closest('.gift-tab');
      if (!tab || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight' && e.key !== 'Home' && e.key !== 'End')) return;
      var tabs = Array.from(tab.parentNode.querySelectorAll('.gift-tab'));
      var i = tabs.indexOf(tab);
      var next = e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : (i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
      e.preventDefault();
      selectGiftTab(tabs[next]);
      tabs[next].focus();
    });

    // 6. Open / Close Gift QR Popup Modal
    let giftOpener = null;
    let giftOpening = false;
    // Hộp quà 3D bật nắp, tiền cổ bay ra rồi mới hiện mã QR
    function openGiftBox(btn) {
      if (giftOpening) return;
      if (!gift3d || !gift3d.current) return openGiftQrModal();
      giftOpening = true;
      var show = function () {
        if (!giftOpening) return;
        giftOpening = false;
        btn.focus({ preventScroll: true });
        openGiftQrModal(true);
      };
      gift3d.current.open(show);
      setTimeout(show, 1500);
    }
    function openGiftQrModal(quiet) {
      const modal = document.getElementById('gift-qr-popup');
      if (modal) {
        giftOpener = document.activeElement;
        document.body.appendChild(modal); // thoát khỏi lớp xếp chồng của section để nằm trên nút nhạc
        modal.classList.add('active');
        tellHostPopup(true);
        setTimeout(function () { modal.querySelector('.gift-popup-close-btn').focus(); }, 60);
        if (!quiet && !reduceMotion && typeof confetti === 'function') {
          confetti({
            particleCount: 60,
            spread: 70,
            origin: { y: 0.6 },
            colors: ['#f5f0e8', '#f5f0e8', '#6b1e2b', '#fffdf8']
          });
        }
      }
    }

    function closeGiftQrModal() {
      const modal = document.getElementById('gift-qr-popup');
      if (modal) {
        modal.classList.remove('active');
        tellHostPopup(false);
        if (gift3d && gift3d.current) gift3d.current.close();
        if (giftOpener) giftOpener.focus();
        giftOpener = null;
      }
    }

    // Hộp quà: Esc để đóng, Tab quay vòng bên trong
    document.addEventListener('keydown', function (e) {
      const modal = document.getElementById('gift-qr-popup');
      if (!modal || !modal.classList.contains('active')) return;
      if (e.key === 'Escape') return closeGiftQrModal();
      if (e.key !== 'Tab') return;
      const items = modal.querySelectorAll('button');
      const first = items[0], last = items[items.length - 1];
      if (!modal.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
      else if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });

    function showToast(msg) {
      const toast = document.getElementById('custom-toast');
      toast.textContent = msg;
      toast.classList.add('active');
      setTimeout(() => {
        toast.classList.remove('active');
      }, 3000);
    }

    // 7. GSAP + ScrollTrigger Cinematic Animations & Infinity Loops
    document.addEventListener('DOMContentLoaded', function () {
      // Giảm chuyển động: dùng nhánh tĩnh bên dưới
      if (!reduceMotion && typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
        gsap.registerPlugin(ScrollTrigger);

        // A. Cinematic Break: Parallax Scrubbing cho ảnh nền
        gsap.fromTo(
          '.cinematic-bg-img',
          { scale: 1.04, y: -20 },
          {
            scale: 1.16,
            y: 20,
            ease: 'none',
            scrollTrigger: {
              trigger: '.cinematic-break-section',
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1.2,
            },
          }
        );

        // B. Cinematic Break: Timeline xuất hiện chữ mượt mà khi cuộn tới
        const cinematicTl = gsap.timeline({
          scrollTrigger: {
            trigger: '.cinematic-break-section',
            start: 'top 75%',
            toggleActions: 'play none none none',
          },
        });
        cinematicTl
          .fromTo(
            '.cinematic-tag',
            { opacity: 0, y: 24 },
            { opacity: 0.95, y: 0, duration: 0.75, ease: 'power3.out' }
          )
          .fromTo(
            '.cinematic-quote',
            { opacity: 0, y: 30, scale: 0.95 },
            { opacity: 1, y: 0, scale: 1, duration: 0.9, ease: 'power3.out' },
            '-=0.45'
          )
          .fromTo(
            '.cinematic-signature-row',
            { opacity: 0, y: 20 },
            { opacity: 1, y: 0, duration: 0.75, ease: 'power3.out' },
            '-=0.55'
          );

        // C. Scroll Reveal cho các Khung Card thông tin
        gsap.utils.toArray('.oriental-bracket-card').forEach((card) => {
          gsap.fromTo(
            card,
            { opacity: 0, y: 36, scale: 0.98 },
            {
              opacity: 1,
              y: 0,
              scale: 1,
              duration: 0.85,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: card,
                start: 'top 88%',
                toggleActions: 'play none none none',
              },
            }
          );
        });

        // D. Infinity Animation cho 2 Bao Lì Xì (Lắc lư bồng bềnh vô tận)
        gsap.to('.ienv-card', {
          y: -10,
          rotation: -7,
          duration: 2.8,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
        gsap.to('.ienv-back', {
          y: -14,
          rotation: -18,
          duration: 3.2,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
          delay: 0.35,
        });
        gsap.to('.ienv-shadow', {
          scale: 0.82,
          opacity: 0.28,
          duration: 2.8,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      } else {
        // Fallback nếu chưa tải được thư viện CDN
        const el = document.querySelector('.cinematic-break-section');
        if (el) el.classList.add('is-in-view');
      }
    });
  </script>
  <!-- Đèn lồng ảnh, cửa Song Hỷ, xem ảnh lớn -->
  <script>
  (function () {
    var viewer = document.getElementById('photo-viewer');
    var big = viewer.querySelector('img');
    var note = viewer.querySelector('.viewer-note');
    var prev = viewer.querySelector('.viewer-prev');
    var next = viewer.querySelector('.viewer-next');
    var group = [];
    var at = 0;
    var opener = null;

    function show(i) {
      at = (i + group.length) % group.length;
      var im = group[at].querySelector('img');
      note.textContent = 'Đang tải ảnh';
      big.alt = im.alt;
      big.src = im.src;
      if (big.complete && big.naturalWidth) label();
    }
    function label() { note.textContent = group.length > 1 ? (at + 1) + ' / ' + group.length : ''; }
    big.addEventListener('load', label);
    big.addEventListener('error', function () { if (viewer.open) note.textContent = 'Ảnh chưa tải được'; });
    prev.addEventListener('click', function () { show(at - 1); });
    next.addEventListener('click', function () { show(at + 1); });
    viewer.querySelector('.viewer-close').addEventListener('click', function () { viewer.close(); });
    viewer.addEventListener('click', function (e) { if (e.target === viewer) viewer.close(); });
    viewer.addEventListener('keydown', function (e) {
      if (group.length < 2) return;
      if (e.key === 'ArrowLeft') show(at - 1);
      if (e.key === 'ArrowRight') show(at + 1);
    });
    var startX = null;
    viewer.addEventListener('touchstart', function (e) { startX = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
    viewer.addEventListener('touchend', function (e) {
      if (startX === null || group.length < 2) return;
      var dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 48) show(at + (dx < 0 ? 1 : -1));
    });
    viewer.addEventListener('close', function () {
      document.body.style.overflowY = '';
      tellHostPopup(false);
      if (opener && opener.isConnected) opener.focus({ preventScroll: true });
    });

    Array.from(document.querySelectorAll('[data-photo-group]')).forEach(function (box) {
      Array.from(box.querySelectorAll('[data-photo]')).forEach(function (btn) {
        function openPhoto() {
          if (viewer.open || !btn.isConnected) return;
          opener = btn;
          group = Array.from(box.querySelectorAll('[data-photo]'));
          prev.hidden = next.hidden = group.length < 2;
          show(group.indexOf(btn));
          viewer.showModal();
          document.body.style.overflowY = 'hidden';
          tellHostPopup(true);
        }
        btn.addEventListener('click', openPhoto);
        // Ảnh hỏng thì bỏ cả khung, không để ô trống
        var im = btn.querySelector('img');
        function drop() {
          var row = btn.closest('.lantern-row');
          btn.remove();
          if (row && !row.querySelector('[data-photo]')) row.remove();
          if (!box.querySelector('[data-photo]')) box.remove();
        }
        im.addEventListener('error', drop);
        if (im.complete && !im.naturalWidth && im.currentSrc) drop();
      });
    });

    var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var lanterns = document.querySelector('.photo-lanterns');
    if (lanterns) {
      var all = Array.from(lanterns.querySelectorAll('.photo-lantern'));
      if (still || !('IntersectionObserver' in window)) {
        all.forEach(function (el) { el.classList.add('is-lit'); });
      } else {
        lanterns.classList.add('lanterns-wait');
        var io = new IntersectionObserver(function (entries) {
          entries.forEach(function (en) {
            if (!en.isIntersecting) return;
            io.unobserve(en.target);
            var i = Array.from(en.target.parentNode.querySelectorAll('.photo-lantern')).indexOf(en.target);
            setTimeout(function () { en.target.classList.add('is-lit'); }, i * 450);
          });
        }, { threshold: 0.35 });
        all.forEach(function (el) { io.observe(el); });
      }
    }

    // Cửa mở theo cuộn: vừa ló vào màn hình là bắt đầu mở, cuộn lên thì khép lại
    var frame = document.querySelector('.doors-frame');
    if (frame && !still && typeof gsap !== 'undefined') {
      var left = frame.querySelector('.door-left');
      var right = frame.querySelector('.door-right');
      var photo = frame.querySelector('.doors-photo img');
      var doorTl = gsap.timeline({ paused: true, defaults: { ease: 'none' } })
        .fromTo(left, { rotationY: 0 }, { rotationY: -112, duration: 1 }, 0)
        .fromTo(right, { rotationY: 0 }, { rotationY: 112, duration: 1 }, 0)
        .fromTo(photo, { scale: 1.12 }, { scale: 1, duration: 1 }, 0);
      var doorTick = function () {
        var r = frame.getBoundingClientRect();
        var vh = window.innerHeight || 1;
        var p = Math.min(1, Math.max(0, (vh - r.top) / (vh * 0.65)));
        gsap.to(doorTl, { progress: p * p * (3 - 2 * p), duration: 0.35, ease: 'power1.out', overwrite: true });
      };
      window.addEventListener('scroll', doorTick, { passive: true });
      window.addEventListener('resize', doorTick);
      doorTick();
    }
  })();
  </script>
  <!-- Hiệu ứng chữ & ảnh (GSAP + ScrollTrigger + SplitText) -->
  <style>
    .split-line-mask { overflow: hidden; display: block; }
    .hero-wait-names .top-couple-header > *, .hero-wait-photo .pagoda-hero-wrap { opacity: 0; }
    .js-anim .pagoda-hero-svg image { transform-box: fill-box; transform-origin: 50% 50%; }
    /* Vạch vàng tiến độ cuộn ở mép trên */
    .scroll-gold { position: fixed; z-index: 50; top: 0; left: 0; right: 0; height: 2px; pointer-events: none; transform: scaleX(0); transform-origin: 0 50%;
      background: linear-gradient(90deg, #b8914a, #ecd09a 60%, #fff4d6); box-shadow: 0 0 8px rgba(236, 208, 154, .7); }
    /* Bụi vàng lấp lánh trên nền đỏ */
    .gold-dust { position: absolute; z-index: 1; width: 4px; height: 4px; border-radius: 50%; pointer-events: none; opacity: 0;
      background: radial-gradient(circle, #fff6dc 0 30%, rgba(236, 208, 154, .8) 45%, transparent 70%); box-shadow: 0 0 6px 1px rgba(236, 208, 154, .55); }
    /* Vệt sáng lướt qua nút đỏ viền vàng */
    @media (prefers-reduced-motion: no-preference) {
      .btn-maps-link, .gift-popup-copy-btn, .envelope-screen .btn-open-envelope { position: relative; overflow: hidden; }
      .btn-maps-link::after, .gift-popup-copy-btn::after, .envelope-screen .btn-open-envelope::after {
        content: ''; position: absolute; inset: 0; border-radius: inherit; pointer-events: none;
        background: linear-gradient(110deg, transparent 38%, rgba(255, 240, 205, .38) 50%, transparent 62%) no-repeat;
        background-size: 60% 100%; background-position: -120% 0; animation: btn-sheen 4.2s ease-in-out infinite;
      }
      .gift-popup-copy-btn::after { animation-delay: 1.2s; }
    }
    @keyframes btn-sheen { 0%, 62% { background-position: -120% 0; } 100% { background-position: 260% 0; } }
  </style>
  <script>
  (function () {
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;
    var hasSplit = typeof SplitText !== 'undefined';
    gsap.registerPlugin(ScrollTrigger);
    if (hasSplit) gsap.registerPlugin(SplitText);

    var mm = gsap.matchMedia();
    // Tôn trọng tuỳ chọn giảm chuyển động của hệ điều hành
    mm.add('(prefers-reduced-motion: no-preference)', function () {
      document.documentElement.classList.add('js-anim');

      function splitChars(el) {
        return hasSplit ? new SplitText(el, { type: 'words,chars', mask: 'words' }).chars : [el];
      }
      function splitLines(el) {
        return hasSplit ? new SplitText(el, { type: 'lines', mask: 'lines', linesClass: 'split-line-mask' }).lines : [el];
      }

      // 1. HERO: chạy khi mở thiệp (hoặc ngay nếu không có phong bì)
      var heroPlayed = false;
      function playHero() {
        if (heroPlayed) return;
        heroPlayed = true;
        var tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
        tl.from('.double-hy-circle', { scale: 1.5, rotation: -10, opacity: 0, duration: 0.55, ease: 'power4.in' })
          .from('.role-badge', { y: 14, opacity: 0, duration: 0.6, stagger: 0.12 }, '-=0.6');
        document.querySelectorAll('.top-couple-header .name-serif').forEach(function (el, i) {
          tl.from(splitChars(el), { yPercent: 110, opacity: 0, filter: 'blur(6px)', duration: 0.8, stagger: 0.035 }, i === 0 ? '-=0.35' : '<0.15');
        });
        // Bỏ lớp ẩn trong cùng nhịp với lúc GSAP đặt trạng thái đầu, để không lộ ra một khung hình
        document.documentElement.classList.remove('hero-wait-names');
      }
      var photoPlayed = false;
      function playPhoto() {
        if (photoPlayed) return;
        photoPlayed = true;
        gsap.timeline({ defaults: { ease: 'power3.out' } })
          .from('.pagoda-hero-svg', { y: 50, opacity: 0, duration: 0.9 })
          .from('.pagoda-hero-svg image', { scale: 1.25, duration: 2.2, ease: 'power2.out' }, '<');
        document.documentElement.classList.remove('hero-wait-photo');
      }
      var envelope = document.getElementById('envelope-screen');
      if (!envelope || envelope.classList.contains('opened')) {
        document.fonts.ready.then(function () { playHero(); playPhoto(); });
      } else {
        document.documentElement.classList.add('hero-wait-names', 'hero-wait-photo');
        window.addEventListener('invite:opened', function () {
          playPhoto(); // pháo giấy vừa nổ là ảnh hiện luôn
          document.fonts.ready.then(function () { setTimeout(playHero, 300); });
        });
      }

      // Ảnh hero trôi nhẹ khi cuộn (parallax)
      gsap.to('.pagoda-hero-wrap', {
        yPercent: 10,
        ease: 'none',
        scrollTrigger: { trigger: '.top-hero-section', start: 'top top', end: 'bottom top', scrub: true },
      });

      document.fonts.ready.then(function () {
        // 2. Tiêu đề các phần: chữ trồi lên từng ký tự
        gsap.utils.toArray('.card-title-red, .album-title-gold, .countdown-heading, .event-time-heading, .gift-box-heading, .venue-title-bold').forEach(function (el) {
          gsap.from(splitChars(el), {
            yPercent: 100,
            opacity: 0,
            duration: 0.7,
            ease: 'power3.out',
            stagger: 0.025,
            scrollTrigger: { trigger: el, start: 'top 85%', once: true },
          });
        });

        // 3. Tên bố mẹ, tên cô dâu chú rể trong thẻ: hiện từng dòng
        gsap.utils.toArray('.parents-two-col .parent-col').forEach(function (col) {
          var items = col.querySelectorAll('.parent-role, .parent-name-red, .child-subrole, .child-fullname');
          gsap.from(items, {
            y: 22,
            opacity: 0,
            duration: 0.7,
            ease: 'power2.out',
            stagger: 0.1,
            scrollTrigger: { trigger: col, start: 'top 85%', once: true },
          });
        });
        gsap.from('.col-divider', { scaleY: 0, transformOrigin: 'top', duration: 1, ease: 'power2.inOut', scrollTrigger: { trigger: '.parents-two-col', start: 'top 85%', once: true } });

        // 4. Câu trích dẫn điện ảnh: hiện theo dòng
        gsap.utils.toArray('.cinematic-quote, .venue-address-text, .lunar-date-text').forEach(function (el) {
          gsap.from(splitLines(el), {
            yPercent: 100,
            duration: 0.9,
            ease: 'power3.out',
            stagger: 0.12,
            scrollTrigger: { trigger: el, start: 'top 88%', once: true },
          });
        });

        // 5. Ngày cưới lớn & đồng hồ đếm ngược
        if (!has3d) gsap.from('.giant-day-num', { scale: 0.4, opacity: 0, duration: 1, ease: 'back.out(1.8)', scrollTrigger: { trigger: '.giant-date-display', start: 'top 85%', once: true } });
        if (!has3d) gsap.from('.giant-month-text, .giant-year-text, .giant-date-sep', { x: -20, opacity: 0, duration: 0.7, stagger: 0.1, ease: 'power2.out', scrollTrigger: { trigger: '.giant-date-display', start: 'top 85%', once: true } });
        gsap.from('.cd-item', { y: 30, opacity: 0, scale: 0.9, duration: 0.6, stagger: 0.1, ease: 'back.out(1.5)', scrollTrigger: { trigger: '.countdown-wrapper', start: 'top 88%', once: true } });

        // 6. Lịch trình: đường dọc tự vẽ, các mốc trượt vào xen kẽ
        gsap.from('.timeline-vertical-line', { scaleY: 0, transformOrigin: 'top', ease: 'none', scrollTrigger: { trigger: '.timeline-container-v2', start: 'top 75%', end: 'bottom 70%', scrub: true } });
        gsap.utils.toArray('.timeline-row-v2').forEach(function (row, i) {
          var dir = i % 2 === 0 ? -1 : 1;
          var tl = gsap.timeline({ scrollTrigger: { trigger: row, start: 'top 85%', once: true } });
          tl.from(row.querySelector('.timeline-center-dot'), { scale: 0, duration: 0.45, ease: 'back.out(2.5)' })
            .from(row.querySelector('.timeline-time-col'), { x: 40 * dir, opacity: 0, duration: 0.6, ease: 'power2.out' }, '-=0.2')
            .from(row.querySelector('.timeline-desc-col'), { x: -40 * dir, opacity: 0, duration: 0.6, ease: 'power2.out' }, '<');
        });


        // 8. Ảnh: album mở rộng từ giữa, ảnh trong nội dung hiện bằng clip-path
        gsap.from('.album-swiper', { clipPath: 'inset(12% 30% 12% 30% round 24px)', opacity: 0.4, duration: 1.3, ease: 'power3.inOut', scrollTrigger: { trigger: '.album-swiper', start: 'top 85%', once: true } });
        gsap.utils.toArray('.red-body-section img').forEach(function (img) {
          if (img.closest('.swiper') || img.closest('.gift-popup-overlay') || img.closest('[data-photo-group]')) return;
          gsap.from(img, { clipPath: 'inset(100% 0% 0% 0%)', scale: 1.15, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: img, start: 'top 90%', once: true } });
        });

        // 9. Chữ 囍 chìm hai bên trôi ngược chiều khi cuộn
        gsap.to('.wm-left', { yPercent: -30, ease: 'none', scrollTrigger: { trigger: '.red-body-section', start: 'top bottom', end: 'bottom top', scrub: true } });
        gsap.to('.wm-right', { yPercent: 30, ease: 'none', scrollTrigger: { trigger: '.red-body-section', start: 'top bottom', end: 'bottom top', scrub: true } });

        // 10. Vạch vàng chạy theo tiến độ cuộn cả thiệp
        var bar = document.createElement('div');
        bar.className = 'scroll-gold';
        bar.setAttribute('aria-hidden', 'true');
        document.body.appendChild(bar);
        gsap.to(bar, { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });

        // 11. Gạch chỉ vàng dưới tiêu đề kéo dài ra từ giữa
        gsap.utils.toArray('.card-title-red, .countdown-heading, .album-title-gold, .gift-box-heading').forEach(function (el) {
          var size = getComputedStyle(el).backgroundSize;
          if (!size || size === 'auto' || size.indexOf('%') < 0) return;
          gsap.fromTo(el, { backgroundSize: '0% 1px' }, { backgroundSize: size, duration: 1.1, ease: 'power2.inOut', delay: 0.25, scrollTrigger: { trigger: el, start: 'top 85%', once: true } });
        });

        // 12. Đèn lồng rơi xuống từ dây rồi đung đưa; ảnh trong đèn trôi nhẹ theo cuộn
        gsap.utils.toArray('.lantern-row').forEach(function (row) {
          gsap.from(row.querySelectorAll('.photo-lantern'), { top: -70, opacity: 0, duration: 1.3, ease: 'back.out(1.6)', stagger: 0.18, scrollTrigger: { trigger: row, start: 'top 85%', once: true } });
        });
        gsap.utils.toArray('.photo-lantern .lantern-body img').forEach(function (img) {
          gsap.fromTo(img, { yPercent: -6, scale: 1.14 }, { yPercent: 6, scale: 1.14, ease: 'none', scrollTrigger: { trigger: img.closest('.photo-lantern'), start: 'top bottom', end: 'bottom top', scrub: true } });
        });

        // 13. Số đếm ngược lật lên mỗi lần đổi
        if ('MutationObserver' in window) {
          document.querySelectorAll('.cd-num').forEach(function (el) {
            var last = el.textContent;
            new MutationObserver(function () {
              if (el.textContent === last) return;
              last = el.textContent;
              gsap.fromTo(el, { yPercent: -35, opacity: 0.2, rotationX: 70 }, { yPercent: 0, opacity: 1, rotationX: 0, duration: 0.45, ease: 'power3.out', overwrite: true });
            }).observe(el, { childList: true, characterData: true, subtree: true });
          });
        }

        // 14. Chữ ký tên đôi viết dần ra từ trái sang phải
        gsap.utils.toArray('.cinematic-couple-signature, footer p:last-child').forEach(function (el) {
          gsap.fromTo(el, { clipPath: 'inset(-20% 100% -20% 0%)' }, { clipPath: 'inset(-20% 0% -20% 0%)', duration: 1.6, ease: 'power2.inOut', delay: 0.4, scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
        });

        // 15. Cuối thiệp: con dấu 囍 đóng xuống, cành mai mọc ra
        var mark = document.querySelector('.footer-mark');
        if (mark) {
          gsap.timeline({ scrollTrigger: { trigger: mark, start: 'top 92%', once: true } })
            .from(mark.querySelector('.hd-seal-svg'), { scale: 2.6, rotation: -24, opacity: 0, duration: 0.5, ease: 'power4.in' })
            .to(mark, { y: 3, duration: 0.08, yoyo: true, repeat: 1, ease: 'power1.inOut' })
            .from(mark.querySelector('.footer-sprig'), { scale: 0, rotation: -40, transformOrigin: '0% 100%', duration: 1, ease: 'back.out(1.7)' }, '-=0.05');
        }

        // 16. Lời mời "Chạm để mở" ở hộp quà nhấp nháy nhẹ
        gsap.to('.ienv-hint', { opacity: 0.55, duration: 1.2, repeat: -1, yoyo: true, ease: 'sine.inOut' });

        // 17. Bụi vàng lấp lánh trôi lên trên nền đỏ
        var red = document.querySelector('.red-body-section');
        if (red) {
          var rand = function (a, b) { return a + Math.random() * (b - a); };
          for (var d = 0; d < 18; d++) {
            var dot = document.createElement('span');
            dot.className = 'gold-dust';
            dot.setAttribute('aria-hidden', 'true');
            dot.style.left = rand(2, 98) + '%';
            dot.style.top = rand(2, 98) + '%';
            var sc = rand(0.6, 1.6);
            red.appendChild(dot);
            gsap.fromTo(dot, { opacity: 0, y: 0, x: 0, scale: sc }, { opacity: rand(0.5, 0.95), y: -rand(40, 110), x: rand(-24, 24), duration: rand(3.5, 7), delay: rand(0, 6), repeat: -1, yoyo: true, ease: 'sine.inOut' });
          }
        }

        ScrollTrigger.refresh();
      });

      return function () {
        document.documentElement.classList.remove('js-anim', 'hero-wait-names', 'hero-wait-photo');
        document.querySelectorAll('.scroll-gold, .gold-dust').forEach(function (el) { el.remove(); });
      };
    });
  })();
  </script>
</body>
</html>
`;

type FramePhoto = { src: string; title?: string };

const SAMPLE_BASE = 'https://assets.chungdoi.com/photo-library/design/';
// Cùng bộ ảnh mẫu với album, chỉ dùng khi cặp đôi chưa tải ảnh nào
const SAMPLE_FRAME_PHOTOS: FramePhoto[] = [
  'ebb7a7e1bbe7e4924b4b406da9f6eff2ced994c56ce215db53c8754e1e9507f2',
  '4d6e1c30ebc284cd280f15c6eaec1bcaf217e11ae77ebd6d3ab2451862b4cb16',
  '67bc491069e7000fb81801493762b54b2ce50ec17480bf130c57a80070d3cd07',
  '6838b166521568b23a25f69ee82521ce4a139e19cd62421ca29b914617acb26c',
  'aafe53b0d5d87b34515c07c01477fe0d0f73c3f147db4991c338e87dba8b6774',
  '7520b82ba87951110cb2eb9db56e70d3df7c333f0da9159890e1567c627aaada',
].map((id) => ({ src: `${SAMPLE_BASE}${id}.webp` }));

const frameImg = (p: FramePhoto, fallback: string) =>
  `<img src="${p.src}" alt="${p.title || fallback}" loading="lazy" decoding="async" />`;

/** Dây đèn lồng: 3 đến 5 ảnh, xếp 2-1-2 */
function lanternsHtml(photos: FramePhoto[]): string {
  if (photos.length < 3) return '';
  const rows = photos.length === 4 ? [2, 2] : photos.length === 3 ? [2, 1] : [2, 1, 2];
  let i = 0;
  const body = rows
    .map((n) => {
      const items = photos
        .slice(i, i + n)
        .map((p, k) => {
          const label = `Ảnh đèn lồng ${i + k + 1}`;
          return `<button type="button" class="photo-lantern" data-photo aria-label="Xem lớn: ${p.title || label}"><svg class="lantern-art lantern-art-back" viewBox="0 0 120 200" aria-hidden="true" focusable="false"><use href="#hd-lantern-back"/></svg><span class="lantern-body">${frameImg(p, label)}</span><svg class="lantern-art" viewBox="0 0 120 200" aria-hidden="true" focusable="false"><use href="#hd-lantern-front"/></svg></button>`;
        })
        .join('');
      i += n;
      return `<div class="lantern-row${n === 1 ? ' is-single' : ''}"><svg class="lantern-rope" viewBox="0 0 100 48" preserveAspectRatio="none" aria-hidden="true"><path d="M0 4 Q50 72 100 4" /></svg>${items}</div>`;
    })
    .join('');
  return `<div class="photo-lanterns" data-photo-group role="group" aria-label="Ảnh trong đèn lồng">${body}</div>`;
}

/** Cửa Song Hỷ: một ảnh sau hai cánh cửa */
function doorsHtml(photo?: FramePhoto): string {
  if (!photo) return '';
  return `<div class="photo-doors" data-photo-group role="group" aria-label="Ảnh sau cửa Song Hỷ"><div class="doors-frame"><button type="button" class="doors-photo" data-photo aria-label="Xem lớn ảnh sau cửa">${frameImg(photo, 'Ảnh cưới sau cửa Song Hỷ')}</button><div class="door-leaf door-left" aria-hidden="true"><span class="door-hy">喜</span></div><div class="door-leaf door-right" aria-hidden="true"><span class="door-hy">喜</span></div></div></div>`;
}

/**
 * Hàm điền động thông tin thực tế từ WeddingConfig vào template Song Hỷ V2 Đỏ
 */
const DEFAULT_TONE_THEME = 'song-hy-v2-do';
/**
 * Tông Trắng đỏ: hai mảng nền đỏ (màn phong bì, thân thiệp) thành trắng ngà, chữ sáng vốn nằm trên nền đỏ
 * chuyển sang mực đỏ son để đủ tương phản; nút, dấu, cửa, đèn lồng giữ đỏ son.
 */
const WHITE_CSS = `<style>
.envelope-screen{background:radial-gradient(ellipse 90% 70% at 50% 42%,#ffffff 0%,#fbf8f2 55%,#efe7d9 100%)}
.envelope-screen::before{opacity:.32}
.red-body-section{background:#fbf8f2;background-image:radial-gradient(circle at 50% 20%,#ffffff 0%,#fbf8f2 55%,#f3ecdf 100%)}
.album-title-gold,.gift-box-heading{color:#7a1521;background-image:linear-gradient(90deg,transparent,#b8914a,transparent)}
.gift-box-note,.ienv-hint,.ienv-hint span{color:#7a1521}
.red-body-section>footer{color:#7a1521!important}
.wave-transition-svg path{fill:#fbf8f2}
.wave-transition-wrap{filter:drop-shadow(0 -1px 0 rgba(184,145,74,.45))}
</style>`;
const TONED = new Map<string, string>();
/** HTML gốc đã đổi tông (tính một lần cho mỗi tông); thẻ html mang data-tone để cảnh 3D đổi màu theo. */
function tonedHtml(tone: string): string {
  let html = TONED.get(tone);
  if (!html) {
    const t = SONG_HY_SHIFTS[tone];
    html = shiftCss(SONG_HY_V2_DO_HTML, t).replace('<html lang="vi">', `<html lang="vi" data-tone="${tone}">`);
    const extra = (t ? `<style>:root{--ienv-tint:hue-rotate(${t.h - 355}deg) saturate(${t.s})}</style>` : '') + (tone === 'trang' ? WHITE_CSS : '');
    if (extra) html = html.replace('</head>', () => `${extra}</head>`);
    TONED.set(tone, html);
  }
  return html;
}

export function renderDynamicSongHyHtml(rawConfig: WeddingConfig, rawGuestName: string = 'Quý Khách'): string {
  const tone = toneOf(DEFAULT_TONE_THEME, rawConfig.tone);
  let html = tonedHtml(tone);
  const { customHtml: _unused, customAiHtml: _ai, guestMap: _guests, ...usable } = rawConfig as WeddingConfig & { customHtml?: string };
  const config = escDeep(usable) as WeddingConfig;
  const guestName = esc(rawGuestName);
  const invite = config.invite;

  const groomName = config.groom?.name || 'Chú Rể';
  const groomFullName = config.groom?.fullName || groomName;
  const brideName = config.bride?.name || 'Cô Dâu';
  const brideFullName = config.bride?.fullName || brideName;

  const groomFather = config.groom?.fatherName || config.groom?.father || (invite ? '' : 'Hồ Vân An');
  const groomMother = config.groom?.motherName || config.groom?.mother || (invite ? '' : 'Hồ Mỹ Linh');
  const brideFather = config.bride?.fatherName || config.bride?.father || (invite ? '' : 'Đặng Quốc Đạt');
  const brideMother = config.bride?.motherName || config.bride?.mother || (invite ? '' : 'Đặng Quỳnh Anh');

  // Ngày được chèn vào mã JS nên chỉ nhận đúng dạng ngày giờ
  const weddingDateStr = /^\d{4}-\d{2}-\d{2}(?:T[\d:.]{4,12}(?:Z|[+-]\d{2}:?\d{2})?)?$/.test(rawConfig.weddingDate || '')
    ? rawConfig.weddingDate
    : '2027-01-04T17:30:00';
  const weddingDate = new Date(weddingDateStr);
  const isValidDate = !isNaN(weddingDate.getTime());

  const dayStr = isValidDate ? String(weddingDate.getDate()).padStart(2, '0') : '04';
  const monthStr = isValidDate ? String(weddingDate.getMonth() + 1).padStart(2, '0') : '01';
  const yearStr = isValidDate ? String(weddingDate.getFullYear()) : '2027';

  // Thay thế tên cặp đôi
  // Tên đầy đủ thay trước, nếu không họ của cặp mẫu còn sót lại trước tên gọi
  html = html.replace(/Hồ Trung Hiếu/g, () => groomFullName);
  html = html.replace(/Đặng Thanh Hà/g, () => brideFullName);
  html = html.replace(/HỒ TRUNG HIẾU/g, () => groomFullName.toUpperCase());
  html = html.replace(/Trung Hiếu &amp; Thanh Hà/g, `${groomName} &amp; ${brideName}`);
  html = html.replace(/TRUNG HIẾU &amp; THANH HÀ/g, `${groomName.toUpperCase()} &amp; ${brideName.toUpperCase()}`);
  html = html.replace(/Trung Hiếu/g, groomName);
  html = html.replace(/TRUNG HIẾU/g, groomName.toUpperCase());
  html = html.replace(/Thanh Hà/g, brideName);
  html = html.replace(/THANH HÀ/g, brideName.toUpperCase());


  // Bố mẹ
  html = html.replace(/Hồ Vân An/g, groomFather);
  html = html.replace(/Hồ Mỹ Linh/g, groomMother);
  html = html.replace(/Đặng Quốc Đạt/g, brideFather);
  html = html.replace(/Đặng Quỳnh Anh/g, brideMother);

  // 1. Ánh xạ Ảnh Banner Cung Đình (Khung Vòm):
  // Nếu cặp đôi đã upload ảnh bìa (hero) riêng, áp dụng vào khung vòm. Nếu chưa, giữ ảnh mẫu Song Hỷ V2.
  const isCustomHero =
    config.images?.hero &&
    config.images.hero !== '/assets/images/wedding-hero.jpg' &&
    !config.images.hero.endsWith('wedding-hero.jpg') &&
    config.images.hero.trim() !== '';

  if (isCustomHero) {
    html = html.replace(
      /href="https:\/\/assets\.chungdoi\.com\/photo-library\/design\/c0c85699ec961efa2db8747663ff1a34ad9237b8f5c4bc9c18db8e5c33e16f76\.webp"/g,
      `href="${config.images.hero}"`
    );
  }

  // 2. Album 9 ảnh + 1 ảnh cửa + 5 đèn lồng: ô nào cặp đôi chưa có ảnh (chưa thay hoặc đã xoá) thì dùng ảnh mẫu của ô đó
  const ownPhoto = (src?: string) => !!src && src.trim() !== '' && !src.startsWith('/assets/');
  const rawAlbum = config.albumPhotos || [];
  const samples = originalPhotos('song-hy-v2-do').album;
  const slot = (i: number): FramePhoto => (ownPhoto(rawAlbum[i]?.src) ? rawAlbum[i] : { src: samples[i] });
  const hasOwnAlbum = rawAlbum.some((p) => ownPhoto(p?.src));

  if (hasOwnAlbum) {
    const newSlidesHtml = Array.from({ length: 9 }, (_, idx) => slot(idx))
      .map(
        (p, idx) =>
          `          <div class="swiper-slide">\n            <img src="${p.src}" alt="${p.title || `Ảnh ${idx + 1}`}" />\n          </div>`
      )
      .join('\n');

    html = html.replace(
      /<div class="swiper-wrapper">[\s\S]*?<\/div>\s*<\/div>\s*<!-- Slide Indicator -->/m,
      `<div class="swiper-wrapper">\n${newSlidesHtml}\n        </div>\n      </div>\n\n      <!-- Slide Indicator -->`
    );
  }

  // Ảnh thứ 10 vào cửa, 11-15 vào đèn lồng
  const framePhotos: FramePhoto[] = hasOwnAlbum ? Array.from({ length: 6 }, (_, k) => slot(9 + k)) : SAMPLE_FRAME_PHOTOS;
  html = html.replace('<!-- PHOTO_DOORS -->', () => doorsHtml(framePhotos[0]));
  html = html.replace('<!-- PHOTO_LANTERNS -->', () => lanternsHtml(framePhotos.slice(1, 6)));

  // 3. Ánh xạ Cinematic Break (Lời tựa lãng mạn & ảnh toàn cảnh ngoại cảnh nếu có):
  if (config.coupleQuote && config.coupleQuote.trim() !== '') {
    html = html.replace(
      /“Hành trình đẹp nhất là hành trình có anh và em cùng bước chung một đường.”/g,
      `“${config.coupleQuote.trim()}”`
    );
  }

  const isCustomWalk =
    config.images?.walk &&
    config.images.walk !== '/assets/images/wedding-walk.jpg' &&
    !config.images.walk.endsWith('wedding-walk.jpg') &&
    config.images.walk.trim() !== '';

  if (isCustomWalk) {
    html = html.replace(
      /https:\/\/assets\.chungdoi\.com\/photo-library\/design\/47fc6849f535d2209a08e0cf9a194cda339ef7d3d2bf972e9a7f52cb0f02123e\.webp/g,
      config.images.walk
    );
  }

  // Tên khách mời
  html = html.replace(/Thân Mời Quý Khách/g, guestName);
  // Xác nhận tham dự: thẻ ngà như các thẻ khác, điền sẵn tên khách khi link có tên
  html = html.replace('<!-- RSVP -->', () => rsvpCard(/^(Quý Khách|bạn|Tên Khách)$/i.test(rawGuestName.trim()) ? '' : guestName));

  // Tài khoản mừng cưới: chú rể và/hoặc cô dâu. Hai tài khoản thì khách chọn bằng thẻ "Chú rể / Cô dâu".
  const accounts = (config.bankAccounts || [])
    .filter((a) => a.accountNumber)
    .map((a, i) => ({ ...a, role: a.role || (i === 0 ? 'groom' : 'bride') }))
    .sort((a, b) => (a.role === b.role ? 0 : a.role === 'groom' ? -1 : 1))
    .slice(0, 2);
  if (accounts.length) {
    const boxes = accounts.map((a, i) => {
      const num = (a.accountNumber || '').replace(/[^\w .-]/g, '');
      const who = a.role === 'groom' ? `chú rể ${groomName}` : `cô dâu ${brideName}`;
      const qr = a.qrCode || `https://img.vietqr.io/image/970436-${num}-compact2.png?amount=0&amp;addInfo=MungCuoi`;
      return `<div class="gift-popup-qr-box" id="gift-acc-${i}"${accounts.length > 1 ? ` role="tabpanel" aria-labelledby="gift-tab-${i}"` : ''}${i ? ' hidden' : ''}>
          <div class="gift-popup-bank-name">${a.bankName || ''}</div>
          <div class="gift-popup-owner-name">${a.accountName || ''}</div>
          <img src="${qr}" alt="Mã QR mừng cưới ${who}" class="gift-popup-qr-img" loading="lazy" />
          <div class="gift-popup-acc-number">${num}</div>
          <button type="button" class="gift-popup-copy-btn" data-acc="${num}" onclick="copyAccountNumber(this)"><i class="fa-regular fa-copy"></i> Sao chép số tài khoản</button>
        </div>`;
    });
    const tabs = accounts.length > 1
      ? `<div class="gift-tabs" role="tablist" aria-label="Gửi mừng cho">${accounts.map((a, i) => `<button type="button" class="gift-tab" role="tab" id="gift-tab-${i}" aria-controls="gift-acc-${i}" aria-selected="${i ? 'false' : 'true'}" tabindex="${i ? -1 : 0}"><span>${a.role === 'groom' ? 'Chú rể' : 'Cô dâu'}</span><b>${a.role === 'groom' ? groomName : brideName}</b></button>`).join('')}</div>`
      : '';
    html = html.replace(/<div class="gift-popup-qr-box">[\s\S]*?Sao chép số tài khoản\s*<\/button>\s*<\/div>/, () => tabs + boxes.join(''));
    if (accounts.length > 1) {
      html = html.replace('Nếu ở xa không về được, bạn có thể gửi mừng qua mã này.', 'Nếu ở xa không về được, bạn có thể gửi mừng cho chú rể hoặc cô dâu qua mã bên dưới.');
    }
  }

  // Cập nhật ngày đếm ngược JS
  if (isValidDate) {
    html = html.replace(
      /new Date\('2027-01-04T17:30:00'\)\.getTime\(\)/g,
      `new Date('${weddingDateStr}').getTime()`
    );
    html = html.replace(/<div class="giant-day-num">04<\/div>/g, `<div class="giant-day-num">${dayStr}</div>`);
    html = html.replace(/<div class="giant-month-text">Tháng 01<\/div>/g, `<div class="giant-month-text">Tháng ${monthStr}</div>`);
    html = html.replace(/<div class="giant-year-text">2027<\/div>/g, `<div class="giant-year-text">${yearStr}</div>`);
    // Ngày trên thiệp bìa: thứ | ngày | tháng / năm
    const WEEKDAYS_VI = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
    html = html.replace(
      /<span class="cover-date-side" data-cover="weekday">Thứ Hai<\/span>/,
      `<span class="cover-date-side" data-cover="weekday">${WEEKDAYS_VI[weddingDate.getDay()]}</span>`
    );
    html = html.replace(
      /<span class="cover-date-day" data-cover="day">04<\/span>/,
      `<span class="cover-date-day" data-cover="day">${dayStr}</span>`
    );
    html = html.replace(
      /<span class="cover-date-side" data-cover="monthyear">Tháng 01<br \/>2027<\/span>/,
      `<span class="cover-date-side" data-cover="monthyear">Tháng ${monthStr}<br />${yearStr}</span>`
    );
  }

  if (isValidDate) {
    html = html.replace('<span>Thứ Hai</span>', `<span>${['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'][weddingDate.getDay()]}</span>`);
    html = html.replace('(tức ngày 27 tháng 11 năm Bính Ngọ)', lunarText(weddingDate));
  }
  if (invite) html = applyInvite(html, config, invite, weddingDateStr);
  // Tiệc nhà gái: thiệp thật lấy từ invite.brideParty, thiệp mẫu / cấu hình cũ lấy ceremonyBride hoặc tiệc mẫu
  const bp = invite ? invite.brideParty : undefined;
  const cb = config.ceremonyBride;
  const brideParty: PartyInfo | null = invite
    ? bp && (bp.venue || bp.address) ? bp : null
    : cb && (cb.venue || cb.address)
      ? { date: '', time: /\b(\d{1,2}:\d{2})\b/.exec(cb.time || '')?.[1] || '', venue: cb.venue, address: cb.address, mapUrl: cb.mapUrl }
      : { date: '', time: '10:00', venue: 'Tư Gia Nhà Gái', address: 'Số 68 Phố Huế, Hai Bà Trưng, Hà Nội', mapUrl: 'https://maps.google.com/?q=68+Pho+Hue+Hai+Ba+Trung+Ha+Noi' };
  html = withParties(html, tone, brideParty, isValidDate ? weddingDate : new Date('2027-01-04T17:30:00'));
  return withMusic(html, config.music || '');
}

const WEEKDAYS = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];

/**
 * Thẻ Tiệc cưới có hai nhà: thẻ chọn "Nhà Trai / Nhà Gái" đổi giờ, ngày, âm lịch và địa điểm; đếm ngược dùng chung.
 * Không có tiệc nhà gái riêng thì chỉ bỏ dấu đánh dấu. Dữ liệu `party` đã được escape.
 */
function withParties(html: string, tone: string, party: PartyInfo | null, main: Date): string {
  const strip = (h: string) => h.replace(/\s*<!-- \/?PARTY_[A-Z]+ -->/g, '');
  const A = /<!-- PARTY_A -->([\s\S]*?)<!-- \/PARTY_A -->/;
  const B = /<!-- PARTY_B -->([\s\S]*?)<!-- \/PARTY_B -->/;
  if (!party) return strip(html);
  const d = /^\d{4}-\d{2}-\d{2}$/.test(party.date) ? new Date(`${party.date}T${party.time || '00:00'}:00`) : main;
  const pad = (n: number) => String(n).padStart(2, '0');
  const brideA = `
      <div class="event-time-heading">Tiệc bắt đầu lúc</div>
      <div class="time-day-row">${party.time ? `<span>${party.time}</span>` : ''}<span>${WEEKDAYS[d.getDay()]}</span></div>
      <div class="giant-date-display party-date">
        <div class="giant-day-num">${pad(d.getDate())}</div>
        <div class="giant-date-sep"></div>
        <div class="giant-month-year">
          <div class="giant-month-text">Tháng ${pad(d.getMonth() + 1)}</div>
          <div class="giant-year-text">${d.getFullYear()}</div>
        </div>
      </div>
      <div class="lunar-date-text">${lunarText(d)}</div>
`;
  const brideB = `
      ${party.venue ? `<div class="venue-title-bold">${party.venue}</div>` : ''}
      ${party.address ? `<div class="venue-address-text">${party.address}</div>` : ''}
      ${/^https:\/\//.test(party.mapUrl) ? `<a href="${party.mapUrl}" target="_blank" rel="noopener" class="btn-maps-link"><i class="fa-solid fa-map-location-dot"></i> Xem Chỉ Đường</a>` : ''}
`;
  const panel = (id: string, side: string, inner: string, on: boolean) =>
    `<div class="party-panel" id="${id}" data-party="${side}" role="tabpanel" aria-labelledby="party-tab-${side}"${on ? '' : ' hidden'}>${inner}</div>`;
  const tabs = `<div class="party-tabs" role="tablist" aria-label="Xem tiệc của nhà trai hoặc nhà gái">${[
    ['trai', 'Nhà Trai'],
    ['gai', 'Nhà Gái'],
  ]
    .map(([k, t], i) => `<button type="button" role="tab" class="party-tab" id="party-tab-${k}" data-party-tab="${k}" aria-controls="party-a-${k} party-b-${k}" aria-selected="${i ? 'false' : 'true'}" tabindex="${i ? -1 : 0}">${t}</button>`)
    .join('')}<span class="party-tabs-ink" aria-hidden="true"></span></div>`;
  html = html.replace('<!-- PARTY_TABS -->', () => tabs);
  html = html.replace(A, (_m, a: string) => panel('party-a-trai', 'trai', a.replace('Tiệc cưới bắt đầu lúc', 'Tiệc bắt đầu lúc'), true) + panel('party-a-gai', 'gai', brideA, false));
  html = html.replace(B, (_m, b: string) => panel('party-b-trai', 'trai', b, true) + panel('party-b-gai', 'gai', brideB, false));
  return html.replace('</head>', () => `<style>${shiftCss(PARTY_CSS, SONG_HY_SHIFTS[tone])}</style></head>`).replace('</body>', () => `<script>${PARTY_JS}</script></body>`);
}

const PARTY_CSS = `
.party-tabs{position:relative;display:grid;grid-template-columns:1fr 1fr;width:min(100%,260px);margin:0 auto 22px;padding:4px;border-radius:999px;background:#fffaf0;box-shadow:inset 0 0 0 1px rgba(184,145,74,.55),0 6px 16px -10px rgba(90,20,30,.35)}
.party-tab{position:relative;z-index:1;min-height:44px;border:0;border-radius:999px;background:none;font:600 14px/1 'Cormorant Garamond',serif;letter-spacing:.2em;text-indent:.2em;text-transform:uppercase;color:#85642a;cursor:pointer;transition:color .35s ease}
.party-tab[aria-selected=true]{color:#f7e6c2}
.party-tab:focus-visible{outline:2px solid #7a1521;outline-offset:3px}
.party-tabs-ink{position:absolute;top:4px;bottom:4px;left:4px;width:calc(50% - 4px);border-radius:999px;background:linear-gradient(180deg,#8f1d2a,#6a121d);box-shadow:inset 0 0 0 1px rgba(236,208,154,.6),inset 0 0 0 3px #7a1521,inset 0 0 0 4px rgba(236,208,154,.3),0 6px 14px -6px rgba(70,6,16,.6);transition:translate .45s cubic-bezier(.3,.7,.2,1)}
.party-tabs[data-on=gai] .party-tabs-ink{translate:100% 0}
.party-panel.is-in{animation:partyIn .6s cubic-bezier(.2,.7,.2,1) both}
@keyframes partyIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
.party-panel[data-party=gai] .giant-date-display,.party-panel[data-party=gai] .venue-title-bold,.party-panel[data-party=gai] .venue-address-text{opacity:1!important;transform:none!important}
@media (prefers-reduced-motion:reduce){.party-tabs-ink{transition:none}.party-panel.is-in{animation:none}}
`;

const PARTY_JS = `(function(){var tl=document.querySelector('.party-tabs');if(!tl)return;var tabs=[].slice.call(tl.querySelectorAll('[role=tab]'));
function pick(t,focus){var k=t.getAttribute('data-party-tab');tl.setAttribute('data-on',k);tabs.forEach(function(x){var on=x===t;x.setAttribute('aria-selected',on?'true':'false');x.tabIndex=on?0:-1});
document.querySelectorAll('.party-panel').forEach(function(p){var on=p.getAttribute('data-party')===k;if(on&&p.hidden){p.hidden=false;p.classList.remove('is-in');void p.offsetWidth;p.classList.add('is-in')}else if(!on)p.hidden=true});
if(focus)t.focus();if(window.ScrollTrigger)window.ScrollTrigger.refresh()}
tabs.forEach(function(t,i){t.addEventListener('click',function(){pick(t)});t.addEventListener('keydown',function(e){var n=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(e.key==='Home')n=-i;if(e.key==='End')n=tabs.length-1-i;if(!n&&e.key!=='Home')return;e.preventDefault();pick(tabs[(i+n+tabs.length)%tabs.length],true)})})})();`;

/** Thiệp do cặp đôi tự làm: thay hết phần còn cố định trong mẫu, phần nào chưa có thì ẩn. */
function applyInvite(html: string, config: WeddingConfig, v: InviteDetails, date: string): string {
  const hide: string[] = [];
  const swap = (from: string | RegExp, to: string) => { html = html.replace(from, () => to); };

  swap('<div class="child-subrole">Trưởng Nam</div>', `<div class="child-subrole">${v.groomRole}</div>`);
  swap('<div class="child-subrole">Út Nữ</div>', `<div class="child-subrole">${v.brideRole}</div>`);
  const noParents = (p: PersonInfo) => !p.fatherName && !p.motherName;
  if (noParents(config.groom)) hide.push('.parent-col:first-child .parent-role');
  if (noParents(config.bride)) hide.push('.parent-col:last-child .parent-role');

  swap('<span>17:30</span>', `<span>${/T(\d{2}:\d{2})/.exec(date)?.[1] || ''}</span>`);
  swap('<div class="rb-time">16:30</div>', `<div class="rb-time">${v.welcomeTime}</div>`);
  swap('<div class="rb-time">19:00</div>', `<div class="rb-time">${v.banquetTime}</div>`);
  if (!v.welcomeTime && !v.banquetTime) hide.push('.reception-banquet-grid');
  swap('Trung Tâm Tiệc Cưới Sen Vàng Palace', v.venue);
  swap('TP. Việt Trì, Tỉnh Phú Thọ', v.address);
  if (/^https:\/\//.test(v.mapUrl)) swap('https://maps.google.com/?q=Sen+Vang+Palace+Phu+Tho', v.mapUrl);
  else swap(/<a href="https:\/\/maps\.google\.com\/\?q=Sen\+Vang\+Palace\+Phu\+Tho"[\s\S]*?<\/a>/, '');

  const rows = v.schedule
    .map((r) => `<div class="timeline-row-v2"><div class="timeline-time-col"><span class="timeline-time-text">${r.time}</span></div><div class="timeline-center-dot"></div><div class="timeline-desc-col">${r.title}</div></div>`)
    .join('');
  swap(/(<div class="timeline-vertical-line"><\/div>)[\s\S]*?(?=\s*<\/div>\s*<\/div>\s*<!-- CINEMATIC BREAK)/, `<div class="timeline-vertical-line"></div>${rows}`);
  if (!v.schedule.length) hide.push('.oriental-bracket-card:has(.timeline-container-v2)');

  // Ảnh chưa thay hoặc đã xoá giữ ảnh mẫu của thiệp (xử lý ở renderDynamicSongHyHtml), không ẩn khối nào
  swap("this.src='/assets/images/wedding-walk.jpg'", 'this.hidden=true');
  if (!config.coupleQuote) swap('“Hành trình đẹp nhất là hành trình có anh và em cùng bước chung một đường.”', '');
  if (!(config.bankAccounts || []).some((x) => x.accountNumber)) hide.push('.gift-box-section');

  return hide.length ? html.replace('</head>', () => `<style>${hide.join(', ')} { display: none !important; }</style></head>`) : html;
}


/**
 * Nhạc trong thiệp chỉ phát khi trang ngoài không có trình phát (khung xem trước ở trang sửa, trang chủ):
 * thay bằng đúng bài đã chọn, hoặc bỏ hẳn khi thiệp tắt nhạc. `music` đã được escape.
 */
function withMusic(html: string, music: string): string {
  const audioTag = /<audio id="wedding-audio"[\s\S]*?<\/audio>/;
  if (music === 'none') {
    return html
      .replace(audioTag, '')
      .replace('</head>', () => '<style>#music-toggle-btn { display: none !important; }</style></head>');
  }
  if (/^(https:\/\/|\/(?!\/))[^\s"'<>\\]+$/.test(music)) {
    // Đoạn yêu thích (#t=bắt đầu,kết thúc): thẻ audio dùng link trơn, script nhỏ giữ đúng đoạn
    const { src, start, end } = parseClip(music);
    const keep = start || end ? `<script>(function(){${KEEP_CLIP_JS}keepClip(document.getElementById('wedding-audio'),${start},${end});})();</script>` : '';
    return html.replace(audioTag, () => `<audio id="wedding-audio" loop preload="none" src="${src}"></audio>${keep}`);
  }
  return html;
}

/**
 * Thẻ xác nhận tham dự kiểu thiệp in Song Hỷ: thẻ ngà khung chỉ vàng, nhãn serif in hoa giãn chữ,
 * ô nhập bo 10px chữ 16px, lựa chọn dạng viên, nút viên đỏ son viền chỉ vàng.
 * Gửi qua trang ngoài (window.weddingSendRsvp, lưu vào thiệp và hiện lời chúc), không có thì gọi /api/rsvp.
 */
function rsvpCard(guest: string): string {
  const people = Array.from({ length: 10 }, (_, i) => `<option value="${i + 1}">${i + 1} người</option>`).join('');
  return `<style>
    .sh-rsvp { text-align: center; }
    .sh-rsvp .sh-rsvp-note { margin: -6px auto 20px; max-width: 30ch; font: italic 500 17px/1.45 var(--font-serif); color: var(--cv-muted); }
    .sh-rsvp form { display: grid; gap: 18px; text-align: left; }
    .sh-rsvp label, .sh-rsvp fieldset { display: grid; gap: 8px; margin: 0; padding: 0; border: 0; min-width: 0; }
    .sh-rsvp .sh-lab, .sh-rsvp legend { padding: 0; font: 600 12px/1.3 var(--font-serif); letter-spacing: .24em; text-transform: uppercase; color: var(--cv-gold-ink); }
    .sh-rsvp legend { margin-bottom: 8px; }
    .sh-rsvp input[type=text], .sh-rsvp select, .sh-rsvp textarea {
      width: 100%; box-sizing: border-box; min-height: 48px; padding: 11px 14px; border-radius: 10px;
      border: 1px solid rgba(184, 145, 74, .6); background: #fffdf8; color: var(--color-text-primary);
      font: 500 19px/1.4 var(--font-serif); transition: border-color .2s, box-shadow .2s;
    }
    .sh-rsvp ::placeholder { color: var(--cv-muted); opacity: .8; font-style: italic; }
    .sh-rsvp textarea { resize: vertical; min-height: 96px; }
    .sh-rsvp input[type=text]:hover, .sh-rsvp select:hover, .sh-rsvp textarea:hover { border-color: var(--cv-gold); }
    .sh-rsvp input[type=text]:focus-visible, .sh-rsvp select:focus-visible, .sh-rsvp textarea:focus-visible {
      outline: none; border-color: var(--cv-red); box-shadow: 0 0 0 3px rgba(122, 21, 33, .16);
    }
    .sh-rsvp [aria-invalid=true] { border-color: var(--cv-red); }
    .sh-rsvp .sh-pills { display: flex; flex-wrap: wrap; gap: 8px; }
    .sh-rsvp .sh-pills label { position: relative; display: block; flex: 1 1 0; min-width: 0; }
    .sh-rsvp .sh-pills input { position: absolute; opacity: 0; inset: 0; margin: 0; cursor: pointer; }
    .sh-rsvp .sh-pills span {
      display: flex; align-items: center; justify-content: center; min-height: 48px; padding: 8px 14px; border-radius: 999px;
      border: 1px solid rgba(184, 145, 74, .6); background: #fffdf8; color: var(--color-text-primary);
      font: 600 19px/1.2 var(--font-serif); letter-spacing: .02em; white-space: nowrap; text-align: center; cursor: pointer; transition: background .2s, color .2s, border-color .2s;
    }
    .sh-rsvp .sh-pills label:hover span { border-color: var(--cv-gold); }
    .sh-rsvp .sh-pills input:checked + span {
      background: linear-gradient(180deg, #8f1d2a, #6a121d); color: #f7e6c2; border-color: transparent;
      box-shadow: inset 0 0 0 1px rgba(236, 208, 154, .55);
    }
    .sh-rsvp .sh-pills input:focus-visible + span { outline: 2px solid var(--cv-red); outline-offset: 3px; }
    .sh-rsvp [hidden] { display: none !important; }
    .sh-rsvp .sh-send {
      justify-self: center; display: inline-flex; align-items: center; justify-content: center; min-height: 52px; margin-top: 4px; padding: 14px 34px;
      border: 0; border-radius: 999px; cursor: pointer; background: linear-gradient(180deg, #8f1d2a, #6a121d); color: #f7e6c2;
      box-shadow: inset 0 0 0 1px rgba(236, 208, 154, .55), inset 0 0 0 4px var(--cv-red), inset 0 0 0 5px rgba(236, 208, 154, .35), 0 10px 22px -10px rgba(70, 6, 16, .7);
      font: 700 14px/1 var(--font-serif); letter-spacing: .24em; text-transform: uppercase; transition: transform .2s, box-shadow .2s;
    }
    .sh-rsvp .sh-send:hover { transform: translateY(-2px); }
    .sh-rsvp .sh-send:active { transform: scale(.98); }
    .sh-rsvp .sh-send:focus-visible { outline: 2px solid var(--cv-red); outline-offset: 4px; }
    .sh-rsvp .sh-send[disabled] { opacity: .65; cursor: progress; transform: none; }
    .sh-rsvp .sh-status { min-height: 1.4em; margin: 0; text-align: center; font: italic 500 17px/1.4 var(--font-serif); color: var(--cv-red); }
    .sh-rsvp .sh-status.ok { color: var(--cv-gold-ink); }
    @media (max-width: 360px) { .sh-rsvp .sh-pills span { font-size: 17px; padding: 8px 10px; } }
    @media (prefers-reduced-motion: reduce) { .sh-rsvp * { transition: none !important; } }
  </style>
  <div class="oriental-bracket-card sh-rsvp" id="xac-nhan">
    <h3 class="card-title-red" id="sh-rsvp-title">Xác nhận tham dự</h3>
    <p class="sh-rsvp-note">Hồi âm giúp gia đình chuẩn bị chu đáo đón tiếp bạn.</p>
    <form novalidate aria-labelledby="sh-rsvp-title">
      <label><span class="sh-lab">Họ và tên</span><input name="name" type="text" autocomplete="name" maxlength="60" required placeholder="Nhập tên của bạn" value="${guest}" /></label>
      <fieldset><legend>Bạn là khách của</legend>
        <div class="sh-pills">
          <label><input type="radio" name="side" value="Nhà Trai" checked /><span>Nhà trai</span></label>
          <label><input type="radio" name="side" value="Nhà Gái" /><span>Nhà gái</span></label>
        </div>
      </fieldset>
      <fieldset><legend>Bạn sẽ đến chung vui chứ?</legend>
        <div class="sh-pills">
          <label><input type="radio" name="attending" value="yes" checked /><span>Tôi sẽ đến</span></label>
          <label><input type="radio" name="attending" value="no" /><span>Hẹn dịp khác</span></label>
        </div>
      </fieldset>
      <label data-people><span class="sh-lab">Số người tham dự, tính cả bạn</span><select name="guestsCount">${people}</select></label>
      <label><span class="sh-lab">Lời chúc</span><textarea name="message" rows="3" maxlength="300" placeholder="Gửi đôi lời chúc tới hai bạn"></textarea></label>
      <button type="submit" class="sh-send">Gửi hồi âm</button>
      <p class="sh-status" role="status" aria-live="polite"></p>
    </form>
  </div>
  <script>
  (function () {
    var box = document.getElementById('xac-nhan'); if (!box) return;
    var form = box.querySelector('form'), status = box.querySelector('.sh-status'), people = box.querySelector('[data-people]');
    var f = function (n) { return form.elements.namedItem(n); };
    var host = function () { try { return window.parent !== window && window.parent.weddingSendRsvp ? window.parent : null; } catch (e) { return null; } };
    // Thiệp nằm trong khung srcdoc (trang sửa, xem thử) không có địa chỉ riêng: lấy địa chỉ của trang chứa nó
    var origin = function () { try { var o = window.parent.location.origin; return o && o !== 'null' ? o : ''; } catch (e) { return ''; } };
    form.addEventListener('change', function () { people.hidden = f('attending').value === 'no'; });
    f('name').addEventListener('input', function () { f('name').removeAttribute('aria-invalid'); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = f('name').value.trim();
      status.className = 'sh-status';
      if (!name) { status.textContent = 'Bạn điền họ tên giúp gia đình nhé.'; f('name').setAttribute('aria-invalid', 'true'); f('name').focus(); return; }
      var btn = form.querySelector('.sh-send'); btn.disabled = true; btn.setAttribute('aria-busy', 'true'); status.textContent = 'Đang gửi…';
      var no = f('attending').value === 'no';
      var data = { name: name, side: f('side').value, attending: no ? 'no' : 'yes', guestsCount: no ? 0 : Number(f('guestsCount').value) || 1, message: f('message').value.trim() };
      var h = host();
      (h ? Promise.resolve(h.weddingSendRsvp(data))
         : fetch(origin() + '/api/rsvp', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
             .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok || j.success === false) throw new Error(j.message || ''); }); }))
        .then(function () {
          status.className = 'sh-status ok';
          status.textContent = no ? 'Cảm ơn bạn đã báo cho gia đình.' : 'Cảm ơn bạn! Hẹn gặp bạn trong ngày vui.';
          f('message').value = '';
        })
        .catch(function (err) { status.textContent = (err && err.message) || 'Gửi chưa được, bạn thử lại nhé.'; })
        .finally(function () { btn.disabled = false; btn.removeAttribute('aria-busy'); });
    });
  })();
  </script>`;
}
