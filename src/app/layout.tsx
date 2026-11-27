import './globals.css';
import Nav from '@/components/BottomNav';
import { Nunito } from 'next/font/google';
const n = Nunito({ subsets: ['latin'], weight: ['400', '600', '700', '800'] });
export const metadata = { title: 'Lupi', manifest: '/manifest.json', icons: { apple: '/apple-touch-icon.png', icon: '/icon-192.png' }, appleWebApp: { capable: true, title: 'Lupi', statusBarStyle: 'default' } };
export const viewport = { themeColor: '#6BCB77' };
export default function L({ children }: { children: React.ReactNode }) {
  return <html lang="es"><body className={n.className}><Nav /><main className="max-w-md mx-auto min-h-screen p-4 pb-28">{children}</main></body></html>;
}
