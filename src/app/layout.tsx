import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "@/context/AuthContext";
import Providers from "./provider";
import InitialLoadingScreen from "@/components/ui/InitialLoadingScreen";

// Configuración del viewport básica
export const viewport: Viewport = {
  themeColor: "#7b61ff",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  title: "Loopin - Plataforma de Fidelización para Comercios | Sistema de Puntos",
  description: "Loopin conecta comercios con clientes recompensando cada compra. Sistema de fidelización simple y efectivo. Más ventas, clientes que vuelven. ¡Sumate ya!",
  keywords: [
    "fidelización de clientes",
    "sistema de puntos",
    "loyalty program",
    "comercios",
    "marketing",
    "recompensas",
    "canjes",
    "beneficios",
    "Córdoba",
    "Argentina",
    "ventas",
    "retención de clientes"
  ],
  authors: [{ name: "Loopin Team" }],
  creator: "Loopin",
  publisher: "Loopin",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL("https://loopin.com.ar"),
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Loopin - Tus compras valen más de lo que creés",
    description: "Canjeá. Disfrutá. Repetí. La forma más inteligente de fidelizar clientes en tu comercio.",
    url: "https://loopin.com.ar",
    siteName: "Loopin",
    images: [
      {
        url: "/logos/isologo.svg",
        width: 1200,
        height: 630,
        alt: "Loopin - Sistema de Fidelización",
      },
    ],
    locale: "es_AR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Loopin - Sistema de Fidelización para Comercios",
    description: "Conectamos comercios con clientes recompensando cada compra. ¡Sumate a la revolución del canje!",
    images: ["/imgs/twitter-image.png"],
    creator: "@loopin_ar",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  // Solo favicon básico
  icons: {
    icon: "/favicon.ico"
  },
  other: {
    "msapplication-TileColor": "#7b61ff",
    "theme-color": "#7b61ff",
  },
};

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <head>
        {/* Preload critical resources */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body
        className={`${inter.variable} ${jetbrainsMono.variable} antialiased font-sans`}
      >
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-8E1LVW7W6M"
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-8E1LVW7W6M');
          `}
        </Script>
        <Providers>
          <AuthProvider>
            <InitialLoadingScreen />
            <Toaster
              position="top-right"
              toastOptions={{
                style: { zIndex: 99999 }
              }}
            />
            {children}
          </AuthProvider>
        </Providers>
      </body>
    </html>
  );
}