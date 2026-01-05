import { openai, TEXT_MODEL } from "./openai";

export type FilterResult = {
  approved: boolean;
  risk: "low" | "medium" | "high";
  reasons: string[];
  normalized?: {
    title: string;
    company: string;
    location?: string;
    jobType?: string;
    salary?: string;
    applyUrl?: string;
    description: string;
    tags?: string[];
  };
};

function pickText(payload: any) {
  return JSON.stringify(payload ?? {}).slice(0, 12000);
}

export async function moderateAndFilterJobSubmission(payload: any): Promise<FilterResult> {
  const mod = await openai.moderations.create({
    model: "omni-moderation-latest",
    input: pickText(payload),
  });

  if (mod.results?.[0]?.flagged) {
    return { approved: false, risk: "high", reasons: ["Flagged by moderation."] };
  }

  const sys =
    "You are a strict job-board reviewer. Reject scams, spam, pay-to-apply, phishing, illegal, or low-quality posts. " +
    "Reject: crypto payouts, upfront fees, vague/no company identity, suspicious links, impersonation. " +
    "Return ONLY JSON.";

  const user = {
    instruction: "Evaluate this user-submitted job post. Normalize fields. Approve only if credible.",
    payload,
    output_format:
      "JSON keys: approved(boolean), risk(low|medium|high), reasons(string[]), normalized(optional {title,company,location,jobType,salary,applyUrl,description,tags[]}).",
  };

  const resp = await openai.responses.create({
    model: TEXT_MODEL,
    input: [
      { role: "system", content: sys },
      { role: "user", content: JSON.stringify(user) },
    ],
  });

  const text = resp.output_text?.trim() || "";
  try {
    const json = JSON.parse(text) as FilterResult;
    if (typeof json.approved !== "boolean" || !Array.isArray(json.reasons)) throw new Error("Bad JSON");
    return json;
  } catch {
    return { approved: false, risk: "high", reasons: ["AI filter returned invalid output."] };
  }
}
