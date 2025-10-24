import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { topic } = await req.json();
    if (!topic || typeof topic !== "string") {
      return NextResponse.json({ error: "topic required" }, { status: 400 });
    }

    const prompt = `Du bist ein Social-Media-Creator-Coach.
Erzeuge für das Thema "${topic}" in deutscher Sprache:
- 5 kurze Hook-Sätze (max 8 Wörter)
- 3 Titelvorschläge
- 10 relevante Hashtags (ohne # Zeichen)
Gib ein JSON zurück mit Feldern: hooks[], titles[], hashtags[].`;

    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.OPENAI_API_KEY!}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        temperature: 0.8,
        messages: [{ role: "user", content: prompt }],
      }),
    });

    if (!res.ok) {
      const t = await res.text();
      return NextResponse.json({ error: `OpenAI: ${res.status} ${t}` }, { status: 500 });
    }

    const data = await res.json();
    const content = data?.choices?.[0]?.message?.content ?? "{}";

    let parsed: any;
    try { parsed = JSON.parse(content); }
    catch { parsed = { hooks: [], titles: [], hashtags: [] }; }

    return NextResponse.json(parsed);
  } catch (e: any) {
    return NextResponse.json({ error: e?.message ?? "server error" }, { status: 500 });
  }
}
