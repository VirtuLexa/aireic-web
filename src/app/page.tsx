"use client";

import { useMemo, useState } from "react";
import Image from "next/image";

const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL?.trim() || "http://127.0.0.1:3001";

export default function Home() {
  // Core app
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);

  // Guide CTA
  const [showGuide, setShowGuide] = useState(false);
  const [email, setEmail] = useState("");
  const [notify, setNotify] = useState(false);
  const [leadLoading, setLeadLoading] = useState(false);
  const [leadMsg, setLeadMsg] = useState<string | null>(null);

  const canAnalyze = useMemo(() => !!input.trim() && !loading, [input, loading]);

  const canSubmitLead = useMemo(() => {
    const e = email.trim();
    // Simple email sanity check (server does real validation)
    return e.includes("@") && e.includes(".") && !leadLoading;
  }, [email, leadLoading]);

  async function askAireic() {
    setLoading(true);
    setOutput("");

    try {
      const res = await fetch(`${API_BASE}/ask`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ context: input }),
      });

      const data = await res.json();
      if (!res.ok || !data?.ok) {
        throw new Error(data?.error || "Request failed");
      }

      setOutput(data.output || "No response");
    } catch (err: any) {
      setOutput(`Error: ${err?.message ?? "Unknown error"}`);
    } finally {
      setLoading(false);
    }
  }

  async function requestGuideDownload() {
    setLeadLoading(true);
    setLeadMsg(null);

    try {
      const res = await fetch(`${API_BASE}/lead`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          notify,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data?.ok) {
        throw new Error(data?.error || "Lead capture failed");
      }

      const token = data.token as string | undefined;
      if (!token) throw new Error("No download token returned");

      // Trigger download (new tab is the most reliable for mobile + Safari)
      const downloadUrl = `${API_BASE}/guide?token=${encodeURIComponent(token)}`;
      window.open(downloadUrl, "_blank", "noopener,noreferrer");

      setLeadMsg("Download started. Check your downloads if it didn’t open.");
    } catch (err: any) {
      setLeadMsg(`Error: ${err?.message ?? "Unable to start download"}`);
    } finally {
      setLeadLoading(false);
    }
  }

  return (
    <main style={{ padding: "2rem", maxWidth: 900, margin: "0 auto" }}>
      {/* Header */}
      <div style={{ textAlign: "center", marginBottom: "1.5rem" }}>
        <Image
          src="/aireic-logo.png"
          alt="AIREIC logo"
          width={140}
          height={140}
          priority
        />

        <h1 style={{ marginTop: "1rem" }}>
          AIREIC — AI Real Estate Investor&apos;s Companion
        </h1>

        <p
          style={{
            color: "#555",
            fontSize: "1rem",
            maxWidth: 640,
            margin: "0.5rem auto 0",
            lineHeight: 1.5,
          }}
        >
          A professional AI companion for real estate investors, assisting across
          the entire investment lifecycle: from market selection and deal
          screening to underwriting, execution, and exit planning.
        </p>
      </div>

      {/* Guide CTA (inline, mobile-friendly) */}
      <section
        style={{
          border: "1px solid #e5e5e5",
          borderRadius: 10,
          padding: "1rem",
          marginBottom: "1.25rem",
          background: "#fafafa",
        }}
      >
        <div
          style={{
            display: "flex",
            gap: "0.75rem",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
          }}
        >
          <div style={{ minWidth: 240 }}>
            <div style={{ fontWeight: 700, marginBottom: 4 }}>
              Free Guide: “Better Prompts, Better Results”
            </div>
            <div style={{ color: "#555", fontSize: "0.95rem", lineHeight: 1.4 }}>
              Get curated prompt ideas to help you screen deals faster and ask more
              precise underwriting questions.
            </div>
          </div>

          <button
            onClick={() => {
              setShowGuide((v) => !v);
              setLeadMsg(null);
            }}
            style={{
              padding: "0.65rem 1rem",
              backgroundColor: "#1E663E",
              color: "#fff",
              border: "none",
              borderRadius: 8,
              fontSize: "0.95rem",
              fontWeight: 600,
              cursor: "pointer",
              whiteSpace: "nowrap",
            }}
          >
            {showGuide ? "Hide Download" : "Download Free Guide"}
          </button>
        </div>

        {showGuide && (
          <div style={{ marginTop: "1rem" }}>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr",
                gap: "0.75rem",
                maxWidth: 520,
              }}
            >
              <label style={{ display: "grid", gap: 6 }}>
                <span style={{ fontSize: "0.9rem", color: "#333" }}>
                  Email (required to download)
                </span>
                <input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  inputMode="email"
                  autoComplete="email"
                  style={{
                    padding: "0.75rem",
                    borderRadius: 8,
                    border: "1px solid #ccc",
                    fontSize: "1rem",
                  }}
                />
              </label>

              <label
                style={{
                  display: "flex",
                  gap: 10,
                  alignItems: "flex-start",
                  color: "#333",
                  fontSize: "0.95rem",
                  lineHeight: 1.3,
                }}
              >
                <input
                  type="checkbox"
                  checked={notify}
                  onChange={(e) => setNotify(e.target.checked)}
                  style={{ marginTop: 2 }}
                />
                <span>
                  Optional: notify me when new features roll out (dashboards, saved
                  deal analysis, exports, etc.)
                </span>
              </label>

              <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
                <button
                  onClick={requestGuideDownload}
                  disabled={!canSubmitLead}
                  style={{
                    padding: "0.75rem 1.25rem",
                    backgroundColor: "#1E663E",
                    color: "#fff",
                    border: "none",
                    borderRadius: 8,
                    fontSize: "1rem",
                    fontWeight: 600,
                    cursor: !canSubmitLead ? "not-allowed" : "pointer",
                    opacity: !canSubmitLead ? 0.5 : 1,
                  }}
                >
                  {leadLoading ? "Starting download…" : "Get the Guide"}
                </button>

                <div style={{ color: "#666", fontSize: "0.9rem", lineHeight: 1.35 }}>
                  We use your email only for the guide and, if you opt-in, product
                  updates.
                </div>
              </div>

              {leadMsg && (
                <div
                  style={{
                    padding: "0.75rem",
                    borderRadius: 8,
                    background: "#fff",
                    border: "1px solid #e5e5e5",
                    color: leadMsg.startsWith("Error:") ? "#8a1f1f" : "#1f5f3b",
                    fontSize: "0.95rem",
                  }}
                >
                  {leadMsg}
                </div>
              )}
            </div>
          </div>
        )}
      </section>

      {/* Main input */}
      <textarea
        placeholder="Paste deal details or ask an investment question…"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        rows={6}
        style={{
          width: "100%",
          marginTop: "0.5rem",
          padding: "0.75rem",
          fontSize: "1rem",
          borderRadius: 8,
          border: "1px solid #ccc",
        }}
      />

      {/* Analyze button */}
      <button
        onClick={askAireic}
        disabled={!canAnalyze}
        style={{
          marginTop: "1rem",
          padding: "0.75rem 1.5rem",
          backgroundColor: "#0F3D2E",
          color: "#fff",
          border: "none",
          borderRadius: 8,
          fontSize: "1rem",
          fontWeight: 600,
          cursor: !canAnalyze ? "not-allowed" : "pointer",
          opacity: !canAnalyze ? 0.5 : 1,
        }}
      >
        {loading ? "Analyzing…" : "Analyze Deal"}
      </button>

      {/* Output + disclaimer */}
      {output && (
        <>
          <pre
            style={{
              marginTop: "2rem",
              padding: "1rem",
              background: "#111",
              color: "#0f0",
              borderRadius: 10,
              whiteSpace: "pre-wrap",
              overflowX: "auto",
            }}
          >
            {output}
          </pre>

          <div
            style={{
              marginTop: "1rem",
              fontSize: "0.85rem",
              color: "#555",
              lineHeight: 1.4,
            }}
          >
            <strong>Important Disclaimer:</strong> AIREIC provides educational and
            analytical insights only. It does not provide legal, tax, accounting,
            or investment advice. Always consult qualified professionals before
            making investment decisions.
          </div>
        </>
      )}

      {/* Footer */}
      <footer
        style={{
          marginTop: "3rem",
          paddingTop: "1.5rem",
          borderTop: "1px solid #e5e5e5",
          fontSize: "0.85rem",
          color: "#666",
          display: "flex",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: "0.75rem",
        }}
      >
        <div>© {new Date().getFullYear()} AIREIC</div>

        <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
  <a
    href="https://www.facebook.com/groups/851918117813748 "
    target="_blank"
    rel="noopener noreferrer"
    style={{ color: "#666", textDecoration: "none" }}
  >
    Follow Product Development in our Private Facebook Community
  </a>

  <a href="/privacy" style={{ color: "#666", textDecoration: "none" }}>
    Privacy
  </a>

  <a href="/terms" style={{ color: "#666", textDecoration: "none" }}>
    Terms
  </a>
</div>

      </footer>
    </main>
  );
}
