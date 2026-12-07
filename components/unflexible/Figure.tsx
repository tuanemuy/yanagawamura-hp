import styled from "styled-components";
import { screens } from "variables";

type Props = {
  name?: string;
  src: string;
  width?: string;
  widthM?: string;
  widthS?: string;
  lazy?: boolean;
};

export const Figure = ({ name, src, width, widthM, widthS, lazy }: Props) => {
  return (
    <Component $width={width || "auto"} $widthM={widthM} $widthS={widthS}>
      <img
        src={src}
        srcSet={src}
        alt={name}
        loading={lazy ? "lazy" : "eager"}
      />
    </Component>
  );
};

const Component = styled.figure<{
  $width: string;
  $widthM?: string;
  $widthS?: string;
}>`
  position: relative;
  width: ${(props) => props.$width};
  height: auto;

  img {
    position: relative;
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: 50% 50%;
    vertical-align: middle;
  }

  @media only screen and (max-width: ${screens.m}px) {
    ${(props) => props.$widthM && `width: ${props.$widthM};`};
  }

  @media only screen and (max-width: ${screens.s}px) {
    ${(props) => props.$widthS && `width: ${props.$widthS};`};
  }
`;
