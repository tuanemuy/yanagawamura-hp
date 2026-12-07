/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  compiler: {
    styledComponents: true,
  },
  // 柳川町飲み歩きガイドマップ（public/guide/ の静的サイト）
  async rewrites() {
    return [
      { source: "/guide", destination: "/guide/index.html" },
      {
        source: "/guide/:lang(jp|zh|en)",
        destination: "/guide/:lang/index.html",
      },
    ];
  },
  async headers() {
    return [
      {
        // 店舗情報の確認が終わるまで検索に載せない
        source: "/guide/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      {
        source: "/guide/sw.js",
        headers: [
          { key: "Service-Worker-Allowed", value: "/guide" },
          { key: "Cache-Control", value: "no-cache" },
        ],
      },
    ];
  },
};

module.exports = nextConfig;
