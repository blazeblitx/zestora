"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import { Environment } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { crown, SodaCan } from "@/components/SodaCan";
import { getFlavour, Slot } from "@/catalogue";
import { Bubbles } from "../Hero/Bubbles";
import { Progress, Stream, Tumbler, amount } from "./Pour";

const { lerp, clamp } = THREE.MathUtils;
const smooth = (start: number, end: number, t: number) =>
  THREE.MathUtils.smoothstep(t, start, end);
const scale = 0.86;
const capY = 0.8 * scale;
const confetti = Array.from({ length: 38 }, (_, i) => {
  const theta = i * 2.39996;
  return {
    x: Math.cos(theta),
    z: Math.sin(theta),
    y: 0.24 + ((i * 37) % 29) / 55,
    r: 0.006 + (i % 7) * 0.0025,
  };
});

function Pop({ progress }: { progress: Progress }) {
  const cap = useRef<THREE.Mesh>(null);
  const fizz = useRef<THREE.InstancedMesh>(null);
  const m = useMemo(() => new THREE.Matrix4(), []);
  useFrame(() => {
    const fly = clamp((progress.current - 0.182) / 0.16, 0, 1);
    const obj = cap.current!;
    obj.visible = fly < 1;
    obj.position.set(
      -0.96 * fly,
      capY + 2.58 * fly - 1.67 * fly * fly,
      0.31 * fly,
    );
    obj.rotation.set(fly * 8.5, fly * 4, -fly * 9);
    obj.scale.setScalar(scale * (1 - smooth(0.88, 1, fly)));
    const jet = fizz.current!;
    jet.visible = fly > 0 && fly < 0.81;
    if (!jet.visible) return;
    confetti.forEach((d, i) => {
      const t = fly / 0.81;
      const r = d.r * (1 - t * t);
      m.makeScale(r, r, r).setPosition(
        d.x * t * 0.54,
        capY + 3.3 * d.y * t * (1 - t) - t * t * 0.25,
        d.z * t * 0.38,
      );
      jet.setMatrixAt(i, m);
    });
    jet.instanceMatrix.needsUpdate = true;
  });
  return (
    <>
      <mesh ref={cap} geometry={crown}>
        <meshStandardMaterial
          color="#ffbb45"
          roughness={0.2}
          metalness={0.9}
          side={THREE.DoubleSide}
        />
      </mesh>
      <instancedMesh
        ref={fizz}
        args={[undefined, undefined, confetti.length]}
        frustumCulled={false}
      >
        <sphereGeometry args={[1, 10, 8]} />
        <meshPhysicalMaterial
          color="#faffff"
          roughness={0.07}
          clearcoat={1}
          metalness={0.32}
        />
      </instancedMesh>
    </>
  );
}

export default function Scene({
  progress,
  flavor,
  still,
}: {
  progress: Progress;
  flavor: Slot;
  still: boolean;
}) {
  const stage = useRef<THREE.Group>(null);
  const bottle = useRef<THREE.Group>(null);
  const nozzle = useMemo(() => new THREE.Vector2(), []);
  const level = useMemo(() => ({ value: 10 }), []);
  const flavour = getFlavour(flavor);
  // Three caches the uniform objects on first draw. Mutate the shared tint
  // so a flavour change keeps both materials bound to the live pour values.
  const tint = useMemo(() => new THREE.Color(), []);
  useLayoutEffect(() => {
    tint.set(flavour.juice);
  }, [flavour.juice, tint]);

  // The first flight and the crown share one transform, right up to release.
  // As the glass rises into view, switch to a pivot at the bottle mouth.
  useFrame(({ clock }) => {
    const t = progress.current;
    const ratio = window.innerWidth / window.innerHeight;
    const fit = Math.min(1, ratio * 1.03);
    stage.current!.scale.setScalar(fit);
    const sec = still ? 0 : clock.elapsedTime;
    const arrival = smooth(0, 0.186, t);
    const dip = smooth(0.17, 0.32, t);
    const tip = smooth(0.32, 0.485, t);
    const drain = amount(t);
    const leave = smooth(0.795, 0.983, t);
    const theta =
      0.41 +
      0.21 * (1 - arrival) -
      0.19 * dip -
      (2.13 * tip + 0.44 * drain) -
      leave * 1.6;
    const lip = 0.795 * scale;
    const drop = (1 - arrival) / fit;
    const float = 0.034 * Math.sin(sec * 1.5) * (1 - tip);
    const centreX = -0.67 * drop - 0.12 + 0.24 * dip;
    const centreY = 2.28 * drop + 0.025 - 0.13 * dip + float;
    const sourceX = centreX - Math.sin(theta) * lip;
    const sourceY = centreY + Math.cos(theta) * lip;
    const x = lerp(sourceX, 0.189 + 0.073 * drain, tip);
    const y = lerp(sourceY, 0.22 - 0.067 * drain, tip);
    nozzle.set(x, y);
    const group = bottle.current!;
    group.rotation.set(
      0,
      (1 - arrival) * Math.PI * 4.1 - leave * Math.PI * 4,
      theta,
      "ZXY",
    );
    group.position.set(
      x + Math.sin(theta) * lip - 0.54 * leave,
      y - Math.cos(theta) * lip + (3.7 * leave) / fit,
      0,
    );
    const pool = group.position.y + 0.55 * scale;
    level.value = (lerp(pool, y + 0.41, tip) - 0.49 * drain) * fit;
    if (t > 0.765)
      level.value = lerp(y - 0.067, -2, smooth(0.765, 0.83, t)) * fit;
    group.visible = leave < 0.995;
  });
  return (
    <>
      <Bubbles count={160} width={5.8} speed={0.85} bubbleSize={0.036} />
      <group ref={stage} rotation-x={0.105}>
        <group ref={bottle}>
          <SodaCan flavor={flavor} scale={scale} open pourLevel={level} />
          <Pop progress={progress} />
        </group>
        <Stream progress={progress} colour={tint} nozzle={nozzle} />
        <Tumbler progress={progress} colour={tint} still={still} />
      </group>
      <Environment files="/hdr/lobby.hdr" environmentIntensity={1.15} />
      <directionalLight intensity={1.6} position={[-4, 5, 3]} />
    </>
  );
}
