import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { triggerNewAlert } from "@/lib/pusher";

export async function POST() {
  try {
    const alertCount = await prisma.alert.count();

    const alert = await prisma.alert.create({
      data: {
        timestamp: new Date(),
        triggerCount: alertCount + 1,
        deviceId: "test-device",
        imageUrl: "https://res.cloudinary.com/demo/image/upload/sample.jpg",
      },
    });

    await triggerNewAlert({
      id: alert.id,
      timestamp: alert.timestamp.toISOString(),
      imageUrl: alert.imageUrl,
      triggerCount: alert.triggerCount,
    });

    return NextResponse.json({
      success: true,
      message: "Test alert triggered",
      alertId: alert.id,
    });
  } catch (error) {
    console.error("Test trigger error:", error);
    return NextResponse.json(
      { error: "Failed to trigger test alert" },
      { status: 500 }
    );
  }
}
