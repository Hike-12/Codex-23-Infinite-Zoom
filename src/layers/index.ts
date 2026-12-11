import { city } from "./city";
import { desk, display } from "./desk";
import { matrix, silicon, crystal, atom } from "./micro";
import type { Draw } from "./draw";
import type { Anchor } from "../zoomEngine";
type World = Anchor & {
  name: string;
  short: string;
  meters: number;
  scaleLabel: string;
  description: string;
  target: string;
  draw: Draw;
};
export const worlds = [
  {
    name: "Twilight City",
    short: "City",
    meters: 1000,
    scaleLabel: "1 km",
    anchorX: 780,
    anchorY: 342,
    target: "Window 14F",
    description: "A single lit window in a city settling into night.",
    draw: city,
  },
  {
    name: "Late-Night Desk",
    short: "Desk",
    meters: 3,
    scaleLabel: "3 m",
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
    meters: 0.1,
    scaleLabel: "10 cm",
    anchorX: 814,
    anchorY: 300,
    target: "White pixel",
    description: "A landscape on glass resolves into points of light.",
    draw: display,
  },
  {
    name: "RGB Subpixel",
    short: "Subpixels",
    meters: 0.0002,
    scaleLabel: "200 µm",
    anchorX: 738,
    anchorY: 342,
    target: "Silicon substrate",
    description: "Stripes of red, green, and blue share a single pixel.",
    draw: matrix,
  },
  {
    name: "Silicon Die",
    short: "Transistor",
    meters: 1e-7,
    scaleLabel: "100 nm",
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
    meters: 1e-9,
    scaleLabel: "1 nm",
    anchorX: 710,
    anchorY: 320,
    target: "Silicon atom",
    description: "Silicon atoms vibrate around their places in the crystal.",
    draw: crystal,
  },
  {
    name: "Silicon Atom",
    short: "Atom",
    meters: 1e-10,
    scaleLabel: "1 Å",
    anchorX: 720,
    anchorY: 320,
    target: "Nucleus",
    description: "An orbital model traces the space around a luminous nucleus.",
    draw: atom,
  },
] satisfies World[];
