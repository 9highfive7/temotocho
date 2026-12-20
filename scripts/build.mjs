// 静的サイトのビルド。依存なし。src/ を読み dist/ に書き出す。
import { readFileSync, writeFileSync, mkdirSync, rmSync, readdirSync, existsSync, cpSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(ROOT, 'src');
const DIST = join(ROOT, 'dist');
const site = JSON.parse(readFileSync(join(ROOT, 'site.config.json'), 'utf8'));

// カテゴリの表示順
const CATEGORIES = [
  { id: 'paperwork', name: '履歴書・書類' },
  { id: 'date', name: '日付・年' },
  { id: 'work', name: '仕事・お金の計算' },
  { id: 'text', name: '文章・文字' },
  { id: 'life', name: '暮らし・住まい' },
];

export function esc(s) {
  return String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

export async function loadTools() {
  const dir = join(SRC, 'tools');
  if (!existsSync(dir)) return [];
  const tools = [];
  for (const slug of readdirSync(dir).filter((d) => statSync(join(dir, d)).isDirectory())) {
    const meta = JSON.parse(readFileSync(join(dir, slug, 'tool.json'), 'utf8'));
    if (meta.slug !== slug) throw new Error(`tool.json の slug (${meta.slug}) がフォルダ名 (${slug}) と違います`);
    let body = readFileSync(join(dir, slug, 'body.html'), 'utf8');
    // prerender.mjs があれば、<!--key--> をビルド時に生成したHTMLで埋める（検索エンジン向けに表などを静的に出す）
    const pre = join(dir, slug, 'prerender.mjs');
    if (existsSync(pre)) {
      const mod = await import(pathToFileURL(pre).href);
      const parts = mod.render({ thisYear: new Date().getFullYear() });
      for (const [k, v] of Object.entries(parts)) body = body.replace(`<!--${k}-->`, v);
    }
    tools.push({ ...meta, dir: join(dir, slug), body, guide: readFileSync(join(dir, slug, 'guide.html'), 'utf8') });
  }
  return tools
    .filter((t) => !t.draft)
    .sort((a, b) => (a.order ?? 999) - (b.order ?? 999) || a.slug.localeCompare(b.slug));
}

function layout({ title, seoTitle, description, path, root, body, jsonld = [], scripts = '' }) {
  const canonical = site.baseUrl.replace(/\/$/, '') + path;
  const fullTitle = path === '/' ? `${site.name}｜${site.tagline}` : `${seoTitle || title}｜${site.name}`;
  const ld = jsonld.map((o) => `<script type="application/ld+json">${JSON.stringify(o)}</script>`).join('\n');
  return `<!doctype html>
<html lang="${site.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(fullTitle)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${esc(canonical)}">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(fullTitle)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(canonical)}">
<meta property="og:site_name" content="${esc(site.name)}">
<meta name="twitter:card" content="summary">${site.googleSiteVerification ? `\n<meta name="google-site-verification" content="${esc(site.googleSiteVerification)}">` : ''}
<link rel="icon" href="${root}assets/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="${root}assets/style.css">
${ld}
</head>
<body>
<a class="skip" href="#main">本文へ移動</a>
<header class="site-header">
  <div class="wrap header-inner">
    <a class="logo" href="${root}">${esc(site.name)}</a>
    <nav aria-label="サイト内">
      <a href="${root}tools/">ツール一覧</a>
      <a href="${root}about/">このサイトについて</a>
    </nav>
  </div>
</header>
<main id="main" class="wrap">
${body}
</main>
<footer class="site-footer">
  <div class="wrap">
    <p>入力した内容はお使いのブラウザの中だけで計算し、どこにも送信しません。</p>
    <p class="footer-links"><a href="${root}tools/">ツール一覧</a><a href="${root}about/">このサイトについて</a><a href="${root}privacy/">プライバシーポリシー</a>${site.contactUrl ? `<a href="${esc(site.contactUrl)}" target="_blank" rel="noopener noreferrer">お問い合わせ（外部のフォーム）</a>` : ''}</p>
    <p class="copy">© ${site.since} ${esc(site.name)}</p>
  </div>
</footer>
${scripts}${site.cloudflareAnalyticsToken ? `\n<!-- Cloudflare Web Analytics --><script type="module" src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='${JSON.stringify({ token: site.cloudflareAnalyticsToken })}'></script><!-- End Cloudflare Web Analytics -->` : ''}
</body>
</html>
`;
}

function toolListHtml(tools, root) {
  return CATEGORIES.map((c) => {
    const items = tools.filter((t) => t.category === c.id);
    if (!items.length) return '';
    return `<section class="cat">
<h2>${esc(c.name)}</h2>
<ul class="tool-list">
${items
  .map(
    (t) =>
      `<li><a href="${root}tools/${t.slug}/"><span class="tool-name">${esc(t.title)}</span><span class="tool-desc">${esc(t.lead)}</span></a></li>`,
  )
  .join('\n')}
</ul>
</section>`;
  }).join('\n');
}

function breadcrumbLd(items) {
  const base = site.baseUrl.replace(/\/$/, '');
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: base + it.path })),
  };
}

function write(path, html) {
  const file = join(DIST, path, 'index.html');
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
}

export async function build() {
  const tools = await loadTools();
  const bySlug = Object.fromEntries(tools.map((t) => [t.slug, t]));
  for (const t of tools) {
    if (!CATEGORIES.some((c) => c.id === t.category)) throw new Error(`${t.slug}: 不明なカテゴリ ${t.category}`);
    for (const r of t.related || []) if (!bySlug[r]) throw new Error(`${t.slug}: 関連ツール ${r} がありません`);
  }

  rmSync(DIST, { recursive: true, force: true });
  mkdirSync(DIST, { recursive: true });
  cpSync(join(SRC, 'assets'), join(DIST, 'assets'), { recursive: true });
  cpSync(join(SRC, 'lib'), join(DIST, 'lib'), { recursive: true });

  // トップ
  const count = tools.length;
  write(
    '',
    layout({
      title: site.name,
      description: site.description,
      path: '/',
      root: './',
      jsonld: [{ '@context': 'https://schema.org', '@type': 'WebSite', name: site.name, url: site.baseUrl.replace(/\/$/, '') + '/' }],
      body: `<div class="intro">
<h1 class="intro-title">書類や手続きで迷う計算を、<br>その場で片づける。</h1>
<p>履歴書の入学・卒業年、和暦と西暦、締め切りまでの営業日。調べればわかるけれど、毎回少し迷う計算を、1ページに1つずつ置いています。登録は不要で、入力した内容はどこにも送りません。</p>
</div>
${count ? toolListHtml(tools, './') : '<p class="empty">最初のツールを準備しています。</p>'}`,
    }),
  );

  // ツール一覧
  write(
    'tools',
    layout({
      title: 'ツール一覧',
      description: `${site.name}の無料ツールの一覧です（全${count}本）。カテゴリごとに並べています。`,
      path: '/tools/',
      root: '../',
      jsonld: [breadcrumbLd([{ name: site.name, path: '/' }, { name: 'ツール一覧', path: '/tools/' }])],
      body: `<nav class="crumbs" aria-label="現在地"><a href="../">${esc(site.name)}</a><span aria-hidden="true">/</span>ツール一覧</nav>
<h1>ツール一覧</h1>
<p class="lead">いま使えるツールは${count}本です。</p>
${toolListHtml(tools, '../')}`,
    }),
  );

  // 各ツール
  for (const t of tools) {
    const root = '../../';
    const related = (t.related || []).map((s) => bySlug[s]);
    const relatedHtml = related.length
      ? `<section class="related" aria-labelledby="related-h">
<h2 id="related-h">あわせて使えるツール</h2>
<ul class="tool-list">
${related.map((r) => `<li><a href="${root}tools/${r.slug}/"><span class="tool-name">${esc(r.title)}</span><span class="tool-desc">${esc(r.lead)}</span></a></li>`).join('\n')}
</ul>
</section>`
      : `<section class="related" aria-labelledby="related-h">
<h2 id="related-h">あわせて使えるツール</h2>
<p>ほかのツールは<a href="${root}tools/">ツール一覧</a>から探せます。</p>
</section>`;
    const catName = CATEGORIES.find((c) => c.id === t.category).name;
    write(
      `tools/${t.slug}`,
      layout({
        title: t.title,
        seoTitle: t.seoTitle,
        description: t.description,
        path: `/tools/${t.slug}/`,
        root,
        jsonld: [
          {
            '@context': 'https://schema.org',
            '@type': 'WebApplication',
            name: t.title,
            description: t.description,
            applicationCategory: 'UtilitiesApplication',
            operatingSystem: 'Any',
            offers: { '@type': 'Offer', price: '0', priceCurrency: 'JPY' },
            url: site.baseUrl.replace(/\/$/, '') + `/tools/${t.slug}/`,
          },
          breadcrumbLd([
            { name: site.name, path: '/' },
            { name: 'ツール一覧', path: '/tools/' },
            { name: t.title, path: `/tools/${t.slug}/` },
          ]),
        ],
        scripts: `<script type="module" src="./app.js"></script>`,
        body: `<nav class="crumbs" aria-label="現在地"><a href="${root}">${esc(site.name)}</a><span aria-hidden="true">/</span><a href="${root}tools/">ツール一覧</a><span aria-hidden="true">/</span>${esc(catName)}</nav>
<h1>${esc(t.h1 || t.title)}</h1>
<p class="lead">${esc(t.lead)}</p>
<div class="sheet" id="tool">
${t.body}
</div>
<article class="guide">
${t.guide}
</article>
${relatedHtml}
<p class="updated">最終更新: <time datetime="${esc(t.updated || t.published)}">${esc(t.updated || t.published)}</time></p>`,
      }),
    );
    for (const f of readdirSync(t.dir)) {
      if (f.endsWith('.js') && f !== 'prerender.mjs') cpSync(join(t.dir, f), join(DIST, 'tools', t.slug, f));
    }
  }

  // 固定ページ
  for (const p of ['about', 'privacy']) {
    const page = JSON.parse(readFileSync(join(SRC, 'pages', `${p}.json`), 'utf8'));
    const html = readFileSync(join(SRC, 'pages', `${p}.html`), 'utf8');
    write(
      p,
      layout({
        title: page.title,
        description: page.description,
        path: `/${p}/`,
        root: '../',
        body: `<nav class="crumbs" aria-label="現在地"><a href="../">${esc(site.name)}</a><span aria-hidden="true">/</span>${esc(page.title)}</nav>
<h1>${esc(page.title)}</h1>
<article class="guide">${html}</article>`,
      }),
    );
  }

  // 404
  writeFileSync(
    join(DIST, '404.html'),
    layout({
      title: 'ページが見つかりません',
      description: 'お探しのページは見つかりませんでした。アドレスが変わったか、削除された可能性があります。ツール一覧から探せます。',
      path: '/404.html',
      root: '/',
      body: `<h1>ページが見つかりません</h1><p class="lead">アドレスが変わったか、ページが削除された可能性があります。<a href="/tools/">ツール一覧</a>から探してください。</p>`,
    }).replace('<link rel="canonical"', '<meta name="robots" content="noindex">\n<link rel="canonical"'),
  );

  // サイトマップと robots.txt
  const base = site.baseUrl.replace(/\/$/, '');
  const today = new Date().toISOString().slice(0, 10);
  const urls = [
    { loc: '/', lastmod: today },
    { loc: '/tools/', lastmod: today },
    ...tools.map((t) => ({ loc: `/tools/${t.slug}/`, lastmod: t.updated || t.published })),
    { loc: '/about/', lastmod: today },
    { loc: '/privacy/', lastmod: today },
  ];
  writeFileSync(
    join(DIST, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${base}${u.loc}</loc><lastmod>${u.lastmod}</lastmod></url>`).join('\n')}
</urlset>
`,
  );
  writeFileSync(join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${base}/sitemap.xml\n`);
  writeFileSync(join(DIST, '.nojekyll'), '');

  return { tools: tools.length, pages: urls.length };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const r = await build();
  console.log(`build ok: ツール${r.tools}本 / サイトマップ${r.pages}件 → dist/`);
}
