import type { KittenAppearance } from './game.ts';

export function KittenPortrait({ appearance, name, stage = 'newborn' }: {
  appearance: KittenAppearance; name: string; stage?: 'newborn' | 'growing' | 'ready';
}) {
  const clip = `kitten-${appearance.seed.toString(16)}`;
  const shift = appearance.seed % 12;
  const markings = appearance.pattern === 'tabby' ? <>
    <path d={`M49 ${94 + shift}q10 8 18 0m-23 11q11 9 22 0m39-9q-9 8-17 0m22 11q-10 9-20 0`} />
    <path d="M71 57q6 5 10 0m7 0q6 5 10 0" />
  </> : appearance.pattern === 'points' ? <>
    <path d="m48 37 12 17-10 16-15-10Zm67 0-12 17 10 16 15-10Z" />
    <ellipse cx="82" cy="85" rx="15" ry="10" />
    <path d="M57 112q25 14 50 0" />
  </> : appearance.pattern === 'rosettes' ? <>
    {[0, 1, 2, 3, 4, 5].map((point, index) => {
      const x = 51 + (index % 3) * 22 + ((shift + index * 3) % 5);
      const y = 101 + Math.floor(index / 3) * 18;
      return <ellipse key={point} cx={x} cy={y} rx="5.5" ry="3.6" />;
    })}
    <path d="M72 55q6 5 10 0m7 0q6 5 10 0" />
  </> : appearance.pattern === 'tuxedo' ? <>
    <path d="M71 94q11-10 22 0l13 39q-22 15-48 0Z" />
    <path d="M69 77q13 8 26 0" />
  </> : appearance.pattern === 'patches' ? <>
    <path d={`M43 ${97 + shift}q13-13 27 0l-6 17q-16 4-21-17Zm48-5q17-12 25 5l-7 14q-15-2-18-19Z`} />
    <path d="M69 55q6 5 10 0m7 0q6 5 10 0" />
  </> : null;

  const stageLabel = stage === 'newborn' ? 'recém-nascido' : stage === 'growing' ? 'crescendo' : 'pronto para adoção';
  return <svg className={`kitten-portrait kitten-portrait--${stage}`} viewBox="0 0 164 164" role="img" aria-label={`Filhote ${name}, ${stageLabel}`}>
    <defs>
      <clipPath id={clip}>
        <path d="M44 123c-20 9-28 1-25-10 2-8 13-15 26-13 3-22 17-37 38-37s35 15 38 37c13-2 24 5 26 13 3 11-5 19-25 10l-4 20H47Z" />
        <path d="m48 74 2-34q1-7 7-2l19 16m40 20-2-34q-1-7-7-2L88 54" />
      </clipPath>
    </defs>
    <ellipse cx="83" cy="148" rx="48" ry="7" fill="#71634d" opacity=".14" />
    <path d="M44 123c-20 9-28 1-25-10 2-8 13-15 26-13" fill="none" stroke={appearance.coat} strokeWidth="12" strokeLinecap="round" />
    <path d="M44 123c-20 9-28 1-25-10 2-8 13-15 26-13 3-22 17-37 38-37s35 15 38 37c13-2 24 5 26 13 3 11-5 19-25 10l-4 20H47Z"
      fill={appearance.coat} stroke="#655543" strokeOpacity=".42" strokeWidth="1.7" />
    <path d="m48 74 2-34q1-7 7-2l19 16m40 20-2-34q-1-7-7-2L88 54" fill={appearance.coat} stroke="#655543" strokeOpacity=".42" strokeWidth="1.7" strokeLinejoin="round" />
    <g clipPath={`url(#${clip})`} fill={appearance.accent} stroke={appearance.accent} strokeLinecap="round" strokeLinejoin="round" opacity=".76">
      <path d="M47 129c15 8 56 8 72 0l-3 18H49Z" opacity=".6" />
      {markings}
      <ellipse cx="83" cy="69" rx="29" ry="15" opacity=".09" />
    </g>
    <path d="M68 78q6-5 12 0m7 0q6-5 12 0" fill="none" stroke="#594735" strokeWidth="1.8" strokeLinecap="round" />
    <ellipse cx="72" cy="83" rx="3.1" ry="4.1" fill={appearance.eyes} />
    <ellipse cx="94" cy="83" rx="3.1" ry="4.1" fill={appearance.eyes} />
    <path d="M80 92q3-3 6 0l-3 3Z" fill="#b8674a" />
    <path d="M83 95q-5 7-10 2m10-2q5 7 10 2" fill="none" stroke="#695442" strokeWidth="1.2" strokeLinecap="round" />
    <path d="M68 93 48 90m20 6-21 2m49-5 20-3m-20 6 21 2" fill="none" stroke="#84755e" strokeWidth=".8" strokeLinecap="round" opacity=".8" />
    <path d="M54 139q8 3 17 0m24 0q9 3 17 0" fill="none" stroke="#f7ecda" strokeWidth="2.5" strokeLinecap="round" opacity=".72" />
  </svg>;
}
