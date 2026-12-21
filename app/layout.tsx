import type { Metadata, Viewport } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "ATF Tasks — Your day, in focus", description: "A simple, secure task manager for the ATF warmup challenge." };
export const viewport: Viewport = { themeColor: "#f7f8fc", width: "device-width", initialScale: 1 };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body>{children}</body></html>; }