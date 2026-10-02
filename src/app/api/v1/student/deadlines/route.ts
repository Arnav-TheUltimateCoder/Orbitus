import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  // Verify Bearer token
  const authHeader = request.headers.get("Authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // MOCK: Fetch deadlines from assignments table for the student
  const mockDeadlines = [
    {
      id: "assign_1",
      title: "Science Project: Photosynthesis",
      due_date: "2026-10-15T23:59:59Z",
      subject: "Science",
      status: "pending"
    },
    {
      id: "assign_2",
      title: "Math Worksheet 4",
      due_date: "2026-10-16T23:59:59Z",
      subject: "Mathematics",
      status: "pending"
    }
  ];

  return NextResponse.json({ data: mockDeadlines });
}
