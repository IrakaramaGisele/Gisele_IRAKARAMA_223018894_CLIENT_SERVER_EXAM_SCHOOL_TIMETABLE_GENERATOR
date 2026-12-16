
import type { Metadata } from "next";
import "./globals.css";
import AppHeader from "../components/AppHeader";

export const metadata: Metadata = {
  title: "School Timetable Generator",
  description: "Plan lessons without teacher or room clashes",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-full flex-col">
        <AppHeader />
        {children}
      </body>
    </html>
  );
}
