// 把 qrcode-generator 的浏览器版本拷贝到 public/vendor/
import { copyFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const src = resolve(root, 'node_modules/qrcode-generator/qrcode.js');
const destDir = resolve(root, 'public/vendor');
const dest = resolve(destDir, 'qrcode.js');

if (!existsSync(src)) {
  console.error('找不到 node_modules/qrcode-generator/qrcode.js，请先运行 npm install');
  process.exit(1);
}
mkdirSync(destDir, { recursive: true });
copyFileSync(src, dest);
console.log('已拷贝 ->', dest);
