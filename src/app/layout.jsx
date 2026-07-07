// app/layout.jsx  
import { Inter } from "next/font/google";
import "./globals.css";
import ThemeProvider from "@/components/shared/ThemeProvider";
// import Script from "next/script";
import '@toast-ui/editor/dist/toastui-editor.css';

const inter = Inter({ variable: "--font-sans", subsets: ["latin"], weight: ["400", "500", "600", "700"] });

export const metadata = {
  title: "Estind",
  description: "Real Estate | Architectures | Interior Designs",
  manifest: "/manifest.json",
};

export const viewport = {
  themeColor: "#ffffff"
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="manifest" href="/manifest.json" />
      </head>

      <body className={inter.className}>
        <ThemeProvider>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
