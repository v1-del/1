export type RemotiveJob = {
  id: number;
  url: string;
  title: string;
  company_name: string;
  category: string;
  job_type: string;
  publication_date: string;
  candidate_required_location?: string;
  salary?: string;
  description: string;
  tags?: string[];
};

export async function fetchRemotiveJobs() {
  const res = await fetch("https://remotive.com/api/remote-jobs", {
    headers: { "User-Agent": "remote-jobs-ai/1.0" },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Remotive fetch failed: ${res.status}`);
  const data = await res.json();
  return (data.jobs || []) as RemotiveJob[];
}
