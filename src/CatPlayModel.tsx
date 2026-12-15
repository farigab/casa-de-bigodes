import { useEffect, useRef } from 'react';
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { clone as cloneSkinned } from 'three/addons/utils/SkeletonUtils.js';
import type { CatId } from './catalog.ts';
import canelaModelUrl from './assets/canela_model.glb?url';
import ninaModelUrl from './assets/nina_model.glb?url';
import bentoModelUrl from './assets/bento_model.glb?url';
import eclipseModelUrl from './assets/eclipse_model.glb?url';
import nuvemModelUrl from './assets/nuvem_model.glb?url';
import pingoModelUrl from './assets/pingo_model_optimized.glb?url';
import mokaModelUrl from './assets/moka_model.glb?url';
import salemModelUrl from './assets/salem_model.glb?url';

const modelUrls: Record<CatId, string> = {
  canela: canelaModelUrl, nina: ninaModelUrl, bento: bentoModelUrl, eclipse: eclipseModelUrl,
  nuvem: nuvemModelUrl, pingo: pingoModelUrl, moka: mokaModelUrl, salem: salemModelUrl,
};

type Pose = 'sit' | 'walk' | 'paw';

export function CatPlayModel({ id, pose, facingLeft }: { id: CatId; pose: Pose; facingLeft: boolean }) {
  const host = useRef<HTMLSpanElement>(null);
  const poseRef = useRef(pose);
  const facingRef = useRef(facingLeft);
  useEffect(() => { poseRef.current = pose; }, [pose]);
  useEffect(() => { facingRef.current = facingLeft; }, [facingLeft]);

  useEffect(() => {
    const element = host.current;
    if (!element) return;
    const scene = new T.Scene();
    scene.background = null;
    scene.add(new T.HemisphereLight(0xfff7e9, 0x766b59, 2.1));
    const key = new T.DirectionalLight(0xffffff, 2.4);
    key.position.set(-2.5, 4, 5);
    scene.add(key);
    const camera = new T.PerspectiveCamera(28, 1, .1, 30);
    camera.position.set(0, .88, 2.8);
    camera.lookAt(0, .48, 0);
    const renderer = new T.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = T.SRGBColorSpace;
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.setAttribute('aria-hidden', 'true');
    element.replaceChildren(renderer.domElement);
    const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
    let disposed = false;
    let model: T.Object3D | undefined;
    const facingRoot = new T.Group();
    // These cat assets are authored side-on (forward is local -X).
    // Turn them toward the scene camera before mirroring for left/right movement.
    facingRoot.rotation.y = Math.PI / 2;
    scene.add(facingRoot);
    let mixer: T.AnimationMixer | undefined;
    let idle: T.AnimationAction | undefined;
    let walk: T.AnimationAction | undefined;
    let active: T.AnimationAction | undefined;
    let frame = 0;
    let previous = 0;
    const resize = () => {
      const { width, height } = element.getBoundingClientRect();
      if (!width || !height) return;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(element);
    resize();
    void loader.loadAsync(modelUrls[id]).then(gltf => {
      if (disposed) return;
      const instance = cloneSkinned(gltf.scene);
      model = instance;
      const bounds = new T.Box3().setFromObject(instance);
      const size = bounds.getSize(new T.Vector3());
      const center = bounds.getCenter(new T.Vector3());
      const fit = .96 / Math.max(.001, size.y);
      instance.scale.setScalar(fit);
      instance.position.set(-center.x * fit, -bounds.min.y * fit, -center.z * fit);
      instance.traverse(object => {
        if (object instanceof T.Mesh) {
          object.castShadow = true;
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          const clones = materials.map(material => material.clone());
          object.material = Array.isArray(object.material) ? clones : clones[0];
        }
      });
      const centeredModel = new T.Group();
      centeredModel.add(instance);
      facingRoot.add(centeredModel);
      if (gltf.animations.length) {
        mixer = new T.AnimationMixer(instance);
        const walkClip = gltf.animations.find(clip => /walk|run|trot|locomotion/i.test(clip.name));
        const idleClip = gltf.animations.find(clip => /idle|sit|stand|rest/i.test(clip.name))
          ?? gltf.animations.find(clip => clip !== walkClip);
        idle = idleClip ? mixer.clipAction(idleClip) : undefined;
        walk = walkClip ? mixer.clipAction(walkClip) : idle;
        active = poseRef.current === 'walk' ? walk : idle;
        active?.play();
      }
    }).catch(error => console.error(`Não foi possível carregar o modelo 3D de ${id}.`, error));
    const animate = (time: number) => {
      frame = requestAnimationFrame(animate);
      const dt = previous ? Math.min(.05, (time - previous) / 1000) : .016;
      previous = time;
      if (mixer) {
        const next = poseRef.current === 'walk' ? walk : idle;
        if (next && next !== active) {
          next.reset().fadeIn(.18).play();
          active?.fadeOut(.18);
          active = next;
        }
        mixer.update(dt);
      }
      facingRoot.scale.x = facingRef.current ? -1 : 1;
      renderer.render(scene, camera);
    };
    frame = requestAnimationFrame(animate);
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      mixer?.stopAllAction();
      if (model) {
        model.traverse(object => {
          if (object instanceof T.Mesh) {
            const materials = Array.isArray(object.material) ? object.material : [object.material];
            materials.forEach(material => material.dispose());
          }
        });
      }
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [id]);

  return <span className={`cat-play-model cat-play-model--${pose}`} ref={host} role="img" aria-label={`Modelo 3D de ${id}`} />;
}
