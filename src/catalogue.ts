// Zestora portfolio range. Prices are per six-pack, in whole rupees.
export const PACK = { price: 399, bottles: 6, ml: 330 };
export const packCopy = `${PACK.bottles} × ${PACK.ml} ml glass bottles · ₹${PACK.price}`;
export const CREATOR = "Charan Teja";
export const EMAIL = "charantejabusinnesopps@gmail.com";
export const flavours = [
  {
    name: "Mango Lime",
    color: "#ffdfa9",
    label: "#ffaf0d",
    fruit: "#ed8c13",
    juice: "#ff9205",
    ink: "#9b3406",
    notes: "Ripe mango, a squeeze of lime and a bright, tangy finish.",
  },
  {
    name: "Pink Guava",
    color: "#ffd9da",
    label: "#ff4265",
    fruit: "#ed6660",
    juice: "#ff524a",
    ink: "#9c1034",
    notes: "Soft pink guava with a floral sweetness and a little bite.",
  },
  {
    name: "Nimbu Mint",
    color: "#d7f2ce",
    label: "#70ce29",
    fruit: "#bbd538",
    juice: "#a6dc16",
    ink: "#005238",
    notes: "Tart nimbu, cool mint and the sparkle of a street-side soda.",
  },
  {
    name: "Jamun Spice",
    color: "#e5dcfb",
    label: "#b452eb",
    fruit: "#71398f",
    juice: "#9136d5",
    ink: "#410e69",
    notes: "Jamun’s sweet tang, with roasted cumin and a hint of black salt.",
  },
  {
    name: "Orange Ginger",
    color: "#ffdbc2",
    label: "#ff6811",
    fruit: "#ff7819",
    juice: "#ff5406",
    ink: "#a32603",
    notes: "Zesty orange with fresh ginger and a warm, lingering finish.",
  },
] as const;

// Persisted Prismic values identify the five original model slots.
export const slots = [
  "blackCherry",
  "grape",
  "lemonLime",
  "strawberryLemonade",
  "watermelon",
] as const;
export type Slot = (typeof slots)[number];
export const getFlavour = (slot: Slot) => flavours[slots.indexOf(slot)];
export type Flavour = (typeof flavours)[number];
