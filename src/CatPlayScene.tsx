import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as T from 'three';
import { cats, type CatId } from './catalog.ts';
import { type AreaId } from './house.ts';
import { makeCat, Models } from './houseModels.ts';

const roomPalette: Record<AreaId, { wall: string; panel: string; trim: string; floor: string; frame: string; art: string }> = {
  living: { wall: '#f2dfc7', panel: '#d8c69e', trim: '#b89b70', floor: '#d7c79e', frame: '#a77d50', art: '#d99b58' },
  kitchen: { wall: '#e1eee8', panel: '#c4d9cf', trim: '#8da99b', floor: '#c9d1bd', frame: '#78998b', art: '#d5a55c' },
  bedroom: { wall: '#e8e1f0', panel: '#cbc2dc', trim: '#9c91b7', floor: '#d2cbb7', frame: '#897ca8', art: '#d795a5' },
  garden: { wall: '#b5c98f', panel: '#839b65', trim: '#60794c', floor: '#9eaf76', frame: '#657b4e', art: '#e1a567' },
};

function PlayRoom({ id, area, canPlay, onCatch }: { id: CatId; area: AreaId; canPlay: boolean; onCatch: () => void }) {
  const { camera, gl } = useThree();
  const palette = roomPalette[area];
  const model = useMemo(() => new Models(), []);
  const cat = useMemo(() => makeCat(id, model), [id, model]);
  const catRef = useRef(cat.root);
  const toyRef = useRef<T.Group>(null);
  const playing = useRef(false);
  const caught = useRef(false);
  const canPlayRef = useRef(canPlay);
  const onCatchRef = useRef(onCatch);
  // The back wall sits at z=-.1. Keep the toy in front of it at all times.
  const target = useRef(new T.Vector3(.68, .12, .35));
  const plane = useMemo(() => new T.Plane(new T.Vector3(0, 1, 0), -.035), []);
  const raycaster = useMemo(() => new T.Raycaster(), []);
  const pointer = useMemo(() => new T.Vector2(), []);
  const hit = useMemo(() => new T.Vector3(), []);
  const elapsed = useRef(0);
  const worldBounds = { x: 1.72, minZ: .12, maxZ: 1.7 };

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
        T.MathUtils.clamp(hit.z, worldBounds.minZ, worldBounds.maxZ));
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
    <color attach="background" args={[palette.wall]} />
    <ambientLight intensity={1.4} />
    <directionalLight position={[-2, 4, 3]} intensity={2.1} castShadow />
    <group>
      <mesh position={[0, 1.04, -.1]} receiveShadow>
        <planeGeometry args={[5.3, 3.3]} />
        <meshStandardMaterial color={palette.wall} roughness={1} />
      </mesh>
      {/* Warm paneled wall, kept behind the play area. */}
      <mesh position={[0, .28, -.075]}>
        <planeGeometry args={[5.3, .9]} />
        <meshStandardMaterial color={palette.panel} roughness={1} />
      </mesh>
      <mesh position={[0, .76, -.055]}>
        <boxGeometry args={[5.28, .045, .035]} />
        <meshStandardMaterial color={palette.trim} roughness={.8} />
      </mesh>
      {[-2.25, -1.5, -.75, 0, .75, 1.5, 2.25].map(x => <mesh key={x} position={[x, .28, -.052]}>
        <boxGeometry args={[.018, .86, .025]} />
        <meshStandardMaterial color={palette.trim} roughness={.9} />
      </mesh>)}
      {area === 'garden' ? <>
        <mesh position={[-1.35, 1.68, -.045]}>
          <circleGeometry args={[.24, 28]} />
          <meshBasicMaterial color="#f5d47a" />
        </mesh>
        {[-1.58, -1.35, -1.12].map((x, index) => <mesh key={x} position={[x, 1.12 + (index % 2) * .13, -.045]} rotation={[0, 0, (index - 1) * .18]}>
          <circleGeometry args={[.16, 20]} />
          <meshBasicMaterial color={index === 1 ? '#6b8e58' : '#78985d'} />
        </mesh>)}
      </> : <>
        {/* A framed cat portrait makes the indoor rooms feel lived in. */}
        <mesh position={[-1.35, 1.38, -.045]}>
          <boxGeometry args={[.82, .76, .07]} />
          <meshStandardMaterial color={palette.frame} roughness={.72} />
        </mesh>
        <mesh position={[-1.35, 1.38, .0]}>
          <planeGeometry args={[.68, .62]} />
          <meshStandardMaterial color="#f9edcf" roughness={1} />
        </mesh>
        <mesh position={[-1.35, 1.35, .012]}>
          <circleGeometry args={[.2, 28]} />
          <meshBasicMaterial color={palette.art} />
        </mesh>
        <mesh position={[-1.47, 1.51, .012]} rotation={[0, 0, .45]}>
          <coneGeometry args={[.085, .19, 3]} />
          <meshBasicMaterial color={palette.art} />
        </mesh>
        <mesh position={[-1.23, 1.51, .012]} rotation={[0, 0, -.45]}>
          <coneGeometry args={[.085, .19, 3]} />
          <meshBasicMaterial color={palette.art} />
        </mesh>
        <mesh position={[-1.35, 1.23, .018]}>
          <circleGeometry args={[.035, 16]} />
          <meshBasicMaterial color="#a76554" />
        </mesh>
      </>}
      <mesh position={[0, -.055, .55]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[4.8, 3.4]} />
        <meshStandardMaterial color={palette.floor} roughness={1} />
      </mesh>
      <mesh position={[-.35, 0, .06]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[.62, 40]} />
        <meshBasicMaterial color="#8f9674" transparent opacity={.2} />
      </mesh>
      <primitive object={cat.root} ref={catRef} position={[-.48, 0, .02]} />
      <group ref={toyRef} position={[.68, .12, .35]} scale={1.18}>
        <mesh position={[0, .13, 0]} rotation={[0, 0, -.15]} castShadow>
          <cylinderGeometry args={[.026, .034, .58, 8]} />
          <meshStandardMaterial color="#835332" roughness={.8} />
        </mesh>
        <mesh position={[.02, .43, 0]} rotation={[0, 0, .25]} castShadow>
          <coneGeometry args={[.11, .36, 5]} />
          <meshStandardMaterial color="#f1a62d" emissive="#6b3505" emissiveIntensity={.12} roughness={.65} />
        </mesh>
        <mesh position={[-.08, .42, .03]} rotation={[0, 0, -.42]} castShadow>
          <coneGeometry args={[.09, .31, 5]} />
          <meshStandardMaterial color="#eb5e79" emissive="#701a30" emissiveIntensity={.12} roughness={.65} />
        </mesh>
        <mesh position={[.09, .42, -.02]} rotation={[0, 0, .62]} castShadow>
          <coneGeometry args={[.085, .28, 5]} />
          <meshStandardMaterial color="#ffe174" roughness={.65} />
        </mesh>
        <mesh position={[0, -.035, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[.18, 28]} />
          <meshBasicMaterial color="#fff1b9" transparent opacity={.62} depthWrite={false} />
        </mesh>
      </group>
    </group>
  </>;
}

export function CatPlayScene({ id, area, canPlay, onCatch }: { id: CatId; area: AreaId; canPlay: boolean; onCatch: () => void }) {
  const [message, setMessage] = useState(canPlay
    ? 'Puxe a pena pelo chão e convide seu gato para perseguir.'
    : 'Patinhas descansando. A brincadeira volta depois de um intervalo.');
  const [caught, setCaught] = useState(false);
  const catchToy = () => {
    setCaught(true);
    setMessage(`${cats[id].name} pegou a pena! Vocês ficaram mais próximos.`);
    onCatch();
  };
  useEffect(() => {
    if (!canPlay && !caught) setMessage('Patinhas descansando. A brincadeira volta depois de um intervalo.');
  }, [canPlay, caught]);
  return <section className="cat-play" aria-label={`Brincar com ${cats[id].name}`}>
    <div className="cat-play-toolbar">
      <span className="cat-play-title"><span aria-hidden="true">✦</span> Hora da brincadeira</span>
      <span className={`cat-play-state${!canPlay ? ' is-resting' : caught ? ' is-caught' : ''}`}>
        {!canPlay ? 'Descansando' : caught ? 'Pegou!' : 'Arraste a pena'}
      </span>
    </div>
    <div className="cat-play-canvas" aria-label="Cena 3D: arraste a pena para brincar com o gato">
      <Canvas shadows dpr={[1, 1.5]} camera={{ position: [0, 2.45, 4.7], rotation: [-.38, 0, 0], fov: 34, near: .1, far: 30 }}>
        <PlayRoom id={id} area={area} canPlay={canPlay} onCatch={catchToy} />
      </Canvas>
    </div>
    <p className={`cat-play-hint${caught ? ' is-caught' : ''}`} role="status">
      <span aria-hidden="true">{caught ? '♥' : canPlay ? '↗' : '☾'}</span>{message}
    </p>
  </section>;
}
