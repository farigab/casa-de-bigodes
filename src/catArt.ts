import baysit from './assets/virada/sit.webp';
import bayrest from './assets/virada/rest.webp';
import bayplay from './assets/virada/play.webp';
import baywalk from './assets/virada/balanco-caminhada.webp';
import carnavalSit from './assets/carnaval/sit.webp';
import carnavalRest from './assets/carnaval/rest.webp';
import carnavalPlay from './assets/carnaval/play.webp';
import carnavalWalk from './assets/carnaval/balanco-caminhada.webp';
import pascoaSit from './assets/pascoa/sit.webp';
import pascoaRest from './assets/pascoa/rest.webp';
import pascoaPlay from './assets/pascoa/play.webp';
import pascoaWalk from './assets/pascoa/balanco-caminhada.webp';
import juninaSit from './assets/junina/sit.webp';
import juninaRest from './assets/junina/rest.webp';
import juninaPlay from './assets/junina/play.webp';
import juninaWalk from './assets/junina/balanco-caminhada.webp';
import halloweenSit from './assets/halloween/sit.webp';
import halloweenRest from './assets/halloween/rest.webp';
import halloweenPlay from './assets/halloween/play.webp';
import halloweenWalk from './assets/halloween/balanco-caminhada.webp';
import sit from './assets/natal/sit.webp';
import eat from './assets/natal/eat.webp';
import sniff from './assets/natal/sniff.webp';
import paw from './assets/natal/paw.webp';
import curl from './assets/natal/curl.webp';
import lie from './assets/natal/lie.webp';
import christmasWalk from './assets/natal/balanco-caminhada.webp';
import { festival, type Festival } from './christmasCats.ts';
import { catIds, type CatId } from './catalog.ts';
import catAtlas from './assets/retratos.webp';
import walkBody from './assets/balanco-caminhada.webp';
import walkPaws from './assets/patas-caminhada.webp';
import walkTails from './assets/caudas-caminhada.webp';
import actionAtlas from './assets/cats-action-poses.png';
import eatingAtlas from './assets/cats-eating-poses.png';
import type { CSSProperties } from 'react';

const catSpriteCell: Record<CatId, [number, number]> = {
  canela: [0, 0], nina: [1, 0], bento: [2, 0], eclipse: [3, 0],
  nuvem: [0, 1], pingo: [1, 1], moka: [2, 1], salem: [3, 1],
};
export type CatPose = 'sit' | 'walk' | 'paw' | 'sniff' | 'eat' | 'curl' | 'lie';

// Pixel boundaries between the silhouettes. The action rows aren't equal.
// Row three contains another sleeping pose, not part of the current cycle.
const actionRows = {
  paw: [0, 239], sniff: [239, 479], curl: [664, 820], lie: [820, 992],
} as const;
const actionColumns = [0, 201, 394, 598, 792, 997, 1189, 1391, 1585];
const pawColumns = [0, 201, 394, 614, 792, 997, 1189, 1391, 1585];
const christmasPoses = { sit, eat, sniff, paw, curl, lie };

const festivalPoses = {
  carnaval: { sit: carnavalSit, walk: carnavalWalk, play: carnavalPlay, rest: carnavalRest },
  pascoa: { sit: pascoaSit, walk: pascoaWalk, play: pascoaPlay, rest: pascoaRest },
  newYear: { sit: baysit, walk: baywalk, play: bayplay, rest: bayrest },
  junina: { sit: juninaSit, walk: juninaWalk, play: juninaPlay, rest: juninaRest },
  halloween: { sit: halloweenSit, walk: halloweenWalk, play: halloweenPlay, rest: halloweenRest },
};

// Coordinates and sheet dimensions are in units of one sprite. The older
// non-festive action sheet needs fractional cells and a clip at its edges.
type Layer = {
  url: string; column: number; row: number; columns: number; rows: number;
  clipSide?: number; clipTop?: number;
};

// Pairs of rows in the body sheet: level, chin down, level, chin up.
const headRows = [0, 2, 0, 4] as const;

function poseLayers(kind: Festival | null, id: CatId, pose: CatPose, step: number): Layer[] {
  const [column, row] = catSpriteCell[id];
  const portrait = { column, row, columns: 4, rows: 2 };
  if (pose === 'walk') {
    const body = kind === 'christmas' ? christmasWalk : kind ? festivalPoses[kind].walk : walkBody;
    // Each half of the sheet holds one side, with two rows per beat.
    // The far legs bear weight while the near legs swing, then swap.
    const paws = { url: walkPaws, columns: 8, rows: 8 };
    const strideRow = row + 2 * step;
    return [
      { ...paws, column, row: strideRow },
      { url: body, column, row: row + headRows[step], columns: 4, rows: 6 },
      { ...paws, column: column + 4, row: row + 2 * ((step + 2) % 4) },
      { url: walkTails, column, row: strideRow, columns: 4, rows: 8 },
    ];
  }
  if (kind === 'christmas') return [{ ...portrait, url: christmasPoses[pose] }];
  if (kind) {
    const atlas = festivalPoses[kind];
    if (pose === 'sit') return [{ ...portrait, url: atlas.sit }];
    const url = pose === 'paw' || pose === 'lie' ? atlas.play : atlas.rest;
    const second = Number(['lie', 'eat', 'sniff'].includes(pose));
    return [{ url, column, row: row + 2 * second, columns: 4, rows: 4 }];
  }
  if (pose === 'sit' || pose === 'eat') {
    return [{ ...portrait, url: pose === 'sit' ? catAtlas : eatingAtlas }];
  }

  const i = catIds.indexOf(id);
  const edges = pose === 'paw' ? pawColumns : actionColumns;
  const [top, bottom] = actionRows[pose];
  const left = edges[i], right = edges[i + 1];
  const size = Math.max(right - left, bottom - top);
  const margin = (size - right + left) / 2;
  const inset = size - bottom + top;
  return [{
    url: actionAtlas, columns: edges[edges.length - 1] / size, rows: 992 / size,
    column: (left - margin) / size, row: (top - inset) / size,
    clipSide: (margin + 1) / size, clipTop: inset / size,
  }];
}

function walkStep(frame: number) {
  return ((Math.floor(frame) % 4) + 4) % 4;
}

const poseCanvasCache = new Map<string, Promise<HTMLCanvasElement>>();
const imageCache = new Map<string, Promise<HTMLImageElement>>();

function imageAt(url: string) {
  let image = imageCache.get(url);
  if (!image) {
    image = new Promise((resolve, reject) => {
      const source = new Image();
      source.onload = () => resolve(source);
      source.onerror = () => reject(new Error(`Não foi possível carregar a ilustração ${url}.`));
      source.src = url;
    });
    imageCache.set(url, image);
  }
  return image;
}

export function catPoseCanvas(id: CatId, pose: CatPose, frame = 0, flipped = false) {
  const step = pose === 'walk' ? walkStep(frame) : 0;
  const kind = festival();
  const key = `${kind}:${id}:${pose}:${step}:${flipped}`;
  let pending = poseCanvasCache.get(key);
  if (pending) return pending;
  // CSS lists the nearest layer first. Canvas paints from back to front.
  const layers = poseLayers(kind, id, pose, step).reverse();
  pending = Promise.all(layers.map(layer => imageAt(layer.url))).then(images => {
    const canvas = document.createElement('canvas');
    const outputSize = 384;
    canvas.width = outputSize;
    canvas.height = outputSize;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Não foi possível desenhar a pose do gato.');

    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = 'high';
    if (flipped) {
      context.translate(outputSize, 0);
      context.scale(-1, 1);
    }
    for (const [i, layer] of layers.entries()) {
      const { column, row, columns, rows, clipSide = 0, clipTop = 0 } = layer;
      if (clipSide || clipTop) {
        context.beginPath();
        context.rect(outputSize * clipSide, outputSize * clipTop,
          outputSize * (1 - clipSide * 2), outputSize * (1 - clipTop));
        context.clip();
      }
      context.drawImage(images[i], -column * outputSize, -row * outputSize, columns * outputSize, rows * outputSize);
    }
    return canvas;
  }).catch(error => {
    poseCanvasCache.delete(key);
    throw error;
  });
  poseCanvasCache.set(key, pending);
  return pending;
}

function percent(n: number) { return `${n * 100}%`; }

export function catPoseStyle(id: CatId, pose: CatPose, frame?: number) {
  const kind = festival();
  const first = catFrameStyle(kind, id, pose, frame ?? 0);
  if (pose !== 'walk' || frame !== undefined) return first;

  // Keep the CSS cycle in sync with the map's four frames.
  return {
    ...first,
    '--stride-1': catFrameStyle(kind, id, pose, 1).backgroundPosition,
    '--stride-2': catFrameStyle(kind, id, pose, 2).backgroundPosition,
    '--stride-3': catFrameStyle(kind, id, pose, 3).backgroundPosition,
  };
}

function catFrameStyle(kind: Festival | null, id: CatId, pose: CatPose, frame: number): CSSProperties {
  const layers = poseLayers(kind, id, pose, walkStep(frame));
  const { clipSide = 0, clipTop = 0 } = layers[0];
  return {
    backgroundImage: layers.map(layer => `url("${layer.url}")`).join(', '),
    backgroundSize: layers.map(layer => `${percent(layer.columns)} ${percent(layer.rows)}`).join(', '),
    backgroundPosition: layers.map(({ column, row, columns, rows }) =>
      `${percent(column / (columns - 1))} ${percent(row / (rows - 1))}`).join(', '),
    clipPath: clipSide || clipTop ? `inset(${percent(clipTop)} ${percent(clipSide)} 0)` : 'none',
  };
}
