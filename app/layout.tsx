import "./globals.css";
import type { ReactNode } from "react";

export const metadata = {
  title: "Amazon Seller Board MVP",
  description: "Dashboard for Amazon sellers",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-950 text-slate-100">
        <div className="mx-auto max-w-6xl px-4 py-8">
          <header className="mb-8 flex items-center justify-between">
            <h1 className="text-2xl font-semibold tracking-tight">
              Amazon Seller Board
            </h1>
            <nav className="space-x-4 text-sm">
              <a href="/" className="text-slate-300 hover:text-white">
                Dashboard
              </a>
              <a href="/upload" className="text-slate-300 hover:text-white">
                Upload CSV
              </a>
            </nav>
          </header>
          {children}
        </div>
      </body>
    </html>
  );
}
