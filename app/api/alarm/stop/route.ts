import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { triggerAlarmChange } from "@/lib/pusher";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { device_id: deviceId } = body;

    if (!deviceId) {
      return NextResponse.json(
        { success: false, message: "device_id is required" },
        { status: 400 },
      );
    }

    const alarmState = await prisma.alarmState.upsert({
      where: { deviceId },
      update: {
        alarmActive: false,
        stoppedAt: new Date(),
      },
      create: {
        deviceId,
        alarmActive: false,
        stoppedAt: new Date(),
      },
    });

    triggerAlarmChange({
      deviceId,
      alarmActive: false,
      triggeredAt: alarmState.triggeredAt?.toISOString() ?? null,
    }).catch(console.error);

    return NextResponse.json({
      success: true,
      message: "Alarm stopped",
      alarm_active: false,
    });
  } catch (error) {
    console.error("Alarm stop error:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 },
    );
  }
}
