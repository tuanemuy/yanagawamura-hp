import type { ReactNode } from "react";
import styled from "styled-components";

type Props = {
  widthXL?: string;
  maxWidth?: string;
  height?: string;
  children?: ReactNode;
};

export const Block = ({ widthXL, maxWidth, height, children }: Props) => {
  return (
    <Component
      $widthXL={widthXL}
      $maxWidth={maxWidth}
      $height={height || "auto"}
    >
      <div>{children}</div>
    </Component>
  );
};

const Component = styled.div<{
  $widthXL?: string;
  $maxWidth?: string;
  $height: string;
}>`
  position: relative;
  ${(props) => props.$widthXL && `width: ${props.$widthXL};`};
  ${(props) => props.$maxWidth && `max-width: ${props.$maxWidth};`};
  flex-shrink: 0;
  flex-grow: 0;

  > div {
    position: relative;
    height: ${(props) => props.$height};
  }
`;
