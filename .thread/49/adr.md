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
