import { openai, EMBED_MODEL } from "./openai";

export async function embedText(text: string) {
  const input = text.slice(0, 8000);
  const res = await openai.embeddings.create({
    model: EMBED_MODEL,
    input,
  });
  return res.data[0].embedding;
}

export function cosine(a: number[], b: number[]) {
  let dot = 0;
  let na = 0;
  let nb = 0;
  const n = Math.min(a.length, b.length);
  for (let i = 0; i < n; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  const denom = Math.sqrt(na) * Math.sqrt(nb);
  return denom ? dot / denom : 0;
}
