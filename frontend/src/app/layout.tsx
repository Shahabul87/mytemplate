/**
 * Root Layout - Presentation Layer
 *
 * This is the main layout component for the Next.js application.
 * It sets up providers and global styles following clean architecture principles.
 */

import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { AuthProvider } from '@/components/providers/auth-provider';
import { cn } from '@/lib/utils/cn';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'TaxoMind AI - Intelligent Conversation Platform',
  description: 'AI-powered conversation platform with multi-provider integration and clean architecture.',
  keywords: ['AI', 'conversation', 'chat', 'artificial intelligence', 'OpenAI', 'Anthropic'],
  authors: [{ name: 'TaxoMind Team' }],
  viewport: 'width=device-width, initial-scale=1',
  robots: 'index, follow',
  openGraph: {
    title: 'TaxoMind AI - Intelligent Conversation Platform',
    description: 'AI-powered conversation platform with multi-provider integration.',
    type: 'website',
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'TaxoMind AI',
    description: 'AI-powered conversation platform with multi-provider integration.',
  },
};

interface RootLayoutProps {
  children: React.ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={cn(inter.className, 'min-h-screen bg-background font-sans antialiased')}>
        <AuthProvider>
          <div className="relative flex min-h-screen flex-col">
            <div className="flex-1">{children}</div>
          </div>
        </AuthProvider>
      </body>
    </html>
  );
}