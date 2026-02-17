import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { triggerStatusChange } from "@/lib/pusher";

export async function POST() {
  try {
    await prisma.setting.upsert({
      where: { key: "systemArmed" },
      update: { value: "true" },
      create: { key: "systemArmed", value: "true" },
    });

    const device = await prisma.device.findFirst({
      orderBy: { updatedAt: "desc" },
    });

    triggerStatusChange({
      online: device?.isOnline ?? false,
      systemArmed: true,
    }).catch(console.error);

    return NextResponse.json({ success: true, systemArmed: true });
  } catch (error) {
    console.error("Arm error:", error);
    return NextResponse.json(
      { error: "Failed to arm system" },
      { status: 500 }
    );
  }
}
