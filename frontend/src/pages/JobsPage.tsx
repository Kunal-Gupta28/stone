import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { Link } from "react-router-dom";
import { getJobs } from "../api";
import { useAppContext } from "../context/AppContext";

export function JobsPage() {
  const { jobsList, setJobsList } = useAppContext();
  const { page, search, materialFilter, sort } = jobsList;
  const pageSize = 10;
  const { data, error, isFetching } = useQuery({
    queryKey: ["jobs", page, pageSize, search, materialFilter, sort],
    queryFn: () =>
      getJobs({ page, pageSize, search, material: materialFilter, sort }),
  });
  const jobs = data?.items ?? [];
  const materials = ["All materials", "Granite", "Quartz", "Marble"];
  const getMaterial = (material: string) => material;
  const getShape = (shape?: string) => shape ?? "Rectangle";
  const getPrice = (jobId: number, material: string, createdDate: string) => {
    try {
      const saved = localStorage.getItem(`counter-quote:dimensions:${jobId}`);
      const parsed = saved ? JSON.parse(saved) : null;
      const price = parsed?.jobCreatedDate === createdDate ? parsed.estimatedPrice : null;
      if (typeof price === "number")
        return `$${price.toLocaleString(undefined, { maximumFractionDigits: 0 })}`;
    } catch {
      /* use the default estimate below */
    }
    const rates: Record<string, { area: number; edge: number }> = {
      Granite: { area: 85, edge: 24 },
      Quartz: { area: 95, edge: 26 },
      Marble: { area: 110, edge: 30 },
    };
    const rate = rates[material] ?? rates.Granite;
    const defaultEstimate =
      ((96 * 25.5) / 144) * rate.area + (96 / 12) * rate.edge;
    return `$${defaultEstimate.toLocaleString(undefined, { maximumFractionDigits: 0 })}`;
  };
  const getStatus = (jobId: number) =>
    localStorage.getItem(`counter-quote:status:${jobId}`) ?? "New";

  useEffect(() => {
    setJobsList({ page: 1 });
  }, [search, materialFilter, sort]);

  if (error)
    return (
      <section className="state-page">
        <p className="eyebrow">Connection issue</p>
        <h1>Jobs couldn’t load.</h1>
        <p className="state-copy">
          Check that the service is running, then refresh the page.
        </p>
      </section>
    );
  if (!data)
    return (
      <div className="loading-state">
        <span className="loader" />
        Loading jobs
      </div>
    );
  return (
    <div className="jobs-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Your workspace</p>
          <h1>Jobs</h1>
          <p className="lead">
            Keep every project, material, and quote in one place.
          </p>
        </div>
      </div>
      {data.totalCount === 0 ? (
        <section className="empty-state">
          <h2>Your workspace is ready.</h2>
          <p className="muted">
            Create your first job to start building a quote.
          </p>
          <Link to="/jobs/new" className="text-link">
            Create your first job →
          </Link>
        </section>
      ) : (
        <>
          <div className="job-toolbar" aria-label="Filter and sort jobs">
            <label className="search-field">
              <span className="sr-only">Search jobs</span>
              <input
                value={search}
                onChange={(event) => setJobsList({ search: event.target.value })}
                placeholder="Search customers"
              />
            </label>
            <label>
              <span className="sr-only">Filter by material</span>
              <span className="select-wrap">
                <select
                  value={materialFilter}
                  onChange={(event) => setJobsList({ materialFilter: event.target.value })}
                  aria-label="Filter by material"
                >
                  {materials.map((material) => (
                    <option key={material}>{material}</option>
                  ))}
                </select>
                <span className="select-chevron" aria-hidden="true">
                  ⌄
                </span>
              </span>
            </label>
            <label>
              <span className="sr-only">Sort jobs</span>
              <span className="select-wrap">
                <select
                  value={sort}
                  onChange={(event) => setJobsList({ sort: event.target.value })}
                  aria-label="Sort jobs"
                >
                  <option value="newest">Newest first</option>
                  <option value="oldest">Oldest first</option>
                  <option value="customer">Customer A–Z</option>
                </select>
                <span className="select-chevron" aria-hidden="true">
                  ⌄
                </span>
              </span>
            </label>
          </div>
          <div className="results-note">
            Showing {jobs.length} of {data.totalCount} jobs
            {isFetching ? " · Updating…" : ""}
          </div>
          {jobs.length === 0 ? (
            <section className="empty-state filtered-empty">
              <h2>No matching jobs.</h2>
              <p className="muted">
                Try a different search or material filter.
              </p>
              <button
                className="text-button"
                onClick={() => {
                  setJobsList({ search: "", materialFilter: "All materials" });
                }}
              >
                Clear filters
              </button>
            </section>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Customer</th>
                    <th>Material</th>
                    <th>Shape</th>
                    <th>Status</th>
                    <th>Estimated quote</th>
                  </tr>
                </thead>
                <tbody>
                  {jobs.map((job) => (
                    <tr key={job.id} className="job-row">
                      <td>{job.id}</td>
                      <td>
                        <Link to={`/jobs/${job.id}`}>{job.customerName}</Link>
                      </td>
                      <td>{getMaterial(job.material)}</td>
                      <td>{getShape(job.counterShape)}</td>
                      <td>
                        <span
                          className={`job-status job-status--${getStatus(job.id).toLowerCase().replaceAll(" ", "-")}`}
                        >
                          {getStatus(job.id)}
                        </span>
                      </td>
                      <td className="price-cell">
                        {getPrice(job.id, job.material, job.createdDate)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {data.totalPages > 1 && (
            <nav className="pagination" aria-label="Jobs pagination">
              <button
                className="page-button"
                disabled={page === 1}
                onClick={() => setJobsList({ page: page - 1 })}
              >
                Previous
              </button>
              <span>
                Page {page} of {data.totalPages}
              </span>
              <button
                className="page-button"
                disabled={page === data.totalPages}
                onClick={() => setJobsList({ page: page + 1 })}
              >
                Next
              </button>
            </nav>
          )}
        </>
      )}
    </div>
  );
}
