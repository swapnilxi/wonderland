import { houseAt } from '../../game/houses';
import type { Game } from '../../game/state';
import { Icon } from './game-ui';

export function HousePanel({
  state,
  activate,
  exit,
}: {
  state: Game;
  activate: (id: string) => void;
  exit: () => void;
}) {
  if (state.house === null) return null;
  const house = houseAt(state.house);
  return (
    <section className="house-panel" aria-label={house.name + ' interior'}>
      <div className="house-head">
        <div>
          <strong>{house.name}</strong>
          <small>{house.tagline}</small>
        </div>
        <button type="button" className="house-exit" onClick={exit} aria-label={'Step outside ' + house.name}>
          <Icon name="exit" />
          <span>Step Outside</span>
        </button>
      </div>
      <div className="house-offers">
        {house.offers.map(offer => {
          const picked = state.houseCollected.includes(house.index + ':' + offer.id);
          return (
            <button
              key={offer.id}
              type="button"
              className="house-offer"
              data-picked={picked || undefined}
              onClick={() => activate('house-offer:' + house.index + ':' + offer.id)}
            >
              <span className="offer-emoji" aria-hidden="true">{offer.emoji}</span>
              <span className="offer-label">{offer.label}</span>
              {picked && <Icon name="check" />}
            </button>
          );
        })}
      </div>
    </section>
  );
}
