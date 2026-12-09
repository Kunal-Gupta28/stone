import { useEffect, useMemo, useState } from "react";
import { CounterPreview } from "./CounterPreview";
import { DimensionField } from "./DimensionField";
import { SelectField } from "./SelectField";
import type { PreviewView, Section, Shape } from "./quoteTypes";

const RATES: Record<string, { area: number; edge: number }> = {
  Granite: { area: 85, edge: 24 },
  Quartz: { area: 95, edge: 26 },
  Marble: { area: 110, edge: 30 },
};

// Match the editable ranges to the preview's unclamped visual range.
const DIMENSION_LIMITS = {
  length: { min: 16, max: 98 },
  depth: { min: 10, max: 25 },
  width: { min: 10, max: 40 },
  // ViewDrawing renders support height from roughly 18px to 76px, which
  // corresponds to approximately 11–44 inches with its 1.7 scale.
  height: { min: 11, max: 44 },
} as const;

function defaultSections(shape: Shape): Section[] {
  const names =
    shape === "Rectangle"
      ? ["Dimensions"]
      : shape === "L-shape"
        ? ["Long run", "Return"]
        : ["Back run", "Left return", "Right return"];
  return names.map((name, id) => ({
    id,
    name,
    length: id === 0 ? 96 : 48,
    depth: 25.5,
    width: 25.5,
    height: 36,
  }));
}

export function QuoteBuilder({
  jobId,
  material,
  status,
  onMaterialChange,
  onStatusChange,
  initialShape,
  jobCreatedDate,
  onShapeChange,
}: {
  jobId: number;
  material: string;
  status: string;
  onMaterialChange: (value: string) => void;
  onStatusChange: (value: string) => void;
  initialShape?: string;
  jobCreatedDate?: string;
  onShapeChange?: (shape: Shape) => void;
}) {
  const storageKey = `counter-quote:dimensions:${jobId}`;
  const normalizedInitialShape = (
    initialShape === "L-shape" || initialShape === "U-shape"
      ? initialShape
      : "Rectangle"
  ) as Shape;
  const [shape, setShape] = useState<Shape>(normalizedInitialShape);
  const [sections, setSections] = useState<Section[]>(
    defaultSections(normalizedInitialShape),
  );
  const [previewView, setPreviewView] = useState<PreviewView>("top");

  useEffect(() => {
    const saved = localStorage.getItem(storageKey);
    if (saved) {
      try {
        const value = JSON.parse(saved);
        const isCurrentJob =
          !jobCreatedDate || value.jobCreatedDate === jobCreatedDate;
        setShape(normalizedInitialShape);
        setSections(
          isCurrentJob && Array.isArray(value.sections)
            ? normalizeSections(value.sections)
            : defaultSections(normalizedInitialShape),
        );
      } catch {
        setShape(normalizedInitialShape);
        setSections(defaultSections(normalizedInitialShape));
      }
    }
  }, [storageKey, normalizedInitialShape]);

  const totals = useMemo(() => {
    const area = sections.reduce(
      (sum, section) => sum + (section.length * section.width) / 144,
      0,
    );
    const linearFeet = sections.reduce(
      (sum, section) => sum + section.length / 12,
      0,
    );
    const rate = RATES[material] ?? RATES.Granite;
    return {
      area,
      linearFeet,
      price: area * rate.area + linearFeet * rate.edge,
    };
  }, [sections, material]);

  useEffect(() => {
    localStorage.setItem(
      storageKey,
      JSON.stringify({
        shape,
        sections,
        estimatedPrice: totals.price,
        jobCreatedDate,
      }),
    );
  }, [storageKey, shape, sections, totals.price]);

  const changeShape = (next: Shape) => {
    setShape(next);
    setSections(defaultSections(next));
    onShapeChange?.(next);
  };
  const updateSection = (
    id: number,
    field: "length" | "depth" | "width" | "height",
    value: string,
  ) =>
    setSections((current) =>
      current.map((section) =>
        section.id === id
          ? {
              ...section,
              [field]: Math.min(
                DIMENSION_LIMITS[field].max,
                Math.max(
                  DIMENSION_LIMITS[field].min,
                  Number(value) || DIMENSION_LIMITS[field].min,
                ),
              ),
            }
          : section,
      ),
    );
  const addSection = () =>
    setSections((current) => [
      ...current,
      {
        id: Date.now(),
        name: `Section ${current.length + 1}`,
        length: 48,
        depth: 25.5,
        width: 25.5,
        height: 36,
      },
    ]);
  // Do not use the default dimension as a minimum here. Otherwise a valid
  // edit below the default (especially width) changes the input but cannot
  // change the preview geometry.
  const maxLength = Math.max(...sections.map((section) => section.length), 0);
  const maxDepth = Math.max(...sections.map((section) => section.depth), 0);
  const maxWidth = Math.max(...sections.map((section) => section.width), 0);
  const maxHeight = Math.max(...sections.map((section) => section.height), 0);

  return (
    <section className="quote-builder card">
      <div className="builder-heading">
        <div>
          <p className="eyebrow">Quote builder</p>
          <h2>Shape and dimensions</h2>
          <p className="muted">
            Enter length, depth, and support height in inches. The quote and
            views update as you work.
          </p>
        </div>
        <span className="draft-status">
          <span />
          Draft saved
        </span>
      </div>
      <div className={`builder-grid material-theme--${material.toLowerCase()}`}>
        <div className="builder-controls">
          <SelectField
            label="Countertop shape"
            value={shape}
            options={["Rectangle", "L-shape", "U-shape"]}
            onChange={(value) => changeShape(value as Shape)}
          />
          <div className="builder-job-fields">
            <SelectField label="Status" value={status} options={["New", "Under construction", "Ready for review", "Payment pending", "Payment received", "Completed"]} onChange={onStatusChange} />
            <SelectField label="Material" value={material} options={["Granite", "Quartz", "Marble"]} onChange={onMaterialChange} />
          </div>
          <div className="section-list">
            <div className="section-list-heading">
              <span>Sections</span>
              <span>Length</span>
              <span>Depth</span>
              <span>Width</span>
              <span>Support height</span>
            </div>
            {sections.map((section) => (
              <div className="dimension-row" key={section.id}>
                <span className="section-name">{section.name}</span>
                {(["length", "depth", "width", "height"] as const).map((field) => (
                  (() => {
                    const max = DIMENSION_LIMITS[field].max;
                    return (
                  <DimensionField
                    key={field}
                    label={field === "height" ? "Support height" : field}
                    value={section[field]}
                    min={DIMENSION_LIMITS[field].min}
                    max={max}
                    disabled={(field === "depth" && previewView !== "front") || (previewView === "top" && field === "height") || (previewView === "front" && field === "width") || (previewView === "side" && field === "length")}
                    ariaLabel={`${section.name} ${field}`}
                    onChange={(value) =>
                      updateSection(section.id, field, value)
                    }
                  />
                    );
                  })()
                ))}
              </div>
            ))}
          </div>
          {shape !== "Rectangle" && (
            <>
              <button
                className="text-button add-section"
                type="button"
                onClick={addSection}
              >
                + Add section
              </button>
              <p className="add-section-help">
                Use another section for a return, island, or separate countertop
                piece.
              </p>
            </>
          )}
          <QuoteTotals totals={totals} />
        </div>
        <div className="diagram-panel">
          <CounterPreview
            shape={shape}
            material={material}
            maxLength={maxLength}
            maxDepth={maxDepth}
            maxWidth={maxWidth}
            maxHeight={maxHeight}
            previewView={previewView}
            onPreviewViewChange={setPreviewView}
          />
          <p className="diagram-help">
            Edit a section to resize the drawing and update the quote.
          </p>
        </div>
      </div>
    </section>
  );
}

function QuoteTotals({ totals }: { totals: { area: number; linearFeet: number; price: number } }) {
  return <div className="quote-totals quote-totals--inline">
    <div><span>Surface area</span><strong>{totals.area.toFixed(1)} sq ft</strong></div>
    <div><span title="The total length of countertop edges that may need finishing">Edge length</span><strong>{totals.linearFeet.toFixed(1)} ft</strong></div>
    <div className="total-price"><span>Estimated quote</span><strong>${totals.price.toLocaleString(undefined, { maximumFractionDigits: 0 })}</strong></div>
  </div>;
}

function normalizeSections(value: Array<Partial<Section>>) {
  return value.map((section, index) => ({
    id: Number(section.id ?? index),
    name: String(section.name ?? `Section ${index + 1}`),
    length: Number(section.length ?? 0),
    depth: Number(section.depth ?? 25.5),
    width: Number(section.width ?? section.depth ?? 25.5),
    height: Number(section.height ?? 36),
  }));
}

export function LegacyViewDrawing({
  title,
  path,
  x1,
  x2,
  y1,
  y2,
  topLabel,
  sideLabel,
  shape,
  supports = false,
  supportHeight = 0,
  canvasHeight = 150,
}: {
  title: string;
  path: string;
  x1: number;
  x2: number;
  y1: number;
  y2: number;
  topLabel: string;
  sideLabel: string;
  shape: string;
  supports?: boolean;
  supportHeight?: number;
  canvasHeight?: number;
}) {
  const supportBottom = Math.min(
    140,
    y2 + Math.max(18, Math.min(76, supportHeight * 1.7)),
  );
  return (
    <div className="view-card">
      <span className="view-title">{title}</span>
      <svg
        className="view-drawing"
        viewBox={`0 0 320 ${canvasHeight}`}
        role="img"
        aria-label={`${title} ${shape} preview`}
      >
        <path className="plan-counter" d={path} />
        <path className="plan-outline" d={path} />
        {supports && (
          <g
            className="support-structure"
            aria-label={`Supports ${formatInches(supportHeight)} inches high`}
          >
            <rect
              x={x1 + 18}
              y={y2}
              width="12"
              height={supportBottom - y2}
              rx="2"
            />
            <rect
              x={x2 - 30}
              y={y2}
              width="12"
              height={supportBottom - y2}
              rx="2"
            />
            <line
              x1={x1 + 30}
              y1={supportBottom}
              x2={x2 - 18}
              y2={supportBottom}
            />
          </g>
        )}
        <line
          className="plan-dimension-line"
          x1={x1}
          y1={Math.max(14, y1 - 14)}
          x2={x2}
          y2={Math.max(14, y1 - 14)}
        />
        <line
          className="plan-dimension-line"
          x1={Math.max(24, x1 - 12)}
          y1={y1}
          x2={Math.max(24, x1 - 12)}
          y2={y2}
        />
        <text
          className="plan-dimension-text"
          x={(x1 + x2) / 2}
          y={Math.max(11, y1 - 20)}
          textAnchor="middle"
        >
          {topLabel}
        </text>
        <text
          className="plan-dimension-text"
          x={Math.max(18, x1 - 18)}
          y={(y1 + y2) / 2}
          textAnchor="end"
        >
          {sideLabel}
        </text>
      </svg>
    </div>
  );
}

function formatInches(value: number) {
  return Number.isInteger(value)
    ? String(value)
    : value.toFixed(2).replace(/0+$/, "").replace(/\.$/, "");
}

export function legacyPlanView(
  shape: Shape,
  maxLength: number,
  maxDepth: number,
) {
  const width = Math.min(224, Math.max(96, 72 + maxLength * 1.55));
  const height = Math.min(126, Math.max(48, 18 + maxDepth * 4.2));
  const dynamicX1 = 160 - width / 2;
  const dynamicX2 = 160 + width / 2;
  const dynamicY1 = 108 - height / 2;
  const dynamicY2 = 108 + height / 2;
  const path =
    shape === "Rectangle"
      ? `M ${dynamicX1} ${dynamicY1} H ${dynamicX2} V ${dynamicY2} H ${dynamicX1} Z`
      : shape === "L-shape"
        ? `M ${dynamicX1} ${dynamicY1} H ${dynamicX2} V ${dynamicY1 + height * 0.36} H ${dynamicX1 + width * 0.48} V ${dynamicY2} H ${dynamicX1} Z`
        : `M ${dynamicX1} ${dynamicY1} H ${dynamicX2} V ${dynamicY2} H ${dynamicX1 + width * 0.75} V ${dynamicY1 + height * 0.42} H ${dynamicX1 + width * 0.25} V ${dynamicY2} H ${dynamicX1} Z`;
  return {
    path,
    x1: dynamicX1,
    x2: dynamicX2,
    y1: dynamicY1,
    y2: dynamicY2,
    topY: dynamicY1 - 18,
    leftX: dynamicX1 - 12,
    labelX: (dynamicX1 + dynamicX2) / 2,
    labelY: (dynamicY1 + dynamicY2) / 2,
  };
}
