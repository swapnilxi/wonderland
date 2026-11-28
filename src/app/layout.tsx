import type { Metadata, Viewport } from 'next';
import './style.css';
export const viewport: Viewport = { width:'device-width', initialScale:1, viewportFit:'cover' };
export const metadata: Metadata = {
  title: 'Bhavna’s Wonderland · Birthday Dinner',
  description: 'Dinner, movie night and a birthday adventure for Bhavna on 29 November.',
  openGraph: { title: 'Bhavna’s Wonderland', description: '29 November · 7 PM Onwards' },
  other: { 'site-kind': 'gaming', 'page-type': 'software' },
};
export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" data-type="software"><body>{children}</body></html>;
}
