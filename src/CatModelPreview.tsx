import { cats, type CatId } from './catalog.ts';
import { catPoseStyle } from './catArt.ts';

export function CatModelPreview({ id, pose = 'sit' }: { id: CatId; pose?: 'sit' | 'walk' }) {
  const style = catPoseStyle(id, pose);

  return <span className={`cat-model-preview cat-model-preview--illustrated cat-model-preview--${pose}`} role="img"
    aria-label={`Ilustração 2D de ${cats[id].name}${pose === 'walk' ? ' andando' : ' sentado'}`} style={style} />;
}
