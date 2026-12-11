import React, { useRef, useState } from "react";
import {
  clampCutoutToBounds,
  CornerType,
  CounterLayout,
  CUTOUT_CATALOG,
  CutoutItem,
  getShapeGeometry,
  MATERIALS,
} from "../pricing";

interface CounterCanvasProps {
  layout: CounterLayout;
  materialId: string;
  invalidCutoutIds?: Set<string>;
  onChange: (next: CounterLayout) => void;
}

const NEXT_CORNER: Record<CornerType, CornerType> = {
  square: "radius",
  radius: "clipped",
  clipped: "square",
};

export default function CounterCanvas({
  layout,
  materialId,
  invalidCutoutIds = new Set(),
  onChange,
}: CounterCanvasProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState<{ dx: number; dy: number }>({
    dx: 0,
    dy: 0,
  });

  const geo = getShapeGeometry(layout);
  const mat = MATERIALS.find((m) => m.id === materialId) ?? MATERIALS[2];

  const pad = 20; // inches padding around drawing
  const vbX = -pad;
  const vbY = -pad;
  const vbW = Math.max(80, geo.boundingWidth + pad * 2);
  const vbH = Math.max(50, geo.boundingHeight + pad * 2);

  const polygonPoints = geo.points.map((p) => `${p.x},${p.y}`).join(" ");

  function toggleEdge(edgeId: string, defaultFinished: boolean) {
    const current = layout.finishedEdges[edgeId] ?? defaultFinished;
    onChange({
      ...layout,
      finishedEdges: {
        ...layout.finishedEdges,
        [edgeId]: !current,
      },
    });
  }

  function cycleCorner(cornerId: string) {
    const current = layout.corners[cornerId] ?? "square";
    onChange({
      ...layout,
      corners: {
        ...layout.corners,
        [cornerId]: NEXT_CORNER[current],
      },
    });
  }

  function removeCutout(id: string, e: React.MouseEvent) {
    e.stopPropagation();
    onChange({
      ...layout,
      cutouts: layout.cutouts.filter((c) => c.id !== id),
    });
  }

  // Map browser pointer pixels back into SVG inch coordinates regardless of window zoom
  function clientToSvgInches(clientX: number, clientY: number) {
    const svg = svgRef.current;
    if (!svg) return { x: 0, y: 0 };
    const rect = svg.getBoundingClientRect();
    const scaleX = vbW / rect.width;
    const scaleY = vbH / rect.height;
    const scale = Math.max(scaleX, scaleY);
    const renderedW = vbW / scale;
    const renderedH = vbH / scale;
    const offsetX = (rect.width - renderedW) / 2;
    const offsetY = (rect.height - renderedH) / 2;
    return {
      x: vbX + (clientX - rect.left - offsetX) * scale,
      y: vbY + (clientY - rect.top - offsetY) * scale,
    };
  }

  function handleCutoutPointerDown(cut: CutoutItem, e: React.PointerEvent) {
    e.stopPropagation();
    (e.target as Element).setPointerCapture(e.pointerId);
    const pt = clientToSvgInches(e.clientX, e.clientY);
    setDraggingId(cut.id);
    setDragOffset({ dx: pt.x - cut.x, dy: pt.y - cut.y });
  }

  function handlePointerMove(e: React.PointerEvent) {
    if (!draggingId) return;
    const pt = clientToSvgInches(e.clientX, e.clientY);
    onChange({
      ...layout,
      cutouts: layout.cutouts.map((c) =>
        c.id === draggingId
          ? clampCutoutToBounds(
              {
                ...c,
                x: Math.round((pt.x - dragOffset.dx) * 2) / 2,
                y: Math.round((pt.y - dragOffset.dy) * 2) / 2,
              },
              geo,
            )
          : c,
      ),
    });
  }

  function handlePointerUp() {
    setDraggingId(null);
  }

  return (
    <div className="canvas-wrapper">
      <div className="canvas-legend">
        <span>
          <i className="legend-line finished" /> Finished Edge (click edge to
          toggle)
        </span>
        <span>
          <i className="legend-line wall" /> Wall / Backsplash Edge
        </span>
        <span>
          <i className="legend-dot" /> Corner (click to cycle Square / Radius /
          Clipped)
        </span>
      </div>

      <svg
        ref={svgRef}
        viewBox={`${vbX} ${vbY} ${vbW} ${vbH}`}
        className="counter-svg"
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
      >
        <defs>
          <pattern
            id="grid12"
            width="12"
            height="12"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 12 0 L 0 0 0 12"
              fill="none"
              stroke="#e2e8f0"
              strokeWidth="0.35"
            />
          </pattern>
        </defs>

        {/* Architectural 12" grid */}
        <rect x={vbX} y={vbY} width={vbW} height={vbH} fill="url(#grid12)" />

        {/* Countertop Slab */}
        <polygon points={polygonPoints} fill={mat.color} stroke="none" />

        {/* Edges */}
        {geo.edges.map((edge) => {
          const isFinished =
            layout.finishedEdges[edge.id] ?? edge.defaultFinished;
          const midX = (edge.x1 + edge.x2) / 2;
          const midY = (edge.y1 + edge.y2) / 2;
          const isHorizontal = Math.abs(edge.y1 - edge.y2) < 0.01;
          const labelOffsetX = isHorizontal
            ? 0
            : edge.y2 > edge.y1
              ? 5.5
              : -5.5;
          const labelOffsetY = isHorizontal
            ? edge.x2 > edge.x1
              ? -3.5
              : 5.5
            : 0;

          return (
            <g
              key={edge.id}
              className="edge-group"
              onClick={() => toggleEdge(edge.id, edge.defaultFinished)}
            >
              {/* Wide invisible hit target */}
              <line
                x1={edge.x1}
                y1={edge.y1}
                x2={edge.x2}
                y2={edge.y2}
                stroke="transparent"
                strokeWidth="5"
              />
              {/* Visible edge */}
              <line
                x1={edge.x1}
                y1={edge.y1}
                x2={edge.x2}
                y2={edge.y2}
                stroke={isFinished ? "#2563eb" : "#94a3b8"}
                strokeWidth={isFinished ? 1.8 : 1.2}
                strokeDasharray={isFinished ? undefined : "2.5 2"}
              />
              {/* Dimension label */}
              <text
                x={midX + labelOffsetX}
                y={midY + labelOffsetY}
                textAnchor="middle"
                dominantBaseline="middle"
                className="dim-label"
              >
                {edge.lengthIn.toFixed(1).replace(/\.0$/, "")}&quot;
              </text>
            </g>
          );
        })}

        {/* Corners */}
        {geo.corners.map((corner) => {
          if (corner.isInside) {
            return (
              <circle
                key={corner.id}
                cx={corner.x}
                cy={corner.y}
                r={1.6}
                fill="#f59e0b"
                stroke="#fff"
                strokeWidth={0.5}
              />
            );
          }
          const ct = layout.corners[corner.id] ?? "square";
          const fill =
            ct === "square"
              ? "#1e293b"
              : ct === "radius"
                ? "#10b981"
                : "#8b5cf6";
          return (
            <g
              key={corner.id}
              className="corner-group"
              onClick={() => cycleCorner(corner.id)}
            >
              <circle cx={corner.x} cy={corner.y} r={3.5} fill="transparent" />
              <circle
                cx={corner.x}
                cy={corner.y}
                r={1.8}
                fill={fill}
                stroke="#ffffff"
                strokeWidth={0.6}
              />
              {ct !== "square" && (
                <text
                  x={corner.x}
                  y={corner.y - 3.5}
                  textAnchor="middle"
                  className="corner-badge"
                >
                  {ct === "radius" ? "R" : "C"}
                </text>
              )}
            </g>
          );
        })}

        {/* Draggable Cutouts (Sinks / Cooktops / Faucet holes) */}
        {layout.cutouts.map((cut) => {
          const info = CUTOUT_CATALOG[cut.type];
          const isFaucet = cut.type === "faucet-hole";
          const isInvalid = invalidCutoutIds.has(cut.id);
          return (
            <g
              key={cut.id}
              className="cutout-group"
              transform={`translate(${cut.x}, ${cut.y})`}
              onPointerDown={(e) => handleCutoutPointerDown(cut, e)}
            >
              {isFaucet ? (
                <circle
                  cx={cut.width / 2}
                  cy={cut.height / 2}
                  r={cut.width / 2}
                  fill="#ffffff"
                  stroke={isInvalid ? "#dc2626" : "#0f172a"}
                  strokeWidth={isInvalid ? 1.4 : 0.8}
                />
              ) : (
                <>
                  <rect
                    x={0}
                    y={0}
                    width={cut.width}
                    height={cut.height}
                    rx={cut.type === "undermount-sink" ? 2.5 : 0.8}
                    fill="#ffffff"
                    stroke={isInvalid ? "#dc2626" : "#0f172a"}
                    strokeWidth={isInvalid ? 1.4 : 0.9}
                    strokeDasharray={
                      cut.type === "undermount-sink" ? "1.5 1" : undefined
                    }
                  />
                  {/* Inner basin / burner detail */}
                  <rect
                    x={2}
                    y={2}
                    width={Math.max(2, cut.width - 4)}
                    height={Math.max(2, cut.height - 4)}
                    rx={1.5}
                    fill="#f1f5f9"
                    stroke="#cbd5e1"
                    strokeWidth={0.5}
                  />
                  <text
                    x={cut.width / 2}
                    y={cut.height / 2}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    className="cutout-label"
                  >
                    {info.label}
                  </text>
                </>
              )}
              {/* Delete button */}
              <g
                className="cutout-delete"
                transform={`translate(${cut.width}, 0)`}
                onClick={(e) => removeCutout(cut.id, e)}
              >
                <circle cx={0} cy={0} r={2.2} fill="#ef4444" />
                <text
                  x={0}
                  y={0.2}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fill="#fff"
                  fontSize="3"
                  fontWeight="bold"
                >
                  ×
                </text>
              </g>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
