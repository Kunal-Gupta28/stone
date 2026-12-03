import { useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getJobs } from '../api';

export function JobsPage() {
  const [page, setPage] = useState(1);
  const pageSize = 6;
  const [search, setSearch] = useState('');
  const [materialFilter, setMaterialFilter] = useState('All materials');
  const [sort, setSort] = useState('oldest');
  const { data, error, isFetching } = useQuery({ queryKey: ['jobs', page, pageSize, search, materialFilter, sort], queryFn: () => getJobs({ page, pageSize, search, material: materialFilter, sort }) });
  const jobs = data?.items ?? [];
  const materials = ['All materials', 'Granite', 'Quartz', 'Marble'];

  useEffect(() => { setPage(1); }, [search, materialFilter, sort]);

  if (error) return <section className="state-page"><p className="eyebrow">Connection issue</p><h1>Jobs couldn’t load.</h1><p className="state-copy">Check that the service is running, then refresh the page.</p></section>;
  if (!data) return <div className="loading-state"><span className="loader" />Loading jobs</div>;
  return (
    <>
      <div className="page-heading"><div><p className="eyebrow">Your workspace</p><h1>Jobs</h1><p className="lead">Keep every project, material, and quote in one place.</p></div><Link to="/jobs/new" className="button">Create a job</Link></div>
      {data.totalCount === 0 ? <section className="empty-state"><h2>Your workspace is ready.</h2><p className="muted">Create your first job to start building a quote.</p><Link to="/jobs/new" className="text-link">Create your first job →</Link></section> : <>
        <div className="job-toolbar" aria-label="Filter and sort jobs">
          <label className="search-field"><span className="sr-only">Search jobs</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search customers" /></label>
          <label><span className="sr-only">Filter by material</span><span className="select-wrap"><select value={materialFilter} onChange={(event) => setMaterialFilter(event.target.value)} aria-label="Filter by material">{materials.map((material) => <option key={material}>{material}</option>)}</select><span className="select-chevron" aria-hidden="true">⌄</span></span></label>
          <label><span className="sr-only">Sort jobs</span><span className="select-wrap"><select value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Sort jobs"><option value="newest">Newest first</option><option value="oldest">Oldest first</option><option value="customer">Customer A–Z</option></select><span className="select-chevron" aria-hidden="true">⌄</span></span></label>
        </div>
        <div className="results-note">Showing {jobs.length} of {data.totalCount} jobs{isFetching ? ' · Updating…' : ''}</div>
        {jobs.length === 0 ? <section className="empty-state filtered-empty"><h2>No matching jobs.</h2><p className="muted">Try a different search or material filter.</p><button className="text-button" onClick={() => { setSearch(''); setMaterialFilter('All materials'); }}>Clear filters</button></section> : <div className="table-wrap"><table>
        <thead>
          <tr><th>#</th><th>Customer</th><th>Material</th><th>Shape</th></tr>
        </thead>
        <tbody>
          {jobs.map((job) => (
            <tr key={job.id} className="job-row">
              <td>{job.id}</td>
              <td><Link to={`/jobs/${job.id}`}>{job.customerName}</Link></td>
              <td>{job.material}</td>
              <td>{job.counterShape ?? 'Rectangle'}</td>
            </tr>
          ))}
        </tbody>
      </table></div>}
      {data.totalPages > 1 && <nav className="pagination" aria-label="Jobs pagination"><button className="page-button" disabled={page === 1} onClick={() => setPage((current) => current - 1)}>Previous</button><span>Page {page} of {data.totalPages}</span><button className="page-button" disabled={page === data.totalPages} onClick={() => setPage((current) => current + 1)}>Next</button></nav>}
      </>}
    </>
  );
}
