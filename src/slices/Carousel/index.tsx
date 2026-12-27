"use client";

import { Content } from "@prismicio/client";
import {
  PrismicRichText,
  PrismicText,
  SliceComponentProps,
} from "@prismicio/react";
import { useStore } from "@/hooks/useStore";
import { Center, Environment, View } from "@react-three/drei";
import { useRef, useState, useEffect } from "react";
import clsx from "clsx";
import { Group } from "three";
import gsap from "gsap";

import FloatingCan from "@/components/FloatingCan";

import { Bubbles } from "../Hero/Bubbles";
import { ArrowIcon } from "./ArrowIcon";
import { CitrusWheel } from "./CitrusWheel";

import { flavours, EMAIL, slots } from "@/catalogue";

const FLAVORS = flavours.map((item, i) => ({ ...item, flavor: slots[i] }));

/**
 * Props for `Carousel`.
 */
export type CarouselProps = SliceComponentProps<Content.CarouselSlice>;

/**
 * Component for "Carousel" Slices.
 */
const Carousel = ({ slice }: CarouselProps): JSX.Element => {
  const [currentFlavorIndex, setCurrentFlavorIndex] = useState(0);
  const requestedIndex = useRef(0);
  const sodaCanRef = useRef<Group>(null);

  const [back, setBack] = useState(false);
  const spin = useRef<gsap.core.Timeline>();
  useEffect(
    () => () => {
      spin.current?.kill();
    },
    [],
  );
  function turn() {
    const rotation = sodaCanRef.current?.rotation;
    if (!rotation || spin.current?.isActive()) return;
    setBack(!back);
    spin.current = gsap.timeline().to(rotation, {
      y: back ? 0 : Math.PI,
      duration: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? 0
        : 0.68,
      ease: "power2.inOut",
    });
  }

  function changeFlavor(step: 1 | -1) {
    // Count rapid clicks even if the previous label hasn't appeared yet.
    const nextIndex =
      (requestedIndex.current + step + FLAVORS.length) % FLAVORS.length;
    requestedIndex.current = nextIndex;
    spin.current?.kill();
    useStore.getState().choose(FLAVORS[nextIndex].flavor);
    const rotation = sodaCanRef.current?.rotation;
    setBack(false);
    if (!rotation || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      if (rotation) rotation.y = 0;
      setCurrentFlavorIndex(nextIndex);
      return;
    }
    // Three turns from the nearest front-facing angle. Swap edge-on at speed.
    const turn = 2 * Math.PI;
    const finish = (Math.round(rotation.y / turn) - 3 * step) * turn;
    spin.current = gsap
      .timeline()
      .to(rotation, {
        y: finish + step * 1.25 * turn,
        duration: 0.29,
        ease: "none",
      })
      .call(() => setCurrentFlavorIndex(nextIndex))
      .to(rotation, {
        y: finish,
        duration: 0.38,
        ease: "power1.out",
      })
      .set(rotation, { y: 0 });
  }

  return (
    <section
      data-slice-type={slice.slice_type}
      data-slice-variation={slice.variation}
      id="flavours"
      className="carousel relative isolate grid justify-center overflow-hidden text-[#082e24]"
    >
      <div
        aria-hidden="true"
        className="flavour-wash pointer-events-none absolute inset-0 -z-10"
        style={{ backgroundColor: FLAVORS[currentFlavorIndex].color }}
      />

      <h2 className="relative text-center">
        <PrismicText field={slice.primary.heading} />
      </h2>

      <div className="flavour-stage">
        <CitrusWheel colour={FLAVORS[currentFlavorIndex].ink} />
        {/* Left */}
        <ArrowButton
          onClick={() => changeFlavor(-1)}
          direction="left"
          label="Previous flavour"
        />
        {/* Glass bottle */}
        <View className="bottle-view">
          <Bubbles count={56} width={3.1} speed={0.55} />
          <Center position={[0, 0, 1.49]}>
            <FloatingCan
              ref={sodaCanRef}
              floatIntensity={back ? 0 : 0.24}
              rotationIntensity={back ? 0 : 0.6}
              flavor={FLAVORS[currentFlavorIndex].flavor}
            />
          </Center>

          <Environment
            files="/hdr/lobby.hdr"
            environmentIntensity={0.6}
            environmentRotation={[0, 3, 0]}
          />
          <directionalLight intensity={1.3} position={[0, 1, 1]} />
        </View>
        {/* Right */}
        <ArrowButton
          onClick={() => changeFlavor(1)}
          direction="right"
          label="Next flavour"
        />
      </div>

      <button className="label-toggle" aria-label={back ? "Show front" : "View back label"} onClick={turn}>
        {back ? "Show front" : "View back label"} ↻
      </button>
      <div
        aria-live="polite"
        aria-atomic="true"
        className="text-area relative mx-auto text-center"
      >
        <div className="text-wrapper text-3xl font-medium">
          <p>{FLAVORS[currentFlavorIndex].name}</p>
          <p className="tasting">{FLAVORS[currentFlavorIndex].notes}</p>
        </div>
        <div className="mt-2 text-lg">
          <PrismicRichText field={slice.primary.price_copy} />
          <a
            className="ask"
            href={`mailto:${EMAIL}?subject=${encodeURIComponent("Zestora enquiry — " + FLAVORS[currentFlavorIndex].name)}`}
          >
            Enquire about this pack ↗
          </a>
        </div>
      </div>
    </section>
  );
};

export default Carousel;

type ArrowButtonProps = {
  direction?: "right" | "left";
  label: string;
  onClick: () => void;
};

function ArrowButton({
  label,
  onClick,
  direction = "right",
}: ArrowButtonProps) {
  return (
    <button
      onClick={onClick}
      className="rounded-full"
    >
      <ArrowIcon className={clsx(direction === "right" && "-scale-x-100")} />
      <span className="sr-only">{label}</span>
    </button>
  );
}
