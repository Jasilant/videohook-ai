"use client";
import { useState } from "react";

export default function Home() {
  const [topic, setTopic] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  async function onGenerate() {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Fehler");
      setResult(data);
    } catch (e: any) {
      setError(e?.message || "Fehler");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={{minHeight:"100vh",padding:"24px",fontFamily:"ui-sans-serif,system-ui"}}>
      <h1 style={{fontSize:"28px",fontWeight:700,marginBottom:"8px"}}>VideoHook AI</h1>
      <p style={{color:"#555",marginBottom:"20px"}}>
        Thema eingeben → Hooks, Titel & Hashtags generieren.
      </p>

      <div style={{display:"flex",gap:"8px",marginBottom:"16px"}}>
        <input
          value={topic}
          onChange={(e)=>setTopic(e.target.value)}
          placeholder='z.B. "Proteinshakes für Frauen"'
          style={{flex:1,padding:"12px",border:"1px solid #ddd",borderRadius:"8px"}}
        />
        <button
          onClick={onGenerate}
          disabled={loading || !topic.trim()}
          style={{
            padding:"12px 16px",
            borderRadius:"8px",
            border:"none",
            background: loading || !topic.trim() ? "#ccc" : "#111",
            color:"#fff",
            cursor: loading || !topic.trim() ? "not-allowed" : "pointer"
          }}
        >
          {loading ? "Generiere…" : "Generieren"}
        </button>
      </div>

      {error && <div style={{color:"#b00020",marginBottom:"12px"}}>{error}</div>}

      {result && (
        <section style={{display:"grid",gap:"16px"}}>
          <div>
            <h2 style={{fontSize:"18px",fontWeight:600}}>Hooks</h2>
            <ul>
              {result.hooks?.map((h: string, i: number) => (
                <li key={i} style={{margin:"4px 0"}}>• {h}</li>
              ))}
            </ul>
          </div>

          <div>
            <h2 style={{fontSize:"18px",fontWeight:600}}>Titel</h2>
            <ul>
              {result.titles?.map((t: string, i: number) => (
                <li key={i} style={{margin:"4px 0"}}>• {t}</li>
              ))}
            </ul>
          </div>

          <div>
            <h2 style={{fontSize:"18px",fontWeight:600}}>Hashtags</h2>
            <p style={{color:"#333"}}>
              {result.hashtags?.map((t:string)=>`#${t}`).join(" ")}
            </p>
          </div>
        </section>
      )}
    </main>
  );
}
