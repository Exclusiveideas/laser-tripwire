import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const deviceId = searchParams.get("device_id");
    const apiKey = searchParams.get("api_key");

    if (apiKey !== process.env.API_KEY) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 },
      );
    }

    if (!deviceId) {
      return NextResponse.json(
        { success: false, message: "device_id is required" },
        { status: 400 },
      );
    }

    const alarmState = await prisma.alarmState.findUnique({
      where: { deviceId },
    });

    return NextResponse.json({
      device_id: deviceId,
      alarm_active: alarmState?.alarmActive ?? false,
    });
  } catch (error) {
    console.error("Device status error:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 },
    );
  }
}
