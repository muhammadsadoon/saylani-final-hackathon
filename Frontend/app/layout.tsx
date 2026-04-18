import type { Metadata } from "next";
import { Manrope, Sora } from "next/font/google";
import "./globals.css";
import { ReduxProvider } from "@/components/providers/redux-provider";
import { HelplyticsProvider } from "@/components/providers/helplytics-provider";

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-sans",
});

const sora = Sora({
  subsets: ["latin"],
  variable: "--font-display",
});

export const metadata: Metadata = {
  title: "Helplytics AI - Community Support Platform",
  description: "A startup-style community support product for asking, offering, and tracking help.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${manrope.variable} ${sora.variable}`}
        cz-shortcut-listen="true"
      >
        <ReduxProvider>
          <HelplyticsProvider>{children}</HelplyticsProvider>
        </ReduxProvider>
      </body>
    </html>
  );
}
