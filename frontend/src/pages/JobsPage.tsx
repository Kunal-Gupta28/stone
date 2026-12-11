import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Link } from "react-router-dom";
import { deleteJob, getJobs } from "../api";

export function JobsPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const {
    data: jobs,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["jobs"],
    queryFn: getJobs,
  });

  // Filter client-side so typing stays instant even with dozens of saved quotes
  const filteredJobs = (jobs ?? []).filter((j) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      j.customerName.toLowerCase().includes(q) ||
      j.material.toLowerCase().includes(q) ||
      (j.shapeType || "").toLowerCase().includes(q)
    );
  });

  const remove = useMutation({
    mutationFn: deleteJob,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["jobs"] }),
  });

  const totalValue = (jobs ?? []).reduce(
    (sum, j) => sum + (j.totalPrice || 0),
    0,
  );
  const avgValue = jobs && jobs.length > 0 ? totalValue / jobs.length : 0;

  return (
    <div className="page-container">
      <div className="page-heading">
        <div>
          <h1>Saved Quotes</h1>
          <p className="subtitle">
            Countertop fabrication estimates &amp; 2D layouts
          </p>
        </div>
      </div>

      {jobs && jobs.length > 0 && (
        <div className="stats-row">
          <div className="stat-card">
            <span>Saved Quotes</span>
            <strong>{jobs.length}</strong>
          </div>
          <div className="stat-card">
            <span>Total Pipeline</span>
            <strong>
              $
              {totalValue.toLocaleString("en-US", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </strong>
          </div>
          <div className="stat-card">
            <span>Average Quote</span>
            <strong>
              $
              {avgValue.toLocaleString("en-US", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </strong>
          </div>
        </div>
      )}

      {isLoading && <div className="card">Loading saved quotes...</div>}
      {error && (
        <div className="card error-text">
          Failed to load jobs: {(error as Error).message}
        </div>
      )}

      {jobs && jobs.length === 0 && (
        <div className="card empty-state">
          <p>No countertop quotes yet.</p>
          <Link to="/jobs/new" className="btn-primary">
            Draw Your First Counter
          </Link>
        </div>
      )}

      {jobs && jobs.length > 0 && (
        <div className="card table-card">
          <div
            style={{
              padding: "12px 16px",
              borderBottom: "1px solid var(--border)",
            }}
          >
            <input
              type="search"
              placeholder="Search quotes by customer, material, or shape..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                width: "100%",
                maxWidth: 360,
                padding: "7px 10px",
                border: "1px solid var(--border)",
                borderRadius: 7,
              }}
            />
          </div>
          <table className="jobs-table">
            <thead>
              <tr>
                <th>Customer / Job</th>
                <th>Shape</th>
                <th>Material</th>
                <th>Edge</th>
                <th className="num">Area</th>
                <th className="num">Quote</th>
                <th>Created</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filteredJobs.map((job) => (
                <tr key={job.id}>
                  <td>
                    <Link to={`/jobs/${job.id}`} className="job-link">
                      {job.customerName}
                    </Link>
                  </td>
                  <td>
                    <span className="shape-badge">
                      {job.shapeType || "rectangle"}
                    </span>
                  </td>
                  <td>{job.material || "—"}</td>
                  <td className="cap">
                    {(job.edgeProfile || "eased").replace("-", " ")}
                  </td>
                  <td className="num">
                    {job.totalSqFt ? `${job.totalSqFt.toFixed(1)} sq ft` : "—"}
                  </td>
                  <td className="num price-cell">
                    {job.totalPrice
                      ? `$${job.totalPrice.toLocaleString("en-US", { minimumFractionDigits: 2 })}`
                      : "—"}
                  </td>
                  <td>{new Date(job.createdDate).toLocaleDateString()}</td>
                  <td className="actions-cell">
                    <Link to={`/jobs/${job.id}`} className="btn-ghost">
                      Open
                    </Link>
                    <button
                      type="button"
                      className="btn-ghost danger"
                      onClick={() => {
                        if (
                          window.confirm(`Delete quote "${job.customerName}"?`)
                        ) {
                          remove.mutate(job.id);
                        }
                      }}
                      disabled={remove.isPending}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
