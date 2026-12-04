import type { CapacitorConfig } from "@capacitor/cli";

// The native app must load the ROOT-RELATIVE build (no basePath).
// scripts/build-android.sh produces that in out-app and points webDir at it.
// webDir pointing at "out" is what shipped the basePath build: the WebView
// then looks for /_next/... at the origin root, 404s the JS chunks, renders
// only the static HTML (text + emoji), and every hero image 404s.
const config: CapacitorConfig = {
  appId: "inc.kingdesigncollective.kdcios",
  appName: "KDCI OS",
  webDir: "out-app",
  backgroundColor: "#050507",
  server: {
    androidScheme: "https",
  },
  plugins: {
    StatusBar: {
      style: "DARK",
      backgroundColor: "#050507",
      overlaysWebView: true,
    },
  },
};

export default config;
