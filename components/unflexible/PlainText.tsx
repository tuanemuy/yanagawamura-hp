import type { ReactNode } from "react";
import styled from "styled-components";
import { screens } from "variables";
import {
  type Breakpoint,
  color,
  font,
  type PlainTextConfig,
  type TextLevel,
  useConfig,
} from "./config";

const levels: TextLevel[] = ["base", "h1", "h2", "h3", "h4", "h5"];
const headings = levels.filter((l) => l !== "base");

const size = (xl: string, s: string) => ({ xl, l: xl, m: xl, s, xs: s });

const defaultConfig: PlainTextConfig = {
  baseSize: size("1rem", "1rem"),
  h1Size: size("2.25rem", "1.75rem"),
  h2Size: size("2rem", "1.5rem"),
  h3Size: size("1.5rem", "1.25rem"),
  h4Size: size("1.25rem", "1.1rem"),
  h5Size: size("1rem", "1rem"),
  baseWeight: "400",
  h1Weight: "700",
  h2Weight: "700",
  h3Weight: "700",
  h4Weight: "700",
  h5Weight: "700",
  baseAlign: "left",
  h1Align: "left",
  h2Align: "left",
  h3Align: "left",
  h4Align: "left",
  h5Align: "left",
  baseColor: color.black,
  h1Color: color.black,
  h2Color: color.black,
  h3Color: color.black,
  h4Color: color.black,
  h5Color: color.black,
  baseFamily: font.sansSerif,
  h1Family: font.sansSerif,
  h2Family: font.sansSerif,
  h3Family: font.sansSerif,
  h4Family: font.sansSerif,
  h5Family: font.sansSerif,
  baseLineHeight: "1.5",
  h1LineHeight: "1.5",
  h2LineHeight: "1.5",
  h3LineHeight: "1.5",
  h4LineHeight: "1.5",
  h5LineHeight: "1.5",
  baseMargin: "1rem 0 1rem 0",
  h1Margin: "2rem 0 1rem 0",
  h2Margin: "2rem 0 1rem 0",
  h3Margin: "2rem 0 1rem 0",
  h4Margin: "2rem 0 1rem 0",
  h5Margin: "2rem 0 1rem 0",
  baseStrongRate: "1.25",
  h1StrongRate: "1.25",
  h2StrongRate: "1.25",
  h3StrongRate: "1.25",
  h4StrongRate: "1.25",
  h5StrongRate: "1.25",
  baseLetterSpacing: "0",
  h1LetterSpacing: "0",
  h2LetterSpacing: "0",
  h3LetterSpacing: "0",
  h4LetterSpacing: "0",
  h5LetterSpacing: "0",
};

const breakpoints = ["XL", "L", "M", "S", "XS"] as const;
type SizeKey = `${TextLevel}Size${(typeof breakpoints)[number]}`;
type StyleKey = `${TextLevel}${
  | "Weight"
  | "Align"
  | "Color"
  | "Family"
  | "LineHeight"
  | "LetterSpacing"}`;

type Props = Partial<Record<SizeKey | StyleKey, string>> & {
  text?: string;
  children?: ReactNode;
};

type Resolved = {
  margin: string;
  color: string;
  align: string;
  family: string;
  weight: string;
  lineHeight: string;
  letterSpacing: string;
  strongRate: string;
  size: Record<Breakpoint, string>;
};

// 画面幅ごとの文字の大きさは、指定がなければより広い画面幅の指定を広いほうへ順にさかのぼり、どれも無ければ設定の値を使う。
function resolve(
  level: TextLevel,
  props: Props,
  config: PlainTextConfig,
): Resolved {
  const configSize = config[`${level}Size`];
  const xl = props[`${level}SizeXL`] || configSize.xl;
  const l = props[`${level}SizeL`] || props[`${level}SizeXL`] || configSize.l;
  const m =
    props[`${level}SizeM`] ||
    props[`${level}SizeL`] ||
    props[`${level}SizeXL`] ||
    configSize.m;
  const s =
    props[`${level}SizeS`] ||
    props[`${level}SizeM`] ||
    props[`${level}SizeL`] ||
    props[`${level}SizeXL`] ||
    configSize.s;
  const xs =
    props[`${level}SizeXS`] ||
    props[`${level}SizeS`] ||
    props[`${level}SizeM`] ||
    props[`${level}SizeL`] ||
    props[`${level}SizeXL`] ||
    configSize.xs;

  return {
    margin: config[`${level}Margin`],
    color: props[`${level}Color`] || config[`${level}Color`],
    align: props[`${level}Align`] || config[`${level}Align`],
    family: props[`${level}Family`] || config[`${level}Family`],
    weight: props[`${level}Weight`] || config[`${level}Weight`],
    lineHeight: props[`${level}LineHeight`] || config[`${level}LineHeight`],
    letterSpacing:
      props[`${level}LetterSpacing`] || config[`${level}LetterSpacing`],
    strongRate: config[`${level}StrongRate`],
    size: { xl, l, m, s, xs },
  };
}

export const PlainText = ({ text, children, ...props }: Props) => {
  const config = useConfig("plainText", defaultConfig);
  const resolved = Object.fromEntries(
    levels.map((level) => [level, resolve(level, props, config)]),
  ) as Record<TextLevel, Resolved>;

  return (
    <Component $t={resolved}>
      {text ? <div dangerouslySetInnerHTML={{ __html: text }} /> : children}
    </Component>
  );
};

type StyleProps = { $t: Record<TextLevel, Resolved> };

const textStyle = (r: Resolved) => `
    margin: ${r.margin};
    font-size: ${r.size.xl};
    color: ${r.color};
    text-align: ${r.align};
    font-family: ${r.family};
    font-weight: ${r.weight};
    line-height: ${r.lineHeight};
    letter-spacing: ${r.letterSpacing};
`;

const headingStyles = ({ $t }: StyleProps) =>
  headings
    .map(
      (h) => `
  ${h} {
${textStyle($t[h])}
    strong {
      font-size: ${$t[h].strongRate};
    }
  }
`,
    )
    .join("");

const sizesAt =
  (bp: Breakpoint) =>
  ({ $t }: StyleProps) =>
    `
    * {
      font-size: ${$t.base.size[bp]};
    }
${headings
  .map(
    (h) => `
    ${h} {
      font-size: ${$t[h].size[bp]};
    }
`,
  )
  .join("")}`;

const Component = styled.div<StyleProps>`
  width: 100%;

  * {
${(props) => textStyle(props.$t.base)}
  }

  li {
    margin: 0;
  }

  strong {
    font-size: ${(props) => props.$t.base.strongRate};
  }

${headingStyles}

  ul,
  ol {
    padding-left: 1.5rem;
  }

  figure,
  img {
    max-width: 100%;
  }

  > *:first-child {
    margin-top: 0;
  }

  > *:last-child {
    margin-bottom: 0;
  }

  @media only screen and (max-width: ${screens.l}px) {
${sizesAt("l")}
  }

  @media only screen and (max-width: ${screens.m}px) {
${sizesAt("m")}
  }

  @media only screen and (max-width: ${screens.s}px) {
${sizesAt("s")}
  }

  @media only screen and (max-width: ${screens.xs}px) {
${sizesAt("xs")}
  }
`;
