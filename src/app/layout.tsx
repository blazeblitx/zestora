import localFont from "next/font/local";

import { PrismicPreview } from "@prismicio/next";
import { repositoryName } from "@/prismicio";

import "./app.css";
import { site } from "@/metadata";
import Header from "@/components/Header";
import ViewCanvas from "@/components/ViewCanvas";
import Footer from "@/components/Footer";

export const metadata = { metadataBase: site };

const alpino = localFont({
  src: "../../public/fonts/Alpino-Variable.woff2",
  display: "swap",
  weight: "100 900",
  variable: "--font-alpino",
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={alpino.variable}>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <Header />
        <main id="main">
          {children}
          <ViewCanvas />
        </main>
        <Footer />
      </body>
      {process.env.NEXT_PUBLIC_PRISMIC_ENVIRONMENT && (
        <PrismicPreview repositoryName={repositoryName} />
      )}
    </html>
  );
}
