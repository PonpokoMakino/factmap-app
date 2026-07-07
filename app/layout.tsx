import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ファクトマップ — 事実と評価を分けて見るニュース",
  description:
    "出来事を「事実」と「評価・論調」に分け、出典つきで中立に並べるニュースアプリ。見出しは評価語を除いた中立見出し。判断は読み手に（アプリは裁定しません）。",
  openGraph: {
    title: "ファクトマップ",
    description: "事実と評価を分けて見るニュース。全出典つき・アプリは裁定しない。",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#2a6f6b",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  );
}
