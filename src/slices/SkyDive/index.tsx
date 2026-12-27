"use client";
import { Content } from "@prismicio/client";
import { SliceComponentProps } from "@prismicio/react";
import { useRef, useState, useEffect } from "react";
import Scene from "./Scene";
import { View } from "@react-three/drei";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useStore } from "@/hooks/useStore";
import { getFlavour } from "@/catalogue";

export type SkyDiveProps = SliceComponentProps<Content.SkyDiveSlice>;
const clamp = (t: number) => Math.max(0, Math.min(t, 1));

export default function SkyDive({ slice }: SkyDiveProps) {
  const still = useMediaQuery("(prefers-reduced-motion: reduce)", false);
  const selected = useStore((s) => s.selected);
  const flavour = getFlavour(selected);
  const wrap = useRef<HTMLElement>(null);
  const progress = useRef(0);
  const sky = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const words = (slice.primary.sentence || "Pop Pour Share").split(" ");
  const seek = useRef((value: number) => {});

  useEffect(() => {
    const section = wrap.current!;
    const scene = sky.current!;
    // Leave the glass pinned for the last 40% of a screen, even on replay.
    const travelDistance = () =>
      Math.max(1, section.offsetHeight - 1.4 * scene.clientHeight);
    let frame = 0,
      active = true;
    let target = 0;
    const read = () => {
      target = still
        ? 1
        : clamp(-section.getBoundingClientRect().top / travelDistance());
    };
    let lastPhase = -1;
    const display = (val: number) => {
      progress.current = val;
      const phase = val < 0.33 ? 0 : val < 0.817 ? 1 : 2;
      if (phase !== lastPhase) {
        lastPhase = phase;
        setStep(phase);
      }
      const inset = [0.015, 0.33, 0.817][phase];
      const end = [0.33, 0.817, 1.1][phase];
      const fade = clamp((val - inset) / 0.08) * clamp((end - val) / 0.05);
      const travel =
        (1 - clamp((val - inset) / 0.14)) ** 2 -
        (1 - clamp((end - val) / 0.095)) ** 2;
      scene.style.setProperty("--travel", travel * 77 + "svh");
      scene.style.setProperty("--zoom", String(0.76 + 0.24 * fade));
      scene.style.setProperty("--alpha", String(fade));
      scene.style.setProperty("--drift", -val * 194 + "svh");
    };
    seek.current = (val) => {
      if (still) {
        display(val);
        return;
      }
      if (val === 0) {
        target = 0;
        display(0);
      }
      // Use the same scroll range as manual input so replay stays in sync.
      window.scrollTo({
        top:
          window.scrollY +
          section.getBoundingClientRect().top +
          travelDistance() * val,
        behavior: "instant",
      });
    };
    let prev = performance.now();
    function tick(now: number) {
      // A slow frame must not jump over the cap release or the start of the pour.
      const delta = Math.max(0, Math.min((now - prev) / 1000, 0.05));
      prev = now;
      const diff = target - progress.current;
      const jump =
        Math.sign(diff) *
        Math.min(Math.abs(diff) * (1 - Math.exp(-18 * delta)), delta * 0.73);
      display(Math.abs(diff) < 0.0002 ? target : progress.current + jump);
      if (active && progress.current !== target)
        frame = requestAnimationFrame(tick);
      else frame = 0;
    }
    let readFrame = 0;
    const measure = () => {
      readFrame = 0;
      read();
      if (!frame && target !== progress.current) {
        prev = performance.now();
        frame = requestAnimationFrame(tick);
      }
    };
    const update = () => {
      if (!still && !readFrame) readFrame = requestAnimationFrame(measure);
    };
    read();
    display(target);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      active = false;
      cancelAnimationFrame(readFrame);
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [still]);
  useEffect(() => {
    if (!playing || still) return;
    let frame = 0;
    seek.current(0);
    const start = performance.now(),
      stop = () => setPlaying(false);
    function play(now: number) {
      const value = clamp((now - start) / 12150);
      seek.current(value);
      if (value < 1) frame = requestAnimationFrame(play);
      else stop();
    }
    frame = requestAnimationFrame(play);
    for (const event of ["wheel", "touchstart", "keydown"])
      window.addEventListener(event, stop, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      for (const event of ["wheel", "touchstart", "keydown"])
        window.removeEventListener(event, stop);
    };
  }, [playing, still]);

  return (
    <section
      id="serve"
      ref={wrap}
      className="serve-track"
      data-slice-type={slice.slice_type}
      data-slice-variation={slice.variation}
      aria-label={flavour.name + " — Pop, pour, share"}
    >
      <div ref={sky} className="skydive" data-phase={step}>
        <div className="sky-weather" aria-hidden="true">
          <div className="clouds">
            <i />
            <i />
            <i />
            <i />
            <i />
            <i />
            <i />
            <i />
          </div>
        </div>
        <h2 className="sky-word">{words[step]}</h2>
        <View className="serve-view" aria-hidden="true">
          <Scene progress={progress} flavor={selected} still={still} />
        </View>
        {!still && (step === 2 || playing) && (
          <button className="sky-replay" onClick={() => setPlaying(!playing)}>
            {playing ? "Pause" : "↻ Replay"}
          </button>
        )}
      </div>
    </section>
  );
}
