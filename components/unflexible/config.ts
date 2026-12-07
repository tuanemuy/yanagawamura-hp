import { createContext, useContext } from "react";

export const screen = {
  l: 1442,
  m: 1069,
  s: 768,
  xs: 481,
};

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

// Each section replaces the top-level keys of the defaults it names.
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
