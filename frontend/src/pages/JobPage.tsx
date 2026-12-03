import { useQuery } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';
import { getJob } from '../api';
import { Link } from 'react-router-dom';
import { QuoteBuilder } from '../components/QuoteBuilder';

export function JobPage() {
  const id = Number(useParams().id);
  const { data: job, error } = useQuery({ queryKey: ['jobs', id], queryFn: () => getJob(id), retry: false });

  if (error) return <section className="state-page state-page--centered"><p className="eyebrow">Couldn’t find that job</p><h1>This job isn’t available.</h1><p className="state-copy">It may have been removed or the link may be incorrect.</p><Link to="/" className="button">Back to jobs</Link></section>;
  if (!job) return <div className="loading-state"><span className="loader" />Loading job details</div>;

  return (
    <>
      <div className="page-heading"><div><p className="eyebrow">Job #{job.id}</p><h1>{job.customerName}</h1><p className="lead">{job.material} countertop project</p></div><Link to="/" className="text-link">← All jobs</Link></div>
      <QuoteBuilder jobId={job.id} material={job.material} />
    </>
  );
}
