import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const { history, system } = await req.json();

  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1000,
      system,
      messages: history,
    }),
  });

  const data = await res.json();
  const text = data.content?.[0]?.text ?? "ごめんなさい、うまく読み込めませんでした。";
  return NextResponse.json({ text });
}
