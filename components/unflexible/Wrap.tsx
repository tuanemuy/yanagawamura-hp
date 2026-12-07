import type { ReactNode } from "react";
import styled from "styled-components";
import { screens } from "variables";
import { useConfig, type WrapConfig } from "./config";

const defaultConfig: WrapConfig = {
  widthXL: "1240px",
  widthL: "1030px",
  widthM: "760px",
  widthS: "470px",
  widthXS: "94%",
};

type Props = {
  children?: ReactNode;
};

export const Wrap = ({ children }: Props) => {
  const config = useConfig("wrap", defaultConfig);
  return <Component $config={config}>{children}</Component>;
};

const Component = styled.div<{ $config: WrapConfig }>`
  position: relative;
  margin: 0 auto;
  width: ${(props) => props.$config.widthXL};

  @media only screen and (max-width: ${screens.l}px) {
    width: ${(props) => props.$config.widthL};
  }

  @media only screen and (max-width: ${screens.m}px) {
    width: ${(props) => props.$config.widthM};
  }

  @media only screen and (max-width: ${screens.s}px) {
    width: ${(props) => props.$config.widthS};
  }

  @media only screen and (max-width: ${screens.xs}px) {
    width: ${(props) => props.$config.widthXS};
  }
`;
