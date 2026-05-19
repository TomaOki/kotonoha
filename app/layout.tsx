import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ことのは — その日のあなたに、ちょうどいい学び。",
  description: "社会人向け5分学習アプリ",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          href="https://fonts.googleapis.com/css2?family=Shippori+Mincho:wght@400;500;600&family=Noto+Sans+JP:wght@300;400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "100dvh", background: "var(--cream)" }}>
        {children}
      </body>
    </html>
  );
}
