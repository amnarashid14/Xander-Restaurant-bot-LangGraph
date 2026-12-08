import { NextRequest, NextResponse } from "next/server";

const backend = process.env.BACKEND_URL || "http://localhost:8000";
export async function POST(request: NextRequest) {
  try {
    const body: unknown = await request.json();
    const response = await fetch(`${backend}/ai/chat`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), cache: "no-store" });
    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch {
    return NextResponse.json({ detail: "Could not reach the AI service. Check that the backend is running." }, { status: 502 });
  }
}
