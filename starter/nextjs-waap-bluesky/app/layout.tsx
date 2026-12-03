import type { Metadata } from 'next';
import { WaaPProvider } from '../components/waap.context';
import './globals.css';

export const metadata: Metadata = {
  title: 'Plasmmer Accounts',
  description: 'Your identity across the Plasmmer ecosystem.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <WaaPProvider>{children}</WaaPProvider>
      </body>
    </html>
  );
}
