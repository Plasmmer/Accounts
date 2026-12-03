import type { Metadata } from 'next';
import localFont from 'next/font/local';
import { WaaPProvider } from '../components/waap.context';
import './globals.css';

const suiGeneris = localFont({
  src: './fonts/suigenerisv2.woff2',
  display: 'swap',
  variable: '--font-sui-generis',
});

export const metadata: Metadata = {
  title: 'Plasmmer Accounts',
  description: 'Your identity across the Plasmmer ecosystem.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={suiGeneris.variable}>
        <WaaPProvider>{children}</WaaPProvider>
      </body>
    </html>
  );
}
