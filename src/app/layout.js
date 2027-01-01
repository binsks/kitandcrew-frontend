import { Archivo, Caveat } from "next/font/google";
import { CartProvider } from "./CartContext";
import { Suspense } from "react";
import SiteHeader from "./components/SiteHeader";
import SiteFooter from "./components/SiteFooter";
import "./globals.css";
import "./theme.css";

const archivo = Archivo({
  subsets: ["latin"],
  variable: "--font-archivo",
  axes: ["wdth"],
});

const caveat = Caveat({
  subsets: ["latin"],
  variable: "--font-script",
});

export const metadata = {
  title: "Kit&Crew",
  description: "Your Game. Your Jersey. Your Crew.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${archivo.variable} ${caveat.variable}`}>
      <body>
        <Suspense fallback={null}>
          <SiteHeader />
        </Suspense>
      </body>
    </html>
  );
}
