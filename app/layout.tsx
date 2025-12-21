import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "./providers"; // <--- FIXED: Added the dot (.)

export const metadata: Metadata = {
  title: "RadMax Workstation",
  description: "AI-Powered Medical Reporting",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="bg-[#0f1115] text-slate-200 antialiased">
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}