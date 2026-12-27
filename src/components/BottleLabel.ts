import * as THREE from "three";
import { CREATOR, Flavour, PACK } from "@/catalogue";
import { drawFruit } from "./LabelFruit";

const ivory = "#fff9dc";
const gold = "#ffda74";

// The reverse straddles the texture seam. Draw both halves at the same offsets.
export function bottleLabel(flavour: Flavour, width: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = width / 2;
  const ctx = canvas.getContext("2d")!;
  ctx.scale(width / 2048, width / 2048);
  const { ink, label, name } = flavour;
  const wash = ctx.createLinearGradient(0, 0, 0, 1024);
  wash.addColorStop(0, ink);
  wash.addColorStop(0.21, ink);
  wash.addColorStop(0.48, label);
  wash.addColorStop(0.64, label);
  wash.addColorStop(0.91, ink);
  wash.addColorStop(1, ink);
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, 2048, 1024);

  function words(
    t: string,
    y: number,
    font: string,
    max: number,
    colour = ivory,
  ) {
    ctx.fillStyle = colour;
    ctx.textAlign = "center";
    ctx.font = font;
    ctx.fillText(t, 0, y, max);
  }
  function disk(radius: number, colour: string) {
    ctx.fillStyle = colour;
    ctx.beginPath();
    ctx.arc(0, 546, radius, 0, Math.PI * 2);
    ctx.fill();
  }
  function star(x: number, y: number, s: number) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.fillStyle = gold;
    ctx.fill(new Path2D("M0 -24Q2 -2 17 0Q2 1 0 24Q-2 1 -17 0Q-2 -2 0 -24Z"));
    ctx.restore();
  }
  ctx.save();
  ctx.translate(1024, 0);
  // Fine sun rays and an ivory fruit medallion span the curved front panel.
  ctx.save();
  ctx.translate(0, 546);
  for (let i = 0; i < 76; i++) {
    ctx.rotate(Math.PI / 38);
    ctx.fillStyle = i % 2 ? "#fff9b916" : "#fff9b92c";
    ctx.fill(new Path2D("M0 -180 L-13 -685 H13Z"));
  }
  ctx.restore();
  disk(202, gold);
  disk(197, ink);
  disk(192, ivory);
  drawFruit(ctx, flavour);
  for (const side of [-1, 1]) {
    star(258 * side, 475, 1.08);
    star(302 * side, 563, 0.64);
    star(230 * side, 649, 0.75);
    star(379 * side, 378, 0.82);
    star(388 * side, 711, 1.32);
  }
  words("S P A R K L I N G    S O D A", 119, "bold 32px Arial", 510);
  const wordmark = "bold italic 188px Georgia,serif";
  ctx.lineJoin = "round";
  ctx.strokeStyle = ink;
  ctx.lineWidth = 8;
  ctx.font = wordmark;
  ctx.strokeText("Zestora", 0, 302, 702);
  words("Zestora", 309, wordmark, 702, ink);
  words("Zestora", 298, wordmark, 702);
  ctx.font = "bold 91px Georgia,serif";
  ctx.lineWidth = 5;
  ctx.strokeText(name, 0, 842, 606);
  words(name, 846, "bold 91px Georgia,serif", 606, ink);
  words(name, 840, "bold 91px Georgia,serif", 606);
  words(PACK.ml + " ml", 938, "bold 44px Arial", 330);
  ctx.restore();
  for (const x of [0, 2048]) {
    ctx.save();
    ctx.translate(x, 0);
    ctx.beginPath();
    ctx.roundRect(-357, 72, 714, 878, 64);
    ctx.fillStyle = ivory;
    ctx.fill();
    ctx.strokeStyle = gold;
    ctx.lineWidth = 9;
    ctx.stroke();
    words("Zestora", 200, "bold italic 105px Georgia,serif", 520, ink);
    words(name, 286, "bold 66px Georgia,serif", 550, ink);
    ctx.fillStyle = ink;
    for (const y of [321, 579]) ctx.fillRect(-260, y, 520, 5);
    words("S E R V E    C H I L L E D", 398, "bold 32px Arial", 520, ink);
    words("Sparkling fruit soda", 473, "44px Georgia", 512, ink);
    words(PACK.ml + " ml   /   Glass bottle", 542, "bold 36px Arial", 480, ink);
    // Decorative packaging motif only, never a retail GTIN.
    let cursor = -198;
    for (let i = 0; cursor < 195; i++) {
      const bar = 3 + ((i * 7) % 9);
      ctx.fillRect(cursor, 624, bar, i % 8 === 0 ? 145 : 130);
      cursor += bar + 4 + ((i * 5) % 7);
    }
    words("PLEASE RECYCLE", 841, "bold 37px Arial", 480, ink);
    words(
      `CONCEPT BY ${CREATOR.toUpperCase()}`,
      903,
      "bold 27px Arial",
      470,
      ink,
    );
    ctx.restore();
  }
  ctx.fillStyle = gold;
  for (const y of [40, 979]) ctx.fillRect(0, y, 2048, 5);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}
