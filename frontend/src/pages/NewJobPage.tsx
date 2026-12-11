import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router-dom";
import { createJob } from "../api";
import QuoteStudio from "../components/QuoteStudio";

export function NewJobPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const create = useMutation({
    mutationFn: createJob,
    onSuccess: (created) => {
      queryClient.invalidateQueries({ queryKey: ["jobs"] });
      navigate(`/jobs/${created.id}`);
    },
  });

  return (
    <div className="page-container">
      <header className="top-bar">
        <div className="breadcrumb">
          <Link to="/" className="back-link">
            ← All Quotes
          </Link>
          <h1>New Countertop Quote</h1>
        </div>
      </header>

      <QuoteStudio
        submitLabel="Save Quote"
        isSaving={create.isPending}
        errorMessage={create.isError ? (create.error as Error).message : null}
        onSave={(payload) => create.mutate(payload)}
      />
    </div>
  );
}
