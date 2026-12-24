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

// Build-mode dependent base for internal hrefs: the dashboard emits hrefs via
// publicUrl() in src/lib/routeGuard.ts, which prefixes nothing in native mode
// and the Pages basePath in web mode. Previously page.tsx hardcoded the prefix,
// which 404'd inside the Capacitor WebView (basePath '').
const basePath = appMode ? '' : '/KingDesignCollectiveinc';

module.exports = appMode
  ? {
      ...nextConfig,
      basePath: '',
      assetPrefix: '',
      distDir: '.next-app',
      // Next's default export destination is <distDir>/out. `outDir` is NOT
      // honoured by next build when distDir is set, so we rename after the
      // build via scripts/build-android.sh -> public/ + capacitor sync.
      // Do not rely on out-app/ appearing here.
      generateBuildId: async () => 'kdc-app',
      env: {
        NEXT_PUBLIC_HERO_BASE: heroBase,
        NEXT_PUBLIC_BASE_PATH: basePath,
        // Opt-in tracing for the diagnostic APK only. Absent/0 in release.
        NEXT_PUBLIC_KDCI_TRACE_DEFAULT:
          process.env.KDCI_DIAG_TRACE === '1' ? 'true' : 'false',
      },
    }
  : {
      ...nextConfig,
      env: {
        NEXT_PUBLIC_HERO_BASE: heroBase,
        NEXT_PUBLIC_BASE_PATH: basePath,
        NEXT_PUBLIC_KDCI_TRACE_DEFAULT: 'false',
      },
    };
