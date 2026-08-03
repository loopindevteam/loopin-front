import type { Metadata, Viewport } from "next";
import { GoogleAnalytics } from "@next/third-parties/google";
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
  title: "Loopin - Plataforma de fidelización para comercios | Sistema de puntos",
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
        alt: "Loopin - Sistema de fidelización",
      },
    ],
    locale: "es_AR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Loopin - Sistema de fidelización para comercios",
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
      <body
        className={`${inter.variable} ${jetbrainsMono.variable} antialiased font-sans`}
      >
        <GoogleAnalytics gaId="G-8E1LVW7W6M" />
        <Providers>
            <AuthProvider>
            <InitialLoadingScreen />
            <Toaster
              position="top-right"
              containerStyle={{ zIndex: 100000 }}
              toastOptions={{
                duration: 4000,
                style: {
                  zIndex: 100000,
                  background: "var(--white)",
                  color: "var(--black)",
                  borderRadius: "0.75rem",
                  padding: "0.75rem 1rem",
                  fontSize: "0.875rem",
                  boxShadow: "0 10px 30px -10px rgba(42, 39, 39, 0.25)",
                },
                success: {
                  iconTheme: { primary: "var(--success)", secondary: "var(--white)" },
                  style: { borderInlineStart: "3px solid var(--success)" },
                },
                error: {
                  duration: 5000,
                  iconTheme: { primary: "var(--error)", secondary: "var(--white)" },
                  style: { borderInlineStart: "3px solid var(--error)" },
                },
                loading: {
                  iconTheme: { primary: "var(--violet)", secondary: "var(--white)" },
                },
              }}
            />
            {children}
          </AuthProvider>
        </Providers>
      </body>
    </html>
  );
}