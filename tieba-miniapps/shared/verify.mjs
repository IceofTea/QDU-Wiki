/* ============================================================
   上传前自检：单文件 HTML + 素材规格
   用法：node shared/verify.mjs
   ============================================================ */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const apps = [
  {
    name: '青大百科',
    html: 'qdu-wiki/dist/QDU-Wiki-Tieba.html',
    icon: 'qdu-wiki/assets/icon-768.png',
    poster: 'qdu-wiki/assets/poster-1200x1600.jpg',
    intro: '青大校园百科，贴吧随身查'
  },
  {
    name: '青大导航',
    html: 'qdu-nav/dist/QDU-Nav-Tieba.html',
    icon: 'qdu-nav/assets/icon-768.png',
    poster: 'qdu-nav/assets/poster-1200x1600.jpg',
    intro: '课表空教室校园墙，一站搞定'
  }
];

let failed = 0;
const ok = (cond, label, detail) => {
  console.log((cond ? '  ✓ ' : '  ✗ ') + label + (detail ? '：' + detail : ''));
  if (!cond) failed++;
};

function pngSize(buf) {
  if (buf.length < 24 || buf.readUInt32BE(0) !== 0x89504e47) return null;
  return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
}
function jpegSize(buf) {
  if (buf.length < 4 || buf[0] !== 0xff || buf[1] !== 0xd8) return null;
  let i = 2;
  const sof = [0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf];
  while (i + 9 < buf.length) {
    if (buf[i] !== 0xff) { i++; continue; }
    const m = buf[i + 1];
    if (sof.includes(m)) return { h: buf.readUInt16BE(i + 5), w: buf.readUInt16BE(i + 7) };
    i += 2 + buf.readUInt16BE(i + 2);
  }
  return null;
}

for (const app of apps) {
  console.log('\n[' + app.name + ']');
  const htmlPath = path.join(ROOT, app.html);
  ok(fs.existsSync(htmlPath), 'HTML 存在', app.html);
  if (!fs.existsSync(htmlPath)) continue;
  const buf = fs.readFileSync(htmlPath);
  const s = buf.toString('utf8');
  const kb = (buf.length / 1024).toFixed(1);
  const bom = buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf;
  const utf8ok = Buffer.from(s, 'utf8').equals(buf);
  ok(/^<!doctype html>/i.test(s.trimStart()), 'DOCTYPE');
  ok(/charset=["']?utf-8/i.test(s), 'meta charset=UTF-8');
  ok(!bom && utf8ok, '文件为 UTF-8 无 BOM');
  ok(!/<link[^>]+rel=["']?stylesheet/i.test(s), '无外部 CSS');
  ok(!/<script[^>]+src=/i.test(s), '无外部 JS');
  const http = [...s.matchAll(/https?:\/\/[^\s"'<>)]+/g)].map((m) => m[0]).filter((u) => u.startsWith('http://'));
  ok(http.length === 0, '外链全部 HTTPS', 'http:// ' + http.length + ' 条');
  ok(!/(?:src|href)=["']\.\//i.test(s), '无相对 src/href');
  ok(/window\.tieba|typeof tieba/.test(s), '使用平台注入的 window.tieba');
  ok(buf.length < 1024 * 1024, '单文件 < 1 MB', kb + ' KB');
  ok(app.intro.length <= 20, '简介 ≤ 20 字', app.intro.length + ' 字：' + app.intro);

  const iconPath = path.join(ROOT, app.icon);
  if (fs.existsSync(iconPath)) {
    const b = fs.readFileSync(iconPath);
    const sz = pngSize(b);
    ok(!!sz && sz.w === sz.h, '图标 1:1', sz ? sz.w + '×' + sz.h : '无法解析');
    ok(b.length <= 300 * 1024, '图标 ≤ 300 KB', (b.length / 1024).toFixed(1) + ' KB');
  } else ok(false, '图标存在', app.icon);

  const posterPath = path.join(ROOT, app.poster);
  if (fs.existsSync(posterPath)) {
    const b = fs.readFileSync(posterPath);
    const sz = jpegSize(b);
    ok(!!sz && Math.abs(sz.w / sz.h - 3 / 4) < 0.01, '海报 3:4', sz ? sz.w + '×' + sz.h : '无法解析');
    ok(b.length <= 1024 * 1024, '海报 ≤ 1 MB', (b.length / 1024).toFixed(1) + ' KB');
  } else ok(false, '海报存在', app.poster);
}

console.log('\n' + (failed ? '✗ 自检失败：' + failed + ' 项' : '✓ 全部通过，可以上传'));
process.exit(failed ? 1 : 0);
