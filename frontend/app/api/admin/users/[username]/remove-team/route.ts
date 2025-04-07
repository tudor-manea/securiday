
// app/api/admin/users/\[username\]/remove-team/route.ts
import { NextResponse } from "next/server";
import { removeUserFromTeam } from "@/app/dashboard/admin/actions";

export async function POST(_: Request, { params }: { params: { username: string } }) {
  const result = await removeUserFromTeam(params.username);
  return NextResponse.json(result);
}