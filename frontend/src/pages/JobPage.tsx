import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getJob, updateJob } from "../api";
import QuoteStudio from "../components/QuoteStudio";

export function JobPage() {
  const { id } = useParams();
  const jobId = Number(id);
  const queryClient = useQueryClient();
  const [savedNotice, setSavedNotice] = useState(false);

  const {
    data: job,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["job", jobId],
    queryFn: () => getJob(jobId),
    enabled: Number.isFinite(jobId),
  });

  const update = useMutation({
    mutationFn: updateJob,
    onSuccess: (updated) => {
      queryClient.setQueryData(["job", jobId], updated);
      queryClient.invalidateQueries({ queryKey: ["jobs"] });
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2500);
    },
  });

  return (
    <div className="page-container">
      <header className="top-bar">
        <div className="breadcrumb">
          <Link to="/" className="back-link">
            ← All Quotes
          </Link>
          <h1>{job ? job.customerName : `Quote #${jobId}`}</h1>
        </div>
        {savedNotice && <span className="saved-pill">Saved</span>}
      </header>

      {isLoading && <div className="card">Loading quote...</div>}
      {error && (
        <div className="card error-text">
          Could not load quote: {(error as Error).message}
        </div>
      )}

      {job && (
        <QuoteStudio
          initialCustomerName={job.customerName}
          initialMaterial={job.material}
          initialShape={job.shapeType}
          initialEdgeProfile={job.edgeProfile}
          initialLayoutJson={job.layoutJson}
          submitLabel="Update Quote"
          isSaving={update.isPending}
          errorMessage={update.isError ? (update.error as Error).message : null}
          onSave={(payload) =>
            update.mutate({
              ...job,
              ...payload,
            })
          }
        />
      )}
    </div>
  );
}
