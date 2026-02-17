import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { triggerStatusChange } from "@/lib/pusher";

export async function POST() {
  try {
    await prisma.setting.upsert({
      where: { key: "systemArmed" },
      update: { value: "false" },
      create: { key: "systemArmed", value: "false" },
    });

    const device = await prisma.device.findFirst({
      orderBy: { updatedAt: "desc" },
    });

    triggerStatusChange({
      online: device?.isOnline ?? false,
      systemArmed: false,
    }).catch(console.error);

    return NextResponse.json({ success: true, systemArmed: false });
  } catch (error) {
    console.error("Disarm error:", error);
    return NextResponse.json(
      { error: "Failed to disarm system" },
      { status: 500 }
    );
  }
}
