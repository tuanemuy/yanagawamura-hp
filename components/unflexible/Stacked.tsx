import type { ReactNode } from "react";
import styled from "styled-components";
import { screens } from "variables";
import { type Breakpoint, type StackedConfig, useConfig } from "./config";
import { Wrap } from "./Wrap";

const defaultConfig: StackedConfig = {
  padding: {
    wide: "180px",
    normal: "120px",
    narrow: "60px",
    thin: "30px",
  },
  paddingRate: {
    xl: 1,
    l: 1,
    m: 0.5,
    s: 0.5,
    xs: 0.5,
  },
};

type Props = {
  paddingSize?: string;
  paddingPos?: "both" | "top" | "bottom" | "none";
  color?: string;
  zIndex?: number;
  imageSrc?: string;
  imageSize?: string;
  imagePos?: string;
  wrap?: boolean;
  children?: ReactNode;
};

export const Stacked = ({
  paddingSize,
  paddingPos,
  color,
  zIndex,
  imageSrc,
  imageSize,
  imagePos,
  wrap,
  children,
}: Props) => {
  const config = useConfig("stacked", defaultConfig);
  return (
    <Component
      $paddingPos={paddingPos || "both"}
      $paddingSize={paddingSize || "normal"}
      $color={color || "transparent"}
      $zIndex={zIndex || 1}
      $imageSize={imageSize || "cover"}
      $imagePos={imagePos || "50% 50%"}
      $config={config}
    >
      {imageSrc && (
        <img className="stacked--background" src={imageSrc} alt="背景" />
      )}
      {wrap ? <Wrap>{children}</Wrap> : <NoWrap>{children}</NoWrap>}
    </Component>
  );
};

type StyleProps = {
  $paddingPos: string;
  $paddingSize: string;
  $color: string;
  $zIndex: number;
  $imageSize: string;
  $imagePos: string;
  $config: StackedConfig;
};

const padding = (bp: Breakpoint) => (props: StyleProps) =>
  `calc(${props.$config.padding[props.$paddingSize] || 0} * ${props.$config.paddingRate[bp]})`;

const paddingOverride = (props: StyleProps) => {
  switch (props.$paddingPos) {
    case "top":
      return "padding-bottom: 0 !important;";
    case "bottom":
      return "padding-top: 0 !important;";
    case "none":
      return "padding: 0 !important;";
    default:
      return "";
  }
};

const Component = styled.div<StyleProps>`
  position: relative;
  z-index: ${(props) => props.$zIndex};

  display: flex;
  flex-wrap: nowrap;
  align-items: center;
  width: 100%;
  height: auto;

  padding: ${padding("xl")}
    0;

  ${paddingOverride}

  background-color: ${(props) => props.$color};

  > * {
    display: block;
    z-index: 2;
  }

  > .stacked--background {
    position: absolute;
    z-index: 1;
    top: 0;
    left: 0;
    display: block;
    width: 100%;
    height: 100%;
    object-fit: ${(props) => props.$imageSize};
    object-position: ${(props) => props.$imagePos};
  }

  @media only screen and (max-width: ${screens.l}px) {
    padding: ${padding("l")}
      0;
  }

  @media only screen and (max-width: ${screens.m}px) {
    padding: ${padding("m")}
      0;
  }

  @media only screen and (max-width: ${screens.s}px) {
    padding: ${padding("s")}
      0;
  }

  @media only screen and (max-width: ${screens.xs}px) {
    padding: ${padding("xs")}
      0;
  }
`;

const NoWrap = styled.div`
  width: 100%;
`;
