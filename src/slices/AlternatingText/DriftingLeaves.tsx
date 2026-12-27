import { useFrame } from "@react-three/fiber";
import { useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";

// A folded midrib and curved, tapered edges catch daylight as a leaf rolls.
function leafGeometry() {
  const points: number[] = [],
    colours: number[] = [],
    indices: number[] = [];
  const shades = ["#396624", "#7eaa35", "#c4de65", "#659d36", "#196140"].map(
    (hex) => new THREE.Color(hex),
  );
  const ribs = [-1, -0.06, 0, 0.06, 1];
  for (let i = 0; i <= 16; i++) {
    const t = i / 16,
      arc = Math.sin(Math.PI * t);
    ribs.forEach((r, j) => {
      points.push(
        t - 0.5,
        arc * (0.065 + 0.185 * r),
        arc * (0.1 - 0.07 * Math.abs(r) + 0.07 * r * (t - 0.5)),
      );
      const tone = shades[j];
      colours.push(tone.r, tone.g, tone.b);
      const k = i * ribs.length + j;
      if (i > 0 && j > 0) indices.push(k - 6, k - 1, k, k - 6, k, k - 5);
    });
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(points, 3),
  );
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colours, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

export default function DriftingLeaves({
  flight,
}: {
  flight: RefObject<{ step: number; aspect: number }>;
}) {
  const leaves = useRef<THREE.InstancedMesh>(null);
  const pose = useMemo(() => new THREE.Object3D(), []);
  const shape = useMemo(leafGeometry, []);
  useFrame(({ clock }) => {
    if (!flight.current || !leaves.current) return;
    const { step, aspect } = flight.current;
    const time = clock.elapsedTime;
    const mesh = leaves.current;
    for (let i = 0; i < mesh.count; i++) {
      const side = i % 2 ? -1 : 1;
      const p = (time / (8 + i * 0.8) + i * 0.618 + step * 0.15) % 1;
      const sway = 2 * Math.PI * p + i;
      const z = -0.9 + 0.48 * Math.cos(sway);
      const height = 2 * Math.tan(Math.PI / 12) * (5 - z);
      // Drift along the bottle side and the central gap, away from the copy.
      const lane = i < 4 ? 0.407 : 0.083;
      const breeze = lane + 0.047 * Math.sin(2 * sway);
      const behindText = Math.max(0, -side * Math.cos(step * Math.PI));
      const clearLane = i < 4 ? 0.398 : -0.045;
      const x =
        breeze + (clearLane - breeze) * behindText * Math.sin(Math.PI * p);

      pose.position.set(
        height * aspect * side * x,
        height * (0.5 - p + 0.03 * Math.cos(3 * sway)),
        z,
      );
      pose.scale.setScalar(
        (0.15 + 0.032 * (i % 4)) * Math.min(1, 10 * p, 10 * (1 - p)),
      );
      pose.rotation.set(
        time * 1.8 + i,
        Math.sin(2 * sway),
        side * (sway + 0.7 * Math.cos(3 * sway)),
        "ZYX",
      );
      pose.updateMatrix();
      mesh.setMatrixAt(i, pose.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh
      ref={leaves}
      args={[shape, undefined, 7]}
      frustumCulled={false}
    >
      <meshStandardMaterial
        vertexColors
        side={THREE.DoubleSide}
        roughness={0.54}
      />
    </instancedMesh>
  );
}
