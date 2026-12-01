// The installations shown in the Knowledge world, their place on the plan and what they are.
export type SiteId = "hub" | "solar" | "wind" | "offshore" | "hydro" | "geothermal" | "storage" | "hydrogen" | "bioenergy" | "marine" | "rooftop";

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
};

export const SITES: Site[] = [
  { id: "hub", name: "Grid and Transmission", blurb: "Substations and power lines that carry electricity from where it is made to where it is used.", color: "#0b5cad", pos: [0, 0], size: [5.4, 4.6], labelY: 3.2 },
  { id: "solar", name: "Solar Farm", blurb: "Rows of photovoltaic panels that turn sunlight directly into electricity.", color: "#f59e0b", pos: [-16, -11], size: [6.4, 4.8], lane: -1.2, labelY: 1.6, sector: "solar" },
  { id: "hydro", name: "Hydropower", blurb: "A dam holds water in a reservoir and releases it through turbines to generate power on demand.", color: "#0ea5e9", pos: [-5.5, -11], size: [6, 5], lane: -0.5, labelY: 2, sector: "hydro" },
  { id: "geothermal", name: "Geothermal Plant", blurb: "Heat from deep underground makes steam that drives turbines around the clock.", color: "#f97316", pos: [5.5, -11], size: [5.6, 4.6], lane: -0.5, labelY: 3.6, sector: "geothermal" },
  { id: "offshore", name: "Offshore Wind", blurb: "Large turbines at sea, where winds are stronger and steadier than on land.", color: "#14b8a6", pos: [16, -11], size: [6.4, 5.2], lane: -1.2, labelY: 4.8, sector: "wind" },
  { id: "wind", name: "Onshore Wind", blurb: "Wind turns the blades of a turbine, which spin a generator.", color: "#10b981", pos: [-16, 0], size: [5.4, 4.6], lane: 0, labelY: 5, sector: "wind" },
  { id: "storage", name: "Battery Storage", blurb: "Batteries store power when it is plentiful and release it when demand peaks.", color: "#22c55e", pos: [16, 0], size: [5, 3.8], lane: 0, labelY: 1.6, sector: "storage" },
  { id: "rooftop", name: "Rooftop and Commercial Solar", blurb: "Panels on homes, offices and factories that supply the building and sell any surplus.", color: "#6366f1", pos: [-16, 11], size: [5.6, 4.6], lane: 1.2, labelY: 3.4, sector: "solar" },
  { id: "hydrogen", name: "Green Hydrogen", blurb: "Electrolysers use renewable power to split water, making hydrogen for industry and transport.", color: "#06b6d4", pos: [-5.5, 11], size: [5.4, 4.4], lane: 0.5, labelY: 2.2, sector: "hydrogen" },
  { id: "bioenergy", name: "Bioenergy", blurb: "Organic waste and crops are turned into biogas, heat and electricity.", color: "#84cc16", pos: [5.5, 11], size: [5.2, 4.4], lane: 0.5, labelY: 2.6, sector: "bioenergy" },
  { id: "marine", name: "Tidal and Marine", blurb: "Underwater turbines capture the predictable flow of tides and currents.", color: "#3b82f6", pos: [16, 11], size: [5, 4.2], lane: 1.2, labelY: 1.2, sector: "marine" },
];
