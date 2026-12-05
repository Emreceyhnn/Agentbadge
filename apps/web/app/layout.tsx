import type { Metadata, Viewport } from 'next';
import { Analytics } from '@vercel/analytics/next';
import './globals.css';
import { SITE_URL } from './site';

const TITLE = 'agentbadge — Is your repo AI-agent-ready?';
const DESCRIPTION =
  'Score any GitHub repo 0–100 on how well Claude Code, Cursor, Codex and Devin can work in it, and add a live README badge with one line of Markdown. No sign-up.';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: TITLE,
  description: DESCRIPTION,
  applicationName: 'agentbadge',
  keywords: ['AI agents', 'agent readiness', 'README badge', 'AGENTS.md', 'Claude Code', 'Cursor', 'Codex', 'Devin'],
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    url: '/',
    siteName: 'agentbadge',
    title: TITLE,
    description: DESCRIPTION,
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: TITLE,
    description: DESCRIPTION,
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: '#0b0f19',
  colorScheme: 'dark',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased bg-[#0b0f19] text-gray-100 flex flex-col justify-between">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
