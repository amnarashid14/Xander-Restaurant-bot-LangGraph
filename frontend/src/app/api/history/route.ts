import { NextRequest, NextResponse } from "next/server";

const backend = process.env.BACKEND_URL || "http://localhost:8000";
export async function GET(request: NextRequest) {
  const sessionId = request.nextUrl.searchParams.get("session_id");
  if (!sessionId) return NextResponse.json({ detail: "session_id is required" }, { status: 400 });
  try {
    const response = await fetch(`${backend}/ai/history?session_id=${encodeURIComponent(sessionId)}`, { cache: "no-store" });
    return NextResponse.json(await response.json(), { status: response.status });
  } catch {
    return NextResponse.json({ detail: "Could not reach the AI service. Check that the backend is running." }, { status: 502 });
  }
}
