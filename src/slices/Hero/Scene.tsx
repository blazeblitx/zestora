"use client";
import { useRef } from "react";
import { Environment } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { Group, MathUtils } from "three";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { registerScroll } from "@/hooks/registerScroll";
import FloatingCan from "@/components/FloatingCan";
import { useStore } from "@/hooks/useStore";
import { slots } from "@/catalogue";

gsap.registerPlugin(useGSAP);

// Screen-space offsets, depth and roll. The two raised bottles sit
// behind the outer pair. Pink Guava crosses the cluster in the foreground.
const cluster = [
  [-0.615, -0.14, 0.05, 0.19],
  [-0.12, -0.195, 0.61, 0.285],
  [0.135, 0.265, -0.61, -0.21],
  [-0.365, 0.237, -0.76, -0.085],
  [0.6, -0.1, -0.01, -0.115],
] as const;

// Each bottle gets its own flight path. Whole turns land on the front label
// in either scroll direction, even when the user reverses halfway through.
const flights = [
  {
    start: 0.02,
    end: 0.87,
    spins: 2,
    bank: 1.05,
    arc: 0.51,
    lift: 0.44,
    depth: 0.12,
  },
  {
    start: 0.06,
    end: 0.97,
    spins: -3,
    bank: -1.16,
    arc: -0.54,
    lift: -0.34,
    depth: 0.65,
  },
  {
    start: 0.09,
    end: 0.84,
    spins: 3,
    bank: -0.78,
    arc: 0.55,
    lift: -0.08,
    depth: -0.5,
  },
  {
    start: 0.04,
    end: 0.8,
    spins: -2,
    bank: 0.97,
    arc: -0.73,
    lift: 0.46,
    depth: -0.93,
  },
  {
    start: 0.13,
    end: 0.91,
    spins: 2,
    bank: 1.35,
    arc: 0.46,
    lift: 0.2,
    depth: 0.12,
  },
];

export default function Scene() {
  const ready = useStore((s) => s.isReady);
  const bottles = useRef<(Group | null)[]>([]);
  const progress = useRef({ target: 0, turn: 0, entry: 0, introTurns: 0 });
  const copy = useRef<gsap.core.Timeline | null>(null);
  const aspect = useRef(1);
  const narrow = useMediaQuery(
    "(max-width: 767px) and (min-height:521px), (max-aspect-ratio: 1/1)",
    false,
  );
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)", false);
  useGSAP(
    () => {
      registerScroll();
      ready();
      const view = document.querySelector<HTMLElement>(".hero-scene")!;
      const measure = () => {
        aspect.current = view.clientWidth / Math.max(1, view.clientHeight);
      };
      measure();
      const observer = new ResizeObserver(measure);
      observer.observe(view);
      const state = progress.current;
      state.entry = 0;
      state.introTurns = 0;
      state.target = 0;
      state.turn = 0;
      if (!reduced && window.scrollY < 20) {
        // Delay the axial spin until both necks are inside the viewport.
        gsap.fromTo(
          state,
          { introTurns: 2 },
          { introTurns: 0, duration: 1.48, delay: 0.22, ease: "power1.inOut" },
        );
        gsap.fromTo(
          state,
          { entry: 1 },
          { entry: 0, duration: 1.65, ease: "back.out(1.25)" },
        );
      }
      // The labels and the copy share the same eased position in useFrame.
      // Reversing a flick reverses the whole scene without a second scrub.
      if (!reduced) {
        copy.current = gsap
          .timeline({ paused: true })
          .to(".intro", { autoAlpha: 0, y: -32, duration: 0.16 }, 0.025)
          .fromTo(
            "body",
            { backgroundColor: "#fff8e8" },
            { backgroundColor: "#d9f4eb", duration: 0.43, ease: "sine.inOut" },
            0.09,
          )
          .fromTo(
            ".text-side",
            { autoAlpha: 0 },
            { autoAlpha: 1, duration: 0.1 },
            0.62,
          )
          .from(
            ".text-side-heading .split-char",
            {
              scale: 1.18,
              y: 32,
              rotate: -18,
              opacity: 0,
              stagger: { amount: 0.11 },
              ease: "back.out(1.6)",
              duration: 0.15,
            },
            0.64,
          )
          .from(".text-side-body", { y: 18, opacity: 0, duration: 0.2 }, 0.8);
      }
      gsap.to(state, {
        target: 1,
        ease: "none",
        scrollTrigger: {
          trigger: ".hero",
          start: "top top",
          end: reduced
            ? "bottom bottom"
            : () => "+=" + view.clientHeight * 2.35,
          scrub: true,
        },
      });
      return () => {
        observer.disconnect();
        copy.current = null;
      };
    },
    { dependencies: [reduced], revertOnUpdate: true },
  );

  useFrame((_, delta) => {
    const state = progress.current;
    // Keep the spins visible on a fast trackpad flick, without queuing scrolls.
    const gap = state.target - state.turn;
    const maxStep = 1.12 * Math.min(delta, 0.05);
    if (reduced) state.turn = Number(state.target > 0.49);
    else if (Math.abs(gap) < 0.0001) state.turn = state.target;
    else
      state.turn += MathUtils.clamp(
        gap * (1 - Math.exp(-13 * delta)),
        -maxStep,
        maxStep,
      );
    const { turn, entry, introTurns } = state;
    if (gap !== 0) copy.current?.progress(turn);
    const mix = MathUtils.lerp;
    // On phones fit the resting poses between the text, but let bottles fly
    // through the full viewport without clipping at the edge of that space.
    const height = 10 * Math.tan(Math.PI / 12);
    const stage = narrow ? Math.min(0.56, 1.17 * aspect.current) : 1;
    const offsetY = narrow ? height * mix(-0.03, 0.13, turn) : 0;
    const width = (height * aspect.current) / stage;
    const lineupScale = Math.min(
      narrow ? 0.94 : 1.06,
      (width * (narrow ? 0.9 : 0.505)) / (slots.length * 0.59),
    );
    const endScale = 1.5 * lineupScale;
    const centre = narrow ? 0 : -0.209 * width;
    // Pull the group back just enough to keep the crowns and bases visible
    // on short ultrawide displays without changing the bottle proportions.
    const fit = Math.min(1, 1.18 / endScale);
    const startX = narrow ? 0.49 : Math.min(1.85, width * 0.306);
    // One orbit as the group assembles, independent of each label's spin.
    const orbit = reduced
      ? 0
      : 2 * Math.PI * MathUtils.smoothstep(turn, 0.18, 0.94);
    const cos = Math.cos(orbit),
      sin = Math.sin(orbit);
    // Fan out at the crossover so the three back labels don't occupy one spot.
    const fan =
      MathUtils.smoothstep(turn, 0.28, 0.56) *
      (1 - MathUtils.smoothstep(turn, 0.56, 0.83));
    bottles.current.forEach((b, i) => {
      if (!b) return;
      const slot = i - (slots.length - 1) / 2;
      const side = i === 0 ? -1 : 1;
      const [dx, dy, z, roll] = cluster[i];
      const flight = flights[i];
      const p = MathUtils.smoothstep(turn, flight.start, flight.end);
      const wave = Math.sin(Math.PI * p);
      const sway = wave * Math.cos(Math.PI * p);
      const sweep = narrow ? 0.55 : 1;
      const depth = z * endScale - 5 * (1 / fit - 1);
      const zNow = depth * p + flight.depth * wave - dx * sin * p * 0.68;
      const offset = dx * cos + z * 0.72 * sin;
      const perspective = (5 - zNow) / 5;
      const size = endScale * (1 - (z * endScale * fit) / 5);
      const x0 = i < 2 ? side * startX : slot * 0.54;
      const y0 = i < 2 ? side * entry * 4 : (i === 2 ? 3 : -3.7) / stage;
      b.visible = i < 2 || p > 0;
      if (!b.visible) return;
      const flightX =
        mix(x0, centre + offset * endScale, p) +
        flight.arc * sweep * (wave + 0.85 * sway);
      const spreadX = width * (narrow ? dx * 0.56 : dx * 0.48 - 0.115);
      const x = mix(flightX, spreadX, 0.9 * fan);
      const y =
        mix(y0, dy * endScale * fit, i < 2 ? p : 1 - (1 - p) ** 2) +
        flight.lift * wave;
      b.position.set(
        x * stage * perspective,
        (y * stage + offsetY) * perspective,
        zNow,
      );
      b.scale.setScalar(mix(1, size, p) * stage);
      b.rotation.set(
        flight.bank * 0.39 * sway,
        -Math.atan2(x * stage, 5) +
          (p * (flight.spins + Math.sign(flight.spins)) +
            (i < 2 ? side * introTurns * (1 - p) : 0)) *
            2 *
            Math.PI,
        mix(side * (narrow ? -0.19 : 0.31) + entry * 2.5, roll, p) +
          flight.bank * (wave * 0.68 + 1.16 * sway),
        "ZXY",
      );
    });
  });
  return (
    <group>
      {slots.map((slot, i) => (
        <group
          key={slot}
          ref={(e) => {
            bottles.current[i] = e;
          }}
        >
          <FloatingCan
            flavor={slot}
            floatSpeed={1.25}
            rotationIntensity={0.33}
            floatIntensity={0.42}
          />
        </group>
      ))}
      <Environment files="/hdr/lobby.hdr" environmentIntensity={1.4} />
    </group>
  );
}
