import * as T from 'three';
import type { Models } from './houseModels.ts';

// All fairy lights share a single batch. Only the larger pools of light
// need to illuminate surrounding meshes.
export function villageLights(m: Models, village: T.Group) {
  const bulbs: number[] = [], tints: number[] = [];
  const windows = m.trackMaterial(new T.MeshToonMaterial({
    color: '#efbb75', emissive: '#ffac45',
  }));
  const pools = [[-10, 3, -6], [0, 3, -6], [10, 3, -6], [0, 3.6, 8.7]].map(([x, y, z]) => {
    const light = new T.PointLight('#ffbd77', 0, 11);
    light.position.set(x, y, z);
    village.add(light);
    return light;
  });

  function bulb(x: number, y: number, z: number, size: number, color: string, phase = -1) {
    bulbs.push(x, y, z, size);
    tints.push(...new T.Color(color).toArray(), phase);
  }

  function finish() {
    const geometry = m.trackGeometry(new T.InstancedBufferGeometry());
    geometry.setAttribute('position', new T.Float32BufferAttribute([-1,-1,0, 1,-1,0, 1,1,0, -1,1,0], 3));
    geometry.setIndex([0, 1, 2, 0, 2, 3]);
    geometry.setAttribute('bulb', new T.InstancedBufferAttribute(new Float32Array(bulbs), 4));
    geometry.setAttribute('tint', new T.InstancedBufferAttribute(new Float32Array(tints), 4));
    geometry.instanceCount = bulbs.length / 4;
    const uniforms = { time: { value: 0 }, night: { value: 0 }, motion: { value: 0 } };
    const material = m.trackMaterial(new T.ShaderMaterial({
      transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms,
      vertexShader: `
        attribute vec4 bulb, tint;
        varying vec2 local;
        varying vec3 hue;
        varying float power;
        uniform float time, motion, night;
        void main() {
          vec4 center = modelViewMatrix * vec4(bulb.xyz, 1.);
          center.xy += position.xy * bulb.w;
          center.z += .16;
          local = position.xy;
          float wave = .5 + .5 * sin(2.25 * time + tint.w);
          float pulse = tint.w < 0. ? .7 : mix(.78, .12 + .88 * wave * wave, motion);
          power = pulse * (.16 + .84 * night);
          hue = tint.rgb;
          gl_Position = projectionMatrix * center;
        }`,
      fragmentShader: `
        varying vec2 local;
        varying vec3 hue;
        varying float power;
        void main() {
          float r = dot(local, local);
          float glow = .43 * exp(-6. * r) + 1.05 * exp(-82. * r);
          vec3 color = mix(hue, vec3(1.), .58 * exp(-78. * r));
          gl_FragColor = vec4(color, power * glow);
          #include <colorspace_fragment>
        }`,
    }));
    const batch = new T.Mesh(geometry, material);
    batch.frustumCulled = false;
    batch.raycast = () => {};
    village.add(batch);
    village.userData.updateLights = (time: number, daylight: number, reduced: boolean) => {
      const night = 1 - daylight;
      uniforms.time.value = time;
      uniforms.night.value = night;
      uniforms.motion.value = reduced ? 0 : 1;
      windows.emissiveIntensity = .1 + night * .84;
      for (const light of pools) light.intensity = night * 27;
    };
  }
  return { bulb, windows, finish };
}
