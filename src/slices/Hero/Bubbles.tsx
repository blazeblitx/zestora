"use client";

import * as THREE from "three";
import { useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { useMediaQuery } from "@/hooks/useMediaQuery";

// One instanced draw. Reflections are calculated on a camera-facing disc,
// so the bubbles can have a bright rim and a nearly invisible centre.
export function Bubbles({
  count = 120,
  speed = 0.42,
  bubbleSize = 0.04,
  opacity = 0.75,
  repeat = true,
  width = 5,
  height = 3,
}: {
  count?: number;
  speed?: number;
  bubbleSize?: number;
  opacity?: number;
  repeat?: boolean;
  width?: number;
  height?: number;
}) {
  const still = useMediaQuery("(prefers-reduced-motion: reduce)", false);
  const uniforms = useMemo(
    () => ({
      time: { value: 0 },
      height: { value: height },
      strength: { value: opacity },
    }),
    [height, opacity],
  );
  const transforms = useMemo(() => {
    const data = new Float32Array(count * 16);
    const mat = new THREE.Matrix4();
    for (let i = 0; i < count; i++) {
      const r =
        bubbleSize *
        (0.15 + Math.pow(THREE.MathUtils.seededRandom(31 * i + 2), 3));
      mat.makeScale(r, r, r);
      mat.setPosition(
        (THREE.MathUtils.seededRandom(31 * i + 4) - 0.5) * width,
        (THREE.MathUtils.seededRandom(31 * i + 5) - 0.5) * height,
        -THREE.MathUtils.seededRandom(31 * i + 7) * 1.3 - 0.35,
      );
      mat.toArray(data, i * 16);
    }
    return new THREE.InstancedBufferAttribute(data, 16);
  }, [count, width, height, bubbleSize]);
  useFrame((_, dt) => {
    if (!still && repeat) uniforms.time.value += Math.min(dt, 0.1) * speed;
  });
  return (
    <instancedMesh
      args={[undefined, undefined, count]}
      instanceMatrix={transforms}
      frustumCulled={false}
    >
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        transparent
        depthWrite={false}
        uniforms={uniforms}
        vertexShader={`uniform float time,height;
        varying vec2 vUv;
        void main(){
          vUv=uv*2.-1.;
          vec4 p=instanceMatrix*vec4(position,1.);
          float seed=instanceMatrix[3].x;
          p.x+=sin(seed*20.+time*1.6)*.06;
          p.y+=mod(instanceMatrix[3].y+height*.5+time*(.19+instanceMatrix[0].x*5.),height)-height*.5-instanceMatrix[3].y;
          gl_Position=projectionMatrix*modelViewMatrix*p;
        }`}
        fragmentShader={`uniform float strength;varying vec2 vUv;
        void main(){
          float r=length(vUv);if(r>1.) discard;
          float glint=1.-smoothstep(.06,.26,length(vUv-vec2(-.35,.48)));
          float rim=smoothstep(.52,.96,r);
          vec3 colour=mix(vec3(.22,.53,.56),vec3(1.),smoothstep(-.5,.42,vUv.y-vUv.x)+glint);
          gl_FragColor=vec4(colour,(.04+rim*.57+glint)*strength*(1.-smoothstep(.91,1.,r)));
        }`}
      />
    </instancedMesh>
  );
}
