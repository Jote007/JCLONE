import type { Metadata } from "next";
import { Geist } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "EV Kenya — Drive Electric. Drive Kenya.",
  description:
    "Browse and reserve premium electric vehicles in Kenya. Secure escrow down payments via Pesapal. Kenya-wide delivery.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geistSans.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-gray-50 text-gray-900">
        {/* Header */}
        <header className="bg-gray-900 text-white shadow-lg sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <Link
                href="/"
                className="flex items-center gap-2 font-bold text-xl text-white hover:text-green-400 transition-colors"
              >
                <span className="text-green-500 text-2xl">⚡</span>
                <span>EV Kenya</span>
              </Link>
              <nav className="flex items-center gap-6">
                <Link
                  href="/vehicles"
                  className="text-gray-300 hover:text-green-400 font-medium transition-colors text-sm sm:text-base"
                >
                  Browse
                </Link>
                <Link
                  href="/calculator"
                  className="text-gray-300 hover:text-green-400 font-medium transition-colors text-sm sm:text-base"
                >
                  Landed Cost
                </Link>
                <Link
                  href="/about"
                  className="text-gray-300 hover:text-green-400 font-medium transition-colors text-sm sm:text-base"
                >
                  About
                </Link>
                <Link
                  href="/vehicles"
                  className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-medium transition-colors text-sm"
                >
                  Reserve Now
                </Link>
              </nav>
            </div>
          </div>
        </header>

        {/* Main content */}
        <main className="flex-1">{children}</main>

        {/* Footer */}
        <footer className="bg-gray-900 text-gray-400 mt-auto">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-green-500 text-xl">⚡</span>
                  <span className="text-white font-bold text-lg">EV Kenya</span>
                </div>
                <p className="text-sm leading-relaxed">
                  Accelerating Kenya&apos;s transition to clean electric
                  mobility — one vehicle at a time.
                </p>
              </div>
              <div>
                <h4 className="text-white font-semibold mb-3">Quick Links</h4>
                <ul className="space-y-2 text-sm">
                  <li>
                    <Link
                      href="/vehicles"
                      className="hover:text-green-400 transition-colors"
                    >
                      Browse Vehicles
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/calculator"
                      className="hover:text-green-400 transition-colors"
                    >
                      Landed Cost Calculator
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/about"
                      className="hover:text-green-400 transition-colors"
                    >
                      About Us
                    </Link>
                  </li>
                </ul>
              </div>
              <div>
                <h4 className="text-white font-semibold mb-3">Contact</h4>
                <ul className="space-y-2 text-sm">
                  <li>Nairobi, Kenya</li>
                  <li>info@evkenya.co.ke</li>
                  <li>+254 700 000 000</li>
                </ul>
              </div>
            </div>
            <div className="border-t border-gray-800 mt-8 pt-6 text-center text-sm">
              <p>
                &copy; 2025 EV Kenya. All rights reserved. Nairobi, Kenya.
              </p>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
