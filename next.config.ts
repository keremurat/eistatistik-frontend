import type { NextConfig } from "next";

const apiOrigin = new URL(process.env.API_BASE_URL ?? "http://localhost:3001").origin;
const isDev = process.env.NODE_ENV === "development";

// Demo modu giriş/oturumu tarayıcıda taklit eder; yayın build'ine yanlışlıkla girmemelidir.
// Kapalı bir test/sunum ortamı için bilinçli olarak ALLOW_DEMO_BUILD=true verilmelidir.
if (!isDev && process.env.NEXT_PUBLIC_DEMO_MODE === "true" && process.env.ALLOW_DEMO_BUILD !== "true") {
  throw new Error(
    "NEXT_PUBLIC_DEMO_MODE=true ile production build alınamaz. Yayın için false yapın; " +
    "yalnızca kapalı demo ortamı için ALLOW_DEMO_BUILD=true verin.",
  );
}

// Sitenin gerçekten kullandığı dış kaynaklar: IAMX sohbet widget'ı, YouTube gömüleri,
// yönetim formlarında girilen https görsel adresleri.
const IAMX = "https://iamxlive.com https://*.iamxlive.com";
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' ${IAMX}${isDev ? " 'unsafe-eval'" : ""}`,
  `style-src 'self' 'unsafe-inline' ${IAMX}`,
  "img-src 'self' data: blob: https:",
  `font-src 'self' data: ${IAMX}`,
  `connect-src 'self' ${IAMX} wss://iamxlive.com wss://*.iamxlive.com${isDev ? " ws:" : ""}`,
  `media-src 'self' blob: ${IAMX}`,
  `frame-src https://www.youtube.com https://www.youtube-nocookie.com ${IAMX}`,
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "Permissions-Policy", value: "camera=(), geolocation=(), payment=(), usb=(), microphone=(self \"https://iamxlive.com\")" },
  ...(isDev ? [] : [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" }]),
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  turbopack: {
    root: process.cwd(),
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  // Eski WordPress blog adresleri yeni /blog/[slug] rotalarına kalıcı yönlenir (arama motoru ve paylaşılan bağlantılar).
  async redirects() {
    const legacyPosts = [
      "istatistiksel-veri-analizi-nedir",
      "gecerlilik-ve-guvenilirlik-analizi-nedir",
      "etik-kurul-ornek-genisligi-ve-guc-analizi",
      "varyans-analizinde-coklu-karsilastirma-testleri",
    ];
    return legacyPosts.map((slug) => ({ source: `/${slug}`, destination: `/blog/${slug}`, permanent: true }));
  },
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${apiOrigin}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
