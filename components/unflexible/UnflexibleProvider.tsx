import type { ReactNode } from "react";
import { createGlobalStyle } from "styled-components";
import { screens } from "variables";
import { Config, color, font, type UnflexibleConfig } from "./config";

type Props = {
  config: UnflexibleConfig;
  children?: ReactNode;
};

export const UnflexibleProvider = ({ config, children }: Props) => {
  return (
    <Config.Provider value={config}>
      <GlobalStyle />
      {children}
    </Config.Provider>
  );
};

const GlobalStyle = createGlobalStyle`
html,
body {
  padding: 0;
  margin: 0;
  width: 100vw;
  overflow-x: hidden;
  color: ${color.black};
  font-size: 16px;
  font-family: ${font.sansSerif};
  line-height: 1.5;
}

@media only screen and (max-width: ${screens.s}px) {
  html, body {
    font-size: 14px;
  }
}
`;
