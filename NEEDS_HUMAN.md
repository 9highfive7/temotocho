# NEEDS_HUMAN — 本人（Kazumi）にしかできない作業

Claude は外部サービスへの登録・お金を使う操作・公開の手続きをしない決まりなので、ここに並べる。
上から順にやると、ムダなく公開から収益化まで進める。終わった項目は「済」と書いてもらえれば、Claude が続きの作業（設定ファイルの書き換えなど）をする。

---

## 1. 公開先を決めて、サイトを載せる — 済（2026-12-21）
本番URL: https://temairazu.temairazu.workers.dev （site.config.json の baseUrl、サイトマップ、正規URL、robots.txt の Sitemap 行をこのURLに合わせた）

**Cloudflare Workers**（静的アセットのみ、無料）で公開する。非公開のGitHubリポジトリのままでよい。Pages ではなく Workers の作成画面でつないだので、リポジトリ直下の `wrangler.jsonc` で設定している（name `temairazu`、`dist/` を公開、見つからないページは `404.html`、スクリプトなし）。

手順（Cloudflare Workers の場合）
1. 済（2026-12-21）: 本人が非公開リポジトリ https://github.com/9highfive7/temotocho を作成。
2. 済（2026-12-21）: Claude が作業フォルダの履歴を `main` と `claude/project-thread-5yby9w` に push した（本人の許可あり）。GitHub の既定ブランチは `claude/project-thread-5yby9w`（最初に push したため）。気になれば GitHub の Settings → General → Default branch で `main` に変えてよい。
3. Cloudflare の Workers & Pages → Create → Workers → GitHub から temotocho を選ぶ（本人が着手済み）。
4. 設定: Build command `npm run build`、Deploy command `npx wrangler deploy`（どちらも初期値のまま）。本番ブランチ（Production branch）は `main` を選ぶ。必要なら環境変数 `NODE_VERSION` = `22`。
5. 済: デプロイ後のURLを本人が伝え、Claude が baseUrl を書き換えた。

以後の更新の流れ: Claude が作業フォルダ（/mnt/project-files/free-web-tools）で作業し、`npm run verify` が通ったら commit して GitHub の `main` に push する（作業フォルダの git に origin を登録済み）。作業用ブランチ `claude/project-thread-5yby9w` も同じ内容にそろえておく。Cloudflare は本番ブランチへの push を見て自動でビルドとデプロイをし直すので、本人の作業はない。force push はしない。

判断が要ること
- **サイト名**: 済（2026-12-21）。本人が「てまいらず」に決めた。Cloudflare の Worker 名とサブドメインを変えたら、新しいURLを Claude に伝える（wrangler.jsonc の name と baseUrl を合わせる）。
- **独自ドメイン**（例: temairazu.com、年1,500〜3,000円程度＝推測）: お金がかかるので本人の判断。Google AdSense は `workers.dev` や `pages.dev` のようなサブドメインでは申請しにくい可能性がある（未確認）。広告申請（6）の前に決めるのがよい。

## 2. Google Search Console に登録する（いま、いちばん先）
途中経過（2026-12-21）: 本人が確認方法に「HTMLタグ」を選び、届いたタグを Claude が全ページの head に入れて push した（site.config.json の googleSiteVerification）。デプロイ後に Search Console で「確認」を押し、続けて 4 のサイトマップ送信へ。
検索で何回表示・クリックされたかが分かり、METRICS.md の元データになる。
1. https://search.google.com/search-console を開き、「プロパティを追加」で **URLプレフィックス** を選び、`https://temairazu.temairazu.workers.dev/` を入れる（workers.dev は自分のドメインではないので「ドメイン」は選べない）。
2. 確認方法は **HTMLファイル** を選び、ダウンロードしたファイル（google◯◯◯.html）をこのチャンネルに送る。Claude がサイトの直下に置いて push し、Cloudflare が公開し直す。
3. Claude から「置いた」と連絡が来たら、Search Console の画面で「確認」を押す。
4. 確認できたら、左メニュー「サイトマップ」に `sitemap.xml` を送信。
5. 週に1回くらい、「検索パフォーマンス」のツール別（ページ別）表示回数・クリック数をこのチャンネルに貼ってもらえると、Claude が METRICS.md に入れて優先度を決め直す。

（任意）Bing Webmaster Tools にも Search Console からインポートで登録できる。

## 3. アクセス解析を入れる — 済（2026-12-21）
本人が Cloudflare Web Analytics を作成し、Claude がスニペット（site.config.json の cloudflareAnalyticsToken）を全ページの body 末尾に入れ、プライバシーポリシーに追記した。数字は Cloudflare の管理画面の Web Analytics で見られる。

（以下は導入前のメモ）
おすすめは **Cloudflare Web Analytics**（無料・Cookieを使わないので同意バナーが不要＝推測、導入前に規約を確認）。Cloudflare Pages の管理画面で「Web Analytics」をオンにするだけで入る。
- オンにしたら Claude に伝えてください。プライバシーポリシーに追記します。
- Google アナリティクス（GA4）を使いたい場合は、測定ID（G-◯◯◯）を Claude に伝えれば組み込みとポリシーの更新をする。

## 4. 連絡先と運営者の表記を決める — 済（2026-12-21）
広告の審査では、運営者が分かることと問い合わせ先があることが求められることが多い（推測）。
- 運営者名: 済（2026-12-21）。本人が「わじゅん」に決め、「このサイトについて」に個人運営として載せた。
- 問い合わせ方法: 済（2026-12-21）。本人が Google フォームを作成。URL を site.config.json の contactUrl に入れ、全ページのフッターと「このサイトについて」にリンク、プライバシーポリシーに扱いを追記した。（Googleフォームを作ってURLを渡す、または問い合わせ用のメールアドレス）
決まったら Claude が「このサイトについて」に載せる。

## 5. アフィリエイトに登録する（広告より先でもよい）
登録は無料。サイトが公開されてから申請する。
- A8.net、もしもアフィリエイト、バリューコマースのいずれか（複数可）にメディア会員として登録し、サイトのURLを登録する。
- 候補の広告主（ツールと相性が良いもの）: 転職サービス（履歴書・退職日・年収換算のページ）、会計ソフト（消費税・インボイスのページ）、引越し・不動産（坪・平米のページ）。
- 提携できた広告のリンク（HTMLコード）を Claude に渡せば、該当ページの説明文の中に「PR」表記つきで自然に入れる。虚偽や誇大な表現はしない。

## 6. Google AdSense に申請する（ツールが10本前後そろってから）
- 1〜4 が済み、ツールがある程度そろってから申請（目安: 10本以上・各ページに説明文あり）。
- https://adsense.google.com で申請し、表示されるコード（ca-pub-◯◯◯）を Claude に渡す。Claude が ads.txt と広告コードを入れ、プライバシーポリシーを更新する。
- 支払い情報や税務情報の入力は本人の作業。

---

## 7. 公開後に、スマホで画面を見てもらう（5分）
Claude の作業環境ではブラウザが使えず、画面の見た目を目で確かめられていない（HTMLとCSSは検査済み）。公開されたら、スマホでトップと2〜3本のツールを開き、文字のはみ出し・表の崩れ・ボタンの押しにくさがあれば、スクリーンショットを送ってもらえると直します。

## いま Claude が止まっている理由
なし（ツールづくりを続けている）。
