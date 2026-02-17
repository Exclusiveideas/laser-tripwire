import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const [totalAlerts, alertsToday, device, armedSetting] = await Promise.all([
      prisma.alert.count(),
      prisma.alert.count({
        where: {
          timestamp: { gte: new Date(new Date().setHours(0, 0, 0, 0)) },
        },
      }),
      prisma.device.findFirst({ orderBy: { updatedAt: "desc" } }),
      prisma.setting.findUnique({ where: { key: "systemArmed" } }),
    ]);

    const online = device?.isOnline ?? false;
    const systemArmed = armedSetting?.value !== "false";

    return NextResponse.json({
      online,
      lastHeartbeat: device?.lastHeartbeat?.toISOString() ?? null,
      totalAlerts,
      alertsToday,
      systemArmed,
      device: device
        ? {
            id: device.id,
            name: device.name,
            lastHeartbeat: device.lastHeartbeat?.toISOString() ?? null,
            wifiStrength: device.wifiStrength,
            uptime: device.uptime,
            isOnline: device.isOnline,
          }
        : null,
    });
  } catch (error) {
    console.error("Status error:", error);
    return NextResponse.json(
      { error: "Failed to fetch status" },
      { status: 500 }
    );
  }
}
