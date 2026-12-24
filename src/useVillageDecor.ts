import { useMemo, useState } from 'react';
import { applyAction, type GameAction, type GameState } from './game.ts';
import { christmasItems, isChristmasItem, readDecor, type VillageDecor } from './christmasFurniture.ts';
import { festival, festivalYear } from './christmasCats.ts';

type DecorationAction = Extract<GameAction, { type: 'place' | 'store' | 'rotate' }>;

export function useVillageDecor(saved: GameState, festive: boolean, owner: string | undefined) {
  const key = (festival() === 'newYear' ? 'casa-de-bigodes:virada:' : 'casa-de-bigodes:natal:') + festivalYear() + ':' + (owner ?? 'guest');
  const [local, setLocal] = useState<{ key: string; decor: VillageDecor }>();
  const decor = useMemo(() => {
    if (!festive) return null;
    if (local?.key === key) return local.decor;
    try { return readDecor(localStorage.getItem(key)); } catch { return readDecor(null); }
  }, [key, festive, local]);
  const village = useMemo(() => decor ? { ...saved, ...decor, owned: christmasItems } : saved, [saved, decor]);

  function decorate(action: DecorationAction) {
    if (!festive || !festival() || !isChristmasItem(action.item)) return false;
    const next = applyAction(village, action);
    if (next === village) return false;
    const updated = { layout: next.layout, rotations: next.rotations };
    setLocal({ key, decor: updated });
    try { localStorage.setItem(key, JSON.stringify(updated)); } catch { /* Keep in memory for this session. */ }
    return true;
  }
  return { village, decorate };
}
