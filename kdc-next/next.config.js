/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  basePath: '/KingDesignCollectiveinc',
  assetPrefix: '/KingDesignCollectiveinc',
  images: { unoptimized: true },
  trailingSlash: true,
  generateBuildId: async () => 'kdc-build',
};

// Native (Capacitor) build: no basePath/assetPrefix so WebView routes resolve,
// separate dist/out dirs so it never overwrites the web build.
const appMode = process.env.KDC_APP_BUILD === '1';

// Hero images are referenced with an explicit prefix by src/components/HeroArt.
// Native build -> "" (origin root); web build -> the Pages basePath. Inline via
// NEXT_PUBLIC_ so the bundle never hardcodes one basePath and then relies on a
// post-build rewrite (which is what went wrong with the shipped APK).
const heroBase = appMode ? '' : '/KingDesignCollectiveinc';

module.exports = appMode
  ? {
      ...nextConfig,
      basePath: '',
      assetPrefix: '',
      distDir: '.next-app',
      outDir: 'out-app',
      generateBuildId: async () => 'kdc-app',
      env: {
        NEXT_PUBLIC_HERO_BASE: heroBase,
      },
    }
  : {
      ...nextConfig,
      env: {
        NEXT_PUBLIC_HERO_BASE: heroBase,
      },
    };
