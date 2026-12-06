import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Lo-fi Focus — 沉浸式专注空间",
  description:
    "Lo-fi 音乐播放器 + 环境音混音器 + 番茄钟 + 待办事项，打造你的沉浸式学习/工作空间。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className="antialiased bg-gray-950 text-white overflow-hidden">
        {children}
      </body>
    </html>
  );
}
