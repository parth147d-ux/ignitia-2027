import type { Metadata } from "next";
import "./globals.css";
import { IgnitiaProvider } from "@/components/IgnitiaProvider";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { InteractiveBackdrop } from "@/components/InteractiveBackdrop";
import { IntroSplash } from "@/components/IntroSplash";

export const metadata: Metadata = {
  title: "IGNITIA 2027 | PSIT Kanpur Annual Techno-Cultural Fest",
  description:
    "Official IGNITIA 2027 portal for PSIT Kanpur — Navrang, Disha, Prayas, Swar & Sangeet, and CS, AI, AIML, DS & BBA departmental programs.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#060a14] text-slate-100 antialiased selection:bg-amber-500/30 selection:text-amber-200">
        <IntroSplash />
        <InteractiveBackdrop />
        <IgnitiaProvider>
          <div className="relative z-10 flex min-h-screen flex-col">
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
          </div>
        </IgnitiaProvider>
      </body>
    </html>
  );
}
