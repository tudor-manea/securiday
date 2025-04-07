// app/api/admin/users/[username]/route.ts

import { NextRequest, NextResponse } from "next/server";
import { findUser } from "@/app/dashboard/admin/actions"; 

export async function GET(request: Request, { params }: { params: Promise<{ username: string }> }) {
  const resolvedParams = await params; 
  const username = resolvedParams.username;

  const result = await findUser(username);
  return NextResponse.json(result);
}