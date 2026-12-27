import baysit from './assets/virada/sit.webp';
import bayrest from './assets/virada/rest.webp';
import bayplay from './assets/virada/play.webp';
import baywalk from './assets/virada/walk.webp';
import carnavalSit from './assets/carnaval/sit.webp';
import carnavalRest from './assets/carnaval/rest.webp';
import carnavalPlay from './assets/carnaval/play.webp';
import carnavalWalk from './assets/carnaval/walk.webp';
import pascoaSit from './assets/pascoa/sit.webp';
import pascoaRest from './assets/pascoa/rest.webp';
import pascoaPlay from './assets/pascoa/play.webp';
import pascoaWalk from './assets/pascoa/walk.webp';
import juninaSit from './assets/junina/sit.webp';
import juninaRest from './assets/junina/rest.webp';
import juninaPlay from './assets/junina/play.webp';
import juninaWalk from './assets/junina/walk.webp';
import halloweenSit from './assets/halloween/sit.webp';
import halloweenRest from './assets/halloween/rest.webp';
import halloweenPlay from './assets/halloween/play.webp';
import halloweenWalk from './assets/halloween/walk.webp';
import sit from './assets/natal/sit.webp';
import eat from './assets/natal/eat.webp';
import sniff from './assets/natal/sniff.webp';
import paw from './assets/natal/paw.webp';
import curl from './assets/natal/curl.webp';
import lie from './assets/natal/lie.webp';
import walk0 from './assets/natal/walk0.webp';
import walk1 from './assets/natal/walk1.webp';
import { festival, type Festival } from './christmasCats.ts';
import { catIds, type CatId } from './catalog.ts';
import catAtlas from './assets/retratos.webp';
import walkAtlas from './assets/cats-walk-cycle.png';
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
const walkColumns = [0, 228, 449, 677, 886, 1135, 1333, 1559, 1774];
const poseImages = { sit: catAtlas, walk: walkAtlas, paw: actionAtlas, sniff: actionAtlas, eat: eatingAtlas, curl: actionAtlas, lie: actionAtlas } as const;
const christmasPoses = { sit, eat, sniff, paw, curl, lie };

const festivalPoses = {
  carnaval: { sit: carnavalSit, walk: carnavalWalk, play: carnavalPlay, rest: carnavalRest },
  pascoa: { sit: pascoaSit, walk: pascoaWalk, play: pascoaPlay, rest: pascoaRest },
  newYear: { sit: baysit, walk: baywalk, play: bayplay, rest: bayrest },
  junina: { sit: juninaSit, walk: juninaWalk, play: juninaPlay, rest: juninaRest },
  halloween: { sit: halloweenSit, walk: halloweenWalk, play: halloweenPlay, rest: halloweenRest },
};

function festivalCell(kind: Festival, id: CatId, pose: CatPose, step: number) {
  const [column, row] = catSpriteCell[id];
  if (kind !== 'christmas') {
    const atlas = festivalPoses[kind];
    const url = pose === 'sit' ? atlas.sit : pose === 'walk' ? atlas.walk
      : pose === 'paw' || pose === 'lie' ? atlas.play : atlas.rest;
    const second = pose === 'walk' ? step % 2 : Number(['lie', 'eat', 'sniff'].includes(pose));
    return { url, column, row: row + 2 * second, rows: pose === 'sit' ? 2 : 4 };
  }
  return pose === 'walk'
    ? { url: row === 0 ? walk0 : walk1, column, row: step, rows: 4 }
    : { url: christmasPoses[pose], column, row, rows: 2 };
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
  const step = pose === 'walk' ? ((Math.floor(frame) % 4) + 4) % 4 : 0;
  const kind = festival();
  const cell = kind ? festivalCell(kind, id, pose, step) : null;
  const key = `${cell?.url}:${id}:${pose}:${step}:${flipped}`;
  let pending = poseCanvasCache.get(key);
  if (pending) return pending;
  pending = imageAt(cell?.url ?? poseImages[pose]).then(image => {
    const canvas = document.createElement('canvas');
    const outputSize = 384;
    canvas.width = outputSize;
    canvas.height = outputSize;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Não foi possível desenhar a pose do gato.');

    let sourceSize: number, sourceX: number, sourceY: number;
    let clipSide = 0, clipTop = 0;
    if (cell) {
      sourceSize = image.width / 4;
      sourceX = cell.column * sourceSize;
      sourceY = cell.row * sourceSize;
    } else if (pose === 'sit' || pose === 'eat') {
      const [column, row] = catSpriteCell[id];
      sourceSize = Math.min(image.width / 4, image.height / 2);
      sourceX = column * image.width / 4 + (image.width / 4 - sourceSize) / 2;
      sourceY = row * image.height / 2 + image.height / 2 - sourceSize;
    } else if (pose === 'walk') {
      const column = catIds.indexOf(id);
      sourceSize = 249;
      const rowHeight = image.height / 4;
      const top = step * rowHeight;
      const left = walkColumns[column], right = walkColumns[column + 1];
      const margin = (sourceSize - right + left) / 2;
      sourceX = left - margin;
      sourceY = top - (sourceSize - rowHeight);
      clipSide = (margin + 5) / sourceSize;
      clipTop = (sourceSize - rowHeight) / sourceSize;
    } else {
      const column = catIds.indexOf(id);
      const columns = pose === 'paw' ? pawColumns : actionColumns;
      const [top, bottom] = actionRows[pose];
      const left = columns[column], right = columns[column + 1];
      sourceSize = Math.max(right - left, bottom - top);
      const margin = (sourceSize - right + left) / 2;
      sourceX = left - margin;
      sourceY = top - (sourceSize - bottom + top);
      clipSide = (margin + 1) / sourceSize;
      clipTop = (sourceSize - bottom + top) / sourceSize;
    }

    const scale = outputSize / sourceSize;
    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = 'high';
    if (flipped) {
      context.translate(outputSize, 0);
      context.scale(-1, 1);
    }
    if (clipSide || clipTop) {
      context.beginPath();
      context.rect(outputSize * clipSide, outputSize * clipTop,
        outputSize * (1 - clipSide * 2), outputSize * (1 - clipTop));
      context.clip();
    }
    context.drawImage(image, -sourceX * scale, -sourceY * scale, image.width * scale, image.height * scale);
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

  // CSS must use the same frames as the map. Some sheets alternate two
  // strides with a different cat in the row between them.
  return {
    ...first,
    '--stride-1': catFrameStyle(kind, id, pose, 1).backgroundPosition,
    '--stride-2': catFrameStyle(kind, id, pose, 2).backgroundPosition,
    '--stride-3': catFrameStyle(kind, id, pose, 3).backgroundPosition,
  };
}

function catFrameStyle(kind: Festival | null, id: CatId, pose: CatPose, frame: number): CSSProperties {
  const [column, row] = catSpriteCell[id];
  if (kind) {
    const cell = festivalCell(kind, id, pose, ((Math.floor(frame) % 4) + 4) % 4);
    return {
      backgroundImage: `url("${cell.url}")`,
      backgroundSize: `400% ${cell.rows * 100}%`,
      backgroundPosition: `${percent(column / 3)} ${percent(cell.row / (cell.rows - 1))}`,
      clipPath: 'none',
    };
  }
  if (pose === 'sit' || pose === 'eat') {
    return {
      backgroundImage: `url("${pose === 'sit' ? catAtlas : eatingAtlas}")`,
      backgroundSize: '400% 200%',
      backgroundPosition: `${percent(column / 3)} ${percent(row)}`,
      clipPath: 'none',
    };
  }

  const walking = pose === 'walk';
  const i = catIds.indexOf(id);
  const columns = walking ? walkColumns : pose === 'paw' ? pawColumns : actionColumns;
  const width = columns[columns.length - 1];
  const height = walking ? 887 : 992;
  const stride = height / 4;
  const step = ((Math.floor(frame) % 4) + 4) % 4;
  const [top, bottom] = walking ? [stride * step, stride * (step + 1)] : actionRows[pose];
  const left = columns[i], right = columns[i + 1];
  // Use the widest stride for every walk frame and align paws to the bottom.
  const size = walking ? 249 : Math.max(right - left, bottom - top);
  const margin = (size - right + left) / 2;
  const inset = size - bottom + top;
  // Neighbouring tails and noses overlap by up to four pixels across strides.
  const trim = walking ? 5 : 1;
  return {
    backgroundImage: `url("${walking ? walkAtlas : actionAtlas}")`,
    backgroundSize: `${percent(width / size)} ${percent(height / size)}`,
    backgroundPosition: `${percent((left - margin) / (width - size))} ${percent((top - inset) / (height - size))}`,
    clipPath: `inset(${percent(inset / size)} ${percent((margin + trim) / size)} 0)`,
  };
}
