import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Chart Vision Zero",
  description: "Client-side stock chart pattern analyzer (educational only).",
  icons: [{ rel: "icon", url: "/favicon.ico" }]
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta httpEquiv="Content-Security-Policy" content="default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; script-src 'self' 'wasm-unsafe-eval'; worker-src 'self' blob:; connect-src 'self' data: blob:; font-src 'self' data:; object-src 'none'"/>
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
      </head>
      <body className="min-h-screen antialiased">
        <div className="mx-auto max-w-6xl p-4">
          <header className="flex items-center justify-between py-4">
            <a href="/" className="text-xl font-semibold">Chart Vision Zero</a>
            <nav className="space-x-4 text-sm">
              <a href="/analyze/" className="hover:underline">Analyze</a>
              <a href="/results/" className="hover:underline">Results</a>
              <a href="/reports/" className="hover:underline">Reports</a>
              <a href="/about/" className="hover:underline">About</a>
              <a href="/privacy/" className="hover:underline">Privacy</a>
            </nav>
          </header>
          <main>{children}</main>
          <footer className="py-10 text-xs text-gray-400">
            <p>Educational only. Not financial advice. No data is stored server-side.</p>
          </footer>
        </div>
      </body>
    </html>
  );
}