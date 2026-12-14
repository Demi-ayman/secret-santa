import type { Metadata } from "next";
import { Mountains_of_Christmas, Nunito } from "next/font/google";
import "./globals.css";

const christmas = Mountains_of_Christmas({ weight: ["400", "700"], subsets: ["latin"], variable: "--font-christmas" });
const nunito = Nunito({ subsets: ["latin"], variable: "--font-nunito" });
export const metadata: Metadata = { title: "Secret Santa 🎅", description: "A private festive Secret Santa draw" };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body className={`${christmas.variable} ${nunito.variable}`}>{children}</body></html>;
}
