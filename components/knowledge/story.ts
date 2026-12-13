// The scroll story for the Knowledge world. Each step frames part of the system and dims the rest.
import type { SiteId } from "./sites";

export type Step = {
  chapter: string;
  title?: string;
  text: string[];
  /** a quiet line under the text, such as how to use the page */
  hint?: string;
  /** installations in focus, or every one */
  focus: SiteId[] | "all";
  /** bring the traffic into focus too */
  traffic?: boolean;
};

export const STEPS: Step[] = [
  {
    chapter: "The System",
    title: "Follow the Power",
    text: [
      "Clean electricity is made in many places, carried by the grid and used in homes, vehicles and industry.",
    ],
    hint: "Scroll to follow it through the system",
    focus: "all",
    traffic: true,
  },
  {
    chapter: "Making Power",
    title: "Solar Farms",
    text: ["Rows of panels turn sunlight directly into electricity.", "Trackers tilt the panels through the day so they face the sun for longer."],
    focus: ["solar"],
  },
  {
    chapter: "Making Power",
    title: "Wind on Land and at Sea",
    text: ["Wind turns the blades of a turbine, which spins a generator.", "Offshore turbines are larger because winds at sea are stronger and steadier."],
    focus: ["wind", "offshore"],
  },
  {
    chapter: "Making Power",
    title: "Power From Water",
    text: [
      "A dam releases water from its reservoir through turbines whenever power is needed.",
      "A tidal barrage does the same with the rising and falling tide, which is highly predictable.",
    ],
    focus: ["hydro", "marine"],
  },
  {
    chapter: "Making Power",
    title: "Steady Heat",
    text: ["Geothermal plants use heat from deep underground to make steam.", "Biomass plants burn wood chips and crop waste. Both can run around the clock."],
    focus: ["geothermal", "bioenergy"],
  },
  {
    chapter: "Moving Power",
    title: "The Grid",
    text: [
      "Substations and transmission lines carry power from where it is made to where it is used.",
      "As more renewables connect, power flows in from many places at once.",
    ],
    focus: ["hub"],
  },
  {
    chapter: "Storing Power",
    title: "Batteries",
    text: ["Batteries charge when sun and wind are plentiful.", "They release power when demand peaks or generation falls."],
    focus: ["storage"],
  },
  {
    chapter: "Storing Power",
    title: "Green Hydrogen",
    text: [
      "Electrolysers use renewable power to split water into hydrogen and oxygen.",
      "The hydrogen can be stored and used by heavy industry, shipping and other sectors that are hard to electrify.",
    ],
    focus: ["hydrogen"],
  },
  {
    chapter: "Using Power",
    title: "Power Flows Both Ways",
    text: [
      "Homes and businesses with rooftop panels draw power from the grid and send their surplus back.",
      "Heat pumps replace gas boilers and electric cars charge on the driveway.",
    ],
    focus: ["homes", "rooftop"],
  },
  {
    chapter: "Using Power",
    title: "Electric Transport",
    text: ["Electric cars and buses charge from the grid.", "Charging when power is plentiful and cheap helps balance the system."],
    focus: ["ev"],
    traffic: true,
  },
  {
    chapter: "Using Power",
    title: "Cities and Industry",
    text: ["Offices, factories and data centres are switching to electricity.", "Together they draw power day and night."],
    focus: ["city", "industry"],
  },
  {
    chapter: "Explore",
    title: "Explore the System",
    text: ["Select any installation to learn how it works and to see deals and statistics."],
    focus: "all",
    traffic: true,
  },
];

/** Chapters in order, each with the index of its first step. */
export const CHAPTERS = STEPS.reduce<{ name: string; first: number }[]>((acc, s, i) => {
  if (!acc.some((c) => c.name === s.chapter)) acc.push({ name: s.chapter, first: i });
  return acc;
}, []);
