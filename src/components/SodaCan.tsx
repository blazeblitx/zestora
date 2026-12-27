"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { glassShader, sodaVertex, sodaFragment } from "./BottleShaders";
import * as THREE from "three";
import { getFlavour, Flavour, Slot } from "@/catalogue";
import { bottleLabel } from "./BottleLabel";

export type SodaCanProps = {
  flavor?: Slot;
  scale?: number;
  open?: boolean;
  pourLevel?: { value: number };
};
const outline = [
  [0, -0.85],
  [0.183, -0.85],
  [0.21, -0.844],
  [0.222, -0.828],
  [0.23, -0.793],
  [0.23, 0.05],
  [0.229, 0.083],
  [0.225, 0.109],
  [0.214, 0.139],
  [0.197, 0.173],
  [0.174, 0.203],
  [0.146, 0.234],
  [0.13, 0.259],
  [0.119, 0.293],
  [0.109, 0.339],
  [0.097, 0.457],
  [0.086, 0.632],
  [0.086, 0.66],
  [0.097, 0.674],
  [0.099, 0.685],
  [0.098, 0.697],
  [0.088, 0.707],
  [0.087, 0.744],
  [0.104, 0.75],
  [0.106, 0.79],
  [0.102, 0.798],
  [0.078, 0.798],
  [0.074, 0.793],
  [0.074, 0.749],
];
const profile = outline.map(([r, h]) => new THREE.Vector2(r, h));
// A rounded shoulder gives the moving reflections a continuous path.
const shoulder = new THREE.SplineCurve(profile.slice(5, 17)).getPoints(48);
const points = [...profile.slice(0, 5), ...shoulder, ...profile.slice(17)];
const inner = (v: THREE.Vector2) =>
  new THREE.Vector2(v.x - 0.012, Math.max(v.y, -0.8));
const shell = new THREE.LatheGeometry(points, 160);
const juice = new THREE.LatheGeometry(
  [
    ...points.filter((v) => v.y >= -0.85 && v.x > 0 && v.y < 0.54).map(inner),
    new THREE.Vector2(0.079, 0.552),
    new THREE.Vector2(0.074, 0.562),
    new THREE.Vector2(0.069, 0.554),
    new THREE.Vector2(0, 0.552),
  ],
  128,
);
// Continue the liquid through the open neck during the serving scene.
// The shader clips it against a horizontal free surface as the bottle turns.
const openJuice = new THREE.LatheGeometry(
  [
    ...points.filter((v) => v.x > 0 && v.y <= 0.632).map(inner),
    new THREE.Vector2(0.073, 0.635),
    new THREE.Vector2(0.07, 0.795),
    new THREE.Vector2(0, 0.795),
  ],
  96,
);
const wrap = new THREE.CylinderGeometry(0.232, 0.232, 0.706, 160, 1, true);

// 21 flutes in the crimped skirt of the metal crown.
export const crown = new THREE.LatheGeometry(
  [
    [0.118, 0.773],
    [0.111, 0.788],
    [0.107, 0.815],
    [0.1, 0.829],
    [0.094, 0.831],
    [0, 0.831],
  ].map(([r, h]) => new THREE.Vector2(r, h)),
  168,
);
const pos = crown.attributes.position;
for (let i = 0; i < pos.count; i++) {
  const x = pos.getX(i),
    z = pos.getZ(i);
  const ripple =
    Math.cos(21 * Math.atan2(x, z)) * Math.max(0, 0.813 - pos.getY(i));
  pos.setXYZ(
    i,
    x * (1 + 1.6 * ripple),
    pos.getY(i) + 0.09 * ripple,
    z * (1 + 1.6 * ripple),
  );
}
crown.computeVertexNormals();
crown.translate(0, -0.8, 0);

// Deterministic instancing keeps the beads attached during rotation.
const bead = new THREE.SphereGeometry(1, 12, 8);
function Condensation() {
  const drops = useMemo(() => {
    const material = new THREE.MeshPhysicalMaterial({
      color: "#ecfcff",
      roughness: 0.045,
      clearcoat: 1,
      metalness: 0.19,
      transparent: true,
      opacity: 0.69,
      depthWrite: false,
    });
    const mesh = new THREE.InstancedMesh(bead, material, 270);
    mesh.renderOrder = 4;
    const o = new THREE.Object3D();
    const random = THREE.MathUtils.seededRandom;
    let seed = 270;
    for (let i = 0; i < mesh.count; i++) {
      const h = -0.788 + random(seed++) * 1.44;
      const j = points.findIndex((v) => v.y > h);
      const a = points[j - 1],
        b = points[j];
      const r = THREE.MathUtils.lerp(a.x, b.x, (h - a.y) / (b.y - a.y));
      const t = random(seed++) * Math.PI * 2;
      const size =
        (0.0016 + Math.pow(random(seed++), 3) * 0.008) *
        (h < 0 && h > -0.71 ? 0.45 : 1);
      o.position.set(Math.sin(t) * r, h, Math.cos(t) * r);
      o.rotation.y = t;
      o.scale.set(size, size * 1.13, size * 0.81);
      o.updateMatrix();
      mesh.setMatrixAt(i, o.matrix);
    }
    return mesh;
  }, []);
  return <primitive object={drops} />;
}

// Angle-dependent highlights keep clear glass legible against the transparent
// View canvas without a separate transmission render pass per bottle.
export const vertexShader = `
  varying vec3 n; varying vec3 eye; varying float h;
  varying vec3 axis;
  void main(){
    vec4 v=modelViewMatrix*vec4(position,1.);
    h=position.y; n=normalMatrix*normal; eye=-v.xyz;
    axis=normalize(modelViewMatrix[1].xyz);
    gl_Position=projectionMatrix*v;
  }`;
// The same flavour appears in several scenes. Share the GPU upload and
// release it after the last view using it has unmounted.
const labels = new Map<
  string,
  { texture: THREE.CanvasTexture; users: number }
>();
const foil = new THREE.CylinderGeometry(0.2325, 0.2325, 0.013, 128, 1, true);
function Label({ flavour }: { flavour: Flavour }) {
  const maxSize = useThree((state) => state.gl.capabilities.maxTextureSize);
  const compact = useMediaQuery("(max-width: 767px)", false);
  const width = Math.min(maxSize, compact ? 2048 : 4096);
  const key = flavour.name + width;
  const entry = useMemo(() => {
    let item = labels.get(key);
    if (!item) {
      item = { texture: bottleLabel(flavour, width), users: 0 };
      labels.set(key, item);
    }
    return item;
  }, [flavour, width, key]);
  useEffect(() => {
    labels.set(key, entry);
    entry.users++;
    return () => {
      if (--entry.users === 0) {
        labels.delete(key);
        entry.texture.dispose();
      }
    };
  }, [entry, key]);
  return (
    <group position-y={-0.356}>
      <mesh geometry={wrap} rotation-y={Math.PI}>
        <meshPhysicalMaterial
          map={entry.texture}
          clearcoat={0.32}
          clearcoatRoughness={0.18}
          roughness={0.61}
          metalness={0}
          envMapIntensity={0.52}
          emissiveMap={entry.texture}
          emissive="#fff"
          emissiveIntensity={0.18}
        />
      </mesh>
      {[-0.346, 0.346].map((y) => (
        <mesh key={y} geometry={foil} position-y={y}>
          <meshStandardMaterial
            color="#ffbf4a"
            metalness={0.94}
            roughness={0.21}
          />
        </mesh>
      ))}
    </group>
  );
}

export function SodaCan({
  flavor = "blackCherry",
  scale = 1,
  open = false,
  pourLevel,
}: SodaCanProps) {
  const flavour = getFlavour(flavor);
  const fluid = useRef<THREE.Mesh>(null);
  const still = useMediaQuery("(prefers-reduced-motion: reduce)", false);
  const uniforms = useMemo(
    () => ({
      tint: { value: new THREE.Color(flavour.juice) },
      seconds: { value: flavour.name.charCodeAt(0) * 0.35 },
      pourLevel: pourLevel ?? { value: 10 },
    }),
    [flavour, pourLevel],
  );
  useFrame((_, delta) => {
    if (still || !fluid.current) return;
    // Integrate buoyancy along the bottle axis. Tilting the bottle changes
    // the speed without jumping to a different phase of the bubble animation.
    const axis = fluid.current.matrixWorld.elements;
    const up = axis[5] / Math.max(0.001, Math.hypot(axis[4], axis[5], axis[6]));
    uniforms.seconds.value += Math.min(delta, 0.08) * up;
  });
  return (
    <group scale={scale}>
      <mesh ref={fluid} geometry={open ? openJuice : juice}>
        <shaderMaterial
          key={flavour.name}
          vertexShader={sodaVertex}
          side={THREE.DoubleSide}
          fragmentShader={sodaFragment}
          uniforms={uniforms}
        />
      </mesh>
      <mesh geometry={shell} renderOrder={2}>
        <shaderMaterial
          transparent
          side={THREE.DoubleSide}
          depthWrite={false}
          vertexShader={vertexShader}
          fragmentShader={glassShader}
        />
      </mesh>
      {!open && (
        <mesh position-y={0.8} geometry={crown}>
          <meshStandardMaterial
            color="#ffbb45"
            metalness={0.9}
            roughness={0.2}
          />
        </mesh>
      )}
      <Label flavour={flavour} />
      <Condensation />
    </group>
  );
}
