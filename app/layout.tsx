import type { Metadata } from "next";
import { Manrope, Source_Code_Pro } from "next/font/google";

import "./globals.css";

// Google Font
const manrope = Manrope({
  subsets: ["latin"],
  display: "swap", // This is the default, but good to be explicit
  variable: "--font-manrope", // This creates a CSS variable for us
});

const sourceCodePro = Source_Code_Pro({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-source-code-pro", // CSS variable for the mono font
});

export const metadata: Metadata = {
  title: "Veo 3 Studio",
  description: "A quickstart for the Gemini API with Veo 3",
  icons: {
    icon: "/imgs/gemini_icon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${manrope.variable} ${sourceCodePro.variable} antialiased`}>
        <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/30 to-indigo-50 relative overflow-hidden">
          {/* Background Pattern */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(99,102,241,0.03),transparent_50%)]"></div>
          <div className="absolute inset-0 bg-[conic-gradient(from_0deg_at_50%_50%,transparent_0deg,rgba(139,92,246,0.02)_120deg,transparent_240deg)]"></div>
          
          {/* Subtle Light Orbs */}
          <div className="absolute top-20 left-20 w-96 h-96 bg-gradient-to-r from-blue-100/40 to-purple-100/40 rounded-full blur-3xl"></div>
          <div className="absolute bottom-20 right-20 w-96 h-96 bg-gradient-to-r from-indigo-100/40 to-blue-100/40 rounded-full blur-3xl"></div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-r from-purple-50/60 to-blue-50/60 rounded-full blur-3xl"></div>
          
          {/* Grid Pattern */}
          <div className="absolute inset-0 bg-[linear-gradient(rgba(99,102,241,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(99,102,241,0.03)_1px,transparent_1px)] bg-[size:100px_100px]"></div>
          
          {/* Header */}
          <header className="relative z-10">
            <div className="container mx-auto px-4 pt-6">
              <div className="flex items-center justify-between rounded-2xl border border-white/60 bg-white/80 backdrop-blur-xl shadow-xl px-6 py-4 group hover:shadow-2xl transition-all duration-300">
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-blue-500 via-purple-500 to-indigo-600 shadow-lg flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                      <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
                      </svg>
                    </div>
                    <div className="absolute -top-0.5 -right-0.5 w-3 h-3 bg-gradient-to-r from-emerald-400 to-cyan-400 rounded-full animate-pulse"></div>
                  </div>
                  <div className="flex flex-col">
                    <h1 className="text-xl font-bold text-gray-900 tracking-tight">
                      Lamp Edit
                    </h1>
                    <p className="text-xs text-gray-500 font-medium tracking-wide">
                      AI Image Studio
                    </p>
                  </div>
                </div>
                <div className="text-sm font-medium">
                  <div className="flex items-center gap-2">
                    <div className="relative">
                      <span className="bg-gradient-to-r from-emerald-500 via-blue-500 to-purple-500 bg-clip-text text-transparent font-semibold tracking-wide">
                        api costs covered by
                      </span>
                      <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/20 via-blue-500/20 to-purple-500/20 blur-sm -z-10 rounded"></div>
                    </div>
                    <a
                      href="https://x.com/lamps_apple"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-gray-800 hover:text-blue-600 transition-all duration-200 group/link hover:scale-105"
                      title="@lamps_apple on X"
                    >
                      <span className="font-bold bg-gradient-to-r from-gray-700 to-gray-900 bg-clip-text text-transparent">@lamps_apple</span>
                      <span className="text-xs text-gray-400 font-medium">on</span>
                      <div className="flex items-center justify-center w-5 h-5 rounded bg-gradient-to-r from-gray-800 to-black text-white text-xs group-hover/link:scale-110 group-hover/link:rotate-12 transition-all duration-200 shadow-lg">
                        𝕏
                      </div>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </header>

          <main className="relative z-10">{children}</main>
        </div>
      </body>
    </html>
  );
}
