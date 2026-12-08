import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = { title: "Xander · AI assistant", description: "Your thoughtful AI assistant for work and everyday questions." };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
