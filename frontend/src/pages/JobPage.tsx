import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { getJob, updateJob } from "../api";
import { Link } from "react-router-dom";
import { QuoteBuilder } from "../components/QuoteBuilder";

export function JobPage() {
  const id = Number(useParams().id);
  const { data: job, error } = useQuery({
    queryKey: ["jobs", id],
    queryFn: () => getJob(id),
    retry: false,
  });
  const [status, setStatus] = useState("New");
  const [material, setMaterial] = useState("Granite");

  useEffect(() => {
    if (job) {
      setStatus(
        localStorage.getItem(`counter-quote:status:${job.id}`) ?? "New",
      );
      setMaterial(job.material);
    }
  }, [job]);

  if (error)
    return (
      <section className="state-page state-page--centered">
        <p className="eyebrow">Couldn’t find that job</p>
        <h1>This job isn’t available.</h1>
        <p className="state-copy">
          It may have been removed or the link may be incorrect.
        </p>
        <Link to="/" className="button">
          Back to jobs
        </Link>
      </section>
    );
  if (!job)
    return (
      <div className="loading-state">
        <span className="loader" />
        Loading job details
      </div>
    );

  const updateStatus = (nextStatus: string) => {
    setStatus(nextStatus);
    localStorage.setItem(`counter-quote:status:${job.id}`, nextStatus);
  };
  const updateMaterial = (nextMaterial: string) => {
    setMaterial(nextMaterial);
    updateJob({
      ...job,
      material: nextMaterial,
      counterShape: job.counterShape ?? "Rectangle",
    }).catch(() => {
      setMaterial(job.material);
    });
  };

  return (
    <div className="job-page">
      <div className="job-hero">
        <div>
          <p className="eyebrow">Job #{job.id}</p>
          <h1>{job.customerName}</h1>
          <p className="lead">{material} countertop project</p>
        </div>
        <Link to="/" className="text-link">
          ← All jobs
        </Link>
      </div>
      <QuoteBuilder
        jobId={job.id}
        material={material}
        status={status}
        onMaterialChange={updateMaterial}
        onStatusChange={updateStatus}
        initialShape={job.counterShape}
        jobCreatedDate={job.createdDate}
        onShapeChange={(nextShape) => {
          updateJob({ ...job, material, counterShape: nextShape }).catch(
            () => undefined,
          );
        }}
      />
    </div>
  );
}
