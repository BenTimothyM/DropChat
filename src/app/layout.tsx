/*
 * DropChat - Instant Local P2P Encrypted Chat
 * Created by Ben Timothy
 * GitHub: https://github.com/BenTimothyM
 * Portfolio: https://nneb.is-a.dev/
 */

import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DropChat - Instant Local P2P Encrypted Chat",
  description:
    "Instant local-network P2P encrypted chat. Created by Ben Timothy.",
  manifest: "/manifest.json",
  applicationName: "DropChat",
  appleWebApp: {
    capable: true,
    title: "DropChat",
    statusBarStyle: "black-translucent",
  },
  icons: {
    icon: "/icon-192.png",
    apple: "/icon-192.png",
  },
  authors: [
    { name: "Ben Timothy", url: "https://github.com/BenTimothyM" },
    { name: "Ben Timothy", url: "https://nneb.is-a.dev/" },
  ],
  creator: "Ben Timothy",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FAFAFA" },
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
  ],
};

/**
 * Inline script runs before paint to apply the saved or system theme,
 * preventing a flash of the wrong theme on load.
 */
const themeInitScript = `
(function() {
  try {
    var stored = localStorage.getItem('dropchat-theme');
    var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    var theme = stored === 'light' || stored === 'dark' ? stored : (prefersDark ? 'dark' : 'light');
    if (theme === 'dark') document.documentElement.classList.add('dark');
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
