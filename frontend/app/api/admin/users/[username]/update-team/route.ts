// app/api/admin/users/\[username\]/update-team/route.ts
import { NextRequest, NextResponse } from "next/server";
import { updateUserTeam } from "@/app/dashboard/admin/actions";

export async function POST(req: NextRequest, { params }: { params: { username: string } }) {
  const { teamName } = await req.json();
  const result = await updateUserTeam(params.username, teamName);
  return NextResponse.json(result);
}