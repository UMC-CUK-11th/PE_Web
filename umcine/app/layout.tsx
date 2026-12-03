import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { Header } from '../src/components/layout/header';
import { Providers } from './providers';
import '../src/index.css';

export const metadata: Metadata = {
  title: 'UMCine',
  description: '영화를 찾아보고 즐겨찾기에 저장해 보세요.',
  icons: { icon: '/favicon.svg' },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang='ko'>
      <body className='app'>
        <Providers>
          <Header />
          {children}
        </Providers>
      </body>
    </html>
  );
}
