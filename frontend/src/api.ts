export interface Job {
  id: number;
  customerName: string;
  material: string;
  shapeType: string;
  edgeProfile: string;
  layoutJson: string;
  totalSqFt: number;
  totalPrice: number;
  createdDate: string;
}

export type NewJob = Omit<Job, "id" | "createdDate">;

async function request<T>(
  path: string,
  method = "GET",
  body?: unknown,
): Promise<T> {
  const response = await fetch(path, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!response.ok) {
    const problem = await response.json().catch(() => null);
    const reasons = problem?.errors
      ? Object.values(problem.errors).flat().join(" ")
      : "";
    throw new Error(reasons || `Request failed (${response.status})`);
  }
  if (response.status === 204) {
    return undefined as T;
  }
  return response.json();
}

export const getJobs = () => request<Job[]>("/api/jobs");
export const getJob = (id: number) => request<Job>(`/api/jobs/${id}`);
export const createJob = (job: NewJob) =>
  request<Job>("/api/jobs", "POST", job);
export const updateJob = (job: Job) =>
  request<Job>(`/api/jobs/${job.id}`, "PUT", job);
export const deleteJob = (id: number) =>
  request<void>(`/api/jobs/${id}`, "DELETE");
