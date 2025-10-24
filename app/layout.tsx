// app/layout.tsx
import type { Metadata } from "next";
import Link from "next/link";
import { Plus_Jakarta_Sans } from "next/font/google";
import TopNav from "@/components/ui/TopNav";
import { ToastProvider } from "@/components/ui/Toast"; // ⬅️ Sadece Provider

import "./globals.css";

export const metadata: Metadata = {
  title: "TersPazar",
  description:
    "İhtiyacını söyle, yüzlerce satıcıdan teklif topla. Hızlı, güvenli ve şeffaf.",
};

const font = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr">
      <body className={`${font.className} bg-[#FFF6F1] text-slate-800 antialiased`}>
        <ToastProvider> {/* ✅ uygulamayı sar */}
          <TopNav />
          <main className="min-h-[calc(100vh-56px)]">{children}</main>
          <footer className="mt-16 border-t border-black/5 py-8 text-center text-sm text-slate-500">
            © {new Date().getFullYear()}{" "}
            <Link href="/auth/login" className="font-medium text-slate-700">
              TersPazar
            </Link>
            . Tüm hakları saklıdır.
          </footer>

          {/* ⛔️ KALDIRILDI: <ToastViewport /> */}
        </ToastProvider>
      </body>
    </html>
  );
}
