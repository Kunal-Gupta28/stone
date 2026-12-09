import type { PreviewView, Shape } from "./quoteTypes";

type CounterPreviewProps = {
  shape: Shape;
  material: string;
  maxLength: number;
  maxDepth: number;
  maxWidth: number;
  maxHeight: number;
  previewView: PreviewView;
  onPreviewViewChange: (view: PreviewView) => void;
};

export function CounterPreview({
  shape,
  material,
  maxLength,
  maxDepth,
  maxWidth,
  maxHeight,
  previewView,
  onPreviewViewChange,
}: CounterPreviewProps) {
  // Top view uses length horizontally and width vertically. Keeping width in
  // the geometry (rather than only in the label) makes edits immediately
  // visible in the drawing.
  const view = getPlanView(shape, maxLength, maxWidth);
  const sideView = getSideView(maxWidth);
  const counterThickness = getCounterThickness(maxDepth);
  return (
    <div className={`plan-canvas plan-canvas--${material.toLowerCase()}`}>
      <div className="plan-canvas-header">
        <span>Preview</span>
        <strong>{shape}</strong>
      </div>
      <div
        className="preview-tabs"
        role="tablist"
        aria-label="Countertop preview views"
      >
        {(["top", "front", "side"] as PreviewView[]).map((viewName) => (
          <button
            className={
              previewView === viewName
                ? "preview-tab preview-tab--active"
                : "preview-tab"
            }
            key={viewName}
            type="button"
            role="tab"
            aria-selected={previewView === viewName}
            onClick={() => onPreviewViewChange(viewName)}
          >
            {viewName === "top"
              ? "Top view"
              : viewName === "front"
                ? "Front view"
                : "Side view"}
          </button>
        ))}
      </div>
      <div className="active-preview">
        {previewView === "top" && (
          <ViewDrawing
            title="Top view"
            shape={shape}
            canvasHeight={230}
            path={view.path}
            x1={view.x1}
            x2={view.x2}
            y1={view.y1}
            y2={view.y2}
            topLabel={`Length ${formatInches(maxLength)}″`}
            sideLabel={`Width ${formatInches(maxWidth)}″`}
          />
        )}
        {previewView === "front" && (
          <ViewDrawing
            title="Front view"
            shape={shape}
            supports
            path={`M ${view.x1} 50 H ${view.x2} V ${50 + counterThickness} H ${view.x1} Z`}
            x1={view.x1}
            x2={view.x2}
            y1={50}
            y2={50 + counterThickness}
            supportHeight={maxHeight}
            topLabel={`Length ${formatInches(maxLength)}″`}
            sideLabel={`Depth ${formatInches(maxDepth)}″`}
            supportLabel={`Height ${formatInches(maxHeight)}″`}
          />
        )}
        {previewView === "side" && (
          <ViewDrawing
            title="Side view"
            shape={shape}
            supports
            path={`M ${sideView.x1} 50 H ${sideView.x2} V ${50 + counterThickness} H ${sideView.x1} Z`}
            x1={sideView.x1}
            x2={sideView.x2}
            y1={50}
            y2={50 + counterThickness}
            supportHeight={maxHeight}
            topLabel={`Width ${formatInches(maxWidth)}″`}
            sideLabel={`Depth ${formatInches(maxDepth)}″`}
            supportLabel={`Height ${formatInches(maxHeight)}″`}
          />
        )}
      </div>
      <div className="plan-legend">
        <span className="plan-legend-dot" /> Dimensions in inches
      </div>
    </div>
  );
}

function ViewDrawing({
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
  secondaryLabel,
  supportLabel,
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
  secondaryLabel?: string;
  supportLabel?: string;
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
        {supportLabel && (
          <>
            <line
              className="plan-dimension-line"
              x1={x2 + 18}
              y1={y2}
              x2={x2 + 18}
              y2={supportBottom}
            />
            <text
              className="plan-dimension-text"
              x={x2 + 32}
              y={(y2 + supportBottom) / 2}
              textAnchor="middle"
              transform={`rotate(-90 ${x2 + 32} ${(y2 + supportBottom) / 2})`}
            >
              {supportLabel}
            </text>
          </>
        )}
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
          textAnchor="middle"
          transform={`rotate(-90 ${Math.max(18, x1 - 18)} ${(y1 + y2) / 2})`}
        >
          {sideLabel}
        </text>
        {secondaryLabel && (
          <text
            className="plan-dimension-text plan-secondary-dimension"
            x={(x1 + x2) / 2}
            y={Math.min(canvasHeight - 8, supportBottom + 18)}
            textAnchor="middle"
          >
            {secondaryLabel}
          </text>
        )}
      </svg>
    </div>
  );
}

function formatInches(value: number) {
  return Number.isInteger(value)
    ? String(value)
    : value.toFixed(2).replace(/0+$/, "").replace(/\.$/, "");
}
function getPlanView(shape: Shape, maxLength: number, maxWidth: number) {
  const width = Math.min(224, Math.max(96, 72 + maxLength * 1.55));
  const height = Math.min(180, Math.max(42, maxWidth * 4.5));
  const x1 = 160 - width / 2;
  const x2 = 160 + width / 2;
  const y1 = 108 - height / 2;
  const y2 = 108 + height / 2;
  const path =
    shape === "Rectangle"
      ? `M ${x1} ${y1} H ${x2} V ${y2} H ${x1} Z`
      : shape === "L-shape"
        ? `M ${x1} ${y1} H ${x2} V ${y1 + height * 0.36} H ${x1 + width * 0.48} V ${y2} H ${x1} Z`
        : `M ${x1} ${y1} H ${x2} V ${y2} H ${x1 + width * 0.75} V ${y1 + height * 0.42} H ${x1 + width * 0.25} V ${y2} H ${x1} Z`;
  return { path, x1, x2, y1, y2 };
}

function getCounterThickness(depth: number) {
  // Keep the drawing proportional while ensuring the 10–40 inch validated
  // depth range remains clearly visible in the front and side views.
  return Math.min(28, Math.max(10, 6 + depth * 0.5));
}

function getSideView(maxWidth: number) {
  const width = Math.min(224, Math.max(96, 72 + maxWidth * 1.55));
  return { x1: 160 - width / 2, x2: 160 + width / 2 };
}
