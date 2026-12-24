import '../styles/globals.css';
import AppShell from '../components/AppShell';

declare global {
  interface Window {
    __KDCI_TRACE_DEFAULT__?: boolean;
  }
}

export const metadata = {
  title: 'KingDesign OS',
  description: 'KingDesign Collective — executive OS dashboard in Telegram',
  themeColor: '#050507',
  viewport: {
    width: 'device-width',
    initialScale: 1,
    maximumScale: 1,
    userScalable: false,
    viewportFit: 'cover',
  },
  manifest: '/tma-manifest.json',
};


// Enable the diagnostic trace when the URL carries ?trace=1. Runs before
// hydration so the first interactions are already traced.
if (typeof window !== "undefined") {
  try {
    // Diagnostic build flag: opt-in trace for the diagnostic APK only.
    if ((process.env.NEXT_PUBLIC_KDCI_TRACE_DEFAULT as string | undefined) === "true") {
      window.__KDCI_TRACE_DEFAULT__ = true;
    }
    const q = new URLSearchParams(window.location.search).get("trace");
    if (q === "1" || q === "true") {
      window.localStorage.setItem("kdci-trace", "1");
    }
  } catch {
    // ignore
  }
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&family=Inter:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
