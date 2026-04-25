import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "KiranaMitra AI — Smart Shopkeeper Loans by Poonawalla Fincorp",
  description:
    "Get instant loan decisions for your kirana store using AI-powered video onboarding, inventory analysis, and geo intelligence. Up to ₹10 Lakh at 18% p.a.",
  keywords: "kirana loan, shopkeeper loan, poonawalla fincorp, AI underwriting, instant loan",
  themeColor: "#06060e",
  openGraph: {
    title: "KiranaMitra AI",
    description: "Agentic AI loan underwriting for kirana stores. ₹10 Lakh in 90 seconds.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="dark">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="color-scheme" content="dark" />
      </head>
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}