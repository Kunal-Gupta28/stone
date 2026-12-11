import React, { useMemo, useState } from "react";
import {
  calculateQuote,
  clampCutoutToBounds,
  CounterLayout,
  createDefaultLayout,
  CUTOUT_CATALOG,
  CutoutType,
  EDGE_PROFILES,
  EdgeProfileId,
  getShapeGeometry,
  MaterialId,
  MATERIALS,
  ShapeType,
  validateCutouts,
} from "../pricing";
import CounterCanvas from "./CounterCanvas";
import { DimensionField } from "./DimensionField";
import { QuoteSummaryCard } from "./QuoteSummaryCard";

interface QuoteStudioProps {
  initialCustomerName?: string;
  initialMaterial?: string;
  initialShape?: string;
  initialEdgeProfile?: string;
  initialLayoutJson?: string;
  submitLabel: string;
  isSaving: boolean;
  errorMessage?: string | null;
  onSave: (payload: {
    customerName: string;
    material: string;
    shapeType: string;
    edgeProfile: string;
    layoutJson: string;
    totalSqFt: number;
    totalPrice: number;
  }) => void;
}

function parseLayout(json?: string, fallbackShape?: string): CounterLayout {
  if (json) {
    try {
      return JSON.parse(json) as CounterLayout;
    } catch {
      // fall through
    }
  }
  const shape: ShapeType =
    fallbackShape === "l-shape" || fallbackShape === "u-shape"
      ? fallbackShape
      : "rectangle";
  return createDefaultLayout(shape);
}

type DimensionKey =
  | "rectWidth"
  | "rectDepth"
  | "lTopWidth"
  | "lTopDepth"
  | "lLegLength"
  | "lLegWidth"
  | "uTopWidth"
  | "uTopDepth"
  | "uLeftLength"
  | "uLeftWidth"
  | "uRightLength"
  | "uRightWidth";

function getDimensionBounds(layout: CounterLayout, key: DimensionKey) {
  const bounds: Record<DimensionKey, { min: number; max: number }> = {
    rectWidth: { min: 12, max: 240 },
    rectDepth: { min: 12, max: 120 },
    lTopWidth: { min: 36, max: 240 },
    lTopDepth: { min: 12, max: 120 },
    lLegLength: { min: layout.lTopDepth + 12, max: 240 },
    lLegWidth: { min: 12, max: Math.max(12, layout.lTopWidth - 12) },
    uTopWidth: { min: 48, max: 240 },
    uTopDepth: { min: 12, max: 120 },
    uLeftLength: { min: layout.uTopDepth + 12, max: 240 },
    uLeftWidth: {
      min: 12,
      max: Math.max(12, layout.uTopWidth - layout.uRightWidth - 6),
    },
    uRightLength: { min: layout.uTopDepth + 12, max: 240 },
    uRightWidth: {
      min: 12,
      max: Math.max(12, layout.uTopWidth - layout.uLeftWidth - 6),
    },
  };
  return bounds[key];
}

export default function QuoteStudio({
  initialCustomerName = "",
  initialMaterial = "Quartz",
  initialShape = "rectangle",
  initialEdgeProfile = "eased",
  initialLayoutJson,
  submitLabel,
  isSaving,
  errorMessage,
  onSave,
}: QuoteStudioProps) {
  const [customerName, setCustomerName] = useState(initialCustomerName);
  const [material, setMaterial] = useState<MaterialId>(
    (MATERIALS.find((m) => m.id === initialMaterial)?.id as MaterialId) ??
      "Quartz",
  );
  const [edgeProfile, setEdgeProfile] = useState<EdgeProfileId>(
    (EDGE_PROFILES.find((e) => e.id === initialEdgeProfile)
      ?.id as EdgeProfileId) ?? "eased",
  );
  const [layout, setLayout] = useState<CounterLayout>(() =>
    parseLayout(initialLayoutJson, initialShape),
  );

  const quote = useMemo(
    () => calculateQuote(layout, material, edgeProfile),
    [layout, material, edgeProfile],
  );
  const cutoutIssues = useMemo(() => validateCutouts(layout), [layout]);
  const invalidCutoutIds = useMemo(
    () => new Set(cutoutIssues.flatMap((issue) => issue.cutoutIds)),
    [cutoutIssues],
  );

  function handleShapeChange(shape: ShapeType) {
    setLayout((prev) => {
      const next = { ...prev, shape, finishedEdges: {}, corners: {} };
      const nextGeo = getShapeGeometry(next);
      return {
        ...next,
        cutouts: next.cutouts.map((c) => clampCutoutToBounds(c, nextGeo)),
      };
    });
  }

  function addCutout(type: CutoutType) {
    const info = CUTOUT_CATALOG[type];
    setLayout((prev) => {
      const geo = getShapeGeometry(prev);
      const id = `${type}-${Date.now()}`;
      let position: { x: number; y: number } | undefined;

      // Find a clear starting position so a newly added fixture does not land on a sink.
      for (
        let y = 1;
        y + info.defaultH < geo.boundingHeight && !position;
        y += 2
      ) {
        for (let x = 1; x + info.defaultW < geo.boundingWidth; x += 2) {
          const candidate = {
            id,
            type,
            x,
            y,
            width: info.defaultW,
            height: info.defaultH,
          };
          const issues = validateCutouts({
            ...prev,
            cutouts: [...prev.cutouts, candidate],
          });
          if (!issues.some((issue) => issue.cutoutIds.includes(id))) {
            position = { x, y };
            break;
          }
        }
      }

      const fallbackX = Math.min(
        geo.boundingWidth - info.defaultW - 1,
        24 + (prev.cutouts.length % 3) * 12,
      );
      return {
        ...prev,
        cutouts: [
          ...prev.cutouts,
          {
            id,
            type,
            x: position?.x ?? Math.max(1, fallbackX),
            y: position?.y ?? 4,
            width: info.defaultW,
            height: info.defaultH,
          },
        ],
      };
    });
  }

  function updateDim(key: DimensionKey, value: number) {
    if (Number.isNaN(value)) return;
    setLayout((prev) => {
      const bounds = getDimensionBounds(prev, key);
      const normalizedValue =
        Math.round(Math.min(bounds.max, Math.max(bounds.min, value)) * 2) / 2;
      const next: CounterLayout = { ...prev, [key]: normalizedValue };

      if (key === "lTopDepth")
        next.lLegLength = Math.max(next.lLegLength, next.lTopDepth + 12);
      if (key === "lTopWidth")
        next.lLegWidth = Math.min(next.lLegWidth, next.lTopWidth - 12);
      if (key === "uTopDepth") {
        next.uLeftLength = Math.max(next.uLeftLength, next.uTopDepth + 12);
        next.uRightLength = Math.max(next.uRightLength, next.uTopDepth + 12);
      }
      if (
        key === "uTopWidth" ||
        key === "uLeftWidth" ||
        key === "uRightWidth"
      ) {
        const maxLegWidth = Math.max(24, next.uTopWidth - 6);
        let leftWidth = Math.max(12, next.uLeftWidth);
        let rightWidth = Math.max(12, next.uRightWidth);
        if (leftWidth + rightWidth > maxLegWidth) {
          if (key === "uLeftWidth")
            rightWidth = Math.max(12, maxLegWidth - leftWidth);
          else if (key === "uRightWidth")
            leftWidth = Math.max(12, maxLegWidth - rightWidth);
          else {
            const ratio = maxLegWidth / (leftWidth + rightWidth);
            leftWidth = Math.max(12, Math.floor(leftWidth * ratio));
            rightWidth = Math.max(12, maxLegWidth - leftWidth);
          }
        }
        next.uLeftWidth = leftWidth;
        next.uRightWidth = rightWidth;
      }
      const nextGeo = getShapeGeometry(next);
      return {
        ...next,
        cutouts: next.cutouts.map((c) => clampCutoutToBounds(c, nextGeo)),
      };
    });
  }

  function dimension(label: string, key: DimensionKey) {
    const bounds = getDimensionBounds(layout, key);
    return (
      <DimensionField
        key={key}
        label={label}
        value={layout[key]}
        min={bounds.min}
        max={bounds.max}
        onChange={(value) => updateDim(key, value)}
      />
    );
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (cutoutIssues.length > 0) return;
    onSave({
      customerName: customerName.trim() || "Untitled Countertop",
      material,
      shapeType: layout.shape,
      edgeProfile,
      layoutJson: JSON.stringify(layout),
      totalSqFt: Number(quote.billableSqFt.toFixed(2)),
      totalPrice: Number(quote.totalPrice.toFixed(2)),
    });
  }

  return (
    <form className="studio-grid" onSubmit={handleSubmit}>
      {/* Left / Main: Drawing & Dimensions */}
      <div className="studio-main">
        <div className="card">
          <div className="toolbar-row">
            <div className="field-group" style={{ flex: 1, minWidth: 200 }}>
              <label htmlFor="customerName">Customer / Job Name</label>
              <input
                id="customerName"
                type="text"
                required
                placeholder="e.g. Smith Kitchen Remodel"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
              />
            </div>

            <div className="field-group">
              <label>Countertop Shape</label>
              <div className="segmented">
                {(["rectangle", "l-shape", "u-shape"] as ShapeType[]).map(
                  (s) => (
                    <button
                      key={s}
                      type="button"
                      className={layout.shape === s ? "active" : ""}
                      onClick={() => handleShapeChange(s)}
                    >
                      {s === "rectangle"
                        ? "Rectangle"
                        : s === "l-shape"
                          ? "L-Shape"
                          : "U-Shape"}
                    </button>
                  ),
                )}
              </div>
            </div>
          </div>

          {/* Shape-specific dimensions */}
          <div className="dims-bar">
            {layout.shape === "rectangle" && (
              <>
                {dimension("Width (in)", "rectWidth")}
                {dimension("Depth (in)", "rectDepth")}
              </>
            )}
            {layout.shape === "l-shape" && (
              <>
                {dimension("Top Width (in)", "lTopWidth")}
                {dimension("Top Depth (in)", "lTopDepth")}
                {dimension("Left Leg Length (in)", "lLegLength")}
                {dimension("Left Leg Width (in)", "lLegWidth")}
              </>
            )}
            {layout.shape === "u-shape" && (
              <>
                {dimension("Top Width (in)", "uTopWidth")}
                {dimension("Top Depth (in)", "uTopDepth")}
                {dimension("Left Leg (in)", "uLeftLength")}
                {dimension("Left Width (in)", "uLeftWidth")}
                {dimension("Right Leg (in)", "uRightLength")}
                {dimension("Right Width (in)", "uRightWidth")}
              </>
            )}
          </div>

          <CounterCanvas
            layout={layout}
            materialId={material}
            invalidCutoutIds={invalidCutoutIds}
            onChange={setLayout}
          />
          {cutoutIssues.length > 0 && (
            <div className="validation-notice" role="alert">
              <strong>Fix cutout placement before saving</strong>
              <ul>
                {cutoutIssues.map((issue, index) => (
                  <li key={`${issue.cutoutIds.join("-")}-${index}`}>
                    {issue.message}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Live Metrics Bar */}
          <div className="metrics-bar">
            <div>
              <span>Net Area</span>
              <strong>{quote.netSqFt.toFixed(1)} sq ft</strong>
            </div>
            <div>
              <span>Billable (+10% waste)</span>
              <strong>{quote.billableSqFt.toFixed(1)} sq ft</strong>
            </div>
            <div>
              <span>Finished Edge</span>
              <strong>{quote.finishedLnFt.toFixed(1)} ln ft</strong>
            </div>
            <div>
              <span>Wall / Backsplash</span>
              <strong>{quote.wallLnFt.toFixed(1)} ln ft</strong>
            </div>
          </div>

          {/* Cutout toolbar */}
          <div className="cutout-toolbar">
            <span className="toolbar-label">Add Cutout (drag on counter):</span>
            {(Object.keys(CUTOUT_CATALOG) as CutoutType[]).map((type) => (
              <button
                key={type}
                type="button"
                className="btn-chip"
                onClick={() => addCutout(type)}
              >
                + {CUTOUT_CATALOG[type].label} (${CUTOUT_CATALOG[type].price})
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Right Sidebar: Material, Edges, Options & Live Quote */}
      <div className="studio-sidebar">
        <div className="card">
          <h3>Material &amp; Edge</h3>

          <div className="field-group">
            <label>Stone / Surface Material</label>
            <div className="material-list">
              {MATERIALS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  className={`material-option ${material === m.id ? "selected" : ""}`}
                  onClick={() => setMaterial(m.id)}
                >
                  <span
                    className="swatch"
                    style={{ background: m.color, borderColor: m.accent }}
                  />
                  <span className="mat-info">
                    <strong>{m.name}</strong>
                    <small>{m.description}</small>
                  </span>
                  <span className="mat-price">${m.pricePerSqFt}/sf</span>
                </button>
              ))}
            </div>
          </div>

          <div className="field-group" style={{ marginTop: 14 }}>
            <label htmlFor="edgeProfile">Finished Edge Profile</label>
            <select
              id="edgeProfile"
              value={edgeProfile}
              onChange={(e) => setEdgeProfile(e.target.value as EdgeProfileId)}
            >
              {EDGE_PROFILES.map((ep) => (
                <option key={ep.id} value={ep.id}>
                  {ep.name}{" "}
                  {ep.pricePerLnFt > 0 ? `(+$${ep.pricePerLnFt}/ln ft)` : ""}
                </option>
              ))}
            </select>
          </div>

          <div className="checkbox-group">
            <label>
              <input
                type="checkbox"
                checked={layout.includeBacksplash}
                onChange={(e) =>
                  setLayout({ ...layout, includeBacksplash: e.target.checked })
                }
              />
              4&quot; Matching Backsplash on wall edges ($18/ln ft)
            </label>
            <label>
              <input
                type="checkbox"
                checked={layout.includeInstall}
                onChange={(e) =>
                  setLayout({ ...layout, includeInstall: e.target.checked })
                }
              />
              Laser Templating &amp; Installation ($350)
            </label>
          </div>
        </div>

        <QuoteSummaryCard
          quote={quote}
          submitLabel={submitLabel}
          isSaving={isSaving}
          isDisabled={cutoutIssues.length > 0}
          errorMessage={errorMessage}
        />
      </div>
    </form>
  );
}
