// app/api/manager-dashboard/route.ts
import { NextResponse } from "next/server";
import { getManagerDashboardData } from "@/app/dashboard/manager/actions";

export async function GET() {
  try {
    const data = await getManagerDashboardData();
    return NextResponse.json(data);
  } catch (err) {
    console.error("API Error:", err);
    return NextResponse.json({ error: "Failed to load dashboard data" }, { status: 500 });
  }
}
