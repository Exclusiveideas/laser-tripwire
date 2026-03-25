import { describe, test, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";

const TEST_API_KEY = "test-api-key-123";

const {
  mockPrisma,
  mockUploadImage,
  mockSendAlertNotification,
  mockTriggerNewAlert,
  mockTriggerAlarmChange,
} = vi.hoisted(() => ({
  mockPrisma: {
    setting: { findUnique: vi.fn() },
    alert: { create: vi.fn() },
    alarmState: { upsert: vi.fn() },
  },
  mockUploadImage: vi.fn(),
  mockSendAlertNotification: vi.fn(),
  mockTriggerNewAlert: vi.fn(),
  mockTriggerAlarmChange: vi.fn(),
}));

vi.mock("@/lib/prisma", () => ({ prisma: mockPrisma }));
vi.mock("@/lib/cloudinary", () => ({ uploadImage: mockUploadImage }));
vi.mock("@/lib/telegram", () => ({
  sendAlertNotification: mockSendAlertNotification,
}));
vi.mock("@/lib/pusher", () => ({
  triggerNewAlert: mockTriggerNewAlert,
  triggerAlarmChange: mockTriggerAlarmChange,
}));

import { POST } from "./route";

function stubArmedSystem() {
  mockPrisma.setting.findUnique.mockResolvedValue({ value: "true" });
}

function stubDisarmedSystem() {
  mockPrisma.setting.findUnique.mockResolvedValue({ value: "false" });
}

function stubAlertCreation(overrides?: Record<string, unknown>) {
  const alertRecord = {
    id: "alert-uuid-1",
    timestamp: new Date("2026-01-15T10:00:00Z"),
    triggerCount: 1,
    deviceId: "esp32-cam-01",
    imageUrl: null,
    ...overrides,
  };
  mockPrisma.alert.create.mockResolvedValue(alertRecord);
  return alertRecord;
}

function stubAlarmState() {
  mockPrisma.alarmState.upsert.mockResolvedValue({
    deviceId: "esp32-cam-01",
    alarmActive: true,
    triggeredAt: new Date("2026-01-15T10:00:00Z"),
    triggerCount: 1,
  });
}

function stubNonBlockingCalls() {
  mockTriggerAlarmChange.mockResolvedValue(undefined);
  mockSendAlertNotification.mockResolvedValue(undefined);
  mockTriggerNewAlert.mockResolvedValue(undefined);
}

function makeJsonRequest(body: Record<string, unknown>): NextRequest {
  return new NextRequest("http://localhost:3000/api/alert", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

function makeFormDataRequest(
  fields: Record<string, string | Blob>,
): NextRequest {
  const formData = new FormData();
  for (const [key, value] of Object.entries(fields)) {
    formData.append(key, value);
  }
  return new NextRequest("http://localhost:3000/api/alert", {
    method: "POST",
    body: formData,
  });
}

describe("POST /api/alert", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubEnv("API_KEY", TEST_API_KEY);
    stubNonBlockingCalls();
  });

  describe("authentication", () => {
    test("rejects request with invalid api_key (JSON)", async () => {
      const req = makeJsonRequest({ api_key: "wrong-key" });
      const res = await POST(req);
      const body = await res.json();

      expect(res.status).toBe(401);
      expect(body).toEqual({ success: false, message: "Unauthorized" });
    });

    test("rejects request with invalid api_key (form-data)", async () => {
      const req = makeFormDataRequest({ api_key: "wrong-key" });
      const res = await POST(req);
      const body = await res.json();

      expect(res.status).toBe(401);
      expect(body).toEqual({ success: false, message: "Unauthorized" });
    });

    test("rejects request with missing api_key", async () => {
      const req = makeJsonRequest({ device_id: "esp32-cam-01" });
      const res = await POST(req);

      expect(res.status).toBe(401);
    });
  });

  describe("system armed check", () => {
    test("returns disarmed message when system is not armed", async () => {
      stubDisarmedSystem();
      const req = makeJsonRequest({
        api_key: TEST_API_KEY,
        device_id: "esp32-cam-01",
      });
      const res = await POST(req);
      const body = await res.json();

      expect(res.status).toBe(200);
      expect(body).toEqual({ success: false, message: "System is disarmed" });
      expect(mockPrisma.alert.create).not.toHaveBeenCalled();
    });
  });

  describe("JSON content-type (no image)", () => {
    test("creates alert and returns success", async () => {
      stubArmedSystem();
      const alertRecord = stubAlertCreation();
      stubAlarmState();

      const req = makeJsonRequest({
        api_key: TEST_API_KEY,
        device_id: "esp32-cam-01",
        trigger_count: 3,
      });
      const res = await POST(req);
      const body = await res.json();

      expect(res.status).toBe(200);
      expect(body).toEqual({
        success: true,
        message: "Alert received",
        alertId: alertRecord.id,
      });
    });

    test("saves alert to database with correct fields", async () => {
      stubArmedSystem();
      stubAlertCreation();
      stubAlarmState();

      const req = makeJsonRequest({
        api_key: TEST_API_KEY,
        device_id: "my-device",
        trigger_count: 5,
      });
      await POST(req);

      expect(mockPrisma.alert.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          triggerCount: 5,
          deviceId: "my-device",
          imageUrl: null,
        }),
      });
    });

    test("defaults device_id to esp32-cam-01 when not provided", async () => {
      stubArmedSystem();
      stubAlertCreation();
      stubAlarmState();

      const req = makeJsonRequest({
        api_key: TEST_API_KEY,
        trigger_count: 1,
      });
      await POST(req);

      expect(mockPrisma.alert.create).toHaveBeenCalledWith({
        data: expect.objectContaining({ deviceId: "esp32-cam-01" }),
      });
    });

    test("does not call Cloudinary upload", async () => {
      stubArmedSystem();
      stubAlertCreation();
      stubAlarmState();

      const req = makeJsonRequest({
        api_key: TEST_API_KEY,
        trigger_count: 1,
      });
      await POST(req);

      expect(mockUploadImage).not.toHaveBeenCalled();
    });

    test("sends Telegram notification with null imageUrl", async () => {
      stubArmedSystem();
      stubAlertCreation();
      stubAlarmState();

      const req = makeJsonRequest({
        api_key: TEST_API_KEY,
        trigger_count: 2,
      });
      await POST(req);

      expect(mockSendAlertNotification).toHaveBeenCalledWith(
        expect.objectContaining({ imageUrl: null, triggerCount: 2 }),
      );
    });
  });

  describe("multipart/form-data content-type (with image)", () => {
    const fakeJpeg = new Blob(["fake-jpeg-data"], { type: "image/jpeg" });

    test("uploads image to Cloudinary and saves URL in alert", async () => {
      stubArmedSystem();
      const cloudinaryUrl = "https://res.cloudinary.com/test/image.jpg";
      mockUploadImage.mockResolvedValue(cloudinaryUrl);
      stubAlertCreation({ imageUrl: cloudinaryUrl });
      stubAlarmState();

      const req = makeFormDataRequest({
        api_key: TEST_API_KEY,
        device_id: "esp32-cam-01",
        trigger_count: "1",
        image: new File([fakeJpeg], "capture.jpg", { type: "image/jpeg" }),
      });
      const res = await POST(req);
      const body = await res.json();

      expect(res.status).toBe(200);
      expect(body.success).toBe(true);
      expect(mockUploadImage).toHaveBeenCalledWith(expect.any(Buffer));
      expect(mockPrisma.alert.create).toHaveBeenCalledWith({
        data: expect.objectContaining({ imageUrl: cloudinaryUrl }),
      });
    });

    test("creates alert without image when image field is absent", async () => {
      stubArmedSystem();
      stubAlertCreation();
      stubAlarmState();

      const req = makeFormDataRequest({
        api_key: TEST_API_KEY,
        device_id: "esp32-cam-01",
        trigger_count: "1",
      });
      const res = await POST(req);
      const body = await res.json();

      expect(res.status).toBe(200);
      expect(body.success).toBe(true);
      expect(mockUploadImage).not.toHaveBeenCalled();
      expect(mockPrisma.alert.create).toHaveBeenCalledWith({
        data: expect.objectContaining({ imageUrl: null }),
      });
    });
  });
});
