export type ShapeType = "rectangle" | "l-shape" | "u-shape";

export type MaterialId =
  | "Granite"
  | "Quartz"
  | "Marble"
  | "Quartzite"
  | "Butcher Block"
  | "Laminate";

export type EdgeProfileId =
  | "eased"
  | "half-bullnose"
  | "full-bullnose"
  | "ogee"
  | "mitered";

export type CornerType = "square" | "radius" | "clipped";

export type CutoutType =
  | "undermount-sink"
  | "dropin-sink"
  | "farmhouse-sink"
  | "cooktop"
  | "faucet-hole";

export interface CutoutItem {
  id: string;
  type: CutoutType;
  x: number; // inches from left of bounding box
  y: number; // inches from top of bounding box
  width: number; // inches
  height: number; // inches
}

export interface CounterLayout {
  shape: ShapeType;
  // Rectangle
  rectWidth: number;
  rectDepth: number;
  // L-Shape (top horizontal + left vertical leg)
  lTopWidth: number;
  lTopDepth: number;
  lLegLength: number; // total height of left leg
  lLegWidth: number;
  // U-Shape (top horizontal + left leg + right leg)
  uTopWidth: number;
  uTopDepth: number;
  uLeftLength: number;
  uLeftWidth: number;
  uRightLength: number;
  uRightWidth: number;
  // Edge & corner overrides
  finishedEdges: Record<string, boolean>;
  corners: Record<string, CornerType>;
  cutouts: CutoutItem[];
  includeBacksplash: boolean;
  includeInstall: boolean;
}

export const MATERIALS: {
  id: MaterialId;
  name: string;
  pricePerSqFt: number;
  color: string;
  accent: string;
  description: string;
}[] = [
  {
    id: "Laminate",
    name: "Laminate",
    pricePerSqFt: 35,
    color: "#e5e0d8",
    accent: "#b8b0a2",
    description: "Budget-friendly, low maintenance",
  },
  {
    id: "Butcher Block",
    name: "Butcher Block",
    pricePerSqFt: 55,
    color: "#d8b48a",
    accent: "#a87c4f",
    description: "Warm hardwood, oil-finished",
  },
  {
    id: "Granite",
    name: "Granite (Standard)",
    pricePerSqFt: 65,
    color: "#cbd2d9",
    accent: "#616e7c",
    description: "Natural stone, heat resistant",
  },
  {
    id: "Quartz",
    name: "Quartz (Engineered)",
    pricePerSqFt: 85,
    color: "#f4f5f7",
    accent: "#9aa5b1",
    description: "Non-porous, consistent veining",
  },
  {
    id: "Marble",
    name: "Marble",
    pricePerSqFt: 110,
    color: "#f8f9fa",
    accent: "#cbd5e1",
    description: "Classic luxury, soft veining",
  },
  {
    id: "Quartzite",
    name: "Quartzite (Natural)",
    pricePerSqFt: 125,
    color: "#e2e8f0",
    accent: "#64748b",
    description: "Ultra-hard natural stone",
  },
];

export const EDGE_PROFILES: {
  id: EdgeProfileId;
  name: string;
  pricePerLnFt: number;
}[] = [
  { id: "eased", name: "Eased / Straight (Included)", pricePerLnFt: 0 },
  { id: "half-bullnose", name: "Half Bullnose / Bevel", pricePerLnFt: 12 },
  { id: "full-bullnose", name: "Full Bullnose", pricePerLnFt: 18 },
  { id: "ogee", name: "Ogee", pricePerLnFt: 25 },
  { id: "mitered", name: 'Mitered (2" Thick)', pricePerLnFt: 45 },
];

export const CORNER_PRICES: Record<
  CornerType,
  { label: string; price: number }
> = {
  square: { label: "Square (90°)", price: 0 },
  radius: { label: "Radius (Rounded)", price: 35 },
  clipped: { label: "Clipped (Angled)", price: 45 },
};

export const CUTOUT_CATALOG: Record<
  CutoutType,
  { label: string; price: number; defaultW: number; defaultH: number }
> = {
  "undermount-sink": {
    label: "Undermount Sink",
    price: 250,
    defaultW: 30,
    defaultH: 18,
  },
  "dropin-sink": {
    label: "Drop-In Sink",
    price: 150,
    defaultW: 33,
    defaultH: 22,
  },
  "farmhouse-sink": {
    label: "Farmhouse Sink",
    price: 325,
    defaultW: 33,
    defaultH: 20,
  },
  cooktop: { label: "Cooktop / Hob", price: 175, defaultW: 30, defaultH: 21 },
  "faucet-hole": {
    label: "Extra Faucet Hole",
    price: 25,
    defaultW: 4,
    defaultH: 4,
  },
};

export const WASTE_FACTOR = 0.1; // 10% slab wastage
export const BACKSPLASH_PER_LN_FT = 18;
export const INSTALL_FLAT_FEE = 350;
export const INSIDE_CORNER_FEE = 25;

export function createDefaultLayout(
  shape: ShapeType = "rectangle",
): CounterLayout {
  return {
    shape,
    rectWidth: 96,
    rectDepth: 25.5,
    lTopWidth: 108,
    lTopDepth: 25.5,
    lLegLength: 84,
    lLegWidth: 25.5,
    uTopWidth: 120,
    uTopDepth: 25.5,
    uLeftLength: 84,
    uLeftWidth: 25.5,
    uRightLength: 72,
    uRightWidth: 25.5,
    finishedEdges: {},
    corners: {},
    cutouts: [
      {
        id: "sink-1",
        type: "undermount-sink",
        x: 34,
        y: 4,
        width: 30,
        height: 18,
      },
    ],
    includeBacksplash: true,
    includeInstall: true,
  };
}

export interface PolygonEdge {
  id: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  lengthIn: number;
  defaultFinished: boolean;
}

export interface PolygonCorner {
  id: string;
  x: number;
  y: number;
  isInside: boolean;
}

export interface ShapeGeometry {
  points: { x: number; y: number }[];
  edges: PolygonEdge[];
  corners: PolygonCorner[];
  areaSqIn: number;
  boundingWidth: number;
  boundingHeight: number;
}

export function getShapeGeometry(layout: CounterLayout): ShapeGeometry {
  if (layout.shape === "rectangle") {
    const w = Math.max(12, layout.rectWidth);
    const d = Math.max(12, layout.rectDepth);
    const pts = [
      { x: 0, y: 0 },
      { x: w, y: 0 },
      { x: w, y: d },
      { x: 0, y: d },
    ];
    return buildGeometry(
      pts,
      [false, true, true, true],
      [false, false, false, false],
    );
  }

  if (layout.shape === "l-shape") {
    const tw = Math.max(36, layout.lTopWidth);
    const td = Math.max(12, layout.lTopDepth);
    const ll = Math.max(td + 12, layout.lLegLength);
    const lw = Math.min(tw - 12, Math.max(12, layout.lLegWidth));
    const pts = [
      { x: 0, y: 0 },
      { x: tw, y: 0 },
      { x: tw, y: td },
      { x: lw, y: td },
      { x: lw, y: ll },
      { x: 0, y: ll },
    ];
    // Top & Left are usually against walls; bottom/inner/right are finished
    return buildGeometry(
      pts,
      [false, true, true, true, true, false],
      [false, false, false, true, false, false],
    );
  }

  // u-shape
  const tw = Math.max(48, layout.uTopWidth);
  const td = Math.max(12, layout.uTopDepth);
  const maxLegsTotal = Math.max(24, tw - 6);
  let lw = Math.max(12, layout.uLeftWidth);
  let rw = Math.max(12, layout.uRightWidth);
  if (lw + rw > maxLegsTotal) {
    const ratio = maxLegsTotal / (lw + rw);
    lw = Math.max(12, Math.floor(lw * ratio));
    rw = Math.max(12, maxLegsTotal - lw);
  }
  const ll = Math.max(td + 12, layout.uLeftLength);
  const rl = Math.max(td + 12, layout.uRightLength);
  const pts = [
    { x: 0, y: 0 },
    { x: tw, y: 0 },
    { x: tw, y: rl },
    { x: tw - rw, y: rl },
    { x: tw - rw, y: td },
    { x: lw, y: td },
    { x: lw, y: ll },
    { x: 0, y: ll },
  ];
  return buildGeometry(
    pts,
    [false, false, true, true, true, true, true, false],
    [false, false, false, false, true, true, false, false],
  );
}

function buildGeometry(
  pts: { x: number; y: number }[],
  defaultFinished: boolean[],
  isInsideCorner: boolean[],
): ShapeGeometry {
  const edges: PolygonEdge[] = [];
  const corners: PolygonCorner[] = [];
  let area2 = 0;
  let maxX = 0;
  let maxY = 0;

  for (let i = 0; i < pts.length; i++) {
    const p1 = pts[i];
    const p2 = pts[(i + 1) % pts.length];
    area2 += p1.x * p2.y - p2.x * p1.y;
    if (p1.x > maxX) maxX = p1.x;
    if (p1.y > maxY) maxY = p1.y;

    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    edges.push({
      id: `edge-${i}`,
      x1: p1.x,
      y1: p1.y,
      x2: p2.x,
      y2: p2.y,
      lengthIn: Math.hypot(dx, dy),
      defaultFinished: defaultFinished[i] ?? true,
    });

    corners.push({
      id: `corner-${i}`,
      x: p1.x,
      y: p1.y,
      isInside: isInsideCorner[i] ?? false,
    });
  }

  return {
    points: pts,
    edges,
    corners,
    areaSqIn: Math.abs(area2) / 2,
    boundingWidth: maxX,
    boundingHeight: maxY,
  };
}

// Keep cutouts inside the slab so shrinking dimensions never leaves a sink floating in mid-air
export function clampCutoutToBounds(
  cut: CutoutItem,
  geo: ShapeGeometry,
): CutoutItem {
  const maxX = Math.max(1, geo.boundingWidth - cut.width - 1);
  const maxY = Math.max(1, geo.boundingHeight - cut.height - 1);
  return {
    ...cut,
    x: Math.min(maxX, Math.max(1, cut.x)),
    y: Math.min(maxY, Math.max(1, cut.y)),
  };
}

export interface CutoutValidationIssue {
  cutoutIds: string[];
  message: string;
}

function pointInPolygon(
  point: { x: number; y: number },
  polygon: { x: number; y: number }[],
) {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const a = polygon[i];
    const b = polygon[j];
    const crosses = a.y > point.y !== b.y > point.y;
    if (
      crosses &&
      point.x < ((b.x - a.x) * (point.y - a.y)) / (b.y - a.y) + a.x
    ) {
      inside = !inside;
    }
  }
  return inside;
}

/** Validate that every cutout fits on the actual counter shape and does not collide. */
export function validateCutouts(
  layout: CounterLayout,
): CutoutValidationIssue[] {
  const geo = getShapeGeometry(layout);
  const issues: CutoutValidationIssue[] = [];

  for (const cut of layout.cutouts) {
    const corners = [
      { x: cut.x, y: cut.y },
      { x: cut.x + cut.width, y: cut.y },
      { x: cut.x + cut.width, y: cut.y + cut.height },
      { x: cut.x, y: cut.y + cut.height },
    ];
    if (!corners.every((point) => pointInPolygon(point, geo.points))) {
      issues.push({
        cutoutIds: [cut.id],
        message: `${CUTOUT_CATALOG[cut.type].label} must fit fully on the countertop.`,
      });
    }
  }

  for (let i = 0; i < layout.cutouts.length; i++) {
    const a = layout.cutouts[i];
    for (let j = i + 1; j < layout.cutouts.length; j++) {
      const b = layout.cutouts[j];
      const overlaps =
        a.x < b.x + b.width &&
        a.x + a.width > b.x &&
        a.y < b.y + b.height &&
        a.y + a.height > b.y;
      if (overlaps) {
        issues.push({
          cutoutIds: [a.id, b.id],
          message: `${CUTOUT_CATALOG[a.type].label} and ${CUTOUT_CATALOG[b.type].label} cannot overlap.`,
        });
      }
    }
  }

  return issues;
}

export interface QuoteLineItem {
  label: string;
  detail: string;
  amount: number;
}

export interface QuoteBreakdown {
  netSqFt: number;
  billableSqFt: number;
  finishedLnFt: number;
  wallLnFt: number;
  items: QuoteLineItem[];
  totalPrice: number;
}

export function calculateQuote(
  layout: CounterLayout,
  materialId: string,
  edgeProfileId: string,
): QuoteBreakdown {
  const geo = getShapeGeometry(layout);
  const netSqFt = geo.areaSqIn / 144;
  const billableSqFt = netSqFt * (1 + WASTE_FACTOR);

  const mat = MATERIALS.find((m) => m.id === materialId) ?? MATERIALS[2];
  const edge =
    EDGE_PROFILES.find((e) => e.id === edgeProfileId) ?? EDGE_PROFILES[0];

  let finishedIn = 0;
  let wallIn = 0;
  for (const e of geo.edges) {
    const isFinished = layout.finishedEdges[e.id] ?? e.defaultFinished;
    if (isFinished) finishedIn += e.lengthIn;
    else wallIn += e.lengthIn;
  }
  const finishedLnFt = finishedIn / 12;
  const wallLnFt = wallIn / 12;

  const items: QuoteLineItem[] = [];

  // 1. Material + Fabrication
  items.push({
    label: `${mat.name} (incl. 10% slab waste)`,
    detail: `${netSqFt.toFixed(1)} net sq ft → ${billableSqFt.toFixed(1)} sq ft @ $${mat.pricePerSqFt}/sq ft`,
    amount: billableSqFt * mat.pricePerSqFt,
  });

  // 2. Edge Profile
  items.push({
    label: `Edge: ${edge.name}`,
    detail: `${finishedLnFt.toFixed(1)} finished ln ft @ $${edge.pricePerLnFt}/ln ft`,
    amount: finishedLnFt * edge.pricePerLnFt,
  });

  // 3. Corners
  let radiusCount = 0;
  let clippedCount = 0;
  let insideCount = 0;
  for (const c of geo.corners) {
    if (c.isInside) {
      insideCount++;
    } else {
      const ct = layout.corners[c.id] ?? "square";
      if (ct === "radius") radiusCount++;
      if (ct === "clipped") clippedCount++;
    }
  }
  if (radiusCount > 0) {
    items.push({
      label: "Radius Corners",
      detail: `${radiusCount} × $35`,
      amount: radiusCount * 35,
    });
  }
  if (clippedCount > 0) {
    items.push({
      label: "Clipped Corners",
      detail: `${clippedCount} × $45`,
      amount: clippedCount * 45,
    });
  }
  if (insideCount > 0) {
    items.push({
      label: "Inside Corner Transitions",
      detail: `${insideCount} × $${INSIDE_CORNER_FEE}`,
      amount: insideCount * INSIDE_CORNER_FEE,
    });
  }

  // 4. Cutouts
  const cutoutCounts: Partial<Record<CutoutType, number>> = {};
  for (const cut of layout.cutouts) {
    cutoutCounts[cut.type] = (cutoutCounts[cut.type] ?? 0) + 1;
  }
  for (const [type, count] of Object.entries(cutoutCounts) as [
    CutoutType,
    number,
  ][]) {
    const info = CUTOUT_CATALOG[type];
    items.push({
      label: info.label,
      detail: `${count} × $${info.price}`,
      amount: count * info.price,
    });
  }

  // 5. Backsplash
  if (layout.includeBacksplash && wallLnFt > 0) {
    items.push({
      label: '4" Matching Backsplash',
      detail: `${wallLnFt.toFixed(1)} wall ln ft @ $${BACKSPLASH_PER_LN_FT}/ln ft`,
      amount: wallLnFt * BACKSPLASH_PER_LN_FT,
    });
  }

  // 6. Templating & Installation
  if (layout.includeInstall) {
    items.push({
      label: "Laser Templating & Installation",
      detail: "Flat fee",
      amount: INSTALL_FLAT_FEE,
    });
  }

  const totalPrice = items.reduce((sum, item) => sum + item.amount, 0);

  return {
    netSqFt,
    billableSqFt,
    finishedLnFt,
    wallLnFt,
    items,
    totalPrice,
  };
}
