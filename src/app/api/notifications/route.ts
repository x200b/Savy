import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { notificationSchema } from "@/lib/validations";

export async function GET() {
  const settings = await prisma.notificationSetting.findUnique({
    where: { id: "default" },
  });
  return NextResponse.json(settings);
}

export async function PUT(request: Request) {
  const body = await request.json();
  const parsed = notificationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const data = parsed.data;
  const settings = await prisma.notificationSetting.upsert({
    where: { id: "default" },
    create: {
      id: "default",
      ...data,
      emailAddress: data.emailAddress || null,
    },
    update: {
      ...data,
      emailAddress: data.emailAddress || null,
    },
  });
  return NextResponse.json(settings);
}
