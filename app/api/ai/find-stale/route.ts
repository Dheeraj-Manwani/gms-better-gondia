import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    return NextResponse.json({ staleComplaints: [] });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Failed to find stale complaints" },
      { status: 500 }
    );
  }
}
