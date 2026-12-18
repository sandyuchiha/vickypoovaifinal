"use client";
import { useEffect, useState } from "react";

type Tool = { name: string; description?: string; inputSchema?: unknown };

export default function Home() {
  const [tools, setTools] = useState<Tool[]>([]);
  const [selected, setSelected] = useState("");
  const [args, setArgs] = useState("{}");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/mcp")
      .then((r) => r.json())
      .then((d) => (d.error ? setError(d.error) : setTools(d.tools ?? [])))
      .catch((e) => setError(String(e)));
  }, []);

  async function run() {
    setOutput("Running...");
    try {
      const res = await fetch("/api/mcp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: selected, arguments: JSON.parse(args) }),
      });
      setOutput(JSON.stringify(await res.json(), null, 2));
    } catch (e) {
      setOutput(String(e));
    }
  }

  return (
    <main style={{ maxWidth: 720, margin: "0 auto" }}>
      <h1>MCP Tools</h1>
      {error && <p style={{ color: "crimson" }}>{error}</p>}
      <select value={selected} onChange={(e) => setSelected(e.target.value)}>
        <option value="">Select a tool</option>
        {tools.map((t) => (
          <option key={t.name} value={t.name}>{t.name}</option>
        ))}
      </select>
      <p>{tools.find((t) => t.name === selected)?.description}</p>
      <textarea rows={6} style={{ width: "100%" }} value={args} onChange={(e) => setArgs(e.target.value)} />
      <button onClick={run} disabled={!selected}>Run tool</button>
      <pre style={{ background: "#f4f4f4", padding: 12, overflow: "auto" }}>{output}</pre>
    </main>
  );
}
