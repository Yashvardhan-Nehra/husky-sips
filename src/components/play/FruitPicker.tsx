import type { CSSProperties } from 'react';
import { getIngredientPalette } from '@/config/palette';
import type { Fruit } from '@/config/types';
import { Icon } from '@/components/ui/Icon';
import { FruitArt } from './Cutout';

/** Every fruit on offer, as picture buttons. Any number can be picked. */
export function FruitPicker({ fruits, picked, onToggle }: { fruits: Fruit[]; picked: string[]; onToggle: (id: string) => void }) {
  return (
    <div className="fruit-picks" role="group" aria-label="Fruits">
      {fruits.map((f) => (
        <button key={f.id} type="button" className="fruit-pick" style={{ '--on': getIngredientPalette(f.id).secondary } as CSSProperties} aria-pressed={picked.includes(f.id)} onClick={() => onToggle(f.id)}>
          <FruitArt fruit={f} />
          <strong>{f.name}</strong>
          <span className="fruit-pick__tick">
            <Icon name="check" size={16} />
          </span>
        </button>
      ))}
    </div>
  );
}

export function toggleId(ids: string[], id: string): string[] {
  return ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id];
}
