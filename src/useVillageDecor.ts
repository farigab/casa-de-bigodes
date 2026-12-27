import { useMemo, useState } from 'react';
import { applyAction, type GameAction, type GameState } from './game.ts';
import { christmasItems, isChristmasItem, readDecor, type VillageDecor } from './christmasFurniture.ts';
import { festival, festivals, festivalYear, type Festival } from './christmasCats.ts';

type DecorationAction = Extract<GameAction, { type: 'place' | 'store' | 'rotate' }>;

export function useVillageDecor(saved: GameState, kind: Festival | null, owner: string | undefined) {
  const key = kind && `casa-de-bigodes:${festivals[kind].storage}:${festivalYear()}:${owner ?? 'guest'}`;
  const [local, setLocal] = useState<{ key: string; decor: VillageDecor }>();
  const decor = useMemo(() => {
    if (!key) return null;
    if (local?.key === key) return local.decor;
    try { return readDecor(localStorage.getItem(key)); } catch { return readDecor(null); }
  }, [key, local]);
  const village = useMemo(() => decor ? { ...saved, ...decor, owned: christmasItems } : saved, [saved, decor]);

  function decorate(action: DecorationAction) {
    if (!key || kind !== festival() || !isChristmasItem(action.item)) return false;
    const next = applyAction(village, action);
    if (next === village) return false;
    const updated = { layout: next.layout, rotations: next.rotations };
    setLocal({ key, decor: updated });
    try { localStorage.setItem(key, JSON.stringify(updated)); } catch { /* Keep in memory for this session. */ }
    return true;
  }
  return { village, decorate };
}
