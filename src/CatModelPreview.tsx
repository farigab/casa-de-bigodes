import { useEffect, useRef, useState } from 'react';
import type * as T from 'three';
import type { CatId } from './catalog.ts';
import type { Models as ModelsType } from './houseModels.ts';

export function CatModelPreview({ id }: { id: CatId }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const target = canvas.current;
    if (!target) return;
    let disposed = false;
    let frame = 0;
    let renderer: T.WebGLRenderer | undefined;
    let modelBuilder: ModelsType | undefined;
    let resizeObserver: ResizeObserver | undefined;
    setFallback(false);

    void Promise.all([import('three'), import('./houseModels.ts')]).then(([three, models]) => {
      if (disposed) return;
      try {
        const scene = new three.Scene();
        const camera = new three.PerspectiveCamera(32, 1, .1, 30);
        camera.position.set(2.8, 1.65, 3.6);
        camera.lookAt(0, .57, 0);
        renderer = new three.WebGLRenderer({ canvas: target, alpha: true, antialias: true });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.outputColorSpace = three.SRGBColorSpace;
        renderer.setClearColor(0x000000, 0);
        scene.add(new three.HemisphereLight(0xfff6e4, 0x8b927e, 2.1));
        const key = new three.DirectionalLight(0xfff3d9, 2.5);
        key.position.set(-3, 6, 5);
        scene.add(key);
        const fill = new three.DirectionalLight(0xe4eef0, .8);
        fill.position.set(4, 2, -3);
        scene.add(fill);
        modelBuilder = new models.Models();
        const cat = models.makeCat(id, modelBuilder);
        cat.root.scale.setScalar(1.35);
        cat.root.rotation.y = .22;
        scene.add(cat.root);

        const resize = () => {
          if (!renderer) return;
          const width = target.clientWidth || 160;
          const height = target.clientHeight || 150;
          renderer.setSize(width, height, false);
          camera.aspect = width / height;
          camera.updateProjectionMatrix();
        };
        resize();
        resizeObserver = new ResizeObserver(resize);
        resizeObserver.observe(target);
        const render = (time: number) => {
          if (disposed || !renderer) return;
          cat.animate(time / 1000, false, false, false);
          renderer.render(scene, camera);
          frame = requestAnimationFrame(render);
        };
        frame = requestAnimationFrame(render);
      } catch {
        setFallback(true);
      }
    }).catch(() => setFallback(true));

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      resizeObserver?.disconnect();
      renderer?.dispose();
      modelBuilder?.dispose();
    };
  }, [id]);

  return <>
    <canvas ref={canvas} className={`cat-model-preview${fallback ? ' cat-model-preview--hidden' : ''}`} aria-label={`Modelo 3D de ${id}`} />
    {fallback && <span className="cat-model-fallback" role="img" aria-label={`Prévia 3D indisponível para ${id}`}>Prévia do gato</span>}
  </>;
}
