import { NextResponse } from "next/server";
import { getDashboardData } from "@/lib/services/dashboard";
import { parseDashboardParams } from "@/lib/dashboard-params";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const { year, month } = parseDashboardParams({
    year: searchParams.get("year") ?? undefined,
    month: searchParams.get("month") ?? undefined,
  });

  const data = await getDashboardData(year, month);
  return NextResponse.json(data);
}
