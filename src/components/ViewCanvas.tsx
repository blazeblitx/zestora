"use client";

import { Canvas } from "@react-three/fiber";
import { View } from "@react-three/drei";
import { Suspense, useEffect, useState } from "react";
import dynamic from "next/dynamic";

const Loader = dynamic(
  () => import("@react-three/drei").then((mod) => mod.Loader),
  { ssr: false },
);

export default function ViewCanvas() {
  const [density, setDensity] = useState(1);
  useEffect(() => {
    const resize = () => {
      const mobile = matchMedia("(pointer: coarse)").matches;
      const cap = mobile || navigator.hardwareConcurrency <= 4 ? 1.5 : 2;
      const limit = Math.sqrt((3840 * 2160) / (innerWidth * innerHeight));
      setDensity(Math.min(devicePixelRatio, cap, limit));
    };
    resize();
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, []);
  return (
    <>
      <Canvas
        style={{
          position: "fixed",
          top: 0,
          left: "50%",
          transform: "translateX(-50%)",
          overflow: "hidden",
          pointerEvents: "none",
          zIndex: 30,
        }}
        aria-hidden="true"
        dpr={density}
        gl={{ antialias: true }}
        camera={{
          fov: 30,
        }}
      >
        <Suspense fallback={null}>
          <View.Port />
        </Suspense>
      </Canvas>
      <Loader />
    </>
  );
}
