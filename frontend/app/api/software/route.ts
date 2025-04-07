import { NextResponse } from "next/server";
import { getSoftwareEngineerDashboardData } from "@/app/dashboard/software/action";

export async function GET() {
  try {
    const result = await getSoftwareEngineerDashboardData();
    return NextResponse.json(result);
  } catch (error) {
    console.error("API Error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unknown error" },
      { status: 401 }
    );
  }
}
