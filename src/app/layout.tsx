import type { Metadata } from "next";
import { Toaster } from "sonner";
import "./globals.css";

export const metadata: Metadata = {
  title: "The Wedding of Maestro & Farida",
  description:
    "Undangan pernikahan Maestro & Farida — Sabtu, 10 Juli 2027, Rumah Mempelai Wanita, Bojonegoro. Merupakan suatu kehormatan apabila Bapak/Ibu/Saudara/i berkenan hadir.",
  keywords: [
    "undangan pernikahan",
    "wedding invitation",
    "Maestro",
    "Farida",
    "golden lantern",
  ],
  openGraph: {
    title: "The Wedding of Maestro & Farida",
    description: "Undangan pernikahan Maestro & Farida — Sabtu, 10 Juli 2027.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Great+Vibes&family=Playfair+Display:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500;1,600;1,700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased">
        {children}
        <Toaster position="top-center" richColors />
      </body>
    </html>
  );
}
