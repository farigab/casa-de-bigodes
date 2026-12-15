import type { GameState } from './game.ts';
import type { HouseFeatureId } from './house.ts';

export const propertyMemoryFeatures = ['flowerbed', 'pond'] as const satisfies readonly HouseFeatureId[];

export const properties = {
  home: { name: 'Casa de Bigodes', price: 0, level: 1, bonus: 0, color: '#cf9661',
    flowerbed: 'Canteiro de flores', pond: 'Lago', activity: 'Farejando as flores', drink: 'Bebendo água do lago' },
  tree: { name: 'Refúgio na Árvore', price: 50000, level: 2, bonus: 25, color: '#72904b',
    flowerbed: 'Cogumelos', pond: 'Cascata', activity: 'Investigando os cogumelos', drink: 'Bebendo da cascata' },
  island: { name: 'Ilha das Patinhas', price: 120000, level: 3, bonus: 50, color: '#298eaa',
    flowerbed: 'Conchas', pond: 'Poça de maré', activity: 'Brincando com as conchas', drink: 'Caçando bolhas' },
  moon: { name: 'Jardim da Lua', price: 250000, level: 4, bonus: 75, color: '#92639c',
    flowerbed: 'Flor de cerejeira', pond: 'Lago de carpas', activity: 'Caçando pétalas', drink: 'Observando as carpas' },
  village: { name: 'Vila dos Bigodes', price: 500000, level: 5, bonus: 100, color: '#ca6041',
    flowerbed: 'Banca de pão', pond: 'Chafariz', activity: 'Farejando o pão quentinho', drink: 'Bebendo no chafariz' },
  glass: { name: 'Estufa das Orquídeas', price: 750000, level: 5, bonus: 125, color: '#348875',
    flowerbed: 'Orquídeas', pond: 'Espelho de água', activity: 'Cheirando as orquídeas', drink: 'Bebendo no espelho de água' },
  snow: { name: 'Chalé da Neve', price: 1000000, level: 5, bonus: 150, color: '#6497c4',
    flowerbed: 'Frutinhas de inverno', pond: 'Fonte termal', activity: 'Investigando as frutinhas', drink: 'Bebendo na fonte termal' },
} as const;
export type PropertyId = keyof typeof properties;
export const propertyIds = Object.keys(properties) as PropertyId[];
export const currentProperty = (game: GameState) => game.property ?? 'home';
export function ownsProperty(game: GameState, id: PropertyId) {
  return id === 'home' || id === currentProperty(game) || !!game.otherHomes?.[id];
}
export function propertyLayout(game: GameState, id: PropertyId) {
  return id === currentProperty(game) ? game.layout : game.otherHomes?.[id] ?? { back: 'scratcher', left: 'pillow' };
}
