// dist/ の検査。内部リンク切れ・メタ情報・見出し・サイトマップ・ツールページの必須要素を確かめる。
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, dirname, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist');
const site = JSON.parse(readFileSync(join(ROOT, 'site.config.json'), 'utf8'));
const errors = [];
const err = (file, msg) => errors.push(`${relative(DIST, file)}: ${msg}`);

function walk(dir) {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

if (!existsSync(DIST)) {
  console.error('dist/ がありません。先に npm run build を実行してください。');
  process.exit(1);
}

const files = walk(DIST);
const htmlFiles = files.filter((f) => f.endsWith('.html'));

for (const file of htmlFiles) {
  const html = readFileSync(file, 'utf8');
  const is404 = file.endsWith('404.html');

  const title = html.match(/<title>([^<]*)<\/title>/)?.[1];
  if (!title) err(file, '<title> がありません');
  const desc = html.match(/<meta name="description" content="([^"]*)"/)?.[1];
  if (!desc) err(file, 'meta description がありません');
  else if (desc.length < 30 || desc.length > 160) err(file, `meta description の長さ ${desc.length} 字（30〜160字にする）`);
  const h1 = html.match(/<h1[\s>]/g) || [];
  if (h1.length !== 1) err(file, `h1 が ${h1.length} 個あります（1個にする）`);
  if (!/<html lang="ja">/.test(html)) err(file, 'html lang="ja" がありません');

  // 内部リンク・参照の解決
  if (!is404) {
    for (const m of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
      const url = m[1];
      if (/^(https?:|mailto:|#|data:)/.test(url)) continue;
      const clean = url.split('#')[0].split('?')[0];
      let target = resolve(dirname(file), clean);
      if (clean.endsWith('/') || clean === '' || clean === '.' || clean === './') target = join(target, 'index.html');
      if (!existsSync(target)) err(file, `リンク切れ: ${url}`);
    }
  }

  // 同じ id の重複
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  const dup = ids.filter((id, i) => ids.indexOf(id) !== i);
  if (dup.length) err(file, `id が重複: ${[...new Set(dup)].join(', ')}`);

  // label の for が実在するか
  for (const m of html.matchAll(/<label[^>]*\sfor="([^"]+)"/g)) {
    if (!ids.includes(m[1])) err(file, `label for="${m[1]}" に対応する要素がありません`);
  }

  // ツールページの必須要素
  if (/[/\\]tools[/\\][^/\\]+[/\\]index\.html$/.test(file)) {
    if (!/<h2[^>]*>[^<]*使い方/.test(html)) err(file, '「使い方」の見出しがありません');
    if (!/class="related"/.test(html)) err(file, '関連ツールへのリンクがありません');
    if (!/<script type="module" src="\.\/app\.js">/.test(html)) err(file, 'app.js が読み込まれていません');
    const text = html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, '').replace(/\s+/g, '');
    if (text.length < 1200) err(file, `本文が短すぎます（${text.length}字）。中身の薄いページにしない`);
  }
}

// JavaScript の構文チェック（ブラウザで読むモジュールも node --check で確かめる）
for (const file of files.filter((f) => f.endsWith('.js'))) {
  try {
    execFileSync(process.execPath, ['--check', '--input-type=module'], { input: readFileSync(file) , stdio: ['pipe', 'pipe', 'pipe'] });
  } catch (e) {
    err(file, `構文エラー: ${String(e.stderr).split('\n').slice(0, 5).join(' ')}`);
  }
}

// サイトマップ
const sitemap = readFileSync(join(DIST, 'sitemap.xml'), 'utf8');
const base = site.baseUrl.replace(/\/$/, '');
for (const file of htmlFiles) {
  if (file.endsWith('404.html')) continue;
  const path = '/' + relative(DIST, file).replace(/index\.html$/, '').split('\\').join('/');
  if (!sitemap.includes(`<loc>${base}${path}</loc>`)) err(file, 'sitemap.xml に載っていません');
}
if (!existsSync(join(DIST, 'robots.txt'))) errors.push('robots.txt がありません');

if (errors.length) {
  console.error(`check NG (${errors.length}件)\n` + errors.map((e) => ' - ' + e).join('\n'));
  process.exit(1);
}
console.log(`check ok: HTML ${htmlFiles.length}ページ`);
