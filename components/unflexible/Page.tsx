import Head from "next/head";
import type { ReactNode } from "react";
import styled from "styled-components";

type Props = {
  title: string;
  description: string;
  path: string;
  ogType?: string;
  ogImage?: string;
  header?: ReactNode;
  footer?: ReactNode;
  children?: ReactNode;
};

export const Page = ({
  title,
  description,
  path,
  ogType,
  ogImage,
  header,
  footer,
  children,
}: Props) => {
  return (
    <Component>
      <Head>
        <title>{title}</title>
        <meta name="description" content={description} />
        <meta
          property="og:url"
          content={`${process.env.NEXT_PUBLIC_SITEURL}/${path}`}
        />
        <meta property="og:title" content={title} />
        <meta property="og:type" content={ogType || "article"} />
        <meta property="og:description" content={description} />
        <meta
          property="og:image"
          content={ogImage || process.env.NEXT_PUBLIC_OG_IMAGE || ""}
        />
        <meta name="twitter:card" content="summary_large_image" />
        <meta
          property="og:site_name"
          content={process.env.NEXT_PUBLIC_SITENAME}
        />
        <meta property="og:locale" content="ja_JP" />
      </Head>
      <Layout>
        {header && <HeaderArea>{header}</HeaderArea>}
        <MainArea>{children}</MainArea>
        {footer && <FooterArea>{footer}</FooterArea>}
      </Layout>
    </Component>
  );
};

const Component = styled.div`
  position: relative;
  display: block;
  z-index: 2;
  width: 100%;
`;

const Layout = styled.div`
  position: relative;
  width: 100%;
`;

const HeaderArea = styled.div`
  position: relative;
  top: 0;
  left: 0;
  z-index: 2;
  width: 100%;
`;

const MainArea = styled.div`
  position: relative;
  z-index: 1;
  width: 100%;
`;

const FooterArea = styled.div`
  position: relative;
  z-index: 1;
  width: 100%;
`;
