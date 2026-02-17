import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get("limit") || "50");
    const offset = parseInt(searchParams.get("offset") || "0");

    const [alerts, total] = await Promise.all([
      prisma.alert.findMany({
        take: limit,
        skip: offset,
        orderBy: { timestamp: "desc" },
      }),
      prisma.alert.count(),
    ]);

    return NextResponse.json({
      alerts,
      total,
      hasMore: offset + limit < total,
    });
  } catch (error) {
    console.error("Fetch alerts error:", error);
    return NextResponse.json(
      { error: "Failed to fetch alerts" },
      { status: 500 }
    );
  }
}
