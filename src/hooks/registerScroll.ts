import gsap from "gsap";

// ScrollTrigger measures the body on import. Load it in the layout effect
// after React hydrates the server markup, before creating any timelines.
export function registerScroll() {
  const { ScrollTrigger } =
    require("gsap/ScrollTrigger") as typeof import("gsap/ScrollTrigger");
  gsap.registerPlugin(ScrollTrigger);
}
