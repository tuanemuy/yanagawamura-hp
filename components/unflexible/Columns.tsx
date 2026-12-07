import type { ReactNode } from "react";
import styled from "styled-components";
import { screens } from "variables";
import { type Breakpoint, type ColumnsConfig, useConfig } from "./config";

const defaultConfig: ColumnsConfig = {
  gap: {
    wide: "3rem",
    normal: "1.5rem",
    narrow: "1rem",
    thin: ".5rem",
    gapless: "0rem",
  },
  gapRate: {
    xl: 1,
    l: 1,
    m: 1,
    s: 1,
    xs: 1,
  },
};

type Props = {
  align?: string;
  justify?: string;
  gap?: string;
  repeat?: number;
  repeatXL?: number;
  repeatM?: number;
  repeatS?: number;
  children?: ReactNode;
};

export const Columns = ({
  align,
  justify,
  gap,
  repeat,
  repeatXL,
  repeatM,
  repeatS,
  children,
}: Props) => {
  const config = useConfig("columns", defaultConfig);
  return (
    <Component
      $align={align || "stretch"}
      $justify={justify || "normal"}
      $gap={gap || "gapless"}
      $repeat={repeat}
      $repeatXL={repeatXL}
      $repeatM={repeatM}
      $repeatS={repeatS}
      $config={config}
    >
      {children}
    </Component>
  );
};

type StyleProps = {
  $align: string;
  $justify: string;
  $gap: string;
  $repeat?: number;
  $repeatXL?: number;
  $repeatM?: number;
  $repeatS?: number;
  $config: ColumnsConfig;
};

const gap = (props: StyleProps, bp: Breakpoint) =>
  `calc(${props.$config.gap[props.$gap]} * ${props.$config.gapRate[bp]})`;

const repeatWidth = (
  props: StyleProps,
  repeat: number | undefined,
  bp: Breakpoint,
) =>
  repeat &&
  `
    > * {
      width: calc((100% - ${repeat - 1} * ${props.$config.gap[props.$gap]} * ${props.$config.gapRate[bp]}) / ${repeat});
    }
  `;

const Component = styled.div<StyleProps>`
  display: flex;
  flex-wrap: wrap;
  align-items: ${(props) => props.$align};
  justify-content: ${(props) => props.$justify};
  gap: ${(props) => gap(props, "xl")};

  ${(props) => repeatWidth(props, props.$repeat, "xl")}

  ${(props) => repeatWidth(props, props.$repeatXL, "xl")}

  @media only screen and (max-width: ${screens.l}px) {
    flex-wrap: wrap;
    gap: ${(props) => gap(props, "l")};
  }

  @media only screen and (max-width: ${screens.m}px) {
    flex-wrap: wrap;
    gap: ${(props) => gap(props, "m")};

    ${(props) => repeatWidth(props, props.$repeatM, "m")}
  }

  @media only screen and (max-width: ${screens.s}px) {
    flex-wrap: wrap;
    gap: ${(props) => gap(props, "s")};

    ${(props) => repeatWidth(props, props.$repeatS, "s")}
  }

  @media only screen and (max-width: ${screens.xs}px) {
    flex-wrap: wrap;
    gap: ${(props) => gap(props, "xs")};
  }
`;
