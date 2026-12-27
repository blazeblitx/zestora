import { socialMetadata } from "@/metadata";
import type { Content, RichTextField, TitleField } from "@prismicio/client";
import { SliceZone } from "@prismicio/react";
import { components } from "@/slices";
import { CREATOR, packCopy } from "@/catalogue";

export const metadata = socialMetadata(
  "Zestora — Sparkling fruit soda",
  `Explore five sparkling fruit sodas from Mango Lime to Orange Ginger. Zestora is a personal project by ${CREATOR}.`,
  "/",
);

// Keep the existing Slice Zone and its field types, with a local portfolio edition.
const title = (text: string): TitleField => [
  { type: "heading1", text, spans: [] },
];
const copy = (text: string): RichTextField => [
  { type: "paragraph", text, spans: [] },
];
const base = {
  variation: "default" as const,
  version: "initial",
  slice_label: null,
  items: [] as never[],
};
const slices: Content.PageDocument["data"]["slices"] = [
  {
    ...base,
    id: "intro",
    slice_type: "hero",
    primary: {
      heading: title("Fruit Fizz"),
      subheading: copy("Sparkling fruit soda"),
      body: copy("Five flavours. Bottled in glass."),
      button_text: "Explore flavours",
      button_link: { link_type: "Web", url: "#flavours" },
      cans_image: {},
      second_heading: title("Meet the five."),
      second_body: copy(
        "Mango Lime, Pink Guava, Nimbu Mint, Jamun Spice and Orange Ginger. Five takes on a Hyderabad summer, bottled in 330 ml glass.",
      ),
    },
  },
  {
    ...base,
    id: "range",
    slice_type: "carousel",
    primary: {
      heading: title("Pick your flavour"),
      price_copy: copy(packCopy),
    },
  },
  {
    ...base,
    id: "dive",
    slice_type: "sky_dive",
    primary: { sentence: "Pop Pour Share", flavor: "lemonLime" },
  },
  {
    ...base,
    id: "story",
    slice_type: "alternating_text",
    primary: {
      text_group: [
        {
          heading: title("From the fruit cart."),
          body: copy(
            "Zestora takes its cue from Hyderabad’s fruit stalls. Think pink guava sliced on the spot and a squeeze of lime over ripe mango.",
          ),
        },
        {
          heading: title("A little theatre."),
          body: copy(
            "A gold crown cap. Cold glass that beads in your hand. That first hiss when the bottle opens.",
          ),
        },
        {
          heading: title("Made for sharing."),
          body: copy(
            "Pick a flavour for the table. Each pack holds six bottles of the same soda. Serve chilled, straight from the glass.",
          ),
        },
      ],
    },
  },
  { ...base, id: "final", slice_type: "big_text", primary: {} },
];

export default function Index() {
  return <SliceZone slices={slices} components={components} />;
}
