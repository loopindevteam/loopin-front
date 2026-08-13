/** @type {import('next').NextConfig} */

const isProd = process.env.NODE_ENV === 'production';

function envOrigin(envVar: string) {
  const value = process.env[envVar];
  if (!value) return null;
  try {
    return new URL(value).origin;
  } catch {
    return null;
  }
}

function buildContentSecurityPolicy() {
  const apiOrigin = envOrigin('NEXT_PUBLIC_API_BASE_URL');
  const firebaseAuthDomain = process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN;

  const scriptSrc = [
    "'self'",
    "'unsafe-inline'",
    ...(isProd ? [] : ["'unsafe-eval'"]),
    'https://www.googletagmanager.com',
    'https://www.google-analytics.com',
    'https://apis.google.com',
    'https://www.gstatic.com',
    'https://www.youtube.com',
    'https://www.youtube-nocookie.com',
    // Toolbar / feedback de Vercel Preview & Production
    'https://vercel.live',
  ];

  const connectSrc = [
    "'self'",
    'https://*.googleapis.com',
    'https://*.firebaseio.com',
    'wss://*.firebaseio.com',
    'https://identitytoolkit.googleapis.com',
    'https://securetoken.googleapis.com',
    'https://*.google-analytics.com',
    'https://www.googletagmanager.com',
    'https://firebasestorage.googleapis.com',
    'https://nominatim.openstreetmap.org',
    'https://vercel.live',
    'wss://vercel.live',
    ...(apiOrigin ? [apiOrigin] : []),
    ...(isProd
      ? []
      : [
          'ws://localhost:*',
          'ws://127.0.0.1:*',
          'wss://localhost:*',
          'wss://127.0.0.1:*',
        ]),
  ];

  const frameSrc = [
    "'self'",
    'https://accounts.google.com',
    'https://firebasestorage.googleapis.com',
    'https://www.google.com',
    'https://www.openstreetmap.org',
    'https://www.youtube.com',
    'https://www.youtube-nocookie.com',
    'https://vercel.live',
    ...(firebaseAuthDomain ? [`https://${firebaseAuthDomain}`] : []),
  ];

  return [
    "default-src 'self'",
    `script-src ${scriptSrc.join(' ')}`,
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "img-src 'self' data: blob: https:",
    "font-src 'self' https://fonts.gstatic.com data:",
    `connect-src ${connectSrc.join(' ')}`,
    `frame-src ${frameSrc.join(' ')}`,
    "frame-ancestors 'none'",
  ].join('; ');
}

const withPWA = require('next-pwa')({
  dest: 'public',
  register: true,
  skipWaiting: true,
  disable: !isProd,
  runtimeCaching: [
    {
      urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
      handler: 'CacheFirst',
      options: {
        cacheName: 'google-fonts-cache',
        expiration: {
          maxEntries: 10,
          maxAgeSeconds: 60 * 60 * 24 * 365,
        },
      },
    },
    {
      urlPattern: /^https:\/\/firebasestorage\.googleapis\.com\/.*/i,
      handler: 'CacheFirst',
      options: {
        cacheName: 'firebase-images-cache',
        expiration: {
          maxEntries: 100,
          maxAgeSeconds: 60 * 60 * 24 * 30,
        },
      },
    },
    {
      urlPattern: /\.(?:png|jpg|jpeg|svg|gif|webp|ico)$/i,
      handler: 'CacheFirst',
      options: {
        cacheName: 'static-images-cache',
        expiration: {
          maxEntries: 60,
          maxAgeSeconds: 60 * 60 * 24 * 30,
        },
      },
    },
    {
      urlPattern: /^https:\/\/images\.unsplash\.com\/.*/i,
      handler: 'CacheFirst',
      options: {
        cacheName: 'unsplash-images-cache',
        expiration: {
          maxEntries: 50,
          maxAgeSeconds: 60 * 60 * 24 * 30,
        },
      },
    },
    {
      urlPattern: /\/api\/.*$/i,
      handler: 'NetworkFirst',
      options: {
        cacheName: 'api-cache',
        networkTimeoutSeconds: 10,
        expiration: {
          maxEntries: 50,
          maxAgeSeconds: 60 * 60 * 24,
        },
        cacheableResponse: {
          statuses: [0, 200],
        },
      },
    },
  ],
});

const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'firebasestorage.googleapis.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'http',
        hostname: '**',
      },
    ],
    dangerouslyAllowSVG: true,
    contentDispositionType: 'attachment',
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
    unoptimized: true,
  },
  compress: true,
  poweredByHeader: false,
  transpilePackages: ['react-native-web', '@joapozzo/ui-client', '@joapozzo/design-tokens'],
  experimental: {
    serverActions: {
      bodySizeLimit: '5mb',
    },
  },
  async headers() {
    const contentSecurityPolicy = buildContentSecurityPolicy();

    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'origin-when-cross-origin' },
          { key: 'Content-Security-Policy', value: contentSecurityPolicy },
        ],
      },
      {
        source: '/sw.js',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=0, must-revalidate' },
        ],
      },
    ];
  },
  // Spike de @joapozzo/ui-client (Fase 1 del plan de UI compartida):
  // los componentes del paquete importan de 'react-native' (View, Text,
  // StyleSheet...) — react-native-web es el que sabe traducir eso a DOM/CSS
  // real. resolveAlias redirige el import; resolveExtensions prioriza un
  // archivo .web.tsx por sobre el .tsx "universal" cuando ambos existen,
  // igual que la resolución por plataforma de Metro en mobile.
  //
  // react-native-safe-area-context se aliasa a un shim porque Turbopack no
  // respeta el orden de resolveExtensions para paquetes externos
  // (vercel/next.js#91117): resuelve NativeSafeAreaProvider.js (nativo) en
  // vez de .web.js y termina parseando Flow de react-native.
  turbopack: {
    resolveAlias: {
      "react-native": "react-native-web",
      "react-native-safe-area-context": "./src/shims/react-native-safe-area-context.tsx",
    },
    resolveExtensions: [
      ".web.tsx",
      ".web.ts",
      ".web.jsx",
      ".web.js",
      ".tsx",
      ".ts",
      ".jsx",
      ".js",
      ".mjs",
      ".json",
    ],
  },
  webpack: (config: {
    resolve: {
      alias?: Record<string, string | false | string[]>;
      extensions?: string[];
    };
  }) => {
    config.resolve.alias = {
      ...(config.resolve.alias || {}),
      "react-native$": "react-native-web",
      "react-native-safe-area-context": require("path").resolve(
        __dirname,
        "src/shims/react-native-safe-area-context.tsx",
      ),
    };
    config.resolve.extensions = [
      ".web.tsx",
      ".web.ts",
      ".web.jsx",
      ".web.js",
      ...(config.resolve.extensions || []),
    ];
    return config;
  },
};

module.exports = withPWA(nextConfig);
