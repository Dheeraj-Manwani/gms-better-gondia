import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    return NextResponse.json({
      summary: "Placeholder summary",
      keyPoints: ["Point 1", "Point 2"],
      sentiment: "neutral",
      suggestedPriority: "Medium",
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Failed to summarize complaint" },
      { status: 500 }
    );
  }
}
