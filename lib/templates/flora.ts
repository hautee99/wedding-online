/**
 * Cành hoa vẽ men kiểu sứ lam (mẫu đơn, hoa mai nhỏ, nụ, lá) dùng chung cho bìa Khối Men và Men Sứ.
 * Nét theo currentColor nên đổi màu theo tông thiệp; cánh nền trắng để nổi khi đè lên ảnh.
 */
const n = (x: number) => Math.round(x * 10) / 10;

/** Một cánh hoa hướng lên trên, đầu cánh lượn sóng nhẹ, xoay quanh tâm. */
function petal(cx: number, cy: number, r: number, w: number, deg: number, inner = 0): string {
  const y0 = cy - inner;
  const tip = cy - r;
  return `<path transform="rotate(${deg} ${cx} ${cy})" d="M${cx} ${n(y0)}C${n(cx - w)} ${n(cy - r * 0.35)} ${n(cx - w * 1.15)} ${n(tip + r * 0.12)} ${n(cx - w * 0.5)} ${n(tip)}Q${cx} ${n(tip + r * 0.14)} ${n(cx + w * 0.5)} ${n(tip)}C${n(cx + w * 1.15)} ${n(tip + r * 0.12)} ${n(cx + w)} ${n(cy - r * 0.35)} ${cx} ${n(y0)}Z"/>`;
}

function flower(cx: number, cy: number, r: number, outer: number, rot: number, layered: boolean): string {
  const step = 360 / outer;
  const back = Array.from({ length: outer }, (_, i) => petal(cx, cy, r, r * 0.42, rot + i * step, r * 0.15)).join('');
  const front = layered
    ? Array.from({ length: 5 }, (_, i) => petal(cx, cy, r * 0.6, r * 0.3, rot + 36 + i * 72, r * 0.1)).join('')
    : '';
  const veins = Array.from({ length: outer }, (_, i) =>
    `<path transform="rotate(${rot + i * step} ${cx} ${cy})" d="M${cx} ${n(cy - r * 0.3)}V${n(cy - r * 0.78)}"/>`).join('');
  const dots = Array.from({ length: 6 }, (_, i) => {
    const a = (i * 60 + rot) * (Math.PI / 180);
    return `<circle cx="${n(cx + Math.sin(a) * r * 0.2)}" cy="${n(cy - Math.cos(a) * r * 0.2)}" r="${n(r * 0.04 + 0.6)}"/>`;
  }).join('');
  return `<g class="pt">${back}</g><g class="vn">${veins}</g>${front ? `<g class="pt">${front}</g>` : ''}<circle class="ctr" cx="${cx}" cy="${cy}" r="${n(r * 0.12)}"/><g class="dt">${dots}</g>`;
}

/** Lá hình hạnh nhân có gân giữa, gốc tại (x,y), xoay theo góc. */
const leaf = (x: number, y: number, len: number, deg: number) =>
  `<g transform="rotate(${deg} ${x} ${y})"><path class="lf" d="M${x} ${y}C${n(x + len * 0.28)} ${n(y - len * 0.3)} ${n(x + len * 0.7)} ${n(y - len * 0.3)} ${n(x + len)} ${y}C${n(x + len * 0.7)} ${n(y + len * 0.3)} ${n(x + len * 0.28)} ${n(y + len * 0.3)} ${x} ${y}Z"/><path class="vn" d="M${x} ${y}H${n(x + len * 0.86)}"/></g>`;

const SPRAY_BODY = `<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
<path class="br" d="M6 150C30 128 46 112 64 96C86 76 104 62 122 42C132 30 142 20 152 12"/>
<path class="br" d="M96 70C108 72 120 70 132 62M44 116C40 104 40 94 44 84"/>
${leaf(22, 136, 30, -62)}${leaf(34, 124, 26, 18)}${leaf(96, 70, 24, 10)}${leaf(110, 58, 22, -100)}${leaf(44, 84, 20, -120)}${leaf(132, 62, 16, -20)}
${flower(64, 94, 32, 7, 8, true)}
${flower(124, 40, 16, 5, 20, false)}
<g transform="rotate(38 150 13)"><path class="pt" d="M150 4C155 8 156 16 150 21C144 16 145 8 150 4Z"/><path class="lf" d="M150 21C146 18 144 22 145 25M150 21C154 18 156 22 155 25"/></g>
<g transform="rotate(-30 44 82)"><path class="pt" d="M44 72C48 75 49 81 44 85C39 81 40 75 44 72Z"/></g>
</g>`;

const SPRAY_CSS = `.fl{position:absolute;z-index:3;width:var(--fl-w,128px);height:auto;color:var(--fl-c,var(--acc));pointer-events:none;overflow:visible;filter:drop-shadow(0 4px 6px color-mix(in srgb,var(--fl-c,var(--acc)) 22%,transparent))}
.fl .pt{fill:#fff;stroke-width:1.25}
.fl .lf{fill:color-mix(in srgb,currentColor 16%,#fff);stroke-width:1.1}
.fl .vn{stroke-width:.7;opacity:.55}
.fl .br{stroke-width:1.6}
.fl .ctr,.fl .dt{fill:currentColor;stroke:none}
.fl.flip{transform:scale(-1,-1)}
.fl.mx{transform:scaleX(-1)}
@media (prefers-reduced-motion:no-preference){.fl:not(.flip):not(.mx){animation:flSway 7s ease-in-out infinite alternate;transform-origin:10% 95%}}
@keyframes flSway{from{rotate:-1.5deg}to{rotate:1.5deg}}`;

/** Cành hoa trang trí (aria-hidden). cls thêm vị trí, ví dụ "fl-tl" hoặc "fl-br flip". */
export const flora = (cls = '') =>
  `<svg class="fl${cls ? ` ${cls}` : ''}" viewBox="0 0 160 154" aria-hidden="true" focusable="false">${SPRAY_BODY}</svg>`;

export const FLORA_CSS = SPRAY_CSS;
