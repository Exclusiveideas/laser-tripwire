import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { uploadImage } from "@/lib/cloudinary";
import { sendAlertNotification } from "@/lib/telegram";
import { triggerNewAlert, triggerAlarmChange } from "@/lib/pusher";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();

    const apiKey = formData.get("api_key") as string;
    if (apiKey !== process.env.API_KEY) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 },
      );
    }

    // Check if system is armed
    const armedSetting = await prisma.setting.findUnique({
      where: { key: "systemArmed" },
    });
    if (armedSetting?.value === "false") {
      return NextResponse.json(
        { success: false, message: "System is disarmed" },
        { status: 200 },
      );
    }

    const imageFile = formData.get("image") as File;
    if (!imageFile) {
      return NextResponse.json(
        { success: false, message: "No image provided" },
        { status: 400 },
      );
    }

    const timestamp =
      (formData.get("timestamp") as string) || new Date().toISOString();
    const triggerCount = parseInt(formData.get("trigger_count") as string) || 1;
    const deviceId = (formData.get("device_id") as string) || "esp32-cam-01";

    // Upload image to Cloudinary
    const arrayBuffer = await imageFile.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const imageUrl = await uploadImage(buffer);

    // Save alert to database
    const alert = await prisma.alert.create({
      data: {
        timestamp: new Date(timestamp),
        triggerCount,
        deviceId,
        imageUrl,
      },
    });

    // Set alarm state to active
    const alarmState = await prisma.alarmState.upsert({
      where: { deviceId },
      update: {
        alarmActive: true,
        triggeredAt: new Date(),
        triggerCount: { increment: 1 },
      },
      create: {
        deviceId,
        alarmActive: true,
        triggeredAt: new Date(),
        triggerCount: 1,
      },
    });

    // Notify dashboard of alarm activation (non-blocking)
    triggerAlarmChange({
      deviceId,
      alarmActive: true,
      triggeredAt: alarmState.triggeredAt?.toISOString() ?? null,
    }).catch(console.error);

    // Send Telegram notification (non-blocking)
    sendAlertNotification({
      deviceId,
      timestamp: new Date(timestamp),
      triggerCount,
      imageUrl,
    }).catch(console.error);

    // Trigger Pusher event (non-blocking)
    triggerNewAlert({
      id: alert.id,
      timestamp: alert.timestamp.toISOString(),
      imageUrl: alert.imageUrl,
      triggerCount: alert.triggerCount,
    }).catch(console.error);

    return NextResponse.json({
      success: true,
      message: "Alert received",
      alertId: alert.id,
    });
  } catch (error) {
    console.error("Alert error:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 },
    );
  }
}
