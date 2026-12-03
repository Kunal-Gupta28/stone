import { useMutation, useQueryClient } from '@tanstack/react-query';
import { type FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createJob } from '../api';

const MATERIALS = ['Granite', 'Quartz', 'Marble'];
const COUNTER_SHAPES = ['Rectangle', 'L-shape', 'U-shape'];

export function NewJobPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [customerName, setCustomerName] = useState('');
  const [material, setMaterial] = useState(MATERIALS[0]);
  const [counterShape, setCounterShape] = useState(COUNTER_SHAPES[0]);
  const [hasFocusedCustomer, setHasFocusedCustomer] = useState(false);

  const save = useMutation({
    mutationFn: createJob,
    onSuccess: (job) => {
      queryClient.invalidateQueries({ queryKey: ['jobs'] });
      navigate(`/jobs/${job.id}`);
    },
  });

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    save.mutate({ customerName, material, counterShape });
  };

  return (
    <section className="form-page">
      <Link to="/" className="text-link">← Back to jobs</Link>
      <p className="eyebrow">Start a project</p><h1>New job</h1><p className="lead">Set up the essentials. You can add the quote details as the project takes shape.</p>
      {save.error && <p className="errors">We couldn’t save this job. {save.error.message}</p>}
      <form className="card form" onSubmit={handleSubmit}>
        <label>
          Customer
          <input value={customerName} onFocus={() => setHasFocusedCustomer(true)} onChange={(e) => setCustomerName(e.target.value)} aria-invalid={hasFocusedCustomer && !customerName.trim()} required />
          {hasFocusedCustomer && !customerName.trim() && <span className="field-hint">Add a customer name to continue.</span>}
        </label>
        <label className="select-label">
          Material
          <span className="select-wrap"><select value={material} onChange={(e) => setMaterial(e.target.value)} aria-label="Material">
            {MATERIALS.map((m) => <option key={m}>{m}</option>)}
          </select><span className="select-chevron" aria-hidden="true">⌄</span></span>
        </label>
        <label className="select-label">
          Counter shape
          <span className="select-wrap"><select value={counterShape} onChange={(e) => setCounterShape(e.target.value)} aria-label="Counter shape">
            {COUNTER_SHAPES.map((shape) => <option key={shape}>{shape}</option>)}
          </select><span className="select-chevron" aria-hidden="true">⌄</span></span>
        </label>
        <button type="submit" className="button" disabled={save.isPending}>{save.isPending ? 'Saving…' : 'Save job'}</button>
      </form>
    </section>
  );
}
