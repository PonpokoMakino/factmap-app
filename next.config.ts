import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // topics/about/legal は当面 public/ の静的HTML（プロトタイプそのまま＝段階1の暫定）。
  // React移植が済んだらルートを置き換え、この rewrites を消す。
  async rewrites() {
    return [
      { source: "/topics", destination: "/topics.html" },
      { source: "/about", destination: "/about.html" },
      { source: "/legal", destination: "/legal.html" },
    ];
  },
};

export default nextConfig;
