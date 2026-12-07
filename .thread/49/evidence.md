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
