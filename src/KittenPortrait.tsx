import type { KittenAppearance } from './game.ts';

export type KittenStage = 'newborn' | 'kitten' | 'juvenile' | 'adult';

export function KittenPortrait({ appearance, name, stage = 'newborn' }: {
  appearance: KittenAppearance; name: string; stage?: KittenStage;
}) {
  const stageIndex = (['newborn', 'kitten', 'juvenile', 'adult'] as const).indexOf(stage);
  const sizes = [
    { bodyX: 29, bodyY: 30, head: 36, eye: 4.2, ear: 1.13 },
    { bodyX: 33, bodyY: 34, head: 34, eye: 3.9, ear: 1.06 },
    { bodyX: 38, bodyY: 38, head: 32, eye: 3.5, ear: 1 },
    { bodyX: 43, bodyY: 41, head: 30, eye: 3.2, ear: .94 },
  ][stageIndex];
  const labels: Record<KittenStage, string> = {
    newborn: 'recém-nascido', kitten: 'filhote', juvenile: 'jovem', adult: 'adulto',
  };
  const seed = appearance.seed >>> 0;
  const clip = `kitten-shape-${seed}`;
  const texture = `kitten-texture-${seed}`;
  const shift = seed % 9;
  const leftEyeX = 90 - sizes.head * .36;
  const rightEyeX = 90 + sizes.head * .36;
  const markings = appearance.pattern === 'tabby' ? <>
    <path d={`M${78 + shift % 4} 112q-8 9-9 19m22-20q-3 10-1 17m13-16q8 8 8 17`} />
    <path d={`M${78 + shift % 3} 60q5 7 10 1m5-1q5 6 10 0m-31 8q6 5 10 1m20-1q5 5 10 0`} />
  </> : appearance.pattern === 'points' ? <>
    <path d="M56 74q10-14 27-11l-2 21q-11 10-27 2Zm68 0q-10-14-27-11l2 21q11 10 27 2Z" />
    <path d="M77 113q13 9 26 0l9 34q-21 10-44 0Z" />
  </> : appearance.pattern === 'patches' ? <>
    <path d={`M54 ${113 + shift}q10-12 25-4l-7 17q-12 7-20-3Zm48-5q13-9 22 3l-7 15q-12 1-15-18Z`} />
    <path d="M72 59q8 5 14-1m14 0q8 5 14-1" />
  </> : appearance.pattern === 'rosettes' ? <>
    {[0, 1, 2, 3, 4].map(i => <ellipse key={i} cx={68 + ((seed >>> (i + 2)) % 7) + (i % 2) * 38}
      cy={117 + Math.floor(i / 2) * 12} rx="5" ry="3.5" />)}
    <path d="M77 61q6 6 12 0m5 0q6 6 12 0" />
  </> : appearance.pattern === 'tuxedo' ? <>
    <path d="M77 103q13 9 26 0l13 43q-25 13-52 0Z" />
    <path d="M76 77q14 8 28 0" />
  </> : null;
  const tailPath = seed % 2 === 0
    ? 'M113 137c26 14 39 1 31-12-5-8-17-5-17 2 0 5 7 7 10 3'
    : 'M67 140c-25 13-37-1-28-14 5-7 16-4 15 3-1 5-7 6-10 2';

  return <svg className={`kitten-portrait kitten-portrait--${stage}`} viewBox="0 0 180 180" role="img"
    aria-label={`${name}, ${labels[stage]}`}>
    <defs>
      <linearGradient id={`${clip}-fur`} x1="0" y1="0" x2=".8" y2="1">
        <stop stopColor={appearance.coat} />
        <stop offset="1" stopColor={appearance.accent} stopOpacity=".5" />
      </linearGradient>
      <clipPath id={clip}>
        <ellipse cx="90" cy="125" rx={sizes.bodyX} ry={sizes.bodyY} />
        <ellipse cx="90" cy="78" rx={sizes.head} ry={sizes.head * .88} />
        <path d={`M${90 - sizes.head * .82} 63 58 34q3-8 10-1l22 19m0 11 22-30q7-7 10 1l-5 35`} />
      </clipPath>
      <filter id={texture} x="-8%" y="-8%" width="116%" height="116%">
        <feTurbulence type="fractalNoise" baseFrequency=".055" numOctaves="2" seed={seed % 31} result="pigment" />
        <feDisplacementMap in="SourceGraphic" in2="pigment" scale="1.15" xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </defs>

    <ellipse cx="90" cy="157" rx="48" ry="6" fill="#665b48" opacity=".12" />
    <path d={tailPath} fill="none" stroke={appearance.coat} strokeWidth="13" strokeLinecap="round" opacity=".94" />
    <path d={tailPath} fill="none" stroke={appearance.accent} strokeWidth="3" strokeLinecap="round" opacity=".45" />

    <g filter={`url(#${texture})`}>
      <ellipse cx="90" cy="126" rx={sizes.bodyX} ry={sizes.bodyY} fill={`url(#${clip}-fur)`}
        stroke="#685846" strokeOpacity=".28" strokeWidth="1.5" />
      <path d={`M71 143q2-17 14-17 7 0 5 18m5 0q-2-18 7-18 12 0 14 17`} fill="none"
        stroke={appearance.accent} strokeWidth="11" strokeLinecap="round" opacity=".9" />
      <path d="M75 102q15 9 30 0l10 34q-25 14-50 0Z" fill={appearance.accent} opacity={appearance.pattern === 'tuxedo' ? '.9' : '.62'} />
      <path d="M66 50 58 34q-3-7 4-3l24 22m28 0 24-25q6-5 4 4l-8 22" fill={appearance.coat}
        stroke="#685846" strokeOpacity=".4" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="m67 43 12 13-16 3Zm46 13 14-15 3 18Z" fill="#d89c94" opacity=".68" />
      <ellipse cx="90" cy="78" rx={sizes.head} ry={sizes.head * .88} fill={`url(#${clip}-fur)`}
        stroke="#685846" strokeOpacity=".38" strokeWidth="1.6" />
      <g clipPath={`url(#${clip})`} fill={appearance.accent} stroke={appearance.accent} strokeLinecap="round" strokeLinejoin="round" opacity=".8">
        {markings}
        <path d="M58 89q8 9 18 2m46-2q-8 9-18 2" opacity=".65" />
      </g>
    </g>

    <g transform={`rotate(${(seed % 7) - 3} 90 78)`}>
      <path d={`M${leftEyeX - 5} 75q5-6 10 0m${sizes.head * .72 - 2} 0q5-6 10 0`} fill="none"
        stroke="#665342" strokeWidth="1.7" strokeLinecap="round" />
      <ellipse cx={leftEyeX} cy="81" rx={sizes.eye} ry={sizes.eye * 1.28} fill={appearance.eyes} />
      <ellipse cx={rightEyeX} cy="81" rx={sizes.eye} ry={sizes.eye * 1.28} fill={appearance.eyes} />
      <ellipse cx={leftEyeX + 1} cy="80" rx="1.15" ry="1.65" fill="#fffaf0" opacity=".9" />
      <ellipse cx={rightEyeX + 1} cy="80" rx="1.15" ry="1.65" fill="#fffaf0" opacity=".9" />
      <path d="M86 94q4-4 8 0l-4 4Z" fill="#b87572" />
      <path d="M90 98q-5 7-10 2m10-2q5 7 10 2" fill="none" stroke="#665342" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M78 96 58 92m20 10-21 2m45-8 20-4m-20 10 21 2" fill="none" stroke="#84745f" strokeWidth=".8" strokeLinecap="round" opacity=".8" />
    </g>
    <path d="M70 151q7 3 14 0m12 0q7 3 14 0" fill="none" stroke="#fff8e8" strokeWidth="2" strokeLinecap="round" opacity=".85" />
  </svg>;
}
