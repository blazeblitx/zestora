"use client";

import { asText, Content } from "@prismicio/client";

import { PrismicRichText, SliceComponentProps } from "@prismicio/react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { View } from "@react-three/drei";

import { Bounded } from "@/components/Bounded";
import Button from "@/components/Button";
import { TextSplitter } from "@/components/TextSplitter";
import Scene from "./Scene";
import { Bubbles } from "./Bubbles";
import { useStore } from "@/hooks/useStore";
import { useMediaQuery } from "@/hooks/useMediaQuery";

gsap.registerPlugin(useGSAP);

/**
 * Props for `Hero`.
 */
export type HeroProps = SliceComponentProps<Content.HeroSlice>;

/**
 * Component for "Hero" Slices.
 */
const Hero = ({ slice }: HeroProps): JSX.Element => {
  const ready = useStore((state) => state.ready);
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)", false);
  const isDesktop = useMediaQuery("(min-width: 768px)", true);

  useGSAP(
    () => {
      if (!ready || reduced || window.scrollY > 20) return;

      const introTl = gsap.timeline();

      introTl
        .set(".hero", { opacity: 1 })
        .from(".hero-header-word", {
          scale: 1.32,
          opacity: 0,
          ease: "power4.in",
          delay: 0.3,
          stagger: 0.14,
        })
        .from(
          ".hero-subheading",
          {
            opacity: 0,
            y: 30,
          },
          "<0.12",
        )
        .from(".hero-body", {
          opacity: 0,
          y: 10,
        })
        .from(".hero-button", {
          opacity: 0,
          y: 10,
          duration: 0.6,
        });
    },
    { dependencies: [ready, reduced], revertOnUpdate: true },
  );

  return (
    <Bounded
      data-slice-type={slice.slice_type}
      data-slice-variation={slice.variation}
      className="hero"
    >
      {
        <View className="hero-scene pointer-events-none sticky top-0 z-50 -mt-[100svh] h-[100svh] w-full">
          <Scene />
          <Bubbles
            count={isDesktop ? 210 : 90}
            speed={0.42}
            bubbleSize={0.045}
            opacity={0.7}
          />
        </View>
      }

      <div className="hero-copy grid w-full">
        <div className="grid h-[100svh] place-items-center">
          <div className="intro grid auto-rows-min place-items-center text-center">
            <h1 className="hero-header" aria-label={asText(slice.primary.heading)}>
              <TextSplitter
                text={asText(slice.primary.heading)}
                wordDisplayStyle="block"
                className="hero-header-word"
              />
            </h1>
            <div className="hero-subheading">
              <PrismicRichText field={slice.primary.subheading} />
            </div>
            <div className="hero-body">
              <PrismicRichText field={slice.primary.body} />
            </div>
            <Button
              buttonLink={slice.primary.button_link}
              buttonText={slice.primary.button_text}
              className="hero-button"
            />
          </div>
        </div>

        <div className="text-side relative z-[80] grid h-[100svh] items-center">
          <div>
            <h2 className="text-side-heading text-balance">
              <TextSplitter text={asText(slice.primary.second_heading)} />
            </h2>
            <div className="text-side-body mt-4 max-w-xl text-balance text-xl font-normal">
              <PrismicRichText field={slice.primary.second_body} />
            </div>
          </div>
        </div>
      </div>
    </Bounded>
  );
};

export default Hero;
