import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as T from 'three';
import { cats, type CatId } from './catalog.ts';
import { makeCat, Models } from './houseModels.ts';

function PlayRoom({ id, canPlay, onCatch }: { id: CatId; canPlay: boolean; onCatch: () => void }) {
  const { camera, gl } = useThree();
  const model = useMemo(() => new Models(), []);
  const cat = useMemo(() => makeCat(id, model), [id, model]);
  const catRef = useRef(cat.root);
  const toyRef = useRef<T.Group>(null);
  const playing = useRef(false);
  const caught = useRef(false);
  const canPlayRef = useRef(canPlay);
  const onCatchRef = useRef(onCatch);
  const target = useRef(new T.Vector3(.82, .08, .42));
  const plane = useMemo(() => new T.Plane(new T.Vector3(0, 1, 0), -.035), []);
  const raycaster = useMemo(() => new T.Raycaster(), []);
  const pointer = useMemo(() => new T.Vector2(), []);
  const hit = useMemo(() => new T.Vector3(), []);
  const elapsed = useRef(0);
  const worldBounds = { x: 1.72, z: 1.08 };

  useEffect(() => { canPlayRef.current = canPlay; }, [canPlay]);
  useEffect(() => { onCatchRef.current = onCatch; }, [onCatch]);
  useEffect(() => () => model.dispose(), [model]);

  useEffect(() => {
    const canvas = gl.domElement;
    function positionToy(event: PointerEvent) {
      const rect = canvas.getBoundingClientRect();
      pointer.set((event.clientX - rect.left) / rect.width * 2 - 1,
        -((event.clientY - rect.top) / rect.height * 2 - 1));
      raycaster.setFromCamera(pointer, camera);
      if (!raycaster.ray.intersectPlane(plane, hit)) return;
      target.current.set(T.MathUtils.clamp(hit.x, -worldBounds.x, worldBounds.x), .08,
        T.MathUtils.clamp(hit.z, -worldBounds.z, worldBounds.z));
    }
    const down = (event: PointerEvent) => {
      if (!canPlayRef.current || event.button !== 0) return;
      playing.current = true;
      caught.current = false;
      positionToy(event);
      canvas.setPointerCapture(event.pointerId);
    };
    const move = (event: PointerEvent) => { if (playing.current) positionToy(event); };
    const up = () => { /* O gato continua perseguindo a pena quando ela para. */ };
    canvas.addEventListener('pointerdown', down);
    canvas.addEventListener('pointermove', move);
    canvas.addEventListener('pointerup', up);
    return () => {
      canvas.removeEventListener('pointerdown', down);
      canvas.removeEventListener('pointermove', move);
      canvas.removeEventListener('pointerup', up);
    };
  }, [camera, gl, hit, plane, pointer, raycaster]);

  useFrame((_, delta) => {
    elapsed.current += Math.min(delta, .05);
    const actor = catRef.current;
    const toy = toyRef.current;
    if (!actor || !toy) return;
    toy.position.lerp(target.current, 1 - Math.exp(-14 * delta));
    toy.rotation.y = Math.sin(elapsed.current * 5) * .3;
    const dx = target.current.x - actor.position.x;
    const dz = target.current.z - actor.position.z;
    const distance = Math.hypot(dx, dz);
    const moving = playing.current && distance > .39;
    if (moving) {
      const heading = Math.atan2(dx, dz);
      actor.rotation.y += Math.atan2(Math.sin(heading - actor.rotation.y), Math.cos(heading - actor.rotation.y))
        * (1 - Math.exp(-7 * delta));
      const speed = .83;
      actor.position.x += dx / distance * speed * delta;
      actor.position.z += dz / distance * speed * delta;
    }
    cat.animate(elapsed.current, moving, false, false);
    if (playing.current && !caught.current && distance <= .39) {
      playing.current = false;
      caught.current = true;
      onCatchRef.current();
    }
  });

  return <>
    <color attach="background" args={['#e8eddd']} />
    <ambientLight intensity={1.4} />
    <directionalLight position={[-2, 4, 3]} intensity={2.1} castShadow />
    <group>
      <mesh position={[0, 1.04, -.1]} receiveShadow>
        <planeGeometry args={[5.3, 3.3]} />
        <meshStandardMaterial color="#e8eddd" roughness={1} />
      </mesh>
      <mesh position={[0, -.055, .55]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[4.8, 3.4]} />
        <meshStandardMaterial color="#d7c79e" roughness={1} />
      </mesh>
      <mesh position={[-.35, 0, .06]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[.62, 40]} />
        <meshBasicMaterial color="#8f9674" transparent opacity={.2} />
      </mesh>
      <primitive object={cat.root} ref={catRef} position={[-.48, 0, .02]} />
      <group ref={toyRef} position={[.82, .08, .42]}>
        <mesh position={[0, .13, 0]} rotation={[0, 0, -.15]} castShadow>
          <cylinderGeometry args={[.018, .026, .58, 8]} />
          <meshStandardMaterial color="#9f6845" roughness={.8} />
        </mesh>
        <mesh position={[.02, .43, 0]} rotation={[0, 0, .25]} castShadow>
          <coneGeometry args={[.11, .36, 5]} />
          <meshStandardMaterial color="#d8a84e" roughness={.65} />
        </mesh>
        <mesh position={[-.08, .42, .03]} rotation={[0, 0, -.42]} castShadow>
          <coneGeometry args={[.09, .31, 5]} />
          <meshStandardMaterial color="#cb7760" roughness={.65} />
        </mesh>
        <mesh position={[.09, .42, -.02]} rotation={[0, 0, .62]} castShadow>
          <coneGeometry args={[.085, .28, 5]} />
          <meshStandardMaterial color="#f0cf78" roughness={.65} />
        </mesh>
      </group>
    </group>
  </>;
}

export function CatPlayScene({ id, canPlay, onCatch }: { id: CatId; canPlay: boolean; onCatch: () => void }) {
  const [message, setMessage] = useState('Arraste a pena pelo chão e veja se ela consegue pegá-la.');
  const catchToy = () => {
    setMessage(`${cats[id].name} pegou a pena! Vocês ficaram mais próximos.`);
    onCatch();
  };
  useEffect(() => {
    if (!canPlay) setMessage('A brincadeira deixou a patinha cansada. Descanse um instante.');
  }, [canPlay]);
  return <section className="cat-play" aria-label={`Brincar com ${cats[id].name}`}>
    <div className="cat-play-canvas" aria-label="Cena 3D: arraste a pena para brincar com o gato">
      <Canvas shadows dpr={[1, 1.5]} camera={{ position: [0, 2.45, 4.7], rotation: [-.38, 0, 0], fov: 34, near: .1, far: 30 }}>
        <PlayRoom id={id} canPlay={canPlay} onCatch={catchToy} />
      </Canvas>
    </div>
    <p className="cat-play-hint" role="status">{message}</p>
  </section>;
}
