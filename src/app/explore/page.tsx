import type { Metadata } from 'next';
import { ExploreWorlds } from '../components/explore-worlds';
import { createWorld, worldStyles, type WorldStyle } from '../../game/explore-worlds';

export const metadata: Metadata = {
 title: 'Explore Worlds · Wonderland',
 description: 'Browse, customize, preview, and enter Wonderland worlds including Christmas Village, Cyberpunk Neon City, and procedural creations.',
};

export default async function ExplorePage({
 searchParams,
}: {
 searchParams: Promise<{ style?: string; party?: string; id?: string }>;
}) {
 const { style, party, id } = await searchParams;
 const chosenStyle: WorldStyle = worldStyles.includes(style as WorldStyle)
  ? (style as WorldStyle)
  : 'toy';
 return (
  <ExploreWorlds
   initialStyle={chosenStyle}
   initialWorld={createWorld(1, '', chosenStyle)}
   partySlug={typeof party === 'string' ? party : ''}
   initialLookupId={typeof id === 'string' ? id : ''}
  />
 );
}
