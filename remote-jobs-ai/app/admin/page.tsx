"use client";

import { useState } from "react";
import Link from "next/link";

export default function AdminPage() {
  const [token, setToken] = useState("");
  const [subs, setSubs] = useState<any[]>([]);
  const [out, setOut] = useState<any>(null);

  const load = async () => {
    const res = await fetch("/api/admin/submissions", {
      headers: { "x-admin-token": token },
    });
    const data = await res.json();
    setOut(data);
    if (res.ok) setSubs(data.submissions || []);
  };

  return (
    <div style={{ maxWidth: 1000, margin: "40px auto", padding: 16, fontFamily: "system-ui" }}>
      <h1>Admin</h1>
      <p>Paste ADMIN_TOKEN and manage submissions.</p>

      <div style={{ display: "flex", gap: 10, marginTop: 12 }}>
        <input
          value={token}
          onChange={(e) => setToken(e.target.value)}
          placeholder="ADMIN_TOKEN"
          style={{ flex: 1, padding: 10 }}
        />
        <button onClick={load} style={{ padding: 10 }}>Load</button>
        <Link href="/">Back</Link>
      </div>

      <div style={{ marginTop: 20, display: "grid", gap: 12 }}>
        {subs.map((s) => (
          <div key={s.id} style={{ border: "1px solid #eee", borderRadius: 12, padding: 12 }}>
            <div><b>{s.id}</b> • {s.status}</div>
            <pre style={{ background: "#fafafa", padding: 10, borderRadius: 10, overflow: "auto" }}>
{JSON.stringify(s, null, 2)}
            </pre>
            <div style={{ display: "flex", gap: 8 }}>
              <button
                onClick={async () => {
                  const res = await fetch(`/api/admin/submissions/${s.id}`, {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json", "x-admin-token": token },
                    body: JSON.stringify({ action: "approve" }),
                  });
                  setOut(await res.json());
                }}
              >
                Approve
              </button>
              <button
                onClick={async () => {
                  const res = await fetch(`/api/admin/submissions/${s.id}`, {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json", "x-admin-token": token },
                    body: JSON.stringify({ action: "reject" }),
                  });
                  setOut(await res.json());
                }}
              >
                Reject
              </button>
            </div>
          </div>
        ))}
      </div>

      {out ? (
        <pre style={{ marginTop: 20, background: "#111", color: "#fff", padding: 12, borderRadius: 12, overflow: "auto" }}>
{JSON.stringify(out, null, 2)}
        </pre>
      ) : null}
    </div>
  );
}
