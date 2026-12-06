import type { Metadata, Viewport } from 'next';
import './style.css';
export const viewport: Viewport = { width:'device-width', initialScale:1, viewportFit:'cover' };
export const dynamic='force-dynamic';
export async function generateMetadata():Promise<Metadata>{
  const {readSettings}=await import('../server/config-db');
  const {defaultSettings}=await import('../game/settings');
  const {settings}=await readSettings().catch(()=>({settings:defaultSettings}));
  return {
    title:settings.name+'’s Wonderland · '+settings.event,
    description:settings.event+', movie night and a birthday adventure for '+settings.name+' on '+settings.date+'.',
    openGraph:{title:settings.name+'’s Wonderland',description:settings.date+' · '+settings.time},
    other:{'site-kind':'gaming','page-type':'software'},
  };
}
export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" data-type="software"><body>{children}</body></html>;
}
