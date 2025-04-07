// app/api/security/route.ts
import { NextResponse } from "next/server";
import { getSecurityEngineerDashboardData } from '../../dashboard/security/actions';

export async function GET() {
  try {
    const data = await getSecurityEngineerDashboardData();
    return NextResponse.json(data);
  } catch (err) {
    console.error("API Error:", err);
    return NextResponse.json({ error: "Failed to load dashboard data" }, { status: 500 });
  }
}
