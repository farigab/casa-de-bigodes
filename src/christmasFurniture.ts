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

type Collection = Record<ChristmasItem, [string, string]>;
const bayItems: Collection = {
  scratcher: ['Torre do cais', 'Um mirante listrado para ver os barcos.'],
  pillow: ['Almofada polar', 'Veludo azul com uma estrela bordada.'],
  bed: ['Observatório', 'Uma toca sob a cúpula estrelada.'],
  toy: ['Estrela cadente', 'Uma estrela de pelúcia ao alcance das patinhas.'],
  bowl: ['Estrelinhas crocantes', 'Petiscos de festa para os gatos.'],
  bench: ['Barquinho de festa', 'Um banco de almofadas douradas.'],
  lantern: ['Farol da baía', 'Luz quente para guiar os barcos.'],
  cardboard: ['Caixa das constelações', 'Uma cama macia sob as estrelas.'],
};

const junina: Collection = {
  scratcher: ['Torre de bandeirinhas', 'Um mirante de sisal para espiar a quadrilha.'],
  pillow: ['Almofada de girassol', 'Uma flor bordada no tecido xadrez.'],
  bed: ['Cabana de palha', 'Um telhadinho de palha para uma soneca tranquila.'],
  toy: ['Peixe de pano', 'Uma pescaria com um peixinho de tecido azul.'],
  bowl: ['Crocantes da roça', 'Petiscos para gatos numa tigela de estrelas amarelas.'],
  bench: ['Banco de feno', 'Uma manta xadrez sobre um fardo de feno.'],
  lantern: ['Balão de papel', 'Uma luminária de festa com fitas coloridas.'],
  cardboard: ['Caixote de retalhos', 'Uma colcha macia no fundo do caixote de madeira.'],
};

const halloween: Collection = {
  scratcher: ['Torre do crepúsculo', 'Um poste roxo com um pompom cor de abóbora.'],
  pillow: ['Almofada crescente', 'Veludo violeta com uma lua dourada.'],
  bed: ['Toca de abóbora', 'Um esconderijo redondo com um cabinho verde.'],
  toy: ['Morcego de feltro', 'Um morceguinho que voa ao toque da pata.'],
  bowl: ['Petiscos da meia-noite', 'Bocadinhos para gatos numa tigela de estrelas.'],
  bench: ['Banco da lua', 'Um assento lilás para observar o céu da vila.'],
  lantern: ['Abóbora sorridente', 'Um sorriso iluminado para dar boas-vindas aos gatos.'],
  cardboard: ['Caixa de luar', 'Uma caixa forrada de veludo e enfeitada com luas.'],
};

const carnaval: Collection = {
  scratcher: ['Torre de serpentinas', 'Lá do alto, dá para ver o bloco inteiro passar.'],
  pillow: ['Almofada de frevo', 'Uma nota dourada bordada no veludo turquesa.'],
  bed: ['Toca de sombrinha', 'Um telhado de gomos coloridos para descansar da folia.'],
  toy: ['Pompom de plumas', 'Um punhado de penas coloridas que dança na ponta do fio.'],
  bowl: ['Crocantes do bloco', 'Petiscos para gatos numa tigela cheia de pintinhas.'],
  bench: ['Banco de tambor', 'Um tambor baixinho que virou assento para os foliões.'],
  lantern: ['Lanterna de fitas', 'Uma esfera de papel com fitas que alcançam o chão.'],
  cardboard: ['Caixa de confetes', 'Bolinhas douradas por fora e uma manta coral por dentro.'],
};

const pascoa: Collection = {
  scratcher: ['Torre de margaridas', 'Um mirante de sisal enfeitado com flores do jardim.'],
  pillow: ['Almofada em flor', 'Uma margarida branca no centro da almofada cor-de-rosa.'],
  bed: ['Toca de ovinho', 'Um ovo pintado à mão com uma portinha para a soneca.'],
  toy: ['Cenoura de feltro', 'Uma cenourinha de pano que balança ao toque da pata.'],
  bowl: ['Peixinhos do jardim', 'Petiscos para gatos em forma de peixe numa tigela florida.'],
  bench: ['Banco de lavanda', 'Um banco lilás entre as flores do jardim.'],
  lantern: ['Ovo de luz', 'Uma luminária de vidro com flores pintadas na casca.'],
  cardboard: ['Cesta de piquenique', 'Uma cesta de vime com uma manta xadrez bem macia.'],
};

const collections = { christmas: collection, newYear: bayItems, carnaval, pascoa, junina, halloween };

export function furnitureInfo(id: FurnitureId, kind = festival()) {
  if (!kind || !isChristmasItem(id)) return furniture[id];
  const [name, detail] = collections[kind][id];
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
