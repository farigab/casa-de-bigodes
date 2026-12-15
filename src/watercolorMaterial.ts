import type { Material } from 'three';

export function applyWatercolor(material: Material) {
  material.onBeforeCompile = shader => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 watercolorPosition;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nwatercolorPosition = position;');

    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 watercolorPosition;

        float paperFibers(vec2 point) {
          vec3 seed = fract(vec3(point.xyx) * 0.1031);
          seed += dot(seed, seed.yzx + 33.33);
          return fract((seed.x + seed.y) * seed.z);
        }
      `)
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 pigment = watercolorPosition * 5.0;
        float wash = sin(pigment.x + sin(pigment.y * 1.7))
          * cos(pigment.z + pigment.y * 1.3) * 0.5 + 0.5;
        float pool = smoothstep(0.55, 0.91, wash);
        float fibers = paperFibers(floor(gl_FragCoord.xy));
        vec3 paint = diffuseColor.rgb * vec3(0.90, 0.86, 0.90);
        vec3 paper = vec3(1.0, 0.90, 0.72);
        diffuseColor.rgb = mix(paint, paper, 0.035 + wash * 0.085 + fibers * 0.035);
        diffuseColor.rgb *= 1.0 - pool * 0.08;
      `);
  };
}
