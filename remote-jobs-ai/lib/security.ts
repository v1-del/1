import sanitizeHtml from "sanitize-html";

export function isSafeHttpUrl(url: string) {
  try {
    const u = new URL(url);
    if (u.protocol !== "http:" && u.protocol !== "https:") return false;

    const host = u.hostname.toLowerCase();
    if (host === "localhost") return false;
    if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) return false;

    return true;
  } catch {
    return false;
  }
}

export function sanitizeJobDescription(input: string) {
  return sanitizeHtml(input, {
    allowedTags: ["b", "i", "em", "strong", "p", "ul", "ol", "li", "br", "a", "code"],
    allowedAttributes: {
      a: ["href", "rel", "target"],
    },
    transformTags: {
      a: (tagName, attribs) => {
        const href = attribs.href || "";
        const safe = isSafeHttpUrl(href);
        return {
          tagName: safe ? "a" : "span",
          attribs: safe
            ? { href, rel: "noreferrer noopener", target: "_blank" }
            : {},
        };
      },
    },
  });
}

export async function verifyTurnstile(token: string, ip?: string) {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) throw new Error("TURNSTILE_SECRET_KEY not set");

  const form = new FormData();
  form.append("secret", secret);
  form.append("response", token);
  if (ip) form.append("remoteip", ip);

  const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    body: form,
  });

  const data = await res.json();
  return !!data.success;
}
