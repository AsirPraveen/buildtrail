import type { BuildingPart, Measurement } from "./types";

// Stage templates: adding "Footing" in the admin brings its usual measurement fields with it,
// so on site the engineer only types numbers. Fields with a `key` also drive the section drawing.

export type StageTemplate = { name: string; part: BuildingPart; measurements: Measurement[] };

const m = (label: string, unit = "", key?: Measurement["key"]): Measurement => ({ label, value: "", unit, ...(key ? { key } : {}) });

export const TEMPLATES: StageTemplate[] = [
  { name: "Site clearing & setting out", part: "site", measurements: [m("Plot size", "ft"), m("Built-up area", "sq ft"), m("Orientation"), m("Reference level (GL)")] },
  { name: "Excavation", part: "excavation", measurements: [m("Excavation depth", "m"), m("Pit size", "m"), m("Number of pits"), m("Soil type")] },
  { name: "PCC bed", part: "footing", measurements: [m("PCC thickness", "mm"), m("Mix"), m("Curing", "days")] },
  {
    name: "Footing",
    part: "footing",
    measurements: [m("Footing depth below GL", "m", "footingDepth"), m("Footing size", "m"), m("Footing thickness", "mm", "footingThickness"), m("Concrete grade"), m("Steel"), m("Bar spacing", "mm c/c")],
  },
  { name: "Plinth beam", part: "plinth", measurements: [m("Plinth beam size", "mm"), m("Concrete grade"), m("Main bars"), m("Stirrups")] },
  { name: "Basement (plinth) filling", part: "plinth", measurements: [m("Basement height above GL", "m", "plinthHeight"), m("Filling material"), m("Compaction layers", "mm"), m("Floor bed (PCC)", "mm")] },
  { name: "Columns", part: "columns", measurements: [m("Column size", "mm"), m("Number of columns"), m("Main bars"), m("Ties"), m("Concrete grade")] },
  { name: "Brickwork up to lintel", part: "walls", measurements: [m("External wall", "mm"), m("Internal wall", "mm"), m("Brick type"), m("Mortar ratio")] },
  { name: "Lintel & sunshade", part: "lintel", measurements: [m("Lintel level from floor", "m", "lintelLevel"), m("Lintel size", "mm"), m("Sunshade projection", "mm"), m("Sunshade thickness", "mm")] },
  {
    name: "Roof slab & beams",
    part: "slab",
    measurements: [m("Floor height (FFL to slab top)", "m", "floorHeight"), m("Slab thickness", "mm", "slabThickness"), m("Beam size", "mm"), m("Beam depth", "mm", "beamDepth"), m("Concrete grade"), m("Curing", "days")],
  },
  { name: "First floor brickwork", part: "upper", measurements: [m("External wall", "mm"), m("Internal wall", "mm"), m("Progress", "%")] },
  { name: "First floor roof slab", part: "roof", measurements: [m("Slab thickness", "mm"), m("Concrete grade"), m("Curing", "days")] },
  { name: "Parapet & terrace", part: "roof", measurements: [m("Parapet height", "m", "parapetHeight"), m("Terrace waterproofing")] },
  { name: "Plastering", part: "finishes", measurements: [m("Internal plaster", "mm"), m("External plaster", "mm"), m("Mix")] },
  { name: "Flooring", part: "finishes", measurements: [m("Tile size", "mm"), m("Tile type"), m("Area", "sq ft")] },
  { name: "Painting & handover", part: "finishes", measurements: [m("Primer coats"), m("Paint coats"), m("Handover date")] },
];
