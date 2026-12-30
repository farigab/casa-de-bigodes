import { festival } from './christmasCats.ts';
import { useEffect, useRef, useState } from 'react';
import { catPoseStyle } from './catArt.ts';
import * as T from 'three';
import { applyWatercolor, loadPigment } from './watercolorMaterial.ts';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { clone as cloneSkinned } from 'three/addons/utils/SkeletonUtils.js';
import { cats, type CatId } from './catalog.ts';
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
type Facing = 'front' | 'left' | 'right';

const modelFacing: Record<CatId, { front: number; leftTurn: number }> = {
  canela: { front: 0, leftTurn: -1 },
  nina: { front: Math.PI / 2, leftTurn: -1 },
  bento: { front: Math.PI / 2, leftTurn: -1 },
  eclipse: { front: 0, leftTurn: 1 },
  nuvem: { front: Math.PI / 2, leftTurn: -1 },
  pingo: { front: 0, leftTurn: 1 },
  moka: { front: 0, leftTurn: 1 },
  salem: { front: 0, leftTurn: 1 },
};

export function CatPlayModel({ id, pose, facing }: { id: CatId; pose: Pose; facing: Facing }) {
  const festive = festival();
  const host = useRef<HTMLSpanElement>(null);
  const [painted, setPainted] = useState<CatId>();
  const poseRef = useRef(pose);
  const facingRef = useRef(facing);
  useEffect(() => { poseRef.current = pose; }, [pose]);
  useEffect(() => { facingRef.current = facing; }, [facing]);

  useEffect(() => {
    const element = host.current;
    // The painted poses keep the game playable without downloading a large GLB.
    const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
    if (!element || festive || connection?.saveData) return;
    let renderer: T.WebGLRenderer;
    try {
      renderer = new T.WebGLRenderer({ alpha: true, antialias: true });
    } catch {
      return; // The illustrated pose also works without WebGL.
    }
    const scene = new T.Scene();
    const pigment = loadPigment();
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    scene.background = null;
    scene.add(new T.HemisphereLight(0xf7f3e9, 0x88899e, 2.05));
    const key = new T.DirectionalLight(0xffe6c6, 2.15);
    key.position.set(-2.5, 4, 5);
    scene.add(key);
    const camera = new T.PerspectiveCamera(28, 1, .1, 30);
    camera.position.set(0, .88, 2.8);
    camera.lookAt(0, .48, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = T.SRGBColorSpace;
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.setAttribute('aria-hidden', 'true');
    element.replaceChildren(renderer.domElement);
    const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
    let disposed = false;
    let firstFrame = true;
    const onContextLost = () => {
      firstFrame = true;
      setPainted(undefined);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    let model: T.Object3D | undefined;
    const facingRoot = new T.Group();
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
          const clones = materials.map(material => {
            const painted = material.clone();
            applyWatercolor(painted, pigment, true);
            return painted;
          });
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
      if (mixer && !reducedMotion.matches) {
        const next = poseRef.current === 'walk' ? walk : idle;
        if (next && next !== active) {
          next.reset().fadeIn(.18).play();
          active?.fadeOut(.18);
          active = next;
        }
        mixer.update(dt);
      }
      const calibration = modelFacing[id];
      facingRoot.rotation.y = facingRef.current === 'front' ? calibration.front
        : calibration.front + calibration.leftTurn * (facingRef.current === 'left' ? 1 : -1) * Math.PI / 2;
      if (!model || renderer.getContext().isContextLost()) return;
      renderer.render(scene, camera);
      if (firstFrame) {
        firstFrame = false;
        setPainted(id);
      }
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
      pigment.dispose();
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [id, festive]);

  return <span className={`cat-play-model cat-play-model--${pose}`} role="img" aria-label={cats[id].name}>
    {(festive || painted !== id) && <span className="cat-play-illustration"
      style={{ ...catPoseStyle(id, pose), transform: facing === 'left' ? 'scaleX(-1)' : undefined }} />}
    <span ref={host} className="cat-play-mesh" />
  </span>;
}
