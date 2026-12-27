"use client";
import * as THREE from "three";
import { useMemo, useRef, type MutableRefObject } from "react";
import { useFrame } from "@react-three/fiber";
import { vertexShader } from "@/components/SodaCan";

const { clamp, lerp } = THREE.MathUtils;
const smooth = (start: number, end: number, t: number) =>
  THREE.MathUtils.smoothstep(t, start, end);
export type Progress = MutableRefObject<number>;
export const rim = -0.12,
  base = -1.035;
export const glassX = 0.46;
export const amount = (t: number) => clamp((t - 0.49) / 0.315, 0, 1);
const height = (t: number) => 0.77 * amount(t);
const topAt = (t: number) => base + height(t);
const wall = (h: number) => 0.248 + h * 0.069;
const vessel = new THREE.LatheGeometry(
  [
    [0, -1.116],
    [0.228, -1.116],
    [0.251, -1.113],
    [0.263, -1.1],
    [0.267, -1.07],
    [0.33, rim - 0.015],
    [0.33, rim],
    [0.323, rim + 0.006],
    [0.313, rim],
    [0.312, rim - 0.01],
    [0.248, base + 0.012],
    [0.24, base],
    [0, base],
  ].map(([x, y]) => new THREE.Vector2(x, y)),
  144,
);
const glassShader = `
 varying vec3 n; varying vec3 eye; varying float h;
 float band(float x,float center,float width){
   float d=(x-center)/width;
   return exp(-d*d);
 }
 void main(){
   vec3 N=normalize(n);
   float x=N.x;
   float f=pow(1.-abs(dot(N,normalize(eye))),2.);
   float stripe=band(x,-.65,.076)*.73+band(x,-.76,.017)*.76+
      band(x,.88,.039)*.85+band(x,.30,.21)*.17;
   float rim=band(h,-.123,.013)+band(h,-1.075,.038);
   float alpha=clamp(.025+.42*f+stripe+rim*.42,0.,.92);
   if(!gl_FrontFacing)alpha*=.28;
   gl_FragColor=vec4(mix(vec3(.022,.20,.20),vec3(1.),min(1.,stripe*3.8+rim*.66)),alpha);
   #include <colorspace_fragment>
 }
`;
const fillVertex = `
  varying vec3 n;
  varying float h;
  uniform float depth;
  void main(){
    vec3 pt=position;
    h=pt.y+.5;
    pt.y=h*depth;
    pt.xz*=.247+pt.y*.069;
    n=normalMatrix*normal;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(pt,1.);
  }`;
const fillFragment = `
  varying vec3 n;
  varying float h;
  uniform vec3 tint;
  void main(){
    vec3 N=normalize(n);
    float edge=abs(N.x);
    float light=.58+.68*pow(1.-edge,1.5)+.35*h+.35*exp(-h*12.);
    vec3 colour=tint*light;
    colour=mix(colour,vec3(1.),.36*max(0.,N.y)+.14*smoothstep(.94,1.,h));
    gl_FragColor=vec4(colour,.84);
    #include <colorspace_fragment>
  }`;

// The stream is a single deforming tube. Its centre follows a launch
// velocity and gravity. The cross-section narrows as the flow speeds up.
const streamVertex = `
  uniform vec2 nozzle;
  uniform float surface,head,tail,clock;
  varying vec3 n;
  varying float wave;
  void main(){
    float p=mix(tail,head,position.y+.5);
    float drop=nozzle.y-surface;
    float run=.235*sqrt(max(.01,drop));
    vec3 centre=vec3(nozzle.x+p*run,nozzle.y-drop*(.18*p+.82*p*p),0.);
    wave=sin(39.*p-clock*16.)*.6+sin(17.*p-clock*10.)*.4;
    centre.z+=.009*wave*p;
    vec3 side=normalize(vec3(drop*(.18+1.64*p),run,0.));
    vec3 axis=side*position.x+vec3(0.,0.,position.z);
    n=normalMatrix*axis;
    float radius=.046*inversesqrt(1.+p*3.)*(1.+.11*wave);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(centre+radius*axis,1.);
  }`;
const streamFragment = `
  varying vec3 n;
  varying float wave;
  uniform vec3 tint;
  void main(){
    float x=normalize(n).x+.043*wave;
    float spec=exp(-pow(abs(x+.53)/.12,2.))+.64*exp(-pow(abs(x-.69)/.08,2.));
    gl_FragColor=vec4(mix(tint*(1.34-.79*abs(x)),vec3(1.),spec),.94);
    #include <colorspace_fragment>
  }`;

export function Stream({
  progress,
  nozzle,
  colour,
}: {
  progress: Progress;
  nozzle: THREE.Vector2;
  colour: THREE.Color;
}) {
  const ref = useRef<THREE.Mesh>(null);
  const uniforms = useMemo(
    () => ({
      nozzle: { value: nozzle },
      tint: { value: colour },
      surface: { value: base },
      head: { value: 0 },
      tail: { value: 0 },
      clock: { value: 0 },
    }),
    [nozzle, colour],
  );
  useFrame(({ clock }) => {
    const t = progress.current;
    const mesh = ref.current!;
    mesh.visible = t > 0.45 && t < 0.805;
    if (!mesh.visible) return;
    uniforms.surface.value = topAt(t) - 0.012;
    uniforms.head.value = clamp((t - 0.45) / 0.04, 0, 1);
    uniforms.tail.value = clamp((t - 0.765) / 0.04, 0, 1);
    uniforms.clock.value = clock.elapsedTime;
  });
  return (
    <mesh ref={ref} renderOrder={2} frustumCulled={false}>
      <cylinderGeometry args={[1, 1, 1, 32, 56, true]} />
      <shaderMaterial
        transparent
        side={THREE.DoubleSide}
        uniforms={uniforms}
        vertexShader={streamVertex}
        fragmentShader={streamFragment}
      />
    </mesh>
  );
}

// Reuse one instance buffer for ascending bubbles, a cap of tiny foam
// bubbles and short-lived droplets ejected from the point of impact.
const bubbleCount = 480;
const random = (i: number) =>
  (((Math.sin(i * 23.787 + 2.31) * 9349.439) % 1) + 1) % 1;
const seeds = Array.from({ length: bubbleCount }, (_, i) => {
  const a = random(i + 0.03) * Math.PI * 2;
  const r = Math.sqrt(random(i + 0.27));
  return {
    x: r * Math.cos(a),
    z: r * Math.sin(a),
    size: random(i + 0.51),
    time: random(i + 0.77),
  };
});
function Sparkle({ progress, still }: { progress: Progress; still: boolean }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const matrix = useMemo(() => new THREE.Matrix4(), []);
  useFrame(({ clock }) => {
    const t = progress.current,
      mesh = ref.current!;
    const depth = height(t);
    mesh.visible = depth > 0.003;
    if (!mesh.visible) return;
    const time = still ? 1 : clock.elapsedTime;
    const live = 1 - smooth(0.805, 1, t);
    const splash = t < 0.805;
    const foam = clamp(depth * 15, 0, 1);
    mesh.count = splash ? bubbleCount : 448;
    for (let i = 0; i < mesh.count; i++) {
      const s = seeds[i];
      let x, y, z, r;
      if (i < 216) {
        const p = (s.time + time * (0.22 + 0.5 * s.size)) % 1;
        y = p * depth;
        const span = wall(y) - 0.021;
        x = span * s.x + 0.005 * Math.sin(i + time * 3);
        z = span * s.z;
        r = (0.002 + 0.007 * s.size) * Math.sin(Math.PI * p) ** 0.3 * foam;
      } else if (i < 448) {
        const span = wall(depth) - 0.016;
        x = span * s.x;
        z = span * s.z;
        y = depth + foam * (s.time * 0.027 + 0.006 * Math.cos(i + time * 5));
        r = (0.006 + 0.018 * s.size) * foam * (0.72 + 0.28 * live);
      } else {
        const p = (time * (1.5 + s.time) + s.size) % 1;
        x = s.x * 0.2 * p + 0.012;
        z = s.z * 0.21 * p;
        y = depth + (0.06 + 0.15 * s.time) * 4 * p * (1 - p);
        r = 0.011 * (1 - p) * foam;
      }
      matrix.makeScale(r, r, r).setPosition(x, y, z);
      mesh.setMatrixAt(i, matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh
      ref={ref}
      args={[undefined, undefined, bubbleCount]}
      frustumCulled={false}
      renderOrder={3}
    >
      <sphereGeometry args={[1, 8, 6]} />
      <meshPhysicalMaterial
        transparent
        opacity={0.72}
        color="#ffffee"
        metalness={0.07}
        roughness={0.1}
        clearcoat={1}
        depthWrite={false}
      />
    </instancedMesh>
  );
}

export function Tumbler({
  progress,
  colour,
  still,
}: {
  progress: Progress;
  colour: THREE.Color;
  still: boolean;
}) {
  const group = useRef<THREE.Group>(null);
  const soda = useRef<THREE.Mesh>(null);
  const meniscus = useRef<THREE.Mesh>(null);
  const uniforms = useMemo(
    () => ({ tint: { value: colour }, depth: { value: 0 } }),
    [colour],
  );
  useFrame(() => {
    const t = progress.current,
      depth = height(t);
    const end = smooth(0.805, 0.985, t);
    const arrive = smooth(0.335, 0.45, t);
    const glass = group.current!;
    glass.visible = arrive > 0;
    glass.position.set(lerp(glassX, 0, end), -(1 - arrive) * 3 + end * 0.96, 0);
    glass.scale.setScalar(1 + end * 0.31);
    soda.current!.visible = meniscus.current!.visible = depth > 0.003;
    uniforms.depth.value = depth;
    meniscus.current!.position.y = base + depth;
    meniscus.current!.scale.setScalar(wall(depth));
  });
  return (
    <group ref={group} position-x={glassX}>
      <mesh geometry={vessel} renderOrder={4}>
        <shaderMaterial
          vertexShader={vertexShader}
          fragmentShader={glassShader}
          transparent
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      {[rim, -1.102, base].map((y, i) => (
        <mesh key={y} rotation-x={Math.PI / 2} position-y={y} renderOrder={5}>
          <torusGeometry
            args={[
              i === 0 ? 0.322 : i === 1 ? 0.254 : 0.246,
              i === 0 ? 0.009 : 0.014,
              12,
              96,
            ]}
          />
          <meshPhysicalMaterial
            metalness={0.55}
            color="#d0eeec"
            roughness={0.09}
            clearcoat={1}
            transparent
            opacity={0.86}
          />
        </mesh>
      ))}
      <mesh ref={soda} position-y={base} renderOrder={1}>
        <cylinderGeometry args={[1, 1, 1, 96]} />
        <shaderMaterial
          vertexShader={fillVertex}
          fragmentShader={fillFragment}
          uniforms={uniforms}
          transparent
          depthWrite={false}
        />
      </mesh>
      <mesh ref={meniscus} rotation-x={Math.PI / 2} renderOrder={3}>
        <torusGeometry args={[1, 0.015, 6, 96]} />
        <meshBasicMaterial color="#ffffec" />
      </mesh>
      <group position-y={base}>
        <Sparkle progress={progress} still={still} />
      </group>
    </group>
  );
}
