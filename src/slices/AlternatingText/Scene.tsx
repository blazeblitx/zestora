"use client";

import { Environment } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import { Group } from "three";
import gsap from "gsap";
import { registerScroll } from "@/hooks/registerScroll";
import { useGSAP } from "@gsap/react";

import FloatingCan from "@/components/FloatingCan";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { Bubbles } from "../Hero/Bubbles";
import DriftingLeaves from "./DriftingLeaves";

gsap.registerPlugin(useGSAP);

export default function Scene() {
  const canRef = useRef<Group>(null);
  const flight = useRef({ step: 0, aspect: 1 });
  const isDesktop = useMediaQuery(
    "(min-width: 768px), (orientation: landscape)",
    true,
  );
  const still = useMediaQuery("(prefers-reduced-motion: reduce)", false);

  // Travel in a shallow arc, with two full turns between each pair of stops.
  // Both directions use the same path, including when scroll reverses mid-turn.
  useFrame(() => {
    const bottle = canRef.current;
    if (!bottle || still) return;
    const { step, aspect } = flight.current;
    const phase = step * Math.PI;
    const lift = Math.sin(phase);
    const x = isDesktop ? Math.min(1.8, aspect * 0.55) * Math.cos(phase) : 0;
    const z = (isDesktop ? 0 : 0.75) + lift * lift * (isDesktop ? 0.6 : 0.19);
    bottle.position.set(x, (isDesktop ? 0.1 : 0.045) * lift * lift, z);
    bottle.rotation.set(
      0.1 * lift,
      4 * phase - Math.atan2(x, 5 - z),
      (isDesktop ? 0.37 : 0.24) * lift,
      "ZXY",
    );
  });

  useGSAP(
    () => {
      registerScroll();
      const view = document.querySelector<HTMLElement>(
        "#story .alternating-text-view",
      );
      if (!view || still) return;

      const sections = gsap.utils.toArray<HTMLElement>(
        "#story .alternating-section",
      );
      if (sections.length < 2) return;
      const motion = flight.current;
      motion.step = 0;
      const measure = () => {
        motion.aspect = view.clientWidth / Math.max(1, view.clientHeight);
      };
      measure();
      const observer = new ResizeObserver(measure);
      observer.observe(view);
      // Keep text in a dedicated space beside or below the bottle throughout
      // the handoff. With reduced motion, the panels stay in normal flow.
      gsap.set("#story .story-track", {
        height: `${100 + (sections.length - 1) * 150}svh`,
      });
      gsap.set(sections, {
        gridArea: "1 / 1",
        opacity: (i) => Number(i === 0),
      });

      gsap.fromTo(
        "#story .tropics",
        { "--entry": 1 },
        {
          "--entry": 0,
          ease: "none",
          scrollTrigger: {
            trigger: "#story",
            start: "top 35%",
            end: "top top",
            scrub: true,
          },
        },
      );
      gsap.fromTo(
        "#story .tropics",
        { "--exit": 0 },
        {
          "--exit": 1,
          ease: "none",
          scrollTrigger: {
            trigger: "#story",
            start: "bottom bottom",
            end: "bottom 65%",
            scrub: true,
          },
        },
      );
      const scrollTl = gsap.timeline({
        defaults: { ease: "sine.inOut" },
        scrollTrigger: {
          trigger: "#story",
          start: "top top",
          end: "bottom bottom",
          scrub: 0.95,
        },
      });

      sections.slice(1).forEach((section, i) => {
        scrollTl
          .to(motion, { step: i + 1, duration: 1 }, i)
          .to(sections[i], { opacity: 0, y: -24, duration: 0.18 }, i + 0.16)
          .fromTo(
            section,
            { opacity: 0, y: 24 },
            { opacity: 1, y: 0, duration: 0.18 },
            i + 0.66,
          );
      });
      return () => observer.disconnect();
    },
    { dependencies: [isDesktop, still], revertOnUpdate: true },
  );

  return (
    <>
      {!still && (
        <>
          <DriftingLeaves flight={flight} />
          <Bubbles
            count={isDesktop ? 94 : 52}
            speed={0.6}
            width={isDesktop ? 5 : 3}
            bubbleSize={0.042}
            opacity={0.63}
          />
        </>
      )}
      <group ref={canRef}>
        <FloatingCan
          flavor="strawberryLemonade"
          floatSpeed={2.1}
          rotationIntensity={0.7}
        />
      </group>
      <Environment files={"/hdr/lobby.hdr"} environmentIntensity={1.5} />
    </>
  );
}
