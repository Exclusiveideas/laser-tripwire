export interface AlertData {
  id: string;
  timestamp: string;
  triggerCount: number;
  deviceId: string;
  imageUrl: string | null;
  acknowledged: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface DeviceData {
  id: string;
  name: string;
  lastHeartbeat: string | null;
  wifiStrength: number | null;
  uptime: number | null;
  isOnline: boolean;
}

export interface SystemStatus {
  online: boolean;
  lastHeartbeat: string | null;
  totalAlerts: number;
  alertsToday: number;
  systemArmed: boolean;
  device: DeviceData | null;
}

export interface AlertsResponse {
  alerts: AlertData[];
  total: number;
  hasMore: boolean;
}

export interface PusherNewAlert {
  id: string;
  timestamp: string;
  imageUrl: string | null;
  triggerCount: number;
}

export interface PusherStatusChange {
  online: boolean;
  systemArmed: boolean;
}

export interface PusherHeartbeat {
  deviceId: string;
  timestamp: string;
}

export interface AlarmStateData {
  deviceId: string;
  alarmActive: boolean;
  triggeredAt: string | null;
  stoppedAt: string | null;
  triggerCount: number;
}

export interface PusherAlarmChange {
  deviceId: string;
  alarmActive: boolean;
  triggeredAt: string | null;
}
