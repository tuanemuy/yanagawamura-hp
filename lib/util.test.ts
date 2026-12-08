import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { renderLoopBullets, repeatForLoop } from "./util.ts";

describe("repeatForLoop", () => {
  it("minCount に届くまで要素を丸ごと繰り返す", () => {
    const result = repeatForLoop(["a", "b", "c"], 4);
    assert.deepEqual(
      result.map(({ item, index }) => [item, index]),
      [
        ["a", 0],
        ["b", 1],
        ["c", 2],
        ["a", 0],
        ["b", 1],
        ["c", 2],
      ],
    );
  });

  it("key は複製をまたいで重ならない", () => {
    const keys = repeatForLoop(["a", "b", "c"], 4).map(({ key }) => key);
    assert.equal(new Set(keys).size, keys.length);
  });

  it("minCount 以上あれば繰り返さない", () => {
    assert.equal(repeatForLoop(["a", "b", "c", "d", "e"], 4).length, 5);
  });

  it("空の配列は空のまま", () => {
    assert.deepEqual(repeatForLoop([], 4), []);
  });
});

describe("renderLoopBullets", () => {
  const active = (html: string) =>
    [...html.matchAll(/<span class="([^"]*)">/g)].map(([, c]) =>
      c.includes("swiper-pagination-bullet-active"),
    );

  it("元の件数の点を描く", () => {
    assert.equal(active(renderLoopBullets(3)(null, 1)).length, 3);
  });

  it("複製のスライドでは、元のスライドの点を現在の点にする", () => {
    assert.deepEqual(active(renderLoopBullets(3)(null, 1)), [
      true,
      false,
      false,
    ]);
    assert.deepEqual(active(renderLoopBullets(3)(null, 5)), [
      false,
      true,
      false,
    ]);
    assert.deepEqual(active(renderLoopBullets(3)(null, 6)), [
      false,
      false,
      true,
    ]);
  });
});
