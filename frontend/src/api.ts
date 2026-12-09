export interface Job {
  id: number;
  customerName: string;
  material: string;
  counterShape?: string;
  createdDate: string;
}

export type NewJob = {
  customerName: string;
  material: string;
  counterShape: string;
};

export interface JobsPage {
  items: Job[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

async function request<T>(
  path: string,
  method = "GET",
  body?: unknown,
): Promise<T> {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 5000);
  const response = await fetch(path, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
    signal: controller.signal,
  });
  window.clearTimeout(timeout);
  if (!response.ok) {
    const problem = await response.json().catch(() => null);
    const reasons = problem?.errors
      ? Object.values(problem.errors).flat().join(" ")
      : "";
    throw new Error(
      reasons ||
        (response.status === 404
          ? "Job not found"
          : `Request failed (${response.status})`),
    );
  }
  return response.json();
}

export const getJobs = async (params: {
  page: number;
  pageSize: number;
  search: string;
  material: string;
  sort: string;
}): Promise<JobsPage> => {
  const query = new URLSearchParams({
    page: String(params.page),
    pageSize: String(params.pageSize),
    search: params.search,
    material: params.material,
    sort: params.sort,
  });
  const response = await request<JobsPage | Job[]>(`/api/jobs?${query}`);
  if (!Array.isArray(response)) return response;

  // Backward-compatible fallback while an older API process is still running.
  const filtered = response
    .filter(
      (job) =>
        !params.search ||
        job.customerName
          .toLowerCase()
          .includes(params.search.toLowerCase().trim()),
    )
    .filter(
      (job) =>
        params.material === "All materials" ||
        !params.material ||
        job.material === params.material,
    )
    .sort((a, b) =>
      params.sort === "customer"
        ? a.customerName.localeCompare(b.customerName)
        : params.sort === "newest"
          ? b.id - a.id
          : a.id - b.id,
    );
  const start = (params.page - 1) * params.pageSize;
  return {
    items: filtered.slice(start, start + params.pageSize),
    totalCount: filtered.length,
    page: params.page,
    pageSize: params.pageSize,
    totalPages: Math.ceil(filtered.length / params.pageSize),
  };
};
export const getJob = (id: number) => request<Job>(`/api/jobs/${id}`);
export const createJob = (job: NewJob) =>
  request<Job>("/api/jobs", "POST", job);
export const updateJob = (job: Job) =>
  request<Job>(`/api/jobs/${job.id}`, "PUT", job);
