export function url(path: string): string {
  return `${process.env.NEXT_PUBLIC_BASE_PATH}/${path}`;
}

export function nl2br(str: string) {
  return str.replace(/\r\n/g, "<br />").replace(/(\n|\r)/g, "<br />");
}

export function extractDescription(raw: string) {
  return raw
    .replace(/<("[^"]*"|'[^']*'|[^'">])*>/g, "")
    .replace(/\r?\n/g, "")
    .slice(0, 100);
}

/**
 * Swiper の loop は、表示に要る枚数よりスライドが少ないと片側が空く。
 * 足りないときは要素を繰り返して minCount 枚以上にする。
 * index は元の配列での位置。
 */
export function repeatForLoop<T>(
  items: T[],
  minCount: number,
): { item: T; index: number; key: string }[] {
  if (items.length === 0) return [];
  const copies = Math.max(1, Math.ceil(minCount / items.length));
  return Array.from({ length: copies }, (_, copy) =>
    items.map((item, index) => ({ item, index, key: `${index}-${copy}` })),
  ).flat();
}

/**
 * repeatForLoop で増やしたスライドでも、ページネーションの点を元の枚数で描く。
 * Swiper の pagination の type: "custom" の renderCustom に渡す。
 */
export function renderLoopBullets(count: number) {
  return (_swiper: unknown, current: number) => {
    const active = (current - 1) % count;
    return Array.from(
      { length: count },
      (_, i) =>
        `<span class="swiper-pagination-bullet${i === active ? " swiper-pagination-bullet-active" : ""}"></span>`,
    ).join("");
  };
}
