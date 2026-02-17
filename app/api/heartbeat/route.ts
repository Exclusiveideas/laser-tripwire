import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { triggerHeartbeat } from "@/lib/pusher";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { device_id, uptime, wifi_strength, api_key } = body;

    if (api_key !== process.env.API_KEY) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const deviceId = device_id || "esp32-cam-01";

    await prisma.device.upsert({
      where: { id: deviceId },
      update: {
        lastHeartbeat: new Date(),
        wifiStrength: wifi_strength ?? null,
        uptime: uptime ?? null,
        isOnline: true,
      },
      create: {
        id: deviceId,
        name: deviceId,
        lastHeartbeat: new Date(),
        wifiStrength: wifi_strength ?? null,
        uptime: uptime ?? null,
        isOnline: true,
      },
    });

    triggerHeartbeat({
      deviceId,
      timestamp: new Date().toISOString(),
    }).catch(console.error);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Heartbeat error:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}
