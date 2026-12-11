// BuildTrail data model. Firestore: settings/company · projects/{id} (stages are embedded in the
// project so a client's page is a single read). A project's document ID is its secret link token,
// or a hash of token + PIN when a PIN is set (see src/lib/project-id.ts).

export type MediaItem = {
  id: string;
  type: "photo" | "video";
  /** Cloudinary public ID or an absolute URL. */
  src: string;
  width: number;
  height: number;
  caption?: string;
  /** Video only: a still to show before it plays (URL or Cloudinary ID). */
  poster?: string;
  /** Video only: play just this part, in seconds, on a loop (e.g. [2, 5] for a 3 s clip). */
  clip?: [number, number];
};

/** Measurements that also drive the section drawing. Values are in metres unless the unit is mm. */
export type DrawingKey =
  | "footingDepth"
  | "footingThickness"
  | "plinthHeight"
  | "lintelLevel"
  | "floorHeight"
  | "slabThickness"
  | "beamDepth"
  | "parapetHeight";

export type Measurement = {
  label: string;
  value: string;
  unit?: string;
  key?: DrawingKey;
};

export type StageStatus = "done" | "in-progress" | "upcoming";

/** The part of the building a stage builds, highlighted in the section drawing. */
export type BuildingPart = "site" | "excavation" | "footing" | "plinth" | "columns" | "walls" | "lintel" | "slab" | "upper" | "roof" | "finishes";

export type Stage = {
  id: string;
  name: string;
  part?: BuildingPart;
  status: StageStatus;
  plannedStart?: string; // yyyy-mm-dd
  plannedEnd?: string;
  actualStart?: string;
  actualEnd?: string;
  measurements: Measurement[];
  media: MediaItem[];
  note?: string;
  verifiedBy?: string;
};

export type Project = {
  id: string;
  linkToken: string;
  pin?: string;
  title: string;
  client: string;
  location: string;
  buildingType: string;
  plotArea?: string;
  builtUpArea?: string;
  engineer?: string;
  startDate?: string;
  targetDate?: string;
  cover?: MediaItem | null;
  stages: Stage[];
  updatedAt?: { seconds: number } | null;
  createdAt?: { seconds: number } | null;
};

export type Company = {
  name: string;
  tagline: string;
  phone: string; // digits with country code, for WhatsApp
  email: string;
  address: string;
  registration?: string; // e.g. licence / registration number shown in the footer
};
