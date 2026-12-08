import { createContext, useContext } from "react";

export const color = {
  black: "#222222",
};

export const font = {
  sansSerif:
    '"Helvetica Neue", Arial, Meiryo, "Hiragino Kaku Gothic ProN", "Hiragino Sans", Meiryo, sans-serif',
};

export type Breakpoint = "xl" | "l" | "m" | "s" | "xs";

export type WrapConfig = Record<
  "widthXL" | "widthL" | "widthM" | "widthS" | "widthXS",
  string
>;

export type StackedConfig = {
  padding: Record<string, string>;
  paddingRate: Record<Breakpoint, number>;
};

export type ColumnsConfig = {
  gap: Record<string, string>;
  gapRate: Record<Breakpoint, number>;
};

export type TextLevel = "base" | "h1" | "h2" | "h3" | "h4" | "h5";

export type PlainTextConfig = {
  [L in TextLevel as `${L}Size`]: Record<Breakpoint, string>;
} & {
  [L in TextLevel as `${L}${
    | "Weight"
    | "Align"
    | "Color"
    | "Family"
    | "LineHeight"
    | "Margin"
    | "StrongRate"
    | "LetterSpacing"}`]: string;
};

// 各セクションは、指定した最上位のキーだけ既定値を置き換える（入れ子の値は丸ごと置き換わる）。
export type UnflexibleConfig = {
  wrap?: Partial<WrapConfig>;
  stacked?: Partial<StackedConfig>;
  columns?: Partial<ColumnsConfig>;
  plainText?: Partial<PlainTextConfig>;
};

export const Config = createContext<UnflexibleConfig>({});

export function useConfig<K extends keyof UnflexibleConfig>(
  key: K,
  defaults: Required<UnflexibleConfig>[K],
): Required<NonNullable<UnflexibleConfig[K]>> {
  const context = useContext(Config);
  return { ...defaults, ...context[key] } as Required<
    NonNullable<UnflexibleConfig[K]>
  >;
}
