import type { Metadata, Viewport } from "next";
import "./globals.css";
import { ThemeProvider } from "@/context/ThemeContext";

export const metadata: Metadata = {
  title: "پلتفرم ارزیابی هوشمند منابع انسانی",
  description: "پلتفرم ابری ارزیابی هوشمند مصاحبه کارجو - آزمون IQ، EQ، DISC، MBTI",
  icons: {
    icon: "https://z-cdn.chatglm.cn/z-ai/static/logo.svg",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
  themeColor: "#2563EB",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fa" dir="rtl" suppressHydrationWarning>
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Vazirmatn:wght@300;400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
        <style
          dangerouslySetInnerHTML={{
            __html: `
              * {
                font-family: 'Vazirmatn', system-ui, -apple-system, sans-serif;
                -webkit-tap-highlight-color: transparent;
              }
              /* Safe area for mobile bottom bar */
              .safe-area-bottom {
                padding-bottom: env(safe-area-inset-bottom, 0px);
              }
              /* Prevent overscroll bounce on iOS */
              body {
                overscroll-behavior: none;
              }
            `,
          }}
        />
      </head>
      <body className="antialiased bg-background text-foreground">
        <ThemeProvider>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
