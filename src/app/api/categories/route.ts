import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const categories = await prisma.category.findMany({
    orderBy: { sortOrder: "asc" },
  });
  return NextResponse.json(categories);
}

export async function POST(request: Request) {
  const body = await request.json();
  const category = await prisma.category.create({
    data: {
      name: body.name,
      icon: body.icon ?? "tag",
      color: body.color ?? "#6366f1",
      type: body.type ?? "EXPENSE",
      sortOrder: body.sortOrder ?? 99,
    },
  });
  return NextResponse.json(category, { status: 201 });
}
