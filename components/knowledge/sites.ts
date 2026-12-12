// The installations shown in the Knowledge world, their place on the plan and what they are.
export type SiteId = "hub" | "solar" | "wind" | "offshore" | "hydro" | "geothermal" | "storage" | "hydrogen" | "bioenergy" | "marine" | "rooftop" | "homes" | "ev" | "city" | "industry";

export type Site = {
  id: SiteId;
  name: string;
  blurb: string;
  color: string;
  /** x and z on the plan */
  pos: [number, number];
  /** footprint used for clicking */
  size: [number, number];
  lane?: number;
  labelY?: number;
  sector?: string;
  /** model scale, so every installation has a similar footprint */
  scale?: number;
  /** where power is used rather than made, so the pulses flow out to it */
  demand?: boolean;
};

const BASE: Site[] = [
  { id: "hub", name: "Grid and Transmission", blurb: "Substations and power lines that carry electricity from where it is made to where it is used.", color: "#0b5cad", pos: [0, 0], size: [10, 8], labelY: 3.4 },
  { id: "solar", name: "Solar Farm", blurb: "Rows of photovoltaic panels that turn sunlight directly into electricity.", color: "#f59e0b", pos: [-23, -14], size: [9, 7], lane: -1.6, labelY: 1.8, sector: "solar" },
  { id: "hydro", name: "Hydropower", blurb: "A dam holds water in a reservoir and releases it through turbines to generate power on demand.", color: "#0ea5e9", pos: [-7.5, -14], size: [9.5, 8], lane: -0.6, labelY: 2.8, sector: "hydro" },
  { id: "geothermal", name: "Geothermal Plant", blurb: "Heat from deep underground makes steam that drives turbines around the clock.", color: "#f97316", pos: [7.5, -14], size: [9, 7.5], lane: -0.6, labelY: 3.4, sector: "geothermal" },
  { id: "offshore", name: "Offshore Wind", blurb: "Large turbines at sea, where winds are stronger and steadier than on land.", color: "#14b8a6", pos: [23, -14], size: [10, 8], lane: -1.6, labelY: 8.2, sector: "wind" },
  { id: "wind", name: "Onshore Wind", blurb: "Wind turns the blades of a turbine, which spin a generator.", color: "#10b981", pos: [-23, 0], size: [8.5, 7.5], lane: 0, labelY: 7.8, sector: "wind" },
  { id: "storage", name: "Battery Storage", blurb: "Batteries store power when it is plentiful and release it when demand peaks.", color: "#22c55e", pos: [23, 0], size: [8.5, 6.5], lane: 0, labelY: 1.6, sector: "storage" },
  { id: "rooftop", name: "Rooftop and Commercial Solar", blurb: "Panels on homes, offices and factories that supply the building and sell any surplus.", color: "#6366f1", pos: [-23, 14], size: [9.5, 7.5], lane: 1.6, labelY: 3.8, sector: "solar" },
  { id: "hydrogen", name: "Green Hydrogen", blurb: "Electrolysers use renewable power to split water, making hydrogen for industry and transport.", color: "#06b6d4", pos: [-7.5, 14], size: [9, 7], lane: 0.6, labelY: 2.4, sector: "hydrogen" },
  { id: "bioenergy", name: "Bioenergy", blurb: "Biomass plants burn wood chips and crop waste to raise steam that drives a turbine.", color: "#84cc16", pos: [7.5, 14], size: [9, 7], lane: 0.6, labelY: 4.6, sector: "bioenergy" },
  { id: "marine", name: "Tidal and Marine", blurb: "A barrage across an estuary lets the rising and falling tide flow through turbines, a highly predictable source of power.", color: "#3b82f6", pos: [23, 14], size: [8.5, 7], lane: 1.6, labelY: 2.0, sector: "marine" },
  { id: "homes", name: "Homes", blurb: "Homes with rooftop panels, heat pumps and electric cars both draw power from the grid and send surplus back.", color: "#f43f5e", pos: [-23, 28], size: [9, 7], lane: 2.4, labelY: 1.6, demand: true },
  { id: "ev", name: "EV Charging", blurb: "Charging hubs fill electric vehicles, ideally when power is plentiful and cheap.", color: "#8b5cf6", pos: [-7.5, 28], size: [9, 7], lane: 1.2, labelY: 1.6, demand: true },
  { id: "city", name: "City Centre", blurb: "Offices, shops and transport that run on electricity around the clock.", color: "#64748b", pos: [7.5, 28], size: [9, 7], lane: 1.2, labelY: 7.8, demand: true },
  { id: "industry", name: "Industry and Data Centres", blurb: "Factories switching from fossil fuels to electric heat and data centres that draw power day and night.", color: "#eab308", pos: [23, 28], size: [9, 7], lane: 2.4, labelY: 2.2, demand: true },
];

/** Every installation is scaled to the same width on the plan, about 10.5 units. */
const WIDTH = 10.5;
export const SITES: Site[] = BASE.map((s) => {
  const scale = s.id === "hub" ? 1 : WIDTH / s.size[0];
  return { ...s, scale, size: [s.size[0] * scale, s.size[1] * scale], labelY: (s.labelY ?? 3) * scale };
});
