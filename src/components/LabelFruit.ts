import type { Flavour } from "@/catalogue";

// Draw in label coordinates so the peel, pulp and veins stay sharp in close-ups.
export function drawFruit(
  ctx: CanvasRenderingContext2D,
  { name, fruit }: Flavour,
) {
  type Paint = string | CanvasGradient;
  function oval(
    x: number,
    y: number,
    w: number,
    h: number,
    colour: Paint,
    angle = 0,
  ) {
    ctx.beginPath();
    ctx.ellipse(x, y, w, h, angle, 0, Math.PI * 2);
    ctx.fillStyle = colour;
    ctx.fill();
  }
  function glaze(
    x: number,
    y: number,
    r: number,
    light: string,
    mid: string,
    dark: string,
  ) {
    const paint = ctx.createRadialGradient(
      x - r * 0.34,
      y - r * 0.45,
      0,
      x,
      y,
      r,
    );
    paint.addColorStop(0, light);
    paint.addColorStop(0.59, mid);
    paint.addColorStop(1, dark);
    return paint;
  }
  function leaf(x: number, y: number, angle: number, scale: number) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(scale, scale);
    const edge = new Path2D("M0 0 Q50 -96 195 -42 Q107 56 0 0Z");
    ctx.fillStyle = "#03573a";
    ctx.fill(edge);
    ctx.clip(edge);
    ctx.fillStyle = glaze(95, -44, 107, "#b9df49", "#63ad33", "#117142");
    ctx.fill(new Path2D("M0 0 Q50 -96 195 -42 Q88 -21 0 0Z"));
    ctx.strokeStyle = "#deeb88aa";
    ctx.lineWidth = 2.4;
    ctx.stroke(new Path2D("M0 0 Q88 -21 195 -42"));
    for (let i = 1; i < 8; i++) {
      const u = i * 20;
      ctx.lineWidth = 1.3;
      ctx.stroke(new Path2D(`M${u + 14} ${-u * 0.23 - 39} l-14 39 42 21`));
    }
    ctx.restore();
  }
  function citrus(x: number, y: number, r: number, lime = true) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.27);
    oval(0, 5, r, r, lime ? "#4a7e22" : "#bd4b06");
    oval(0, 0, r, r, lime ? "#80b927" : "#ff9515");
    oval(0, 0, r * 0.93, r * 0.93, "#fffacf");
    const colours = lime
      ? ["#ffffaa", "#d8eb4d", "#95bd29"]
      : ["#ffe44c", "#ff9213", "#ff5811"];
    for (let i = 0; i < 10; i++) {
      ctx.rotate(Math.PI / 5);
      const segment = new Path2D();
      segment.moveTo(r * 0.07, 0);
      segment.arc(0, 0, 0.85 * r, -0.287, 0.287);
      segment.closePath();
      ctx.fillStyle = glaze(0, 0, r, colours[0], colours[1], colours[2]);
      ctx.fill(segment);
      for (let j = 0; j < 12; j++) {
        const a = ((j % 5) - 2) * 0.092;
        const d = r * (0.3 + (0.44 * ((j * 7 + i) % 13)) / 13);
        oval(
          Math.cos(a) * d,
          Math.sin(a) * d,
          0.068 * r,
          0.012 * r,
          "#fffeda8a",
          a,
        );
      }
    }
    oval(0, 0, r * 0.09, r * 0.09, "#ffffdf");
    ctx.restore();
  }
  ctx.save();
  ctx.translate(0, 548);
  oval(4, 159, 180, 16, "#55210a24");
  leaf(-8, -38, 3.85, 1.11);
  leaf(0, -52, -0.45, 1.23);
  leaf(-10, -28, 3.26, 1.05);
  if (name === "Mango Lime") {
    ctx.save();
    ctx.translate(-42, 22);
    ctx.rotate(-0.6);
    const mango = new Path2D(
      "M-166 6 C-152 -152 146 -202 154 -27 C159 99 50 134 -60 114 C-157 93 -196 100 -166 6Z",
    );
    ctx.fillStyle = glaze(-16, -20, 169, "#fff387", "#ffb508", "#ed5600");
    ctx.fill(mango);
    ctx.clip(mango);
    for (let i = 0; i < 110; i++)
      oval(
        Math.sin(i * 73) * 163,
        Math.cos(i * 32) * 122,
        1.4,
        1.9,
        "#fff6b285",
      );
    oval(-27, -97, 62, 8, "#fffede90", -0.1);
    ctx.restore();
    citrus(116, 68, 94);
  } else if (name === "Pink Guava") {
    oval(0, 28, 155, 144, glaze(-6, 26, 170, "#e6ea68", "#b7ce39", "#598622"));
    oval(0, 19, 147, 136, "#fff7bf");
    oval(0, 19, 135, 125, glaze(0, 19, 151, "#ffac73", fruit, "#fa9169"));
    for (let i = 0; i < 64; i++) {
      const a = i * 2.4,
        r = 20 + (i % 17) * 4.5;
      const x = Math.cos(a) * r,
        y = Math.sin(a) * r + 19;
      oval(x + 1, y + 2, 4, 7, "#ae381a77", a);
      oval(x, y, 3.5, 6.4, "#ffe7a2", a);
    }
    leaf(89, 122, -0.28, 0.8);
  } else if (name === "Jamun Spice") {
    for (const [x, y, a] of [
      [-77, 5, -0.52],
      [82, -12, 0.52],
      [22, 78, 0.85],
    ]) {
      oval(x, y, 77, 109, glaze(x, y, 105, "#e17cd3", fruit, "#281038"), a);
      oval(x - 29, y - 45, 11, 25, "#ffedf2ae", a);
      oval(x - 13, y - 69, 5, 6, "#ffead9ca");
    }
    for (let i = 0; i < 7; i++)
      oval(
        -152 + i * 11,
        106 + Math.sin(i * 2) * 17,
        4,
        14,
        "#834312",
        i * 0.92,
      );
  } else if (name === "Orange Ginger") {
    citrus(-32, 12, 154, false);
    for (const [x, y, a] of [
      [117, 38, 0.63],
      [139, 81, 1],
      [68, 117, 1.24],
    ]) {
      oval(x, y, 36, 62, "#a95b13", a);
      oval(
        x - 3,
        y - 6,
        31,
        57,
        glaze(x, y, 61, "#fff8c0", "#ffcd6d", "#de8721"),
        a,
      );
      oval(x - 6, y - 8, 24, 50, "#ffeea5ce", a);
    }
  } else {
    citrus(-16, 14, 155);
    leaf(67, 76, -0.59, 1.04);
    leaf(61, 93, 0.38, 0.82);
    leaf(-81, 98, 2.84, 0.78);
  }
  ctx.restore();
}
