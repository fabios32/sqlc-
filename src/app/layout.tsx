import type { Metadata } from "next";
import { Toaster } from "@/components/ui/sonner";
import { themeInitScript } from "@/hooks/use-theme-mode";
import "./globals.css";

export const metadata: Metadata = {
  title: "Übungsplattform · SQL, C#, Mathe, ELT & RST",
  description: "Interaktive Übungen zu SQL (ByceDB, MySQL), C# (objektorientierte Programmierung) und Mathe (Exponentialfunktionen).",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="de" className="h-full antialiased" suppressHydrationWarning>
      <head>
        {/* Setzt hell/dunkel vor dem ersten Rendern */}
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-full">
        {children}
        <Toaster position="bottom-right" />
      </body>
    </html>
  );
}
