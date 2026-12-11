/**
 * Hạ cú pháp file 3D (three.js) xuống ES2020 để iPhone iOS 14–16.3 vẫn chạy được.
 * three.js mới dùng `static { }` trong class (cần Safari 16.4): Safari cũ không tải được cả file,
 * thiệp mất hết hiệu ứng 3D (album xoay, cánh cổng, nhẫn…). Dùng SWC có sẵn trong Next.js.
 */
import { readFileSync, writeFileSync } from 'node:fs';

const file = process.argv[2] || 'public/three/wedding-scene.js';
const swc = await import('next/dist/build/swc/index.js');
await swc.loadBindings?.();
const src = readFileSync(file, 'utf8');
const { code } = await swc.transform(src, {
  jsc: { target: 'es2020', parser: { syntax: 'ecmascript' }, minify: { compress: true, mangle: true } },
  minify: true,
  module: { type: 'es6' },
  isModule: true,
});
if (/\bstatic\s*\{/.test(code)) throw new Error('Còn cú pháp static block sau khi hạ');
writeFileSync(file, code);
console.log(`Đã hạ ${file} xuống ES2020 (${Math.round(code.length / 1024)} KB)`);
