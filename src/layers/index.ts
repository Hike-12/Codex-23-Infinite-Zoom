import { city } from "./city";
import { desk, display } from "./desk";
import { matrix, silicon, crystal, atom } from "./micro";
import type { Draw } from "./draw";
import type { Anchor } from "../zoomEngine";
type World = Anchor & {
  name: string;
  short: string;
  exponent: number;
  description: string;
  target: string;
  draw: Draw;
};
export const worlds = [
  {
    name: "Twilight City",
    short: "City",
    exponent: 3,
    anchorX: 780,
    anchorY: 342,
    target: "Window 14F",
    description: "A single lit window in a city settling into night.",
    draw: city,
  },
  {
    name: "Late-Night Desk",
    short: "Desk",
    exponent: 1,
    anchorX: 752,
    anchorY: 332,
    target: "Laptop display",
    description:
      "A pool of lamplight, an open laptop, and the last cup of the evening.",
    draw: desk,
  },
  {
    name: "Laptop Display",
    short: "Display",
    exponent: -1,
    anchorX: 814,
    anchorY: 300,
    target: "White pixel",
    description: "A landscape on glass resolves into points of light.",
    draw: display,
  },
  {
    name: "Subpixel Matrix",
    short: "Subpixels",
    exponent: -4,
    anchorX: 738,
    anchorY: 342,
    target: "Silicon substrate",
    description: "Stripes of red, green, and blue share a single pixel.",
    draw: matrix,
  },
  {
    name: "Silicon Die",
    short: "Transistor",
    exponent: -7,
    anchorX: 725,
    anchorY: 315,
    target: "Transistor gate",
    description:
      "Copper pathways carry signals across a forest of transistor gates.",
    draw: silicon,
  },
  {
    name: "Crystal Lattice",
    short: "Lattice",
    exponent: -9,
    anchorX: 710,
    anchorY: 320,
    target: "Silicon atom",
    description: "Silicon atoms vibrate around their places in the crystal.",
    draw: crystal,
  },
  {
    name: "Silicon Atom",
    short: "Atom",
    exponent: -10,
    anchorX: 720,
    anchorY: 320,
    target: "Nucleus",
    description: "An orbital model traces the space around a luminous nucleus.",
    draw: atom,
  },
] satisfies World[];
