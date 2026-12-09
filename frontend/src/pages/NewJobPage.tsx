import { useMutation, useQueryClient } from "@tanstack/react-query";
import { type FormEvent, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { createJob } from "../api";
import { useAppContext } from "../context/AppContext";

const MATERIALS = ["Granite", "Quartz", "Marble"];
const COUNTER_SHAPES = ["Rectangle", "L-shape", "U-shape"];

export function NewJobPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { newJob, setNewJob } = useAppContext();
  const { customerName, material, counterShape, touched } = newJob;
  const customerInputRef = useRef<HTMLInputElement>(null);
  const updateTouched = (field: keyof typeof touched) => setNewJob({ touched: { ...touched, [field]: true } });

  useEffect(() => {
    setNewJob({ customerName: '', material: '', counterShape: '', touched: { customer: false, material: false, shape: false } });
    customerInputRef.current?.focus();
  }, []);

  const save = useMutation({
    mutationFn: createJob,
    onSuccess: (job) => {
      localStorage.setItem(`counter-quote:material:${job.id}`, material);
      localStorage.setItem(`counter-quote:dimensions:${job.id}`, JSON.stringify({ shape: counterShape, jobCreatedDate: job.createdDate }));
      queryClient.invalidateQueries({ queryKey: ["jobs"] });
      navigate(`/jobs/${job.id}`);
    },
  });

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setNewJob({ touched: { customer: true, material: true, shape: true } });
    if (!customerName.trim() || !material || !counterShape) return;
    save.mutate({ customerName, material, counterShape });
  };

  return (
    <section className="new-job-layout">
      <div className="new-job-copy"><div className="form-topbar"><Link to="/" className="text-link">← Back to jobs</Link><span>Job setup</span></div><p className="eyebrow">Start a project</p><h1>New job</h1><p className="lead">Set up the customer and countertop details to start the quote.</p><div className="new-job-note"><strong>Three details to begin</strong><span>Customer, material, and shape are required before the quote can be built.</span></div></div>
      <div className="new-job-panel">{save.error && (
        <p className="errors">
          We couldn’t save this job. {save.error.message}
        </p>
      )}
      <form className="card form new-job-form" onSubmit={handleSubmit}>
        <label className="field-full">
          Customer
          <input
            ref={customerInputRef}
            value={customerName}
            onBlur={() =>
              updateTouched("customer")
            }
            onChange={(e) => setNewJob({ customerName: e.target.value })}
            aria-invalid={touched.customer && !customerName.trim()}
            required
          />
          {touched.customer && !customerName.trim() && (
            <span className="field-hint">Customer name is required.</span>
          )}
        </label>
        <label className="select-label">
          Material
          <span className="select-wrap">
            <select
              value={material}
              onBlur={() =>
                updateTouched("material")
              }
              onChange={(e) => setNewJob({ material: e.target.value })}
              aria-label="Material"
              aria-invalid={touched.material && !material}
              required
            >
              <option value="">Select material</option>
              {MATERIALS.map((m) => (
                <option key={m}>{m}</option>
              ))}
            </select>
            <span className="select-chevron" aria-hidden="true">
              ⌄
            </span>
          </span>
          {touched.material && !material && (
            <span className="field-hint">Select a material.</span>
          )}
        </label>
        <label className="select-label">
          Counter shape
          <span className="select-wrap">
            <select
              value={counterShape}
              onBlur={() =>
                updateTouched("shape")
              }
              onChange={(e) => setNewJob({ counterShape: e.target.value })}
              aria-label="Counter shape"
              aria-invalid={touched.shape && !counterShape}
              required
            >
              <option value="">Select counter shape</option>
              {COUNTER_SHAPES.map((shape) => (
                <option key={shape}>{shape}</option>
              ))}
            </select>
            <span className="select-chevron" aria-hidden="true">
              ⌄
            </span>
          </span>
          {touched.shape && !counterShape && (
            <span className="field-hint">Select a counter shape.</span>
          )}
        </label>
        <button type="submit" className="button field-full" disabled={save.isPending}>
          {save.isPending ? "Saving…" : "Save job"}
        </button>
      </form></div>
    </section>
  );
}
