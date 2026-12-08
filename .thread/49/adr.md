# Issue #49 設計判断

## ADR-001: unflexible-ui を components/unflexible/ に移植する

### Context

unflexible-ui-core 0.2.1・unflexible-ui-next-page 0.1.0 は peerDependencies が next ^12・styled-components ^5 で、2022-06 から更新がない。32 ファイルが import している。型定義（`build/index.d.ts`）は `components/...` という非相対パスで再エクスポートしており、このリポジトリの `baseUrl: "."` では解決されず、import した値はすべて `any` だった。そのため呼び出し側は、ライブラリが受け取らない `isSection` を 118 か所で渡していた。

### Decision

ユーザーの答え（plan.md）に沿って、使っている 7 つ（Page・Stacked・Columns・Block・PlainText・Figure・UnflexibleProvider）と、Stacked が内部で使う Wrap を `components/unflexible/` に TypeScript で移す。

- 出す CSS は元の build（`build/index.es.js`）と同じにする。違いは、元が無効な宣言として捨てられていた Figure の `font-family: object-fit: ...` を書かないことだけ
- スタイル用の props は `$` 付き（transient props）にする。styled-components 6 は未知の props を DOM に流すため。元（styled-components 5）は `color`・`height` のような HTML 属性名の props を DOM に出していた
- どの呼び出しも渡していない props（GridRow・Stacked の `height`・`gradient`・`imageSrcSet`、Block の `widthL` など）は移さない。どの版でも無視されていた `isSection` は呼び出し側から消す
- `UnflexibleProvider` の設定の上書き（キーごとの浅いマージ）は元と同じ。`_app` の `stacked.gap` は Stacked が読まない値だったので消す
- 元の MIT ライセンスの全文を `components/unflexible/LICENSE` に置く
- 置き場所は `components/` の既存の分類（layout・container など）に混ぜず、出どころをまとめて 1 つのフォルダに置く。元の API のまま呼び出し側の import 先だけを変えるため

### Consequences

- 32 ファイルの import が `components/unflexible` に変わる。見た目は AC-V で基準と比べる
- 型が付くので、呼び出し側が受け取らない props を渡すとビルドで落ちる

## ADR-002: ress を依存にして `_app` の先頭で読み込む

### Context

unflexible-ui-core は ress 5.0.2（CSS リセット）を style-inject で同梱していた。style-inject は `document` があるときだけ動くので、変更前は SSR の HTML に ress が無く、ハイドレーションの後で `<head>` の末尾に足されていた。そのため同じ詳細度の規則では ress が他の CSS より後ろに来て勝つ。

### Decision

ress 5.0.2 を固定の版で依存にし、`pages/_app.tsx` のグローバル CSS の先頭で import する。SSR の HTML にも入る。

ブラウザでだけ後から足す作りを再現すると、SSR とハイドレーション後で見た目が変わる元のちらつきも残る。先頭に置いても、ress と同じ詳細度でぶつかる規則が他の CSS に無ければ、ハイドレーション後の見た目は変わらない。これは AC-V の算出スタイルの比較（1280px・375px の全要素）で確かめる。

### Consequences

- ress は 6.0.0 が出ているが、規則が変わるので 5.0.2 に留める（`npm outdated` に残る）
- JS を読み込む前の表示にもリセットが当たる

## ADR-003: 生成コードの取得を fetch にし、スキーマの型を別ファイルに出す

### Context

@graphql-codegen/typescript-react-query 8 の `fetcher: "graphql-request"` は `graphql-request/dist/types.dom` を import するコードを出す。このファイルは graphql-request 6 以降に無いので、graphql-request を 4 系に留めないとビルドが通らない。

@graphql-codegen/typescript-operations 7 は、操作が使う入力型と enum を自分で出す。これまでと同じく typescript と同じファイルに出すと、`Order_By` などが二重に定義されて型検査が落ちる。

### Decision

- `fetcher` を `{ endpoint: "process.env.NEXT_PUBLIC_GRAPHQL_ENDPOINT", fetchParams: { headers: { "Content-Type": "application/json" } } }` にする。生成コードは `fetch` で POST し、`errors` があれば最初の message で例外を投げる。graphql-request 4 も同じ形（`Content-Type: application/json` の POST、`errors` で例外）で送っていた。graphql-request と、それが使っていた `lib/graphql/index.ts` の `graphQLClient` を消す
- typescript の出力を `lib/graphql/generated/schema.ts` に分け、typescript-operations は `importSchemaTypesFrom` でそれを参照する。`lib/graphql/index.ts` が両方を再エクスポートするので、呼び出し側の import 先は変わらない
- `defaultScalarType: "any"` で、`bigint`・`numeric`・`timestamptz` の型をこれまでと同じ `any` にする
- `reactQueryVersion: 5`

### Consequences

- フックと fetcher の第 1 引数（クライアント）が無くなるので、5 つの repository から `graphQLClient` を消す
- `getKey` の形（`["GetPosts", variables]`）は変わらない。SSG で dehydrate したキーとデータは、47 経路とも基準と同じ（evidence.md の段階 8）

## ADR-004: swiper の loop で、足りないスライドを複製で埋める

### Context

swiper 8 の loop はスライドの複製を前後に足していた。swiper 9 以降の loop は複製を作らず、スライドの順番を入れ替えて輪にする。表示に要る枚数（`slidesPerView` と前後に置く枚数の和）よりスライドが少ないと、片側が空く。トップのメインビジュアル（最大 5 件）は 3 件のとき、1280px で中央の 1 枚の左か右のどちらかが常に空いた。swiper はこのとき「スライドを足すか複製せよ」と警告する。

### Decision

- `lib/util.ts` の `repeatForLoop(items, minCount)` で要素を繰り返し、メインビジュアルは 4 枚以上、ニュースのヘッドライン（最大 10 件）は 20 枚以上にしてから描く。メインビジュアルの 4 は、1 枚の幅が画面幅の半分を超える（`slidesPerView` が 2、前後に 1 枚ずつ）ことから決めた。ヘッドラインの 20 は、1 枚が 300px 程度まで短くなっても 2560px の画面を埋める枚数
- メインビジュアルのページネーションは `type: "custom"` で元の件数の点を描く（`renderLoopBullets`）。複製した分の点は出さず、複製のスライドでは元のスライドの点を現在の点にする。swiper 8 の点もクリックできなかったので、クリックは付けない
- 点の位置は `--swiper-pagination-bottom: 10px` で swiper 8 と同じにする。前後の矢印は swiper 11 でフォントの記号から SVG に変わったので、形と位置（2px ほど）は swiper の既定に従う

### Consequences

- 複製したスライドは DOM に残る（swiper 8 も複製を DOM に置いていた）
- 1 件・2 件・4 件・5 件のメインビジュアルと、10 件未満のニュースは、モックが返す件数（3 件・10 件）と違うので画面では確かめていない

## ADR-005: Next.js と swiper が出す要素は、新しい版の既定の見た目に従う

### Context

AC-V はスクリーンショットと算出スタイルが変更前と同じことを求める。比べると、このリポジトリのコードが出していない要素に 3 つ差が出た。

- 存在しない経路で出る Next.js の既定の 404 ページ: 文言は同じで、書体と行の高さが Next.js 15 の既定に変わった。このリポジトリは `pages/404.tsx` を持たない
- Next.js がページ遷移を読み上げるための `next-route-announcer` の `<p>`: 画面に見えない要素で、Next.js 15 で位置（`top`・`bottom`）が変わった。47 経路すべてで差が出る
- トップのスライダーの前後の矢印: swiper 11 でフォントの記号から SVG に変わり、形と位置が 2px ほど違う。このリポジトリは矢印の見た目を指定していない

### Decision

どれも新しい版の既定に従う。変更前の見た目に合わせるには、404 ページを自前で持つか、swiper の矢印を上書きする必要があり、依存を上げる変更の範囲を超える。AC-V の期待はこの 3 つを差として認める。

### Consequences

- 404 ページの書体と、スライダーの矢印の形・位置が変更前と違う。`next-route-announcer` は見えないので、見た目は変わらない
- 変更前の見た目に戻すときは、`pages/404.tsx` か、`.swiper-button-prev`・`.swiper-button-next` のスタイルを足す

## ADR-006: `next dev` に AGENTS.md と更新の指示を書かせない

### Context

Next.js 16 の `next dev` は、既定でリポジトリの直下に `AGENTS.md` を作り、AI エージェント向けの指示と更新の指示を書き込む（`agentRules`、`experimental.agentUpgrade`）。変更前の Next.js 12 の `next dev` は作業ツリーを変えなかった。このリポジトリは `AGENTS.md` を持たず、`.gitignore` にも無いので、`next dev` を動かすたびに未追跡のファイルが出る。

### Decision

`next.config.js` で `agentRules: false` と `experimental.agentUpgrade: false` にする。`next dev` は作業ツリーを変えない。

### Consequences

- `next dev` と `next build` は `AGENTS.md` を作らず、更新の案内も出さない
- `next dev` と `next build` のログの Experiments の一覧に `⨯ agentUpgrade` が出る
- エージェント向けの指示を使うときは、この 2 つを外して `AGENTS.md` をコミットする
