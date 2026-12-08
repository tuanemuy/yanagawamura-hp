# Issue #49 依存パッケージを更新する

## 目的

依存パッケージを最新の版に上げ、`npm audit` の critical・high をなくす。サイトの見た目と振る舞いは変えない。

## ユーザーの答え（2026-12-07）

- unflexible-ui-core / unflexible-ui-next-page: リポジトリへ移植する。使っているコンポーネントを同じ API・同じ CSS で `components/` 配下に TypeScript で移し、styled-components 6 に合わせる。呼び出し側は import 先だけ変わり、見た目は変えない
- eslint・eslint-config-next・`.eslintrc.json`: 消す。lint は biome に一本化する
- PR の分け方: 1 本の PR（`Closes #49`）。段階ごとにコミットを分け、各段階でビルドを確かめる

## 決まったこと

- ブランチはセッションが指定する `claude/gifted-hamilton-2x0qp0` を使う
- 使っていないパッケージはすべて消す。コードと設定から参照がないことを `git grep` で確かめたもの: @sendgrid/mail、cross-var、urql、react-transition-group、@graphql-codegen/typescript-graphql-request、@graphql-codegen/typescript-resolvers、@graphql-codegen/typescript-urql、@types/styled-components（styled-components 6 は型を同梱する）
- `.babelrc` を消し、styled-components の変換は Next.js の SWC（`compiler.styledComponents`）に移す。それに伴い babel-plugin-styled-components・babel-plugin-polished を消す（polished は実行時の関数として残る）
- graphql-request は実行時のコード（`lib/graphql/index.ts`）が import しているのに devDependencies 経由でしか入っていなかったので、段階 2 で直接の依存にした。コード生成を上げる段階で、生成コードの取得を `fetch` に変えて graphql-request を消す（adr.md の ADR-003）。graphql はコード生成だけが使うので devDependencies に置く
- ress（unflexible-ui-core が同梱していた CSS リセット）は、同梱していた版と同じ ress 5.0.2 を依存にして読み込む。変更前はブラウザでだけ `<head>` の末尾に足していた。読み込む位置の判断は `adr.md`
- browserslist の `ie 11` は Next.js 13 以降が対応しないので外す
- Next.js 16 は Node 20.9 以上を要る。`package.json` の `engines.node` を `mise.toml` と同じ 22 系にし、Vercel のビルドもその版にそろえる
- @types/node は実行環境の Node（22 系）に合わせる
- コード生成（`npm run generate`）は本番 API を読むので、この環境ではモック GraphQL（`lib/graphql/graphql.schema.json` と同じスキーマを返す）を `GRAPHQL_ENDPOINT` に指して実行する。`graphql.schema.json` はモックの introspection で上書きされるので、コミットせず元に戻す（本番のスキーマはこの環境から読めない）
- unflexible-ui の props のうち、どの呼び出しも渡していないもの（GridRow・Stacked の `height`・`gradient`・`imageSrcSet` など）は移植しない。どの版でも無視されていた `isSection` は呼び出し側から消す
- 段階ごとに確かめたこと（ビルドの結果・移行ガイドで当たった項目とその扱い）は `.thread/49/evidence.md` に書く。設計判断は `.thread/49/adr.md`

## 要求の項目と AC

観測方法: B = `browser`（agent-browser）、C = コマンド出力、T = 自動テスト

| #    | 要求の項目（Issue の文）                                                  | AC                                                                                                                                                                                                                                                                       | 観測 |
| ---- | ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---- |
| R1   | @sendgrid/mail を消す                                                     | package.json・lock に無く、コードに参照が無い                                                                                                                                                                                                                            | C    |
| R2   | cross-var を消す                                                          | 同上                                                                                                                                                                                                                                                                     | C    |
| R3   | eslint・eslint-config-next・`.eslintrc.json` の扱いを決める（答え: 消す） | 3 つとも無い。`npm run lint`（biome）が通る                                                                                                                                                                                                                              | C    |
| R4   | `npm run export` を使っていなければ消す                                   | scripts に `export` が無い                                                                                                                                                                                                                                               | C    |
| R5   | unflexible-ui-core / unflexible-ui-next-page の扱いを決める（答え: 移植） | 2 パッケージが依存に無く、32 ファイルの import が移植先を指す。AC-V で見た目が変わらない                                                                                                                                                                                 | C, B |
| R6   | next を上げる（12 → 13 → 14 → 15 → 16、各段階で移行ガイドを確認）         | next が 16.5.1。段階ごとのコミットがあり、各段階で `next build` が通った記録と、移行ガイドの項目のうちこのリポジトリに当たるもの（`next.config.js`・`middleware.ts`・`_document`・`_app`・API ルート・`getStaticProps`/`getStaticPaths`）とその扱いが evidence.md にある | C    |
| R6a  | 使っていないパッケージを先に消す                                          | 最初のコミットで R1・R2・R3・R10 と未使用の削除をする                                                                                                                                                                                                                    | C    |
| R6b  | メジャーを上げずに済むものを `npm update` で上げる                        | 2 つ目のコミットが範囲内の更新だけで、ビルドが通る                                                                                                                                                                                                                       | C    |
| R7   | react / react-dom を上げる                                                | 19.3.1                                                                                                                                                                                                                                                                   | C    |
| R8   | styled-components を上げる                                                | 6.7.0。サーバーが返す HTML に styled-components の `<style>` と、それが指すクラスが入っている。開発ビルドで、スタイル用の props が DOM に漏れた警告が出ない                                                                                                              | C, B |
| R9   | @tanstack/react-query を上げる                                            | 5.108.6。SSG で取得したデータが初回 HTML に入っている。クライアントで取得する経路（一覧の 2 ページ目、fallback で描く詳細ページ）が基準と同じに表示される（AC-V）                                                                                                        | C, B |
| R10  | urql を上げる                                                             | 未使用のため削除（R1 と同じ確かめ方）                                                                                                                                                                                                                                    | C    |
| R11  | swiper を上げる                                                           | 14.5.0。トップのスライダーが自動で送られ、前後ボタンとページネーションで切り替わる。ニュースのヘッドラインが自動で流れる（loop・free mode）。いずれも基準と同じ                                                                                                          | C, B |
| R12  | nodemailer を上げる                                                       | 10.6.4。AC-F のメールが届き、SMTP が失敗したときは AC-F の失敗の表示になる                                                                                                                                                                                               | C, B |
| R13  | date-fns を上げる                                                         | 4.4.0。ニュースの日付表示が基準と同じ                                                                                                                                                                                                                                    | C, B |
| R14  | typescript を上げる                                                       | 7.0.2。Next.js の型検査と両立しない場合は両立する最新版にし、理由を adr.md に書く。新しい版で使えない `tsconfig.json` の設定は置き換える。`tsc --noEmit` が通る                                                                                                          | C    |
| R15  | @graphql-codegen/* を上げる                                               | 使っている 5 つ（cli・introspection・typescript・typescript-operations・typescript-react-query）が最新版。`npm run generate` で生成し直したコードでビルドが通る                                                                                                          | C    |
| R16  | eslint / eslint-config-next を上げる                                      | R3 で削除                                                                                                                                                                                                                                                                | C    |
| R17  | @biomejs/biome を上げる                                                   | 2.6.10。`biome migrate` で `biome.json` を新しい形式にする。`npm run lint` の error は変更前（Biome 2.1.3 で 24 件）と同じ規則・箇所だけで、新しい版が加えた規則の error は直す                                                                                          | C    |
| R18  | 残りの更新（`npm outdated` の全体）                                       | `npm outdated` に残るのは、理由を evidence.md に書いたものだけ（ress 5.0.2 の固定、@types/node を Node 22 に合わせる、R14 の逃げ道）                                                                                                                                     | C    |
| R19  | `next build` が通る                                                       | モック API（GraphQL・REST）を相手に `next build` が成功する                                                                                                                                                                                                              | C    |
| R19a | Vercel のプレビューでも確かめる                                           | PR に付く Vercel のデプロイが成功する。状態をこの環境から読めないときは未観測として報告する                                                                                                                                                                              | C    |
| R20  | 全ページの表示（ページは `pages/` から数える: 下の 47 経路）              | AC-V、AC-H                                                                                                                                                                                                                                                               | B, C |
| R21  | お問い合わせフォームの送信                                                | AC-F                                                                                                                                                                                                                                                                     | B    |
| R22  | Basic 認証（`BASIC_AUTH=required`）の動き                                 | AC-A                                                                                                                                                                                                                                                                     | C    |
| R23  | `/guide` の rewrites と headers が効いている                              | AC-G                                                                                                                                                                                                                                                                     | C    |
| R24  | `npm audit` の critical・high が残っていない                              | `npm audit` の critical・high が 0                                                                                                                                                                                                                                       | C    |

### AC-V 全ページの表示

基準は変更前のツリー（Next.js 12）を同じモック API と同じ手順で動かしたもの。

- 対象の経路（47）: `pages/` のページ 25（`_app`・`_document`・`api` を除く）と 404 を、モックのデータで次のように開く
  - 静的: `/`、`/about`、`/contact`、`/contact/thanks`、`/election/locations`、`/privacy-policy`、`/sponsor`、`/villager`、`/wanted`、存在しない経路（Next.js 既定の 404）
  - 一覧 12 種（`/{news,event,restaurant,shop}`・`category/[id]`・`tag/[id]`）の 1 ページ目と 2 ページ目（クライアントで取得する経路）。空のカテゴリ（`/event/category/11`・`/restaurant/category/4`・`/shop/category/10`）
  - 詳細 4 種（`[id]`）のビルド時に作ったページと、ビルド時に無く fallback で描くページ（REST の一覧から最後の 1 件を外す）。`/news/9999`（存在しない id）
  - 一覧は `.thread/49/` の外、作業用の `pages.txt` にあり、根拠にそのまま載せる
- モード: `next build && next start`（本番と同じ）。開発ビルドの警告は R8 で別に見る
- 画面幅: 1500・1280・900・600・375px。プロジェクトは対象の画面幅を定めていない。区切りはすべて `max-width` で、`variables/screens.ts` と unflexible-ui の xs=481 / s=768 / m=1069 / l=1442、ヘッダーの 1192 がある。1500 は XL（既定）、1280 は L（ヘッダーは 1192 より広い側）、900 は M（ヘッダーは狭い側）、600 は S、375 は XS の帯に入る
- 期待: 各経路・各画面幅で、ページ全体のスクリーンショットが基準と同じ配置・余白・文字・画像になる。差はスライダーの位置・Wrap の左右の margin・ページが狭い幅で描かれた瞬間のように、記録した瞬間で変わる部分、ADR-004 のスライドの複製（トップのスライダーとヘッドラインの枚数と並び）、ADR-005 のフレームワーク・ライブラリが出す要素（Next.js の既定の 404 ページ、Next.js の `next-route-announcer`、swiper の前後の矢印）だけ
- 期待: 1280px と 375px で、全要素の算出スタイル（表示・位置・大きさ・余白・文字・色・枠・flex・grid・カーソルなど 60 項目）が基準と同じ。差は上と同じものだけ
- 期待: コンソールのエラーと警告は基準と同じものだけ
- ページ送り（2 ページ目へ）とヘッダーのメニュー開閉が基準と同じに動く

### AC-H 各ページの `<head>`

AC-V の各経路で、サーバーが返す HTML の `<title>`・`meta[name=description]`・`og:*`・`twitter:card`・`viewport`・favicon などの `<link>` が基準と同じ（ビルドごとに変わるファイル名は除く）

### AC-F お問い合わせフォーム

- 必須項目を空で送信すると、基準と同じバリデーションの表示が出て送信されない
- 正しく入力して送信すると、モック GraphQL に登録の mutation が届き、SMTP に 2 通（問い合わせ者宛て・通知先宛て）が届き、`/contact/thanks` に移る
- 登録が失敗したとき（GraphQL がエラーを返す）、基準と同じエラー表示になる
- 登録は成功し、メールの送信が失敗したとき（SMTP に届かない）、基準と同じエラー表示になる

### AC-A Basic 認証

`BASIC_AUTH=required` で起動したとき:

- 認証ヘッダーなし・誤った資格情報 → 401 と `WWW-Authenticate: Basic realm="Secure Area"`
- 正しい資格情報 → ページが 200 で返る
- ページ以外の経路（`/guide`、`/guide/jp`、`/_next/static/` のファイル、`/api/contact`、`public/` の画像）も、上の 3 通りで基準と同じ結果になる
- 形の崩れた `Authorization`（`Basic` だけ）では基準と同じ結果になる
- `BASIC_AUTH` を設定しないとき → 認証なしで 200

### AC-G ガイドマップ

- `/guide` → `public/guide/index.html` の内容が 200 で返る
- `/guide/jp`・`/guide/zh`・`/guide/en` → それぞれの `index.html` が 200 で返る
- `/guide`・`/guide/*` のレスポンスに `X-Robots-Tag: noindex, nofollow`。ガイドの外（`/`・`/about`）には付かない
- `/guide/sw.js` に `Service-Worker-Allowed: /guide` と `Cache-Control: no-cache`

ガイドのフォルダの `node tools/check_guide.mjs` はこのリポジトリに無いので、上の 4 点を curl で確かめる。

## 画面の文言

変更が画面に出す文言は無い。

## スコープ

- 含む: 依存の更新・削除、移行に要るコードと設定の変更、unflexible-ui の移植
- 含まない: 見た目や振る舞いの改善、`.env` の扱い、README の書き直し（README は create-next-app の雛形のまま）
- Vercel のプレビューは PR に付くデプロイの状態で確かめる。この環境からは本番 API に届かない
