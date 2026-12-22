// The installations shown in the Knowledge world, their place on the plan and one striking fact for each card.
export type SiteId = "hub" | "solar" | "wind" | "offshore" | "hydro" | "geothermal" | "storage" | "hydrogen" | "bioenergy" | "marine" | "rooftop" | "homes" | "ev" | "city" | "industry";

export type Site = {
  id: SiteId;
  name: string;
  /** One striking fact shown on the card, so it adds to the story text rather than repeating it. */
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
  { id: "hub", name: "Grid and Transmission", blurb: "The world needs 80\u00a0million\u00a0km of new or upgraded electricity grids by 2040.", color: "#0b5cad", pos: [0, 0], size: [10, 8], labelY: 3.4 },
  { id: "solar", name: "Solar Farm", blurb: "The world now generates over 10\u00a0times more solar power than in 2015. Solar overtook wind in 2025.", color: "#f59e0b", pos: [-23, -14], size: [9, 7], lane: -1.6, labelY: 1.8, sector: "solar" },
  { id: "hydro", name: "Hydropower", blurb: "Hydropower remains the world's largest source of renewable electricity. China's Three Gorges Dam has a massive 22.5\u00a0GW capacity.", color: "#0ea5e9", pos: [-7.5, -14], size: [9.5, 8], lane: -0.6, labelY: 2.8, sector: "hydro" },
  { id: "geothermal", name: "Geothermal Plant", blurb: "Geothermal energy first lit five light bulbs in Larderello, Italy, in 1904.", color: "#f97316", pos: [7.5, -14], size: [9, 7.5], lane: -0.6, labelY: 3.4, sector: "geothermal" },
  { id: "offshore", name: "Offshore Wind", blurb: "Denmark built the world's first offshore wind farm in 1991, with just 11 turbines.", color: "#14b8a6", pos: [23, -14], size: [10, 8], lane: -1.6, labelY: 8.2, sector: "wind" },
  { id: "wind", name: "Onshore Wind", blurb: "Wind supplied 60% of Denmark's electricity in 2025, including both onshore and offshore generation.", color: "#10b981", pos: [-23, 0], size: [8.5, 7.5], lane: 0, labelY: 7.8, sector: "wind" },
  { id: "storage", name: "Battery Storage", blurb: "Battery storage costs fell by 93% between 2010 and 2024.", color: "#22c55e", pos: [23, 0], size: [8.5, 6.5], lane: 0, labelY: 1.6, sector: "storage" },
  { id: "rooftop", name: "Rooftop and Commercial Solar", blurb: "About one in three Australian homes now have rooftop solar panels.", color: "#6366f1", pos: [-23, 14], size: [9.5, 7.5], lane: 1.6, labelY: 3.8, sector: "solar" },
  { id: "hydrogen", name: "Green Hydrogen", blurb: "Low-emissions hydrogen accounted for just 1% of global hydrogen supply in 2025.", color: "#06b6d4", pos: [-7.5, 14], size: [9, 7], lane: 0.6, labelY: 2.4, sector: "hydrogen" },
  { id: "bioenergy", name: "Bioenergy", blurb: "Bioenergy supplies over half of the world's renewable energy, mostly in the form of heat.", color: "#84cc16", pos: [7.5, 14], size: [9, 7], lane: 0.6, labelY: 4.6, sector: "bioenergy" },
  { id: "marine", name: "Tidal and Marine", blurb: "France's La Rance, the world's first tidal power station, has been operating since 1966.", color: "#3b82f6", pos: [23, 14], size: [8.5, 7], lane: 1.6, labelY: 2.0, sector: "marine" },
  { id: "homes", name: "Homes", blurb: "Heat pumps can be three to five times more energy efficient than gas boilers.", color: "#f43f5e", pos: [-23, 28], size: [9, 7], lane: 2.4, labelY: 1.6, demand: true },
  { id: "ev", name: "EV Charging", blurb: "One in four new cars sold worldwide in 2025 was electric.", color: "#8b5cf6", pos: [-7.5, 28], size: [9, 7], lane: 1.2, labelY: 1.6, demand: true },
  { id: "city", name: "City Centre", blurb: "Cities account for around three-quarters of the world's energy consumption.", color: "#64748b", pos: [7.5, 28], size: [9, 7], lane: 1.2, labelY: 7.8, demand: true },
  { id: "industry", name: "Industry and Data Centres", blurb: "Data centres used 1.5% of global electricity in 2024. Demand could more than double by 2030.", color: "#eab308", pos: [23, 28], size: [9, 7], lane: 2.4, labelY: 2.2, demand: true },
];

/** Every installation is scaled to the same width on the plan, about 10.5 units. */
const WIDTH = 10.5;
export const SITES: Site[] = BASE.map((s) => {
  const scale = s.id === "hub" ? 1 : WIDTH / s.size[0];
  return { ...s, scale, size: [s.size[0] * scale, s.size[1] * scale], labelY: (s.labelY ?? 3) * scale };
});
