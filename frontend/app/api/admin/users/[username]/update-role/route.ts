// app/api/admin/users/\[username\]/update-role/route.ts
import { NextRequest, NextResponse } from "next/server";
import { updateUserRole } from "@/app/dashboard/admin/actions";

export async function POST(req: NextRequest, { params }: { params: { username: string } }) {
  const { newRole } = await req.json();
  const result = await updateUserRole(params.username, newRole);
  return NextResponse.json(result);
}