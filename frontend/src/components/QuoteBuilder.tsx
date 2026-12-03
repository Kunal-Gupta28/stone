import { useEffect, useMemo, useState } from 'react';

type Shape = 'Rectangle' | 'L-shape' | 'U-shape';
type Section = { id: number; name: string; length: number; depth: number };

const RATES: Record<string, { area: number; edge: number }> = {
  Granite: { area: 85, edge: 24 }, Quartz: { area: 95, edge: 26 }, Marble: { area: 110, edge: 30 },
};

function defaultSections(shape: Shape): Section[] {
  const names = shape === 'Rectangle' ? ['Main run'] : shape === 'L-shape' ? ['Long run', 'Return'] : ['Back run', 'Left return', 'Right return'];
  return names.map((name, id) => ({ id, name, length: id === 0 ? 96 : 48, depth: 25.5 }));
}

export function QuoteBuilder({ jobId, material }: { jobId: number; material: string }) {
  const storageKey = `counter-quote:dimensions:${jobId}`;
  const [shape, setShape] = useState<Shape>('Rectangle');
  const [sections, setSections] = useState<Section[]>(defaultSections('Rectangle'));

  useEffect(() => {
    const saved = localStorage.getItem(storageKey);
    if (saved) { try { const value = JSON.parse(saved); setShape(value.shape); setSections(value.sections); } catch { /* use defaults */ } }
  }, [storageKey]);

  useEffect(() => { localStorage.setItem(storageKey, JSON.stringify({ shape, sections })); }, [storageKey, shape, sections]);

  const totals = useMemo(() => {
    const area = sections.reduce((sum, section) => sum + (section.length * section.depth) / 144, 0);
    const linearFeet = sections.reduce((sum, section) => sum + section.length / 12, 0);
    const rate = RATES[material] ?? RATES.Granite;
    return { area, linearFeet, price: area * rate.area + linearFeet * rate.edge };
  }, [sections, material]);

  const changeShape = (next: Shape) => { setShape(next); setSections(defaultSections(next)); };
  const updateSection = (id: number, field: 'length' | 'depth', value: string) => setSections((current) => current.map((section) => section.id === id ? { ...section, [field]: Math.max(0, Number(value) || 0) } : section));
  const addSection = () => setSections((current) => [...current, { id: Date.now(), name: `Section ${current.length + 1}`, length: 48, depth: 25.5 }]);

  return <section className="quote-builder card">
    <div className="builder-heading"><div><p className="eyebrow">Quote builder</p><h2>Shape and dimensions</h2><p className="muted">Enter finished dimensions in inches. The quote updates as you work.</p></div><span className="draft-status"><span />Draft saved</span></div>
    <div className="builder-grid">
      <div className="builder-controls">
        <label className="control-label">Countertop shape<span className="select-wrap"><select value={shape} onChange={(event) => changeShape(event.target.value as Shape)}>{(['Rectangle', 'L-shape', 'U-shape'] as Shape[]).map((option) => <option key={option}>{option}</option>)}</select><span className="select-chevron" aria-hidden="true">⌄</span></span></label>
        <div className="section-list"><div className="section-list-heading"><span>Sections</span><span>Length × depth</span></div>{sections.map((section) => <div className="dimension-row" key={section.id}><span className="section-name">{section.name}</span><input aria-label={`${section.name} length`} type="number" min="0" step="0.25" value={section.length} onChange={(event) => updateSection(section.id, 'length', event.target.value)} /><span>×</span><input aria-label={`${section.name} depth`} type="number" min="0" step="0.25" value={section.depth} onChange={(event) => updateSection(section.id, 'depth', event.target.value)} /><span className="unit">in</span></div>)}</div>
        <button className="text-button add-section" type="button" onClick={addSection}>+ Add section</button>
      </div>
      <div className="diagram-panel"><div className={`shape-diagram shape-diagram--${shape.toLowerCase().replace('-', '')}`} aria-label={`${shape} countertop diagram`}><span className="diagram-label">{shape}</span><span className="diagram-measure diagram-measure--top">{Math.round(sections[0]?.length ?? 0)}″</span><span className="diagram-measure diagram-measure--side">{Math.round(sections[0]?.depth ?? 0)}″</span></div><p className="diagram-help">Plan view · dimensions are shown in inches</p></div>
    </div>
    <div className="quote-totals"><div><span>Surface area</span><strong>{totals.area.toFixed(1)} sq ft</strong></div><div><span>Linear edge</span><strong>{totals.linearFeet.toFixed(1)} ft</strong></div><div className="total-price"><span>Estimated quote</span><strong>${totals.price.toLocaleString(undefined, { maximumFractionDigits: 0 })}</strong></div></div>
  </section>;
}
