import { furniture, type FurnitureId } from './catalog.ts';
import { festival } from './christmasCats.ts';
import { slotById } from './house.ts';
import type { GameState, Layout } from './game.ts';

// The keys reuse the existing collision volumes and cat actions, never ownership.
const collection = {
  scratcher: ['Poste de bengala doce', 'Uma torre listrada com um mirante verde para os saltos dos gatos.'],
  pillow: ['Almofada de Natal', 'Veludo vermelho com uma estrela dourada para a hora da soneca.'],
  bed: ['Casinha de biscoito', 'Uma toca com telhado de glacê e espaço para se enroscar.'],
  toy: ['Guizo de Natal', 'Um sininho dourado que balança ao toque da patinha.'],
  bowl: ['Biscoitos de Natal', 'Uma tigela de festa com petiscos para os gatos.'],
  bench: ['Trenó do Papai Noel', 'Um assento macio para observar a neve cair.'],
  lantern: ['Lampião de azevinho', 'Uma luz dourada entre folhas verdes e frutinhas vermelhas.'],
  cardboard: ['Caixa de presente', 'Uma caixa com laço dourado e almofada para cochilar.'],
} as const;

export type ChristmasItem = keyof typeof collection;
export const christmasItems = Object.keys(collection) as ChristmasItem[];
export function isChristmasItem(id: FurnitureId): id is ChristmasItem {
  return Object.hasOwn(collection, id);
}

const bayItems: Record<ChristmasItem, [string, string]> = {
  scratcher: ['Torre do cais', 'Um mirante listrado para ver os barcos.'],
  pillow: ['Almofada polar', 'Veludo azul com uma estrela bordada.'],
  bed: ['Observatório', 'Uma toca sob a cúpula estrelada.'],
  toy: ['Estrela cadente', 'Uma estrela de pelúcia ao alcance das patinhas.'],
  bowl: ['Estrelinhas crocantes', 'Petiscos de festa para os gatos.'],
  bench: ['Barquinho de festa', 'Um banco de almofadas douradas.'],
  lantern: ['Farol da baía', 'Luz quente para guiar os barcos.'],
  cardboard: ['Caixa das constelações', 'Uma cama macia sob as estrelas.'],
};

export function furnitureInfo(id: FurnitureId) {
  if (!festival() || !isChristmasItem(id)) return furniture[id];
  const [name, detail] = festival() === 'newYear' ? bayItems[id] : collection[id];
  return { ...furniture[id], name, detail, level: 1, cost: 0 };
}

export type VillageDecor = Pick<GameState, 'layout' | 'rotations'>;
export const initialDecor: VillageDecor = {
  layout: {
    window: 'scratcher', right: 'pillow', 'bedroom-2': 'bed', 'bedroom-3': 'cardboard',
    'kitchen-1': 'bowl', 'kitchen-3': 'toy', 'garden-3': 'bench', 'garden-5': 'lantern',
  },
  rotations: {},
};

export function readDecor(raw: string | null): VillageDecor {
  if (!raw) return initialDecor;
  try {
    const saved = JSON.parse(raw);
    const layout: Layout = {};
    const rotations: VillageDecor['rotations'] = {};
    for (const [key, item] of Object.entries(saved.layout)) {
      const slot = slotById.get(key as keyof Layout);
      if (!slot || typeof item !== 'string' || !isChristmasItem(item as FurnitureId)) continue;
      const id = item as ChristmasItem;
      if (Object.values(layout).includes(id)) continue;
      layout[slot.id] = id;
      const rotation = saved.rotations?.[id];
      if ([1, 2, 3].includes(rotation)) rotations[id] = rotation;
    }
    return { layout, rotations };
  } catch { return initialDecor; }
}
