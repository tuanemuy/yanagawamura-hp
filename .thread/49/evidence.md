# Issue #49 根拠

## 確かめ方

この環境からは本番 API に届かないので、モック API を立てて変更前と変更後を同じ条件で動かす。

- モック: GraphQL（`lib/graphql/graphql.schema.json` から組んだスキーマに、ニュース 12・飲食店 11・物販店 11・イベント 11・メインビジュアル 3 件などを返す）と REST（`NEXT_PUBLIC_API_BASE` の `/post`・`/category`・`/tag`）、SMTP の受け口。作業用のファイルで、リポジトリには入れない
- 基準: 変更前のコミット（1c3f87e）を別の worktree で `next build && next start` したもの
- 画面: agent-browser（Chromium）で、AC-V の 47 経路を 5 つの画面幅で全体のスクリーンショット、1280px・375px で全要素の算出スタイル、コンソールを記録し、基準と機械的に比べる
- HTTP: 47 経路の `<head>`、`/guide` の rewrites と headers、`BASIC_AUTH=required` での 4 通りの認証を記録して比べる

## 段階

### 1. 未使用のパッケージ・eslint・export を消す（78c8ff7）

- 消したもの: @sendgrid/mail、cross-var、urql、react-transition-group、@graphql-codegen/typescript-graphql-request・typescript-resolvers・typescript-urql、eslint、eslint-config-next、`.eslintrc.json`、`scripts.export`
- `next build`（Next.js 12.2.5）: 成功

### 2. 範囲内の更新（d29d0fc）

- `npm update`。@types/styled-components は 5.1.36 にすると `children` を受け取らない型になり型検査が落ちるので 5.1.26 に留めた（styled-components 6 で消す）
- graphql-request は @graphql-codegen/typescript-graphql-request を消したことで入らなくなり、生成コードの import が解決できなくなった。直接の依存にした（4 系のまま）。graphql はその peer
- Biome 2.6.10: `biome migrate` で `biome.json` を移行。`npm run lint` の error は 27 件で、変更前（Biome 2.1.3）の 24 件に、新しい規則の 3 件（`noBlankTarget` 2・`noSvgWithoutTitle` 1）が加わった。3 件を直して 24 件（変更前と同じ規則・箇所）に戻した
- `next build`: 成功

### 3. unflexible-ui の移植

- 設計は adr.md の ADR-001・ADR-002
- `tsc --noEmit`: 成功。`next build`: 成功

### 4. Next.js 13.5.11

- 移行ガイド（13）で当たる項目: React 18.2 以上（済み）、IE 11 の非対応（browserslist から `ie 11` を外した）、`swcMinify` が既定で有効（設定はそのまま）。`next/link`・`next/image`・`next/font` は使っていない
- `next build`: 成功（`.babelrc` があるので SWC ではなく Babel で変換）
- HTTP の確認（47 経路の `<head>`・`/guide`・Basic 認証 4 通り × 7 経路）: 基準との差は、Next.js 13 が `<head>` に足す `<link rel="preconnect" href="/" crossorigin data-next-font>` だけ

### 5. Next.js 14.2.35

- 移行ガイド（14）で当たる項目: Node 18.17 以上（`mise.toml` は 22.23.5）、`next export` の廃止（段階 1 で `scripts.export` を消した）。`@next/font`・`ImageResponse` は使っていない
- `next build`: 成功
- HTTP の確認: 基準との差は段階 4 と同じ preconnect の `<link>` だけ

### 6. Next.js 15.5.29

- 移行ガイド（15）で当たる項目: `swcMinify` の廃止（`next.config.js` から消した）。React 19 は App Router の要件で、Pages Router は React 18 のまま動く（React は段階 7 で上げる）。`geo`・`ip`（`NextRequest`）、`@next/font`、`experimental.bundlePagesExternals` は使っていない
- Sass 1.108（段階 2 で更新）が `@import` を非推奨として警告するので、`styles/global.scss`・`styles/inview.scss` の `@import "./variables.scss"` を `@use "./variables.scss" as *` にした（変数だけのファイルなので結果の CSS は同じ）
- `next build`: 成功
- HTTP の確認: Next.js 15 が head の管理を `data-next-head` 属性に変え、`next-head-count` を出さなくなった。これらを除くと、基準との差は、事前生成した HTML が参照する `nomodule` の polyfills チャンクの名前が出力されたファイルと食い違い 404 になる点だけ（Babel で変換している間の問題。段階 7 で確かめる）
- 段階 5 の確認は Next.js 14 のサーバーに対して行えていた。段階 6 の最初の確認は前の段階のサーバーが残っていて無効だったので、ポートで止めて、返る buildId が `.next/BUILD_ID` と一致することを確かめてからやり直した

### 7. React 19.3.1・styled-components 6.7.0・SWC

- `.babelrc`（babel-plugin-styled-components）を消し、`next.config.js` の `compiler.styledComponents` に置き換えた。styled-components 6 は型を同梱するので @types/styled-components を消した
- `next build`: 成功
- HTTP の確認: 段階 6 の polyfills の 404 は消えた（SWC で変換すると、HTML が参照するチャンクと出力が一致する）。47 経路とも SSR の HTML に styled-components のスタイルがある。基準との差は、段階 4〜6 の head の印と、React 19 が `<meta charSet>`・`<meta name="viewport">` を head の先頭に置く順番だけ
- 画面（1280px・375px、47 経路）: React 19 は `<img>` の preload の `<link>` を `<body>` の先頭に出す（Pages Router では head と別に描画するため）。表示されない要素なので比較から除いた。残った差は次のとおり。Next.js 15 の内部の要素（`next-route-announcer`）と既定の 404 ページ（どちらも ADR-005）、記録した瞬間によるもので、このリポジトリのコードが出す要素の差は無い
  - `next-route-announcer` の `<p>` の位置（Next.js 15 の内部の要素）
  - `/no-such-page`: Next.js 15 の既定の 404 ページのフォントと行の高さ（文言は同じ）
  - トップのスライダーとニュースの流れる帯の位置、Wrap の左右の margin（記録した瞬間による。段階 3 でも両方向に出た）
- コンソール: 47 経路とも基準と同じ

### 8. @tanstack/react-query 5・@graphql-codegen 8

- react-query 5: `Hydrate` を `HydrationBoundary` に、95 か所の `prefetchQuery(key, fn)` をオブジェクトの引数に変えた。repository の `options` の型は `Omit<UseQueryOptions<…>, "queryKey">`（呼び出し側が渡すのは `enabled` だけ）
- コード生成: 設計は adr.md の ADR-003。`GRAPHQL_ENDPOINT` をモックに向けた `npm run generate` の出力（`generated/index.ts`・`generated/schema.ts`）は、コミットした `graphql.schema.json` を読ませた出力と同じ。モックの introspection で上書きされた `graphql.schema.json` は戻した
- `tsc --noEmit`: 成功。`npm run lint`: error 24 件（変更前と同じ）。`next build`: 成功
- HTTP の確認: 段階 7 との差はチャンク名が変わったことによる HTML の md5 だけ
- SSG のデータ: 47 経路の `__NEXT_DATA__` の `dehydratedState` を基準と比べ、キー・状態・データとも同じ（`/no-such-page` はどちらも 404）
- 画面（1280px・47 経路）: 算出スタイルの差は段階 7 と同じもの。スクリーンショットの差は `/news`（物販店の帯）・`/restaurant/25`・トップのスライダーで、取り直した `/news`・`/restaurant/25` は基準と一致した（記録した瞬間による）。クライアントで取得する 2 ページ目（`?page=2` の 12 経路）も基準と同じ。コンソールも基準と同じ

### 9. Next.js 16.5.1・TypeScript 7.0.2・swiper 14.5.0

- 移行ガイド（16）で当たる項目
  - Node 20.9 以上・TypeScript 5.1 以上: TypeScript を 7.0.2 にした。Next.js 16.5 は TypeScript 7 の型検査を `tsc` の CLI で行うので、TypeScript 7 のまま `next build` が通る
  - Turbopack が既定: `webpack` の設定は無いので `next build` のまま Turbopack で組む
  - `middleware` から `proxy` へ: `middleware.ts` を `proxy.ts` にし、関数名を `proxy` にした。proxy は Node.js で動く。この処理が使うのは `atob`・ヘッダー・`NextResponse.rewrite` だけで、Edge だけの API は使っていない
  - `scroll-behavior`・`next/image`・`next lint`・runtime config・AMP は使っていない
- TypeScript 7 は `target: es5`・`moduleResolution: node`・`baseUrl` を受け付けない。`tsconfig.json` を `target: ES2017`・`moduleResolution: bundler` にし、`baseUrl: "."` の代わりに、同じ規則の `paths` の `"*": ["./*"]` を書いた（最終の読みのあとの直しで、フォルダごとの列挙から変えた）。`next build` は `jsx` を `react-jsx` に書き換える（Next.js 16 の必須の値）。TypeScript 6 から既定になった `noUncheckedSideEffectImports` で解決できない副作用の import は、型の宣言を持たない `ress` だけ（`swiper/css` などは解決できる）。`ress.d.ts` で宣言し、検査は残した（最終の読みのあとの直し）
- swiper 8 の型は `moduleResolution: bundler` では解決されないので、この段階で swiper も 14.5.0 にした。モジュールは `swiper/modules` から import する。loop の作りが変わったので adr.md の ADR-004 で埋めた
- `tsc --noEmit`: 成功。`npm run lint`: error 24 件。`next build`: 成功（Turbopack）
- HTTP の確認: 段階 8 との差は HTML の md5 だけ。Basic 認証（malformed の 500 も含めて）・`/guide` は基準と同じ
- SSG のデータ: 47 経路とも基準と同じ
- 画面（1280px・375px、47 経路）: トップ以外は段階 7 と同じ差だけ。コンソールは 47 経路とも基準と同じ
- トップのスライダー（1280・1500・1920・375px で、21 秒の自動送り、次へ 4 回・前へ 5 回）: 中央の 1 枚の左右に隣のスライドがあるか、点の数と現在の点、ヘッドラインが画面幅を隙間なく埋めているかを記録し、基準と各時点で一致した
- トップの算出スタイルで残る差: 前後の矢印（swiper 11 で SVG になった。幅 27px→44px、端からの距離 10px→4px、記号の位置の差は 2px ほど）（ADR-005）と、複製の数が違うことによるスライドの並びと `transform`（ADR-004）

### 10. 残りの更新と、styled-components 6 で DOM に漏れていた props

- date-fns 4.4.0（`format` だけを使う）、nodemailer 10.6.4・@types/nodemailer 8.0.2、dotenv 18.0.10、dotenv-cli 11.1.0、graphql 17.1.0、@types/node 22.20.7。`package.json` に `engines.node: "22.x"` を足した（`mise.toml` の Node 22.23.5 と同じ系）
- nodemailer 8〜10 の破壊的変更（エラーコード `NoAuth` の名前、リモートのファイル取得の TLS 検証、Node 20 以上）は、このコードが使う範囲に当たらない。@types/nodemailer 8 で `SentMessageInfo.pending` が省略できる型になったので、`pages/api/contact.ts` で `result.pending ?? []` にした（SMTP の送信では `pending` が無く、これまでも `undefined` を足してから `filter(Boolean)` で落としていた）
- dotenv 18 も `dotenv` という名前のコマンドを入れるので、`dotenv-cli` のコマンドと名前がぶつかり、`npm run generate` が dotenv 18 のコマンドで動いて失敗した。スクリプトを dotenv-cli のもう一つの名前 `dotenv-cli` で呼ぶようにした。dotenv 17 以降は読み込むたびに 1 行出力するので、`lib/graphql/codegen.js` の `config()` に `quiet: true` を渡した
- graphql 17 で生成コードのクエリ文字列の空白だけが変わった（送るクエリの意味は同じ）
- 開発ビルド（`next dev`）で 47 経路を開くと、styled-components 6 が未知の props を DOM に渡したという警告と React の警告が出た（`expanded`・`avoidHeader`・`active`・`reverse`・`border`）。styled-components 5 は HTML の属性として正しくない props を落としていた。7 つのコンポーネントで、これらをスタイル用の `$` 付きの props にした（コンポーネントの外から渡す props の名前は変えていない）。`color`・`scale` は HTML の属性として正しいので、変更前も今も DOM に出る
- `npm outdated` に残るのは @types/node（Node 22 に合わせて 22 系）と ress（ADR-002 で 5.0.2 に固定）だけ
- `npm audit`: moderate 3 件、critical・high 0 件。moderate は @graphql-codegen/cli が使う graphql-config の minimatch で、開発時だけ使う。npm が示す直し方は @graphql-codegen/cli を 5 系に下げるもの

## 最終の確認（段階 10 のビルド）

- `tsc --noEmit`: 成功。`npm run lint`: error 24 件（変更前と同じ規則・箇所）。`next build`: 成功
- HTTP（47 経路の `<head>`）: 基準と同じ。違うのは、React 19 が `<meta charSet>` を先頭に置く順番、Next.js 15 以降の head の印（`data-next-head`・`next-head-count`・preconnect の `<link>`）、ISR のページの `Cache-Control` が `stale-while-revalidate` から `stale-while-revalidate=31535940` になったこと（Next.js 15 以降の `expireTime` の既定の 1 年）
- Basic 認証（7 経路 × 4 通り）・`/guide` の rewrites と headers: 基準と同じ。malformed の Authorization で 500 になるのも変更前と同じ
- SSG のデータ: 47 経路の `dehydratedState` が基準と同じ
- 画面（47 経路 × 1500・1280・900・600・375px）: 算出スタイル（1280・375px）の差は段階 7・9 と同じもの（Next.js 15 の既定の 404 ページ、`next-route-announcer`、トップのスライダー、Wrap の左右の margin）。スクリーンショットで差が大きかった 1500px の `/event`・`/event/category/6`・`/restaurant/tag/1`、1280px の `/event`、900px の `/shop/tag/2` は、ページが狭い幅で描かれた瞬間を撮ったもの。基準のサーバーも同じページを 3 回ずつ撮ると 15 回中 6 回、基準を最初に撮ったものと大きく違った（新しいほうは 15 回中 2 回）。新しいほうは、どのページも基準の画像と画素まで一致する回があった
- コンソール（`next start`）: 5 つの画面幅の 47 経路とも基準と同じ
- 開発ビルドのコンソール: 基準と同じ（どちらも `/restaurant/15`・`/restaurant/25` で key の警告だけ）
- ページ送りとヘッダーのメニュー（`/news`、1280・375px）: メニューの開閉、2 ページ目へ（`?page=2` と表示する記事）、1 ページ目へ戻る、が基準と同じ
- トップのスライダー: 段階 9 の確かめ方で基準と一致。ページネーションの点は、変更前も今もクリックできない（swiper 8 の既定の `clickable: false`）。点はスライドに合わせて切り替わる
- R6 の残りの項目: `_document`（`ServerStyleSheet` で SSR のスタイルを集める）・API ルート（`/api/contact`・`/api/basic`）・`getStaticProps`/`getStaticPaths`（`revalidate`・`fallback`）は、13〜16 の移行ガイドで変更を求められていない。動きは上の HTTP・SSG のデータ・フォーム・Basic 認証の確認で基準と同じ
- お問い合わせフォーム（基準と新しいほうで同じ手順）
  - 必須項目が空: 4 項目に「正しく入力してください」が出て、mutation もメールも出ない
  - 正しく入力: mutation 1 件（入力どおりの値）、メール 2 通（問い合わせ者宛て・通知先宛て。件名・本文とも基準と同じ）、`/contact/thanks` に移る
  - GraphQL がエラーを返す: 「上手く問い合わせできませんでした。」のポップアップ、メールは出ない
  - SMTP が止まっている: mutation は届き、同じポップアップが出る
- ニュースの日付（date-fns 4）: 一覧・ヘッドライン・詳細の表示が基準と同じ（スクリーンショットと算出スタイル）
- Vercel: PR の HEAD のプレビューのデプロイは成功（GitHub のデプロイの状態）。プレビューの URL はこの環境のプロキシが通さないので、ページは開いていない

## 読みの指摘を直したあとの確認（b1d478d 以降）

- `tsc --noEmit`・`next build`: 成功。`next build` の警告は直し前と同じ 5 件（ページのデータの大きさ。変更前も同じ 5 件）
- `biome lint`: error 24 件。ファイルと規則の組が変更前（Biome 2.1.3）と同じ
- `styles/*.scss` を Biome で整えたあとも、コンパイル後の CSS はバイト単位で同じ
- 47 経路の SSR の styled-components のスタイル: クラス名と順番を除き、直し前のビルドと同じ（ブレークポイントを `variables` の `screens` に替え、import の並びが変わったため）
- 1280・375px の算出スタイル・スクリーンショット・コンソール: 直し前の最終の確認と比べ、差は記録した瞬間による差（スライダーの位置、Wrap の左右の margin。撮り直すと基準との差が逆向きにも出た）だけ
- HTTP（47 経路の `<head>`、Basic 認証、`/guide`）: 直し前と比べ、ビルドごとに変わる HTML の md5 だけが違う
- `next dev`: リポジトリのファイルを写した git リポジトリで起動すると、`agentRules: false`・`experimental.agentUpgrade: false` では作業ツリーが変わらず、その設定が無いと `AGENTS.md` が作られた（ADR-006）

## 最終の読みの指摘を直したあとの確認

- `npm test`（Node 22 の `node --test`。依存は足していない）: `lib/util.test.ts` の 6 件が通る。`repeatForLoop` の `Math.ceil` を `Math.floor` に変えると 1 件が落ちる
- `tsc --noEmit`: 成功（`noUncheckedSideEffectImports` は既定のまま。`paths` は `"*": ["./*"]` の 1 項目）
- `next build`（Turbopack）: 成功。警告は直し前と同じ 5 件（ページのデータの大きさ）
- HTTP（47 経路の `<head>`、Basic 認証、`/guide`）: 直し前と比べ、ビルドごとに変わる HTML の md5 だけが違う
- 47 経路の SSR の styled-components のスタイル: クラス名を除き、直し前と同じ
- 1280・375px の算出スタイル・スクリーンショット・コンソール: 直し前と比べ、差は記録した瞬間による差（Wrap の左右の margin、スライダーの位置）だけ。コンソールは同じ
