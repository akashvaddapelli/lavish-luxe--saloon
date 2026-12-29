import type { Metadata } from 'next';
import { Cormorant_Garamond, Playfair_Display, Jost } from 'next/font/google';
import { SessionProvider } from 'next-auth/react';
import { ThemeProvider } from '@/contexts/ThemeContext';
import QueryProvider from '@/components/QueryProvider';
import { Toaster } from 'react-hot-toast';
import './globals.css';

const cormorantGaramond = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-headline',
  display: 'swap',
});

const playfairDisplay = Playfair_Display({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-display',
  display: 'swap',
});

const jost = Jost({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-body',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'LUMIÈRE ATELIER — Luxury Salon & Beauty Atelier',
  description: 'Experience luxury beauty services at LUMIÈRE ATELIER. Book appointments for hair, skin, nails, bridal, and more.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${cormorantGaramond.variable} ${playfairDisplay.variable} ${jost.variable}`}
    >
      <body>
        <SessionProvider>
          <ThemeProvider>
            <QueryProvider>
              {children}
            </QueryProvider>
          </ThemeProvider>
        </SessionProvider>
        <Toaster
          position="bottom-center"
          toastOptions={{
            style: {
              backgroundColor: 'var(--bg-card)',
              color: 'var(--text-primary)',
              fontFamily: 'var(--font-body), sans-serif',
              fontSize: '14px',
              fontWeight: 300,
              border: '1px solid var(--border-default)',
              borderRadius: 'var(--r-full)',
              boxShadow: 'var(--shadow-card)',
            },
          }}
        />
      </body>
    </html>
  );
}
