import baysit from './assets/virada/sit.webp';
import bayrest from './assets/virada/rest.webp';
import bayplay from './assets/virada/play.webp';
import baywalk from './assets/virada/caminhada-completa.webp';
import carnavalSit from './assets/carnaval/sit.webp';
import carnavalRest from './assets/carnaval/rest.webp';
import carnavalPlay from './assets/carnaval/play.webp';
import carnavalWalk from './assets/carnaval/caminhada-completa.webp';
import pascoaSit from './assets/pascoa/sit.webp';
import pascoaRest from './assets/pascoa/rest.webp';
import pascoaPlay from './assets/pascoa/play.webp';
import pascoaWalk from './assets/pascoa/caminhada-completa.webp';
import juninaSit from './assets/junina/sit.webp';
import juninaRest from './assets/junina/rest.webp';
import juninaPlay from './assets/junina/play.webp';
import juninaWalk from './assets/junina/caminhada-completa.webp';
import halloweenSit from './assets/halloween/sit.webp';
import halloweenRest from './assets/halloween/rest.webp';
import halloweenPlay from './assets/halloween/play.webp';
import halloweenWalk from './assets/halloween/caminhada-completa.webp';
import sit from './assets/natal/sit.webp';
import eat from './assets/natal/eat.webp';
import sniff from './assets/natal/sniff.webp';
import paw from './assets/natal/paw.webp';
import curl from './assets/natal/curl.webp';
import lie from './assets/natal/lie.webp';
import christmasWalk from './assets/natal/caminhada-completa.webp';
import { festival, type Festival } from './christmasCats.ts';
import { catIds, type CatId } from './catalog.ts';
import catAtlas from './assets/retratos.webp';
import houseWalk from './assets/caminhada-completa.webp';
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
type PoseFrame = {
  url: string; column: number; row: number; columns: number; rows: number;
  clipSide?: number; clipTop?: number;
};

export const walkFrames = 8;

function poseFrame(kind: Festival | null, id: CatId, pose: CatPose, step: number): PoseFrame {
  const [column, row] = catSpriteCell[id];
  const portrait = { column, row, columns: 4, rows: 2 };
  if (pose === 'walk') {
    // A whole cat per frame keeps the shoulders, hips and tail on the same pixel grid.
    const url = kind === 'christmas' ? christmasWalk : kind ? festivalPoses[kind].walk : houseWalk;
    return { url, column: step, row: row * 4 + column, columns: walkFrames, rows: 8 };
  }
  if (kind === 'christmas') return { ...portrait, url: christmasPoses[pose] };
  if (kind) {
    const atlas = festivalPoses[kind];
    if (pose === 'sit') return { ...portrait, url: atlas.sit };
    const url = pose === 'paw' || pose === 'lie' ? atlas.play : atlas.rest;
    const second = Number(['lie', 'eat', 'sniff'].includes(pose));
    return { url, column, row: row + 2 * second, columns: 4, rows: 4 };
  }
  if (pose === 'sit' || pose === 'eat') {
    return { ...portrait, url: pose === 'sit' ? catAtlas : eatingAtlas };
  }

  const i = catIds.indexOf(id);
  const edges = pose === 'paw' ? pawColumns : actionColumns;
  const [top, bottom] = actionRows[pose];
  const left = edges[i], right = edges[i + 1];
  const size = Math.max(right - left, bottom - top);
  const margin = (size - right + left) / 2;
  const inset = size - bottom + top;
  return {
    url: actionAtlas, columns: edges[edges.length - 1] / size, rows: 992 / size,
    column: (left - margin) / size, row: (top - inset) / size,
    clipSide: (margin + 1) / size, clipTop: inset / size,
  };
}

export function walkStep(frame: number) {
  return ((Math.floor(frame) % walkFrames) + walkFrames) % walkFrames;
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
  const frameData = poseFrame(kind, id, pose, step);
  pending = imageAt(frameData.url).then(image => {
    const canvas = document.createElement('canvas');
    const outputSize = pose === 'walk' ? 256 : 384;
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
    const { column, row, columns, rows, clipSide = 0, clipTop = 0 } = frameData;
    if (clipSide || clipTop) {
      context.beginPath();
      context.rect(outputSize * clipSide, outputSize * clipTop,
        outputSize * (1 - clipSide * 2), outputSize * (1 - clipTop));
      context.clip();
    }
    const w = image.naturalWidth / columns, h = image.naturalHeight / rows;
    context.drawImage(image, column * w, row * h, w, h, 0, 0, outputSize, outputSize);
    return canvas;
  }).catch(error => {
    poseCanvasCache.delete(key);
    throw error;
  });
  poseCanvasCache.set(key, pending);
  return pending;
}

function percent(n: number) { return `${n * 100}%`; }

export function catPoseStyle(id: CatId, pose: CatPose, frame = 0): CSSProperties {
  const { url, column, row, columns, rows, clipSide = 0, clipTop = 0 } = poseFrame(festival(), id, pose, walkStep(frame));
  return {
    backgroundImage: `url("${url}")`,
    backgroundSize: `${percent(columns)} ${percent(rows)}`,
    backgroundPosition: `${percent(column / (columns - 1))} ${percent(row / (rows - 1))}`,
    clipPath: clipSide || clipTop ? `inset(${percent(clipTop)} ${percent(clipSide)} 0)` : 'none',
  };
}
