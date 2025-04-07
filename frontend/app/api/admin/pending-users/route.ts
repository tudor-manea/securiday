// app/api/admin/pending-users/route.ts
import { NextResponse } from "next/server";
import { getPendingUsers } from "@/app/dashboard/admin/actions";

export async function GET() {
    const result = await getPendingUsers();
    return NextResponse.json(result);
}