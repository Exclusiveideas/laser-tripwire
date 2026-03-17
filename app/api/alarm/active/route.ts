import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const alarmState = await prisma.alarmState.findFirst({
      where: { alarmActive: true },
    });

    if (!alarmState) {
      return NextResponse.json({ alarmActive: false });
    }

    return NextResponse.json({
      deviceId: alarmState.deviceId,
      alarmActive: alarmState.alarmActive,
      triggeredAt: alarmState.triggeredAt?.toISOString() ?? null,
      stoppedAt: alarmState.stoppedAt?.toISOString() ?? null,
      triggerCount: alarmState.triggerCount,
    });
  } catch (error) {
    console.error("Alarm active error:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 },
    );
  }
}
