import Pusher from "pusher";

let pusherInstance: Pusher | null = null;

export function getPusher(): Pusher {
  if (!pusherInstance) {
    pusherInstance = new Pusher({
      appId: process.env.PUSHER_APP_ID!,
      key: process.env.PUSHER_KEY!,
      secret: process.env.PUSHER_SECRET!,
      cluster: process.env.PUSHER_CLUSTER!,
      useTLS: true,
    });
  }
  return pusherInstance;
}

export async function triggerNewAlert(data: {
  id: string;
  timestamp: string;
  imageUrl: string | null;
  triggerCount: number;
}) {
  const pusher = getPusher();
  await pusher.trigger("tripwire-alerts", "new-alert", data);
}

export async function triggerStatusChange(data: {
  online: boolean;
  systemArmed: boolean;
}) {
  const pusher = getPusher();
  await pusher.trigger("tripwire-alerts", "status-change", data);
}

export async function triggerHeartbeat(data: {
  deviceId: string;
  timestamp: string;
}) {
  const pusher = getPusher();
  await pusher.trigger("tripwire-alerts", "heartbeat", data);
}

export async function triggerAlarmChange(data: {
  deviceId: string;
  alarmActive: boolean;
  triggeredAt: string | null;
}) {
  const pusher = getPusher();
  await pusher.trigger("tripwire-alerts", "alarm-change", data);
}
