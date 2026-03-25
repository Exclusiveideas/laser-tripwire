import TelegramBot from "node-telegram-bot-api";
import { prisma } from "./prisma";

let bot: TelegramBot | null = null;

function getBot(): TelegramBot {
  if (!bot) {
    const token = process.env.TELEGRAM_BOT_TOKEN;
    if (!token) throw new Error("TELEGRAM_BOT_TOKEN not set");
    bot = new TelegramBot(token, { polling: false });
  }
  return bot;
}

function getChatId(): string {
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!chatId) throw new Error("TELEGRAM_CHAT_ID not set");
  return chatId;
}

export async function sendAlertNotification(alert: {
  deviceId: string;
  timestamp: Date;
  triggerCount: number;
  imageUrl: string | null;
}) {
  const telegramBot = getBot();
  const chatId = getChatId();
  const timeStr = alert.timestamp.toLocaleString();

  const caption = [
    "🚨 *INTRUSION DETECTED!*",
    `📍 Device: \`${alert.deviceId}\``,
    `🕐 Time: ${timeStr}`,
    `📊 Alert #${alert.triggerCount}`,
  ].join("\n");

  if (alert.imageUrl) {
    await telegramBot.sendPhoto(chatId, alert.imageUrl, {
      caption,
      parse_mode: "Markdown",
    });
  } else {
    await telegramBot.sendMessage(chatId, caption, {
      parse_mode: "Markdown",
    });
  }
}

export async function sendStatusMessage() {
  const telegramBot = getBot();
  const chatId = getChatId();

  const [totalAlerts, todayAlerts, device, armedSetting] = await Promise.all([
    prisma.alert.count(),
    prisma.alert.count({
      where: {
        timestamp: { gte: new Date(new Date().setHours(0, 0, 0, 0)) },
      },
    }),
    prisma.device.findFirst({ orderBy: { updatedAt: "desc" } }),
    prisma.setting.findUnique({ where: { key: "systemArmed" } }),
  ]);

  const armed = armedSetting?.value !== "false";
  const online = device?.isOnline ?? false;

  const message = [
    "📊 *System Status*",
    `Status: ${online ? "🟢 Online" : "🔴 Offline"}`,
    `Armed: ${armed ? "✅ Yes" : "❌ No"}`,
    `Total Alerts: ${totalAlerts}`,
    `Alerts Today: ${todayAlerts}`,
    device?.lastHeartbeat
      ? `Last Heartbeat: ${device.lastHeartbeat.toLocaleString()}`
      : "",
  ]
    .filter(Boolean)
    .join("\n");

  await telegramBot.sendMessage(chatId, message, { parse_mode: "Markdown" });
}

export function setupBotCommands() {
  const telegramBot = getBot();
  const chatId = getChatId();

  telegramBot.onText(/\/status/, async () => {
    await sendStatusMessage();
  });

  telegramBot.onText(/\/arm/, async () => {
    await prisma.setting.upsert({
      where: { key: "systemArmed" },
      update: { value: "true" },
      create: { key: "systemArmed", value: "true" },
    });
    await telegramBot.sendMessage(chatId, "🔒 System *ARMED*", {
      parse_mode: "Markdown",
    });
  });

  telegramBot.onText(/\/disarm/, async () => {
    await prisma.setting.upsert({
      where: { key: "systemArmed" },
      update: { value: "false" },
      create: { key: "systemArmed", value: "false" },
    });
    await telegramBot.sendMessage(chatId, "🔓 System *DISARMED*", {
      parse_mode: "Markdown",
    });
  });

  telegramBot.onText(/\/history/, async () => {
    const alerts = await prisma.alert.findMany({
      take: 5,
      orderBy: { timestamp: "desc" },
    });

    if (alerts.length === 0) {
      await telegramBot.sendMessage(chatId, "No alerts recorded yet.");
      return;
    }

    for (const alert of alerts) {
      const caption = `📸 Alert #${alert.triggerCount} - ${alert.timestamp.toLocaleString()}`;
      if (alert.imageUrl) {
        await telegramBot.sendPhoto(chatId, alert.imageUrl, { caption });
      } else {
        await telegramBot.sendMessage(chatId, caption);
      }
    }
  });
}

export { getBot };
