import type { BuildingPart, Project, StageStatus } from "@/content/types";
import { useId, type KeyboardEvent } from "react";
import { levelsOf, PART_LABEL, partStatus } from "@/lib/drawing";

// A building cross-section drawn from the engineer's own measurements. Each part is coloured by
// status (done / in progress / planned); the part for the stage being read glows, the rest dim.

const W = 470;
const S = 46; // pixels per metre
const PAD_TOP = 18;
const C_L = 112; // column centres
const C_R = 262;
const CW = 16; // column width
const PAD_W = 72; // footing pad width

const fmt = (m: number) => m.toFixed(2);
const mm = (m: number) => `${Math.round(m * 1000)} mm`;

type Props = {
  project: Project;
  activePart?: BuildingPart | null;
  compact?: boolean;
  /** Makes each part with stages tappable (and reachable by keyboard). */
  onPick?: (part: BuildingPart) => void;
  /** Called with the part under the pointer or focus, and null when it leaves. */
  onHover?: (part: BuildingPart | null) => void;
};

export default function SectionDrawing({ project, activePart, compact, onPick, onHover }: Props) {
  // Pattern ids must be unique per drawing: a page can hold two (side panel and phone sheet),
  // and url(#id) would otherwise point into the hidden one.
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const id = (name: string) => `bt-${name}-${uid}`;
  const ref = (name: string) => `url(#${id(name)})`;
  const { levels: L, recorded } = levelsOf(project);
  const status = partStatus(project);

  const FFL = L.plinthHeight;
  const top = FFL + L.floorHeight * 2 + L.parapetHeight + 0.5;
  const bottom = -(L.footingDepth + 0.1 + 0.35);
  const H = Math.round(PAD_TOP + (top - bottom) * S + 8);
  const y = (lev: number) => PAD_TOP + (top - lev) * S;

  // Colour each part by its status; parts with no stages are drawn as finished context.
  const look = (part: BuildingPart, kind: "rcc" | "brick" | "fill" = "rcc") => {
    const st: StageStatus = status[part] ?? "done";
    const fill =
      st === "done" ? (kind === "brick" ? ref("brick") : kind === "fill" ? ref("fill") : "var(--concrete)") : st === "in-progress" ? "rgba(240,165,0,0.32)" : "none";
    const stroke = st === "done" ? "var(--ink)" : st === "in-progress" ? "var(--amber-ink)" : "var(--muted)";
    return { fill, stroke, strokeWidth: 1.1, strokeDasharray: st === "upcoming" ? "4 3" : undefined };
  };
  const cls = (part: BuildingPart) => [activePart === part ? "is-active" : "", status[part] === "in-progress" ? "is-progress" : ""].join(" ");
  // Props for a part's group: tappable when it has stages and the drawing is interactive.
  // Labels and dimension lines are tappable too, but only the shapes take keyboard focus.
  const pick = (part: BuildingPart, focusable = true) => {
    if (!onPick || !status[part]) return { "data-part": part, className: cls(part) };
    const go = () => onPick(part);
    return {
      "data-part": part,
      className: `${cls(part)} can-pick`,
      pointerEvents: "all" as const,
      onClick: go,
      onPointerEnter: () => onHover?.(part),
      onPointerLeave: () => onHover?.(null),
      ...(focusable && {
        tabIndex: 0,
        role: "button",
        "aria-label": `${PART_LABEL[part]}: open its stage`,
        onFocus: () => onHover?.(part),
        onBlur: () => onHover?.(null),
        onKeyDown: (e: KeyboardEvent) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            go();
          }
        },
      }),
    };
  };

  const xL = C_L - CW / 2; // outer faces
  const xR = C_R + CW / 2;
  const inL = C_L + CW / 2; // inner faces
  const inR = C_R - CW / 2;
  const winL = 168;
  const winR = 214;
  const lintelTop = FFL + L.lintelLevel + 0.15;
  const slabTop = FFL + L.floorHeight;
  const slabBot = slabTop - L.slabThickness;
  const beamBot = slabBot - L.beamDepth;
  const roofTop = slabTop + L.floorHeight;
  const roofBot = roofTop - L.slabThickness;

  const dimLine = (from: number, to: number, x: number, part: BuildingPart, value: string, label: string, isRecorded: boolean | undefined) => {
    const y1 = y(Math.max(from, to));
    const y2 = y(Math.min(from, to));
    const mid = (y1 + y2) / 2;
    const color = isRecorded ? "var(--ink)" : "var(--muted)";
    return (
      <g {...pick(part, false)}>
        <line x1={x} x2={x} y1={y1} y2={y2} stroke={color} strokeWidth="1" markerStart={ref("tick")} markerEnd={ref("tick")} />
        <text x={x + 7} y={mid - 2} fontSize="12.5" fontWeight="600" fill={color} fontFamily="var(--font-mono)">
          {value}
        </text>
        <text x={x + 7} y={mid + 12} fontSize="9.5" fill="var(--muted)" fontFamily="var(--font-mono)">
          {isRecorded ? label : `${label} · planned`}
        </text>
      </g>
    );
  };

  const levelTag = (lev: number, text: string) => (
    <g>
      <line x1={52} x2={66} y1={y(lev)} y2={y(lev)} stroke="var(--line-2)" />
      <text x={4} y={y(lev) + 3.5} fontSize="9.5" fill="var(--muted)" fontFamily="var(--font-mono)">
        {text}
      </text>
    </g>
  );

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className={`drawing h-auto w-full ${activePart ? "has-active" : ""} ${onPick ? "is-pickable" : ""}`}
      role={onPick ? "group" : "img"}
      aria-label={`Section drawing of ${project.title}: footing ${fmt(L.footingDepth)} m below ground, basement ${fmt(L.plinthHeight)} m, lintel at ${fmt(L.lintelLevel)} m, floor height ${fmt(L.floorHeight)} m.`}
    >
      <defs>
        <pattern id={id("earth")} width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="8" stroke="var(--earth)" strokeWidth="1.2" />
        </pattern>
        <pattern id={id("brick")} width="16" height="8" patternUnits="userSpaceOnUse">
          <rect width="16" height="8" fill="var(--brick)" />
          <path d="M0 0H16M0 4H16M4 0V4M12 4V8" stroke="rgba(120,60,30,0.35)" strokeWidth="0.7" />
        </pattern>
        <pattern id={id("fill")} width="6" height="6" patternUnits="userSpaceOnUse">
          <rect width="6" height="6" fill="#ddd3c0" />
          <circle cx="2" cy="2" r="0.8" fill="rgba(90,70,40,0.45)" />
        </pattern>
        <marker id={id("tick")} viewBox="0 0 10 10" refX="5" refY="5" markerWidth="8" markerHeight="8" orient="auto">
          <path d="M1 9L9 1" stroke="currentColor" strokeWidth="1.4" />
        </marker>
      </defs>

      {/* Ground */}
      <rect x={66} y={y(0)} width={234} height={y(bottom) - y(0)} fill={ref("earth")} opacity="0.55" />

      {/* Finishes: plaster lines and window frames. Drawn first so that, when the drawing is
          tappable, it only catches taps the structure doesn't (the window, the outline). */}
      <g {...pick("finishes")} {...look("finishes")} style={{ fill: "none" }}>
        <rect x={winL + 2} y={y(FFL + L.lintelLevel) + 2} width={winR - winL - 4} height={(L.lintelLevel - 0.9) * S - 4} />
        <line x1={(winL + winR) / 2} x2={(winL + winR) / 2} y1={y(FFL + L.lintelLevel) + 2} y2={y(FFL + 0.9) - 2} />
        <rect x={xL - 3} y={y(roofTop)} width={xR - xL + 6} height={(roofTop - FFL) * S} />
      </g>

      {/* Site: ground line and setting-out pegs */}
      <g {...pick("site")}>
        <rect x={40} y={y(0) - 12} width={264} height={16} fill="transparent" />
        <line x1={40} x2={304} y1={y(0)} y2={y(0)} stroke="var(--ink)" strokeWidth="1.4" />
        <path d={`M74 ${y(0) - 10}l5 10l5 -10z M286 ${y(0) - 10}l5 10l5 -10z`} fill="var(--amber)" stroke="var(--amber-ink)" strokeWidth="0.8" />
      </g>

      {/* Excavation pits */}
      <g {...pick("excavation")} fill="none" stroke="var(--ink-2)" strokeDasharray="3 3">
        <path d={`M${C_L - PAD_W / 2 - 10} ${y(0)}V${y(-L.footingDepth - 0.1)}H${C_L + PAD_W / 2 + 10}V${y(0)}`} />
        <path d={`M${C_R - PAD_W / 2 - 10} ${y(0)}V${y(-L.footingDepth - 0.1)}H${C_R + PAD_W / 2 + 10}V${y(0)}`} />
      </g>

      {/* PCC + footing pads */}
      <g {...pick("footing")}>
        {[C_L, C_R].map((c) => (
          <g key={c}>
            <rect x={c - PAD_W / 2 - 5} y={y(-L.footingDepth)} width={PAD_W + 10} height={0.1 * S} {...look("footing", "fill")} />
            <rect x={c - PAD_W / 2} y={y(-L.footingDepth + L.footingThickness)} width={PAD_W} height={L.footingThickness * S} {...look("footing")} />
          </g>
        ))}
      </g>

      {/* Plinth: column necks, basement filling, plinth beam, floor */}
      <g {...pick("plinth")}>
        {[C_L, C_R].map((c) => (
          <rect key={c} x={c - CW / 2} y={y(FFL - 0.3)} width={CW} height={(FFL - 0.3 + L.footingDepth - L.footingThickness) * S} {...look("plinth")} />
        ))}
        <rect x={inL} y={y(FFL - 0.3)} width={inR - inL} height={(FFL - 0.3) * S} {...look("plinth", "fill")} />
        <rect x={xL - 2} y={y(FFL)} width={xR - xL + 4} height={0.3 * S} {...look("plinth")} />
      </g>

      {/* Ground-floor columns */}
      <g {...pick("columns")}>
        {[C_L, C_R].map((c) => (
          <rect key={c} x={c - CW / 2} y={y(beamBot)} width={CW} height={(beamBot - FFL) * S} {...look("columns")} />
        ))}
      </g>

      {/* Ground-floor walls with a window */}
      <g {...pick("walls")}>
        <rect x={inL} y={y(FFL + 0.9)} width={inR - inL} height={0.9 * S} {...look("walls", "brick")} />
        <rect x={inL} y={y(FFL + L.lintelLevel)} width={winL - inL} height={(L.lintelLevel - 0.9) * S} {...look("walls", "brick")} />
        <rect x={winR} y={y(FFL + L.lintelLevel)} width={inR - winR} height={(L.lintelLevel - 0.9) * S} {...look("walls", "brick")} />
        <rect x={inL} y={y(beamBot)} width={inR - inL} height={Math.max(0, beamBot - lintelTop) * S} {...look("walls", "brick")} />
      </g>

      {/* Lintel band + sunshade */}
      <g {...pick("lintel")}>
        <rect x={inL} y={y(lintelTop)} width={inR - inL} height={0.15 * S} {...look("lintel")} />
        <path d={`M${xL} ${y(lintelTop)}H${xL - 0.6 * S}v${0.075 * S}L${xL} ${y(lintelTop) + 0.1 * S}z`} {...look("lintel")} />
      </g>

      {/* Roof slab and beams */}
      <g {...pick("slab")}>
        <rect x={inL} y={y(slabBot)} width={inR - inL} height={L.beamDepth * S} {...look("slab")} />
        <rect x={xL - 14} y={y(slabTop)} width={xR - xL + 28} height={L.slabThickness * S + 0.5} {...look("slab")} />
      </g>

      {/* First floor: columns and walls */}
      <g {...pick("upper")}>
        {[C_L, C_R].map((c) => (
          <rect key={c} x={c - CW / 2} y={y(roofBot)} width={CW} height={(roofBot - slabTop) * S} {...look("upper")} />
        ))}
        <rect x={inL} y={y(slabTop + 0.9)} width={inR - inL} height={0.9 * S} {...look("upper", "brick")} />
        <rect x={inL} y={y(roofBot)} width={winL - inL} height={(roofBot - slabTop - 0.9) * S} {...look("upper", "brick")} />
        <rect x={winR} y={y(roofBot)} width={inR - winR} height={(roofBot - slabTop - 0.9) * S} {...look("upper", "brick")} />
        <rect x={winL} y={y(roofBot)} width={winR - winL} height={(roofBot - slabTop - L.lintelLevel) * S} {...look("upper", "brick")} />
      </g>

      {/* First-floor roof slab and parapet */}
      <g {...pick("roof")}>
        <rect x={xL - 14} y={y(roofTop)} width={xR - xL + 28} height={L.slabThickness * S + 0.5} {...look("roof")} />
        <rect x={xL - 14} y={y(roofTop + L.parapetHeight)} width={7} height={L.parapetHeight * S} {...look("roof", "brick")} />
        <rect x={xR + 7} y={y(roofTop + L.parapetHeight)} width={7} height={L.parapetHeight * S} {...look("roof", "brick")} />
      </g>

      {/* Level tags */}
      {!compact && (
        <>
          {levelTag(0, "GL ±0.00")}
          {levelTag(FFL, `FFL +${fmt(FFL)}`)}
          {levelTag(slabTop, `+${fmt(slabTop)}`)}
          {levelTag(roofTop, `+${fmt(roofTop)}`)}
        </>
      )}

      {/* Dimensions from the recorded measurements */}
      {dimLine(0, -L.footingDepth, 318, "footing", `${fmt(L.footingDepth)} m`, "footing depth", recorded.footingDepth)}
      {dimLine(0, FFL, 318, "plinth", `${fmt(FFL)} m`, "basement height", recorded.plinthHeight)}
      {dimLine(FFL, FFL + L.lintelLevel, 318, "lintel", `${fmt(L.lintelLevel)} m`, "lintel from floor", recorded.lintelLevel)}
      <g {...pick("slab", false)}>
        <line x1={xR + 14} x2={316} y1={y(slabTop) + 3} y2={y(slabTop) + 3} stroke="var(--line-2)" />
        <text x={318} y={y(slabTop) - 1} fontSize="12.5" fontWeight="600" fill={recorded.floorHeight ? "var(--ink)" : "var(--muted)"} fontFamily="var(--font-mono)">
          {fmt(L.floorHeight)} m
        </text>
        <text x={318} y={y(slabTop) + 12} fontSize="9.5" fill="var(--muted)" fontFamily="var(--font-mono)">
          floor height
        </text>
        <text x={318} y={y(slabTop) + 24} fontSize="9.5" fill="var(--muted)" fontFamily="var(--font-mono)">
          slab {mm(L.slabThickness)} · beam {mm(L.beamDepth)}
        </text>
      </g>
      <g {...pick("roof", false)}>
        <text x={318} y={y(roofTop + L.parapetHeight / 2) + 4} fontSize="9.5" fill="var(--muted)" fontFamily="var(--font-mono)">
          parapet {fmt(L.parapetHeight)} m{recorded.parapetHeight ? "" : " · planned"}
        </text>
      </g>
    </svg>
  );
}
