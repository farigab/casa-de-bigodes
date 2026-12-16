import type { KittenPattern, Litter } from './game.ts';

// Columns in filhotes.webp. The three rows have separate poses, even for identical genes.
type Painting = [coat: number, accent: number, eyes: number, description: string];
const paintings = {
  tabby: [
    [0xd98a4e, 0xf5dfbd, 0x929046, 'ruivo rajado de peito claro'],
    [0x8e8a84, 0xddd4c4, 0x929046, 'rajado prateado com uma pata levantada'],
    [0xeab783, 0xb27752, 0x7196bd, 'rajado cor de pêssego, pronto para pular'],
  ],
  points: [
    [0xead8b8, 0x786052, 0x7196bd, 'creme com máscara de chocolate'],
    [0xe4ded2, 0x85868c, 0x83a5c3, 'marfim com orelhas e cauda cinzentas'],
    [0xf0e2c9, 0xc7754b, 0x7196bd, 'creme com focinho e patas ruivas'],
  ],
  solid: [
    [0x956b52, 0x694733, 0xd2ad50, 'marrom com a cauda em pé'],
    [0x686572, 0x504e54, 0xd2ad50, 'cinza de olhos âmbar'],
    [0xf5eada, 0xddd4c4, 0xb48a45, 'branco de olhos dourados'],
  ],
  patches: [
    [0xf0e2c9, 0xd98a4e, 0x7196bd, 'branco com manchas ruivas'],
    [0x55514e, 0xc7754b, 0x8a9b54, 'escuro com manchas acobreadas'],
    [0xe4ded2, 0x85868c, 0x8a9b54, 'tricolor com uma pata levantada'],
  ],
  rosettes: [
    [0xdda463, 0x875538, 0x829445, 'dourado com rosetas cor de canela'],
    [0xccc1b9, 0x5b5752, 0x83a5c3, 'prateado com rosetas escuras'],
    [0xb67848, 0x573e31, 0xc8943e, 'castanho com rosetas escuras'],
  ],
  tuxedo: [
    [0x875c49, 0xeee8d9, 0xc59b46, 'marrom de meias brancas'],
    [0x454244, 0xeee8d9, 0x829445, 'preto de peito branco'],
    [0x85868c, 0xeee8d9, 0x83a5c3, 'cinza de focinho e patas brancas'],
  ],
} satisfies Record<KittenPattern, [Painting, Painting, Painting]>;

export type KittenArt = { column: number; row: number; mirrored: boolean; description: string };

function colorDistance(saved: string, painted: number) {
  const rgb = parseInt(saved.slice(1), 16);
  return Math.abs((rgb >> 16) - (painted >> 16))
    + Math.abs(((rgb >> 8) & 255) - ((painted >> 8) & 255))
    + Math.abs((rgb & 255) - (painted & 255));
}

// Always resolve the whole litter in birth order, including kittens already adopted.
export function litterPortraits(litter: Litter) {
  const used = new Set<Painting>();
  return litter.kittens.map(kitten => {
    const { coat, accent, eyes, pattern, seed } = kitten.appearance;
    const variants = paintings[pattern];
    const available = variants.map((painting, row) => {
      const [fur, marks, iris] = painting;
      const distance = (2 * colorDistance(coat, fur) + colorDistance(accent, marks) + colorDistance(eyes, iris)) / 12;
      return { painting, row, distance };
    }).filter(({ painting }) => !used.has(painting));
    // Let the saved seed choose among similarly close palettes.
    const best = Math.min(...available.map(option => option.distance));
    const close = available.filter(option => option.distance <= best + 12);
    const { painting, row } = close[(seed >>> 0) % close.length];
    used.add(painting);
    const art: KittenArt = { column: Object.keys(paintings).indexOf(pattern), row,
      mirrored: Boolean(seed & 256), description: painting[3] };
    return { kitten, art };
  });
}
