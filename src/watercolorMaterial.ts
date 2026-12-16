import { MirroredRepeatWrapping, TextureLoader, type Material, type Texture } from 'three';
import pigmentUrl from './assets/pigmento.webp';

export function loadPigment() {
  const pigment = new TextureLoader().load(pigmentUrl);
  pigment.wrapS = pigment.wrapT = MirroredRepeatWrapping;
  return pigment;
}

// Keep the wash on the surface as the camera moves. Only the paper grain belongs to the page.
export function applyWatercolor(material: Material, pigment: Texture, portrait = false) {
  material.onBeforeCompile = shader => {
    shader.uniforms.washMap = { value: pigment };
    shader.uniforms.portrait = { value: portrait ? 1 : 0 };
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec2 washUV;')
      .replace('#include <project_vertex>', `#include <project_vertex>
        vec4 brushPoint = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          brushPoint = instanceMatrix * brushPoint;
        #endif
        vec3 painted = (modelMatrix * brushPoint).xyz;
        washUV = (painted.xz + painted.y * vec2(0.37, -0.89)) * 0.135;
      `);

    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec2 washUV;
        uniform sampler2D washMap;
        uniform float portrait;
      `)
      .replace('#include <opaque_fragment>', `
        vec2 uvPaint = mix(washUV, gl_FragCoord.xy * .004, portrait);
        float pigment = texture2D(washMap, uvPaint).r;
        float tooth = texture2D(washMap, gl_FragCoord.xy / 620.).r;
        float value = dot(outgoingLight, vec3(.2126, .7152, .0722));
        float light = smoothstep(.06, .82, value);
        vec3 paper = vec3(1., .94, .80);
        vec3 shade = vec3(.52, .66, .77);
        vec3 underpaint = mix(shade, paper, light);
        vec3 paint = mix(outgoingLight, underpaint * value, mix(.24, .085, portrait));
        float edge = pow(1. - abs(normal.z), 3.);
        float pool = 1. - smoothstep(.24, .54, pigment);
        float density = (.6 - pigment) * 1.14 + pool * .16 + (.6 - tooth) * .58;
        paint *= 1. - density * mix(1., .28, portrait);
        paint *= 1. - edge * (.23 + .24 * pool);
        outgoingLight = max(paint, vec3(0.)) + shade * mix(.032, .012, portrait);
        #include <opaque_fragment>
      `);
  };
}
