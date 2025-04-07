// app/api/admin/teams/route.ts
import { NextResponse } from "next/server";
import { getAllTeams, createTeam } from "@/app/dashboard/admin/actions";
export async function GET() {
  const result = await getAllTeams();
  return NextResponse.json(result);
}

export async function POST(req: Request) {
  const { teamName } = await req.json();
  const result = await createTeam(teamName);
  return NextResponse.json(result);
}